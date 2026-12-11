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
const Shared = require("../js/shared.js");
const { qCols, rowToQuestion } = require("./question-row");

const BASELINE_KEY = "defaults_baseline";

function fingerprint(kind, q) {
  const options = (q.options || []).map((o) => String(o).trim());
  const type = Shared.qType(q);
  const norm = {
    q: String(q.q || "").trim(),
    options: [...options].sort(),
    right: options[q.answer] ?? null,
    d: kind === "exam" ? (q.d || 2) : null
  };
  // Neue Fragetypen: Typ und richtige Antworten gehören dazu (Single Choice bleibt wie bisher)
  if (type !== "single") {
    norm.type = type;
    if (Shared.usesAnswers(q)) {
      const right = (q.answers || []).map((i) => options[i] ?? null);
      norm.right = type === "multiple" ? right.sort() : right;
    }
  }
  return crypto.createHash("sha1").update(JSON.stringify(norm)).digest("hex").slice(0, 16);
}

// Alle Standardfragen als flache Liste
function defaultQuestions(tree) {
  const out = [];
  for (const n of tree.nodes) {
    for (const kind of ["quiz", "exam"]) {
      (n[kind] || []).forEach((q) => out.push({ ...q, id: q.id, skill: n.id, kind, fp: fingerprint(kind, q) }));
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
  const rows = store.all("SELECT * FROM questions").map((r) => {
    const q = rowToQuestion(r);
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
      const [type, answer, answers] = qCols(a.def);
      store.run("INSERT INTO questions (id, skill_id, kind, pos, q, options, answer, d, type, answers) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        a.id, a.skill, a.kind, pos, a.def.q, JSON.stringify(a.def.options), answer, a.kind === "exam" ? (a.def.d || 2) : null, type, answers);
    }
    for (const u of p.updated) {
      const [type, answer, answers] = qCols(u.def);
      store.run("UPDATE questions SET q = ?, options = ?, answer = ?, d = ?, type = ?, answers = ? WHERE id = ?",
        u.def.q, JSON.stringify(u.def.options), answer, u.kind === "exam" ? (u.def.d || 2) : null, type, answers, u.id);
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

/*
 * Neue Standard-Skills in eine bestehende Datenbank übernehmen.
 * Skills in skills.js mit „since: N“ kamen mit Version N des Standard-Skilltrees dazu (SKILL_DATA.version).
 * Ist die Datenbank auf einem älteren Stand (meta.tree_version, fehlt = 1), werden genau diese Skills ergänzt –
 * nur hinzufügen, nie ändern oder löschen:
 *   - fehlende Skills mit since > Datenbank-Stand (samt Anforderungen und Lernressourcen; Fragen ergänzt danach apply())
 *   - Bereiche, die diese Skills brauchen
 *   - Abhängigkeiten bestehender Skills von den neuen Skills (konnten vorher nicht existieren)
 * Danach gilt der neue Stand: Ein später im Editor gelöschter Skill kommt nicht wieder.
 */
const VERSION_KEY = "tree_version";
function applySkills(store, tree) {
  const target = tree.version || 1;
  const have = store.getMeta(VERSION_KEY, 1);
  const res = { from: have, to: Math.max(have, target), added: [], tracks: [], links: [] };
  if (have >= target) return res;
  store.tx(() => {
    const cur = store.readTree();
    const ids = new Set(cur.nodes.map((n) => n.id));
    const fresh = tree.nodes.filter((n) => (n.since || 1) > have && !ids.has(n.id));
    if (fresh.length) {
      const freshIds = new Set(fresh.map((n) => n.id));
      const all = new Set([...ids, ...freshIds]);
      // Bereiche: Reihenfolge wie im Standard, eigene Bereiche der Datenbank bleiben erhalten
      const curTracks = new Map(cur.tracks.map((t) => [t.id, t]));
      const needed = new Set(fresh.map((n) => n.track));
      const tracks = [];
      for (const t of tree.tracks) {
        if (curTracks.has(t.id)) tracks.push(curTracks.get(t.id));
        else if (needed.has(t.id)) { tracks.push({ id: t.id, name: t.name, icon: t.icon, color: t.color }); res.tracks.push(t.id); }
      }
      for (const t of cur.tracks) if (!tracks.some((x) => x.id === t.id)) tracks.push(t);
      // Bestehende Skills: neue Voraussetzungen, sofern sie auf einen neuen Skill zeigen
      const defById = new Map(tree.nodes.map((n) => [n.id, n]));
      const nodes = cur.nodes.map((n) => {
        const d = defById.get(n.id);
        const add = d ? (d.prereqs || []).filter((p) => freshIds.has(p) && !n.prereqs.includes(p)) : [];
        add.forEach((p) => res.links.push(`${p} → ${n.id}`));
        return add.length ? { ...n, prereqs: [...n.prereqs, ...add] } : n;
      });
      for (const n of fresh) {
        const copy = JSON.parse(JSON.stringify(n));
        nodes.push({ ...copy, prereqs: (copy.prereqs || []).filter((p) => all.has(p)), quiz: [], exam: [] });
        res.added.push(n.id);
      }
      store.writeTree({ ...cur, tracks, nodes });
      // Fragen der neuen Skills gelten nicht als „im Editor gelöscht“ – apply() fügt sie danach hinzu
      const baseline = store.getMeta(BASELINE_KEY, null);
      if (baseline) {
        for (const q of defaultQuestions(tree)) if (freshIds.has(q.skill)) delete baseline[q.id];
        store.setMeta(BASELINE_KEY, baseline);
      }
    }
    store.setMeta(VERSION_KEY, target);
  });
  return res;
}

module.exports = { fingerprint, defaultQuestions, baselineOf, plan, apply, summary, applySkills, BASELINE_KEY, VERSION_KEY };
