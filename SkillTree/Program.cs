// Skilltree-Server (ASP.NET Core): liefert die Website aus und speichert alles in data/skilltree.db (SQLite).
// Ersetzt server.js (Node) – gleiche API, gleiche Datenbank. Die bisherige Oberfläche (index.html, js/*.js) läuft unter /,
// die neuen Blazor-Seiten (Components/) unter /neu – beide mit demselben Sitzungs-Cookie.
//
// Start:  dotnet run --project SkillTree
// Optional:  --port 3000   --data <Ordner>   --root <Projektordner>
//            (oder PORT=3000, HOST=0.0.0.0, TRAINER_PIN=… als Umgebungsvariablen)
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Authentication;
using SkillTree.Components;
using SkillTree.Web;
using SkillTree.Api;
using SkillTree.Data;
using SkillTree.Domain;
using SkillTree.Infrastructure;

Console.OutputEncoding = Encoding.UTF8;

string? Arg(string name) { var i = Array.IndexOf(args, name); return i >= 0 && i + 1 < args.Length ? args[i + 1] : null; }

var root = Arg("--root") is string rArg ? Path.GetFullPath(rArg) : FindRoot();
var dataDir = Arg("--data") is string dArg ? Path.GetFullPath(dArg) : Path.Combine(root, "data");
var port = int.TryParse(Arg("--port") ?? Environment.GetEnvironmentVariable("PORT"), out var pp) ? pp : 8080;
var host = Environment.GetEnvironmentVariable("HOST") is { Length: > 0 } h ? h : "127.0.0.1";
var trainerPin = Environment.GetEnvironmentVariable("TRAINER_PIN");
var backupHours = double.TryParse(Arg("--backup-hours"), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var bh) ? bh : 24;

void Log(string msg) => Console.WriteLine(msg);

var store = new Store(dataDir, root, Log);

// Neue Standard-Skills übernehmen und Standardfragen aus den Dateien abgleichen (ändert nichts, was im Editor bearbeitet wurde)
try
{
    var s = Sync.ApplySkills(store, store.LoadDefaultTree());
    if (s.Added.Count > 0) Log($"Skilltree auf Version {s.To} erweitert: {s.Added.Count} neue Skills, {s.Tracks.Count} neue Bereiche, {s.Links.Count} neue Abhängigkeiten.");
}
catch (Exception e) { Log("Übernahme neuer Standard-Skills fehlgeschlagen: " + e.Message); }
try
{
    var p = Sync.Apply(store, store.LoadDefaultTree());
    if (p.Changes > 0) Log($"Standardfragen abgeglichen: {p.Added.Count} neu, {p.Updated.Count} aktualisiert, {p.Removed.Count} entfernt.");
    if (p.KeptChanged.Count > 0) Log($"{p.KeptChanged.Count} im Editor geänderte Standardfrage(n) wurden nicht überschrieben.");
}
catch (Exception e) { Log("Abgleich der Standardfragen fehlgeschlagen: " + e.Message); }

var api = new ApiHandler(store, dataDir, trainerPin);

// wwwroot liegt beim Programm (veröffentlicht: _framework/blazor.web.js); beim Start aus dem Build-Ordner
// liefert UseStaticWebAssets die Dateien der Pakete (Inhaltsordner ist der Projektordner, nicht SkillTree/)
var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = [], ContentRootPath = root, WebRootPath = Path.Combine(AppContext.BaseDirectory, "wwwroot") });
builder.WebHost.UseStaticWebAssets();
builder.Logging.ClearProviders();
builder.WebHost.UseUrls($"http://{host}:{port}");
builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);
builder.Services.AddSingleton(store);
builder.Services.AddSingleton(api);
builder.Services.AddAuthentication(SessionAuthHandler.SchemeName)
    .AddScheme<AuthenticationSchemeOptions, SessionAuthHandler>(SessionAuthHandler.SchemeName, null);
builder.Services.AddAuthorization();
builder.Services.AddCascadingAuthenticationState();
builder.Services.AddScoped<Session>();
builder.Services.AddSingleton(new Sources(root));
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
var app = builder.Build();

// Nur diese Dateien werden ausgeliefert – content.js, exam-questions.js und skills.js (mit Lösungen) bleiben am Server
var staticRe = new Regex(@"^/(index\.html|styles\.css|lehrstoff\.js|lehrplan\.js|js/[\w-]+\.js)$");
var types = new Dictionary<string, string>
{
    [".html"] = "text/html; charset=utf-8", [".js"] = "text/javascript; charset=utf-8",
    [".css"] = "text/css; charset=utf-8", [".json"] = "application/json; charset=utf-8"
};

app.Use(async (ctx, next) =>
{
    var res = ctx.Response;
    res.Headers.CacheControl = "no-store";
    res.Headers["X-Content-Type-Options"] = "nosniff";
    res.Headers["X-Frame-Options"] = "DENY";
    res.Headers["Referrer-Policy"] = "same-origin";

    async Task Send(int status, string body, string type)
    {
        res.StatusCode = status;
        res.ContentType = type;
        await res.WriteAsync(body, Encoding.UTF8);
    }

    var p = ctx.Request.Path.Value ?? "/";
    try
    {
        if (p.StartsWith("/api/"))
        {
            // Inhalt vorab lesen (max. 5 MB); geparst wird erst, wenn die Route ihn braucht
            string body;
            using (var reader = new StreamReader(ctx.Request.Body, Encoding.UTF8))
            {
                var buf = new char[8192];
                var sb = new StringBuilder();
                int n;
                while ((n = await reader.ReadAsync(buf)) > 0)
                {
                    sb.Append(buf, 0, n);
                    if (sb.Length > 5_000_000) throw new ApiError(413, "Anfrage zu groß");
                }
                body = sb.ToString();
            }
            JsonNode? ReadBody()
            {
                if (body.Length == 0) return new JsonObject();
                try { return JsonNode.Parse(body); } catch { throw new ApiError(400, "Ungültiges JSON"); }
            }
            ApiResult r;
            lock (store.Db.Lock)
                r = api.Handle(ctx.Request.Method, p, ctx.Request.Headers.Cookie.ToString(), ctx.Connection.RemoteIpAddress?.ToString() ?? "?", ReadBody);
            if (r.SetCookie != null) res.Headers.SetCookie = r.SetCookie;
            await Send(r.Status, Js.Stringify(r.Body), types[".json"]);
            return;
        }
        var file = p == "/" ? "/index.html" : p;
        // Alles andere (Blazor-Seiten unter /neu, _framework, _blazor) übernimmt das Routing von ASP.NET Core
        if (ctx.Request.Method != "GET" || !staticRe.IsMatch(file)) { await next(); return; }
        var full = Path.Combine(root, file.TrimStart('/'));
        if (!File.Exists(full)) { await Send(404, "Not found", "text/plain"); return; }
        res.StatusCode = 200;
        res.ContentType = types.GetValueOrDefault(Path.GetExtension(full), "application/octet-stream");
        await res.SendFileAsync(full);
    }
    catch (ApiError e)
    {
        var o = new JsonObject { ["error"] = e.Message };
        if (e.Extra != null) foreach (var (k, v) in e.Extra) o[k] = v?.DeepClone();
        await Send(e.Status, Js.Stringify(o), types[".json"]);
    }
    catch (Exception e)
    {
        Log("Fehler: " + e);
        if (!res.HasStarted) await Send(500, Js.Stringify(new JsonObject { ["error"] = "Interner Fehler" }), types[".json"]);
    }
});

app.UseAuthentication();
app.UseAuthorization();
app.UseAntiforgery();
app.MapStaticAssets();
// Abmelden der neuen Oberfläche: Cookie löschen (wie POST /api/logout)
app.MapPost("/neu/abmelden", (HttpContext ctx) =>
{
    ctx.Response.Headers.SetCookie = $"{ApiHandler.Cookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0";
    return Results.Redirect("/neu/anmelden");
}).DisableAntiforgery();
// Ausbildungsnachweis als eigenständige, druckbare Seite (?profil=… für Trainer*innen, ?download=1 als Datei)
app.MapGet("/neu/nachweis", async (HttpContext ctx, Session session, string? profil, string? download) =>
{
    var auth = await ctx.AuthenticateAsync(SessionAuthHandler.SchemeName);
    var user = auth.Succeeded ? session.Load(auth.Principal!) : null;
    if (user == null) return Results.Redirect("/neu/anmelden");
    var id = string.IsNullOrEmpty(profil) ? user.Id : profil;
    try
    {
        var raw = (JsonObject)session.Call("GET", "/api/tree")!["tree"]!;
        var progress = Progress.From(session.Call("GET", "/api/progress/" + Uri.EscapeDataString(id)));   // fremdes Profil: nur Trainer (sonst 403)
        var name = progress.Name is { Length: > 0 } n ? n : "Lehrling";
        var html = Report.Build(TreeModel.From(raw), progress, name, raw["title"]?.ToString() is { Length: > 0 } t ? t : "Skilltree");
        if (download == "1") ctx.Response.Headers.ContentDisposition = $"attachment; filename=\"{Report.FileName(name)}\"";
        return Results.Content(html, "text/html; charset=utf-8");
    }
    catch (ApiError e) { return Results.Text(e.Message, "text/plain; charset=utf-8", statusCode: e.Status); }
});
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();

// Tägliche Sicherung der Datenbank
Timer? timer = null;
if (backupHours > 0)
{
    void DoBackup() { try { lock (store.Db.Lock) store.Backup(Path.Combine(dataDir, "backups", "db")); } catch (Exception e) { Log("Sicherung fehlgeschlagen: " + e.Message); } }
    DoBackup();
    timer = new Timer(_ => DoBackup(), null, TimeSpan.FromHours(backupHours), TimeSpan.FromHours(backupHours));
}

app.Lifetime.ApplicationStarted.Register(() =>
{
    var addr = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()?.Addresses.FirstOrDefault() ?? $"http://localhost:{port}";
    var actualPort = new Uri(addr).Port;
    Log($"Skilltree läuft auf http://localhost:{actualPort}");
    Log($"Datenbank: {store.File}");
    if (!store.TrainerExists()) Log("Noch kein Trainer-Konto: beim ersten Öffnen „Trainer-Konto einrichten“ wählen.");
});
app.Lifetime.ApplicationStopping.Register(() => { timer?.Dispose(); lock (store.Db.Lock) store.Dispose(); });

app.Run();

// Projektordner (mit skills.js) suchen: ab dem Arbeitsordner und dem Programmordner aufwärts
static string FindRoot()
{
    foreach (var start in new[] { Directory.GetCurrentDirectory(), AppContext.BaseDirectory })
    {
        for (var d = new DirectoryInfo(start); d != null; d = d.Parent)
            if (File.Exists(Path.Combine(d.FullName, "skills.js")) && File.Exists(Path.Combine(d.FullName, "index.html"))) return d.FullName;
    }
    throw new InvalidOperationException("Projektordner mit skills.js nicht gefunden – bitte --root angeben.");
}
