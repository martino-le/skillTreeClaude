// Schreibt Fragen und Lernressourcen aus der Datenbank zurück in content.js und exam-questions.js.
// So landen Änderungen aus dem Editor und freigegebene eingereichte Fragen in Git und gelten bei der
// nächsten Installation als Standard.
//
// Start:  node tools/export-questions.js            Dateien schreiben
//         node tools/export-questions.js --check    nur prüfen (Exit-Code 1, wenn sich etwas ändern würde)
//         --data <Ordner>                            andere Datenbank (Standard: data/)
//
// Kopfkommentare der Dateien bleiben erhalten. Fragen bekommen nur dann eine feste ID
// ({ id: … } bzw. QI("…", …)), wenn ihre ID nicht schon aus Skill + Position folgt – damit
// erkennt der Abgleich beim nächsten Serverstart jede Frage eindeutig wieder.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const CHECK = process.argv.includes("--check");
const DATA = arg("--data") ? path.resolve(arg("--data")) : path.join(ROOT, "data");
const DB_FILE = path.join(DATA, "skilltree.db");
const CONTENT = path.join(ROOT, "content.js");
const EXAMS = path.join(ROOT, "exam-questions.js");

const s = (v) => JSON.stringify(String(v));
const Shared = require("../js/shared.js");

// Frage mit neuem Fragetyp (Multiple Choice, Lückentext, Drag & Drop) als Objekt schreiben
function typedItem(q, posId, withD) {
  const t = Shared.qType(q);
  const sol = Shared.usesAnswers(q) ? `answers: [${q.answers.join(", ")}]` : `answer: ${q.answer}`;
  return `{ ${q.id && q.id !== posId ? `id: ${s(q.id)}, ` : ""}type: ${s(t)}, ${withD ? `d: ${q.d || 2}, ` : ""}q: ${s(q.q)}, options: [${q.options.map(s).join(", ")}], ${sol} }`;
}

// Kopf (Kommentar) einer Datei bis zur Markierung übernehmen
function head(file, marker) {
  const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const i = text.indexOf(marker);
  if (i < 0) throw new Error(`${path.basename(file)}: „${marker}“ nicht gefunden`);
  return text.slice(0, i);
}

// Abschnitt „schlüssel: [ … ]“ je Skill
function section(entries, indent, itemFn) {
  return entries.map(([id, items]) => `${indent}${id}: [\n${items.map((x, i) => `${indent}  ${itemFn(x, i, id)}`).join(",\n")}\n${indent}]`).join(",\n");
}

function render(tree) {
  const known = new Set(skillIds());
  const nodes = tree.nodes.filter((n) => known.has(n.id));
  const unknown = tree.nodes.filter((n) => !known.has(n.id) && (n.quiz.length || n.exam.length || n.resources.length));

  // Reihenfolge wie bisher in den Dateien (kleiner Diff), neue Skills ans Ende
  const order = fileOrder();
  const sorted = (key, field) => {
    const pos = new Map(order[key].map((id, i) => [id, i]));
    return nodes.filter((n) => n[field].length)
      .map((n, i) => ({ n, k: pos.has(n.id) ? pos.get(n.id) : 1e6 + i }))
      .sort((a, b) => a.k - b.k)
      .map(({ n }) => [n.id, n[field]]);
  };
  const res = sorted("resources", "resources");
  const quiz = sorted("quizzes", "quiz");
  const exam = sorted("exams", "exam");

  const content = head(CONTENT, "window.SKILL_EXTRAS = {") +
    "window.SKILL_EXTRAS = {\n  resources: {\n" +
    section(res, "    ", (r) => `{ title: ${s(r.title || "")}, url: ${s(r.url)} }`) +
    "\n  },\n\n  quizzes: {\n" +
    section(quiz, "    ", (q, i, id) => Shared.qType(q) !== "single" ? typedItem(q, `${id}.quiz.${i + 1}`, !!q.d)
      : `{ ${q.id && q.id !== `${id}.quiz.${i + 1}` ? `id: ${s(q.id)}, ` : ""}q: ${s(q.q)}, options: [${q.options.map(s).join(", ")}], answer: ${q.answer} }`) +
    "\n  }\n};\n";

  // Prüfungsfragen: richtige Antwort zuerst (wird beim Anzeigen gemischt)
  const exams = head(EXAMS, "  return {") + "  return {\n" +
    section(exam, "    ", (q, i, id) => {
      if (Shared.qType(q) !== "single") return typedItem(q, `${id}.exam.${i + 1}`, true);
      const opts = [q.options[q.answer], ...q.options.filter((_, k) => k !== q.answer)].map(s).join(", ");
      const d = q.d || 2;
      return q.id && q.id !== `${id}.exam.${i + 1}` ? `QI(${s(q.id)}, ${d}, ${s(q.q)}, ${opts})` : `Q(${d}, ${s(q.q)}, ${opts})`;
    }) +
    "\n  };\n})();\n";

  return { content, exams, unknown };
}

// Reihenfolge der Skills in den bisherigen Dateien
function fileOrder() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of [CONTENT, EXAMS]) vm.runInContext(fs.readFileSync(f, "utf8"), ctx);
  const ex = ctx.window.SKILL_EXTRAS || {};
  return { resources: Object.keys(ex.resources || {}), quizzes: Object.keys(ex.quizzes || {}), exams: Object.keys(ex.exams || {}) };
}

// Skill-IDs aus skills.js (nur für diese wirken Fragen aus den Dateien)
function skillIds() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "skills.js"), "utf8"), ctx);
  return ctx.window.SKILL_DATA.nodes.map((n) => n.id);
}

function main() {
  if (!fs.existsSync(DB_FILE)) {
    console.error(`Keine Datenbank gefunden: ${DB_FILE}`);
    process.exit(2);
  }
  const tree = require("../server/db").readTreeFile(DB_FILE);
  const { content, exams, unknown } = render(tree);
  const norm = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  const changed = [[CONTENT, content], [EXAMS, exams]].filter(([f, text]) => norm(f) !== text);

  const count = (k) => tree.nodes.reduce((a, n) => a + n[k].length, 0);
  console.log(`Datenbank: ${count("quiz")} Quizfragen, ${count("exam")} Prüfungsfragen, ${count("resources")} Lernressourcen`);
  for (const n of unknown) console.log(`⚠ Skill „${n.title}“ (${n.id}) gibt es nur in der Datenbank – erst in skills.js anlegen, sonst werden seine Fragen nicht exportiert.`);

  if (!changed.length) { console.log("✓ content.js und exam-questions.js entsprechen der Datenbank."); return; }
  if (CHECK) {
    console.log(`Abweichend: ${changed.map(([f]) => path.basename(f)).join(", ")} – mit „node tools/export-questions.js“ übernehmen.`);
    process.exitCode = 1;
    return;
  }
  for (const [f, text] of changed) fs.writeFileSync(f, text, "utf8");
  console.log(`Geschrieben: ${changed.map(([f]) => path.basename(f)).join(", ")}. Danach prüfen: npm run check – und mit git diff ansehen.`);
}

if (require.main === module) main();
module.exports = { render };
