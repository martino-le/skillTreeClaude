using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using SkillTree.Domain;
using SkillTree.Infrastructure;

namespace SkillTree.Data;

public sealed record User(string Id, string Name, string Role, bool HasPassword, long Pwv, JsonObject Settings, string CreatedAt, string UpdatedAt);

/// <summary>
/// Datenbank des Skilltrees (wie server/db.js): gleiche Tabellen, gleiche Datei data/skilltree.db.
/// Tabellen siehe Kommentar in server/db.js. Die einmalige Übernahme der JSON-Dateien aus der Zeit vor
/// SQLite (data/profiles, accounts.json …) gibt es nur im alten Node-Server.
/// </summary>
public sealed class Store : IDisposable
{
    const int SchemaVersion = 1;
    const string Schema = """
        CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          name_norm TEXT NOT NULL UNIQUE,
          role TEXT NOT NULL DEFAULT 'lehrling' CHECK (role IN ('lehrling', 'trainer')),
          pw_salt TEXT, pw_hash TEXT,
          pwv INTEGER NOT NULL DEFAULT 0,
          settings TEXT NOT NULL DEFAULT '{}',
          created_at TEXT NOT NULL, updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tracks (id TEXT PRIMARY KEY, pos INTEGER NOT NULL, name TEXT NOT NULL, icon TEXT, color TEXT);
        CREATE TABLE IF NOT EXISTS skills (
          id TEXT PRIMARY KEY, pos INTEGER NOT NULL, track TEXT NOT NULL, year INTEGER NOT NULL,
          title TEXT NOT NULL, descr TEXT NOT NULL DEFAULT '', requires_all INTEGER NOT NULL DEFAULT 0,
          extra TEXT NOT NULL DEFAULT '{}'
        );
        CREATE TABLE IF NOT EXISTS skill_prereqs (skill_id TEXT NOT NULL, prereq_id TEXT NOT NULL, pos INTEGER NOT NULL, PRIMARY KEY (skill_id, prereq_id));
        CREATE TABLE IF NOT EXISTS requirements (
          id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, k TEXT NOT NULL, pos INTEGER NOT NULL,
          t TEXT NOT NULL, lj INTEGER, wo TEXT, wann TEXT, wer TEXT, extra TEXT NOT NULL DEFAULT '{}'
        );
        CREATE TABLE IF NOT EXISTS questions (
          id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('quiz', 'exam')),
          pos INTEGER NOT NULL, q TEXT NOT NULL, options TEXT NOT NULL, answer INTEGER NOT NULL, d INTEGER, sid TEXT,
          type TEXT NOT NULL DEFAULT 'single', answers TEXT
        );
        CREATE INDEX IF NOT EXISTS questions_skill ON questions (skill_id, kind, pos);
        CREATE TABLE IF NOT EXISTS checks (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          req_id TEXT NOT NULL, checked_at TEXT NOT NULL, PRIMARY KEY (user_id, req_id)
        );
        CREATE TABLE IF NOT EXISTS seen (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          item_id TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY (user_id, item_id)
        );
        CREATE TABLE IF NOT EXISTS practice (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          question_id TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, ok INTEGER NOT NULL DEFAULT 0,
          last_ok INTEGER NOT NULL DEFAULT 0, last_at TEXT NOT NULL, box INTEGER NOT NULL DEFAULT 1,
          PRIMARY KEY (user_id, question_id)
        );
        CREATE TABLE IF NOT EXISTS practiced (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          skill_id TEXT NOT NULL, practiced_at TEXT NOT NULL, PRIMARY KEY (user_id, skill_id)
        );
        CREATE TABLE IF NOT EXISTS notes (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          req_id TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', links TEXT NOT NULL DEFAULT '[]', updated_at TEXT NOT NULL,
          PRIMARY KEY (user_id, req_id)
        );
        CREATE TABLE IF NOT EXISTS quiz_results (
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          skill_id TEXT NOT NULL, passed_at TEXT NOT NULL, score INTEGER, total INTEGER, PRIMARY KEY (user_id, skill_id)
        );
        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          skill_id TEXT NOT NULL, correct INTEGER NOT NULL, total INTEGER NOT NULL, passed INTEGER NOT NULL, at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS exam_attempts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          year INTEGER NOT NULL, sem INTEGER NOT NULL, level TEXT NOT NULL, gen INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL CHECK (status IN ('running', 'done')),
          questions TEXT NOT NULL DEFAULT '[]', answers TEXT NOT NULL DEFAULT '{}',
          correct INTEGER, total INTEGER, pct INTEGER, grade INTEGER,
          started_at TEXT NOT NULL, finished_at TEXT
        );
        CREATE INDEX IF NOT EXISTS exam_user ON exam_attempts (user_id, status);
        CREATE TABLE IF NOT EXISTS suggestions (
          id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, kind TEXT NOT NULL, q TEXT NOT NULL, options TEXT NOT NULL,
          answer INTEGER NOT NULL, d INTEGER, comment TEXT NOT NULL DEFAULT '',
          author_id TEXT, author_name TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected')),
          note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, decided_at TEXT, decided_by TEXT
        );
        """;

    static readonly CultureInfo De = CultureInfo.GetCultureInfo("de-DE");
    static readonly Regex Ws = new(@"\s+");

    public Db Db { get; }
    public string File => Db.File;
    readonly string _root;

    public Store(string dataDir, string root, Action<string> log)
    {
        _root = root;
        Directory.CreateDirectory(dataDir);
        Db = new Db(Path.Combine(dataDir, "skilltree.db"));
        Db.Exec(Schema);
        // Ältere Datenbanken: Spalten nachrüsten (wie server/db.js)
        if (!Db.All("PRAGMA table_info(practice)").Any(c => c.S("name") == "box"))
            Db.Exec("ALTER TABLE practice ADD COLUMN box INTEGER NOT NULL DEFAULT 1; UPDATE practice SET box = 2 WHERE last_ok = 1;");
        if (!Db.All("PRAGMA table_info(questions)").Any(c => c.S("name") == "type"))
            Db.Exec("ALTER TABLE questions ADD COLUMN type TEXT NOT NULL DEFAULT 'single'; ALTER TABLE questions ADD COLUMN answers TEXT;");

        // Ersteinrichtung
        if (Js.ToNumber(GetMeta("schema_version", JsonValue.Create(0))) < SchemaVersion) SetMeta("schema_version", JsonValue.Create(SchemaVersion));
        if (Db.Get("SELECT 1 AS x FROM skills LIMIT 1") == null) ResetTree();
        if (!Js.Truthy(GetMeta("session_secret"))) SetMeta("session_secret", JsonValue.Create(Js.RandomHex(32)));
        if (System.IO.File.Exists(Path.Combine(dataDir, "accounts.json")) || Directory.Exists(Path.Combine(dataDir, "profiles")))
            log("Hinweis: JSON-Daten aus der Zeit vor SQLite gefunden – sie werden nur vom alten Node-Server (node server.js) übernommen.");
    }

    public void Dispose() => Db.Dispose();

    // ── Meta ──
    public JsonNode? GetMeta(string k, JsonNode? fallback = null)
    {
        var r = Db.Get("SELECT value FROM meta WHERE key = ?", k);
        return r == null ? fallback : Js.ParseOr(r.S("value"), fallback);
    }
    public void SetMeta(string k, JsonNode? v) =>
        Db.Run("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", k, Js.Stringify(v));

    // ── Benutzer ──
    public static string NormName(string? n) => Ws.Replace((n ?? "").Trim(), " ").ToLower(De);

    static User? UserOf(Row? r) => r == null ? null : new User(r.S("id")!, r.S("name")!, r.S("role")!, r.S("pw_hash") != null, r.L("pwv"),
        Js.ParseOr(r.S("settings"), new JsonObject()) as JsonObject ?? new JsonObject(), r.S("created_at")!, r.S("updated_at")!);

    public List<User> ListUsers() => Db.All("SELECT * FROM users ORDER BY name COLLATE NOCASE").Select(r => UserOf(r)!).ToList();
    public User? GetUser(string id) => UserOf(Db.Get("SELECT * FROM users WHERE id = ?", id));
    public User? UserByName(string name) => UserOf(Db.Get("SELECT * FROM users WHERE name_norm = ?", NormName(name)));
    public bool NameTaken(string name, string exceptId = "") => Db.Get("SELECT 1 AS x FROM users WHERE name_norm = ? AND id <> ?", NormName(name), exceptId) != null;
    public Row? Secret(string id) => Db.Get("SELECT pw_salt, pw_hash, pwv FROM users WHERE id = ?", id);

    public string CreateUser(string name, string role = "lehrling")
    {
        var b = SlugFor(name);
        var uid = b;
        for (var i = 2; Db.Get("SELECT 1 AS x FROM users WHERE id = ?", uid) != null; i++) uid = $"{b}-{i}";
        var t = Js.NowIso();
        Db.Run("INSERT INTO users (id, name, name_norm, role, pw_salt, pw_hash, pwv, settings, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            uid, name, NormName(name), role, null, null, 0, "{}", t, t);
        return uid;
    }
    public void RenameUser(string id, string name) => Db.Run("UPDATE users SET name = ?, name_norm = ?, updated_at = ? WHERE id = ?", name, NormName(name), Js.NowIso(), id);
    public void SetRole(string id, string role) => Db.Run("UPDATE users SET role = ?, updated_at = ? WHERE id = ?", role, Js.NowIso(), id);
    public void SetPassword(string id, string salt, string hash) => Db.Run("UPDATE users SET pw_salt = ?, pw_hash = ?, pwv = pwv + 1, updated_at = ? WHERE id = ?", salt, hash, Js.NowIso(), id);
    public void SetSettings(string id, JsonObject s) => Db.Run("UPDATE users SET settings = ?, updated_at = ? WHERE id = ?", Js.Stringify(s), Js.NowIso(), id);
    public void RemoveUser(string id) => Db.Run("DELETE FROM users WHERE id = ?", id);
    public bool TrainerExists() => Db.Get("SELECT 1 AS x FROM users WHERE role = 'trainer' AND pw_hash IS NOT NULL") != null;
    public void Touch(string id) => Db.Run("UPDATE users SET updated_at = ? WHERE id = ?", Js.NowIso(), id);

    public static string SlugFor(string name)
    {
        var s = name.ToLowerInvariant().Replace("ä", "ae").Replace("ö", "oe").Replace("ü", "ue").Replace("ß", "ss");
        s = Regex.Replace(s, "[^a-z0-9]+", "-");
        s = Regex.Replace(s, "^-+|-+$", "");
        if (s.Length > 40) s = s[..40];
        return s.Length > 0 ? s : "profil";
    }

    // ── Skilltree ──
    public JsonObject ReadTree(bool withAnswers = true)
    {
        var tracks = new JsonArray(Db.All("SELECT id, name, icon, color FROM tracks ORDER BY pos")
            .Select(r => (JsonNode)new JsonObject { ["id"] = r.J("id"), ["name"] = r.J("name"), ["icon"] = r.J("icon"), ["color"] = r.J("color") }).ToArray());
        var prereqs = new Dictionary<string, JsonArray>();
        foreach (var r in Db.All("SELECT skill_id, prereq_id FROM skill_prereqs ORDER BY skill_id, pos"))
            (prereqs.TryGetValue(r.S("skill_id")!, out var l) ? l : prereqs[r.S("skill_id")!] = []).Add(r.S("prereq_id"));
        var reqs = new Dictionary<string, JsonArray>();
        foreach (var r in Db.All("SELECT * FROM requirements ORDER BY skill_id, pos"))
        {
            var req = new JsonObject { ["k"] = r.J("k") };
            if (Js.ParseOr(r.S("extra"), new JsonObject()) is JsonObject extra)
                foreach (var (k, v) in extra) req[k] = v?.DeepClone();
            foreach (var f in new[] { "lj", "wo", "wann", "wer" })
            {
                var v = r.J(f);
                if (v != null) req[f] = v; else req.Remove(f);
            }
            req["t"] = r.J("t");
            (reqs.TryGetValue(r.S("skill_id")!, out var l) ? l : reqs[r.S("skill_id")!] = []).Add(req);
        }
        var qs = new Dictionary<string, JsonArray>();
        foreach (var r in Db.All("SELECT * FROM questions ORDER BY skill_id, kind, pos"))
        {
            var item = Questions.FromRow(r, withAnswers);
            if (withAnswers && r.S("sid") != null) item["sid"] = r.S("sid");
            var key = r.S("skill_id") + "|" + r.S("kind");
            (qs.TryGetValue(key, out var l) ? l : qs[key] = []).Add(item);
        }
        var nodes = new JsonArray();
        foreach (var s in Db.All("SELECT * FROM skills ORDER BY pos"))
        {
            var id = s.S("id")!;
            var extra = Js.ParseOr(s.S("extra"), new JsonObject()) as JsonObject ?? new JsonObject();
            var n = new JsonObject { ["id"] = id, ["track"] = s.J("track"), ["year"] = s.J("year"), ["title"] = s.J("title"), ["desc"] = s.J("descr") };
            foreach (var (k, v) in extra) n[k] = v?.DeepClone();
            n["prereqs"] = prereqs.Remove(id, out var p) ? p : new JsonArray();
            n["reqs"] = reqs.Remove(id, out var rq) ? rq : new JsonArray();
            n["resources"] = extra["resources"]?.DeepClone() is JsonNode res && Js.Truthy(res) ? res : new JsonArray();
            n["quiz"] = qs.Remove(id + "|quiz", out var qz) ? qz : new JsonArray();
            n["exam"] = qs.Remove(id + "|exam", out var ex) ? ex : new JsonArray();
            if (s.L("requires_all") != 0) n["requiresAll"] = true;
            nodes.Add(n);
        }
        return new JsonObject
        {
            ["title"] = GetMeta("tree_title", JsonValue.Create("Skilltree")),
            ["renames"] = GetMeta("tree_renames", new JsonObject()),
            ["tracks"] = tracks,
            ["nodes"] = nodes
        };
    }

    /// <summary>Prüft einen kompletten Baum (z. B. aus dem Editor); Fehlermeldung oder null.</summary>
    public static string? TreeError(JsonNode? dn)
    {
        if (dn is not JsonObject d || d["tracks"] is not JsonArray tracks || d["nodes"] is not JsonArray nodes || tracks.Count == 0) return "„tracks“ und „nodes“ fehlen";
        var ids = new HashSet<string>();
        var trackIds = new HashSet<string>(tracks.Select(t => t is JsonObject o && o["id"] != null ? Js.ToJsString(o["id"]) : "\0undefined"));
        if (tracks.Any(t => t is not JsonObject o || !Js.Truthy(o["id"]) || (o["name"] == null ? "" : Js.ToJsString(o["name"])).Trim().Length == 0)) return "Bereich ohne ID oder Namen";
        foreach (var nn in nodes)
        {
            var nodeId = nn is JsonObject no && no["id"] != null ? Js.ToJsString(no["id"]) : "undefined";
            if (nn is not JsonObject n || !Js.Truthy(n["id"]) || ids.Contains(nodeId)) return $"Skill-ID fehlt oder doppelt: {(nn is JsonObject ? nodeId : "undefined")}";
            ids.Add(nodeId);
            if (!Js.IsIntegerNode(n["year"]) || n["reqs"] is not JsonArray reqs) return $"Skill {nodeId}: „year“ oder „reqs“ ungültig";
            if (!trackIds.Contains(n["track"] == null ? "\0undefined" : Js.ToJsString(n["track"]))) return $"Skill {nodeId}: unbekannter Bereich „{(n["track"] == null ? "undefined" : Js.ToJsString(n["track"]))}“";
            var ks = new HashSet<string>();
            foreach (var rn in reqs)
            {
                if (rn is not JsonObject r || !Js.Truthy(r["k"]) || !Js.IsString(r["t"]) || ks.Contains(Js.ToJsString(r["k"]))) return $"Skill {nodeId}: Anforderung ohne/mit doppeltem „k“ oder ohne „t“";
                ks.Add(Js.ToJsString(r["k"]));
            }
            foreach (var kind in new[] { "quiz", "exam" })
                foreach (var xn in n[kind] as JsonArray ?? [])
                {
                    if (xn is not JsonObject x || !Js.IsString(x["q"]) || x["options"] is not JsonArray { Count: >= 2 }) return $"Skill {nodeId}: ungültige Frage";
                    if (!Shared.ValidQ(x)) return $"Skill {nodeId}: Frage „{Js.ToJsString(x["q"])}“: {Shared.QuestionError(x) ?? "ohne gültige richtige Antwort"}";
                }
        }
        return null;
    }

    public void WriteTree(JsonObject d)
    {
        var err = TreeError(d);
        if (err != null) throw new ApiError(400, err);
        Db.Tx(() =>
        {
            // Frage-IDs erhalten: vorhandene ID, sonst gleiche Frage (Skill + Art + Text) wiederverwenden
            var byText = new Dictionary<string, string>(StringComparer.Ordinal);
            foreach (var r in Db.All("SELECT id, skill_id, kind, q FROM questions")) byText[$"{r.S("skill_id")}|{r.S("kind")}|{r.S("q")}"] = r.S("id")!;
            var usedIds = new HashSet<string>(StringComparer.Ordinal);
            foreach (var t in new[] { "questions", "requirements", "skill_prereqs", "skills", "tracks" }) Db.Exec($"DELETE FROM {t}");
            var tracks = (JsonArray)d["tracks"]!;
            for (var i = 0; i < tracks.Count; i++)
            {
                var t = (JsonObject)tracks[i]!;
                Db.Run("INSERT INTO tracks (id, pos, name, icon, color) VALUES (?, ?, ?, ?, ?)", Js.ToJsString(t["id"]), i, Js.ToJsString(t["name"]).Trim(),
                    Js.Truthy(t["icon"]) ? Js.ToJsString(t["icon"]) : "", Js.Truthy(t["color"]) ? Js.ToJsString(t["color"]) : "#8899aa");
            }
            var nodes = ((JsonArray)d["nodes"]!).Cast<JsonObject>().ToList();
            var ids = new HashSet<string>(nodes.Select(n => Js.ToJsString(n["id"])));
            var skip = new HashSet<string> { "id", "track", "year", "title", "desc", "prereqs", "reqs", "quiz", "exam", "requiresAll" };
            for (var i = 0; i < nodes.Count; i++)
            {
                var n = nodes[i];
                var id = Js.ToJsString(n["id"]);
                var rest = new JsonObject();
                foreach (var (k, v) in n) if (!skip.Contains(k)) rest[k] = v?.DeepClone();
                Db.Run("INSERT INTO skills (id, pos, track, year, title, descr, requires_all, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    id, i, Js.ToJsString(n["track"]), n["year"], Js.Truthy(n["title"]) ? Js.ToJsString(n["title"]) : id,
                    Js.Truthy(n["desc"]) ? Js.ToJsString(n["desc"]) : "", Js.Truthy(n["requiresAll"]) ? 1 : 0, Js.Stringify(rest));
                var k2 = 0;
                foreach (var p in (n["prereqs"] as JsonArray ?? []).Select(Js.ToJsString).Where(p => ids.Contains(p) && p != id))
                    Db.Run("INSERT OR IGNORE INTO skill_prereqs (skill_id, prereq_id, pos) VALUES (?, ?, ?)", id, p, k2++);
                var reqs = (JsonArray)n["reqs"]!;
                for (var k = 0; k < reqs.Count; k++)
                {
                    var r = (JsonObject)reqs[k]!;
                    var extra = new JsonObject();
                    foreach (var (key, v) in r) if (key is not ("k" or "t" or "lj" or "wo" or "wann" or "wer")) extra[key] = v?.DeepClone();
                    Db.Run("INSERT INTO requirements (id, skill_id, k, pos, t, lj, wo, wann, wer, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                        $"{id}.{Js.ToJsString(r["k"])}", id, Js.ToJsString(r["k"]), k, Js.ToJsString(r["t"]),
                        Js.IsIntegerNode(r["lj"]) ? r["lj"] : null, r["wo"], r["wann"], r["wer"], Js.Stringify(extra));
                }
                foreach (var kind in new[] { "quiz", "exam" })
                {
                    var list = n[kind] as JsonArray ?? [];
                    for (var k = 0; k < list.Count; k++)
                    {
                        var x = (JsonObject)list[k]!;
                        var xid = Js.Truthy(x["id"]) ? Js.ToJsString(x["id"]) : null;
                        var qid = xid != null && !usedIds.Contains(xid) ? xid : byText.GetValueOrDefault($"{id}|{kind}|{Js.ToJsString(x["q"])}");
                        if (qid == null || usedIds.Contains(qid)) qid = "q_" + Js.RandomHex(6);
                        usedIds.Add(qid);
                        var (type, answer, answers) = Questions.Cols(x);
                        var dv = Js.AsNumber(x["d"]) is double dd && dd is 1 or 2 or 3 or 4 ? (object?)(long)dd : (kind == "exam" ? 2L : null);
                        Db.Run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, sid, type, answers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                            qid, id, kind, k, Js.ToJsString(x["q"]), Js.Stringify(x["options"]), answer, dv,
                            Js.Truthy(x["sid"]) ? Js.ToJsString(x["sid"]) : null, type, answers);
                    }
                }
            }
            SetMeta("tree_title", Js.Truthy(d["title"]) ? d["title"]!.DeepClone() : JsonValue.Create("Skilltree"));
            var renames = d["renames"] is JsonNode rn && Js.Truthy(rn) ? rn.DeepClone() : new JsonObject();
            SetMeta("tree_renames", renames);
            ApplyRenames(renames as JsonObject ?? new JsonObject());
        });
    }

    // Umbenannte Skills/Anforderungen im Fortschritt nachziehen
    void ApplyRenames(JsonObject renames)
    {
        foreach (var (from, toN) in renames)
        {
            var to = toN == null ? "" : Js.ToJsString(toN);
            if (string.IsNullOrEmpty(from) || !Js.Truthy(toN) || from == to) continue;
            if (from.Contains('.'))
            {
                foreach (var t in new[] { "checks", "notes" }) Db.Run($"UPDATE OR IGNORE {t} SET req_id = ? WHERE req_id = ?", to, from);
                Db.Run("UPDATE OR IGNORE seen SET item_id = ? WHERE item_id = ?", to, from);
            }
            else
            {
                var like = Regex.Replace(from, @"[\\%_]", m => "\\" + m.Value) + ".%";
                foreach (var t in new[] { "checks", "notes" }) Db.Run($"UPDATE OR IGNORE {t} SET req_id = ? || substr(req_id, ?) WHERE req_id LIKE ? ESCAPE '\\'", to, from.Length + 1, like);
                Db.Run("UPDATE OR IGNORE quiz_results SET skill_id = ? WHERE skill_id = ?", to, from);
                Db.Run("UPDATE OR IGNORE practiced SET skill_id = ? WHERE skill_id = ?", to, from);
                Db.Run("UPDATE OR IGNORE seen SET item_id = ? WHERE item_id = ?", to, from);
                Db.Run("UPDATE OR IGNORE seen SET item_id = ? || substr(item_id, ?) WHERE item_id LIKE ? ESCAPE '\\'", to, from.Length + 1, like);
            }
        }
    }

    public JsonObject LoadDefaultTree() => Defaults.LoadTree(_root);

    public void ResetTree()
    {
        var def = LoadDefaultTree();
        WriteTree(def);
        SetMeta("tree_custom", false);
        SetMeta(Sync.BaselineKey, Sync.BaselineOf(def));
        SetMeta(Sync.VersionKey, Js.Truthy(def["version"]) ? def["version"]!.DeepClone() : JsonValue.Create(1));
    }
    public bool TreeIsCustom() => Js.Truthy(GetMeta("tree_custom", false));
    public void MarkTreeCustom() => SetMeta("tree_custom", true);

    // ── Fortschritt ──
    public JsonObject? GetState(string userId)
    {
        var u = GetUser(userId);
        if (u == null) return null;
        JsonObject checkedO = new(), notes = new(), quiz = new(), seen = new(), practice = new(), practiced = new();
        foreach (var r in Db.All("SELECT req_id, checked_at FROM checks WHERE user_id = ?", userId)) checkedO[r.S("req_id")!] = r.J("checked_at");
        foreach (var r in Db.All("SELECT item_id, seen_at FROM seen WHERE user_id = ?", userId)) seen[r.S("item_id")!] = r.J("seen_at");
        foreach (var r in Db.All("SELECT skill_id, practiced_at FROM practiced WHERE user_id = ?", userId)) practiced[r.S("skill_id")!] = r.J("practiced_at");
        foreach (var r in Db.All("SELECT question_id, n, ok, last_ok, last_at, box FROM practice WHERE user_id = ?", userId))
            practice[r.S("question_id")!] = new JsonObject { ["n"] = r.J("n"), ["ok"] = r.J("ok"), ["lastOk"] = r.L("last_ok") != 0, ["at"] = r.J("last_at"), ["box"] = r.J("box") };
        foreach (var r in Db.All("SELECT req_id, text, links, updated_at FROM notes WHERE user_id = ?", userId))
            notes[r.S("req_id")!] = new JsonObject { ["text"] = r.J("text"), ["links"] = Js.ParseOr(r.S("links"), new JsonArray()), ["at"] = r.J("updated_at") };
        foreach (var r in Db.All("SELECT skill_id, passed_at, score, total FROM quiz_results WHERE user_id = ?", userId))
            quiz[r.S("skill_id")!] = new JsonObject { ["passed"] = true, ["at"] = r.J("passed_at"), ["score"] = r.J("score"), ["total"] = r.J("total") };
        var exams = new JsonArray(Db.All("SELECT id, year, sem, level, gen, correct, total, pct, grade, finished_at FROM exam_attempts WHERE user_id = ? AND status = 'done' ORDER BY finished_at", userId)
            .Select(e => (JsonNode)new JsonObject
            {
                ["id"] = e.J("id"), ["year"] = e.J("year"), ["sem"] = e.J("sem"), ["level"] = e.J("level"), ["gen"] = e.L("gen") != 0,
                ["correct"] = e.J("correct"), ["total"] = e.J("total"), ["pct"] = e.J("pct"), ["grade"] = e.J("grade"), ["at"] = e.J("finished_at")
            }).ToArray());
        var s = u.Settings;
        return new JsonObject
        {
            ["version"] = 2,
            ["profile"] = new JsonObject { ["name"] = u.Name },
            ["checked"] = checkedO, ["seen"] = seen, ["notes"] = notes, ["quiz"] = quiz, ["exams"] = exams, ["practice"] = practice, ["practiced"] = practiced,
            ["achievements"] = new JsonObject(),
            ["settings"] = new JsonObject
            {
                ["autoCollapse"] = Js.Truthy(s["autoCollapse"]),
                ["collapsed"] = s["collapsed"] is JsonObject c ? c.DeepClone() : new JsonObject()
            },
            ["updatedAt"] = u.UpdatedAt
        };
    }

    public bool ReqExists(string id) => Db.Get("SELECT 1 AS x FROM requirements WHERE id = ?", id) != null;
    public bool SkillExists(string id) => Db.Get("SELECT 1 AS x FROM skills WHERE id = ?", id) != null;

    public JsonObject? QuestionById(string id)
    {
        var r = Db.Get("SELECT * FROM questions WHERE id = ?", id);
        if (r == null) return null;
        var q = Questions.FromRow(r);
        q["skill"] = r.S("skill_id");
        q["kind"] = r.S("kind");
        return q;
    }

    // ── Eingereichte Fragen ──
    public static JsonObject? SuggRow(Row? r)
    {
        if (r == null) return null;
        var o = new JsonObject
        {
            ["id"] = r.J("id"), ["nodeId"] = r.J("skill_id"), ["kind"] = r.J("kind"), ["q"] = r.J("q"),
            ["options"] = Js.ParseOr(r.S("options"), new JsonArray()), ["answer"] = r.J("answer"),
            ["d"] = r.LN("d") is long d && d != 0 ? d : 2,
            ["comment"] = r.J("comment"), ["author"] = new JsonObject { ["id"] = r.J("author_id"), ["name"] = r.J("author_name") },
            ["status"] = r.J("status"), ["note"] = r.J("note"), ["createdAt"] = r.J("created_at")
        };
        if (r.S("decided_at") is { Length: > 0 })
        {
            o["decidedAt"] = r.J("decided_at");
            o["decidedBy"] = r.J("decided_by");
        }
        return o;
    }

    // ── Sicherung ──
    public string Backup(string dir, int keep = 14)
    {
        Directory.CreateDirectory(dir);
        var target = Path.Combine(dir, $"skilltree-{Js.NowIso().Replace(":", "-").Replace(".", "-")}.db");
        Db.Exec($"VACUUM INTO '{target.Replace("'", "''")}'");
        var files = Directory.GetFiles(dir).Select(Path.GetFileName).Where(f => Regex.IsMatch(f!, @"^skilltree-.*\.db$")).OrderBy(f => f, StringComparer.Ordinal).ToList();
        while (files.Count > keep) { System.IO.File.Delete(Path.Combine(dir, files[0]!)); files.RemoveAt(0); }
        return target;
    }
}

/// <summary>Fehler mit HTTP-Status (wie httpError im Node-Code); Extra-Felder landen in der Antwort.</summary>
public sealed class ApiError(int status, string message, JsonObject? extra = null) : Exception(message)
{
    public int Status { get; } = status;
    public JsonObject? Extra { get; } = extra;
}
