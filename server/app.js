/*
 * HTTP-Server und API. Ohne externe Abhängigkeiten.
 *
 * Grundsätze
 *  - Jede Anfrage außer Anmeldung braucht ein gültiges Sitzungs-Cookie (HttpOnly, signiert).
 *  - Lehrlinge sehen und ändern nur das eigene Profil; Trainer*innen alle.
 *  - Lösungen der Quiz- und Prüfungsfragen verlassen den Server nur für Trainer*innen
 *    (Editor) bzw. nach der Abgabe als Auswertung. Bewertet wird ausschließlich hier.
 *  - Fortschritt wird in einzelnen Änderungen gespeichert (abhaken, Notiz, Einstellung),
 *    nie als kompletter, vom Browser gelieferter Stand.
 */
"use strict";
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const Shared = require("../js/shared.js");
const DB = require("./db");
const Sync = require("./sync");
const { ROOT, loadDefaultTree } = require("./defaults");

const ROLES = ["lehrling", "trainer"];
const PW_MIN = 6;
const SESSION_DAYS = 30;
const COOKIE = "st_session";
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const NODE_RE = /^[\w.-]{1,64}$/;
const REQ_RE = /^[\w.-]{1,160}$/;
const MAX_SUGGESTIONS = 5000;
const EXAM_TTL_MS = 24 * 3600e3;

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8" };
// Nur diese Dateien werden ausgeliefert – content.js, exam-questions.js und skills.js (mit Lösungen) bleiben am Server
const STATIC_RE = /^\/(index\.html|styles\.css|lehrstoff\.js|lehrplan\.js|js\/[\w-]+\.js)$/;
const SEC_HEADERS = { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "same-origin" };

const httpError = (status, error, extra = {}) => Object.assign(new Error(error), { status, extra });
const str = (v, max) => String(v ?? "").trim().slice(0, max);
const cleanName = (n) => String(n || "").trim().replace(/\s+/g, " ").slice(0, 80);
const now = () => new Date().toISOString();

function createApp({ dataDir, log = console.log, trainerPinEnv = process.env.TRAINER_PIN, backupEveryMs = 24 * 3600e3 } = {}) {
  const store = DB.open(dataDir, { log });
  const { users } = store;

  // Neue Standard-Skills (skills.js, „since“) übernehmen und Standardfragen aus den Dateien abgleichen
  // (beides ändert nichts, was im Editor bearbeitet wurde)
  try {
    const s = Sync.applySkills(store, loadDefaultTree());
    if (s.added.length) log(`Skilltree auf Version ${s.to} erweitert: ${s.added.length} neue Skills, ${s.tracks.length} neue Bereiche, ${s.links.length} neue Abhängigkeiten.`);
  } catch (e) { log("Übernahme neuer Standard-Skills fehlgeschlagen:", e.message); }
  try {
    const p = Sync.apply(store, loadDefaultTree());
    if (p.changes) log(`Standardfragen abgeglichen: ${p.added.length} neu, ${p.updated.length} aktualisiert, ${p.removed.length} entfernt.`);
    if (p.keptChanged.length) log(`${p.keptChanged.length} im Editor geänderte Standardfrage(n) wurden nicht überschrieben.`);
  } catch (e) { log("Abgleich der Standardfragen fehlgeschlagen:", e.message); }

  // ── Passwörter & PIN ───────────────────────────────────
  const hashSecret = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString("hex");
  const eqBuf = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
  function pwError(pw) {
    if (typeof pw !== "string" || pw.length < PW_MIN) return `Das Passwort braucht mindestens ${PW_MIN} Zeichen`;
    if (pw.length > 200) return "Das Passwort ist zu lang";
    return null;
  }
  function setPassword(id, pw) {
    const salt = crypto.randomBytes(16).toString("hex");
    users.setPassword(id, salt, hashSecret(pw, salt));
  }
  function checkPassword(id, pw) {
    const s = users.secret(id);
    if (!s || !s.pw_hash || typeof pw !== "string") return false;
    return eqBuf(Buffer.from(hashSecret(pw, s.pw_salt), "hex"), Buffer.from(s.pw_hash, "hex"));
  }
  const pinIsSet = () => !!trainerPinEnv || !!store.getMeta("trainer_pin");
  function checkPin(pin) {
    if (typeof pin !== "string" || !pin) return false;
    if (trainerPinEnv) return eqBuf(Buffer.from(pin), Buffer.from(trainerPinEnv));
    const c = store.getMeta("trainer_pin");
    if (!c || !c.salt || !c.hash) return false;
    return eqBuf(Buffer.from(hashSecret(pin, c.salt), "hex"), Buffer.from(c.hash, "hex"));
  }

  // ── Sitzungen ──────────────────────────────────────────
  const b64 = (buf) => buf.toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const sign = (data) => b64(crypto.createHmac("sha256", store.getMeta("session_secret")).update(data).digest());
  function sessionCookie(id) {
    const u = users.get(id);
    const exp = Date.now() + SESSION_DAYS * 86400e3;
    const data = `${id}.${exp}.${u ? u.pwv : 0}`;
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
    if (Number(exp) < Date.now()) return null;
    const u = users.get(id);
    if (!u || !u.hasPassword || String(u.pwv) !== pwv) return null;
    req._user = { id: u.id, name: u.name, role: u.role };
    return req._user;
  }
  const publicUser = (u) => u && { id: u.id, name: u.name, role: u.role };

  // Schutz gegen Durchprobieren: max. 10 Fehlversuche je 10 Minuten und Adresse
  const fails = new Map();
  const failKey = (req) => req.socket.remoteAddress || "?";
  function guardFails(req) {
    const e = fails.get(failKey(req));
    if (e && e.n >= 10 && Date.now() - e.t < 10 * 60e3) throw httpError(429, "Zu viele Fehlversuche – bitte in einigen Minuten erneut versuchen");
  }
  function noteFail(req) {
    const e = fails.get(failKey(req));
    if (!e || Date.now() - e.t > 10 * 60e3) fails.set(failKey(req), { n: 1, t: Date.now() });
    else e.n++;
  }

  // ── HTTP-Hilfen ────────────────────────────────────────
  function send(res, status, body, type = TYPES[".json"], headers = {}) {
    res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", ...SEC_HEADERS, ...headers });
    res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  }
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let body = "";
      req.on("data", (c) => {
        body += c;
        if (body.length > 5_000_000) { reject(httpError(413, "Anfrage zu groß")); req.destroy(); }
      });
      req.on("end", () => {
        try { resolve(body ? JSON.parse(body) : {}); } catch { reject(httpError(400, "Ungültiges JSON")); }
      });
      req.on("error", reject);
    });
  }
  const need = (cond, status, msg) => { if (!cond) throw httpError(status, msg); };
  const requireTrainer = (u) => need(u.role === "trainer", 403, "Nur für Trainer*innen");
  const requireAccess = (u, id) => need(u.role === "trainer" || u.id === id, 403, "Kein Zugriff auf dieses Profil");
  const requireProfile = (id) => { need(ID_RE.test(id), 400, "Ungültige ID"); const p = users.get(id); need(p, 404, "Profil nicht gefunden"); return p; };
  function validName(name) {
    const clean = cleanName(name);
    need(clean.length >= 2, 400, "Bitte einen Namen mit mindestens 2 Zeichen eingeben");
    return clean;
  }

  // ── Fragen säubern (eingereichte Fragen) ───────────────
  function cleanQuestion(b) {
    const q = str(b.q, 500);
    need(q.length >= 3, 400, "Frage fehlt oder ist zu kurz");
    need(Array.isArray(b.options), 400, "Antworten fehlen");
    const options = b.options.map((o) => str(o, 300));
    need(options.length >= 2 && options.length <= 6, 400, "2 bis 6 Antworten nötig");
    need(!options.some((o) => !o), 400, "Leere Antwort");
    need(new Set(options.map((o) => o.toLowerCase())).size === options.length, 400, "Antworten doppelt");
    const answer = Number(b.answer);
    need(Number.isInteger(answer) && answer >= 0 && answer < options.length, 400, "Richtige Antwort fehlt");
    return { q, options, answer, kind: b.kind === "quiz" ? "quiz" : "exam", d: [1, 2, 3, 4].includes(Number(b.d)) ? Number(b.d) : 2 };
  }

  // ── Modell des aktuellen Baums (für Prüfungen) ─────────
  // Für Lehrlinge: Fragen ohne Lösung (Typ und Zahl der Lücken bleiben, damit der Browser sie anzeigen kann)
  const publicQ = (x) => Shared.cleanQ(x, { withAnswer: false });
  const sanitizeTree = (t) => ({ ...t, nodes: t.nodes.map((n) => ({ ...n, quiz: n.quiz.map(publicQ), exam: n.exam.map(publicQ) })) });

  // ── Routen ─────────────────────────────────────────────
  async function api(req, res, p) {
    const m = req.method;
    let r;
    const ok = (body, status = 200, headers) => send(res, status, body, TYPES[".json"], headers);

    // Anmeldung
    if (p === "/api/session" && m === "GET") {
      return ok({ user: publicUser(getUser(req)), setup: { trainerExists: users.trainerExists(), pinSet: pinIsSet() } });
    }
    if (p === "/api/login" && m === "POST") {
      guardFails(req);
      const { name, password, claim } = await readBody(req);
      const u = users.byName(name);
      if (!u) { noteFail(req); throw httpError(401, "Name oder Passwort falsch"); }
      if (!u.hasPassword) {
        // Profil aus der Zeit vor den Konten: Passwort wird beim ersten Anmelden festgelegt
        need(u.role !== "trainer", 403, "Für dieses Trainer-Konto fehlt ein Passwort");
        if (!claim) throw httpError(409, "Für dieses Profil wurde noch kein Passwort festgelegt", { needsPassword: true });
        const err = pwError(password);
        need(!err, 400, err);
        setPassword(u.id, password);
        return ok({ user: publicUser(u), created: true }, 200, { "Set-Cookie": sessionCookie(u.id) });
      }
      if (!checkPassword(u.id, password)) { noteFail(req); throw httpError(401, "Name oder Passwort falsch"); }
      return ok({ user: publicUser(u) }, 200, { "Set-Cookie": sessionCookie(u.id) });
    }
    if (p === "/api/logout" && m === "POST") return ok({ ok: true }, 200, { "Set-Cookie": clearCookie() });
    if (p === "/api/register" && m === "POST") {
      const { name, password } = await readBody(req);
      const clean = validName(name);
      need(!users.nameTaken(clean), 409, `Den Namen „${clean}“ gibt es schon – bitte einen anderen wählen (z. B. mit Nachnamen)`);
      const err = pwError(password);
      need(!err, 400, err);
      const id = store.tx(() => { const uid = users.create({ name: clean }); setPassword(uid, password); return uid; });
      return ok({ user: publicUser(users.get(id)) }, 201, { "Set-Cookie": sessionCookie(id) });
    }
    if (p === "/api/setup-trainer" && m === "POST") {
      need(!users.trainerExists(), 409, "Es gibt bereits ein Trainer-Konto – bitte dort anmelden");
      guardFails(req);
      const { name, password, pin } = await readBody(req);
      if (pinIsSet() && !checkPin(String(pin || ""))) { noteFail(req); throw httpError(403, "Trainer-PIN falsch"); }
      const clean = validName(name);
      need(!users.nameTaken(clean), 409, `Den Namen „${clean}“ gibt es schon – bitte einen anderen wählen`);
      const err = pwError(password);
      need(!err, 400, err);
      const id = store.tx(() => { const uid = users.create({ name: clean, role: "trainer" }); setPassword(uid, password); return uid; });
      return ok({ user: publicUser(users.get(id)) }, 201, { "Set-Cookie": sessionCookie(id) });
    }

    // Ab hier nur mit Anmeldung
    const user = getUser(req);
    if (!user) throw httpError(401, "Bitte anmelden");


    // Konten
    if (p === "/api/accounts" && m === "POST") {
      requireTrainer(user);
      const { name, password, role } = await readBody(req);
      const clean = validName(name);
      need(!users.nameTaken(clean), 409, `Den Namen „${clean}“ gibt es schon`);
      const err = pwError(password);
      need(!err, 400, err);
      const id = store.tx(() => { const uid = users.create({ name: clean, role: ROLES.includes(role) ? role : "lehrling" }); setPassword(uid, password); return uid; });
      return ok(publicUser(users.get(id)), 201);
    }
    if ((r = p.match(/^\/api\/accounts\/([^/]+)$/)) && m === "PATCH") {
      const target = requireProfile(r[1]);
      const self = target.id === user.id;
      if (!self) requireTrainer(user);
      const b = await readBody(req);
      if (b.role !== undefined) {
        requireTrainer(user);
        need(ROLES.includes(b.role), 400, "Ungültige Rolle");
        need(!(self && b.role !== "trainer"), 400, "Die eigene Trainer-Rolle kann man sich nicht selbst entziehen");
        users.setRole(target.id, b.role);
      }
      if (b.password !== undefined) {
        if (self && target.hasPassword) need(checkPassword(target.id, b.oldPassword), 403, "Bisheriges Passwort falsch");
        const err = pwError(b.password);
        need(!err, 400, err);
        setPassword(target.id, b.password);
        if (self) return ok({ ok: true }, 200, { "Set-Cookie": sessionCookie(target.id) });
      }
      return ok({ ok: true, user: publicUser(users.get(target.id)) });
    }

    // Profile
    if (p === "/api/profiles" && m === "GET") {
      const list = users.list().map((u) => ({ id: u.id, name: u.name, role: u.role, hasPassword: u.hasPassword, updatedAt: u.updatedAt }));
      return ok({ profiles: user.role === "trainer" ? list : list.filter((x) => x.id === user.id) });
    }
    if ((r = p.match(/^\/api\/profiles\/([^/]+)$/))) {
      const target = requireProfile(r[1]);
      if (m === "PATCH") {
        requireAccess(user, target.id);
        const { name } = await readBody(req);
        const clean = validName(name);
        need(!users.nameTaken(clean, target.id), 409, `Den Namen „${clean}“ gibt es schon`);
        users.rename(target.id, clean);
        return ok({ id: target.id, name: clean });
      }
      if (m === "DELETE") {
        requireTrainer(user);
        need(target.id !== user.id, 400, "Das eigene Konto kann man nicht löschen");
        store.backup(path.join(dataDir, "backups", "db"));
        users.remove(target.id);
        return ok({ ok: true });
      }
    }

    // Fortschritt
    if (p === "/api/progress-all" && m === "GET") {
      requireTrainer(user);
      return ok({ profiles: users.list().filter((u) => u.role === "lehrling").map((u) => ({ id: u.id, name: u.name, data: store.getState(u.id) })) });
    }
    if ((r = p.match(/^\/api\/progress\/([^/]+)$/))) {
      const target = requireProfile(r[1]);
      requireAccess(user, target.id);
      if (m === "GET") return ok(store.getState(target.id));
      if (m === "PATCH") return ok(patchProgress(target, await readBody(req)));
      if (m === "DELETE") {
        // Zurücksetzen: Haken, Markierungen, Notizen und Übungsstatistik (Prüfungsergebnisse bleiben)
        store.tx(() => {
          for (const t of ["checks", "seen", "notes", "practice", "practiced", "quiz_results"]) store.run(`DELETE FROM ${t} WHERE user_id = ?`, target.id);
          users.touch(target.id);
        });
        return ok(store.getState(target.id));
      }
      if (m === "PUT") {
        // Kompletten Stand einspielen (Import) – nur Trainer
        requireTrainer(user);
        importProgress(target.id, await readBody(req));
        return ok(store.getState(target.id));
      }
    }


    // Übungsmodus: eine Antwort prüfen (nur für sich selbst, nicht benotet)
    if (p === "/api/practice/check" && m === "POST") return ok(checkPractice(user, await readBody(req)));

    // Semesterprüfungen
    if (p === "/api/exams" && m === "POST") return ok(startExam(user, await readBody(req)), 201);
    if ((r = p.match(/^\/api\/exams\/([\w-]{1,40})\/submit$/)) && m === "POST") return ok(submitExam(user, r[1], await readBody(req)));

    // Skilltree
    if (p === "/api/tree") {
      if (m === "GET") {
        const t = store.readTree();
        return ok({ custom: store.treeIsCustom(), tree: user.role === "trainer" ? t : sanitizeTree(t) });
      }
      requireTrainer(user);
      if (m === "PUT") {
        const tree = await readBody(req);
        store.backup(path.join(dataDir, "backups", "db"));
        store.tx(() => { store.writeTree(tree); store.markTreeCustom(); });
        return ok({ ok: true, tree: store.readTree() });
      }
      if (m === "DELETE") {
        store.backup(path.join(dataDir, "backups", "db"));
        store.tx(() => store.resetTree());
        return ok({ ok: true, tree: store.readTree() });
      }
    }

    // Standardfragen abgleichen: GET = Vorschau, POST = ausführen (nur Trainer)
    if (p === "/api/tree/sync") {
      requireTrainer(user);
      if (m === "GET") return ok(Sync.summary(Sync.plan(store, loadDefaultTree())));
      if (m === "POST") {
        store.backup(path.join(dataDir, "backups", "db"));
        const r = Sync.summary(Sync.apply(store, loadDefaultTree()));
        return ok({ ...r, tree: store.readTree() });
      }
    }

    // Eingereichte Fragen
    if (p === "/api/suggestions") {
      if (m === "GET") {
        const rows = user.role === "trainer"
          ? store.all("SELECT * FROM suggestions ORDER BY created_at")
          : store.all("SELECT * FROM suggestions WHERE author_id = ? ORDER BY created_at", user.id);
        return ok({ suggestions: rows.map(store.suggRow) });
      }
      if (m === "POST") {
        const b = await readBody(req);
        const nodeId = str(b.nodeId, 64);
        need(NODE_RE.test(nodeId) && store.get("SELECT 1 FROM skills WHERE id = ?", nodeId), 400, "Ungültiger Skill");
        const qc = cleanQuestion(b);
        need(store.get("SELECT COUNT(*) AS n FROM suggestions").n < MAX_SUGGESTIONS, 507, "Zu viele Einreichungen gespeichert");
        const id = "s" + Date.now().toString(36) + crypto.randomBytes(3).toString("hex");
        store.run(`INSERT INTO suggestions (id, skill_id, kind, q, options, answer, d, comment, author_id, author_name, status, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
          id, nodeId, qc.kind, qc.q, JSON.stringify(qc.options), qc.answer, qc.d, str(b.comment, 500), user.id, user.name, now());
        return ok(store.suggRow(store.get("SELECT * FROM suggestions WHERE id = ?", id)), 201);
      }
    }
    if ((r = p.match(/^\/api\/suggestions\/([\w-]{1,40})$/))) {
      const cur = store.suggRow(store.get("SELECT * FROM suggestions WHERE id = ?", r[1]));
      need(cur, 404, "Einreichung nicht gefunden");
      if (m === "PATCH") {
        requireTrainer(user);
        const b = await readBody(req);
        need(["pending", "accepted", "rejected"].includes(b.status), 400, "Ungültiger Status");
        const next = b.q !== undefined ? { ...cur, ...cleanQuestion({ ...cur, ...b }) } : { ...cur };
        store.tx(() => {
          store.run(`UPDATE suggestions SET q = ?, options = ?, answer = ?, kind = ?, d = ?, status = ?, note = ?, decided_at = ?, decided_by = ? WHERE id = ?`,
            next.q, JSON.stringify(next.options), next.answer, next.kind, next.d, b.status, str(b.note, 500),
            b.status === "pending" ? null : now(), b.status === "pending" ? null : user.name, cur.id);
          // Freigeben: Frage direkt in den Skilltree übernehmen (in derselben Transaktion)
          if (b.status === "accepted" && !store.get("SELECT 1 FROM questions WHERE sid = ?", cur.id)) {
            need(store.get("SELECT 1 FROM skills WHERE id = ?", next.nodeId), 409, "Den Skill gibt es nicht mehr");
            const pos = store.get("SELECT COALESCE(MAX(pos), -1) + 1 AS p FROM questions WHERE skill_id = ? AND kind = ?", next.nodeId, next.kind).p;
            store.run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, sid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
              "q_" + crypto.randomBytes(6).toString("hex"), next.nodeId, next.kind, pos, next.q, JSON.stringify(next.options), next.answer, next.kind === "exam" ? next.d : null, cur.id);
            store.markTreeCustom();
          }
        });
        return ok(store.suggRow(store.get("SELECT * FROM suggestions WHERE id = ?", cur.id)));
      }
      if (m === "DELETE") {
        need(user.role === "trainer" || (cur.status === "pending" && cur.author.id === user.id), 403, "Nur eigene Fragen, die noch in Prüfung sind, können zurückgezogen werden");
        store.run("DELETE FROM suggestions WHERE id = ?", cur.id);
        return ok({ ok: true });
      }
    }

    throw httpError(404, "Unbekannter Endpunkt");
  }

  // ── Fortschritt in einzelnen Änderungen ────────────────
  // body: { checks: { set: [reqId], unset: [reqId] }, seen: { set: [reqId|skillId], unset: [...] }, notes: { upsert: { reqId: { text, links } }, remove: [reqId] }, settings: { autoCollapse, collapsed } }
  function patchProgress(target, b) {
    const set = Array.isArray(b.checks && b.checks.set) ? b.checks.set : [];
    const unset = Array.isArray(b.checks && b.checks.unset) ? b.checks.unset : [];
    const upsert = b.notes && b.notes.upsert && typeof b.notes.upsert === "object" ? b.notes.upsert : {};
    const remove = Array.isArray(b.notes && b.notes.remove) ? b.notes.remove : [];
    const seenSet = Array.isArray(b.seen && b.seen.set) ? b.seen.set : [];
    const seenUnset = Array.isArray(b.seen && b.seen.unset) ? b.seen.unset : [];
    need(set.length + unset.length + Object.keys(upsert).length + remove.length + seenSet.length + seenUnset.length <= 2000, 413, "Zu viele Änderungen auf einmal");
    const t = now();
    const checked = {}, seen = {};
    store.tx(() => {
      for (const id of set) {
        need(typeof id === "string" && REQ_RE.test(id) && store.reqExists(id), 400, `Unbekannte Anforderung: ${id}`);
        store.run("INSERT OR IGNORE INTO checks (user_id, req_id, checked_at) VALUES (?, ?, ?)", target.id, id, t);
        checked[id] = store.get("SELECT checked_at FROM checks WHERE user_id = ? AND req_id = ?", target.id, id).checked_at;
      }
      for (const id of unset) if (typeof id === "string") store.run("DELETE FROM checks WHERE user_id = ? AND req_id = ?", target.id, id);
      // „Angeschaut“: Anforderung oder Skill gelesen, aber noch nicht erledigt
      for (const id of seenUnset) if (typeof id === "string") store.run("DELETE FROM seen WHERE user_id = ? AND item_id = ?", target.id, id);
      for (const id of seenSet) {
        need(typeof id === "string" && REQ_RE.test(id) && (store.reqExists(id) || store.get("SELECT 1 FROM skills WHERE id = ?", id)), 400, `Unbekannte Anforderung oder unbekannter Skill: ${id}`);
        if (store.reqExists(id) && store.get("SELECT 1 FROM checks WHERE user_id = ? AND req_id = ?", target.id, id)) continue; // schon erledigt
        store.run("INSERT OR IGNORE INTO seen (user_id, item_id, seen_at) VALUES (?, ?, ?)", target.id, id, t);
        seen[id] = store.get("SELECT seen_at FROM seen WHERE user_id = ? AND item_id = ?", target.id, id).seen_at;
      }
      // Erledigt schlägt „angeschaut“: abgehakte Anforderungen verlieren die Markierung
      for (const id of set) store.run("DELETE FROM seen WHERE user_id = ? AND item_id = ?", target.id, id);
      for (const [id, v] of Object.entries(upsert)) {
        need(REQ_RE.test(id), 400, "Ungültige Anforderung");
        const text = str(v && v.text, 20000);
        const links = (Array.isArray(v && v.links) ? v.links : []).slice(0, 50).map((l) => ({ label: str(l && l.label, 200), url: str(l && l.url, 2000) }))
          .filter((l) => /^https?:\/\//i.test(l.url));
        if (!text && !links.length) store.run("DELETE FROM notes WHERE user_id = ? AND req_id = ?", target.id, id);
        else store.run(`INSERT INTO notes (user_id, req_id, text, links, updated_at) VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT (user_id, req_id) DO UPDATE SET text = excluded.text, links = excluded.links, updated_at = excluded.updated_at`,
          target.id, id, text, JSON.stringify(links), t);
      }
      for (const id of remove) if (typeof id === "string") store.run("DELETE FROM notes WHERE user_id = ? AND req_id = ?", target.id, id);
      if (b.settings && typeof b.settings === "object") {
        const cur = users.get(target.id).settings || {};
        const next = { ...cur };
        if (typeof b.settings.autoCollapse === "boolean") next.autoCollapse = b.settings.autoCollapse;
        if (b.settings.collapsed && typeof b.settings.collapsed === "object") {
          next.collapsed = Object.fromEntries(Object.entries(b.settings.collapsed).filter(([k, v]) => /^\d{1,2}$/.test(k) && typeof v === "boolean"));
        }
        users.setSettings(target.id, next);
      }
      users.touch(target.id);
    });
    return { ok: true, checked, seen, savedAt: t };
  }

  function importProgress(id, raw) {
    need(raw && typeof raw === "object" && raw.checked && typeof raw.checked === "object", 400, "Feld „checked“ fehlt");
    store.backup(path.join(dataDir, "backups", "db"));
    store.tx(() => {
      for (const t of ["checks", "seen", "notes", "quiz_results"]) store.run(`DELETE FROM ${t} WHERE user_id = ?`, id);
      for (const [rid, at] of Object.entries(raw.checked)) if (at && REQ_RE.test(rid)) store.run("INSERT OR IGNORE INTO checks (user_id, req_id, checked_at) VALUES (?, ?, ?)", id, rid, typeof at === "string" ? at : now());
      for (const [iid, at] of Object.entries(raw.seen && typeof raw.seen === "object" ? raw.seen : {})) if (at && REQ_RE.test(iid) && !raw.checked[iid]) store.run("INSERT OR IGNORE INTO seen (user_id, item_id, seen_at) VALUES (?, ?, ?)", id, iid, typeof at === "string" ? at : now());
      for (const [rid, v] of Object.entries(raw.notes || {})) if (v && REQ_RE.test(rid)) store.run("INSERT OR IGNORE INTO notes (user_id, req_id, text, links, updated_at) VALUES (?, ?, ?, ?, ?)", id, rid, str(v.text, 20000), JSON.stringify(Array.isArray(v.links) ? v.links : []), v.at || now());
      for (const [sid, v] of Object.entries(raw.quiz || {})) if (v && v.passed && NODE_RE.test(sid)) store.run("INSERT OR IGNORE INTO quiz_results (user_id, skill_id, passed_at, score, total) VALUES (?, ?, ?, ?, ?)", id, sid, v.at || now(), v.score ?? null, v.total ?? null);
      users.touch(id);
    });
  }

  // ── Übungsmodus ────────────────────────────────────────
  // Der Browser kennt die Fragen ohne Lösungen. Hier wird eine Antwort geprüft und die richtige
  // sofort zurückgegeben – zum Lernen, ohne Note, ohne XP. Pro Frage wird mitgezählt, damit sich
  // falsch beantwortete Fragen gezielt wiederholen lassen.
  // Lernblöcke: jede Frage startet in Block 1. Richtig → ein Block weiter (höchstens 5),
  // falsch → zurück in Block 1. Block 5 heißt „fertig“.
  const BOXES = 5;
  function checkPractice(user, b) {
    const id = typeof b.id === "string" ? b.id : "";
    need(id && id.length <= 80, 400, "Frage fehlt");
    const q = store.questionById(id);
    need(q, 404, "Diese Frage gibt es nicht (mehr)");
    const given = Shared.sanitizeAnswer(q, b.answer);
    need(given != null, 400, "Ungültige Antwort");
    const correct = Shared.isCorrect(q, given);
    const t = now();
    const prev = store.get("SELECT box FROM practice WHERE user_id = ? AND question_id = ?", user.id, id);
    const fromBox = prev ? prev.box : 1;
    const box = correct ? Math.min(BOXES, fromBox + 1) : 1;
    store.run(`INSERT INTO practice (user_id, question_id, n, ok, last_ok, last_at, box) VALUES (?, ?, 1, ?, ?, ?, ?)
               ON CONFLICT (user_id, question_id) DO UPDATE SET n = n + 1, ok = ok + excluded.ok, last_ok = excluded.last_ok,
               last_at = excluded.last_at, box = excluded.box`,
      user.id, id, correct ? 1 : 0, correct ? 1 : 0, t, box);
    const s = store.get("SELECT n, ok, last_ok, last_at, box FROM practice WHERE user_id = ? AND question_id = ?", user.id, id);
    // „🎯 Geübt“: sind jetzt alle Fragen des Skills zuletzt richtig, einmalig vermerken – danach bleibt die Markierung
    let practiced = store.get("SELECT practiced_at FROM practiced WHERE user_id = ? AND skill_id = ?", user.id, q.skill);
    let newlyPracticed = false;
    if (!practiced && correct) {
      const c = store.get(`SELECT COUNT(*) AS total, SUM(CASE WHEN p.last_ok = 1 THEN 1 ELSE 0 END) AS ok
                           FROM questions q LEFT JOIN practice p ON p.question_id = q.id AND p.user_id = ?
                           WHERE q.skill_id = ?`, user.id, q.skill);
      if (c.total > 0 && c.ok === c.total) {
        store.run("INSERT OR IGNORE INTO practiced (user_id, skill_id, practiced_at) VALUES (?, ?, ?)", user.id, q.skill, t);
        practiced = { practiced_at: t };
        newlyPracticed = true;
      }
    }
    return {
      correct, answer: Shared.solution(q), stats: { n: s.n, ok: s.ok, lastOk: !!s.last_ok, at: s.last_at, box: s.box },
      fromBox, box: s.box, finished: s.box === BOXES && fromBox < BOXES,
      skill: q.skill, practiced: practiced ? practiced.practiced_at : null, newlyPracticed
    };
  }

  // ── Semesterprüfungen ──────────────────────────────────
  function startExam(user, b) {
    const year = Number(b.year), sem = Number(b.sem);
    const level = ["1", "2", "3", "4", "mix"].includes(String(b.level)) ? String(b.level) : "2";
    const model = Shared.buildModel(store.readTree());
    const semester = Shared.semesters(model).find((s) => s.year === year && s.sem === sem);
    need(semester, 400, "Unbekanntes Semester");
    const pool = Shared.examPool(model, semester, level);
    const count = b.count === "all" ? pool.length : Math.max(1, Math.min(Number(b.count) || 10, pool.length, 100));
    need(pool.length, 400, "Für diese Auswahl gibt es keine Fragen");
    const questions = Shared.pickQuestions(pool, count).map((q) => ({ ...Shared.cleanQ(q), d: q.d, node: q.node, kind: q.kind }));
    const id = "x" + Date.now().toString(36) + crypto.randomBytes(4).toString("hex");
    store.tx(() => {
      // Alte, nie abgegebene Prüfungen aufräumen
      store.run("DELETE FROM exam_attempts WHERE user_id = ? AND status = 'running' AND started_at < ?", user.id, new Date(Date.now() - EXAM_TTL_MS).toISOString());
      store.run("INSERT INTO exam_attempts (id, user_id, year, sem, level, gen, status, questions, started_at) VALUES (?, ?, ?, ?, ?, ?, 'running', ?, ?)",
        id, user.id, year, sem, level, 0, JSON.stringify(questions), now());
    });
    return { id, year, sem, level, questions: questions.map(({ answer, answers, ...q }) => q) };
  }

  function submitExam(user, id, b) {
    const row = store.get("SELECT * FROM exam_attempts WHERE id = ? AND user_id = ?", id, user.id);
    need(row, 404, "Prüfung nicht gefunden");
    need(row.status === "running", 409, "Diese Prüfung wurde bereits abgegeben");
    need(Date.now() - Date.parse(row.started_at) < EXAM_TTL_MS, 410, "Die Prüfung ist abgelaufen – bitte neu starten");
    const questions = JSON.parse(row.questions);
    const raw = b.answers && typeof b.answers === "object" ? b.answers : {};
    const answers = {};
    questions.forEach((q, i) => { const a = Shared.sanitizeAnswer(q, raw[i]); if (a != null) answers[i] = a; });
    const correct = questions.filter((q, i) => answers[i] != null && Shared.isCorrect(q, answers[i])).length;
    const total = questions.length;
    const p = Shared.pct(correct, total);
    const g = Shared.gradeOf(p).g;
    const t = now();
    store.tx(() => {
      store.run("UPDATE exam_attempts SET status = 'done', answers = ?, correct = ?, total = ?, pct = ?, grade = ?, finished_at = ? WHERE id = ?",
        JSON.stringify(answers), correct, total, p, g, t, id);
      users.touch(user.id);
    });
    return {
      rec: { id, year: row.year, sem: row.sem, level: row.level, gen: !!row.gen, correct, total, pct: p, grade: g, at: t },
      review: questions.map((q, i) => ({ answer: Shared.solution(q), given: answers[i] ?? null }))
    };
  }

  // ── Statische Dateien ──────────────────────────────────
  const server = http.createServer(async (req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch { return send(res, 400, "Bad request", "text/plain"); }
    try {
      if (p.startsWith("/api/")) return await api(req, res, p);
      const file = p === "/" ? "/index.html" : p;
      if (req.method !== "GET" || !STATIC_RE.test(file)) return send(res, 404, "Not found", "text/plain");
      fs.readFile(path.join(ROOT, file), (err, data) => {
        if (err) return send(res, 404, "Not found", "text/plain");
        send(res, 200, data, TYPES[path.extname(file)] || "application/octet-stream");
      });
    } catch (e) {
      if (e.status) return send(res, e.status, { error: e.message, ...(e.extra || {}) });
      log("Fehler:", e && e.stack || e);
      send(res, 500, { error: "Interner Fehler" });
    }
  });

  // Tägliche Sicherung der Datenbank
  let timer = null;
  if (backupEveryMs) {
    const doBackup = () => { try { store.backup(path.join(dataDir, "backups", "db")); } catch (e) { log("Sicherung fehlgeschlagen:", e.message); } };
    doBackup();
    timer = setInterval(doBackup, backupEveryMs);
    timer.unref();
  }

  return {
    server, store,
    close: () => new Promise((resolve) => { clearInterval(timer); server.close(() => { store.close(); resolve(); }); server.closeAllConnections(); })
  };
}

module.exports = { createApp };
