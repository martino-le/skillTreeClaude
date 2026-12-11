/*
 * Hilfen für die Blazor-Seiten unter /neu: Zoom & Verschieben der Baumansicht (wie js/tree.js)
 * und Design-Umschalter. Gezeichnet wird der Baum von Blazor (SkillTree/Components/Pages/TreePage.razor).
 */
window.stNeu = (() => {
  "use strict";
  const MAX_ZOOM = 1.6;
  let vp = null, canvas = null, sizer = null, W = 0, H = 0, zoom = 1, drag = null, panelW = 0, mm = null, mmDrag = false;

  function minZoom() {
    if (!W || !H) return 0.5;
    const r = vp.getBoundingClientRect();
    return Math.min(1, Math.max(0.45, Math.max((r.width - panelW) / W, r.height / H)));
  }
  function updateSizer() {
    sizer.style.width = W * zoom + panelW + "px";
    sizer.style.height = H * zoom + "px";
  }
  function setZoom(z, cx, cy) {
    if (!vp) return;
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
    updateMinimap();
  }

  // ── Minimap: sichtbaren Ausschnitt zeigen, Klicken/Ziehen springt dorthin ──
  function updateMinimap() {
    const view = mm && mm.isConnected && mm.querySelector(".mm-view");
    if (!view || !vp) return;
    const r = vp.getBoundingClientRect();
    view.setAttribute("x", vp.scrollLeft / zoom);
    view.setAttribute("y", vp.scrollTop / zoom);
    view.setAttribute("width", Math.max(20, (r.width - panelW) / zoom));
    view.setAttribute("height", r.height / zoom);
  }
  function mmJump(e) {
    const svg = mm && mm.querySelector(".mm-svg");
    if (!svg || !vp) return;
    const b = svg.getBoundingClientRect(), r = vp.getBoundingClientRect();
    vp.scrollLeft = (e.clientX - b.left) / b.width * W * zoom - (r.width - panelW) / 2;
    vp.scrollTop = (e.clientY - b.top) / b.height * H * zoom - r.height / 2;
  }
  function minimap(el) {
    if (!el || el === mm) { updateMinimap(); return; }
    mm = el;
    mm.addEventListener("pointerdown", (e) => { mmDrag = true; mmJump(e); e.preventDefault(); });
    updateMinimap();
  }
  window.addEventListener("pointermove", (e) => { if (mmDrag) mmJump(e); });
  window.addEventListener("pointerup", () => { mmDrag = false; });

  // ── Tastatur: Ereignisse an die Blazor-Seite weitergeben (wie js/main.js) ──
  // mode "tree": Skilltree-Seite · mode "quiz": Üben/Prüfung (1–9, Enter, ←/→, Esc)
  let keyRef = null, keyMode = "tree";
  function keys(ref, mode) { keyRef = ref; keyMode = mode || "tree"; }
  document.addEventListener("keydown", (e) => {
    if (!keyRef || !document.querySelector(keyMode === "quiz" ? ".bz-quiz" : ".stage")) return;
    const t = e.target;
    const typing = (t.tagName === "INPUT" && !["checkbox", "radio", "button", "file"].includes(t.type)) || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === "Escape" && typing) { t.blur(); return; }
    if (typing || e.altKey) return;
    if (keyMode === "quiz") {
      if (mod || !(/^[1-9]$/.test(e.key) || ["Enter", "ArrowLeft", "ArrowRight", "Escape"].includes(e.key))) return;
      e.preventDefault();
      keyRef.invokeMethodAsync("Key", e.key, e.code, e.shiftKey, false);
      return;
    }
    if (mod && !["z", "Z", "y", "Y"].includes(e.key)) return;
    if (e.key === "/") { e.preventDefault(); const s = document.querySelector(".topbar input[type=search]"); if (s) s.focus(); return; }
    const handled = mod || e.key === "Escape" || e.key.startsWith("Arrow") || /^[1-9pPlLeEuU?]$/.test(e.key) || (e.shiftKey && /^Digit[1-9]$/.test(e.code));
    if (!handled) return;
    e.preventDefault();
    keyRef.invokeMethodAsync("Key", e.key, e.code, e.shiftKey, mod);
  });
  function fit() {
    if (!vp) return;
    const r = vp.getBoundingClientRect();
    setZoom(Math.min((r.width - panelW) / W, 1));
    vp.scrollLeft = 0;
    vp.scrollTop = 0;
  }

  // Baum anmelden bzw. nach einer Größenänderung (Lehrjahr ein-/ausgeklappt) aktualisieren
  function init(viewport, canvasEl, sizerEl, w, h, doFit) {
    const first = vp !== viewport;
    vp = viewport; canvas = canvasEl; sizer = sizerEl; W = w; H = h;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (first) {
      vp.addEventListener("wheel", (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const r = vp.getBoundingClientRect();
        setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
      vp.addEventListener("scroll", updateMinimap, { passive: true });
      vp.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest(".node, button")) return;
        drag = { x: e.clientX, y: e.clientY, sl: vp.scrollLeft, st: vp.scrollTop, moved: false };
      });
    }
    if (doFit) fit(); else setZoom(zoom);
  }
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; vp.classList.add("dragging"); }
    if (drag.moved) { vp.scrollLeft = drag.sl - dx; vp.scrollTop = drag.st - dy; }
  });
  window.addEventListener("pointerup", () => { drag = null; if (vp) vp.classList.remove("dragging"); });
  window.addEventListener("resize", () => { if (vp && vp.isConnected) updateSizer(); });

  // Seitenleiste offen/zu: Platz rechts frei halten; Skill (Weltkoordinaten) in den sichtbaren Bereich holen
  function panel(open, x, y, center) {
    if (!vp) return;
    panelW = open && window.innerWidth >= 760 ? Math.min(460, window.innerWidth) : 0;
    document.body.classList.toggle("panel-open", open);
    updateSizer();
    updateMinimap();
    if (!open || x == null) return;
    const r = vp.getBoundingClientRect(), visW = r.width - panelW;
    const px = x * zoom, py = (y + 40) * zoom;
    const outX = px < vp.scrollLeft + 80 || px > vp.scrollLeft + visW - 80;
    const outY = py < vp.scrollTop + 60 || py > vp.scrollTop + r.height - 60;
    if (center || outX || outY) vp.scrollTo({ left: center || outX ? px - visW / 2 : vp.scrollLeft, top: center || outY ? py - r.height / 2 : vp.scrollTop, behavior: "smooth" });
  }

  function scrollToYear(top) { if (vp) vp.scrollTo({ top: top * zoom - 10, behavior: "smooth" }); }

  // Design umschalten (gleicher Schlüssel wie die bisherige Oberfläche)
  function theme() {
    const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("st-theme", JSON.stringify(t)); } catch { /* */ }
    return t;
  }
  const currentTheme = () => document.documentElement.dataset.theme || "dark";

  // Seitenleisten beginnen unterhalb der Kopfzeile
  function syncTop() {
    const stage = document.querySelector(".stage");
    if (stage) document.documentElement.style.setProperty("--stage-top", stage.getBoundingClientRect().top + "px");
  }
  new ResizeObserver(syncTop).observe(document.documentElement);

  // Einstellungen pro Gerät (gleiche Schlüssel wie die bisherige Oberfläche, Werte als JSON-Text)
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } };
  // Datei zum Herunterladen anbieten (Export)
  function download(filename, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const narrow = () => window.innerWidth < 760;

  return { init, zoomBy: (f) => setZoom(zoom * f), fit, panel, scrollToYear, theme, currentTheme, syncTop, lsGet, lsSet, download, narrow, minimap, keys };
})();
