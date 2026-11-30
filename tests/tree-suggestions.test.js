// Skilltree bearbeiten und eingereichte Fragen
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { withUsers } = require("./helpers");

const question = { nodeId: "a_lang", kind: "quiz", q: "Welche Sprache nutzt die JVM?", options: ["Java", "C#", "Go", "Rust"], answer: 0 };

test("nur Trainer*innen ändern den Skilltree; Frage-IDs bleiben beim Speichern erhalten", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  assert.equal((await s.lehrling.put("/api/tree", tree)).status, 403);
  assert.equal((await s.lehrling.del("/api/tree")).status, 403);
  const before = tree.nodes[0].quiz.map((q) => q.id);
  // Editor liefert Fragen ohne ID (Textformat) → gleiche Frage behält ihre ID
  tree.nodes[0].quiz = tree.nodes[0].quiz.map(({ id, ...q }) => q);
  tree.nodes[0].title = "Geänderter Titel";
  const r = await s.trainer.put("/api/tree", tree);
  assert.equal(r.status, 200);
  assert.equal(r.data.tree.nodes[0].title, "Geänderter Titel");
  assert.deepEqual(r.data.tree.nodes[0].quiz.map((q) => q.id), before);
  const reset = await s.trainer.del("/api/tree");
  assert.notEqual(reset.data.tree.nodes[0].title, "Geänderter Titel");
});

test("ungültige Bäume werden abgelehnt", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  const bad = structuredClone(tree);
  bad.nodes[0].quiz[0].answer = 9;
  assert.equal((await s.trainer.put("/api/tree", bad)).status, 400);
  const dup = structuredClone(tree);
  dup.nodes[1].id = dup.nodes[0].id;
  assert.equal((await s.trainer.put("/api/tree", dup)).status, 400);
  assert.equal((await s.trainer.put("/api/tree", { nodes: [] })).status, 400);
});

test("Frage einreichen, nur eigene sehen, Trainer gibt frei → Frage im Skilltree", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const created = await s.lehrling.post("/api/suggestions", { ...question, author: { id: "faelschung", name: "Jemand" } });
  assert.equal(created.status, 201);
  assert.equal(created.data.author.id, s.lehrlingId, "Verfasser*in kommt aus der Sitzung");

  const other = s.client();
  await other.post("/api/register", { name: "Otto Anders", password: "abcdef1" });
  assert.equal((await other.get("/api/suggestions")).data.suggestions.length, 0);
  assert.equal((await s.lehrling.get("/api/suggestions")).data.suggestions.length, 1);
  assert.equal((await other.del(`/api/suggestions/${created.data.id}`)).status, 403);
  assert.equal((await s.lehrling.patch(`/api/suggestions/${created.data.id}`, { status: "accepted" })).status, 403);

  const acc = await s.trainer.patch(`/api/suggestions/${created.data.id}`, { status: "accepted", note: "Danke!", q: "Welche Sprache läuft auf der JVM?", options: question.options, answer: 0, kind: "quiz" });
  assert.equal(acc.status, 200);
  assert.equal(acc.data.status, "accepted");
  assert.equal(acc.data.decidedBy, "Ausbilderin");
  const node = (await s.trainer.get("/api/tree")).data.tree.nodes.find((n) => n.id === "a_lang");
  const added = node.quiz.find((q) => q.sid === created.data.id);
  assert.ok(added, "Frage wurde übernommen");
  assert.equal(added.q, "Welche Sprache läuft auf der JVM?");
  // nochmal freigeben fügt die Frage nicht doppelt ein
  await s.trainer.patch(`/api/suggestions/${created.data.id}`, { status: "accepted" });
  const again = (await s.trainer.get("/api/tree")).data.tree.nodes.find((n) => n.id === "a_lang");
  assert.equal(again.quiz.filter((q) => q.sid === created.data.id).length, 1);
  // Freigegebene Frage kann der Lehrling nicht mehr zurückziehen
  assert.equal((await s.lehrling.del(`/api/suggestions/${created.data.id}`)).status, 403);
});

test("eingereichte Fragen werden geprüft", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  assert.equal((await s.lehrling.post("/api/suggestions", { ...question, nodeId: "gibtsnicht" })).status, 400);
  assert.equal((await s.lehrling.post("/api/suggestions", { ...question, options: ["A"] })).status, 400);
  assert.equal((await s.lehrling.post("/api/suggestions", { ...question, options: ["A", "a"] })).status, 400);
  assert.equal((await s.lehrling.post("/api/suggestions", { ...question, answer: 7 })).status, 400);
  const ok = await s.lehrling.post("/api/suggestions", question);
  assert.equal((await s.lehrling.del(`/api/suggestions/${ok.data.id}`)).status, 200, "eigene offene Einreichung zurückziehen");
});
