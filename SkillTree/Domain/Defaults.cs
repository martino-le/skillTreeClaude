using System.Text.Json.Nodes;
using Jint;

namespace SkillTree.Domain;

/// <summary>
/// Standard-Skilltree aus skills.js, content.js und exam-questions.js laden (wie server/defaults.js).
/// Die Dateien bleiben JavaScript (sie werden von tools/ und vom Abgleich gemeinsam genutzt) und werden
/// hier mit Jint ausgewertet. Sie enthalten die Lösungen und werden deshalb nicht ausgeliefert.
/// </summary>
public static class Defaults
{
    const string Build = """
        (function () {
          const d = JSON.parse(JSON.stringify(window.SKILL_DATA));
          const ex = JSON.parse(JSON.stringify(window.SKILL_EXTRAS || {}));
          for (const n of d.nodes) {
            n.resources = (ex.resources && ex.resources[n.id]) || n.resources || [];
            n.quiz = ((ex.quizzes && ex.quizzes[n.id]) || n.quiz || []).map((q, i) => ({ ...q, id: q.id || `${n.id}.quiz.${i + 1}` }));
            n.exam = ((ex.exams && ex.exams[n.id]) || n.exam || []).map((q, i) => ({ ...q, id: q.id || `${n.id}.exam.${i + 1}` }));
          }
          d.renames = d.renames || {};
          return JSON.stringify(d);
        })()
        """;

    static readonly object CacheLock = new();
    static (string Key, JsonObject Tree)? _cache;

    /// <summary>Standardbaum (Kopie); neu ausgewertet nur, wenn sich eine der drei Dateien geändert hat.</summary>
    public static JsonObject LoadTree(string root)
    {
        var key = root + "|" + string.Join("|", new[] { "skills.js", "content.js", "exam-questions.js" }
            .Select(f => new FileInfo(Path.Combine(root, f))).Select(fi => $"{fi.Length}:{fi.LastWriteTimeUtc.Ticks}"));
        lock (CacheLock)
        {
            if (_cache is not { } c || c.Key != key) _cache = c = (key, Evaluate(root));
            return (JsonObject)c.Tree.DeepClone();
        }
    }

    static JsonObject Evaluate(string root)
    {
        var engine = new Engine(o => o.Strict(false));
        engine.Execute("var window = {}; var self = window;");
        foreach (var f in new[] { "skills.js", "content.js", "exam-questions.js" })
            engine.Execute(System.IO.File.ReadAllText(Path.Combine(root, f)), f);
        var json = engine.Evaluate(Build).AsString();
        return (JsonObject)JsonNode.Parse(json)!;
    }
}
