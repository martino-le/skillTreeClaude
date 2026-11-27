/*
 * Ausbildungsnachweis: druckbarer HTML-Bericht (→ „Als PDF speichern“ im Druckdialog)
 * mit allen abgehakten Anforderungen, Datum, Notizen und Nachweis-Links.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct, fmtDate } = ST;

  function build(s = ST.state, name = s.profile.name || "Lehrling") {
    const T = ST.tree, G = ST.game;
    const done = T.nodes.reduce((a, n) => a + ST.doneCount(n, s), 0);
    const mastered = T.nodes.filter((n) => ST.isDone(n, s)).length;
    const lv = G.level(s), rk = G.rank(s);
    const quizzes = T.nodes.filter((n) => ST.hasQuiz(n) && s.quiz[n.id] && s.quiz[n.id].passed).length;
    const defs = Object.fromEntries(G.definitions().map((d) => [d.id, d]));
    const ach = Object.entries(s.achievements).filter(([id]) => defs[id]).sort((a, b) => (a[1] < b[1] ? -1 : 1));

    const yearRows = T.years.map((y) => {
      const ns = T.nodes.filter((n) => n.year === y);
      const a = ns.reduce((x, n) => x + ST.doneCount(n, s), 0), b = ns.reduce((x, n) => x + n.reqs.length, 0);
      return `<tr><td>${y}. Lehrjahr</td><td>${ns.filter((n) => ST.isDone(n, s)).length} / ${ns.length}</td><td>${a} / ${b}</td><td><div class="bar"><i style="width:${pct(a, b)}%"></i></div> ${pct(a, b)} %</td></tr>`;
    }).join("");
    const trackRows = T.tracks.map((t) => {
      const ns = T.nodes.filter((n) => n.track === t.id);
      if (!ns.length) return "";
      const a = ns.reduce((x, n) => x + ST.doneCount(n, s), 0), b = ns.reduce((x, n) => x + n.reqs.length, 0);
      return `<tr><td>${esc(t.name)}</td><td>${ns.filter((n) => ST.isDone(n, s)).length} / ${ns.length}</td><td>${a} / ${b}</td><td><div class="bar"><i style="width:${pct(a, b)}%"></i></div> ${pct(a, b)} %</td></tr>`;
    }).join("");

    const sections = T.years.map((y) => {
      const skills = T.nodes.filter((n) => n.year === y).map((n) => {
        const c = ST.doneCount(n, s);
        const at = ST.completedAt(n, s);
        const q = s.quiz[n.id];
        const rows = n.reqs.map((r) => {
          const on = s.checked[r.id];
          const note = s.notes[r.id];
          const links = note && note.links.length ? `<div class="links">${note.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label || l.url)}</a>`).join(" · ")}</div>` : "";
          return `<tr class="${on ? "done" : "open"}">
            <td class="mark">${on ? "✔" : "☐"}</td>
            <td>${esc(r.t)}<div class="meta">${[`${r.lj}. Lj`, r.wo, r.wann, r.wer && `Wer: ${r.wer}`, r.src != null ? `Lehrstoff Zeile ${[].concat(r.src).join(", ")}` : "eigene Anforderung"].filter(Boolean).map(esc).join(" · ")}</div></td>
            <td class="date">${on ? fmtDate(on) : "–"}</td>
            <td>${note && note.text ? `<div class="note">${esc(note.text)}</div>` : ""}${links}</td></tr>`;
        }).join("");
        return `<section class="skill ${c ? "" : "empty"}">
          <h3>${esc(n.title)} <span class="st">${at ? `✔ gemeistert am ${fmtDate(at)}` : `${c} / ${n.reqs.length}`}</span>
            ${ST.hasQuiz(n) ? `<span class="quiz">${q && q.passed ? `Quiz bestanden ${fmtDate(q.at)}` : "Quiz offen"}</span>` : ""}</h3>
          <div class="track">${esc(T.trackById[n.track].name)}</div>
          <table class="reqs"><thead><tr><th></th><th>Anforderung</th><th>Abgehakt</th><th>Notiz / Nachweis</th></tr></thead><tbody>${rows}</tbody></table>
        </section>`;
      }).join("");
      return `<h2>${y}. Lehrjahr</h2>${skills}`;
    }).join("");

    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ausbildungsnachweis – ${esc(name)}</title>
<style>
  :root { --ink:#1b2330; --muted:#5d6b7e; --line:#d5dce6; --ok:#13865a; }
  * { box-sizing: border-box; }
  body { font: 13px/1.45 system-ui, "Segoe UI", Roboto, sans-serif; color: var(--ink); background:#fff; margin: 0; padding: 32px 40px; max-width: 1050px; margin-inline: auto; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  h2 { font-size: 18px; margin: 28px 0 10px; padding-bottom: 4px; border-bottom: 2px solid var(--ink); }
  h3 { font-size: 14px; margin: 0; display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
  .st { font-weight: 500; color: var(--ok); font-size: 12px; }
  .quiz { font-weight: 500; color: var(--muted); font-size: 12px; }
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
</style></head>
<body class="hide-open">
  <div class="toolbar">
    <button onclick="window.print()">🖨️ Drucken / Als PDF speichern</button>
    <label><input type="checkbox" onchange="document.body.classList.toggle('hide-open', !this.checked)"> Offene Anforderungen anzeigen</label>
  </div>
  <h1>Ausbildungsnachweis</h1>
  <p class="sub">${esc(T.title || "Skilltree")} · Lehrling: <b>${esc(name)}</b> · erstellt am ${fmtDate(new Date().toISOString())}</p>
  <div class="grid">
    <div><b>${pct(done, T.totalReqs)} %</b><small>Gesamtfortschritt</small></div>
    <div><b>${done} / ${T.totalReqs}</b><small>Anforderungen erfüllt</small></div>
    <div><b>${mastered} / ${T.nodes.length}</b><small>Skills gemeistert</small></div>
    <div><b>${rk.icon} Lv ${lv.level}</b><small>${esc(rk.name)} · ${lv.xp} XP · ${quizzes} Quizzes</small></div>
  </div>
  <table><thead><tr><th>Lehrjahr</th><th>Skills</th><th>Anforderungen</th><th>Fortschritt</th></tr></thead><tbody>${yearRows}</tbody></table>
  <h2>Fortschritt nach Bereich</h2>
  <table><thead><tr><th>Bereich</th><th>Skills</th><th>Anforderungen</th><th>Fortschritt</th></tr></thead><tbody>${trackRows}</tbody></table>
  ${ach.length ? `<h2>Erfolge</h2><ul class="ach">${ach.map(([id, at]) => `<li>${defs[id].icon} ${esc(defs[id].title)} – ${fmtDate(at)}</li>`).join("")}</ul>` : ""}
  ${examSection(s)}
  ${sections}
  <div class="sign"><div>Datum, Unterschrift Lehrling</div><div>Datum, Unterschrift Ausbilder*in</div></div>
</body></html>`;
  }

  function examSection(s) {
    if (!ST.exam || !(s.exams || []).length) return "";
    const rows = ST.exam.summary(s).map((x) => `<tr><td>${x.year}. Lehrjahr · ${x.sem}. Semester</td><td>${x.attempts || "–"}</td>
      <td>${x.best ? `${x.best.correct} / ${x.best.total} (${x.best.pct} %) · ${esc(ST.exam.LEVELS[x.best.level] || x.best.level)}` : "–"}</td>
      <td>${x.best ? `<b>${esc(ST.exam.gradeName(x.best.grade))}</b> · ${fmtDate(x.best.at)}` : "–"}</td></tr>`).join("");
    return `<h2>Semesterprüfungen</h2>
      <table><thead><tr><th>Semester</th><th>Versuche</th><th>Bestes Ergebnis</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function filename(name) {
    const slug = String(name || "lehrling").toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "");
    return `ausbildungsnachweis-${slug}-${new Date().toISOString().slice(0, 10)}.html`;
  }

  function open(s, name) {
    const html = build(s, name);
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const w = window.open(url, "_blank");
    if (!w) ST.download(filename(name || (s || ST.state).profile.name), html, "text/html");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function download(s, name) {
    ST.download(filename(name || (s || ST.state).profile.name), build(s, name), "text/html");
  }

  ST.report = { build, open, download };
})();
