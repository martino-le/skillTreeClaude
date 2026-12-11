using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using SkillTree.Data;
using SkillTree.Infrastructure;

namespace SkillTree.Domain;

/// <summary>
/// Abgleich der Standardfragen (content.js, exam-questions.js) mit der Datenbank – Regeln wie in server/sync.js:
///   neu in den Dateien → hinzufügen · in den Dateien geändert, in der DB nicht → aktualisieren ·
///   in der DB geändert → bleibt · in der DB gelöscht → bleibt gelöscht ·
///   aus den Dateien entfernt, DB unverändert → entfernen · gleicher Inhalt unter anderer ID → gilt als vorhanden.
/// Der Fingerabdruck ist byte-gleich mit dem des Node-Codes (gleiche Baseline in meta.defaults_baseline).
/// </summary>
public static class Sync
{
    public const string BaselineKey = "defaults_baseline";
    public const string VersionKey = "tree_version";

    public static string Fingerprint(string kind, JsonObject q)
    {
        var options = (q["options"] as JsonArray ?? []).Select(o => (o == null ? "null" : Js.ToJsString(o)).Trim()).ToList();
        var type = Shared.QType(q);
        JsonNode? Opt(JsonNode? i)
        {
            // options[i] ?? null – nur ganzzahlige, gültige Indizes treffen
            if (i == null) return null;
            var key = Js.ToJsString(i);
            return int.TryParse(key, out var k) && k >= 0 && k < options.Count && k.ToString() == key ? options[k] : null;
        }
        var norm = new JsonObject
        {
            ["q"] = (q["q"] is JsonNode qn && Js.Truthy(qn) ? Js.ToJsString(qn) : "").Trim(),
            ["options"] = new JsonArray(options.OrderBy(o => o, StringComparer.Ordinal).Select(o => (JsonNode)JsonValue.Create(o)!).ToArray()),
            ["right"] = q.ContainsKey("answer") ? Opt(q["answer"]) : null,
            ["d"] = kind == "exam" ? (Js.Truthy(q["d"]) ? q["d"]!.DeepClone() : JsonValue.Create(2)) : null
        };
        if (type != "single")
        {
            norm["type"] = type;
            if (Shared.UsesAnswers(q))
            {
                var right = (q["answers"] as JsonArray ?? []).Select(Opt).ToList();
                if (type == "multiple") right = right.OrderBy(x => x == null ? "null" : Js.ToJsString(x), StringComparer.Ordinal).ToList();
                norm["right"] = new JsonArray(right.Select(x => x?.DeepClone()).ToArray());
            }
        }
        var hash = SHA1.HashData(Encoding.UTF8.GetBytes(Js.Stringify(norm)));
        return Convert.ToHexString(hash).ToLowerInvariant()[..16];
    }

    public sealed record DefQ(string Id, string Skill, string Kind, JsonObject Q, string Fp);

    public static List<DefQ> DefaultQuestions(JsonObject tree)
    {
        var res = new List<DefQ>();
        foreach (var n in (tree["nodes"] as JsonArray ?? []).OfType<JsonObject>())
            foreach (var kind in new[] { "quiz", "exam" })
                foreach (var q in (n[kind] as JsonArray ?? []).OfType<JsonObject>())
                    res.Add(new DefQ(Js.ToJsString(q["id"]), Js.ToJsString(n["id"]), kind, q, Fingerprint(kind, q)));
        return res;
    }

    public static JsonObject BaselineOf(JsonObject tree)
    {
        var o = new JsonObject();
        foreach (var q in DefaultQuestions(tree)) o[q.Id] = q.Fp;
        return o;
    }

    public sealed class Plan
    {
        public List<(JsonObject Item, DefQ Def)> Added { get; } = [];
        public List<(JsonObject Item, DefQ Def)> Updated { get; } = [];
        public List<JsonObject> Removed { get; } = [];
        public List<JsonObject> KeptChanged { get; } = [];
        public List<JsonObject> KeptDeleted { get; } = [];
        public List<JsonObject> Skipped { get; } = [];
        public int Unchanged { get; set; }
        public JsonObject Baseline { get; } = new();
        public int Changes => Added.Count + Updated.Count + Removed.Count;
    }

    sealed record DbQ(string Id, string Skill, string Kind, JsonObject Q, string Fp);

    public static Plan MakePlan(Store store, JsonObject tree)
    {
        var defs = DefaultQuestions(tree);
        var baseline = store.GetMeta(BaselineKey) as JsonObject ?? new JsonObject();
        var rows = store.Db.All("SELECT * FROM questions").Select(r =>
        {
            var q = Questions.FromRow(r);
            return new DbQ(r.S("id")!, r.S("skill_id")!, r.S("kind")!, q, Fingerprint(r.S("kind")!, q));
        }).ToList();
        var byId = new Dictionary<string, DbQ>(StringComparer.Ordinal);
        foreach (var r in rows) byId[r.Id] = r;
        var byContent = new Dictionary<string, List<DbQ>>(StringComparer.Ordinal);
        foreach (var r in rows)
        {
            var k = $"{r.Skill}|{r.Kind}|{r.Fp}";
            if (!byContent.TryGetValue(k, out var l)) byContent[k] = l = [];
            l.Add(r);
        }
        var skills = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var s in store.Db.All("SELECT id, title FROM skills")) skills[s.S("id")!] = s.S("title")!;
        string Title(string id) => skills.TryGetValue(id, out var t) && t.Length > 0 ? t : id;
        JsonObject Item(string id, string skill, string kind, JsonObject q, string? reason = null)
        {
            var o = new JsonObject { ["id"] = id, ["skill"] = skill, ["skillTitle"] = Title(skill), ["kind"] = kind, ["q"] = q["q"]?.DeepClone() };
            if (reason != null) o["reason"] = reason;
            return o;
        }

        var res = new Plan();
        var matched = new HashSet<string>(StringComparer.Ordinal);
        var defIds = new HashSet<string>(defs.Select(d => d.Id), StringComparer.Ordinal);
        string? Base(string id) => baseline[id] is JsonNode b && Js.Truthy(b) ? Js.ToJsString(b) : null;

        foreach (var def in defs) if (byId.ContainsKey(def.Id)) matched.Add(def.Id);

        foreach (var def in defs)
        {
            if (!byId.TryGetValue(def.Id, out var row))
            {
                var alt = byContent.GetValueOrDefault($"{def.Skill}|{def.Kind}|{def.Fp}")?.FirstOrDefault(r => !matched.Contains(r.Id));
                if (alt != null) { matched.Add(alt.Id); res.Baseline[def.Id] = def.Fp; res.Unchanged++; continue; }
                if (Base(def.Id) is string b0) { res.KeptDeleted.Add(Item(def.Id, def.Skill, def.Kind, def.Q)); res.Baseline[def.Id] = b0; continue; }
                if (!skills.ContainsKey(def.Skill)) { res.Skipped.Add(Item(def.Id, def.Skill, def.Kind, def.Q, "Skill fehlt in der Datenbank")); continue; }
                res.Added.Add((Item(def.Id, def.Skill, def.Kind, def.Q), def));
                res.Baseline[def.Id] = def.Fp;
                continue;
            }
            if (row.Fp == def.Fp) { res.Unchanged++; res.Baseline[def.Id] = def.Fp; continue; }
            var b = Base(def.Id);
            if (b != null && row.Fp == b)
            {
                res.Updated.Add((Item(def.Id, def.Skill, def.Kind, def.Q), def));
                res.Baseline[def.Id] = def.Fp;
            }
            else
            {
                // In der DB geändert (oder unbekannter Ursprung) – nicht anfassen
                res.KeptChanged.Add(Item(row.Id, row.Skill, row.Kind, row.Q));
                res.Baseline[def.Id] = b ?? def.Fp;
            }
        }

        // Aus den Dateien entfernte Standardfragen
        foreach (var (id, fpN) in baseline)
        {
            if (defIds.Contains(id)) continue;
            if (!byId.TryGetValue(id, out var row) || matched.Contains(id)) continue;
            var fp = fpN == null ? null : Js.ToJsString(fpN);
            if (row.Fp == fp) res.Removed.Add(Item(row.Id, row.Skill, row.Kind, row.Q));
            else res.KeptChanged.Add(Item(row.Id, row.Skill, row.Kind, row.Q, "in den Dateien entfernt, in der Datenbank geändert"));
        }
        return res;
    }

    public static Plan Apply(Store store, JsonObject tree) => store.Db.Tx(() =>
    {
        var p = MakePlan(store, tree);
        foreach (var (a, def) in p.Added)
        {
            var pos = store.Db.Get("SELECT COALESCE(MAX(pos), -1) + 1 AS p FROM questions WHERE skill_id = ? AND kind = ?", def.Skill, def.Kind)!.L("p");
            var (type, answer, answers) = Questions.Cols(def.Q);
            store.Db.Run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, type, answers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                def.Id, def.Skill, def.Kind, pos, def.Q["q"], Js.Stringify(def.Q["options"]), answer, def.Kind == "exam" ? (Js.Truthy(def.Q["d"]) ? def.Q["d"] : 2L) : null, type, answers);
        }
        foreach (var (u, def) in p.Updated)
        {
            var (type, answer, answers) = Questions.Cols(def.Q);
            store.Db.Run("UPDATE questions SET q = ?, options = ?, answer = ?, d = ?, type = ?, answers = ? WHERE id = ?",
                def.Q["q"], Js.Stringify(def.Q["options"]), answer, def.Kind == "exam" ? (Js.Truthy(def.Q["d"]) ? def.Q["d"] : 2L) : null, type, answers, def.Id);
        }
        foreach (var r in p.Removed) store.Db.Run("DELETE FROM questions WHERE id = ?", Js.ToJsString(r["id"]));
        store.SetMeta(BaselineKey, p.Baseline);
        return p;
    });

    /// <summary>Für die Anzeige: ohne die internen Felder.</summary>
    public static JsonObject Summary(Plan p) => new()
    {
        ["changes"] = p.Changes,
        ["unchanged"] = p.Unchanged,
        ["added"] = new JsonArray(p.Added.Select(x => (JsonNode)x.Item.DeepClone()).ToArray()),
        ["updated"] = new JsonArray(p.Updated.Select(x => (JsonNode)x.Item.DeepClone()).ToArray()),
        ["removed"] = Arr(p.Removed), ["keptChanged"] = Arr(p.KeptChanged), ["keptDeleted"] = Arr(p.KeptDeleted), ["skipped"] = Arr(p.Skipped)
    };
    static JsonArray Arr(List<JsonObject> l) => new(l.Select(x => (JsonNode)x.DeepClone()).ToArray());

    public sealed record SkillsResult(double From, double To, List<string> Added, List<string> Tracks, List<string> Links);

    /// <summary>Neue Standard-Skills (skills.js, „since“) in eine bestehende Datenbank übernehmen – nur hinzufügen.</summary>
    public static SkillsResult ApplySkills(Store store, JsonObject tree)
    {
        var target = Js.Truthy(tree["version"]) ? Js.ToNumber(tree["version"]) : 1;
        var have = Js.ToNumber(store.GetMeta(VersionKey, JsonValue.Create(1)));
        var res = new SkillsResult(have, Math.Max(have, target), [], [], []);
        if (have >= target) return res;
        store.Db.Tx(() =>
        {
            var cur = store.ReadTree();
            var curNodes = ((JsonArray)cur["nodes"]!).Cast<JsonObject>().ToList();
            var ids = new HashSet<string>(curNodes.Select(n => Js.ToJsString(n["id"])));
            var defNodes = ((JsonArray)tree["nodes"]!).Cast<JsonObject>().ToList();
            var fresh = defNodes.Where(n => (Js.Truthy(n["since"]) ? Js.ToNumber(n["since"]) : 1) > have && !ids.Contains(Js.ToJsString(n["id"]))).ToList();
            if (fresh.Count > 0)
            {
                var freshIds = new HashSet<string>(fresh.Select(n => Js.ToJsString(n["id"])));
                var all = new HashSet<string>(ids.Concat(freshIds));
                var curTracks = ((JsonArray)cur["tracks"]!).Cast<JsonObject>().ToDictionary(t => Js.ToJsString(t["id"]));
                var needed = new HashSet<string>(fresh.Select(n => Js.ToJsString(n["track"])));
                var tracks = new List<JsonObject>();
                foreach (var t in ((JsonArray)tree["tracks"]!).Cast<JsonObject>())
                {
                    var tid = Js.ToJsString(t["id"]);
                    if (curTracks.TryGetValue(tid, out var ct)) tracks.Add(ct);
                    else if (needed.Contains(tid))
                    {
                        tracks.Add(new JsonObject { ["id"] = tid, ["name"] = t["name"]?.DeepClone(), ["icon"] = t["icon"]?.DeepClone(), ["color"] = t["color"]?.DeepClone() });
                        res.Tracks.Add(tid);
                    }
                }
                foreach (var t in curTracks.Values) if (!tracks.Any(x => Js.ToJsString(x["id"]) == Js.ToJsString(t["id"]))) tracks.Add(t);
                var defById = defNodes.ToDictionary(n => Js.ToJsString(n["id"]));
                var nodes = new List<JsonObject>();
                foreach (var n in curNodes)
                {
                    var nid = Js.ToJsString(n["id"]);
                    var have2 = (n["prereqs"] as JsonArray ?? []).Select(Js.ToJsString).ToList();
                    var add = defById.TryGetValue(nid, out var d)
                        ? (d["prereqs"] as JsonArray ?? []).Select(Js.ToJsString).Where(p => freshIds.Contains(p) && !have2.Contains(p)).ToList() : [];
                    foreach (var p in add) res.Links.Add($"{p} → {nid}");
                    if (add.Count > 0)
                    {
                        var copy = (JsonObject)n.DeepClone();
                        copy["prereqs"] = new JsonArray(have2.Concat(add).Select(x => (JsonNode)JsonValue.Create(x)!).ToArray());
                        nodes.Add(copy);
                    }
                    else nodes.Add(n);
                }
                foreach (var n in fresh)
                {
                    var copy = (JsonObject)n.DeepClone();
                    copy["prereqs"] = new JsonArray((copy["prereqs"] as JsonArray ?? []).Select(Js.ToJsString).Where(all.Contains).Select(x => (JsonNode)JsonValue.Create(x)!).ToArray());
                    copy["quiz"] = new JsonArray();
                    copy["exam"] = new JsonArray();
                    nodes.Add(copy);
                    res.Added.Add(Js.ToJsString(n["id"]));
                }
                var next = (JsonObject)cur.DeepClone();
                next["tracks"] = new JsonArray(tracks.Select(t => (JsonNode)t.DeepClone()).ToArray());
                next["nodes"] = new JsonArray(nodes.Select(x => (JsonNode)x.DeepClone()).ToArray());
                store.WriteTree(next);
                // Fragen der neuen Skills gelten nicht als „im Editor gelöscht“ – Apply() fügt sie danach hinzu
                if (store.GetMeta(BaselineKey) is JsonObject baseline)
                {
                    foreach (var q in DefaultQuestions(tree)) if (freshIds.Contains(q.Skill)) baseline.Remove(q.Id);
                    store.SetMeta(BaselineKey, baseline);
                }
            }
            store.SetMeta(VersionKey, JsonValue.Create(target));
        });
        return res;
    }
}
