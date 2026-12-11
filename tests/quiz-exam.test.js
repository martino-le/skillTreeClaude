// Quiz und Semesterprüfungen: Lösungen bleiben am Server, bewertet wird dort
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { withUsers } = require("./helpers");
const SH = require("../js/shared.js");

// Eine sicher falsche Antwort für jeden Fragetyp
function wrongAnswer(q) {
  const n = q.options.length;
  const t = SH.qType(q);
  if (t === "multiple") return q.answers.length > 1 ? q.answers.slice(1) : [(q.answers[0] + 1) % n];
  if (t === "dragdrop") {
    const a = [...q.answers];
    const other = q.options.findIndex((o, i) => !a.includes(i) && o !== q.options[a[0]]);
    if (other >= 0) a[0] = other; else a.reverse();
    return a;
  }
  return (q.answer + 1) % n;
}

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
  assert.ok(all.every((q) => !("answer" in q) && !("answers" in q) && q.id && q.options.length >= 2));
  const dd = all.find((q) => q.type === "dragdrop");
  assert.ok(dd && dd.gaps >= 1, "Drag & Drop: Zahl der Lücken, aber keine Lösung");
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  assert.ok(tt.nodes.flatMap((n) => [...n.quiz, ...n.exam]).every((q) => SH.validQ(q)));
});

test("Semesterprüfung: Fragen ohne Lösungen, Bewertung am Server, nur einmal abgeben", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const start = await s.lehrling.post("/api/exams", { year: 1, sem: 1, level: "mix", count: 10 });
  assert.equal(start.status, 201);
  assert.equal(start.data.questions.length, 10);
  assert.ok(start.data.questions.every((q) => !("answer" in q)));

  // Lösungen aus der Datenbank (nur im Test sichtbar): 7 richtig, 3 falsch
  const stored = JSON.parse(s.app.store.get("SELECT questions FROM exam_attempts WHERE id = ?", start.data.id).questions);
  const answers = Object.fromEntries(stored.map((q, i) => [i, i < 7 ? SH.solution(q) : wrongAnswer(q)]));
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

test("Üben: Antwort wird sofort geprüft, Lösung zurück, Statistik je Frage, keine Prüfung gespeichert", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  const q = tt.nodes.find((n) => n.id === "i_net1").exam[0];
  const wrong = (q.answer + 1) % q.options.length;
  let r = await s.lehrling.post("/api/practice/check", { id: q.id, answer: wrong });
  assert.equal(r.status, 200);
  assert.equal(r.data.correct, false);
  assert.equal(r.data.answer, q.answer, "richtige Antwort kommt sofort");
  assert.deepEqual([r.data.stats.n, r.data.stats.ok, r.data.stats.lastOk], [1, 0, false]);
  r = await s.lehrling.post("/api/practice/check", { id: q.id, answer: q.answer });
  assert.equal(r.data.correct, true);
  assert.deepEqual([r.data.stats.n, r.data.stats.ok, r.data.stats.lastOk], [2, 1, true]);
  const url = `/api/progress/${s.lehrlingId}`;
  let st = (await s.lehrling.get(url)).data;
  assert.equal(st.practice[q.id].n, 2);
  assert.deepEqual(st.exams, [], "Üben erzeugt keine Prüfung");
  // Ungültiges wird abgelehnt
  assert.equal((await s.lehrling.post("/api/practice/check", { id: "gibt.es.nicht", answer: 0 })).status, 404);
  assert.equal((await s.lehrling.post("/api/practice/check", { id: q.id, answer: 99 })).status, 400);
  // Zurücksetzen löscht auch die Übungsstatistik
  await s.lehrling.del(url);
  st = (await s.lehrling.get(url)).data;
  assert.deepEqual(st.practice, {});
});

test("🎯 Geübt: wird vermerkt, sobald alle Übungsfragen eines Skills richtig sind, und bleibt danach", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  const n = tt.nodes.find((x) => x.id === "i_net1");
  const qs = [...n.quiz, ...n.exam];
  const check = (q, answer) => s.lehrling.post("/api/practice/check", { id: q.id, answer });
  // Alle bis auf die letzte richtig → noch nicht geübt
  for (const q of qs.slice(0, -1)) {
    const r = await check(q, SH.solution(q));
    assert.equal(r.data.newlyPracticed, false);
    assert.equal(r.data.practiced, null);
  }
  const last = qs[qs.length - 1];
  assert.equal((await check(last, wrongAnswer(last))).data.practiced, null, "falsch → noch nicht geübt");
  const r = await check(last, SH.solution(last));
  assert.equal(r.data.newlyPracticed, true, "jetzt alle richtig");
  assert.ok(r.data.practiced);
  // Spätere Fehler nehmen die Markierung nicht weg
  const again = await check(qs[0], wrongAnswer(qs[0]));
  assert.equal(again.data.correct, false);
  assert.equal(again.data.practiced, r.data.practiced);
  assert.equal(again.data.newlyPracticed, false);
  const url = `/api/progress/${s.lehrlingId}`;
  assert.equal((await s.lehrling.get(url)).data.practiced.i_net1, r.data.practiced);
  // Nur Zurücksetzen löscht sie
  await s.lehrling.del(url);
  assert.deepEqual((await s.lehrling.get(url)).data.practiced, {});
});

test("Semesterprüfung „Sehr schwer“ (Stufe 4) lässt sich starten und abgeben", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const start = await s.lehrling.post("/api/exams", { year: 4, sem: 1, level: "4", count: 10 });
  assert.equal(start.status, 201);
  assert.equal(start.data.level, "4");
  assert.equal(start.data.questions.length, 10);
  assert.ok(start.data.questions.every((q) => q.d === 4 && !("answer" in q)));
  const r = await s.lehrling.post(`/api/exams/${start.data.id}/submit`, { answers: {} });
  assert.equal(r.status, 200);
  assert.equal(r.data.rec.level, "4");
});

test("Lernblöcke: richtig → ein Block weiter bis Block 5 (fertig), falsch → zurück in Block 1", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  const [q] = tt.nodes.find((n) => n.id === "i_net1").exam;
  const right = () => s.lehrling.post("/api/practice/check", { id: q.id, answer: q.answer });
  const wrong = () => s.lehrling.post("/api/practice/check", { id: q.id, answer: (q.answer + 1) % q.options.length });
  // Neue Frage liegt in Block 1; falsch bleibt sie dort
  let r = await wrong();
  assert.deepEqual([r.data.fromBox, r.data.box, r.data.finished], [1, 1, false]);
  // Viermal richtig: 1 → 2 → 3 → 4 → 5, erst der letzte Schritt meldet „fertig“
  for (const to of [2, 3, 4, 5]) {
    r = await right();
    assert.deepEqual([r.data.fromBox, r.data.box], [to - 1, to]);
    assert.equal(r.data.finished, to === 5);
    assert.equal(r.data.stats.box, to);
  }
  // In Block 5 bleibt sie bei richtiger Antwort, ohne erneut „fertig“ zu melden
  r = await right();
  assert.deepEqual([r.data.fromBox, r.data.box, r.data.finished], [5, 5, false]);
  const url = `/api/progress/${s.lehrlingId}`;
  assert.equal((await s.lehrling.get(url)).data.practice[q.id].box, 5);
  // Falsch → zurück in Block 1
  r = await wrong();
  assert.deepEqual([r.data.fromBox, r.data.box], [5, 1]);
  assert.equal((await s.lehrling.get(url)).data.practice[q.id].box, 1);
});

test("Lernblöcke: ältere Datenbank bekommt die Spalte nachgerüstet", () => {
  const { DatabaseSync } = require("node:sqlite");
  const fs = require("fs"), os = require("os"), path = require("path");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "skilltree-box-"));
  const old = new DatabaseSync(path.join(dir, "skilltree.db"));
  old.exec(`CREATE TABLE practice (user_id TEXT NOT NULL, question_id TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
    ok INTEGER NOT NULL DEFAULT 0, last_ok INTEGER NOT NULL DEFAULT 0, last_at TEXT NOT NULL, PRIMARY KEY (user_id, question_id));
    INSERT INTO practice VALUES ('u', 'a', 2, 1, 1, 't'), ('u', 'b', 1, 0, 0, 't');`);
  old.close();
  const store = require("../server/db").open(dir, { log: () => {} });
  try {
    const rows = store.all("SELECT question_id, box FROM practice ORDER BY question_id");
    assert.deepEqual(rows.map((x) => [x.question_id, x.box]), [["a", 2], ["b", 1]], "zuletzt richtig → Block 2, sonst Block 1");
  } finally { store.close(); }
});
