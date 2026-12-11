using System.Text.Json.Nodes;

namespace SkillTree.Web;

/// <summary>Eine eingereichte Frage (aus GET /api/suggestions, wie js/suggest.js).</summary>
public sealed record Suggestion(string Id, string NodeId, string Kind, string Q, List<string> Options, int Answer, int D,
    string Comment, string AuthorId, string AuthorName, string Status, string Note, string CreatedAt, string? DecidedAt)
{
    public static readonly Dictionary<string, (string Label, string Icon)> StatusInfo = new()
    {
        ["pending"] = ("In Prüfung", "⏳"), ["accepted"] = ("Freigegeben", "✅"), ["rejected"] = ("Nicht übernommen", "✕")
    };
    public static readonly Dictionary<string, string> KindLabel = new() { ["quiz"] = "Semesterprüfung (leicht)", ["exam"] = "Semesterprüfung" };
    public static readonly Dictionary<int, string> DiffLabel = new() { [1] = "leicht", [2] = "mittel", [3] = "schwer", [4] = "sehr schwer" };

    static string S(JsonNode? n) => n is JsonValue v ? (v.GetValueKind() == System.Text.Json.JsonValueKind.String ? v.GetValue<string>() : v.ToJsonString()) : "";
    static int I(JsonNode? n, int d) => int.TryParse(S(n), out var i) ? i : d;

    public static Suggestion From(JsonObject o) => new(
        S(o["id"]), S(o["nodeId"]), S(o["kind"]) is "quiz" ? "quiz" : "exam", S(o["q"]),
        (o["options"] as JsonArray ?? []).Select(S).ToList(), I(o["answer"], -1), I(o["d"], 2),
        S(o["comment"]), S(o["author"]?["id"]), S(o["author"]?["name"]), S(o["status"]) is { Length: > 0 } st ? st : "pending",
        S(o["note"]), S(o["createdAt"]), S(o["decidedAt"]) is { Length: > 0 } da ? da : null);

    public static List<Suggestion> List(JsonNode? r) =>
        (r?["suggestions"] as JsonArray ?? []).OfType<JsonObject>().Select(From).ToList();
}

/// <summary>Bearbeitbarer Entwurf einer Frage (Einreichen und Prüfen).</summary>
public sealed class SuggestionDraft
{
    public const int MaxOptions = 6;
    public string NodeId { get; set; } = "";
    public string Kind { get; set; } = "exam";
    public int D { get; set; } = 2;
    public string Q { get; set; } = "";
    public List<string> Options { get; set; } = ["", "", ""];
    public int Answer { get; set; } = -1;
    public string Comment { get; set; } = "";
    public string Note { get; set; } = "";
    public string? Error { get; set; }

    public static SuggestionDraft Of(Suggestion s) => new() { NodeId = s.NodeId, Kind = s.Kind, D = s.D, Q = s.Q, Options = [.. s.Options], Answer = s.Answer };

    public void RemoveOption(int i)
    {
        Options.RemoveAt(i);
        if (Answer == i) Answer = -1; else if (Answer > i) Answer--;
    }

    /// <summary>Fehlermeldung oder null (wie validate in js/suggest.js).</summary>
    public string? Validate(TreeModel tree)
    {
        var filled = Options.Select((o, i) => (O: o.Trim(), I: i)).Where(x => x.O != "").ToList();
        if (!tree.ById.ContainsKey(NodeId)) return "Bitte einen Skill wählen";
        if (Q.Trim().Length < 3) return "Bitte eine Frage eingeben";
        if (filled.Count < 2) return "Mindestens 2 Antworten eingeben";
        if (filled.All(x => x.I != Answer)) return "Bitte die richtige Antwort markieren";
        if (filled.Select(x => x.O.ToLowerInvariant()).Distinct().Count() != filled.Count) return "Zwei Antworten sind gleich";
        return null;
    }

    /// <summary>Leere Antworten entfernen, Index der richtigen Antwort anpassen; Felder wie die API sie erwartet.</summary>
    public JsonObject ToJson(bool withComment = false)
    {
        var keep = Options.Select((o, i) => (O: o.Trim(), I: i)).Where(x => x.O != "").ToList();
        var o = new JsonObject
        {
            ["nodeId"] = NodeId, ["kind"] = Kind, ["d"] = D, ["q"] = Q.Trim(),
            ["options"] = new JsonArray(keep.Select(x => (JsonNode)JsonValue.Create(x.O)).ToArray()),
            ["answer"] = keep.FindIndex(x => x.I == Answer)
        };
        if (withComment) o["comment"] = Comment.Trim();
        return o;
    }
}
