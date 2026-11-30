/*
 * Eigene Fragen: Lehrlinge reichen je Skill neue Quiz- oder Prüfungsfragen ein,
 * Trainer*innen (Trainer-Konto) prüfen sie, überarbeiten sie bei Bedarf und
 * geben sie frei (→ Frage landet im Skilltree, data/tree.json) oder übernehmen sie nicht.
 * Nur mit Server und Anmeldung verfügbar.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc, fmtDate, fmtDateTime } = ST;

  const STATUS = {
    pending: { label: "In Prüfung", icon: "⏳" },
    accepted: { label: "Freigegeben", icon: "✅" },
    rejected: { label: "Nicht übernommen", icon: "✕" }
  };
  const KIND = { quiz: "Selbstcheck-Quiz", exam: "Semesterprüfung" };
  const DIFF = { 1: "leicht", 2: "mittel", 3: "schwer" };
  const MAX_OPTS = 6;

  const S = {
    list: [],
    get isTrainer() { return !!(ST.user && ST.user.role === "trainer"); },
    get enabled() { return ST.store.mode === "server" && !!ST.user; }
  };

  const nodeTitle = (id) => (ST.tree.byId[id] ? ST.tree.byId[id].title : `(gelöschter Skill ${id})`);
  const mine = (nodeId) => S.list.filter((s) => s.author && s.author.id === (ST.user ? ST.user.id : ST.store.profileId) && (!nodeId || s.nodeId === nodeId));
  const pending = (nodeId) => S.list.filter((s) => s.status === "pending" && (!nodeId || s.nodeId === nodeId));

  async function load() {
    if (!S.enabled) { S.list = []; return S.list; }
    try { S.list = await ST.store.listSuggestions(); } catch { S.list = []; }
    return S.list;
  }

  // ── Validierung (gleiche Regeln wie im Server) ───────
  function validate(d) {
    const q = (d.q || "").trim();
    const options = d.options.map((o) => (o || "").trim());
    const filled = options.map((o, i) => ({ o, i })).filter((x) => x.o);
    if (!ST.tree.byId[d.nodeId]) return "Bitte einen Skill wählen";
    if (q.length < 3) return "Bitte eine Frage eingeben";
    if (filled.length < 2) return "Mindestens 2 Antworten eingeben";
    if (!filled.some((x) => x.i === d.answer)) return "Bitte die richtige Antwort markieren";
    if (new Set(filled.map((x) => x.o.toLowerCase())).size !== filled.length) return "Zwei Antworten sind gleich";
    return null;
  }
  // Leere Antwortfelder entfernen, Index der richtigen Antwort anpassen
  function compact(d) {
    const keep = d.options.map((o, i) => ({ o: (o || "").trim(), i })).filter((x) => x.o);
    return { nodeId: d.nodeId, kind: d.kind, d: Number(d.d) || 2, q: d.q.trim(), options: keep.map((x) => x.o), answer: keep.findIndex((x) => x.i === d.answer), comment: (d.comment || "").trim() };
  }

  // ── Gemeinsame Eingabefelder für Frage & Antworten ───
  function fieldsHtml(d, { withNode = false, withComment = false } = {}) {
    const T = ST.tree;
    const nodeSelect = withNode ? `<label class="f">Skill
      <select data-k="nodeId">${T.years.map((y) => `<optgroup label="${y}. Lehrjahr">${T.nodes.filter((n) => n.year === y)
        .map((n) => `<option value="${esc(n.id)}" ${n.id === d.nodeId ? "selected" : ""}>${esc(n.title)}</option>`).join("")}</optgroup>`).join("")}
      </select></label>` : "";
    return `<div class="form sg-form">
      ${nodeSelect}
      <div class="f-row">
        <label class="f">Verwenden für
          <select data-k="kind">${Object.entries(KIND).map(([k, l]) => `<option value="${k}" ${d.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        <label class="f sg-diff" ${d.kind === "exam" ? "" : "hidden"}>Schwierigkeit
          <select data-k="d">${Object.entries(DIFF).map(([k, l]) => `<option value="${k}" ${Number(d.d) === Number(k) ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <label class="f">Frage<textarea data-k="q" rows="2" maxlength="500" placeholder="z. B. Was unterscheidet eine Klasse von einem Objekt?">${esc(d.q)}</textarea></label>
      <div class="f">Antworten <span class="small">(richtige Antwort mit ● markieren)</span></div>
      <div class="sg-opts">
        ${d.options.map((o, i) => `<div class="sg-opt">
          <input type="radio" name="sg-ans-${esc(d._key)}" value="${i}" ${d.answer === i ? "checked" : ""} title="Richtige Antwort" aria-label="Antwort ${i + 1} ist richtig">
          <input data-opt="${i}" value="${esc(o)}" maxlength="300" placeholder="${i === 0 ? "Antwort" : "Weitere Antwort"}" aria-label="Antwort ${i + 1}">
          ${d.options.length > 2 ? `<button type="button" class="icon-btn small" data-delopt="${i}" title="Antwort entfernen">✕</button>` : ""}
        </div>`).join("")}
      </div>
      ${d.options.length < MAX_OPTS ? `<div><button type="button" class="btn small" data-addopt>＋ Antwort</button></div>` : ""}
      ${withComment ? `<label class="f">Kommentar für die Ausbilder*in (optional)<input data-k="comment" maxlength="500" value="${esc(d.comment)}" placeholder="z. B. Quelle, warum die Frage wichtig ist"></label>` : ""}
      <div class="sg-error err small" hidden></div>
    </div>`;
  }

  // Eingaben aus dem DOM in den Entwurf übernehmen
  function readFields(root, d) {
    root.querySelectorAll("[data-k]").forEach((el) => { d[el.dataset.k] = el.value; });
    d.options = [...root.querySelectorAll("[data-opt]")].map((el) => el.value);
    const r = root.querySelector(`input[type=radio]:checked`);
    d.answer = r ? Number(r.value) : -1;
    return d;
  }

  // Add/Remove-Antwort und Typwechsel verdrahten.
  // sync() übernimmt alle Eingaben in die Entwürfe, redraw() zeichnet neu und liefert den neuen Container.
  function wireFields(root, d, sync, redraw) {
    const kind = root.querySelector("[data-k=kind]");
    if (kind) kind.addEventListener("change", () => { root.querySelector(".sg-diff").hidden = kind.value !== "exam"; });
    const add = root.querySelector("[data-addopt]");
    if (add) add.addEventListener("click", () => {
      sync();
      d.options.push("");
      const el = redraw().querySelector(`[data-opt="${d.options.length - 1}"]`);
      if (el) el.focus();
    });
    root.querySelectorAll("[data-delopt]").forEach((b) => b.addEventListener("click", () => {
      sync();
      const i = Number(b.dataset.delopt);
      d.options.splice(i, 1);
      if (d.answer === i) d.answer = -1; else if (d.answer > i) d.answer--;
      redraw();
    }));
  }

  function showError(root, msg) {
    const e = root.querySelector(".sg-error");
    e.textContent = msg || "";
    e.hidden = !msg;
  }

  // ── Lehrling: Frage vorschlagen ──────────────────────
  function openForm(nodeId) {
    if (!S.enabled) return;
    const d = { _key: "new", nodeId: nodeId || ST.ui.selected || ST.tree.nodes[0].id, kind: "quiz", d: 2, q: "", options: ["", "", ""], answer: -1, comment: "" };
    let dirty = false;
    const m = ST.modal("✍️ Eigene Frage einreichen", "", {
      beforeClose: () => !dirty || confirm("Entwurf verwerfen?")
    });
    const body = m.querySelector(".modal-body");
    const draw = () => {
      body.innerHTML = `<p class="muted small">Deine Ausbilder*in sieht sich die Frage an. Passt sie, wird sie freigegeben und steht dann allen im Quiz bzw. in der Semesterprüfung dieses Skills zur Verfügung.</p>
        ${fieldsHtml(d, { withNode: true, withComment: true })}
        <div class="p-actions"><button class="btn primary" data-send>Frage einreichen</button><button class="btn" data-cancel>Abbrechen</button></div>`;
      wireFields(body, d, () => readFields(body, d), () => { draw(); return body; });
      body.addEventListener("input", () => { dirty = true; }, { once: true });
      body.querySelector("[data-cancel]").addEventListener("click", () => m.close());
      body.querySelector("[data-send]").addEventListener("click", async (e) => {
        readFields(body, d);
        const err = validate(d);
        if (err) return showError(body, err);
        e.target.disabled = true;
        try {
          const item = await ST.store.createSuggestion({ ...compact(d), author: { id: ST.store.profileId, name: ST.state.profile.name } });
          S.list.push(item);
          m.close(true);
          ST.toast("✍️", `Danke! Deine Frage zu „${nodeTitle(d.nodeId)}“ liegt jetzt bei der Ausbilder*in.`);
          ST.render();
        } catch (ex) {
          e.target.disabled = false;
          showError(body, "Einreichen fehlgeschlagen: " + ex.message);
        }
      });
    };
    draw();
    const q = body.querySelector("[data-k=q]");
    if (q) q.focus();
  }

  async function withdraw(id) {
    if (!confirm("Diese eingereichte Frage zurückziehen?")) return;
    try {
      await ST.store.deleteSuggestion(id);
      S.list = S.list.filter((x) => x.id !== id);
      ST.render();
    } catch (e) { ST.toast("⚠️", e.message, "err"); }
  }

  // ── Block in der Seitenleiste ────────────────────────
  function panelBlock(n) {
    if (!S.enabled) return "";
    if (S.isTrainer) {
      const open = pending(n.id).length;
      return `<h3>✍️ Eingereichte Fragen</h3>
        <p class="muted small">${open ? `${open} Frage${open === 1 ? " wartet" : "n warten"} zu diesem Skill auf deine Prüfung.` : "Zu diesem Skill wartet keine eingereichte Frage auf Prüfung."}</p>
        <div class="p-actions"><button class="btn ${open ? "primary" : ""}" data-sgreview>📥 ${open ? "Jetzt prüfen" : "Alle Einreichungen ansehen"}</button></div>`;
    }
    const own = mine(n.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return `<h3>✍️ Eigene Fragen</h3>
      <p class="muted small">Du kennst eine gute Frage zu diesem Skill? Reich sie ein – nach der Freigabe durch deine Ausbilder*in landet sie im Quiz oder in der Semesterprüfung.</p>
      ${own.length ? `<ul class="sg-mine">${own.map((s) => `<li class="st-${s.status}">
        <span class="chip sg-status ${s.status}">${STATUS[s.status].icon} ${STATUS[s.status].label}</span>
        <div class="sg-mq">${esc(s.q)}<div class="muted small">${KIND[s.kind]} · eingereicht am ${fmtDate(s.createdAt)}${s.decidedAt ? ` · entschieden am ${fmtDate(s.decidedAt)}` : ""}</div>
          ${s.note ? `<div class="sg-note">💬 ${esc(s.note)}</div>` : ""}</div>
        ${s.status === "pending" ? `<button class="icon-btn small" data-sgwithdraw="${esc(s.id)}" title="Einreichung zurückziehen">✕</button>` : ""}
      </li>`).join("")}</ul>` : ""}
      <div class="p-actions">
        <button class="btn" data-sgnew>＋ Frage einreichen</button>
      </div>`;
  }
  function wirePanel(body, n) {
    const nb = body.querySelector("[data-sgnew]");
    if (nb) nb.addEventListener("click", () => openForm(n.id));
    const rb = body.querySelector("[data-sgreview]");
    if (rb) rb.addEventListener("click", () => openReview({ nodeId: n.id, status: pending(n.id).length ? "pending" : "all" }));
    body.querySelectorAll("[data-sgwithdraw]").forEach((b) => b.addEventListener("click", () => withdraw(b.dataset.sgwithdraw)));
  }

  // ── Trainer: Eingereichte Fragen prüfen ───────────────────────
  async function decide(s, status, d, note) {
    const patch = { status, note };
    if (d) Object.assign(patch, { q: d.q, options: d.options, answer: d.answer, kind: d.kind, d: d.d });
    // Zuerst Status setzen (prüft PIN & Frage am Server), dann Skilltree ändern
    const updated = await ST.store.decideSuggestion(s.id, patch);
    if (status === "accepted") {
      try {
        const data = ST.clone(ST.treeData);
        const node = data.nodes.find((x) => x.id === s.nodeId);
        if (!node) throw new Error("Den Skill gibt es nicht mehr");
        const key = updated.kind === "exam" ? "exam" : "quiz";
        node[key] = node[key] || [];
        const already = [...(node.quiz || []), ...(node.exam || [])].some((q) => q.sid === s.id);
        if (!already) {
          const q = { q: updated.q, options: updated.options, answer: updated.answer, sid: s.id };
          node[key].push(key === "exam" ? { d: updated.d, ...q } : q);
        }
        await ST.store.saveTree(data);
        ST.applyTree(data);
      } catch (e) {
        // Skilltree konnte nicht gespeichert werden → Vorschlag wieder öffnen
        try { await ST.store.decideSuggestion(s.id, { status: "pending", note: "" }); } catch { /* */ }
        throw new Error("Frage konnte nicht in den Skilltree übernommen werden: " + e.message);
      }
    }
    const i = S.list.findIndex((x) => x.id === s.id);
    if (i >= 0) S.list[i] = updated;
    return updated;
  }

  async function openReview({ nodeId = null, status = "pending" } = {}) {
    if (!S.isTrainer) return ST.toast("🔒", "Nur für Trainer*innen", "err");
    const m = ST.modal("📥 Eingereichte Fragen", `<p class="muted">Lade …</p>`, { wide: true });
    m.querySelector(".modal").classList.add("sg-modal");
    const body = m.querySelector(".modal-body");
    await load();
    const drafts = new Map();   // Bearbeitungen je Vorschlag
    const filter = { nodeId, status };

    const draftOf = (s) => {
      if (!drafts.has(s.id)) drafts.set(s.id, { _key: s.id, nodeId: s.nodeId, kind: s.kind, d: s.d || 2, q: s.q, options: [...s.options], answer: s.answer, note: "" });
      return drafts.get(s.id);
    };
    const keepDrafts = () => body.querySelectorAll(".sg-card[data-edit]").forEach((c) => {
      const d = draftOf(S.list.find((x) => x.id === c.dataset.id));
      readFields(c, d);
      d.note = c.querySelector("[data-note]").value;
    });

    const card = (s) => {
      const n = ST.tree.byId[s.nodeId];
      const head = `<header class="sg-head">
        <button class="link" data-goto="${esc(s.nodeId)}" ${n ? "" : "disabled"}><span class="dot" style="background:${n ? ST.tree.trackById[n.track].color : "var(--line)"}"></span>${esc(nodeTitle(s.nodeId))}${n ? ` <span class="muted">${n.year}. Lj</span>` : ""}</button>
        <span class="chip sg-status ${s.status}">${STATUS[s.status].icon} ${STATUS[s.status].label}</span>
        <span class="muted small">von <b>${esc(s.author ? s.author.name : "?")}</b> · ${fmtDateTime(s.createdAt)}</span>
      </header>
      ${s.comment ? `<blockquote class="sg-comment">💬 ${esc(s.comment)}</blockquote>` : ""}`;
      if (s.status === "pending") {
        const d = draftOf(s);
        return `<article class="sg-card" data-id="${esc(s.id)}" data-edit>${head}
          ${fieldsHtml(d)}
          <label class="f">Rückmeldung an den Lehrling (optional)<input data-note maxlength="500" value="${esc(d.note)}" placeholder="z. B. Danke! Leicht umformuliert freigegeben."></label>
          <div class="p-actions">
            <button class="btn primary" data-accept>✓ Freigeben</button>
            <button class="btn danger" data-reject>✕ Nicht übernehmen</button>
            <span class="grow"></span>
            <button class="btn small" data-delete title="Einreichung endgültig löschen">🗑</button>
          </div></article>`;
      }
      return `<article class="sg-card done" data-id="${esc(s.id)}">${head}
        <div class="sg-q"><b>${esc(s.q)}</b> <span class="chip">${KIND[s.kind]}${s.kind === "exam" ? ` · ${DIFF[s.d] || "mittel"}` : ""}</span></div>
        <ul class="sg-answers">${s.options.map((o, i) => `<li class="${i === s.answer ? "right" : ""}">${i === s.answer ? "✓" : "–"} ${esc(o)}</li>`).join("")}</ul>
        <p class="muted small">${STATUS[s.status].label} am ${fmtDateTime(s.decidedAt)}${s.note ? ` · Rückmeldung: „${esc(s.note)}“` : ""}</p>
        <div class="p-actions">
          ${s.status === "rejected" ? `<button class="btn small" data-reopen>↺ Wieder öffnen</button>` : `<span class="muted small">Ändern oder entfernen im Editor (✏️) unter ${s.kind === "exam" ? "Prüfungsfragen" : "Quiz"}.</span>`}
          <span class="grow"></span>
          <button class="btn small" data-delete title="Einreichung endgültig löschen">🗑</button>
        </div></article>`;
    };

    const draw = () => {
      const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, S.list.filter((s) => s.status === k && (!filter.nodeId || s.nodeId === filter.nodeId)).length]));
      const rows = S.list.filter((s) => (filter.status === "all" || s.status === filter.status) && (!filter.nodeId || s.nodeId === filter.nodeId))
        .sort((a, b) => (filter.status === "pending" ? (a.createdAt > b.createdAt ? 1 : -1) : ((b.decidedAt || b.createdAt) > (a.decidedAt || a.createdAt) ? 1 : -1)));
      body.innerHTML = `<div class="sg-toolbar">
          <nav class="tabs">${[...Object.entries(STATUS).map(([k, v]) => [k, `${v.label} (${counts[k]})`]), ["all", "Alle"]]
            .map(([k, l]) => `<button class="tab ${filter.status === k ? "active" : ""}" data-status="${k}">${l}</button>`).join("")}</nav>
          ${filter.nodeId ? `<span class="chip">Skill: ${esc(nodeTitle(filter.nodeId))} <button class="linkish" data-allnodes title="Alle Skills anzeigen">✕</button></span>` : ""}
        </div>
        ${rows.length ? rows.map(card).join("") : `<p class="muted">${filter.status === "pending" ? "🎉 Keine Fragen warten auf Prüfung." : "Keine Einreichungen in dieser Ansicht."}</p>`}`;
      wire();
    };

    const wire = () => {
      body.querySelectorAll("[data-status]").forEach((b) => b.addEventListener("click", () => { keepDrafts(); filter.status = b.dataset.status; draw(); }));
      const an = body.querySelector("[data-allnodes]");
      if (an) an.addEventListener("click", () => { keepDrafts(); filter.nodeId = null; draw(); });
      body.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => { keepDrafts(); m.close(); ST.panel.open(b.dataset.goto, { scroll: true }); }));
      body.querySelectorAll(".sg-card").forEach((c) => {
        const s = S.list.find((x) => x.id === c.dataset.id);
        if (c.dataset.edit !== undefined) {
          const d = draftOf(s);
          wireFields(c, d, keepDrafts, () => { draw(); return body.querySelector(`.sg-card[data-id="${CSS.escape(s.id)}"]`) || body; });
        }
        const busy = async (btn, fn) => {
          c.querySelectorAll("button").forEach((x) => (x.disabled = true));
          try { await fn(); } catch (e) { ST.toast("⚠️", e.message, "err"); }
          draw();
          ST.render();
        };
        const acc = c.querySelector("[data-accept]");
        if (acc) acc.addEventListener("click", () => {
          keepDrafts();
          const d = draftOf(s);
          const err = validate(d);
          if (err) return showError(c, err);
          busy(acc, async () => {
            await decide(s, "accepted", compact(d), d.note.trim());
            drafts.delete(s.id);
            ST.toast("✅", `Frage freigegeben für ${KIND[d.kind]}: ${nodeTitle(s.nodeId)}`);
          });
        });
        const rej = c.querySelector("[data-reject]");
        if (rej) rej.addEventListener("click", () => {
          keepDrafts();
          const d = draftOf(s);
          busy(rej, async () => {
            await decide(s, "rejected", null, d.note.trim());
            drafts.delete(s.id);
            ST.toast("✕", "Frage nicht übernommen");
          });
        });
        const re = c.querySelector("[data-reopen]");
        if (re) re.addEventListener("click", () => busy(re, () => decide(s, "pending", null, "")));
        const del = c.querySelector("[data-delete]");
        if (del) del.addEventListener("click", () => {
          if (!confirm(`Einreichung „${s.q}“ endgültig löschen?${s.status === "accepted" ? "\n(Die bereits freigegebene Frage bleibt im Skilltree.)" : ""}`)) return;
          keepDrafts();
          busy(del, async () => {
            await ST.store.deleteSuggestion(s.id);
            S.list = S.list.filter((x) => x.id !== s.id);
            drafts.delete(s.id);
          });
        });
      });
    };
    draw();
  }

  // ── Rückmeldung an den Lehrling ──────────────────────
  // Zeigt Entscheidungen zu eigenen Vorschlägen, die seit dem letzten Besuch gefallen sind.
  function notifyDecisions() {
    if (!S.enabled || S.isTrainer) return;
    const key = "st-sugg-seen-" + ST.store.profileId;
    const seen = ST.lsGet(key, "");
    const fresh = mine().filter((s) => s.decidedAt && s.decidedAt > seen && s.status !== "pending");
    fresh.slice(0, 3).forEach((s) => ST.toast(s.status === "accepted" ? "✅" : "💬",
      `Deine Frage zu „${nodeTitle(s.nodeId)}“ wurde ${s.status === "accepted" ? "freigegeben" : "nicht übernommen"}${s.note ? `: ${s.note}` : ""}`, s.status === "accepted" ? "gold" : ""));
    if (fresh.length > 3) ST.toast("💡", `… und ${fresh.length - 3} weitere Rückmeldungen zu deinen Fragen`);
    ST.lsSet(key, new Date().toISOString());
  }

  ST.suggest = Object.assign(S, { load, openForm, openReview, panelBlock, wirePanel, notifyDecisions, pendingCount: (id) => pending(id).length, KIND });
})();
