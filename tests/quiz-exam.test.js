// Quiz und Semesterprüfungen: Lösungen bleiben am Server, bewertet wird dort
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { withUsers } = require("./helpers");

const SKILL = "a_lang";

async function checkAll(s, skillId) {
  const tree = (await s.lehrling.get("/api/tree")).data.tree;
  const n = tree.nodes.find((x) => x.id === skillId);
  await s.lehrling.patch(`/api/progress/${s.lehrlingId}`, { checks: { set: n.reqs.map((r) => `${skillId}.${r.k}`) } });
  return n;
}
async function solutions(s, skillId) {
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  return Object.fromEntries(tree.nodes.find((x) => x.id === skillId).quiz.map((q) => [q.id, q.answer]));
}

test("Quiz-Endpunkt gibt es nicht mehr", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  assert.equal((await s.lehrling.post(`/api/quiz/${SKILL}`, { answers: {} })).status, 404);
});

test("der Baum für Lehrlinge enthält keine Lösungen, der für Trainer*innen schon", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const lt = (await s.lehrling.get("/api/tree")).data.tree;
  const all = lt.nodes.flatMap((n) => [...n.quiz, ...n.exam]);
  assert.ok(all.length > 100);
  assert.ok(all.every((q) => !("answer" in q) && q.id && q.options.length >= 2));
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  assert.ok(tt.nodes.flatMap((n) => [...n.quiz, ...n.exam]).every((q) => Number.isInteger(q.answer)));
});

test("Semesterprüfung: Fragen ohne Lösungen, Bewertung am Server, nur einmal abgeben", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const start = await s.lehrling.post("/api/exams", { year: 1, sem: 1, level: "mix", count: 10, gen: true });
  assert.equal(start.status, 201);
  assert.equal(start.data.questions.length, 10);
  assert.ok(start.data.questions.every((q) => !("answer" in q)));

  // Lösungen aus der Datenbank (nur im Test sichtbar): 7 richtig, 3 falsch
  const stored = JSON.parse(s.app.store.get("SELECT questions FROM exam_attempts WHERE id = ?", start.data.id).questions);
  const answers = Object.fromEntries(stored.map((q, i) => [i, i < 7 ? q.answer : (q.answer + 1) % q.options.length]));
  const sub = await s.lehrling.post(`/api/exams/${start.data.id}/submit`, { answers });
  assert.equal(sub.status, 200);
  assert.equal(sub.data.rec.correct, 7);
  assert.equal(sub.data.rec.pct, 70);
  assert.equal(sub.data.rec.grade, 3, "70 % = Befriedigend");
  assert.equal(sub.data.review.length, 10);
  assert.equal((await s.lehrling.post(`/api/exams/${start.data.id}/submit`, { answers })).status, 409);

  const st = (await s.lehrling.get(`/api/progress/${s.lehrlingId}`)).data;
  assert.equal(st.exams.length, 1);
  assert.equal(st.exams[0].grade, 3);
});

test("fremde Prüfungen kann man nicht abgeben", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const start = await s.lehrling.post("/api/exams", { year: 1, sem: 1, level: "2", count: 5 });
  assert.equal((await s.trainer.post(`/api/exams/${start.data.id}/submit`, { answers: {} })).status, 404);
});

test("ungültige Prüfungsanfragen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  assert.equal((await s.lehrling.post("/api/exams", { year: 9, sem: 1 })).status, 400);
  assert.equal((await s.lehrling.post("/api/exams/xgibtsnicht/submit", { answers: {} })).status, 404);
});
