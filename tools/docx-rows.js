/*
 * Liest die Tabellenzeilen aus LehrstoffLehrjahre.docx – ohne externe Pakete.
 * (.docx = ZIP-Archiv; word/document.xml enthält die Tabelle.)
 *
 * Ergebnis: [{ row, lj, text, wo, wann, wer }]
 *   row = laufende Nummer der Datenzeile (1 = erste Zeile unter der Kopfzeile)
 */
const fs = require("fs");
const zlib = require("zlib");

function readZipEntry(buf, name) {
  // Ende des zentralen Verzeichnisses suchen
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Keine gültige ZIP-/DOCX-Datei");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Defektes ZIP-Verzeichnis");
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const entry = buf.toString("utf8", p + 46, p + 46 + nameLen);
    if (entry === name) {
      const lNameLen = buf.readUInt16LE(offset + 26), lExtraLen = buf.readUInt16LE(offset + 28);
      const data = buf.subarray(offset + 30 + lNameLen + lExtraLen, offset + 30 + lNameLen + lExtraLen + size);
      return method === 0 ? data : zlib.inflateRawSync(data);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`${name} nicht im Archiv gefunden`);
}

const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
const clean = (s) => s.replace(/[☐ ]/g, " ").replace(/\s+/g, " ").trim();

function cellText(tc) {
  return clean((tc.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || [])
    .map((p) => decode((p.match(/<w:t[^>]*>([^<]*)<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, "")).join("")))
    .join(" "));
}

function readDocxRows(file) {
  const xml = readZipEntry(fs.readFileSync(file), "word/document.xml").toString("utf8");
  const rows = [];
  for (const tr of xml.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) || []) {
    const cells = (tr.match(/<w:tc>[\s\S]*?<\/w:tc>/g) || []).map(cellText);
    const m = (cells[0] || "").match(/^(\d)\.\s*Lj/);
    if (!m) continue; // Kopfzeile o. Ä.
    rows.push({ row: rows.length + 1, lj: Number(m[1]), text: cells[1] || "", wo: cells[2] || "", wann: cells[3] || "", wer: cells[4] || "" });
  }
  return rows;
}

module.exports = { readDocxRows };
