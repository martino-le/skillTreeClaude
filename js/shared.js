/*
 * Gemeinsame Logik für Browser und Server (UMD):
 *  - Semester-Zuordnung der Skills (aus „Wann“ der Anforderungen)
 *  - Notenskala
 *  - Fragenpool der Semesterprüfungen (Fachfragen der Skills)
 *  - Auswahl der Prüfungsfragen
 * Im Browser als window.STShared, in Node per require("./js/shared.js").
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.STShared = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ── Zufall (für Tests austauschbar) ───────────────────
  function shuffle(arr, rng = Math.random) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ── Semester ──────────────────────────────────────────
  function semTags(r) {
    const w = r.wann || "";
    const tags = new Set();
    if (/ziel/i.test(w)) tags.add("ziel");
    const m = w.match(/(\d)\.?\s*(?:[–-]\s*(\d)\.?\s*)?Semester/i);
    if (m) {
      tags.add("s" + m[1]);
      if (m[2]) for (let i = +m[1] + 1; i <= +m[2]; i++) tags.add("s" + i);
    }
    if (!tags.size) tags.add("none");
    return tags;
  }
  // „1. Semester“ → 1, „2. Semester“ und Lehrjahresziele → 2, ohne Angabe → beide
  function nodeSemesters(n) {
    const s = new Set();
    for (const r of n.reqs || []) {
      const t = semTags(r);
      if (t.has("s1")) s.add(1);
      if (t.has("s2") || t.has("ziel")) s.add(2);
      if (t.has("none")) { s.add(1); s.add(2); }
    }
    if (!s.size) { s.add(1); s.add(2); }
    return s;
  }

  // ── Notenskala (Österreich) ───────────────────────────
  const GRADES = [
    { min: 89, g: 1, name: "Sehr gut" },
    { min: 76, g: 2, name: "Gut" },
    { min: 63, g: 3, name: "Befriedigend" },
    { min: 50, g: 4, name: "Genügend" },
    { min: 0, g: 5, name: "Nicht genügend" }
  ];
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const gradeOf = (p) => GRADES.find((x) => p >= x.min);
  const gradeName = (g) => (GRADES.find((x) => x.g === g) || GRADES[4]).name;
  const LEVELS = { 1: "Leicht", 2: "Mittel", 3: "Schwer", 4: "Sehr schwer", mix: "Gemischt" };

  // ── Modell ────────────────────────────────────────────
  // Minimales Modell aus den Baumdaten (der Browser hat ein reicheres in core.js – gleiche Felder).
  function buildModel(data) {
    const nodes = (data.nodes || []).map((n) => ({
      ...n,
      prereqs: [...(n.prereqs || [])],
      reqs: (n.reqs || []).map((r) => ({ ...r, id: `${n.id}.${r.k}`, nodeId: n.id })),
      quiz: n.quiz || [],
      exam: n.exam || [],
      dependents: []
    }));
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    for (const n of nodes) {
      n.prereqs = n.prereqs.filter((p) => byId[p] && p !== n.id);
      n.prereqs.forEach((p) => byId[p].dependents.push(n.id));
    }
    const years = [...new Set(nodes.map((n) => n.year))].sort((a, b) => a - b);
    return { nodes, byId, years };
  }
  function ancestors(model, id) {
    const out = new Set();
    const walk = (x) => model.byId[x].prereqs.forEach((p) => { if (!out.has(p)) { out.add(p); walk(p); } });
    walk(id);
    if (model.byId[id].requiresAll) model.nodes.forEach((n) => n.id !== id && !n.elective && out.add(n.id));
    return out;
  }
  function descendants(model, id) {
    const out = new Set();
    const walk = (x) => model.byId[x].dependents.forEach((d) => { if (!out.has(d)) { out.add(d); walk(d); } });
    walk(id);
    return out;
  }

  function semesters(model) {
    return model.years.flatMap((y) => [1, 2].map((s) => ({
      year: y, sem: s, key: `${y}-${s}`,
      nodes: model.nodes.filter((n) => n.year === y && nodeSemesters(n).has(s))
    })));
  }

  // ── Fragetypen (Modell aus Quiz Realms) ───────────────
  // single   = eine richtige Antwort (answer = Index)
  // dropdown = Lückentext: eine richtige Auswahl (answer = Index), die in der Lücke „@_“ des Fragetexts
  //            erscheint (ohne Lücke: Auswahl unter der Frage)
  // multiple = mehrere richtige Antworten (answers = Indizes; es dürfen auch alle richtig sein)
  // dragdrop = Begriffe in die Lücken „@_“ ziehen (answers[i] = Index des Begriffs für Lücke i,
  //            übrige Optionen sind Ablenker)
  // Fragen ohne „type“ sind Single Choice – so bleiben alle bisherigen Fragen gültig.
  const TYPES = ["single", "multiple", "dropdown", "dragdrop"];
  const TYPE_LABELS = { single: "Single Choice", multiple: "Multiple Choice", dropdown: "Lückentext", dragdrop: "Drag & Drop" };
  const GAP = "@_";
  const qType = (q) => (q && TYPES.includes(q.type) ? q.type : "single");
  const countGaps = (text) => String(text || "").split(GAP).length - 1;
  const usesAnswers = (q) => qType(q) === "multiple" || qType(q) === "dragdrop";
  const normText = (s) => String(s).trim().toLowerCase();
  const isIdx = (i, n) => Number.isInteger(i) && i >= 0 && i < n;

  // Im Browser fehlt die Lösung (bleibt am Server) – zum Zählen reicht die Form.
  const validShape = (q) => !!(q && q.q && Array.isArray(q.options) && q.options.length >= 2);
  function validQ(q) {
    if (!validShape(q)) return false;
    const n = q.options.length;
    const t = qType(q);
    if (t === "single" || t === "dropdown") return isIdx(q.answer, n);
    const a = q.answers;
    if (!Array.isArray(a) || !a.length || !a.every((i) => isIdx(i, n)) || new Set(a).size !== a.length) return false;
    if (t === "multiple") return true;
    return a.length === countGaps(q.q);
  }
  // Fehlermeldung für eine Frage (Editor, Import) oder null
  function questionError(q) {
    if (!q || typeof q.q !== "string" || !q.q.trim()) return "Fragetext fehlt";
    if (q.type != null && !TYPES.includes(q.type)) return `Unbekannter Fragetyp „${q.type}“`;
    if (!Array.isArray(q.options) || q.options.length < 2) return "mindestens 2 Antworten nötig";
    if (q.options.some((o) => typeof o !== "string" || !o.trim())) return "leere Antwort";
    const t = qType(q);
    // Groß-/Kleinschreibung zählt (z. B. „String“ und „string“ in C#)
    if (t !== "dragdrop" && new Set(q.options.map((o) => o.trim())).size !== q.options.length) return "zwei Antworten sind gleich";
    if (t === "dropdown" && countGaps(q.q) > 1) return `Lückentext hat höchstens eine Lücke ${GAP} im Fragetext`;
    if (t === "dragdrop" && countGaps(q.q) < 1) return `Drag & Drop braucht mindestens eine Lücke ${GAP} im Fragetext`;
    if (t === "dragdrop" && Array.isArray(q.answers) && q.answers.length !== countGaps(q.q)) return `der Text hat ${countGaps(q.q)} Lücke(n) ${GAP}, aber ${q.answers.length} Begriff(e)`;
    if (!validQ(q)) return usesAnswers(q) ? "richtige Antworten fehlen oder sind ungültig" : "keine gültige richtige Antwort";
    return null;
  }
  // Nur die Felder des Fragemodells (ohne Hilfsfelder); „type“ nur, wenn es nicht Single Choice ist
  function cleanQ(q, { withAnswer = true } = {}) {
    const t = qType(q);
    const out = { ...(q.id ? { id: q.id } : {}), ...(t !== "single" ? { type: t } : {}), ...(q.d ? { d: q.d } : {}), q: q.q, options: [...q.options] };
    if (withAnswer) { if (usesAnswers(q)) out.answers = [...q.answers]; else out.answer = q.answer; }
    if (t === "dragdrop") out.gaps = countGaps(q.q);
    return out;
  }
  // Antwort aus dem Browser prüfen und vereinheitlichen; null = keine gültige Antwort
  //   single/dropdown: Index (auch [Index]) · multiple: Liste von Indizes · dragdrop: je Lücke ein Index
  function sanitizeAnswer(q, raw) {
    const n = (q.options || []).length;
    const t = qType(q);
    if (t === "single" || t === "dropdown") {
      const v = Array.isArray(raw) && raw.length === 1 ? raw[0] : raw;
      const i = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
      return isIdx(i, n) ? i : null;
    }
    if (!Array.isArray(raw) || raw.length > n) return null;
    if (t === "multiple") {
      if (!raw.every((i) => isIdx(i, n))) return null;
      return [...new Set(raw)].sort((a, b) => a - b);
    }
    if (raw.length !== countGaps(q.q) || !raw.every((i) => isIdx(i, n))) return null;
    return new Set(raw).size === raw.length ? [...raw] : null;
  }
  function isCorrect(q, given) {
    const a = sanitizeAnswer(q, given);
    if (a == null) return false;
    const t = qType(q);
    if (t === "single" || t === "dropdown") return a === q.answer;
    if (t === "multiple") { const r = [...q.answers].sort((x, y) => x - y); return a.length === r.length && a.every((v, i) => v === r[i]); }
    // Drag & Drop: nach Text vergleichen – gleiche Begriffe in zwei Lücken dürfen vertauscht sein
    return a.every((oi, gi) => normText(q.options[oi]) === normText(q.options[q.answers[gi]]));
  }
  // Mischen mit festem Startwert (gleiche Eingabe → gleiche Reihenfolge; für Drag & Drop-Begriffe)
  function seededShuffle(arr, seed) {
    let h = 2166136261;
    for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    let x = h >>> 0 || 1;
    const rng = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    return shuffle(arr, rng);
  }
  // Drag & Drop aus Lückenbegriffen (in Reihenfolge der Lücken) und Ablenkern bauen.
  // Die Begriffe werden fest gemischt, damit ihre Reihenfolge die Lösung nicht verrät.
  function dragdropFrom(text, blanks, distractors = []) {
    const terms = [...blanks.map((t, i) => ({ t, gap: i })), ...distractors.map((t) => ({ t, gap: -1 }))];
    const mixed = seededShuffle(terms, text + "|" + terms.map((x) => x.t).join("|"));
    return { type: "dragdrop", q: text, options: mixed.map((x) => x.t), answers: blanks.map((_, i) => mixed.findIndex((x) => x.gap === i)) };
  }
  // Lösung einer Frage, wie sie der Browser nach dem Antworten bekommt
  const solution = (q) => (usesAnswers(q) ? [...q.answers] : q.answer);
  // Lesbare Form einer Antwort (Auswertung)
  function answerText(q, a) {
    if (a == null) return "";
    const t = qType(q);
    const o = (i) => (isIdx(i, q.options.length) ? q.options[i] : "—");
    if (t === "single" || t === "dropdown") return o(Array.isArray(a) ? a[0] : a);
    if (!Array.isArray(a)) return "";
    if (t === "multiple") return a.length ? [...a].sort((x, y) => x - y).map(o).join(" · ") : "—";
    return a.map((i, k) => `${k + 1}: ${o(i)}`).join(" · ");
  }

  // ── Fragenpool ────────────────────────────────────────
  function fachQuestions(nodes, { requireAnswer = true } = {}) {
    const ok = requireAnswer ? validQ : validShape;
    return nodes.flatMap((n) => [
      ...n.quiz.filter(ok).map((q) => ({ ...q, d: q.d || 1, src: "quiz" })),
      ...n.exam.filter(ok).map((q) => ({ ...q, d: q.d || 2, src: "exam" }))
    ].map((q) => ({ ...cleanQ(q, { withAnswer: requireAnswer }), id: q.id, d: q.d, node: n.id, kind: "fach" })));
  }

  function examPool(model, sem, level, { requireAnswer = true } = {}) {
    const all = fachQuestions(sem.nodes, { requireAnswer });
    return String(level) === "mix" ? all : all.filter((q) => String(q.d) === String(level));
  }
  function examCounts(model, sem, opts = {}) {
    const all = examPool(model, sem, "mix", opts);
    return { 1: all.filter((q) => q.d === 1).length, 2: all.filter((q) => q.d === 2).length, 3: all.filter((q) => q.d === 3).length, 4: all.filter((q) => q.d === 4).length, mix: all.length };
  }

  // Auswahl: reihum über die Skills (breite Abdeckung)
  function pickQuestions(questions, count, rng = Math.random) {
    const groups = new Map();
    for (const q of questions) groups.set(q.node, [...(groups.get(q.node) || []), q]);
    for (const [k, list] of groups) {
      const s = shuffle(list, rng);
      groups.set(k, s);
    }
    const order = shuffle([...groups.keys()], rng);
    const res = [];
    while (res.length < count) {
      let added = false;
      for (const k of order) {
        const list = groups.get(k);
        if (list.length && res.length < count) { res.push(list.shift()); added = true; }
      }
      if (!added) break;
    }
    return shuffle(res, rng);
  }

  return {
    shuffle, semTags, nodeSemesters, GRADES, pct, gradeOf, gradeName, LEVELS,
    buildModel, ancestors, descendants, semesters,
    validQ, validShape, fachQuestions, examPool, examCounts, pickQuestions,
    TYPES, TYPE_LABELS, GAP, seededShuffle, dragdropFrom, qType, countGaps, usesAnswers, questionError, cleanQ, sanitizeAnswer, isCorrect, solution, answerText
  };
});
