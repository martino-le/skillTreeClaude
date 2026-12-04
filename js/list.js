/*
 * Listenansicht (Standard auf schmalen Bildschirmen): Lehrjahre als aufklappbare
 * Abschnitte, darin die Skills; Tippen öffnet die Seitenleiste (auf dem Handy als Vollbild).
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { $, esc, pct } = ST;
  const el = $("#listView");

  function render() {
    if (ST.ui.view !== "list") return;
    const T = ST.tree;
    const order = Object.fromEntries(T.tracks.map((t, i) => [t.id, i]));
    el.innerHTML = T.years.map((y) => {
      const all = T.nodes.filter((n) => n.year === y);
      const ns = all.filter(ST.nodeShown).sort((a, b) => order[a.track] - order[b.track]);
      const a = all.reduce((s, n) => s + ST.doneCount(n), 0), b = all.reduce((s, n) => s + n.reqs.length, 0);
      const collapsed = ST.treeView.isCollapsed(y);
      return `<section class="lv-year ${collapsed ? "collapsed" : ""}">
        <button class="lv-head" data-year="${y}" aria-expanded="${!collapsed}">
          <span class="lv-caret">${collapsed ? "▸" : "▾"}</span>
          <span class="lv-title">${y}. Lehrjahr</span>
          <span class="lv-meta">${all.filter((n) => ST.isDone(n)).length}/${all.length} Skills · ${pct(a, b)} %</span>
          <span class="bar"><span class="bar-fill" style="width:${pct(a, b)}%"></span></span>
        </button>
        ${collapsed ? "" : `<div class="lv-items">${ns.length ? ns.map((n) => {
          const t = T.trackById[n.track], st = ST.status(n), c = ST.doneCount(n);
          return `<button class="lv-node ${st} ${ST.ui.selected === n.id ? "selected" : ""}" data-id="${n.id}" style="--c:${t.color}">
            <span class="mini-ring" style="--p:${pct(c, n.reqs.length)}">${st === "done" ? "✓" : ""}</span>
            <span class="lv-main"><b>${esc(n.title)}</b><small>${esc(t.name)} · ${ST.STATUS_TEXT[st]} · ${c}/${n.reqs.length}${ST.isPracticed && ST.isPracticed(n) ? " · 🎯 geübt" : ""}</small></span>
            <span class="lv-arrow">›</span></button>`;
        }).join("") : `<p class="muted small lv-empty">Keine Skills für die aktuelle Suche/Filter.</p>`}</div>`}
      </section>`;
    }).join("");
    el.querySelectorAll(".lv-head").forEach((b) => b.addEventListener("click", () => ST.treeView.toggleYear(Number(b.dataset.year))));
    el.querySelectorAll(".lv-node").forEach((b) => b.addEventListener("click", () => ST.panel.open(b.dataset.id)));
  }

  ST.on("render", render);
  ST.listView = { render };
})();
