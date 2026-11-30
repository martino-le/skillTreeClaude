// Prüft Quiz- und Prüfungsfragen auf verräterische Antwortlängen.
// Wenn die richtige Antwort deutlich länger als alle falschen ist, lässt sie sich ohne Wissen erraten.
//
// Start:  node tools/check-questions.js        (Exit-Code 1, wenn auffällige Fragen gefunden werden)
// Berücksichtigt content.js, exam-questions.js und – falls vorhanden – data/tree.json (Editor-Änderungen).
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const MARGIN = 1.15;   // richtige Antwort mehr als 15 % länger als die längste falsche → auffällig

global.window = {};
require(path.join(ROOT, "content.js"));
require(path.join(ROOT, "exam-questions.js"));
const X = window.SKILL_EXTRAS;

// Fragen je Skill sammeln: aus data/tree.json (falls angepasst), sonst aus den Standarddateien
let sets = { "Quiz": X.quizzes || {}, "Prüfung": X.exams || {} };
const treeFile = path.join(ROOT, "data", "tree.json");
if (fs.existsSync(treeFile)) {
  const tree = JSON.parse(fs.readFileSync(treeFile, "utf8"));
  sets = { "Quiz": {}, "Prüfung": {} };
  for (const n of tree.nodes || []) {
    if (n.quiz && n.quiz.length) sets["Quiz"][n.id] = n.quiz;
    if (n.exam && n.exam.length) sets["Prüfung"][n.id] = n.exam;
  }
  console.log("Hinweis: data/tree.json vorhanden – geprüft werden die Fragen aus dem angepassten Skilltree.\n");
}

let problems = 0;
for (const [kind, byNode] of Object.entries(sets)) {
  let total = 0, longest = 0, opts = 0;
  const flagged = [];
  for (const [id, qs] of Object.entries(byNode)) qs.forEach((q, i) => {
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
