/*
 * Fragen ↔ Zeilen der Tabelle questions (von db.js und sync.js gemeinsam genutzt).
 */
"use strict";
const Shared = require("../js/shared.js");
const J = (v, fallback) => { try { return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };

// Spalten type/answer/answers einer Frage: Single Choice und Lückentext nutzen „answer“,
// Multiple Choice und Drag & Drop „answers“ (JSON-Liste; „answer“ ist dann -1)
function qCols(x) {
  const type = Shared.qType(x);
  return Shared.usesAnswers(x) ? [type, -1, JSON.stringify(x.answers)] : [type, x.answer, null];
}
// Frage aus einer Zeile der Tabelle questions (Felder wie in den Dateien: type nur, wenn nicht Single Choice)
function rowToQuestion(r, { withAnswers = true } = {}) {
  const q = { id: r.id, ...(r.type && r.type !== "single" ? { type: r.type } : {}), q: r.q, options: J(r.options, []) };
  if (withAnswers) { if (r.answers != null) q.answers = J(r.answers, []); else q.answer = r.answer; }
  if (r.d != null) q.d = r.d;
  return q;
}

module.exports = { qCols, rowToQuestion };
