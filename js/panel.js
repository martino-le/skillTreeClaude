/*
 * Seitenleiste eines Skills: Anforderungen abhaken, Notizen & Nachweis-Links,
 * Lernressourcen, Quiz, Pfad-Hervorhebung, Voraussetzungen.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, esc, pct, fmtDate } = ST;

  const panel = $("#panel");
  const body = $("#panelBody");
  const openNotes = new Set();   // Anforderungen mit aufgeklapptem Notizbereich
  let quiz = null;               // laufendes Quiz { nodeId, items, answers, result, practice }

  const width = () => (panel.hidden || window.innerWidth < 760 ? 0 : panel.offsetWidth);

  function open(id, { scroll = false } = {}) {
    const n = ST.tree.byId[id];
    if (!n) return;
    // Liegt der Skill in einem eingeklappten Lehrjahr → ausklappen
    if (ST.ui.view === "tree" && !ST.treeView.isNodeVisible(id)) {
      ST.state.settings.collapsed[n.year] = false;
      ST.store.save();
      ST.emit("rebuild");
    }
    if (ST.ui.selected !== id) {
      body.scrollTop = 0;
      if (quiz && quiz.nodeId !== id) quiz = null;
    }
    ST.ui.selected = id;
    panel.hidden = false;
    document.body.classList.add("panel-open");
    ST.treeView.updateSizer();
    ST.render();
    ST.treeView.ensureVisible(id, scroll);
  }
  function close() {
    ST.ui.selected = null;
    quiz = null;
    panel.hidden = true;
    document.body.classList.remove("panel-open");
    ST.treeView.updateSizer();
    ST.render();
  }

  function linkHtml(id) {
    const n = ST.tree.byId[id];
    const st = ST.status(n);
    const cls = st === "done" ? "done" : ST.doneCount(n) > 0 ? "partial" : "";
    return `<button class="link ${cls}" data-goto="${id}"><span class="dot"></span>${esc(n.title)} <span class="muted">${n.year}. Lj</span></button>`;
  }

  function noteBlock(r, editable) {
    const note = ST.state.notes[r.id] || { text: "", links: [] };
    const isOpen = openNotes.has(r.id);
    const count = (note.text ? 1 : 0) + note.links.length;
    const preview = !isOpen && count ? `
      <div class="note-preview">
        ${note.text ? `<div class="note-text">${esc(note.text)}</div>` : ""}
        ${note.links.length ? `<div class="note-links">${note.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="evidence">🔗 ${esc(l.label || l.url)}</a>`).join("")}</div>` : ""}
      </div>` : "";
    const editor = isOpen ? `
      <div class="note-editor">
        <textarea data-note="${r.id}" data-fk="note-${r.id}" rows="3" placeholder="Notiz, z. B. „Umgesetzt im Projekt X, siehe Repo Y“">${esc(note.text)}</textarea>
        <div class="ev-list">
          ${note.links.map((l, i) => `<div class="ev-row"><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(l.label || l.url)}</a>
            <button class="icon-btn small" data-dellink="${r.id}|${i}" title="Link entfernen">✕</button></div>`).join("")}
        </div>
        <form class="ev-add" data-addlink="${r.id}">
          <input name="label" placeholder="Bezeichnung (z. B. PR #12)" aria-label="Bezeichnung">
          <input name="url" type="url" placeholder="https://…" aria-label="URL" required>
          <button class="btn small" type="submit">+ Link</button>
        </form>
      </div>` : "";
    return `${preview}
      <button class="linkish note-toggle" data-togglenote="${r.id}" ${!editable && !count ? "hidden" : ""}>${isOpen ? "▴ Notiz schließen" : `📝 Notiz & Nachweise${count ? ` (${count})` : ""}`}</button>
      ${editor}`;
  }

  // Quellen: LehrstoffLehrjahre.docx (Feld „src“ = Zeilennummer) und Lehrpläne (Feld „lp“ = ID in lehrplan.js)
  const openSrc = new Set();
  const { srcRows, lpIds } = ST;
  const docRow = (n) => window.LEHRSTOFF && window.LEHRSTOFF.rows.find((x) => x.row === n);
  function srcChip(r) {
    const s = srcRows(r), l = lpIds(r);
    if (!s.length && !l.length) return `<span class="chip src-none" title="Diese Anforderung stammt weder aus LehrstoffLehrjahre.docx noch aus einem Lehrplan (im Editor ergänzt)">eigene Anforderung</span>`;
    const label = [s.length && `📄 Zeile ${s.join(", ")}`, l.length && `📘 ${l.join(", ")}`].filter(Boolean).join(" · ");
    return `<button type="button" class="chip linkchip src-chip ${openSrc.has(r.id) ? "on" : ""}" data-src="${esc(r.id)}" title="Originaltext aus Lehrstoff-Dokument bzw. Lehrplan anzeigen">${label}</button>`;
  }
  function lpQuote(id) {
    const it = ST.lpItem(id);
    if (!it) return `<blockquote class="src-quote">${esc(id)}: Lehrplantext nicht geladen (lehrplan.js fehlt).</blockquote>`;
    const doc = (window.LEHRPLAN.docs || {})[it.doc] || {};
    const head = [doc.short || it.doc, it.subject, it.area, it.klasse && `${[].concat(it.klasse).join(".–")}. Klasse`].filter(Boolean).map(esc).join(" · ");
    return `<blockquote class="src-quote lp"><div class="sq-head">📘 ${esc(id)} · ${head}</div>${esc(it.text)}</blockquote>`;
  }
  function srcQuote(r) {
    if (!openSrc.has(r.id)) return "";
    return lpIds(r).map(lpQuote).join("") + srcRows(r).map((s) => {
      const d = docRow(s);
      if (!d) return `<blockquote class="src-quote">Zeile ${s}: Originaltext nicht geladen (lehrstoff.js fehlt).</blockquote>`;
      return `<blockquote class="src-quote"><div class="sq-head">LehrstoffLehrjahre.docx · Zeile ${s} · ${d.lj}. Lj${d.wo ? ` · ${esc(d.wo)}` : ""}${d.wann ? ` · ${esc(d.wann)}` : ""}${d.wer ? ` · ${esc(d.wer)}` : ""}</div>${esc(d.text)}</blockquote>`;
    }).join("");
  }

  function quizBlock(n) {
    if (!ST.hasQuiz(n)) return "";
    const res = ST.state.quiz[n.id];
    const reqsDone = ST.reqsDone(n);
    const required = ST.state.settings.quizRequired;
    const foreign = ST.user && ST.store.profileId !== ST.user.id;
    let inner;
    if (quiz && quiz.nodeId === n.id) {
      inner = `<ol class="quiz-q">${quiz.items.map((it, qi) => {
        const r = quiz.result;
        return `<li class="${r ? (r[qi] ? "right" : "wrong") : ""}"><div class="qq">${esc(it.q)}</div>
          ${it.order.map((oi) => `<label class="qopt ${r && quiz.solution && oi === quiz.solution[it.id] ? "correct" : ""}">
            <input type="radio" name="q${qi}" value="${oi}" data-qi="${qi}" ${quiz.answers[qi] === oi ? "checked" : ""} ${r || quiz.sending ? "disabled" : ""}>
            <span>${esc(it.options[oi])}</span></label>`).join("")}</li>`;
      }).join("")}</ol>
      <div class="p-actions">
        ${quiz.result
          ? `${quiz.result.every(Boolean) ? `<span class="ok">✓ Alle richtig!</span>` : `<span class="err">${quiz.result.filter(Boolean).length}/${quiz.items.length} richtig</span> <button class="btn" data-quizstart>Nochmal versuchen</button>`}
             <button class="btn" data-quizclose>Schließen</button>`
          : `<button class="btn primary" data-quizcheck ${quiz.sending ? "disabled" : ""}>${quiz.sending ? "Wird ausgewertet …" : "Auswerten"}</button><button class="btn" data-quizclose>Abbrechen</button>`}
      </div>
      ${quiz.result && !quiz.solution ? `<p class="muted small">Falsch beantwortete Fragen sind markiert. Die richtigen Antworten siehst du, sobald alle stimmen.</p>` : ""}`;
    } else if (foreign) {
      inner = res && res.passed
        ? `<p class="ok">✓ Bestanden am ${fmtDate(res.at)}</p>`
        : `<p class="muted small">Noch nicht bestanden. Das Quiz kann nur der Lehrling selbst ablegen.</p>`;
    } else if (res && res.passed) {
      inner = `<p class="ok">✓ Bestanden am ${fmtDate(res.at)} <span class="muted">(+${ST.game.QUIZ_XP} XP)</span></p>
        <button class="btn" data-quizstart="practice">Erneut üben</button>`;
    } else if (!reqsDone) {
      inner = `<p class="muted small">Das Quiz (${n.quiz.length} Fragen) wird verfügbar, sobald alle Anforderungen abgehakt sind.${required ? " Erst danach gilt der Skill als gemeistert." : ""}</p>`;
    } else {
      inner = `<p class="small">${required ? "Beantworte alle Fragen richtig, um den Skill zu meistern." : "Optional: bringt zusätzliche XP."}</p>
        <button class="btn primary" data-quizstart>Quiz starten (${n.quiz.length} Fragen)</button>`;
    }
    return `<h3>🧠 Selbstcheck-Quiz ${required ? "" : `<span class="muted">(optional)</span>`}</h3><div class="quiz">${inner}</div>`;
  }

  function startQuiz(n, practice) {
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    quiz = {
      nodeId: n.id, practice: !!practice || !!(ST.state.quiz[n.id] && ST.state.quiz[n.id].passed),
      items: n.quiz.map((q) => ({ ...q, order: shuffle(q.options.map((_, i) => i)) })),
      answers: {}, result: null
    };
    render();
  }

  function render() {
    if (panel.hidden || !ST.ui.selected) return;
    const n = ST.tree.byId[ST.ui.selected];
    if (!n) return close();
    const t = ST.tree.trackById[n.track];
    panel.style.setProperty("--c", t.color);

    // Fokus & Scrollposition beim Neuzeichnen erhalten
    const fk = document.activeElement && body.contains(document.activeElement) ? document.activeElement.dataset.fk : null;
    const scroll = body.scrollTop;

    if (ST.ui.editMode) {
      ST.editor.renderForm(n, body);
    } else {
      body.innerHTML = view(n, t);
      wire(n);
    }
    body.scrollTop = scroll;
    if (fk) { const el = body.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (el) el.focus(); }
  }

  function view(n, t) {
    const st = ST.status(n), c = ST.doneCount(n);
    const editable = ST.canEdit(n);
    const missing = n.requiresAll ? ST.tree.nodes.filter((o) => o !== n && !o.elective && !ST.isDone(o)).map((o) => o.id) : n.prereqs.filter((p) => !ST.isDone(ST.tree.byId[p]));
    const visible = n.reqs.filter(ST.reqVisible);
    const hiddenCount = n.reqs.length - visible.length;
    const pathOn = ST.ui.pathTo === n.id;
    let pathInfo = "";
    if (pathOn) {
      const anc = [...ST.ui.pathSet].map((id) => ST.tree.byId[id]);
      const d = anc.filter((x) => ST.isDone(x)).length;
      pathInfo = `<div class="path-note">🧭 Weg zu „${esc(n.title)}“: ${d}/${anc.length} vorausgehende Skills gemeistert${anc.length - d ? ` – noch ${anc.length - d} offen` : " ✓"}</div>`;
    }
    return `
      <div class="p-chips">
        <span class="chip track" style="background:${t.color}">${esc(t.name)}</span>
        <span class="chip">${n.year}. Lehrjahr</span>
        ${n.elective ? `<span class="chip elective" title="Freigegenstand bzw. unverbindliche Übung – zählt nicht für „Bereit für die LAP“">Wahlfach</span>` : ""}
        <span class="chip state-${st}">${ST.STATUS_TEXT[st]}</span>
      </div>
      <h2>${esc(n.title)}</h2>
      <p class="desc">${esc(n.desc || "")}</p>
      <div class="p-progress"><div class="bar"><div class="bar-fill" style="width:${pct(c, n.reqs.length)}%"></div></div><b>${c}/${n.reqs.length}</b></div>
      <div class="p-tools">
        ${n.prereqs.length || n.requiresAll ? `<button class="btn small ${pathOn ? "active" : ""}" data-path title="Alle vorausgehenden Skills hervorheben (P)">🧭 ${pathOn ? "Pfad ausblenden" : "Pfad hervorheben"}</button>` : ""}
      </div>
      ${pathInfo}
      ${missing.length && st !== "done" ? `<div class="hint-note">💡 Empfohlene Reihenfolge: ${missing.length === 1 ? "Ein vorausgehender Skill ist" : `${missing.length} vorausgehende Skills sind`} noch offen. Du kannst diesen Skill trotzdem jederzeit abhaken.</div>` : ""}
      <h3>Anforderungen</h3>
      ${hiddenCount ? `<div class="filter-note">${hiddenCount} Anforderung${hiddenCount > 1 ? "en" : ""} durch Filter ausgeblendet · <button class="linkish" data-clearfilter>Filter zurücksetzen</button></div>` : ""}
      <ul class="reqs">
        ${visible.map((r, i) => {
          const on = !!ST.state.checked[r.id];
          const meta = [`${r.lj}. Lj`, r.wo, r.wann, r.wer && `Wer: ${r.wer}`].filter(Boolean);
          return `<li class="req ${on ? "checked" : ""} ${editable ? "" : "disabled"}">
            <label>
              <input type="checkbox" data-req="${r.id}" data-fk="cb-${r.id}" ${on ? "checked" : ""} ${editable ? "" : "disabled"}>
              <div>
                <div class="rt">${i < 9 ? `<kbd class="kn">${i + 1}</kbd>` : ""}${esc(r.t)}</div>
                <div class="meta">${meta.map((m) => `<span class="chip">${esc(m)}</span>`).join("")}${srcChip(r)}</div>
                ${srcQuote(r)}
                ${on ? `<div class="when">✓ abgehakt am ${fmtDate(ST.state.checked[r.id])}</div>` : ""}
              </div>
            </label>
            ${noteBlock(r, editable)}
          </li>`;
        }).join("")}
      </ul>
      ${editable && visible.length ? `<div class="p-actions">
        <button class="btn" data-all="1" ${visible.every((r) => ST.state.checked[r.id]) ? "disabled" : ""}>Alle abhaken</button>
        <button class="btn" data-all="0" ${visible.some((r) => ST.state.checked[r.id]) ? "" : "disabled"}>Zurücksetzen</button></div>` : ""}
      ${quizBlock(n)}
      ${ST.suggest ? ST.suggest.panelBlock(n) : ""}
      ${n.resources.length ? `<h3>📚 Lernressourcen</h3><ul class="resources">${n.resources.filter((r) => ST.safeUrl(r.url)).map((r) => `<li><a href="${esc(ST.safeUrl(r.url))}" target="_blank" rel="noopener noreferrer">${esc(r.title || r.url)}</a><span class="muted"> · ${esc(new URL(r.url).hostname.replace(/^www\./, ""))}</span></li>`).join("")}</ul>` : ""}
      ${n.requiresAll && missing.length ? `<h3>Noch offen (${missing.length} Skills)</h3><div class="links">${missing.map(linkHtml).join("")}</div>` : ""}
      ${n.prereqs.length ? `<h3>Baut auf auf</h3><div class="links">${n.prereqs.map(linkHtml).join("")}</div>` : ""}
      ${n.dependents.length ? `<h3>Grundlage für</h3><div class="links">${n.dependents.map(linkHtml).join("")}</div>` : ""}
      <p class="kbd-hint">Tastatur: <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> Skill wechseln · <kbd>1</kbd>–<kbd>9</kbd> abhaken · <kbd>P</kbd> Pfad · <kbd>Strg</kbd>+<kbd>Z</kbd> rückgängig</p>`;
  }

  function wire(n) {
    body.querySelectorAll("input[data-req]").forEach((cb) =>
      cb.addEventListener("change", () => ST.setChecked([cb.dataset.req], cb.checked)));
    body.querySelectorAll("[data-all]").forEach((b) =>
      b.addEventListener("click", () => ST.setChecked(n.reqs.filter(ST.reqVisible).map((r) => r.id), b.dataset.all === "1")));
    body.querySelectorAll("[data-goto]").forEach((b) =>
      b.addEventListener("click", () => open(b.dataset.goto, { scroll: true })));
    body.querySelectorAll("[data-src]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); // nicht die Checkbox umschalten
      const id = b.dataset.src;
      if (openSrc.has(id)) openSrc.delete(id); else openSrc.add(id);
      render();
    }));
    const path = body.querySelector("[data-path]");
    if (path) path.addEventListener("click", () => ST.setPath(ST.ui.pathTo === n.id ? null : n.id));
    const cf = body.querySelector("[data-clearfilter]");
    if (cf) cf.addEventListener("click", () => ST.emit("clearfilters"));

    // Notizen
    body.querySelectorAll("[data-togglenote]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.togglenote;
      if (openNotes.has(id)) openNotes.delete(id); else openNotes.add(id);
      render();
      if (openNotes.has(id)) { const ta = body.querySelector(`[data-note="${CSS.escape(id)}"]`); if (ta) ta.focus(); }
    }));
    body.querySelectorAll("textarea[data-note]").forEach((ta) => {
      const id = ta.dataset.note;
      ta.addEventListener("focus", () => ST.pushUndo("Notiz geändert"));
      ta.addEventListener("input", () => {
        const cur = ST.state.notes[id] || { text: "", links: [] };
        const next = { ...cur, text: ta.value, at: new Date().toISOString() };
        if (!next.text && !next.links.length) delete ST.state.notes[id]; else ST.state.notes[id] = next;
        ST.store.save();
      });
      ta.addEventListener("blur", () => {
        const earned = ST.game.evaluateAchievements();
        earned.forEach((a) => ST.toast(a.icon, `Erfolg freigeschaltet: ${a.title}`, "gold"));
        if (earned.length) ST.store.save();
      });
    });
    body.querySelectorAll("form[data-addlink]").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = f.dataset.addlink;
      const url = ST.safeUrl(f.url.value);
      if (!url) { f.url.setCustomValidity("Bitte eine gültige http(s)-Adresse eingeben"); f.url.reportValidity(); return; }
      ST.mutate("Nachweis-Link hinzugefügt", () => {
        const cur = ST.state.notes[id] || { text: "", links: [] };
        ST.state.notes[id] = { ...cur, links: [...cur.links, { label: f.label.value.trim(), url }], at: new Date().toISOString() };
      });
    }));
    body.querySelectorAll("input[name=url]").forEach((i) => i.addEventListener("input", () => i.setCustomValidity("")));
    body.querySelectorAll("[data-dellink]").forEach((b) => b.addEventListener("click", () => {
      const [id, i] = b.dataset.dellink.split("|");
      ST.mutate("Nachweis-Link entfernt", () => {
        const cur = ST.state.notes[id];
        const links = cur.links.filter((_, k) => k !== Number(i));
        if (!cur.text && !links.length) delete ST.state.notes[id]; else ST.state.notes[id] = { ...cur, links };
      });
    }));

    if (ST.suggest) ST.suggest.wirePanel(body, n);

    // Quiz
    body.querySelectorAll("[data-quizstart]").forEach((b) => b.addEventListener("click", () => startQuiz(n, b.dataset.quizstart === "practice")));
    body.querySelectorAll("[data-quizclose]").forEach((b) => b.addEventListener("click", () => { quiz = null; render(); }));
    body.querySelectorAll("input[data-qi]").forEach((r) => r.addEventListener("change", () => { quiz.answers[r.dataset.qi] = Number(r.value); }));
    const check = body.querySelector("[data-quizcheck]");
    if (check) check.addEventListener("click", async () => {
      if (Object.keys(quiz.answers).length < quiz.items.length) return ST.toast("❓", "Bitte alle Fragen beantworten");
      const cur = quiz;
      cur.sending = true;
      render();
      try {
        // Bewertet wird am Server – der Browser kennt die Lösungen nicht
        await ST.store.flush();
        const r = await ST.store.submitQuiz(n.id, Object.fromEntries(cur.items.map((it, i) => [it.id, cur.answers[i]])));
        cur.sending = false;
        cur.result = cur.items.map((it) => !!r.results[it.id]);
        cur.solution = r.solution;
        const wasPassed = !!(ST.state.quiz[n.id] && ST.state.quiz[n.id].passed);
        if (r.passed && r.quiz && !wasPassed) {
          const before = ST.derive();
          ST.state.quiz[n.id] = r.quiz;
          ST.afterChange(before);
          ST.toast("🧠", `Quiz bestanden: ${n.title}  +${ST.game.QUIZ_XP} XP`, "gold");
        } else render();
      } catch (e) {
        cur.sending = false;
        render();
        ST.toast("⚠️", e.message, "err");
      }
    });
  }

  // n-te sichtbare Anforderung umschalten (Tasten 1–9)
  function toggleReq(i) {
    const n = ST.tree.byId[ST.ui.selected];
    if (!n || ST.ui.editMode) return;
    const r = n.reqs.filter(ST.reqVisible)[i];
    if (!r) return;
    ST.setChecked([r.id], !ST.state.checked[r.id]);
  }

  $("#panelClose").addEventListener("click", close);
  ST.on("render", render);
  ST.panel = { open, close, render, width, toggleReq, resetQuiz: () => { quiz = null; } };
})();
