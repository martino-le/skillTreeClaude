/*
 * Anzeige und Bedienung einer Frage für Üben und Semesterprüfungen – für alle Fragetypen
 * (Modell aus Quiz Realms, siehe js/shared.js):
 *   single   – eine Antwort anklicken
 *   dropdown – Lückentext: die gewählte Antwort erscheint in der Lücke „@_“
 *   multiple – mehrere Antworten an-/abwählen, dann bestätigen
 *   dragdrop – Begriffe in die Lücken ziehen (oder anklicken: füllt die nächste freie Lücke;
 *              eine gefüllte Lücke anklicken leert sie), dann bestätigen
 * Antwort-Zustand je Frage: single/dropdown → Index oder null · multiple → Liste · dragdrop → je Lücke Index oder -1.
 * Die Optionen werden über q.order (gemischte Reihenfolge) angezeigt, gespeichert wird immer der Original-Index.
 * Ergebnis (nach dem Prüfen): res = { answer: Lösung (Index oder Liste), given: Antwort }.
 */
(() => {
  "use strict";
  const ST = window.ST;
  const { esc } = ST;
  const SH = window.STShared;

  const type = (q) => SH.qType(q);
  const gaps = (q) => (type(q) === "dragdrop" ? q.gaps || SH.countGaps(q.q) : 0);
  // Braucht die Frage einen Knopf „Antwort prüfen“? (Single Choice und Lückentext antworten mit einem Klick)
  const needsConfirm = (q) => type(q) === "multiple" || type(q) === "dragdrop";

  function init(q) {
    const t = type(q);
    return t === "multiple" ? [] : t === "dragdrop" ? Array(gaps(q)).fill(-1) : null;
  }
  function complete(q, a) {
    const t = type(q);
    if (a == null) return false;
    if (t === "multiple") return Array.isArray(a) && a.length > 0;
    if (t === "dragdrop") return Array.isArray(a) && a.length === gaps(q) && a.every((i) => i >= 0);
    return Number.isInteger(a);
  }
  // Teilweise beantwortet (für die Fortschrittspunkte in der Prüfung)
  const started = (q, a) => (Array.isArray(a) ? a.some((i) => i >= 0) : a != null);

  // Klick auf Option oi → neuer Antwort-Zustand
  function pick(q, a, oi) {
    const t = type(q);
    if (t === "multiple") { const s = new Set(a || []); s.has(oi) ? s.delete(oi) : s.add(oi); return [...s].sort((x, y) => x - y); }
    if (t === "dragdrop") {
      const cur = Array.isArray(a) ? [...a] : init(q);
      const at = cur.indexOf(oi);
      if (at >= 0) { cur[at] = -1; return cur; }
      const free = cur.indexOf(-1);
      if (free >= 0) cur[free] = oi;
      return cur;
    }
    return oi;
  }
  function place(q, a, oi, gi) {
    const cur = Array.isArray(a) ? [...a] : init(q);
    const at = cur.indexOf(oi);
    if (at >= 0) cur[at] = -1;
    cur[gi] = oi;
    return cur;
  }
  function clearGap(q, a, gi) {
    const cur = Array.isArray(a) ? [...a] : init(q);
    cur[gi] = -1;
    return cur;
  }

  // Lösung als Frage-Objekt (für SH.isCorrect / SH.answerText)
  const withSolution = (q, sol) => (Array.isArray(sol) ? { ...q, answers: sol } : { ...q, answer: sol });
  const correct = (q, res) => !!res && res.given != null && SH.isCorrect(withSolution(q, res.answer), res.given);

  // ── Fragetext mit Lücken ──────────────────────────────
  function textHtml(q, a, res) {
    const t = type(q);
    const parts = String(q.q).split(SH.GAP);
    if (parts.length === 1 || (t !== "dropdown" && t !== "dragdrop")) return `<div class="ex-q">${esc(q.q)}</div>`;
    let html = esc(parts[0]);
    for (let g = 1; g < parts.length; g++) {
      if (t === "dropdown") {
        const v = Number.isInteger(a) ? a : null;
        const cls = res ? (v === res.answer ? "ok" : "bad") : v != null ? "filled" : "";
        html += `<span class="qv-gap ${cls}">${v != null ? esc(q.options[v]) : "＿＿＿"}</span>`;
      } else {
        const gi = g - 1;
        const v = Array.isArray(a) && a[gi] >= 0 ? a[gi] : null;
        const sol = res && Array.isArray(res.answer) ? res.answer[gi] : null;
        const ok = res && v != null && sol != null && q.options[v].trim().toLowerCase() === q.options[sol].trim().toLowerCase();
        const cls = res ? (ok ? "ok" : "bad") : v != null ? "filled" : "";
        html += `<button type="button" class="qv-gap qv-drop ${cls}" data-gap="${gi}" ${res ? "disabled" : ""} title="${v != null && !res ? "Anklicken zum Leeren" : `Lücke ${gi + 1}`}">`
          + `<sup>${gi + 1}</sup>${v != null ? esc(q.options[v]) : "＿＿＿"}${res && !ok && sol != null ? ` <small class="qv-sol">→ ${esc(q.options[sol])}</small>` : ""}</button>`;
      }
      html += esc(parts[g]);
    }
    return `<div class="ex-q">${html}</div>`;
  }

  // ── Antwortmöglichkeiten ──────────────────────────────
  // mode: "practice" (Lösung nach dem Prüfen markieren) oder "exam" (nur Auswahl zeigen)
  function optsHtml(q, a, res, { disabled = false } = {}) {
    const t = type(q);
    const order = q.order || q.options.map((_, i) => i);
    if (t === "dragdrop") {
      const used = new Set((a || []).filter((i) => i >= 0));
      const solSet = new Set(res && Array.isArray(res.answer) ? res.answer : []);
      return `<p class="muted small qv-hint">${res ? "Begriffe:" : "Begriffe in die Lücken ziehen oder anklicken (füllt die nächste freie Lücke)."}</p>
        <div class="qv-terms">${order.map((oi, k) => `<button type="button" class="qv-term ${used.has(oi) ? "used" : ""} ${res ? (solSet.has(oi) ? "sol" : "dim") : ""}" data-opt="${oi}" draggable="${res || disabled ? "false" : "true"}" ${res || disabled ? "disabled" : ""}><kbd>${k + 1}</kbd>${esc(q.options[oi])}</button>`).join("")}</div>`;
    }
    const multi = t === "multiple";
    const chosen = (oi) => (multi ? Array.isArray(a) && a.includes(oi) : a === oi);
    const isSol = (oi) => res && (Array.isArray(res.answer) ? res.answer.includes(oi) : res.answer === oi);
    const cls = (oi) => {
      if (!res) return chosen(oi) ? "sel" : "";
      if (isSol(oi)) return chosen(oi) ? "correct" : "correct missed";
      return chosen(oi) ? "wrong" : "dim";
    };
    const mark = (oi) => !res ? "" : isSol(oi) ? `<b class="pr-mark">✓</b>` : chosen(oi) ? `<b class="pr-mark">✗</b>` : "";
    const box = (oi) => (multi ? `<span class="qv-box">${chosen(oi) ? "☑" : "☐"}</span>` : "");
    return `${multi && !res ? `<p class="muted small qv-hint">Mehrere Antworten können richtig sein – alle richtigen auswählen.</p>` : ""}
      <div class="ex-opts">${order.map((oi, k) => `<button type="button" class="ex-opt ${cls(oi)}" data-opt="${oi}" ${res || disabled ? "disabled" : ""}><kbd>${k + 1}</kbd>${box(oi)}<span>${esc(q.options[oi])}</span>${mark(oi)}</button>`).join("")}</div>`;
  }

  function typeChip(q) {
    const t = type(q);
    return t === "single" ? "" : `<span class="chip qv-type" title="Fragetyp">${esc(SH.TYPE_LABELS[t])}</span>`;
  }

  // Lesbare Form von Antwort und Lösung
  const givenText = (q, a) => SH.answerText(q, a);
  const solutionText = (q, sol) => SH.answerText(q, sol);

  // ── Ereignisse ────────────────────────────────────────
  // get()/set(a): Antwort-Zustand lesen/setzen; set zeichnet neu. onPick(a) optional für Sofort-Antwort.
  function wire(root, q, { get, set }) {
    root.querySelectorAll("[data-opt]").forEach((el) => el.addEventListener("click", () => set(pick(q, get(), Number(el.dataset.opt)))));
    if (type(q) !== "dragdrop") return;
    root.querySelectorAll("[data-gap]").forEach((el) => {
      el.addEventListener("click", () => set(clearGap(q, get(), Number(el.dataset.gap))));
      el.addEventListener("dragover", (e) => { e.preventDefault(); el.classList.add("over"); });
      el.addEventListener("dragleave", () => el.classList.remove("over"));
      el.addEventListener("drop", (e) => {
        e.preventDefault();
        const oi = Number(e.dataTransfer.getData("text/plain"));
        if (Number.isInteger(oi) && oi >= 0 && oi < q.options.length) set(place(q, get(), oi, Number(el.dataset.gap)));
      });
    });
    root.querySelectorAll(".qv-term[draggable=true]").forEach((el) => el.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", el.dataset.opt);
      e.dataTransfer.effectAllowed = "move";
    }));
  }

  ST.qview = { type, gaps, needsConfirm, init, complete, started, pick, place, clearGap, withSolution, correct, textHtml, optsHtml, typeChip, givenText, solutionText, wire };
})();
