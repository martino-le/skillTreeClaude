/*
 * Übungsmodus: Prüfungsfragen ohne Note und ohne XP üben – beliebig oft.
 * Nach jeder Antwort prüft der Server und schickt die richtige Antwort sofort zurück
 * (der Browser kennt die Lösungen nicht). Pro Frage merkt sich der Server, wie oft sie
 * richtig/falsch beantwortet wurde – so lassen sich Fehlerfragen gezielt wiederholen.
 *
 * Lernblöcke: jede Frage liegt in Block 1–5 (neu = Block 1). Richtig → ein Block weiter,
 *   falsch → zurück in Block 1. Block 5 = fertig. Geübt wird wahlweise „alle offenen“ (Block 1–4)
 *   oder ein bestimmter Block.
 * Auswahl:  ein Skill · ein Semester · „Meine Fehlerfragen“ (zuletzt falsch beantwortet)
 *           · Schwierigkeit (eine oder mehrere Stufen, Standard: alle) · Block
 * Tastatur: 1–9 Antwort · Enter weiter · Esc schließen
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, pct } = ST;
  const SH = window.STShared;
  const QV = ST.qview;
  const COUNTS = [5, 10, 20, "all"];
  const BOXES = 5;
  const BOX_CHOICES = ["open", 1, 2, 3, 4, 5];
  const ALL_LEVELS = [1, 2, 3, 4];

  let modal = null, view = "setup", run = null, busy = false;
  const cfg = Object.assign({ scope: "skill", skill: null, sem: null, count: 10, box: "open" }, ST.lsGet("st-practice-cfg", {}));
  if (!BOX_CHOICES.includes(cfg.box)) cfg.box = "open";
  const cleanLevels = (l) => { const v = ALL_LEVELS.filter((d) => Array.isArray(l) && l.includes(d)); return v.length ? v : [...ALL_LEVELS]; };
  cfg.levels = cleanLevels(cfg.levels);
  const allLevels = () => cfg.levels.length === ALL_LEVELS.length;
  const saveCfg = () => ST.lsSet("st-practice-cfg", { scope: cfg.scope, sem: cfg.sem, count: cfg.count, box: cfg.box, levels: cfg.levels });

  // ── Fragen (ohne Lösungen) ────────────────────────────
  const questionsOf = (n) => [
    ...(n.quiz || []).map((q) => ({ ...q, d: q.d || 1 })),
    ...(n.exam || []).map((q) => ({ ...q, d: q.d || 2 }))
  ].filter((q) => q.id && Array.isArray(q.options) && q.options.length >= 2).map((q) => ({ ...q, node: n.id }));
  ST.practiceCount = (n) => questionsOf(n).length;

  const stats = () => ST.state.practice || {};
  const isWrong = (q) => { const s = stats()[q.id]; return !!s && !s.lastOk; };
  // Lernblock einer Frage: noch nie geübt = Block 1
  const boxOf = (q) => { const s = stats()[q.id]; return (s && s.box) || 1; };
  const inBox = (q, box) => box === "open" ? boxOf(q) < BOXES : boxOf(q) === box;
  const boxLabel = (b) => b === "open" ? "Alle offenen" : b === BOXES ? "Block 5 · fertig" : `Block ${b}`;
  const boxCounts = (qs) => { const c = [0, 0, 0, 0, 0, 0]; for (const q of qs) c[boxOf(q)]++; return c; };
  // Kleine Leiste: wie viele Fragen in welchem Block liegen
  const boxBar = (c) => `<span class="pr-boxes" title="Fragen je Lernblock (1 → 5 = fertig)">${[1, 2, 3, 4, 5].map((b) =>
    `<span class="pr-boxn b${b} ${c[b] ? "" : "empty"}" title="${boxLabel(b)}: ${c[b]} Frage${c[b] === 1 ? "" : "n"}">${b === BOXES ? "✓" : b}<b>${c[b]}</b></span>`).join("")}</span>`;
  ST.practiceBoxBar = (n) => boxBar(boxCounts(questionsOf(n)));
  const allQuestions = () => ST.tree.nodes.flatMap(questionsOf);
  const semesters = () => SH.semesters(ST.tree);

  // Fragen der Auswahl (Skill/Semester/Fehlerfragen), noch ohne Schwierigkeits- und Blockfilter
  function basePool(c = cfg) {
    if (c.scope === "skill") return ST.tree.byId[c.skill] ? questionsOf(ST.tree.byId[c.skill]) : [];
    if (c.scope === "wrong") return allQuestions().filter(isWrong);
    const sem = semesters().find((s) => s.key === c.sem);
    return sem ? sem.nodes.flatMap(questionsOf) : [];
  }
  // … mit Schwierigkeitsfilter (Grundlage für die Blockzahlen), dann mit Blockfilter
  const scopePool = (c = cfg) => basePool(c).filter((q) => c.levels.includes(q.d));
  const poolFor = (c = cfg) => scopePool(c).filter((q) => inBox(q, c.box));
  // Statistik eines Skills: geübte Fragen, davon zuletzt richtig
  // „🎯 Geübt“: alle Übungsfragen des Skills waren einmal richtig beantwortet – vermerkt der Server, bleibt dauerhaft
  ST.isPracticed = (n, st = ST.state) => !!(st && st.practiced && st.practiced[n.id]);
  ST.practicedAt = (n, st = ST.state) => (st && st.practiced && st.practiced[n.id]) || null;
  ST.practiceStats = (n) => {
    const qs = questionsOf(n), s = stats();
    const tried = qs.filter((q) => s[q.id]);
    const boxes = boxCounts(qs);
    return { total: qs.length, tried: tried.length, right: tried.filter((q) => s[q.id].lastOk).length, boxes, finished: boxes[BOXES] };
  };

  // ── Öffnen ────────────────────────────────────────────
  function open(opts = {}) {
    if (ST.user && ST.store.profileId !== ST.user.id) return ST.toast("🎯", "Üben kann man nur im eigenen Profil.");
    if (opts.scope) cfg.scope = opts.scope;
    if (opts.skill) cfg.skill = opts.skill;
    if (opts.sem) cfg.sem = opts.sem;
    if (opts.box) cfg.box = opts.box;
    if (opts.levels) cfg.levels = cleanLevels(opts.levels);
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
    if (opts.start && poolFor().length) start(); else draw();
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
    const bc = boxCounts(scopePool());
    const boxN = (b) => b === "open" ? bc[1] + bc[2] + bc[3] + bc[4] : bc[b];
    const base = basePool();
    const levelN = (d) => base.filter((q) => q.d === d).length;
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
      <h3>2 · Welche Schwierigkeit?</h3>
      <p class="muted small">Eine oder mehrere Stufen wählen – ein Klick schaltet eine Stufe an oder aus.</p>
      <div class="fchips">
        <button class="fchip ${allLevels() ? "on" : ""}" data-levelall>Alle <span class="muted">(${base.length})</span></button>
        ${ALL_LEVELS.map((d) => `<button class="fchip ${!allLevels() && cfg.levels.includes(d) ? "on" : ""}" data-level="${d}" title="${SH.LEVELS[d]}"><span class="ex-diff">${"●".repeat(d)}${"○".repeat(4 - d)}</span> ${SH.LEVELS[d]} <span class="muted">(${levelN(d)})</span></button>`).join("")}
      </div>
      ${base.length && !scopePool().length ? `<p class="muted small">Diese Auswahl hat keine Fragen in der gewählten Schwierigkeit.</p>` : ""}
      <h3>3 · Welcher Block?</h3>
      <p class="muted small">Jede Frage startet in Block 1. Richtig beantwortet → ein Block weiter, falsch → zurück in Block 1.
        In Block 5 gilt sie als <b>fertig</b>.</p>
      <div class="fchips">${BOX_CHOICES.map((b) => `<button class="fchip pr-boxchip ${b === "open" ? "" : "b" + b} ${cfg.box === b ? "on" : ""}" data-box="${b}">${boxLabel(b)} <span class="muted">(${boxN(b)})</span></button>`).join("")}</div>
      ${!n && scopePool().length ? `<p class="muted small">${cfg.box === "open" ? "Alle Fragen dieser Auswahl sind fertig 🎉 – wähle „Block 5 · fertig“, um sie zu wiederholen." : "In diesem Block liegen gerade keine Fragen dieser Auswahl."}</p>` : ""}
      <h3>4 · Wie viele Fragen?</h3>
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
    return `<div class="ex-run">
      <div class="ex-top"><b>Üben</b><span class="muted">Frage ${run.i + 1} von ${run.items.length} · ${right} richtig</span></div>
      <div class="bar"><div class="bar-fill" style="width:${pct(run.i + (res ? 1 : 0), run.items.length)}%"></div></div>
      <div class="ex-card pr-card" tabindex="-1">
        <div class="ex-meta">
          <button class="chip linkchip" data-skill="${n.id}" style="border-color:${t.color};color:${t.color}">${esc(n.title)}${ST.isPracticed(n) ? " · 🎯 geübt" : ""}</button>
          <span class="ex-diff" title="Schwierigkeit: ${SH.LEVELS[q.d] || q.d}">${"●".repeat(q.d)}${"○".repeat(Math.max(0, 4 - q.d))}</span>
          <span class="pr-box b${res ? res.fromBox : boxOf(q)}" title="Lernblock dieser Frage">${(res ? res.fromBox : boxOf(q)) === BOXES ? "Block 5 · fertig" : `Block ${res ? res.fromBox : boxOf(q)}`}</span>
          ${s ? `<span class="muted small">bisher ${s.ok}/${s.n} richtig</span>` : `<span class="muted small">neu</span>`}
          ${QV.typeChip(q)}
        </div>
        ${QV.textHtml(q, res ? res.given : run.cur, res)}
        ${QV.optsHtml(q, res ? res.given : run.cur, res, { disabled: busy })}
        ${res ? `<div class="pr-feedback ${res.correct ? "ok" : "err"}">${res.correct ? "✓ Richtig!" : `✗ Leider falsch. Richtig ist: <b>${esc(QV.solutionText(q, res.answer))}</b>`}
          <span class="pr-move">${moveText(res)}</span></div>` : ""}
      </div>
      <div class="p-actions">
        <button class="btn" data-end>Beenden</button>
        <span class="grow"></span>
        ${!res && QV.needsConfirm(q) ? `<button class="btn primary" data-check ${QV.complete(q, run.cur) && !busy ? "" : "disabled"}>Antwort prüfen</button>` : ""}
        ${res ? `<button class="btn primary" data-next>${run.i === run.items.length - 1 ? "Auswertung" : "Weiter →"}</button>` : ""}
      </div>
      <p class="kbd-hint">Tastatur: <kbd>1</kbd>–<kbd>${q.order.length}</kbd> ${QV.needsConfirm(q) ? "auswählen · <kbd>Enter</kbd> prüfen / weiter" : "antworten · <kbd>Enter</kbd> weiter"} · <kbd>Esc</kbd> schließen</p>
    </div>`;
  }

  function moveText(r) {
    if (r.finished) return "🏁 Block 5 erreicht – Frage fertig!";
    if (r.correct) return r.box === r.fromBox ? "Bleibt in Block 5 (fertig)" : `→ weiter in Block ${r.box}`;
    return r.fromBox === 1 ? "Bleibt in Block 1" : `↩ zurück in Block 1 (war Block ${r.fromBox})`;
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
      <p class="small pr-summary">${[
        [done.filter((x) => x.r.correct && x.r.box > x.r.fromBox && !x.r.finished).length, "einen Block weiter"],
        [done.filter((x) => x.r.finished).length, "neu fertig (Block 5) 🏁"],
        [done.filter((x) => !x.r.correct && x.r.fromBox > 1).length, "zurück in Block 1"]
      ].filter(([c]) => c).map(([c, t]) => `<b>${c}</b> ${t}`).join(" · ") || "Keine Frage hat den Block gewechselt."}</p>
      <p class="small">Stand dieser Auswahl: ${boxBar(boxCounts(scopePool()))}</p>
      ${wrong.length ? `<h3>Noch nicht sicher</h3><ol class="ex-review">${wrong.map(({ q, r }) => `<li class="wrong">
          <div class="qq">${esc(q.q)}</div>
          <div class="small">✗ Deine Antwort: ${esc(QV.givenText(q, r.given))}<br>✓ Richtig: <b>${esc(QV.solutionText(q, r.answer))}</b></div>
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
    run.cur = QV.init(run.items[0]);
    view = "run";
    draw();
  }
  function start() {
    const pool = poolFor();
    const k = cfg.count === "all" ? pool.length : Math.min(cfg.count, pool.length);
    // Niedrigere Blöcke zuerst; innerhalb eines Blocks noch nie geübte vor zuletzt falschen vor dem Rest
    const s = stats();
    const rank = (q) => boxOf(q) * 3 + (!s[q.id] ? 0 : !s[q.id].lastOk ? 1 : 2);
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
      run.results[run.i] = { correct: r.correct, answer: r.answer, given, fromBox: r.fromBox || 1, box: r.box || 1, finished: !!r.finished };
      const node = ST.tree.byId[q.node];
      ST.state.practice = { ...stats(), [q.id]: r.stats };
      if (r.practiced) ST.state.practiced = { ...(ST.state.practiced || {}), [r.skill || q.node]: r.practiced };
      if (r.newlyPracticed) {
        ST.toast("🎯", `Alle Übungsfragen von „${node.title}“ richtig – Skill als geübt markiert`, "gold");
        if (ST.fx) ST.fx.play("master");
      } else if (r.finished && ST.fx) ST.fx.play("master");
      else if (ST.fx) ST.fx.play(r.correct ? "check" : "uncheck");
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
    if (run.i < run.items.length - 1) { run.i++; run.cur = QV.init(run.items[run.i]); draw(); } else { view = "done"; draw(); }
  }

  // ── Ereignisse ────────────────────────────────────────
  function wire(body) {
    const on = (sel, fn) => body.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
    on("[data-scope]", (b) => { cfg.scope = b.dataset.scope; saveCfg(); draw(); });
    on("[data-sem]", (b) => { cfg.sem = b.dataset.sem; saveCfg(); draw(); });
    on("[data-levelall]", () => { cfg.levels = [...ALL_LEVELS]; saveCfg(); draw(); });
    on("[data-level]", (b) => {
      const d = Number(b.dataset.level);
      // Ist gerade „Alle“ aktiv, wählt der Klick genau diese Stufe; sonst wird sie an-/abgeschaltet
      cfg.levels = allLevels() ? [d] : cfg.levels.includes(d) ? cfg.levels.filter((x) => x !== d) : [...cfg.levels, d].sort();
      cfg.levels = cleanLevels(cfg.levels);
      saveCfg(); draw();
    });
    on("[data-box]", (b) => { cfg.box = b.dataset.box === "open" ? "open" : Number(b.dataset.box); saveCfg(); draw(); });
    on("[data-count]", (b) => { cfg.count = b.dataset.count === "all" ? "all" : Number(b.dataset.count); saveCfg(); draw(); });
    const sel = body.querySelector("[data-k=skill]");
    if (sel) sel.addEventListener("change", () => { cfg.skill = sel.value; draw(); });
    on("[data-start]", start);
    if (view === "run" && !run.results[run.i] && !busy) QV.wire(body, run.items[run.i], { get: () => run.cur, set: setCur });
    on("[data-check]", () => { if (QV.complete(run.items[run.i], run.cur)) answer(run.cur); });
    on("[data-next]", next);
    on("[data-end]", () => { view = run.results.some(Boolean) ? "done" : "setup"; draw(); });
    on("[data-retry]", () => begin(run.items.filter((q, i) => run.results[i] && !run.results[i].correct)));
    on("[data-again]", start);
    on("[data-setup]", () => { view = "setup"; draw(); });
    on("[data-closepr]", () => modal.close());
    on("[data-skill]", (b) => { modal.close(true); ST.panel.open(b.dataset.skill, { scroll: true }); });
  }

  // Antwort-Zustand ändern: Single Choice und Lückentext antworten sofort, die anderen Typen erst mit „Antwort prüfen“
  function setCur(a) {
    if (busy || run.results[run.i]) return;
    const q = run.items[run.i];
    run.cur = a;
    if (!QV.needsConfirm(q) && QV.complete(q, a)) answer(a); else draw();
  }

  function onKey(e) {
    if (!modal || view !== "run" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    const q = run.items[run.i];
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= q.order.length) setCur(QV.pick(q, run.cur, q.order[Number(e.key) - 1]));
    else if (e.key === "Enter") { if (!run.results[run.i] && QV.needsConfirm(q)) { if (QV.complete(q, run.cur)) answer(run.cur); } else next(); }
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  ST.practice = { open, questionsOf };
})();
