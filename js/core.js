/*
 * Kern: gemeinsamer Namensraum ST, Hilfsfunktionen, Datenmodell, Status-Berechnung,
 * Filter, Migration, Undo/Redo und Event-Bus.
 */
window.ST = (() => {
  "use strict";
  const ST = {};

  // ── Hilfsfunktionen ───────────────────────────────────
  ST.$ = (s, root = document) => root.querySelector(s);
  ST.$$ = (s, root = document) => [...root.querySelectorAll(s)];
  ST.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  ST.pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  ST.fmtDate = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("de-AT", { day: "2-digit", month: "2-digit", year: "numeric" });
  };
  ST.fmtDateTime = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleString("de-AT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };
  // Lokales Datum als YYYY-MM-DD
  ST.dayKey = (iso) => {
    const d = iso instanceof Date ? iso : new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  ST.uid = (prefix = "") => prefix + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
  // Nur http(s)-Links zulassen (kein javascript: o. Ä.)
  ST.safeUrl = (u) => {
    try {
      const url = new URL(String(u).trim());
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch { return null; }
  };
  ST.debounce = (fn, ms) => {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  };
  // Namen vergleichen ohne Groß-/Kleinschreibung und doppelte Leerzeichen
  ST.normName = (n) => String(n || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
  ST.sameName = (a, b) => ST.normName(a) === ST.normName(b);
  ST.clone = (o) => JSON.parse(JSON.stringify(o));
  ST.download = (filename, text, type = "application/json") => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  ST.lsGet = (k, fallback = null) => {
    try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  };
  ST.lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignorieren */ } };

  ST.toast = (icon, text, cls = "") => {
    const el = document.createElement("div");
    el.className = "toast " + cls;
    el.innerHTML = `<span class="ic">${icon}</span><span>${ST.esc(text)}</span>`;
    ST.$("#toasts").appendChild(el);
    setTimeout(() => el.remove(), 3600);
  };

  // Einfacher Modal-Dialog
  ST.modal = (title, html, { wide = false, onClose, beforeClose } = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `<div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-label="${ST.esc(title)}">
      <header class="modal-head"><h2>${ST.esc(title)}</h2><button class="icon-btn" data-close title="Schließen (Esc)">✕</button></header>
      <div class="modal-body">${html}</div></div>`;
    const close = (force) => {
      if (force !== true && beforeClose && beforeClose() === false) return;
      wrap.remove();
      ST.modalOpen = ST.$$(".modal-backdrop").length > 0;
      if (onClose) onClose();
    };
    wrap.addEventListener("mousedown", (e) => { if (e.target === wrap) close(); });
    wrap.querySelector("[data-close]").addEventListener("click", close);
    wrap.close = close;
    document.body.appendChild(wrap);
    ST.modalOpen = true;
    return wrap;
  };

  // ── Event-Bus ─────────────────────────────────────────
  const handlers = {};
  ST.on = (ev, fn) => (handlers[ev] = handlers[ev] || []).push(fn);
  ST.emit = (ev, ...a) => (handlers[ev] || []).forEach((fn) => fn(...a));
  ST.render = () => ST.emit("render");
  ST.rebuild = () => { ST.emit("rebuild"); ST.emit("render"); };

  // ── UI-Zustand (pro Gerät) ────────────────────────────
  ST.ui = {
    selected: null,
    query: "",
    pathTo: null,
    editMode: false,
    view: "tree",
    filters: Object.assign({ sem: "all", wo: { Labor: true, Team: true, Schule: true }, wer: [] }, ST.lsGet("st-filters", {}))
  };
  ST.saveFilters = () => ST.lsSet("st-filters", ST.ui.filters);

  // ── Skilltree-Daten & Modell ──────────────────────────
  ST.buildModel = (data) => {
    ST.treeData = data;
    const tracks = data.tracks.map((t) => ({ ...t }));
    const trackById = Object.fromEntries(tracks.map((t) => [t.id, t]));
    const nodes = data.nodes.map((n) => ({
      ...n,
      prereqs: [...(n.prereqs || [])],
      reqs: (n.reqs || []).map((r) => ({ ...r, id: `${n.id}.${r.k}`, nodeId: n.id })),
      resources: n.resources || [],
      quiz: n.quiz || [],
      exam: n.exam || [],
      dependents: []
    }));
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    for (const n of nodes) {
      if (!trackById[n.track]) n.track = tracks[0].id;
      n.prereqs = n.prereqs.filter((p) => byId[p] && p !== n.id);
      n.prereqs.forEach((p) => byId[p].dependents.push(n.id));
    }
    const reqById = {}, reqAlias = {}, nodeAlias = {};
    for (const n of nodes) {
      (n.aliases || []).forEach((a) => (nodeAlias[a] = n.id));
      for (const r of n.reqs) {
        reqById[r.id] = r;
        (r.aliases || []).forEach((a) => (reqAlias[a] = r.id));
      }
    }
    ST.tree = {
      title: data.title,
      tracks, trackById, nodes, byId, reqById, reqAlias, nodeAlias,
      renames: data.renames || {},
      years: [...new Set(nodes.map((n) => n.year))].sort((a, b) => a - b),
      totalReqs: nodes.reduce((s, n) => s + n.reqs.length, 0)
    };
    return ST.tree;
  };

  // ── Fortschritts-Zustand ──────────────────────────────
  ST.emptyState = () => ({
    version: 2,
    profile: { name: "" },
    checked: {},
    seen: {},          // „angeschaut“: Anforderungs- oder Skill-ID → Zeitpunkt (gelesen, aber noch nicht erledigt)
    practice: {},      // Übungsmodus: Frage-ID → { n, ok, lastOk, at, box } (schreibt nur der Server)
    practiced: {},     // „🎯 Geübt“: Skill-ID → Zeitpunkt (dauerhaft; schreibt nur der Server)
    notes: {},
    quiz: {},
    achievements: {},
    exams: [],
    settings: { autoCollapse: false, collapsed: {} },
    orphaned: { checked: {}, seen: {}, notes: {}, quiz: {} }
  });

  ST.normalizeState = (raw) => {
    const s = ST.emptyState();
    if (!raw || typeof raw !== "object") return s;
    const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
    if (raw.profile && typeof raw.profile.name === "string") s.profile.name = raw.profile.name;
    for (const [k, v] of Object.entries(obj(raw.checked))) if (v) s.checked[k] = typeof v === "string" ? v : new Date().toISOString();
    for (const [k, v] of Object.entries(obj(raw.seen))) if (v && !s.checked[k]) s.seen[k] = typeof v === "string" ? v : new Date().toISOString();
    for (const [k, v] of Object.entries(obj(raw.practiced))) if (typeof v === "string" && v) s.practiced[k] = v;
    for (const [k, v] of Object.entries(obj(raw.practice))) if (v && Number.isInteger(v.n)) s.practice[k] = { n: v.n, ok: Number(v.ok) || 0, lastOk: !!v.lastOk, at: v.at || "", box: Math.min(5, Math.max(1, Number(v.box) || 1)) };
    for (const [k, v] of Object.entries(obj(raw.notes))) {
      const text = typeof v.text === "string" ? v.text : "";
      const links = Array.isArray(v.links) ? v.links.filter((l) => l && ST.safeUrl(l.url)).map((l) => ({ label: String(l.label || ""), url: ST.safeUrl(l.url) })) : [];
      if (text || links.length) s.notes[k] = { text, links, at: v.at || new Date().toISOString() };
    }
    for (const [k, v] of Object.entries(obj(raw.quiz))) if (v && v.passed) s.quiz[k] = { passed: true, at: v.at || new Date().toISOString(), score: v.score, total: v.total };
    for (const [k, v] of Object.entries(obj(raw.achievements))) if (v) s.achievements[k] = v;
    if (Array.isArray(raw.exams)) {
      s.exams = raw.exams.filter((e) => e && Number.isInteger(e.year) && Number.isInteger(e.sem) && Number.isInteger(e.total) && e.total > 0)
        .map((e) => ({ id: String(e.id || ST.uid("x")), year: e.year, sem: e.sem, level: String(e.level || "mix"), correct: Number(e.correct) || 0, total: e.total, pct: Number(e.pct) || 0, grade: Number(e.grade) || 5, gen: !!e.gen, at: e.at || new Date().toISOString() }));
    }
    const st = obj(raw.settings);
    if (typeof st.autoCollapse === "boolean") s.settings.autoCollapse = st.autoCollapse;
    s.settings.collapsed = { ...obj(st.collapsed) };
    const o = obj(raw.orphaned);
    s.orphaned = { checked: { ...obj(o.checked) }, seen: { ...obj(o.seen) }, notes: { ...obj(o.notes) }, quiz: { ...obj(o.quiz) } };
    if (raw.updatedAt) s.updatedAt = raw.updatedAt;
    return s;
  };

  /*
   * Migration: gespeicherte IDs auf den aktuellen Skilltree abbilden.
   *  - tree.renames: { "alteId": "neueId" } für Skills (a_x) oder Anforderungen (a_x.k)
   *  - node.aliases / req.aliases: frühere IDs
   *  - Unbekannte IDs werden unter state.orphaned aufbewahrt und kommen zurück,
   *    sobald die Anforderung wieder existiert.
   */
  ST.migrateState = (s) => {
    const T = ST.tree;
    let moved = 0;
    const follow = (id, exists) => {
      let cur = id, guard = 0;
      while (T.renames[cur] && guard++ < 20) { cur = T.renames[cur]; if (exists(cur)) return cur; }
      return null;
    };
    const resolveNode = (id) => (T.byId[id] ? id : follow(id, (x) => !!T.byId[x]) || T.nodeAlias[id] || null);
    const resolveReq = (id) => {
      if (T.reqById[id]) return id;
      const r = follow(id, (x) => !!T.reqById[x]) || T.reqAlias[id];
      if (r) return r;
      const i = id.lastIndexOf(".");
      if (i > 0) {
        const nid = resolveNode(id.slice(0, i));
        const cand = nid && `${nid}.${id.slice(i + 1)}`;
        if (cand && T.reqById[cand]) return cand;
      }
      return null;
    };
    const run = (key, resolve) => {
      const all = { ...s.orphaned[key], ...s[key] };
      const out = {}, orphan = {};
      for (const [k, v] of Object.entries(all)) {
        const r = resolve(k);
        if (r) { if (r !== k && !(k in s.orphaned[key])) moved++; if (!(r in out)) out[r] = v; }
        else orphan[k] = v;
      }
      s[key] = out;
      s.orphaned[key] = orphan;
    };
    run("checked", resolveReq);
    run("seen", (id) => (id.includes(".") ? resolveReq(id) : null) || resolveNode(id));
    run("notes", resolveReq);
    run("quiz", resolveNode);
    const orphaned = Object.keys(s.orphaned.checked).length;
    return { moved, orphaned };
  };

  // ── Status-Berechnung ─────────────────────────────────
  const S = () => ST.state;
  ST.doneCount = (n, s = S()) => n.reqs.reduce((a, r) => a + (s.checked[r.id] ? 1 : 0), 0);
  ST.reqsDone = (n, s = S()) => ST.doneCount(n, s) === n.reqs.length;
  ST.isDone = (n, s = S()) => ST.reqsDone(n, s);
  // Quellen einer Anforderung: src = Zeile(n) in LehrstoffLehrjahre.docx, lp = ID(s) im Lehrplan-Katalog (lehrplan.js)
  ST.srcRows = (r) => (r.src == null ? [] : [].concat(r.src));
  ST.lpIds = (r) => (r.lp == null ? [] : [].concat(r.lp));
  ST.lpItem = (id) => (window.LEHRPLAN && window.LEHRPLAN.items.find((x) => x.id === id)) || null;
  ST.srcLabel = (r) => [ST.srcRows(r).length && `Lehrstoff Zeile ${ST.srcRows(r).join(", ")}`, ST.lpIds(r).length && `Lehrplan ${ST.lpIds(r).join(", ")}`].filter(Boolean).join(" · ");
  // Wahlfächer (elective: Freigegenstände/unverbindliche Übungen) zählen nicht für Schlussstein, Lehrjahr und Rang
  ST.isElective = (n) => !!n.elective;
  ST.prereqsDone = (n, s = S()) => n.prereqs.every((p) => ST.isDone(ST.tree.byId[p], s)) &&
    (!n.requiresAll || ST.tree.nodes.every((o) => o === n || o.elective || ST.isDone(o, s)));
  // „Angeschaut“ (👁): gelesen bzw. angeschaut, aber noch nicht erledigt – je Anforderung oder für den ganzen Skill
  ST.isSeen = (id, s = S()) => !!s.seen[id] && !s.checked[id];
  ST.seenCount = (n, s = S()) => n.reqs.reduce((a, r) => a + (ST.isSeen(r.id, s) ? 1 : 0), 0);
  ST.nodeSeen = (n, s = S()) => !!s.seen[n.id] || ST.seenCount(n, s) > 0;
  ST.status = (n, s = S()) => {
    if (ST.isDone(n, s)) return "done";
    const c = ST.doneCount(n, s);
    if (c > 0) return "progress";
    return ST.nodeSeen(n, s) ? "seen" : "available";
  };
  ST.STATUS_TEXT = { done: "Gemeistert", progress: "In Arbeit", seen: "Angeschaut", available: "Offen" };
  // Alle Skills sind von Anfang an freigeschaltet – Voraussetzungen sind nur eine Empfehlung.
  ST.canEdit = () => true;
  // Zeitpunkt, an dem ein Skill gemeistert wurde (späteste Anforderung)
  ST.completedAt = (n, s = S()) => {
    if (!ST.isDone(n, s)) return null;
    let max = "";
    for (const r of n.reqs) if (s.checked[r.id] > max) max = s.checked[r.id];
    return max || null;
  };
  ST.yearDone = (y, s = S()) => ST.tree.nodes.filter((n) => n.year === y && !n.elective).every((n) => ST.isDone(n, s));
  ST.ancestors = (id) => {
    const out = new Set();
    const walk = (x) => ST.tree.byId[x].prereqs.forEach((p) => { if (!out.has(p)) { out.add(p); walk(p); } });
    walk(id);
    if (ST.tree.byId[id].requiresAll) ST.tree.nodes.forEach((n) => n.id !== id && !n.elective && out.add(n.id));
    return out;
  };
  ST.descendants = (id) => {
    const out = new Set();
    const walk = (x) => ST.tree.byId[x].dependents.forEach((d) => { if (!out.has(d)) { out.add(d); walk(d); } });
    walk(id);
    return out;
  };

  // ── Filter ────────────────────────────────────────────
  ST.SEM_LABELS = { s1: "1. Semester", s2: "2. Semester", ziel: "Ziel (Lehrjahresziel)", none: "Ohne Angabe" };
  // Semester-Logik ist mit dem Server geteilt (js/shared.js)
  ST.semTags = (r) => window.STShared.semTags(r);
  ST.nodeSemesters = (n) => window.STShared.nodeSemesters(n);
  ST.werTags = (r) => (r.wer || "").split(/[\s,/()]+/).map((x) => x.trim()).filter(Boolean);
  ST.allWer = () => {
    const set = new Set();
    ST.tree.nodes.forEach((n) => n.reqs.forEach((r) => ST.werTags(r).forEach((t) => set.add(t))));
    return [...set].sort();
  };
  // Lernorte: Labor und Team im Lehrbetrieb, Schule = Berufsschule (Lehrplan)
  ST.LERNORTE = ["Labor", "Team", "Schule"];
  const woFiltered = (f) => ST.LERNORTE.some((w) => f.wo[w] === false);
  ST.filterActive = () => {
    const f = ST.ui.filters;
    return f.sem !== "all" || woFiltered(f) || f.wer.length > 0;
  };
  ST.filterCount = () => {
    const f = ST.ui.filters;
    return (f.sem !== "all" ? 1 : 0) + (woFiltered(f) ? 1 : 0) + (f.wer.length ? 1 : 0);
  };
  ST.reqVisible = (r) => {
    const f = ST.ui.filters;
    if (f.sem !== "all" && !ST.semTags(r).has(f.sem)) return false;
    if (f.wo[r.wo] === false) return false;
    if (f.wer.length) {
      const tags = ST.werTags(r);
      if (!(tags.some((t) => f.wer.includes(t)) || (!tags.length && f.wer.includes("—")))) return false;
    }
    return true;
  };
  ST.nodeFilterMatch = (n) => !ST.filterActive() || n.reqs.some(ST.reqVisible);
  ST.searchMatch = (n, q) => {
    q = q.trim().toLowerCase();
    if (!q) return true;
    return n.title.toLowerCase().includes(q) || (n.desc || "").toLowerCase().includes(q) ||
      n.reqs.some((r) => r.t.toLowerCase().includes(q) || (r.wer || "").toLowerCase().includes(q) ||
        ((ST.state.notes[r.id] || {}).text || "").toLowerCase().includes(q));
  };
  // Sichtbarkeit eines Skills unter Suche, Filter und Pfad-Hervorhebung
  ST.nodeShown = (n) => {
    if (ST.ui.query && !ST.searchMatch(n, ST.ui.query)) return false;
    if (!ST.nodeFilterMatch(n)) return false;
    if (ST.ui.pathTo && n.id !== ST.ui.pathTo && !ST.ui.pathSet.has(n.id)) return false;
    return true;
  };
  ST.setPath = (id) => {
    ST.ui.pathTo = id;
    ST.ui.pathSet = id ? ST.ancestors(id) : new Set();
    ST.render();
  };

  // ── Änderungen, Undo/Redo ─────────────────────────────
  const undoStack = [], redoStack = [];
  // Rückgängig betrifft nur, was man selbst ändern kann (Haken, Notizen) –
  // Prüfungsergebnisse vergibt der Server und lassen sich nicht zurücknehmen.
  const snap = () => JSON.stringify({ checked: ST.state.checked, seen: ST.state.seen, notes: ST.state.notes, achievements: ST.state.achievements });
  const restore = (j) => {
    const auto = Object.fromEntries(Object.entries(ST.state.seen || {}).filter(([k]) => ST.tree.byId[k]));
    Object.assign(ST.state, JSON.parse(j));
    ST.state.seen = { ...ST.state.seen, ...auto };
  };

  ST.mutate = (label, fn) => {
    const before = ST.derive();
    undoStack.push({ label, data: snap() });
    if (undoStack.length > 200) undoStack.shift();
    redoStack.length = 0;
    fn();
    ST.afterChange(before);
  };
  // Nur Schnappschuss ablegen (z. B. beim Fokussieren eines Notizfelds)
  ST.pushUndo = (label) => {
    undoStack.push({ label, data: snap() });
    if (undoStack.length > 200) undoStack.shift();
    redoStack.length = 0;
  };
  ST.clearHistory = () => { undoStack.length = 0; redoStack.length = 0; };
  ST.undo = () => {
    const e = undoStack.pop();
    if (!e) return ST.toast("↶", "Nichts zum Rückgängigmachen");
    redoStack.push({ label: e.label, data: snap() });
    restore(e.data);
    ST.afterChange(null);
    ST.toast("↶", `Rückgängig: ${e.label}`);
  };
  ST.redo = () => {
    const e = redoStack.pop();
    if (!e) return ST.toast("↷", "Nichts zum Wiederherstellen");
    undoStack.push({ label: e.label, data: snap() });
    restore(e.data);
    ST.afterChange(null);
    ST.toast("↷", `Wiederhergestellt: ${e.label}`);
  };

  // Abgeleitete Größen, um nach einer Änderung Toasts zu erzeugen
  ST.derive = () => ({
    done: new Set(ST.tree.nodes.filter((n) => ST.isDone(n)).map((n) => n.id)),
    rank: ST.game ? ST.game.rank().id : null,
    level: ST.game ? ST.game.level().level : 0,
    years: new Set(ST.tree.years.filter((y) => ST.yearDone(y)))
  });

  ST.afterChange = (before) => {
    if (before) {
      for (const n of ST.tree.nodes) {
        if (ST.isDone(n) && !before.done.has(n.id)) {
          ST.toast("🏆", `Skill gemeistert: ${n.title}  +${ST.game.SKILL_XP} XP`, "gold");
          ST.emit("mastered", n.id);
        }
      }
      const lv = ST.game.level().level;
      if (lv > before.level) ST.toast("⬆️", `Level ${lv} erreicht!`, "gold");
      const rk = ST.game.rank();
      if (rk.id !== before.rank && ST.game.RANKS.findIndex((r) => r.id === rk.id) > ST.game.RANKS.findIndex((r) => r.id === before.rank)) {
        ST.toast(rk.icon, `Neuer Rang: ${rk.name}`, "gold");
      }
      // Auto-Einklappen fertiger Lehrjahre
      if (ST.state.settings.autoCollapse && ST.tree.years.some((y) => ST.yearDone(y) !== before.years.has(y))) ST.emit("rebuild");
    }
    const earned = ST.game.evaluateAchievements();
    earned.forEach((a) => ST.toast(a.icon, `Erfolg freigeschaltet: ${a.title}`, "gold"));
    ST.render();
    ST.store.save();
  };

  ST.setChecked = (ids, on) => {
    const changed = ids.filter((id) => !!ST.state.checked[id] !== on);
    if (!changed.length) return;
    ST.mutate(on ? (ids.length > 1 ? `${ids.length} Anforderungen abgehakt` : "Anforderung abgehakt") : (ids.length > 1 ? `${ids.length} Anforderungen zurückgesetzt` : "Haken entfernt"), () => {
      const now = new Date().toISOString();
      for (const id of ids) {
        if (on) { ST.state.checked[id] = ST.state.checked[id] || now; delete ST.state.seen[id]; }
        else delete ST.state.checked[id];
      }
    });
    ST.emit("checked", changed, on);
  };

  // Skill automatisch als angeschaut vermerken (beim Lesen im eigenen Profil) – ohne Undo-Eintrag und ohne Toast
  ST.markSkillSeen = (id) => {
    if (!ST.tree.byId[id] || ST.state.seen[id] || ST.isDone(ST.tree.byId[id])) return;
    ST.state.seen[id] = new Date().toISOString();
    ST.render();
    ST.store.save();
  };

  // „Angeschaut“ setzen/entfernen – ids: Anforderungs-IDs (skill.k); Erledigtes bleibt unberührt
  ST.setSeen = (ids, on) => {
    const changed = ids.filter((id) => !ST.state.checked[id] && !!ST.state.seen[id] !== on);
    if (!changed.length) return;
    ST.mutate(on ? (changed.length > 1 ? `${changed.length} Anforderungen als angeschaut markiert` : "Als angeschaut markiert") : "Markierung „angeschaut“ entfernt", () => {
      const now = new Date().toISOString();
      for (const id of changed) { if (on) ST.state.seen[id] = now; else delete ST.state.seen[id]; }
    });
  };

  return ST;
})();
