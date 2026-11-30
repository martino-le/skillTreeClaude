// Anmeldung, Rollen und Konten
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { startServer, withUsers } = require("./helpers");

test("ohne Anmeldung gibt es nur die Sitzungsabfrage", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const c = srv.client();
  const s = await c.get("/api/session");
  assert.equal(s.status, 200);
  assert.equal(s.data.user, null);
  assert.equal(s.data.setup.trainerExists, false);
  for (const url of ["/api/profiles", "/api/tree", "/api/suggestions", "/api/progress-all"]) {
    assert.equal((await c.get(url)).status, 401, url);
  }
});

test("Dateien mit Lösungen werden nicht ausgeliefert", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  for (const f of ["/content.js", "/exam-questions.js", "/skills.js", "/server.js", "/server/app.js", "/data/skilltree.db"]) {
    const r = await fetch(srv.base + f);
    assert.equal(r.status, 404, f);
  }
  assert.equal((await fetch(srv.base + "/")).status, 200);
  assert.equal((await fetch(srv.base + "/js/shared.js")).status, 200);
});

test("erstes Trainer-Konto braucht die alte PIN, danach ist die Einrichtung gesperrt", async (t) => {
  const srv = await startServer({ trainerPin: "1234" });
  t.after(() => srv.stop());
  const c = srv.client();
  assert.equal((await c.get("/api/session")).data.setup.pinSet, true);
  assert.equal((await c.post("/api/setup-trainer", { name: "Ausbilder", password: "geheim123", pin: "falsch" })).status, 403);
  const ok = await c.post("/api/setup-trainer", { name: "Ausbilder", password: "geheim123", pin: "1234" });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.user.role, "trainer");
  const again = await srv.client().post("/api/setup-trainer", { name: "Zweiter", password: "geheim123", pin: "1234" });
  assert.equal(again.status, 409);
});

test("Namen sind eindeutig – ohne Groß-/Kleinschreibung und doppelte Leerzeichen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const c = s.client();
  assert.equal((await c.post("/api/register", { name: "  lea   LEHRLING ", password: "abcdef1" })).status, 409);
  assert.equal((await c.post("/api/register", { name: "x", password: "abcdef1" })).status, 400);
  assert.equal((await c.post("/api/register", { name: "Neu Name", password: "kurz" })).status, 400);
  // Umbenennen auf einen vergebenen Namen
  assert.equal((await s.lehrling.patch(`/api/profiles/${s.lehrlingId}`, { name: "AUSBILDERIN" })).status, 409);
  assert.equal((await s.lehrling.patch(`/api/profiles/${s.lehrlingId}`, { name: "Lea Muster" })).status, 200);
});

test("Anmelden, falsches Passwort, Abmelden", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const c = s.client();
  assert.equal((await c.post("/api/login", { name: "lea lehrling", password: "falsch!!" })).status, 401);
  assert.equal((await c.post("/api/login", { name: "Unbekannt", password: "egal123" })).status, 401);
  const ok = await c.post("/api/login", { name: "LEA LEHRLING", password: "lehrling-pw" });
  assert.equal(ok.status, 200);
  assert.equal((await c.get("/api/session")).data.user.id, s.lehrlingId);
  await c.post("/api/logout");
  assert.equal((await c.get("/api/session")).data.user, null);
});

test("zu viele Fehlversuche werden gebremst", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const c = s.client();
  for (let i = 0; i < 10; i++) await c.post("/api/login", { name: "Lea Lehrling", password: "falsch" + i });
  assert.equal((await c.post("/api/login", { name: "Lea Lehrling", password: "lehrling-pw" })).status, 429);
});

test("Lehrlinge sehen nur sich selbst, Trainer*innen alle", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const own = await s.lehrling.get("/api/profiles");
  assert.deepEqual(own.data.profiles.map((p) => p.id), [s.lehrlingId]);
  const all = await s.trainer.get("/api/profiles");
  assert.equal(all.data.profiles.length, 2);
  assert.equal((await s.lehrling.get(`/api/progress/${s.trainerId}`)).status, 403);
  assert.equal((await s.lehrling.get("/api/progress-all")).status, 403);
  assert.equal((await s.trainer.get(`/api/progress/${s.lehrlingId}`)).status, 200);
  const dash = await s.trainer.get("/api/progress-all");
  assert.deepEqual(dash.data.profiles.map((p) => p.id), [s.lehrlingId], "Trainer-Übersicht zeigt nur Lehrlinge");
});

test("nur Trainer*innen legen Konten an, setzen Passwörter und löschen Konten", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  assert.equal((await s.lehrling.post("/api/accounts", { name: "Hacker", password: "abcdef1", role: "trainer" })).status, 403);
  const acc = await s.trainer.post("/api/accounts", { name: "Max Neu", password: "start123", role: "lehrling" });
  assert.equal(acc.status, 201);
  assert.equal((await s.lehrling.patch(`/api/accounts/${acc.data.id}`, { password: "gekapert1" })).status, 403);
  assert.equal((await s.lehrling.patch(`/api/accounts/${s.lehrlingId}`, { role: "trainer" })).status, 403);
  assert.equal((await s.trainer.patch(`/api/accounts/${s.trainerId}`, { role: "lehrling" })).status, 400, "eigene Trainer-Rolle bleibt");
  assert.equal((await s.lehrling.del(`/api/profiles/${acc.data.id}`)).status, 403);
  assert.equal((await s.trainer.del(`/api/profiles/${s.trainerId}`)).status, 400, "eigenes Konto nicht löschbar");
  assert.equal((await s.trainer.del(`/api/profiles/${acc.data.id}`)).status, 200);
  assert.equal((await s.trainer.get(`/api/progress/${acc.data.id}`)).status, 404);
});

test("Passwortänderung beendet alte Sitzungen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const other = s.client();
  await other.post("/api/login", { name: "Lea Lehrling", password: "lehrling-pw" });
  assert.equal((await s.lehrling.patch(`/api/accounts/${s.lehrlingId}`, { oldPassword: "falsch", password: "neues-pw1" })).status, 403);
  assert.equal((await s.lehrling.patch(`/api/accounts/${s.lehrlingId}`, { oldPassword: "lehrling-pw", password: "neues-pw1" })).status, 200);
  assert.equal((await s.lehrling.get("/api/profiles")).status, 200, "eigene Sitzung bekommt ein neues Cookie");
  assert.equal((await other.get("/api/profiles")).status, 401, "andere Sitzung ist abgemeldet");
  // Trainer setzt ein Passwort zurück
  await s.trainer.patch(`/api/accounts/${s.lehrlingId}`, { password: "reset-pw1" });
  assert.equal((await s.lehrling.get("/api/profiles")).status, 401);
  assert.equal((await s.client().post("/api/login", { name: "Lea Lehrling", password: "reset-pw1" })).status, 200);
});

test("gefälschte Cookies werden abgewiesen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const c = s.client();
  const [id, exp, pwv] = s.lehrling.cookie.split("=")[1].split(".");
  c.cookie = `st_session=${s.trainerId}.${exp}.${pwv}.AAAA`;
  assert.equal((await c.get("/api/profiles")).status, 401);
  c.cookie = `st_session=${id}.${exp}.${pwv}.manipuliert`;
  assert.equal((await c.get("/api/profiles")).status, 401);
});
