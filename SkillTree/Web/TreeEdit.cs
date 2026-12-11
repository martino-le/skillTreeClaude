using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using SkillTree.Domain;
using SkillTree.Infrastructure;

namespace SkillTree.Web;

/// <summary>
/// Hilfen für den Editor (wie js/editor.js): Fragen und Lernressourcen als Text bearbeiten.
/// Fragen-Format: Frage in einer Zeile („[1–4]“ davor = Schwierigkeit), darunter „* richtig“, „- falsch“,
/// „= Begriff“ je Lücke @_ (Drag &amp; Drop). Fragen durch Leerzeilen trennen.
/// </summary>
public static partial class TreeEdit
{
    public static readonly string[] Lernorte = ["Labor", "Team", "Schule"];

    public static string Uid(string prefix = "") =>
        prefix + Js.Base36(Js.NowMs())[^4..] + Js.RandomHex(2);

    static string Str(JsonNode? n) => n == null ? "" : Js.ToJsString(n);
    static List<int> Ints(JsonNode? n) => (n as JsonArray ?? []).Select(x => int.TryParse(Str(x), out var i) ? i : -1).ToList();

    public static string QuizToText(JsonNode? quiz) => string.Join("\n\n", (quiz as JsonArray ?? []).OfType<JsonObject>().Select(q =>
    {
        var opts = (q["options"] as JsonArray ?? []).Select(Str).ToList();
        var head = (q["d"] is JsonNode d && Str(d) is { Length: > 0 } ds && ds != "0" ? $"[{ds}] " : "") + Str(q["q"]);
        if (Shared.QType(q) == "dragdrop")
        {
            var ans = Ints(q["answers"]);
            var used = ans.ToHashSet();
            return string.Join("\n", new[] { head }.Concat(ans.Select(i => "= " + (i >= 0 && i < opts.Count ? opts[i] : "")))
                .Concat(opts.Where((_, i) => !used.Contains(i)).Select(o => "- " + o)));
        }
        var right = Shared.UsesAnswers(q) ? Ints(q["answers"]).ToHashSet() : [int.TryParse(Str(q["answer"]), out var a) ? a : -1];
        return string.Join("\n", new[] { head }.Concat(opts.Select((o, i) => (right.Contains(i) ? "* " : "- ") + o)));
    }));

    // Mischen mit festem Startwert (wie seededShuffle in js/shared.js: FNV-1a + xorshift32)
    static List<T> SeededShuffle<T>(List<T> arr, string seed)
    {
        uint h = 2166136261;
        foreach (var rune in seed.EnumerateRunes())
        {
            Span<char> buf = stackalloc char[2];
            rune.EncodeToUtf16(buf);
            h ^= buf[0];
            h = unchecked(h * 16777619);
        }
        var x = h == 0 ? 1u : h;
        double Rng() { x ^= x << 13; x ^= x >> 17; x ^= x << 5; return x / 4294967296.0; }
        return Shared.Shuffle(arr, Rng);
    }

    /// <summary>Drag &amp; Drop aus Lückenbegriffen und Ablenkern (Begriffe fest gemischt, damit die Reihenfolge nichts verrät).</summary>
    static JsonObject DragdropFrom(string text, List<string> blanks, List<string> distractors)
    {
        var terms = blanks.Select((t, i) => (T: t, Gap: i)).Concat(distractors.Select(t => (T: t, Gap: -1))).ToList();
        var mixed = SeededShuffle(terms, text + "|" + string.Join("|", terms.Select(x => x.T)));
        return new JsonObject
        {
            ["type"] = "dragdrop", ["q"] = text,
            ["options"] = new JsonArray(mixed.Select(x => (JsonNode)JsonValue.Create(x.T)).ToArray()),
            ["answers"] = new JsonArray(blanks.Select((_, i) => (JsonNode)JsonValue.Create(mixed.FindIndex(x => x.Gap == i))).ToArray())
        };
    }

    [GeneratedRegex(@"\n\s*\n")] private static partial Regex BlockSep();
    [GeneratedRegex(@"^\[([1234])\]\s*")] private static partial Regex DiffRe();

    public static (JsonArray Quiz, List<string> Errors) TextToQuiz(string text, string label, JsonNode? prev)
    {
        var outp = new JsonArray();
        var errs = new List<string>();
        // Unveränderter Fragetext → ID (und Herkunft „sid“ einer freigegebenen Einreichung) bleiben erhalten
        var prevByText = new Dictionary<string, JsonObject>();
        foreach (var x in (prev as JsonArray ?? []).OfType<JsonObject>())
            if (x["id"] != null && Js.Truthy(x["id"])) prevByText.TryAdd(Str(x["q"]), x);
        var blocks = BlockSep().Split(text.Replace("\r\n", "\n")).Select(b => b.Trim()).Where(b => b != "").ToList();
        for (var bi = 0; bi < blocks.Count; bi++)
        {
            var lines = blocks[bi].Split('\n').Select(l => l.Trim()).Where(l => l != "").ToList();
            var q = lines[0];
            lines.RemoveAt(0);
            int? d = null;
            var dm = DiffRe().Match(q);
            if (dm.Success) { d = int.Parse(dm.Groups[1].Value); q = q[dm.Length..]; }
            List<string> options = [], blanks = [], wrong = [];
            List<int> right = [];
            foreach (var l in lines)
            {
                if (l.StartsWith('*')) { right.Add(options.Count); options.Add(l[1..].TrimStart()); }
                else if (l.StartsWith('=')) blanks.Add(l[1..].TrimStart());
                else if (l.StartsWith('-')) { var o = l[1..].TrimStart(); options.Add(o); wrong.Add(o); }
                else errs.Add($"{label} {bi + 1}: Zeile „{l}“ muss mit * (richtig), = (Begriff für eine Lücke) oder - (falsch) beginnen");
            }
            JsonObject item;
            JsonArray Arr(IEnumerable<string> s) => new(s.Select(v => (JsonNode)JsonValue.Create(v)).ToArray());
            if (blanks.Count > 0)
            {
                if (right.Count > 0) errs.Add($"{label} {bi + 1}: * und = nicht mischen (= für Drag & Drop, * für Auswahlfragen)");
                item = DragdropFrom(q, blanks, wrong);
            }
            else if (right.Count > 1)
                item = new JsonObject { ["type"] = "multiple", ["q"] = q, ["options"] = Arr(options), ["answers"] = new JsonArray(right.Select(i => (JsonNode)JsonValue.Create(i)).ToArray()) };
            else
            {
                item = new JsonObject();
                if (Shared.CountGaps(q) == 1) item["type"] = "dropdown";
                item["q"] = q;
                item["options"] = Arr(options);
                item["answer"] = right.Count > 0 ? right[0] : -1;
            }
            if (blanks.Count == 0 && right.Count == 0) errs.Add($"{label} {bi + 1}: keine richtige Antwort (*) markiert");
            else if (Shared.QuestionError(item) is string e) errs.Add($"{label} {bi + 1}: {e}");
            if (d != null) item["d"] = d;
            if (prevByText.TryGetValue(q, out var old))
            {
                item["id"] = old["id"]!.DeepClone();
                if (Js.Truthy(old["sid"])) item["sid"] = old["sid"]!.DeepClone();
            }
            outp.Add(item);
        }
        return (outp, errs);
    }

    public static string ResToText(JsonNode? res) => string.Join("\n", (res as JsonArray ?? []).OfType<JsonObject>()
        .Select(r => Str(r["title"]) is { Length: > 0 } t ? $"{t} | {Str(r["url"])}" : Str(r["url"])));

    public static (JsonArray Resources, List<string> Errors) TextToRes(string text)
    {
        var outp = new JsonArray();
        var errs = new List<string>();
        foreach (var l in text.Split('\n').Select(l => l.Trim()).Where(l => l != ""))
        {
            var i = l.LastIndexOf('|');
            var title = i >= 0 ? l[..i].Trim() : "";
            var url = TreeModel.SafeUrl(i >= 0 ? l[(i + 1)..] : l);
            if (url == null) errs.Add($"Ressource „{l}“: keine gültige http(s)-Adresse");
            else outp.Add(new JsonObject { ["title"] = title, ["url"] = url });
        }
        return (outp, errs);
    }

    /// <summary>Alle Skills, die (auch über Umwege) auf diesem Skill aufbauen.</summary>
    public static HashSet<string> Descendants(TreeModel t, string id)
    {
        var outp = new HashSet<string>();
        void Walk(string x) { foreach (var d in t.ById[x].Dependents) if (outp.Add(d)) Walk(d); }
        Walk(id);
        return outp;
    }
}
