/*
 * Editor: Skills anlegen, umbenennen, verschieben, Abhängigkeiten ändern,
 * Anforderungen, Lernressourcen und Quizfragen pflegen, Bereiche (Tracks) verwalten.
 * Der Skilltree wird in der Datenbank gespeichert (gilt für alle Profile). Nur für Trainer*innen.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, esc } = ST;

  let draft = null;      // Arbeitskopie des aktuell bearbeiteten Skills
  let prereqQuery = "";
  let errors = [];

  const rawNode = (id) => ST.treeData.nodes.find((n) => n.id === id);

  function toggle(on = !ST.ui.editMode) {
    ST.ui.editMode = on;
    draft = null;
    errors = [];
    document.body.classList.toggle("editing", on);
    $("#editBar").hidden = !on;
    ST.render();
  }

  // ── Serialisierung Quiz / Ressourcen ──────────────────
  // Optionales Präfix [1]/[2]/[3]/[4] vor der Frage = Schwierigkeit (für Prüfungsfragen)
  // Fragetypen (Modell aus Quiz Realms):
  //   * richtig / - falsch                       → Single Choice (genau ein *)
  //   mehrere *                                  → Multiple Choice
  //   Lücke @_ im Fragetext und genau ein *      → Lückentext (Auswahl für die Lücke)
  //   = Begriff je Lücke @_ (der Reihe nach), - Ablenker → Drag & Drop
  // Die feste ID (id) einer Frage bleibt erhalten, solange der Fragetext gleich bleibt.
  const SH = window.STShared;
  function quizToText(quiz) {
    return (quiz || []).map((q) => {
      const head = (q.d ? `[${q.d}] ` : "") + q.q;
      if (SH.qType(q) === "dragdrop") {
        const used = new Set(q.answers);
        return [head, ...q.answers.map((i) => "= " + q.options[i]), ...q.options.filter((_, i) => !used.has(i)).map((o) => "- " + o)].join("\n");
      }
      const right = (i) => (SH.usesAnswers(q) ? q.answers.includes(i) : i === q.answer);
      return [head, ...q.options.map((o, i) => (right(i) ? "* " : "- ") + o)].join("\n");
    }).join("\n\n");
  }
  function textToQuiz(text, label = "Frage", prev = []) {
    const out = [], errs = [];
    const idByText = new Map((prev || []).filter((x) => x.id).map((x) => [x.q, x.id]));
    text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).forEach((block, bi) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      let q = lines.shift();
      let d;
      const dm = q.match(/^\[([1234])\]\s*/);
      if (dm) { d = Number(dm[1]); q = q.slice(dm[0].length); }
      const options = [], right = [], blanks = [], wrong = [];
      for (const l of lines) {
        if (/^\*/.test(l)) { right.push(options.length); options.push(l.replace(/^\*\s*/, "")); }
        else if (/^=/.test(l)) blanks.push(l.replace(/^=\s*/, ""));
        else if (/^-/.test(l)) { const o = l.replace(/^-\s*/, ""); options.push(o); wrong.push(o); }
        else errs.push(`${label} ${bi + 1}: Zeile „${l}“ muss mit * (richtig), = (Begriff für eine Lücke) oder - (falsch) beginnen`);
      }
      let item;
      if (blanks.length) {
        if (right.length) errs.push(`${label} ${bi + 1}: * und = nicht mischen (= für Drag & Drop, * für Auswahlfragen)`);
        item = SH.dragdropFrom(q, blanks, wrong);
      } else if (right.length > 1) item = { type: "multiple", q, options, answers: right };
      else item = { ...(SH.countGaps(q) === 1 ? { type: "dropdown" } : {}), q, options, answer: right.length ? right[0] : -1 };
      if (!blanks.length && !right.length) errs.push(`${label} ${bi + 1}: keine richtige Antwort (*) markiert`);
      else { const e = SH.questionError(item); if (e) errs.push(`${label} ${bi + 1}: ${e}`); }
      if (d) item.d = d;
      if (idByText.has(q)) item.id = idByText.get(q);
      out.push(item);
    });
    return { quiz: out, errs };
  }
  const resToText = (res) => (res || []).map((r) => (r.title ? `${r.title} | ${r.url}` : r.url)).join("\n");
  function textToRes(text) {
    const out = [], errs = [];
    text.split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
      const i = l.lastIndexOf("|");
      const title = i >= 0 ? l.slice(0, i).trim() : "";
      const url = ST.safeUrl(i >= 0 ? l.slice(i + 1) : l);
      if (!url) errs.push(`Ressource „${l}“: keine gültige http(s)-Adresse`);
      else out.push({ title, url });
    });
    return { resources: out, errs };
  }

  // ── Formular ──────────────────────────────────────────
  function renderForm(n, el) {
    if (!draft || draft.id !== n.id) {
      const raw = rawNode(n.id);
      draft = ST.clone(raw);
      draft.quizText = quizToText(raw.quiz);
      draft.resText = resToText(raw.resources);
      draft.examText = quizToText(raw.exam);
      draft.reqs = draft.reqs || [];
      errors = [];
    }
    const T = ST.tree;
    const forbidden = ST.descendants(n.id);
    const q = prereqQuery.trim().toLowerCase();
    const maxYear = Math.max(...T.years, 4) + 1;

    const prereqList = T.years.map((y) => {
      const ns = T.nodes.filter((o) => o.year === y && o.id !== n.id && (!q || o.title.toLowerCase().includes(q)));
      if (!ns.length) return "";
      return `<div class="pr-year">${y}. Lehrjahr</div>` + ns.map((o) => {
        const blocked = forbidden.has(o.id) ? "hängt selbst von diesem Skill ab" : o.year > draft.year ? "späteres Lehrjahr" : "";
        const on = draft.prereqs.includes(o.id);
        return `<label class="pr-item ${blocked && !on ? "blocked" : ""}" title="${esc(blocked)}">
          <input type="checkbox" data-prereq="${o.id}" ${on ? "checked" : ""} ${blocked && !on ? "disabled" : ""}>
          <span class="dot" style="background:${T.trackById[o.track].color}"></span>${esc(o.title)}${blocked && on ? ` <span class="err small">(${blocked})</span>` : ""}</label>`;
      }).join("");
    }).join("");

    el.innerHTML = `
      <div class="p-chips"><span class="chip edit">✏️ Editor</span><span class="chip">ID: ${esc(n.id)}</span></div>
      <h2>Skill bearbeiten</h2>
      ${errors.length ? `<div class="lock-note"><b>Bitte korrigieren:</b><ul>${errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>` : ""}
      <div class="form">
        <label class="f">Titel<input data-f="title" value="${esc(draft.title)}" maxlength="80"></label>
        <label class="f">Beschreibung<textarea data-f="desc" rows="2">${esc(draft.desc || "")}</textarea></label>
        <div class="f-row">
          <label class="f">Bereich<select data-f="track">${T.tracks.map((t) => `<option value="${t.id}" ${t.id === draft.track ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
          <label class="f">Lehrjahr<select data-f="year">${Array.from({ length: maxYear }, (_, i) => i + 1).map((y) => `<option value="${y}" ${y === draft.year ? "selected" : ""}>${y}. Lehrjahr</option>`).join("")}</select></label>
        </div>
        <label class="f-check"><input type="checkbox" data-f="requiresAll" ${draft.requiresAll ? "checked" : ""}> Schlussstein – erst freigeschaltet, wenn alle anderen Skills gemeistert sind</label>
        <label class="f-check"><input type="checkbox" data-f="elective" ${draft.elective ? "checked" : ""}> Wahlfach – Freigegenstand, zählt nicht für Schlussstein, Lehrjahr und Rang</label>

        <h3>Voraussetzungen <span class="muted">(${draft.prereqs.length})</span></h3>
        <input class="pr-search" data-prsearch placeholder="Skills filtern …" value="${esc(prereqQuery)}">
        <div class="pr-list">${prereqList || `<p class="muted small">Keine Treffer.</p>`}</div>

        <h3>Anforderungen <span class="muted">(${draft.reqs.length})</span></h3>
        <div class="req-edit-list">
          ${draft.reqs.map((r, i) => `<div class="req-edit">
            <div class="re-head"><span class="muted small">#${i + 1} · ID ${esc(r.k)} · ${ST.srcLabel(r) ? `📄 ${esc(ST.srcLabel(r))}` : `<span style="color:#a77bff">eigene Anforderung (ohne Quelle)</span>`}</span>
              <span><button class="icon-btn small" data-move="${i}|-1" title="Nach oben" ${i === 0 ? "disabled" : ""}>↑</button>
              <button class="icon-btn small" data-move="${i}|1" title="Nach unten" ${i === draft.reqs.length - 1 ? "disabled" : ""}>↓</button>
              <button class="icon-btn small danger" data-delreq="${i}" title="Anforderung entfernen">✕</button></span></div>
            <textarea data-r="${i}|t" rows="2" placeholder="Anforderung">${esc(r.t)}</textarea>
            <div class="f-row four">
              <label class="f">Lj<input type="number" min="1" max="9" data-r="${i}|lj" value="${esc(r.lj)}"></label>
              <label class="f">Wo<select data-r="${i}|wo">${ST.LERNORTE.map((w) => `<option ${w === r.wo ? "selected" : ""}>${w}</option>`).join("")}</select></label>
              <label class="f">Wann<input data-r="${i}|wann" value="${esc(r.wann || "")}" placeholder="z. B. 1. Semester"></label>
              <label class="f">Wer<input data-r="${i}|wer" value="${esc(r.wer || "")}" placeholder="z. B. TT"></label>
            </div>
          </div>`).join("")}
        </div>
        <button class="btn small" data-addreq>+ Anforderung</button>

        <h3>Lernressourcen</h3>
        <textarea data-f="resText" rows="4" placeholder="Titel | https://…   (eine pro Zeile)">${esc(draft.resText)}</textarea>

        <h3>Leichte Prüfungsfragen</h3>
        <p class="muted small">Fließen als „leicht“ in die Semesterprüfungen ein.</p>
        <textarea data-f="quizText" rows="7" class="mono" placeholder="Frage?&#10;* richtige Antwort&#10;- falsche Antwort&#10;- falsche Antwort&#10;&#10;Nächste Frage? …">${esc(draft.quizText)}</textarea>
        <p class="muted small">Format: Frage in eine Zeile, darunter Antworten – <code>*</code> = richtig, <code>-</code> = falsch. Fragen durch eine Leerzeile trennen.</p>

        <h3>Prüfungsfragen <span class="muted">(Semesterprüfungen)</span></h3>
        <textarea data-f="examText" rows="7" class="mono" placeholder="[2] Frage?&#10;* richtige Antwort&#10;- falsche Antwort&#10;- falsche Antwort">${esc(draft.examText)}</textarea>
        <p class="muted small">Fragetypen: mehrere <code>*</code> = Multiple Choice ·
          Lücke <code>@_</code> im Fragetext und ein <code>*</code> = Lückentext ·
          Lücken <code>@_</code> mit <code>= Begriff</code> je Lücke (der Reihe nach) und <code>-</code> Ablenkern = Drag &amp; Drop.</p>
        <p class="muted small">Wie oben, zusätzlich Schwierigkeit vor der Frage: <code>[1]</code> leicht, <code>[2]</code> mittel, <code>[3]</code> schwer, <code>[4]</code> sehr schwer (ohne Angabe: mittel).</p>

        <div class="p-actions sticky-actions">
          <button class="btn primary" data-save>💾 Speichern</button>
          <button class="btn" data-discard>Verwerfen</button>
          <button class="btn danger" data-delete>Skill löschen</button>
        </div>
      </div>`;

    // Eingaben direkt in die Arbeitskopie übernehmen
    el.querySelectorAll("[data-f]").forEach((i) => i.addEventListener(i.type === "checkbox" || i.tagName === "SELECT" ? "change" : "input", () => {
      const f = i.dataset.f;
      draft[f] = i.type === "checkbox" ? i.checked : f === "year" ? Number(i.value) : i.value;
      if (f === "year" || f === "track") ST.panel.render();
    }));
    el.querySelectorAll("[data-r]").forEach((i) => i.addEventListener("input", () => {
      const [idx, f] = i.dataset.r.split("|");
      draft.reqs[idx][f] = f === "lj" ? Number(i.value) : i.value;
    }));
    el.querySelectorAll("[data-prereq]").forEach((c) => c.addEventListener("change", () => {
      const id = c.dataset.prereq;
      draft.prereqs = c.checked ? [...draft.prereqs, id] : draft.prereqs.filter((p) => p !== id);
      ST.panel.render();
    }));
    const prs = el.querySelector("[data-prsearch]");
    prs.addEventListener("input", () => {
      prereqQuery = prs.value;
      ST.panel.render();
      const again = $("#panelBody [data-prsearch]");
      again.focus();
      again.setSelectionRange(again.value.length, again.value.length);
    });
    el.querySelector("[data-addreq]").addEventListener("click", () => {
      draft.reqs.push({ k: ST.uid("r"), lj: draft.year, wo: "Labor", wann: "", wer: "", t: "" });
      ST.panel.render();
      const tas = $("#panelBody").querySelectorAll("[data-r$='|t']");
      if (tas.length) tas[tas.length - 1].focus();
    });
    el.querySelectorAll("[data-delreq]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.delreq);
      const r = draft.reqs[i];
      if (ST.state.checked[`${n.id}.${r.k}`] && !confirm("Diese Anforderung ist im aktuellen Profil abgehakt. Trotzdem entfernen? (Der Haken wird aufbewahrt, falls sie wieder hinzugefügt wird.)")) return;
      draft.reqs.splice(i, 1);
      ST.panel.render();
    }));
    el.querySelectorAll("[data-move]").forEach((b) => b.addEventListener("click", () => {
      const [i, d] = b.dataset.move.split("|").map(Number);
      const [r] = draft.reqs.splice(i, 1);
      draft.reqs.splice(i + d, 0, r);
      ST.panel.render();
    }));
    el.querySelector("[data-save]").addEventListener("click", () => save(n.id));
    el.querySelector("[data-discard]").addEventListener("click", () => { draft = null; errors = []; ST.panel.render(); });
    el.querySelector("[data-delete]").addEventListener("click", () => removeNode(n.id));
  }

  // ── Speichern ─────────────────────────────────────────
  async function save(id) {
    const T = ST.tree;
    errors = [];
    const d = draft;
    d.title = (d.title || "").trim();
    if (!d.title) errors.push("Titel darf nicht leer sein");
    d.reqs = d.reqs.map((r) => ({ ...r, t: (r.t || "").trim(), lj: Number(r.lj) || d.year }));
    if (!d.reqs.length) errors.push("Mindestens eine Anforderung ist nötig");
    d.reqs.forEach((r, i) => { if (!r.t) errors.push(`Anforderung #${i + 1} hat keinen Text`); });
    const desc = ST.descendants(id);
    for (const p of d.prereqs) {
      const pn = T.byId[p];
      if (!pn) continue;
      if (pn.year > d.year) errors.push(`Voraussetzung „${pn.title}“ liegt in einem späteren Lehrjahr (${pn.year}.)`);
      if (desc.has(p)) errors.push(`„${pn.title}“ hängt selbst von diesem Skill ab (Kreis)`);
    }
    for (const dep of T.byId[id].dependents) {
      const dn = T.byId[dep];
      if (dn.year < d.year) errors.push(`„${dn.title}“ (${dn.year}. Lj) baut auf diesem Skill auf – Lehrjahr darf nicht später sein`);
    }
    const qz = textToQuiz(d.quizText || "", "Leichte Prüfungsfrage", T.byId[id].quiz);
    const ex = textToQuiz(d.examText || "", "Prüfungsfrage", T.byId[id].exam);
    const rs = textToRes(d.resText || "");
    errors.push(...qz.errs, ...ex.errs, ...rs.errs);
    if (errors.length) { ST.panel.render(); $("#panelBody").scrollTop = 0; return; }

    const node = { ...d, quiz: qz.quiz, exam: ex.quiz.map((q) => ({ d: 2, ...q })), resources: rs.resources };
    delete node.quizText;
    delete node.resText;
    delete node.examText;
    if (!node.requiresAll) delete node.requiresAll;
    if (!node.elective) delete node.elective;
    const data = ST.clone(ST.treeData);
    data.nodes = data.nodes.map((x) => (x.id === id ? node : x));
    await commitTree(data, "Skill gespeichert");
    draft = null;
    ST.panel.render();
  }

  async function commitTree(data, msg) {
    try {
      ST.applyTree(await ST.store.saveTree(data));
      ST.toast("💾", msg);
    } catch (e) {
      ST.toast("⚠️", "Speichern fehlgeschlagen: " + e.message, "err");
    }
  }

  async function newNode() {
    const T = ST.tree;
    const id = ST.uid("n_");
    const year = ST.ui.selected ? T.byId[ST.ui.selected].year : 1;
    const track = ST.ui.selected ? T.byId[ST.ui.selected].track : T.tracks[0].id;
    const data = ST.clone(ST.treeData);
    data.nodes.push({ id, track, year, title: "Neuer Skill", desc: "", prereqs: [], reqs: [{ k: ST.uid("r"), lj: year, wo: "Labor", wann: "", wer: "", t: "Neue Anforderung" }], resources: [], quiz: [], exam: [] });
    await commitTree(data, "Neuer Skill angelegt");
    draft = null;
    ST.panel.open(id, { scroll: true });
  }

  async function removeNode(id) {
    const n = ST.tree.byId[id];
    if (!confirm(`Skill „${n.title}“ wirklich löschen?\n\nAbhängigkeiten anderer Skills darauf werden entfernt. Abgehakte Anforderungen bleiben im Profil aufbewahrt (falls der Skill zurückkommt).`)) return;
    const data = ST.clone(ST.treeData);
    data.nodes = data.nodes.filter((x) => x.id !== id).map((x) => ({ ...x, prereqs: (x.prereqs || []).filter((p) => p !== id) }));
    draft = null;
    ST.panel.close();
    await commitTree(data, "Skill gelöscht");
  }

  // ── Bereiche (Tracks) ─────────────────────────────────
  function tracksDialog() {
    let tracks = ST.clone(ST.treeData.tracks);
    const used = (id) => ST.tree.nodes.filter((n) => n.track === id).length;
    const m = ST.modal("Bereiche bearbeiten", "");
    const bodyEl = m.querySelector(".modal-body");
    const draw = () => {
      bodyEl.innerHTML = `<p class="muted small">Bereiche sind die Spalten des Skilltrees.</p>
        <div class="tr-list">${tracks.map((t, i) => `<div class="tr-row">
          <input type="color" value="${esc(t.color)}" data-t="${i}|color" aria-label="Farbe">
          <input class="tr-icon" value="${esc(t.icon)}" maxlength="3" data-t="${i}|icon" aria-label="Symbol">
          <input class="tr-name" value="${esc(t.name)}" data-t="${i}|name" aria-label="Name">
          <button class="icon-btn small" data-tm="${i}|-1" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="icon-btn small" data-tm="${i}|1" ${i === tracks.length - 1 ? "disabled" : ""}>↓</button>
          <button class="icon-btn small danger" data-td="${i}" ${used(t.id) ? `disabled title="${used(t.id)} Skills verwenden diesen Bereich"` : `title="Löschen"`}>✕</button>
        </div>`).join("")}</div>
        <div class="p-actions"><button class="btn" data-tadd>+ Bereich</button><span style="flex:1"></span><button class="btn primary" data-tsave>Speichern</button></div>`;
      bodyEl.querySelectorAll("[data-t]").forEach((i) => i.addEventListener("input", () => {
        const [idx, f] = i.dataset.t.split("|");
        tracks[idx][f] = i.value;
      }));
      bodyEl.querySelectorAll("[data-tm]").forEach((b) => b.addEventListener("click", () => {
        const [i, d] = b.dataset.tm.split("|").map(Number);
        const [t] = tracks.splice(i, 1);
        tracks.splice(i + d, 0, t);
        draw();
      }));
      bodyEl.querySelectorAll("[data-td]").forEach((b) => b.addEventListener("click", () => { tracks.splice(Number(b.dataset.td), 1); draw(); }));
      bodyEl.querySelector("[data-tadd]").addEventListener("click", () => { tracks.push({ id: ST.uid("t_"), name: "Neuer Bereich", icon: "●", color: "#8899aa" }); draw(); });
      bodyEl.querySelector("[data-tsave]").addEventListener("click", async () => {
        if (tracks.some((t) => !t.name.trim())) return ST.toast("⚠️", "Jeder Bereich braucht einen Namen");
        if (!tracks.length) return ST.toast("⚠️", "Mindestens ein Bereich ist nötig");
        const data = ST.clone(ST.treeData);
        data.tracks = tracks.map((t) => ({ ...t, name: t.name.trim() }));
        m.close();
        await commitTree(data, "Bereiche gespeichert");
      });
    };
    draw();
  }

  // ── Import / Export / Zurücksetzen ───────────────────
  function exportTree() {
    ST.download(`skilltree-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(ST.treeData, null, 2));
  }
  function validTree(d) {
    if (!d || !Array.isArray(d.tracks) || !Array.isArray(d.nodes) || !d.tracks.length) throw new Error("„tracks“ und „nodes“ fehlen");
    const ids = new Set();
    for (const n of d.nodes) {
      if (!n.id || ids.has(n.id)) throw new Error(`Skill-ID fehlt oder doppelt: ${n.id}`);
      ids.add(n.id);
      if (!Number.isInteger(n.year) || !Array.isArray(n.reqs)) throw new Error(`Skill ${n.id}: „year“ oder „reqs“ ungültig`);
      n.prereqs = n.prereqs || [];
      for (const r of n.reqs) if (!r.k || typeof r.t !== "string") throw new Error(`Skill ${n.id}: Anforderung ohne „k“ oder „t“`);
    }
    return d;
  }
  async function importTree(file) {
    try {
      const d = validTree(JSON.parse(await file.text()));
      if (!confirm(`Skilltree mit ${d.nodes.length} Skills importieren? Der aktuelle Skilltree wird ersetzt (eine Sicherung wird angelegt).`)) return;
      await commitTree(d, "Skilltree importiert");
    } catch (e) {
      alert("Import fehlgeschlagen: " + e.message);
    }
  }
  async function resetTree() {
    if (!confirm("Den GANZEN Skilltree auf den Standard zurücksetzen?\n\nAlle Änderungen aus dem Editor und alle freigegebenen eingereichten Fragen gehen verloren. Vorher wird eine Sicherung der Datenbank angelegt.")) return false;
    try { ST.applyTree(await ST.store.resetTree()); } catch (e) { ST.toast("⚠️", e.message, "err"); return false; }
    ST.toast("↺", "Standard-Skilltree wiederhergestellt");
    return true;
  }

  // Standardfragen aus den Dateien übernehmen, ohne Editor-Änderungen zu überschreiben
  async function syncDialog() {
    const m = ST.modal("↻ Standardfragen abgleichen", `<p class="muted">Lade Vorschau …</p>`, { wide: true });
    const body = m.querySelector(".modal-body");
    let p;
    try { p = await ST.store.syncPreview(); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    const kind = (k) => (k === "exam" ? "Prüfung" : "Prüfung (leicht)");
    const list = (title, items, note) => items.length ? `<h3>${title} <span class="muted">(${items.length})</span></h3>
      ${note ? `<p class="muted small">${note}</p>` : ""}
      <ul class="sync-list">${items.slice(0, 50).map((x) => `<li><span class="chip">${esc(x.skillTitle)} · ${kind(x.kind)}</span> ${esc(x.q)}${x.reason ? ` <span class="muted small">(${esc(x.reason)})</span>` : ""}</li>`).join("")}
      ${items.length > 50 ? `<li class="muted">… und ${items.length - 50} weitere</li>` : ""}</ul>` : "";
    body.innerHTML = `<p class="small">Übernimmt neue und geänderte Fragen aus <code>content.js</code> und <code>exam-questions.js</code>.
        Fragen, die im Editor geändert oder gelöscht wurden, und freigegebene eingereichte Fragen bleiben unverändert.
        Der Abgleich läuft auch automatisch bei jedem Serverstart.</p>
      ${p.changes ? "" : `<p class="ok">✓ Alles aktuell – ${p.unchanged} Standardfragen stimmen mit den Dateien überein.</p>`}
      ${list("Neu", p.added)}
      ${list("Aktualisiert", p.updated)}
      ${list("Entfernt", p.removed, "In den Dateien gelöscht und in der Datenbank unverändert.")}
      ${list("Bleiben wie im Editor geändert", p.keptChanged, "Diese Fragen wurden in der App bearbeitet – die Fassung aus den Dateien wird nicht übernommen.")}
      ${list("Bleiben gelöscht", p.keptDeleted, "Im Editor gelöscht – werden nicht wieder hinzugefügt.")}
      ${list("Übersprungen", p.skipped)}
      <div class="p-actions">
        <button class="btn primary" data-apply ${p.changes ? "" : "disabled"}>Abgleichen (${p.changes} Änderung${p.changes === 1 ? "" : "en"})</button>
        <button class="btn" data-cancel>Schließen</button>
        <span class="grow"></span>
        <button class="btn danger small" data-fullreset title="Alles verwerfen und den Standard-Skilltree laden">Ganzen Skilltree zurücksetzen …</button>
      </div>`;
    body.querySelector("[data-cancel]").addEventListener("click", () => m.close());
    body.querySelector("[data-apply]").addEventListener("click", async (e) => {
      e.target.disabled = true;
      try {
        const r = await ST.store.syncApply();
        ST.applyTree(r.tree);
        m.close();
        ST.toast("↻", `Standardfragen abgeglichen: ${r.added.length} neu, ${r.updated.length} aktualisiert, ${r.removed.length} entfernt`);
      } catch (ex) { e.target.disabled = false; ST.toast("⚠️", ex.message, "err"); }
    });
    body.querySelector("[data-fullreset]").addEventListener("click", async () => { if (await resetTree()) m.close(); });
  }

  $("#editNew").addEventListener("click", newNode);
  $("#editTracks").addEventListener("click", tracksDialog);
  $("#editExport").addEventListener("click", exportTree);
  $("#editImport").addEventListener("click", () => $("#treeFile").click());
  $("#treeFile").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) importTree(f); });
  $("#editReset").addEventListener("click", syncDialog);
  $("#editDone").addEventListener("click", () => toggle(false));

  ST.editor = { toggle, renderForm, newNode, textToQuiz, quizToText };
})();
