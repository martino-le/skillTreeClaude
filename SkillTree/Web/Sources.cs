using System.Text.Json.Nodes;
using Jint;

namespace SkillTree.Web;

/// <summary>
/// Originaltexte der Quellen: lehrstoff.js (Zeilen aus LehrstoffLehrjahre.docx) und lehrplan.js (Lehrplan-Katalog).
/// Mit Jint eingelesen und zwischengespeichert, bis sich die Dateien ändern.
/// </summary>
public sealed class Sources(string root)
{
    public sealed record Row(int Nr, int? Lj, string Text, string? Wo, string? Wann, string? Wer);
    public sealed record LpItem(string Id, string Text, string Head);

    readonly object _lock = new();
    string? _key;
    Dictionary<int, Row> _rows = [];
    Dictionary<string, LpItem> _lp = [];

    public Row? LehrstoffRow(int nr) { Load(); return _rows.GetValueOrDefault(nr); }
    public LpItem? Lehrplan(string id) { Load(); return _lp.GetValueOrDefault(id); }

    static string S(JsonNode? n) => n is JsonValue v ? (v.GetValueKind() == System.Text.Json.JsonValueKind.String ? v.GetValue<string>() : v.ToJsonString()) : "";
    static string? N(JsonNode? n) => S(n) is { Length: > 0 } s ? s : null;

    void Load()
    {
        var files = new[] { "lehrstoff.js", "lehrplan.js" }.Select(f => new FileInfo(Path.Combine(root, f))).ToArray();
        var key = string.Join("|", files.Select(f => f.Exists ? $"{f.Length}:{f.LastWriteTimeUtc.Ticks}" : "-"));
        lock (_lock)
        {
            if (key == _key) return;
            var engine = new Engine(o => o.Strict(false));
            engine.Execute("var window = {}; var self = window;");
            foreach (var f in files.Where(f => f.Exists)) engine.Execute(File.ReadAllText(f.FullName), f.Name);
            var ls = JsonNode.Parse(engine.Evaluate("JSON.stringify(window.LEHRSTOFF || {rows: []})").AsString()) as JsonObject;
            var lp = JsonNode.Parse(engine.Evaluate("JSON.stringify(window.LEHRPLAN || {items: [], docs: {}})").AsString()) as JsonObject;
            _rows = (ls?["rows"] as JsonArray ?? []).OfType<JsonObject>()
                .Select(r => new Row(int.TryParse(S(r["row"]), out var nr) ? nr : 0, int.TryParse(S(r["lj"]), out var lj) ? lj : null, S(r["text"]), N(r["wo"]), N(r["wann"]), N(r["wer"])))
                .GroupBy(r => r.Nr).ToDictionary(g => g.Key, g => g.First());
            var docs = lp?["docs"] as JsonObject;
            _lp = (lp?["items"] as JsonArray ?? []).OfType<JsonObject>().Select(it =>
            {
                var doc = docs?[S(it["doc"])] as JsonObject;
                var klasse = it["klasse"] is JsonArray ka ? string.Join(".–", ka.Select(S)) : N(it["klasse"]);
                var head = string.Join(" · ", new[] { N(doc?["short"]) ?? N(it["doc"]), N(it["subject"]), N(it["area"]), klasse != null ? $"{klasse}. Klasse" : null }.Where(x => x != null));
                return new LpItem(S(it["id"]), S(it["text"]), head);
            }).GroupBy(x => x.Id).ToDictionary(g => g.Key, g => g.First());
            _key = key;
        }
    }
}
