/*
 * Seitenleiste eines Skills: Anforderungen abhaken, Notizen & Nachweis-Links,
 * Lernressourcen, Pfad-Hervorhebung, Voraussetzungen.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, esc, pct, fmtDate } = ST;

  const panel = $("#panel");
  const body = $("#panelBody");
  const openNotes = new Set();   // Anforderungen mit aufgeklapptem Notizbereich

  const width = () => (panel.hidden || window.innerWidth < 760 ? 0 : panel.offsetWidth);

  /*
   * Automatisch „angeschaut“: Wer einen Skill AUTO_SEEN_MS lang geöffnet hat, hat ihn gelesen.
   * Kurzes Durchklicken oder Durchblättern mit den Pfeiltasten zählt nicht. Nur im eigenen Profil
   * (Trainer*innen, die ein Lehrlingsprofil ansehen, markieren nichts), nicht im Editor, nicht bei
   * verstecktem Tab und nicht bei schon gemeisterten Skills.
   */
  const AUTO_SEEN_MS = 4000;
  let seenTimer = null;
  function scheduleAutoSeen(id) {
    clearTimeout(seenTimer);
    seenTimer = setTimeout(() => {
      const own = ST.user && ST.store.profileId === ST.user.id;
      if (own && ST.ui.selected === id && !ST.ui.editMode && !document.hidden) ST.markSkillSeen(id);
    }, AUTO_SEEN_MS);
  }

  function open(id, { scroll = false } = {}) {
    const n = ST.tree.byId[id];
    if (!n) return;
    if (ST.ui.selected !== id) scheduleAutoSeen(id);
    // Liegt der Skill in einem eingeklappten Lehrjahr → ausklappen
    if (ST.ui.view === "tree" && !ST.treeView.isNodeVisible(id)) {
      ST.state.settings.collapsed[n.year] = false;
      ST.store.save();
      ST.emit("rebuild");
    }
    if (ST.ui.selected !== id) {
      body.scrollTop = 0;
    }
    ST.ui.selected = id;
    panel.hidden = false;
    document.body.classList.add("panel-open");
    ST.treeView.updateSizer();
    ST.render();
    ST.treeView.ensureVisible(id, scroll);
  }
  function close() {
    clearTimeout(seenTimer);
    ST.ui.selected = null;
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

  // Üben: Prüfungsfragen dieses Skills ohne Note (nur im eigenen Profil)
  function practiceBlock(n) {
    if (!ST.practice || !ST.practiceCount(n) || (ST.user && ST.store.profileId !== ST.user.id)) return "";
    const s = ST.practiceStats(n);
    return `<h3>🎯 Üben</h3><div class="pr-block">
      <span class="small">${ST.isPracticed(n) ? `<b class="ok">🎯 Geübt</b> seit ${fmtDate(ST.practicedAt(n))} · ${s.right}/${s.total} zuletzt richtig` : `${s.total} Prüfungsfrage${s.total === 1 ? "" : "n"} · ${s.tried ? `${s.right}/${s.total} zuletzt richtig` : "noch nicht geübt"}`}
        · <b>${s.finished}/${s.total}</b> fertig</span>
      ${ST.practiceBoxBar(n)}
      <button class="btn small primary" data-practice>▶ Fragen üben</button></div>`;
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
        ${ST.isPracticed && ST.isPracticed(n) ? `<span class="chip practiced" title="Alle Übungsfragen dieses Skills wurden richtig beantwortet (am ${fmtDate(ST.practicedAt(n))})">🎯 Geübt</span>` : ""}
        ${n.elective ? `<span class="chip elective" title="Freigegenstand bzw. unverbindliche Übung – zählt nicht für „Bereit für die LAP“">Wahlfach</span>` : ""}
        <span class="chip state-${st}">${ST.STATUS_TEXT[st]}</span>
      </div>
      <h2>${esc(n.title)}</h2>
      <p class="desc">${esc(n.desc || "")}</p>
      <div class="p-progress"><div class="bar"><div class="bar-fill" style="width:${pct(c, n.reqs.length)}%"></div><div class="bar-seen" style="left:${pct(c, n.reqs.length)}%;width:${pct(ST.seenCount(n), n.reqs.length)}%"></div></div><b>${c}/${n.reqs.length}</b></div>
      ${ST.seenCount(n) || ST.isSeen(n.id) ? `<div class="seen-note">👁 ${[ST.isSeen(n.id) && `Skill gelesen am ${fmtDate(ST.state.seen[n.id])}`, ST.seenCount(n) && `${ST.seenCount(n)} Anforderung${ST.seenCount(n) > 1 ? "en" : ""} angeschaut, noch nicht erledigt`].filter(Boolean).join(" · ")}</div>` : ""}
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
          const seen = ST.isSeen(r.id);
          const meta = [`${r.lj}. Lj`, r.wo, r.wann, r.wer && `Wer: ${r.wer}`].filter(Boolean);
          return `<li class="req ${on ? "checked" : ""} ${seen ? "seen" : ""} ${editable ? "" : "disabled"}">
            <label>
              <input type="checkbox" data-req="${r.id}" data-fk="cb-${r.id}" ${on ? "checked" : ""} ${seen ? "data-seen" : ""} ${editable ? "" : "disabled"} aria-label="${on ? "Erledigt" : seen ? "Angeschaut, noch nicht erledigt" : "Offen"}">
              <div>
                <div class="rt">${i < 9 ? `<kbd class="kn">${i + 1}</kbd>` : ""}${esc(r.t)}</div>
                <div class="meta">${meta.map((m) => `<span class="chip">${esc(m)}</span>`).join("")}${srcChip(r)}</div>
                ${srcQuote(r)}
                ${on ? `<div class="when">✓ abgehakt am ${fmtDate(ST.state.checked[r.id])}</div>` : ""}
                ${seen ? `<div class="when seen-when">👁 angeschaut am ${fmtDate(ST.state.seen[r.id])} – noch nicht erledigt</div>` : ""}
              </div>
            </label>
            ${editable && !on ? `<button type="button" class="seen-toggle ${seen ? "on" : ""}" data-seen="${r.id}" aria-pressed="${seen}" title="${seen ? "Markierung „angeschaut“ entfernen" : "Als angeschaut markieren – gelesen, aber noch nicht erledigt"}${i < 9 ? ` (Umschalt + ${i + 1})` : ""}">👁</button>` : ""}
            ${noteBlock(r, editable)}
          </li>`;
        }).join("")}
      </ul>
      ${editable && visible.length ? `<div class="p-actions">
        <button class="btn" data-all="1" ${visible.every((r) => ST.state.checked[r.id]) ? "disabled" : ""}>Alle abhaken</button>
        <button class="btn" data-all="0" ${visible.some((r) => ST.state.checked[r.id]) ? "" : "disabled"}>Zurücksetzen</button></div>` : ""}
      ${practiceBlock(n)}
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
    body.querySelectorAll("[data-seen]").forEach((b) => { if (b.tagName === "INPUT") b.indeterminate = true; });
    body.querySelectorAll("button[data-seen]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();
      ST.setSeen([b.dataset.seen], !ST.isSeen(b.dataset.seen));
    }));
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
    const pr = body.querySelector("[data-practice]");
    if (pr) pr.addEventListener("click", () => ST.practice.open({ scope: "skill", skill: n.id, box: "open", start: ST.practiceStats(n).finished < ST.practiceCount(n) }));

  }

  // n-te sichtbare Anforderung umschalten (Tasten 1–9)
  function toggleReq(i) {
    const n = ST.tree.byId[ST.ui.selected];
    if (!n || ST.ui.editMode) return;
    const r = n.reqs.filter(ST.reqVisible)[i];
    if (!r) return;
    ST.setChecked([r.id], !ST.state.checked[r.id]);
  }
  // n-te sichtbare Anforderung als angeschaut markieren (Umschalt + 1–9)
  function toggleSeen(i) {
    const n = ST.tree.byId[ST.ui.selected];
    if (!n || ST.ui.editMode) return;
    const r = n.reqs.filter(ST.reqVisible)[i];
    if (r && !ST.state.checked[r.id]) ST.setSeen([r.id], !ST.isSeen(r.id));
  }


  $("#panelClose").addEventListener("click", close);
  ST.on("render", render);
  ST.panel = { open, close, render, width, toggleReq, toggleSeen };
})();
