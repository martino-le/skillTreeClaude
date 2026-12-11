using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace SkillTree.Web;

/// <summary>
/// Filter nach Semester (Wann), Lernort (Wo) und Ausbilder*in (Wer) – wie js/core.js (ST.reqVisible …).
/// Gespeichert im Browser unter demselben Schlüssel st-filters wie in der bisherigen Oberfläche.
/// </summary>
public sealed class Filters
{
    public static readonly string[] Lernorte = ["Labor", "Team", "Schule"];
    public static readonly (string Key, string Label)[] SemLabels =
        [("s1", "1. Semester"), ("s2", "2. Semester"), ("ziel", "Ziel (Lehrjahresziel)"), ("none", "Ohne Angabe")];

    public string Sem { get; set; } = "all";
    public Dictionary<string, bool> Wo { get; } = new() { ["Labor"] = true, ["Team"] = true, ["Schule"] = true };
    public List<string> Wer { get; } = [];

    bool WoFiltered => Lernorte.Any(w => Wo.TryGetValue(w, out var on) && !on);
    public bool Active => Sem != "all" || WoFiltered || Wer.Count > 0;
    public int Count => (Sem != "all" ? 1 : 0) + (WoFiltered ? 1 : 0) + (Wer.Count > 0 ? 1 : 0);

    // Semester-Logik wie semTags in js/shared.js
    public static HashSet<string> SemTags(Req r)
    {
        var w = r.Wann ?? "";
        var tags = new HashSet<string>();
        if (Regex.IsMatch(w, "ziel", RegexOptions.IgnoreCase)) tags.Add("ziel");
        var m = Regex.Match(w, @"(\d)\.?\s*(?:[–-]\s*(\d)\.?\s*)?Semester", RegexOptions.IgnoreCase);
        if (m.Success)
        {
            tags.Add("s" + m.Groups[1].Value);
            if (m.Groups[2].Success) for (var i = int.Parse(m.Groups[1].Value) + 1; i <= int.Parse(m.Groups[2].Value); i++) tags.Add("s" + i);
        }
        if (tags.Count == 0) tags.Add("none");
        return tags;
    }

    public static List<string> WerTags(Req r) =>
        Regex.Split(r.Wer ?? "", @"[\s,/()]+").Select(x => x.Trim()).Where(x => x != "").ToList();

    public static List<string> AllWer(TreeModel t) =>
        t.Nodes.SelectMany(n => n.Reqs).SelectMany(WerTags).Distinct().Order(StringComparer.Ordinal).ToList();

    public bool ReqVisible(Req r)
    {
        if (Sem != "all" && !SemTags(r).Contains(Sem)) return false;
        if (r.Wo != null && Wo.TryGetValue(r.Wo, out var on) && !on) return false;
        if (Wer.Count > 0)
        {
            var tags = WerTags(r);
            if (!(tags.Any(Wer.Contains) || (tags.Count == 0 && Wer.Contains("—")))) return false;
        }
        return true;
    }

    public bool NodeMatch(SkillNode n) => !Active || n.Reqs.Any(ReqVisible);

    public void ToggleWo(string w)
    {
        Wo[w] = !(Wo.TryGetValue(w, out var on) && on);
        if (Lernorte.All(x => !Wo[x])) Wo[w] = true;   // mindestens ein Lernort bleibt aktiv
    }

    public void ToggleWer(string w) { if (!Wer.Remove(w)) Wer.Add(w); }

    public void Reset() { Sem = "all"; foreach (var w in Lernorte) Wo[w] = true; Wer.Clear(); }

    public string ToJson() => new JsonObject
    {
        ["sem"] = Sem,
        ["wo"] = new JsonObject(Wo.Select(kv => KeyValuePair.Create(kv.Key, (JsonNode?)kv.Value))),
        ["wer"] = new JsonArray(Wer.Select(w => (JsonNode)w).ToArray())
    }.ToJsonString();

    public static Filters FromJson(string? json)
    {
        var f = new Filters();
        try
        {
            if (JsonNode.Parse(json ?? "") is not JsonObject o) return f;
            if (o["sem"] is JsonValue s && s.TryGetValue<string>(out var sem) && (sem == "all" || SemLabels.Any(x => x.Key == sem))) f.Sem = sem;
            if (o["wo"] is JsonObject wo) foreach (var w in Lernorte) if (wo[w] is JsonValue v && v.TryGetValue<bool>(out var b)) f.Wo[w] = b;
            if (o["wer"] is JsonArray wer) f.Wer.AddRange(wer.OfType<JsonValue>().Select(v => v.TryGetValue<string>(out var x) ? x : null).OfType<string>());
        }
        catch (System.Text.Json.JsonException) { }
        return f;
    }
}
