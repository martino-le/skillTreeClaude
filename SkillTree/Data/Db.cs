using System.Globalization;
using System.Text;
using System.Text.Json.Nodes;
using Microsoft.Data.Sqlite;
using SkillTree.Infrastructure;

namespace SkillTree.Data;

/// <summary>Eine Zeile einer Abfrage: Spaltenname → Wert (long, double, string oder null).</summary>
public sealed class Row : Dictionary<string, object?>
{
    public Row() : base(StringComparer.Ordinal) { }
    public string? S(string k) => this.GetValueOrDefault(k) is { } v and not DBNull ? Convert.ToString(v, CultureInfo.InvariantCulture) : null;
    public long L(string k) => this.GetValueOrDefault(k) is { } v and not DBNull ? Convert.ToInt64(v, CultureInfo.InvariantCulture) : 0;
    public long? LN(string k) => this.GetValueOrDefault(k) is { } v and not DBNull ? Convert.ToInt64(v, CultureInfo.InvariantCulture) : null;
    public JsonNode? J(string k) => Js.FromDb(this.GetValueOrDefault(k));
}

/// <summary>
/// Dünne Schicht über SQLite mit denselben Hilfen wie der Node-Code (get/all/run/tx).
/// Platzhalter „?“ werden der Reihe nach gebunden. Alle Zugriffe laufen unter einer Sperre –
/// wie im einfädigen Node-Server sieht jede Anfrage einen konsistenten Stand.
/// </summary>
public sealed class Db : IDisposable
{
    readonly SqliteConnection _conn;
    readonly Dictionary<string, string> _sqlCache = new(StringComparer.Ordinal);
    int _depth;
    public object Lock { get; } = new();
    public string File { get; }

    public Db(string file)
    {
        File = file;
        _conn = new SqliteConnection(new SqliteConnectionStringBuilder { DataSource = file, Pooling = false }.ToString());
        _conn.Open();
        Exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
    }

    public void Exec(string sql)
    {
        using var cmd = _conn.CreateCommand();
        cmd.CommandText = sql;
        cmd.ExecuteNonQuery();
    }

    // „?“ → $p1, $p2 … (außerhalb von Zeichenketten)
    string Translate(string sql)
    {
        if (_sqlCache.TryGetValue(sql, out var t)) return t;
        var sb = new StringBuilder();
        var n = 0;
        var quote = '\0';
        foreach (var c in sql)
        {
            if (quote != '\0') { if (c == quote) quote = '\0'; sb.Append(c); continue; }
            if (c is '\'' or '"') { quote = c; sb.Append(c); continue; }
            if (c == '?') { sb.Append("$p").Append(++n); continue; }
            sb.Append(c);
        }
        return _sqlCache[sql] = sb.ToString();
    }

    SqliteCommand Command(string sql, object?[] ps)
    {
        var cmd = _conn.CreateCommand();
        cmd.CommandText = Translate(sql);
        for (var i = 0; i < ps.Length; i++)
        {
            var v = ps[i] switch
            {
                null => DBNull.Value,
                bool b => b ? 1L : 0L,
                JsonNode jn => Js.ToDb(jn) ?? DBNull.Value,
                var x => x
            };
            cmd.Parameters.AddWithValue("$p" + (i + 1), v);
        }
        return cmd;
    }

    public List<Row> All(string sql, params object?[] ps)
    {
        using var cmd = Command(sql, ps);
        using var r = cmd.ExecuteReader();
        var list = new List<Row>();
        while (r.Read())
        {
            var row = new Row();
            for (var i = 0; i < r.FieldCount; i++) row[r.GetName(i)] = r.IsDBNull(i) ? null : r.GetValue(i);
            list.Add(row);
        }
        return list;
    }

    public Row? Get(string sql, params object?[] ps) => All(sql, ps).FirstOrDefault();

    public int Run(string sql, params object?[] ps)
    {
        using var cmd = Command(sql, ps);
        return cmd.ExecuteNonQuery();
    }

    /// <summary>Transaktion (verschachtelt: die äußere gilt).</summary>
    public T Tx<T>(Func<T> fn)
    {
        if (_depth > 0) return fn();
        _depth++;
        Exec("BEGIN IMMEDIATE");
        try { var r = fn(); Exec("COMMIT"); return r; }
        catch { Exec("ROLLBACK"); throw; }
        finally { _depth--; }
    }
    public void Tx(Action fn) => Tx(() => { fn(); return 0; });

    public void Dispose() => _conn.Dispose();
}
