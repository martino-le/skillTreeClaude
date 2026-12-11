// Fragetypen aus Quiz Realms (Multiple Choice, Lückentext, Drag & Drop) und die Übernahme der Fragen
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SH = require("../js/shared.js");
const { withUsers } = require("./helpers");
const { convert, migrate, PREFIX } = require("../tools/import-quizrealms");

const multi = { type: "multiple", q: "Welche sind Farben?", options: ["Rot", "Hund", "Blau", "Katze"], answers: [0, 2] };
const drop = { type: "dropdown", q: "Der Himmel ist @_.", options: ["blau", "grün", "kariert"], answer: 0 };
const drag = SH.dragdropFrom("Erst @_, dann @_.", ["A", "B"], ["C"]);

test("Fragetypen: Gültigkeit", () => {
  for (const q of [multi, drop, drag]) assert.equal(SH.questionError(q), null, q.q);
  assert.ok(SH.validQ({ q: "x", options: ["a", "b"], answer: 1 }), "Single Choice ohne type");
  assert.ok(!SH.validQ({ ...multi, answers: [] }));
  assert.ok(!SH.validQ({ ...multi, answers: [0, 0] }));
  assert.ok(!SH.validQ({ ...drag, answers: [drag.answers[0]] }), "Drag & Drop braucht je Lücke einen Begriff");
  assert.match(SH.questionError({ ...drop, q: "@_ und @_" }), /höchstens eine Lücke/);
  assert.match(SH.questionError({ ...multi, type: "quatsch" }), /Unbekannter Fragetyp/);
});

test("Fragetypen: Bewertung", () => {
  assert.ok(SH.isCorrect(multi, [2, 0]), "Reihenfolge egal");
  assert.ok(!SH.isCorrect(multi, [0]), "unvollständig ist falsch");
  assert.ok(!SH.isCorrect(multi, [0, 1, 2]), "zu viel ist falsch");
  assert.ok(SH.isCorrect(drop, 0) && SH.isCorrect(drop, [0]) && !SH.isCorrect(drop, 1));
  assert.ok(SH.isCorrect(drag, drag.answers));
  assert.ok(!SH.isCorrect(drag, [...drag.answers].reverse()), "Reihenfolge der Lücken zählt");
  assert.equal(SH.sanitizeAnswer(drag, [drag.answers[0], drag.answers[0]]), null, "ein Begriff nur einmal");
  assert.equal(SH.sanitizeAnswer(multi, [9]), null);
  // gleiche Begriffe in zwei Lücken dürfen vertauscht werden
  const same = SH.dragdropFrom("@_ und @_", ["X", "X"], ["Y"]);
  assert.ok(SH.isCorrect(same, [...same.answers].reverse()));
  assert.equal(SH.answerText(drag, drag.answers), "1: A · 2: B");
  assert.equal(SH.answerText(multi, [2, 0]), "Rot · Blau");
});

test("Drag & Drop: Begriffe fest gemischt, Lösung nicht an der Reihenfolge erkennbar", () => {
  const again = SH.dragdropFrom("Erst @_, dann @_.", ["A", "B"], ["C"]);
  assert.deepEqual(again, drag, "gleiche Eingabe → gleiche Reihenfolge");
  assert.deepEqual(drag.answers.map((i) => drag.options[i]), ["A", "B"]);
});

test("Server: Üben und Prüfung mit den neuen Fragetypen", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tt = (await s.trainer.get("/api/tree")).data.tree;
  const all = tt.nodes.flatMap((n) => n.exam.map((q) => ({ ...q, node: n.id })));
  for (const type of ["multiple", "dropdown", "dragdrop"]) {
    const q = all.find((x) => x.type === type);
    assert.ok(q, `es gibt ${type}-Fragen`);
    const right = await s.lehrling.post("/api/practice/check", { id: q.id, answer: SH.solution(q) });
    assert.equal(right.status, 200);
    assert.equal(right.data.correct, true, type);
    assert.deepEqual(right.data.answer, SH.solution(q));
    assert.equal((await s.lehrling.post("/api/practice/check", { id: q.id, answer: "quatsch" })).status, 400);
  }
  // Prüfung: Fragen mit Typ, ohne Lösung; Bewertung je Typ
  const start = await s.lehrling.post("/api/exams", { year: 1, sem: 1, level: "mix", count: "all" });
  assert.equal(start.status, 201);
  assert.ok(start.data.questions.some((q) => q.type === "multiple"));
  assert.ok(start.data.questions.every((q) => !("answer" in q) && !("answers" in q)));
  const stored = JSON.parse(s.app.store.get("SELECT questions FROM exam_attempts WHERE id = ?", start.data.id).questions);
  const answers = Object.fromEntries(stored.map((q, i) => [i, SH.solution(q)]));
  const sub = await s.lehrling.post(`/api/exams/${start.data.id}/submit`, { answers });
  assert.equal(sub.data.rec.correct, stored.length);
  assert.equal(sub.data.rec.grade, 1);
});

test("Editor: Fragetypen werden gespeichert und kommen unverändert zurück", async (t) => {
  const s = await withUsers();
  t.after(() => s.stop());
  const tree = (await s.trainer.get("/api/tree")).data.tree;
  const n = tree.nodes.find((x) => x.id === "a_lang");
  n.exam = [...n.exam, { ...multi, d: 3 }, { ...drop, d: 1 }, { ...drag, d: 2 }];
  assert.equal((await s.trainer.put("/api/tree", tree)).status, 200);
  const back = (await s.trainer.get("/api/tree")).data.tree.nodes.find((x) => x.id === "a_lang").exam.slice(-3);
  assert.deepEqual(back.map(({ id, ...q }) => q), [{ ...multi, d: 3 }, { ...drop, d: 1 }, { ...drag, d: 2 }]);
  // ungültige Frage wird abgelehnt
  n.exam = [...n.exam, { type: "dragdrop", q: "ohne Lücke", options: ["a", "b"], answers: [0] }];
  assert.equal((await s.trainer.put("/api/tree", tree)).status, 400);
});

test("Übernahme aus Quiz Realms: Typen, Duplikate, wiederholbar", () => {
  assert.deepEqual(convert({ id: "m", type: "multiple", text: "Welche?", options: ["a", "b", "c"], answers: [2, 0], difficulty: 3 }).item,
    { id: PREFIX + "m", type: "multiple", q: "Welche?", options: ["a", "b", "c"], answers: [0, 2], d: 3 });
  const dd = convert({ id: "d", type: "dragdrop", text: "@_ vor @_", blanks: ["x", "y"], distractors: ["z"], difficulty: 2 }).item;
  assert.deepEqual(dd.answers.map((i) => dd.options[i]), ["x", "y"]);
  assert.match(convert({ id: "bad", type: "dragdrop", text: "keine Lücke", blanks: ["x", "y"], distractors: ["z"] }).reason, /Lücke/);

  // Kleines Quiz-Realms-Projekt im Temp-Ordner; der Import liest die echten Dateien dieses Projekts nicht um
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qr-"));
  fs.mkdirSync(path.join(dir, "Data"));
  const existingText = SH.buildModel(require("../server/defaults").loadDefaultTree()).nodes.find((n) => n.exam.length).exam[0].q;
  fs.writeFileSync(path.join(dir, "Data", "questions.generated.json"), JSON.stringify({ questions: [
    { id: "dup", skill: "a_lang", text: existingText, options: ["a", "b"], answer: 0 },
    { id: "noskill", skill: "", text: "Ohne Skill?", options: ["a", "b"], answer: 0 },
    { id: "new1", skill: "a_lang", type: "dropdown", text: "Neu @_?", options: ["a", "b"], answer: 1, difficulty: 2 }
  ] }));
  const r = migrate({ source: dir, dbFile: null, dryRun: true, log: () => {} });
  assert.equal(r.added.length, 1);
  assert.equal(r.duplicates.length, 1);
  assert.equal(r.unmapped.length, 1);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("Übernahme aus Quiz Realms ist in den Standardfragen und ein erneuter Lauf ändert nichts", () => {
  const src = path.join(__dirname, "..", "..", "quiz-realms");
  if (!fs.existsSync(path.join(src, "Data"))) return;   // Nachbarprojekt nicht vorhanden (z. B. in der CI)
  const r = migrate({ source: src, dbFile: null, dryRun: true, log: () => {} });
  assert.equal(r.added.length, 0, "alles schon übernommen");
  assert.equal(r.unmapped.length, 0);
});
