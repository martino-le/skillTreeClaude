using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace SkillTree.Infrastructure;

/// <summary>
/// Hilfen mit JavaScript-Semantik. Der bisherige Node-Server hat Fingerabdrücke (sync), Meta-Werte und
/// Antworten mit JSON.stringify geschrieben – damit Datenbank und Abgleich unverändert gültig bleiben,
/// erzeugt <see cref="Stringify"/> exakt dieselbe Ausgabe.
/// </summary>
public static class Js
{
    // ── JSON.stringify ─────────────────────────────────────
    public static string Stringify(JsonNode? node)
    {
        var sb = new StringBuilder();
        Write(sb, node);
        return sb.ToString();
    }

    static void Write(StringBuilder sb, JsonNode? node)
    {
        switch (node)
        {
            case null: sb.Append("null"); break;
            case JsonObject o:
                sb.Append('{');
                var first = true;
                foreach (var (k, v) in o)
                {
                    if (!first) sb.Append(',');
                    first = false;
                    Quote(sb, k);
                    sb.Append(':');
                    Write(sb, v);
                }
                sb.Append('}');
                break;
            case JsonArray a:
                sb.Append('[');
                for (var i = 0; i < a.Count; i++)
                {
                    if (i > 0) sb.Append(',');
                    Write(sb, a[i]);
                }
                sb.Append(']');
                break;
            case JsonValue v:
                switch (v.GetValueKind())
                {
                    case JsonValueKind.String: Quote(sb, v.GetValue<string>()); break;
                    case JsonValueKind.True: sb.Append("true"); break;
                    case JsonValueKind.False: sb.Append("false"); break;
                    case JsonValueKind.Number: sb.Append(NumberToString(v.Num())); break;
                    default: sb.Append("null"); break;
                }
                break;
        }
    }

    public static string NumberToString(double d)
    {
        if (double.IsNaN(d) || double.IsInfinity(d)) return "null";
        if (d == Math.Floor(d) && Math.Abs(d) < 1e21) return ((decimal)d).ToString(CultureInfo.InvariantCulture);
        var s = d.ToString("R", CultureInfo.InvariantCulture);
        if (s.Contains('E'))
        {
            // JS: 1e-7, 1.5e+25
            var parts = s.Split('E');
            var exp = int.Parse(parts[1], CultureInfo.InvariantCulture);
            s = parts[0] + "e" + (exp >= 0 ? "+" : "-") + Math.Abs(exp);
        }
        return s;
    }

    static void Quote(StringBuilder sb, string s)
    {
        sb.Append('"');
        for (var i = 0; i < s.Length; i++)
        {
            var c = s[i];
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\b': sb.Append("\\b"); break;
                case '\f': sb.Append("\\f"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': sb.Append("\\r"); break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < 0x20) sb.Append("\\u").Append(((int)c).ToString("x4"));
                    else if (char.IsHighSurrogate(c))
                    {
                        if (i + 1 < s.Length && char.IsLowSurrogate(s[i + 1])) { sb.Append(c).Append(s[i + 1]); i++; }
                        else sb.Append("\\u").Append(((int)c).ToString("x4"));
                    }
                    else if (char.IsLowSurrogate(c)) sb.Append("\\u").Append(((int)c).ToString("x4"));
                    else sb.Append(c);
                    break;
            }
        }
        sb.Append('"');
    }

    // ── JSON.parse (tolerant gegenüber kaputten Werten wie J() im Node-Code) ──
    public static JsonNode? Parse(string? s)
    {
        if (s == null) return null;
        try { return JsonNode.Parse(s); } catch { return null; }
    }
    public static JsonNode? ParseOr(string? s, JsonNode? fallback) => s == null ? fallback : (TryParse(s, out var n) ? n : fallback);
    static bool TryParse(string s, out JsonNode? n)
    {
        try { n = JsonNode.Parse(s); return true; } catch { n = null; return false; }
    }

    // ── Typprüfungen und Umwandlungen wie in JS ───────────
    public static bool IsString(JsonNode? n) => n is JsonValue v && v.GetValueKind() == JsonValueKind.String;
    public static bool IsNumber(JsonNode? n) => n is JsonValue v && v.GetValueKind() == JsonValueKind.Number;
    public static bool IsBool(JsonNode? n) => n is JsonValue v && v.GetValueKind() is JsonValueKind.True or JsonValueKind.False;
    public static string? AsString(JsonNode? n) => IsString(n) ? n!.GetValue<string>() : null;
    public static double? AsNumber(JsonNode? n) => IsNumber(n) ? n!.Num() : null;

    /// <summary>Truthiness wie in JS.</summary>
    public static bool Truthy(JsonNode? n) => n switch
    {
        null => false,
        JsonObject or JsonArray => true,
        JsonValue v => v.GetValueKind() switch
        {
            JsonValueKind.String => v.GetValue<string>().Length > 0,
            JsonValueKind.Number => v.Num() is var d && d != 0 && !double.IsNaN(d),
            JsonValueKind.True => true,
            _ => false
        },
        _ => false
    };

    /// <summary>String(v) wie in JS (undefined/null → "undefined"/"null" – hier nur für Werte, die es gibt).</summary>
    public static string ToJsString(JsonNode? n) => n switch
    {
        null => "null",
        JsonArray a => string.Join(",", a.Select(x => x == null ? "" : ToJsString(x))),
        JsonObject => "[object Object]",
        JsonValue v => v.GetValueKind() switch
        {
            JsonValueKind.String => v.GetValue<string>(),
            JsonValueKind.Number => NumberToString(v.Num()) is var s && s == "null" ? "NaN" : NumberToString(v.Num()),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            _ => "null"
        },
        _ => ""
    };

    /// <summary>Number(v) wie in JS (undefined → NaN; fehlende Werte werden als undefined behandelt).</summary>
    public static double ToNumber(JsonNode? n, bool missing = false)
    {
        if (missing) return double.NaN;
        switch (n)
        {
            case null: return 0;
            case JsonArray a: return a.Count == 0 ? 0 : a.Count == 1 ? ToNumber(a[0]) : double.NaN;
            case JsonObject: return double.NaN;
            case JsonValue v:
                switch (v.GetValueKind())
                {
                    case JsonValueKind.Number: return v.Num();
                    case JsonValueKind.True: return 1;
                    case JsonValueKind.False: return 0;
                    case JsonValueKind.String:
                        var s = v.GetValue<string>().Trim();
                        if (s.Length == 0) return 0;
                        return double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) ? d : double.NaN;
                }
                return double.NaN;
        }
        return double.NaN;
    }

    /// <summary>Number(obj[key]) mit undefined-Semantik für fehlende Schlüssel.</summary>
    public static double NumberOf(JsonObject o, string key) => o.TryGetPropertyValue(key, out var v) ? ToNumber(v) : double.NaN;

    public static bool IsInteger(double d) => !double.IsNaN(d) && !double.IsInfinity(d) && Math.Floor(d) == d;
    public static bool IsIntegerNode(JsonNode? n) => IsNumber(n) && IsInteger(n!.Num());

    /// <summary>String(v ?? "").trim().slice(0, max)</summary>
    public static string Str(JsonNode? n, int max)
    {
        var s = n == null ? "" : ToJsString(n);
        s = s.Trim();
        return s.Length > max ? s[..max] : s;
    }

    /// <summary>Math.round</summary>
    public static double Round(double d) => Math.Floor(d + 0.5);

    /// <summary>new Date().toISOString()</summary>
    public static string NowIso() => Iso(DateTimeOffset.UtcNow);
    public static string Iso(DateTimeOffset t) => t.UtcDateTime.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture);
    public static long NowMs() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    public static double ParseDateMs(string? s) =>
        DateTimeOffset.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var t) ? t.ToUnixTimeMilliseconds() : double.NaN;

    /// <summary>Number.prototype.toString(36) für nichtnegative Ganzzahlen</summary>
    public static string Base36(long v)
    {
        const string digits = "0123456789abcdefghijklmnopqrstuvwxyz";
        if (v == 0) return "0";
        var sb = new StringBuilder();
        while (v > 0) { sb.Insert(0, digits[(int)(v % 36)]); v /= 36; }
        return sb.ToString();
    }

    public static string RandomHex(int bytes) => Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(bytes)).ToLowerInvariant();

    /// <summary>Wert aus SQLite als JSON-Knoten (long/double/string/null).</summary>
    public static JsonNode? FromDb(object? v) => v switch
    {
        null or DBNull => null,
        long l => JsonValue.Create(l),
        int i => JsonValue.Create(i),
        double d => JsonValue.Create(d),
        string s => JsonValue.Create(s),
        byte[] b => JsonValue.Create(Convert.ToBase64String(b)),
        _ => JsonValue.Create(v.ToString())
    };

    /// <summary>JSON-Knoten als SQLite-Parameter (für Werte, die der Node-Code direkt übergeben hat).</summary>
    public static object? ToDb(JsonNode? n) => n switch
    {
        null => null,
        JsonValue v => v.GetValueKind() switch
        {
            JsonValueKind.String => v.GetValue<string>(),
            JsonValueKind.Number => v.Num() is var d && IsInteger(d) && Math.Abs(d) < 9e15 ? (object)(long)d : d,
            JsonValueKind.True => 1L,
            JsonValueKind.False => 0L,
            _ => null
        },
        _ => Stringify(n)
    };

    public static JsonNode? Clone(JsonNode? n) => n?.DeepClone();

    /// <summary>Zahlwert eines JSON-Knotens – egal ob geparst oder aus int/long/double erzeugt.</summary>
    public static double Num(this JsonNode n)
    {
        var v = (JsonValue)n;
        if (v.TryGetValue<double>(out var d)) return d;
        if (v.TryGetValue<long>(out var l)) return l;
        if (v.TryGetValue<int>(out var i)) return i;
        if (v.TryGetValue<decimal>(out var m)) return (double)m;
        if (v.TryGetValue<float>(out var f)) return f;
        return v.GetValue<double>();
    }
}
