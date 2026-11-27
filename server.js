// Lokaler Server ohne Abhängigkeiten.
// Liefert die Website aus und speichert alles als JSON im Ordner ./data:
//   data/profiles/<id>.json   – Fortschritt je Lehrling (Profil)
//   data/tree.json            – angepasster Skilltree aus dem Editor (optional)
//   data/backups/<id>/…json   – automatische Sicherungen (die letzten MAX_BACKUPS)
//
// Start:  node server.js        (optional: PORT=3000 node server.js)
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const DATA = path.join(ROOT, "data");
const PROFILES = path.join(DATA, "profiles");
const BACKUPS = path.join(DATA, "backups");
const TREE_FILE = path.join(DATA, "tree.json");
const LEGACY_FILE = path.join(ROOT, "progress.json");
const PORT = Number(process.env.PORT) || 8080;
const HOST = "127.0.0.1";
const MAX_BACKUPS = 30;                 // Anzahl Sicherungen je Profil
const BACKUP_INTERVAL_MS = 2 * 60e3;    // höchstens eine Sicherung alle 2 Minuten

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

function listProfiles() {
  return fs.readdirSync(PROFILES).filter((f) => f.endsWith(".json")).map((f) => {
    const id = f.slice(0, -5);
    try {
      const d = readJson(profileFile(id));
      return { id, name: (d.profile && d.profile.name) || id, updatedAt: d.updatedAt || null };
    } catch {
      return { id, name: id, updatedAt: null };
    }
  }).sort((a, b) => a.name.localeCompare(b.name, "de"));
}

// Einmalige Übernahme der alten progress.json als erstes Profil
if (fs.existsSync(LEGACY_FILE) && listProfiles().length === 0) {
  const d = readJson(LEGACY_FILE);
  d.profile = { name: "Mein Profil" };
  writeJson(profileFile("mein-profil"), d);
  fs.mkdirSync(path.join(BACKUPS, "mein-profil"), { recursive: true });
  fs.renameSync(LEGACY_FILE, path.join(BACKUPS, "mein-profil", "legacy-progress.json"));
  console.log("Alte progress.json wurde in das Profil „Mein Profil“ übernommen.");
}

// ── HTTP ─────────────────────────────────────────────────
function send(res, status, body, type = TYPES[".json"]) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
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

async function api(req, res, p) {
  const m = req.method;
  let r;

  if (p === "/api/profiles") {
    if (m === "GET") return send(res, 200, { profiles: listProfiles() });
    if (m === "POST") {
      const { name } = await readBody(req);
      const clean = String(name || "").trim().slice(0, 80);
      if (!clean) return send(res, 400, { error: "Name fehlt" });
      const id = slug(clean);
      writeJson(profileFile(id), { version: 2, profile: { name: clean }, checked: {}, updatedAt: new Date().toISOString() });
      return send(res, 201, { id, name: clean });
    }
  }

  if ((r = p.match(/^\/api\/profiles\/([^/]+)$/))) {
    const id = r[1];
    if (!ID_RE.test(id) || !fs.existsSync(profileFile(id))) return send(res, 404, { error: "Profil nicht gefunden" });
    if (m === "PATCH") {
      const { name } = await readBody(req);
      const clean = String(name || "").trim().slice(0, 80);
      if (!clean) return send(res, 400, { error: "Name fehlt" });
      const d = readJson(profileFile(id));
      d.profile = { ...(d.profile || {}), name: clean };
      writeJson(profileFile(id), d);
      return send(res, 200, { id, name: clean });
    }
    if (m === "DELETE") {
      backup(id, profileFile(id), true);
      fs.unlinkSync(profileFile(id));
      return send(res, 200, { ok: true });
    }
  }

  if (p === "/api/progress-all" && m === "GET") {
    const all = listProfiles().map(({ id, name }) => {
      try { return { id, name, data: readJson(profileFile(id)) }; } catch { return { id, name, data: null }; }
    });
    return send(res, 200, { profiles: all });
  }

  if ((r = p.match(/^\/api\/progress\/([^/]+)$/))) {
    const id = r[1];
    if (!ID_RE.test(id)) return send(res, 400, { error: "Ungültige ID" });
    const file = profileFile(id);
    if (m === "GET") {
      if (!fs.existsSync(file)) return send(res, 404, { error: "Profil nicht gefunden" });
      return send(res, 200, fs.readFileSync(file, "utf8"));
    }
    if (m === "PUT") {
      const json = await readBody(req);
      if (typeof json !== "object" || json === null || typeof json.checked !== "object") {
        return send(res, 400, { error: "Ungültiges Format" });
      }
      backup(id, file);
      json.savedAt = new Date().toISOString();
      writeJson(file, json);
      return send(res, 200, { ok: true, savedAt: json.savedAt });
    }
  }

  if ((r = p.match(/^\/api\/backups\/([^/]+)$/)) && m === "GET") {
    const id = r[1];
    if (!ID_RE.test(id) && id !== "_tree") return send(res, 400, { error: "Ungültige ID" });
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
    const file = path.join(BACKUPS, id, f);
    if (!fs.existsSync(file)) return send(res, 404, { error: "Nicht gefunden" });
    return send(res, 200, fs.readFileSync(file, "utf8"));
  }

  if (p === "/api/tree") {
    if (m === "GET") {
      if (!fs.existsSync(TREE_FILE)) return send(res, 200, { custom: false });
      return send(res, 200, { custom: true, tree: readJson(TREE_FILE) });
    }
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
});
