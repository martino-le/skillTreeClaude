using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using SkillTree.Data;
using SkillTree.Domain;
using SkillTree.Infrastructure;

namespace SkillTree.Api;

public sealed record SessionUser(string Id, string Name, string Role);

/// <summary>Antwort einer API-Route: Status, JSON-Inhalt und optional ein Set-Cookie.</summary>
public sealed record ApiResult(int Status, JsonNode? Body, string? SetCookie = null);

/// <summary>
/// HTTP-API, Verhalten wie server/app.js (gleiche Routen, Statuscodes, Meldungen und JSON-Felder),
/// damit die bestehende Oberfläche (js/*.js) unverändert weiterläuft.
///  - Jede Anfrage außer Anmeldung braucht ein gültiges Sitzungs-Cookie (HttpOnly, signiert).
///  - Lehrlinge sehen und ändern nur das eigene Profil; Trainer*innen alle.
///  - Lösungen verlassen den Server nur für Trainer*innen (Editor) bzw. nach der Abgabe; bewertet wird nur hier.
///  - Fortschritt wird in einzelnen Änderungen gespeichert, nie als kompletter, vom Browser gelieferter Stand.
/// </summary>
public sealed class ApiHandler(Store store, string dataDir, string? trainerPinEnv)
{
    static readonly string[] Roles = ["lehrling", "trainer"];
    const int PwMin = 6;
    const int SessionDays = 30;
    public const string Cookie = "st_session";
    static readonly Regex IdRe = new("^[a-z0-9][a-z0-9_-]{0,63}$");
    static readonly Regex NodeRe = new(@"^[\w.-]{1,64}$");
    static readonly Regex ReqRe = new(@"^[\w.-]{1,160}$");
    static readonly Regex KeyRe = new(@"^\d{1,2}$");
    const int MaxSuggestions = 5000;
    const double ExamTtlMs = 24 * 3600e3;
    const int Boxes = 5;

    string BackupDir => Path.Combine(dataDir, "backups", "db");
    Db Db => store.Db;

    static ApiError Err(int status, string msg, JsonObject? extra = null) => new(status, msg, extra);
    static void Need(bool cond, int status, string msg) { if (!cond) throw Err(status, msg); }
    static string CleanName(JsonNode? n)
    {
        var s = Js.Truthy(n) ? Js.ToJsString(n) : "";
        s = Regex.Replace(s.Trim(), @"\s+", " ");
        return s.Length > 80 ? s[..80] : s;
    }
    static ApiResult Ok(JsonNode? body, int status = 200, string? cookie = null) => new(status, body, cookie);

    // ── Passwörter & PIN ───────────────────────────────────
    static string HashSecret(string pw, string salt) => Scrypt.HashHex(pw, salt);
    static bool EqHex(string a, string b) =>
        CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(a), Encoding.UTF8.GetBytes(b));
    static string? PwError(JsonNode? pw)
    {
        if (!Js.IsString(pw) || pw!.GetValue<string>().Length < PwMin) return $"Das Passwort braucht mindestens {PwMin} Zeichen";
        if (pw.GetValue<string>().Length > 200) return "Das Passwort ist zu lang";
        return null;
    }
    void SetPassword(string id, string pw)
    {
        var salt = Js.RandomHex(16);
        store.SetPassword(id, salt, HashSecret(pw, salt));
    }
    bool CheckPassword(string id, JsonNode? pw)
    {
        var s = store.Secret(id);
        if (s == null || s.S("pw_hash") is not { Length: > 0 } hash || !Js.IsString(pw)) return false;
        var calc = HashSecret(pw!.GetValue<string>(), s.S("pw_salt") ?? "");
        return calc.Length == hash.Length && CryptographicOperations.FixedTimeEquals(Convert.FromHexString(calc), Convert.FromHexString(hash));
    }
    bool PinIsSet() => !string.IsNullOrEmpty(trainerPinEnv) || Js.Truthy(store.GetMeta("trainer_pin"));
    bool CheckPin(string pin)
    {
        if (string.IsNullOrEmpty(pin)) return false;
        if (!string.IsNullOrEmpty(trainerPinEnv)) return EqHex(pin, trainerPinEnv) && pin.Length == trainerPinEnv.Length;
        if (store.GetMeta("trainer_pin") is not JsonObject c || !Js.Truthy(c["salt"]) || !Js.Truthy(c["hash"])) return false;
        return EqHex(HashSecret(pin, Js.ToJsString(c["salt"])), Js.ToJsString(c["hash"]));
    }

    // ── Sitzungen ──────────────────────────────────────────
    string Sign(string data)
    {
        var key = Encoding.UTF8.GetBytes(Js.ToJsString(store.GetMeta("session_secret")));
        var mac = HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(data));
        return Convert.ToBase64String(mac).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    }
    string SessionCookie(string id)
    {
        var u = store.GetUser(id);
        var exp = Js.NowMs() + SessionDays * 86400000L;
        var data = $"{id}.{exp}.{(u?.Pwv ?? 0)}";
        return $"{Cookie}={data}.{Sign(data)}; Path=/; HttpOnly; SameSite=Strict; Max-Age={SessionDays * 86400}";
    }
    static string ClearCookie() => $"{Cookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0";

    public SessionUser? GetUser(string? cookieHeader)
    {
        var m = Regex.Match(cookieHeader ?? "", $"(?:^|;\\s*){Cookie}=([^;]+)");
        if (!m.Success) return null;
        var parts = m.Groups[1].Value.Split('.');
        if (parts.Length != 4) return null;
        var (id, exp, pwv, sig) = (parts[0], parts[1], parts[2], parts[3]);
        var expected = Sign($"{id}.{exp}.{pwv}");
        if (sig.Length != expected.Length || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(sig), Encoding.UTF8.GetBytes(expected))) return null;
        if (!double.TryParse(exp, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out var e) || e < Js.NowMs()) return null;
        var u = store.GetUser(id);
        if (u == null || !u.HasPassword || u.Pwv.ToString() != pwv) return null;
        return new SessionUser(u.Id, u.Name, u.Role);
    }
    /// <summary>Sitzung ohne Cookie erneut prüfen (Blazor-Verbindung): Konto gibt es noch, Passwort-Version passt.</summary>
    public SessionUser? CheckSession(string id, string pwv)
    {
        var u = store.GetUser(id);
        if (u == null || !u.HasPassword || u.Pwv.ToString() != pwv) return null;
        return new SessionUser(u.Id, u.Name, u.Role);
    }
    /// <summary>Passwort-Version aus einem gültigen Cookie (für die Blazor-Anmeldung).</summary>
    public static string? CookiePwv(string? cookieHeader)
    {
        var m = Regex.Match(cookieHeader ?? "", $"(?:^|;\\s*){Cookie}=([^;]+)");
        var parts = m.Success ? m.Groups[1].Value.Split('.') : [];
        return parts.Length == 4 ? parts[2] : null;
    }
    static JsonObject? PublicUser(SessionUser? u) => u == null ? null : new JsonObject { ["id"] = u.Id, ["name"] = u.Name, ["role"] = u.Role };
    static JsonObject? PublicUser(User? u) => u == null ? null : new JsonObject { ["id"] = u.Id, ["name"] = u.Name, ["role"] = u.Role };

    // Schutz gegen Durchprobieren: max. 10 Fehlversuche je 10 Minuten und Adresse
    readonly Dictionary<string, (int N, long T)> _fails = new();
    void GuardFails(string addr)
    {
        if (_fails.TryGetValue(addr, out var e) && e.N >= 10 && Js.NowMs() - e.T < 10 * 60000)
            throw Err(429, "Zu viele Fehlversuche – bitte in einigen Minuten erneut versuchen");
    }
    void NoteFail(string addr)
    {
        if (!_fails.TryGetValue(addr, out var e) || Js.NowMs() - e.T > 10 * 60000) _fails[addr] = (1, Js.NowMs());
        else _fails[addr] = (e.N + 1, e.T);
    }

    static void RequireTrainer(SessionUser u) => Need(u.Role == "trainer", 403, "Nur für Trainer*innen");
    static void RequireAccess(SessionUser u, string id) => Need(u.Role == "trainer" || u.Id == id, 403, "Kein Zugriff auf dieses Profil");
    User RequireProfile(string id)
    {
        Need(IdRe.IsMatch(id), 400, "Ungültige ID");
        var p = store.GetUser(id);
        Need(p != null, 404, "Profil nicht gefunden");
        return p!;
    }
    static string ValidName(JsonNode? name)
    {
        var clean = CleanName(name);
        Need(clean.Length >= 2, 400, "Bitte einen Namen mit mindestens 2 Zeichen eingeben");
        return clean;
    }

    // ── Eingereichte Fragen säubern ────────────────────────
    sealed record CleanQuestionResult(string Q, List<string> Options, int Answer, string Kind, int D);
    static CleanQuestionResult CleanQuestion(JsonObject b)
    {
        var q = Js.Str(b["q"], 500);
        Need(q.Length >= 3, 400, "Frage fehlt oder ist zu kurz");
        Need(b["options"] is JsonArray, 400, "Antworten fehlen");
        var options = ((JsonArray)b["options"]!).Select(o => Js.Str(o, 300)).ToList();
        Need(options.Count >= 2 && options.Count <= 6, 400, "2 bis 6 Antworten nötig");
        Need(!options.Any(o => o.Length == 0), 400, "Leere Antwort");
        Need(options.Select(o => o.ToLowerInvariant()).Distinct(StringComparer.Ordinal).Count() == options.Count, 400, "Antworten doppelt");
        var answer = Js.NumberOf(b, "answer");
        Need(Js.IsInteger(answer) && answer >= 0 && answer < options.Count, 400, "Richtige Antwort fehlt");
        var dn = Js.NumberOf(b, "d");
        return new CleanQuestionResult(q, options, (int)answer, Js.AsString(b["kind"]) == "quiz" ? "quiz" : "exam", dn is 1 or 2 or 3 or 4 ? (int)dn : 2);
    }

    // Für Lehrlinge: Fragen ohne Lösung (Typ und Zahl der Lücken bleiben)
    static JsonObject SanitizeTree(JsonObject t)
    {
        var copy = (JsonObject)t.DeepClone();
        foreach (var n in (copy["nodes"] as JsonArray ?? []).OfType<JsonObject>())
            foreach (var kind in new[] { "quiz", "exam" })
                n[kind] = new JsonArray((n[kind] as JsonArray ?? []).OfType<JsonObject>().Select(x => (JsonNode)Shared.CleanQ(x, false)).ToArray());
        return copy;
    }

    static JsonObject Body(JsonNode? b) => b as JsonObject ?? new JsonObject();

    // ── Routen ─────────────────────────────────────────────
    /// <summary>Eine API-Anfrage bearbeiten. readBody liefert den geparsten JSON-Inhalt (oder wirft 400/413).</summary>
    public ApiResult Handle(string m, string p, string? cookieHeader, string remoteAddr, Func<JsonNode?> readBody)
        => HandleAs(m, p, GetUser(cookieHeader), remoteAddr, readBody);

    /// <summary>
    /// Wie <see cref="Handle"/>, aber mit bereits geprüftem Benutzer (oder null) statt Cookie.
    /// Die Blazor-Seiten rufen so dieselben Routen im Prozess auf – gleiche Rechteprüfung, gleiche Antworten.
    /// Aufrufer halten store.Db.Lock.
    /// </summary>
    public ApiResult HandleAs(string m, string p, SessionUser? sessionUser, string remoteAddr, Func<JsonNode?> readBody)
    {
        Match r;
        // Anmeldung
        if (p == "/api/session" && m == "GET")
            return Ok(new JsonObject { ["user"] = PublicUser(sessionUser), ["setup"] = new JsonObject { ["trainerExists"] = store.TrainerExists(), ["pinSet"] = PinIsSet() } });
        if (p == "/api/login" && m == "POST")
        {
            GuardFails(remoteAddr);
            var b = Body(readBody());
            var u = store.UserByName(Js.Truthy(b["name"]) ? Js.ToJsString(b["name"]) : "");
            if (u == null) { NoteFail(remoteAddr); throw Err(401, "Name oder Passwort falsch"); }
            if (!u.HasPassword)
            {
                // Profil aus der Zeit vor den Konten: Passwort wird beim ersten Anmelden festgelegt
                Need(u.Role != "trainer", 403, "Für dieses Trainer-Konto fehlt ein Passwort");
                if (!Js.Truthy(b["claim"])) throw Err(409, "Für dieses Profil wurde noch kein Passwort festgelegt", new JsonObject { ["needsPassword"] = true });
                var err = PwError(b["password"]);
                Need(err == null, 400, err!);
                SetPassword(u.Id, b["password"]!.GetValue<string>());
                return Ok(new JsonObject { ["user"] = PublicUser(u), ["created"] = true }, 200, SessionCookie(u.Id));
            }
            if (!CheckPassword(u.Id, b["password"])) { NoteFail(remoteAddr); throw Err(401, "Name oder Passwort falsch"); }
            return Ok(new JsonObject { ["user"] = PublicUser(u) }, 200, SessionCookie(u.Id));
        }
        if (p == "/api/logout" && m == "POST") return Ok(new JsonObject { ["ok"] = true }, 200, ClearCookie());
        if (p == "/api/register" && m == "POST")
        {
            var b = Body(readBody());
            var clean = ValidName(b["name"]);
            Need(!store.NameTaken(clean), 409, $"Den Namen „{clean}“ gibt es schon – bitte einen anderen wählen (z. B. mit Nachnamen)");
            var err = PwError(b["password"]);
            Need(err == null, 400, err!);
            var id = Db.Tx(() => { var uid = store.CreateUser(clean); SetPassword(uid, b["password"]!.GetValue<string>()); return uid; });
            return Ok(new JsonObject { ["user"] = PublicUser(store.GetUser(id)) }, 201, SessionCookie(id));
        }
        if (p == "/api/setup-trainer" && m == "POST")
        {
            Need(!store.TrainerExists(), 409, "Es gibt bereits ein Trainer-Konto – bitte dort anmelden");
            GuardFails(remoteAddr);
            var b = Body(readBody());
            if (PinIsSet() && !CheckPin(Js.Truthy(b["pin"]) ? Js.ToJsString(b["pin"]) : "")) { NoteFail(remoteAddr); throw Err(403, "Trainer-PIN falsch"); }
            var clean = ValidName(b["name"]);
            Need(!store.NameTaken(clean), 409, $"Den Namen „{clean}“ gibt es schon – bitte einen anderen wählen");
            var err = PwError(b["password"]);
            Need(err == null, 400, err!);
            var id = Db.Tx(() => { var uid = store.CreateUser(clean, "trainer"); SetPassword(uid, b["password"]!.GetValue<string>()); return uid; });
            return Ok(new JsonObject { ["user"] = PublicUser(store.GetUser(id)) }, 201, SessionCookie(id));
        }

        // Ab hier nur mit Anmeldung
        var user = sessionUser ?? throw Err(401, "Bitte anmelden");

        // Konten
        if (p == "/api/accounts" && m == "POST")
        {
            RequireTrainer(user);
            var b = Body(readBody());
            var clean = ValidName(b["name"]);
            Need(!store.NameTaken(clean), 409, $"Den Namen „{clean}“ gibt es schon");
            var err = PwError(b["password"]);
            Need(err == null, 400, err!);
            var role = Js.AsString(b["role"]) is string rl && Roles.Contains(rl) ? rl : "lehrling";
            var id = Db.Tx(() => { var uid = store.CreateUser(clean, role); SetPassword(uid, b["password"]!.GetValue<string>()); return uid; });
            return Ok(PublicUser(store.GetUser(id)), 201);
        }
        if ((r = Regex.Match(p, "^/api/accounts/([^/]+)$")).Success && m == "PATCH")
        {
            var target = RequireProfile(r.Groups[1].Value);
            var self = target.Id == user.Id;
            if (!self) RequireTrainer(user);
            var b = Body(readBody());
            if (b.ContainsKey("role"))
            {
                RequireTrainer(user);
                var role = Js.AsString(b["role"]);
                Need(role != null && Roles.Contains(role), 400, "Ungültige Rolle");
                Need(!(self && role != "trainer"), 400, "Die eigene Trainer-Rolle kann man sich nicht selbst entziehen");
                store.SetRole(target.Id, role!);
            }
            if (b.ContainsKey("password"))
            {
                if (self && target.HasPassword) Need(CheckPassword(target.Id, b["oldPassword"]), 403, "Bisheriges Passwort falsch");
                var err = PwError(b["password"]);
                Need(err == null, 400, err!);
                SetPassword(target.Id, b["password"]!.GetValue<string>());
                if (self) return Ok(new JsonObject { ["ok"] = true }, 200, SessionCookie(target.Id));
            }
            return Ok(new JsonObject { ["ok"] = true, ["user"] = PublicUser(store.GetUser(target.Id)) });
        }

        // Profile
        if (p == "/api/profiles" && m == "GET")
        {
            var list = store.ListUsers().Where(x => user.Role == "trainer" || x.Id == user.Id)
                .Select(u => (JsonNode)new JsonObject { ["id"] = u.Id, ["name"] = u.Name, ["role"] = u.Role, ["hasPassword"] = u.HasPassword, ["updatedAt"] = u.UpdatedAt });
            return Ok(new JsonObject { ["profiles"] = new JsonArray(list.ToArray()) });
        }
        if ((r = Regex.Match(p, "^/api/profiles/([^/]+)$")).Success)
        {
            var target = RequireProfile(r.Groups[1].Value);
            if (m == "PATCH")
            {
                RequireAccess(user, target.Id);
                var b = Body(readBody());
                var clean = ValidName(b["name"]);
                Need(!store.NameTaken(clean, target.Id), 409, $"Den Namen „{clean}“ gibt es schon");
                store.RenameUser(target.Id, clean);
                return Ok(new JsonObject { ["id"] = target.Id, ["name"] = clean });
            }
            if (m == "DELETE")
            {
                RequireTrainer(user);
                Need(target.Id != user.Id, 400, "Das eigene Konto kann man nicht löschen");
                store.Backup(BackupDir);
                store.RemoveUser(target.Id);
                return Ok(new JsonObject { ["ok"] = true });
            }
        }

        // Fortschritt
        if (p == "/api/progress-all" && m == "GET")
        {
            RequireTrainer(user);
            var list = store.ListUsers().Where(u => u.Role == "lehrling")
                .Select(u => (JsonNode)new JsonObject { ["id"] = u.Id, ["name"] = u.Name, ["data"] = store.GetState(u.Id) });
            return Ok(new JsonObject { ["profiles"] = new JsonArray(list.ToArray()) });
        }
        if ((r = Regex.Match(p, "^/api/progress/([^/]+)$")).Success)
        {
            var target = RequireProfile(r.Groups[1].Value);
            RequireAccess(user, target.Id);
            if (m == "GET") return Ok(store.GetState(target.Id));
            if (m == "PATCH") return Ok(PatchProgress(target, Body(readBody())));
            if (m == "DELETE")
            {
                // Zurücksetzen: Haken, Markierungen, Notizen und Übungsstatistik (Prüfungsergebnisse bleiben)
                Db.Tx(() =>
                {
                    foreach (var t in new[] { "checks", "seen", "notes", "practice", "practiced", "quiz_results" }) Db.Run($"DELETE FROM {t} WHERE user_id = ?", target.Id);
                    store.Touch(target.Id);
                });
                return Ok(store.GetState(target.Id));
            }
            if (m == "PUT")
            {
                // Kompletten Stand einspielen (Import) – nur Trainer
                RequireTrainer(user);
                ImportProgress(target.Id, readBody());
                return Ok(store.GetState(target.Id));
            }
        }

        // Übungsmodus: eine Antwort prüfen (nur für sich selbst, nicht benotet)
        if (p == "/api/practice/check" && m == "POST") return Ok(CheckPractice(user, Body(readBody())));

        // Semesterprüfungen
        if (p == "/api/exams" && m == "POST") return Ok(StartExam(user, Body(readBody())), 201);
        if ((r = Regex.Match(p, @"^/api/exams/([\w-]{1,40})/submit$")).Success && m == "POST") return Ok(SubmitExam(user, r.Groups[1].Value, Body(readBody())));

        // Skilltree
        if (p == "/api/tree")
        {
            if (m == "GET")
            {
                var t = store.ReadTree();
                return Ok(new JsonObject { ["custom"] = store.TreeIsCustom(), ["tree"] = user.Role == "trainer" ? t : SanitizeTree(t) });
            }
            RequireTrainer(user);
            if (m == "PUT")
            {
                var tree = readBody();
                store.Backup(BackupDir);
                Db.Tx(() =>
                {
                    if (tree is not JsonObject to) throw Err(400, Store.TreeError(tree) ?? "„tracks“ und „nodes“ fehlen");
                    store.WriteTree(to);
                    store.MarkTreeCustom();
                });
                return Ok(new JsonObject { ["ok"] = true, ["tree"] = store.ReadTree() });
            }
            if (m == "DELETE")
            {
                store.Backup(BackupDir);
                Db.Tx(store.ResetTree);
                return Ok(new JsonObject { ["ok"] = true, ["tree"] = store.ReadTree() });
            }
        }

        // Standardfragen abgleichen: GET = Vorschau, POST = ausführen (nur Trainer)
        if (p == "/api/tree/sync")
        {
            RequireTrainer(user);
            if (m == "GET") return Ok(Sync.Summary(Sync.MakePlan(store, store.LoadDefaultTree())));
            if (m == "POST")
            {
                store.Backup(BackupDir);
                var s = Sync.Summary(Sync.Apply(store, store.LoadDefaultTree()));
                s["tree"] = store.ReadTree();
                return Ok(s);
            }
        }

        // Eingereichte Fragen
        if (p == "/api/suggestions")
        {
            if (m == "GET")
            {
                var rows = user.Role == "trainer"
                    ? Db.All("SELECT * FROM suggestions ORDER BY created_at")
                    : Db.All("SELECT * FROM suggestions WHERE author_id = ? ORDER BY created_at", user.Id);
                return Ok(new JsonObject { ["suggestions"] = new JsonArray(rows.Select(x => (JsonNode)Store.SuggRow(x)!).ToArray()) });
            }
            if (m == "POST")
            {
                var b = Body(readBody());
                var nodeId = Js.Str(b["nodeId"], 64);
                Need(NodeRe.IsMatch(nodeId) && store.SkillExists(nodeId), 400, "Ungültiger Skill");
                var qc = CleanQuestion(b);
                Need(Db.Get("SELECT COUNT(*) AS n FROM suggestions")!.L("n") < MaxSuggestions, 507, "Zu viele Einreichungen gespeichert");
                var id = "s" + Js.Base36(Js.NowMs()) + Js.RandomHex(3);
                Db.Run("""
                    INSERT INTO suggestions (id, skill_id, kind, q, options, answer, d, comment, author_id, author_name, status, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
                    """, id, nodeId, qc.Kind, qc.Q, Js.Stringify(new JsonArray(qc.Options.Select(o => (JsonNode)JsonValue.Create(o)!).ToArray())), qc.Answer, qc.D,
                    Js.Str(b["comment"], 500), user.Id, user.Name, Js.NowIso());
                return Ok(Store.SuggRow(Db.Get("SELECT * FROM suggestions WHERE id = ?", id)), 201);
            }
        }
        if ((r = Regex.Match(p, @"^/api/suggestions/([\w-]{1,40})$")).Success)
        {
            var cur = Store.SuggRow(Db.Get("SELECT * FROM suggestions WHERE id = ?", r.Groups[1].Value));
            Need(cur != null, 404, "Einreichung nicht gefunden");
            var curId = Js.ToJsString(cur!["id"]);
            if (m == "PATCH")
            {
                RequireTrainer(user);
                var b = Body(readBody());
                var status = Js.AsString(b["status"]);
                Need(status is "pending" or "accepted" or "rejected", 400, "Ungültiger Status");
                var next = (JsonObject)cur.DeepClone();
                if (b.ContainsKey("q"))
                {
                    var merged = (JsonObject)cur.DeepClone();
                    foreach (var (k, v) in b) merged[k] = v?.DeepClone();
                    var c = CleanQuestion(merged);
                    next["q"] = c.Q;
                    next["options"] = new JsonArray(c.Options.Select(o => (JsonNode)JsonValue.Create(o)!).ToArray());
                    next["answer"] = c.Answer;
                    next["kind"] = c.Kind;
                    next["d"] = c.D;
                }
                Db.Tx(() =>
                {
                    var t = Js.NowIso();
                    Db.Run("UPDATE suggestions SET q = ?, options = ?, answer = ?, kind = ?, d = ?, status = ?, note = ?, decided_at = ?, decided_by = ? WHERE id = ?",
                        next["q"], Js.Stringify(next["options"]), next["answer"], next["kind"], next["d"], status, Js.Str(b["note"], 500),
                        status == "pending" ? null : t, status == "pending" ? null : user.Name, curId);
                    // Freigeben: Frage direkt in den Skilltree übernehmen (in derselben Transaktion)
                    if (status == "accepted" && Db.Get("SELECT 1 AS x FROM questions WHERE sid = ?", curId) == null)
                    {
                        var nodeId = Js.ToJsString(next["nodeId"]);
                        Need(store.SkillExists(nodeId), 409, "Den Skill gibt es nicht mehr");
                        var kind = Js.ToJsString(next["kind"]);
                        var pos = Db.Get("SELECT COALESCE(MAX(pos), -1) + 1 AS p FROM questions WHERE skill_id = ? AND kind = ?", nodeId, kind)!.L("p");
                        Db.Run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, sid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                            "q_" + Js.RandomHex(6), nodeId, kind, pos, next["q"], Js.Stringify(next["options"]), next["answer"], kind == "exam" ? next["d"] : null, curId);
                        store.MarkTreeCustom();
                    }
                });
                return Ok(Store.SuggRow(Db.Get("SELECT * FROM suggestions WHERE id = ?", curId)));
            }
            if (m == "DELETE")
            {
                Need(user.Role == "trainer" || (Js.AsString(cur["status"]) == "pending" && Js.AsString(cur["author"]?["id"]) == user.Id), 403,
                    "Nur eigene Fragen, die noch in Prüfung sind, können zurückgezogen werden");
                Db.Run("DELETE FROM suggestions WHERE id = ?", curId);
                return Ok(new JsonObject { ["ok"] = true });
            }
        }

        throw Err(404, "Unbekannter Endpunkt");
    }

    // ── Fortschritt in einzelnen Änderungen ────────────────
    // body: { checks: { set, unset }, seen: { set, unset }, notes: { upsert: { reqId: { text, links } }, remove }, settings: { autoCollapse, collapsed } }
    JsonObject PatchProgress(User target, JsonObject b)
    {
        static List<JsonNode?> ArrOf(JsonNode? o, string k) => o is JsonObject x && x[k] is JsonArray a ? a.ToList() : [];
        var set = ArrOf(b["checks"], "set");
        var unset = ArrOf(b["checks"], "unset");
        var upsert = b["notes"] is JsonObject no && no["upsert"] is JsonObject up ? up : new JsonObject();
        var remove = ArrOf(b["notes"], "remove");
        var seenSet = ArrOf(b["seen"], "set");
        var seenUnset = ArrOf(b["seen"], "unset");
        Need(set.Count + unset.Count + upsert.Count + remove.Count + seenSet.Count + seenUnset.Count <= 2000, 413, "Zu viele Änderungen auf einmal");
        var t = Js.NowIso();
        var checkedO = new JsonObject();
        var seen = new JsonObject();
        Db.Tx(() =>
        {
            foreach (var idN in set)
            {
                var id = Js.AsString(idN);
                Need(id != null && ReqRe.IsMatch(id) && store.ReqExists(id), 400, $"Unbekannte Anforderung: {(idN == null ? "null" : Js.ToJsString(idN))}");
                Db.Run("INSERT OR IGNORE INTO checks (user_id, req_id, checked_at) VALUES (?, ?, ?)", target.Id, id, t);
                checkedO[id!] = Db.Get("SELECT checked_at FROM checks WHERE user_id = ? AND req_id = ?", target.Id, id)!.S("checked_at");
            }
            foreach (var idN in unset) if (Js.AsString(idN) is string id) Db.Run("DELETE FROM checks WHERE user_id = ? AND req_id = ?", target.Id, id);
            // „Angeschaut“: Anforderung oder Skill gelesen, aber noch nicht erledigt
            foreach (var idN in seenUnset) if (Js.AsString(idN) is string id) Db.Run("DELETE FROM seen WHERE user_id = ? AND item_id = ?", target.Id, id);
            foreach (var idN in seenSet)
            {
                var id = Js.AsString(idN);
                Need(id != null && ReqRe.IsMatch(id) && (store.ReqExists(id) || store.SkillExists(id)), 400,
                    $"Unbekannte Anforderung oder unbekannter Skill: {(idN == null ? "null" : Js.ToJsString(idN))}");
                if (store.ReqExists(id!) && Db.Get("SELECT 1 AS x FROM checks WHERE user_id = ? AND req_id = ?", target.Id, id) != null) continue; // schon erledigt
                Db.Run("INSERT OR IGNORE INTO seen (user_id, item_id, seen_at) VALUES (?, ?, ?)", target.Id, id, t);
                seen[id!] = Db.Get("SELECT seen_at FROM seen WHERE user_id = ? AND item_id = ?", target.Id, id)!.S("seen_at");
            }
            // Erledigt schlägt „angeschaut“
            foreach (var idN in set) Db.Run("DELETE FROM seen WHERE user_id = ? AND item_id = ?", target.Id, Js.AsString(idN));
            foreach (var (id, v) in upsert)
            {
                Need(ReqRe.IsMatch(id), 400, "Ungültige Anforderung");
                var vo = v as JsonObject;
                var text = Js.Str(vo?["text"], 20000);
                var links = new JsonArray((vo?["links"] as JsonArray ?? []).Take(50)
                    .Select(l => new JsonObject { ["label"] = Js.Str((l as JsonObject)?["label"], 200), ["url"] = Js.Str((l as JsonObject)?["url"], 2000) })
                    .Where(l => Regex.IsMatch(l["url"]!.GetValue<string>(), "^https?://", RegexOptions.IgnoreCase)).Select(l => (JsonNode)l).ToArray());
                if (text.Length == 0 && links.Count == 0) Db.Run("DELETE FROM notes WHERE user_id = ? AND req_id = ?", target.Id, id);
                else Db.Run("""
                    INSERT INTO notes (user_id, req_id, text, links, updated_at) VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT (user_id, req_id) DO UPDATE SET text = excluded.text, links = excluded.links, updated_at = excluded.updated_at
                    """, target.Id, id, text, Js.Stringify(links), t);
            }
            foreach (var idN in remove) if (Js.AsString(idN) is string id) Db.Run("DELETE FROM notes WHERE user_id = ? AND req_id = ?", target.Id, id);
            if (b["settings"] is JsonObject st)
            {
                var next = (JsonObject)(store.GetUser(target.Id)!.Settings).DeepClone();
                if (Js.IsBool(st["autoCollapse"])) next["autoCollapse"] = st["autoCollapse"]!.GetValue<bool>();
                if (st["collapsed"] is JsonObject col)
                {
                    var c = new JsonObject();
                    foreach (var (k, v) in col) if (KeyRe.IsMatch(k) && Js.IsBool(v)) c[k] = v!.GetValue<bool>();
                    next["collapsed"] = c;
                }
                store.SetSettings(target.Id, next);
            }
            store.Touch(target.Id);
        });
        return new JsonObject { ["ok"] = true, ["checked"] = checkedO, ["seen"] = seen, ["savedAt"] = t };
    }

    void ImportProgress(string id, JsonNode? raw)
    {
        Need(raw is JsonObject ro && ro["checked"] is JsonObject, 400, "Feld „checked“ fehlt");
        var o = (JsonObject)raw!;
        var checkedO = (JsonObject)o["checked"]!;
        store.Backup(BackupDir);
        Db.Tx(() =>
        {
            foreach (var t in new[] { "checks", "seen", "notes", "quiz_results" }) Db.Run($"DELETE FROM {t} WHERE user_id = ?", id);
            string AtOf(JsonNode? at) => Js.IsString(at) ? at!.GetValue<string>() : Js.NowIso();
            foreach (var (rid, at) in checkedO)
                if (Js.Truthy(at) && ReqRe.IsMatch(rid)) Db.Run("INSERT OR IGNORE INTO checks (user_id, req_id, checked_at) VALUES (?, ?, ?)", id, rid, AtOf(at));
            if (o["seen"] is JsonObject seen)
                foreach (var (iid, at) in seen)
                    if (Js.Truthy(at) && ReqRe.IsMatch(iid) && !Js.Truthy(checkedO[iid])) Db.Run("INSERT OR IGNORE INTO seen (user_id, item_id, seen_at) VALUES (?, ?, ?)", id, iid, AtOf(at));
            if (o["notes"] is JsonObject notes)
                foreach (var (rid, v) in notes)
                    if (v is JsonObject vo && ReqRe.IsMatch(rid))
                        Db.Run("INSERT OR IGNORE INTO notes (user_id, req_id, text, links, updated_at) VALUES (?, ?, ?, ?, ?)", id, rid, Js.Str(vo["text"], 20000),
                            Js.Stringify(vo["links"] as JsonArray ?? new JsonArray()), Js.Truthy(vo["at"]) ? vo["at"] : Js.NowIso());
            if (o["quiz"] is JsonObject quiz)
                foreach (var (sid, v) in quiz)
                    if (v is JsonObject vo && Js.Truthy(vo["passed"]) && NodeRe.IsMatch(sid))
                        Db.Run("INSERT OR IGNORE INTO quiz_results (user_id, skill_id, passed_at, score, total) VALUES (?, ?, ?, ?, ?)", id, sid,
                            Js.Truthy(vo["at"]) ? vo["at"] : Js.NowIso(), vo["score"], vo["total"]);
            store.Touch(id);
        });
    }

    // ── Übungsmodus ────────────────────────────────────────
    // Lernblöcke: jede Frage startet in Block 1. Richtig → ein Block weiter (höchstens 5), falsch → zurück in Block 1.
    JsonObject CheckPractice(SessionUser user, JsonObject b)
    {
        var id = Js.AsString(b["id"]) ?? "";
        Need(id.Length > 0 && id.Length <= 80, 400, "Frage fehlt");
        var q = store.QuestionById(id);
        Need(q != null, 404, "Diese Frage gibt es nicht (mehr)");
        var given = Shared.SanitizeAnswer(q!, b["answer"], !b.ContainsKey("answer"));
        Need(given != null, 400, "Ungültige Antwort");
        var correct = Shared.IsCorrect(q!, given);
        var t = Js.NowIso();
        var skill = Js.ToJsString(q!["skill"]);
        var prev = Db.Get("SELECT box FROM practice WHERE user_id = ? AND question_id = ?", user.Id, id);
        var fromBox = prev?.L("box") ?? 1;
        var box = correct ? Math.Min(Boxes, fromBox + 1) : 1;
        Db.Run("""
            INSERT INTO practice (user_id, question_id, n, ok, last_ok, last_at, box) VALUES (?, ?, 1, ?, ?, ?, ?)
            ON CONFLICT (user_id, question_id) DO UPDATE SET n = n + 1, ok = ok + excluded.ok, last_ok = excluded.last_ok,
            last_at = excluded.last_at, box = excluded.box
            """, user.Id, id, correct ? 1 : 0, correct ? 1 : 0, t, box);
        var s = Db.Get("SELECT n, ok, last_ok, last_at, box FROM practice WHERE user_id = ? AND question_id = ?", user.Id, id)!;
        // „🎯 Geübt“: sind jetzt alle Fragen des Skills zuletzt richtig, einmalig vermerken
        var practiced = Db.Get("SELECT practiced_at FROM practiced WHERE user_id = ? AND skill_id = ?", user.Id, skill)?.S("practiced_at");
        var newlyPracticed = false;
        if (practiced == null && correct)
        {
            var c = Db.Get("""
                SELECT COUNT(*) AS total, SUM(CASE WHEN p.last_ok = 1 THEN 1 ELSE 0 END) AS ok
                FROM questions q LEFT JOIN practice p ON p.question_id = q.id AND p.user_id = ?
                WHERE q.skill_id = ?
                """, user.Id, skill)!;
            if (c.L("total") > 0 && c.L("ok") == c.L("total"))
            {
                Db.Run("INSERT OR IGNORE INTO practiced (user_id, skill_id, practiced_at) VALUES (?, ?, ?)", user.Id, skill, t);
                practiced = t;
                newlyPracticed = true;
            }
        }
        return new JsonObject
        {
            ["correct"] = correct, ["answer"] = Shared.Solution(q),
            ["stats"] = new JsonObject { ["n"] = s.J("n"), ["ok"] = s.J("ok"), ["lastOk"] = s.L("last_ok") != 0, ["at"] = s.J("last_at"), ["box"] = s.J("box") },
            ["fromBox"] = fromBox, ["box"] = s.J("box"), ["finished"] = s.L("box") == Boxes && fromBox < Boxes,
            ["skill"] = skill, ["practiced"] = practiced, ["newlyPracticed"] = newlyPracticed
        };
    }

    // ── Semesterprüfungen ──────────────────────────────────
    JsonObject StartExam(SessionUser user, JsonObject b)
    {
        var year = Js.NumberOf(b, "year");
        var sem = Js.NumberOf(b, "sem");
        var lv = b.ContainsKey("level") ? Js.ToJsString(b["level"]) : "undefined";
        var level = lv is "1" or "2" or "3" or "4" or "mix" ? lv : "2";
        var semester = Shared.Semesters(store.ReadTree()).FirstOrDefault(s => s.Year == year && s.Sem == sem);
        Need(semester != null, 400, "Unbekanntes Semester");
        var pool = Shared.ExamPool(semester!, level);
        double count;
        if (Js.AsString(b["count"]) == "all") count = pool.Count;
        else
        {
            var c = Js.NumberOf(b, "count");
            if (double.IsNaN(c) || c == 0) c = 10;
            count = Math.Max(1, Math.Min(Math.Min(c, pool.Count), 100));
        }
        Need(pool.Count > 0, 400, "Für diese Auswahl gibt es keine Fragen");
        var questions = Shared.PickQuestions(pool, count).Select(q =>
        {
            var o = Shared.CleanQ(q);
            o["d"] = q["d"]?.DeepClone();
            o["node"] = q["node"]?.DeepClone();
            o["kind"] = q["kind"]?.DeepClone();
            return o;
        }).ToList();
        var id = "x" + Js.Base36(Js.NowMs()) + Js.RandomHex(4);
        var qArr = new JsonArray(questions.Select(x => (JsonNode)x.DeepClone()).ToArray());
        Db.Tx(() =>
        {
            // Alte, nie abgegebene Prüfungen aufräumen
            Db.Run("DELETE FROM exam_attempts WHERE user_id = ? AND status = 'running' AND started_at < ?", user.Id,
                Js.Iso(DateTimeOffset.FromUnixTimeMilliseconds(Js.NowMs() - (long)ExamTtlMs)));
            Db.Run("INSERT INTO exam_attempts (id, user_id, year, sem, level, gen, status, questions, started_at) VALUES (?, ?, ?, ?, ?, ?, 'running', ?, ?)",
                id, user.Id, (long)year, (long)sem, level, 0, Js.Stringify(qArr), Js.NowIso());
        });
        var pub = questions.Select(q => { var c = (JsonObject)q.DeepClone(); c.Remove("answer"); c.Remove("answers"); return (JsonNode)c; });
        return new JsonObject { ["id"] = id, ["year"] = year, ["sem"] = sem, ["level"] = level, ["questions"] = new JsonArray(pub.ToArray()) };
    }

    JsonObject SubmitExam(SessionUser user, string id, JsonObject b)
    {
        var row = Db.Get("SELECT * FROM exam_attempts WHERE id = ? AND user_id = ?", id, user.Id);
        Need(row != null, 404, "Prüfung nicht gefunden");
        Need(row!.S("status") == "running", 409, "Diese Prüfung wurde bereits abgegeben");
        Need(Js.NowMs() - Js.ParseDateMs(row.S("started_at")) < ExamTtlMs, 410, "Die Prüfung ist abgelaufen – bitte neu starten");
        var questions = (Js.Parse(row.S("questions")) as JsonArray ?? []).Cast<JsonObject>().ToList();
        var raw = b["answers"];
        var answers = new JsonObject();
        for (var i = 0; i < questions.Count; i++)
        {
            JsonNode? given; bool missing;
            if (raw is JsonObject ro) { missing = !ro.TryGetPropertyValue(i.ToString(), out given); }
            else if (raw is JsonArray ra) { missing = i >= ra.Count; given = missing ? null : ra[i]; }
            else { missing = true; given = null; }
            var a = Shared.SanitizeAnswer(questions[i], given, missing);
            if (a != null) answers[i.ToString()] = a;
        }
        var correct = questions.Where((q, i) => answers[i.ToString()] is JsonNode a && Shared.IsCorrect(q, a)).Count();
        var total = questions.Count;
        var pct = Shared.Pct(correct, total);
        var g = Shared.GradeOf(pct);
        var t = Js.NowIso();
        Db.Tx(() =>
        {
            Db.Run("UPDATE exam_attempts SET status = 'done', answers = ?, correct = ?, total = ?, pct = ?, grade = ?, finished_at = ? WHERE id = ?",
                Js.Stringify(answers), correct, total, pct, g, t, id);
            store.Touch(user.Id);
        });
        return new JsonObject
        {
            ["rec"] = new JsonObject
            {
                ["id"] = id, ["year"] = row.J("year"), ["sem"] = row.J("sem"), ["level"] = row.J("level"), ["gen"] = row.L("gen") != 0,
                ["correct"] = correct, ["total"] = total, ["pct"] = pct, ["grade"] = g, ["at"] = t
            },
            ["review"] = new JsonArray(questions.Select((q, i) => (JsonNode)new JsonObject
            {
                ["answer"] = Shared.Solution(q), ["given"] = answers[i.ToString()]?.DeepClone()
            }).ToArray())
        };
    }
}
