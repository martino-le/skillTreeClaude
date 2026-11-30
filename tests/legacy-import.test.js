// Übernahme der JSON-Dateien aus der Zeit vor SQLite
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { tempDir, startServer } = require("./helpers");

function writeLegacy(dir) {
  fs.mkdirSync(path.join(dir, "profiles"), { recursive: true });
  const w = (f, d) => fs.writeFileSync(path.join(dir, f), JSON.stringify(d));
  w("profiles/martino.json", {
    version: 2, profile: { name: "Martino" },
    checked: { "a_lang.overview": "2026-11-01T08:00:00.000Z" },
    notes: { "a_lang.overview": { text: "Notiz", links: [{ label: "x", url: "https://example.org" }], at: "2026-11-01T08:00:00.000Z" } },
    quiz: { a_lang: { passed: true, at: "2026-11-02T08:00:00.000Z", score: 2, total: 2 } },
    exams: [{ id: "x1", year: 1, sem: 1, level: "2", correct: 8, total: 10, pct: 80, grade: 2, at: "2026-11-03T08:00:00.000Z" }],
    settings: { autoCollapse: true, collapsed: { 2: true } },
    orphaned: { checked: { "alt.weg": "2026-10-01T08:00:00.000Z" } }
  });
  w("profiles/samuel.json", { version: 2, profile: { name: "Samuel" }, checked: {} });
  // Passwort-Hash im Format der alten accounts.json
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync("altes-pw1", salt, 32).toString("hex");
  w("accounts.json", { accounts: { martino: { role: "trainer", salt, hash, pwv: 1 } } });
  w("suggestions.json", { suggestions: [{ id: "s1", nodeId: "a_lang", kind: "quiz", q: "Frage?", options: ["a", "b"], answer: 0, author: { id: "samuel", name: "Samuel" }, status: "pending", createdAt: "2026-11-04T08:00:00.000Z" }] });
  w("config.json", { trainerPin: { salt: "s", hash: "h" } });
}

test("JSON-Daten werden einmalig übernommen und beiseitegelegt", async (t) => {
  const dir = tempDir();
  writeLegacy(dir);
  const srv = await startServer({ dataDir: dir });
  t.after(() => srv.stop());

  assert.deepEqual(srv.app.store.imported, { users: 2, checks: 2, notes: 1, quizzes: 1, exams: 1, suggestions: 1 });
  assert.ok(fs.existsSync(path.join(dir, "legacy-json", "profiles", "martino.json")));
  assert.ok(!fs.existsSync(path.join(dir, "profiles")));

  // altes Passwort funktioniert, Rolle bleibt
  const c = srv.client();
  const login = await c.post("/api/login", { name: "martino", password: "altes-pw1" });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.role, "trainer");

  const st = (await c.get("/api/progress/martino")).data;
  assert.equal(st.checked["a_lang.overview"], "2026-11-01T08:00:00.000Z");
  assert.equal(st.checked["alt.weg"], "2026-10-01T08:00:00.000Z", "verwaiste Haken bleiben erhalten");
  assert.equal(st.notes["a_lang.overview"].text, "Notiz");
  assert.ok(st.quiz.a_lang.passed);
  assert.equal(st.exams[0].grade, 2);
  assert.equal(st.settings.autoCollapse, true);

  // Profil ohne Passwort: beim ersten Login festlegen
  const sam = srv.client();
  const need = await sam.post("/api/login", { name: "Samuel", password: "neues-pw1" });
  assert.equal(need.status, 409);
  assert.equal(need.data.needsPassword, true);
  assert.equal((await sam.post("/api/login", { name: "Samuel", password: "neues-pw1", claim: true })).status, 200);
  assert.equal((await sam.get("/api/suggestions")).data.suggestions.length, 1);
});

test("Neustart importiert nicht doppelt", async (t) => {
  const dir = tempDir();
  writeLegacy(dir);
  const first = await startServer({ dataDir: dir });
  await first.app.close();
  const again = await startServer({ dataDir: dir });
  t.after(() => again.stop());
  assert.equal(again.app.store.imported, null);
  assert.equal(again.app.store.users.list().length, 2);
});
