using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Components.Authorization;
using Microsoft.Extensions.Options;
using SkillTree.Api;
using SkillTree.Data;

namespace SkillTree.Web;

/// <summary>
/// Liest das Sitzungs-Cookie st_session (dasselbe wie die bisherige Oberfläche und die /api-Routen)
/// und macht daraus den angemeldeten Benutzer für die Blazor-Seiten. Geprüft wird mit ApiHandler.GetUser:
/// Signatur, Ablauf und Passwort-Version.
/// </summary>
public sealed class SessionAuthHandler(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder,
    Store store, ApiHandler api) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "st_session";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        // Die /api-Routen prüfen das Cookie selbst
        if (Request.Path.StartsWithSegments("/api")) return Task.FromResult(AuthenticateResult.NoResult());
        var cookie = Request.Headers.Cookie.ToString();
        if (!cookie.Contains(ApiHandler.Cookie + "=")) return Task.FromResult(AuthenticateResult.NoResult());
        SessionUser? u;
        lock (store.Db.Lock) u = api.GetUser(cookie);
        if (u == null) return Task.FromResult(AuthenticateResult.NoResult());
        var id = new ClaimsIdentity([
            new Claim(ClaimTypes.NameIdentifier, u.Id),
            new Claim(ClaimTypes.Name, u.Name),
            new Claim(ClaimTypes.Role, u.Role),
            new Claim("pwv", ApiHandler.CookiePwv(cookie) ?? "")
        ], SchemeName);
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(id), SchemeName)));
    }
}

/// <summary>
/// Zugang der Blazor-Seiten zu den Daten: ruft die API-Routen im Prozess auf (ApiHandler.HandleAs, kein HTTP),
/// mit dem Benutzer der Sitzung. Vor jedem Aufruf wird die Sitzung erneut geprüft (Konto gelöscht oder
/// Passwort geändert → abgemeldet). Rechteprüfung und Entfernen der Lösungen bleiben damit an einer Stelle.
/// </summary>
public sealed class Session(Store store, ApiHandler api, AuthenticationStateProvider auth)
{
    string? _id, _pwv;
    public SessionUser? User { get; private set; }
    public bool IsTrainer => User?.Role == "trainer";

    /// <summary>Benutzer aus dem Cookie der Verbindung laden; null = nicht (mehr) angemeldet.</summary>
    public async Task<SessionUser?> LoadAsync() => Load((await auth.GetAuthenticationStateAsync()).User);

    /// <summary>Wie <see cref="LoadAsync"/>, aber mit den Claims einer HTTP-Anfrage (für einfache Endpunkte ohne Komponente).</summary>
    public SessionUser? Load(ClaimsPrincipal p)
    {
        _id = p.FindFirstValue(ClaimTypes.NameIdentifier);
        _pwv = p.FindFirstValue("pwv");
        Refresh();
        return User;
    }

    void Refresh()
    {
        lock (store.Db.Lock) User = _id == null || _pwv == null ? null : api.CheckSession(_id, _pwv);
    }

    /// <summary>Eine API-Route aufrufen. Fehler kommen als ApiError (Status + Meldung).</summary>
    public JsonNode? Call(string method, string path, JsonNode? body = null)
    {
        lock (store.Db.Lock)
        {
            User = _id == null || _pwv == null ? null : api.CheckSession(_id, _pwv);
            var r = api.HandleAs(method, path, User, "blazor", () => body ?? new JsonObject());
            return r.Body;
        }
    }
}
