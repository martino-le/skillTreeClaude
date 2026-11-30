/*
 * Trainer-Übersicht: Fortschritt aller Lehrlinge (Profile) im Vergleich –
 * je Lehrjahr und je Bereich, mit XP, Rang und letzter Aktivität.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct, fmtDate } = ST;

  let sortKey = "name", sortDir = 1;

  function summarize(p) {
    const T = ST.tree;
    const s = ST.normalizeState(p.data);
    ST.migrateState(s);
    ST.game.evaluateAchievements(s);
    const sum = (ns) => {
      const a = ns.reduce((x, n) => x + ST.doneCount(n, s), 0), b = ns.reduce((x, n) => x + n.reqs.length, 0);
      return pct(a, b);
    };
    const dates = [...Object.values(s.checked), ...Object.values(s.quiz).map((q) => q.at)].sort();
    const lv = ST.game.level(s), rk = ST.game.rank(s);
    return {
      id: p.id, name: p.name, s,
      total: sum(T.nodes),
      years: Object.fromEntries(T.years.map((y) => [y, sum(T.nodes.filter((n) => n.year === y))])),
      tracks: Object.fromEntries(T.tracks.map((t) => [t.id, sum(T.nodes.filter((n) => n.track === t.id))])),
      mastered: T.nodes.filter((n) => ST.isDone(n, s)).length,
      xp: lv.xp, level: lv.level, rank: rk,
      last: dates[dates.length - 1] || null,
      exams: ST.exam ? ST.exam.summary(s).filter((x) => x.passed).length : 0,
      examAvg: s.exams.length ? Math.round(s.exams.reduce((a, e) => a + e.pct, 0) / s.exams.length) : null,
      week: dates.filter((d) => Date.now() - new Date(d) < 7 * 86400000).length
    };
  }

  const cell = (v) => `<td class="hm-cell" style="--v:${v}"><span>${v} %</span></td>`;

  function table(rows) {
    const T = ST.tree;
    const val = (r, k) => {
      if (k === "name") return r.name.toLowerCase();
      if (k.startsWith("y")) return r.years[k.slice(1)];
      if (k.startsWith("t:")) return r.tracks[k.slice(2)];
      return r[k] ?? "";
    };
    rows = [...rows].sort((a, b) => (val(a, sortKey) > val(b, sortKey) ? 1 : val(a, sortKey) < val(b, sortKey) ? -1 : 0) * sortDir);
    const th = (k, label, title = "") => `<th data-sort="${k}" title="${esc(title || label)}" class="${sortKey === k ? (sortDir > 0 ? "asc" : "desc") : ""}">${label}</th>`;
    const avg = (fn) => (rows.length ? Math.round(rows.reduce((a, r) => a + fn(r), 0) / rows.length) : 0);
    return `<div class="dash-scroll"><table class="dash">
      <thead><tr>
        ${th("name", "Lehrling")}${th("xp", "Rang / XP")}${th("total", "Gesamt")}
        ${T.years.map((y) => th("y" + y, `${y}. Lj`, `${y}. Lehrjahr`)).join("")}
        ${T.tracks.map((t) => th("t:" + t.id, `<span class="ti" style="background:${t.color}">${esc(t.icon)}</span>`, t.name)).join("")}
        ${th("mastered", "Skills")}${th("exams", "Prüfungen", "Bestandene Semesterprüfungen (⌀ Ergebnis aller Versuche)")}${th("week", "7 Tage", "Abgehakte Anforderungen in den letzten 7 Tagen")}${th("last", "Zuletzt aktiv")}<th></th>
      </tr></thead>
      <tbody>${rows.map((r) => `<tr class="${r.id === ST.store.profileId ? "current" : ""}">
        <td class="name"><b>${esc(r.name)}</b>${r.id === ST.store.profileId ? ` <span class="chip">aktiv</span>` : ""}</td>
        <td>${r.rank.icon} Lv ${r.level}<small class="muted"> · ${r.xp} XP</small></td>
        ${cell(r.total)}
        ${T.years.map((y) => cell(r.years[y])).join("")}
        ${T.tracks.map((t) => cell(r.tracks[t.id])).join("")}
        <td>${r.mastered}/${T.nodes.length}</td>
        <td>${r.exams}/${T.years.length * 2}${r.examAvg != null ? `<small class="muted"> · ⌀ ${r.examAvg} %</small>` : ""}</td>
        <td>${r.week}</td>
        <td>${r.last ? fmtDate(r.last) : "–"}</td>
        <td class="actions"><button class="btn small" data-open="${r.id}">Öffnen</button> <button class="btn small" data-report="${r.id}" title="Ausbildungsnachweis">📄</button></td>
      </tr>`).join("")}</tbody>
      ${rows.length > 1 ? `<tfoot><tr><td><b>Durchschnitt</b></td><td></td>${cell(avg((r) => r.total))}
        ${T.years.map((y) => cell(avg((r) => r.years[y]))).join("")}
        ${T.tracks.map((t) => cell(avg((r) => r.tracks[t.id]))).join("")}<td colspan="5"></td></tr></tfoot>` : ""}
    </table></div>`;
  }

  async function open() {
    if (!ST.isTrainer || !ST.isTrainer()) return ST.toast("🔒", "Die Trainer-Übersicht ist nur für Trainer*innen", "err");
    await ST.store.flush();
    const m = ST.modal("👥 Trainer-Übersicht", `<p class="muted">Lade Profile …</p>`, { wide: true });
    const bodyEl = m.querySelector(".modal-body");
    let rows;
    try {
      rows = (await ST.store.loadAll()).filter((p) => p.data).map(summarize);
    } catch (e) {
      bodyEl.innerHTML = `<p class="err">Fehler beim Laden: ${esc(e.message)}</p>`;
      return;
    }
    const draw = () => {
      bodyEl.innerHTML = `<p class="muted">${rows.length} Lehrling${rows.length === 1 ? "" : "e"} · Prozentwerte = abgehakte Anforderungen. Spaltenköpfe zum Sortieren anklicken.</p>${table(rows)}
        ${rows.length < 2 ? `<p class="muted small">Tipp: Lehrlinge registrieren sich selbst über „Neu hier?“ – oder du legst Konten über das Profil-Menü an.</p>` : ""}`;
      bodyEl.querySelectorAll("[data-sort]").forEach((h) => h.addEventListener("click", () => {
        const k = h.dataset.sort;
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = k === "name" ? 1 : -1; }
        draw();
      }));
      bodyEl.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", async () => {
        m.close();
        await ST.switchProfile(b.dataset.open);
      }));
      bodyEl.querySelectorAll("[data-report]").forEach((b) => b.addEventListener("click", () => {
        const r = rows.find((x) => x.id === b.dataset.report);
        ST.report.open(r.s, r.name);
      }));
    };
    draw();
  }

  ST.dashboard = { open };
})();
