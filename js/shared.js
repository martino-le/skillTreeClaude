/*
 * Gemeinsame Logik für Browser und Server (UMD):
 *  - Semester-Zuordnung der Skills (aus „Wann“ der Anforderungen)
 *  - Notenskala
 *  - Fragenpool der Semesterprüfungen (Fachfragen + automatisch erzeugte Lehrplanfragen)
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
  const LEVELS = { 1: "Leicht", 2: "Mittel", 3: "Schwer", mix: "Gemischt" };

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

  // ── Fragenpool ────────────────────────────────────────
  // Im Browser fehlt „answer“ (Lösungen bleiben am Server) – zum Zählen reicht die Form.
  const validShape = (q) => q && q.q && Array.isArray(q.options) && q.options.length >= 2;
  const validQ = (q) => validShape(q) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length;

  function fachQuestions(nodes, { requireAnswer = true } = {}) {
    const ok = requireAnswer ? validQ : validShape;
    return nodes.flatMap((n) => [
      ...n.quiz.filter(ok).map((q) => ({ ...q, d: q.d || 1, src: "quiz" })),
      ...n.exam.filter(ok).map((q) => ({ ...q, d: q.d || 2, src: "exam" }))
    ].map((q) => ({ id: q.id, q: q.q, options: q.options, answer: q.answer, d: q.d, node: n.id, kind: "fach" })));
  }

  // Lehrplanfragen aus den Skill-Elementen des Semesters
  function genQuestions(model, nodes, rng = Math.random) {
    const out = [];
    const uniq = (correct, cands, n = 3) => {
      const seen = new Set([correct]);
      const res = [];
      for (const c of shuffle(cands, rng)) { if (!seen.has(c)) { seen.add(c); res.push(c); } if (res.length === n) break; }
      return res;
    };
    for (const n of nodes) {
      const others = nodes.filter((o) => o !== n);
      // leicht: Anforderung → Skill (Ablenker bevorzugt aus anderen Bereichen)
      if (others.length >= 2) {
        for (const r of n.reqs) {
          const pool = [...shuffle(others.filter((o) => o.track !== n.track), rng), ...shuffle(others.filter((o) => o.track === n.track), rng)].map((o) => o.title);
          const ds = uniq(n.title, pool.slice(0, 6));
          if (ds.length >= 2) out.push({ d: 1, kind: "lehrplan", node: n.id, q: `Zu welchem Skill gehört die Anforderung „${r.t}“?`, options: [n.title, ...ds], answer: 0 });
        }
      }
      // mittel: Skill → Anforderung
      const otherReqs = others.flatMap((o) => o.reqs.map((r) => r.t));
      for (const r of n.reqs) {
        const ds = uniq(r.t, otherReqs.filter((t) => !n.reqs.some((x) => x.t === t)));
        if (ds.length >= 2) out.push({ d: 2, kind: "lehrplan", node: n.id, q: `Welche Anforderung gehört zum Skill „${n.title}“?`, options: [r.t, ...ds], answer: 0 });
      }
      // schwer: Voraussetzungen und Abhängigkeiten
      if (!n.requiresAll) {
        const related = new Set([n.id, ...ancestors(model, n.id), ...descendants(model, n.id)]);
        const earlier = model.nodes.filter((o) => !related.has(o.id) && !o.requiresAll && o.year <= n.year).map((o) => o.title);
        for (const p of n.prereqs) {
          const ds = uniq(model.byId[p].title, earlier);
          if (ds.length >= 2) out.push({ d: 3, kind: "lehrplan", node: n.id, q: `Welcher Skill ist eine direkte Voraussetzung für „${n.title}“?`, options: [model.byId[p].title, ...ds], answer: 0 });
        }
        const later = model.nodes.filter((o) => !related.has(o.id) && !o.requiresAll && o.year >= n.year).map((o) => o.title);
        for (const dId of n.dependents) {
          if (model.byId[dId].requiresAll) continue;
          const ds = uniq(model.byId[dId].title, later);
          if (ds.length >= 2) out.push({ d: 3, kind: "lehrplan", node: n.id, q: `Welcher Skill baut direkt auf „${n.title}“ auf?`, options: [model.byId[dId].title, ...ds], answer: 0 });
        }
      }
    }
    return out;
  }

  function examPool(model, sem, level, gen, { requireAnswer = true, rng = Math.random } = {}) {
    const all = [...fachQuestions(sem.nodes, { requireAnswer }), ...(gen ? genQuestions(model, sem.nodes, rng) : [])];
    return String(level) === "mix" ? all : all.filter((q) => String(q.d) === String(level));
  }
  function examCounts(model, sem, gen, opts = {}) {
    const all = examPool(model, sem, "mix", gen, opts);
    return { 1: all.filter((q) => q.d === 1).length, 2: all.filter((q) => q.d === 2).length, 3: all.filter((q) => q.d === 3).length, mix: all.length };
  }

  // Auswahl: reihum über die Skills (breite Abdeckung), Fachfragen zuerst
  function pickQuestions(questions, count, rng = Math.random) {
    const groups = new Map();
    for (const q of questions) groups.set(q.node, [...(groups.get(q.node) || []), q]);
    for (const [k, list] of groups) {
      const s = shuffle(list, rng);
      groups.set(k, [...s.filter((q) => q.kind === "fach"), ...s.filter((q) => q.kind !== "fach")]);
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
    validQ, validShape, fachQuestions, genQuestions, examPool, examCounts, pickQuestions
  };
});
