/*
 * Übungsmodus: Prüfungsfragen ohne Note und ohne XP üben – beliebig oft.
 * Nach jeder Antwort prüft der Server und schickt die richtige Antwort sofort zurück
 * (der Browser kennt die Lösungen nicht). Pro Frage merkt sich der Server, wie oft sie
 * richtig/falsch beantwortet wurde – so lassen sich Fehlerfragen gezielt wiederholen.
 *
 * Auswahl:  ein Skill · ein Semester · „Meine Fehlerfragen“ (zuletzt falsch beantwortet)
 * Tastatur: 1–9 Antwort · Enter weiter · Esc schließen
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct } = ST;
  const SH = window.STShared;
  const COUNTS = [5, 10, 20, "all"];

  let modal = null, view = "setup", run = null, busy = false;
  const cfg = Object.assign({ scope: "skill", skill: null, sem: null, count: 10 }, ST.lsGet("st-practice-cfg", {}));
  const saveCfg = () => ST.lsSet("st-practice-cfg", { scope: cfg.scope, sem: cfg.sem, count: cfg.count });

  // ── Fragen (ohne Lösungen) ────────────────────────────
  const questionsOf = (n) => [
    ...(n.quiz || []).map((q) => ({ ...q, d: q.d || 1 })),
    ...(n.exam || []).map((q) => ({ ...q, d: q.d || 2 }))
  ].filter((q) => q.id && Array.isArray(q.options) && q.options.length >= 2).map((q) => ({ ...q, node: n.id }));
  ST.practiceCount = (n) => questionsOf(n).length;

  const stats = () => ST.state.practice || {};
  const isWrong = (q) => { const s = stats()[q.id]; return !!s && !s.lastOk; };
  const allQuestions = () => ST.tree.nodes.flatMap(questionsOf);
  const semesters = () => SH.semesters(ST.tree);

  function poolFor(c = cfg) {
    if (c.scope === "skill") return ST.tree.byId[c.skill] ? questionsOf(ST.tree.byId[c.skill]) : [];
    if (c.scope === "wrong") return allQuestions().filter(isWrong);
    const sem = semesters().find((s) => s.key === c.sem);
    return sem ? sem.nodes.flatMap(questionsOf) : [];
  }
  // Statistik eines Skills: geübte Fragen, davon zuletzt richtig
  // „🎯 Geübt“: alle Übungsfragen des Skills waren einmal richtig beantwortet – vermerkt der Server, bleibt dauerhaft
  ST.isPracticed = (n, st = ST.state) => !!(st && st.practiced && st.practiced[n.id]);
  ST.practicedAt = (n, st = ST.state) => (st && st.practiced && st.practiced[n.id]) || null;
  ST.practiceStats = (n) => {
    const qs = questionsOf(n), s = stats();
    const tried = qs.filter((q) => s[q.id]);
    return { total: qs.length, tried: tried.length, right: tried.filter((q) => s[q.id].lastOk).length };
  };

  // ── Öffnen ────────────────────────────────────────────
  function open(opts = {}) {
    if (ST.user && ST.store.profileId !== ST.user.id) return ST.toast("🎯", "Üben kann man nur im eigenen Profil.");
    if (opts.scope) cfg.scope = opts.scope;
    if (opts.skill) cfg.skill = opts.skill;
    if (opts.sem) cfg.sem = opts.sem;
    if (!cfg.skill || !ST.tree.byId[cfg.skill]) cfg.skill = ST.ui.selected || ST.tree.nodes.find((n) => questionsOf(n).length).id;
    if (!cfg.sem || !semesters().some((s) => s.key === cfg.sem)) cfg.sem = semesters()[0].key;
    view = "setup";
    run = null;
    if (modal) modal.close(true);
    modal = ST.modal("🎯 Üben", "", {
      wide: true,
      onClose: () => { document.removeEventListener("keydown", onKey, true); modal = null; ST.render(); }
    });
    modal.querySelector(".modal").classList.add("exam-modal");
    document.addEventListener("keydown", onKey, true);
    if (opts.start) start(); else draw();
  }

  function draw() {
    if (!modal) return;
    const body = modal.querySelector(".modal-body");
    body.innerHTML = view === "setup" ? setupView() : view === "run" ? runView() : doneView();
    wire(body);
    const card = body.querySelector(".ex-card");
    if (card) card.focus({ preventScroll: true });
  }

  // ── Ansicht: Auswahl ──────────────────────────────────
  function setupView() {
    const T = ST.tree;
    const wrongN = allQuestions().filter(isWrong).length;
    const n = poolFor().length;
    const k = cfg.count === "all" ? n : Math.min(cfg.count, n);
    const scope = (id, label, hint) => `<button class="fchip ${cfg.scope === id ? "on" : ""}" data-scope="${id}">${label}${hint != null ? ` <span class="muted">(${hint})</span>` : ""}</button>`;
    return `<div class="ex-setup">
      <p class="muted small">Ohne Note und ohne XP. Nach jeder Antwort siehst du sofort, ob sie stimmt, und die richtige Lösung.</p>
      <h3>1 · Was üben?</h3>
      <div class="fchips">${scope("skill", "Ein Skill")}${scope("sem", "Ein Semester")}${scope("wrong", "Meine Fehlerfragen", wrongN)}</div>
      ${cfg.scope === "skill" ? `<label class="f">Skill
        <select data-k="skill">${T.years.map((y) => `<optgroup label="${y}. Lehrjahr">${T.nodes.filter((x) => x.year === y && questionsOf(x).length)
          .map((x) => `<option value="${esc(x.id)}" ${x.id === cfg.skill ? "selected" : ""}>${esc(x.title)} (${questionsOf(x).length})</option>`).join("")}</optgroup>`).join("")}</select></label>` : ""}
      ${cfg.scope === "sem" ? `<div class="fchips">${semesters().map((s) => `<button class="fchip ${s.key === cfg.sem ? "on" : ""}" data-sem="${s.key}">${s.year}. Lj · ${s.sem}. Sem. <span class="muted">(${s.nodes.flatMap(questionsOf).length})</span></button>`).join("")}</div>` : ""}
      ${cfg.scope === "wrong" && !wrongN ? `<p class="muted small">Keine Fehlerfragen – hier landen Fragen, die du beim Üben zuletzt falsch beantwortet hast.</p>` : ""}
      <h3>2 · Wie viele Fragen?</h3>
      <div class="fchips">${COUNTS.map((c) => `<button class="fchip ${cfg.count === c ? "on" : ""}" data-count="${c}" ${c !== "all" && c > n ? "disabled" : ""}>${c === "all" ? `Alle (${n})` : c}</button>`).join("")}</div>
      <div class="p-actions"><button class="btn primary" data-start ${k ? "" : "disabled"}>▶ Üben · ${k} Frage${k === 1 ? "" : "n"}</button></div>
    </div>`;
  }

  // ── Ansicht: Üben ─────────────────────────────────────
  function runView() {
    const q = run.items[run.i];
    const n = ST.tree.byId[q.node], t = ST.tree.trackById[n.track];
    const res = run.results[run.i];
    const right = run.results.filter((r) => r && r.correct).length;
    const s = stats()[q.id];
    const optClass = (oi) => !res ? "" : oi === res.answer ? "correct" : oi === res.given ? "wrong" : "dim";
    return `<div class="ex-run">
      <div class="ex-top"><b>Üben</b><span class="muted">Frage ${run.i + 1} von ${run.items.length} · ${right} richtig</span></div>
      <div class="bar"><div class="bar-fill" style="width:${pct(run.i + (res ? 1 : 0), run.items.length)}%"></div></div>
      <div class="ex-card pr-card" tabindex="-1">
        <div class="ex-meta">
          <button class="chip linkchip" data-skill="${n.id}" style="border-color:${t.color};color:${t.color}">${esc(n.title)}${ST.isPracticed(n) ? " · 🎯 geübt" : ""}</button>
          <span class="ex-diff" title="Schwierigkeit: ${SH.LEVELS[q.d] || q.d}">${"●".repeat(q.d)}${"○".repeat(Math.max(0, 4 - q.d))}</span>
          ${s ? `<span class="muted small">bisher ${s.ok}/${s.n} richtig</span>` : `<span class="muted small">neu</span>`}
        </div>
        <div class="ex-q">${esc(q.q)}</div>
        <div class="ex-opts">${q.order.map((oi, k) => `<button class="ex-opt ${optClass(oi)}" data-opt="${oi}" ${res || busy ? "disabled" : ""}><kbd>${k + 1}</kbd><span>${esc(q.options[oi])}</span>${res && oi === res.answer ? `<b class="pr-mark">✓</b>` : res && oi === res.given ? `<b class="pr-mark">✗</b>` : ""}</button>`).join("")}</div>
        ${res ? `<div class="pr-feedback ${res.correct ? "ok" : "err"}">${res.correct ? "✓ Richtig!" : `✗ Leider falsch. Richtig ist: <b>${esc(q.options[res.answer])}</b>`}</div>` : ""}
      </div>
      <div class="p-actions">
        <button class="btn" data-end>Beenden</button>
        <span class="grow"></span>
        ${res ? `<button class="btn primary" data-next>${run.i === run.items.length - 1 ? "Auswertung" : "Weiter →"}</button>` : ""}
      </div>
      <p class="kbd-hint">Tastatur: <kbd>1</kbd>–<kbd>${q.order.length}</kbd> antworten · <kbd>Enter</kbd> weiter · <kbd>Esc</kbd> schließen</p>
    </div>`;
  }

  // ── Ansicht: Auswertung ───────────────────────────────
  function doneView() {
    const done = run.items.map((q, i) => ({ q, r: run.results[i] })).filter((x) => x.r);
    const right = done.filter((x) => x.r.correct).length;
    const wrong = done.filter((x) => !x.r.correct);
    return `<div class="ex-result">
      <div class="ex-score">
        <div class="ex-grade ${wrong.length ? "g3" : "g1"}">${pct(right, done.length)} %</div>
        <div><b>${right} von ${done.length}</b> richtig<br><span class="muted">Übung – keine Note, keine XP</span></div>
      </div>
      ${wrong.length ? `<h3>Noch nicht sicher</h3><ol class="ex-review">${wrong.map(({ q, r }) => `<li class="wrong">
          <div class="qq">${esc(q.q)}</div>
          <div class="small">✗ Deine Antwort: ${esc(q.options[r.given])}<br>✓ Richtig: <b>${esc(q.options[r.answer])}</b></div>
          <button class="chip linkchip" data-skill="${q.node}">${esc(ST.tree.byId[q.node].title)}</button></li>`).join("")}</ol>` : `<p class="ok">Alles richtig – stark! 🎉</p>`}
      <div class="p-actions">
        ${wrong.length ? `<button class="btn primary" data-retry>↻ Falsche wiederholen (${wrong.length})</button>` : ""}
        <button class="btn ${wrong.length ? "" : "primary"}" data-again>Neue Runde</button>
        <button class="btn" data-setup>Andere Auswahl</button>
        <span class="grow"></span>
        <button class="btn" data-closepr>Schließen</button>
      </div>
    </div>`;
  }

  // ── Ablauf ────────────────────────────────────────────
  function begin(items) {
    if (!items.length) return;
    run = { items: SH.shuffle(items).map((q) => ({ ...q, order: SH.shuffle(q.options.map((_, i) => i)) })), results: [], i: 0 };
    view = "run";
    draw();
  }
  function start() {
    const pool = poolFor();
    const k = cfg.count === "all" ? pool.length : Math.min(cfg.count, pool.length);
    // Zuerst noch nie geübte und zuletzt falsche Fragen, dann der Rest
    const s = stats();
    const rank = (q) => (!s[q.id] ? 0 : !s[q.id].lastOk ? 1 : 2);
    const picked = SH.shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, k);
    begin(picked);
  }

  async function answer(given) {
    if (busy || run.results[run.i]) return;
    const q = run.items[run.i];
    busy = true;
    draw();
    try {
      const r = await ST.store.practiceCheck(q.id, given);
      run.results[run.i] = { correct: r.correct, answer: r.answer, given };
      const node = ST.tree.byId[q.node];
      ST.state.practice = { ...stats(), [q.id]: r.stats };
      if (r.practiced) ST.state.practiced = { ...(ST.state.practiced || {}), [r.skill || q.node]: r.practiced };
      if (r.newlyPracticed) {
        ST.toast("🎯", `Alle Übungsfragen von „${node.title}“ richtig – Skill als geübt markiert`, "gold");
        if (ST.fx) ST.fx.play("master");
      } else if (ST.fx) ST.fx.play(r.correct ? "check" : "uncheck");
      ST.render();
    } catch (e) {
      ST.toast("⚠️", "Antwort konnte nicht geprüft werden: " + e.message, "err");
    } finally {
      busy = false;
      draw();
    }
  }
  function next() {
    if (!run.results[run.i]) return;
    if (run.i < run.items.length - 1) { run.i++; draw(); } else { view = "done"; draw(); }
  }

  // ── Ereignisse ────────────────────────────────────────
  function wire(body) {
    const on = (sel, fn) => body.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
    on("[data-scope]", (b) => { cfg.scope = b.dataset.scope; saveCfg(); draw(); });
    on("[data-sem]", (b) => { cfg.sem = b.dataset.sem; saveCfg(); draw(); });
    on("[data-count]", (b) => { cfg.count = b.dataset.count === "all" ? "all" : Number(b.dataset.count); saveCfg(); draw(); });
    const sel = body.querySelector("[data-k=skill]");
    if (sel) sel.addEventListener("change", () => { cfg.skill = sel.value; draw(); });
    on("[data-start]", start);
    on("[data-opt]", (b) => answer(Number(b.dataset.opt)));
    on("[data-next]", next);
    on("[data-end]", () => { view = run.results.some(Boolean) ? "done" : "setup"; draw(); });
    on("[data-retry]", () => begin(run.items.filter((q, i) => run.results[i] && !run.results[i].correct)));
    on("[data-again]", start);
    on("[data-setup]", () => { view = "setup"; draw(); });
    on("[data-closepr]", () => modal.close());
    on("[data-skill]", (b) => { modal.close(true); ST.panel.open(b.dataset.skill, { scroll: true }); });
  }

  function onKey(e) {
    if (!modal || view !== "run" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const q = run.items[run.i];
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= q.order.length) answer(q.order[Number(e.key) - 1]);
    else if (e.key === "Enter") next();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  ST.practice = { open, questionsOf };
})();
