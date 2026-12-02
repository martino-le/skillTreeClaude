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
  const noAnswers = SH.buildModel({ ...tree, nodes: tree.nodes.map((n) => ({ ...n, quiz: n.quiz.map(({ answer, ...q }) => q), exam: n.exam.map(({ answer, ...q }) => q) })) });
  for (const sem of SH.semesters(model)) {
    const semNA = SH.semesters(noAnswers).find((x) => x.key === sem.key);
    assert.deepEqual(SH.examCounts(noAnswers, semNA, false, { requireAnswer: false }), SH.examCounts(model, sem, false), sem.key);
  }
  // ohne answer ist eine Frage für die echte Prüfung nicht gültig
  assert.equal(SH.fachQuestions(noAnswers.nodes).length, 0);
});

test("Lehrplanfragen haben die richtige Antwort und eindeutige Optionen", () => {
  const model = SH.buildModel(loadDefaultTree());
  const sem = SH.semesters(model)[0];
  const qs = SH.genQuestions(model, sem.nodes);
  assert.ok(qs.length > 20);
  for (const q of qs) {
    assert.equal(new Set(q.options).size, q.options.length, q.q);
    assert.ok(q.options.length >= 3);
    assert.equal(q.answer, 0);
  }
});

test("Auswahl verteilt die Fragen über die Skills", () => {
  const model = SH.buildModel(loadDefaultTree());
  const sem = SH.semesters(model).find((x) => x.nodes.length >= 5);
  const pool = SH.examPool(model, sem, "mix", true);
  const picked = SH.pickQuestions(pool, sem.nodes.length);
  assert.equal(picked.length, sem.nodes.length);
  assert.equal(new Set(picked.map((q) => q.node)).size, sem.nodes.length, "je Skill eine Frage");
});

test("Standardfragen: vier Antworten, gültige Lösung, stabile IDs", () => {
  const tree = loadDefaultTree();
  const ids = new Set();
  for (const n of tree.nodes) for (const q of [...n.quiz, ...n.exam]) {
    assert.equal(q.options.length, 4, `${n.id}: ${q.q}`);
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
