using System.Globalization;
using System.Text.Json.Nodes;

namespace SkillTree.Web;

// Skilltree und Fortschritt für die Blazor-Seiten – entspricht ST.buildModel, ST.normalizeState und den
// Status-Funktionen in js/core.js sowie XP/Level/Rang in js/game.js.

public sealed record Track(string Id, string Name, string Icon, string Color);
public sealed record Resource(string Title, string Url);
public sealed record Req(string Id, string K, string T, int? Lj, string? Wo, string? Wann, string? Wer, List<string> Src, List<string> Lp);

public sealed class SkillNode
{
    public required string Id { get; init; }
    public required string Title { get; init; }
    public string Desc { get; init; } = "";
    public required string Track { get; set; }
    public int Year { get; init; }
    public List<string> Prereqs { get; set; } = [];
    public List<Req> Reqs { get; init; } = [];
    public List<Resource> Resources { get; init; } = [];
    public bool Elective { get; init; }
    public bool RequiresAll { get; init; }
    public List<string> Dependents { get; } = [];
    public int QuestionCount { get; init; }
}

public sealed class TreeModel
{
    public List<Track> Tracks { get; } = [];
    public Dictionary<string, Track> TrackById { get; } = [];
    public List<SkillNode> Nodes { get; } = [];
    public Dictionary<string, SkillNode> ById { get; } = [];
    public List<int> Years { get; private set; } = [];
    public int TotalReqs { get; private set; }

    // Zahlen können im Baum als int, long oder double gespeichert sein – über den JSON-Text lesen
    static string S(JsonNode? n) => n is JsonValue v
        ? v.GetValueKind() switch { System.Text.Json.JsonValueKind.String => v.GetValue<string>(), System.Text.Json.JsonValueKind.Number => v.ToJsonString(), _ => "" }
        : "";
    static int? I(JsonNode? n) => double.TryParse(S(n), NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? (int)d : null;
    static bool B(JsonNode? n) => n is JsonValue v && v.TryGetValue<bool>(out var b) && b;
    static List<string> L(JsonNode? n) => n is JsonArray a ? a.Select(S).Where(x => x != "").ToList() : S(n) is { Length: > 0 } one ? [one] : [];

    public static TreeModel From(JsonObject data)
    {
        var t = new TreeModel();
        foreach (var x in (data["tracks"] as JsonArray ?? []).OfType<JsonObject>())
        {
            var tr = new Track(S(x["id"]), S(x["name"]), S(x["icon"]), S(x["color"]));
            t.Tracks.Add(tr);
            t.TrackById[tr.Id] = tr;
        }
        foreach (var x in (data["nodes"] as JsonArray ?? []).OfType<JsonObject>())
        {
            var id = S(x["id"]);
            var n = new SkillNode
            {
                Id = id, Title = S(x["title"]), Desc = S(x["desc"]), Track = S(x["track"]), Year = I(x["year"]) ?? 1,
                Prereqs = L(x["prereqs"]), Elective = B(x["elective"]), RequiresAll = B(x["requiresAll"]),
                QuestionCount = ((x["exam"] as JsonArray)?.Count ?? 0) + ((x["quiz"] as JsonArray)?.Count ?? 0),
                Reqs = (x["reqs"] as JsonArray ?? []).OfType<JsonObject>().Select(r => new Req(
                    $"{id}.{S(r["k"])}", S(r["k"]), S(r["t"]), I(r["lj"]), NullIfEmpty(S(r["wo"])), NullIfEmpty(S(r["wann"])), NullIfEmpty(S(r["wer"])),
                    L(r["src"]), L(r["lp"]))).ToList(),
                Resources = (x["resources"] as JsonArray ?? []).OfType<JsonObject>()
                    .Select(r => new Resource(S(r["title"]), S(r["url"]))).Where(r => SafeUrl(r.Url) != null).ToList()
            };
            t.Nodes.Add(n);
            t.ById[id] = n;
        }
        foreach (var n in t.Nodes)
        {
            if (!t.TrackById.ContainsKey(n.Track) && t.Tracks.Count > 0) n.Track = t.Tracks[0].Id;
            n.Prereqs = n.Prereqs.Where(p => t.ById.ContainsKey(p) && p != n.Id).ToList();
            foreach (var p in n.Prereqs) t.ById[p].Dependents.Add(n.Id);
        }
        t.Years = t.Nodes.Select(n => n.Year).Distinct().Order().ToList();
        t.TotalReqs = t.Nodes.Sum(n => n.Reqs.Count);
        return t;
    }

    static string? NullIfEmpty(string s) => s.Length == 0 ? null : s;

    /// <summary>Nur http(s)-Links zulassen (kein javascript: o. Ä.).</summary>
    public static string? SafeUrl(string? u) =>
        Uri.TryCreate((u ?? "").Trim(), UriKind.Absolute, out var url) && (url.Scheme == "http" || url.Scheme == "https") ? url.AbsoluteUri : null;

    public HashSet<string> Ancestors(string id)
    {
        var o = new HashSet<string>();
        void Walk(string x) { foreach (var p in ById[x].Prereqs) if (o.Add(p)) Walk(p); }
        Walk(id);
        if (ById[id].RequiresAll) foreach (var n in Nodes) if (n.Id != id && !n.Elective) o.Add(n.Id);
        return o;
    }
}

public sealed record Note(string Text, List<Resource> Links, string At = "");
public sealed record ExamResult(int Year, int Sem, string Level, int Correct, int Total, int Pct, int Grade, string At);

/// <summary>Fortschritt eines Profils (GET /api/progress/:id).</summary>
public sealed class Progress
{
    public Dictionary<string, string> Checked { get; } = [];
    public Dictionary<string, string> Seen { get; } = [];
    public Dictionary<string, string> Practiced { get; } = [];
    public Dictionary<string, Note> Notes { get; } = [];
    public List<ExamResult> Exams { get; } = [];
    public bool AutoCollapse { get; set; }
    public Dictionary<string, bool> Collapsed { get; } = [];
    public string Name { get; private set; } = "";

    public static Progress From(JsonNode? raw)
    {
        var s = new Progress();
        if (raw is not JsonObject o) return s;
        static IEnumerable<KeyValuePair<string, JsonNode?>> Obj(JsonNode? n) => n as JsonObject ?? [];
        static string Str(JsonNode? n) => n is JsonValue v && v.TryGetValue<string>(out var x) ? x : "";
        s.Name = Str((o["profile"] as JsonObject)?["name"]);
        foreach (var (k, v) in Obj(o["checked"])) if (Str(v) is { Length: > 0 } at) s.Checked[k] = at;
        foreach (var (k, v) in Obj(o["seen"])) if (Str(v) is { Length: > 0 } at && !s.Checked.ContainsKey(k)) s.Seen[k] = at;
        foreach (var (k, v) in Obj(o["practiced"])) if (Str(v) is { Length: > 0 } at) s.Practiced[k] = at;
        foreach (var (k, v) in Obj(o["notes"]))
        {
            var links = ((v as JsonObject)?["links"] as JsonArray ?? []).OfType<JsonObject>()
                .Select(l => new Resource(Str(l["label"]), TreeModel.SafeUrl(Str(l["url"])) ?? "")).Where(l => l.Url != "").ToList();
            var text = Str((v as JsonObject)?["text"]);
            if (text != "" || links.Count > 0) s.Notes[k] = new Note(text, links, Str((v as JsonObject)?["at"]));
        }
        static int Int(JsonNode? n) => n is JsonValue v && double.TryParse(v.ToJsonString(), System.Globalization.NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? (int)d : 0;
        foreach (var e in (o["exams"] as JsonArray ?? []).OfType<JsonObject>())
            if (Int(e["total"]) > 0)
                s.Exams.Add(new ExamResult(Int(e["year"]), Int(e["sem"]), e["level"] is JsonValue lv ? lv.ToJsonString().Trim('"') : "mix",
                    Int(e["correct"]), Int(e["total"]), Int(e["pct"]), Int(e["grade"]) is var g and > 0 ? g : 5, Str(e["at"]) is { Length: > 0 } at ? at : Str(e["finished_at"])));
        s.Exams.Sort((a, b) => string.CompareOrdinal(a.At, b.At));
        if (o["settings"] is JsonObject st)
        {
            s.AutoCollapse = st["autoCollapse"] is JsonValue av && av.TryGetValue<bool>(out var b) && b;
            foreach (var (k, v) in Obj(st["collapsed"])) if (v is JsonValue cv && cv.TryGetValue<bool>(out var c)) s.Collapsed[k] = c;
        }
        return s;
    }

    // ── Status (wie js/core.js) ──
    public int DoneCount(SkillNode n) => n.Reqs.Count(r => Checked.ContainsKey(r.Id));
    public bool IsDone(SkillNode n) => DoneCount(n) == n.Reqs.Count;
    public bool IsSeen(string id) => Seen.ContainsKey(id) && !Checked.ContainsKey(id);
    public int SeenCount(SkillNode n) => n.Reqs.Count(r => IsSeen(r.Id));
    public string Status(SkillNode n) =>
        IsDone(n) ? "done" : DoneCount(n) > 0 ? "progress" : Seen.ContainsKey(n.Id) || SeenCount(n) > 0 ? "seen" : "available";
    public bool YearDone(TreeModel t, int y) => t.Nodes.Where(n => n.Year == y && !n.Elective).All(IsDone);
    public bool IsCollapsed(TreeModel t, int y) =>
        Collapsed.TryGetValue(y.ToString(CultureInfo.InvariantCulture), out var c) ? c : AutoCollapse && YearDone(t, y);

    public static readonly Dictionary<string, string> StatusText = new()
    { ["done"] = "Gemeistert", ["progress"] = "In Arbeit", ["seen"] = "Angeschaut", ["available"] = "Offen" };

    public static int Pct(int a, int b) => b == 0 ? 0 : (int)Math.Round(a * 100.0 / b, MidpointRounding.AwayFromZero);
    public int PctOf(IEnumerable<SkillNode> ns)
    {
        var list = ns.ToList();
        return Pct(list.Sum(DoneCount), list.Sum(n => n.Reqs.Count));
    }
    /// <summary>Zeitpunkt, an dem ein Skill gemeistert wurde (späteste Anforderung).</summary>
    public string? CompletedAt(SkillNode n) => IsDone(n) ? n.Reqs.Select(r => Checked[r.Id]).DefaultIfEmpty("").Max(StringComparer.Ordinal) is { Length: > 0 } m ? m : null : null;
    public string? LastChecked => Checked.Values.Order(StringComparer.Ordinal).LastOrDefault();

    // ── XP, Level, Rang (wie js/game.js) ──
    public const int ReqXp = 10, SkillXp = 50, CapXp = 200;
    public sealed record Rank(string Id, string Name, string Icon, double Min);
    public static readonly Rank[] Ranks =
    [
        new("neuling", "Neuling", "🌱", 0), new("junior", "Junior-Lehrling", "🔰", 0.05), new("lehrling", "Lehrling", "🛠️", 0.2),
        new("fortgeschritten", "Fortgeschrittene*r Lehrling", "⚡", 0.4), new("juniordev", "Junior-Entwickler*in", "💻", 0.6),
        new("dev", "Entwickler*in", "🚀", 0.8), new("lap", "LAP-ready", "🏆", 1)
    ];
    public int Xp(TreeModel t) => t.Nodes.Sum(n => DoneCount(n) * ReqXp + (IsDone(n) ? SkillXp + (n.RequiresAll ? CapXp : 0) : 0));
    public static int MaxXp(TreeModel t) => t.TotalReqs * ReqXp + t.Nodes.Count * SkillXp + t.Nodes.Count(n => n.RequiresAll) * CapXp;
    static int LevelStart(int l) => 50 * l * (l - 1);
    public (int Level, int Xp, int Next) Level(TreeModel t)
    {
        var x = Xp(t);
        var l = 1;
        while (LevelStart(l + 1) <= x) l++;
        return (l, x, LevelStart(l + 1));
    }
    public Rank RankOf(TreeModel t)
    {
        if (t.Nodes.All(n => n.Elective || IsDone(n))) return Ranks[^1];
        var max = MaxXp(t);
        var share = max == 0 ? 0 : (double)Xp(t) / max;
        var r = Ranks[0];
        foreach (var k in Ranks[..^1]) if (share >= k.Min) r = k;
        return r;
    }
}

/// <summary>Anordnung der Skills im Baum (wie computeLayout in js/tree.js).</summary>
public sealed class TreeLayout
{
    public const int Left = 128, Top = 100, SlotW = 148, RowH = 136, BandPad = 34, PerRow = 2, Orb = 64, OrbCap = 84, CollapsedH = 56;
    public sealed record Pos(double X, double Y, bool Hidden);
    public Dictionary<string, Pos> Positions { get; } = [];
    public Dictionary<string, double> TrackX { get; } = [];
    public Dictionary<string, double> TrackW { get; } = [];
    public Dictionary<int, double> BandY { get; } = [];
    public Dictionary<int, double> BandH { get; } = [];
    public double W { get; private set; }
    public double H { get; private set; }

    public static int OrbSize(SkillNode n) => n.RequiresAll ? OrbCap : Orb;

    public static TreeLayout Compute(TreeModel t, Progress s)
    {
        var l = new TreeLayout();
        var row = new Dictionary<string, int>();
        var occ = new Dictionary<(int Year, string Track, int Row), List<string>>();
        var visiting = new HashSet<string>();
        int Place(SkillNode n)
        {
            if (row.TryGetValue(n.Id, out var known)) return known;
            if (!visiting.Add(n.Id)) throw new InvalidOperationException("Zyklus bei " + n.Id);
            var r = 0;
            foreach (var p in n.Prereqs) { var pn = t.ById[p]; if (pn.Year == n.Year) r = Math.Max(r, Place(pn) + 1); }
            while (occ.TryGetValue((n.Year, n.Track, r), out var o) && o.Count >= PerRow) r++;
            if (!occ.TryGetValue((n.Year, n.Track, r), out var list)) occ[(n.Year, n.Track, r)] = list = [];
            list.Add(n.Id);
            visiting.Remove(n.Id);
            return row[n.Id] = r;
        }
        foreach (var n in t.Nodes) Place(n);

        double x = Left;
        foreach (var tr in t.Tracks)
        {
            var slots = Math.Max(1, occ.Where(kv => kv.Key.Track == tr.Id).Select(kv => kv.Value.Count).DefaultIfEmpty(1).Max());
            l.TrackX[tr.Id] = x;
            l.TrackW[tr.Id] = slots * SlotW + 24;
            x += l.TrackW[tr.Id];
        }
        l.W = x + 40;

        double y = Top;
        foreach (var yr in t.Years)
        {
            var rows = t.Nodes.Where(n => n.Year == yr).Max(n => row[n.Id]) + 1;
            l.BandY[yr] = y;
            l.BandH[yr] = s.IsCollapsed(t, yr) ? CollapsedH : BandPad + rows * RowH + 10;
            y += l.BandH[yr];
        }
        l.H = y + 30;

        foreach (var ((yr, tid, r), ids) in occ)
        {
            var cx = l.TrackX[tid] + l.TrackW[tid] / 2;
            for (var i = 0; i < ids.Count; i++)
                l.Positions[ids[i]] = new Pos(cx + (i - (ids.Count - 1) / 2.0) * SlotW, l.BandY[yr] + BandPad + r * RowH, s.IsCollapsed(t, yr));
        }
        return l;
    }

    /// <summary>SVG-Pfad einer Kante (Voraussetzung → Skill); null, wenn sie nicht gezeichnet wird.</summary>
    public string? EdgePath(SkillNode from, SkillNode to)
    {
        var pf = Positions[from.Id]; var pt = Positions[to.Id];
        if (pt.Hidden) return null;
        var (ax, ay) = pf.Hidden ? (pf.X, BandY[from.Year] + BandH[from.Year]) : (pf.X, pf.Y + OrbSize(from) + 2);
        var (bx, by) = (pt.X, pt.Y - 2);
        var dy = Math.Max(30, (by - ay) / 2);
        return string.Create(CultureInfo.InvariantCulture, $"M{ax},{ay} C{ax},{ay + dy} {bx},{by - dy} {bx},{by}");
    }
}

/// <summary>Eintrag aus GET /api/profiles.</summary>
public sealed record ProfileInfo(string Id, string Name, string Role, bool HasPassword, string? UpdatedAt = null)
{
    public static List<ProfileInfo> List(JsonNode? r) =>
        (r?["profiles"] as JsonArray ?? []).OfType<JsonObject>().Select(p => new ProfileInfo(
            (string?)p["id"] ?? "", (string?)p["name"] ?? "", (string?)p["role"] ?? "lehrling", p["hasPassword"]?.GetValue<bool>() == true, (string?)p["updatedAt"])).ToList();
}
