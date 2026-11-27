/*
 * Prüfungsfragen für die Semesterprüfungen (zusätzlich zu den Quizfragen in content.js).
 * Schlüssel = Skill-ID. d = Schwierigkeit: 1 = leicht, 2 = mittel, 3 = schwer.
 * Die erste Antwort ist jeweils die richtige (wird beim Anzeigen gemischt).
 * Quizfragen aus content.js ohne d gelten in Prüfungen als „leicht“.
 * Im Editor (✏️) unter „Prüfungsfragen“ pro Skill anpassbar.
 */
window.SKILL_EXTRAS = window.SKILL_EXTRAS || {};
window.SKILL_EXTRAS.exams = (() => {
  const Q = (d, q, ...options) => ({ d, q, options, answer: 0 });
  return {
    a_lang: [
      Q(1, "Welches Paradigma setzt auf Objekte mit Zustand und Verhalten?", "Objektorientierte Programmierung", "Funktionale Programmierung", "Logische Programmierung"),
      Q(2, "Welche dieser Sprachen ist statisch typisiert?", "C#", "Python", "JavaScript"),
      Q(2, "Was kennzeichnet funktionale Programmierung?", "Funktionen ohne Seiteneffekte und möglichst unveränderliche Daten", "Klassen und Vererbung als zentrales Mittel", "Sprunganweisungen mit goto"),
      Q(3, "Was unterscheidet eine kompilierte von einer interpretierten Sprache?", "Der Quellcode wird vor der Ausführung vollständig in Maschinen- oder Zwischencode übersetzt", "Kompilierte Sprachen kennen keine Datentypen", "Interpretierte Sprachen laufen nur im Browser")
    ],
    a_tools: [
      Q(1, "Wofür nutzt man eine IDE wie Visual Studio?", "Code schreiben, kompilieren und debuggen in einem Werkzeug", "E-Mails verwalten", "Netzwerke verkabeln"),
      Q(1, "Mit welchem Werkzeug verwaltet man SQL-Server-Datenbanken typischerweise?", "SQL Server Management Studio", "Paint", "Outlook"),
      Q(2, "Was macht ein Debugger?", "Er führt das Programm schrittweise aus und zeigt Variablen zur Laufzeit", "Er formatiert Code automatisch", "Er sichert die Datenbank"),
      Q(3, "Was ist ein Breakpoint?", "Eine Markierung, an der die Ausführung beim Debuggen anhält", "Ein Fehler, der das Programm beendet", "Ein Git-Branch für Bugfixes")
    ],
    a_types: [
      Q(1, "Welcher Datentyp speichert Text?", "string", "int", "bool"),
      Q(2, "Welcher Wert passt NICHT in einen int (32 Bit)?", "5 000 000 000", "-2 000 000", "2 147 483 647"),
      Q(2, "Was ergibt 7 / 2 in C#, wenn beide Operanden int sind?", "3", "3.5", "4"),
      Q(3, "Warum ist decimal für Geldbeträge besser geeignet als double?", "decimal rechnet Dezimalstellen exakt, double hat Rundungsfehler bei Dezimalbrüchen", "double kann keine negativen Zahlen speichern", "decimal braucht weniger Speicher")
    ],
    a_csharp: [
      Q(2, "Was ist der Unterschied zwischen Klasse und Objekt?", "Die Klasse ist der Bauplan, das Objekt eine konkrete Instanz davon", "Es gibt keinen Unterschied", "Ein Objekt ist eine statische Klasse"),
      Q(2, "Welcher Zugriffsmodifizierer macht ein Member nur in der eigenen Klasse sichtbar?", "private", "public", "internal"),
      Q(2, "Wozu dient ein try-catch-Block?", "Um Ausnahmen abzufangen und kontrolliert zu behandeln", "Um Schleifen zu beschleunigen", "Um Variablen zu deklarieren"),
      Q(3, "Was passiert, wenn man einen Werttyp (struct) einer anderen Variable zuweist?", "Der Wert wird kopiert", "Es wird nur eine Referenz kopiert", "Es entsteht ein Kompilierfehler"),
      Q(3, "Was bewirkt das Schlüsselwort static bei einer Methode?", "Sie gehört zur Klasse und wird ohne Objekt aufgerufen", "Sie kann nicht überschrieben oder verändert werden", "Sie läuft automatisch in einem eigenen Thread")
    ],
    a_clean: [
      Q(1, "Welcher Variablenname ist am aussagekräftigsten?", "invoiceTotal", "x", "tmp2"),
      Q(2, "Was ist Refactoring?", "Die Code-Struktur verbessern, ohne das Verhalten zu ändern", "Neue Features hinzufügen", "Fehler an Kund*innen melden"),
      Q(3, "Was ist ein „Code Smell“?", "Ein Hinweis auf mögliche Strukturprobleme, z. B. sehr lange Methoden", "Ein Compilerfehler", "Ein Sicherheitsupdate")
    ],
    b_sql: [
      Q(1, "Mit welchem Befehl ändert man bestehende Datensätze?", "UPDATE", "ALTER", "INSERT"),
      Q(2, "Welche Funktion zählt Zeilen?", "COUNT()", "SUM()", "MAX()"),
      Q(2, "Was macht GROUP BY?", "Fasst Zeilen mit gleichen Werten für Aggregatfunktionen zusammen", "Sortiert das Ergebnis", "Entfernt doppelte Tabellen"),
      Q(3, "Worin unterscheiden sich WHERE und HAVING?", "WHERE filtert Zeilen vor der Gruppierung, HAVING filtert Gruppen danach", "Es gibt keinen Unterschied", "HAVING funktioniert nur zusammen mit JOIN"),
      Q(3, "Was liefert ein LEFT JOIN?", "Alle Zeilen der linken Tabelle, auch ohne passenden Partner rechts", "Nur die übereinstimmenden Zeilen", "Alle Zeilen der rechten Tabelle")
    ],
    b_model1: [
      Q(1, "Was ist ein Primärschlüssel?", "Ein Attribut, das jeden Datensatz eindeutig identifiziert", "Der erste Spaltenname einer Tabelle", "Ein Passwort für die Tabelle"),
      Q(2, "Wie bildet man eine n:m-Beziehung relational ab?", "Mit einer Zwischentabelle mit zwei Fremdschlüsseln", "Mit einem einzigen Fremdschlüssel", "Gar nicht"),
      Q(3, "Was verlangt die 1. Normalform?", "Atomare Werte – keine Listen oder Wiederholungsgruppen in einer Spalte", "Keine Fremdschlüssel", "Höchstens drei Spalten pro Tabelle"),
      Q(3, "Was verletzt die 3. Normalform?", "Ein Nicht-Schlüsselattribut hängt transitiv über ein anderes Nicht-Schlüsselattribut vom Schlüssel ab", "Die Tabelle hat einen zusammengesetzten Schlüssel", "Auf der Tabelle liegt ein Index")
    ],
    b_access: [
      Q(2, "Warum öffnet man Datenbankverbindungen in C# mit using?", "Damit die Verbindung sicher geschlossen und freigegeben wird", "Damit sie schneller ist", "Weil sonst kein SQL erlaubt ist"),
      Q(2, "Was ist SQL-Injection?", "Das Einschleusen von SQL-Code über ungeprüfte Eingaben", "Ein spezieller Index-Typ", "Eine Backup-Methode"),
      Q(3, "Welcher Aufruf eignet sich für ein INSERT ohne Ergebnismenge?", "ExecuteNonQuery()", "ExecuteReader()", "ExecuteScalar()")
    ],
    c_formats: [
      Q(2, "Welcher Ausdruck ist gültiges JSON?", "{\"name\": \"Max\", \"alter\": 20}", "{name: 'Max', alter: 20}", "<name>Max</name>"),
      Q(3, "Womit lässt sich die Struktur eines XML-Dokuments formal festlegen?", "XML Schema (XSD)", "CSS", "JSONPath"),
      Q(3, "Welchen Datentyp kennt JSON NICHT als eigenen Typ?", "Datum", "Zahl", "Boolean")
    ],
    c_api: [
      Q(2, "Was beschreibt eine API-Dokumentation typischerweise?", "Endpunkte bzw. Funktionen, Parameter und Rückgabewerte", "Den gesamten Quellcode des Servers", "Die Firmenstruktur"),
      Q(2, "Was ist ein API-Key?", "Ein Schlüssel, mit dem sich ein Client gegenüber einer API ausweist", "Eine Taste auf der Tastatur", "Ein Datenbankindex"),
      Q(3, "Was ist ein „Breaking Change“ bei einer API?", "Eine Änderung, nach der bestehende Clients ohne Anpassung nicht mehr funktionieren", "Ein Bugfix", "Eine schnellere Antwortzeit")
    ],
    c_exchange: [
      Q(1, "Welches Protokoll überträgt klassisch Dateien zwischen Rechnern?", "FTP", "SMTP", "DNS"),
      Q(2, "Wofür steht der HTTP-Statuscode 500?", "Interner Serverfehler", "Erfolg", "Nicht autorisiert"),
      Q(2, "Was unterscheidet HTTPS von HTTP?", "HTTPS verschlüsselt die Verbindung mit TLS", "HTTPS ist nur für Bilder gedacht", "Es gibt keinen Unterschied"),
      Q(3, "Welche HTTP-Methode ist idempotent und ersetzt eine Ressource vollständig?", "PUT", "POST", "PATCH")
    ],
    d_arch1: [
      Q(2, "Was beschreibt eine Schichtenarchitektur?", "Die Aufteilung in Schichten wie Präsentation, Logik und Datenzugriff", "Den Einsatz mehrerer Monitore", "Eine Datenbank mit vielen Tabellen"),
      Q(3, "Welchen Vorteil bringt lose Kopplung?", "Komponenten lassen sich unabhängig ändern und testen", "Der Code wird automatisch kürzer", "Man braucht keine Tests mehr")
    ],
    f_models: [
      Q(1, "Wie heißt das tägliche kurze Abstimmungsmeeting in Scrum?", "Daily Scrum", "Sprint Review", "Retrospektive"),
      Q(2, "Wer priorisiert in Scrum das Product Backlog?", "Product Owner", "Scrum Master", "Das Entwicklungsteam"),
      Q(2, "Was bedeutet DevOps?", "Enge Zusammenarbeit von Entwicklung und Betrieb mit automatisierter Auslieferung", "Ein anderer Name für Systemadministration", "Ein Versionskontrollsystem"),
      Q(3, "Was ordnet das V-Modell jeder Entwicklungsphase zu?", "Eine passende Teststufe", "Ein festes Budget", "Eine Programmiersprache")
    ],
    f_git: [
      Q(2, "Was macht git commit?", "Speichert die vorgemerkten Änderungen als neuen Stand im lokalen Repository", "Lädt Änderungen auf den Server hoch", "Erstellt einen neuen Branch"),
      Q(2, "Was ist ein Merge-Konflikt?", "Zwei Änderungen an derselben Stelle, die Git nicht automatisch zusammenführen kann", "Ein Netzwerkfehler beim Push", "Ein gelöschtes Repository"),
      Q(3, "Was ist ein Pull Request?", "Eine Anfrage, Änderungen eines Branches nach einem Review in einen anderen zu übernehmen", "Der Befehl git pull", "Ein automatisches Backup"),
      Q(3, "Worin unterscheiden sich git fetch und git pull?", "fetch holt nur die Änderungen, pull holt und führt sie zusammen", "Es gibt keinen Unterschied", "fetch lädt Änderungen hoch")
    ],
    g_re1: [
      Q(1, "Was ist eine funktionale Anforderung?", "Was das System tun soll, z. B. „Benutzer*innen können sich anmelden“", "Wie schnell das System sein muss", "Welche Farbe das Logo hat"),
      Q(2, "Wozu dient ein Lastenheft?", "Es beschreibt die Anforderungen aus Sicht der Auftraggeber*innen", "Es enthält den Quellcode", "Es listet alle Mitarbeitenden auf"),
      Q(3, "Was unterscheidet Lastenheft und Pflichtenheft?", "Lastenheft: WAS (Auftraggeber*in), Pflichtenheft: WIE (Auftragnehmer*in)", "Es gibt keinen Unterschied", "Das Pflichtenheft ist nur für Tests")
    ],
    g_cust1: [
      Q(1, "Was ist bei einer Einschulung von Kund*innen wichtig?", "Verständlich erklären und auf Fragen eingehen", "Möglichst viele Fachbegriffe verwenden", "Schnell durchklicken"),
      Q(2, "Wie reagierst du auf eine Beschwerde?", "Zuhören, das Problem verstehen und eine Lösung oder den nächsten Schritt anbieten", "Diskutieren, wer schuld ist", "Sie ignorieren")
    ],
    a_multi: [
      Q(2, "Wie heißt in Java der Typ für Zeichenketten?", "String", "Text", "str"),
      Q(2, "Womit werden Java-Projekte häufig gebaut und Abhängigkeiten verwaltet?", "Maven oder Gradle", "NuGet", "pip"),
      Q(3, "Was nutzt man in Java üblicherweise anstelle von C#-Properties?", "Getter- und Setter-Methoden", "Delegates", "Structs")
    ],
    a_web: [
      Q(2, "Was ist eine Razor-View?", "Eine Vorlage aus HTML und C#-Code, die serverseitig gerendert wird", "Ein JavaScript-Framework", "Eine Datenbanktabelle"),
      Q(3, "Was ist Model Binding in ASP.NET Core?", "Die automatische Zuordnung von Anfragedaten zu Parametern bzw. Objekten", "Das Verbinden zweier Datenbanken", "Eine CSS-Funktion"),
      Q(3, "Wozu dient ein Anti-Forgery-Token in Formularen?", "Schutz vor Cross-Site Request Forgery (CSRF)", "Schnelleres Laden der Seite", "Rechtschreibprüfung")
    ],
    a_ui1: [
      Q(1, "Was gehört zu einer guten Formulargestaltung?", "Klare Beschriftungen und verständliche Fehlermeldungen", "Möglichst viele Pflichtfelder", "Keine Rückmeldung nach dem Absenden"),
      Q(2, "Warum prüft man Eingaben auch auf dem Server und nicht nur im Browser?", "Weil Prüfungen im Browser umgangen werden können", "Weil Browser keine Prüfungen können", "Wegen der Farbgestaltung")
    ],
    a_legacy: [
      Q(2, "Was hilft am meisten beim Einarbeiten in fremden Code?", "Code lesen, debuggen und vorhandene Tests sowie Dokumentation nutzen", "Alles neu schreiben", "Nur die Kommentare lesen"),
      Q(3, "Warum schreibt man vor Änderungen an altem Code Tests?", "Um sicherzustellen, dass bestehendes Verhalten nicht unbeabsichtigt bricht", "Weil jeder Commit Tests verlangt", "Damit der Code schneller läuft")
    ],
    b_expert: [
      Q(2, "Was ist eine Transaktion?", "Eine Folge von Operationen, die ganz oder gar nicht ausgeführt wird", "Eine Sicherungskopie", "Eine Abfrage mit JOIN"),
      Q(2, "Was ist bei einer Datenmigration besonders wichtig?", "Vorher sichern, Daten prüfen bzw. bereinigen und das Ergebnis validieren", "Möglichst schnell und ohne Test", "Die alten Daten sofort löschen"),
      Q(3, "Wie heißen die Pseudo-Tabellen in einem SQL-Server-Trigger?", "inserted und deleted", "old und new", "before und after"),
      Q(3, "Wofür steht ACID?", "Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Add, Change, Insert, Delete")
    ],
    b_perf: [
      Q(2, "Was zeigt ein Ausführungsplan (Execution Plan)?", "Wie die Datenbank eine Abfrage intern ausführt", "Den Projektzeitplan", "Die Benutzerrechte"),
      Q(2, "Wie speichert man Passwörter sicher?", "Als gesalzenen Hash mit einem langsamen Verfahren wie bcrypt", "Im Klartext", "Base64-kodiert"),
      Q(3, "Welchen Nachteil haben sehr viele Indizes?", "Schreiboperationen (INSERT/UPDATE) werden langsamer", "SELECT-Abfragen werden langsamer", "Es gibt keinen Nachteil"),
      Q(3, "Was unterscheidet Hashing von Verschlüsselung?", "Hashing ist eine Einwegfunktion, Verschlüsselung ist umkehrbar", "Es gibt keinen Unterschied", "Hashing ist umkehrbar, Verschlüsselung nicht")
    ],
    c_rest: [
      Q(1, "Wie sieht eine REST-konforme URL für Kunde 42 aus?", "/kunden/42", "/getKunde?id=42&action=load", "/kunden.php?delete=42"),
      Q(2, "Welcher Statuscode passt zu „Ressource erfolgreich angelegt“?", "201", "200", "204"),
      Q(2, "Was beschreibt OpenAPI (Swagger)?", "Eine maschinenlesbare Beschreibung einer REST-API", "Ein Testframework", "Eine Datenbank"),
      Q(3, "Welcher Statuscode bedeutet „nicht authentifiziert“?", "401", "403", "404")
    ],
    c_iface1: [
      Q(2, "Was gehört in eine Schnittstellendefinition?", "Ein- und Ausgabeparameter, Datenformate und Fehlerfälle", "Nur der Name der Entwickler*in", "Das Hintergrundbild"),
      Q(3, "Warum versioniert man Schnittstellen (z. B. /api/v2)?", "Damit Änderungen bestehende Clients nicht brechen", "Für bessere Suchmaschinenplätze", "Weil URLs sonst zu kurz sind")
    ],
    d_principles: [
      Q(2, "Was besagt das Open/Closed-Prinzip?", "Offen für Erweiterung, geschlossen für Änderung", "Code muss Open Source sein", "Klassen dürfen nur eine Methode haben"),
      Q(2, "Welches Pattern stellt sicher, dass es nur eine Instanz einer Klasse gibt?", "Singleton", "Observer", "Adapter"),
      Q(3, "Was besagt das Dependency-Inversion-Prinzip?", "Module hängen von Abstraktionen ab, nicht von konkreten Implementierungen", "Abhängigkeiten werden umgekehrt gespeichert", "Jede Klasse erbt von Object"),
      Q(3, "Welches Pattern benachrichtigt abhängige Objekte bei Zustandsänderungen?", "Observer", "Factory", "Decorator")
    ],
    d_arch2: [
      Q(2, "Was zeigt ein UML-Klassendiagramm?", "Klassen mit Attributen, Methoden und ihren Beziehungen", "Den zeitlichen Ablauf", "Die Netzwerkverkabelung"),
      Q(3, "Was beschreibt ein UML-Sequenzdiagramm?", "Den zeitlichen Nachrichtenaustausch zwischen Objekten", "Die Datenbanktabellen", "Die Projektkosten")
    ],
    e_basics: [
      Q(2, "Was ist ein Mock in Unit Tests?", "Ein Ersatzobjekt, das eine Abhängigkeit simuliert", "Ein fehlerhafter Test", "Ein Testprotokoll"),
      Q(2, "Wofür steht das AAA-Muster in Unit Tests?", "Arrange, Act, Assert", "Analyze, Apply, Archive", "Add, Adjust, Approve"),
      Q(2, "Was prüft ein Integrationstest?", "Das Zusammenspiel mehrerer Komponenten", "Eine einzelne Methode isoliert", "Nur die Oberfläche"),
      Q(2, "Was ist Testabdeckung (Code Coverage)?", "Der Anteil des Codes, der von Tests ausgeführt wird", "Die Anzahl der Tester*innen", "Die Dauer eines Testlaufs"),
      Q(3, "Was ist ein Regressionstest?", "Erneutes Testen, ob Bestehendes nach Änderungen noch funktioniert", "Ein Lasttest", "Der erste Test eines neuen Features")
    ],
    e_concept: [
      Q(1, "Was ist ein Testfall?", "Eine Beschreibung von Vorbedingungen, Eingaben und erwartetem Ergebnis", "Ein gefundener Fehler", "Ein Testserver"),
      Q(2, "Was ist eine Grenzwertanalyse?", "Testen an den Rändern von Wertebereichen, z. B. 0, 1 und Maximum", "Testen, bis der Server abstürzt", "Ein Code-Review"),
      Q(3, "Was ist Äquivalenzklassenbildung?", "Eingaben in Gruppen mit gleichem erwarteten Verhalten einteilen und je einen Vertreter testen", "Alle möglichen Eingaben testen", "Tests nach Datum sortieren")
    ],
    e_tosca: [
      Q(2, "Was ist ein Vorteil automatisierter Tests?", "Sie lassen sich schnell und beliebig oft wiederholen", "Sie ersetzen jede manuelle Prüfung", "Sie brauchen nie Wartung"),
      Q(3, "Was bedeutet modellbasiertes Testen, wie es Tosca verwendet?", "Tests werden aus einem Modell der Anwendung aufgebaut statt aus Skriptcode", "Testen nur mit 3D-Modellen", "Testen ganz ohne Testdaten")
    ],
    f_deliver: [
      Q(2, "Was ist Continuous Integration?", "Änderungen werden häufig zusammengeführt und automatisch gebaut und getestet", "Einmal im Jahr ausliefern", "Nur manuell testen"),
      Q(3, "Was ist eine Staging-Umgebung?", "Eine produktionsnahe Umgebung zum Testen vor dem Go-live", "Der Laptop der Entwickler*in", "Das Backup-Archiv")
    ],
    f_qs1: [
      Q(2, "Warum dokumentiert man durchgeführte Tests?", "Für Nachvollziehbarkeit und als Qualitätsnachweis", "Weil der Compiler es verlangt", "Nur für die Personalabteilung"),
      Q(2, "Was unterscheidet Server- und Clientanwendungen?", "Server stellen Dienste bereit, Clients nutzen sie über das Netzwerk", "Server enthalten nie Programmlogik", "Clients speichern immer alle Daten")
    ],
    f_rollout1: [
      Q(2, "Was ist ein Rollback?", "Das Zurücksetzen auf die vorherige funktionierende Version", "Eine neue Funktion", "Ein Testfall"),
      Q(2, "Was gehört zu einem Roll-out-Plan?", "Zeitpunkt, Schritte, Verantwortliche, Tests und ein Rückfallplan", "Nur das Datum", "Nur der Quellcode"),
      Q(3, "Welchen Vorteil hat ein Blue-Green-Deployment?", "Umschalten ohne Ausfallzeit und schnelles Zurückschalten", "Es braucht nur einen Server", "Es ersetzt Tests")
    ],
    f_qs2: [
      Q(2, "Was ist ein Ziel von Qualitätsmanagement?", "Prozesse so gestalten, dass Ergebnisse zuverlässig die Anforderungen erfüllen", "Möglichst viele Formulare ausfüllen", "Fehler verstecken"),
      Q(3, "Wofür steht der PDCA-Zyklus?", "Plan, Do, Check, Act", "Program, Debug, Compile, Assemble", "Prepare, Deliver, Control, Archive")
    ],
    f_rollout2: [
      Q(3, "Was prüfst du direkt nach einem Roll-out?", "Funktion, Logs und Monitoring auf Fehler (Smoke-Test)", "Nichts – das System läuft ja", "Nur die Rechtschreibung")
    ],
    g_re2: [
      Q(2, "Wie ist eine User Story typischerweise aufgebaut?", "Als <Rolle> möchte ich <Ziel>, damit <Nutzen>", "Wenn – dann – sonst", "Name, Datum, Unterschrift"),
      Q(3, "Was sind Akzeptanzkriterien?", "Prüfbare Bedingungen, wann eine Anforderung als erfüllt gilt", "Die Projektkosten", "Die Liste der Tester*innen")
    ],
    g_re3: [
      Q(2, "Was prüfst du, wenn du eine Anforderung auf Umsetzbarkeit prüfst?", "Technische Machbarkeit, Aufwand und Abhängigkeiten", "Nur die Formulierung", "Ob sie lang genug ist"),
      Q(3, "Wofür steht die MoSCoW-Priorisierung?", "Must, Should, Could, Won't", "Model, Source, Code, Workflow", "Monitor, Setup, Commit, Work")
    ],
    g_re4: [
      Q(3, "Was gehört zu einer gut vorbereiteten Abstimmungsbesprechung?", "Agenda, Ziel, passende Teilnehmende und ein Protokoll mit Entscheidungen", "Spontan und ohne Plan", "Nur ein Kalendereintrag"),
      Q(3, "Welches Grundprinzip gilt für Zugriffsregeln?", "Least Privilege – nur so viele Rechte wie nötig", "Alle bekommen Administratorrechte", "Passwörter werden im Team geteilt")
    ],
    g_cust2: [
      Q(2, "Was ist das Ziel einer Lösungsberatung?", "Die passende Lösung für das Problem der Kund*innen finden", "Möglichst teure Produkte verkaufen", "Technik ohne Bezug zum Problem erklären")
    ],
    g_cust3: [
      Q(2, "Was bedeutet aktives Zuhören?", "Aufmerksam zuhören, nachfragen und das Gehörte zusammenfassen", "Sofort Lösungen vorschlagen", "Nebenbei Nachrichten lesen"),
      Q(3, "Welche Fragetechnik eignet sich, um Bedürfnisse zu erkunden?", "Offene Fragen (Wie? Was? Warum?)", "Nur Ja/Nein-Fragen", "Suggestivfragen")
    ],
    h_sys: [
      Q(2, "Wofür nutzt man ein Ticketsystem?", "Um Anfragen und Störungen zu erfassen, zuzuweisen und nachzuverfolgen", "Zum Programmieren", "Für Urlaubsanträge")
    ],
    h_pm1: [
      Q(1, "Was ist ein Meilenstein?", "Ein Zeitpunkt, an dem ein wichtiges Zwischenergebnis erreicht ist", "Eine Aufgabe ohne Ende", "Ein Budgetposten"),
      Q(2, "Was zeigt ein Gantt-Diagramm?", "Aufgaben als Balken auf einer Zeitachse", "Die Organisationsstruktur", "Den Datenfluss")
    ],
    h_pm2: [
      Q(3, "Was ist der kritische Pfad?", "Die Folge von Aufgaben, deren Verzögerung das Projektende verschiebt", "Der schwierigste Code im Projekt", "Ein Sicherheitsrisiko")
    ],
    h_doc1: [
      Q(1, "Was macht eine gute Präsentation aus?", "Klare Struktur und Kernaussagen, verständlich für die Zielgruppe", "Möglichst viel Text pro Folie", "Keine Vorbereitung")
    ],
    h_doc2: [
      Q(2, "Für wen schreibt man eine Benutzerdokumentation?", "Für Anwender*innen – mit Aufgaben statt Codedetails", "Für den Compiler", "Nur für Entwickler*innen"),
      Q(3, "Welchen Vorteil hat Dokumentation im Repository (z. B. README.md)?", "Sie wird zusammen mit dem Code versioniert und gepflegt", "Sie ist für niemanden sichtbar", "Sie ersetzt Tests")
    ],
    b_orm: [
      Q(2, "Wofür steht LINQ?", "Language Integrated Query", "Linked Internet Query", "Low Index Query"),
      Q(2, "Was ist eine Migration in Entity Framework Core?", "Eine versionierte Änderung des Datenbankschemas aus dem Code-Modell", "Ein Serverumzug", "Ein Backup"),
      Q(3, "Was ist das N+1-Problem?", "Für jede Zeile einer Liste wird eine weitere Datenbankabfrage ausgeführt", "Ein Rundungsfehler", "Ein Indexfehler"),
      Q(3, "Was bewirkt Include() in EF Core?", "Es lädt verknüpfte Entitäten in derselben Abfrage mit (Eager Loading)", "Es fügt Datensätze ein", "Es erzeugt einen Index")
    ],
    b_model2: [
      Q(2, "Wozu formuliert man Testdaten?", "Um Funktionen mit realistischen Fällen und Grenzfällen prüfen zu können", "Damit die Datenbank voll aussieht", "Für das Marketing")
    ],
    b_indep: [
      Q(2, "Was ist ein View in SQL?", "Eine gespeicherte Abfrage, die wie eine Tabelle genutzt wird", "Ein Bildschirmfenster", "Eine Kopie der Datenbank"),
      Q(3, "Was bedeutet referentielle Integrität?", "Fremdschlüssel verweisen nur auf existierende Datensätze", "Alle Tabellen haben gleich viele Zeilen", "Alle Daten sind verschlüsselt")
    ],
    c_net: [
      Q(1, "Was ist DNS?", "Ein Dienst, der Domainnamen in IP-Adressen auflöst", "Ein Datenbanksystem", "Ein Verschlüsselungsverfahren"),
      Q(2, "Was ist eine Session?", "Serverseitig gespeicherter Zustand einer Benutzer*in über mehrere Anfragen", "Ein Datenbankindex", "Ein Netzwerkkabel"),
      Q(3, "Was bedeuten „Sticky Sessions“ beim Load Balancing?", "Anfragen einer Benutzer*in gehen immer an denselben Server", "Sessions laufen nie ab", "Cookies werden verschlüsselt"),
      Q(3, "Welches Cookie-Attribut verhindert den Zugriff per JavaScript?", "HttpOnly", "Secure", "Path")
    ],
    c_iface2: [
      Q(2, "Welches Datumsformat ist für Schnittstellen empfehlenswert?", "ISO 8601, z. B. 2026-11-27T14:00:00Z", "27.11.26", "Nov 27th"),
      Q(3, "Was ist bei Schnittstellen mit Geldbeträgen wichtig?", "Ein exakter Datentyp (Dezimal oder Ganzzahl in Cent) und die Angabe der Währung", "float verwenden", "Beträge als Text mit Komma übertragen")
    ],
    d_design: [
      Q(2, "Was ist ein Memory Leak?", "Speicher wird belegt und nie wieder freigegeben", "Ein Datenleck im Internet", "Ein besonders schneller Cache"),
      Q(2, "Was ist Caching?", "Häufig benötigte Daten zwischenspeichern, um schneller darauf zuzugreifen", "Daten löschen", "Daten verschlüsseln"),
      Q(3, "Wozu dient Connection Pooling?", "Datenbankverbindungen wiederverwenden statt ständig neu aufzubauen", "Verbindungen verschlüsseln", "Mehr Benutzer anlegen")
    ],
    d_tech: [
      Q(2, "Wonach bewertest du eine neue Technologie für ein Projekt?", "Reife, Community, Lizenz, Passung zu den Anforderungen und Know-how im Team", "Beliebtheit in sozialen Medien", "Immer die neueste wählen")
    ],
    e_exec: [
      Q(2, "Was gehört in einen Fehlerbericht?", "Schritte zur Reproduktion, erwartetes und tatsächliches Ergebnis, Umgebung", "Nur „geht nicht“", "Der Name der schuldigen Person"),
      Q(3, "Was unterscheidet Schweregrad und Priorität eines Fehlers?", "Schweregrad = Auswirkung, Priorität = Dringlichkeit der Behebung", "Beides ist dasselbe", "Die Priorität legt immer die Tester*in fest")
    ],
    e_manage: [
      Q(3, "Was ist ein Testendekriterium?", "Eine vorher festgelegte Bedingung, wann genug getestet wurde", "Wenn die Tester*in müde ist", "Wenn keine Zeit mehr ist"),
      Q(3, "Ein Test zeigt einen Fehler an der Schnittstelle zu einem anderen System. Was tust du?", "Ursache eingrenzen, betroffene Teams informieren und Auswirkungen auf das Gesamtprojekt bewerten", "Den Test löschen", "Nur im eigenen Code suchen und nichts melden")
    ],
    a_indep: [
      Q(2, "Was ist ein Code-Review?", "Andere prüfen Änderungen vor dem Zusammenführen auf Fehler und Qualität", "Ein Compilerlauf", "Eine Kundenbewertung"),
      Q(3, "Was ist Dependency Injection?", "Abhängigkeiten werden von außen übergeben statt intern erzeugt", "Ein Sicherheitsangriff", "Eine SQL-Funktion"),
      Q(3, "Was bewirken async/await in C#?", "Asynchrone Ausführung, ohne den aufrufenden Thread zu blockieren", "Code wird übersprungen", "Mehrere Datenbanken werden parallel gestartet")
    ],
    a_ux: [
      Q(2, "Was bedeutet Barrierefreiheit (Accessibility)?", "Anwendungen sind auch für Menschen mit Einschränkungen nutzbar", "Die App ist kostenlos", "Die App hat keine Anmeldung"),
      Q(2, "Was ist ein Wireframe?", "Eine einfache Skizze der Seitenstruktur ohne Design-Details", "Ein Netzwerkkabel", "Das fertige Design"),
      Q(3, "Welches Kontrastverhältnis verlangt WCAG (Stufe AA) mindestens für normalen Text?", "4,5 : 1", "1,5 : 1", "10 : 1")
    ],
    a_pro: [
      Q(2, "Was ist technische Schuld (Technical Debt)?", "Künftiger Mehraufwand durch schnelle, unsaubere Lösungen heute", "Offene Rechnungen der IT-Abteilung", "Lizenzkosten"),
      Q(3, "Was bedeutet semantische Versionierung (z. B. 2.3.1)?", "MAJOR.MINOR.PATCH – MAJOR steigt bei inkompatiblen Änderungen", "Jahr.Monat.Tag", "Fortlaufende Zufallsnummern")
    ],
    h_law: [
      Q(2, "Welches Recht haben Betroffene nach der DSGVO?", "Auskunft über die zu ihnen gespeicherten Daten", "Kostenlose Software", "Zugang zum Quellcode"),
      Q(2, "Was bedeutet Datenminimierung?", "Nur die Daten erheben, die für den Zweck wirklich nötig sind", "Daten komprimieren", "Alle Daten nach einem Tag löschen"),
      Q(3, "Was ist eine Auftragsverarbeitung nach DSGVO?", "Ein Dienstleister verarbeitet personenbezogene Daten im Auftrag und nach Weisung", "Eine Bestellung im Webshop", "Ein Druckauftrag")
    ],
    h_biz: [
      Q(2, "Was sind Fixkosten?", "Kosten, die unabhängig von der Produktionsmenge anfallen, z. B. Miete", "Kosten pro verkauftem Stück", "Einmalige Strafzahlungen"),
      Q(2, "Was schützt das Urheberrecht bei Software?", "Den Programmcode als geistiges Werk", "Die bloße Idee eines Programms", "Die Hardware"),
      Q(3, "Was unterscheidet Gewährleistung von Garantie?", "Gewährleistung ist gesetzlich vorgeschrieben, eine Garantie ist eine freiwillige Zusage", "Es gibt keinen Unterschied", "Die Garantie ist gesetzlich, die Gewährleistung freiwillig"),
      Q(3, "Was erlaubt die MIT-Lizenz?", "Nutzung, Änderung und Weitergabe – auch kommerziell – mit Lizenzhinweis", "Nur private Nutzung", "Keine Änderungen am Code")
    ],
    l_repeat: [
      Q(2, "Welche Laufzeit hat Bubble Sort im schlechtesten Fall?", "O(n²)", "O(n log n)", "O(n)"),
      Q(2, "Was ist eine binäre Suche?", "Suche in einer sortierten Liste durch wiederholtes Halbieren", "Suche nach Nullen und Einsen", "Lineare Suche von hinten"),
      Q(2, "Was unterscheidet TCP von UDP?", "TCP ist verbindungsorientiert und zuverlässig, UDP verbindungslos ohne Zustellgarantie", "UDP ist immer verschlüsselt", "Es gibt keinen Unterschied"),
      Q(3, "Welches Sortierverfahren ist stabil und garantiert O(n log n)?", "Mergesort", "Quicksort", "Selection Sort"),
      Q(3, "Wie lautet die Subnetzmaske 255.255.255.0 in CIDR-Schreibweise?", "/24", "/16", "/32")
    ],
    l_trial: [
      Q(2, "Wie gehst du eine Aufgabe mit fester Zeit (7 Stunden) am besten an?", "Anforderungen lesen, priorisieren, Kernfunktionen zuerst umsetzen und regelmäßig committen", "Mit dem Design beginnen", "Alles erst am Ende testen")
    ],
    l_sim: [
      Q(1, "Wie beantwortest du eine Prüfungsfrage, bei der du unsicher bist?", "Strukturiert vom Bekannten ausgehen und den Lösungsweg erklären", "Schweigen", "Das Thema wechseln")
    ],
    l_project: [
      Q(3, "Was gehört zur Abgabe eines LAP-Projekts typischerweise dazu?", "Lauffähige Anwendung, Dokumentation und Präsentation des Lösungswegs", "Nur der Quellcode als ZIP", "Nur Screenshots")
    ]
  };
})();
