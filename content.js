/*
 * Zusatzinhalte zum Standard-Skilltree: Lernressourcen und Quizfragen je Skill.
 * Wird beim Laden mit skills.js zusammengeführt (Schlüssel = Skill-ID).
 * Im Editor (✏️) lassen sich beide pro Skill anpassen.
 *
 * Quiz: { q: Frage, options: [Antworten], answer: Index der richtigen Antwort }
 *       optional id: feste ID der Frage (schreibt tools/export-questions.js, wenn nötig)
 * (Die Antworten werden beim Anzeigen gemischt.)
 */
window.SKILL_EXTRAS = {
  resources: {
    a_lang: [
      { title: "Programmierparadigmen (Wikipedia)", url: "https://de.wikipedia.org/wiki/Programmierparadigma" },
      { title: "Java lernen (dev.java)", url: "https://dev.java/learn/" },
      { title: "Python-Tutorial", url: "https://docs.python.org/3/tutorial/" }
    ],
    a_types: [
      { title: "Integrierte Typen in C#", url: "https://learn.microsoft.com/de-de/dotnet/csharp/language-reference/builtin-types/built-in-types" }
    ],
    a_csharp: [
      { title: "C#-Dokumentation", url: "https://learn.microsoft.com/de-de/dotnet/csharp/" },
      { title: "Tour durch C#", url: "https://learn.microsoft.com/de-de/dotnet/csharp/tour-of-csharp/" }
    ],
    a_clean: [
      { title: "C#-Codekonventionen", url: "https://learn.microsoft.com/de-de/dotnet/csharp/fundamentals/coding-style/coding-conventions" },
      { title: "Clean Code (Wikipedia)", url: "https://de.wikipedia.org/wiki/Clean_Code" }
    ],
    b_sql: [
      { title: "SQL-Tutorial (W3Schools)", url: "https://www.w3schools.com/sql/" },
      { title: "T-SQL-Referenz", url: "https://learn.microsoft.com/de-de/sql/t-sql/language-reference" }
    ],
    b_model1: [
      { title: "Entity-Relationship-Modell", url: "https://de.wikipedia.org/wiki/Entity-Relationship-Modell" },
      { title: "Normalisierung", url: "https://de.wikipedia.org/wiki/Normalisierung_(Datenbank)" }
    ],
    b_access: [
      { title: "ADO.NET-Übersicht", url: "https://learn.microsoft.com/de-de/dotnet/framework/data/adonet/" }
    ],
    c_formats: [
      { title: "JSON", url: "https://www.json.org/json-de.html" },
      { title: "XML (Wikipedia)", url: "https://de.wikipedia.org/wiki/Extensible_Markup_Language" }
    ],
    c_api: [
      { title: "Programmierschnittstelle (Wikipedia)", url: "https://de.wikipedia.org/wiki/Programmierschnittstelle" }
    ],
    c_exchange: [
      { title: "HTTP (MDN)", url: "https://developer.mozilla.org/de/docs/Web/HTTP" },
      { title: "SOAP (Wikipedia)", url: "https://de.wikipedia.org/wiki/SOAP" }
    ],
    f_models: [
      { title: "Scrum Guide", url: "https://scrumguides.org/" },
      { title: "V-Modell (Wikipedia)", url: "https://de.wikipedia.org/wiki/V-Modell" }
    ],
    f_git: [
      { title: "Pro Git (Buch, deutsch)", url: "https://git-scm.com/book/de/v2" },
      { title: "Learn Git Branching", url: "https://learngitbranching.js.org/?locale=de_DE" }
    ],
    a_web: [
      { title: "ASP.NET Core MVC", url: "https://learn.microsoft.com/de-de/aspnet/core/mvc/overview" },
      { title: "Razor-Syntax", url: "https://learn.microsoft.com/de-de/aspnet/core/mvc/views/razor" }
    ],
    a_ux: [
      { title: "10 Usability-Heuristiken (NN/g)", url: "https://www.nngroup.com/articles/ten-usability-heuristics/" }
    ],
    b_expert: [
      { title: "DML-Trigger", url: "https://learn.microsoft.com/de-de/sql/relational-databases/triggers/dml-triggers" },
      { title: "Gespeicherte Prozeduren", url: "https://learn.microsoft.com/de-de/sql/relational-databases/stored-procedures/stored-procedures-database-engine" },
      { title: "Temporale Tabellen (Historisierung)", url: "https://learn.microsoft.com/de-de/sql/relational-databases/tables/temporal-tables" }
    ],
    b_perf: [
      { title: "Use The Index, Luke", url: "https://use-the-index-luke.com/de" },
      { title: "Always Encrypted", url: "https://learn.microsoft.com/de-de/sql/relational-databases/security/encryption/always-encrypted-database-engine" }
    ],
    b_orm: [
      { title: "Entity Framework Core", url: "https://learn.microsoft.com/de-de/ef/core/" }
    ],
    c_rest: [
      { title: "ASP.NET Core Web API", url: "https://learn.microsoft.com/de-de/aspnet/core/web-api/" },
      { title: "REST (Wikipedia)", url: "https://de.wikipedia.org/wiki/Representational_State_Transfer" }
    ],
    c_net: [
      { title: "Lastverteilung", url: "https://de.wikipedia.org/wiki/Lastverteilung_(Informatik)" },
      { title: "HTTP-Cookies (MDN)", url: "https://developer.mozilla.org/de/docs/Web/HTTP/Cookies" },
      { title: "Sitzungs- und Zustandsverwaltung", url: "https://learn.microsoft.com/de-de/aspnet/core/fundamentals/app-state" }
    ],
    d_principles: [
      { title: "SOLID-Prinzipien", url: "https://de.wikipedia.org/wiki/Prinzipien_objektorientierten_Designs" },
      { title: "Design Patterns (Refactoring.Guru)", url: "https://refactoring.guru/de/design-patterns" }
    ],
    d_arch1: [
      { title: "arc42 – Architekturdokumentation", url: "https://arc42.org/" }
    ],
    d_design: [
      { title: "Gängige Webanwendungsarchitekturen", url: "https://learn.microsoft.com/de-de/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures" }
    ],
    d_tech: [
      { title: "Thoughtworks Technology Radar", url: "https://www.thoughtworks.com/radar" }
    ],
    e_basics: [
      { title: "Testen in .NET", url: "https://learn.microsoft.com/de-de/dotnet/core/testing/" },
      { title: "The Practical Test Pyramid", url: "https://martinfowler.com/articles/practical-test-pyramid.html" }
    ],
    e_concept: [
      { title: "ISTQB", url: "https://www.istqb.org/" }
    ],
    e_tosca: [
      { title: "Tricentis Tosca", url: "https://www.tricentis.com/products/automate-continuous-testing-tosca" }
    ],
    f_deliver: [
      { title: "Continuous Delivery", url: "https://de.wikipedia.org/wiki/Continuous_Delivery" }
    ],
    f_rollout1: [
      { title: "Blue-Green Deployment", url: "https://martinfowler.com/bliki/BlueGreenDeployment.html" }
    ],
    f_qs2: [
      { title: "ISO 9001", url: "https://de.wikipedia.org/wiki/ISO_9001" }
    ],
    g_re1: [
      { title: "IREB – Requirements Engineering", url: "https://www.ireb.org/de" }
    ],
    g_re2: [
      { title: "User Stories (Atlassian)", url: "https://www.atlassian.com/de/agile/project-management/user-stories" }
    ],
    g_cust3: [
      { title: "Aktives Zuhören", url: "https://de.wikipedia.org/wiki/Aktives_Zuh%C3%B6ren" }
    ],
    h_law: [
      { title: "DSGVO (Gesetzestext)", url: "https://dsgvo-gesetz.de/" },
      { title: "Österreichische Datenschutzbehörde", url: "https://www.dsb.gv.at/" }
    ],
    h_doc2: [
      { title: "Diátaxis – Dokumentation strukturieren", url: "https://diataxis.fr/" },
      { title: "Markdown Guide", url: "https://www.markdownguide.org/" }
    ],
    h_pm1: [
      { title: "Projektmanagement (Wikipedia)", url: "https://de.wikipedia.org/wiki/Projektmanagement" }
    ],
    l_repeat: [
      { title: "Sortieralgorithmen visualisiert", url: "https://visualgo.net/en/sorting" },
      { title: "Big-O Cheat Sheet", url: "https://www.bigocheatsheet.com/" },
      { title: "Generics in C#", url: "https://learn.microsoft.com/de-de/dotnet/csharp/fundamentals/types/generics" },
      { title: "OSI-Modell", url: "https://de.wikipedia.org/wiki/OSI-Modell" }
    ],
    i_safety: [
      { title: "Ergonomie (Wikipedia)", url: "https://de.wikipedia.org/wiki/Ergonomie" },
      { title: "Erste Hilfe (Wikipedia)", url: "https://de.wikipedia.org/wiki/Erste_Hilfe" }
    ],
    i_hw: [
      { title: "Von-Neumann-Architektur", url: "https://de.wikipedia.org/wiki/Von-Neumann-Architektur" }
    ],
    i_green: [
      { title: "Green IT (Wikipedia)", url: "https://de.wikipedia.org/wiki/Green_IT" },
      { title: "Elektroschrott (Wikipedia)", url: "https://de.wikipedia.org/wiki/Elektroschrott" }
    ],
    i_net1: [
      { title: "Internetprotokollfamilie", url: "https://de.wikipedia.org/wiki/Internetprotokollfamilie" },
      { title: "Private IP-Adresse", url: "https://de.wikipedia.org/wiki/Private_IP-Adresse" }
    ],
    i_devenv: [
      { title: "Visual Studio installieren", url: "https://learn.microsoft.com/de-de/visualstudio/install/install-visual-studio" }
    ],
    i_virt: [
      { title: "Virtualisierung (Informatik)", url: "https://de.wikipedia.org/wiki/Virtualisierung_(Informatik)" },
      { title: "Docker: Get started", url: "https://docs.docker.com/get-started/" }
    ],
    i_server: [
      { title: "Client-Server-Modell", url: "https://de.wikipedia.org/wiki/Client-Server-Modell" }
    ],
    i_cloud: [
      { title: "Cloud-Computing (Wikipedia)", url: "https://de.wikipedia.org/wiki/Cloud-Computing" }
    ],
    s_privacy: [
      { title: "Datenschutz-Grundverordnung", url: "https://de.wikipedia.org/wiki/Datenschutz-Grundverordnung" },
      { title: "Österreichische Datenschutzbehörde", url: "https://www.dsb.gv.at/" },
      { title: "Choose a License", url: "https://choosealicense.com/" }
    ],
    s_rights: [
      { title: "GRANT (Transact-SQL)", url: "https://learn.microsoft.com/de-de/sql/t-sql/statements/grant-transact-sql" },
      { title: "Principle of least privilege", url: "https://en.wikipedia.org/wiki/Principle_of_least_privilege" }
    ],
    s_crypto: [
      { title: "Kryptographie (Wikipedia)", url: "https://de.wikipedia.org/wiki/Kryptographie" },
      { title: ".NET-Kryptografiemodell", url: "https://learn.microsoft.com/de-de/dotnet/standard/security/cryptography-model" }
    ],
    s_secure: [
      { title: "OWASP Top Ten", url: "https://owasp.org/www-project-top-ten/" },
      { title: "OWASP: SQL Injection Prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" }
    ],
    m_numsys: [
      { title: "Stellenwertsystem (Wikipedia)", url: "https://de.wikipedia.org/wiki/Stellenwertsystem" }
    ],
    m_bool: [
      { title: "Boolesche Algebra (Wikipedia)", url: "https://de.wikipedia.org/wiki/Boolesche_Algebra" }
    ],
    m_data: [
      { title: "Byte (Wikipedia)", url: "https://de.wikipedia.org/wiki/Byte" }
    ],
    m_tech: [
      { title: "Datenübertragungsrate", url: "https://de.wikipedia.org/wiki/Datenübertragungsrate" }
    ],
    m_project: [
      { title: "Methode des kritischen Pfades", url: "https://de.wikipedia.org/wiki/Methode_des_kritischen_Pfades" }
    ],
    m_plus: [
      { title: "Deskriptive Statistik", url: "https://de.wikipedia.org/wiki/Deskriptive_Statistik" }
    ],
    a_algo: [
      { title: "Nassi-Shneiderman-Diagramm", url: "https://de.wikipedia.org/wiki/Nassi-Shneiderman-Diagramm" },
      { title: "Programmablaufplan", url: "https://de.wikipedia.org/wiki/Programmablaufplan" }
    ],
    a_ergo: [
      { title: "Software-Ergonomie (Wikipedia)", url: "https://de.wikipedia.org/wiki/Software-Ergonomie" }
    ],
    b_dbschool: [
      { title: "Datenbankmodell (Wikipedia)", url: "https://de.wikipedia.org/wiki/Datenbankmodell" }
    ],
    b_struct: [
      { title: "Datenbankmanagementsystem", url: "https://de.wikipedia.org/wiki/Datenbankmanagementsystem" }
    ],
    b_import: [
      { title: "CSV (Dateiformat)", url: "https://de.wikipedia.org/wiki/CSV_(Dateiformat)" }
    ],
    b_stored: [
      { title: "Gespeicherte Prozedur erstellen (SQL Server)", url: "https://learn.microsoft.com/de-de/sql/relational-databases/stored-procedures/create-a-stored-procedure" }
    ],
    b_tx: [
      { title: "ACID (Wikipedia)", url: "https://de.wikipedia.org/wiki/ACID" },
      { title: "Entity Framework Core", url: "https://learn.microsoft.com/de-de/ef/core/" }
    ],
    d_green: [
      { title: "Green Software Foundation", url: "https://greensoftware.foundation/" }
    ],
    d_trends: [
      { title: "Hype-Zyklus (Wikipedia)", url: "https://de.wikipedia.org/wiki/Hype-Zyklus" }
    ],
    d_trendlab: [
      { title: "Proof of Concept (Wikipedia)", url: "https://de.wikipedia.org/wiki/Proof_of_Concept" }
    ],
    e_types: [
      { title: "Softwaretest (Wikipedia)", url: "https://de.wikipedia.org/wiki/Softwaretest" }
    ],
    f_installer: [
      { title: "MSIX-Übersicht", url: "https://learn.microsoft.com/de-de/windows/msix/overview" },
      { title: "Docker: Get started", url: "https://docs.docker.com/get-started/" }
    ],
    g_service: [
      { title: "Beschwerdemanagement (Wikipedia)", url: "https://de.wikipedia.org/wiki/Beschwerdemanagement" }
    ],
    g_concept: [
      { title: "WCAG – Web Content Accessibility Guidelines", url: "https://www.w3.org/WAI/standards-guidelines/wcag/" }
    ],
    h_company: [
      { title: "Rechtsform (Wikipedia)", url: "https://de.wikipedia.org/wiki/Rechtsform" }
    ],
    h_rights: [
      { title: "Berufsausbildungsgesetz (RIS)", url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10006276" },
      { title: "Arbeiterkammer", url: "https://www.arbeiterkammer.at/" }
    ],
    h_goals: [
      { title: "Ausbildungsleitfäden", url: "https://www.ausbildungsleitfaeden.at/" },
      { title: "Lehre mit Matura (Wikipedia)", url: "https://de.wikipedia.org/wiki/Lehre_mit_Matura" }
    ],
    h_userdoc: [
      { title: "Benutzerhandbuch (Wikipedia)", url: "https://de.wikipedia.org/wiki/Benutzerhandbuch" }
    ],
    h_pmconcept: [
      { title: "Scrum Guide", url: "https://scrumguides.org/" }
    ],
    h_practicum: [
      { title: "Lessons Learned (Wikipedia)", url: "https://de.wikipedia.org/wiki/Lessons_Learned" }
    ],
    k_talk: [
      { title: "Aktives Zuhören (Wikipedia)", url: "https://de.wikipedia.org/wiki/Aktives_Zuhören" }
    ],
    k_text: [
      { title: "Duden", url: "https://www.duden.de/" }
    ],
    k_en1: [
      { title: "Cambridge Dictionary", url: "https://dictionary.cambridge.org/" }
    ],
    k_en2: [
      { title: "British Council – LearnEnglish", url: "https://learnenglish.britishcouncil.org/" }
    ],
    w_money: [
      { title: "FinanzOnline", url: "https://finanzonline.bmf.gv.at/" }
    ],
    w_society: [
      { title: "Saferinternet.at", url: "https://www.saferinternet.at/" }
    ],
    w_contracts: [
      { title: "Konsumentenfragen.at", url: "https://www.konsumentenfragen.at/" }
    ],
    w_business: [
      { title: "Gründerservice der WKO", url: "https://www.gruenderservice.at/" }
    ],
    w_democracy: [
      { title: "Österreichisches Parlament", url: "https://www.parlament.gv.at/" },
      { title: "Europäische Union", url: "https://european-union.europa.eu/" }
    ],
    w_startup: [
      { title: "Minimum Viable Product", url: "https://de.wikipedia.org/wiki/Minimum_Viable_Product" }
    ],
    w_economy: [
      { title: "Oesterreichische Nationalbank", url: "https://www.oenb.at/" },
      { title: "Europäischer Binnenmarkt", url: "https://de.wikipedia.org/wiki/Europäischer_Binnenmarkt" }
    ]
  },

  quizzes: {
    a_lang: [
      { q: "Welche Sprache eignet sich am ehesten für hardwarenahe Programmierung, etwa für Treiber?", options: ["C++", "PHP", "Python", "JavaScript"], answer: 0 },
      { q: "Was beschreibt ein Programmierparadigma?", options: ["Einen grundlegenden Programmierstil, z. B. objektorientiert oder funktional", "Eine Sammlung fertiger Bibliotheken für eine bestimmte Programmiersprache", "Die Regeln, nach denen ein Compiler Quellcode in Maschinencode übersetzt", "Eine Vorgehensweise zur Planung von Softwareprojekten wie Scrum"], answer: 0 }
    ],
    a_types: [
      { q: "Welcher Datentyp ist für Geldbeträge in C# am besten geeignet?", options: ["decimal", "double", "float", "long"], answer: 0 },
      { q: "Welche Aussage zu bool trifft zu?", options: ["Er kennt genau die Werte true und false", "Er speichert Ganzzahlen von 0 bis 255", "Er kann zusätzlich den Wert null annehmen", "Er belegt immer genau ein Bit im Speicher"], answer: 0 }
    ],
    a_csharp: [
      { q: "Womit wird in C# ein Objekt einer Klasse erzeugt?", options: ["new", "create", "init", "this"], answer: 0 },
      { q: "Welche Schleife führt ihren Rumpf mindestens einmal aus?", options: ["do-while", "while", "for", "foreach"], answer: 0 },
      { q: "Was ist List<int> in C#?", options: ["Eine generische, dynamisch wachsende Liste von Ganzzahlen", "Ein Array mit fester Länge, das nur Ganzzahlen speichert", "Eine verkettete Liste, die nur vorwärts durchlaufen wird", "Ein Wörterbuch, das Ganzzahlen als Schlüssel verwendet"], answer: 0 }
    ],
    a_clean: [
      { q: "Welcher Name entspricht der C#-Konvention für eine öffentliche Methode?", options: ["CalculateTotal", "calculateTotal", "calculate_total", "_CalculateTotal"], answer: 0 },
      { q: "Was sollte ein guter Kommentar vor allem erklären?", options: ["Warum der Code so gelöst ist", "Was jede einzelne Zeile tut", "Wer den Code zuletzt geändert hat", "Welche Variablen verwendet werden"], answer: 0 }
    ],
    b_sql: [
      { q: "Mit welchem Befehl liest man Daten aus einer Tabelle?", options: ["SELECT", "INSERT", "UPDATE", "FETCH"], answer: 0 },
      { q: "Welche Klausel filtert Gruppen nach einer Aggregation, z. B. COUNT(*) > 5?", options: ["HAVING", "WHERE", "GROUP BY", "ORDER BY"], answer: 0 },
      { q: "Welcher JOIN liefert alle Zeilen der linken Tabelle, auch ohne passenden Partner rechts?", options: ["LEFT JOIN", "INNER JOIN", "RIGHT JOIN", "CROSS JOIN"], answer: 0 }
    ],
    b_model1: [
      { q: "Was stellt ein ER-Diagramm dar?", options: ["Entitäten, ihre Attribute und Beziehungen", "Den zeitlichen Ablauf eines Programms", "Die Klassen und Methoden einer Anwendung", "Die physische Speicherung auf der Festplatte"], answer: 0 },
      { q: "Wozu dient ein Fremdschlüssel?", options: ["Er verweist auf den Primärschlüssel einer anderen Tabelle", "Er identifiziert jede Zeile der eigenen Tabelle eindeutig", "Er beschleunigt Suchabfragen wie ein zusätzlicher Index", "Er verhindert doppelte Werte in einer beliebigen Spalte"], answer: 0 }
    ],
    b_access: [
      { q: "Warum verwendet man parametrisierte Abfragen?", options: ["Damit Eingaben nicht als SQL-Code ausgeführt werden", "Damit die Datenbank Abfragen schneller kompiliert", "Damit man ohne offene Verbindung abfragen kann", "Damit Ergebnisse automatisch zwischengespeichert werden"], answer: 0 },
      { q: "Was gehört typischerweise in einen Connection String?", options: ["Server, Datenbankname und Anmeldeinformationen", "Der auszuführende SQL-Befehl samt Parametern", "Die Tabellendefinitionen und Spaltentypen", "Der Pfad zur Anwendung und ihre Version"], answer: 0 }
    ],
    c_formats: [
      { q: "In welchem Format sind Kommentare offiziell nicht erlaubt?", options: ["JSON", "XML", "YAML", "HTML"], answer: 0 },
      { q: "Was trifft auf XML zu?", options: ["Jedes geöffnete Element muss wieder geschlossen werden", "Es ist ein kompaktes Binärformat für schnelle Übertragung", "Es kann keine verschachtelten Strukturen abbilden", "Es unterstützt keine Attribute, nur Elemente"], answer: 0 }
    ],
    c_api: [
      { q: "Was ist eine API?", options: ["Eine definierte Schnittstelle, über die Programme miteinander kommunizieren", "Eine Bibliothek, die nur innerhalb desselben Programms genutzt werden kann", "Ein Protokoll, das ausschließlich für Webseiten im Browser gedacht ist", "Eine grafische Oberfläche, über die Benutzer*innen Daten eingeben"], answer: 0 }
    ],
    c_exchange: [
      { q: "Welche HTTP-Methode ruft Daten ab, ohne etwas zu verändern?", options: ["GET", "POST", "PUT", "PATCH"], answer: 0 },
      { q: "Welches Protokoll verpackt XML-Nachrichten in einen Envelope?", options: ["SOAP", "REST", "GraphQL", "gRPC"], answer: 0 },
      { q: "Welcher HTTP-Statuscode bedeutet „nicht gefunden“?", options: ["404", "400", "403", "410"], answer: 0 }
    ],
    f_models: [
      { q: "Wie heißt ein zeitlich begrenzter Arbeitszyklus in Scrum?", options: ["Sprint", "Iteration Review", "Meilenstein", "Release"], answer: 0 },
      { q: "Was kennzeichnet das Wasserfallmodell?", options: ["Die Phasen werden nacheinander durchlaufen", "Anforderungen werden in jedem Sprint neu priorisiert", "Das Team trifft sich täglich zum Stand-up", "Es wird in sehr kurzen Iterationen geliefert"], answer: 0 }
    ],
    f_git: [
      { q: "Mit welchem Befehl überträgt man lokale Commits ins Remote-Repository?", options: ["git push", "git pull", "git commit", "git fetch"], answer: 0 },
      { q: "Was macht git fetch?", options: ["Es lädt neue Commits, ohne sie in den aktuellen Branch einzuarbeiten", "Es lädt neue Commits und führt sie sofort mit dem aktuellen Branch zusammen", "Es überträgt lokale Commits auf den Server", "Es setzt den Branch auf den Stand des Servers zurück"], answer: 0 },
      { q: "Was ist Git?", options: ["Ein verteiltes Versionskontrollsystem", "Ein zentrales Versionskontrollsystem", "Ein Online-Dienst zum Hosten von Code", "Ein Werkzeug zum Bauen von Projekten"], answer: 0 }
    ],
    a_multi: [
      { q: "Wo wird Java-Bytecode ausgeführt?", options: ["In der Java Virtual Machine (JVM)", "Direkt auf dem Prozessor als Maschinencode", "In der .NET Common Language Runtime", "Im JavaScript-Interpreter des Browsers"], answer: 0 },
      { q: "Was hilft beim Erlernen einer neuen Sprache am meisten?", options: ["Bekannte Konzepte auf die neue Syntax übertragen", "Die komplette Standardbibliothek auswendig lernen", "Erst alle Sprachmerkmale theoretisch durcharbeiten", "Vorhandenen Code ungeprüft aus Foren übernehmen"], answer: 0 }
    ],
    a_web: [
      { q: "Wofür steht MVC?", options: ["Model – View – Controller", "Model – View – Component", "Module – View – Controller", "Model – Validation – Controller"], answer: 0 },
      { q: "Welche Komponente nimmt in MVC die Anfrage entgegen und wählt die View aus?", options: ["Controller", "Model", "View", "Middleware"], answer: 0 }
    ],
    a_ux: [
      { q: "Was ist das wichtigste Ziel guter UX?", options: ["Benutzer*innen erreichen ihr Ziel einfach und ohne Frust", "Möglichst viele Funktionen sind auf einen Blick sichtbar", "Die Oberfläche folgt den neuesten Designtrends", "Jede Aktion wird durch eine Animation hervorgehoben"], answer: 0 }
    ],
    b_expert: [
      { q: "Wann wird ein Trigger ausgeführt?", options: ["Automatisch bei Ereignissen wie INSERT, UPDATE oder DELETE", "Nur wenn er ausdrücklich per EXEC-Befehl aufgerufen wird", "Einmal täglich zu einer fest eingestellten Uhrzeit", "Bei jedem SELECT auf die betroffene Tabelle"], answer: 0 },
      { q: "Was ist eine Stored Procedure?", options: ["In der Datenbank gespeicherter, aufrufbarer SQL-Code", "Eine gespeicherte Abfrage, die wie eine Tabelle gelesen wird", "Eine automatische Sicherung der gesamten Datenbank", "Eine Regel, die ungültige Werte in Spalten verhindert"], answer: 0 }
    ],
    b_perf: [
      { q: "Was beschleunigt Suchabfragen auf großen Tabellen typischerweise?", options: ["Ein passender Index auf die gefilterten Spalten", "Ein zusätzlicher Fremdschlüssel auf jeder Spalte", "SELECT * statt einzelner Spaltennamen", "Möglichst viele Spalten in einer Tabelle"], answer: 0 },
      { q: "Was prüft ein Stresstest?", options: ["Das Verhalten unter Last über der erwarteten Spitze", "Ob alle Funktionen fachlich korrekt umgesetzt sind", "Wie schnell sich die Anwendung installieren lässt", "Ob der Code den Konventionen des Teams folgt"], answer: 0 }
    ],
    b_orm: [
      { q: "Was macht ein ORM wie Entity Framework?", options: ["Es bildet Datenbanktabellen auf Objekte im Code ab", "Es ersetzt die Datenbank durch Objekte im Speicher", "Es optimiert SQL-Abfragen direkt im Datenbankserver", "Es verschlüsselt die Verbindung zur Datenbank"], answer: 0 }
    ],
    c_rest: [
      { q: "Welche HTTP-Methode legt bei REST typischerweise eine neue Ressource an?", options: ["POST", "GET", "PATCH", "HEAD"], answer: 0 },
      { q: "Was bedeutet „zustandslos“ bei REST?", options: ["Jede Anfrage enthält alle Informationen, die der Server braucht", "Der Server speichert grundsätzlich keine Daten in einer Datenbank", "Antworten enthalten keine HTTP-Statuscodes", "Jede Ressource darf nur einmal abgerufen werden"], answer: 0 }
    ],
    c_net: [
      { q: "Wozu dient ein Load Balancer?", options: ["Er verteilt Anfragen auf mehrere Server", "Er speichert Antworten zwischen, um Server zu entlasten", "Er übersetzt Domainnamen in IP-Adressen", "Er filtert schädlichen Datenverkehr aus dem Netz"], answer: 0 },
      { q: "Welches Problem haben In-Memory-Sessions bei mehreren Servern?", options: ["Die Session liegt nur auf dem Server, der sie angelegt hat", "Sessions werden bei jeder Anfrage neu verschlüsselt", "Der Browser kann dann keine Cookies mehr speichern", "Sessions laufen immer nach genau einer Minute ab"], answer: 0 }
    ],
    d_principles: [
      { q: "Wofür steht das „S“ in SOLID?", options: ["Single Responsibility Principle", "Separation of Concerns Principle", "Substitution Principle", "Simple Design Principle"], answer: 0 },
      { q: "Was besagt DRY?", options: ["Wissen soll nur an einer Stelle im Code stehen", "Code soll möglichst kurz und ohne Kommentare sein", "Jede Funktion darf nur einen Rückgabewert haben", "Fehler sollen nie stillschweigend ignoriert werden"], answer: 0 },
      { q: "Was macht das Factory-Pattern?", options: ["Es kapselt die Erzeugung von Objekten", "Es stellt sicher, dass es nur eine Instanz gibt", "Es benachrichtigt Objekte über Änderungen", "Es passt inkompatible Schnittstellen an"], answer: 0 }
    ],
    d_design: [
      { q: "Was bedeutet gutes Ressourcenmanagement bei Datenbankverbindungen?", options: ["Verbindungen nach Gebrauch freigeben, z. B. mit using", "Eine Verbindung beim Start öffnen und nie schließen", "Für jede gelesene Zeile eine neue Verbindung öffnen", "Verbindungen erst beim Beenden der Anwendung schließen"], answer: 0 }
    ],
    e_basics: [
      { q: "Was testet ein Unit Test?", options: ["Eine kleine, isolierte Einheit wie eine Methode", "Das Zusammenspiel mehrerer Komponenten", "Das Gesamtsystem aus Sicht der Kund*innen", "Das Verhalten der Anwendung unter hoher Last"], answer: 0 },
      { q: "Wer führt Akzeptanztests typischerweise durch?", options: ["Fachbereich bzw. Kund*innen", "Die Entwickler*innen selbst", "Ein automatischer Build-Server", "Externe Penetrationstester*innen"], answer: 0 }
    ],
    e_concept: [
      { q: "Was gehört in ein Testkonzept?", options: ["Testziele, Umfang, Testarten und Abnahmekriterien", "Der vollständige Quellcode aller Testfälle", "Eine Liste aller bisher gefundenen Fehler mit Priorität", "Die Benutzerdokumentation der Anwendung"], answer: 0 }
    ],
    h_law: [
      { q: "Wofür steht DSGVO?", options: ["Datenschutz-Grundverordnung", "Datensicherheits-Grundverordnung", "Datenschutz-Gesetzesverordnung", "Digitale Sicherheits-Grundverordnung"], answer: 0 },
      { q: "Wann darf eine Website nicht notwendige Tracking-Cookies setzen?", options: ["Erst nach Einwilligung der Nutzer*innen", "Sobald ein Hinweis-Banner angezeigt wird", "Wenn sie in der Datenschutzerklärung stehen", "Wenn die Daten anonymisiert gespeichert werden"], answer: 0 }
    ],
    g_re1: [
      { q: "Was ist eine nicht-funktionale Anforderung?", options: ["Eine Qualitätseigenschaft wie Antwortzeit oder Sicherheit", "Eine konkrete Funktion wie „Rechnung als PDF drucken“", "Eine Anforderung, die nicht umgesetzt werden muss", "Eine Anforderung, die nur das Datenbankschema betrifft"], answer: 0 }
    ],
    l_repeat: [
      { q: "Welche durchschnittliche Laufzeit hat Quicksort?", options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], answer: 0 },
      { q: "Was ermöglichen Generics?", options: ["Typsichere, wiederverwendbare Klassen und Methoden", "Klassen, die zur Laufzeit beliebige Typen annehmen", "Automatische Umwandlung zwischen allen Datentypen", "Mehrfachvererbung von Klassen in C#"], answer: 0 },
      { q: "Auf welcher OSI-Schicht arbeitet IP?", options: ["Schicht 3 – Vermittlung", "Schicht 2 – Sicherung", "Schicht 4 – Transport", "Schicht 7 – Anwendung"], answer: 0 }
    ]
  }
};
