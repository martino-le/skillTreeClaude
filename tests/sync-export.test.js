// Abgleich der Standardfragen und Export zurück in die Dateien
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const Sync = require("../server/sync");
const { loadDefaultTree } = require("../server/defaults");
const { render } = require("../tools/export-questions");
const { startServer, withUsers } = require("./helpers");

const qOf = (store, id) => store.get("SELECT * FROM questions WHERE id = ?", id);
// Standardbaum mit Änderung (simuliert eine bearbeitete content.js / exam-questions.js)
function changedDefaults(fn) { const t = loadDefaultTree(); fn(t); return t; }
const node = (t, id) => t.nodes.find((n) => n.id === id);
// ID der letzten Prüfungsfrage eines Skills (wird in den Tests entfernt)
const lastExamId = (id) => node(loadDefaultTree(), id).exam.at(-1).id;

test("frische Datenbank: nichts abzugleichen", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const p = Sync.plan(srv.app.store, loadDefaultTree());
  assert.equal(p.changes, 0);
  assert.equal(p.keptChanged.length, 0);
  assert.ok(p.unchanged > 200);
});

test("geänderte, neue und entfernte Standardfragen werden übernommen", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const store = srv.app.store;
  const def = changedDefaults((tr) => {
    node(tr, "a_lang").quiz[0].q = "Neue Formulierung der ersten Frage?";
    node(tr, "a_lang").quiz.push({ id: "a_lang.quiz.3", q: "Ganz neue Frage?", options: ["A", "B", "C", "D"], answer: 2 });
    node(tr, "a_types").exam.pop();          // entfernt
  });
  const p = Sync.apply(store, def);
  assert.deepEqual([p.added.length, p.updated.length, p.removed.length], [1, 1, 1]);
  assert.equal(qOf(store, "a_lang.quiz.1").q, "Neue Formulierung der ersten Frage?");
  assert.equal(qOf(store, "a_lang.quiz.3").answer, 2);
  assert.equal(qOf(store, lastExamId("a_types")), undefined);
  assert.equal(Sync.plan(store, def).changes, 0, "zweiter Lauf ändert nichts mehr");
});

test("im Editor geänderte oder gelöschte Fragen bleiben unangetastet", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const store = s.app.store;
  // Trainer ändert a_lang.quiz.1 und löscht a_lang.quiz.2 im Editor
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  const n = node(tree, "a_lang");
  n.quiz[0].q = "Vom Trainer umformuliert?";
  n.quiz.splice(1, 1);
  assert.equal((await s.trainer.put("/api/tree", tree)).status, 200);

  // In den Dateien werden genau diese beiden Fragen ebenfalls geändert
  const def = changedDefaults((tr) => {
    node(tr, "a_lang").quiz[0].q = "Aus der Datei umformuliert?";
    node(tr, "a_lang").quiz[1].q = "Auch geändert?";
  });
  const p = Sync.apply(store, def);
  assert.equal(p.changes, 0);
  assert.deepEqual(p.keptChanged.map((x) => x.id), ["a_lang.quiz.1"]);
  assert.deepEqual(p.keptDeleted.map((x) => x.id), ["a_lang.quiz.2"]);
  assert.equal(qOf(store, "a_lang.quiz.1").q, "Vom Trainer umformuliert?");
  assert.equal(qOf(store, "a_lang.quiz.2"), undefined, "gelöschte Frage kommt nicht zurück");
});

test("aus den Dateien entfernt, aber in der Datenbank geändert → bleibt", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const store = srv.app.store;
  store.run("UPDATE questions SET q = ? WHERE id = ?", "Lokal angepasst?", lastExamId("a_types"));
  const p = Sync.apply(store, changedDefaults((tr) => node(tr, "a_types").exam.pop()));
  assert.equal(p.removed.length, 0);
  assert.equal(p.keptChanged[0].id, lastExamId("a_types"));
  assert.ok(qOf(store, lastExamId("a_types")));
});

test("gleiche Frage unter anderer ID (z. B. nach Export) wird nicht doppelt angelegt", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const store = srv.app.store;
  const def = changedDefaults((tr) => {
    // Frage 1 wurde gelöscht; Frage 2 rutscht auf Position 1 und bekommt deren ID
    const qs = node(tr, "a_lang").quiz;
    qs.splice(0, 2, { ...qs[1], id: "a_lang.quiz.1" });
  });
  const p = Sync.apply(store, def);
  assert.equal(p.added.length, 0);
  const rows = store.all("SELECT id FROM questions WHERE skill_id = 'a_lang' AND kind = 'quiz'");
  assert.equal(rows.length, 1, "nur noch eine Frage, keine Kopie");
});

test("ältere Datenbank ohne Baseline: gleiche Fragen werden einfach übernommen", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const store = srv.app.store;
  store.run("DELETE FROM meta WHERE key = ?", Sync.BASELINE_KEY);
  store.run("UPDATE questions SET q = ? WHERE id = ?", "Unbekannte Herkunft?", "a_lang.quiz.1");
  const p = Sync.apply(store, loadDefaultTree());
  assert.equal(p.changes, 0);
  assert.deepEqual(p.keptChanged.map((x) => x.id), ["a_lang.quiz.1"], "ohne Baseline im Zweifel nicht überschreiben");
  assert.ok(Object.keys(store.getMeta(Sync.BASELINE_KEY)).length > 200);
});

test("Vorschau und Abgleich per API nur für Trainer*innen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  assert.equal((await s.lehrling.get("/api/tree/sync")).status, 403);
  assert.equal((await s.lehrling.post("/api/tree/sync")).status, 403);
  const prev = await s.trainer.get("/api/tree/sync");
  assert.equal(prev.status, 200);
  assert.equal(prev.data.changes, 0);
  const run = await s.trainer.post("/api/tree/sync");
  assert.equal(run.status, 200);
  assert.ok(run.data.tree.nodes.length > 50);
});

// ── Export ──
const evalFiles = (content, exams) => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(content, ctx);
  vm.runInContext(exams, ctx);
  return ctx.window.SKILL_EXTRAS;
};
const normFile = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").replace(/\r\n/g, "\n");

test("Export einer unveränderten Datenbank ergibt exakt die bestehenden Dateien", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const { content, exams, unknown } = render(srv.app.store.readTree());
  assert.equal(content, normFile("content.js"));
  assert.equal(exams, normFile("exam-questions.js"));
  assert.equal(unknown.length, 0);
});

test("Export übernimmt Editor-Änderungen und freigegebene Fragen mit fester ID", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const created = await s.lehrling.post("/api/suggestions", { nodeId: "a_lang", kind: "exam", d: 3, q: "Eingereichte Prüfungsfrage?", options: ["falsch 1", "richtig", "falsch 2"], answer: 1 });
  await s.trainer.patch(`/api/suggestions/${created.data.id}`, { status: "accepted" });
  const tree = s.app.store.readTree();
  const { content, exams } = render(tree);
  assert.match(exams, /QI\("q_[0-9a-f]+", 3, "Eingereichte Prüfungsfrage\?", "richtig", "falsch 1", "falsch 2"\)/);

  // Die exportierten Dateien ergeben wieder dieselben Fragen (gleiche Fingerabdrücke und IDs)
  const ex = evalFiles(content, exams);
  const fromFiles = JSON.parse(JSON.stringify(ex.exams.a_lang)).map((q, i) => ({ id: q.id || `a_lang.exam.${i + 1}`, fp: Sync.fingerprint("exam", q) }));
  const fromDb = tree.nodes.find((n) => n.id === "a_lang").exam.map((q) => ({ id: q.id, fp: Sync.fingerprint("exam", q) }));
  assert.deepEqual(fromFiles, fromDb);
});

// ── Neue Standard-Skills (since) in bestehende Datenbanken übernehmen ──
// Simuliert eine Datenbank aus Version 1: ohne die Skills mit since: 2 und ohne Links auf sie
function asVersion1(store) {
  const def = loadDefaultTree();
  const fresh = new Set(def.nodes.filter((n) => (n.since || 1) > 1).map((n) => n.id));
  const nodes = def.nodes.filter((n) => !fresh.has(n.id)).map((n) => ({ ...n, prereqs: n.prereqs.filter((p) => !fresh.has(p)) }));
  const used = new Set(nodes.map((n) => n.track));
  store.writeTree({ ...def, tracks: def.tracks.filter((t) => used.has(t.id)), nodes });
  store.setMeta(Sync.VERSION_KEY, 1);
  return { def, fresh };
}

test("neue Standard-Skills werden übernommen, Fortschritt und Editor-Änderungen bleiben", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const store = s.app.store;
  const { def, fresh } = asVersion1(store);
  assert.ok(fresh.size > 40, "Version 2 bringt neue Skills");
  // Fortschritt und eine Editor-Änderung im alten Baum
  assert.equal((await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { set: ["a_lang.overview"] } })).status, 200);
  const old = store.readTree();
  old.nodes.find((n) => n.id === "a_lang").title = "Sprachen (bearbeitet)";
  store.writeTree(old);

  const r = Sync.applySkills(store, def);
  assert.equal(r.added.length, fresh.size);
  assert.ok(r.tracks.includes("infra") && r.tracks.includes("econ"));
  assert.ok(r.links.includes("i_net1 → c_net"), "bestehender Skill bekommt neue Voraussetzung");
  const tree = store.readTree();
  assert.equal(tree.nodes.length, def.nodes.length);
  assert.equal(tree.nodes.find((n) => n.id === "a_lang").title, "Sprachen (bearbeitet)");
  assert.deepEqual(tree.nodes.find((n) => n.id === "i_net1").reqs[0].lp, "INF-1");
  assert.ok(tree.nodes.find((n) => n.id === "m_plus").elective);
  assert.ok(store.checkedSet(s.lehrlingId).has("a_lang.overview"));
  // Fragen der neuen Skills kommen über den normalen Abgleich
  const q = Sync.apply(store, def);
  assert.ok(q.added.some((x) => x.skill === "i_net1"));
  assert.ok(qOf(store, "i_net1.exam.1"));

  // Ein danach gelöschter neuer Skill kommt nicht wieder
  const cur = store.readTree();
  store.writeTree({ ...cur, nodes: cur.nodes.filter((n) => n.id !== "w_startup") });
  assert.deepEqual(Sync.applySkills(store, def).added, []);
  assert.ok(!store.readTree().nodes.some((n) => n.id === "w_startup"));
});

test("frische Datenbank ist schon auf dem neuen Stand", async (t) => {
  const srv = await startServer();
  t.after(() => srv.stop());
  assert.equal(srv.app.store.getMeta(Sync.VERSION_KEY), loadDefaultTree().version);
  assert.deepEqual(Sync.applySkills(srv.app.store, loadDefaultTree()).added, []);
});
