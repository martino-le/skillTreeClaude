/*
 * Verbindung zum Server (node server.js). Alle Daten liegen in der Datenbank am Server.
 *
 * Fortschritt wird nicht als Ganzes hochgeladen: store.save() vergleicht den aktuellen Stand
 * mit dem zuletzt gespeicherten und schickt nur die Änderungen (abhaken, Notizen, Ansicht).
 * Quiz- und Prüfungsergebnisse entstehen ausschließlich am Server.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const json = { "Content-Type": "application/json" };

  async function req(method, url, body) {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    // keepalive: Speichern klappt auch noch beim Schließen des Tabs (bis 64 KB)
    const r = await fetch(url, { method, headers: payload ? json : undefined, body: payload, cache: "no-store", credentials: "same-origin", keepalive: !!payload && payload.length < 60000 });
    if (!r.ok) {
      if (r.status === 401 && ST.user) { ST.toast("🔒", "Sitzung abgelaufen – bitte neu anmelden", "err"); setTimeout(() => location.reload(), 1500); }
      let msg = r.status;
      try { msg = (await r.json()).error || msg; } catch { /* */ }
      throw Object.assign(new Error(msg), { status: r.status });
    }
    return r.json();
  }

  function setSave(text, cls, title) {
    const el = ST.$("#saveState");
    if (!el) return;
    el.textContent = text;
    el.className = "save-state " + cls;
    if (title) el.title = title;
  }

  // Vergleichbarer Ausschnitt des Zustands
  const snapshot = (s) => ({
    checked: { ...s.checked },
    seen: { ...s.seen },
    notes: Object.fromEntries(Object.entries(s.notes).map(([k, v]) => [k, JSON.stringify({ text: v.text || "", links: v.links || [] })])),
    settings: JSON.stringify({ autoCollapse: !!s.settings.autoCollapse, collapsed: s.settings.collapsed || {} })
  });

  function diff(prev, cur) {
    const set = Object.keys(cur.checked).filter((k) => !(k in prev.checked));
    const unset = Object.keys(prev.checked).filter((k) => !(k in cur.checked));
    const seenSet = Object.keys(cur.seen).filter((k) => !(k in prev.seen));
    const seenUnset = Object.keys(prev.seen).filter((k) => !(k in cur.seen));
    const upsert = {}, remove = [];
    for (const [k, v] of Object.entries(cur.notes)) if (prev.notes[k] !== v) upsert[k] = JSON.parse(v);
    for (const k of Object.keys(prev.notes)) if (!(k in cur.notes)) remove.push(k);
    const out = {};
    if (set.length || unset.length) out.checks = { set, unset };
    if (seenSet.length || seenUnset.length) out.seen = { set: seenSet, unset: seenUnset };
    if (Object.keys(upsert).length || remove.length) out.notes = { upsert, remove };
    if (prev.settings !== cur.settings) out.settings = JSON.parse(cur.settings);
    return Object.keys(out).length ? out : null;
  }

  const store = {
    mode: "server",
    session: null,
    profileId: null,
    timer: null,
    synced: null,      // zuletzt gespeicherter Stand (snapshot)
    busy: null,

    async init() {
      if (!location.protocol.startsWith("http")) { this.mode = "offline"; return; }
      try { this.session = await req("GET", "api/session"); }
      catch { this.mode = "offline"; }
    },

    showSaved() { setSave("Gespeichert", "ok", "Gespeichert in der Datenbank (data/skilltree.db)"); },

    // ── Anmeldung ──
    login(name, password, claim = false) { return req("POST", "api/login", { name, password, claim }); },
    register(name, password) { return req("POST", "api/register", { name, password }); },
    setupTrainer(name, password, pin) { return req("POST", "api/setup-trainer", { name, password, pin }); },
    logout() { return req("POST", "api/logout", {}); },
    createAccount(name, password, role) { return req("POST", "api/accounts", { name, password, role }); },
    updateAccount(id, patch) { return req("PATCH", "api/accounts/" + encodeURIComponent(id), patch); },

    // ── Profile ──
    async listProfiles() { return (await req("GET", "api/profiles")).profiles; },
    renameProfile(id, name) { return req("PATCH", "api/profiles/" + encodeURIComponent(id), { name }); },
    deleteProfile(id) { return req("DELETE", "api/profiles/" + encodeURIComponent(id)); },

    // ── Fortschritt ──
    loadProgress(id) { return req("GET", "api/progress/" + encodeURIComponent(id)); },
    async loadAll() { return (await req("GET", "api/progress-all")).profiles; },
    markSynced() { this.synced = ST.state ? snapshot(ST.state) : null; },
    save() {
      clearTimeout(this.timer);
      setSave("Speichert …", "");
      this.timer = setTimeout(() => this.flush(), 300);
    },
    async flush() {
      clearTimeout(this.timer);
      this.timer = null;
      if (this.busy) await this.busy.catch(() => {});
      if (!this.profileId || !ST.state || !this.synced) return;
      const cur = snapshot(ST.state);
      const ops = diff(this.synced, cur);
      if (!ops) return this.showSaved();
      const id = this.profileId;
      this.busy = req("PATCH", "api/progress/" + encodeURIComponent(id), ops);
      try {
        const r = await this.busy;
        this.synced = cur;
        // Zeitpunkte vom Server übernehmen (der Server bestimmt, wann abgehakt wurde)
        if (id === this.profileId) for (const [k, at] of Object.entries(r.checked || {})) if (ST.state.checked[k]) { ST.state.checked[k] = at; this.synced.checked[k] = at; }
        if (id === this.profileId) for (const [k, at] of Object.entries(r.seen || {})) if (ST.state.seen[k]) { ST.state.seen[k] = at; this.synced.seen[k] = at; }
        this.showSaved();
      } catch (e) {
        setSave("Speichern fehlgeschlagen", "err", e.message);
        ST.toast("⚠️", "Speichern fehlgeschlagen: " + e.message, "err");
      } finally { this.busy = null; }
    },
    resetProgress(id) { return req("DELETE", "api/progress/" + encodeURIComponent(id)); },
    importProgress(id, raw) { return req("PUT", "api/progress/" + encodeURIComponent(id), raw); },

    // ── Üben (eine Antwort prüfen, Lösung sofort) ──
    practiceCheck(id, answer) { return req("POST", "api/practice/check", { id, answer }); },
    // ── Prüfungen (Bewertung am Server) ──
    startExam(cfg) { return req("POST", "api/exams", cfg); },
    submitExam(id, answers) { return req("POST", "api/exams/" + encodeURIComponent(id) + "/submit", { answers }); },

    // ── Skilltree ──
    async loadTree() { return (await req("GET", "api/tree")).tree; },
    async saveTree(data) { return (await req("PUT", "api/tree", data)).tree; },
    async resetTree() { return (await req("DELETE", "api/tree")).tree; },
    syncPreview() { return req("GET", "api/tree/sync"); },
    syncApply() { return req("POST", "api/tree/sync", {}); },

    // ── Eingereichte Fragen ──
    async listSuggestions() { return (await req("GET", "api/suggestions")).suggestions; },
    createSuggestion(s) { return req("POST", "api/suggestions", s); },
    decideSuggestion(id, patch) { return req("PATCH", "api/suggestions/" + encodeURIComponent(id), patch); },
    deleteSuggestion(id) { return req("DELETE", "api/suggestions/" + encodeURIComponent(id)); }
  };

  ST.store = store;
  ST.setSave = setSave;
  ST.storeDiff = diff;   // für Tests
  ST.storeSnapshot = snapshot;
})();
