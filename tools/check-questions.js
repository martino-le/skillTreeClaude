// Prüft Quiz- und Prüfungsfragen auf verräterische Antwortlängen.
// Wenn die richtige Antwort deutlich länger als alle falschen ist, lässt sie sich ohne Wissen erraten.
//
// Start:  node tools/check-questions.js        (Exit-Code 1, wenn auffällige Fragen gefunden werden)
// Prüft content.js und exam-questions.js – oder, falls vorhanden, die Fragen in data/skilltree.db
// (dort landen Änderungen aus dem Editor und freigegebene eingereichte Fragen). Optional: --data <Ordner>.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const MARGIN = 1.15;   // richtige Antwort mehr als 15 % länger als die längste falsche → auffällig

global.window = {};
require(path.join(ROOT, "content.js"));
require(path.join(ROOT, "exam-questions.js"));
const X = window.SKILL_EXTRAS;

// Fragen je Skill sammeln: aus der Datenbank (falls vorhanden), sonst aus den Standarddateien
let sets = { "Quiz": X.quizzes || {}, "Prüfung": X.exams || {} };
const dataArg = process.argv.indexOf("--data");
const dbFile = path.join(dataArg > 0 ? path.resolve(process.argv[dataArg + 1]) : path.join(ROOT, "data"), "skilltree.db");
if (fs.existsSync(dbFile)) {
  const tree = require("../server/db").readTreeFile(dbFile);
  sets = { "Quiz": {}, "Prüfung": {} };
  for (const n of tree.nodes || []) {
    if (n.quiz && n.quiz.length) sets["Quiz"][n.id] = n.quiz;
    if (n.exam && n.exam.length) sets["Prüfung"][n.id] = n.exam;
  }
  console.log("Geprüft werden die Fragen aus der Datenbank (data/skilltree.db).\n");
}

let problems = 0;
for (const [kind, byNode] of Object.entries(sets)) {
  let total = 0, longest = 0, opts = 0;
  const flagged = [];
  for (const [id, qs] of Object.entries(byNode)) qs.forEach((q, i) => {
    // Nur Fragen mit genau einer richtigen Antwort (Single Choice, Lückentext) – bei Multiple Choice
    // und Drag & Drop verrät die Länge einer einzelnen Antwort nichts
    if (q.type === "multiple" || q.type === "dragdrop") return;
    total++;
    opts += q.options.length;
    const len = q.options.map((o) => String(o).length);
    const right = len[q.answer], wrong = len.filter((_, k) => k !== q.answer);
    const maxWrong = Math.max(...wrong);
    if (right > maxWrong) longest++;
    if (right > maxWrong * MARGIN && right - maxWrong >= 4) flagged.push(`  ${id} #${i + 1}: ${right} vs. ${maxWrong} Zeichen – ${q.q}`);
  });
  const expected = total ? Math.round(total / (opts / total)) : 0;
  console.log(`${kind}: ${total} Fragen · richtige Antwort am längsten: ${longest} (bei Zufall ≈ ${expected}) · auffällig: ${flagged.length}`);
  if (flagged.length) console.log(flagged.join("\n"));
  problems += flagged.length;
}
if (problems) {
  console.log(`\n${problems} Frage(n) verraten die Lösung durch die Länge – falsche Antworten ähnlich ausführlich formulieren.`);
  process.exit(1);
}
console.log("\n✓ Keine auffälligen Antwortlängen.");
