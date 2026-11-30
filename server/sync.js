/*
 * Abgleich der Standardfragen (content.js, exam-questions.js) mit der Datenbank.
 *
 * Die Datenbank ist die Quelle für den laufenden Betrieb. Die Dateien sind der versionierte
 * Startinhalt. Damit Änderungen an den Dateien ankommen, ohne Änderungen aus dem Editor oder
 * freigegebene Fragen zu überschreiben, merkt sich die Datenbank eine „Baseline“: wie jede
 * Standardfrage beim letzten Abgleich aussah (meta.defaults_baseline, ID → Fingerabdruck).
 *
 * Regeln je Standardfrage (über ihre stabile ID, z. B. „a_lang.quiz.1“):
 *   - neu in den Dateien                      → wird hinzugefügt
 *   - in den Dateien geändert, in der DB nicht → wird aktualisiert
 *   - in der DB geändert (Editor)              → bleibt, wie sie ist
 *   - in der DB gelöscht                       → bleibt gelöscht
 *   - aus den Dateien entfernt, DB unverändert → wird entfernt
 *   - gleicher Inhalt unter anderer ID in der DB (z. B. nach Export) → gilt als vorhanden
 * Der Fingerabdruck ignoriert die Reihenfolge der Antworten (sie werden ohnehin gemischt).
 */
"use strict";
const crypto = require("crypto");

const BASELINE_KEY = "defaults_baseline";

function fingerprint(kind, q) {
  const options = (q.options || []).map((o) => String(o).trim());
  const norm = {
    q: String(q.q || "").trim(),
    options: [...options].sort(),
    right: options[q.answer] ?? null,
    d: kind === "exam" ? (q.d || 2) : null
  };
  return crypto.createHash("sha1").update(JSON.stringify(norm)).digest("hex").slice(0, 16);
}

// Alle Standardfragen als flache Liste
function defaultQuestions(tree) {
  const out = [];
  for (const n of tree.nodes) {
    for (const kind of ["quiz", "exam"]) {
      (n[kind] || []).forEach((q) => out.push({ id: q.id, skill: n.id, kind, q: q.q, options: q.options, answer: q.answer, d: q.d, fp: fingerprint(kind, q) }));
    }
  }
  return out;
}

function baselineOf(tree) {
  return Object.fromEntries(defaultQuestions(tree).map((q) => [q.id, q.fp]));
}

/*
 * Ermittelt, was ein Abgleich ändern würde (ohne etwas zu schreiben).
 * store: Objekt aus server/db.js, tree: Standard-Skilltree aus server/defaults.js
 */
function plan(store, tree) {
  const defs = defaultQuestions(tree);
  const baseline = store.getMeta(BASELINE_KEY, null) || {};
  const rows = store.all("SELECT id, skill_id, kind, q, options, answer, d FROM questions").map((r) => {
    const q = { q: r.q, options: JSON.parse(r.options), answer: r.answer, d: r.d };
    return { ...q, id: r.id, skill: r.skill_id, kind: r.kind, fp: fingerprint(r.kind, q) };
  });
  const byId = new Map(rows.map((r) => [r.id, r]));
  const byContent = new Map();
  for (const r of rows) {
    const k = `${r.skill}|${r.kind}|${r.fp}`;
    if (!byContent.has(k)) byContent.set(k, []);
    byContent.get(k).push(r);
  }
  const skills = new Map(store.all("SELECT id, title FROM skills").map((s) => [s.id, s.title]));
  const title = (id) => skills.get(id) || id;
  const item = (q, extra = {}) => ({ id: q.id, skill: q.skill, skillTitle: title(q.skill), kind: q.kind, q: q.q, ...extra });

  const result = { added: [], updated: [], removed: [], keptChanged: [], keptDeleted: [], skipped: [], unchanged: 0 };
  const nextBaseline = {};
  const matched = new Set();     // DB-Fragen, die einer Standardfrage zugeordnet sind
  const defIds = new Set(defs.map((d) => d.id));

  // 1) Zuerst exakte ID-Treffer und Inhaltsgleichheit festhalten
  for (const def of defs) {
    const row = byId.get(def.id);
    if (row) matched.add(row.id);
  }

  for (const def of defs) {
    const row = byId.get(def.id);
    if (!row) {
      // gleicher Inhalt unter anderer ID vorhanden?
      const alt = (byContent.get(`${def.skill}|${def.kind}|${def.fp}`) || []).find((r) => !matched.has(r.id));
      if (alt) { matched.add(alt.id); nextBaseline[def.id] = def.fp; result.unchanged++; continue; }
      if (baseline[def.id]) { result.keptDeleted.push(item(def)); nextBaseline[def.id] = baseline[def.id]; continue; }
      if (!skills.has(def.skill)) { result.skipped.push(item(def, { reason: "Skill fehlt in der Datenbank" })); continue; }
      result.added.push({ ...item(def), def });
      nextBaseline[def.id] = def.fp;
      continue;
    }
    if (row.fp === def.fp) { result.unchanged++; nextBaseline[def.id] = def.fp; continue; }
    if (baseline[def.id] && row.fp === baseline[def.id]) {
      result.updated.push({ ...item(def), def });
      nextBaseline[def.id] = def.fp;
    } else {
      // In der DB geändert (oder unbekannter Ursprung) – nicht anfassen
      result.keptChanged.push(item(row));
      nextBaseline[def.id] = baseline[def.id] || def.fp;
    }
  }

  // 2) Aus den Dateien entfernte Standardfragen
  for (const [id, fp] of Object.entries(baseline)) {
    if (defIds.has(id)) continue;
    const row = byId.get(id);
    if (!row || matched.has(id)) continue;
    if (row.fp === fp) result.removed.push(item(row));
    else result.keptChanged.push(item(row, { reason: "in den Dateien entfernt, in der Datenbank geändert" }));
  }

  result.baseline = nextBaseline;
  result.changes = result.added.length + result.updated.length + result.removed.length;
  return result;
}

// Abgleich ausführen; liefert dieselbe Übersicht wie plan()
function apply(store, tree) {
  return store.tx(() => {
    const p = plan(store, tree);
    for (const a of p.added) {
      const pos = store.get("SELECT COALESCE(MAX(pos), -1) + 1 AS p FROM questions WHERE skill_id = ? AND kind = ?", a.skill, a.kind).p;
      store.run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        a.id, a.skill, a.kind, pos, a.def.q, JSON.stringify(a.def.options), a.def.answer, a.kind === "exam" ? (a.def.d || 2) : null);
    }
    for (const u of p.updated) {
      store.run("UPDATE questions SET q = ?, options = ?, answer = ?, d = ? WHERE id = ?",
        u.def.q, JSON.stringify(u.def.options), u.def.answer, u.kind === "exam" ? (u.def.d || 2) : null, u.id);
    }
    for (const r of p.removed) store.run("DELETE FROM questions WHERE id = ?", r.id);
    store.setMeta(BASELINE_KEY, p.baseline);
    return p;
  });
}

// Für die Anzeige: ohne die internen Felder
const summary = (p) => ({
  changes: p.changes, unchanged: p.unchanged,
  added: p.added.map(({ def, ...x }) => x), updated: p.updated.map(({ def, ...x }) => x),
  removed: p.removed, keptChanged: p.keptChanged, keptDeleted: p.keptDeleted, skipped: p.skipped
});

module.exports = { fingerprint, defaultQuestions, baselineOf, plan, apply, summary, BASELINE_KEY };
