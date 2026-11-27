/*
 * Semesterprüfungen: pro Lehrjahr und Semester eine Prüfung mit wählbarer
 * Schwierigkeit und Fragenanzahl. Fragen stammen aus den Skills des Semesters:
 *   - Fachfragen: Quiz- und Prüfungsfragen der Skills (content.js, exam-questions.js)
 *   - Lehrplanfragen: automatisch aus den Skill-Elementen erzeugt
 *     (Anforderung ↔ Skill, Voraussetzungen, Abhängigkeiten)
 * Ergebnisse werden im Profil gespeichert (state.exams).
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct, fmtDate, fmtDateTime } = ST;

  const LEVELS = { 1: "Leicht", 2: "Mittel", 3: "Schwer", mix: "Gemischt" };
  const LEVEL_HINT = {
    1: "Grundbegriffe und Zuordnungen",
    2: "Anwendung und Zusammenhänge",
    3: "Vertiefung, Abgrenzungen und Abhängigkeiten",
    mix: "Fragen aller Schwierigkeitsstufen"
  };
  const COUNTS = [5, 10, 15, 20, 30];
  // Österreichische Notenskala
  const GRADES = [
    { min: 89, g: 1, name: "Sehr gut" },
    { min: 76, g: 2, name: "Gut" },
    { min: 63, g: 3, name: "Befriedigend" },
    { min: 50, g: 4, name: "Genügend" },
    { min: 0, g: 5, name: "Nicht genügend" }
  ];
  const gradeOf = (p) => GRADES.find((x) => p >= x.min);
  const gradeName = (g) => GRADES.find((x) => x.g === g).name;
  const semLabel = (y, s) => `${y}. Lehrjahr · ${s}. Semester`;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (arr, n) => shuffle(arr).slice(0, n);

  // ── Semester & Fragenpool ─────────────────────────────
  function semesters() {
    const T = ST.tree;
    return T.years.flatMap((y) => [1, 2].map((s) => ({
      year: y, sem: s, key: `${y}-${s}`,
      nodes: T.nodes.filter((n) => n.year === y && ST.nodeSemesters(n).has(s))
    })));
  }
  const semByKey = (k) => semesters().find((s) => s.key === k);

  const validQ = (q) => q && q.q && Array.isArray(q.options) && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length;

  function fachQuestions(nodes) {
    return nodes.flatMap((n) => [
      ...n.quiz.filter(validQ).map((q) => ({ ...q, d: q.d || 1 })),
      ...n.exam.filter(validQ).map((q) => ({ ...q, d: q.d || 2 }))
    ].map((q) => ({ q: q.q, options: q.options, answer: q.answer, d: q.d, node: n.id, kind: "fach" })));
  }

  // Lehrplanfragen aus den Skill-Elementen des Semesters
  function genQuestions(nodes) {
    const T = ST.tree, out = [];
    const uniq = (correct, cands, n = 3) => {
      const seen = new Set([correct]);
      const res = [];
      for (const c of shuffle(cands)) { if (!seen.has(c)) { seen.add(c); res.push(c); } if (res.length === n) break; }
      return res;
    };
    for (const n of nodes) {
      const others = nodes.filter((o) => o !== n);
      // leicht: Anforderung → Skill (Ablenker bevorzugt aus anderen Bereichen)
      if (others.length >= 2) {
        for (const r of n.reqs) {
          const pool = [...shuffle(others.filter((o) => o.track !== n.track)), ...shuffle(others.filter((o) => o.track === n.track))].map((o) => o.title);
          const ds = uniq(n.title, pool.slice(0, 6));
          if (ds.length >= 2) out.push({ d: 1, kind: "lehrplan", node: n.id, q: `Zu welchem Skill gehört die Anforderung „${r.t}“?`, options: [n.title, ...ds], answer: 0 });
        }
      }
      // mittel: Skill → Anforderung
      const otherReqs = others.flatMap((o) => o.reqs.map((r) => r.t));
      for (const r of n.reqs) {
        const ds = uniq(r.t, otherReqs.filter((t) => !n.reqs.some((x) => x.t === t)));
        if (ds.length >= 2) out.push({ d: 2, kind: "lehrplan", node: n.id, q: `Welche Anforderung gehört zum Skill „${n.title}“?`, options: [r.t, ...ds], answer: 0 });
      }
      // schwer: Voraussetzungen und Abhängigkeiten
      if (!n.requiresAll) {
        const related = new Set([n.id, ...ST.ancestors(n.id), ...ST.descendants(n.id)]);
        const earlier = T.nodes.filter((o) => !related.has(o.id) && !o.requiresAll && o.year <= n.year).map((o) => o.title);
        for (const p of n.prereqs) {
          const ds = uniq(T.byId[p].title, earlier);
          if (ds.length >= 2) out.push({ d: 3, kind: "lehrplan", node: n.id, q: `Welcher Skill ist eine direkte Voraussetzung für „${n.title}“?`, options: [T.byId[p].title, ...ds], answer: 0 });
        }
        const later = T.nodes.filter((o) => !related.has(o.id) && !o.requiresAll && o.year >= n.year).map((o) => o.title);
        for (const dId of n.dependents) {
          if (T.byId[dId].requiresAll) continue;
          const ds = uniq(T.byId[dId].title, later);
          if (ds.length >= 2) out.push({ d: 3, kind: "lehrplan", node: n.id, q: `Welcher Skill baut direkt auf „${n.title}“ auf?`, options: [T.byId[dId].title, ...ds], answer: 0 });
        }
      }
    }
    return out;
  }

  function pool(sem, level, gen) {
    const all = [...fachQuestions(sem.nodes), ...(gen ? genQuestions(sem.nodes) : [])];
    return level === "mix" ? all : all.filter((q) => String(q.d) === String(level));
  }
  function counts(sem, gen) {
    const all = [...fachQuestions(sem.nodes), ...(gen ? genQuestions(sem.nodes) : [])];
    return { 1: all.filter((q) => q.d === 1).length, 2: all.filter((q) => q.d === 2).length, 3: all.filter((q) => q.d === 3).length, mix: all.length };
  }

  // Auswahl: reihum über die Skills (breite Abdeckung), Fachfragen zuerst
  function pick(questions, count) {
    const groups = new Map();
    for (const q of questions) groups.set(q.node, [...(groups.get(q.node) || []), q]);
    for (const [k, list] of groups) {
      const s = shuffle(list);
      groups.set(k, [...s.filter((q) => q.kind === "fach"), ...s.filter((q) => q.kind !== "fach")]);
    }
    const order = shuffle([...groups.keys()]);
    const res = [];
    while (res.length < count) {
      let added = false;
      for (const k of order) {
        const list = groups.get(k);
        if (list.length && res.length < count) { res.push(list.shift()); added = true; }
      }
      if (!added) break;
    }
    return shuffle(res).map((q) => ({ ...q, order: shuffle(q.options.map((_, i) => i)) }));
  }

  // ── Zustand ───────────────────────────────────────────
  let modal = null, view = "setup", run = null, last = null;
  const cfg = Object.assign({ key: null, level: "2", count: 10, gen: true }, ST.lsGet("st-exam-cfg", {}));
  const saveCfg = () => ST.lsSet("st-exam-cfg", cfg);

  const semDone = (sem) => {
    const a = sem.nodes.reduce((s, n) => s + ST.doneCount(n), 0), b = sem.nodes.reduce((s, n) => s + n.reqs.length, 0);
    return pct(a, b);
  };
  const attempts = (sem) => ST.state.exams.filter((e) => e.year === sem.year && e.sem === sem.sem);
  const best = (sem) => attempts(sem).sort((a, b) => b.pct - a.pct || a.grade - b.grade)[0];

  function defaultKey() {
    const sems = semesters();
    const open = sems.find((s) => semDone(s) < 100 && semDone(s) > 0) || sems.find((s) => semDone(s) < 100) || sems[0];
    return open.key;
  }

  function open(key) {
    if (key) cfg.key = key;
    if (!cfg.key || !semByKey(cfg.key)) cfg.key = defaultKey();
    view = "setup";
    run = null;
    modal = ST.modal("📝 Semesterprüfungen", "", {
      wide: true,
      beforeClose: () => view !== "run" || Object.keys(run.answers).length === 0 || confirm("Prüfung abbrechen? Deine Antworten gehen verloren."),
      onClose: () => { document.removeEventListener("keydown", onKey, true); modal = null; }
    });
    modal.querySelector(".modal").classList.add("exam-modal");
    document.addEventListener("keydown", onKey, true);
    draw();
  }

  function draw() {
    if (!modal) return;
    const body = modal.querySelector(".modal-body");
    body.innerHTML = view === "setup" ? setupView() : view === "run" ? runView() : resultView();
    wire(body);
    if (view === "run") body.querySelector(".ex-card").focus({ preventScroll: true });
  }

  // ── Ansicht: Einstellungen ────────────────────────────
  function setupView() {
    const sems = semesters();
    const sem = semByKey(cfg.key);
    const c = counts(sem, cfg.gen);
    const avail = c[cfg.level];
    const n = cfg.count === "all" ? avail : Math.min(cfg.count, avail);
    const history = [...ST.state.exams].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 12);
    return `<div class="ex-setup">
      <h3>1 · Semester</h3>
      <div class="ex-sems">${sems.map((s) => {
        const b = best(s), d = semDone(s), fq = fachQuestions(s.nodes).length;
        return `<button class="ex-sem ${s.key === cfg.key ? "on" : ""}" data-sem="${s.key}">
          <b>${s.year}. Lj · ${s.sem}. Sem.</b>
          <small>${s.nodes.length} Skills · ${fq} Fachfragen</small>
          <span class="bar"><span class="bar-fill" style="width:${d}%"></span></span>
          <small>${d} % abgehakt</small>
          ${b ? `<span class="ex-best g${b.grade}">Beste: ${gradeName(b.grade)} (${b.pct} %)</span>` : `<span class="ex-best none">noch keine Prüfung</span>`}
        </button>`;
      }).join("")}</div>
      <p class="muted small">Skills in diesem Semester: ${sem.nodes.map((x) => esc(x.title)).join(" · ")}</p>

      <h3>2 · Schwierigkeit</h3>
      <div class="fchips">${["1", "2", "3", "mix"].map((l) => `<button class="fchip ${cfg.level === l ? "on" : ""}" data-level="${l}" ${c[l] ? "" : "disabled"} title="${LEVEL_HINT[l]}">${LEVELS[l]} <span class="muted">(${c[l]})</span></button>`).join("")}</div>
      <p class="muted small">${LEVEL_HINT[cfg.level]}</p>

      <h3>3 · Anzahl Fragen</h3>
      <div class="fchips">${COUNTS.map((k) => `<button class="fchip ${cfg.count === k ? "on" : ""}" data-count="${k}" ${k > avail ? "disabled" : ""}>${k}</button>`).join("")}
        <button class="fchip ${cfg.count === "all" ? "on" : ""}" data-count="all">Alle (${avail})</button>
        <label class="ex-custom">eigene: <input type="number" min="1" max="${avail}" value="${n}" data-countinput></label></div>
      <label class="f-check"><input type="checkbox" data-gen ${cfg.gen ? "checked" : ""}> Lehrplanfragen einbeziehen <span class="muted">(automatisch aus den Skills erzeugt, z. B. „Zu welchem Skill gehört die Anforderung …?“)</span></label>

      <div class="p-actions"><button class="btn primary" data-start ${n ? "" : "disabled"}>▶ Prüfung starten · ${n} Frage${n === 1 ? "" : "n"} · ${LEVELS[cfg.level]}</button>
        ${n < (cfg.count === "all" ? avail : cfg.count) ? `<span class="muted small">Nur ${avail} Fragen verfügbar.</span>` : ""}</div>

      ${history.length ? `<h3>Bisherige Prüfungen</h3>
      <table class="simple"><thead><tr><th>Datum</th><th>Semester</th><th>Stufe</th><th>Ergebnis</th><th>Note</th></tr></thead><tbody>
        ${history.map((e) => `<tr><td>${fmtDateTime(e.at)}</td><td>${e.year}. Lj · ${e.sem}. Sem.</td><td>${LEVELS[e.level] || e.level}</td><td>${e.correct}/${e.total} (${e.pct} %)</td><td><span class="ex-best g${e.grade}">${gradeName(e.grade)}</span></td></tr>`).join("")}
      </tbody></table>` : ""}
    </div>`;
  }

  // ── Ansicht: Prüfung ──────────────────────────────────
  function runView() {
    const q = run.questions[run.i];
    const t = ST.tree.trackById[ST.tree.byId[q.node].track];
    const last = run.i === run.questions.length - 1;
    const answered = Object.keys(run.answers).length;
    return `<div class="ex-run">
      <div class="ex-top"><b>${semLabel(run.year, run.sem)}</b><span class="muted">${LEVELS[run.level]} · Frage ${run.i + 1} von ${run.questions.length} · ${answered} beantwortet</span></div>
      <div class="bar"><div class="bar-fill" style="width:${pct(run.i + 1, run.questions.length)}%"></div></div>
      <div class="ex-dots">${run.questions.map((_, k) => `<button class="ex-dot ${k === run.i ? "cur" : ""} ${run.answers[k] != null ? "ans" : ""}" data-goto="${k}" title="Frage ${k + 1}">${k + 1}</button>`).join("")}</div>
      <div class="ex-card" tabindex="-1">
        <div class="ex-meta">
          <span class="chip">${q.kind === "fach" ? "Fachfrage" : "Lehrplanfrage"}</span>
          ${q.kind === "fach" ? `<span class="chip" style="border-color:${t.color};color:${t.color}">${esc(t.name)}</span>` : ""}
          <span class="ex-diff" title="Schwierigkeit">${"●".repeat(q.d)}${"○".repeat(3 - q.d)}</span>
        </div>
        <div class="ex-q">${esc(q.q)}</div>
        <div class="ex-opts">${q.order.map((oi, k) => `<button class="ex-opt ${run.answers[run.i] === oi ? "sel" : ""}" data-opt="${oi}"><kbd>${k + 1}</kbd><span>${esc(q.options[oi])}</span></button>`).join("")}</div>
      </div>
      <div class="p-actions">
        <button class="btn" data-prev ${run.i === 0 ? "disabled" : ""}>← Zurück</button>
        <span class="grow"></span>
        ${last ? `<button class="btn primary" data-submit>Abgeben</button>` : `<button class="btn primary" data-next>Weiter →</button>`}
      </div>
      <p class="kbd-hint">Tastatur: <kbd>1</kbd>–<kbd>${q.order.length}</kbd> Antwort wählen · <kbd>Enter</kbd> weiter · <kbd>←</kbd><kbd>→</kbd> blättern · <kbd>Esc</kbd> abbrechen</p>
    </div>`;
  }

  function start() {
    const sem = semByKey(cfg.key);
    const qs = pool(sem, cfg.level, cfg.gen);
    const n = cfg.count === "all" ? qs.length : Math.min(cfg.count, qs.length);
    if (!n) return;
    run = { year: sem.year, sem: sem.sem, level: cfg.level, gen: cfg.gen, questions: pick(qs, n), answers: {}, i: 0, startedAt: new Date().toISOString() };
    view = "run";
    draw();
  }

  function submit() {
    const open = run.questions.length - Object.keys(run.answers).length;
    if (open && !confirm(`${open} Frage${open === 1 ? " ist" : "n sind"} noch unbeantwortet. Trotzdem abgeben?`)) return;
    const correct = run.questions.filter((q, i) => run.answers[i] === q.answer).length;
    const total = run.questions.length;
    const p = pct(correct, total);
    const g = gradeOf(p);
    const rec = { id: ST.uid("x"), year: run.year, sem: run.sem, level: run.level, correct, total, pct: p, grade: g.g, gen: run.gen, at: new Date().toISOString() };
    last = { rec, run };
    view = "result";
    ST.mutate(`Prüfung ${run.year}. Lj · ${run.sem}. Sem. abgeschlossen`, () => { ST.state.exams.push(rec); });
    draw();
  }

  // ── Ansicht: Ergebnis ─────────────────────────────────
  function resultView() {
    const { rec, run: r } = last;
    const T = ST.tree;
    const perNode = new Map();
    r.questions.forEach((q, i) => {
      const e = perNode.get(q.node) || { ok: 0, n: 0 };
      e.n++;
      if (r.answers[i] === q.answer) e.ok++;
      perNode.set(q.node, e);
    });
    const weak = [...perNode].filter(([, e]) => e.ok < e.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
    const strong = [...perNode].filter(([, e]) => e.ok === e.n);
    return `<div class="ex-result">
      <div class="ex-score">
        <div class="ex-grade g${rec.grade}">${gradeName(rec.grade)}</div>
        <div><b>${rec.correct} von ${rec.total}</b> richtig · ${rec.pct} %<br><span class="muted">${semLabel(rec.year, rec.sem)} · ${LEVELS[rec.level]}</span></div>
      </div>
      <p class="muted small">Notenschlüssel: ab 89 % Sehr gut · ab 76 % Gut · ab 63 % Befriedigend · ab 50 % Genügend</p>
      ${weak.length ? `<h3>Wiederholen</h3><div class="links">${weak.map(([id, e]) => `<button class="link partial" data-skill="${id}"><span class="dot"></span>${esc(T.byId[id].title)} <span class="muted">${e.ok}/${e.n}</span></button>`).join("")}</div>` : ""}
      ${strong.length ? `<h3>Sicher</h3><div class="links">${strong.map(([id, e]) => `<button class="link done" data-skill="${id}"><span class="dot"></span>${esc(T.byId[id].title)} <span class="muted">${e.ok}/${e.n}</span></button>`).join("")}</div>` : ""}
      <h3>Auswertung</h3>
      <ol class="ex-review">${r.questions.map((q, i) => {
        const a = r.answers[i], ok = a === q.answer;
        return `<li class="${ok ? "right" : "wrong"}">
          <div class="qq">${esc(q.q)}</div>
          <div class="small">${ok ? `✓ ${esc(q.options[q.answer])}` : `${a == null ? "✗ nicht beantwortet" : `✗ Deine Antwort: ${esc(q.options[a])}`}<br>✓ Richtig: <b>${esc(q.options[q.answer])}</b>`}</div>
          <button class="chip linkchip" data-skill="${q.node}">${esc(T.byId[q.node].title)}</button>
        </li>`;
      }).join("")}</ol>
      <div class="p-actions">
        <button class="btn primary" data-again>↻ Nochmal (neue Fragen)</button>
        <button class="btn" data-setup>Andere Prüfung</button>
        <span class="grow"></span>
        <button class="btn" data-closeexam>Schließen</button>
      </div>
    </div>`;
  }

  // ── Ereignisse ────────────────────────────────────────
  function wire(body) {
    const on = (sel, fn) => body.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
    on("[data-sem]", (b) => { cfg.key = b.dataset.sem; saveCfg(); draw(); });
    on("[data-level]", (b) => { cfg.level = b.dataset.level; saveCfg(); draw(); });
    on("[data-count]", (b) => { cfg.count = b.dataset.count === "all" ? "all" : Number(b.dataset.count); saveCfg(); draw(); });
    const ci = body.querySelector("[data-countinput]");
    if (ci) ci.addEventListener("change", () => { const v = Math.max(1, Number(ci.value) || 1); cfg.count = v; saveCfg(); draw(); });
    const gen = body.querySelector("[data-gen]");
    if (gen) gen.addEventListener("change", () => { cfg.gen = gen.checked; saveCfg(); draw(); });
    on("[data-start]", start);
    on("[data-opt]", (b) => { run.answers[run.i] = Number(b.dataset.opt); draw(); });
    on("[data-goto]", (b) => { run.i = Number(b.dataset.goto); draw(); });
    on("[data-prev]", () => { run.i = Math.max(0, run.i - 1); draw(); });
    on("[data-next]", () => { run.i = Math.min(run.questions.length - 1, run.i + 1); draw(); });
    on("[data-submit]", submit);
    on("[data-again]", start);
    on("[data-setup]", () => { view = "setup"; draw(); });
    on("[data-closeexam]", () => modal.close());
    on("[data-skill]", (b) => { modal.close(true); ST.panel.open(b.dataset.skill, { scroll: true }); });
  }

  function onKey(e) {
    if (!modal || view !== "run" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const q = run.questions[run.i];
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= q.order.length) {
      run.answers[run.i] = q.order[Number(e.key) - 1];
      draw();
    } else if (e.key === "Enter") {
      if (run.i === run.questions.length - 1) submit(); else { run.i++; draw(); }
    } else if (e.key === "ArrowRight" && run.i < run.questions.length - 1) { run.i++; draw(); }
    else if (e.key === "ArrowLeft" && run.i > 0) { run.i--; draw(); }
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  // Für Übersicht, Bericht und Trainer-Ansicht
  function summary(s = ST.state) {
    return semesters().map((sem) => {
      const list = s.exams.filter((e) => e.year === sem.year && e.sem === sem.sem);
      const b = [...list].sort((a, c) => c.pct - a.pct)[0];
      return { ...sem, attempts: list.length, best: b || null, passed: list.some((e) => e.grade <= 4) };
    });
  }

  ST.exam = { open, semesters, summary, gradeName, LEVELS, pool, counts };
})();
