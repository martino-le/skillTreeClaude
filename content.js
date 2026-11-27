/*
 * Zusatzinhalte zum Standard-Skilltree: Lernressourcen und Quizfragen je Skill.
 * Wird beim Laden mit skills.js zusammengeführt (Schlüssel = Skill-ID).
 * Im Editor (✏️) lassen sich beide pro Skill anpassen.
 *
 * Quiz: { q: Frage, options: [Antworten], answer: Index der richtigen Antwort }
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
    ]
  },

  quizzes: {
    a_lang: [
      { q: "Welche Sprache wird typischerweise für maschinennahe Programmierung eingesetzt?", options: ["C++", "PHP", "SQL"], answer: 0 },
      { q: "Was beschreibt ein Programmierparadigma?", options: ["Einen grundlegenden Programmierstil (z. B. objektorientiert, funktional)", "Eine bestimmte Entwicklungsumgebung", "Ein Dateiformat für Quellcode"], answer: 0 }
    ],
    a_types: [
      { q: "Welcher Datentyp eignet sich für Kommazahlen?", options: ["float / double", "bool", "int"], answer: 0 },
      { q: "Welche Werte kann ein bool annehmen?", options: ["true und false", "0 bis 255", "Beliebigen Text"], answer: 0 }
    ],
    a_csharp: [
      { q: "Womit wird in C# eine Klasse instanziiert?", options: ["new", "create", "make"], answer: 0 },
      { q: "Welche Schleife läuft mindestens einmal durch?", options: ["do-while", "while", "for"], answer: 0 },
      { q: "Was ist List<int> in C#?", options: ["Eine generische Liste von Ganzzahlen", "Ein Array fester Länge", "Eine Datenbanktabelle"], answer: 0 }
    ],
    a_clean: [
      { q: "Welcher Name ist nach C#-Konvention für eine öffentliche Methode richtig?", options: ["CalculateTotal", "calculate_total", "CALCULATETOTAL"], answer: 0 },
      { q: "Was sollte ein guter Kommentar erklären?", options: ["Das Warum hinter dem Code", "Jede einzelne Zeile wörtlich", "Den Namen des Autors"], answer: 0 }
    ],
    b_sql: [
      { q: "Mit welchem Befehl liest man Daten aus einer Tabelle?", options: ["SELECT", "INSERT", "UPDATE"], answer: 0 },
      { q: "Welche Klausel filtert Zeilen?", options: ["WHERE", "ORDER BY", "GROUP BY"], answer: 0 },
      { q: "Was verbindet Datensätze zweier Tabellen?", options: ["JOIN", "UNION ALL von Spalten", "DROP"], answer: 0 }
    ],
    b_model1: [
      { q: "Was stellt ein ER-Diagramm dar?", options: ["Entitäten und ihre Beziehungen", "Den Ablauf eines Programms", "Die Netzwerk-Topologie"], answer: 0 },
      { q: "Wozu dient ein Fremdschlüssel?", options: ["Er verweist auf den Primärschlüssel einer anderen Tabelle", "Er verschlüsselt Daten", "Er sortiert die Tabelle"], answer: 0 }
    ],
    b_access: [
      { q: "Warum verwendet man parametrisierte Abfragen?", options: ["Um SQL-Injection zu verhindern", "Damit Abfragen schneller getippt werden", "Damit keine Verbindung nötig ist"], answer: 0 },
      { q: "Was gehört typischerweise in einen Connection String?", options: ["Server, Datenbank und Anmeldeinformationen", "Der SQL-Befehl selbst", "Die Tabellendefinition"], answer: 0 }
    ],
    c_formats: [
      { q: "Welches Format verwendet geschweifte Klammern für Objekte?", options: ["JSON", "XML", "CSV"], answer: 0 },
      { q: "Was zeichnet XML aus?", options: ["Daten werden in Tags mit Start- und End-Element strukturiert", "Es ist ein Binärformat", "Es kennt keine Verschachtelung"], answer: 0 }
    ],
    c_api: [
      { q: "Was ist eine API?", options: ["Eine definierte Schnittstelle, über die Programme miteinander kommunizieren", "Eine Programmiersprache", "Ein Datenbanktyp"], answer: 0 }
    ],
    c_exchange: [
      { q: "Welche HTTP-Methode wird zum Abrufen von Daten genutzt?", options: ["GET", "POST", "DELETE"], answer: 0 },
      { q: "Welches Protokoll verwendet XML-Nachrichten in einem Envelope?", options: ["SOAP", "REST", "FTP"], answer: 0 },
      { q: "Welcher HTTP-Statuscode bedeutet „nicht gefunden“?", options: ["404", "200", "500"], answer: 0 }
    ],
    f_models: [
      { q: "Wie heißt ein zeitlich begrenzter Arbeitszyklus in Scrum?", options: ["Sprint", "Meilenstein", "Release-Train"], answer: 0 },
      { q: "Was kennzeichnet das Wasserfallmodell?", options: ["Phasen werden nacheinander durchlaufen", "Es gibt tägliche Stand-ups", "Anforderungen ändern sich ständig"], answer: 0 }
    ],
    f_git: [
      { q: "Mit welchem Befehl überträgt man lokale Commits ins Remote-Repository?", options: ["git push", "git pull", "git clone"], answer: 0 },
      { q: "Wozu dienen Branches?", options: ["Um parallel an Änderungen zu arbeiten, ohne den Hauptstand zu stören", "Um Dateien zu löschen", "Um das Repository zu verschlüsseln"], answer: 0 },
      { q: "Was ist Git?", options: ["Ein verteiltes Versionskontrollsystem", "Ein zentrales Versionskontrollsystem wie Subversion", "Ein Build-Tool"], answer: 0 }
    ],
    a_multi: [
      { q: "Wo wird Java-Code ausgeführt?", options: ["In der Java Virtual Machine (JVM)", "Direkt im Browser ohne Laufzeit", "Nur auf Windows"], answer: 0 },
      { q: "Was hilft beim schnellen Erlernen einer neuen Sprache am meisten?", options: ["Bekannte Konzepte (Typen, Schleifen, OOP) auf die neue Syntax übertragen", "Alles neu auswendig lernen", "Nur Videos ansehen"], answer: 0 }
    ],
    a_web: [
      { q: "Wofür steht MVC?", options: ["Model – View – Controller", "Main – Visual – Code", "Module – Version – Control"], answer: 0 },
      { q: "Welche Komponente verarbeitet in MVC die Anfrage und wählt die View?", options: ["Controller", "Model", "View"], answer: 0 }
    ],
    a_ux: [
      { q: "Was ist ein Ziel guter UX?", options: ["Benutzer*innen erreichen ihr Ziel einfach und ohne Frust", "Möglichst viele Funktionen auf einer Seite", "Möglichst viele Animationen"], answer: 0 }
    ],
    b_expert: [
      { q: "Wann wird ein Trigger ausgeführt?", options: ["Automatisch bei einem Ereignis wie INSERT, UPDATE oder DELETE", "Nur manuell per Aufruf", "Beim Neustart des Servers"], answer: 0 },
      { q: "Was ist eine Stored Procedure?", options: ["Gespeicherter, wiederverwendbarer SQL-Code in der Datenbank", "Eine Sicherungskopie", "Ein Index"], answer: 0 }
    ],
    b_perf: [
      { q: "Was beschleunigt Suchabfragen auf großen Tabellen typischerweise?", options: ["Ein passender Index", "Mehr Spalten", "SELECT * statt einzelner Spalten"], answer: 0 },
      { q: "Was prüft ein Stresstest?", options: ["Das Verhalten unter sehr hoher Last", "Die Rechtschreibung der Oberfläche", "Die Codekonventionen"], answer: 0 }
    ],
    b_orm: [
      { q: "Was macht ein ORM wie Entity Framework?", options: ["Es bildet Datenbanktabellen auf Objekte im Code ab", "Es ersetzt die Datenbank", "Es verschlüsselt Verbindungen"], answer: 0 }
    ],
    c_rest: [
      { q: "Welche HTTP-Methode legt bei REST typischerweise eine neue Ressource an?", options: ["POST", "GET", "HEAD"], answer: 0 },
      { q: "Was bedeutet „zustandslos“ bei REST?", options: ["Jede Anfrage enthält alle nötigen Informationen", "Der Server speichert keine Daten", "Es gibt keine Statuscodes"], answer: 0 }
    ],
    c_net: [
      { q: "Wozu dient ein Load Balancer?", options: ["Er verteilt Anfragen auf mehrere Server", "Er speichert Cookies", "Er komprimiert Bilder"], answer: 0 },
      { q: "Was ist ein Problem von In-Memory-Sessions bei mehreren Servern?", options: ["Die Session liegt nur auf einem Server vor", "Sessions sind dann immer verschlüsselt", "Cookies funktionieren nicht mehr"], answer: 0 }
    ],
    d_principles: [
      { q: "Wofür steht das „S“ in SOLID?", options: ["Single Responsibility Principle", "Simple Code Principle", "Static Typing Principle"], answer: 0 },
      { q: "Was besagt DRY?", options: ["Don't Repeat Yourself – Wissen nicht doppelt im Code halten", "Debug Rarely, Yearly", "Daten regelmäßig sichern"], answer: 0 },
      { q: "Was macht das Factory-Pattern?", options: ["Es kapselt die Erzeugung von Objekten", "Es verbindet zwei Datenbanken", "Es protokolliert Fehler"], answer: 0 }
    ],
    d_design: [
      { q: "Was bedeutet gutes Ressourcenmanagement z. B. bei Datenbankverbindungen?", options: ["Verbindungen schließen bzw. freigeben (using/Dispose)", "Verbindungen immer offen lassen", "Für jede Zeile eine neue Verbindung öffnen"], answer: 0 }
    ],
    e_basics: [
      { q: "Was testet ein Unit Test?", options: ["Eine kleine, isolierte Einheit wie eine Methode", "Das Gesamtsystem beim Kunden", "Die Netzwerkverbindung"], answer: 0 },
      { q: "Wer führt Akzeptanztests typischerweise ab?", options: ["Fachbereich bzw. Kund*innen", "Nur der Compiler", "Niemand – sie laufen nie"], answer: 0 }
    ],
    e_concept: [
      { q: "Was gehört in ein Testkonzept?", options: ["Testziele, Umfang, Testarten, Verantwortlichkeiten und Abnahmekriterien", "Nur der Quellcode", "Das Firmenlogo"], answer: 0 }
    ],
    h_law: [
      { q: "Wofür steht DSGVO?", options: ["Datenschutz-Grundverordnung", "Datensicherungs-Grundverordnung", "Digitale Standard-Verordnung"], answer: 0 },
      { q: "Wann darf eine Website nicht notwendige Tracking-Cookies setzen?", options: ["Erst nach Einwilligung der Nutzer*innen", "Immer", "Nur am Wochenende"], answer: 0 }
    ],
    g_re1: [
      { q: "Was ist eine nicht-funktionale Anforderung?", options: ["Eine Qualitätseigenschaft wie Performance oder Sicherheit", "Eine konkrete Funktion wie „Rechnung drucken“", "Ein Programmierfehler"], answer: 0 }
    ],
    l_repeat: [
      { q: "Welche durchschnittliche Laufzeit hat Quicksort?", options: ["O(n log n)", "O(n²)", "O(1)"], answer: 0 },
      { q: "Was ermöglichen Generics?", options: ["Typsichere, wiederverwendbare Klassen und Methoden", "Schnellere Netzwerkverbindungen", "Automatisches Testen"], answer: 0 },
      { q: "Auf welcher OSI-Schicht arbeitet IP?", options: ["Schicht 3 – Vermittlung", "Schicht 1 – Bitübertragung", "Schicht 7 – Anwendung"], answer: 0 }
    ]
  }
};
