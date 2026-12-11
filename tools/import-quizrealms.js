// Übernimmt die Fragen aus Quiz Realms (Nachbarprojekt ../quiz-realms) in exam-questions.js.
//
// Start:  node tools/import-quizrealms.js                 Fragen übernehmen (schreibt exam-questions.js)
//         node tools/import-quizrealms.js --dry-run       nur anzeigen, was passieren würde
//         --source <Ordner>   Quiz-Realms-Projekt (Standard: ../quiz-realms)
//         --db <Datei>        Quiz-Realms-Datenbank für die im Fragen-Editor angelegten Fragen
//                             (Standard: <source>/storage/quizrealms.db; wird nur lesend geöffnet)
//         --no-db             eigene Fragen aus der Datenbank nicht übernehmen
//         --report <Datei>    Bericht zusätzlich als JSON speichern
//
// Quellen in Quiz Realms
//   Data/questions.json            – ursprünglich aus diesem Skilltree importiert (meist schon vorhanden)
//   Data/questions.extra.json      – Fragen mit den neuen Fragetypen
//   Data/questions.generated.json  – weitere Fragen je Skill (alle vier Fragetypen)
//   custom_questions (SQLite)      – im Fragen-Editor angelegte Fragen
//
// Abbildung
//   Skill: Quiz Realms verwendet die Skill-IDs dieses Skilltrees (die Fragen kamen von hier) → gleicher Skill.
//   Fragetyp: single, multiple, dropdown (Lückentext) und dragdrop bleiben erhalten (Modell in js/shared.js).
//   Schwierigkeit 1–4 → d; alle Fragen werden Prüfungsfragen (exam). Ausnahme: Skills, die nur aus
//   Fragen der Stufe 4 bestehen (LAP-Wiederholung = LAP-Niveau), bekommen auch die neuen Fragen mit d = 4.
//   ID: „qr.<Quiz-Realms-ID>“ – fest, damit der Abgleich beim Serverstart sie erkennt.
//
// Wiederholbar: Fragen, deren ID oder Fragetext (beliebiger Skill, Dateien oder Datenbank) es schon gibt,
// werden übersprungen. Bestehende Fragen werden nie geändert oder gelöscht. Beim nächsten Serverstart
// übernimmt der Abgleich (server/sync.js) die neuen Fragen in data/skilltree.db.
"use strict";
const fs = require("fs");
const path = require("path");
require("../server/db");   // unterdrückt den Hinweis „SQLite is an experimental feature“
const { DatabaseSync } = require("node:sqlite");
const Shared = require("../js/shared.js");
const { loadDefaultTree, ROOT } = require("../server/defaults");
const { render } = require("./export-questions");

const PREFIX = "qr.";
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const has = (n) => process.argv.includes(n);
const norm = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");

// Eine Quiz-Realms-Frage ins Modell dieses Skilltrees übersetzen; liefert { item } oder { reason }
function convert(src) {
  const type = src.type || "single";
  const text = String(src.text || "").trim();
  const d = Math.min(4, Math.max(1, Number(src.difficulty) || 2));
  let item;
  if (type === "single" || type === "dropdown") {
    item = { ...(type === "dropdown" ? { type } : {}), q: text, options: (src.options || []).map(String), answer: Number(src.answer ?? 0) };
  } else if (type === "multiple") {
    item = { type, q: text, options: (src.options || []).map(String), answers: [...new Set((src.answers || []).map(Number))].sort((a, b) => a - b) };
  } else if (type === "dragdrop") {
    item = Shared.dragdropFrom(text, (src.blanks || []).map(String), (src.distractors || []).map(String));
  } else return { reason: `unbekannter Fragetyp „${type}“` };
  const err = Shared.questionError(item);
  if (err) return { reason: err };
  return { item: { id: PREFIX + src.id, ...item, d } };
}

// Alle Fragen aus Quiz Realms lesen (gleiche Reihenfolge und Regeln wie QuestionBank.cs: erste ID gewinnt)
function readSource(source, dbFile) {
  const data = path.join(source, "Data");
  const read = (f) => JSON.parse(fs.readFileSync(path.join(data, f), "utf8"));
  const out = [];
  const seen = new Set();
  const add = (q, origin) => { if (q && q.id && !seen.has(q.id)) { seen.add(q.id); out.push({ ...q, origin }); } };
  for (const f of ["questions.json", "questions.extra.json", "questions.generated.json"]) {
    if (fs.existsSync(path.join(data, f))) for (const q of read(f).questions || []) add(q, f);
  }
  let dbInfo = null;
  if (dbFile) {
    if (!fs.existsSync(dbFile)) dbInfo = { file: dbFile, error: "nicht gefunden" };
    else {
      // Nur lesend – die Spieldaten von Quiz Realms werden nie verändert
      const db = new DatabaseSync(dbFile, { readOnly: true });
      try {
        const hasTable = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'custom_questions'").get();
        const rows = hasTable ? db.prepare("SELECT id, creator, data_json FROM custom_questions ORDER BY created_at").all() : [];
        for (const r of rows) { try { add({ ...JSON.parse(r.data_json), id: r.id, creator: r.creator }, "custom_questions"); } catch { /* kaputte Zeile */ } }
        dbInfo = { file: dbFile, custom: rows.length };
      } finally { db.close(); }
    }
  }
  return { questions: out, dbInfo };
}

// Bereits vorhandene Fragen: Dateien (Standardinhalt) und – falls vorhanden – die laufende Datenbank
function existing(tree) {
  const ids = new Set(), texts = new Map();
  const note = (skill, q) => { if (q.id) ids.add(q.id); if (!texts.has(norm(q.q))) texts.set(norm(q.q), skill); };
  for (const n of tree.nodes) for (const k of ["quiz", "exam"]) for (const q of n[k] || []) note(n.id, q);
  const dbFile = path.join(ROOT, "data", "skilltree.db");
  if (fs.existsSync(dbFile)) {
    const db = new DatabaseSync(dbFile, { readOnly: true });
    try { for (const r of db.prepare("SELECT id, skill_id, q FROM questions").all()) note(r.skill_id, r); } finally { db.close(); }
  }
  return { ids, texts };
}

function migrate({ source, dbFile, dryRun = false, log = console.log } = {}) {
  const tree = loadDefaultTree();
  const byId = new Map(tree.nodes.map((n) => [n.id, n]));
  const { ids, texts } = existing(tree);
  const { questions, dbInfo } = readSource(source, dbFile);

  const report = { source, db: dbInfo, total: questions.length, added: [], already: [], duplicates: [], unmapped: [], raisedToLevel4: [], byOrigin: {}, byType: {}, bySkill: {}, byTrack: {} };
  // Skills, deren Fragen alle Stufe 4 haben (vor dem Import)
  const onlyLevel4 = new Set(tree.nodes.filter((n) => !n.quiz.length && n.exam.length && n.exam.every((q) => q.d === 4)).map((n) => n.id));
  const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
  for (const src of questions) {
    inc(report.byOrigin, src.origin);
    const info = { id: src.id, origin: src.origin, type: src.type || "single", skill: src.skill || "", text: src.text };
    const node = byId.get(src.skill);
    if (!node) { report.unmapped.push({ ...info, reason: src.skill ? `Skill „${src.skill}“ gibt es im Skilltree nicht` : "keinem Skill zugeordnet" }); continue; }
    if (ids.has(PREFIX + src.id)) { report.already.push(info); continue; }
    if (texts.has(norm(src.text))) { report.duplicates.push({ ...info, existsIn: texts.get(norm(src.text)) }); continue; }
    const c = convert(src);
    if (!c.item) { report.unmapped.push({ ...info, reason: c.reason }); continue; }
    if (onlyLevel4.has(node.id) && c.item.d !== 4) { report.raisedToLevel4.push({ ...info, from: c.item.d }); c.item.d = 4; }
    node.exam.push(c.item);
    ids.add(c.item.id);
    texts.set(norm(src.text), node.id);
    report.added.push(info);
    inc(report.byType, info.type);
    inc(report.bySkill, node.id);
    inc(report.byTrack, node.track);
  }

  if (report.added.length && !dryRun) {
    const { exams } = render(tree);
    fs.writeFileSync(path.join(ROOT, "exam-questions.js"), exams, "utf8");
  }

  log(`Quiz Realms: ${report.total} Fragen (${Object.entries(report.byOrigin).map(([k, v]) => `${k}: ${v}`).join(", ")})`);
  if (dbInfo) log(`  Datenbank ${dbInfo.file}: ${dbInfo.error || `${dbInfo.custom} eigene Fragen`} (nur lesend geöffnet)`);
  log(`${dryRun ? "Würde übernehmen" : "Übernommen"}: ${report.added.length} – ${Object.entries(report.byType).map(([k, v]) => `${Shared.TYPE_LABELS[k] || k}: ${v}`).join(", ") || "keine"}`);
  if (report.added.length) log(`  nach Bereich: ${Object.entries(report.byTrack).map(([k, v]) => `${k} ${v}`).join(", ")} · ${Object.keys(report.bySkill).length} Skills`);
  if (report.raisedToLevel4.length) log(`  auf Stufe 4 gesetzt (Skill nur mit LAP-Niveau): ${report.raisedToLevel4.map((x) => x.id).join(", ")}`);
  log(`Schon übernommen (gleiche ID): ${report.already.length}`);
  log(`Schon vorhanden (gleicher Fragetext): ${report.duplicates.length}`);
  log(`Nicht abbildbar: ${report.unmapped.length}`);
  for (const u of report.unmapped) log(`  ✗ ${u.id} (${u.origin}, ${u.type}): ${u.reason} – ${u.text}`);
  if (report.added.length && !dryRun) log("exam-questions.js geschrieben. Der nächste Serverstart übernimmt die Fragen in die Datenbank.");
  return report;
}

if (require.main === module) {
  const source = path.resolve(arg("--source") || path.join(ROOT, "..", "quiz-realms"));
  if (!fs.existsSync(path.join(source, "Data"))) { console.error(`Kein Quiz-Realms-Projekt gefunden: ${source}`); process.exit(2); }
  const dbFile = has("--no-db") ? null : path.resolve(arg("--db") || path.join(source, "storage", "quizrealms.db"));
  const report = migrate({ source, dbFile, dryRun: has("--dry-run") });
  if (arg("--report")) fs.writeFileSync(path.resolve(arg("--report")), JSON.stringify(report, null, 1), "utf8");
}

module.exports = { convert, readSource, migrate, PREFIX };
