// Browser-Logik ohne Browser: Änderungserkennung beim Speichern und Status-Berechnung
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { loadDefaultTree } = require("../server/defaults");

// core.js + shared.js + store.js in einer Sandbox laden
function loadClient() {
  const store = {};
  const ctx = {
    window: {}, console, location: { protocol: "http:" }, fetch: async () => { throw new Error("kein Netz"); },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    setTimeout, clearTimeout, URL
  };
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const f of ["js/shared.js", "js/core.js", "js/store.js"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
    if (f === "js/shared.js") ctx.window.STShared = ctx.window.STShared || ctx.STShared;
  }
  return ctx.window.ST;
}

test("nur Änderungen werden gesendet", () => {
  const ST = loadClient();
  const base = ST.normalizeState({ checked: { a: "t1", b: "t2" }, notes: { a: { text: "x", links: [] } }, settings: { autoCollapse: false } });
  const prev = ST.storeSnapshot(base);
  assert.equal(ST.storeDiff(prev, ST.storeSnapshot(base)), null, "nichts geändert");

  const next = ST.normalizeState(JSON.parse(JSON.stringify(base)));
  delete next.checked.a;
  next.checked.c = "t3";
  next.notes.a = { text: "neu", links: [], at: "x" };
  next.notes.b = { text: "b", links: [{ label: "", url: "https://example.org" }] };
  next.settings.autoCollapse = true;
  const d = JSON.parse(JSON.stringify(ST.storeDiff(prev, ST.storeSnapshot(next))));
  assert.deepEqual(d.checks, { set: ["c"], unset: ["a"] });
  assert.deepEqual(Object.keys(d.notes.upsert).sort(), ["a", "b"]);
  assert.deepEqual(d.notes.remove, []);
  assert.equal(d.settings.autoCollapse, true);

  // Nur der Zeitstempel einer Notiz geändert → nichts senden
  const same = ST.normalizeState(JSON.parse(JSON.stringify(base)));
  same.notes.a.at = "später";
  assert.equal(ST.storeDiff(prev, ST.storeSnapshot(same)), null);
});

test("Status: alle Skills sind offen, Quiz-Pflicht greift", () => {
  const ST = loadClient();
  ST.buildModel(loadDefaultTree());
  ST.state = ST.normalizeState({ version: 2, checked: {} });
  const withPrereq = ST.tree.nodes.find((n) => n.prereqs.length && ST.hasQuiz(n));
  assert.ok(ST.canEdit(withPrereq), "keine Sperre durch Voraussetzungen");
  assert.equal(ST.status(withPrereq), "available");
  for (const r of withPrereq.reqs) ST.state.checked[r.id] = "2026-01-01";
  assert.equal(ST.status(withPrereq), "quiz", "Quiz fehlt noch");
  ST.state.settings.quizRequired = false;
  assert.equal(ST.status(withPrereq), "done");
  ST.state.settings.quizRequired = true;
  ST.state.quiz[withPrereq.id] = { passed: true, at: "2026-01-02" };
  assert.equal(ST.status(withPrereq), "done");
});
