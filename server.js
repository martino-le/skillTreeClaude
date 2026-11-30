// Lokaler Server ohne Abhängigkeiten.
// Liefert die Website aus und speichert alles als JSON im Ordner ./data:
//   data/profiles/<id>.json   – Fortschritt je Profil (Lehrling oder Trainer)
//   data/accounts.json        – Zugangsdaten: Rolle + Passwort-Hash je Profil
//   data/tree.json            – angepasster Skilltree aus dem Editor (optional)
//   data/backups/<id>/…json   – automatische Sicherungen (die letzten MAX_BACKUPS)
//   data/suggestions.json     – eingereichte Fragen der Lehrlinge (offen/freigegeben/nicht übernommen)
//   data/config.json          – Schlüssel für Sitzungen, alte Trainer-PIN (als Hash)
//
// Anmeldung: Name + Passwort → Sitzungs-Cookie (HttpOnly, signiert, 30 Tage).
// Rollen: „lehrling“ sieht und ändert nur das eigene Profil; „trainer“ sieht alle
// Profile, die Trainer-Übersicht, prüft eingereichte Fragen und darf den Skilltree bearbeiten.
//
// Start:  node server.js        (optional: PORT=3000 node server.js, TRAINER_PIN=1234 node server.js)
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// Optionale Startparameter: --port 3000  --data <Ordner>  (z. B. für einen Testbetrieb mit Kopie der Daten)
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const ROOT = __dirname;
const DATA = arg("--data") ? path.resolve(arg("--data")) : path.join(ROOT, "data");
const PROFILES = path.join(DATA, "profiles");
const BACKUPS = path.join(DATA, "backups");
const TREE_FILE = path.join(DATA, "tree.json");
const LEGACY_FILE = path.join(ROOT, "progress.json");
const SUGG_FILE = path.join(DATA, "suggestions.json");
const CONFIG_FILE = path.join(DATA, "config.json");
const ACCOUNTS_FILE = path.join(DATA, "accounts.json");
const MAX_SUGGESTIONS = 5000;
const PORT = Number(arg("--port") || process.env.PORT) || 8080;
const HOST = "127.0.0.1";
const MAX_BACKUPS = 30;                 // Anzahl Sicherungen je Profil
const BACKUP_INTERVAL_MS = 2 * 60e3;    // höchstens eine Sicherung alle 2 Minuten
const SESSION_DAYS = 30;
const COOKIE = "st_session";
const ROLES = ["lehrling", "trainer"];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};
const STATIC_RE = /^\/(index\.html|[\w-]+\.(?:js|css)|js\/[\w-]+\.js)$/;
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const FILE_RE = /^[\w.-]+\.json$/;

// ── Hilfsfunktionen ──────────────────────────────────────
fs.mkdirSync(PROFILES, { recursive: true });
fs.mkdirSync(BACKUPS, { recursive: true });

const profileFile = (id) => path.join(PROFILES, id + ".json");
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, file);
}
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-");
function stampToMs(f) {
  const m = String(f).match(/^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z\.json$/);
  return m ? Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`) : 0;
}

function backup(id, file, force = false) {
  if (!fs.existsSync(file)) return;
  const dir = path.join(BACKUPS, id);
  fs.mkdirSync(dir, { recursive: true });
  // Zeitpunkt der letzten Sicherung aus dem Dateinamen (mtime ist beim Kopieren die des Originals)
  const stamped = fs.readdirSync(dir).map(stampToMs).filter(Boolean).sort((a, b) => a - b);
  const last = stamped[stamped.length - 1];
  if (!force && last && Date.now() - last < BACKUP_INTERVAL_MS) return;
  fs.copyFileSync(file, path.join(dir, stamp() + ".json"));
  const all = fs.readdirSync(dir).filter((f) => stampToMs(f)).sort();
  while (all.length > MAX_BACKUPS) fs.unlinkSync(path.join(dir, all.shift()));
}

function slug(name) {
  const base = String(name).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "profil";
  let id = base, i = 2;
  while (fs.existsSync(profileFile(id))) id = `${base}-${i++}`;
  return id;
}

// Namen vergleichen: ohne Groß-/Kleinschreibung und doppelte Leerzeichen
const normName = (n) => String(n || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
const cleanName = (n) => String(n || "").trim().replace(/\s+/g, " ").slice(0, 80);

function listProfiles() {
  const acc = readAccounts();
  return fs.readdirSync(PROFILES).filter((f) => f.endsWith(".json")).map((f) => {
    const id = f.slice(0, -5);
    const a = acc[id] || {};
    const base = { id, role: a.role || "lehrling", hasPassword: !!a.hash };
    try {
      const d = readJson(profileFile(id));
      return { ...base, name: (d.profile && d.profile.name) || id, updatedAt: d.updatedAt || null };
    } catch {
      return { ...base, name: id, updatedAt: null };
    }
  }).sort((a, b) => a.name.localeCompare(b.name, "de"));
}
const findByName = (name) => listProfiles().find((p) => normName(p.name) === normName(name)) || null;
const nameTaken = (name, exceptId) => listProfiles().some((p) => p.id !== exceptId && normName(p.name) === normName(name));

// Einmalige Übernahme der alten progress.json als erstes Profil
if (fs.existsSync(LEGACY_FILE) && fs.readdirSync(PROFILES).length === 0) {
  const d = readJson(LEGACY_FILE);
  d.profile = { name: "Mein Profil" };
  writeJson(profileFile("mein-profil"), d);
  fs.mkdirSync(path.join(BACKUPS, "mein-profil"), { recursive: true });
  fs.renameSync(LEGACY_FILE, path.join(BACKUPS, "mein-profil", "legacy-progress.json"));
  console.log("Alte progress.json wurde in das Profil „Mein Profil“ übernommen.");
}

// ── Konfiguration, alte Trainer-PIN ──────────────────────
// Die PIN aus der Zeit vor den Benutzerkonten (data/config.json oder TRAINER_PIN) wird nur noch
// gebraucht, um das erste Trainer-Konto einzurichten.
const readConfig = () => { try { return readJson(CONFIG_FILE); } catch { return {}; } };
const hashSecret = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString("hex");
const eqBuf = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
const pinIsSet = () => !!process.env.TRAINER_PIN || !!readConfig().trainerPin;
function checkPin(pin) {
  if (typeof pin !== "string" || !pin) return false;
  if (process.env.TRAINER_PIN) return eqBuf(Buffer.from(pin), Buffer.from(process.env.TRAINER_PIN));
  const c = readConfig().trainerPin;
  if (!c || !c.salt || !c.hash) return false;
  return eqBuf(Buffer.from(hashSecret(pin, c.salt), "hex"), Buffer.from(c.hash, "hex"));
}
function sessionSecret() {
  const c = readConfig();
  if (c.sessionSecret) return c.sessionSecret;
  const secret = crypto.randomBytes(32).toString("hex");
  writeJson(CONFIG_FILE, { ...c, sessionSecret: secret });
  return secret;
}

// ── Konten ───────────────────────────────────────────────
// accounts.json: { accounts: { <profilId>: { role, salt, hash, pwv, createdAt } } }
// pwv (Passwort-Version) steigt bei jeder Passwortänderung → alte Sitzungen werden ungültig.
const PW_MIN = 6;
function readAccounts() { try { return readJson(ACCOUNTS_FILE).accounts || {}; } catch { return {}; } }
const writeAccounts = (acc) => writeJson(ACCOUNTS_FILE, { accounts: acc });
const trainerExists = () => Object.values(readAccounts()).some((a) => a.role === "trainer" && a.hash);
function pwError(pw) {
  if (typeof pw !== "string" || pw.length < PW_MIN) return `Das Passwort braucht mindestens ${PW_MIN} Zeichen`;
  if (pw.length > 200) return "Das Passwort ist zu lang";
  return null;
}
function setPassword(id, pw, role) {
  const acc = readAccounts();
  const cur = acc[id] || {};
  const salt = crypto.randomBytes(16).toString("hex");
  acc[id] = { role: role || cur.role || "lehrling", salt, hash: hashSecret(pw, salt), pwv: (cur.pwv || 0) + 1, createdAt: cur.createdAt || new Date().toISOString() };
  writeAccounts(acc);
  return acc[id];
}
function checkPassword(id, pw) {
  const a = readAccounts()[id];
  if (!a || !a.hash || typeof pw !== "string") return false;
  return eqBuf(Buffer.from(hashSecret(pw, a.salt), "hex"), Buffer.from(a.hash, "hex"));
}
function createProfile(name, role, pw) {
  const id = slug(name);
  writeJson(profileFile(id), { version: 2, profile: { name }, checked: {}, updatedAt: new Date().toISOString() });
  setPassword(id, pw, role);
  return id;
}

// ── Sitzungen (signiertes Cookie, kein Serverzustand) ─────
const b64 = (buf) => buf.toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const sign = (data) => b64(crypto.createHmac("sha256", sessionSecret()).update(data).digest());
function sessionCookie(id) {
  const a = readAccounts()[id] || {};
  const exp = Date.now() + SESSION_DAYS * 86400e3;
  const data = `${id}.${exp}.${a.pwv || 0}`;
  return `${COOKIE}=${data}.${sign(data)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`;
}
const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
function getUser(req) {
  if (req._user !== undefined) return req._user;
  req._user = null;
  const m = String(req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  const parts = m[1].split(".");
  if (parts.length !== 4) return null;
  const [id, exp, pwv, sig] = parts;
  if (!eqBuf(Buffer.from(sig), Buffer.from(sign(`${id}.${exp}.${pwv}`)))) return null;
  if (!ID_RE.test(id) || Number(exp) < Date.now() || !fs.existsSync(profileFile(id))) return null;
  const a = readAccounts()[id];
  if (!a || !a.hash || String(a.pwv || 0) !== pwv) return null;
  const p = listProfiles().find((x) => x.id === id);
  req._user = { id, name: p ? p.name : id, role: a.role || "lehrling" };
  return req._user;
}
const isTrainer = (req) => { const u = getUser(req); return !!u && u.role === "trainer"; };
const mayAccess = (req, id) => { const u = getUser(req); return !!u && (u.role === "trainer" || u.id === id); };

// Einfacher Schutz gegen Durchprobieren von Passwörtern: max. 10 Fehlversuche je 10 Minuten und Adresse
const fails = new Map();
function tooManyFails(req) {
  const k = req.socket.remoteAddress || "?";
  const e = fails.get(k);
  return !!e && e.n >= 10 && Date.now() - e.t < 10 * 60e3;
}
function noteFail(req) {
  const k = req.socket.remoteAddress || "?";
  const e = fails.get(k);
  if (!e || Date.now() - e.t > 10 * 60e3) fails.set(k, { n: 1, t: Date.now() });
  else e.n++;
}

// ── Eingereichte Fragen ──────────────────────────────────
const readSuggestions = () => { try { const d = readJson(SUGG_FILE); return Array.isArray(d.suggestions) ? d.suggestions : []; } catch { return []; } };
const writeSuggestions = (list) => writeJson(SUGG_FILE, { suggestions: list });
const NODE_RE = /^[\w.-]{1,64}$/;
const str = (v, max) => String(v ?? "").trim().slice(0, max);

// Prüft Frage, Antworten & Co. und liefert ein bereinigtes Objekt oder { error }
function cleanQuestion(b) {
  const q = str(b.q, 500);
  if (q.length < 3) return { error: "Frage fehlt oder ist zu kurz" };
  if (!Array.isArray(b.options)) return { error: "Antworten fehlen" };
  const options = b.options.map((o) => str(o, 300));
  if (options.length < 2 || options.length > 6) return { error: "2 bis 6 Antworten nötig" };
  if (options.some((o) => !o)) return { error: "Leere Antwort" };
  if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) return { error: "Antworten doppelt" };
  const answer = Number(b.answer);
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return { error: "Richtige Antwort fehlt" };
  const kind = b.kind === "exam" ? "exam" : "quiz";
  const d = [1, 2, 3].includes(Number(b.d)) ? Number(b.d) : 2;
  return { q, options, answer, kind, d };
}

// ── HTTP ─────────────────────────────────────────────────
function send(res, status, body, type = TYPES[".json"], headers = {}) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", ...headers });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
const sendWithCookie = (res, status, body, cookie) => send(res, status, body, TYPES[".json"], { "Set-Cookie": cookie });
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (c) => {
      body += c;
      if (body.length > 5_000_000) { reject(new Error("Zu groß")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); }
    });
  });
}
const NEED_LOGIN = { error: "Bitte anmelden" };
const ONLY_TRAINER = { error: "Nur für Trainer*innen" };
const publicUser = (id) => { const p = listProfiles().find((x) => x.id === id); return p ? { id, name: p.name, role: p.role } : null; };

async function api(req, res, p) {
  const m = req.method;
  let r;

  // ── Anmeldung ──
  if (p === "/api/session" && m === "GET") {
    return send(res, 200, { user: getUser(req), setup: { trainerExists: trainerExists(), pinSet: pinIsSet() } });
  }

  if (p === "/api/login" && m === "POST") {
    if (tooManyFails(req)) return send(res, 429, { error: "Zu viele Fehlversuche – bitte in einigen Minuten erneut versuchen" });
    const { name, password, claim } = await readBody(req);
    const prof = findByName(name);
    if (!prof) { noteFail(req); return send(res, 401, { error: "Name oder Passwort falsch" }); }
    if (!prof.hasPassword) {
      // Profil aus der Zeit vor den Konten: Passwort wird beim ersten Anmelden festgelegt
      if (prof.role === "trainer") return send(res, 403, { error: "Für dieses Trainer-Konto fehlt ein Passwort" });
      if (!claim) return send(res, 409, { needsPassword: true, error: "Für dieses Profil wurde noch kein Passwort festgelegt" });
      const err = pwError(password);
      if (err) return send(res, 400, { error: err });
      setPassword(prof.id, password, "lehrling");
      return sendWithCookie(res, 200, { user: publicUser(prof.id), created: true }, sessionCookie(prof.id));
    }
    if (!checkPassword(prof.id, password)) { noteFail(req); return send(res, 401, { error: "Name oder Passwort falsch" }); }
    return sendWithCookie(res, 200, { user: publicUser(prof.id) }, sessionCookie(prof.id));
  }

  if (p === "/api/logout" && m === "POST") return sendWithCookie(res, 200, { ok: true }, clearCookie());

  // Lehrling registriert sich selbst
  if (p === "/api/register" && m === "POST") {
    const { name, password } = await readBody(req);
    const clean = cleanName(name);
    if (clean.length < 2) return send(res, 400, { error: "Bitte einen Namen mit mindestens 2 Zeichen eingeben" });
    if (nameTaken(clean)) return send(res, 409, { error: `Den Namen „${clean}“ gibt es schon – bitte einen anderen wählen (z. B. mit Nachnamen)` });
    const err = pwError(password);
    if (err) return send(res, 400, { error: err });
    const id = createProfile(clean, "lehrling", password);
    return sendWithCookie(res, 201, { user: publicUser(id) }, sessionCookie(id));
  }

  // Erstes Trainer-Konto einrichten (nur solange es keines gibt; mit alter Trainer-PIN, falls festgelegt)
  if (p === "/api/setup-trainer" && m === "POST") {
    if (trainerExists()) return send(res, 409, { error: "Es gibt bereits ein Trainer-Konto – bitte dort anmelden" });
    const { name, password, pin } = await readBody(req);
    if (pinIsSet() && !checkPin(String(pin || ""))) { noteFail(req); return send(res, 403, { error: "Trainer-PIN falsch" }); }
    const clean = cleanName(name);
    if (clean.length < 2) return send(res, 400, { error: "Bitte einen Namen mit mindestens 2 Zeichen eingeben" });
    if (nameTaken(clean)) return send(res, 409, { error: `Den Namen „${clean}“ gibt es schon – bitte einen anderen wählen` });
    const err = pwError(password);
    if (err) return send(res, 400, { error: err });
    const id = createProfile(clean, "trainer", password);
    return sendWithCookie(res, 201, { user: publicUser(id) }, sessionCookie(id));
  }

  // Ab hier nur mit Anmeldung
  const user = getUser(req);
  if (!user) return send(res, 401, NEED_LOGIN);

  // ── Konten verwalten ──
  if (p === "/api/accounts" && m === "POST") {
    if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
    const { name, password, role } = await readBody(req);
    const clean = cleanName(name);
    if (clean.length < 2) return send(res, 400, { error: "Bitte einen Namen mit mindestens 2 Zeichen eingeben" });
    if (nameTaken(clean)) return send(res, 409, { error: `Den Namen „${clean}“ gibt es schon` });
    const err = pwError(password);
    if (err) return send(res, 400, { error: err });
    const id = createProfile(clean, ROLES.includes(role) ? role : "lehrling", password);
    return send(res, 201, publicUser(id));
  }

  if ((r = p.match(/^\/api\/accounts\/([^/]+)$/)) && m === "PATCH") {
    const id = r[1];
    if (!ID_RE.test(id) || !fs.existsSync(profileFile(id))) return send(res, 404, { error: "Profil nicht gefunden" });
    const b = await readBody(req);
    const self = id === user.id;
    if (!self && !isTrainer(req)) return send(res, 403, ONLY_TRAINER);
    if (b.role !== undefined) {
      if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
      if (!ROLES.includes(b.role)) return send(res, 400, { error: "Ungültige Rolle" });
      if (self && b.role !== "trainer") return send(res, 400, { error: "Die eigene Trainer-Rolle kann man sich nicht selbst entziehen" });
      const acc = readAccounts();
      acc[id] = { ...(acc[id] || { pwv: 0 }), role: b.role };
      writeAccounts(acc);
    }
    if (b.password !== undefined) {
      // Eigenes Passwort: altes Passwort nötig (außer es gibt noch keines); fremdes: nur Trainer
      if (self && readAccounts()[id] && readAccounts()[id].hash && !checkPassword(id, b.oldPassword)) return send(res, 403, { error: "Bisheriges Passwort falsch" });
      const err = pwError(b.password);
      if (err) return send(res, 400, { error: err });
      setPassword(id, b.password);
      if (self) return sendWithCookie(res, 200, { ok: true }, sessionCookie(id));
    }
    return send(res, 200, { ok: true, user: publicUser(id) });
  }

  // ── Profile ──
  if (p === "/api/profiles" && m === "GET") {
    const all = listProfiles();
    return send(res, 200, { profiles: user.role === "trainer" ? all : all.filter((x) => x.id === user.id) });
  }

  if ((r = p.match(/^\/api\/profiles\/([^/]+)$/))) {
    const id = r[1];
    if (!ID_RE.test(id) || !fs.existsSync(profileFile(id))) return send(res, 404, { error: "Profil nicht gefunden" });
    if (m === "PATCH") {
      if (!mayAccess(req, id)) return send(res, 403, { error: "Kein Zugriff auf dieses Profil" });
      const { name } = await readBody(req);
      const clean = cleanName(name);
      if (clean.length < 2) return send(res, 400, { error: "Bitte einen Namen mit mindestens 2 Zeichen eingeben" });
      if (nameTaken(clean, id)) return send(res, 409, { error: `Den Namen „${clean}“ gibt es schon` });
      const d = readJson(profileFile(id));
      d.profile = { ...(d.profile || {}), name: clean };
      writeJson(profileFile(id), d);
      return send(res, 200, { id, name: clean });
    }
    if (m === "DELETE") {
      if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
      if (id === user.id) return send(res, 400, { error: "Das eigene Konto kann man nicht löschen" });
      backup(id, profileFile(id), true);
      fs.unlinkSync(profileFile(id));
      const acc = readAccounts();
      delete acc[id];
      writeAccounts(acc);
      return send(res, 200, { ok: true });
    }
  }

  if (p === "/api/progress-all" && m === "GET") {
    if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
    const all = listProfiles().filter((x) => x.role === "lehrling").map(({ id, name }) => {
      try { return { id, name, data: readJson(profileFile(id)) }; } catch { return { id, name, data: null }; }
    });
    return send(res, 200, { profiles: all });
  }

  if ((r = p.match(/^\/api\/progress\/([^/]+)$/))) {
    const id = r[1];
    if (!ID_RE.test(id)) return send(res, 400, { error: "Ungültige ID" });
    if (!mayAccess(req, id)) return send(res, 403, { error: "Kein Zugriff auf dieses Profil" });
    const file = profileFile(id);
    if (!fs.existsSync(file)) return send(res, 404, { error: "Profil nicht gefunden" });
    if (m === "GET") return send(res, 200, fs.readFileSync(file, "utf8"));
    if (m === "PUT") {
      const json = await readBody(req);
      if (typeof json !== "object" || json === null || typeof json.checked !== "object") {
        return send(res, 400, { error: "Ungültiges Format" });
      }
      // Der Name wird nur über PATCH /api/profiles geändert (Eindeutigkeit)
      let name = id;
      try { name = readJson(file).profile.name || id; } catch { /* */ }
      json.profile = { ...(json.profile || {}), name };
      backup(id, file);
      json.savedAt = new Date().toISOString();
      writeJson(file, json);
      return send(res, 200, { ok: true, savedAt: json.savedAt });
    }
  }

  if ((r = p.match(/^\/api\/backups\/([^/]+)$/)) && m === "GET") {
    const id = r[1];
    if (!ID_RE.test(id) && id !== "_tree") return send(res, 400, { error: "Ungültige ID" });
    if (id === "_tree" ? !isTrainer(req) : !mayAccess(req, id)) return send(res, 403, { error: "Kein Zugriff" });
    const dir = path.join(BACKUPS, id);
    const list = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => FILE_RE.test(f)).map((f) => {
      const st = fs.statSync(path.join(dir, f));
      let checked = null;
      try { checked = Object.keys(readJson(path.join(dir, f)).checked || {}).length; } catch { /* */ }
      // Zeitpunkt der Sicherung = Zeitstempel im Dateinamen, sonst Änderungsdatum
      const ms = stampToMs(f) || st.mtimeMs;
      return { file: f, savedAt: new Date(ms).toISOString(), size: st.size, checked };
    }).sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1)) : [];
    return send(res, 200, { backups: list });
  }

  if ((r = p.match(/^\/api\/backups\/([^/]+)\/([^/]+)$/)) && m === "GET") {
    const [, id, f] = r;
    if ((!ID_RE.test(id) && id !== "_tree") || !FILE_RE.test(f)) return send(res, 400, { error: "Ungültig" });
    if (id === "_tree" ? !isTrainer(req) : !mayAccess(req, id)) return send(res, 403, { error: "Kein Zugriff" });
    const file = path.join(BACKUPS, id, f);
    if (!fs.existsSync(file)) return send(res, 404, { error: "Nicht gefunden" });
    return send(res, 200, fs.readFileSync(file, "utf8"));
  }

  if (p === "/api/tree") {
    if (m === "GET") {
      if (!fs.existsSync(TREE_FILE)) return send(res, 200, { custom: false });
      return send(res, 200, { custom: true, tree: readJson(TREE_FILE) });
    }
    if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
    if (m === "PUT") {
      const tree = await readBody(req);
      if (!tree || !Array.isArray(tree.nodes) || !Array.isArray(tree.tracks)) return send(res, 400, { error: "Ungültiger Skilltree" });
      backup("_tree", TREE_FILE, true);
      writeJson(TREE_FILE, tree);
      return send(res, 200, { ok: true });
    }
    if (m === "DELETE") {
      backup("_tree", TREE_FILE, true);
      if (fs.existsSync(TREE_FILE)) fs.unlinkSync(TREE_FILE);
      return send(res, 200, { ok: true });
    }
  }

  // ── Eingereichte Fragen ──
  if (p === "/api/suggestions") {
    if (m === "GET") {
      const list = readSuggestions();
      return send(res, 200, { suggestions: user.role === "trainer" ? list : list.filter((s) => s.author && s.author.id === user.id) });
    }
    if (m === "POST") {
      const b = await readBody(req);
      const nodeId = str(b.nodeId, 64);
      if (!NODE_RE.test(nodeId)) return send(res, 400, { error: "Ungültiger Skill" });
      const qc = cleanQuestion(b);
      if (qc.error) return send(res, 400, { error: qc.error });
      const list = readSuggestions();
      if (list.length >= MAX_SUGGESTIONS) return send(res, 507, { error: "Zu viele Einreichungen gespeichert" });
      const item = {
        id: "s" + Date.now().toString(36) + crypto.randomBytes(3).toString("hex"),
        nodeId, ...qc,
        comment: str(b.comment, 500),
        author: { id: user.id, name: user.name },
        status: "pending",
        createdAt: new Date().toISOString()
      };
      list.push(item);
      writeSuggestions(list);
      return send(res, 201, item);
    }
  }

  if ((r = p.match(/^\/api\/suggestions\/([\w-]{1,40})$/))) {
    const list = readSuggestions();
    const i = list.findIndex((x) => x.id === r[1]);
    if (i < 0) return send(res, 404, { error: "Einreichung nicht gefunden" });
    const cur = list[i];
    // Entscheiden (freigeben/nicht übernehmen/zurück auf offen) – nur Trainer
    if (m === "PATCH") {
      if (!isTrainer(req)) return send(res, 403, ONLY_TRAINER);
      const b = await readBody(req);
      if (!["pending", "accepted", "rejected"].includes(b.status)) return send(res, 400, { error: "Ungültiger Status" });
      let next = { ...cur };
      // Trainer darf die Frage vor dem Freigeben überarbeiten
      if (b.q !== undefined) {
        const qc = cleanQuestion({ ...cur, ...b });
        if (qc.error) return send(res, 400, { error: qc.error });
        next = { ...next, ...qc };
      }
      next.status = b.status;
      next.note = str(b.note, 500);
      if (b.status === "pending") { delete next.decidedAt; delete next.decidedBy; }
      else { next.decidedAt = new Date().toISOString(); next.decidedBy = user.name; }
      list[i] = next;
      writeSuggestions(list);
      return send(res, 200, next);
    }
    // Löschen – Trainer immer, Verfasser*in nur solange offen
    if (m === "DELETE") {
      if (!isTrainer(req) && !(cur.status === "pending" && cur.author && cur.author.id === user.id)) {
        return send(res, 403, { error: "Nur eigene Fragen, die noch in Prüfung sind, können zurückgezogen werden" });
      }
      list.splice(i, 1);
      writeSuggestions(list);
      return send(res, 200, { ok: true });
    }
  }

  return send(res, 404, { error: "Unbekannter Endpunkt" });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = decodeURIComponent(url.pathname);
  try {
    if (p.startsWith("/api/")) return await api(req, res, p);
    const file = p === "/" ? "/index.html" : p;
    if (req.method !== "GET" || !STATIC_RE.test(file)) return send(res, 404, "Not found", "text/plain");
    fs.readFile(path.join(ROOT, file), (err, data) => {
      if (err) return send(res, 404, "Not found", "text/plain");
      send(res, 200, data, TYPES[path.extname(file)] || "application/octet-stream");
    });
  } catch (e) {
    send(res, 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Skilltree läuft auf http://localhost:${PORT}`);
  console.log(`Daten werden gespeichert in: ${DATA}`);
  if (!trainerExists()) console.log("Noch kein Trainer-Konto: beim ersten Öffnen „Trainer-Konto einrichten“ wählen.");
});
