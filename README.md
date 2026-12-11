# Skilltree Applikationsentwicklung

Interaktiver Skilltree zum Lehrstoff aus `LehrstoffLehrjahre.docx` (Lehrjahr 1–4), ergänzt um die Lehrpläne im
Ordner `lehrplaene/` (Berufsbild, Rahmenlehrplan der Berufsschule, Wiener Landeslehrplan).

## Starten

Der Server ist auf **ASP.NET Core (.NET 10)** umgestellt (Ordner `SkillTree/`, Schritt 1 der Umstellung auf Blazor –
siehe unten). Voraussetzung: **.NET SDK 10**. Für Tests und Werkzeuge (`tools/`) wird weiterhin
**Node.js 22.13 oder neuer** gebraucht.

```
dotnet run --project SkillTree
```
oder Doppelklick auf `start.bat`, dann http://localhost:8080 öffnen.
Optional: `dotnet run --project SkillTree -- --port 3000 --data <Ordner>` (z. B. zum Testen mit einer Kopie der Daten),
`HOST=0.0.0.0` um im Netzwerk erreichbar zu sein (dann unbedingt hinter einem HTTPS-Proxy betreiben),
`TRAINER_PIN=…` wie bisher.

Der bisherige Node-Server (`node server.js`) funktioniert noch und nutzt dieselbe Datenbank. Nur er übernimmt
JSON-Daten aus der Zeit vor SQLite (`data/profiles`, `accounts.json` …); der .NET-Server weist beim Start darauf hin.

### Umstellung auf Blazor

| Schritt | Inhalt | Stand |
|---|---|---|
| 1 | Server → ASP.NET Core: gleiche API, gleiche Datenbank, Oberfläche (`index.html`, `js/`) unverändert | ✅ |
| 2 | Anmeldung, Trainer-Übersicht, Skilltree als Blazor-Server-Seiten unter `/neu` | ✅ |
| 2b | Filter, Listenansicht, Notizen, Kontenverwaltung, Export/Zurücksetzen in Blazor | ✅ |
| 2c | Minimap, Tastenkürzel, Rückgängig, Erfolge/Aktivität, Quelltexte, Import, Namen ändern | ✅ |
| 3 | Üben, Prüfungen, Fragetypen | ✅ |
| 4 | Editor, Fragen einreichen, Berichte, Trainer-Ansicht | ✅ |
| 5 | Tests (xUnit) und Werkzeuge nach C#, Node-Code entfernen | offen |

Der .NET-Server verhält sich wie `server/app.js`: gleiche Routen, Statuscodes, Meldungen und JSON-Ausgabe
(byte-gleich mit `JSON.stringify`). Passwörter (scrypt), Sitzungs-Cookies und die Fingerabdrücke des
Fragen-Abgleichs sind kompatibel – bestehende Konten, Sitzungen und `data/skilltree.db` gelten weiter.
`skills.js`, `content.js` und `exam-questions.js` bleiben JavaScript und werden mit [Jint](https://github.com/sebastienros/jint)
ausgewertet.

**Neue Oberfläche (Vorschau) unter http://localhost:8080/neu** (Blazor Server, `SkillTree/Components/`):

| Adresse | Inhalt |
|---|---|
| `/neu/anmelden` | Anmelden (auch erstes Passwort für Profile ohne Passwort), „Neu hier?“, erstes Trainer-Konto einrichten |
| `/neu` | Skilltree: Baum- oder Listenansicht (☰), Seitenleiste zum Abhaken und „angeschaut“-Markieren, Notizen & Nachweis-Links, Suche, Filter (Semester, Lernort, Ausbilder*in), Pfad, Zoom/Verschieben, Lehrjahre einklappen, Level/Rang, Fortschritt exportieren/zurücksetzen, Profilwechsel für Trainer*innen (`/neu?profil=<id>`) |
| `/neu/uebersicht` | Trainer-Übersicht (nur Trainer*innen) |
| `/neu/konto` | Eigenen Namen und eigenes Passwort ändern |
| `/neu/konten` | Konten verwalten (nur Trainer*innen): anlegen, umbenennen, Rolle, Passwort zurücksetzen, löschen |
| `/neu/ueben` | Üben mit Lernblöcken 1–5 (`?skill=…` bzw. `?sem=1-2` wählt die Auswahl vor) |
| `/neu/pruefung` | Semesterprüfungen mit Note und Auswertung (`?sem=1-2` wählt das Semester vor) |
| `/neu/nachweis` | Ausbildungsnachweis zum Drucken/als PDF (`?profil=<id>` für Trainer*innen, `&download=1` als HTML-Datei) |
| `/neu/frage-einreichen` | Eigene Prüfungsfrage einreichen (`?skill=…` wählt den Skill vor) |
| `/neu/einreichungen` | Eingereichte Fragen prüfen, bearbeiten, freigeben oder ablehnen (nur Trainer*innen; `?skill=…&status=pending\|accepted\|rejected\|all`) |
| `/neu/editor` | Skilltree bearbeiten (nur Trainer*innen; `?skill=…`): Skills, Voraussetzungen, Anforderungen, Ressourcen, Fragen, Bereiche, Export/Import, Standardfragen abgleichen |

Beide Oberflächen laufen nebeneinander und nutzen **dasselbe Sitzungs-Cookie** `st_session` – wer sich auf einer
anmeldet, ist auf der anderen angemeldet. Die Blazor-Seiten rufen die `/api`-Routen im Prozess auf
(`ApiHandler.HandleAs`, kein HTTP): gleiche Rechteprüfung, Lehrlinge bekommen den Baum ohne Lösungen. Anmelden,
Registrieren und Passwort ändern sind statisch gerenderte Formulare, weil dabei das Cookie per HTTP-Antwort
gesetzt wird. Das Menü `⋯` führt unter „Bisherige Oberfläche“ weiterhin zur alten Oberfläche; umgekehrt führt dort
„✨ Neue Oberfläche (Vorschau)“ nach `/neu`.

Filter und Ansicht (Baum/Liste) werden wie bisher pro Gerät gespeichert (`st-filters`, `st-view`) und gelten in beiden Oberflächen.

Der Skilltree unter `/neu` kann jetzt alles, was der Baum der bisherigen Oberfläche kann: Minimap, Tastenkürzel (`?` zeigt sie),
Rückgängig/Wiederherstellen (Strg+Z/Strg+Y), aufklappbare Quelltexte aus Lehrstoff und Lehrplan, die Übersicht mit Fortschritt,
Erfolgen und Aktivität (Klick auf Level/Rang) und den Import (nur für Trainer*innen). Erfolge und Aktivität werden wie bisher aus
dem gespeicherten Fortschritt berechnet (`SkillTree/Web/Game.cs`).

Üben und Semesterprüfungen laufen ebenfalls in Blazor, mit allen vier Fragetypen (Single Choice, Multiple Choice,
Lückentext, Drag & Drop; `SkillTree/Components/Shared/QuestionView.razor`). Prüfen und Bewerten macht wie bisher der Server
über `/api/practice/check` und `/api/exams` – die Seiten bekommen die Lösung erst nach der Antwort bzw. der Abgabe.

Seit Schritt 4 gibt es alle Funktionen auch in Blazor: den Ausbildungsnachweis (`SkillTree/Web/Report.cs`, eine eigenständige
HTML-Seite unter `/neu/nachweis`, Rechte wie `/api/profiles/:id`), eingereichte Fragen (Lehrlinge reichen in der Seitenleiste ein,
sehen ihre Einreichungen und bekommen Bescheid, wenn entschieden wurde; Trainer*innen prüfen unter `/neu/einreichungen`) und den
Editor. Der Editor speichert wie bisher den ganzen Baum über `PUT /api/tree`; unveränderte Fragen behalten ihre ID und die Herkunft
(`sid`) einer freigegebenen Einreichung.
Die Auswahl wird pro Gerät gemerkt (`st-practice-cfg`, `st-exam-cfg`, wie in der bisherigen Oberfläche).

Die App braucht den Server: Dort liegen Anmeldung, Daten und die Lösungen der Fragen. `index.html` direkt
geöffnet zeigt nur einen Hinweis.

## Tests & Prüfungen

```
npm test          # alle automatischen Tests (node:test, ohne Abhängigkeiten)
npm run check     # Herkunft der Anforderungen + Antwortlängen der Fragen
npm run ci        # beides – so wie GitHub Actions bei jedem Push (.github/workflows/ci.yml)
npm run export    # Fragen aus der Datenbank in content.js / exam-questions.js schreiben
```

Dieselben Tests gegen den .NET-Server:

```
dotnet build SkillTree
SKILLTREE_SERVER=dotnet npm test      # PowerShell: $env:SKILLTREE_SERVER="dotnet"; npm test
```

Die Tests starten den Server mit einer leeren Datenbank in einem temporären Ordner und prüfen u. a.
Anmeldung und Rechte, dass Lösungen nie an Lehrlinge gehen, die Bewertung der Prüfungen,
das Speichern einzelner Änderungen, eingereichte Fragen, den Editor und die Übernahme alter JSON-Daten.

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
  in der Datenbank alle Trainer-Konten auf Lehrling setzen
  (`UPDATE users SET role = 'lehrling' WHERE role = 'trainer'`) und das Trainer-Konto neu einrichten.
- Die Rechte prüft der Server bei jeder Anfrage – nicht nur die Oberfläche.

## Sicherheit der Ergebnisse

- **Lösungen bleiben am Server.** `content.js`, `exam-questions.js` und `skills.js` werden nicht ausgeliefert;
  Lehrlinge bekommen die Fragen ohne richtige Antwort. Nur Trainer*innen sehen die Lösungen (für den Editor).
- **Semesterprüfungen** zieht der Server (Fragen ohne Lösungen an den Browser), die Abgabe wird dort bewertet und
  ist nur einmal möglich. Erst danach gibt es die Auswertung mit den richtigen Antworten.
- **Fortschritt wird in einzelnen Änderungen gespeichert** (abhaken, Notiz, Ansicht). Ein kompletter Stand lässt
  sich nur von Trainer*innen einspielen (Import). Wann etwas abgehakt wurde, bestimmt der Server.

## Daten (Ordner `data/`)

Alles liegt in **`data/skilltree.db`** (SQLite, WAL-Modus). Tabellen:

| Tabelle | Inhalt |
|---|---|
| `users` | Konten: Name (eindeutig), Rolle, Passwort als gesalzener scrypt-Hash, Ansicht-Einstellungen |
| `tracks`, `skills`, `skill_prereqs`, `requirements`, `questions` | der Skilltree inkl. Lösungen der Fragen |
| `checks`, `notes` | abgehakte Anforderungen (mit Zeitpunkt) und Notizen/Nachweis-Links je Konto |
| `quiz_results`, `quiz_attempts` | Ergebnisse des früheren Selbstcheck-Quiz (werden nicht mehr verwendet, bleiben aber erhalten) |
| `exam_attempts` | Semesterprüfungen (laufend/abgegeben) mit gezogenen Fragen, Antworten und Note |
| `suggestions` | eingereichte Fragen mit Status (in Prüfung/freigegeben/nicht übernommen) |
| `meta` | Sitzungsschlüssel, alte Trainer-PIN (Hash), Baum-Titel |

- **Sicherungen:** beim Start, täglich und vor riskanten Änderungen (Skilltree speichern/zurücksetzen, Import,
  Konto löschen) als `data/backups/db/skilltree-<Zeitpunkt>.db` (die letzten 14). Wiederherstellen: Server
  stoppen, gewünschte Datei als `data/skilltree.db` kopieren, Server starten.
- **Umstieg von JSON:** Beim ersten Start werden `data/profiles/`, `accounts.json`, `suggestions.json`,
  `config.json` und ggf. `tree.json` übernommen und danach nach `data/legacy-json/` verschoben (nicht gelöscht).
- Der Standard-Skilltree kommt aus `skills.js`, `content.js` und `exam-questions.js` und wird beim ersten Start
  in die Datenbank geladen. Danach ist die **Datenbank die Quelle** für den laufenden Betrieb – siehe
  „Fragen: Datenbank und Dateien“.

## Fragen: Datenbank und Dateien

Die Datenbank enthält die gültigen Fragen (inkl. Editor-Änderungen und freigegebener eingereichter Fragen).
`content.js` und `exam-questions.js` sind der **versionierte Startinhalt** in Git. Zwei Wege halten beide zusammen:

**Dateien → Datenbank (Abgleich).** Bei jedem Serverstart – und auf Wunsch im Editor über **Standardfragen …**
mit Vorschau – werden neue und geänderte Fragen aus den Dateien übernommen. Dabei gilt:

| Fall | Ergebnis |
|---|---|
| Frage neu in den Dateien | wird hinzugefügt |
| in den Dateien geändert, in der App nicht | wird aktualisiert |
| in der App (Editor) geändert | bleibt, wie sie ist |
| in der App gelöscht | bleibt gelöscht |
| aus den Dateien entfernt, in der App unverändert | wird entfernt |
| freigegebene eingereichte Fragen | werden nie angefasst |

Erkannt wird jede Frage an ihrer stabilen ID (aus Skill + Position, z. B. `a_lang.quiz.1`, oder ausdrücklich als
`id` bzw. `QI("…", …)`). Dafür merkt sich die Datenbank, wie jede Standardfrage beim letzten Abgleich aussah.
Die Reihenfolge der Antworten spielt keine Rolle. Den ganzen Skilltree auf den Standard zurücksetzen (alle
Änderungen aus der App gehen verloren) geht weiterhin, aber nur noch ausdrücklich im selben Dialog.

**Datenbank → Dateien (Export).**

```
npm run export                                 # content.js und exam-questions.js aus der Datenbank schreiben
node tools/export-questions.js --check         # nur prüfen, ob die Dateien abweichen (Exit-Code 1)
```

Schreibt alle Fragen und Lernressourcen aus der Datenbank zurück, damit gute Änderungen aus dem Betrieb in Git
landen (danach `git diff` ansehen und `npm run check`). Kopfkommentare und die Reihenfolge in den Dateien bleiben
erhalten; Prüfungsfragen stehen mit der richtigen Antwort zuerst. Fragen, deren ID nicht schon aus der Position
folgt (z. B. freigegebene eingereichte Fragen), bekommen eine feste ID – so erkennt der nächste Abgleich sie
wieder. Fragen zu Skills, die nur in der Datenbank existieren, werden gemeldet und nicht exportiert.

## Funktionen

- **XP, Level & Ränge** – 10 XP je Anforderung, +50 je Skill; Rang von „Neuling“ bis „LAP-ready“
- **Erfolge** – z. B. Lehrjahr abgeschlossen, Bereich gemeistert, 5 Skills in 7 Tagen, Serien
- **Übersicht** (Rang-Widget anklicken): Fortschritt & „Als Nächstes“, Erfolge, Aktivität mit Heatmap und Zeitleiste
- **Filter** nach Semester (Wann), Lernort (Labor/Team) und Ausbilder*in (Wer)
- **Notizen & Nachweis-Links** je Anforderung
- **👁 Angeschaut** – Zwischenstand „gelesen/angeschaut, aber noch nicht erledigt“ für einzelne Anforderungen (Auge-Knopf,
  Checkbox halb gefüllt, gestrichelter Rahmen). Ganze Skills werden **automatisch** als angeschaut vermerkt, sobald man
  sie mindestens 4 Sekunden geöffnet hat (nur im eigenen Profil, nicht bei gemeisterten Skills; gestrichelter Ring und 👁
  im Baum, Status „Angeschaut“). Bringt keine XP, erscheint aber unter „Als Nächstes → Weitermachen“. Abhaken
  ersetzt die Markierung; im Ausbildungsnachweis steht ◐.
- **Alle Skills sind von Anfang an offen** – Anforderungen lassen sich in beliebiger Reihenfolge abhaken.
  Voraussetzungen sind nur eine Empfehlung („Baut auf auf“).
- **Konfetti & Sound** beim Abhaken, Fanfare beim Meistern eines Skills (Sound abschaltbar: ⋯ ▸ Sound-Effekte)
- **Logo** oben links führt zurück zur Skill-Übersicht (Baum eingepasst, Seitenleisten zu)
- **Zoom**: Herauszoomen geht nur so weit, bis der Baum die Fensterbreite ausfüllt
- **🎯 Üben** (⋯ ▸ Üben, Taste `U`, Knopf im Skill oder „Erst üben“ in den Semesterprüfungen): Prüfungsfragen eines
  Skills, eines Semesters oder die eigenen Fehlerfragen – ohne Note und ohne XP. Nach jeder Antwort prüft der Server
  und zeigt sofort die richtige Lösung; je Frage merkt er sich, wie oft sie richtig/falsch beantwortet wurde
  (Tabelle `practice`, Endpunkt `POST /api/practice/check`).
  **Lernblöcke 1–5:** Jede Frage startet in Block 1. Richtig beantwortet wandert sie einen Block weiter, falsch
  beantwortet zurück in Block 1. In **Block 5 gilt sie als fertig** (🏁). Im Übungsfenster lässt sich zusätzlich nach
  **Schwierigkeit** filtern (Alle oder eine bzw. mehrere Stufen Leicht/Mittel/Schwer/Sehr schwer). Man wählt „Alle offenen“
  (Block 1–4, Standard) oder gezielt einen Block – auch Block 5, um fertige Fragen zu wiederholen. Fragen aus
  niedrigeren Blöcken kommen zuerst. Die Seitenleiste zeigt je Skill, wie viele Fragen in welchem Block liegen.
  Der Server speichert den Block (Spalte `box`; ältere Datenbanken werden nachgerüstet, zuletzt richtige Fragen starten in Block 2).
  Sind alle Übungsfragen eines Skills richtig beantwortet, bekommt er die Markierung **🎯 Geübt** (Abzeichen im
  Baum, Chip in der Seitenleiste, Hinweis in Liste und Ausbildungsnachweis). Der Server vermerkt den Zeitpunkt
  (Tabelle `practiced`); die Markierung **bleibt dauerhaft**, auch wenn später eine Frage falsch beantwortet wird.
  Sie ist unabhängig von „Gemeistert“ – dafür zählen weiterhin die Anforderungen.
- **Kein Selbstcheck-Quiz mehr:** Ein Skill ist gemeistert, sobald alle Anforderungen abgehakt sind. Die früheren
  Quizfragen (`content.js`, im Editor „Leichte Prüfungsfragen“) fließen als leichte Fragen in die Semesterprüfungen ein.
- **Lernressourcen** je Skill
- **Semesterprüfungen** (⋯ ▸ Semesterprüfungen oder Taste `E`): je Lehrjahr und Semester; Schwierigkeit
  (leicht/mittel/schwer/**sehr schwer**/gemischt) und Fragenanzahl wählbar. Fragen aus den Skills des Semesters:
  Prüfungsfragen der Skills (`content.js` als „leicht“, `exam-questions.js`). Stufe 4 „Sehr schwer“ ist LAP-Niveau:
  jeder Skill hat mindestens zwei solche Fragen, „LAP-Wiederholung“ besteht nur daraus (20 Fragen zu Sortieren,
  Generics, Design Patterns, MVC, Netzwerk, Transaktionen und HTTP); im Editor mit `[4]` vor der Frage.
  Benotung nach österreichischer Skala, Auswertung mit „Wiederholen“-Liste, Ergebnisse im Profil gespeichert.
  Semester eines Skills = aus „Wann“ der Anforderungen (1. Semester → 1, 2. Semester/Ziel → 2, ohne Angabe → beide)
- **Eigene Fragen einreichen**: In der Seitenleiste jedes Skills (oder ⋯ ▸ Eigene Frage einreichen) können
  Lehrlinge Prüfungsfragen einreichen und sehen dort den Status sowie die Rückmeldung.
- **Eingereichte Fragen prüfen** (nur Trainer*innen, ⋯ ▸ Eingereichte Fragen prüfen): bei Bedarf überarbeiten
  (Text, Antworten, Schwierigkeit) und freigeben oder nicht übernehmen – mit optionaler Rückmeldung.
  Freigegebene Fragen werden in den Skilltree übernommen (in der Datenbank).
- **Fortschritt zurücksetzen** (Haken, Markierungen, Notizen; Prüfungsergebnisse bleiben) – nicht rückgängig zu machen
- **Ausbildungsnachweis** – druckbarer Bericht (⋯ ▸ Ausbildungsnachweis), als PDF speicherbar
- **Trainer-Übersicht** (nur Trainer*innen): alle Lehrlinge im Vergleich; Profil-Menü ▸ Lehrling wählen zeigt dessen Fortschritt
- **Editor** (nur Trainer*innen, ⋯ ▸ Skilltree bearbeiten): Skills, Anforderungen, Abhängigkeiten, Bereiche, Ressourcen, Prüfungsfragen
- **Pfad hervorheben**, **Lehrjahre einklappen**, **Minimap**, **Listenansicht** (Standard am Handy), **Hell/Dunkel**
- **Rückgängig/Wiederherstellen** mit Strg+Z / Strg+Y
- **Migration**: Ändern sich Skill-IDs, hilft `renames` in `skills.js` (`{ "alteId": "neueId" }`) bzw. `aliases` an Skills/Anforderungen. Unbekannte Haken werden aufbewahrt, nicht gelöscht.

## Erweiterung aus den Lehrplänen (Version 2)

Die drei PDFs in `lehrplaene/` sind über **`lehrplan.js`** eingebunden: ein Katalog mit wörtlichen Auszügen
(ID, Dokument, Gegenstand/Position, Kompetenzbereich, Klasse). Daraus entstanden 51 neue Skills und fünf neue Bereiche:
**Sicherheit & Recht**, **IT-Infrastruktur**, **Mathematik & Logik**, **Sprache & Kommunikation** und
**Wirtschaft & Gesellschaft** – dazu neue Skills in den bestehenden Bereichen und neue Abhängigkeiten
(z. B. *Netzwerk-Grundlagen* → *Verteilte Systeme*, *Projektpraktikum* → *LAP-Projekt*).

| Feld | Bedeutung |
|---|---|
| `lp` (Anforderung) | ID(s) im Lehrplan-Katalog; in der App zeigt der Chip **📘 ID** den Originaltext |
| `wo: "Schule"` | Lernort Berufsschule (eigener Filter „Berufsschule“) |
| `elective: true` | Wahlfach (Freigegenstand) – gestrichelter Ring, zählt nicht für „Bereit für die LAP“, Lehrjahr und Rang |
| `since: 2` | Skill kam mit Version 2 dazu |

**Bestehende Datenbanken** bekommen die neuen Skills beim nächsten Serverstart automatisch (`server/sync.js`,
`applySkills`): nur hinzufügen, nie ändern – Fortschritt, Editor-Änderungen und eingereichte Fragen bleiben.
Danach gilt `meta.tree_version = 2`; ein später im Editor gelöschter neuer Skill kommt nicht wieder.

Bewusst nicht aufgenommen (siehe Kopf von `lehrplan.js`): Inhalte, die das .docx schon abdeckt, sowie Religion,
Sport, Lebende Fremdsprache, Angewandte Informatik, Demokratiewerkstatt und Förderunterricht.

## Herkunft der Inhalte prüfen

Jede Anforderung in `skills.js` hat ein Feld `src` = Zeilennummer der Tabelle in `LehrstoffLehrjahre.docx`
(1 = erste Zeile unter der Kopfzeile). In der App zeigt der Chip **📄 Zeile N** den Originaltext.

```
node tools/check-sources.js           # prüfen
node tools/check-sources.js --write   # nach Änderungen am Dokument: lehrstoff.js neu erzeugen
```

Anforderungen aus den Lehrplänen haben statt `src` das Feld `lp`. Der Check prüft auch diese: Jede `lp`-ID muss im
Katalog stehen, jeder Katalog-Eintrag muss verwendet werden, und der Text muss zum Lehrplantext passen. Ist
`pdftotext` (poppler) installiert – in der CI unter Linux der Fall –, wird jeder Katalogtext wörtlich in den PDFs gesucht.

Der Check liest das .docx direkt und schlägt fehl (Exit-Code 1), wenn eine Anforderung keine oder eine
ungültige Quelle hat, eine Dokumentzeile nirgends vorkommt, ein Text kaum zur Quellzeile passt
(< 25 % gemeinsame Wörter) oder `lehrstoff.js` veraltet ist. Abweichungen bei Lehrjahr/Lernort und
25–50 % Überschneidung werden als Hinweise zum Gegenlesen ausgegeben. Gibt es eine Datenbank, wird auch deren
Skilltree geprüft; im Editor angelegte Anforderungen gelten dort als „eigene Anforderung“ und werden aufgelistet.

Nur die Anforderungen stammen aus dem Dokument – Skill-Gruppierung, Titel, Beschreibungen, Abhängigkeiten,
Quizfragen und Lernressourcen sind redaktionell ergänzt.

## Fragetypen

Neben Single Choice gibt es (Modell aus Quiz Realms, siehe `js/shared.js`):

| Typ | Feld `type` | Lösung | Bedienung |
|---|---|---|---|
| Single Choice | – (Standard) | `answer` = Index | eine Antwort anklicken |
| Multiple Choice | `multiple` | `answers` = Indizes | alle richtigen auswählen, dann „Antwort prüfen“ |
| Lückentext | `dropdown` | `answer` = Index | Auswahl erscheint in der Lücke `@_` des Fragetexts |
| Drag & Drop | `dragdrop` | `answers[i]` = Index des Begriffs für Lücke `i` | Begriffe in die Lücken `@_` ziehen oder anklicken |

In den Dateien stehen Fragen mit Typ als Objekt, z. B.
`{ id: "…", type: "multiple", d: 2, q: "…", options: [...], answers: [0, 2] }`. Im Editor: mehrere `*` = Multiple Choice,
`@_` im Text mit einem `*` = Lückentext, `= Begriff` je Lücke plus `-` Ablenker = Drag & Drop. Bewertet wird
weiterhin nur am Server; Lehrlinge bekommen Typ und Zahl der Lücken, aber keine Lösung. Eingereichte Fragen
(„Eigene Frage einreichen“) sind weiterhin nur Single Choice.

## Fragen aus Quiz Realms übernehmen

```
node tools/import-quizrealms.js --dry-run   # anzeigen, was übernommen würde
node tools/import-quizrealms.js             # in exam-questions.js schreiben
```

Liest `../quiz-realms/Data/questions*.json` und die im Quiz-Realms-Editor angelegten Fragen aus
`storage/quizrealms.db` (nur lesend; andere Datenbank mit `--db`, ohne mit `--no-db`). Skills haben dieselben IDs,
Fragetypen und Schwierigkeit bleiben erhalten, IDs lauten `qr.<Quiz-Realms-ID>`. Fragen, deren ID oder Text es schon
gibt, werden übersprungen – ein erneuter Lauf erzeugt keine Duplikate. Der nächste Serverstart übernimmt die neuen
Fragen in die Datenbank. Nicht übernommen werden Tags (gibt es im Skilltree nicht).

## Fragen prüfen

```
node tools/check-questions.js
```

Meldet Quiz- und Prüfungsfragen, bei denen die richtige Antwort deutlich länger ist als alle falschen
(dann lässt sie sich ohne Wissen erraten), und zeigt, wie oft die richtige Antwort die längste ist.
Jede Frage hat vier Antworten; die falschen sollen plausibel und ähnlich ausführlich sein.

## Tastenkürzel

`← → ↑ ↓` Skill wechseln · `1`–`9` Anforderung abhaken · `Umschalt`+`1`–`9` als 👁 angeschaut markieren · `Leertaste` Checkbox · `P` Pfad · `/` Suche · `L` Liste/Baum · `U` Üben · `Strg+Z` rückgängig · `?` Hilfe · `Esc` schließen

## Dateien

| Datei | Inhalt |
|---|---|
| `skills.js` | Standard-Skilltree: Bereiche, Skills, Abhängigkeiten, Anforderungen |
| `content.js` | Lernressourcen und leichte Prüfungsfragen (frühere Quizfragen) je Skill |
| `exam-questions.js` | Prüfungsfragen je Skill mit Schwierigkeit (d: 1–4) |
| `js/exam.js` | Semesterprüfungen (Anzeige; Auswahl und Bewertung am Server) |
| `js/shared.js` | Gemeinsame Logik für Browser und Server: Semester, Notenskala, Fragenpool |
| `js/core.js` | Datenmodell, Status, Filter, Migration, Undo |
| `js/store.js` | Verbindung zum Server; speichert nur Änderungen |
| `js/game.js` | XP, Ränge, Erfolge, Übersicht, Heatmap, Zeitleiste |
| `js/tree.js` | Baum-Layout, Minimap, Zoom, Pfeiltasten |
| `js/panel.js` | Seitenleiste: Anforderungen, Notizen, Ressourcen |
| `js/list.js` | Listenansicht |
| `js/editor.js` | Editor |
| `js/suggest.js` | Eigene Fragen einreichen & prüfen |
| `js/auth.js` | Anmeldung, Registrierung, Konto-Dialoge |
| `js/fx.js` | Konfetti und Sound-Effekte |
| `js/report.js` | Ausbildungsnachweis |
| `js/dashboard.js` | Trainer-Übersicht |
| `js/main.js` | Start, Kopfzeile, Menüs, Tastatur |
| `SkillTree/` | ASP.NET-Core-Server (C#): `Program.cs` Start und statische Dateien, `Api/` Routen, `Data/` SQLite, `Domain/` Fragetypen, Abgleich, Standardbaum, `Infrastructure/` JSON wie JavaScript, scrypt |
| `SkillTree/Components/` | Blazor-Seiten unter `/neu`: `Pages/Login.razor` (Anmeldung), `Pages/TreePage.razor` (Skilltree, Liste, Filter), `Pages/Dashboard.razor` (Trainer-Übersicht), `Pages/Accounts.razor` (Konten), `Pages/Account.razor` (Passwort), `Pages/Practice.razor`/`Exam.razor` (Üben, Prüfungen), `Pages/Suggest.razor`/`Review.razor` (Fragen einreichen/prüfen), `Pages/Editor.razor` (Editor), `Shared/` Kopfzeile, Seitenleiste mit Notizen, Fragen |
| `SkillTree/Web/` | `SessionAuth.cs` Sitzungs-Cookie → angemeldeter Benutzer, API-Aufrufe im Prozess; `TreeModel.cs` Baum, Fortschritt, XP/Rang und Layout in C#; `Filters.cs` Filter nach Semester, Lernort, Ausbilder*in; `Quiz.cs` Fragen; `Report.cs` Ausbildungsnachweis; `Suggestions.cs` eingereichte Fragen; `TreeEdit.cs` Text ↔ Fragen/Ressourcen für den Editor |
| `js/neu.js` | Zoom/Verschieben und Design-Umschalter für die Blazor-Seiten |
| `server.js` | Startet den bisherigen Node-Server |
| `server/app.js` | HTTP-API: Anmeldung, Rechte, Fortschritt, Prüfungsbewertung, Editor, eingereichte Fragen |
| `server/db.js` | SQLite-Schema, Skilltree lesen/schreiben, Fortschritt, Sicherung, Übernahme alter JSON-Daten |
| `server/defaults.js` | Lädt den Standard-Skilltree aus skills.js, content.js, exam-questions.js |
| `tests/` | Automatische Tests (`npm test`) |
| `lehrstoff.js` | Aus dem .docx erzeugte Originaltexte (nicht von Hand ändern) |
| `lehrplan.js` | Lehrplan-Katalog: wörtliche Auszüge aus den PDFs in `lehrplaene/` (Quellen der `lp`-Anforderungen) |
| `tools/check-sources.js` | Herkunfts-Check Skilltree ↔ Dokument |
| `tools/check-questions.js` | Check auf verräterische Antwortlängen |
| `tools/export-questions.js` | Fragen und Lernressourcen aus der Datenbank zurück in die Dateien schreiben |
| `tools/import-quizrealms.js` | Fragen aus Quiz Realms übernehmen (wiederholbar) |
| `js/qview.js` | Anzeige und Bedienung der Fragetypen in Üben und Semesterprüfungen |
| `server/question-row.js` | Fragen ↔ Zeilen der Tabelle `questions` (Typ, Lösung) |
| `server/sync.js` | Abgleich der Standardfragen (Dateien → Datenbank) |
| `tools/docx-rows.js` | Liest die Tabellenzeilen aus dem .docx (ohne externe Pakete) |
