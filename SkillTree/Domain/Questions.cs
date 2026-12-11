using System.Text.Json.Nodes;
using SkillTree.Data;
using SkillTree.Infrastructure;

namespace SkillTree.Domain;

/// <summary>Fragen ↔ Zeilen der Tabelle questions (wie server/question-row.js).</summary>
public static class Questions
{
    /// <summary>Spalten type/answer/answers: Single Choice und Lückentext nutzen „answer“, Multiple Choice und Drag &amp; Drop „answers“.</summary>
    public static (string Type, object? Answer, string? Answers) Cols(JsonObject x)
    {
        var type = Shared.QType(x);
        return Shared.UsesAnswers(x) ? (type, -1L, Js.Stringify(x["answers"])) : (type, Js.ToDb(x["answer"]), null);
    }

    /// <summary>Frage aus einer Zeile (Felder wie in den Dateien: type nur, wenn nicht Single Choice).</summary>
    public static JsonObject FromRow(Row r, bool withAnswers = true)
    {
        var q = new JsonObject { ["id"] = r.S("id") };
        var type = r.S("type");
        if (type != null && type != "single") q["type"] = type;
        q["q"] = r.S("q");
        q["options"] = Js.ParseOr(r.S("options"), new JsonArray());
        if (withAnswers)
        {
            if (r.GetValueOrDefault("answers") != null) q["answers"] = Js.ParseOr(r.S("answers"), new JsonArray());
            else q["answer"] = r.J("answer");
        }
        if (r.GetValueOrDefault("d") != null) q["d"] = r.J("d");
        return q;
    }
}
