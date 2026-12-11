#!/usr/bin/env node
/*
 * Prüft, dass der Skilltree nur auf LehrstoffLehrjahre.docx und den Lehrplänen (lehrplan.js) beruht.
 *
 *   node tools/check-sources.js            Prüfen (Exit-Code 1 bei Fehlern)
 *   node tools/check-sources.js --write    Zusätzlich lehrstoff.js neu erzeugen
 *                                          (Originaltexte für die Anzeige in der App)
 *   node tools/check-sources.js --no-pdf   Lehrplantexte nicht gegen die PDFs prüfen (z. B. in der CI unter
 *                                          Windows: das dort vorinstallierte pdftotext liest manche PDF-Passagen
 *                                          anders als poppler, der wörtliche Vergleich schlägt dann fälschlich fehl)
 *
 * Jede Anforderung braucht „src“ (Zeile im .docx) und/oder „lp“ (ID im Lehrplan-Katalog lehrplan.js).
 *
 * Fehler:
 *   - Anforderung ohne „src“ und ohne „lp“
 *   - „lp“ verweist auf eine ID, die es in lehrplan.js nicht gibt; Katalog-Eintrag ohne Anforderung
 *   - Text der Anforderung hat kaum etwas mit dem Lehrplantext gemein (< 25 % der Wörter)
 *   - Lehrplantext steht nicht (wörtlich) im PDF – nur geprüft, wenn „pdftotext“ (poppler) installiert ist
 *   - „src“ verweist auf eine Zeile, die es im Dokument nicht gibt
 *   - Zeile im Dokument, die von keiner Anforderung verwendet wird
 *   - lehrstoff.js passt nicht (mehr) zum Dokument
 *   - Text der Anforderung hat kaum etwas mit der Dokumentzeile gemein (< 25 % der Wörter)
 * Hinweise (zur manuellen Kontrolle):
 *   - Lehrjahr oder Lernort (Wo) weicht von der Dokumentzeile ab
 *   - Text der Anforderung hat wenig Wortüberschneidung (25–50 %)
 *
 * Grenze: Der Textvergleich ist eine Wort-Heuristik. Er erkennt erfundene oder
 * vertauschte Inhalte, ersetzt aber nicht das Gegenlesen der Formulierungen.
 *
 * Ist eine Datenbank vorhanden (data/skilltree.db, ggf. mit im Editor geändertem
 * Skilltree), wird deren Skilltree ebenfalls geprüft; dort sind Anforderungen ohne
 * Quelle als „eigene“ erlaubt, werden aber aufgelistet.
 * Optional: --data <Ordner> für eine andere Datenbank.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const { readDocxRows } = require("./docx-rows");

const ROOT = path.join(__dirname, "..");
const DOCX = path.join(ROOT, "LehrstoffLehrjahre.docx");
const skillsArg = process.argv.indexOf("--skills");
const SKILLS = skillsArg > 0 ? path.resolve(process.argv[skillsArg + 1]) : path.join(ROOT, "skills.js");
const dataArg = process.argv.indexOf("--data");
const DB_FILE = path.join(dataArg > 0 ? path.resolve(process.argv[dataArg + 1]) : path.join(ROOT, "data"), "skilltree.db");
const OUT = path.join(ROOT, "lehrstoff.js");
const LP_FILE = path.join(ROOT, "lehrplan.js");
const write = process.argv.includes("--write");

const errors = [], warnings = [], infos = [];

// ── Dokument lesen ─────────────────────────────────────
const rows = readDocxRows(DOCX);
const byRow = new Map(rows.map((r) => [r.row, r]));

// ── lehrstoff.js (Originaltexte für die App) ───────────
const generated = "/* Automatisch erzeugt aus LehrstoffLehrjahre.docx – nicht von Hand ändern.\n" +
  " * Neu erzeugen: node tools/check-sources.js --write */\n" +
  "window.LEHRSTOFF = " + JSON.stringify({ source: "LehrstoffLehrjahre.docx", rows }, null, 1) + ";\n";
if (write) {
  fs.writeFileSync(OUT, generated, "utf8");
  infos.push("lehrstoff.js neu erzeugt");
} else if (!fs.existsSync(OUT) || fs.readFileSync(OUT, "utf8") !== generated) {
  errors.push("lehrstoff.js fehlt oder passt nicht zum Dokument → node tools/check-sources.js --write");
}

// ── Lehrplan-Katalog ───────────────────────────────────
const lpCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(LP_FILE, "utf8"), lpCtx);
const LP = lpCtx.window.LEHRPLAN;
const lpById = new Map();
for (const it of LP.items) {
  if (lpById.has(it.id)) errors.push(`lehrplan.js: ID ${it.id} doppelt`);
  if (!LP.docs[it.doc]) errors.push(`lehrplan.js: ${it.id} – unbekanntes Dokument „${it.doc}“`);
  if (!String(it.text || "").trim()) errors.push(`lehrplan.js: ${it.id} – kein Text`);
  lpById.set(it.id, it);
}
// Wörtlich im PDF? (braucht pdftotext; sonst nur Hinweis)
(function checkPdfs() {
  if (process.argv.includes("--no-pdf")) { infos.push("Lehrplantexte wurden nicht gegen die PDFs geprüft (--no-pdf)"); return; }
  const norm = (s) => String(s).toLowerCase().normalize("NFC").replace(/[^a-zäöüß0-9]/g, "");
  const noise = /www\.ris\.bka\.gv\.at|^\s*\d+ von \d+\s*$|Seite \d+ von \d+|gültig ab SJ|GZ\. 301|Ausbildungsdokumentation - Applikationsentwicklung|^\s*\d+\s*$|^\s*\d\.\d+\s*$/;
  const texts = {};
  for (const [key, d] of Object.entries(LP.docs)) {
    const file = path.join(ROOT, d.file);
    if (!fs.existsSync(file)) { errors.push(`lehrplan.js: Dokument ${d.file} fehlt`); continue; }
    try {
      const raw = execFileSync("pdftotext", ["-enc", "UTF-8", file, "-"], { maxBuffer: 1e8, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8");
      texts[key] = norm(raw.split(/\r?\n/).filter((l) => !noise.test(l)).join(" "));
    } catch {
      infos.push("pdftotext nicht gefunden – Lehrplantexte wurden nicht gegen die PDFs geprüft (poppler-utils installieren)");
      return;
    }
  }
  let ok = 0;
  for (const it of LP.items) {
    if (texts[it.doc] == null) continue;
    if (texts[it.doc].includes(norm(it.text))) ok++;
    else errors.push(`lehrplan.js: ${it.id} – Text steht so nicht in ${LP.docs[it.doc].file}: „${it.text}“`);
  }
  infos.push(`Lehrplantexte gegen die PDFs geprüft: ${ok}/${LP.items.length} wörtlich gefunden`);
})();

// ── Textvergleich ──────────────────────────────────────
const STOP = new Set("lehrlinge können kennen haben sowie entsprechend mitwirkung mitwirken dass welche einer eines durch über unter oder werden wird ihrer ihren ihrem dem den der die das und mit von für bei im in zu z. b. bzw.".split(" "));
const stem = (w) => w.replace(/(ungen|ung|en|er|e|n|s)$/, "");
const words = (s) => new Set(String(s).toLowerCase().replace(/[^a-zäöüß0-9#+ ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)).map(stem));
// Anteil der Wörter der Anforderung, die in der Dokumentzeile vorkommen
function overlap(req, row) {
  const A = words(req), B = words(row);
  if (!A.size) return 1;
  let hit = 0;
  A.forEach((w) => { if (B.has(w) || [...B].some((b) => b.length > 5 && (b.startsWith(w) || w.startsWith(b)))) hit++; });
  return hit / A.size;
}

// ── Skilltree prüfen ───────────────────────────────────
function loadDefaultTree() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(SKILLS, "utf8"), ctx);
  return ctx.window.SKILL_DATA;
}

function check(tree, label, { allowCustom }) {
  const used = new Map(), usedLp = new Map();
  let total = 0, custom = 0, withLp = 0;
  for (const n of tree.nodes) {
    for (const r of n.reqs || []) {
      total++;
      const id = `${n.id}.${r.k}`;
      const srcs = r.src == null ? [] : [].concat(r.src);
      const lps = r.lp == null ? [] : [].concat(r.lp);
      if (!srcs.length && !lps.length) {
        if (allowCustom) { custom++; infos.push(`[${label}] eigene Anforderung ohne Quelle: ${id} – „${r.t}“`); }
        else errors.push(`[${label}] ${id}: keine Quelle (src oder lp) – „${r.t}“`);
        continue;
      }
      if (lps.length) withLp++;
      for (const l of lps) {
        const it = lpById.get(l);
        if (!it) { errors.push(`[${label}] ${id}: lp ${l} – diese ID gibt es in lehrplan.js nicht`); continue; }
        usedLp.set(l, [...(usedLp.get(l) || []), id]);
        const ov = overlap(r.t, it.text);
        const msg = `${id}: Text passt ${ov < 0.25 ? "nicht" : "kaum"} zu Lehrplan ${l} (${Math.round(ov * 100)} % Wortüberschneidung)\n      Skilltree: ${r.t}\n      Lehrplan:  ${it.text}`;
        if (ov < 0.25) errors.push(`[${label}] ${msg}`);
        else if (ov < 0.5) warnings.push(`[${label}] ${msg}`);
      }
      for (const s of srcs) {
        const row = byRow.get(s);
        if (!row) { errors.push(`[${label}] ${id}: src ${s} – diese Zeile gibt es im Dokument nicht (1–${rows.length})`); continue; }
        used.set(s, [...(used.get(s) || []), id]);
        if (Number(r.lj) !== row.lj) warnings.push(`[${label}] ${id}: Lehrjahr ${r.lj}, Dokumentzeile ${s} steht im ${row.lj}. Lj`);
        if (r.wo && row.wo && r.wo !== row.wo) warnings.push(`[${label}] ${id}: Wo „${r.wo}“, Dokumentzeile ${s}: „${row.wo}“`);
        const ov = overlap(r.t, row.text);
        const msg = `${id}: Text passt ${ov < 0.25 ? "nicht" : "kaum"} zu Zeile ${s} (${Math.round(ov * 100)} % Wortüberschneidung)\n      Skilltree: ${r.t}\n      Dokument:  ${row.text}`;
        if (ov < 0.25) errors.push(`[${label}] ${msg}`);
        else if (ov < 0.5) warnings.push(`[${label}] ${msg}`);
      }
    }
  }
  const unused = rows.filter((r) => !used.has(r.row));
  for (const r of unused) errors.push(`[${label}] Dokumentzeile ${r.row} (${r.lj}. Lj) wird von keiner Anforderung verwendet: „${r.text}“`);
  // Lehrplan-Einträge ohne Anforderung: im Standard ein Fehler, in der Datenbank ein Hinweis
  // (dort fehlen neue Standard-Skills, bis der Server sie beim Start übernommen hat)
  const unusedLp = LP.items.filter((it) => !usedLp.has(it.id));
  if (allowCustom) { if (unusedLp.length) warnings.push(`[${label}] ${unusedLp.length} Lehrplan-Einträge kommen im Skilltree nicht vor (z. B. ${unusedLp.slice(0, 5).map((x) => x.id).join(", ")})`); }
  else for (const it of unusedLp) errors.push(`[${label}] Lehrplan ${it.id} wird von keiner Anforderung verwendet: „${it.text}“`);
  return { total, custom, withLp, usedLp: usedLp.size, usedRows: used.size, split: [...used.values()].filter((v) => v.length > 1).length };
}

const results = [];
results.push(["skills.js (Standard)", check(loadDefaultTree(), "skills.js", { allowCustom: false })]);
if (fs.existsSync(DB_FILE)) {
  try {
    const { readTreeFile } = require("../server/db");
    results.push(["Datenbank (data/skilltree.db)", check(readTreeFile(DB_FILE), "Datenbank", { allowCustom: true })]);
  } catch (e) {
    errors.push(`Datenbank nicht lesbar: ${e.message}`);
  }
}

// ── Bericht ────────────────────────────────────────────
console.log(`Dokument: ${rows.length} Zeilen (1. Lj: ${rows.filter((r) => r.lj === 1).length}, 2. Lj: ${rows.filter((r) => r.lj === 2).length}, 3. Lj: ${rows.filter((r) => r.lj === 3).length}, 4. Lj: ${rows.filter((r) => r.lj === 4).length})`);
for (const [label, r] of results) {
  console.log(`${label}: ${r.total} Anforderungen, ${r.usedRows}/${rows.length} Dokumentzeilen verwendet, ${r.split} Zeilen auf mehrere Anforderungen aufgeteilt, ${r.withLp} mit Lehrplan-Quelle (${r.usedLp}/${LP.items.length} Lehrplan-Einträge)${r.custom ? `, ${r.custom} eigene ohne Quelle` : ""}`);
}
if (infos.length) { console.log("\nInfo:"); infos.forEach((m) => console.log("  ℹ " + m)); }
if (warnings.length) { console.log(`\nHinweise zur Kontrolle (${warnings.length}):`); warnings.forEach((m) => console.log("  ⚠ " + m)); }
if (errors.length) {
  console.log(`\nFEHLER (${errors.length}):`);
  errors.forEach((m) => console.log("  ✖ " + m));
  process.exit(1);
}
console.log("\n✔ Jede Anforderung hat eine Quelle (Dokument oder Lehrplan), und jede Dokumentzeile und jeder Lehrplan-Eintrag ist im Skilltree enthalten.");
