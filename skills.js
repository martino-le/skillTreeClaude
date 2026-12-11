/*
 * Skilltree-Definition – abgeleitet aus "LehrstoffLehrjahre.docx".
 *
 * Aufbau:
 *   tracks  – Spalten des Skilltrees (Themenbereiche)
 *   nodes   – Skills. Jeder Skill hat ein Lehrjahr (Zeile), einen Track (Spalte),
 *             Voraussetzungen (prereqs) und eine Liste von Anforderungen (reqs).
 *   reqs    – je eine abhakbare Anforderung aus dem Lehrstoff-Dokument.
 *             lj = Lehrjahr laut Dokument, wo = Labor/Team, wann/wer = Zusatzinfo.
 *             src = Nummer der Tabellenzeile in LehrstoffLehrjahre.docx, aus der die
 *                   Anforderung stammt (1 = erste Zeile unter der Kopfzeile; auch [n, m]).
 *                   Prüfen mit: node tools/check-sources.js
 *
 * Seit Version 2 (Ordner lehrplaene/): Anforderungen mit „lp“ statt „src“ stammen aus den Lehrplänen
 *   (Berufsbild, Rahmenlehrplan, Wiener Landeslehrplan) – IDs und Originaltexte in lehrplan.js.
 *   since: 2      – Skill kam mit Version 2 dazu (wird beim Serverstart in bestehende Datenbanken übernommen)
 *   elective: true – Wahlfach (Freigegenstand): zählt nicht für Schlussstein, Lehrjahr und Rang
 *   wo: "Schule"  – Lernort Berufsschule
 *
 * Nur die Anforderungen stammen aus dem Dokument. Gruppierung in Skills, Titel,
 * Beschreibungen, Bereiche und Abhängigkeiten sind redaktionell ergänzt.
 *
 * Die IDs der Anforderungen werden aus Skill-ID + explizitem Schlüssel "k" gebildet
 * (z. B. "a_lang.overview"), damit gespeicherter Fortschritt stabil bleibt.
 */
window.SKILL_DATA = {
  title: "Skilltree Applikationsentwicklung",
  version: 2,
  tracks: [
    { id: "code", name: "Programmierung", icon: "</>", color: "#5b9dff" },
    { id: "lap", name: "LAP", icon: "★", color: "#ffd700" },
    { id: "data", name: "Daten & Datenbanken", icon: "DB", color: "#33c3a4" },
    { id: "sec", name: "Sicherheit & Recht", icon: "§", color: "#f43f5e" },
    { id: "api", name: "Schnittstellen & Netzwerk", icon: "⇄", color: "#a77bff" },
    { id: "infra", name: "IT-Infrastruktur", icon: "▣", color: "#94a3b8" },
    { id: "math", name: "Mathematik & Logik", icon: "∑", color: "#e879f9" },
    { id: "arch", name: "Architektur & Qualität", icon: "◇", color: "#ff8f5a" },
    { id: "test", name: "Testing", icon: "✓", color: "#ffcb47" },
    { id: "ops", name: "Prozesse & Deployment", icon: "⚙", color: "#4fd1e8" },
    { id: "biz", name: "Anforderungen & Kund*innen", icon: "☺", color: "#ff6fa8" },
    { id: "org", name: "Projekt & Organisation", icon: "▤", color: "#9fd356" },
    { id: "comm", name: "Sprache & Kommunikation", icon: "Aa", color: "#f5d6a0" },
    { id: "econ", name: "Wirtschaft & Gesellschaft", icon: "€", color: "#c08457" }
  ],
  nodes: [
    /* ───────────────────────────── 1. Lehrjahr ───────────────────────────── */
    {
      id: "a_lang", track: "code", year: 1, title: "Sprachlandschaft",
      desc: "Überblick über Programmiersprachen, ihre Einsatzgebiete und Paradigmen.",
      prereqs: [],
      reqs: [
        { k: "overview", src: 5, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Überblick über die meistverbreiteten Programmiersprachen (z. B. Java, C#, C++, Python)" },
        { k: "paradigms", src: 6, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Wissen, dass es unterschiedliche Programmierparadigmen gibt" },
        { k: "usecases", src: 13, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Einsatzmöglichkeiten gängiger Sprachen kennen (PHP – Web, Java – plattformunabhängig, C++ – maschinennah)" }
      ]
    },
    {
      id: "a_tools", track: "code", year: 1, title: "Entwicklungswerkzeuge",
      desc: "Die Software, mit der im Lehrbetrieb Code und Datenbanken erstellt und getestet werden.",
      prereqs: [],
      reqs: [
        { k: "software", src: 1, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Wissen, welche Software für die Erstellung/Testung von Programmcodes und Datenbanken im Lehrbetrieb eingesetzt wird" }
      ]
    },
    {
      id: "a_types", track: "code", year: 1, title: "Datentypen & Formate",
      desc: "Die wichtigsten primitiven Datentypen und Dateiformate.",
      prereqs: [],
      reqs: [
        { k: "types", src: 2, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Die wichtigsten Datentypen kennen (z. B. Integer, Float, Bool)" },
        { k: "formats", src: 2, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Die wichtigsten Formate kennen (z. B. .txt, .docx, .xlsx)" }
      ]
    },
    {
      id: "a_csharp", track: "code", year: 1, title: "C# Grundlagen",
      desc: "Die Hauptsprache des Lehrbetriebs sicher in den Grundlagen beherrschen.",
      prereqs: ["a_tools", "a_types"],
      reqs: [
        { k: "basics", src: 15, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Die Grundlagen der im Lehrbetrieb gängigsten Programmiersprache C# beherrschen" },
        { k: "transfer", src: 16, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Das Wissen über die Hauptsprache einsetzen, um andere Programmiersprachen zu verstehen" }
      ]
    },
    {
      id: "a_clean", track: "code", year: 1, title: "Clean Code",
      desc: "Einfache Applikationen sauber, nachvollziehbar und nach Konventionen programmieren.",
      prereqs: ["a_csharp"],
      reqs: [
        { k: "simpleapps", src: 11, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Einfache Applikationen unter Berücksichtigung von Qualitäts- und Gütekriterien programmieren" },
        { k: "conventions", src: 20, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Auf nachvollziehbare Syntax, durchgängige Kommentierung und Codekonventionen achten" }
      ]
    },
    {
      id: "b_sql", track: "data", year: 1, title: "SQL-Grundlagen",
      desc: "Datenbank-Basics, Grundbefehle von Abfragesprachen und Lebenszyklus einer Datenbank.",
      prereqs: [],
      reqs: [
        { k: "basics", src: 8, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Grundbefehle von Abfragesprachen kennen (Basics Datenbanken und SQL)" },
        { k: "lifecycle", src: 8, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Den Lebenszyklus einer Datenbank kennen" }
      ]
    },
    {
      id: "b_model1", track: "data", year: 1, title: "Datenmodellierung I",
      desc: "Gemeinsam mit Kolleg*innen Daten analysieren und Datenmodelle umsetzen.",
      prereqs: ["b_sql"],
      reqs: [
        { k: "analyze", src: 17, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Beim Identifizieren und Analysieren von Daten mitwirken und gemeinsam mit Kolleg*innen Datenmodelle erstellen" },
        { k: "develop", src: 18, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "In der Programmierung/Entwicklung von Datenbanken entsprechend dem Datenmodell mitwirken" }
      ]
    },
    {
      id: "b_access", track: "data", year: 1, title: "DB-Zugriff aus Code",
      desc: "Aus einer Applikation heraus auf Datenbanken zugreifen.",
      prereqs: ["b_sql", "a_csharp"],
      reqs: [
        { k: "access", src: 9, lj: 1, wo: "Labor", wann: "2. Semester", wer: "TT", t: "Bei der Entwicklung von Zugriffen auf Datenbanken inkl. Datenmodellierung mitwirken" },
        { k: "connections", src: 10, lj: 1, wo: "Labor", wann: "2. Semester", wer: "TT", t: "SQL Connections" }
      ]
    },
    {
      id: "c_formats", track: "api", year: 1, title: "Transportformate",
      desc: "Dateiformate, mit denen Daten zwischen Systemen transportiert werden.",
      prereqs: ["a_types"],
      reqs: [
        { k: "xmljson", src: 14, lj: 1, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Kenntnisse über die gängigsten Dateiformate zum Datentransport (XML, JSON)" }
      ]
    },
    {
      id: "c_api", track: "api", year: 1, title: "API-Grundlagen",
      desc: "Was Programmierschnittstellen sind und wie man sie nutzt.",
      prereqs: ["c_formats"],
      reqs: [
        { k: "basics", src: 3, lj: 1, wo: "Labor", wann: "2. Semester", wer: "TT", t: "Basiswissen zu gängigen Programmierschnittstellen (APIs)" }
      ]
    },
    {
      id: "c_exchange", track: "api", year: 1, title: "Datenaustausch & Protokolle",
      desc: "Möglichkeiten des Datenaustauschs und des Schnittstellenmanagements.",
      prereqs: ["c_api"],
      reqs: [
        { k: "exchange", src: 19, lj: 1, wo: "Labor", wann: "2. Lj, 1. Semester", wer: "TT", t: "Möglichkeiten des Datenaustausches, Formate und Strukturen der Austauschdaten sowie Schnittstellenmanagement kennen (SOAP, REST, FTP, HTTP, …)" }
      ]
    },
    {
      id: "d_arch1", track: "arch", year: 1, title: "Architektur kennenlernen",
      desc: "Erster Einblick in Software-Architektur und Software-Entwurf.",
      prereqs: ["a_lang"],
      reqs: [
        { k: "intro", src: 21, lj: 1, wo: "Labor", wann: "", wer: "GA", t: "Software-Architektur bzw. Software-Entwurf im entsprechenden Vorgehensmodell kennenlernen" }
      ]
    },
    {
      id: "f_models", track: "ops", year: 1, title: "Vorgehensmodelle",
      desc: "Wie Applikationen im Lehrbetrieb konzipiert und entwickelt werden.",
      prereqs: [],
      reqs: [
        { k: "models", src: 7, lj: 1, wo: "Labor", wann: "Anfang 2. Semester", wer: "TT", t: "Im Lehrbetrieb eingesetzte Vorgehensmodelle kennen (z. B. Wasserfall, V-Modell, SCRUM, DevOps, agile Methoden)" }
      ]
    },
    {
      id: "f_git", track: "ops", year: 1, title: "Versionskontrolle",
      desc: "Von den Grundlagen der Versionierung bis zur kompetenten Anwendung von Git.",
      prereqs: [],
      reqs: [
        { k: "basics", src: 4, lj: 1, wo: "Labor", wann: "2. Semester", wer: "TT", t: "Grundlagen von Versionierungssystemen kennen: zentrale/verteilte Systeme, Git, Subversion, Begriffe (Branches, Repository, Copy)" },
        { k: "apply", src: 12, lj: 1, wo: "Labor", wann: "Ziel 1. Lj", wer: "", t: "Das betriebliche Versionierungssystem (Git, Bitbucket) kompetent anwenden" }
      ]
    },
    {
      id: "g_re1", track: "biz", year: 1, title: "Requirements Engineering I",
      desc: "Wie Systemanforderungen erarbeitet und mit Kund*innen abgestimmt werden.",
      prereqs: [],
      reqs: [
        { k: "methods", src: 22, lj: 1, wo: "Team", wann: "", wer: "", t: "Vorgehensmodelle und Methoden zur Systemanforderungsdefinition und Abstimmung mit Kund*innen kennenlernen" },
        { k: "processes", src: 23, lj: 1, wo: "Team", wann: "", wer: "", t: "Die wesentlichsten Abläufe und Prozesse im Erarbeiten von Systemanforderungen kennenlernen" }
      ]
    },
    {
      id: "g_cust1", track: "biz", year: 1, title: "Kundenkontakt I",
      desc: "Erste Berührungspunkte mit der Betreuung von Kund*innen.",
      prereqs: [],
      reqs: [
        { k: "intro", src: 24, lj: 1, wo: "Team", wann: "", wer: "", t: "Die Betreuung und Einschulung von Kund*innen kennenlernen" }
      ]
    },

    /* ───────────────────────────── 2. Lehrjahr ───────────────────────────── */
    {
      id: "a_multi", track: "code", year: 2, title: "Mehrsprachigkeit",
      desc: "Mehrere Sprachen des Lehrbetriebs beherrschen – allen voran Java.",
      prereqs: ["a_csharp", "a_lang"],
      reqs: [
        { k: "java", src: 15, lj: 1, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Die Grundlagen von Java beherrschen" },
        { k: "languages", src: 28, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Unterschiedliche im Lehrbetrieb gängige Programmiersprachen anwenden" },
        { k: "learnfast", src: 28, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Neue Programmiersprachen relativ rasch erlernen" }
      ]
    },
    {
      id: "a_web", track: "code", year: 2, title: "Web-App mit MVC",
      desc: "Eine Webapplikation mit MVC, Razor und Datenbank-Backend bauen.",
      prereqs: ["a_clean", "b_access"],
      reqs: [
        { k: "mvc", src: 35, lj: 2, wo: "Labor", wann: "2. Semester", wer: "TT", t: "Webapplikation mit MVC und Razor mit DB-Backend entwickeln" }
      ]
    },
    {
      id: "a_ui1", track: "code", year: 2, title: "User Interface",
      desc: "Benutzer*innenschnittstellen implementieren.",
      prereqs: ["a_clean"],
      reqs: [
        { k: "implement", src: 26, lj: 2, wo: "Team", wann: "", wer: "", t: "Bei der Implementierung von Benutzer*innenschnittstellen mitwirken (Programmierung)" }
      ]
    },
    {
      id: "a_legacy", track: "code", year: 2, title: "Bestehenden Code erweitern",
      desc: "Sich in fremdem Code zurechtfinden und eigene Module ergänzen.",
      prereqs: ["a_clean", "f_git"],
      reqs: [
        { k: "navigate", src: 40, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Sich selbstständig in bestehenden Programmcodes zurechtfinden und eigenständig einfache Module hinzufügen" },
        { k: "team", src: 73, lj: 3, wo: "Team", wann: "", wer: "", t: "Im Team: selbstständig in bestehendem Code zurechtfinden und eigenständig einfache Module hinzufügen" }
      ]
    },
    {
      id: "b_expert", track: "data", year: 2, title: "DB-Programmierung (Experte)",
      desc: "Trigger, Stored Procedures, Historisierung, Automatisierung und Datenmigration.",
      prereqs: ["b_access", "b_model1"],
      reqs: [
        { k: "triggers", src: 31, lj: 2, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Trigger und Stored Procedures programmieren" },
        { k: "history", src: 31, lj: 2, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Historisierung und Automatisierung in Datenbanken umsetzen" },
        { k: "migration", src: 31, lj: 2, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Daten migrieren" }
      ]
    },
    {
      id: "b_perf", track: "data", year: 2, title: "DB Performance & Sicherheit",
      desc: "Datenbanken unter Last testen und Daten verschlüsseln (MA 01 Praxis).",
      prereqs: ["b_expert"],
      reqs: [
        { k: "stress", src: 33, lj: 2, wo: "Labor", wann: "2. Semester (nach Expertenlevel)", wer: "BDC4", t: "Performance- und Stresstests für Datenbanken durchführen" },
        { k: "crypto", src: 33, lj: 2, wo: "Labor", wann: "2. Semester (nach Expertenlevel)", wer: "BDC4", t: "Datenverschlüsselung (Kryptografie) anwenden" }
      ]
    },
    {
      id: "c_rest", track: "api", year: 2, title: "APIs implementieren",
      desc: "Eigene Schnittstellen wie REST-APIs bauen.",
      prereqs: ["c_exchange", "a_csharp"],
      reqs: [
        { k: "rest", src: 34, lj: 2, wo: "Labor", wann: "2. Semester", wer: "TT", t: "APIs implementieren (REST, …)" }
      ]
    },
    {
      id: "c_iface1", track: "api", year: 2, title: "Schnittstellen mitdefinieren",
      desc: "Bei der Definition von Schnittstellen mitwirken.",
      prereqs: ["c_exchange"],
      reqs: [
        { k: "define", src: 41, lj: 2, wo: "Team", wann: "", wer: "", t: "Bei der Definition von Schnittstellen mitwirken (z. B. In-/Outputparameter festlegen, Dateiformate definieren)" }
      ]
    },
    {
      id: "d_principles", track: "arch", year: 2, title: "Prinzipien & Patterns",
      desc: "Qualitätskriterien, Entwicklungsstandards und Design Patterns souverän einsetzen.",
      prereqs: ["a_clean"],
      reqs: [
        { k: "quality", src: 27, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Applikationen unter Berücksichtigung von Qualitätskriterien programmieren (Erweiterbarkeit, Benutzbarkeit, Effizienz, Fehlerbehandelbarkeit, Wartbarkeit)" },
        { k: "standards", src: 38, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Souverän mit der Hauptsprache umgehen und komplexere Probleme mit Entwicklungsstandards lösen (SOLID, DRY, Factory, …)" }
      ]
    },
    {
      id: "d_arch2", track: "arch", year: 2, title: "Architektur-Mitwirkung",
      desc: "Unterstützend an Architektur und Entwurf mitarbeiten.",
      prereqs: ["d_arch1"],
      reqs: [
        { k: "support", src: 42, lj: 2, wo: "Team", wann: "", wer: "", t: "Unterstützende Mitwirkung bei der Software-Architektur bzw. im Software-Entwurf im entsprechenden Vorgehensmodell" }
      ]
    },
    {
      id: "e_basics", track: "test", year: 2, title: "Testing-Grundlagen",
      desc: "Die Teststufen vom Unit Test bis zum Abnahmetest.",
      prereqs: ["a_clean"],
      reqs: [
        { k: "levels", src: 32, lj: 2, wo: "Labor", wann: "2. Semester", wer: "TT", t: "Grundlagen Softwaretesting: Unit Tests, Integration Tests, Systemtests, Acceptance Tests" }
      ]
    },
    {
      id: "e_concept", track: "test", year: 2, title: "Testkonzepte",
      desc: "Testkonzepte kennenlernen und bei der Erarbeitung mithelfen.",
      prereqs: ["e_basics"],
      reqs: [
        { k: "intro", src: 25, lj: 2, wo: "Team", wann: "", wer: "", t: "Die Erarbeitung von Testkonzepten kennenlernen" },
        { k: "lab", src: 29, lj: 2, wo: "Labor", wann: "Ziel 2. Lj", wer: "", t: "Beim Erarbeiten von Testkonzepten unterstützend mitwirken" },
        { k: "team", src: 45, lj: 2, wo: "Team", wann: "", wer: "", t: "Im Team: unterstützende Mitwirkung bei der Erarbeitung von Testkonzepten" }
      ]
    },
    {
      id: "e_tosca", track: "test", year: 2, title: "Testprozesse & TOSCA",
      desc: "Abläufe und Prozessschritte zum Testen von Applikationen.",
      prereqs: ["e_basics"],
      reqs: [
        { k: "tosca", src: 36, lj: 2, wo: "Labor", wann: "2. Semester", wer: "GAT, SMO", t: "Die grundlegenden Abläufe und Prozessschritte zum Testen von Applikationen verstehen (TOSCA)" }
      ]
    },
    {
      id: "f_deliver", track: "ops", year: 2, title: "Bereitstellungsprozess",
      desc: "Der Softwarebereitstellungsprozess im Lehrbetrieb.",
      prereqs: ["f_models", "f_git"],
      reqs: [
        { k: "process", src: 30, lj: 2, wo: "Labor", wann: "1. Semester", wer: "GAT", t: "Wissen, welche Vorgehensmodelle im Lehrbetrieb zum Einsatz kommen – Softwarebereitstellungsprozess" }
      ]
    },
    {
      id: "f_qs1", track: "ops", year: 2, title: "Deployment & QS I",
      desc: "Qualitätsmanagement im Alltag und Entwicklung für Server & Client.",
      prereqs: ["f_deliver"],
      reqs: [
        { k: "qm", src: 46, lj: 2, wo: "Team", wann: "", wer: "", t: "Die praktischen Auswirkungen des betriebsspezifischen Qualitätsmanagements kennen und Aufgaben entsprechend durchführen" },
        { k: "docs", src: 47, lj: 2, wo: "Team", wann: "", wer: "", t: "Sämtliche durchgeführten Arbeiten und Tests entsprechend dem Qualitätsmanagement dokumentieren" },
        { k: "serverclient", src: 48, lj: 2, wo: "Team", wann: "", wer: "", t: "Entwicklungen für Server und Client inkl. der technischen Hintergründe kennenlernen" }
      ]
    },
    {
      id: "g_re2", track: "biz", year: 2, title: "Requirements Engineering II",
      desc: "Bei der Definition von Zielen und Systemanforderungen mitwirken.",
      prereqs: ["g_re1"],
      reqs: [
        { k: "lab", src: 37, lj: 2, wo: "Labor", wann: "1. Semester", wer: "GAT, SE", t: "Die wesentlichsten Abläufe und Prozesse im Requirements Engineering des Lehrbetriebs kennen" },
        { k: "team", src: 43, lj: 2, wo: "Team", wann: "", wer: "", t: "Kenntnisse über Abläufe und Prozesse im Erarbeiten von Systemanforderungen" },
        { k: "define", src: 44, lj: 2, wo: "Team", wann: "", wer: "", t: "Bei der Definition von Zielen, Systemanforderungen und Rahmenbedingungen mitwirken (Kosten/Nutzen, Technologie-Empfehlungen, User Experience, Abnahmekriterien)" }
      ]
    },
    {
      id: "g_cust2", track: "biz", year: 2, title: "Kundenbetreuung",
      desc: "Kund*innen betreuen und bei der Lösungsberatung unterstützen.",
      prereqs: ["g_cust1"],
      reqs: [
        { k: "care", src: 49, lj: 2, wo: "Team", wann: "", wer: "", t: "Die Betreuung und Einschulung von Kund*innen kennenlernen (Vertiefung)" },
        { k: "consult", src: 50, lj: 2, wo: "Team", wann: "", wer: "", t: "Unterstützende Mitwirkung in der Beratung von Kund*innen" }
      ]
    },
    {
      id: "h_sys", track: "org", year: 2, title: "Betriebliche Systeme",
      desc: "Spezialsoftware, Richtlinien und Informationssysteme des Lehrbetriebs.",
      prereqs: ["h_company"],
      reqs: [
        { k: "software", src: 39, lj: 2, wo: "Labor", wann: "1. Semester (TT)", wer: "BBS2, BAP4", t: "Spezielle Software der Teams kennen (Remedy, Digital Workplace, HASI)" },
        { k: "policies", src: 51, lj: 2, wo: "Team", wann: "", wer: "", t: "Administrative Arbeiten mit den betrieblichen Informations- und Kommunikationssystemen durchführen (Dokumentationen abfragen, Bibliotheken finden und bereitstellen, Dokumentationssoftware bedienen)" }
      ]
    },
    {
      id: "h_pm1", track: "org", year: 2, title: "Projektplanung I",
      desc: "Erste Mitarbeit in der Zeit- und Ressourcenplanung.",
      prereqs: [],
      reqs: [
        { k: "plan", src: 52, lj: 2, wo: "Team", wann: "", wer: "", t: "In der Zeit- und Ressourcenplanung mitwirken" }
      ]
    },
    {
      id: "h_doc1", track: "org", year: 2, title: "Doku & Präsentation I",
      desc: "Eigene Ergebnisse dokumentieren und präsentieren.",
      prereqs: [],
      reqs: [
        { k: "present", src: 53, lj: 2, wo: "Team", wann: "", wer: "", t: "Teilaufgaben übernehmen und Ergebnisse selbstständig dokumentieren und präsentieren" }
      ]
    },

    /* ───────────────────────────── 3. Lehrjahr ───────────────────────────── */
    {
      id: "a_indep", track: "code", year: 3, title: "Eigenständige Entwicklung",
      desc: "Große Programmteile selbstständig und in Qualität umsetzen.",
      prereqs: ["a_legacy", "a_multi", "d_principles"],
      reqs: [
        { k: "large", src: 61, lj: 3, wo: "Labor", wann: "Ziel 2. Semester", wer: "", t: "Große Teile von Programmen selbstständig in unterschiedlichen Programmiersprachen implementieren und besonders auf Qualitätsstandards achten" }
      ]
    },
    {
      id: "a_ux", track: "code", year: 3, title: "User Experience",
      desc: "Oberflächen an das Erlebnis der Benutzer*innen anpassen und UX-Vorgaben verbessern.",
      prereqs: ["a_ui1", "a_ergo"],
      reqs: [
        { k: "implement", src: 62, lj: 3, wo: "Labor", wann: "2. Semester", wer: "PACE", t: "Benutzer*innenschnittstellen implementieren, an das Benutzer*innenerlebnis anpassen und die relevanten Kriterien kennen" },
        { k: "improve3", src: 77, lj: 3, wo: "Team", wann: "", wer: "", t: "Bei der Verbesserung von UX-Vorgaben mitwirken" },
        { k: "improve4", src: 101, lj: 4, wo: "Team", wann: "", wer: "", t: "Bei der Verbesserung von UX-Vorgaben mitwirken (Vertiefung)" }
      ]
    },
    {
      id: "b_orm", track: "data", year: 3, title: "ORM & fortgeschrittene Abfragen",
      desc: "Datenbankzugriffe mit fortgeschrittenen Befehlen und ORM entwickeln.",
      prereqs: ["b_expert"],
      reqs: [
        { k: "orm", src: 59, lj: 3, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Zugriffe auf Datenbanken mit fortgeschrittenen Befehlen in gängigen Abfragesprachen entwickeln (ORM)" }
      ]
    },
    {
      id: "b_model2", track: "data", year: 3, title: "Datenmodellierung II",
      desc: "Daten selbst identifizieren, analysieren und modellieren.",
      prereqs: ["b_model1"],
      reqs: [
        { k: "model", src: 76, lj: 3, wo: "Team", wann: "", wer: "", t: "Daten identifizieren, analysieren und Datenmodelle erstellen (Datenbeschaffung bei Kund*innen, Übertragung in Modelle, Testdaten formulieren)" }
      ]
    },
    {
      id: "b_indep", track: "data", year: 3, title: "DB-Entwicklung eigenständig",
      desc: "Wesentliche Datenbankaufgaben selbstständig übernehmen.",
      prereqs: ["b_expert", "b_model2", "b_tx"],
      reqs: [
        { k: "y3", src: 74, lj: 3, wo: "Team", wann: "", wer: "", t: "Wesentliche Aufgaben in der Programmierung/Entwicklung von Datenbanken entsprechend dem Datenmodell selbstständig übernehmen" },
        { k: "y4", src: 99, lj: 4, wo: "Team", wann: "", wer: "", t: "Wesentliche DB-Entwicklungsaufgaben selbstständig übernehmen (Vertiefung im 4. Lj)" }
      ]
    },
    {
      id: "c_net", track: "api", year: 3, title: "Verteilte Systeme",
      desc: "Programme für Netzwerke und vernetzte Systeme konzipieren und vorbereiten.",
      prereqs: ["c_rest", "a_web", "i_net1"],
      reqs: [
        { k: "concept", src: 57, lj: 3, wo: "Labor", wann: "1. Semester", wer: "TT", t: "Programme für den Einsatz in Netzwerken/vernetzten Systemen konzipieren (z. B. Loadbalancing, Session Handling, Cookies)" },
        { k: "company", src: 58, lj: 3, wo: "Labor", wann: "2. Semester", wer: "GGL, BE", t: "Programme für betriebsspezifische Netzwerke vorbereiten (Standardportal, Netscaler, …)" },
        { k: "team", src: 70, lj: 3, wo: "Team", wann: "", wer: "", t: "Programme für den Einsatz in Netzwerken/vernetzten Systemen vorbereiten (Deployment/QS)" }
      ]
    },
    {
      id: "c_iface2", track: "api", year: 3, title: "Schnittstellen definieren",
      desc: "Schnittstellen selbst anhand von Anforderungen definieren.",
      prereqs: ["c_iface1"],
      reqs: [
        { k: "define", src: 63, lj: 3, wo: "Team", wann: "", wer: "", t: "Schnittstellendefinitionen entsprechend den Anforderungen durchführen (Anforderungen analysieren, passende Standards und Datentypen wählen)" }
      ]
    },
    {
      id: "d_design", track: "arch", year: 3, title: "Software-Entwurf",
      desc: "An der Architektur mitarbeiten und auf Ressourcenmanagement achten.",
      prereqs: ["d_arch2", "d_principles"],
      reqs: [
        { k: "resources", src: 55, lj: 3, wo: "Labor", wann: "1. Semester", wer: "TT", t: "In der Architektur der eigenen Programme besonders auf das Ressourcenmanagement achten" },
        { k: "design", src: 64, lj: 3, wo: "Team", wann: "", wer: "", t: "An der Software-Architektur bzw. im Software-Entwurf im entsprechenden Vorgehensmodell mitarbeiten" }
      ]
    },
    {
      id: "d_tech", track: "arch", year: 3, title: "Neue Technologien",
      desc: "Technologietrends verfolgen und bewerten.",
      prereqs: ["a_multi", "d_trends"],
      reqs: [
        { k: "trends", src: 75, lj: 3, wo: "Labor", wann: "", wer: "GA, PACE", t: "Entwicklungen aktueller Technologien bewerten und einschätzen bzw. sich über Trends informieren" }
      ]
    },
    {
      id: "e_exec", track: "test", year: 3, title: "Testdurchführung",
      desc: "Tests implementieren, ausführen, dokumentieren und bewerten.",
      prereqs: ["e_concept", "e_tosca"],
      reqs: [
        { k: "run", src: 67, lj: 3, wo: "Team", wann: "", wer: "", t: "Bei Implementierung und Ausführung von Tests mitwirken und Ergebnisse nach betrieblichen Vorgaben dokumentieren (z. B. Komponententests)" },
        { k: "advise", src: 68, lj: 3, wo: "Team", wann: "", wer: "", t: "Unterstützend mitwirken und beraten bei der Erarbeitung von Testkonzepten und -abläufen" },
        { k: "evaluate", src: 69, lj: 3, wo: "Team", wann: "", wer: "", t: "Wissen, wie Testergebnisse bewertet werden, und bei der Beurteilung mitwirken" }
      ]
    },
    {
      id: "f_rollout1", track: "ops", year: 3, title: "Roll-outs",
      desc: "Abläufe und Prozesse für Roll-outs von Applikationen.",
      prereqs: ["f_qs1", "f_installer", "i_server"],
      reqs: [
        { k: "know", src: 54, lj: 3, wo: "Labor", wann: "1. Semester", wer: "BBS/GA", t: "Die betriebsspezifischen Abläufe und Prozesse für Roll-outs von Applikationen kennen und können" },
        { k: "detail", src: 56, lj: 3, wo: "Labor", wann: "Ziel 1. Semester", wer: "", t: "Detaillierte Kenntnis der Abläufe und Prozesse für Roll-outs von Applikationen" },
        { k: "assist", src: 71, lj: 3, wo: "Team", wann: "", wer: "", t: "Bei Roll-outs von Applikationen mitwirken" }
      ]
    },
    {
      id: "f_qs2", track: "ops", year: 3, title: "Qualitätsmanagement",
      desc: "Betriebliches QM leben und alle Arbeiten lückenlos dokumentieren.",
      prereqs: ["f_qs1"],
      reqs: [
        { k: "qm3", src: 80, lj: 3, wo: "Team", wann: "", wer: "", t: "Praktische Auswirkungen des betriebsspezifischen Qualitätsmanagements kennen und Aufgaben entsprechend durchführen" },
        { k: "docs3", src: 72, lj: 3, wo: "Team", wann: "", wer: "", t: "Sämtliche Arbeiten und Tests entsprechend dem Qualitätsmanagement dokumentieren" },
        { k: "qm4", src: 102, lj: 4, wo: "Team", wann: "", wer: "", t: "Qualitätsmanagement im Betrieb: Aufgaben entsprechend durchführen (Vertiefung im 4. Lj)" },
        { k: "docs4", src: 97, lj: 4, wo: "Team", wann: "", wer: "", t: "Sämtliche Arbeiten und Tests entsprechend dem Qualitätsmanagement dokumentieren (4. Lj)" }
      ]
    },
    {
      id: "g_re3", track: "biz", year: 3, title: "Requirements Engineering III",
      desc: "Teilaufgaben im Requirements Engineering selbstständig übernehmen.",
      prereqs: ["g_re2"],
      reqs: [
        { k: "tasks", src: 65, lj: 3, wo: "Team", wann: "", wer: "", t: "Teilaufgaben selbstständig übernehmen (z. B. Abstimmungen mit Kund*innen vorbereiten, Anforderungen auf Umsetzbarkeit prüfen)" },
        { k: "define", src: 66, lj: 3, wo: "Team", wann: "", wer: "", t: "Bei der Definition von Zielen, Systemanforderungen und Rahmenbedingungen mitwirken (Kosten/Nutzen, Technologie-Empfehlungen, User Experience, Abnahmekriterien)" }
      ]
    },
    {
      id: "g_cust3", track: "biz", year: 3, title: "Lösungsberatung",
      desc: "Gespräche führen, beraten und einschulen.",
      prereqs: ["g_cust2", "g_service"],
      reqs: [
        { k: "theory", src: 85, lj: 3, wo: "Labor", wann: "", wer: "", t: "Die Theorie der Lösungsberatung kennen (Sinn/Zweck)" },
        { k: "talk", src: 78, lj: 3, wo: "Team", wann: "", wer: "", t: "Gespräche mit Kund*innen bzw. Anwender*innen führen, beraten und einschulen" },
        { k: "consult", src: 79, lj: 3, wo: "Team", wann: "", wer: "", t: "Unterstützende Mitwirkung in der Beratung von Kund*innen" }
      ]
    },
    {
      id: "h_law", track: "org", year: 3, title: "Datenschutz in Projekten",
      desc: "Rechtliche Grundlagen in Projekten berücksichtigen.",
      prereqs: ["h_sys", "s_privacy"],
      reqs: [
        { k: "privacy", src: 60, lj: 3, wo: "Labor", wann: "2. Semester", wer: "TT, STB5", t: "Vorkehrungen zur Einhaltung der wichtigsten rechtlichen Grundlagen treffen (z. B. Datenschutz-/Cookiehinweise in Webanwendungen, Datenschutzunterweisung)" }
      ]
    },
    {
      id: "h_pm2", track: "org", year: 3, title: "Projektplanung II",
      desc: "Laufende Mitarbeit in der Zeit- und Ressourcenplanung.",
      prereqs: ["h_pm1"],
      reqs: [
        { k: "y3", src: 81, lj: 3, wo: "Team", wann: "", wer: "", t: "In der Zeit- und Ressourcenplanung mitwirken (3. Lj)" },
        { k: "y4", src: 103, lj: 4, wo: "Team", wann: "", wer: "", t: "In der Zeit- und Ressourcenplanung mitwirken (4. Lj)" }
      ]
    },
    {
      id: "h_doc2", track: "org", year: 3, title: "Doku & Präsentation II",
      desc: "Technische Dokumentationen und Hilfetexte erstellen.",
      prereqs: ["h_doc1", "k_present"],
      reqs: [
        { k: "assist", src: 82, lj: 3, wo: "Team", wann: "", wer: "", t: "Bei der Erstellung von Dokumentationen mitwirken" },
        { k: "howto", src: 83, lj: 3, wo: "Team", wann: "", wer: "", t: "Wissen, wie (technische) Dokumentationen und Hilfetexte erstellt werden" },
        { k: "present3", src: 84, lj: 3, wo: "Team", wann: "", wer: "", t: "Teilaufgaben übernehmen und Ergebnisse selbstständig dokumentieren und präsentieren (3. Lj)" },
        { k: "present4", src: 104, lj: 4, wo: "Team", wann: "", wer: "", t: "Teilaufgaben übernehmen und Ergebnisse selbstständig dokumentieren und präsentieren (4. Lj)" }
      ]
    },

    /* ───────────────────────────── 4. Lehrjahr ───────────────────────────── */
    {
      id: "a_pro", track: "code", year: 4, title: "Professionelle Entwicklung",
      desc: "Im Team große Programmteile selbstständig und in Qualität liefern.",
      prereqs: ["a_indep", "s_secure"],
      reqs: [
        { k: "team", src: 100, lj: 4, wo: "Team", wann: "", wer: "", t: "Große Teile von Programmen selbstständig in unterschiedlichen Programmiersprachen implementieren und besonders auf Qualitätsstandards achten" }
      ]
    },
    {
      id: "e_manage", track: "test", year: 4, title: "Testmanagement",
      desc: "Alle Testphasen selbstständig durchführen und Maßnahmen ableiten.",
      prereqs: ["e_exec", "e_types"],
      reqs: [
        { k: "run", src: 95, lj: 4, wo: "Team", wann: "", wer: "", t: "Tests durchführen und Ergebnisse nach betrieblichen Vorgaben dokumentieren (alle Phasen eines Komponententests inkl. Doku und Weiterleitung)" },
        { k: "measures", src: 96, lj: 4, wo: "Team", wann: "", wer: "", t: "Testergebnisse bewerten und Maßnahmen ableiten (Fehlerbehebung vorschlagen, Gesamtprojekt und Schnittstellen im Blick behalten)" }
      ]
    },
    {
      id: "f_rollout2", track: "ops", year: 4, title: "Roll-outs durchführen",
      desc: "Roll-outs eigenverantwortlich nach Betriebsprozess durchführen.",
      prereqs: ["f_rollout1", "f_qs2"],
      reqs: [
        { k: "run", src: 98, lj: 4, wo: "Team", wann: "", wer: "", t: "Roll-outs von Applikationen unter Berücksichtigung der betriebsspezifischen Prozesse durchführen" }
      ]
    },
    {
      id: "g_re4", track: "biz", year: 4, title: "Anforderungen erarbeiten",
      desc: "Ziele, Systemanforderungen und Rahmenbedingungen selbst erarbeiten.",
      prereqs: ["g_re3", "g_concept"],
      reqs: [
        { k: "meetings", src: 94, lj: 4, wo: "Team", wann: "", wer: "", t: "Abstimmungsmeetings konzipieren und umsetzen" },
        { k: "requirements", src: 94, lj: 4, wo: "Team", wann: "", wer: "", t: "Umsetzungsmöglichkeiten und Systemanforderungen bewerten und festlegen: Ergonomie, Datensicherheit, Zugriffsregeln, Endgeräte, Zeitvorstellungen, Abnahme" }
      ]
    },
    {
      id: "h_biz", track: "org", year: 4, title: "Wirtschaft & Recht",
      desc: "Workshops zu Kosten, Recht und Projektmanagement.",
      prereqs: ["h_law", "h_pm2", "w_business"],
      reqs: [
        { k: "costs", src: 91, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: betriebliche Kosten, deren Beeinflussbarkeit und Auswirkungen" },
        { k: "law", src: 92, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: Datenschutz, Lizenzen, E-Commerce, Gewährleistung/Garantie/Schadenersatz, Normen, Urheberrecht" },
        { k: "pm", src: 93, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: Kenntnis des Projektmanagements" }
      ]
    },
    {
      id: "l_repeat", track: "lap", year: 4, title: "LAP-Wiederholung",
      desc: "Alle LAP-relevanten Themen wiederholen.",
      prereqs: ["a_indep", "a_algo", "i_net1"],
      reqs: [
        { k: "sorting", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Sortieralgorithmen implementieren (Komplexität, Performance)" },
        { k: "generics", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Wiederholung Generics" },
        { k: "patterns", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Wiederholung Design Patterns" },
        { k: "mvc", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Wiederholung MVC" },
        { k: "network", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Wiederholung Netzwerktechnik" },
        { k: "lj23", src: 87, lj: 4, wo: "Labor", wann: "", wer: "", t: "Wiederholung der Inhalte aus dem 2. und 3. Lehrjahr" }
      ]
    },
    {
      id: "l_trial", track: "lap", year: 4, title: "LAP-Testlauf",
      desc: "Generalprobe der praktischen LAP zu Beginn des Lehrjahres.",
      prereqs: ["a_indep"],
      reqs: [
        { k: "clone", src: 88, lj: 4, wo: "Labor", wann: "Beginn 4. Lj", wer: "", t: "Testlauf der praktischen LAP: Entwicklung eines X-Klons in 7 Stunden" },
        { k: "bestpractice", src: 90, lj: 4, wo: "Labor", wann: "", wer: "", t: "Best Practice zum Übungsbeispiel des X-Klons durchgehen" }
      ]
    },
    {
      id: "l_sim", track: "lap", year: 4, title: "LAP-Simulationen",
      desc: "Zusätzliche Simulationen von Praxis- und Theorieteil.",
      prereqs: ["l_trial"],
      reqs: [
        { k: "oral", src: 89, lj: 4, wo: "Labor", wann: "", wer: "", t: "Simulation der mündlichen LAP mit Fragen zu unterschiedlichen Themen" },
        { k: "practical", src: 89, lj: 4, wo: "Labor", wann: "", wer: "", t: "Simulation der praktischen LAP mit 2 weiteren Applikationen" }
      ]
    },
    {
      id: "l_project", track: "lap", year: 4, title: "LAP-Projekt",
      desc: "Eine Applikation komplett selbstständig entwickeln.",
      prereqs: ["a_pro", "l_trial", "h_practicum"],
      reqs: [
        { k: "app", src: 86, lj: 4, wo: "Labor", wann: "1.–2. Semester", wer: "TT", t: "Selbstständig eine Applikation entwickeln (LAP-Projekt)" }
      ]
    },
    {
      id: "l_final", track: "lap", year: 4, title: "Bereit für die LAP",
      desc: "Der Gipfel: wird freigeschaltet, wenn alle anderen Skills gemeistert sind.",
      // requiresAll: wird erst freigeschaltet, wenn ALLE anderen Skills gemeistert sind.
      requiresAll: true,
      prereqs: ["l_repeat", "l_sim", "l_project"],
      reqs: [
        { k: "all", src: 105, lj: 4, wo: "Labor", wann: "Ziel 1. Semester", wer: "", t: "Alle Inhalte des Lehrplans kennen und können" }
      ]
    },

    /* ═══════════════ Erweiterung aus den Lehrplänen (lehrplaene/, since: 2) ═══════════════
     * Quellen der Anforderungen: Feld „lp“ → lehrplan.js (Berufsbild AO, Rahmenlehrplan RLP, Wiener LLP).
     * Lernort „Schule“ = Berufsschule. elective: true = Freigegenstand (zählt nicht für „Bereit für die LAP“).
     * since: 2 = mit Version 2 des Standard-Skilltrees dazugekommen – der Server übernimmt solche Skills beim
     * Start automatisch in eine bestehende Datenbank (server/sync.js).
     */

    /* ── IT-Infrastruktur ── */
    {
      id: "i_safety", since: 2, track: "infra", year: 1, title: "Sicherheit & Ergonomie",
      desc: "Sicher und gesund am IT-Arbeitsplatz: Vorschriften, Unfallverhütung, Erste Hilfe und Ergonomie.",
      prereqs: [],
      reqs: [
        { k: "rules", lp: "DSM-1", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Berufsspezifische Sicherheitsvorschriften sowie Umwelt- und Qualitätsstandards kennen und Unfallgefahren im beruflichen Alltag analysieren" },
        { k: "laws", lp: "AO-1.9", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Die einschlägigen Sicherheitsvorschriften und Normen zum Schutz des Lebens und der Gesundheit kennen" },
        { k: "firstaid", lp: ["ITL-1", "AO-1.10"], lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Unfällen vorbeugen und bei Arbeitsunfällen Erste-Hilfe-Maßnahmen ergreifen (Erstversorgung)" },
        { k: "posture", lp: "DSM-2", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Die ergonomisch richtige Haltung bei berufsspezifischen Arbeiten kennen und beschreiben" },
        { k: "workplace", lp: ["ITL-2", "AO-1.4"], lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Arbeitsplätze nach gesundheitlichen und ergonomischen Gesichtspunkten analysieren und den eigenen Arbeitsplatz ergonomisch gestalten" }
      ]
    },
    {
      id: "i_hw", since: 2, track: "infra", year: 1, title: "Computersysteme & Hardware",
      desc: "Aufbau und Arbeitsweise von Computern, Geräteverbindungen und der Markt für Hard- und Software.",
      prereqs: [],
      reqs: [
        { k: "arch", lp: ["DSM-5", "AO-5.1"], lj: 1, wo: "Schule", wann: "BS 1.–2. Klasse", wer: "", t: "Den prinzipiellen Aufbau und die Arbeitsweise aktueller Computersysteme beschreiben" },
        { k: "ports", lp: "DSM-3", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Geräteverbindungen nach Einsatzgebieten unterscheiden (z. B. USB, HDMI, Ethernet, Bluetooth)" },
        { k: "connect", lp: "ITL-3", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Geräte nach Anleitung verbinden" },
        { k: "market", lp: "AO-3.4", lj: 1, wo: "Labor", wann: "", wer: "", t: "Den Hard- und Software-Produktmarkt sowie die Kompatibilität der Produkte untereinander kennen" }
      ]
    },
    {
      id: "i_green", since: 2, track: "infra", year: 1, title: "Green IT & Entsorgung",
      desc: "Energie sparen, Reststoffe trennen und Hardware fachgerecht entsorgen.",
      prereqs: ["i_hw"],
      reqs: [
        { k: "disposal", lp: "DSM-6", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Die umwelt- und fachgerechte Entsorgung von Hardware und Verbrauchsmaterialien beschreiben" },
        { k: "energy", lp: "AO-1.8", lj: 1, wo: "Labor", wann: "", wer: "", t: "Betriebliche Maßnahmen zum sinnvollen Energieeinsatz sowie Trennung, Verwertung und Entsorgung anfallender Reststoffe kennen" }
      ]
    },
    {
      id: "i_net1", since: 2, track: "infra", year: 1, title: "Netzwerk-Grundlagen",
      desc: "Netzwerkgeräte, Adressen und Anwendungsprotokolle – das Fundament für vernetzte Anwendungen.",
      prereqs: ["i_hw", "m_numsys"],
      reqs: [
        { k: "devices", lp: "INF-1", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Netzwerkgeräte (z. B. Switch, Router, Access Point, Firewall) und deren Einsatzgebiete beschreiben" },
        { k: "addresses", lp: "INF-2", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Netzwerkadressen nach Typen unterscheiden (MAC, IPv4, IPv6, privat/öffentlich)" },
        { k: "protocols", lp: "INF-3", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Aktuelle Anwendungsprotokolle unterscheiden und erläutern (z. B. HTTP(S), DNS, SMTP, SSH)" }
      ]
    },
    {
      id: "i_devenv", since: 2, track: "infra", year: 1, title: "Entwicklungsumgebung einrichten",
      desc: "IDE, Tools und Anwendungssoftware selbst installieren, konfigurieren und Probleme lösen.",
      prereqs: ["a_tools"],
      reqs: [
        { k: "install", lp: "ITL-6", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Anwendungssoftware, Tools und Programmierumgebungen installieren und konfigurieren" },
        { k: "fix", lp: "ITL-6", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Fehler bei der Installation erkennen und beheben sowie eine Dokumentation anfertigen" }
      ]
    },
    {
      id: "i_virt", since: 2, track: "infra", year: 2, title: "Virtualisierung",
      desc: "Virtuelle Maschinen und Container: Konzepte, Vor- und Nachteile, praktischer Einsatz.",
      prereqs: ["i_hw"],
      reqs: [
        { k: "concepts", lp: "DSM-4", lj: 2, wo: "Schule", wann: "BS 2. Klasse", wer: "", t: "Virtualisierungskonzepte erklären sowie die Vor- und Nachteile der Virtualisierung beschreiben" },
        { k: "use", lp: "ITL-4", lj: 2, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Virtualisierungskonzepte einsetzen (z. B. eine virtuelle Maschine oder einen Container aufsetzen)" }
      ]
    },
    {
      id: "i_server", since: 2, track: "infra", year: 2, title: "Client- & Serversysteme",
      desc: "Betriebssysteme für Clients und Server auswählen, installieren und konfigurieren.",
      prereqs: ["i_net1", "i_devenv"],
      reqs: [
        { k: "install", lp: "ITL-5", lj: 2, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Aktuelle Client- und Serversysteme installieren und konfigurieren" },
        { k: "choose", lp: "DSM-7", lj: 2, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Client- und Serversysteme anwendungsspezifisch auswählen und die Auswahl argumentieren" }
      ]
    },
    {
      id: "i_cloud", since: 2, track: "infra", year: 3, title: "Cloud-Lösungen",
      desc: "Hosting, SaaS & Co.: wie Cloud-Dienste funktionieren und wann sie sich lohnen.",
      prereqs: ["i_virt", "i_server"],
      reqs: [
        { k: "how", lp: "AO-3.7", lj: 3, wo: "Labor", wann: "", wer: "", t: "Funktionsweise, Möglichkeiten (z. B. Hosting-Lösungen), Vorteile und Risiken von Cloud-Lösungen kennen" },
        { k: "prereq", lp: "AO-3.7", lj: 3, wo: "Labor", wann: "", wer: "", t: "Die Voraussetzungen zur Nutzung von Cloud-Lösungen kennen (z. B. Anbindung, Datenschutz, Kosten)" }
      ]
    },

    /* ── Sicherheit & Recht ── */
    {
      id: "s_privacy", since: 2, track: "sec", year: 2, title: "Urheberrecht & Datenschutz",
      desc: "Was darf ich mit Code, Daten und Lizenzen – und was nicht?",
      prereqs: [],
      reqs: [
        { k: "basics", lp: "DSM-8", lj: 2, wo: "Schule", wann: "BS 2. Klasse", wer: "", t: "Grundzüge von Urheberrecht und Datenschutz kennen, Bestimmungen recherchieren und Konsequenzen für die eigenen beruflichen Tätigkeiten ableiten" },
        { k: "legal", lp: "AO-3.3", lj: 2, wo: "Labor", wann: "", wer: "", t: "Berufsspezifische rechtliche Grundlagen kennen: Datenschutz, Lizenzen, Normen, Gewährleistung, Garantie, Schadenersatz, Urheberrecht, E-Commerce-Recht" }
      ]
    },
    {
      id: "s_rights", since: 2, track: "sec", year: 3, title: "Benutzer, Rollen & Rechte",
      desc: "Wer darf was? Zugriffsrechte, Rollen und die Grundziele der Datensicherheit.",
      prereqs: ["s_privacy", "b_dbschool"],
      reqs: [
        { k: "roles", lp: "INF-6", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Benutzer- und Zugriffsrechte sowie Rollen kennen (z. B. GRANT/REVOKE, Least Privilege)" },
        { k: "security", lp: "INF-6", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Aspekte der Datensicherheit erklären (Vertraulichkeit, Integrität, Verfügbarkeit)" }
      ]
    },
    {
      id: "s_crypto", since: 2, track: "sec", year: 3, title: "Verschlüsselung",
      desc: "Symmetrisch, asymmetrisch, Hashing – Verfahren kennen und richtig einsetzen.",
      prereqs: ["s_privacy", "b_perf"],
      reqs: [
        { k: "methods", lp: "INF-7", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Verschlüsselungsmethoden kennen und Unterschiede zwischen diesen beschreiben (symmetrisch, asymmetrisch, Hashing)" },
        { k: "apply", lp: "ITL-12", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Verschlüsselungsmethoden fachgerecht anwenden (z. B. Passwörter hashen, TLS, verschlüsselte Spalten)" }
      ]
    },
    {
      id: "s_secure", since: 2, track: "sec", year: 3, title: "Sicher programmieren",
      desc: "Datensicherheit von Anfang an mitdenken – und Sicherheitslücken finden und schließen.",
      prereqs: ["s_rights", "s_crypto", "a_legacy"],
      reqs: [
        { k: "secure", lp: "ITL-15", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Anwendungssoftware unter Berücksichtigung der Datensicherheit programmieren (z. B. Eingaben prüfen, SQL-Injection verhindern)" },
        { k: "fix", lp: "ITL-15", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Auftretende Fehler und Sicherheitslücken erkennen und beseitigen" }
      ]
    },

    /* ── Mathematik & Logik ── */
    {
      id: "m_numsys", since: 2, track: "math", year: 1, title: "Zahlensysteme",
      desc: "Dezimal, binär, hexadezimal – wie Computer Zahlen darstellen.",
      prereqs: [],
      reqs: [
        { k: "convert", lp: "AM-4", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Zahlensysteme (dezimal, binär, oktal, hexadezimal) anwenden und Umrechnungen zwischen diesen durchführen" }
      ]
    },
    {
      id: "m_bool", since: 2, track: "math", year: 1, title: "Boolesche Algebra",
      desc: "UND, ODER, NICHT: die Logik hinter jeder Bedingung im Code.",
      prereqs: ["m_numsys"],
      reqs: [
        { k: "ops", lp: "AM-5", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Boolesche Verknüpfungen (UND, ODER, NICHT, XOR) kennen und einsetzen" },
        { k: "logic", lp: "AM-5", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Berufsrelevante Sachverhalte mit Hilfe der Aussagenlogik formulieren (z. B. als Bedingung im Code)" }
      ]
    },
    {
      id: "m_data", since: 2, track: "math", year: 1, title: "Datenmengen berechnen",
      desc: "Bit, Byte, KiB, MB: Dateigrößen und Speicherbedarf sicher abschätzen.",
      prereqs: ["m_numsys"],
      reqs: [
        { k: "size", lp: "AM-1", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Dateigrößen und Datenkapazitäten berechnen und die Ergebnisse auf Plausibilität überprüfen" }
      ]
    },
    {
      id: "m_tech", since: 2, track: "math", year: 2, title: "Technisches Rechnen",
      desc: "Übertragungsraten berechnen und Formeln sicher umformen.",
      prereqs: ["m_data", "i_net1"],
      reqs: [
        { k: "rate", lp: "AM-2", lj: 2, wo: "Schule", wann: "BS 2. Klasse", wer: "", t: "Den Datendurchsatz verschiedener Übertragungsmedien berechnen und bewerten" },
        { k: "formula", lp: "AM-3", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Berufsspezifische Zusammenhänge mit Variablen, Termen und Formeln beschreiben, Terme vereinfachen sowie Formeln und Gleichungen umformen" }
      ]
    },
    {
      id: "m_project", since: 2, track: "math", year: 3, title: "Projektberechnungen",
      desc: "Aufwand, Kosten und Termine eines Projekts nachvollziehbar berechnen.",
      prereqs: ["m_tech", "h_pm1"],
      reqs: [
        { k: "calc", lp: "AM-6", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Projektspezifische Berechnungen durchführen (z. B. Aufwand, Kosten, Termine)" }
      ]
    },
    {
      id: "m_plus", since: 2, elective: true, track: "math", year: 3, title: "Mathematik vertieft",
      desc: "Freigegenstand: Prozent, Gleichungssysteme, Funktionen und Statistik – z. B. für die Berufsreifeprüfung.",
      prereqs: ["m_tech"],
      reqs: [
        { k: "percent", lp: "AMF-1", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Prozentangaben verstehen, berufsspezifische Berechnungen damit durchführen und Änderungsraten bestimmen" },
        { k: "systems", lp: "AMF-2", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Berufsspezifische Fragestellungen als lineare Gleichungssysteme darstellen und lösen" },
        { k: "functions", lp: "AMF-3", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Funktionsparameter interpretieren, aus Daten ermitteln und die Funktionsgleichung für unbekannte Funktionswerte nutzen" },
        { k: "stats", lp: "AMF-4", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Verfahren der deskriptiven Statistik auf berufsspezifische Daten anwenden und die Ergebnisse interpretieren" }
      ]
    },

    /* ── Programmierung ── */
    {
      id: "a_algo", since: 2, track: "code", year: 1, title: "Algorithmen modellieren",
      desc: "Abläufe planen, bevor man sie programmiert: Struktogramm, Ablaufplan, Aktivitätsdiagramm.",
      prereqs: ["m_bool"],
      reqs: [
        { k: "model", lp: "INF-8", lj: 1, wo: "Schule", wann: "BS 1.–2. Klasse", wer: "", t: "Algorithmen mit unterschiedlichen Modellierungssprachen darstellen (z. B. Struktogramm, Programmablaufplan, UML-Aktivitätsdiagramm)" },
        { k: "argue", lp: "INF-8", lj: 1, wo: "Schule", wann: "BS 1.–2. Klasse", wer: "", t: "Algorithmen darstellen und die gewählte Darstellung argumentieren" }
      ]
    },
    {
      id: "a_ergo", since: 2, track: "code", year: 2, title: "Softwareergonomie",
      desc: "Software, die sich gut bedienen lässt – auf jedem Gerät.",
      prereqs: ["a_ui1"],
      reqs: [
        { k: "criteria", lp: "DSM-10", lj: 2, wo: "Schule", wann: "BS 2. Klasse", wer: "", t: "Kriterien der Softwareergonomie kennen und erklären (z. B. Aufgabenangemessenheit, Selbstbeschreibungsfähigkeit, Fehlertoleranz)" },
        { k: "design", lp: "ITL-14", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Software nach ergonomischen Gesichtspunkten gestalten" },
        { k: "port", lp: "ITL-15", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Anwendungssoftware in verschiedene Benutzeroberflächen portieren (z. B. Desktop, Web, Mobil)" }
      ]
    },

    /* ── Daten & Datenbanken ── */
    {
      id: "b_dbschool", since: 2, track: "data", year: 2, title: "DB-Modelle & Abfragesprache",
      desc: "Datenbankmodelle verstehen, selbst erstellen und die Abfragesprache genau kennen.",
      prereqs: ["b_model1"],
      reqs: [
        { k: "models", lp: "INF-4", lj: 2, wo: "Schule", wann: "BS 1.–2. Klasse", wer: "", t: "Den Aufbau von Datenbankmodellen erklären und präsentieren (z. B. relational, dokumentenorientiert)" },
        { k: "create", lp: "ITL-8", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Datenbankmodelle erstellen, präsentieren und das Ergebnis argumentieren" },
        { k: "syntax", lp: "INF-5", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Syntax und Semantik einer Datenbankabfragesprache beschreiben" }
      ]
    },
    {
      id: "b_struct", since: 2, track: "data", year: 2, title: "Datenbanken aufsetzen",
      desc: "Vom Datenmodell zur laufenden Datenbank – inklusive DBMS-Wahl und Migration.",
      prereqs: ["b_dbschool"],
      reqs: [
        { k: "create", lp: "ITL-7", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Datenbankstrukturen für Anwendungssoftware anlegen, die Installation dokumentieren sowie Fehleranalysen und Fehlerbehebungen durchführen" },
        { k: "process", lp: "AO-6.3", lj: 2, wo: "Labor", wann: "", wer: "", t: "Die Prozessschritte zum Umsetzen von Datenmodellen in eine Datenbank kennen: Datenbankmanagementsystem auswählen, physisches Modell, Performance- und Stresstests, Datensicherheit, Datenmigration" }
      ]
    },
    {
      id: "b_import", since: 2, track: "data", year: 2, title: "Datenimport & -export",
      desc: "Daten zwischen Applikationen bewegen – prüfen, umwandeln, weiterverarbeiten.",
      prereqs: ["b_sql", "c_formats"],
      reqs: [
        { k: "formats", lp: "DSM-9", lj: 2, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Daten in unterschiedlichen Datenformaten erkennen und den entsprechenden Applikationen zuordnen" },
        { k: "exchange", lp: "ITL-13", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Daten unterschiedlichen Applikationen zuordnen und zwischen diesen austauschen" },
        { k: "io", lp: "ITL-10", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Daten importieren, exportieren, überprüfen und weiterverarbeiten (z. B. CSV, JSON, Excel)" }
      ]
    },
    {
      id: "b_stored", since: 2, track: "data", year: 3, title: "Stored Procedures",
      desc: "Logik direkt in der Datenbank: Prozeduren mit Parametern und Fehlerbehandlung.",
      prereqs: ["b_expert"],
      reqs: [
        { k: "create", lp: "ITL-11", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Stored Procedures erstellen (mit Parametern, Rückgabewerten und Fehlerbehandlung)" }
      ]
    },
    {
      id: "b_tx", since: 2, track: "data", year: 3, title: "DB-Zugriff & Transaktionen",
      desc: "Die passende Zugriffstechnologie wählen und Datenbankzugriffe transaktionssicher programmieren.",
      prereqs: ["b_access", "b_struct"],
      reqs: [
        { k: "methods", lp: "INF-10", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Datenbankzugriffsmethoden kennen und einsatzbezogen auswählen (z. B. ADO.NET, ORM, Stored Procedures)" },
        { k: "code", lp: "ITL-16", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Programmiertechnisch auf Datenbanken zugreifen" },
        { k: "frameworks", lp: "ITL-9", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Datenbankabfragen mit vorhandenen Frameworks programmieren (z. B. Entity Framework, Dapper)" },
        { k: "process", lp: "AO-6.5", lj: 3, wo: "Labor", wann: "", wer: "", t: "Die Prozessschritte beim Entwickeln von Datenbankzugriffen kennen: Zugriffschnittstelle, Zugriffstechnologie, Transaktionskonzept, Testreihen, Benutzer*innenabnahmetest" }
      ]
    },

    /* ── Architektur & Qualität ── */
    {
      id: "d_green", since: 2, track: "arch", year: 2, title: "Nachhaltige Software",
      desc: "Ressourcenschonend und langlebig entwickeln.",
      prereqs: ["d_principles", "i_green"],
      reqs: [
        { k: "sustain", lp: "DSM-11", lj: 2, wo: "Schule", wann: "BS 2. Klasse", wer: "", t: "Anforderungen an eine nachhaltige Softwareentwicklung kennen und beschreiben (z. B. Energieeffizienz, Wartbarkeit, Langlebigkeit)" }
      ]
    },
    {
      id: "d_trends", since: 2, track: "arch", year: 2, title: "Trends recherchieren",
      desc: "Am Ball bleiben: neue Produkte und Technologien gezielt recherchieren.",
      prereqs: ["i_hw"],
      reqs: [
        { k: "research", lp: "AO-3.5", lj: 2, wo: "Labor", wann: "", wer: "", t: "Sich durch Recherchen über neue Produkttrends informieren (z. B. Internet, Fachliteratur, Messebesuche)" }
      ]
    },
    {
      id: "d_trendlab", since: 2, elective: true, track: "arch", year: 3, title: "Trend-Lab",
      desc: "Freigegenstand „Aktuelle Trends und Entwicklungen“: Trends diskutieren und eigene Anwendungsfälle umsetzen.",
      prereqs: ["d_trends"],
      reqs: [
        { k: "discuss", lp: "ATE-1", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Aktuelle Trends und Entwicklungen der Informationstechnologie recherchieren und diskutieren" },
        { k: "usecase", lp: "ATE-2", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Anwendungsfälle zu einem Trend entwickeln, umsetzen und weiterentwickeln" },
        { k: "train", lp: "ATE-3", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Kunden zu einer neuen Technologie einschulen und Fachgespräche führen" }
      ]
    },

    /* ── Testing ── */
    {
      id: "e_types", since: 2, track: "test", year: 3, title: "Testarten & -methoden",
      desc: "Welcher Test wofür? Testarten zuordnen und Testkonzepte selbst entwickeln.",
      prereqs: ["e_concept"],
      reqs: [
        { k: "types", lp: "INF-11", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Testarten und Testmethoden beschreiben und Anwendungsfällen sowie Entwicklungsstadien zuordnen" },
        { k: "concept", lp: "ITL-17", lj: 3, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Testkonzepte entwickeln, Software anforderungsgemäß testen sowie die Ergebnisse beurteilen und Maßnahmen ableiten" }
      ]
    },

    /* ── Prozesse & Deployment ── */
    {
      id: "f_installer", since: 2, track: "ops", year: 2, title: "Installationsroutinen",
      desc: "Software so ausliefern, dass sie sich zuverlässig installieren lässt.",
      prereqs: ["f_deliver", "i_devenv"],
      reqs: [
        { k: "provide", lp: "ITL-18", lj: 2, wo: "Schule", wann: "BS 2.–4. Klasse", wer: "", t: "Installationsroutinen bereitstellen (z. B. Setup-Paket, Installationsskript, Container-Image)" }
      ]
    },

    /* ── Anforderungen & Kund*innen ── */
    {
      id: "g_service", since: 2, track: "biz", year: 2, title: "Kundenorientierung & Reklamationen",
      desc: "Kund*innen gut beraten – auch dann, wenn etwas schiefgelaufen ist.",
      prereqs: ["g_cust1"],
      reqs: [
        { k: "talk", lp: "AO-8.1", lj: 2, wo: "Team", wann: "", wer: "", t: "Kund*innengerechtes Verhalten und kund*innengerechte Kommunikation inkl. Ablauf und Gestaltung des Beratungsgespräches kennen" },
        { k: "complaints", lp: "AO-2.3", lj: 2, wo: "Team", wann: "", wer: "", t: "Das richtige Verhalten bei Reklamationen kennen und Reklamationsfälle bearbeiten" },
        { k: "focus", lp: "AO-4.6", lj: 2, wo: "Team", wann: "", wer: "", t: "Die Bedürfnisse der Kund*innen unter Berücksichtigung der Sicherheit ins Zentrum der eigenen Tätigkeiten stellen" }
      ]
    },
    {
      id: "g_concept", since: 2, track: "biz", year: 3, title: "Anforderungen & UI-Konzepte",
      desc: "Anforderungen analysieren, Oberflächen konzipieren und Abnahmekriterien festlegen – barrierefrei und für alle Endgeräte.",
      prereqs: ["g_re2", "a_ergo"],
      reqs: [
        { k: "analysis", lp: "INF-9", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Anforderungsanalysen und Konzepte für Programme und Benutzeroberflächen erstellen und dokumentieren" },
        { k: "access", lp: "AO-5.4", lj: 3, wo: "Team", wann: "", wer: "", t: "Systemanforderungen unter Berücksichtigung unterschiedlicher Endgeräte, Benutzer*innenfreundlichkeit und Barrierefreiheit erarbeiten" },
        { k: "accept", lp: "AO-5.4", lj: 3, wo: "Team", wann: "", wer: "", t: "Geeignete Abnahmekriterien für die Systemanforderungen der Kund*innen definieren" }
      ]
    },

    /* ── Projekt & Organisation ── */
    {
      id: "h_company", since: 2, track: "org", year: 1, title: "Mein Lehrbetrieb",
      desc: "Wie der Lehrbetrieb aufgebaut ist, was er anbietet und für wen.",
      prereqs: [],
      reqs: [
        { k: "form", lp: "AO-1.1", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Die Betriebs- und Rechtsform des Lehrbetriebes kennen" },
        { k: "orga", lp: "AO-1.2", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Den organisatorischen Aufbau sowie die Aufgaben und Zuständigkeiten der einzelnen Betriebsbereiche kennen" },
        { k: "offer", lp: "AO-1.3", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Die Aufgaben, die Branchenstellung und das Angebot des Lehrbetriebes kennen" },
        { k: "market", lp: "AO-1.3b", lj: 1, wo: "Team", wann: "", wer: "", t: "Die Marktposition und den Kund*innenkreis des Lehrbetriebes kennen" }
      ]
    },
    {
      id: "h_rights", since: 2, track: "org", year: 1, title: "Rechte & Pflichten in der Lehre",
      desc: "Lehrvertrag, Jugendschutz, Arbeitsrecht – und wo man sich Unterstützung holt.",
      prereqs: [],
      reqs: [
        { k: "contract", lp: "AO-1.11", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Die sich aus dem Lehrvertrag ergebenden Verpflichtungen kennen (§§ 9 und 10 BAG)" },
        { k: "laws", lp: "AO-1.12", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Grundkenntnisse der arbeitsrechtlichen Gesetze KJBG (samt KJBG-VO), ASchG und GlBG" },
        { k: "dual", lp: "PB-1", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Die schul-, arbeits- und sozialrechtlichen Bestimmungen des dualen Ausbildungssystems recherchieren und deren Umsetzung beschreiben" },
        { k: "voice", lp: "PB-2", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Die Mitbestimmungsmöglichkeiten in Interessenvertretungen kennen und zur Artikulation eigener Interessen nutzen (z. B. Jugendvertrauensrat, AK, Gewerkschaft)" }
      ]
    },
    {
      id: "h_goals", since: 2, track: "org", year: 1, title: "Ausbildungsziele & Weiterbildung",
      desc: "Wohin die Ausbildung führt – und wie es danach weitergehen kann.",
      prereqs: [],
      reqs: [
        { k: "goals", lp: "AO-1.7", lj: 1, wo: "Labor", wann: "1. Semester", wer: "", t: "Inhalt und Ziel der Ausbildung sowie wesentliche einschlägige Weiterbildungsmöglichkeiten kennen" },
        { k: "plan", lp: "PB-3", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Persönliche und berufliche Ziele setzen, erworbene Fähigkeiten reflektieren und passende Fort- und Weiterbildungsangebote recherchieren" }
      ]
    },
    {
      id: "h_userdoc", since: 2, track: "org", year: 3, title: "Benutzerdokumentation",
      desc: "Hilfe, die wirklich hilft: FAQ, Handbuch und kontextsensitive Hilfe.",
      prereqs: ["h_doc1", "k_text"],
      reqs: [
        { k: "know", lp: "AO-5.15", lj: 3, wo: "Labor", wann: "", wer: "", t: "Technische Dokumentationen und Hilfestellungen für Benutzer*innen (FAQ, Handbücher, kontextsensitive Hilfe) und deren Anforderungen (kurz, prägnant, verständlich) kennen" },
        { k: "write", lp: "AO-5.16", lj: 3, wo: "Team", wann: "", wer: "", t: "Technische Dokumentationen und Hilfestellungen für Benutzer*innen erstellen" }
      ]
    },
    {
      id: "h_pmconcept", since: 2, track: "org", year: 3, title: "Projektmanagement: agil & klassisch",
      desc: "Von der Projektidee bis zur Aufgabenverteilung im Team – agil oder klassisch.",
      prereqs: ["h_pm1", "f_models"],
      reqs: [
        { k: "agile", lp: "DSM-12", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Eine agile Methode des Projektmanagements beschreiben und Unterschiede zum klassischen Projektmanagement aufzeigen" },
        { k: "idea", lp: "DSM-13", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Eine Projektidee entwickeln, die Projektziele formulieren und die zur Realisierung erforderlichen Schritte aufzeigen" },
        { k: "team", lp: "DSM-14", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Ein Projektteam zusammenstellen, Teilaufgaben für ein Projekt festlegen und auf die Projektmitglieder verteilen" },
        { k: "work", lp: "AO-7.7", lj: 3, wo: "Team", wann: "", wer: "", t: "An Projekten mitarbeiten: eigene Zeit- und Ressourcenplanung, Teilaufträge übernehmen, Lösungen präsentieren, Teilprojektberichte erstellen" }
      ]
    },
    {
      id: "h_practicum", since: 2, track: "org", year: 4, title: "Projektpraktikum",
      desc: "Ein Projekt von A bis Z durchziehen – mit Qualitätssicherung, Englisch-Anteil und Abschlusspräsentation.",
      prereqs: ["h_pmconcept", "h_doc2", "k_en2"],
      reqs: [
        { k: "run", lp: "PP-1", lj: 4, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Projektschritte unter Einbeziehung von Maßnahmen zur Qualitätssicherung umsetzen, bedarfsbezogen anpassen und den Informationsfluss zwischen den Projektmitgliedern steuern" },
        { k: "english", lp: "PP-2", lj: 4, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Teile eines Projektes in der berufsbezogenen Fremdsprache (Englisch) entwickeln und erläutern" },
        { k: "review", lp: "PP-3", lj: 4, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Durchführung und Ergebnisse eines Projektes dokumentieren, reflektieren, evaluieren, präsentieren und Verbesserungsvorschläge aufzeigen" },
        { k: "tasks", lp: "ITL-19", lj: 4, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Projektspezifische Arbeitsaufträge durchführen" },
        { k: "lead", lp: "AO-7.8", lj: 4, wo: "Team", wann: "", wer: "", t: "Projekte durchführen: Zeit- und Ressourcenplanung erstellen, Teilaufträge erteilen, Lösungen präsentieren und Projektberichte erstellen" }
      ]
    },

    /* ── Sprache & Kommunikation ── */
    {
      id: "k_social", since: 2, track: "comm", year: 1, title: "Schlüsselkompetenzen",
      desc: "Methodisch, sozial und persönlich stark: was im Berufsalltag zählt.",
      prereqs: [],
      reqs: [
        { k: "method", lp: "AO-4.1", lj: 1, wo: "Labor", wann: "", wer: "", t: "Methodenkompetenz: Lösungsstrategien entwickeln, Informationen selbstständig beschaffen, auswählen und strukturieren, Entscheidungen treffen" },
        { k: "social", lp: "AO-4.2", lj: 1, wo: "Labor", wann: "", wer: "", t: "Soziale Kompetenz: in Teams arbeiten (und später Mitarbeiter*innen führen)" },
        { k: "personal", lp: "AO-4.3", lj: 1, wo: "Labor", wann: "", wer: "", t: "Personale Kompetenz: Selbstvertrauen und Selbstbewusstsein, Bereitschaft zur Weiterbildung, Bedürfnisse und Interessen artikulieren" },
        { k: "principles", lp: "AO-4.5", lj: 1, wo: "Labor", wann: "", wer: "", t: "Arbeitsgrundsätze leben: Sorgfalt, Zuverlässigkeit, Verantwortungsbewusstsein, Pünktlichkeit" }
      ]
    },
    {
      id: "k_talk", since: 2, track: "comm", year: 1, title: "Gesprächsführung",
      desc: "Zuhören, nachfragen, passend auftreten – mit Kolleg*innen, Vorgesetzten und Kund*innen.",
      prereqs: [],
      reqs: [
        { k: "listen", lp: "DK-1", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Aktiv zuhören, verbale und nonverbale Signale deuten und situationsadäquate Reaktionen ableiten" },
        { k: "clarify", lp: "DK-2", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Mögliche Ursachen für Missverständnisse erkennen, vermeiden und durch Nachfragen klären" },
        { k: "manners", lp: "DK-4", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Eigene Umgangsformen reflektieren und geeignete Umgangsformen für berufliche Anlässe einsetzen" },
        { k: "target", lp: "AO-4.4", lj: 1, wo: "Labor", wann: "", wer: "", t: "Mit Kund*innen, Vorgesetzten, Kolleg*innen und anderen Personengruppen zielgruppengerecht kommunizieren" }
      ]
    },
    {
      id: "k_text", since: 2, track: "comm", year: 1, title: "Texte lesen & schreiben",
      desc: "Fachtexte verstehen und eigene Texte klar, korrekt und zielgruppengerecht verfassen.",
      prereqs: [],
      reqs: [
        { k: "read", lp: "DK-8", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Fach- und Sachtexten Informationen zielgerichtet entnehmen und Lösungskonzepte für berufliche Problemstellungen entwickeln" },
        { k: "words", lp: "DK-9", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Unbekannte Wörter aus dem Kontext erschließen und den Fachwortschatz erweitern und festigen" },
        { k: "notes", lp: "DK-10", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Informationen notieren, gliedern und zielgruppenspezifisch aufbereiten" },
        { k: "write", lp: "DK-11", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Berufsbezogene Texte strukturiert, sachlich, formal und sprachlich richtig verfassen und geeignete Medien zu deren Verbreitung auswählen" },
        { k: "revise", lp: "DK-12", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Texte inhaltlich und sprachlich überarbeiten" }
      ]
    },
    {
      id: "k_present", since: 2, track: "comm", year: 2, title: "Präsentieren & Argumentieren",
      desc: "Fachlich überzeugen: präsentieren, argumentieren, Feedback geben und nehmen.",
      prereqs: ["k_talk"],
      reqs: [
        { k: "present", lp: "DK-6", lj: 2, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Präsentationstechniken kennen und berufsspezifische Inhalte strukturieren, zielgruppenspezifisch formulieren und präsentieren" },
        { k: "expert", lp: "DK-5", lj: 2, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Berufsspezifische Inhalte unter Verwendung der Fachsprache erklären und Fachgespräche zielgruppengerecht führen" },
        { k: "conflict", lp: "DK-3", lj: 2, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "In Konfliktsituationen sprachlich angemessen kommunizieren, fachlich argumentieren sowie kooperativ und wertschätzend agieren" },
        { k: "feedback", lp: "DK-7", lj: 2, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Sich in ein Team einbringen, konstruktives Feedback geben sowie mit Feedback umgehen" }
      ]
    },
    {
      id: "k_en1", since: 2, track: "comm", year: 1, title: "Englisch für die IT (A2)",
      desc: "IT-Fachbegriffe auf Englisch verstehen und verwenden, einfache Mails und eine Bewerbung schreiben.",
      prereqs: [],
      reqs: [
        { k: "terms", lp: "AO-3.1", lj: 1, wo: "Labor", wann: "", wer: "", t: "Englische Fachausdrücke anwenden" },
        { k: "listen", lp: "BF-1", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Häufig verwendete englische Fachbegriffe zu Computer-Systemen, Datenbanken und Programmiertechnik verstehen" },
        { k: "speak", lp: "BF-2", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Englische Fachbegriffe zu Computer-Systemen, Datenbanken und Programmiertechnik verwenden und Informationen dazu einfach austauschen" },
        { k: "mails", lp: "BF-3", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Kurze einfache Notizen, Mitteilungen und Mails auf Englisch schreiben" },
        { k: "cv", lp: "BF-4", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Einen Lebenslauf und Bewerbungen auf Englisch schreiben" }
      ]
    },
    {
      id: "k_en2", since: 2, track: "comm", year: 3, title: "Englisch im Fachgespräch (B1)",
      desc: "Englische Dokumentationen nutzen, über Technik sprechen und an Kund*innengesprächen teilnehmen.",
      prereqs: ["k_en1"],
      reqs: [
        { k: "docs", lp: "AO-3.2", lj: 3, wo: "Labor", wann: "", wer: "", t: "Technische Unterlagen auch in englischer Sprache lesen und anwenden (z. B. API-Dokumentation, Fehlermeldungen)" },
        { k: "read", lp: "BF-5", lj: 3, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Englischen berufsbezogenen Fach- und Sachtexten Informationen entnehmen und Handlungen daraus ableiten" },
        { k: "listen", lp: "BF-9", lj: 3, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Englischen Hörtexten und Dialogen über Computer-Systeme, Datenbanken und Programmiertechnik die Hauptpunkte entnehmen" },
        { k: "speak", lp: "BF-6", lj: 3, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Sich einfach und zusammenhängend auf Englisch zu Computer-Systemen, Datenbanken und Programmiertechnik äußern" },
        { k: "customers", lp: "BF-7", lj: 3, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Initiativ an englischsprachigen Kundinnen- und Kundengesprächen teilnehmen" },
        { k: "letters", lp: "BF-8", lj: 3, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Einfache berufsspezifische Korrespondenz auf Englisch schreiben" },
        { k: "work", lp: "AO-4.4", lj: 3, wo: "Team", wann: "", wer: "", t: "Englisch auf branchen- und betriebsüblichem Niveau für Alltags- und Fachgespräche beherrschen" }
      ]
    },

    /* ── Wirtschaft & Gesellschaft ── */
    {
      id: "w_money", since: 2, track: "econ", year: 1, title: "Private Finanzen",
      desc: "Lehrlingsentschädigung, Steuerausgleich, Konto & Sparen – das eigene Geld im Griff.",
      prereqs: [],
      reqs: [
        { k: "payslip", lp: "AW-1", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Die eigene Lohn- bzw. Gehaltsabrechnung rechtlich und rechnerisch kontrollieren und bei Abweichungen geeignete Maßnahmen setzen" },
        { k: "tax", lp: "AW-2", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Die Arbeitnehmerveranlagung online durchführen" },
        { k: "budget", lp: "AW-3", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Einnahmen und Ausgaben aufzeichnen, das eigene Konsumverhalten reflektieren und finanzielle Entscheidungen begründen" },
        { k: "bank", lp: "AW-4", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Bankdienstleistungen im Zahlungsverkehr unter Berücksichtigung der Konditionen und der Datensicherheit nutzen" },
        { k: "save", lp: "AW-5", lj: 1, wo: "Schule", wann: "BS 1.–4. Klasse", wer: "", t: "Spar- und Finanzierungsformen recherchieren, vergleichen und begründet auswählen" }
      ]
    },
    {
      id: "w_society", since: 2, track: "econ", year: 1, title: "Leben in der Gesellschaft",
      desc: "Vorurteile erkennen, Medien kritisch nutzen und Verantwortung übernehmen – online wie offline.",
      prereqs: [],
      reqs: [
        { k: "discrimination", lp: "PB-4", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Diskriminierungen erkennen, Vorurteile reflektieren und persönliche Strategien zu deren Vermeidung entwickeln" },
        { k: "media", lp: "PB-5", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Inhalt und Wirkung von Medien kritisch analysieren, den Wahrheitsgehalt bewerten und verantwortungsvoll mit Informationen umgehen" },
        { k: "social", lp: "AO-1.5", lj: 1, wo: "Labor", wann: "", wer: "", t: "Verantwortungsbewusst mit sozialen Netzwerken und neuen digitalen Medien umgehen" },
        { k: "generations", lp: "PB-6", lj: 1, wo: "Schule", wann: "BS 1. Klasse", wer: "", t: "Den Generationenvertrag erklären und die Auswirkungen auf die eigene Person sowie die Gesellschaft darlegen" }
      ]
    },
    {
      id: "w_contracts", since: 2, track: "econ", year: 2, title: "Verträge & Versicherungen",
      desc: "Angebote vergleichen, Verträge abschließen und wissen, was zu tun ist, wenn etwas schiefgeht.",
      prereqs: ["w_money"],
      reqs: [
        { k: "compare", lp: "AW-6", lj: 2, wo: "Schule", wann: "BS 1.–3. Klasse", wer: "", t: "Preise, Tarife und Konditionen für Anschaffungen vergleichen und das Preis-Leistungsverhältnis beurteilen" },
        { k: "sign", lp: "AW-7", lj: 2, wo: "Schule", wann: "BS 1.–3. Klasse", wer: "", t: "Verträge unter Berücksichtigung der rechtlichen Grundlagen abschließen und die daraus resultierenden Konsequenzen abschätzen" },
        { k: "consumer", lp: "AW-8", lj: 2, wo: "Schule", wann: "BS 1.–3. Klasse", wer: "", t: "Bei vertraglichen Unregelmäßigkeiten angemessen agieren und Konsumentenschutzeinrichtungen nutzen" },
        { k: "insurance", lp: "AW-9", lj: 2, wo: "Schule", wann: "BS 1.–3. Klasse", wer: "", t: "Den eigenen Versicherungsbedarf abschätzen, das Kosten-Nutzenverhältnis beurteilen und eine Schadensmeldung durchführen" }
      ]
    },
    {
      id: "w_business", since: 2, track: "econ", year: 3, title: "Unternehmerisches Denken",
      desc: "Gründung, Belege, Jahresabschluss und Kalkulation – wie ein IT-Unternehmen wirtschaftet.",
      prereqs: ["w_contracts", "h_company"],
      reqs: [
        { k: "founding", lp: "AW-10", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Die erforderlichen Schritte einer Unternehmensgründung aufzeigen und die Umsetzung im Rahmen eines Projektes präsentieren" },
        { k: "receipts", lp: "AW-11", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Anhand konkreter Belege betriebliche Abläufe erkennen, beurteilen und für die buchhalterische Bearbeitung vorbereiten" },
        { k: "balance", lp: "AW-12", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Einen branchenspezifischen Jahresabschluss lesen und daraus Schlüsse ziehen" },
        { k: "pricing", lp: "AW-13", lj: 3, wo: "Schule", wann: "BS 3.–4. Klasse", wer: "", t: "Eine branchenspezifische Preiskalkulation erstellen und argumentieren (z. B. Stundensatz für Softwareentwicklung)" },
        { k: "commerce", lp: "AO-2.1", lj: 3, wo: "Labor", wann: "", wer: "", t: "Die berufsspezifischen kaufmännischen Grundlagen kennen: Kalkulation, Anbot, Lieferung, Rechnung, rechtliche Bestimmungen und Zahlungsverkehr" }
      ]
    },
    {
      id: "w_democracy", since: 2, track: "econ", year: 3, title: "Demokratie & Mitbestimmung",
      desc: "Wie Österreich und die EU funktionieren – und wie man sich einbringt.",
      prereqs: ["w_society"],
      reqs: [
        { k: "democracy", lp: "PB-7", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Zentrale Kriterien von Demokratie kennen und im Vergleich zu anderen Regierungsformen darstellen" },
        { k: "rights", lp: "PB-8", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Die Bedeutung der Grund- und Menschenrechte kennen, ihre Inhalte interpretieren und Konsequenzen für das persönliche Verhalten ableiten" },
        { k: "system", lp: "PB-9", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Politische Strukturen und Prozesse in Österreich und der EU darlegen sowie Möglichkeiten der aktiven Teilnahme aufzeigen" },
        { k: "public", lp: "PB-10", lj: 3, wo: "Schule", wann: "BS 3. Klasse", wer: "", t: "Leistungen der öffentlichen Hand recherchieren und ihre Bedeutung für das Gemeinwohl präsentieren" }
      ]
    },
    {
      id: "w_startup", since: 2, elective: true, track: "econ", year: 3, title: "Entrepreneurship & Innovation",
      desc: "Freigegenstand: von der eigenen Idee bis zum Geschäftsmodell.",
      prereqs: ["w_contracts"],
      reqs: [
        { k: "ideas", lp: "EI-1", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Neue Ideen mit Hilfe moderner Entrepreneurship-Techniken generieren" },
        { k: "creative", lp: "EI-2", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Eigene Ideen mit Hilfe von Kreativitätstechniken entwickeln bzw. weiterführen" },
        { k: "pitch", lp: "EI-3", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Eigene Ideen einem kritischen Publikum mit verschiedenen Präsentationstechniken vorstellen (Pitch)" },
        { k: "decide", lp: "EI-4", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Mit Methoden zur Entscheidungsfindung Ideen verwerfen, verändern oder weiterentwickeln" },
        { k: "form", lp: "EI-5", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Eine geeignete Unternehmensform für die eigene Idee auswählen" },
        { k: "marketing", lp: "EI-6", lj: 3, wo: "Schule", wann: "Freigegenstand", wer: "", t: "Grundlegende Vermarktungs- und Werbestrategien für die eigene Idee auswählen und anwenden" }
      ]
    },
    {
      id: "w_economy", since: 2, track: "econ", year: 4, title: "Volkswirtschaft & Europa",
      desc: "Konjunktur, Wirtschaftspolitik und die Chancen des europäischen Arbeitsmarkts.",
      prereqs: ["w_business"],
      reqs: [
        { k: "consumption", lp: "AW-14", lj: 4, wo: "Schule", wann: "BS 4. Klasse", wer: "", t: "Volkswirtschaftliche Auswirkungen des eigenen Konsumverhaltens analysieren und darstellen" },
        { k: "policy", lp: "AW-15", lj: 4, wo: "Schule", wann: "BS 4. Klasse", wer: "", t: "Anhand von Medienberichten grundlegende Mechanismen der Volkswirtschaft und Wirtschaftspolitik erklären" },
        { k: "eu", lp: "AW-16", lj: 4, wo: "Schule", wann: "BS 4. Klasse", wer: "", t: "Möglichkeiten des europäischen Wirtschaftsraums und des europäischen Arbeitsmarkts recherchieren und aufzeigen" }
      ]
    }
  ]
};
