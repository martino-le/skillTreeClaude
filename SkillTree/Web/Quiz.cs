using System.Text.Json.Nodes;
using SkillTree.Domain;
using SkillTree.Infrastructure;

namespace SkillTree.Web;

/// <summary>
/// Eine Frage, wie sie die Blazor-Seiten anzeigen (wie js/qview.js): ohne Lösung.
/// Die Lösung kommt erst nach dem Antworten vom Server (Übung) bzw. nach der Abgabe (Prüfung).
/// Antwort-Zustand: single/dropdown → null oder [Index] · multiple → sortierte Liste · dragdrop → je Lücke Index oder -1.
/// Gespeichert wird immer der Original-Index; <see cref="Order"/> ist die gemischte Anzeige-Reihenfolge.
/// </summary>
public sealed class Question
{
    public required string Id { get; init; }
    public required string Type { get; init; }
    public required string Text { get; init; }
    public required List<string> Options { get; init; }
    public int D { get; init; } = 1;
    public string Node { get; init; } = "";
    public List<int> Order { get; set; } = [];
    public int Gaps => Type == "dragdrop" ? Shared.CountGaps(Text) : 0;
    public bool NeedsConfirm => Type is "multiple" or "dragdrop";

    public static readonly Dictionary<string, string> TypeLabels = new() { ["single"] = "Single Choice", ["multiple"] = "Multiple Choice", ["dropdown"] = "Lückentext", ["dragdrop"] = "Drag & Drop" };

    /// <summary>Aus einer Frage der Server-Antwort bzw. von Shared.FachQuestions (Lösungsfelder werden ignoriert).</summary>
    public static Question From(JsonObject q, int defaultD = 1) => new()
    {
        Id = Js.AsString(q["id"]) ?? "",
        Type = Shared.QType(q),
        Text = q["q"] is JsonNode t ? Js.ToJsString(t) : "",
        Options = (q["options"] as JsonArray ?? []).Select(o => o == null ? "" : Js.ToJsString(o)).ToList(),
        D = q["d"] is JsonNode d && int.TryParse(Js.ToJsString(d), out var dv) ? dv : defaultD,
        Node = Js.AsString(q["node"]) ?? ""
    };

    public Question Shuffled() { Order = Shared.Shuffle(Enumerable.Range(0, Options.Count)); return this; }

    public List<int>? Init() => Type == "multiple" ? [] : Type == "dragdrop" ? Enumerable.Repeat(-1, Gaps).ToList() : null;

    public bool Complete(List<int>? a) => a != null && Type switch
    {
        "multiple" => a.Count > 0,
        "dragdrop" => a.Count == Gaps && a.All(i => i >= 0),
        _ => a.Count == 1
    };

    public static bool Started(List<int>? a) => a != null && (a.Count == 1 || a.Any(i => i >= 0));

    /// <summary>Klick auf Option oi → neuer Antwort-Zustand.</summary>
    public List<int>? Pick(List<int>? a, int oi)
    {
        if (Type == "multiple")
        {
            var s = new SortedSet<int>(a ?? []);
            if (!s.Remove(oi)) s.Add(oi);
            return [.. s];
        }
        if (Type == "dragdrop")
        {
            var cur = a is { } x && x.Count == Gaps ? new List<int>(x) : Init()!;
            var at = cur.IndexOf(oi);
            if (at >= 0) { cur[at] = -1; return cur; }
            var free = cur.IndexOf(-1);
            if (free >= 0) cur[free] = oi;
            return cur;
        }
        return [oi];
    }

    public List<int> Place(List<int>? a, int oi, int gi)
    {
        var cur = a is { } x && x.Count == Gaps ? new List<int>(x) : Init()!;
        var at = cur.IndexOf(oi);
        if (at >= 0) cur[at] = -1;
        cur[gi] = oi;
        return cur;
    }

    public List<int> ClearGap(List<int>? a, int gi)
    {
        var cur = a is { } x && x.Count == Gaps ? new List<int>(x) : Init()!;
        cur[gi] = -1;
        return cur;
    }

    /// <summary>Antwort für die API (Index oder Liste).</summary>
    public JsonNode? ToJson(List<int>? a) =>
        a == null ? null : Type is "single" or "dropdown" ? (a.Count == 1 ? JsonValue.Create(a[0]) : null) : new JsonArray(a.Select(i => (JsonNode)JsonValue.Create(i)).ToArray());

    /// <summary>Lösung aus der Server-Antwort (Index oder Liste) als Liste.</summary>
    public static List<int>? FromJson(JsonNode? n) => n switch
    {
        JsonArray arr => arr.Select(x => x is JsonValue v && int.TryParse(v.ToJsonString(), out var i) ? i : -1).ToList(),
        JsonValue v when int.TryParse(v.ToJsonString(), out var i) => [i],
        _ => null
    };

    string Opt(int i) => i >= 0 && i < Options.Count ? Options[i] : "—";
    static string Norm(string s) => s.Trim().ToLowerInvariant();

    /// <summary>Stimmt die Antwort mit der Lösung überein? (wie isCorrect; Drag &amp; Drop nach Text, gleiche Begriffe dürfen tauschen)</summary>
    public bool IsCorrect(List<int>? given, List<int>? sol)
    {
        if (given == null || sol == null || !Complete(given)) return false;
        return Type switch
        {
            "multiple" => given.Order().SequenceEqual(sol.Order()),
            "dragdrop" => given.Count == sol.Count && given.Select((oi, gi) => Norm(Opt(oi)) == Norm(Opt(sol[gi]))).All(x => x),
            _ => sol.Count == 1 && given[0] == sol[0]
        };
    }

    /// <summary>Ist die Lücke gi richtig gefüllt? (Drag &amp; Drop)</summary>
    public bool GapOk(List<int>? given, List<int>? sol, int gi) =>
        given != null && sol != null && gi < given.Count && gi < sol.Count && given[gi] >= 0 && Norm(Opt(given[gi])) == Norm(Opt(sol[gi]));

    /// <summary>Lesbare Form einer Antwort bzw. Lösung.</summary>
    public string AnswerText(List<int>? a)
    {
        if (a == null) return "";
        return Type switch
        {
            "single" or "dropdown" => a.Count > 0 ? Opt(a[0]) : "",
            "multiple" => a.Count > 0 ? string.Join(" · ", a.Order().Select(Opt)) : "—",
            _ => string.Join(" · ", a.Select((i, k) => $"{k + 1}: {Opt(i)}"))
        };
    }
}

/// <summary>Lernstand einer Übungsfrage (aus state.practice).</summary>
public sealed record PracticeStat(int N, int Ok, bool LastOk, int Box);

public static class Quiz
{
    public const int Boxes = 5;
    public static readonly string[] Levels = ["1", "2", "3", "4", "mix"];
    public static readonly Dictionary<string, string> LevelHint = new()
    {
        ["1"] = "Grundbegriffe und Zuordnungen",
        ["2"] = "Anwendung und Zusammenhänge",
        ["3"] = "Vertiefung, Abgrenzungen und Abhängigkeiten",
        ["4"] = "LAP-Niveau: anspruchsvolle Fragen über mehrere Themen (z. B. LAP-Wiederholung)",
        ["mix"] = "Fragen aller Schwierigkeitsstufen"
    };

    /// <summary>Übungs- und Prüfungsfragen eines Baums, ohne Lösungen (quiz = leicht, exam = mittel als Standard).</summary>
    public static List<Question> Questions(JsonObject tree, IEnumerable<string>? nodeIds = null)
    {
        var nodes = (tree["nodes"] as JsonArray ?? []).OfType<JsonObject>();
        if (nodeIds != null) { var set = nodeIds.ToHashSet(); nodes = nodes.Where(n => set.Contains(Js.AsString(n["id"]) ?? "")); }
        return Shared.FachQuestions(nodes, requireAnswer: false).Select(q => Question.From(q))
            .Where(q => q.Id != "" && q.Options.Count >= 2).ToList();
    }

    public static Dictionary<string, PracticeStat> Stats(JsonNode? state)
    {
        static int I(JsonNode? n) => n is JsonValue v && int.TryParse(v.ToJsonString(), out var i) ? i : 0;
        var res = new Dictionary<string, PracticeStat>();
        foreach (var (k, v) in state?["practice"] as JsonObject ?? [])
            if (v is JsonObject o) res[k] = new PracticeStat(I(o["n"]), I(o["ok"]), o["lastOk"] is JsonValue lv && lv.GetValueKind() == System.Text.Json.JsonValueKind.True, Math.Max(1, I(o["box"])));
        return res;
    }

    public static string Dots(int d) => new string('●', Math.Clamp(d, 0, 4)) + new string('○', Math.Max(0, 4 - d));
}
