using System.Globalization;
using System.Net;
using System.Text;

namespace SkillTree.Web;

/// <summary>
/// Ausbildungsnachweis (wie js/report.js): eigenständige, druckbare HTML-Seite mit allen abgehakten Anforderungen,
/// Datum, Notizen und Nachweis-Links (→ „Als PDF speichern“ im Druckdialog).
/// </summary>
public static class Report
{
    static readonly CultureInfo De = CultureInfo.GetCultureInfo("de-AT");
    static string E(string? s) => WebUtility.HtmlEncode(s ?? "");
    static string Date(string? iso) => iso != null && DateTimeOffset.TryParse(iso, CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) ? d.ToLocalTime().ToString("dd.MM.yyyy", De) : "";

    public static string FileName(string name)
    {
        var slug = System.Text.RegularExpressions.Regex.Replace((name ?? "lehrling").ToLowerInvariant(), "[^a-z0-9äöüß]+", "-").Trim('-');
        return $"ausbildungsnachweis-{(slug == "" ? "lehrling" : slug)}-{DateTime.Now:yyyy-MM-dd}.html";
    }

    public static string Build(TreeModel t, Progress s, string name, string title)
    {
        var total = t.Nodes.Sum(n => n.Reqs.Count);
        var done = t.Nodes.Sum(s.DoneCount);
        var mastered = t.Nodes.Count(s.IsDone);
        var lv = s.Level(t);
        var rk = s.RankOf(t);
        var ach = Game.Achievements(t, s).Where(a => a.At != null).OrderBy(a => a.At, StringComparer.Ordinal).ToList();

        string Row(string label, IEnumerable<SkillNode> ns)
        {
            var list = ns.ToList();
            int a = list.Sum(s.DoneCount), b = list.Sum(n => n.Reqs.Count), p = Progress.Pct(a, b);
            return $"<tr><td>{E(label)}</td><td>{list.Count(s.IsDone)} / {list.Count}</td><td>{a} / {b}</td><td><div class=\"bar\"><i style=\"width:{p}%\"></i></div> {p} %</td></tr>";
        }

        var h = new StringBuilder();
        h.Append($$"""
            <!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Ausbildungsnachweis – {{E(name)}}</title>
            <style>{{Css}}</style></head>
            <body class="hide-open">
              <div class="toolbar">
                <button onclick="window.print()">🖨️ Drucken / Als PDF speichern</button>
                <label><input type="checkbox" onchange="document.body.classList.toggle('hide-open', !this.checked)"> Offene Anforderungen anzeigen</label>
              </div>
              <h1>Ausbildungsnachweis</h1>
              <p class="sub">{{E(title)}} · Lehrling: <b>{{E(name)}}</b> · erstellt am {{DateTime.Now.ToString("dd.MM.yyyy", De)}}</p>
              <div class="grid">
                <div><b>{{Progress.Pct(done, total)}} %</b><small>Gesamtfortschritt</small></div>
                <div><b>{{done}} / {{total}}</b><small>Anforderungen erfüllt</small></div>
                <div><b>{{mastered}} / {{t.Nodes.Count}}</b><small>Skills gemeistert</small></div>
                <div><b>{{rk.Icon}} Lv {{lv.Level}}</b><small>{{E(rk.Name)}} · {{lv.Xp}} XP</small></div>
              </div>
              <table><thead><tr><th>Lehrjahr</th><th>Skills</th><th>Anforderungen</th><th>Fortschritt</th></tr></thead><tbody>
            """);
        foreach (var y in t.Years) h.Append(Row($"{y}. Lehrjahr", t.Nodes.Where(n => n.Year == y)));
        h.Append("</tbody></table><h2>Fortschritt nach Bereich</h2><table><thead><tr><th>Bereich</th><th>Skills</th><th>Anforderungen</th><th>Fortschritt</th></tr></thead><tbody>");
        foreach (var tr in t.Tracks.Where(tr => t.Nodes.Any(n => n.Track == tr.Id))) h.Append(Row(tr.Name, t.Nodes.Where(n => n.Track == tr.Id)));
        h.Append("</tbody></table>");
        if (ach.Count > 0)
            h.Append("<h2>Erfolge</h2><ul class=\"ach\">").Append(string.Concat(ach.Select(a => $"<li>{a.Icon} {E(a.Title)} – {Date(a.At)}</li>"))).Append("</ul>");

        if (s.Exams.Count > 0)
        {
            h.Append("<h2>Semesterprüfungen</h2><table><thead><tr><th>Semester</th><th>Versuche</th><th>Bestes Ergebnis</th><th>Note</th></tr></thead><tbody>");
            foreach (var y in t.Years)
                foreach (var sem in new[] { 1, 2 })
                {
                    var list = s.Exams.Where(e => e.Year == y && e.Sem == sem).ToList();
                    var b = list.OrderByDescending(e => e.Pct).FirstOrDefault();
                    h.Append($"<tr><td>{y}. Lehrjahr · {sem}. Semester</td><td>{(list.Count > 0 ? list.Count : "–")}</td>")
                     .Append(b != null ? $"<td>{b.Correct} / {b.Total} ({b.Pct} %) · {E(Game.Levels.GetValueOrDefault(b.Level, b.Level))}</td><td><b>{E(Game.GradeName(b.Grade))}</b> · {Date(b.At)}</td>" : "<td>–</td><td>–</td>")
                     .Append("</tr>");
                }
            h.Append("</tbody></table>");
        }

        foreach (var y in t.Years)
        {
            h.Append($"<h2>{y}. Lehrjahr</h2>");
            foreach (var n in t.Nodes.Where(n => n.Year == y))
            {
                var c = s.DoneCount(n);
                var at = s.CompletedAt(n);
                var st = at != null ? $"✔ gemeistert am {Date(at)}" : $"{c} / {n.Reqs.Count}";
                if (s.Practiced.TryGetValue(n.Id, out var pat)) st += $" · 🎯 geübt am {Date(pat)}";
                h.Append($"<section class=\"skill {(c > 0 ? "" : "empty")}\"><h3>{E(n.Title)} <span class=\"st\">{st}</span></h3>")
                 .Append($"<div class=\"track\">{E(t.TrackById[n.Track].Name)}</div>")
                 .Append("<table class=\"reqs\"><thead><tr><th></th><th>Anforderung</th><th>Abgehakt</th><th>Notiz / Nachweis</th></tr></thead><tbody>");
                foreach (var r in n.Reqs)
                {
                    var on = s.Checked.GetValueOrDefault(r.Id);
                    s.Notes.TryGetValue(r.Id, out var note);
                    var src = string.Join(" · ", new[] { r.Src.Count > 0 ? $"Lehrstoff Zeile {string.Join(", ", r.Src)}" : null, r.Lp.Count > 0 ? $"Lehrplan {string.Join(", ", r.Lp)}" : null }.Where(x => x != null));
                    var meta = string.Join(" · ", new[] { $"{r.Lj}. Lj", r.Wo, r.Wann, r.Wer is { Length: > 0 } w ? $"Wer: {w}" : null, src == "" ? "eigene Anforderung" : src }.Where(x => !string.IsNullOrEmpty(x)).Select(E));
                    var links = note is { Links.Count: > 0 } ? "<div class=\"links\">" + string.Join(" · ", note.Links.Select(l => $"<a href=\"{E(l.Url)}\">{E(l.Title == "" ? l.Url : l.Title)}</a>")) + "</div>" : "";
                    h.Append($"<tr class=\"{(on != null ? "done" : "open")}\"><td class=\"mark\">{(on != null ? "✔" : s.IsSeen(r.Id) ? "◐" : "☐")}</td>")
                     .Append($"<td>{E(r.T)}<div class=\"meta\">{meta}</div></td><td class=\"date\">{(on != null ? Date(on) : "–")}</td>")
                     .Append($"<td>{(note is { Text.Length: > 0 } ? $"<div class=\"note\">{E(note.Text)}</div>" : "")}{links}</td></tr>");
                }
                h.Append("</tbody></table></section>");
            }
        }
        h.Append("<div class=\"sign\"><div>Datum, Unterschrift Lehrling</div><div>Datum, Unterschrift Ausbilder*in</div></div></body></html>");
        return h.ToString();
    }

    const string Css = """
          :root { --ink:#1b2330; --muted:#5d6b7e; --line:#d5dce6; --ok:#13865a; }
          * { box-sizing: border-box; }
          body { font: 13px/1.45 system-ui, "Segoe UI", Roboto, sans-serif; color: var(--ink); background:#fff; margin: 0; padding: 32px 40px; max-width: 1050px; margin-inline: auto; }
          h1 { font-size: 24px; margin: 0 0 4px; }
          h2 { font-size: 18px; margin: 28px 0 10px; padding-bottom: 4px; border-bottom: 2px solid var(--ink); }
          h3 { font-size: 14px; margin: 0; display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
          .st { font-weight: 500; color: var(--ok); font-size: 12px; }
          .sub { color: var(--muted); margin: 0 0 18px; }
          .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 16px 0; }
          .grid div { border: 1px solid var(--line); border-radius: 8px; padding: 10px; }
          .grid b { display: block; font-size: 20px; }
          .grid small { color: var(--muted); }
          table { width: 100%; border-collapse: collapse; }
          th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
          th { font-size: 11px; text-transform: uppercase; letter-spacing: .5px; color: var(--muted); }
          .bar { display: inline-block; width: 120px; height: 8px; background: #e8edf3; border-radius: 9px; overflow: hidden; vertical-align: middle; margin-right: 6px; }
          .bar i { display: block; height: 100%; background: var(--ok); }
          .skill { margin: 14px 0 18px; page-break-inside: avoid; }
          .track { color: var(--muted); font-size: 11px; margin: 2px 0 6px; }
          .reqs td.mark { width: 26px; color: var(--ok); font-size: 14px; }
          .reqs tr.open td.mark { color: var(--muted); }
          .reqs tr.open { color: var(--muted); }
          .reqs td.date { width: 92px; white-space: nowrap; }
          .reqs td:last-child { width: 32%; }
          .meta { color: var(--muted); font-size: 11px; }
          .note { white-space: pre-wrap; }
          .links a { color: #1b5fb8; word-break: break-all; }
          .ach { columns: 2; padding-left: 18px; }
          .sign { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 50px; }
          .sign div { border-top: 1px solid var(--ink); padding-top: 4px; color: var(--muted); }
          .toolbar { position: sticky; top: 0; background: #f3f6fa; border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; margin-bottom: 22px; display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
          .toolbar button { font: inherit; padding: 6px 14px; border-radius: 8px; border: 1px solid #1b5fb8; background: #1b5fb8; color: #fff; cursor: pointer; }
          body.hide-open tr.open, body.hide-open .skill.empty { display: none; }
          @media print { .toolbar { display: none; } body { padding: 0; } h2 { page-break-after: avoid; } }
          @media (max-width: 700px) { body { padding: 16px; } .grid { grid-template-columns: repeat(2, 1fr); } .ach { columns: 1; } }
        """;
}
