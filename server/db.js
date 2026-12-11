/*
 * Datenbank (SQLite über das eingebaute node:sqlite, ab Node 22.13 ohne Flag).
 *
 * Tabellen
 *   meta            – Schlüssel/Wert: Sitzungsschlüssel, alte Trainer-PIN, globale Einstellungen, Baum-Titel
 *   users           – Konten: Name (eindeutig), Rolle, Passwort-Hash, persönliche Ansicht-Einstellungen
 *   tracks, skills, skill_prereqs, requirements, questions – der Skilltree (inkl. Lösungen der Fragen)
 *   checks, notes   – Fortschritt je Konto (Anforderung abgehakt, Notizen & Nachweis-Links)
 *   seen            – „angeschaut“: Anforderung oder ganzer Skill gelesen/angeschaut, aber noch nicht erledigt
 *   practice        – Übungsmodus: je Konto und Frage, wie oft richtig/falsch, wie zuletzt und in welchem
 *                     Lernblock (box 1–5; richtig → ein Block weiter, falsch → zurück in Block 1, Block 5 = fertig)
 *   practiced       – „🎯 Geübt“: Skill, dessen Übungsfragen einmal alle richtig beantwortet waren (bleibt dauerhaft)
 *   quiz_results, quiz_attempts – bestandene Quizzes und alle Versuche (vom Server bewertet)
 *   exam_attempts   – Semesterprüfungen (laufend/abgeschlossen, vom Server bewertet)
 *   suggestions     – eingereichte Fragen
 *
 * Abgehakte Anforderungen werden nie gelöscht, wenn eine Anforderung aus dem Baum verschwindet –
 * sie bleiben stehen und gelten wieder, sobald es die Anforderung wieder gibt.
 */
"use strict";
// Hinweis „SQLite is an experimental feature“ von Node unterdrücken (nur diesen)
const origEmit = process.emitWarning;
process.emitWarning = function (w, ...rest) {
  if (String(w && w.message ? w.message : w).includes("SQLite")) return;
  return origEmit.call(process, w, ...rest);
};
const { DatabaseSync } = require("node:sqlite");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { loadDefaultTree } = require("./defaults");
const Shared = require("../js/shared.js");
const { qCols, rowToQuestion } = require("./question-row");
const Sync = require("./sync");

const SCHEMA_VERSION = 1;
const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_norm TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'lehrling' CHECK (role IN ('lehrling', 'trainer')),
  pw_salt TEXT, pw_hash TEXT,
  pwv INTEGER NOT NULL DEFAULT 0,
  settings TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tracks (id TEXT PRIMARY KEY, pos INTEGER NOT NULL, name TEXT NOT NULL, icon TEXT, color TEXT);
CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY, pos INTEGER NOT NULL, track TEXT NOT NULL, year INTEGER NOT NULL,
  title TEXT NOT NULL, descr TEXT NOT NULL DEFAULT '', requires_all INTEGER NOT NULL DEFAULT 0,
  extra TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS skill_prereqs (skill_id TEXT NOT NULL, prereq_id TEXT NOT NULL, pos INTEGER NOT NULL, PRIMARY KEY (skill_id, prereq_id));
CREATE TABLE IF NOT EXISTS requirements (
  id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, k TEXT NOT NULL, pos INTEGER NOT NULL,
  t TEXT NOT NULL, lj INTEGER, wo TEXT, wann TEXT, wer TEXT, extra TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('quiz', 'exam')),
  pos INTEGER NOT NULL, q TEXT NOT NULL, options TEXT NOT NULL, answer INTEGER NOT NULL, d INTEGER, sid TEXT,
  type TEXT NOT NULL DEFAULT 'single', answers TEXT
);
CREATE INDEX IF NOT EXISTS questions_skill ON questions (skill_id, kind, pos);
CREATE TABLE IF NOT EXISTS checks (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  req_id TEXT NOT NULL, checked_at TEXT NOT NULL, PRIMARY KEY (user_id, req_id)
);
CREATE TABLE IF NOT EXISTS seen (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  item_id TEXT NOT NULL, seen_at TEXT NOT NULL, PRIMARY KEY (user_id, item_id)
);
CREATE TABLE IF NOT EXISTS practice (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  question_id TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, ok INTEGER NOT NULL DEFAULT 0,
  last_ok INTEGER NOT NULL DEFAULT 0, last_at TEXT NOT NULL, box INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, question_id)
);
CREATE TABLE IF NOT EXISTS practiced (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL, practiced_at TEXT NOT NULL, PRIMARY KEY (user_id, skill_id)
);
CREATE TABLE IF NOT EXISTS notes (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  req_id TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', links TEXT NOT NULL DEFAULT '[]', updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, req_id)
);
CREATE TABLE IF NOT EXISTS quiz_results (
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL, passed_at TEXT NOT NULL, score INTEGER, total INTEGER, PRIMARY KEY (user_id, skill_id)
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL, correct INTEGER NOT NULL, total INTEGER NOT NULL, passed INTEGER NOT NULL, at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS exam_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  year INTEGER NOT NULL, sem INTEGER NOT NULL, level TEXT NOT NULL, gen INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('running', 'done')),
  questions TEXT NOT NULL DEFAULT '[]', answers TEXT NOT NULL DEFAULT '{}',
  correct INTEGER, total INTEGER, pct INTEGER, grade INTEGER,
  started_at TEXT NOT NULL, finished_at TEXT
);
CREATE INDEX IF NOT EXISTS exam_user ON exam_attempts (user_id, status);
CREATE TABLE IF NOT EXISTS suggestions (
  id TEXT PRIMARY KEY, skill_id TEXT NOT NULL, kind TEXT NOT NULL, q TEXT NOT NULL, options TEXT NOT NULL,
  answer INTEGER NOT NULL, d INTEGER, comment TEXT NOT NULL DEFAULT '',
  author_id TEXT, author_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected')),
  note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, decided_at TEXT, decided_by TEXT
);
`;

const now = () => new Date().toISOString();
const J = (v, fallback) => { try { return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };
const normName = (n) => String(n || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");

function open(dataDir, { log = console.log } = {}) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, "skilltree.db");
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  // Ältere Datenbanken: Spalte „box“ (Lernblock) nachrüsten – zuletzt richtige Fragen starten in Block 2
  if (!db.prepare("PRAGMA table_info(practice)").all().some((c) => c.name === "box")) {
    db.exec("ALTER TABLE practice ADD COLUMN box INTEGER NOT NULL DEFAULT 1; UPDATE practice SET box = 2 WHERE last_ok = 1;");
  }
  // Ältere Datenbanken: Fragetypen (Multiple Choice, Lückentext, Drag & Drop) nachrüsten – bisherige Fragen bleiben Single Choice
  if (!db.prepare("PRAGMA table_info(questions)").all().some((c) => c.name === "type")) {
    db.exec("ALTER TABLE questions ADD COLUMN type TEXT NOT NULL DEFAULT 'single'; ALTER TABLE questions ADD COLUMN answers TEXT;");
  }

  // Vorbereitete Abfragen werden zwischengespeichert
  const cache = new Map();
  const q = (sql) => { let s = cache.get(sql); if (!s) { s = db.prepare(sql); cache.set(sql, s); } return s; };
  const all = (sql, ...p) => q(sql).all(...p);
  const get = (sql, ...p) => q(sql).get(...p);
  const run = (sql, ...p) => q(sql).run(...p);
  let depth = 0;
  function tx(fn) {
    if (depth > 0) return fn();       // verschachtelt: äußere Transaktion gilt
    depth++;
    db.exec("BEGIN IMMEDIATE");
    try { const r = fn(); db.exec("COMMIT"); return r; }
    catch (e) { db.exec("ROLLBACK"); throw e; }
    finally { depth--; }
  }

  // ── Meta ──
  const getMeta = (k, fallback = null) => { const r = get("SELECT value FROM meta WHERE key = ?", k); return r ? J(r.value, fallback) : fallback; };
  const setMeta = (k, v) => run("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", k, JSON.stringify(v));

  // ── Benutzer ──
  const userRow = (r) => r && ({ id: r.id, name: r.name, role: r.role, hasPassword: !!r.pw_hash, pwv: r.pwv, settings: J(r.settings, {}), createdAt: r.created_at, updatedAt: r.updated_at });
  const users = {
    list: () => all("SELECT * FROM users ORDER BY name COLLATE NOCASE").map(userRow),
    get: (id) => userRow(get("SELECT * FROM users WHERE id = ?", id)),
    byName: (name) => userRow(get("SELECT * FROM users WHERE name_norm = ?", normName(name))),
    nameTaken: (name, exceptId = "") => !!get("SELECT 1 FROM users WHERE name_norm = ? AND id <> ?", normName(name), exceptId),
    secret: (id) => get("SELECT pw_salt, pw_hash, pwv FROM users WHERE id = ?", id),
    create({ id, name, role = "lehrling", salt = null, hash = null, pwv = 0, settings = {} }) {
      const base = id || slugFor(name);
      let uid = base, i = 2;
      while (get("SELECT 1 FROM users WHERE id = ?", uid)) uid = `${base}-${i++}`;
      const t = now();
      run("INSERT INTO users (id, name, name_norm, role, pw_salt, pw_hash, pwv, settings, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        uid, name, normName(name), role, salt, hash, pwv, JSON.stringify(settings), t, t);
      return uid;
    },
    rename: (id, name) => run("UPDATE users SET name = ?, name_norm = ?, updated_at = ? WHERE id = ?", name, normName(name), now(), id),
    setRole: (id, role) => run("UPDATE users SET role = ?, updated_at = ? WHERE id = ?", role, now(), id),
    setPassword: (id, salt, hash) => run("UPDATE users SET pw_salt = ?, pw_hash = ?, pwv = pwv + 1, updated_at = ? WHERE id = ?", salt, hash, now(), id),
    setSettings: (id, s) => run("UPDATE users SET settings = ?, updated_at = ? WHERE id = ?", JSON.stringify(s), now(), id),
    remove: (id) => run("DELETE FROM users WHERE id = ?", id),
    trainerExists: () => !!get("SELECT 1 FROM users WHERE role = 'trainer' AND pw_hash IS NOT NULL"),
    touch: (id) => run("UPDATE users SET updated_at = ? WHERE id = ?", now(), id)
  };

  // ── Skilltree ──
  const readTree = (opts) => readTreeFrom(db, opts);

  // Prüft einen kompletten Baum (z. B. aus dem Editor) und liefert eine Fehlermeldung oder null
  function treeError(d) {
    if (!d || !Array.isArray(d.tracks) || !Array.isArray(d.nodes) || !d.tracks.length) return "„tracks“ und „nodes“ fehlen";
    const ids = new Set(), trackIds = new Set(d.tracks.map((t) => t && t.id));
    if (d.tracks.some((t) => !t || !t.id || !String(t.name || "").trim())) return "Bereich ohne ID oder Namen";
    for (const n of d.nodes) {
      if (!n || !n.id || ids.has(n.id)) return `Skill-ID fehlt oder doppelt: ${n && n.id}`;
      ids.add(n.id);
      if (!Number.isInteger(n.year) || !Array.isArray(n.reqs)) return `Skill ${n.id}: „year“ oder „reqs“ ungültig`;
      if (!trackIds.has(n.track)) return `Skill ${n.id}: unbekannter Bereich „${n.track}“`;
      const ks = new Set();
      for (const r of n.reqs) {
        if (!r || !r.k || typeof r.t !== "string" || ks.has(r.k)) return `Skill ${n.id}: Anforderung ohne/mit doppeltem „k“ oder ohne „t“`;
        ks.add(r.k);
      }
      for (const kind of ["quiz", "exam"]) for (const x of n[kind] || []) {
        if (!x || typeof x.q !== "string" || !Array.isArray(x.options) || x.options.length < 2) return `Skill ${n.id}: ungültige Frage`;
        if (!Shared.validQ(x)) return `Skill ${n.id}: Frage „${x.q}“: ${Shared.questionError(x) || "ohne gültige richtige Antwort"}`;
      }
    }
    return null;
  }

  function writeTree(d) {
    const err = treeError(d);
    if (err) throw Object.assign(new Error(err), { status: 400 });
    tx(() => {
      // Frage-IDs erhalten: vorhandene ID, sonst gleiche Frage (Skill + Art + Text) wiederverwenden
      const byText = new Map(all("SELECT id, skill_id, kind, q FROM questions").map((r) => [`${r.skill_id}|${r.kind}|${r.q}`, r.id]));
      const usedIds = new Set();
      for (const t of ["questions", "requirements", "skill_prereqs", "skills", "tracks"]) db.exec(`DELETE FROM ${t}`);
      d.tracks.forEach((t, i) => run("INSERT INTO tracks (id, pos, name, icon, color) VALUES (?, ?, ?, ?, ?)", t.id, i, String(t.name).trim(), t.icon || "", t.color || "#8899aa"));
      const ids = new Set(d.nodes.map((n) => n.id));
      d.nodes.forEach((n, i) => {
        const { id, track, year, title, desc, prereqs, reqs, quiz, exam, requiresAll, ...rest } = n;
        run("INSERT INTO skills (id, pos, track, year, title, descr, requires_all, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          id, i, track, year, String(title || id), String(desc || ""), requiresAll ? 1 : 0, JSON.stringify(rest));
        (prereqs || []).filter((p) => ids.has(p) && p !== id).forEach((p, k) => run("INSERT OR IGNORE INTO skill_prereqs (skill_id, prereq_id, pos) VALUES (?, ?, ?)", id, p, k));
        reqs.forEach((r, k) => {
          const { k: key, t, lj, wo, wann, wer, ...extra } = r;
          run("INSERT INTO requirements (id, skill_id, k, pos, t, lj, wo, wann, wer, extra) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            `${id}.${key}`, id, key, k, t, Number.isInteger(lj) ? lj : null, wo ?? null, wann ?? null, wer ?? null, JSON.stringify(extra));
        });
        for (const kind of ["quiz", "exam"]) (n[kind] || []).forEach((x, k) => {
          let qid = x.id && !usedIds.has(x.id) ? x.id : byText.get(`${id}|${kind}|${x.q}`);
          if (!qid || usedIds.has(qid)) qid = "q_" + crypto.randomBytes(6).toString("hex");
          usedIds.add(qid);
          const [type, answer, answers] = qCols(x);
          run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, sid, type, answers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            qid, id, kind, k, x.q, JSON.stringify(x.options), answer, [1, 2, 3, 4].includes(x.d) ? x.d : (kind === "exam" ? 2 : null), x.sid || null, type, answers);
        });
      });
      setMeta("tree_title", d.title || "Skilltree");
      setMeta("tree_renames", d.renames || {});
      applyRenames(d.renames || {});
    });
  }

  // Umbenannte Skills/Anforderungen im Fortschritt nachziehen
  function applyRenames(renames) {
    for (const [from, to] of Object.entries(renames)) {
      if (!from || !to || from === to) continue;
      if (from.includes(".")) {
        for (const t of ["checks", "notes"]) run(`UPDATE OR IGNORE ${t} SET req_id = ? WHERE req_id = ?`, to, from);
        run("UPDATE OR IGNORE seen SET item_id = ? WHERE item_id = ?", to, from);
      } else {
        for (const t of ["checks", "notes"]) run(`UPDATE OR IGNORE ${t} SET req_id = ? || substr(req_id, ?) WHERE req_id LIKE ? ESCAPE '\\'`, to, from.length + 1, from.replace(/[\\%_]/g, "\\$&") + ".%");
        run("UPDATE OR IGNORE quiz_results SET skill_id = ? WHERE skill_id = ?", to, from);
        run("UPDATE OR IGNORE practiced SET skill_id = ? WHERE skill_id = ?", to, from);
        run("UPDATE OR IGNORE seen SET item_id = ? WHERE item_id = ?", to, from);
        run(`UPDATE OR IGNORE seen SET item_id = ? || substr(item_id, ?) WHERE item_id LIKE ? ESCAPE '\\'`, to, from.length + 1, from.replace(/[\\%_]/g, "\\$&") + ".%");
      }
    }
  }

  function resetTree() {
    const def = loadDefaultTree();
    writeTree(def);
    setMeta("tree_custom", false);
    setMeta(Sync.BASELINE_KEY, Sync.baselineOf(def));
    setMeta(Sync.VERSION_KEY, def.version || 1);
  }
  const treeIsCustom = () => !!getMeta("tree_custom", false);
  const markTreeCustom = () => setMeta("tree_custom", true);

  // ── Fortschritt ──
  function getState(userId) {
    const u = users.get(userId);
    if (!u) return null;
    const checked = {}, notes = {}, quiz = {}, seen = {}, practice = {}, practiced = {};
    for (const r of all("SELECT req_id, checked_at FROM checks WHERE user_id = ?", userId)) checked[r.req_id] = r.checked_at;
    for (const r of all("SELECT item_id, seen_at FROM seen WHERE user_id = ?", userId)) seen[r.item_id] = r.seen_at;
    for (const r of all("SELECT skill_id, practiced_at FROM practiced WHERE user_id = ?", userId)) practiced[r.skill_id] = r.practiced_at;
    for (const r of all("SELECT question_id, n, ok, last_ok, last_at, box FROM practice WHERE user_id = ?", userId)) practice[r.question_id] = { n: r.n, ok: r.ok, lastOk: !!r.last_ok, at: r.last_at, box: r.box };
    for (const r of all("SELECT req_id, text, links, updated_at FROM notes WHERE user_id = ?", userId)) notes[r.req_id] = { text: r.text, links: J(r.links, []), at: r.updated_at };
    for (const r of all("SELECT skill_id, passed_at, score, total FROM quiz_results WHERE user_id = ?", userId)) quiz[r.skill_id] = { passed: true, at: r.passed_at, score: r.score, total: r.total };
    const exams = all("SELECT id, year, sem, level, gen, correct, total, pct, grade, finished_at FROM exam_attempts WHERE user_id = ? AND status = 'done' ORDER BY finished_at", userId)
      .map((e) => ({ id: e.id, year: e.year, sem: e.sem, level: e.level, gen: !!e.gen, correct: e.correct, total: e.total, pct: e.pct, grade: e.grade, at: e.finished_at }));
    const s = u.settings || {};
    return {
      version: 2,
      profile: { name: u.name },
      checked, seen, notes, quiz, exams, practice, practiced,
      achievements: {},
      settings: { autoCollapse: !!s.autoCollapse, collapsed: s.collapsed && typeof s.collapsed === "object" ? s.collapsed : {} },
      updatedAt: u.updatedAt
    };
  }

  const reqExists = (id) => !!get("SELECT 1 FROM requirements WHERE id = ?", id);
  const reqsOfSkill = (skillId) => all("SELECT id FROM requirements WHERE skill_id = ?", skillId).map((r) => r.id);
  const checkedSet = (userId) => new Set(all("SELECT req_id FROM checks WHERE user_id = ?", userId).map((r) => r.req_id));

  const questionById = (id) => {
    const r = get("SELECT * FROM questions WHERE id = ?", id);
    return r && { ...rowToQuestion(r), skill: r.skill_id, kind: r.kind };
  };
  function questionsOf(skillId, kind) {
    return all("SELECT * FROM questions WHERE skill_id = ? AND kind = ? ORDER BY pos", skillId, kind).map((r) => rowToQuestion(r));
  }

  // ── Eingereichte Fragen ──
  const suggRow = (r) => r && ({
    id: r.id, nodeId: r.skill_id, kind: r.kind, q: r.q, options: J(r.options, []), answer: r.answer, d: r.d || 2,
    comment: r.comment, author: { id: r.author_id, name: r.author_name }, status: r.status, note: r.note,
    createdAt: r.created_at, ...(r.decided_at ? { decidedAt: r.decided_at, decidedBy: r.decided_by } : {})
  });

  // ── Sicherung ──
  function backup(dir, keep = 14) {
    fs.mkdirSync(dir, { recursive: true });
    const target = path.join(dir, `skilltree-${now().replace(/[:.]/g, "-")}.db`);
    db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
    const files = fs.readdirSync(dir).filter((f) => /^skilltree-.*\.db$/.test(f)).sort();
    while (files.length > keep) fs.unlinkSync(path.join(dir, files.shift()));
    return target;
  }

  // ── Ersteinrichtung ──
  const version = getMeta("schema_version", 0);
  if (version < SCHEMA_VERSION) setMeta("schema_version", SCHEMA_VERSION);
  if (!get("SELECT 1 FROM skills LIMIT 1")) {
    resetTree();
    // Alter, im Editor angepasster Baum: nur übernehmen, wenn er sich vom Standard unterscheidet
    const legacy = path.join(dataDir, "tree.json");
    const old = fs.existsSync(legacy) ? J(fs.readFileSync(legacy, "utf8"), null) : null;
    if (old && !treeError(old)) {
      const canon = (v) => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
        : v && typeof v === "object" ? `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",")}}` : JSON.stringify(v);
      const strip = (t) => canon(t.nodes.map((n) => ({ ...n, quiz: (n.quiz || []).map(({ id, ...x }) => x), exam: (n.exam || []).map(({ id, ...x }) => ({ d: 2, ...x })) })).concat(t.tracks));
      const def = readTree();
      const norm = (t) => ({ ...t, nodes: t.nodes.map((n) => ({ desc: "", resources: [], quiz: [], exam: [], prereqs: [], ...n })) });
      if (strip(norm(old)) !== strip(norm(def))) {
        tx(() => { writeTree(old); markTreeCustom(); });
        log("Angepasster Skilltree aus data/tree.json übernommen.");
      }
    }
  }
  if (!getMeta("session_secret")) setMeta("session_secret", crypto.randomBytes(32).toString("hex"));
  const imported = importLegacyJson();

  // Übernahme der JSON-Dateien aus der Zeit vor SQLite (einmalig, Dateien werden nach data/legacy-json/ verschoben)
  function importLegacyJson() {
    const P = (f) => path.join(dataDir, f);
    const profDir = P("profiles");
    const hasLegacy = fs.existsSync(profDir) || fs.existsSync(P("accounts.json")) || fs.existsSync(P("suggestions.json")) || fs.existsSync(P("config.json"));
    if (!hasLegacy) return null;
    const read = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
    const accounts = (read(P("accounts.json")) || {}).accounts || {};
    const config = read(P("config.json")) || {};
    const stats = { users: 0, checks: 0, notes: 0, quizzes: 0, exams: 0, suggestions: 0 };
    tx(() => {
      if (config.sessionSecret) setMeta("session_secret", config.sessionSecret);
      if (config.trainerPin) setMeta("trainer_pin", config.trainerPin);
      const files = fs.existsSync(profDir) ? fs.readdirSync(profDir).filter((f) => f.endsWith(".json")) : [];
      for (const f of files) {
        const id = f.slice(0, -5);
        const d = read(path.join(profDir, f));
        if (!d || users.get(id)) continue;
        const a = accounts[id] || {};
        let name = String((d.profile && d.profile.name) || id).trim().replace(/\s+/g, " ") || id;
        for (let i = 2; users.nameTaken(name); i++) name = `${(d.profile && d.profile.name) || id} (${i})`;
        const st = d.settings || {};
        users.create({ id, name, role: a.role === "trainer" ? "trainer" : "lehrling", salt: a.salt || null, hash: a.hash || null, pwv: a.pwv || 0,
          settings: { autoCollapse: !!st.autoCollapse, collapsed: st.collapsed || {} } });
        stats.users++;
        const orphan = (d.orphaned && typeof d.orphaned === "object") ? d.orphaned : {};
        for (const [rid, at] of Object.entries({ ...(orphan.checked || {}), ...(d.checked || {}) })) {
          if (!at) continue;
          run("INSERT OR IGNORE INTO checks (user_id, req_id, checked_at) VALUES (?, ?, ?)", id, rid, typeof at === "string" ? at : now());
          stats.checks++;
        }
        for (const [rid, v] of Object.entries({ ...(orphan.notes || {}), ...(d.notes || {}) })) {
          if (!v || (!v.text && !(v.links || []).length)) continue;
          run("INSERT OR IGNORE INTO notes (user_id, req_id, text, links, updated_at) VALUES (?, ?, ?, ?, ?)", id, rid, String(v.text || ""), JSON.stringify(v.links || []), v.at || now());
          stats.notes++;
        }
        for (const [sid, v] of Object.entries({ ...(orphan.quiz || {}), ...(d.quiz || {}) })) {
          if (!v || !v.passed) continue;
          run("INSERT OR IGNORE INTO quiz_results (user_id, skill_id, passed_at, score, total) VALUES (?, ?, ?, ?, ?)", id, sid, v.at || now(), v.score ?? null, v.total ?? null);
          stats.quizzes++;
        }
        for (const e of Array.isArray(d.exams) ? d.exams : []) {
          if (!e || !Number.isInteger(e.year) || !Number.isInteger(e.sem)) continue;
          run(`INSERT OR IGNORE INTO exam_attempts (id, user_id, year, sem, level, gen, status, correct, total, pct, grade, started_at, finished_at)
               VALUES (?, ?, ?, ?, ?, ?, 'done', ?, ?, ?, ?, ?, ?)`,
            String(e.id || "x" + crypto.randomBytes(4).toString("hex")), id, e.year, e.sem, String(e.level || "mix"), e.gen ? 1 : 0,
            Number(e.correct) || 0, Number(e.total) || 0, Number(e.pct) || 0, Number(e.grade) || 5, e.at || now(), e.at || now());
          stats.exams++;
        }
      }
      const sugg = (read(P("suggestions.json")) || {}).suggestions || [];
      for (const s of sugg) {
        if (!s || !s.id) continue;
        run(`INSERT OR IGNORE INTO suggestions (id, skill_id, kind, q, options, answer, d, comment, author_id, author_name, status, note, created_at, decided_at, decided_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          s.id, s.nodeId, s.kind === "exam" ? "exam" : "quiz", s.q, JSON.stringify(s.options || []), Number(s.answer) || 0, s.d || 2, s.comment || "",
          s.author && s.author.id || null, (s.author && s.author.name) || "?", ["pending", "accepted", "rejected"].includes(s.status) ? s.status : "pending",
          s.note || "", s.createdAt || now(), s.decidedAt || null, s.decidedBy || null);
        stats.suggestions++;
      }
    });
    // Alte Dateien beiseitelegen (nicht löschen)
    const dest = P("legacy-json");
    fs.mkdirSync(dest, { recursive: true });
    for (const f of ["profiles", "accounts.json", "suggestions.json", "config.json", "tree.json"]) {
      if (fs.existsSync(P(f))) fs.renameSync(P(f), path.join(dest, fs.existsSync(path.join(dest, f)) ? `${f}.${Date.now()}` : f));
    }
    log(`JSON-Daten übernommen: ${stats.users} Konten, ${stats.checks} Haken, ${stats.notes} Notizen, ${stats.quizzes} Quizzes, ${stats.exams} Prüfungen, ${stats.suggestions} eingereichte Fragen. Alte Dateien liegen in data/legacy-json/.`);
    return stats;
  }

  return {
    db, file, tx, all, get, run, getMeta, setMeta, users, normName, imported,
    readTree, writeTree, treeError, resetTree, treeIsCustom, markTreeCustom,
    getState, reqExists, reqsOfSkill, checkedSet, questionsOf, questionById, suggRow, backup,
    close: () => db.close()
  };
}

// Skilltree aus einer offenen Datenbank lesen (auch für die Werkzeuge in tools/)
function readTreeFrom(db, { withAnswers = true } = {}) {
  const all = (sql) => db.prepare(sql).all();
  const getMeta = (k, fb) => { const r = db.prepare("SELECT value FROM meta WHERE key = ?").get(k); return r ? J(r.value, fb) : fb; };
  const tracks = all("SELECT id, name, icon, color FROM tracks ORDER BY pos");
  const prereqs = new Map();
  for (const r of all("SELECT skill_id, prereq_id FROM skill_prereqs ORDER BY skill_id, pos")) (prereqs.get(r.skill_id) || prereqs.set(r.skill_id, []).get(r.skill_id)).push(r.prereq_id);
  const reqs = new Map();
  for (const r of all("SELECT * FROM requirements ORDER BY skill_id, pos")) {
    const req = { k: r.k, ...J(r.extra, {}), lj: r.lj, wo: r.wo, wann: r.wann, wer: r.wer, t: r.t };
    for (const f of ["lj", "wo", "wann", "wer"]) if (req[f] == null) delete req[f];
    (reqs.get(r.skill_id) || reqs.set(r.skill_id, []).get(r.skill_id)).push(req);
  }
  const qs = new Map();
  for (const r of all("SELECT * FROM questions ORDER BY skill_id, kind, pos")) {
    const item = rowToQuestion(r, { withAnswers });
    if (withAnswers && r.sid) item.sid = r.sid;
    const key = r.skill_id + "|" + r.kind;
    (qs.get(key) || qs.set(key, []).get(key)).push(item);
  }
  const nodes = all("SELECT * FROM skills ORDER BY pos").map((s) => {
    const extra = J(s.extra, {});
    const n = { id: s.id, track: s.track, year: s.year, title: s.title, desc: s.descr, ...extra,
      prereqs: prereqs.get(s.id) || [], reqs: reqs.get(s.id) || [], resources: extra.resources || [],
      quiz: qs.get(s.id + "|quiz") || [], exam: qs.get(s.id + "|exam") || [] };
    if (s.requires_all) n.requiresAll = true;
    return n;
  });
  return { title: getMeta("tree_title", "Skilltree"), renames: getMeta("tree_renames", {}), tracks, nodes };
}


// Nur lesen, ohne Einrichtung oder Import (für tools/)
function readTreeFile(file, opts) {
  const db = new DatabaseSync(file, { readOnly: true });
  try { return readTreeFrom(db, opts); } finally { db.close(); }
}

function slugFor(name) {
  return String(name).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "profil";
}

module.exports = { open, normName, slugFor, readTreeFile, qCols, rowToQuestion };
