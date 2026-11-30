/*
 * Persistenz: Profile (ein JSON je Lehrling), Fortschritt, Backups und angepasster Skilltree.
 * Mit Server (node server.js) → Dateien in ./data, ohne Server → Browser-Speicher (localStorage).
 */
(() => {
  "use strict";
  const ST = window.ST;
  const json = { "Content-Type": "application/json" };

  async function req(method, url, body) {
    const payload = body ? JSON.stringify(body) : undefined;
    // keepalive: Speichern klappt auch noch beim Schließen des Tabs (bis 64 KB)
    const r = await fetch(url, { method, headers: body ? json : undefined, body: payload, cache: "no-store", keepalive: !!payload && payload.length < 60000 });
    if (!r.ok) {
      if (r.status === 401 && ST.user) { ST.toast("🔒", "Sitzung abgelaufen – bitte neu anmelden", "err"); setTimeout(() => location.reload(), 1500); }
      let msg = r.status;
      try { msg = (await r.json()).error || msg; } catch { /* */ }
      throw new Error(msg);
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

  const LOCAL_HINT = "Kein Server aktiv: Daten liegen im Browser-Speicher (Einzelplatz, ohne Anmeldung und ohne Trainer-Funktionen). Mit „node server.js“ starten, um als JSON-Dateien zu speichern – oder über ⋯ ▸ Exportieren sichern.";

  const store = {
    mode: "local",
    profileId: null,
    timer: null,

    async init() {
      if (location.protocol.startsWith("http")) {
        try {
          this.session = await req("GET", "api/session");
          this.mode = "server";
        } catch { this.mode = "local"; }
      }
      if (this.mode === "local") {
        // Alten Einzelspeicher übernehmen
        const legacy = ST.lsGet("skilltree-progress-v1");
        if (legacy && !ST.lsGet("st-profiles")) {
          ST.lsSet("st-profiles", [{ id: "mein-profil", name: "Mein Profil" }]);
          ST.lsSet("st-progress-mein-profil", { ...legacy, profile: { name: "Mein Profil" } });
        }
      }
      this.showSaved();
    },

    showSaved() {
      if (this.mode === "server") setSave("Gespeichert", "ok", `Gespeichert in data/profiles/${this.profileId || "…"}.json`);
      else setSave("Nur im Browser", "warn", LOCAL_HINT);
    },

    // ── Anmeldung (nur Server) ──
    session: null,
    login(name, password, claim = false) { return req("POST", "api/login", { name, password, claim }); },
    register(name, password) { return req("POST", "api/register", { name, password }); },
    setupTrainer(name, password, pin) { return req("POST", "api/setup-trainer", { name, password, pin }); },
    logout() { return req("POST", "api/logout", {}); },
    createAccount(name, password, role) { return req("POST", "api/accounts", { name, password, role }); },
    updateAccount(id, patch) { return req("PATCH", "api/accounts/" + encodeURIComponent(id), patch); },

    // ── Profile ──
    async listProfiles() {
      if (this.mode === "server") return (await req("GET", "api/profiles")).profiles;
      return ST.lsGet("st-profiles", []);
    },
    async createProfile(name) {
      const list = ST.lsGet("st-profiles", []);
      if (list.some((p) => ST.sameName(p.name, name))) throw new Error(`Den Namen „${name}“ gibt es schon`);
      const id = ST.uid("p");
      list.push({ id, name });
      ST.lsSet("st-profiles", list);
      ST.lsSet("st-progress-" + id, { ...ST.emptyState(), profile: { name } });
      return { id, name };
    },
    async renameProfile(id, name) {
      if (this.mode === "server") return req("PATCH", "api/profiles/" + id, { name });
      if (ST.lsGet("st-profiles", []).some((p) => p.id !== id && ST.sameName(p.name, name))) throw new Error(`Den Namen „${name}“ gibt es schon`);
      const list = ST.lsGet("st-profiles", []).map((p) => (p.id === id ? { ...p, name } : p));
      ST.lsSet("st-profiles", list);
      const d = ST.lsGet("st-progress-" + id, {});
      ST.lsSet("st-progress-" + id, { ...d, profile: { name } });
    },
    async deleteProfile(id) {
      if (this.mode === "server") return req("DELETE", "api/profiles/" + id);
      ST.lsSet("st-profiles", ST.lsGet("st-profiles", []).filter((p) => p.id !== id));
      try { localStorage.removeItem("st-progress-" + id); } catch { /* */ }
    },

    // ── Fortschritt ──
    async loadProgress(id) {
      if (this.mode === "server") return req("GET", "api/progress/" + id);
      return ST.lsGet("st-progress-" + id);
    },
    async loadAll() {
      if (this.mode === "server") return (await req("GET", "api/progress-all")).profiles;
      return ST.lsGet("st-profiles", []).map((p) => ({ ...p, data: ST.lsGet("st-progress-" + p.id) }));
    },
    save() {
      clearTimeout(this.timer);
      setSave("Speichert …", "");
      this.timer = setTimeout(() => this.flush(), 300);
    },
    async flush() {
      clearTimeout(this.timer);
      this.timer = null;
      if (!this.profileId || !ST.state) return;
      ST.state.updatedAt = new Date().toISOString();
      const id = this.profileId;
      const data = ST.clone(ST.state);
      if (this.mode !== "server") {
        ST.lsSet("st-progress-" + id, data);
        return this.showSaved();
      }
      try {
        await req("PUT", "api/progress/" + id, data);
        this.showSaved();
      } catch {
        ST.lsSet("st-unsaved-" + id, data);
        setSave("Speichern fehlgeschlagen", "err", "Server nicht erreichbar – Änderung liegt vorerst nur im Browser-Speicher");
      }
    },

    // ── Backups (nur Server) ──
    async listBackups(id) {
      if (this.mode !== "server") return null;
      return (await req("GET", "api/backups/" + id)).backups;
    },
    async loadBackup(id, file) {
      return req("GET", `api/backups/${id}/${encodeURIComponent(file)}`);
    },

    // ── Skilltree (Editor) ──
    async loadTree() {
      if (this.mode === "server") {
        const r = await req("GET", "api/tree");
        return r.custom ? r.tree : null;
      }
      return ST.lsGet("st-tree");
    },
    async saveTree(data) {
      if (this.mode === "server") return req("PUT", "api/tree", data);
      ST.lsSet("st-tree", data);
    },
    async resetTree() {
      if (this.mode === "server") return req("DELETE", "api/tree");
      try { localStorage.removeItem("st-tree"); } catch { /* */ }
    },

    // ── Eingereichte Fragen ──
    async listSuggestions() {
      if (this.mode === "server") return (await req("GET", "api/suggestions")).suggestions;
      return ST.lsGet("st-suggestions", []);
    },
    async createSuggestion(s) {
      if (this.mode === "server") return req("POST", "api/suggestions", s);
      const item = { ...s, id: ST.uid("s"), status: "pending", createdAt: new Date().toISOString() };
      ST.lsSet("st-suggestions", [...ST.lsGet("st-suggestions", []), item]);
      return item;
    },
    async decideSuggestion(id, patch) {
      if (this.mode === "server") return req("PATCH", "api/suggestions/" + encodeURIComponent(id), patch);
      const list = ST.lsGet("st-suggestions", []);
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Vorschlag nicht gefunden");
      const next = { ...list[i], ...patch, note: patch.note || "" };
      if (patch.status === "pending") { delete next.decidedAt; delete next.decidedBy; } else next.decidedAt = new Date().toISOString();
      list[i] = next;
      ST.lsSet("st-suggestions", list);
      return next;
    },
    async deleteSuggestion(id) {
      if (this.mode === "server") return req("DELETE", "api/suggestions/" + encodeURIComponent(id));
      ST.lsSet("st-suggestions", ST.lsGet("st-suggestions", []).filter((x) => x.id !== id));
    }
  };

  ST.store = store;
  ST.setSave = setSave;
})();
