using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using SkillTree.Infrastructure;

namespace SkillTree.Domain;

/// <summary>
/// Portierung der serverseitig genutzten Teile von js/shared.js: Fragetypen, Bewertung,
/// Semester-Zuordnung, Notenskala und Fragenpool der Semesterprüfungen.
/// Fragen sind JSON-Objekte mit denselben Feldern wie in den Dateien (q, options, answer/answers, type, d, id).
/// </summary>
public static class Shared
{
    // ── Zufall ────────────────────────────────────────────
    public static List<T> Shuffle<T>(IEnumerable<T> arr, Func<double>? rng = null)
    {
        rng ??= Random.Shared.NextDouble;
        var a = arr.ToList();
        for (var i = a.Count - 1; i > 0; i--)
        {
            var j = (int)Math.Floor(rng() * (i + 1));
            (a[i], a[j]) = (a[j], a[i]);
        }
        return a;
    }

    // ── Semester ──────────────────────────────────────────
    static readonly Regex SemRe = new(@"(\d)\.?\s*(?:[–-]\s*(\d)\.?\s*)?Semester", RegexOptions.IgnoreCase);
    static readonly Regex ZielRe = new("ziel", RegexOptions.IgnoreCase);

    public static HashSet<string> SemTags(JsonObject r)
    {
        var w = r["wann"] is JsonNode wn && Js.Truthy(wn) ? Js.ToJsString(wn) : "";
        var tags = new HashSet<string>();
        if (ZielRe.IsMatch(w)) tags.Add("ziel");
        var m = SemRe.Match(w);
        if (m.Success)
        {
            tags.Add("s" + m.Groups[1].Value);
            if (m.Groups[2].Success)
                for (var i = int.Parse(m.Groups[1].Value) + 1; i <= int.Parse(m.Groups[2].Value); i++) tags.Add("s" + i);
        }
        if (tags.Count == 0) tags.Add("none");
        return tags;
    }

    public static HashSet<int> NodeSemesters(JsonObject n)
    {
        var s = new HashSet<int>();
        foreach (var r in (n["reqs"] as JsonArray ?? []).OfType<JsonObject>())
        {
            var t = SemTags(r);
            if (t.Contains("s1")) s.Add(1);
            if (t.Contains("s2") || t.Contains("ziel")) s.Add(2);
            if (t.Contains("none")) { s.Add(1); s.Add(2); }
        }
        if (s.Count == 0) { s.Add(1); s.Add(2); }
        return s;
    }

    public record Semester(int Year, int Sem, List<JsonObject> Nodes);

    /// <summary>Semester aus dem Baum (entspricht semesters(buildModel(tree))).</summary>
    public static List<Semester> Semesters(JsonObject tree)
    {
        var nodes = (tree["nodes"] as JsonArray ?? []).OfType<JsonObject>().ToList();
        var years = nodes.Select(n => Js.ToNumber(n["year"])).Distinct().OrderBy(y => y).ToList();
        return years.SelectMany(y => new[] { 1, 2 }.Select(s => new Semester((int)y, s,
            nodes.Where(n => Js.ToNumber(n["year"]) == y && NodeSemesters(n).Contains(s)).ToList()))).ToList();
    }

    // ── Notenskala (Österreich) ───────────────────────────
    static readonly (int Min, int G)[] Grades = [(89, 1), (76, 2), (63, 3), (50, 4), (0, 5)];
    public static int Pct(int a, int b) => b != 0 ? (int)Js.Round((double)a / b * 100) : 0;
    public static int GradeOf(int p) => Grades.First(x => p >= x.Min).G;

    // ── Fragetypen ────────────────────────────────────────
    public static readonly string[] Types = ["single", "multiple", "dropdown", "dragdrop"];
    public const string Gap = "@_";

    public static string QType(JsonObject? q) => q != null && Js.AsString(q["type"]) is string t && Types.Contains(t) ? t : "single";
    public static int CountGaps(string? text) => (text ?? "").Split(Gap).Length - 1;
    public static int CountGaps(JsonNode? text) => CountGaps(text == null ? "" : Js.ToJsString(text));
    public static bool UsesAnswers(JsonObject q) => QType(q) is "multiple" or "dragdrop";
    static string NormText(string s) => s.Trim().ToLowerInvariant();
    static bool IsIdx(JsonNode? i, int n) => Js.IsIntegerNode(i) && i!.Num() >= 0 && i.Num() < n;
    static bool IsIdx(double i, int n) => Js.IsInteger(i) && i >= 0 && i < n;

    static JsonArray? Options(JsonObject q) => q["options"] as JsonArray;

    public static bool ValidShape(JsonObject? q) => q != null && Js.Truthy(q["q"]) && Options(q) is { Count: >= 2 };

    public static bool ValidQ(JsonObject? q)
    {
        if (!ValidShape(q)) return false;
        var n = Options(q!)!.Count;
        var t = QType(q);
        if (t is "single" or "dropdown") return IsIdx(q!["answer"], n);
        if (q!["answers"] is not JsonArray a || a.Count == 0 || !a.All(i => IsIdx(i, n))) return false;
        if (a.Select(i => i!.Num()).Distinct().Count() != a.Count) return false;
        if (t == "multiple") return true;
        return a.Count == CountGaps(q["q"]);
    }

    public static string? QuestionError(JsonObject? q)
    {
        if (q == null || !Js.IsString(q["q"]) || Js.AsString(q["q"])!.Trim().Length == 0) return "Fragetext fehlt";
        if (q["type"] is JsonNode tn && !(Js.IsString(tn) && Types.Contains(tn.GetValue<string>()))) return $"Unbekannter Fragetyp „{Js.ToJsString(tn)}“";
        if (Options(q) is not { Count: >= 2 } opts) return "mindestens 2 Antworten nötig";
        if (opts.Any(o => !Js.IsString(o) || o!.GetValue<string>().Trim().Length == 0)) return "leere Antwort";
        var t = QType(q);
        var text = Js.AsString(q["q"])!;
        if (t != "dragdrop" && opts.Select(o => o!.GetValue<string>().Trim()).Distinct(StringComparer.Ordinal).Count() != opts.Count) return "zwei Antworten sind gleich";
        if (t == "dropdown" && CountGaps(text) > 1) return $"Lückentext hat höchstens eine Lücke {Gap} im Fragetext";
        if (t == "dragdrop" && CountGaps(text) < 1) return $"Drag & Drop braucht mindestens eine Lücke {Gap} im Fragetext";
        if (t == "dragdrop" && q["answers"] is JsonArray ans && ans.Count != CountGaps(text)) return $"der Text hat {CountGaps(text)} Lücke(n) {Gap}, aber {ans.Count} Begriff(e)";
        if (!ValidQ(q)) return UsesAnswers(q) ? "richtige Antworten fehlen oder sind ungültig" : "keine gültige richtige Antwort";
        return null;
    }

    /// <summary>Nur die Felder des Fragemodells; „type“ nur, wenn es nicht Single Choice ist.</summary>
    public static JsonObject CleanQ(JsonObject q, bool withAnswer = true)
    {
        var t = QType(q);
        var o = new JsonObject();
        if (Js.Truthy(q["id"])) o["id"] = Js.Clone(q["id"]);
        if (t != "single") o["type"] = t;
        if (Js.Truthy(q["d"])) o["d"] = Js.Clone(q["d"]);
        o["q"] = Js.Clone(q["q"]);
        o["options"] = Js.Clone(q["options"]);
        if (withAnswer)
        {
            if (UsesAnswers(q)) o["answers"] = Js.Clone(q["answers"]);
            else if (q.ContainsKey("answer")) o["answer"] = Js.Clone(q["answer"]);
        }
        if (t == "dragdrop") o["gaps"] = CountGaps(q["q"]);
        return o;
    }

    /// <summary>Antwort aus dem Browser prüfen und vereinheitlichen; null = keine gültige Antwort.</summary>
    public static JsonNode? SanitizeAnswer(JsonObject q, JsonNode? raw, bool rawMissing = false)
    {
        var n = Options(q)?.Count ?? 0;
        var t = QType(q);
        if (t is "single" or "dropdown")
        {
            if (rawMissing) return null;
            var v = raw is JsonArray { Count: 1 } one ? one[0] : raw;
            if (Js.IsString(v) && v!.GetValue<string>().Trim() != "")
            {
                var d = Js.ToNumber(v);
                return IsIdx(d, n) ? JsonValue.Create((int)d) : null;
            }
            return IsIdx(v, n) ? JsonValue.Create((int)v!.Num()) : null;
        }
        if (raw is not JsonArray arr || arr.Count > n) return null;
        if (t == "multiple")
        {
            if (!arr.All(i => IsIdx(i, n))) return null;
            return new JsonArray(arr.Select(i => (int)i!.Num()).Distinct().OrderBy(i => i).Select(i => (JsonNode)JsonValue.Create(i)).ToArray());
        }
        if (arr.Count != CountGaps(q["q"]) || !arr.All(i => IsIdx(i, n))) return null;
        var list = arr.Select(i => (int)i!.Num()).ToList();
        return list.Distinct().Count() == list.Count ? new JsonArray(list.Select(i => (JsonNode)JsonValue.Create(i)).ToArray()) : null;
    }

    public static bool IsCorrect(JsonObject q, JsonNode? given)
    {
        var a = SanitizeAnswer(q, given);
        if (a == null) return false;
        var t = QType(q);
        if (t is "single" or "dropdown") return Js.IsNumber(q["answer"]) && a.GetValue<int>() == q["answer"]!.Num();
        var ga = ((JsonArray)a).Select(x => x!.GetValue<int>()).ToList();
        var right = (q["answers"] as JsonArray ?? []).Select(x => (int)x!.Num()).ToList();
        if (t == "multiple")
        {
            var r = right.OrderBy(x => x).ToList();
            return ga.Count == r.Count && ga.Zip(r).All(p => p.First == p.Second);
        }
        // Drag & Drop: nach Text vergleichen – gleiche Begriffe in zwei Lücken dürfen vertauscht sein
        var opts = Options(q)!;
        string Opt(int i) => i >= 0 && i < opts.Count ? Js.ToJsString(opts[i]) : "undefined";
        return ga.Select((oi, gi) => gi < right.Count && NormText(Opt(oi)) == NormText(Opt(right[gi]))).All(x => x);
    }

    /// <summary>Lösung einer Frage, wie sie der Browser nach dem Antworten bekommt.</summary>
    public static JsonNode? Solution(JsonObject q) => UsesAnswers(q) ? Js.Clone(q["answers"]) : Js.Clone(q["answer"]);

    // ── Fragenpool ────────────────────────────────────────
    public static List<JsonObject> FachQuestions(IEnumerable<JsonObject> nodes, bool requireAnswer = true)
    {
        Func<JsonObject?, bool> ok = requireAnswer ? ValidQ : ValidShape;
        var res = new List<JsonObject>();
        foreach (var n in nodes)
        {
            foreach (var (kind, dflt) in new[] { ("quiz", 1), ("exam", 2) })
            {
                foreach (var q in (n[kind] as JsonArray ?? []).OfType<JsonObject>().Where(x => ok(x)))
                {
                    var copy = (JsonObject)q.DeepClone();
                    var d = Js.Truthy(copy["d"]) ? copy["d"]!.DeepClone() : JsonValue.Create(dflt);
                    copy["d"] = d;
                    var item = CleanQ(copy, requireAnswer);
                    if (q["id"] != null) item["id"] = Js.Clone(q["id"]); // id: q.id (steht schon vorne)
                    item["d"] = d.DeepClone();
                    item["node"] = Js.Clone(n["id"]);
                    item["kind"] = "fach";
                    res.Add(item);
                }
            }
        }
        return res;
    }

    public static List<JsonObject> ExamPool(Semester sem, string level, bool requireAnswer = true)
    {
        var all = FachQuestions(sem.Nodes, requireAnswer);
        return level == "mix" ? all : all.Where(q => Js.ToJsString(q["d"]) == level).ToList();
    }

    /// <summary>Auswahl: reihum über die Skills (breite Abdeckung).</summary>
    public static List<JsonObject> PickQuestions(List<JsonObject> questions, double count, Func<double>? rng = null)
    {
        var groups = new Dictionary<string, List<JsonObject>>();
        var keys = new List<string>();
        foreach (var q in questions)
        {
            var k = Js.ToJsString(q["node"]);
            if (!groups.TryGetValue(k, out var l)) { groups[k] = l = []; keys.Add(k); }
            l.Add(q);
        }
        foreach (var k in keys) groups[k] = Shuffle(groups[k], rng);
        var order = Shuffle(keys, rng);
        var res = new List<JsonObject>();
        while (res.Count < count)
        {
            var added = false;
            foreach (var k in order)
            {
                var list = groups[k];
                if (list.Count > 0 && res.Count < count) { res.Add(list[0]); list.RemoveAt(0); added = true; }
            }
            if (!added) break;
        }
        return Shuffle(res, rng);
    }
}
