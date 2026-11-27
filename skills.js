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
 * Nur die Anforderungen stammen aus dem Dokument. Gruppierung in Skills, Titel,
 * Beschreibungen, Bereiche und Abhängigkeiten sind redaktionell ergänzt.
 *
 * Die IDs der Anforderungen werden aus Skill-ID + explizitem Schlüssel "k" gebildet
 * (z. B. "a_lang.overview"), damit gespeicherter Fortschritt stabil bleibt.
 */
window.SKILL_DATA = {
  title: "Skilltree Applikationsentwicklung",
  tracks: [
    { id: "code", name: "Programmierung", icon: "</>", color: "#5b9dff" },
    { id: "lap", name: "LAP", icon: "★", color: "#ffd700" },
    { id: "data", name: "Daten & Datenbanken", icon: "DB", color: "#33c3a4" },
    { id: "api", name: "Schnittstellen & Netzwerk", icon: "⇄", color: "#a77bff" },
    { id: "arch", name: "Architektur & Qualität", icon: "◇", color: "#ff8f5a" },
    { id: "test", name: "Testing", icon: "✓", color: "#ffcb47" },
    { id: "ops", name: "Prozesse & Deployment", icon: "⚙", color: "#4fd1e8" },
    { id: "biz", name: "Anforderungen & Kund*innen", icon: "☺", color: "#ff6fa8" },
    { id: "org", name: "Projekt & Organisation", icon: "▤", color: "#9fd356" }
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
      prereqs: [],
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
      prereqs: ["a_ui1"],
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
      prereqs: ["b_expert", "b_model2"],
      reqs: [
        { k: "y3", src: 74, lj: 3, wo: "Team", wann: "", wer: "", t: "Wesentliche Aufgaben in der Programmierung/Entwicklung von Datenbanken entsprechend dem Datenmodell selbstständig übernehmen" },
        { k: "y4", src: 99, lj: 4, wo: "Team", wann: "", wer: "", t: "Wesentliche DB-Entwicklungsaufgaben selbstständig übernehmen (Vertiefung im 4. Lj)" }
      ]
    },
    {
      id: "c_net", track: "api", year: 3, title: "Verteilte Systeme",
      desc: "Programme für Netzwerke und vernetzte Systeme konzipieren und vorbereiten.",
      prereqs: ["c_rest", "a_web"],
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
      prereqs: ["a_multi"],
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
      prereqs: ["f_qs1"],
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
      prereqs: ["g_cust2"],
      reqs: [
        { k: "theory", src: 85, lj: 3, wo: "Labor", wann: "", wer: "", t: "Die Theorie der Lösungsberatung kennen (Sinn/Zweck)" },
        { k: "talk", src: 78, lj: 3, wo: "Team", wann: "", wer: "", t: "Gespräche mit Kund*innen bzw. Anwender*innen führen, beraten und einschulen" },
        { k: "consult", src: 79, lj: 3, wo: "Team", wann: "", wer: "", t: "Unterstützende Mitwirkung in der Beratung von Kund*innen" }
      ]
    },
    {
      id: "h_law", track: "org", year: 3, title: "Datenschutz in Projekten",
      desc: "Rechtliche Grundlagen in Projekten berücksichtigen.",
      prereqs: ["h_sys"],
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
      prereqs: ["h_doc1"],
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
      prereqs: ["a_indep"],
      reqs: [
        { k: "team", src: 100, lj: 4, wo: "Team", wann: "", wer: "", t: "Große Teile von Programmen selbstständig in unterschiedlichen Programmiersprachen implementieren und besonders auf Qualitätsstandards achten" }
      ]
    },
    {
      id: "e_manage", track: "test", year: 4, title: "Testmanagement",
      desc: "Alle Testphasen selbstständig durchführen und Maßnahmen ableiten.",
      prereqs: ["e_exec"],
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
      prereqs: ["g_re3"],
      reqs: [
        { k: "meetings", src: 94, lj: 4, wo: "Team", wann: "", wer: "", t: "Abstimmungsmeetings konzipieren und umsetzen" },
        { k: "requirements", src: 94, lj: 4, wo: "Team", wann: "", wer: "", t: "Umsetzungsmöglichkeiten und Systemanforderungen bewerten und festlegen: Ergonomie, Datensicherheit, Zugriffsregeln, Endgeräte, Zeitvorstellungen, Abnahme" }
      ]
    },
    {
      id: "h_biz", track: "org", year: 4, title: "Wirtschaft & Recht",
      desc: "Workshops zu Kosten, Recht und Projektmanagement.",
      prereqs: ["h_law", "h_pm2"],
      reqs: [
        { k: "costs", src: 91, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: betriebliche Kosten, deren Beeinflussbarkeit und Auswirkungen" },
        { k: "law", src: 92, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: Datenschutz, Lizenzen, E-Commerce, Gewährleistung/Garantie/Schadenersatz, Normen, Urheberrecht" },
        { k: "pm", src: 93, lj: 4, wo: "Labor", wann: "", wer: "", t: "Workshop: Kenntnis des Projektmanagements" }
      ]
    },
    {
      id: "l_repeat", track: "lap", year: 4, title: "LAP-Wiederholung",
      desc: "Alle LAP-relevanten Themen wiederholen.",
      prereqs: ["a_indep"],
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
      prereqs: ["a_pro", "l_trial"],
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
    }
  ]
};
