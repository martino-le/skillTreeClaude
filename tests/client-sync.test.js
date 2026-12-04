// Browser-Logik ohne Browser: Änderungserkennung beim Speichern und Status-Berechnung
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { loadDefaultTree } = require("../server/defaults");

// core.js + shared.js + store.js (und optional weitere Dateien) in einer Sandbox laden
function loadClient(extra = []) {
  const store = {};
  const ctx = {
    window: {}, console, location: { protocol: "http:" }, fetch: async () => { throw new Error("kein Netz"); },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    setTimeout, clearTimeout, URL
  };
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const f of ["js/shared.js", "js/core.js", "js/store.js", ...extra]) {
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

test("Status: alle Skills sind offen, gemeistert mit allen Haken (ohne Quiz)", () => {
  const ST = loadClient();
  ST.buildModel(loadDefaultTree());
  ST.state = ST.normalizeState({ version: 2, checked: {} });
  const withPrereq = ST.tree.nodes.find((n) => n.prereqs.length && n.quiz.length);
  assert.ok(ST.canEdit(withPrereq), "keine Sperre durch Voraussetzungen");
  assert.equal(ST.status(withPrereq), "available");
  ST.state.seen[withPrereq.id] = "2026-01-01";
  assert.equal(ST.status(withPrereq), "seen");
  ST.state.checked[withPrereq.reqs[0].id] = "2026-01-01";
  assert.equal(ST.status(withPrereq), "progress");
  for (const r of withPrereq.reqs) ST.state.checked[r.id] = "2026-01-01";
  assert.equal(ST.status(withPrereq), "done", "kein Quiz mehr nötig");
});

test("🎯 Geübt kommt vom Server und ist unabhängig von „Gemeistert“", () => {
  const ST = loadClient(["js/practice.js"]);
  ST.buildModel(loadDefaultTree());
  ST.state = ST.normalizeState({ version: 2, checked: {}, practiced: { i_net1: "2026-12-04T08:00:00.000Z" } });
  const n = ST.tree.byId.i_net1;
  assert.equal(ST.isPracticed(n), true);
  assert.equal(ST.practicedAt(n), "2026-12-04T08:00:00.000Z");
  assert.equal(ST.isDone(n), false, "Geübt ist nicht Gemeistert");
  // Auch eine später falsche Antwort ändert nichts
  const q = ST.practice.questionsOf(n)[0];
  ST.state.practice[q.id] = { n: 3, ok: 2, lastOk: false };
  assert.equal(ST.isPracticed(n), true, "Markierung bleibt");
  assert.equal(ST.isPracticed(ST.tree.byId.a_lang), false);
});
