/*
 * Semesterprüfungen: pro Lehrjahr und Semester eine Prüfung mit wählbarer
 * Schwierigkeit und Fragenanzahl. Die Fragen sind die Prüfungsfragen der Skills
 * des Semesters (content.js als „leicht“, exam-questions.js).
 * Fragen auswählen und bewerten macht der Server (die Lösungen kennt nur er);
 * der Browser zählt nur die verfügbaren Fragen und zeigt die Prüfung an.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct, fmtDate, fmtDateTime } = ST;

  const SH = window.STShared;
  const QV = ST.qview;
  const LEVELS = SH.LEVELS;
  const LEVEL_HINT = {
    1: "Grundbegriffe und Zuordnungen",
    2: "Anwendung und Zusammenhänge",
    3: "Vertiefung, Abgrenzungen und Abhängigkeiten",
    4: "LAP-Niveau: anspruchsvolle Fragen über mehrere Themen (z. B. LAP-Wiederholung)",
    mix: "Fragen aller Schwierigkeitsstufen"
  };
  const COUNTS = [5, 10, 15, 20, 30];
  const gradeName = SH.gradeName;
  const semLabel = (y, s) => `${y}. Lehrjahr · ${s}. Semester`;
  const shuffle = (a) => SH.shuffle(a);

  // ── Semester & Fragenpool (nur zum Zählen – ohne Lösungen) ──
  const semesters = () => SH.semesters(ST.tree);
  const semByKey = (k) => semesters().find((s) => s.key === k);
  const fachQuestions = (nodes) => SH.fachQuestions(nodes, { requireAnswer: false });
  const pool = (sem, level) => SH.examPool(ST.tree, sem, level, { requireAnswer: false });
  const counts = (sem) => SH.examCounts(ST.tree, sem, { requireAnswer: false });

  // ── Zustand ───────────────────────────────────────────
  let modal = null, view = "setup", run = null, last = null;
  const cfg = Object.assign({ key: null, level: "2", count: 10 }, ST.lsGet("st-exam-cfg", {}));
  delete cfg.gen; // frühere Option „Lehrplanfragen einbeziehen“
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
    if (ST.user && ST.store.profileId !== ST.user.id) return ST.toast("📝", "Semesterprüfungen kann nur der Lehrling selbst ablegen. Die Ergebnisse siehst du in der Übersicht und im Ausbildungsnachweis.");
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
    const c = counts(sem);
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
      <div class="fchips">${["1", "2", "3", "4", "mix"].map((l) => `<button class="fchip ${cfg.level === l ? "on" : ""}" data-level="${l}" ${c[l] ? "" : "disabled"} title="${LEVEL_HINT[l]}">${LEVELS[l]} <span class="muted">(${c[l]})</span></button>`).join("")}</div>
      <p class="muted small">${LEVEL_HINT[cfg.level]}</p>

      <h3>3 · Anzahl Fragen</h3>
      <div class="fchips">${COUNTS.map((k) => `<button class="fchip ${cfg.count === k ? "on" : ""}" data-count="${k}" ${k > avail ? "disabled" : ""}>${k}</button>`).join("")}
        <button class="fchip ${cfg.count === "all" ? "on" : ""}" data-count="all">Alle (${avail})</button>
        <label class="ex-custom">eigene: <input type="number" min="1" max="${avail}" value="${n}" data-countinput></label></div>

      <div class="p-actions"><button class="btn primary" data-start ${n && !starting ? "" : "disabled"}>▶ Prüfung starten · ${n} Frage${n === 1 ? "" : "n"} · ${LEVELS[cfg.level]}</button>
        ${ST.practice && fachQuestions(sem.nodes).length ? `<button class="btn" data-practicesem title="Fachfragen dieses Semesters ohne Note üben – Lösung nach jeder Frage">🎯 Erst üben</button>` : ""}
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
    const answered = run.questions.filter((x, k) => QV.complete(x, run.answers[k])).length;
    return `<div class="ex-run">
      <div class="ex-top"><b>${semLabel(run.year, run.sem)}</b><span class="muted">${LEVELS[run.level]} · Frage ${run.i + 1} von ${run.questions.length} · ${answered} beantwortet</span></div>
      <div class="bar"><div class="bar-fill" style="width:${pct(run.i + 1, run.questions.length)}%"></div></div>
      <div class="ex-dots">${run.questions.map((_, k) => `<button class="ex-dot ${k === run.i ? "cur" : ""} ${QV.complete(run.questions[k], run.answers[k]) ? "ans" : QV.started(run.questions[k], run.answers[k]) ? "part" : ""}" data-goto="${k}" title="Frage ${k + 1}">${k + 1}</button>`).join("")}</div>
      <div class="ex-card" tabindex="-1">
        <div class="ex-meta">
          <span class="chip" style="border-color:${t.color};color:${t.color}">${esc(t.name)}</span>
          <span class="ex-diff" title="Schwierigkeit: ${LEVELS[q.d] || q.d}">${"●".repeat(q.d)}${"○".repeat(Math.max(0, 4 - q.d))}</span>
          ${QV.typeChip(q)}
        </div>
        ${QV.textHtml(q, run.answers[run.i], null)}
        ${QV.optsHtml(q, run.answers[run.i], null)}
      </div>
      <div class="p-actions">
        <button class="btn" data-prev ${run.i === 0 ? "disabled" : ""}>← Zurück</button>
        <span class="grow"></span>
        ${last ? `<button class="btn primary" data-submit>Abgeben</button>` : `<button class="btn primary" data-next>Weiter →</button>`}
      </div>
      <p class="kbd-hint">Tastatur: <kbd>1</kbd>–<kbd>${q.order.length}</kbd> Antwort wählen · <kbd>Enter</kbd> weiter · <kbd>←</kbd><kbd>→</kbd> blättern · <kbd>Esc</kbd> abbrechen</p>
    </div>`;
  }

  let starting = false;
  async function start() {
    const sem = semByKey(cfg.key);
    const avail = counts(sem)[cfg.level];
    const n = cfg.count === "all" ? avail : Math.min(cfg.count, avail);
    if (!n || starting) return;
    starting = true;
    draw();
    try {
      const r = await ST.store.startExam({ year: sem.year, sem: sem.sem, level: cfg.level, count: n });
      run = { id: r.id, year: r.year, sem: r.sem, level: r.level, questions: r.questions.map((q) => ({ ...q, order: shuffle(q.options.map((_, i) => i)) })), answers: {}, i: 0 };
      view = "run";
    } catch (e) {
      ST.toast("⚠️", "Prüfung konnte nicht gestartet werden: " + e.message, "err");
    } finally {
      starting = false;
      draw();
    }
  }

  let submitting = false;
  async function submit() {
    if (submitting) return;
    const open = run.questions.filter((q, k) => !QV.complete(q, run.answers[k])).length;
    if (open && !confirm(`${open} Frage${open === 1 ? " ist" : "n sind"} noch unbeantwortet. Trotzdem abgeben?`)) return;
    submitting = true;
    try {
      // Nur vollständige Antworten schicken (halb gefüllte Lücken zählen als nicht beantwortet)
      const sent = Object.fromEntries(run.questions.map((q, k) => [k, run.answers[k]]).filter(([k, a]) => QV.complete(run.questions[k], a)));
      const r = await ST.store.submitExam(run.id, sent);
      // Lösungen kommen erst mit der Auswertung vom Server
      r.review.forEach((x, i) => { run.questions[i] = { ...QV.withSolution(run.questions[i], x.answer), sol: x.answer }; });
      run.answers = sent;
      last = { rec: r.rec, run };
      view = "result";
      const before = ST.derive();
      ST.state.exams.push(r.rec);
      ST.afterChange(before);
      draw();
    } catch (e) {
      ST.toast("⚠️", "Abgabe fehlgeschlagen: " + e.message, "err");
    } finally { submitting = false; }
  }

  // ── Ansicht: Ergebnis ─────────────────────────────────
  function resultView() {
    const { rec, run: r } = last;
    const T = ST.tree;
    const perNode = new Map();
    r.questions.forEach((q, i) => {
      const e = perNode.get(q.node) || { ok: 0, n: 0 };
      e.n++;
      if (QV.correct(q, { answer: q.sol, given: r.answers[i] })) e.ok++;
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
        const a = r.answers[i], ok = QV.correct(q, { answer: q.sol, given: a });
        return `<li class="${ok ? "right" : "wrong"}">
          <div class="qq">${esc(q.q)}</div>
          <div class="small">${ok ? `✓ ${esc(QV.solutionText(q, q.sol))}` : `${a == null ? "✗ nicht beantwortet" : `✗ Deine Antwort: ${esc(QV.givenText(q, a))}`}<br>✓ Richtig: <b>${esc(QV.solutionText(q, q.sol))}</b>`}</div>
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
    on("[data-start]", start);
    on("[data-practicesem]", () => { modal.close(true); ST.practice.open({ scope: "sem", sem: cfg.key }); });
    if (view === "run") QV.wire(body, run.questions[run.i], { get: () => run.answers[run.i], set: (a) => { run.answers[run.i] = a; draw(); } });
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
      run.answers[run.i] = QV.pick(q, run.answers[run.i], q.order[Number(e.key) - 1]);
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
