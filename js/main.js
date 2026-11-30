/*
 * Start & Verdrahtung: Profile, Kopfzeile, Filter, Menü, Theme, Ansicht,
 * Tastatur, Backups, Import/Export.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, $$, esc, pct, fmtDateTime } = ST;

  // ── Skilltree anwenden (nach Editor-Änderungen) ───────
  ST.applyTree = (data) => {
    ST.buildModel(data);
    ST.migrateState(ST.state);
    if (ST.ui.selected && !ST.tree.byId[ST.ui.selected]) ST.panel.close();
    if (ST.ui.pathTo && !ST.tree.byId[ST.ui.pathTo]) ST.ui.pathTo = null;
    if (ST.ui.pathTo) ST.ui.pathSet = ST.ancestors(ST.ui.pathTo);
    ST.game.evaluateAchievements();
    ST.rebuild();
    ST.store.save();
  };

  // ── Profile ───────────────────────────────────────────
  let profiles = [];

  async function loadState(id) {
    let raw = null;
    try { raw = await ST.store.loadProgress(id); } catch { /* neues/fehlendes Profil */ }
    const s = ST.normalizeState(raw);
    const p = profiles.find((x) => x.id === id);
    if (!s.profile.name && p) s.profile.name = p.name;
    ST.state = s;
    const mig = ST.migrateState(s);
    if (mig.moved) ST.toast("🔁", `${mig.moved} gespeicherte Einträge auf neue Skill-IDs übertragen`);
    if (mig.orphaned) ST.toast("ℹ️", `${mig.orphaned} Haken gehören zu Anforderungen, die es nicht mehr gibt – sie werden aufbewahrt`);
    ST.game.evaluateAchievements(); // still nachtragen, ohne Toasts
  }

  ST.switchProfile = async (id) => {
    await ST.store.flush();
    ST.store.profileId = id;
    ST.lsSet("st-profile", id);
    await loadState(id);
    ST.clearHistory();
    ST.ui.pathTo = null;
    ST.panel.close();
    ST.rebuild();
    ST.treeView.fit();
    ST.store.showSaved();
    ST.toast("👤", ST.user && id !== ST.user.id ? `Du siehst jetzt den Fortschritt von ${ST.state.profile.name}` : `Profil: ${ST.state.profile.name}`);
    await ST.suggest.load();
    ST.suggest.notifyDecisions();
    ST.render();
  };

  async function refreshProfiles() {
    profiles = await ST.store.listProfiles();
    renderProfileMenu();
  }

  const isTrainer = () => !!(ST.user && ST.user.role === "trainer");
  ST.isTrainer = isTrainer;

  function renderProfileMenu() {
    const viewing = ST.state ? ST.state.profile.name || "Profil" : "…";
    const foreign = ST.user && ST.store.profileId && ST.store.profileId !== ST.user.id;
    $("#profileName").textContent = foreign ? `${viewing} (Ansicht)` : viewing;
    $("#profileBtn").classList.toggle("viewing-other", !!foreign);
    const cur = profiles.find((p) => p.id === ST.store.profileId);
    let html = "";
    if (ST.store.mode !== "server") {
      html = `<div class="menu-label">Einzelplatz (ohne Server)</div>
        <button data-pact="rename">✎ Umbenennen …</button>
        <p class="menu-hint muted small">Anmeldung, Trainer-Funktionen und mehrere Konten gibt es nur mit dem Server (<code>node server.js</code>).</p>`;
    } else {
      html = `<div class="menu-label">Angemeldet als</div>
        <div class="menu-user">${isTrainer() ? "🎓" : "🧑‍💻"} <b>${esc(ST.user.name)}</b> <span class="chip">${isTrainer() ? "Trainer*in" : "Lehrling"}</span></div>`;
      if (isTrainer()) {
        const lehrlinge = profiles.filter((p) => p.role !== "trainer");
        html += `<hr><div class="menu-label">Fortschritt ansehen</div>
          ${lehrlinge.length ? lehrlinge.map((p) => `<button data-profile="${p.id}" class="${p.id === ST.store.profileId ? "current" : ""}">${p.id === ST.store.profileId ? "✓ " : ""}${esc(p.name)}${p.hasPassword ? "" : ` <span class="muted small" title="Hat sich noch nie angemeldet">· ohne Passwort</span>`}</button>`).join("") : `<p class="menu-hint muted small">Noch keine Lehrlinge.</p>`}
          <button data-profile="${ST.user.id}" class="${ST.user.id === ST.store.profileId ? "current" : ""}">${ST.user.id === ST.store.profileId ? "✓ " : ""}Eigenes Profil</button>
          <hr>
          <button data-pact="dashboard">👥 Trainer-Übersicht</button>
          <button data-pact="newAccount">＋ Konto anlegen …</button>
          ${foreign && cur ? `<button data-pact="rename">✎ „${esc(cur.name)}“ umbenennen …</button>
            <button data-pact="resetPw">🔑 Passwort für „${esc(cur.name)}“ festlegen …</button>
            <button data-pact="delete" class="danger">🗑 Konto „${esc(cur.name)}“ löschen …</button>` : ""}`;
      }
      html += `<hr>
        ${foreign ? "" : `<button data-pact="rename">✎ Namen ändern …</button>`}
        <button data-pact="password">🔑 Eigenes Passwort ändern …</button>
        <button data-pact="logout">⎋ Abmelden</button>`;
    }
    $("#profileMenu").innerHTML = html;
    $$("#profileMenu [data-profile]").forEach((b) => b.addEventListener("click", () => { closeMenus(); if (b.dataset.profile !== ST.store.profileId) ST.switchProfile(b.dataset.profile); }));
    $$("#profileMenu [data-pact]").forEach((b) => b.addEventListener("click", () => { closeMenus(); profileAction(b.dataset.pact); }));
  }

  async function profileAction(a) {
    try {
      if (a === "rename") {
        const name = (prompt("Neuer Name:", ST.state.profile.name) || "").trim().replace(/\s+/g, " ");
        if (!name || name === ST.state.profile.name) return;
        if (profiles.some((p) => p.id !== ST.store.profileId && ST.sameName(p.name, name))) throw new Error(`Den Namen „${name}“ gibt es schon`);
        await ST.store.flush();
        await ST.store.renameProfile(ST.store.profileId, name);
        ST.state.profile.name = name;
        if (ST.user && ST.user.id === ST.store.profileId) ST.user.name = name;
        await refreshProfiles();
        ST.store.save();
        ST.render();
      } else if (a === "delete") {
        const name = ST.state.profile.name;
        if (!confirm(`Konto „${name}“ wirklich löschen? Die Person kann sich danach nicht mehr anmelden. (Eine Sicherung des Fortschritts bleibt in data/backups.)`)) return;
        clearTimeout(ST.store.timer);
        await ST.store.deleteProfile(ST.store.profileId);
        ST.store.profileId = null;
        await refreshProfiles();
        await ST.switchProfile(ST.user.id);
        ST.toast("🗑", `Konto „${name}“ gelöscht`);
      } else if (a === "dashboard") {
        ST.dashboard.open();
      } else if (a === "newAccount") {
        ST.auth.createAccount(async () => { await refreshProfiles(); });
      } else if (a === "resetPw") {
        const p = profiles.find((x) => x.id === ST.store.profileId);
        if (p) ST.auth.resetPassword(p);
      } else if (a === "password") {
        ST.auth.changeOwnPassword();
      } else if (a === "logout") {
        ST.auth.logout();
      }
    } catch (e) {
      ST.toast("⚠️", e.message, "err");
    }
  }
  ST.refreshProfiles = refreshProfiles;

  // ── Kopfzeile ─────────────────────────────────────────
  function renderHeader() {
    const T = ST.tree;
    const done = T.nodes.reduce((s, n) => s + ST.doneCount(n), 0);
    const mastered = T.nodes.filter((n) => ST.isDone(n)).length;
    $("#overallPct").textContent = pct(done, T.totalReqs) + " %";
    $("#overallMeta").textContent = `${done}/${T.totalReqs} Anforderungen · ${mastered}/${T.nodes.length} Skills`;
    $("#overallBar").style.width = pct(done, T.totalReqs) + "%";
    const yb = $("#yearBars");
    if (yb.dataset.years !== T.years.join()) {
      yb.dataset.years = T.years.join();
      yb.style.gridTemplateColumns = `repeat(${T.years.length}, 1fr)`;
      yb.innerHTML = T.years.map((y) => `<button class="year-bar" data-year="${y}" title="Zum ${y}. Lehrjahr springen">
        <span><b>${y}. Lj</b><i data-yp="${y}"></i></span><div class="bar"><div class="bar-fill" data-yb="${y}"></div></div></button>`).join("");
      yb.querySelectorAll(".year-bar").forEach((b) => b.addEventListener("click", () => {
        const y = Number(b.dataset.year);
        if (ST.ui.view === "tree") ST.treeView.scrollToYear(y);
        else { const s = $$(".lv-year")[T.years.indexOf(y)]; if (s) s.scrollIntoView({ behavior: "smooth" }); }
      }));
    }
    for (const y of T.years) {
      const ns = T.nodes.filter((n) => n.year === y);
      const a = ns.reduce((s, n) => s + ST.doneCount(n), 0), b = ns.reduce((s, n) => s + n.reqs.length, 0);
      yb.querySelector(`[data-yb="${y}"]`).style.width = pct(a, b) + "%";
      yb.querySelector(`[data-yp="${y}"]`).textContent = pct(a, b) + " %";
    }
    const fc = ST.filterCount();
    $("#filterCount").textContent = fc;
    $("#filterCount").hidden = !fc;
    $("#filterBtn").classList.toggle("active", fc > 0);
    $("#viewBtn").textContent = ST.ui.view === "tree" ? "☰" : "🌳";
    $("#viewBtn").title = ST.ui.view === "tree" ? "Listenansicht" : "Baumansicht";
    $("#pathBanner").hidden = !ST.ui.pathTo;
    if (ST.ui.pathTo) $("#pathBannerText").textContent = `Pfad zu „${ST.tree.byId[ST.ui.pathTo].title}“ hervorgehoben`;
    $("#undoBtn").disabled = false;
    renderProfileMenu();
    const open = ST.suggest.isTrainer ? ST.suggest.pendingCount() : 0;
    $("#menuBadge").textContent = open;
    $("#menuBadge").hidden = !open;
    if (!$("#filterPop").hidden) renderFilters();
    if (!$("#menu").hidden) renderMenu();
  }

  // ── Filter ────────────────────────────────────────────
  function renderFilters() {
    const f = ST.ui.filters;
    const wers = ST.allWer();
    const chip = (attr, val, on, label) => `<button class="fchip ${on ? "on" : ""}" ${attr}="${esc(val)}">${esc(label)}</button>`;
    $("#filterPop").innerHTML = `
      <div class="menu-label">Zeitpunkt (Wann)</div>
      <div class="fchips">${chip("data-sem", "all", f.sem === "all", "Alle")}${Object.entries(ST.SEM_LABELS).map(([k, l]) => chip("data-sem", k, f.sem === k, l)).join("")}</div>
      <div class="menu-label">Lernort (Wo)</div>
      <div class="fchips">${chip("data-wo", "Labor", f.wo.Labor, "Labor")}${chip("data-wo", "Team", f.wo.Team, "Team")}</div>
      <div class="menu-label">Ausbilder*in / Abteilung (Wer)</div>
      <div class="fchips">${wers.map((w) => chip("data-wer", w, f.wer.includes(w), w)).join("")}${chip("data-wer", "—", f.wer.includes("—"), "ohne Angabe")}</div>
      <p class="muted small">Skills ohne passende Anforderung werden ausgeblendet. In der Seitenleiste erscheinen nur passende Anforderungen.</p>
      <div class="p-actions"><button class="btn small" data-freset ${ST.filterActive() ? "" : "disabled"}>Filter zurücksetzen</button></div>`;
    $$("#filterPop [data-sem]").forEach((b) => b.addEventListener("click", () => { f.sem = b.dataset.sem; filtersChanged(); }));
    $$("#filterPop [data-wo]").forEach((b) => b.addEventListener("click", () => {
      f.wo[b.dataset.wo] = !f.wo[b.dataset.wo];
      if (!f.wo.Labor && !f.wo.Team) f.wo[b.dataset.wo === "Labor" ? "Team" : "Labor"] = true;
      filtersChanged();
    }));
    $$("#filterPop [data-wer]").forEach((b) => b.addEventListener("click", () => {
      const w = b.dataset.wer;
      f.wer = f.wer.includes(w) ? f.wer.filter((x) => x !== w) : [...f.wer, w];
      filtersChanged();
    }));
    const r = $("#filterPop [data-freset]");
    r.addEventListener("click", () => ST.emit("clearfilters"));
  }
  function filtersChanged() {
    ST.saveFilters();
    ST.render();
  }
  ST.on("clearfilters", () => {
    ST.ui.filters = { sem: "all", wo: { Labor: true, Team: true }, wer: [] };
    filtersChanged();
  });

  // ── Hauptmenü ─────────────────────────────────────────
  function renderMenu() {
    const s = ST.state.settings;
    const cb = (key, label, hint) => `<label class="menu-check" title="${esc(hint)}"><input type="checkbox" data-setting="${key}" ${s[key] ? "checked" : ""}> ${label}</label>`;
    $("#menu").innerHTML = `
      <div class="menu-label">Fortschritt</div>
      <button data-act="overview">🏅 Übersicht, Erfolge & Aktivität</button>
      <button data-act="exam">📝 Semesterprüfungen <kbd>E</kbd></button>
      <button data-act="report">📄 Ausbildungsnachweis (Drucken/PDF)</button>
      <button data-act="reportHtml">⬇ Ausbildungsnachweis als HTML</button>
      ${isTrainer() ? `<button data-act="dashboard">👥 Trainer-Übersicht</button>` : ""}
      ${ST.suggest.enabled ? `<hr>
      <div class="menu-label">Fragen</div>
      ${isTrainer()
        ? `<button data-act="review">📥 Eingereichte Fragen prüfen ${ST.suggest.pendingCount() ? `<span class="count-badge">${ST.suggest.pendingCount()}</span>` : ""}</button>`
        : `<button data-act="suggest">✍️ Eigene Frage einreichen …</button>`}` : ""}
      <hr>
      <div class="menu-label">Einstellungen (pro Profil)</div>
      ${cb("quizRequired", "Quiz zum Meistern erforderlich", "Skills mit Quiz gelten erst nach bestandenem Quiz als gemeistert")}
      ${cb("autoCollapse", "Fertige Lehrjahre einklappen", "Vollständig abgeschlossene Lehrjahre automatisch einklappen")}
      <label class="menu-check" title="Sound beim Abhaken und Meistern (gilt für dieses Gerät)"><input type="checkbox" data-sound ${ST.fx.soundOn ? "checked" : ""}> Sound-Effekte</label>
      <hr>
      <div class="menu-label">Daten</div>
      <button data-act="undo">↶ Rückgängig <kbd>Strg+Z</kbd></button>
      <button data-act="redo">↷ Wiederherstellen <kbd>Strg+Y</kbd></button>
      <button data-act="export">⬇ Fortschritt exportieren (.json)</button>
      <button data-act="import">⬆ Fortschritt importieren …</button>
      <button data-act="backups">🗂 Backups …</button>
      <button data-act="reset" class="danger">Fortschritt zurücksetzen</button>
      <hr>
      ${isTrainer() ? `<button data-act="editor">✏️ ${ST.ui.editMode ? "Editor beenden" : "Skilltree bearbeiten"}</button>` : ""}
      <button data-act="shortcuts">⌨ Tastenkürzel</button>`;
    $$("#menu [data-act]").forEach((b) => b.addEventListener("click", () => { closeMenus(); menuAction(b.dataset.act); }));
    const snd = $("#menu [data-sound]");
    if (snd) snd.addEventListener("change", () => ST.fx.setSound(snd.checked));
    $$("#menu [data-setting]").forEach((c) => c.addEventListener("change", () => {
      ST.state.settings[c.dataset.setting] = c.checked;
      if (c.dataset.setting === "autoCollapse") ST.state.settings.collapsed = {};
      ST.store.save();
      const before = ST.derive();
      ST.afterChange(before);
      if (c.dataset.setting === "autoCollapse") ST.rebuild();
    }));
  }

  function menuAction(a) {
    switch (a) {
      case "overview": return ST.game.openOverview("progress");
      case "exam": return ST.exam.open();
      case "report": return ST.report.open();
      case "reportHtml": return ST.report.download();
      case "dashboard": return isTrainer() && ST.dashboard.open();
      case "suggest": return ST.suggest.openForm();
      case "review": return ST.suggest.openReview();
      case "undo": return ST.undo();
      case "redo": return ST.redo();
      case "export": return exportProgress();
      case "import": return $("#importFile").click();
      case "backups": return backupsDialog();
      case "reset":
        if (!confirm("Gesamten Fortschritt dieses Profils zurücksetzen (Haken, Notizen, Quizzes, Erfolge)?\nMit Strg+Z rückgängig machbar, solange die Seite offen ist.")) return;
        return ST.mutate("Fortschritt zurückgesetzt", () => {
          ST.state.checked = {}; ST.state.notes = {}; ST.state.quiz = {}; ST.state.achievements = {};
        });
      case "editor": return isTrainer() && ST.editor.toggle();
      case "shortcuts": return shortcuts();
    }
  }

  function exportProgress() {
    const out = {
      ...ST.state,
      exportedAt: new Date().toISOString(),
      summary: ST.tree.nodes.map((n) => ({ id: n.id, title: n.title, year: n.year, done: ST.doneCount(n), total: n.reqs.length, mastered: ST.isDone(n) }))
    };
    const slug = (ST.state.profile.name || "profil").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    ST.download(`skilltree-${slug}-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(out, null, 2));
  }

  function replaceState(raw, label) {
    ST.mutate(label, () => {
      const s = ST.normalizeState(raw);
      s.profile.name = ST.state.profile.name;
      s.settings = ST.state.settings;
      Object.assign(ST.state, s);
      ST.migrateState(ST.state);
    });
  }

  $("#importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text());
      if (!raw || typeof raw.checked !== "object") throw new Error("Feld „checked“ fehlt");
      if (!confirm(`Fortschritt von „${ST.state.profile.name}“ durch die Datei ersetzen? (Strg+Z macht es rückgängig)`)) return;
      replaceState(raw, "Fortschritt importiert");
      ST.toast("📥", "Fortschritt importiert");
    } catch (err) {
      alert("Import fehlgeschlagen: " + err.message);
    }
  });

  async function backupsDialog() {
    const m = ST.modal("🗂 Backups", `<p class="muted">Lade …</p>`);
    const b = m.querySelector(".modal-body");
    let list;
    try { list = await ST.store.listBackups(ST.store.profileId); } catch (e) { b.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    if (list === null) {
      b.innerHTML = `<p>Automatische Backups gibt es nur mit dem lokalen Server (<code>node server.js</code>). Ohne Server: Fortschritt regelmäßig über „Exportieren“ sichern.</p>`;
      return;
    }
    b.innerHTML = `<p class="muted small">Der Server sichert den vorherigen Stand automatisch (höchstens alle 2 Minuten, die letzten 30 Versionen) in <code>data/backups/${esc(ST.store.profileId)}/</code>.</p>
      ${list.length ? `<table class="simple"><thead><tr><th>Zeitpunkt</th><th>Haken</th><th></th></tr></thead><tbody>
        ${list.map((x) => `<tr><td>${fmtDateTime(x.savedAt)}<br><small class="muted">${esc(x.file)}</small></td><td>${x.checked ?? "?"}</td>
          <td><button class="btn small" data-restore="${esc(x.file)}">Wiederherstellen</button></td></tr>`).join("")}</tbody></table>`
      : `<p>Noch keine Backups vorhanden – sie entstehen beim Speichern.</p>`}`;
    b.querySelectorAll("[data-restore]").forEach((btn) => btn.addEventListener("click", async () => {
      if (!confirm("Diesen Stand wiederherstellen? Der aktuelle Stand wird dabei selbst gesichert (und Strg+Z macht es rückgängig).")) return;
      try {
        const raw = await ST.store.loadBackup(ST.store.profileId, btn.dataset.restore);
        replaceState(raw, "Backup wiederhergestellt");
        m.close();
        ST.toast("🗂", "Backup wiederhergestellt");
      } catch (e) { ST.toast("⚠️", e.message, "err"); }
    }));
  }

  function shortcuts() {
    const rows = [
      ["← → ↑ ↓", "Zum benachbarten Skill wechseln"],
      ["1 – 9", "Anforderung Nr. 1–9 des offenen Skills ab-/anhaken"],
      ["Leertaste", "Fokussierte Checkbox umschalten"],
      ["P", "Pfad zum offenen Skill hervorheben"],
      ["/", "Suche fokussieren"],
      ["Strg + Z / Strg + Y", "Rückgängig / Wiederherstellen"],
      ["Strg + Mausrad", "Zoomen"],
      ["L", "Zwischen Baum- und Listenansicht wechseln"],
      ["E", "Semesterprüfungen öffnen (in der Prüfung: 1–4 Antwort, Enter weiter)"],
      ["Esc", "Pfad / Seitenleiste / Dialog schließen"],
      ["?", "Diese Hilfe"]
    ];
    ST.modal("⌨ Tastenkürzel", `<table class="simple">${rows.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join("")}</table>`);
  }

  // ── Menüs öffnen/schließen ────────────────────────────
  function closeMenus() { $$(".menu-list").forEach((m) => (m.hidden = true)); }
  function toggleMenu(id, renderFn) {
    const m = $(id);
    const show = m.hidden;
    closeMenus();
    if (show) { if (renderFn) renderFn(); m.hidden = false; }
  }
  $("#menuBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleMenu("#menu", renderMenu); });
  $("#filterBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleMenu("#filterPop", renderFilters); });
  $("#profileBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleMenu("#profileMenu", renderProfileMenu); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu")) closeMenus(); });

  // ── Ansicht, Theme, Zoom, Suche ───────────────────────
  function setView(v, remember = true) {
    ST.ui.view = v;
    if (remember) ST.lsSet("st-view", v);
    document.body.classList.toggle("view-list", v === "list");
    $("#viewport").hidden = v !== "tree";
    $("#listView").hidden = v !== "list";
    ST.render();
    if (v === "tree") ST.treeView.updateSizer();
  }
  $("#viewBtn").addEventListener("click", () => setView(ST.ui.view === "tree" ? "list" : "tree"));

  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $("#themeBtn").textContent = t === "dark" ? "☀️" : "🌙";
    $("#themeBtn").title = t === "dark" ? "Helles Design" : "Dunkles Design";
  }
  $("#themeBtn").addEventListener("click", () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    ST.lsSet("st-theme", t);
    applyTheme(t);
  });
  applyTheme(document.documentElement.dataset.theme || "dark");

  // Logo → zurück zur Skill-Übersicht (Baum, alles eingepasst, Seitenleisten zu)
  ST.goHome = () => {
    closeMenus();
    if (!$("#overview").hidden) ST.game.closeOverview();
    if (ST.ui.pathTo) ST.setPath(null);
    if (ST.ui.selected) ST.panel.close();
    if (ST.ui.view !== "tree" && window.innerWidth >= 760) setView("tree");
    ST.treeView.fit();
    window.scrollTo(0, 0);
  };
  $("#brandHome").addEventListener("click", (e) => { e.preventDefault(); ST.goHome(); });

  $("#zoomIn").addEventListener("click", () => ST.treeView.zoomIn());
  $("#zoomOut").addEventListener("click", () => ST.treeView.zoomOut());
  $("#zoomFit").addEventListener("click", () => ST.treeView.fit());
  $("#rankWidget").addEventListener("click", () => ST.game.openOverview("progress"));
  $("#undoBtn").addEventListener("click", () => ST.undo());
  $("#pathClear").addEventListener("click", () => ST.setPath(null));

  $("#search").addEventListener("input", (e) => { ST.ui.query = e.target.value; ST.render(); });
  $("#search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const hit = ST.tree.nodes.find((n) => ST.nodeShown(n));
      if (hit && ST.ui.query.trim()) ST.panel.open(hit.id, { scroll: true });
    } else if (e.key === "Escape") { e.target.value = ""; ST.ui.query = ""; ST.render(); e.target.blur(); }
  });

  // Übersicht-Schublade
  $$("#overview .tab").forEach((b) => b.addEventListener("click", () => ST.game.setTab(b.dataset.tab)));
  $("#overviewClose").addEventListener("click", () => ST.game.closeOverview());

  // ── Tastatur ──────────────────────────────────────────
  document.addEventListener("keydown", (e) => {
    if (document.body.classList.contains("auth-mode")) return;
    const t = e.target;
    const typing = (t.tagName === "INPUT" && !["checkbox", "radio", "button"].includes(t.type)) || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable;
    const mod = e.ctrlKey || e.metaKey;

    if (ST.modalOpen) {
      if (e.key === "Escape") { const ms = $$(".modal-backdrop"); ms[ms.length - 1].close(); }
      return;
    }
    if (mod && !typing && e.key.toLowerCase() === "z") { e.preventDefault(); return e.shiftKey ? ST.redo() : ST.undo(); }
    if (mod && !typing && e.key.toLowerCase() === "y") { e.preventDefault(); return ST.redo(); }
    if (e.key === "Escape") {
      if ($$(".menu-list").some((m) => !m.hidden)) return closeMenus();
      if (typing) return t.blur();
      if (ST.ui.pathTo) return ST.setPath(null);
      if (!$("#overview").hidden) return ST.game.closeOverview();
      if (ST.ui.selected) return ST.panel.close();
      return;
    }
    if (typing || mod || e.altKey) return;

    const arrows = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
    if (arrows[e.key]) {
      e.preventDefault();
      if (ST.ui.view === "tree") ST.treeView.navigate(arrows[e.key]);
      else listNavigate(e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); return ST.panel.toggleReq(Number(e.key) - 1); }
    if (e.key === "p" || e.key === "P") {
      if (ST.ui.selected) ST.setPath(ST.ui.pathTo === ST.ui.selected ? null : ST.ui.selected);
      return;
    }
    if (e.key === "/") { e.preventDefault(); return $("#search").focus(); }
    if (e.key === "?") return shortcuts();
    if (e.key === "l" || e.key === "L") return setView(ST.ui.view === "tree" ? "list" : "tree");
    if (e.key === "e" || e.key === "E") return ST.exam.open();
  });

  function listNavigate(d) {
    const ids = $$(".lv-node").map((b) => b.dataset.id);
    if (!ids.length) return;
    const i = ids.indexOf(ST.ui.selected);
    const next = ids[i < 0 ? 0 : Math.min(ids.length - 1, Math.max(0, i + d))];
    ST.panel.open(next);
    const el = $(`.lv-node[data-id="${CSS.escape(next)}"]`);
    if (el) el.scrollIntoView({ block: "nearest" });
  }

  ST.on("render", renderHeader);

  // Speichern vor dem Schließen
  window.addEventListener("beforeunload", () => { if (ST.store.timer) ST.store.flush(); });

  // ── Start ─────────────────────────────────────────────
  (async () => {
    await ST.store.init();

    // Mit Server: erst anmelden
    if (ST.store.mode === "server") {
      const sess = ST.store.session || {};
      if (!sess.user) { ST.auth.show(sess.setup || {}); return; }
      ST.user = sess.user;
    }

    let data = null;
    try { data = await ST.store.loadTree(); } catch { /* */ }
    try {
      ST.buildModel(data || ST.defaultTreeData());
    } catch (e) {
      console.error(e);
      ST.toast("⚠️", "Angepasster Skilltree fehlerhaft – Standard wird verwendet", "err");
      ST.buildModel(ST.defaultTreeData());
    }

    profiles = await ST.store.listProfiles();
    if (!profiles.length && ST.store.mode !== "server") {
      await ST.store.createProfile("Mein Profil");
      profiles = await ST.store.listProfiles();
    }
    // Lehrling: immer das eigene Profil. Trainer: zuletzt angesehenes Profil, sonst das eigene.
    const wanted = ST.lsGet("st-profile");
    const id = ST.user
      ? (isTrainer() && profiles.some((p) => p.id === wanted) ? wanted : ST.user.id)
      : (profiles.some((p) => p.id === wanted) ? wanted : profiles[0].id);
    ST.store.profileId = id;
    await loadState(id);
    await ST.suggest.load();
    renderProfileMenu();
    ST.store.showSaved();

    ST.emit("rebuild");
    setView(ST.lsGet("st-view") || (window.innerWidth < 760 ? "list" : "tree"), false);
    ST.treeView.fit();
    window.addEventListener("resize", ST.debounce(() => ST.treeView.updateSizer(), 150));
    // Seitenleisten beginnen unterhalb von Kopfzeile/Leisten
    const syncTop = () => {
      const stage = $(".stage");
      if (stage) document.documentElement.style.setProperty("--stage-top", stage.getBoundingClientRect().top + "px");
    };
    new ResizeObserver(syncTop).observe($(".topbar"));
    new MutationObserver(syncTop).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
    syncTop();
    document.body.classList.add("ready");
    ST.suggest.notifyDecisions();
  })();
})();
