// Gemeinsame Logik (Browser + Server): Semester, Noten, Fragenpool
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const SH = require("../js/shared.js");
const { loadDefaultTree } = require("../server/defaults");

test("Semester aus „Wann“", () => {
  assert.deepEqual([...SH.semTags({ wann: "1. Semester" })], ["s1"]);
  assert.deepEqual([...SH.semTags({ wann: "1.–2. Semester" })].sort(), ["s1", "s2"]);
  assert.deepEqual([...SH.semTags({ wann: "Ziel" })], ["ziel"]);
  assert.deepEqual([...SH.semTags({})], ["none"]);
  assert.deepEqual([...SH.nodeSemesters({ reqs: [{ wann: "1. Semester" }] })], [1]);
  assert.deepEqual([...SH.nodeSemesters({ reqs: [{ wann: "Ziel" }] })], [2]);
  assert.deepEqual([...SH.nodeSemesters({ reqs: [{ wann: "" }] })].sort(), [1, 2]);
});

test("Notenschlüssel (österreichische Skala)", () => {
  const g = (p) => SH.gradeOf(p).g;
  assert.equal(g(100), 1); assert.equal(g(89), 1); assert.equal(g(88), 2);
  assert.equal(g(76), 2); assert.equal(g(75), 3); assert.equal(g(63), 3);
  assert.equal(g(62), 4); assert.equal(g(50), 4); assert.equal(g(49), 5); assert.equal(g(0), 5);
  assert.equal(SH.gradeName(4), "Genügend");
});

test("Fragenpool: Zählen ohne Lösungen ergibt dasselbe wie mit", () => {
  const tree = loadDefaultTree();
  const model = SH.buildModel(tree);
  const noAnswers = SH.buildModel({ ...tree, nodes: tree.nodes.map((n) => ({ ...n, quiz: n.quiz.map(({ answer, answers, ...q }) => q), exam: n.exam.map(({ answer, answers, ...q }) => q) })) });
  for (const sem of SH.semesters(model)) {
    const semNA = SH.semesters(noAnswers).find((x) => x.key === sem.key);
    assert.deepEqual(SH.examCounts(noAnswers, semNA, { requireAnswer: false }), SH.examCounts(model, sem), sem.key);
  }
  // ohne answer ist eine Frage für die echte Prüfung nicht gültig
  assert.equal(SH.fachQuestions(noAnswers.nodes).length, 0);
});

test("Auswahl verteilt die Fragen über die Skills", () => {
  const model = SH.buildModel(loadDefaultTree());
  const sem = SH.semesters(model).find((x) => x.nodes.length >= 5);
  const pool = SH.examPool(model, sem, "mix");
  const withQ = new Set(pool.map((q) => q.node)).size;
  assert.ok(withQ >= 5);
  const picked = SH.pickQuestions(pool, withQ);
  assert.equal(picked.length, withQ);
  assert.equal(new Set(picked.map((q) => q.node)).size, withQ, "je Skill eine Frage");
});

test("Keine automatisch erzeugten Lehrplanfragen mehr", () => {
  const model = SH.buildModel(loadDefaultTree());
  assert.equal(SH.genQuestions, undefined);
  for (const sem of SH.semesters(model)) assert.ok(SH.examPool(model, sem, "mix").every((q) => q.kind === "fach"), sem.key);
});

test("Standardfragen: vier Antworten, gültige Lösung, stabile IDs", () => {
  const tree = loadDefaultTree();
  const ids = new Set();
  for (const n of tree.nodes) for (const q of [...n.quiz, ...n.exam]) {
    // Single Choice und Lückentext: vier Antworten; Multiple Choice und Drag & Drop: 2–6 Optionen
    if (SH.usesAnswers(q)) assert.ok(q.options.length >= 2 && q.options.length <= 6, `${n.id}: ${q.q}`);
    else assert.equal(q.options.length, 4, `${n.id}: ${q.q}`);
    assert.equal(SH.questionError(q), null, q.q);
    assert.ok(SH.validQ(q), q.q);
    assert.ok(!ids.has(q.id), "doppelte ID " + q.id);
    ids.add(q.id);
  }
});

test("Wahlfächer zählen nicht für den Schlussstein", () => {
  const model = SH.buildModel(loadDefaultTree());
  const cap = model.nodes.find((n) => n.requiresAll);
  const anc = SH.ancestors(model, cap.id);
  const electives = model.nodes.filter((n) => n.elective);
  assert.ok(electives.length >= 3);
  for (const n of electives) assert.ok(!anc.has(n.id), `${n.id} darf nicht Voraussetzung für ${cap.id} sein`);
  assert.ok(anc.has("i_net1") && anc.has("w_money"), "neue Pflicht-Skills gehören dazu");
});

test("Stufe 4 „Sehr schwer“: alle Fragen von LAP-Wiederholung, je Skill mindestens zwei, eigene Prüfungsart", () => {
  const tree = loadDefaultTree();
  const lap = tree.nodes.find((n) => n.id === "l_repeat");
  assert.equal(lap.quiz.length, 0, "frühere Quizfragen sind jetzt Prüfungsfragen der Stufe 4");
  assert.ok(lap.exam.length >= 15);
  assert.ok(lap.exam.every((q) => q.d === 4), "alle Fragen des Skills auf Stufe 4");
  assert.equal(SH.LEVELS[4], "Sehr schwer");
  for (const n of tree.nodes.filter((x) => !x.requiresAll)) {
    assert.ok(n.exam.filter((q) => q.d === 4).length >= 2, `${n.id}: mindestens zwei Fragen der Stufe 4`);
  }
  const model = SH.buildModel(tree);
  for (const sem of SH.semesters(model)) {
    const c = SH.examCounts(model, sem);
    assert.ok(c[4] >= 2 * sem.nodes.filter((n) => !n.requiresAll).length, sem.key);
    assert.ok(SH.examPool(model, sem, "4").every((q) => q.d === 4));
    assert.equal(c.mix, c[1] + c[2] + c[3] + c[4], "Gemischt enthält auch Stufe 4");
  }
});
