/*
 * Gamification: XP, Level, Ränge, Erfolge sowie die Übersicht
 * (Fortschritt / Als Nächstes / Erfolge / Aktivität mit Heatmap & Zeitleiste).
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, fmtDate, dayKey } = ST;

  const REQ_XP = 10, SKILL_XP = 50, QUIZ_XP = 25, CAP_XP = 200;
  const DAY = 86400000;

  const RANKS = [
    { id: "neuling", name: "Neuling", icon: "🌱", min: 0 },
    { id: "junior", name: "Junior-Lehrling", icon: "🔰", min: 0.05 },
    { id: "lehrling", name: "Lehrling", icon: "🛠️", min: 0.2 },
    { id: "fortgeschritten", name: "Fortgeschrittene*r Lehrling", icon: "⚡", min: 0.4 },
    { id: "juniordev", name: "Junior-Entwickler*in", icon: "💻", min: 0.6 },
    { id: "dev", name: "Entwickler*in", icon: "🚀", min: 0.8 },
    { id: "lap", name: "LAP-ready", icon: "🏆", min: 1 }
  ];

  // ── XP & Level ────────────────────────────────────────
  function xpBreakdown(s = ST.state) {
    const T = ST.tree;
    let reqs = 0, skills = 0, quizzes = 0, cap = 0;
    for (const n of T.nodes) {
      reqs += ST.doneCount(n, s) * REQ_XP;
      if (ST.isDone(n, s)) { skills += SKILL_XP; if (n.requiresAll) cap += CAP_XP; }
      if (ST.hasQuiz(n) && s.quiz[n.id] && s.quiz[n.id].passed) quizzes += QUIZ_XP;
    }
    return { reqs, skills, quizzes, cap, total: reqs + skills + quizzes + cap };
  }
  const xp = (s) => xpBreakdown(s).total;
  function maxXp() {
    const T = ST.tree;
    return T.totalReqs * REQ_XP + T.nodes.length * SKILL_XP +
      T.nodes.filter((n) => n.requiresAll).length * CAP_XP + T.nodes.filter(ST.hasQuiz).length * QUIZ_XP;
  }
  const levelStart = (L) => 50 * L * (L - 1); // L1: 0, L2: 100, L3: 300, L4: 600 …
  function level(s = ST.state) {
    const x = xp(s);
    let L = 1;
    while (levelStart(L + 1) <= x) L++;
    const start = levelStart(L), next = levelStart(L + 1);
    return { level: L, xp: x, into: x - start, need: next - start, next };
  }
  function rank(s = ST.state) {
    if (ST.tree.nodes.every((n) => n.elective || ST.isDone(n, s))) return RANKS[RANKS.length - 1];
    const share = xp(s) / maxXp();
    let r = RANKS[0];
    for (const k of RANKS.slice(0, -1)) if (share >= k.min) r = k;
    return r;
  }
  function nextRank(s = ST.state) {
    const cur = rank(s);
    const i = RANKS.findIndex((r) => r.id === cur.id);
    const nx = RANKS[i + 1];
    if (!nx) return null;
    const needXp = nx.id === "lap" ? maxXp() : Math.ceil(nx.min * maxXp());
    return { ...nx, missing: Math.max(0, needXp - xp(s)) };
  }

  // ── Erfolge ───────────────────────────────────────────
  function context(s) {
    const T = ST.tree;
    const checked = Object.values(s.checked).sort();
    const done = T.nodes.map((n) => ({ n, at: ST.completedAt(n, s) })).filter((x) => x.at).sort((a, b) => (a.at < b.at ? -1 : 1));
    const quizzes = Object.entries(s.quiz).filter(([k, v]) => v.passed && T.byId[k]).map(([, v]) => v.at).sort();
    const notes = Object.values(s.notes).filter((v) => v.text && v.text.trim()).map((v) => v.at).sort();
    const linkEvents = [];
    Object.values(s.notes).forEach((v) => (v.links || []).forEach(() => linkEvents.push(v.at)));
    linkEvents.sort();
    const exams = [...(s.exams || [])].sort((a, b) => (a.at < b.at ? -1 : 1));
    const days = [...new Set([...checked, ...quizzes, ...exams.map((e) => e.at)].map(dayKey))].sort();
    return { checked, done, quizzes, notes, links: linkEvents, days, exams };
  }
  const nth = (arr, n) => (arr.length >= n ? arr[n - 1] : null);
  function streakReached(days, len) {
    let run = 1;
    for (let i = 1; i < days.length; i++) {
      const diff = Math.round((new Date(days[i]) - new Date(days[i - 1])) / DAY);
      run = diff === 1 ? run + 1 : 1;
      if (run >= len) return days[i] + "T12:00:00";
    }
    return len === 1 && days.length ? days[0] : null;
  }

  function definitions() {
    const T = ST.tree;
    const defs = [
      { id: "first_req", icon: "👣", title: "Erster Schritt", desc: "Die erste Anforderung abgehakt", check: (c) => nth(c.checked, 1) },
      { id: "reqs_25", icon: "📗", title: "Fleißig", desc: "25 Anforderungen abgehakt", check: (c) => nth(c.checked, 25) },
      { id: "reqs_50", icon: "📚", title: "Halbzeit-Bücherwurm", desc: "50 Anforderungen abgehakt", check: (c) => nth(c.checked, 50) },
      { id: "reqs_100", icon: "🧠", title: "Wissensspeicher", desc: "100 Anforderungen abgehakt", check: (c) => nth(c.checked, 100) },
      { id: "first_skill", icon: "⭐", title: "Erster Skill", desc: "Den ersten Skill gemeistert", check: (c) => c.done[0] && c.done[0].at },
      { id: "skills_10", icon: "🌟", title: "Zehnerpack", desc: "10 Skills gemeistert", check: (c) => c.done[9] && c.done[9].at },
      { id: "skills_25", icon: "💫", title: "Skill-Sammler*in", desc: "25 Skills gemeistert", check: (c) => c.done[24] && c.done[24].at },
      {
        id: "week_5", icon: "🔥", title: "Lauf der Woche", desc: "5 Skills innerhalb von 7 Tagen gemeistert",
        check: (c) => {
          const t = c.done.map((d) => new Date(d.at).getTime());
          for (let i = 0; i + 4 < t.length; i++) if (t[i + 4] - t[i] <= 7 * DAY) return c.done[i + 4].at;
          return null;
        }
      },
      { id: "streak_3", icon: "📅", title: "Dranbleiben", desc: "An 3 Tagen in Folge Fortschritt gemacht", check: (c) => streakReached(c.days, 3) },
      { id: "streak_7", icon: "🗓️", title: "Wochenserie", desc: "An 7 Tagen in Folge Fortschritt gemacht", check: (c) => streakReached(c.days, 7) },
      { id: "quiz_1", icon: "❓", title: "Quiz-Debüt", desc: "Das erste Quiz bestanden", check: (c) => nth(c.quizzes, 1) },
      { id: "quiz_10", icon: "🎓", title: "Quiz-Profi", desc: "10 Quizzes bestanden", check: (c) => nth(c.quizzes, 10) },
      { id: "notes_5", icon: "📝", title: "Protokollant*in", desc: "5 Anforderungen mit Notizen dokumentiert", check: (c) => nth(c.notes, 5) },
      { id: "links_5", icon: "🔗", title: "Beweisführung", desc: "5 Nachweis-Links hinterlegt", check: (c) => nth(c.links, 5) },
      { id: "exam_first", icon: "📝", title: "Erste Prüfung bestanden", desc: "Eine Semesterprüfung mindestens mit „Genügend“ bestanden", check: (c) => { const e = c.exams.find((x) => x.grade <= 4); return e ? e.at : null; } },
      { id: "exam_top", icon: "🎯", title: "Mit Auszeichnung", desc: "Eine Prüfung mit mindestens 10 Fragen mit „Sehr gut“ abgeschlossen", check: (c) => { const e = c.exams.find((x) => x.grade === 1 && x.total >= 10); return e ? e.at : null; } },
      { id: "exam_hard", icon: "🧗", title: "Harte Nuss", desc: "Eine Prüfung der Stufe „Schwer“ mit mindestens 10 Fragen bestanden", check: (c) => { const e = c.exams.find((x) => x.level === "3" && x.grade <= 4 && x.total >= 10); return e ? e.at : null; } },
      {
        id: "exam_all", icon: "🎓", title: "Prüfungsmarathon", desc: "Alle Semesterprüfungen mindestens einmal bestanden",
        check: (c) => {
          const need = T.years.flatMap((y) => [`${y}-1`, `${y}-2`]);
          const firstPass = {};
          for (const e of c.exams) if (e.grade <= 4 && !firstPass[`${e.year}-${e.sem}`]) firstPass[`${e.year}-${e.sem}`] = e.at;
          return need.every((k) => firstPass[k]) ? need.map((k) => firstPass[k]).sort().pop() : null;
        }
      }
    ];
    for (const y of T.years) {
      defs.push({
        id: "year_" + y, icon: ["🥉", "🥈", "🥇", "🏅"][y - 1] || "🏅", title: `${y}. Lehrjahr abgeschlossen`, desc: `Alle Skills des ${y}. Lehrjahres gemeistert`,
        check: (c) => {
          const ns = T.nodes.filter((n) => n.year === y);
          const d = c.done.filter((x) => x.n.year === y);
          return ns.length && d.length === ns.length ? d[d.length - 1].at : null;
        }
      });
    }
    for (const t of T.tracks) {
      const ns = T.nodes.filter((n) => n.track === t.id);
      if (!ns.length) continue;
      defs.push({
        id: "track_" + t.id, icon: t.icon, color: t.color, title: `Meister*in: ${t.name}`, desc: `Alle Skills im Bereich „${t.name}“ gemeistert`,
        check: (c) => {
          const d = c.done.filter((x) => x.n.track === t.id);
          return d.length === ns.length ? d[d.length - 1].at : null;
        }
      });
    }
    defs.push({ id: "all", icon: "👑", title: "LAP-ready", desc: "Alle Skills des Skilltrees gemeistert", check: (c) => (c.done.length === T.nodes.length ? c.done[c.done.length - 1].at : null) });
    return defs;
  }

  // Neue Erfolge eintragen; gibt die neu verdienten zurück
  function evaluateAchievements(s = ST.state) {
    const c = context(s);
    const fresh = [];
    for (const d of definitions()) {
      if (s.achievements[d.id]) continue;
      const at = d.check(c);
      if (at) { s.achievements[d.id] = at; fresh.push(d); }
    }
    return fresh;
  }

  // ── Aktivität ─────────────────────────────────────────
  function activity(s = ST.state) {
    const T = ST.tree;
    const ev = [];
    for (const [id, at] of Object.entries(s.checked)) {
      const r = T.reqById[id];
      if (r) ev.push({ at, type: "req", icon: "✓", text: r.t, node: r.nodeId });
    }
    for (const [id, v] of Object.entries(s.quiz)) if (T.byId[id] && v.passed) ev.push({ at: v.at, type: "quiz", icon: "🧠", text: `Quiz bestanden: ${T.byId[id].title}`, node: id });
    for (const n of T.nodes) {
      const at = ST.completedAt(n, s);
      if (at) ev.push({ at, type: "skill", icon: "🏆", text: `Skill gemeistert: ${n.title}`, node: n.id });
    }
    for (const e of s.exams || []) {
      ev.push({ at: e.at, type: "exam", icon: e.grade <= 4 ? "📝" : "📄", text: `Prüfung ${e.year}. Lj · ${e.sem}. Sem. (${ST.exam ? ST.exam.LEVELS[e.level] : e.level}): ${e.correct}/${e.total} – ${ST.exam ? ST.exam.gradeName(e.grade) : e.grade}` });
    }
    const defs = Object.fromEntries(definitions().map((d) => [d.id, d]));
    for (const [id, at] of Object.entries(s.achievements)) if (defs[id]) ev.push({ at, type: "ach", icon: defs[id].icon, text: `Erfolg: ${defs[id].title}` });
    const order = { req: 0, quiz: 1, exam: 2, skill: 2, ach: 3 };
    return ev.sort((a, b) => (a.at === b.at ? order[b.type] - order[a.type] : a.at < b.at ? 1 : -1));
  }
  function dayCounts(s = ST.state) {
    const m = {};
    for (const at of Object.values(s.checked)) m[dayKey(at)] = (m[dayKey(at)] || 0) + 1;
    for (const v of Object.values(s.quiz)) if (v.passed) m[dayKey(v.at)] = (m[dayKey(v.at)] || 0) + 1;
    for (const e of s.exams || []) m[dayKey(e.at)] = (m[dayKey(e.at)] || 0) + 1;
    return m;
  }
  function streaks(s = ST.state) {
    const days = Object.keys(dayCounts(s)).sort();
    let best = 0, run = 0, prev = null;
    for (const d of days) {
      run = prev && Math.round((new Date(d) - new Date(prev)) / DAY) === 1 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    // aktuelle Serie: endet heute oder gestern
    let current = 0;
    const set = new Set(days);
    const cur = new Date();
    if (!set.has(dayKey(cur))) cur.setDate(cur.getDate() - 1);
    while (set.has(dayKey(cur))) { current++; cur.setDate(cur.getDate() - 1); }
    return { best, current, activeDays: days.length };
  }

  // ── Als Nächstes ──────────────────────────────────────
  function nextUp(s = ST.state) {
    const T = ST.tree;
    const order = Object.fromEntries(T.tracks.map((t, i) => [t.id, i]));
    const sort = (a, b) => a.year - b.year || order[a.track] - order[b.track];
    const cont = T.nodes.filter((n) => ["progress", "quiz"].includes(ST.status(n, s))).sort(sort);
    const ready = T.nodes.filter((n) => ST.status(n, s) === "available").sort(sort);
    return { cont, ready };
  }

  // ── Kopfzeilen-Widget ─────────────────────────────────
  function renderWidget() {
    const el = ST.$("#rankWidget");
    if (!el) return;
    const lv = level(), rk = rank();
    el.innerHTML = `<span class="rw-icon">${rk.icon}</span>
      <span class="rw-text"><b>Lv ${lv.level}</b> · ${esc(rk.name)}
        <span class="rw-bar"><i style="width:${ST.pct(lv.into, lv.need)}%"></i></span>
        <small>${lv.xp} XP · noch ${lv.next - lv.xp} bis Lv ${lv.level + 1}</small></span>`;
  }

  // ── Übersicht (Schublade) ─────────────────────────────
  let activeTab = "progress";
  let dayFilter = null;
  let timelineLimit = 60;

  function openOverview(tab) {
    if (tab) activeTab = tab;
    ST.$("#overview").hidden = false;
    renderOverview();
  }
  function closeOverview() { ST.$("#overview").hidden = true; }

  function nodeItem(n) {
    const t = ST.tree.trackById[n.track];
    const c = ST.doneCount(n);
    const st = ST.status(n);
    return `<button class="nx-item" data-goto="${n.id}" style="--c:${t.color}">
      <span class="mini-ring" style="--p:${ST.pct(c, n.reqs.length)}"></span>
      <span class="nx-main"><b>${esc(n.title)}</b><small>${esc(t.name)} · ${n.year}. Lj · ${c}/${n.reqs.length}${st === "quiz" ? " · Quiz offen" : ""}</small></span></button>`;
  }

  function renderOverview() {
    const body = ST.$("#overviewBody");
    if (!body || ST.$("#overview").hidden) return;
    ST.$$("#overview .tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
    if (activeTab === "progress") body.innerHTML = progressTab();
    else if (activeTab === "achievements") body.innerHTML = achievementsTab();
    else {
      body.innerHTML = activityTab();
      const hw = body.querySelector(".heatmap-wrap");
      if (hw) hw.scrollLeft = hw.scrollWidth; // aktuellste Wochen sichtbar
    }
    body.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => {
      if (window.innerWidth < 760) closeOverview();
      ST.panel.open(b.dataset.goto, { scroll: true });
    }));
    body.querySelectorAll("[data-day]").forEach((b) => b.addEventListener("click", () => {
      dayFilter = dayFilter === b.dataset.day ? null : b.dataset.day;
      renderOverview();
    }));
    body.querySelectorAll("[data-exam]").forEach((b) => b.addEventListener("click", () => ST.exam.open(b.dataset.exam)));
    const more = body.querySelector("[data-more]");
    if (more) more.addEventListener("click", () => { timelineLimit += 100; renderOverview(); });
    const clear = body.querySelector("[data-clearday]");
    if (clear) clear.addEventListener("click", () => { dayFilter = null; renderOverview(); });
  }

  function progressTab() {
    const lv = level(), rk = rank(), nx = nextRank(), b = xpBreakdown();
    const { cont, ready } = nextUp();
    return `
      <div class="rank-card">
        <div class="rank-icon">${rk.icon}</div>
        <div class="rank-info">
          <div class="rank-name">${esc(rk.name)}</div>
          <div class="muted">Level ${lv.level} · ${lv.xp} / ${maxXp()} XP gesamt</div>
          <div class="bar xp"><div class="bar-fill" style="width:${ST.pct(lv.into, lv.need)}%"></div></div>
          <div class="muted small">${lv.into} / ${lv.need} XP bis Level ${lv.level + 1}</div>
          ${nx ? `<div class="small">Nächster Rang: <b>${nx.icon} ${esc(nx.name)}</b> – noch ${nx.missing} XP${nx.id === "lap" ? " (alle Skills meistern)" : ""}</div>` : `<div class="small">Höchster Rang erreicht 🎉</div>`}
        </div>
      </div>
      <div class="xp-grid">
        <div><b>${b.reqs}</b><small>Anforderungen (${REQ_XP} XP)</small></div>
        <div><b>${b.skills}</b><small>Skills (+${SKILL_XP} XP)</small></div>
        <div><b>${b.quizzes}</b><small>Quizzes (+${QUIZ_XP} XP)</small></div>
        <div><b>${Object.keys(ST.state.achievements).length}</b><small>Erfolge</small></div>
      </div>
      ${examBlock()}
      <h3>Weitermachen <span class="muted">(${cont.length})</span></h3>
      ${cont.length ? `<div class="nx-list">${cont.map(nodeItem).join("")}</div>` : `<p class="muted small">Gerade nichts angefangen.</p>`}
      <h3>Als Nächstes – bereit zum Start <span class="muted">(${ready.length})</span></h3>
      ${ready.length ? `<div class="nx-list">${ready.map(nodeItem).join("")}</div>` : `<p class="muted small">Keine freigeschalteten, unbegonnenen Skills.</p>`}
      <h3>Ränge</h3>
      <ol class="rank-list">${RANKS.map((r) => `<li class="${r.id === rk.id ? "cur" : ""}">${r.icon} ${esc(r.name)} <span class="muted">${r.id === "lap" ? "alle Skills" : Math.round(r.min * 100) + " % der XP"}</span></li>`).join("")}</ol>`;
  }

  function examBlock() {
    if (!ST.exam) return "";
    const sum = ST.exam.summary();
    const passed = sum.filter((x) => x.passed).length;
    return `<h3>Semesterprüfungen <span class="muted">(${passed}/${sum.length} bestanden)</span></h3>
      <div class="ex-mini">${sum.map((x) => `<button class="ex-mini-cell ${x.best ? "g" + x.best.grade : ""}" data-exam="${x.key}" title="${x.year}. Lj · ${x.sem}. Semester${x.best ? ` – beste: ${ST.exam.gradeName(x.best.grade)} (${x.best.pct} %), ${x.attempts} Versuch(e)` : " – noch keine Prüfung"}">
        <b>${x.year}.${x.sem}</b><small>${x.best ? x.best.pct + " %" : "–"}</small></button>`).join("")}</div>`;
  }

  function achievementsTab() {
    const defs = definitions();
    const got = ST.state.achievements;
    const n = defs.filter((d) => got[d.id]).length;
    return `<p class="muted">${n} von ${defs.length} Erfolgen freigeschaltet</p>
      <div class="badges">${defs.map((d) => `
        <div class="badge ${got[d.id] ? "earned" : ""}" style="${d.color ? `--bc:${d.color}` : ""}" title="${esc(d.desc)}">
          <div class="b-icon">${got[d.id] ? d.icon : "🔒"}</div>
          <div class="b-title">${esc(d.title)}</div>
          <div class="b-desc">${esc(d.desc)}</div>
          ${got[d.id] ? `<div class="b-date">${fmtDate(got[d.id])}</div>` : ""}
        </div>`).join("")}</div>`;
  }

  function heatmap() {
    const counts = dayCounts();
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 52 * 7 - ((today.getDay() + 6) % 7)); // Montag vor 52 Wochen
    const cells = [], months = [];
    let lastMonth = -1, col = 0;
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const k = dayKey(d), c = counts[k] || 0;
      const lvl = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : c <= 6 ? 3 : 4;
      const wd = (d.getDay() + 6) % 7;
      if (wd === 0 && d.getMonth() !== lastMonth) { months.push({ col, label: d.toLocaleDateString("de-AT", { month: "short" }) }); lastMonth = d.getMonth(); }
      cells.push(`<button class="hm l${lvl} ${dayFilter === k ? "sel" : ""}" style="grid-row:${wd + 1};grid-column:${col + 1}" data-day="${k}" title="${fmtDate(d)}: ${c} ${c === 1 ? "Aktivität" : "Aktivitäten"}"></button>`);
      if (wd === 6) col++;
    }
    return `<div class="heatmap-wrap"><div class="hm-months" style="grid-template-columns:repeat(${col + 1},var(--hm))">${months.map((m) => `<span style="grid-column:${m.col + 1}">${m.label}</span>`).join("")}</div>
      <div class="hm-body"><div class="hm-days"><span>Mo</span><span></span><span>Mi</span><span></span><span>Fr</span><span></span><span></span></div>
      <div class="heatmap" style="grid-template-columns:repeat(${col + 1},var(--hm))">${cells.join("")}</div></div>
      <div class="hm-legend">weniger <i class="hm l0"></i><i class="hm l1"></i><i class="hm l2"></i><i class="hm l3"></i><i class="hm l4"></i> mehr</div></div>`;
  }

  function activityTab() {
    const st = streaks();
    let ev = activity();
    if (dayFilter) ev = ev.filter((e) => dayKey(e.at) === dayFilter);
    const total = ev.length;
    ev = ev.slice(0, timelineLimit);
    const groups = [];
    for (const e of ev) {
      const k = dayKey(e.at);
      if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, items: [] });
      groups[groups.length - 1].items.push(e);
    }
    return `
      <div class="xp-grid three">
        <div><b>${st.activeDays}</b><small>aktive Tage</small></div>
        <div><b>${st.current}</b><small>aktuelle Serie</small></div>
        <div><b>${st.best}</b><small>längste Serie</small></div>
      </div>
      <h3>Aktivität der letzten 12 Monate</h3>
      ${heatmap()}
      <h3>Zeitleiste ${dayFilter ? `– ${fmtDate(dayFilter + "T12:00:00")} <button class="linkish" data-clearday>alle Tage anzeigen</button>` : ""}</h3>
      ${groups.length ? `<div class="timeline">${groups.map((g) => `
        <div class="tl-day"><div class="tl-date">${new Date(g.k + "T12:00:00").toLocaleDateString("de-AT", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })}</div>
        ${g.items.map((e) => `<div class="tl-item ${e.type}">
            <span class="tl-ic">${e.icon}</span>
            <span class="tl-text">${esc(e.text)}${e.node && e.type === "req" ? ` <button class="chip linkchip" data-goto="${e.node}">${esc(ST.tree.byId[e.node].title)}</button>` : ""}</span>
            <span class="tl-time">${new Date(e.at).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit" })}</span></div>`).join("")}</div>`).join("")}</div>
        ${total > timelineLimit ? `<button class="btn" data-more>Mehr anzeigen (${total - timelineLimit} weitere)</button>` : ""}` : `<p class="muted">Noch keine Aktivität${dayFilter ? " an diesem Tag" : ""}.</p>`}`;
  }

  ST.on("render", () => { renderWidget(); renderOverview(); });

  ST.game = {
    REQ_XP, SKILL_XP, QUIZ_XP, CAP_XP, RANKS,
    xp, xpBreakdown, maxXp, level, rank, nextRank,
    definitions, evaluateAchievements, activity, dayCounts, streaks, nextUp,
    openOverview, closeOverview, renderOverview,
    setTab: (t) => { activeTab = t; renderOverview(); }
  };
})();
