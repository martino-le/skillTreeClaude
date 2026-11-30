# Skilltree Applikationsentwicklung

Interaktiver Skilltree zum Lehrstoff aus `LehrstoffLehrjahre.docx` (Lehrjahr 1–4).

## Starten

```
node server.js
```
oder Doppelklick auf `start.bat`, dann http://localhost:8080 öffnen.
Optional: `node server.js --port 3000 --data <Ordner>` (z. B. zum Testen mit einer Kopie der Daten).

Ohne Server (index.html direkt geöffnet) läuft die App als **Einzelplatz** im Browser-Speicher – ohne Anmeldung,
ohne Trainer-Funktionen und ohne Backups; über **⋯ ▸ Fortschritt exportieren** sichern.

## Anmeldung & Rollen (mit Server)

Beim Öffnen erscheint eine Anmeldeseite (Name + Passwort, mind. 6 Zeichen). Die Sitzung bleibt 30 Tage erhalten.

| Rolle | Darf |
|---|---|
| **Lehrling** | nur das eigene Profil sehen und bearbeiten, eigene Fragen einreichen, eigenes Passwort und Namen ändern |
| **Trainer*in** | zusätzlich: Fortschritt aller Lehrlinge ansehen, Trainer-Übersicht, eingereichte Fragen prüfen, Skilltree bearbeiten, Konten anlegen, Passwörter zurücksetzen, Konten löschen |

- **Lehrlinge** registrieren sich selbst („Neu hier?“). Jeder Name kann nur einmal vergeben werden
  (ohne Unterscheidung von Groß-/Kleinschreibung).
- **Erstes Trainer-Konto:** Solange es keines gibt, bietet die Anmeldeseite „Trainer-Konto einrichten“ an.
  War bereits eine Trainer-PIN festgelegt (`data/config.json` oder `TRAINER_PIN=…`), wird sie dafür abgefragt.
  Weitere Trainer-Konten legt ein Trainer im Profil-Menü an (**＋ Konto anlegen**).
- **Profile aus der Zeit vor den Konten** haben noch kein Passwort: Beim ersten Anmelden mit dem Namen wird das
  Passwort festgelegt. Trainer*innen sehen diese Profile im Profil-Menü mit „ohne Passwort“ und können vorab
  selbst ein Passwort festlegen.
- Passwort vergessen → ein*e Trainer*in legt im Profil-Menü ein neues fest. Alle Trainer-Passwörter vergessen →
  den Eintrag mit `"role": "trainer"` in `data/accounts.json` entfernen und das Trainer-Konto neu einrichten.
- Die Rechte prüft der Server bei jeder Anfrage – nicht nur die Oberfläche.

## Daten (Ordner `data/`)

| Datei | Inhalt |
|---|---|
| `data/profiles/<id>.json` | Fortschritt je Profil: Haken (mit Datum), Notizen, Nachweis-Links, Quizzes, Erfolge, Einstellungen |
| `data/accounts.json` | Konten: Rolle und Passwort (nur als gesalzener scrypt-Hash) je Profil |
| `data/tree.json` | Nur wenn im Editor geändert: angepasster Skilltree (gilt für alle Profile) |
| `data/backups/<id>/` | Automatische Sicherungen (höchstens alle 2 Min., die letzten 30) |
| `data/suggestions.json` | Eingereichte Fragen der Lehrlinge mit Status (in Prüfung/freigegeben/nicht übernommen) |
| `data/config.json` | Schlüssel zum Signieren der Sitzungen, alte Trainer-PIN (nur als Hash) |

## Funktionen

- **XP, Level & Ränge** – 10 XP je Anforderung, +50 je Skill, +25 je Quiz; Rang von „Neuling“ bis „LAP-ready“
- **Erfolge** – z. B. Lehrjahr abgeschlossen, Bereich gemeistert, 5 Skills in 7 Tagen, Serien
- **Übersicht** (Rang-Widget anklicken): Fortschritt & „Als Nächstes“, Erfolge, Aktivität mit Heatmap und Zeitleiste
- **Filter** nach Semester (Wann), Lernort (Labor/Team) und Ausbilder*in (Wer)
- **Notizen & Nachweis-Links** je Anforderung
- **Alle Skills sind von Anfang an offen** – Anforderungen lassen sich in beliebiger Reihenfolge abhaken.
  Voraussetzungen sind nur eine Empfehlung („Baut auf auf“).
- **Konfetti & Sound** beim Abhaken, Fanfare beim Meistern eines Skills (Sound abschaltbar: ⋯ ▸ Sound-Effekte)
- **Logo** oben links führt zurück zur Skill-Übersicht (Baum eingepasst, Seitenleisten zu)
- **Zoom**: Herauszoomen geht nur so weit, bis der Baum die Fensterbreite ausfüllt
- **Quiz** je Skill (in `content.js` bzw. im Editor); optional als Pflicht zum Meistern
- **Lernressourcen** je Skill
- **Semesterprüfungen** (⋯ ▸ Semesterprüfungen oder Taste `E`): je Lehrjahr und Semester; Schwierigkeit
  (leicht/mittel/schwer/gemischt) und Fragenanzahl wählbar. Fragen aus den Skills des Semesters:
  Fachfragen (`content.js`, `exam-questions.js`) und automatisch erzeugte Lehrplanfragen.
  Benotung nach österreichischer Skala, Auswertung mit „Wiederholen“-Liste, Ergebnisse im Profil gespeichert.
  Semester eines Skills = aus „Wann“ der Anforderungen (1. Semester → 1, 2. Semester/Ziel → 2, ohne Angabe → beide)
- **Eigene Fragen einreichen**: In der Seitenleiste jedes Skills (oder ⋯ ▸ Eigene Frage einreichen) können
  Lehrlinge Quiz- oder Prüfungsfragen einreichen und sehen dort den Status sowie die Rückmeldung.
- **Eingereichte Fragen prüfen** (nur Trainer*innen, ⋯ ▸ Eingereichte Fragen prüfen): bei Bedarf überarbeiten
  (Text, Antworten, Quiz/Prüfung, Schwierigkeit) und freigeben oder nicht übernehmen – mit optionaler Rückmeldung.
  Freigegebene Fragen werden in den Skilltree übernommen (`data/tree.json`).
- **Ausbildungsnachweis** – druckbarer Bericht (⋯ ▸ Ausbildungsnachweis), als PDF speicherbar
- **Trainer-Übersicht** (nur Trainer*innen): alle Lehrlinge im Vergleich; Profil-Menü ▸ Lehrling wählen zeigt dessen Fortschritt
- **Editor** (nur Trainer*innen, ⋯ ▸ Skilltree bearbeiten): Skills, Anforderungen, Abhängigkeiten, Bereiche, Ressourcen, Quizfragen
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

## Fragen prüfen

```
node tools/check-questions.js
```

Meldet Quiz- und Prüfungsfragen, bei denen die richtige Antwort deutlich länger ist als alle falschen
(dann lässt sie sich ohne Wissen erraten), und zeigt, wie oft die richtige Antwort die längste ist.
Jede Frage hat vier Antworten; die falschen sollen plausibel und ähnlich ausführlich sein.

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
| `js/suggest.js` | Eigene Fragen einreichen & prüfen |
| `js/auth.js` | Anmeldung, Registrierung, Konto-Dialoge |
| `js/fx.js` | Konfetti und Sound-Effekte |
| `js/report.js` | Ausbildungsnachweis |
| `js/dashboard.js` | Trainer-Übersicht |
| `js/main.js` | Start, Kopfzeile, Menüs, Tastatur |
| `server.js` | Lokaler Server ohne Abhängigkeiten (inkl. Anmeldung und Rechteprüfung) |
| `lehrstoff.js` | Aus dem .docx erzeugte Originaltexte (nicht von Hand ändern) |
| `tools/check-sources.js` | Herkunfts-Check Skilltree ↔ Dokument |
| `tools/check-questions.js` | Check auf verräterische Antwortlängen |
| `tools/docx-rows.js` | Liest die Tabellenzeilen aus dem .docx (ohne externe Pakete) |
