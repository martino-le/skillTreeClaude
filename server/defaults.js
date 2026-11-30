/*
 * Standard-Skilltree aus skills.js, content.js und exam-questions.js laden.
 * Diese Dateien enthalten die Lösungen und werden deshalb nicht an den Browser ausgeliefert.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");

function loadDefaultTree() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of ["skills.js", "content.js", "exam-questions.js"]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  }
  const d = JSON.parse(JSON.stringify(ctx.window.SKILL_DATA));
  const ex = JSON.parse(JSON.stringify(ctx.window.SKILL_EXTRAS || {}));
  for (const n of d.nodes) {
    n.resources = (ex.resources && ex.resources[n.id]) || n.resources || [];
    // Stabile IDs: ausdrücklich angegeben (id / QI(...)), sonst aus Skill + Position
    n.quiz = ((ex.quizzes && ex.quizzes[n.id]) || n.quiz || []).map((q, i) => ({ ...q, id: q.id || `${n.id}.quiz.${i + 1}` }));
    n.exam = ((ex.exams && ex.exams[n.id]) || n.exam || []).map((q, i) => ({ ...q, id: q.id || `${n.id}.exam.${i + 1}` }));
  }
  d.renames = d.renames || {};
  return d;
}

module.exports = { loadDefaultTree, ROOT };
