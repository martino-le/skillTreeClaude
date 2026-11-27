# Skilltree Applikationsentwicklung

Interaktiver Skilltree zum Lehrstoff aus `LehrstoffLehrjahre.docx` (Lehrjahr 1–4).

## Starten

```
node server.js
```
oder Doppelklick auf `start.bat`, dann http://localhost:8080 öffnen.

Ohne Server (index.html direkt geöffnet) läuft alles im Browser-Speicher; Backups gibt es dann nicht – über **⋯ ▸ Fortschritt exportieren** sichern.

## Daten (Ordner `data/`)

| Datei | Inhalt |
|---|---|
| `data/profiles/<id>.json` | Fortschritt je Lehrling: Haken (mit Datum), Notizen, Nachweis-Links, Quizzes, Erfolge, Einstellungen |
| `data/tree.json` | Nur wenn im Editor geändert: angepasster Skilltree (gilt für alle Profile) |
| `data/backups/<id>/` | Automatische Sicherungen (höchstens alle 2 Min., die letzten 30) |

## Funktionen

- **XP, Level & Ränge** – 10 XP je Anforderung, +50 je Skill, +25 je Quiz; Rang von „Neuling“ bis „LAP-ready“
- **Erfolge** – z. B. Lehrjahr abgeschlossen, Bereich gemeistert, 5 Skills in 7 Tagen, Serien
- **Übersicht** (Rang-Widget anklicken): Fortschritt & „Als Nächstes“, Erfolge, Aktivität mit Heatmap und Zeitleiste
- **Filter** nach Semester (Wann), Lernort (Labor/Team) und Ausbilder*in (Wer)
- **Notizen & Nachweis-Links** je Anforderung
- **Quiz** je Skill (in `content.js` bzw. im Editor); optional als Pflicht zum Meistern
- **Lernressourcen** je Skill
- **Semesterprüfungen** (⋯ ▸ Semesterprüfungen oder Taste `E`): je Lehrjahr und Semester; Schwierigkeit
  (leicht/mittel/schwer/gemischt) und Fragenanzahl wählbar. Fragen aus den Skills des Semesters:
  Fachfragen (`content.js`, `exam-questions.js`) und automatisch erzeugte Lehrplanfragen.
  Benotung nach österreichischer Skala, Auswertung mit „Wiederholen“-Liste, Ergebnisse im Profil gespeichert.
  Semester eines Skills = aus „Wann“ der Anforderungen (1. Semester → 1, 2. Semester/Ziel → 2, ohne Angabe → beide)
- **Ausbildungsnachweis** – druckbarer Bericht (⋯ ▸ Ausbildungsnachweis), als PDF speicherbar
- **Mehrere Lehrlinge** (Profil-Menü) und **Trainer-Übersicht** zum Vergleich
- **Editor** (⋯ ▸ Skilltree bearbeiten): Skills, Anforderungen, Abhängigkeiten, Bereiche, Ressourcen, Quizfragen
- **Pfad hervorheben**, **Lehrjahre einklappen**, **Minimap**, **Listenansicht** (Standard am Handy), **Hell/Dunkel**
- **Rückgängig/Wiederherstellen** mit Strg+Z / Strg+Y
- **Migration**: Ändern sich Skill-IDs, hilft `renames` in `skills.js` (`{ "alteId": "neueId" }`) bzw. `aliases` an Skills/Anforderungen. Unbekannte Haken werden aufbewahrt, nicht gelöscht.

## Herkunft der Inhalte prüfen

Jede Anforderung in `skills.js` hat ein Feld `src` = Zeilennummer der Tabelle in `LehrstoffLehrjahre.docx`
(1 = erste Zeile unter der Kopfzeile). In der App zeigt der Chip **📄 Zeile N** den Originaltext.

```
node tools/check-sources.js           # prüfen
node tools/check-sources.js --write   # nach Änderungen am Dokument: lehrstoff.js neu erzeugen
```

Der Check liest das .docx direkt und schlägt fehl (Exit-Code 1), wenn eine Anforderung keine oder eine
ungültige Quelle hat, eine Dokumentzeile nirgends vorkommt, ein Text kaum zur Quellzeile passt
(< 25 % gemeinsame Wörter) oder `lehrstoff.js` veraltet ist. Abweichungen bei Lehrjahr/Lernort und
25–50 % Überschneidung werden als Hinweise zum Gegenlesen ausgegeben. Im Editor angelegte Anforderungen
(`data/tree.json`) gelten als „eigene Anforderung“ und werden aufgelistet.

Nur die Anforderungen stammen aus dem Dokument – Skill-Gruppierung, Titel, Beschreibungen, Abhängigkeiten,
Quizfragen und Lernressourcen sind redaktionell ergänzt.

## Tastenkürzel

`← → ↑ ↓` Skill wechseln · `1`–`9` Anforderung abhaken · `Leertaste` Checkbox · `P` Pfad · `/` Suche · `L` Liste/Baum · `Strg+Z` rückgängig · `?` Hilfe · `Esc` schließen

## Dateien

| Datei | Inhalt |
|---|---|
| `skills.js` | Standard-Skilltree: Bereiche, Skills, Abhängigkeiten, Anforderungen |
| `content.js` | Lernressourcen und Quizfragen je Skill |
| `exam-questions.js` | Prüfungsfragen je Skill mit Schwierigkeit (d: 1–3) |
| `js/exam.js` | Semesterprüfungen |
| `js/core.js` | Datenmodell, Status, Filter, Migration, Undo |
| `js/store.js` | Speichern (Server-API bzw. Browser-Speicher) |
| `js/game.js` | XP, Ränge, Erfolge, Übersicht, Heatmap, Zeitleiste |
| `js/tree.js` | Baum-Layout, Minimap, Zoom, Pfeiltasten |
| `js/panel.js` | Seitenleiste: Anforderungen, Notizen, Quiz, Ressourcen |
| `js/list.js` | Listenansicht |
| `js/editor.js` | Editor |
| `js/report.js` | Ausbildungsnachweis |
| `js/dashboard.js` | Trainer-Übersicht |
| `js/main.js` | Start, Kopfzeile, Menüs, Tastatur |
| `server.js` | Lokaler Server ohne Abhängigkeiten |
| `lehrstoff.js` | Aus dem .docx erzeugte Originaltexte (nicht von Hand ändern) |
| `tools/check-sources.js` | Herkunfts-Check Skilltree ↔ Dokument |
| `tools/docx-rows.js` | Liest die Tabellenzeilen aus dem .docx (ohne externe Pakete) |
