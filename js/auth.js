/*
 * Anmeldung: Login, Registrierung (Lehrling) und Einrichten des ersten Trainer-Kontos.
 * Nur mit Server (node server.js). Nach erfolgreicher Anmeldung wird die Seite neu geladen.
 * Dazu Konto-Dialoge: Passwort ändern, Konto anlegen (Trainer), Passwort zurücksetzen (Trainer).
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc } = ST;

  function showError(root, msg) {
    const e = root.querySelector(".auth-error");
    e.textContent = msg || "";
    e.hidden = !msg;
  }

  function show(setup = {}) {
    document.body.classList.add("auth-mode");
    const wrap = document.createElement("div");
    wrap.id = "auth";
    wrap.className = "auth";
    document.body.appendChild(wrap);
    let tab = setup.trainerExists === false ? "setup" : "login";
    let claim = null;   // Profil ohne Passwort: Name, für den gerade ein Passwort festgelegt wird

    const field = (name, label, type = "text", extra = "") =>
      `<label class="f">${label}<input name="${name}" type="${type}" ${extra} required></label>`;

    function draw() {
      const tabs = [["login", "Anmelden"], ["register", "Neu hier?"]];
      if (setup.trainerExists === false) tabs.push(["setup", "Trainer-Konto einrichten"]);
      let form;
      if (tab === "login" && claim) {
        form = `<p class="small">Für <b>${esc(claim)}</b> wurde noch kein Passwort festgelegt. Lege jetzt eines fest – damit meldest du dich ab sofort an.</p>
          <input type="hidden" name="name" value="${esc(claim)}">
          ${field("password", "Neues Passwort (mind. 6 Zeichen)", "password", 'autocomplete="new-password" minlength="6"')}
          ${field("password2", "Passwort wiederholen", "password", 'autocomplete="new-password" minlength="6"')}
          <button class="btn primary" type="submit">Passwort festlegen & anmelden</button>
          <button class="linkish" type="button" data-back>← Zurück</button>`;
      } else if (tab === "login") {
        form = `${field("name", "Name", "text", 'autocomplete="username" maxlength="80"')}
          ${field("password", "Passwort", "password", 'autocomplete="current-password"')}
          <button class="btn primary" type="submit">Anmelden</button>`;
      } else if (tab === "register") {
        form = `<p class="muted small">Lege dein Lehrlings-Konto an. Jeder Name kann nur einmal vergeben werden.</p>
          ${field("name", "Dein Name", "text", 'autocomplete="username" maxlength="80" minlength="2" placeholder="z. B. Vorname Nachname"')}
          ${field("password", "Passwort (mind. 6 Zeichen)", "password", 'autocomplete="new-password" minlength="6"')}
          ${field("password2", "Passwort wiederholen", "password", 'autocomplete="new-password" minlength="6"')}
          <button class="btn primary" type="submit">Konto anlegen</button>
          <p class="muted small">Trainer-Konten legt eine Ausbilder*in für dich an.</p>`;
      } else {
        form = `<p class="small">Es gibt noch kein Trainer-Konto. Das erste Trainer-Konto kann hier eingerichtet werden${setup.pinSet ? " – dafür ist die bisherige <b>Trainer-PIN</b> nötig" : ""}. Weitere Konten legst du danach im Profil-Menü an.</p>
          ${field("name", "Name", "text", 'autocomplete="username" maxlength="80" minlength="2"')}
          ${field("password", "Passwort (mind. 6 Zeichen)", "password", 'autocomplete="new-password" minlength="6"')}
          ${field("password2", "Passwort wiederholen", "password", 'autocomplete="new-password" minlength="6"')}
          ${setup.pinSet ? field("pin", "Bisherige Trainer-PIN", "password", 'autocomplete="off"') : ""}
          <button class="btn primary" type="submit">Trainer-Konto einrichten</button>`;
      }
      wrap.innerHTML = `<div class="auth-card">
          <div class="auth-brand"><div class="brand-mark">★</div><div><h1>Skilltree</h1><p class="muted small">Applikationsentwicklung · Lj 1–4</p></div></div>
          <nav class="tabs">${tabs.map(([k, l]) => `<button type="button" class="tab ${tab === k ? "active" : ""}" data-tab="${k}">${l}</button>`).join("")}</nav>
          <form class="form auth-form" novalidate>${form}<div class="auth-error err small" hidden></div></form>
        </div>`;
      wrap.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; claim = null; draw(); }));
      const back = wrap.querySelector("[data-back]");
      if (back) back.addEventListener("click", () => { claim = null; draw(); });
      const f = wrap.querySelector("form");
      f.addEventListener("submit", (e) => { e.preventDefault(); submit(f); });
      const first = f.querySelector("input:not([type=hidden])");
      if (first) first.focus();
    }

    async function submit(f) {
      const el = f.elements, v = (k) => (el[k] ? el[k].value : "");
      if (v("name").trim().length < (tab === "login" ? 1 : 2)) return showError(f, "Bitte einen Namen eingeben");
      if (!v("password")) return showError(f, "Bitte ein Passwort eingeben");
      if (el.password2 && v("password") !== v("password2")) return showError(f, "Die Passwörter stimmen nicht überein");
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        if (tab === "login") await ST.store.login(v("name"), v("password"), !!claim);
        else if (tab === "register") await ST.store.register(v("name"), v("password"));
        else await ST.store.setupTrainer(v("name"), v("password"), v("pin"));
        location.reload();
      } catch (ex) {
        btn.disabled = false;
        if (tab === "login" && !claim && /noch kein Passwort/.test(ex.message)) { claim = v("name").trim(); return draw(); }
        showError(f, ex.message);
      }
    }
    draw();
  }

  async function logout() {
    try { await ST.store.flush(); } catch { /* */ }
    try { await ST.store.logout(); } catch { /* */ }
    location.reload();
  }

  // ── Konto-Dialoge ─────────────────────────────────────
  function formDialog(title, html, onSubmit) {
    const m = ST.modal(title, `<form class="form" novalidate>${html}<div class="auth-error err small" hidden></div>
      <div class="p-actions"><button class="btn primary" type="submit">Speichern</button><button class="btn" type="button" data-cancel>Abbrechen</button></div></form>`);
    const f = m.querySelector("form");
    f.querySelector("[data-cancel]").addEventListener("click", () => m.close());
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const el = f.elements;
      if (el.password2 && el.password.value !== el.password2.value) return showError(f, "Die Passwörter stimmen nicht überein");
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      try { await onSubmit(el); m.close(); } catch (ex) { btn.disabled = false; showError(f, ex.message); }
    });
    const first = f.querySelector("input, select");
    if (first) first.focus();
    return m;
  }
  const pwFields = (label = "Neues Passwort (mind. 6 Zeichen)") => `
    <label class="f">${label}<input name="password" type="password" autocomplete="new-password" minlength="6" required></label>
    <label class="f">Passwort wiederholen<input name="password2" type="password" autocomplete="new-password" minlength="6" required></label>`;

  function changeOwnPassword() {
    formDialog("🔑 Eigenes Passwort ändern", `
      <label class="f">Bisheriges Passwort<input name="old" type="password" autocomplete="current-password" required></label>${pwFields()}`,
    async (f) => {
      await ST.store.updateAccount(ST.user.id, { oldPassword: f.old.value, password: f.password.value });
      ST.toast("🔑", "Passwort geändert");
    });
  }

  function resetPassword(p) {
    formDialog(`🔑 Passwort für „${p.name}“ festlegen`, `<p class="muted small">${esc(p.name)} meldet sich danach mit dem neuen Passwort an. Bestehende Anmeldungen dieses Kontos werden beendet.</p>${pwFields()}`,
      async (f) => {
        await ST.store.updateAccount(p.id, { password: f.password.value });
        ST.toast("🔑", `Neues Passwort für ${p.name} gespeichert`);
      });
  }

  function createAccount(onDone) {
    formDialog("＋ Konto anlegen", `
      <label class="f">Name<input name="name" maxlength="80" minlength="2" required placeholder="z. B. Vorname Nachname"></label>
      <label class="f">Rolle<select name="role"><option value="lehrling">Lehrling</option><option value="trainer">Trainer*in</option></select></label>
      ${pwFields("Anfangs-Passwort (mind. 6 Zeichen)")}
      <p class="muted small">Gib das Passwort an die Person weiter – sie kann es danach im Profil-Menü selbst ändern.</p>`,
    async (f) => {
      if (f.name.value.trim().length < 2) throw new Error("Bitte einen Namen eingeben");
      const p = await ST.store.createAccount(f.name.value, f.password.value, f.role.value);
      ST.toast("👤", `Konto „${p.name}“ angelegt (${p.role === "trainer" ? "Trainer*in" : "Lehrling"})`);
      if (onDone) await onDone(p);
    });
  }

  // Vollbild-Hinweis statt App (kein Server bzw. Ladefehler)
  function notice(title, html) {
    document.body.classList.add("auth-mode");
    const wrap = document.createElement("div");
    wrap.id = "auth";
    wrap.className = "auth";
    wrap.innerHTML = `<div class="auth-card">
        <div class="auth-brand"><div class="brand-mark">★</div><div><h1>Skilltree</h1><p class="muted small">Applikationsentwicklung · Lj 1–4</p></div></div>
        <h2 class="auth-title">${esc(title)}</h2>${html}</div>`;
    document.body.appendChild(wrap);
  }
  const offline = () => notice("Server nicht erreichbar", `<p class="small">Der Skilltree braucht den Server – dort liegen Anmeldung, Daten und die Bewertung von Quiz und Prüfungen.</p>
    <p class="small">Starte ihn im Projektordner mit <code>node server.js</code> (oder <code>start.bat</code>) und öffne dann <a href="http://localhost:8080">http://localhost:8080</a>.</p>`);
  const fatal = (msg) => notice("Fehler beim Laden", `<p class="small err">${esc(msg)}</p><p class="small"><button class="btn" onclick="location.reload()">Neu laden</button></p>`);

  ST.auth = { show, logout, changeOwnPassword, resetPassword, createAccount, offline, fatal };
})();
