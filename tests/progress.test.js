// Fortschritt: einzelne Änderungen statt Komplett-Upload
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { withUsers } = require("./helpers");

test("abhaken und zurücknehmen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tree = (await s.lehrling.get("/api/tree")).data.tree;
  const ids = tree.nodes[0].reqs.map((r) => `${tree.nodes[0].id}.${r.k}`);
  const r = await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { set: ids } });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.data.checked).sort(), [...ids].sort());
  let st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(Object.keys(st.checked).length, ids.length);
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { unset: [ids[0]] } });
  st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(st.checked[ids[0]], undefined);
  assert.ok(st.checked[ids[1]]);
});

test("unbekannte Anforderungen werden abgelehnt (ganze Änderung)", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tree = (await s.lehrling.get("/api/tree")).data.tree;
  const good = `${tree.nodes[0].id}.${tree.nodes[0].reqs[0].k}`;
  const r = await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { set: [good, "gibt.esnicht"] } });
  assert.equal(r.status, 400);
  const st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(Object.keys(st.checked).length, 0, "Transaktion wurde zurückgerollt");
});

test("Notizen mit Links; nur http(s)-Links werden gespeichert", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const id = "a_lang.overview";
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { notes: { upsert: { [id]: { text: "Projekt X", links: [{ label: "Repo", url: "https://example.org" }, { label: "böse", url: "javascript:alert(1)" }] } } } });
  let st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(st.notes[id].text, "Projekt X");
  assert.deepEqual(st.notes[id].links.map((l) => l.url), ["https://example.org"]);
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { notes: { remove: [id] } });
  st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(st.notes[id], undefined);
});

test("Ansicht-Einstellungen gehören zum Konto", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { settings: { autoCollapse: true, collapsed: { 1: true, x: true } } });
  const st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(st.settings.autoCollapse, true);
  assert.deepEqual(st.settings.collapsed, { 1: true });
});

test("Lehrlinge können keinen kompletten Stand hochladen (keine gefälschten Quiz/Prüfungen)", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const fake = { checked: {}, quiz: { a_lang: { passed: true } }, exams: [{ year: 1, sem: 1, total: 10, correct: 10, pct: 100, grade: 1 }] };
  assert.equal((await s.lehrling.put(`/api/progress/${s.lehrlingId}`, fake)).status, 403);
  // Unbekannte Felder im PATCH werden ignoriert
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { quiz: fake.quiz, exams: fake.exams });
  const st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.deepEqual(st.quiz, {});
  assert.deepEqual(st.exams, []);
});

test("Trainer*innen dürfen importieren; Zurücksetzen löscht Haken, Notizen und Quizzes", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const raw = { checked: { "a_lang.overview": "2026-01-01T10:00:00.000Z" }, notes: { "a_lang.overview": { text: "alt", links: [] } }, quiz: { a_lang: { passed: true, at: "2026-01-02T10:00:00.000Z" } } };
  const imp = await s.trainer.put(`/api/progress/${s.lehrlingId}`, raw);
  assert.equal(imp.status, 200);
  assert.equal(imp.data.checked["a_lang.overview"], "2026-01-01T10:00:00.000Z");
  assert.ok(imp.data.quiz.a_lang.passed);
  const reset = await s.lehrling.del(`/api/progress/${s.lehrlingId}`);
  assert.equal(reset.status, 200);
  assert.deepEqual(reset.data.checked, {});
  assert.deepEqual(reset.data.notes, {});
  assert.deepEqual(reset.data.quiz, {});
});

test("abgehakte Anforderungen bleiben erhalten, wenn sie aus dem Baum verschwinden", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { set: ["a_lang.overview"] } });
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  const n = tree.nodes.find((x) => x.id === "a_lang");
  const removed = n.reqs.shift();
  assert.equal((await s.trainer.put("/api/tree", tree)).status, 200);
  assert.ok((await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data.checked["a_lang.overview"], "Haken bleibt gespeichert");
  n.reqs.unshift(removed);
  await s.trainer.put("/api/tree", tree);
  assert.ok((await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data.checked["a_lang.overview"]);
});

test("„angeschaut“ für Anforderungen und Skills – Abhaken ersetzt die Markierung", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const url = `/api/progress/${s.lehrlingId}`;
  let r = await s.lehrling.patch(url, { seen: { set: ["a_lang.overview", "a_lang.paradigms", "i_net1"] } });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.data.seen).sort(), ["a_lang.overview", "a_lang.paradigms", "i_net1"]);
  let st = (await s.lehrling.get(url)).data;
  assert.ok(st.seen["i_net1"] && st.seen["a_lang.overview"]);
  // Abhaken entfernt „angeschaut“, und Erledigtes lässt sich nicht als angeschaut markieren
  await s.lehrling.patch(url, { checks: { set: ["a_lang.overview"] } });
  r = await s.lehrling.patch(url, { seen: { set: ["a_lang.overview"], unset: ["a_lang.paradigms"] } });
  st = (await s.lehrling.get(url)).data;
  assert.equal(st.seen["a_lang.overview"], undefined);
  assert.equal(st.seen["a_lang.paradigms"], undefined);
  assert.ok(st.seen["i_net1"]);
  // Unbekannte IDs werden abgelehnt, Zurücksetzen löscht auch „angeschaut“
  assert.equal((await s.lehrling.patch(url, { seen: { set: ["gibt_es_nicht"] } })).status, 400);
  assert.equal((await s.lehrling.del(url)).status, 200);
  assert.deepEqual((await s.lehrling.get(url)).data.seen, {});
});
