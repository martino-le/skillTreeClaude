/*
 * Baumansicht: Layout, Zeichnen von Knoten & Kanten, Einklappen von Lehrjahren,
 * Zoom & Verschieben, Minimap und Pfeiltasten-Navigation.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, esc, pct } = ST;

  const LEFT = 128, TOP = 100, SLOT_W = 148, ROW_H = 136, BAND_PAD = 34, PER_ROW = 2;
  const ORB = 64, ORB_CAP = 84, COLLAPSED_H = 56;

  const vp = $("#viewport"), sizer = $("#sizer"), canvas = $("#canvas");
  let edgesEl, nodesEl;
  let nodeEls = {};
  let pos = {}, W = 0, H = 0;
  const trackX = {}, trackW = {}, bandY = {}, bandH = {};
  let zoom = 1;
  let built = false;

  const isCap = (n) => !!n.requiresAll;
  const orbSize = (n) => (isCap(n) ? ORB_CAP : ORB);

  function isCollapsed(y) {
    const c = ST.state.settings.collapsed[y];
    if (c === true) return true;
    if (c === false) return false;
    return ST.state.settings.autoCollapse && ST.yearDone(y);
  }

  // ── Layout ────────────────────────────────────────────
  function computeLayout() {
    const T = ST.tree;
    pos = {};
    const row = {}, occupancy = {}, visiting = new Set();
    function place(n) {
      if (row[n.id] != null) return row[n.id];
      if (visiting.has(n.id)) throw new Error("Zyklus bei " + n.id);
      visiting.add(n.id);
      let r = 0;
      for (const p of n.prereqs) {
        const pn = T.byId[p];
        if (pn.year === n.year) r = Math.max(r, place(pn) + 1);
      }
      const key = (rr) => `${n.year}|${n.track}|${rr}`;
      while ((occupancy[key(r)] || []).length >= PER_ROW) r++;
      (occupancy[key(r)] = occupancy[key(r)] || []).push(n.id);
      visiting.delete(n.id);
      return (row[n.id] = r);
    }
    T.nodes.forEach(place);

    let x = LEFT;
    for (const t of T.tracks) {
      let slots = 1;
      for (const [k, v] of Object.entries(occupancy)) if (k.split("|")[1] === t.id) slots = Math.max(slots, v.length);
      trackX[t.id] = x;
      trackW[t.id] = slots * SLOT_W + 24;
      x += trackW[t.id];
    }
    W = x + 40;

    let y = TOP;
    for (const yr of T.years) {
      const rows = Math.max(...T.nodes.filter((n) => n.year === yr).map((n) => row[n.id])) + 1;
      bandY[yr] = y;
      bandH[yr] = isCollapsed(yr) ? COLLAPSED_H : BAND_PAD + rows * ROW_H + 10;
      y += bandH[yr];
    }
    H = y + 30;

    for (const [k, ids] of Object.entries(occupancy)) {
      const [yrS, tid, r] = k.split("|");
      const yr = Number(yrS);
      const cx = trackX[tid] + trackW[tid] / 2;
      ids.forEach((id, i) => {
        pos[id] = {
          x: cx + (i - (ids.length - 1) / 2) * SLOT_W,
          y: bandY[yr] + BAND_PAD + Number(r) * ROW_H,
          hidden: isCollapsed(yr)
        };
      });
    }
  }

  const anchorOut = (n) => (pos[n.id].hidden ? { x: pos[n.id].x, y: bandY[n.year] + bandH[n.year] } : { x: pos[n.id].x, y: pos[n.id].y + orbSize(n) + 2 });
  const anchorIn = (n) => (pos[n.id].hidden ? null : { x: pos[n.id].x, y: pos[n.id].y - 2 });

  // ── Aufbau ────────────────────────────────────────────
  function build() {
    const T = ST.tree;
    computeLayout();
    canvas.innerHTML = `<div class="bands"></div><svg class="edges"></svg><div class="nodes"></div>`;
    edgesEl = canvas.querySelector(".edges");
    nodesEl = canvas.querySelector(".nodes");
    nodeEls = {};
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    edgesEl.setAttribute("width", W);
    edgesEl.setAttribute("height", H);

    const bands = canvas.querySelector(".bands");
    for (const yr of T.years) {
      const b = document.createElement("div");
      b.className = "year-band" + (isCollapsed(yr) ? " collapsed" : "");
      b.style.top = bandY[yr] + "px";
      b.style.height = bandH[yr] + "px";
      b.innerHTML = `<div class="year-label">
          <button class="yl-toggle" data-year="${yr}" title="${isCollapsed(yr) ? "Ausklappen" : "Einklappen"}">${isCollapsed(yr) ? "▸" : "▾"}</button>
          <span>${yr}. Lehrjahr<small class="yl-meta" data-ym="${yr}"></small></span></div>`;
      bands.appendChild(b);
    }
    bands.querySelectorAll(".yl-toggle").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleYear(Number(b.dataset.year));
    }));

    for (const t of T.tracks) {
      const col = document.createElement("div");
      col.className = "track-col";
      col.style.left = trackX[t.id] + "px";
      col.style.width = trackW[t.id] + "px";
      col.innerHTML = `<div class="track-head" style="width:${trackW[t.id]}px">
          <span class="ti" style="background:${t.color}">${esc(t.icon)}</span>
          <span>${esc(t.name)}</span><span class="tp" data-tp="${t.id}"></span></div>`;
      bands.appendChild(col);
    }

    let svg = "";
    for (const n of T.nodes) {
      const b = anchorIn(n);
      for (const p of n.prereqs) {
        const pn = T.byId[p];
        if (!b) continue;
        if (pos[p].hidden && pos[n.id].hidden) continue;
        const a = anchorOut(pn);
        const dy = Math.max(30, (b.y - a.y) / 2);
        svg += `<path class="edge" data-from="${p}" data-to="${n.id}" style="--c:${T.trackById[pn.track].color}" d="M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}"/>`;
      }
    }
    edgesEl.innerHTML = svg;

    for (const n of T.nodes) {
      if (pos[n.id].hidden) continue;
      const t = T.trackById[n.track];
      const el = document.createElement("button");
      el.className = "node" + (isCap(n) ? " capstone" : "") + (n.elective ? " elective" : "");
      el.style.left = pos[n.id].x + "px";
      el.style.top = pos[n.id].y + "px";
      el.style.setProperty("--c", t.color);
      el.dataset.id = n.id;
      el.innerHTML = `<div class="orb"><span class="glyph">${esc(t.icon)}</span></div>
        <div class="label">${esc(n.title)}</div><div class="count"></div>`;
      el.addEventListener("click", () => ST.panel.open(n.id));
      el.addEventListener("mouseenter", () => hover(n.id));
      el.addEventListener("mouseleave", () => hover(ST.ui.selected));
      nodesEl.appendChild(el);
      nodeEls[n.id] = el;
    }
    built = true;
    buildMinimap();
    setZoom(zoom);
  }

  function toggleYear(y) {
    ST.state.settings.collapsed[y] = !isCollapsed(y);
    ST.store.save();
    ST.rebuild();
  }

  // ── Aktualisieren ─────────────────────────────────────
  function render() {
    if (!built) return;
    const T = ST.tree, ui = ST.ui;
    const q = ui.query.trim();
    const path = ui.pathTo ? new Set([...ui.pathSet, ui.pathTo]) : null;
    for (const n of T.nodes) {
      const el = nodeEls[n.id];
      if (!el) continue;
      const st = ST.status(n), c = ST.doneCount(n);
      el.style.setProperty("--p", pct(c, n.reqs.length));
      el.classList.toggle("done", st === "done");
      el.classList.toggle("seen", st === "seen");
      el.classList.toggle("selected", ui.selected === n.id);
      el.classList.toggle("match", !!q && ST.searchMatch(n, q));
      el.classList.toggle("dim", !ST.nodeShown(n));
      el.classList.toggle("inpath", !!path && path.has(n.id));
      el.classList.toggle("pathtarget", ui.pathTo === n.id);
      el.querySelector(".count").textContent = `${c}/${n.reqs.length}`;
      let badge = el.querySelector(".lock");
      const want = st === "seen" ? "👁" : "";
      if (want && !badge) { badge = document.createElement("span"); badge.className = "lock"; el.querySelector(".orb").appendChild(badge); }
      if (badge) { if (want) badge.textContent = want; else badge.remove(); }
      const practiced = !!(ST.isPracticed && ST.isPracticed(n));
      el.classList.toggle("practiced", practiced);
      let pb = el.querySelector(".pr-badge");
      if (practiced && !pb) { pb = document.createElement("span"); pb.className = "pr-badge"; pb.textContent = "🎯"; el.querySelector(".orb").appendChild(pb); }
      if (!practiced && pb) pb.remove();
      el.title = `${n.title} – ${ST.STATUS_TEXT[st]} (${c}/${n.reqs.length})${practiced ? " · 🎯 geübt" : ""}`;
    }
    edgesEl.querySelectorAll(".edge").forEach((e) => {
      e.classList.toggle("done", ST.isDone(T.byId[e.dataset.from]));
      e.classList.toggle("path", !!path && path.has(e.dataset.from) && path.has(e.dataset.to));
    });
    edgesEl.classList.toggle("pathmode", !!path);
    for (const y of T.years) {
      const ns = T.nodes.filter((n) => n.year === y);
      const a = ns.reduce((s, n) => s + ST.doneCount(n), 0), b = ns.reduce((s, n) => s + n.reqs.length, 0);
      const el = canvas.querySelector(`[data-ym="${y}"]`);
      if (el) el.textContent = `${ns.filter((n) => ST.isDone(n)).length}/${ns.length} Skills · ${pct(a, b)} %${isCollapsed(y) ? (ST.yearDone(y) ? " · ✓ abgeschlossen" : " · eingeklappt") : ""}`;
    }
    for (const t of T.tracks) {
      const ns = T.nodes.filter((n) => n.track === t.id);
      const a = ns.reduce((s, n) => s + ST.doneCount(n), 0), b = ns.reduce((s, n) => s + n.reqs.length, 0);
      const el = canvas.querySelector(`[data-tp="${t.id}"]`);
      if (el) el.textContent = `${pct(a, b)} %`;
    }
    renderMinimap();
  }

  function hover(id) {
    if (!edgesEl) return;
    edgesEl.classList.toggle("focus", !!id);
    edgesEl.querySelectorAll(".edge").forEach((e) => e.classList.toggle("hl", !!id && (e.dataset.from === id || e.dataset.to === id)));
  }

  // ── Zoom & Scrollen ───────────────────────────────────
  const panelW = () => (ST.panel ? ST.panel.width() : 0);
  function updateSizer() {
    sizer.style.width = W * zoom + panelW() + "px";
    sizer.style.height = H * zoom + "px";
  }
  // Weitestes Herauszoomen: Der Baum füllt gerade die Breite des sichtbaren Bereichs
  // (bzw. die Höhe, falls er schmaler als hoch ist) – nicht weiter, damit die Skills lesbar bleiben.
  const MAX_ZOOM = 1.6;
  function minZoom() {
    if (!W || !H) return 0.5;
    const r = vp.getBoundingClientRect();
    const fitW = (r.width - panelW()) / W, fitH = r.height / H;
    return Math.min(1, Math.max(0.45, Math.max(fitW, fitH)));
  }
  function setZoom(z, cx, cy) {
    z = Math.min(MAX_ZOOM, Math.max(minZoom(), z));
    const rect = vp.getBoundingClientRect();
    cx = cx ?? rect.width / 2;
    cy = cy ?? rect.height / 2;
    const wx = (vp.scrollLeft + cx) / zoom, wy = (vp.scrollTop + cy) / zoom;
    zoom = z;
    canvas.style.transform = `scale(${zoom})`;
    updateSizer();
    vp.scrollLeft = wx * zoom - cx;
    vp.scrollTop = wy * zoom - cy;
    updateMinimapView();
  }
  function fit() {
    const r = vp.getBoundingClientRect();
    setZoom(Math.min((r.width - panelW()) / W, 1));
    vp.scrollLeft = 0;
    vp.scrollTop = 0;
  }
  // Knoten in den sichtbaren Bereich (links neben der Seitenleiste) holen
  function ensureVisible(id, center = false) {
    const p = pos[id];
    if (!p || p.hidden) return;
    const r = vp.getBoundingClientRect();
    const visW = r.width - panelW();
    const x = p.x * zoom, y = (p.y + 40) * zoom;
    const outX = x < vp.scrollLeft + 80 || x > vp.scrollLeft + visW - 80;
    const outY = y < vp.scrollTop + 60 || y > vp.scrollTop + r.height - 60;
    if (center || outX || outY) {
      vp.scrollTo({
        left: center || outX ? x - visW / 2 : vp.scrollLeft,
        top: center || outY ? y - r.height / 2 : vp.scrollTop,
        behavior: "smooth"
      });
    }
  }
  function scrollToYear(y) {
    vp.scrollTo({ top: bandY[y] * zoom - 10, behavior: "smooth" });
  }

  vp.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  let drag = null;
  vp.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".node, button")) return;
    drag = { x: e.clientX, y: e.clientY, sl: vp.scrollLeft, st: vp.scrollTop, moved: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; vp.classList.add("dragging"); }
    if (drag.moved) { vp.scrollLeft = drag.sl - dx; vp.scrollTop = drag.st - dy; }
  });
  window.addEventListener("pointerup", (e) => {
    if (drag && !drag.moved && e.target.closest && e.target.closest("#viewport") && !e.target.closest(".node, button") && ST.ui.selected) ST.panel.close();
    drag = null;
    vp.classList.remove("dragging");
  });
  vp.addEventListener("scroll", () => updateMinimapView(), { passive: true });

  // ── Minimap ───────────────────────────────────────────
  const mm = $("#minimap");
  const MM_W = 210;
  let mmSvg = null, mmView = null, mmScale = 1;

  function buildMinimap() {
    if (!mm) return;
    const T = ST.tree;
    mmScale = MM_W / W;
    const h = Math.round(H * mmScale);
    let s = `<svg class="mm-svg" width="${MM_W}" height="${h}" viewBox="0 0 ${W} ${H}">`;
    T.years.forEach((y, i) => { s += `<rect x="0" y="${bandY[y]}" width="${W}" height="${bandH[y]}" class="mm-band ${i % 2 ? "odd" : ""}"/>`; });
    for (const n of T.nodes) {
      if (pos[n.id].hidden) continue;
      s += `<circle data-mm="${n.id}" cx="${pos[n.id].x}" cy="${pos[n.id].y + orbSize(n) / 2}" r="${isCap(n) ? 34 : 24}" style="--c:${T.trackById[n.track].color}"/>`;
    }
    s += `<rect class="mm-view" x="0" y="0" width="10" height="10" rx="12"/></svg>`;
    mm.querySelector(".mm-canvas").innerHTML = s;
    mmSvg = mm.querySelector(".mm-svg");
    mmView = mm.querySelector(".mm-view");
    renderMinimap();
    updateMinimapView();
  }
  function renderMinimap() {
    if (!mmSvg) return;
    mmSvg.querySelectorAll("[data-mm]").forEach((c) => {
      const n = ST.tree.byId[c.dataset.mm];
      if (!n) return;
      c.setAttribute("class", "mm-node " + ST.status(n) + (ST.nodeShown(n) ? "" : " dim") + (ST.ui.selected === n.id ? " sel" : ""));
    });
  }
  function updateMinimapView() {
    if (!mmView) return;
    const r = vp.getBoundingClientRect();
    mmView.setAttribute("x", vp.scrollLeft / zoom);
    mmView.setAttribute("y", vp.scrollTop / zoom);
    mmView.setAttribute("width", Math.max(20, (r.width - panelW()) / zoom));
    mmView.setAttribute("height", r.height / zoom);
  }
  if (mm) {
    let mmDrag = false;
    const jump = (e) => {
      const b = mmSvg.getBoundingClientRect();
      const wx = (e.clientX - b.left) / b.width * W, wy = (e.clientY - b.top) / b.height * H;
      const r = vp.getBoundingClientRect();
      vp.scrollLeft = wx * zoom - (r.width - panelW()) / 2;
      vp.scrollTop = wy * zoom - r.height / 2;
    };
    mm.querySelector(".mm-canvas").addEventListener("pointerdown", (e) => { if (!mmSvg) return; mmDrag = true; jump(e); e.preventDefault(); });
    window.addEventListener("pointermove", (e) => { if (mmDrag) jump(e); });
    window.addEventListener("pointerup", () => { mmDrag = false; });
    mm.querySelector(".mm-toggle").addEventListener("click", () => {
      const hidden = mm.classList.toggle("min");
      ST.lsSet("st-minimap-min", hidden);
    });
    if (ST.lsGet("st-minimap-min", false)) mm.classList.add("min");
  }

  // ── Pfeiltasten-Navigation ────────────────────────────
  function navigate(dir) {
    const T = ST.tree;
    const visible = T.nodes.filter((n) => pos[n.id] && !pos[n.id].hidden);
    if (!visible.length) return;
    const cur = ST.ui.selected && pos[ST.ui.selected] && !pos[ST.ui.selected].hidden ? ST.ui.selected : null;
    if (!cur) {
      const first = visible.filter(ST.nodeShown).sort((a, b) => pos[a.id].y - pos[b.id].y || pos[a.id].x - pos[b.id].x)[0] || visible[0];
      return ST.panel.open(first.id, { scroll: true });
    }
    const p = pos[cur];
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    let best = null, bestScore = Infinity;
    for (const n of visible) {
      if (n.id === cur) continue;
      const dx = pos[n.id].x - p.x, dy = pos[n.id].y - p.y;
      const along = dx * v[0] + dy * v[1];
      if (along <= 5) continue;
      const across = Math.abs(dx * v[1] + dy * v[0]);
      const score = along + across * 2.5 + (ST.nodeShown(n) ? 0 : 400);
      if (score < bestScore) { bestScore = score; best = n; }
    }
    if (best) ST.panel.open(best.id, { scroll: true });
  }

  ST.on("rebuild", build);
  ST.on("render", render);

  ST.treeView = {
    build, render, fit, setZoom, ensureVisible, scrollToYear, updateSizer, navigate, toggleYear, isCollapsed,
    zoomIn: () => setZoom(zoom * 1.2),
    zoomOut: () => setZoom(zoom / 1.2),
    isNodeVisible: (id) => !!pos[id] && !pos[id].hidden
  };
})();
