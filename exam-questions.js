/*
 * Prüfungsfragen für die Semesterprüfungen (zusätzlich zu den Quizfragen in content.js).
 * Schlüssel = Skill-ID. d = Schwierigkeit: 1 = leicht, 2 = mittel, 3 = schwer.
 * Die erste Antwort ist jeweils die richtige (wird beim Anzeigen gemischt).
 * Quizfragen aus content.js ohne d gelten in Prüfungen als „leicht“.
 * Im Editor (✏️) unter „Prüfungsfragen“ pro Skill anpassbar.
 * QI("id", d, …) statt Q(d, …): Frage mit fester ID (schreibt tools/export-questions.js, wenn nötig).
 *
 * Hinweis für neue Fragen: Falsche Antworten sollen plausibel und ungefähr so lang
 * wie die richtige sein – sonst verrät die längste Antwort die Lösung.
 * Prüfen mit:  node tools/check-questions.js
 */
window.SKILL_EXTRAS = window.SKILL_EXTRAS || {};
window.SKILL_EXTRAS.exams = (() => {
  const Q = (d, q, ...options) => ({ d, q, options, answer: 0 });
  const QI = (id, d, q, ...options) => ({ id, d, q, options, answer: 0 });
  return {
    a_lang: [
      Q(1, "Welches Paradigma setzt auf Objekte mit Zustand und Verhalten?", "Objektorientierte Programmierung", "Ereignisgesteuerte Programmierung", "Prozedurale Programmierung", "Logische Programmierung"),
      Q(2, "Welche dieser Sprachen ist statisch typisiert?", "C#", "Python", "JavaScript", "PHP"),
      Q(2, "Was kennzeichnet funktionale Programmierung?", "Funktionen ohne Seiteneffekte, möglichst unveränderliche Daten", "Klassen und Vererbung als zentrales Gestaltungsmittel", "Schrittweise Abarbeitung von Befehlen mit Sprüngen", "Regeln und Fakten, aus denen das Programm Ergebnisse ableitet"),
      Q(3, "Was unterscheidet eine kompilierte von einer interpretierten Sprache?", "Der Code wird vor dem Start vollständig übersetzt", "Kompilierte Sprachen sind immer statisch typisiert", "Interpretierter Code läuft nur in einer virtuellen Maschine", "Kompilierte Programme laufen auf jedem Betriebssystem")
    ],
    a_tools: [
      Q(1, "Wofür nutzt man eine IDE wie Visual Studio?", "Code schreiben, kompilieren und debuggen", "Datenbanken anlegen und Backups planen", "Server im Netzwerk verwalten und überwachen", "Versionen auf einem Git-Server hosten"),
      Q(1, "Mit welchem Werkzeug verwaltet man SQL-Server-Datenbanken typischerweise?", "SQL Server Management Studio", "Visual Studio Code ohne Erweiterungen", "Windows-Ereignisanzeige", "Microsoft Access Runtime"),
      Q(2, "Was macht ein Debugger?", "Er hält das Programm an und zeigt Variablen zur Laufzeit", "Er findet Fehler automatisch und korrigiert den Quellcode", "Er prüft den Code vor dem Kompilieren auf Stilfehler", "Er misst die Testabdeckung einer Anwendung"),
      Q(3, "Was ist ein bedingter Breakpoint?", "Er hält nur an, wenn ein angegebener Ausdruck zutrifft", "Er hält an, sobald eine Ausnahme geworfen wird", "Er hält bei jedem Aufruf der Methode genau einmal kurz an", "Er protokolliert Werte, ohne jemals anzuhalten")
    ],
    a_types: [
      Q(1, "Welcher Datentyp speichert eine Zeichenkette?", "string", "char", "int", "bool"),
      Q(2, "Welcher Wert passt NICHT in einen int (32 Bit)?", "5 000 000 000", "-2 000 000", "2 147 483 647", "-2 147 483 648"),
      Q(2, "Was ergibt 7 / 2 in C#, wenn beide Operanden int sind?", "3", "3.5", "4", "3.0"),
      Q(3, "Warum ist decimal für Geldbeträge besser geeignet als double?", "decimal stellt Dezimalbrüche wie 0,1 exakt dar", "decimal hat einen größeren Wertebereich als double", "double kann keine negativen Beträge speichern", "decimal wird vom Prozessor schneller berechnet")
    ],
    a_csharp: [
      Q(2, "Was ist der Unterschied zwischen Klasse und Objekt?", "Die Klasse ist der Bauplan, das Objekt eine Instanz davon", "Ein Objekt ist eine Klasse ohne Methoden und Eigenschaften", "Eine Klasse existiert erst zur Laufzeit, ein Objekt im Code", "Objekte sind Werttypen, Klassen sind Referenztypen"),
      Q(2, "Welcher Zugriffsmodifizierer macht ein Member nur in der eigenen Klasse sichtbar?", "private", "protected", "internal", "sealed"),
      Q(2, "Wozu dient ein try-catch-Block?", "Um Ausnahmen abzufangen und kontrolliert zu behandeln", "Um Code zu testen, bevor er kompiliert wird", "Um Fehler zur Laufzeit automatisch im Code zu korrigieren", "Um Code nur im Debug-Modus auszuführen"),
      Q(3, "Was passiert, wenn man einen struct einer anderen Variable zuweist?", "Der Wert wird kopiert", "Nur die Referenz wird kopiert", "Beide Variablen teilen sich ein Objekt", "Es entsteht ein Kompilierfehler"),
      Q(3, "Was bewirkt das Schlüsselwort static bei einer Methode?", "Sie gehört zur Klasse und wird ohne Objekt aufgerufen", "Sie kann in abgeleiteten Klassen nicht überschrieben werden", "Ihre lokalen Variablen behalten ihren Wert zwischen Aufrufen", "Sie wird beim Programmstart automatisch einmal ausgeführt")
    ],
    a_clean: [
      Q(1, "Welcher Variablenname ist am aussagekräftigsten?", "invoiceTotal", "total", "totalValueTmp", "tmpSum"),
      Q(2, "Was ist Refactoring?", "Die Struktur verbessern, ohne das Verhalten zu ändern", "Bestehenden Code um neue Funktionen erweitern", "Fehler beheben, die Tester*innen gemeldet haben", "Bestehenden Code in eine andere Programmiersprache übertragen"),
      Q(3, "Was ist ein „Code Smell“?", "Ein Hinweis auf ein mögliches Strukturproblem", "Ein Fehler, den der Compiler als Warnung meldet", "Eine Sicherheitslücke, die ausgenutzt werden kann", "Ein Test, der manchmal grundlos fehlschlägt")
    ],
    b_sql: [
      Q(1, "Mit welchem Befehl ändert man Werte bestehender Datensätze?", "UPDATE", "ALTER", "INSERT", "MODIFY"),
      Q(2, "Welche Funktion zählt Zeilen?", "COUNT()", "SUM()", "MAX()", "LEN()"),
      Q(2, "Was macht GROUP BY?", "Es fasst Zeilen mit gleichen Werten für Aggregate zusammen", "Es sortiert das Ergebnis nach den angegebenen Spaltenwerten", "Es entfernt doppelte Zeilen aus dem Ergebnis", "Es verbindet Tabellen über gemeinsame Spalten"),
      Q(3, "Worin unterscheiden sich WHERE und HAVING?", "WHERE filtert Zeilen vorher, HAVING Gruppen danach", "HAVING filtert Zeilen vorher, WHERE Gruppen danach", "HAVING ist nur zusammen mit einem JOIN erlaubt", "WHERE darf keine Vergleiche mit NULL enthalten"),
      Q(3, "Was liefert SELECT COUNT(spalte), wenn die Spalte NULL-Werte enthält?", "Die Anzahl der Zeilen ohne NULL in dieser Spalte", "Die Anzahl aller Zeilen einschließlich NULL", "NULL, sobald mindestens ein Wert NULL ist", "Einen Fehler, weil NULL nicht gezählt werden kann")
    ],
    b_model1: [
      Q(1, "Was ist ein Primärschlüssel?", "Ein Attribut, das jeden Datensatz eindeutig identifiziert", "Die erste Spalte, die beim Anlegen einer Tabelle definiert wurde", "Ein Attribut, das auf eine andere Tabelle verweist", "Ein Index, der die Tabelle alphabetisch sortiert"),
      Q(2, "Wie bildet man eine n:m-Beziehung relational ab?", "Mit einer Zwischentabelle mit zwei Fremdschlüsseln", "Mit einem Fremdschlüssel in einer der beiden Tabellen", "Mit einem gemeinsamen Primärschlüssel in beiden Tabellen", "Mit einer Spalte, die eine Liste von IDs enthält"),
      Q(3, "Was verlangt die 1. Normalform?", "Atomare Werte, keine Listen in einer Spalte", "Jede Tabelle hat genau einen Fremdschlüssel", "Keine transitiven Abhängigkeiten zum Schlüssel", "Alle Spalten hängen vom ganzen Schlüssel ab"),
      Q(3, "Was verletzt die 3. Normalform?", "Ein Nicht-Schlüsselattribut hängt von einem anderen Nicht-Schlüsselattribut ab", "Ein Attribut hängt nur von einem Teil eines zusammengesetzten Schlüssels ab", "Eine Spalte enthält mehrere Werte, getrennt durch Kommas", "Die Tabelle besitzt einen zusammengesetzten Primärschlüssel")
    ],
    b_access: [
      Q(2, "Warum öffnet man Datenbankverbindungen in C# mit using?", "Damit die Verbindung sicher freigegeben wird", "Damit die Verbindung automatisch verschlüsselt wird", "Damit mehrere Threads sie gleichzeitig nutzen", "Damit SQL-Befehle schneller ausgeführt werden"),
      Q(2, "Was ist SQL-Injection?", "Einschleusen von SQL-Code über ungeprüfte Eingaben", "Gleichzeitiges Ausführen vieler SQL-Abfragen", "Nachträgliches Einfügen von Spalten in eine Tabelle", "Automatisches Ergänzen fehlender Werte durch Defaults"),
      Q(3, "Welcher Aufruf eignet sich für ein INSERT ohne Ergebnismenge?", "ExecuteNonQuery()", "ExecuteReader()", "ExecuteScalar()", "ExecuteXmlReader()")
    ],
    c_formats: [
      Q(2, "Welcher Ausdruck ist gültiges JSON?", "{\"name\": \"Max\", \"alter\": 20}", "{name: \"Max\", alter: 20}", "{'name': 'Max', 'alter': 20}", "{\"name\": \"Max\", \"alter\": 20,}"),
      Q(3, "Womit lässt sich die Struktur eines XML-Dokuments formal festlegen?", "XML Schema (XSD)", "XSLT", "XPath", "Document Object Model (DOM)"),
      Q(3, "Welchen Datentyp kennt JSON NICHT als eigenen Typ?", "Datum", "Zahl", "Boolean", "null")
    ],
    c_api: [
      Q(2, "Was beschreibt eine API-Dokumentation typischerweise?", "Endpunkte, Parameter, Rückgabewerte und Fehler", "Die interne Implementierung jeder Funktion", "Den Aufbau der Datenbank hinter der API", "Die Server und Rechenzentren, auf denen die API betrieben wird"),
      Q(2, "Was ist ein API-Key?", "Ein Schlüssel, mit dem sich ein Client ausweist", "Ein Schlüssel, mit dem Antworten verschlüsselt werden", "Die eindeutige ID eines Endpunkts in der API", "Ein Index, der Abfragen an die API beschleunigt"),
      Q(3, "Was ist ein „Breaking Change“ bei einer API?", "Eine Änderung, nach der bestehende Clients angepasst werden müssen", "Eine Änderung, die einen bekannten Fehler in der API kurzfristig behebt", "Eine Änderung, die vorübergehend zu einem Ausfall führt", "Eine Änderung, die neue optionale Felder hinzufügt")
    ],
    c_exchange: [
      Q(1, "Welches Protokoll überträgt klassisch Dateien zwischen Rechnern?", "FTP", "SMTP", "DNS", "SNMP"),
      Q(2, "Wofür steht der HTTP-Statuscode 500?", "Interner Serverfehler", "Dienst nicht verfügbar", "Ungültige Anfrage", "Nicht autorisiert"),
      Q(2, "Was unterscheidet HTTPS von HTTP?", "HTTPS verschlüsselt die Verbindung mit TLS", "HTTPS komprimiert alle Daten vor dem Senden", "HTTPS nutzt UDP statt TCP für die Übertragung", "HTTPS erlaubt nur GET- und POST-Anfragen"),
      Q(3, "Welche HTTP-Methode ist idempotent und ersetzt eine Ressource vollständig?", "PUT", "POST", "PATCH", "OPTIONS")
    ],
    d_arch1: [
      Q(2, "Was beschreibt eine Schichtenarchitektur?", "Die Aufteilung in Präsentation, Logik und Datenzugriff", "Die Verteilung einer Anwendung auf mehrere Server", "Die Zerlegung einer Anwendung in Microservices", "Die Verteilung der Tabellen auf mehrere getrennte Datenbanken"),
      Q(3, "Welchen Vorteil bringt lose Kopplung?", "Komponenten lassen sich unabhängig ändern und testen", "Komponenten tauschen Daten schneller untereinander aus", "Der Code kommt mit weniger Schnittstellen aus", "Alle Komponenten teilen sich denselben Datenbestand")
    ],
    f_models: [
      Q(1, "Wie heißt das tägliche kurze Abstimmungsmeeting in Scrum?", "Daily Scrum", "Sprint Review", "Sprint Planning", "Retrospektive"),
      Q(2, "Wer priorisiert in Scrum das Product Backlog?", "Product Owner", "Scrum Master", "Entwicklungsteam", "Stakeholder"),
      Q(2, "Was bedeutet DevOps?", "Entwicklung und Betrieb arbeiten eng zusammen und automatisieren", "Entwickler*innen übernehmen zusätzlich die Systemadministration", "Ein Vorgehensmodell mit festen Phasen und Freigaben", "Ein Werkzeug zum automatischen Ausrollen von Software"),
      Q(3, "Was ordnet das V-Modell jeder Entwicklungsphase zu?", "Eine passende Teststufe", "Einen festen Meilenstein", "Eine verantwortliche Rolle", "Ein eigenes Budget")
    ],
    f_git: [
      Q(2, "Was macht git commit?", "Es speichert vorgemerkte Änderungen im lokalen Repository", "Es überträgt Änderungen auf das Remote-Repository", "Es merkt geänderte Dateien für den nächsten gespeicherten Stand vor", "Es führt einen anderen Branch in den aktuellen ein"),
      Q(2, "Was ist ein Merge-Konflikt?", "Zwei Änderungen an derselben Stelle, die Git nicht selbst zusammenführt", "Ein Push, den der Server wegen fehlender Rechte ablehnt", "Ein Branch, der mehrere Commits hinter dem Hauptstand auf dem Server liegt", "Eine Datei, die gleichzeitig gelöscht und umbenannt wurde"),
      Q(3, "Was ist ein Pull Request?", "Eine Anfrage, Änderungen nach Review in einen anderen Branch zu übernehmen", "Der Befehl, mit dem man Änderungen vom Server holt und zusammenführt", "Eine Anfrage an den Server, ein Repository vollständig zu klonen", "Eine automatische Prüfung, die vor jedem Commit ausgeführt wird"),
      Q(3, "Was macht git rebase main auf einem Feature-Branch?", "Es setzt die eigenen Commits auf den aktuellen Stand von main", "Es führt main mit einem zusätzlichen Merge-Commit in den Branch ein", "Es löscht den Feature-Branch nach dem Zusammenführen", "Es überträgt den Feature-Branch auf den Server")
    ],
    g_re1: [
      Q(1, "Was ist eine funktionale Anforderung?", "Was das System tun soll, z. B. „Benutzer*innen können sich anmelden“", "Wie schnell das System auf eine Anfrage antworten muss", "Welche Programmiersprache für die Umsetzung verwendet wird", "Wie viele Benutzer*innen das System gleichzeitig nutzen können"),
      Q(2, "Wozu dient ein Lastenheft?", "Es beschreibt die Anforderungen aus Sicht der Auftraggeber*innen", "Es beschreibt, wie die Auftragnehmer*innen die Lösung umsetzen", "Es listet alle Aufgaben mit Terminen und Verantwortlichen auf", "Es dokumentiert die Testfälle für die Abnahme der Software"),
      Q(3, "Was unterscheidet Lastenheft und Pflichtenheft?", "Lastenheft: WAS (Auftraggeber*in), Pflichtenheft: WIE (Auftragnehmer*in)", "Lastenheft: WIE (Auftragnehmer*in), Pflichtenheft: WAS (Auftraggeber*in)", "Das Lastenheft ist verbindlich, das Pflichtenheft nur eine Empfehlung", "Das Pflichtenheft wird erst nach der Abnahme der Software erstellt")
    ],
    g_cust1: [
      Q(1, "Was ist bei einer Einschulung von Kund*innen wichtig?", "Verständlich erklären und auf Fragen eingehen", "Alle Funktionen vollständig der Reihe nach zeigen", "Fachbegriffe verwenden, damit es professionell wirkt", "Nur das Handbuch übergeben und Zeit sparen"),
      Q(2, "Wie reagierst du zuerst auf eine Beschwerde?", "Zuhören und das Problem genau verstehen", "Sofort erklären, warum das System korrekt ist", "Direkt eine Gutschrift oder Entschädigung anbieten", "Die Beschwerde an die Vorgesetzte weiterleiten")
    ],
    a_multi: [
      Q(2, "Wie heißt in Java der Typ für Zeichenketten?", "String", "string", "Text", "CharSequence[]"),
      Q(2, "Womit werden Java-Projekte häufig gebaut und Abhängigkeiten verwaltet?", "Maven oder Gradle", "NuGet oder MSBuild", "npm oder Yarn", "pip oder Poetry"),
      Q(3, "Was nutzt man in Java üblicherweise anstelle von C#-Properties?", "Getter- und Setter-Methoden", "Öffentliche Felder mit final", "Annotationen wie @Property", "Statische Hilfsklassen")
    ],
    a_web: [
      Q(2, "Was ist eine Razor-View?", "Eine Vorlage aus HTML und C#, serverseitig gerendert", "Eine Komponente, die im Browser per WebAssembly läuft", "Eine JavaScript-Bibliothek zum Erzeugen von HTML", "Eine Klasse, die HTTP-Anfragen entgegennimmt"),
      Q(3, "Was ist Model Binding in ASP.NET Core?", "Anfragedaten werden automatisch Parametern zugeordnet", "Modelle werden automatisch in Datenbanktabellen gespeichert", "Views werden automatisch an das passende Model gebunden", "Validierungsregeln werden automatisch im Browser geprüft"),
      Q(3, "Wozu dient ein Anti-Forgery-Token in Formularen?", "Schutz vor Cross-Site Request Forgery (CSRF)", "Schutz vor Cross-Site Scripting (XSS)", "Schutz vor SQL-Injection über Formularfelder", "Schutz vor doppeltem Absenden des Formulars")
    ],
    a_ui1: [
      Q(1, "Was gehört zu einer guten Formulargestaltung?", "Klare Beschriftungen und verständliche Fehlermeldungen", "Platzhaltertexte anstelle von Beschriftungen", "Alle Felder als Pflichtfelder kennzeichnen", "Fehlermeldungen gesammelt erst nach dem Absenden anzeigen"),
      Q(2, "Warum prüft man Eingaben auch auf dem Server?", "Weil Prüfungen im Browser umgangen werden können", "Weil Browser keine regulären Ausdrücke prüfen können", "Weil Prüfungen im Browser die Seite verlangsamen", "Weil der Server sonst keine Fehlermeldung senden darf")
    ],
    a_legacy: [
      Q(2, "Was hilft am meisten beim Einarbeiten in fremden Code?", "Code lesen, debuggen sowie Tests und Doku nutzen", "Den Code zuerst komplett neu strukturieren", "Nur die Kommentare und Commit-Texte lesen", "Den Code zuerst in eine bekannte Sprache übersetzen"),
      Q(3, "Warum schreibt man vor Änderungen an altem Code Tests?", "Um zu sichern, dass bestehendes Verhalten erhalten bleibt", "Um die Testabdeckung für die Qualitätskennzahl zu erhöhen", "Um den alten Code anschließend gefahrlos zu löschen", "Um herauszufinden, welche Teile am langsamsten sind")
    ],
    b_expert: [
      Q(2, "Was ist eine Transaktion?", "Eine Folge von Operationen, die ganz oder gar nicht wirkt", "Eine Abfrage, die Daten aus mehreren Tabellen verbindet", "Eine Sicherung der Datenbank zu einem festen Zeitpunkt", "Eine gespeicherte Abfrage, die regelmäßig ausgeführt wird"),
      Q(2, "Was ist bei einer Datenmigration besonders wichtig?", "Vorher sichern, Daten bereinigen und das Ergebnis prüfen", "Die alte Datenbank sofort nach dem Kopieren löschen", "Alle Daten unverändert und ohne Prüfung übernehmen", "Die Migration ohne Ankündigung während der Hauptarbeitszeit durchführen"),
      Q(3, "Wie heißen die Pseudo-Tabellen in einem SQL-Server-Trigger?", "inserted und deleted", "old und new", "before und after", "source und target"),
      Q(3, "Wofür steht das „I“ in ACID?", "Isolation", "Integrity", "Indexing", "Idempotence")
    ],
    b_perf: [
      Q(2, "Was zeigt ein Ausführungsplan (Execution Plan)?", "Wie die Datenbank eine Abfrage intern abarbeitet", "Wann geplante Aufträge der Datenbank laufen", "Welche Benutzer*innen eine Abfrage ausführen dürfen", "Welche Abfragen zuletzt am häufigsten liefen"),
      Q(2, "Wie speichert man Passwörter sicher?", "Als gesalzenen Hash mit bcrypt, scrypt oder Argon2", "Mit AES verschlüsselt, Schlüssel in der Konfiguration", "Als SHA-256-Hash ohne Salt für schnelle Prüfung", "Base64-kodiert, damit sie nicht lesbar sind"),
      Q(3, "Welchen Nachteil haben sehr viele Indizes?", "INSERT und UPDATE werden langsamer", "SELECT-Abfragen werden langsamer", "Fremdschlüssel funktionieren nicht mehr", "Die Tabelle kann nicht mehr sortiert werden"),
      Q(3, "Was unterscheidet Hashing von Verschlüsselung?", "Hashing ist nicht umkehrbar, Verschlüsselung schon", "Verschlüsselung ist nicht umkehrbar, Hashing schon", "Hashing braucht einen Schlüssel, Verschlüsselung nicht", "Beide sind umkehrbar, Hashing ist nur schneller")
    ],
    c_rest: [
      Q(1, "Wie sieht eine REST-konforme URL für Kunde 42 aus?", "/kunden/42", "/getKunde?id=42", "/kunden/load/42", "/kunde.php?id=42"),
      Q(2, "Welcher Statuscode passt zu „Ressource erfolgreich angelegt“?", "201", "200", "202", "204"),
      Q(2, "Was beschreibt OpenAPI (Swagger)?", "Eine maschinenlesbare Beschreibung einer REST-API", "Ein Protokoll für den Datenaustausch zwischen Servern", "Ein Framework, das REST-APIs automatisch testet", "Ein Verfahren zur Anmeldung an einer REST-API"),
      Q(3, "Welcher Statuscode bedeutet „nicht authentifiziert“?", "401", "403", "407", "400")
    ],
    c_iface1: [
      Q(2, "Was gehört in eine Schnittstellendefinition?", "Parameter, Datenformate und Fehlerfälle", "Der Quellcode der aufrufenden Anwendung", "Die Datenbankstruktur hinter der Schnittstelle", "Die Namen der zuständigen Entwickler*innen"),
      Q(3, "Warum versioniert man Schnittstellen (z. B. /api/v2)?", "Damit Änderungen bestehende Clients nicht brechen", "Damit Clients immer automatisch die neueste Version nutzen", "Damit der Server alte Anfragen schneller beantwortet", "Damit Anfragen leichter im Log zu finden sind")
    ],
    d_principles: [
      Q(2, "Was besagt das Open/Closed-Prinzip?", "Offen für Erweiterung, geschlossen für Änderung", "Offen für Änderung, geschlossen für Erweiterung", "Öffentliche Methoden, private Felder", "Jede Klasse hat genau eine Aufgabe"),
      Q(2, "Welches Pattern stellt sicher, dass es nur eine Instanz einer Klasse gibt?", "Singleton", "Observer", "Adapter", "Prototype"),
      Q(3, "Was besagt das Dependency-Inversion-Prinzip?", "Module hängen von Abstraktionen statt von konkreten Klassen ab", "Abhängigkeiten werden immer im Konstruktor selbst erzeugt", "Unterklassen müssen ihre Basisklasse ersetzen können", "Schnittstellen sollen klein und spezifisch gehalten werden"),
      Q(3, "Welches Pattern benachrichtigt abhängige Objekte bei Zustandsänderungen?", "Observer", "Strategy", "Decorator", "Mediator")
    ],
    d_arch2: [
      Q(2, "Was zeigt ein UML-Klassendiagramm?", "Klassen mit Attributen, Methoden und Beziehungen", "Den zeitlichen Nachrichtenaustausch zwischen Objekten", "Die Zustände eines Objekts und ihre Übergänge", "Die Abläufe und Entscheidungen eines Prozesses"),
      Q(3, "Was beschreibt ein UML-Sequenzdiagramm?", "Den zeitlichen Nachrichtenaustausch zwischen Objekten", "Die Klassen eines Systems mit ihren Beziehungen", "Die Verteilung der Software auf Hardwareknoten", "Die Anwendungsfälle des Systems aus Sicht der Benutzer*innen")
    ],
    e_basics: [
      Q(2, "Was ist ein Mock in Unit Tests?", "Ein Ersatzobjekt, das eine Abhängigkeit simuliert", "Ein Test, der absichtlich fehlschlägt", "Eine Sammlung fester Testdaten in einer eigenen Datei", "Ein Protokoll aller ausgeführten Testfälle"),
      Q(2, "Wofür steht das AAA-Muster in Unit Tests?", "Arrange, Act, Assert", "Assert, Act, Arrange", "Analyze, Apply, Assert", "Arrange, Assert, Archive"),
      Q(2, "Was prüft ein Integrationstest?", "Das Zusammenspiel mehrerer Komponenten", "Eine einzelne Methode isoliert von allem", "Die Anwendung unter sehr hoher Last", "Die Oberfläche aus Sicht der Benutzer*in"),
      Q(2, "Was ist Testabdeckung (Code Coverage)?", "Der Anteil des Codes, den Tests ausführen", "Der Anteil der Anforderungen mit Testfall", "Der Anteil der Tests, die erfolgreich sind", "Der Anteil der Fehler, die Tests finden"),
      Q(3, "Was ist ein Regressionstest?", "Prüfen, ob Bestehendes nach Änderungen noch funktioniert", "Prüfen, wie sich das System unter hoher Last verhält", "Prüfen, ob eine neue Funktion die Anforderung erfüllt", "Prüfen, ob die Anwendung auf allen Browsern läuft")
    ],
    e_concept: [
      Q(1, "Was ist ein Testfall?", "Vorbedingungen, Eingaben und erwartetes Ergebnis", "Ein beim Testen gefundener und gemeldeter Fehler", "Eine Umgebung, auf der Tests ausgeführt werden", "Eine Sammlung aller Tests für ein Release"),
      Q(2, "Was ist eine Grenzwertanalyse?", "Testen an den Rändern von Wertebereichen", "Testen, bis das System unter Last ausfällt", "Testen mit zufällig erzeugten Eingaben", "Testen nur der häufigsten Anwendungsfälle"),
      Q(3, "Was ist Äquivalenzklassenbildung?", "Eingaben mit gleichem Verhalten gruppieren und je einen Wert testen", "Alle möglichen Eingabewerte vollständig nacheinander testen", "Tests nach ihrer Priorität in gleich große Gruppen einteilen", "Testergebnisse verschiedener Versionen miteinander vergleichen")
    ],
    e_tosca: [
      Q(2, "Was ist ein Vorteil automatisierter Tests?", "Sie lassen sich schnell und beliebig oft wiederholen", "Sie ersetzen manuelle und explorative Tests vollständig", "Sie müssen nach Änderungen nie angepasst werden", "Sie finden auch Fehler, für die es keinen Testfall gibt"),
      Q(3, "Was bedeutet modellbasiertes Testen, wie es Tosca verwendet?", "Tests werden aus einem Modell der Anwendung zusammengesetzt", "Tests werden aus dem Datenbankmodell automatisch erzeugt", "Tests prüfen, ob der Code dem UML-Modell entspricht", "Tests werden von einem KI-Modell selbstständig geschrieben")
    ],
    f_deliver: [
      Q(2, "Was ist Continuous Integration?", "Änderungen häufig zusammenführen, automatisch bauen und testen", "Änderungen automatisch und ohne Freigabe in Produktion ausrollen", "Alle Entwickler*innen arbeiten gemeinsam auf einem Branch", "Fehler werden laufend im Ticketsystem erfasst und priorisiert"),
      Q(3, "Was ist eine Staging-Umgebung?", "Eine produktionsnahe Umgebung zum Testen vor dem Go-live", "Die lokale Umgebung, in der Entwickler*innen arbeiten", "Eine Umgebung nur für automatisierte Unit Tests", "Die Umgebung, in der Kund*innen produktiv arbeiten")
    ],
    f_qs1: [
      Q(2, "Warum dokumentiert man durchgeführte Tests?", "Für Nachvollziehbarkeit und als Qualitätsnachweis", "Damit die Tests später nicht wiederholt werden müssen", "Damit die Entwickler*innen keine Tests schreiben müssen", "Damit die Testabdeckung automatisch berechnet wird"),
      Q(2, "Was unterscheidet Server- und Clientanwendungen?", "Server stellen Dienste bereit, Clients nutzen sie", "Server laufen im Browser, Clients auf dem Rechner", "Clients speichern alle Daten, Server nur Kopien", "Server haben eine Oberfläche, Clients nicht")
    ],
    f_rollout1: [
      Q(2, "Was ist ein Rollback?", "Zurücksetzen auf die vorherige funktionierende Version", "Schrittweises Ausrollen an immer mehr Benutzer*innen", "Erneutes Ausrollen derselben Version auf alle Server", "Automatisches Neustarten nach einem Absturz"),
      Q(2, "Was gehört zu einem Roll-out-Plan?", "Zeitpunkt, Schritte, Verantwortliche und Rückfallplan", "Der vollständige Quellcode der neuen Version", "Die vollständige Liste aller Commits seit der letzten Version", "Die Testfälle aller Unit Tests der Anwendung"),
      Q(3, "Welchen Vorteil hat ein Blue-Green-Deployment?", "Umschalten ohne Ausfall und schnelles Zurückschalten", "Es braucht nur eine einzige Server-Umgebung", "Neue Versionen müssen vorher nicht getestet werden", "Datenbankänderungen werden automatisch rückgängig gemacht")
    ],
    f_qs2: [
      Q(2, "Was ist ein Ziel von Qualitätsmanagement?", "Prozesse so gestalten, dass Ergebnisse die Anforderungen zuverlässig erfüllen", "Fehler erst am Ende des Projekts durch eine umfangreiche Endkontrolle finden", "Möglichst viele Kennzahlen erheben und regelmäßig berichten", "Verantwortliche für aufgetretene Fehler eindeutig feststellen"),
      Q(3, "Wofür steht der PDCA-Zyklus?", "Plan, Do, Check, Act", "Plan, Develop, Control, Approve", "Prepare, Do, Check, Archive", "Plan, Deliver, Correct, Act")
    ],
    f_rollout2: [
      Q(3, "Was prüfst du direkt nach einem Roll-out?", "Kernfunktionen, Logs und Monitoring (Smoke-Test)", "Den vollständigen Regressionstest aller Funktionen", "Nur, ob der Server noch auf Ping antwortet", "Die Codequalität der neu ausgerollten Version")
    ],
    g_re2: [
      Q(2, "Wie ist eine User Story typischerweise aufgebaut?", "Als <Rolle> möchte ich <Ziel>, damit <Nutzen>", "Gegeben <Zustand>, wenn <Aktion>, dann <Ergebnis>", "Wer <Rolle>, was <Aufgabe>, bis wann <Termin>", "Problem <Ist>, Lösung <Soll>, Aufwand <Stunden>"),
      Q(3, "Was sind Akzeptanzkriterien?", "Prüfbare Bedingungen, wann eine Anforderung erfüllt ist", "Bedingungen, unter denen ein Sprint begonnen werden darf", "Kriterien, nach denen das Backlog priorisiert wird", "Vorgaben, wie der Code formatiert sein muss")
    ],
    g_re3: [
      Q(2, "Was prüfst du, wenn du eine Anforderung auf Umsetzbarkeit prüfst?", "Technische Machbarkeit, Aufwand und Abhängigkeiten", "Ob sie sprachlich korrekt und eindeutig formuliert ist", "Ob sie von der Geschäftsführung unterschrieben wurde", "Ob sie bereits in einem früheren Projekt umgesetzt wurde"),
      Q(3, "Wofür steht die MoSCoW-Priorisierung?", "Must, Should, Could, Won't", "Must, Shall, Can, Will", "Major, Small, Critical, Weak", "Must, Simple, Complex, Wish")
    ],
    g_re4: [
      Q(3, "Was gehört zu einer gut vorbereiteten Abstimmungsbesprechung?", "Agenda, Ziel, passende Teilnehmende und ein Protokoll", "Möglichst viele Beteiligte, damit niemand fehlt", "Eine offene Diskussion ohne festgelegte Themen", "Eine Präsentation, die alle Details vollständig zeigt"),
      Q(3, "Welches Grundprinzip gilt für Zugriffsregeln?", "Least Privilege – nur so viele Rechte wie nötig", "Need to Share – Rechte großzügig im Team teilen", "Default Allow – alles erlaubt, was nicht verboten ist", "Role Inheritance – alle erben die Rechte der Leitung")
    ],
    g_cust2: [
      Q(2, "Was ist das Ziel einer Lösungsberatung?", "Die passende Lösung für das Problem der Kund*innen finden", "Die technisch modernste verfügbare Lösung empfehlen", "Die Lösung mit dem höchsten Umsatz für die Firma wählen", "Die Wünsche der Kund*innen ungeprüft übernehmen")
    ],
    g_cust3: [
      Q(2, "Was bedeutet aktives Zuhören?", "Aufmerksam zuhören, nachfragen und zusammenfassen", "Sofort passende Lösungen und Beispiele vorschlagen", "Schweigend zuhören und sich alles genau notieren", "Eigene Erfahrungen zu ähnlichen Fällen einbringen"),
      Q(3, "Welche Fragetechnik eignet sich, um Bedürfnisse zu erkunden?", "Offene Fragen (Wie? Was? Warum?)", "Geschlossene Fragen (Ja/Nein)", "Alternativfragen (A oder B?)", "Suggestivfragen (Sie wollen doch …?)")
    ],
    h_sys: [
      Q(2, "Wofür nutzt man ein Ticketsystem?", "Anfragen und Störungen erfassen, zuweisen und nachverfolgen", "Arbeitszeiten der Mitarbeitenden erfassen und abrechnen", "Quellcode versionieren und Änderungen zusammenführen", "Server überwachen und bei Ausfällen alarmieren")
    ],
    h_pm1: [
      Q(1, "Was ist ein Meilenstein?", "Ein Zeitpunkt, an dem ein wichtiges Zwischenergebnis vorliegt", "Eine besonders große Aufgabe, die mehrere Wochen Arbeit erfordert", "Ein Arbeitspaket, das nur eine Person bearbeitet", "Ein Abschnitt des Projektbudgets für eine Phase"),
      Q(2, "Was zeigt ein Gantt-Diagramm?", "Aufgaben als Balken auf einer Zeitachse", "Die Zuständigkeiten in einer Matrix", "Die Abhängigkeiten als Netz ohne Zeitachse", "Den Arbeitsfortschritt als Kurve")
    ],
    h_pm2: [
      Q(3, "Was ist der kritische Pfad?", "Die Aufgabenfolge, deren Verzögerung das Projektende verschiebt", "Die Aufgaben mit dem höchsten technischen Risiko im Projekt", "Die Aufgaben, die die meisten Ressourcen binden", "Die Abfolge von Freigaben durch die Projektleitung")
    ],
    h_doc1: [
      Q(1, "Was macht eine gute Präsentation aus?", "Klare Struktur und Kernaussagen für die Zielgruppe", "Möglichst vollständiger Text auf jeder einzelnen Folie", "Viele Animationen, damit die Aufmerksamkeit bleibt", "Alle Details, damit keine Fragen offen bleiben")
    ],
    h_doc2: [
      Q(2, "Für wen schreibt man eine Benutzerdokumentation?", "Für Anwender*innen – mit Aufgaben statt Codedetails", "Für Entwickler*innen – mit Klassen und Schnittstellen", "Für Administrator*innen – mit Installation und Betrieb", "Für die Projektleitung – mit Aufwand und Kosten"),
      Q(3, "Welchen Vorteil hat Dokumentation im Repository (z. B. README.md)?", "Sie wird zusammen mit dem Code versioniert und gepflegt", "Sie wird automatisch aus den Kommentaren erzeugt", "Sie ist nur für Personen mit Schreibrechten sichtbar", "Sie wird beim Build automatisch auf Fehler geprüft")
    ],
    b_orm: [
      Q(2, "Wofür steht LINQ?", "Language Integrated Query", "Linked Integrated Query", "Language Indexed Query", "Library for Integrated Queries"),
      Q(2, "Was ist eine Migration in Entity Framework Core?", "Eine versionierte Schemaänderung aus dem Code-Modell", "Der Umzug einer Datenbank auf einen anderen Server", "Das Kopieren aller Daten in eine neue Datenbank", "Die Umstellung von EF 6 auf EF Core im Projekt"),
      Q(3, "Was ist das N+1-Problem?", "Für jedes Element einer Liste folgt eine weitere Abfrage", "Eine Abfrage liefert genau einen Datensatz zu viel", "Ein Index wird bei jeder weiteren Abfrage neu erstellt", "Jede Änderung erzeugt eine zusätzliche Migration"),
      Q(3, "Was bewirkt Include() in EF Core?", "Es lädt verknüpfte Entitäten in derselben Abfrage mit", "Es fügt eine neue Entität in den Kontext ein", "Es lädt verknüpfte Daten erst beim ersten Zugriff", "Es erzeugt einen Index auf der Navigationseigenschaft")
    ],
    b_model2: [
      Q(2, "Wozu formuliert man Testdaten?", "Um Funktionen mit realistischen Fällen und Grenzfällen zu prüfen", "Um die Datenbank vor dem Go-live vollständig mit Echtdaten zu befüllen", "Um die Performance der Datenbank im Betrieb zu überwachen", "Um Benutzer*innen eine Vorlage für ihre Eingaben zu geben")
    ],
    b_indep: [
      Q(2, "Was ist ein View in SQL?", "Eine gespeicherte Abfrage, die wie eine Tabelle genutzt wird", "Eine physische Kopie einer Tabelle für schnellere Abfragen", "Ein Index, der mehrere Spalten zusammenfasst", "Eine gespeicherte Prozedur ohne Parameter"),
      Q(3, "Was bedeutet referentielle Integrität?", "Fremdschlüssel verweisen nur auf existierende Datensätze", "Jeder Datensatz hat einen eindeutigen Primärschlüssel", "Alle Spalten einer Tabelle haben einen Standardwert", "Änderungen werden in einem Protokoll mitgeschrieben")
    ],
    c_net: [
      Q(1, "Was ist DNS?", "Ein Dienst, der Domainnamen in IP-Adressen auflöst", "Ein Dienst, der Rechnern automatisch IP-Adressen zuteilt", "Ein Protokoll, das Webseiten verschlüsselt überträgt", "Ein Verfahren, das Pakete zum Zielnetz weiterleitet"),
      Q(2, "Was ist eine Session?", "Serverseitig gespeicherter Zustand einer Benutzer*in", "Eine dauerhafte Verbindung zwischen Browser und Server", "Ein im Browser gespeicherter Schlüssel zur Anmeldung", "Ein Zeitraum, in dem der Server Anfragen annimmt"),
      Q(3, "Was bedeuten „Sticky Sessions“ beim Load Balancing?", "Anfragen einer Benutzer*in gehen immer an denselben Server", "Sessions werden auf alle Server gleichzeitig repliziert", "Sessions bleiben auch nach dem Abmelden noch gültig", "Der Load Balancer speichert alle Sessions selbst"),
      Q(3, "Welches Cookie-Attribut verhindert den Zugriff per JavaScript?", "HttpOnly", "Secure", "SameSite", "Domain")
    ],
    c_iface2: [
      Q(2, "Welches Datumsformat ist für Schnittstellen empfehlenswert?", "ISO 8601, z. B. 2026-11-27T14:00:00Z", "Deutsches Format, z. B. 27.11.2026 14:00", "US-Format, z. B. 11/27/2026 2:00 PM", "Freitext, z. B. 27. November 2026"),
      Q(3, "Was ist bei Schnittstellen mit Geldbeträgen wichtig?", "Ein exakter Datentyp und die Angabe der Währung", "Ein Gleitkommatyp wie double für hohe Genauigkeit", "Beträge immer auf ganze Euro runden und übertragen", "Beträge als formatierten Text wie „1.234,50 €“")
    ],
    d_design: [
      Q(2, "Was ist ein Memory Leak?", "Speicher wird belegt und nie wieder freigegeben", "Vertrauliche Daten gelangen aus dem Speicher nach außen", "Der Stack läuft wegen zu tiefer Rekursion über", "Zwei Threads schreiben gleichzeitig in denselben Speicher"),
      Q(2, "Was ist Caching?", "Häufig benötigte Daten für schnelleren Zugriff zwischenspeichern", "Daten in kleinere Pakete aufteilen und nacheinander einzeln übertragen", "Daten vor dem Speichern komprimieren, um Platz zu sparen", "Daten regelmäßig auf einen zweiten Server spiegeln"),
      Q(3, "Wozu dient Connection Pooling?", "Verbindungen wiederverwenden statt ständig neu aufbauen", "Mehrere Datenbanken über eine Verbindung ansprechen", "Verbindungen automatisch verschlüsseln und prüfen", "Abfragen auf mehrere Datenbankserver verteilen")
    ],
    d_tech: [
      Q(2, "Wonach bewertest du eine neue Technologie für ein Projekt?", "Reife, Lizenz, Passung zu den Anforderungen und Team-Know-how", "Vor allem danach, wie neu und modern die Technologie ist", "Danach, welche Technologie große Konzerne gerade einsetzen", "Danach, ob sie in Benchmarks die schnellste Lösung ist")
    ],
    e_exec: [
      Q(2, "Was gehört in einen Fehlerbericht?", "Reproduktionsschritte, erwartetes und tatsächliches Ergebnis", "Eine begründete Vermutung, welche Codezeile den Fehler verursacht", "Der Name der Person, die den Code zuletzt geändert hat", "Eine Schätzung, wie lange die Behebung dauern wird"),
      Q(3, "Was unterscheidet Schweregrad und Priorität eines Fehlers?", "Schweregrad = Auswirkung, Priorität = Dringlichkeit der Behebung", "Schweregrad = Dringlichkeit, Priorität = Auswirkung des Fehlers", "Der Schweregrad wird geschätzt, die Priorität gemessen", "Beide bewerten dasselbe, nur aus verschiedenen Rollen")
    ],
    e_manage: [
      Q(3, "Was ist ein Testendekriterium?", "Eine vorab festgelegte Bedingung, wann genug getestet wurde", "Der Zeitpunkt, an dem das geplante Testbudget vollständig aufgebraucht ist", "Der letzte Testfall in der geplanten Testreihenfolge", "Die Freigabe der Software durch die Projektleitung"),
      Q(3, "Ein Test zeigt einen Fehler an der Schnittstelle zu einem anderen System. Was tust du?", "Ursache eingrenzen, betroffene Teams informieren, Auswirkungen bewerten", "Den eigenen Code so anpassen, dass der Test wieder erfolgreich ist", "Den Test als instabil markieren und beim nächsten Lauf wiederholen", "Das andere Team informieren und den Fehler dort vollständig abgeben")
    ],
    a_indep: [
      Q(2, "Was ist ein Code-Review?", "Andere prüfen Änderungen vor dem Zusammenführen", "Ein Werkzeug prüft den Code auf Stilverletzungen", "Kund*innen bewerten die neue Version der Software", "Die Entwickler*in testet die eigene Änderung"),
      Q(3, "Was ist Dependency Injection?", "Abhängigkeiten werden von außen übergeben statt selbst erzeugt", "Abhängigkeiten werden beim Kompilieren in den Code kopiert", "Pakete werden automatisch aus dem Internet nachgeladen", "Schadcode wird über eine Bibliothek eingeschleust"),
      Q(3, "Was bewirken async/await in C#?", "Warten auf Ergebnisse, ohne den aufrufenden Thread zu blockieren", "Die Methode läuft garantiert in einem neuen, eigenen Hintergrund-Thread", "Mehrere Aufrufe werden automatisch parallel ausgeführt", "Ausnahmen in der Methode werden still ignoriert")
    ],
    a_ux: [
      Q(2, "Was bedeutet Barrierefreiheit (Accessibility)?", "Anwendungen sind auch mit Einschränkungen nutzbar", "Anwendungen laufen auf allen Geräten und Browsern", "Anwendungen sind ohne Anmeldung frei zugänglich", "Anwendungen laden auch bei langsamer Verbindung"),
      Q(2, "Was ist ein Wireframe?", "Eine einfache Skizze der Seitenstruktur ohne Design-Details", "Ein klickbarer Prototyp mit fertigem Design, Farben und Schriften", "Eine Vorlage für Farben, Schriften und Abstände", "Ein Diagramm der Datenflüsse zwischen den Seiten"),
      Q(3, "Welches Kontrastverhältnis verlangt WCAG (Stufe AA) mindestens für normalen Text?", "4,5 : 1", "3 : 1", "7 : 1", "2,5 : 1")
    ],
    a_pro: [
      Q(2, "Was ist technische Schuld (Technical Debt)?", "Künftiger Mehraufwand durch schnelle, unsaubere Lösungen", "Laufende Kosten für Lizenzen, die jedes Jahr erneut anfallen", "Aufwand für Fehler, die Kund*innen gemeldet haben", "Veraltete Hardware, die ersetzt werden muss"),
      Q(3, "Was bedeutet semantische Versionierung (z. B. 2.3.1)?", "MAJOR.MINOR.PATCH – MAJOR steigt bei inkompatiblen Änderungen", "MAJOR.MINOR.PATCH – PATCH steigt bei neuen Funktionen", "JAHR.MONAT.BUILD – die Version zeigt das Erscheinungsdatum", "RELEASE.SPRINT.COMMIT – jede Stelle zählt Ereignisse")
    ],
    h_law: [
      Q(2, "Welches Recht haben Betroffene nach der DSGVO?", "Auskunft über die zu ihnen gespeicherten Daten", "Einsicht in den Quellcode der verarbeitenden Software", "Entschädigung für jede Speicherung ihrer Daten", "Kostenlose Nutzung der Dienste des Unternehmens"),
      Q(2, "Was bedeutet Datenminimierung?", "Nur die Daten erheben, die für den Zweck nötig sind", "Daten komprimieren, damit sie weniger Platz brauchen", "Daten nach einer festen Frist automatisch löschen", "Daten nur verschlüsselt und anonymisiert speichern"),
      Q(3, "Was ist eine Auftragsverarbeitung nach DSGVO?", "Ein Dienstleister verarbeitet Daten im Auftrag und nach Weisung", "Ein Unternehmen verarbeitet Daten ausschließlich für eigene Zwecke", "Zwei Unternehmen legen Zweck und Mittel gemeinsam fest", "Betroffene beauftragen ein Unternehmen mit der Löschung")
    ],
    h_biz: [
      Q(2, "Was sind Fixkosten?", "Kosten, die unabhängig von der Menge anfallen, z. B. Miete", "Kosten, die mit jeder zusätzlich produzierten Einheit steigen", "Kosten, die nur einmal bei der Gründung anfallen", "Kosten, die einem Produkt direkt zugeordnet werden"),
      Q(2, "Was schützt das Urheberrecht bei Software?", "Den Programmcode als geistiges Werk", "Die zugrunde liegende Idee des Programms", "Die verwendeten Algorithmen als solche", "Den Namen und das Logo des Produkts"),
      Q(3, "Was unterscheidet Gewährleistung von Garantie?", "Gewährleistung ist gesetzlich, Garantie eine freiwillige Zusage", "Garantie ist gesetzlich, Gewährleistung eine freiwillige Zusage", "Gewährleistung gilt nur für Software, Garantie für Hardware", "Gewährleistung gilt ein Jahr, Garantie immer zwei Jahre"),
      Q(3, "Was erlaubt die MIT-Lizenz?", "Nutzung, Änderung und Weitergabe – auch kommerziell – mit Lizenzhinweis", "Nutzung und Änderung, aber Weitergabe nur unter derselben Lizenz und mit Quellcode", "Nutzung und Weitergabe, aber keine Änderungen am Quellcode", "Nutzung nur für private und nicht-kommerzielle Zwecke")
    ],
    l_repeat: [
      Q(2, "Welche Laufzeit hat Bubble Sort im schlechtesten Fall?", "O(n²)", "O(n log n)", "O(n)", "O(2ⁿ)"),
      Q(2, "Was ist eine binäre Suche?", "Suche in einer sortierten Liste durch wiederholtes Halbieren", "Suche in einer unsortierten Liste durch Vergleich aller Werte", "Suche in einem Baum, der nur Nullen und Einsen enthält", "Suche, die gleichzeitig von vorne und hinten beginnt"),
      Q(2, "Was unterscheidet TCP von UDP?", "TCP sichert die Zustellung, UDP nicht", "UDP sichert die Zustellung, TCP nicht", "TCP verschlüsselt Daten, UDP nicht", "UDP arbeitet auf Schicht 3, TCP auf 4"),
      Q(3, "Welches Sortierverfahren ist stabil und garantiert O(n log n)?", "Mergesort", "Quicksort", "Heapsort", "Insertion Sort"),
      Q(3, "Wie lautet die Subnetzmaske 255.255.255.0 in CIDR-Schreibweise?", "/24", "/16", "/8", "/28")
    ],
    l_trial: [
      Q(2, "Wie gehst du eine Aufgabe mit fester Zeit (7 Stunden) am besten an?", "Anforderungen lesen, priorisieren, Kernfunktionen zuerst umsetzen", "Zuerst die Oberfläche vollständig gestalten, dann die Logik", "Alle Anforderungen gleichzeitig beginnen, um Zeit zu sparen", "Zuerst eine vollständige Dokumentation schreiben, danach programmieren")
    ],
    l_sim: [
      Q(1, "Wie beantwortest du eine Prüfungsfrage, bei der du unsicher bist?", "Vom Bekannten ausgehen und den Lösungsweg erklären", "Eine kurze Antwort geben und auf die nächste Frage warten", "Möglichst viele Fachbegriffe zum Thema aufzählen", "Offen sagen, dass das Thema nicht gelernt wurde")
    ],
    l_project: [
      Q(3, "Was gehört zur Abgabe eines LAP-Projekts typischerweise dazu?", "Lauffähige Anwendung, Dokumentation und Präsentation", "Der Quellcode als ZIP-Datei ohne weitere Unterlagen", "Eine Liste aller Commits mit Zeitstempeln", "Screenshots der Anwendung und eine Kurzbeschreibung")
    ],
    i_safety: [
      Q(1, "Was ist bei einem Arbeitsunfall als Erstes zu tun?", "Eigene Sicherheit prüfen, Gefahrenquelle sichern, dann Hilfe leisten", "Sofort den Unfallbericht für die Versicherung ausfüllen", "Zuerst die Arbeitsergebnisse speichern und das Gerät ausschalten", "Abwarten, bis eine Ersthelferin oder ein Ersthelfer eintrifft"),
      Q(2, "Welche Bildschirmposition gilt als ergonomisch?", "Oberkante etwa auf Augenhöhe, rund eine Armlänge entfernt", "Deutlich über Augenhöhe, damit der Kopf aufrecht bleibt", "Möglichst nah am Gesicht, damit kleine Schrift lesbar ist", "Seitlich neben der Tastatur, damit Platz für Unterlagen bleibt"),
      Q(3, "Welches Gesetz regelt in Österreich den Arbeitnehmerschutz allgemein?", "ArbeitnehmerInnenschutzgesetz (ASchG)", "Kinder- und Jugendlichen-Beschäftigungsgesetz", "Berufsausbildungsgesetz (BAG)", "Gleichbehandlungsgesetz (GlBG)")
    ],
    i_hw: [
      Q(1, "Welche Komponente führt die Befehle eines Programms aus?", "Die CPU (Prozessor)", "Der Arbeitsspeicher (RAM)", "Die Grafikkarte (GPU)", "Das Netzteil"),
      Q(2, "Was passiert mit dem Inhalt des Arbeitsspeichers beim Ausschalten?", "Er geht verloren, weil RAM flüchtig ist", "Er wird automatisch auf die SSD kopiert", "Er bleibt erhalten, bis neue Daten kommen", "Er wird im BIOS zwischengespeichert"),
      Q(2, "Wofür eignet sich eine Ethernet-Verbindung besonders?", "Stabile, schnelle Netzwerkverbindung über Kabel", "Kabellose Verbindung von Maus und Tastatur", "Übertragung von Bild und Ton zum Monitor", "Stromversorgung von externen Festplatten"),
      Q(3, "Was bedeutet „Kompatibilität“ beim Hardwarekauf?", "Komponenten arbeiten technisch zusammen, z. B. CPU und Mainboard-Sockel", "Komponenten stammen alle vom selben Hersteller und werden gemeinsam geliefert", "Die Hardware ist für jedes Betriebssystem gleich schnell", "Die Geräte haben dieselbe Garantiezeit und Farbe")
    ],
    i_green: [
      Q(1, "Wie werden alte Computer in Österreich richtig entsorgt?", "Als Elektroaltgerät bei Sammelstelle oder Händler abgeben", "Im Restmüll, wenn die Festplatte vorher ausgebaut wurde", "Im Altmetall-Container, weil das Gehäuse aus Metall ist", "Im Gelben Sack, weil viele Teile aus Kunststoff sind"),
      Q(2, "Was sollte vor der Entsorgung eines Laptops passieren?", "Daten sicher löschen oder den Datenträger vernichten", "Den Akku vollständig aufladen", "Das Betriebssystem auf den neuesten Stand bringen", "Alle Schrauben entfernen und separat entsorgen"),
      Q(3, "Welche Maßnahme spart im IT-Alltag am meisten Energie?", "Geräte nach Gebrauch ausschalten statt im Stand-by lassen", "Den Bildschirmschoner mit Animationen aktivieren", "Den Rechner über Nacht für Updates laufen lassen", "Mehrere Monitore parallel mit voller Helligkeit nutzen")
    ],
    i_net1: [
      Q(1, "Welches Gerät verbindet unterschiedliche Netzwerke miteinander?", "Router", "Switch", "Repeater", "Patchpanel"),
      Q(2, "Welche Adresse ist eine private IPv4-Adresse?", "192.168.1.20", "8.8.8.8", "142.250.180.14", "1.1.1.1"),
      Q(2, "Wofür ist DNS zuständig?", "Es übersetzt Domainnamen in IP-Adressen", "Es verteilt IP-Adressen automatisch an Geräte", "Es verschlüsselt den Datenverkehr im Browser", "Es leitet E-Mails an den richtigen Server weiter"),
      Q(3, "Worin unterscheidet sich eine MAC-Adresse von einer IP-Adresse?", "Die MAC-Adresse ist an die Netzwerkkarte gebunden, die IP-Adresse logisch vergeben", "Die MAC-Adresse gilt weltweit im Internet, die IP-Adresse nur im lokalen Netzwerk", "Die MAC-Adresse ändert sich bei jedem Neustart, die IP-Adresse nie", "Die MAC-Adresse ist dezimal, die IP-Adresse immer hexadezimal")
    ],
    i_devenv: [
      Q(1, "Wozu dient ein Paketmanager wie NuGet oder npm?", "Bibliotheken samt Abhängigkeiten installieren und aktualisieren", "Quellcode in Maschinencode übersetzen und dabei automatisch optimieren", "Änderungen am Code versionieren und zusammenführen", "Die Oberfläche der IDE an eigene Wünsche anpassen"),
      Q(2, "Ein Tool startet nach der Installation nicht. Was ist der sinnvollste erste Schritt?", "Fehlermeldung und Log lesen und gezielt danach suchen", "Den Rechner neu installieren, um sicherzugehen", "Eine ältere Version von einer beliebigen Seite laden", "Alle Sicherheitsprogramme dauerhaft deaktivieren"),
      Q(3, "Warum dokumentiert man die Einrichtung der Entwicklungsumgebung?", "Damit andere sie reproduzierbar gleich aufsetzen können", "Damit die Lizenzkosten automatisch abgerechnet werden", "Weil sonst die IDE keine Updates mehr installiert", "Damit der Code schneller kompiliert wird")
    ],
    i_virt: [
      Q(1, "Was ist eine virtuelle Maschine?", "Ein per Software nachgebildeter Computer auf einem Host", "Ein besonders schneller physischer Server im Rechenzentrum", "Ein Programm, das nur im Browser ausgeführt wird", "Eine Sicherungskopie des Betriebssystems"),
      Q(2, "Was ist ein Vorteil der Virtualisierung?", "Bessere Auslastung der Hardware und schnelle Bereitstellung", "Virtuelle Maschinen brauchen keinen Arbeitsspeicher", "Programme laufen in virtuellen Maschinen immer schneller als nativ", "Man braucht dafür keinerlei Lizenzen mehr"),
      Q(3, "Worin unterscheiden sich Container von virtuellen Maschinen?", "Container teilen sich den Kernel des Hosts, VMs haben ein eigenes Betriebssystem", "Container laufen nur unter Windows, VMs nur unter Linux", "Container brauchen immer einen eigenen Hypervisor, virtuelle Maschinen dagegen nicht", "Container speichern Daten dauerhaft, VMs nur temporär")
    ],
    i_server: [
      Q(1, "Was zeichnet ein Serverbetriebssystem aus?", "Es ist auf Dauerbetrieb und Dienste für viele Clients ausgelegt", "Es hat eine besonders einfache Oberfläche für Einsteiger", "Es läuft nur auf Geräten ohne Netzwerkanschluss", "Es kann ausschließlich Webseiten ausliefern"),
      Q(2, "Was gehört zur Grundkonfiguration eines neuen Servers?", "Updates, Netzwerkeinstellungen, Benutzer und Firewall einrichten", "Spiele und Office-Programme für die Benutzer installieren", "Alle Ports öffnen, damit jeder Dienst erreichbar ist", "Das Administratorkonto ohne Passwort freischalten"),
      Q(3, "Wann ist ein Linux-Server eine gute Wahl?", "Für Webserver und Container, wo freie Software gut unterstützt ist", "Nur dann, wenn ausschließlich Windows-Clients im Netz sind", "Immer dann, wenn eine grafische Oberfläche Pflicht ist", "Nur für Datenbanken, nicht für andere Dienste")
    ],
    i_cloud: [
      Q(1, "Wofür steht SaaS?", "Software as a Service", "Server as a System", "Storage and Application Service", "Secure Application as Standard"),
      Q(2, "Was ist ein typisches Risiko von Cloud-Lösungen?", "Abhängigkeit vom Anbieter und Fragen des Datenschutzes", "Die Software kann in der Cloud grundsätzlich nie aktualisiert werden", "Man braucht dafür eigene Server im Keller", "Cloud-Dienste funktionieren nur ohne Internet"),
      Q(3, "Was unterscheidet IaaS von PaaS?", "Bei IaaS verwaltet man das Betriebssystem selbst, bei PaaS der Anbieter", "Bei IaaS bekommt man fertige Software, bei PaaS nur die nackte Hardware", "IaaS ist immer kostenlos, PaaS immer kostenpflichtig", "IaaS gibt es nur in Europa, PaaS nur in den USA")
    ],
    s_privacy: [
      Q(1, "Was regelt die DSGVO?", "Den Schutz personenbezogener Daten in der EU", "Die Lizenzbedingungen von Open-Source-Software", "Die Gewährleistung beim Kauf von Hardware", "Die Arbeitszeiten von Lehrlingen in der IT"),
      Q(2, "Darfst du Code aus einem Repository ohne Lizenzangabe frei verwenden?", "Nein, ohne Lizenz liegen alle Rechte bei den Urheber*innen", "Ja, alles Öffentliche im Internet ist automatisch frei", "Ja, solange man den Code für die Firma verwendet", "Nein, Code ist grundsätzlich nicht urheberrechtlich geschützt"),
      Q(3, "Was ist der Unterschied zwischen Gewährleistung und Garantie?", "Gewährleistung ist gesetzlich, Garantie ist freiwillig vom Hersteller", "Garantie ist gesetzlich, Gewährleistung ist eine freiwillige Leistung", "Beide sind gesetzlich und dauern immer genau gleich lang", "Gewährleistung gilt nur für Software, Garantie nur für Hardware")
    ],
    s_rights: [
      Q(1, "Was besagt das Prinzip „Least Privilege“?", "Jeder erhält nur die Rechte, die für die Aufgabe nötig sind", "Alle Benutzer bekommen zunächst Administratorrechte", "Rechte werden nur an die dienstältesten Personen vergeben", "Rechte werden jeden Tag zufällig neu verteilt"),
      Q(2, "Mit welchem SQL-Befehl vergibt man einem Benutzer Rechte?", "GRANT", "REVOKE", "ALTER", "COMMIT"),
      Q(3, "Welche drei Schutzziele der Datensicherheit gibt es klassisch?", "Vertraulichkeit, Integrität, Verfügbarkeit", "Geschwindigkeit, Speicherplatz, Bedienbarkeit", "Lesbarkeit, Wartbarkeit, Erweiterbarkeit", "Anonymität, Kosten, Skalierbarkeit")
    ],
    s_crypto: [
      Q(1, "Was kennzeichnet symmetrische Verschlüsselung?", "Derselbe Schlüssel ver- und entschlüsselt", "Ein öffentlicher und ein privater Schlüssel", "Daten werden nur gekürzt, nicht verschlüsselt", "Es wird gar kein Schlüssel benötigt"),
      Q(2, "Wie speichert man Passwörter richtig?", "Als Hash mit Salt, z. B. mit bcrypt oder Argon2", "Verschlüsselt mit einem fest im Code stehenden Schlüssel", "Im Klartext, aber in einer eigenen Tabelle", "Base64-kodiert, damit sie nicht lesbar sind"),
      Q(3, "Wofür nutzt man asymmetrische Verschlüsselung bei TLS hauptsächlich?", "Für den sicheren Austausch eines gemeinsamen Sitzungsschlüssels", "Für das Verschlüsseln aller übertragenen Nutzdaten während der Sitzung", "Für das Komprimieren der Webseite vor dem Versand", "Für das Speichern von Cookies auf dem Gerät")
    ],
    s_secure: [
      Q(1, "Wie verhindert man SQL-Injection?", "Parametrisierte Abfragen statt zusammengesetzter SQL-Strings", "Eingaben vor dem Speichern in Großbuchstaben umwandeln", "Fehlermeldungen der Datenbank direkt im Browser anzeigen", "Die Datenbank nur nachts für Abfragen freigeben"),
      Q(2, "Warum prüft man Benutzereingaben auch am Server?", "Weil Prüfungen im Browser umgangen werden können", "Weil der Browser keine Eingaben prüfen kann", "Weil der Server sonst die Seite nicht lädt", "Weil es die Antwortzeit der Anwendung verbessert"),
      Q(3, "Wie geht man mit Zugangsdaten im Quellcode um?", "Nicht in den Code, sondern aus Konfiguration oder Secret Store laden", "Im Code lassen, aber die Datei im Repository gut verstecken", "Im Code als Kommentar notieren, damit Kolleg*innen sie finden", "Base64-kodiert in den Code schreiben")
    ],
    m_numsys: [
      Q(1, "Welche Dezimalzahl entspricht der Binärzahl 1010?", "10", "12", "5", "20"),
      Q(2, "Wie lautet die Dezimalzahl 255 hexadezimal?", "FF", "EF", "F0", "1F"),
      Q(3, "Wie viele verschiedene Werte lassen sich mit 8 Bit darstellen?", "256", "255", "128", "512")
    ],
    m_bool: [
      Q(1, "Wann ist A UND B wahr?", "Nur wenn A und B beide wahr sind", "Wenn mindestens einer der beiden wahr ist", "Wenn genau einer der beiden wahr ist", "Wenn beide falsch sind"),
      Q(2, "Was ergibt 1 XOR 1?", "0", "1", "2", "Undefiniert"),
      Q(3, "Welcher Ausdruck ist gleichwertig zu NICHT (A UND B)?", "(NICHT A) ODER (NICHT B)", "(NICHT A) UND (NICHT B)", "A ODER (NICHT B)", "NICHT A UND B")
    ],
    m_data: [
      Q(1, "Wie viele Bit hat ein Byte?", "8", "4", "10", "16"),
      Q(2, "Wie viel sind 2 KiB in Byte?", "2048 Byte", "2000 Byte", "1024 Byte", "2096 Byte"),
      Q(3, "Ein unkomprimiertes Bild hat 1000 × 1000 Pixel mit 3 Byte pro Pixel. Wie groß ist es ungefähr?", "3 MB", "3 KB", "30 MB", "300 KB")
    ],
    m_tech: [
      Q(1, "In welcher Einheit wird Datendurchsatz meist angegeben?", "Bit pro Sekunde (z. B. Mbit/s)", "Byte pro Datei (z. B. MB/Datei)", "Hertz (z. B. GHz)", "Pixel pro Zoll (ppi)"),
      Q(2, "Wie lange dauert die Übertragung von 100 MB bei 100 Mbit/s (ohne Overhead)?", "8 Sekunden", "1 Sekunde", "100 Sekunden", "0,8 Sekunden"),
      Q(3, "Die Formel t = D / r wird nach r umgeformt. Was ergibt sich?", "r = D / t", "r = t / D", "r = D · t", "r = t − D")
    ],
    m_project: [
      Q(1, "Ein Paket dauert 3 Personentage, 2 Personen arbeiten parallel. Wie lange dauert es mindestens?", "1,5 Tage", "3 Tage", "6 Tage", "1 Tag"),
      Q(2, "Was ist der kritische Pfad in einem Projektplan?", "Die längste Kette abhängiger Vorgänge, die die Projektdauer bestimmt", "Der Arbeitsschritt mit den höchsten Kosten im Projekt", "Die Liste aller Risiken, sortiert nach Wahrscheinlichkeit", "Der kürzeste Weg vom Projektstart bis zum ersten Meilenstein"),
      Q(3, "Ein Projekt braucht 120 Stunden zu je 65 €. Wie hoch sind die Personalkosten?", "7.800 €", "6.500 €", "1.850 €", "78.000 €")
    ],
    m_plus: [
      Q(1, "Ein Preis steigt von 80 € auf 100 €. Um wie viel Prozent ist er gestiegen?", "25 %", "20 %", "80 %", "125 %"),
      Q(2, "Was beschreibt bei y = k · x + d der Parameter k?", "Die Steigung der Geraden", "Den Schnittpunkt mit der y-Achse", "Den Schnittpunkt mit der x-Achse", "Die Länge der Geraden"),
      Q(3, "Welcher Kennwert ist robust gegenüber Ausreißern?", "Der Median", "Das arithmetische Mittel", "Die Spannweite", "Die Summe aller Werte")
    ],
    a_algo: [
      Q(1, "Wofür verwendet man ein Struktogramm?", "Um den Ablauf eines Algorithmus grafisch darzustellen", "Um die Tabellen einer Datenbank zu modellieren", "Um die Netzwerktopologie eines Büros zu zeichnen", "Um die Klassenhierarchie eines Programms zu zeigen"),
      Q(2, "Welches Symbol stellt im Programmablaufplan eine Verzweigung dar?", "Die Raute", "Das Rechteck", "Das Oval", "Das Parallelogramm"),
      Q(3, "Welche Kontrollstrukturen reichen aus, um jeden Algorithmus darzustellen?", "Sequenz, Verzweigung und Wiederholung", "Klassen, Objekte und Vererbung", "Variablen, Konstanten und Kommentare", "Funktionen, Rekursion und Ausnahmen")
    ],
    a_ergo: [
      Q(1, "Was bedeutet „Fehlertoleranz“ als Kriterium der Softwareergonomie?", "Trotz Eingabefehlern ist das Ziel mit wenig Aufwand erreichbar", "Die Software startet auch bei Hardwarefehlern zuverlässig", "Fehlermeldungen werden vor Benutzer*innen verborgen", "Die Software ignoriert ungültige Eingaben stillschweigend"),
      Q(2, "Welche Norm beschreibt Grundsätze der Dialoggestaltung?", "ISO 9241-110", "ISO 27001", "ISO 9001", "ISO 8601"),
      Q(3, "Was ist beim Portieren einer Desktop-Anwendung ins Web besonders zu beachten?", "Unterschiedliche Bildschirmgrößen und Eingabearten (Touch, Maus)", "Dass alle Fenster dieselbe feste Pixelgröße behalten", "Dass Tastenkürzel nicht mehr nötig sind", "Dass das Layout wie in der Desktop-Version gleich bleibt")
    ],
    b_dbschool: [
      Q(1, "Wie sind Daten in einem relationalen Datenbankmodell organisiert?", "In Tabellen mit Zeilen und Spalten", "In Dokumenten mit frei wählbarer Struktur", "In Knoten und Kanten eines Graphen", "In Schlüssel-Wert-Paaren ohne Schema"),
      Q(2, "Welcher Teil von SQL ist die DDL?", "Befehle zur Definition der Struktur, z. B. CREATE TABLE", "Befehle zum Abfragen von Daten, z. B. SELECT", "Befehle zur Rechtevergabe, z. B. GRANT", "Befehle zur Transaktionssteuerung, z. B. COMMIT und ROLLBACK"),
      Q(3, "Was beschreibt die Semantik einer SQL-Abfrage?", "Welches Ergebnis die Abfrage liefert, also ihre Bedeutung", "Die Reihenfolge der Schlüsselwörter in der Abfrage", "Ob die Abfrage in Groß- oder Kleinbuchstaben steht", "Wie schnell die Abfrage auf dem Server ausgeführt wird")
    ],
    b_struct: [
      Q(1, "Was ist ein DBMS?", "Ein Datenbankmanagementsystem wie SQL Server oder PostgreSQL", "Eine Datei, in der die Tabellenstruktur beschrieben ist", "Ein Diagramm zur Modellierung von Entitäten", "Eine Programmiersprache für Datenbankabfragen"),
      Q(2, "Was enthält das physische Datenmodell zusätzlich zum logischen?", "Konkrete Datentypen, Indizes und Speicherdetails des DBMS", "Nur die Entitäten und ihre Beziehungen in Textform", "Die Benutzeroberfläche, über die Daten eingegeben werden", "Die fachlichen Anforderungen der Kund*innen"),
      Q(3, "Was ist bei einer Datenmigration besonders wichtig?", "Daten vorher sichern und das Ergebnis prüfen", "Die alte Datenbank zuerst löschen, um Platz zu schaffen", "Alle Constraints dauerhaft entfernen", "Die Migration ohne Test direkt im Echtbetrieb starten")
    ],
    b_import: [
      Q(1, "Welches Format eignet sich gut zum Austausch einfacher Tabellen?", "CSV", "PNG", "EXE", "MP3"),
      Q(2, "Warum prüft man importierte Daten vor der Weiterverarbeitung?", "Um fehlerhafte oder unvollständige Datensätze früh zu erkennen", "Weil importierte Daten sonst nicht gespeichert werden dürfen", "Damit die Datei danach automatisch gelöscht wird", "Weil das Prüfen die Daten verschlüsselt"),
      Q(3, "Welches Problem tritt beim CSV-Import häufig auf?", "Falsches Trennzeichen oder falsche Zeichenkodierung", "Die Datei ist grundsätzlich zu groß für jede Datenbank", "CSV kann keine Zahlen enthalten", "CSV-Dateien lassen sich nur unter Linux öffnen")
    ],
    b_stored: [
      Q(1, "Was ist eine Stored Procedure?", "Eine in der Datenbank gespeicherte, aufrufbare Abfolge von SQL-Befehlen", "Eine Sicherungskopie der Datenbank, die auf einem anderen Server liegt", "Eine Tabelle, die nur gespeicherte Abfragen enthält", "Ein Programm, das Datenbanken automatisch installiert"),
      Q(2, "Mit welchem Befehl ruft man in T-SQL eine Stored Procedure auf?", "EXEC", "RUN", "CALLBACK", "START"),
      Q(3, "Was ist ein Vorteil von Stored Procedures?", "Logik liegt zentral in der Datenbank und Rechte lassen sich gezielt vergeben", "Sie funktionieren in jedem Datenbanksystem ohne jede Anpassung am Code", "Sie ersetzen Tabellen vollständig", "Sie machen Indizes überflüssig")
    ],
    b_tx: [
      Q(1, "Was bedeutet das „A“ in ACID?", "Atomicity – alles oder nichts", "Availability – immer erreichbar", "Authentication – angemeldet", "Aggregation – zusammengefasst"),
      Q(2, "Was passiert bei einem ROLLBACK?", "Alle Änderungen der Transaktion werden zurückgenommen", "Die Transaktion wird dauerhaft gespeichert", "Die Datenbank wird auf das letzte Backup gesetzt", "Die Verbindung zur Datenbank wird neu aufgebaut"),
      Q(3, "Wann ist ein ORM wie Entity Framework weniger geeignet?", "Bei sehr performancekritischen, komplexen Massenabfragen", "Bei einfachen CRUD-Operationen in einer typischen Web-App", "Bei Projekten mit C# als Programmiersprache", "Wenn die Datenbank relational aufgebaut ist")
    ],
    d_green: [
      Q(1, "Was trägt zu nachhaltiger Software bei?", "Effiziente Algorithmen, die weniger Rechenleistung verbrauchen", "Möglichst viele Animationen für ein modernes, ansprechendes Aussehen", "Regelmäßig neue Hardware als Mindestanforderung", "Alle Daten in voller Auflösung mehrfach speichern"),
      Q(2, "Warum ist Wartbarkeit ein Nachhaltigkeitsfaktor?", "Gut wartbare Software kann lange genutzt statt neu geschrieben werden", "Wartbare Software verbraucht im Betrieb grundsätzlich keinen Strom", "Wartbare Software läuft ausschließlich auf neuer, sparsamer Hardware", "Wartbare Software muss nie getestet werden"),
      Q(3, "Welche Maßnahme senkt den Datenverkehr einer Web-App?", "Caching und komprimierte Ressourcen ausliefern", "Bilder bei jedem Aufruf neu in voller Größe laden", "Alle Skripte doppelt einbinden", "Auf HTTP-Statuscodes verzichten")
    ],
    d_trends: [
      Q(1, "Welche Quelle ist für Technologietrends besonders verlässlich?", "Offizielle Dokumentation und anerkannte Fachmedien", "Kommentare unter einem einzelnen Social-Media-Video", "Werbeanzeigen von Herstellern ohne Belege", "Gerüchte in privaten Chatgruppen"),
      Q(2, "Was sollte man vor dem Einsatz einer neuen Technologie prüfen?", "Reifegrad, Support, Lizenz und Nutzen für das Projekt", "Ob das Logo modern aussieht", "Ob sie in sozialen Medien gerade beliebt ist", "Ob sie von möglichst vielen Start-ups genutzt wird"),
      Q(3, "Was zeigt der „Hype Cycle“?", "Den typischen Verlauf von Erwartungen an neue Technologien", "Die Zyklen, in denen neue Prozessorgenerationen erscheinen", "Den Release-Plan eines Betriebssystems", "Die Reihenfolge der Phasen im Wasserfallmodell")
    ],
    d_trendlab: [
      Q(1, "Was ist ein guter erster Schritt, um einen Trend praktisch zu erproben?", "Einen kleinen Prototyp für einen konkreten Anwendungsfall bauen", "Sofort das bestehende Produkt komplett auf die neue Technik umbauen", "Eine Präsentation ohne praktische Erprobung halten", "Abwarten, bis die Technologie veraltet ist"),
      Q(2, "Worauf achtest du beim Einschulen von Kund*innen in eine neue Technologie?", "Am Nutzen der Kund*innen orientieren und verständlich erklären", "Möglichst viele Fachbegriffe verwenden, um kompetent zu wirken", "Nur die technischen Details der Implementierung zeigen", "Auf Fragen erst am Ende der Schulung eingehen"),
      Q(3, "Was bedeutet „Proof of Concept“?", "Ein Nachweis, dass eine Idee technisch grundsätzlich funktioniert", "Ein fertiges Produkt, das an Kund*innen ausgeliefert wird", "Ein Vertrag über die Nutzung einer Technologie", "Eine Prüfung der Rechtschreibung in der Dokumentation")
    ],
    e_types: [
      Q(1, "Was prüft ein Unit-Test?", "Eine einzelne Funktion oder Klasse isoliert", "Das Zusammenspiel aller Systeme im Echtbetrieb", "Die Benutzerfreundlichkeit mit echten Personen", "Die Lastgrenze des Servers unter Hochlast"),
      Q(2, "Was ist der Unterschied zwischen Black-Box- und White-Box-Test?", "Black-Box testet ohne Kenntnis des Codes, White-Box mit", "Black-Box testet nur die Oberfläche, White-Box nur die Datenbank", "Black-Box ist automatisiert, White-Box immer manuell", "Black-Box findet nur Syntaxfehler, White-Box nur Logikfehler"),
      Q(3, "Wann führt man einen Regressionstest durch?", "Nach Änderungen, um sicherzustellen, dass Bestehendes noch funktioniert", "Nur ein einziges Mal ganz am Anfang des Projekts vor der Entwicklung", "Ausschließlich nach dem Roll-out beim Kunden", "Nur wenn sich die Anforderungen nicht geändert haben")
    ],
    f_installer: [
      Q(1, "Was sollte eine gute Installationsroutine können?", "Abhängigkeiten mitinstallieren und sauber deinstallierbar sein", "Alle bestehenden Einstellungen der Benutzer*innen überschreiben", "Nur mit Administratorrechten im Verborgenen laufen", "Ohne jede Rückmeldung an Benutzer*innen arbeiten"),
      Q(2, "Was ist ein Vorteil eines Container-Images für die Auslieferung?", "Die Anwendung läuft überall mit derselben Umgebung", "Die Anwendung braucht danach kein Betriebssystem mehr", "Container-Images sind immer kleiner als der Quellcode", "Die Anwendung kann dann nicht mehr aktualisiert werden"),
      Q(3, "Warum testet man eine Installationsroutine auf einem frischen System?", "Damit Abhängigkeiten auffallen, die nur am Entwicklerrechner vorhanden sind", "Weil frische Systeme Programme grundsätzlich schneller installieren", "Weil die Routine sonst keine Lizenz bekommt", "Damit der Quellcode nicht mehr kompiliert werden muss")
    ],
    g_service: [
      Q(1, "Wie reagierst du zuerst auf eine verärgerte Reklamation?", "Ruhig zuhören, das Anliegen ernst nehmen und nachfragen", "Sofort erklären, warum der Fehler nicht bei uns liegt", "Das Gespräch freundlich, aber schnell beenden", "Auf schriftliche Kommunikation bestehen"),
      Q(2, "Was gehört an das Ende eines Beratungsgesprächs?", "Zusammenfassung und klare Vereinbarung der nächsten Schritte", "Eine ausführliche Erklärung aller internen Abläufe im Betrieb", "Ein Hinweis auf alle anderen Produkte des Betriebs", "Ein schnelles Auflegen, um Zeit zu sparen"),
      Q(3, "Warum dokumentiert man Reklamationen?", "Um Ursachen zu erkennen und Fehler künftig zu vermeiden", "Um Kund*innen später Fehler nachweisen zu können", "Weil sonst keine Rechnung gestellt werden darf", "Damit die Reklamation automatisch abgelehnt wird")
    ],
    g_concept: [
      Q(1, "Was ist ein Abnahmekriterium?", "Eine prüfbare Bedingung, wann eine Anforderung erfüllt ist", "Eine Liste der Personen, die das Projekt bezahlen", "Der geplante Termin für den Projektabschluss", "Ein Vorschlag für die Farbgestaltung der Oberfläche"),
      Q(2, "Was gehört zur Barrierefreiheit einer Web-Oberfläche?", "Ausreichender Kontrast, Tastaturbedienung und Alternativtexte", "Möglichst kleine Schrift, damit mehr Inhalt sichtbar ist", "Informationen nur über Farben unterscheidbar machen", "Bilder ohne Beschreibung, um Ladezeit zu sparen"),
      Q(3, "Wozu dient ein Mockup oder Wireframe?", "Um die Oberfläche früh mit Kund*innen abzustimmen", "Um die Datenbankstruktur endgültig festzulegen", "Um die Serverlast vor dem Roll-out zu messen", "Um den fertigen Code automatisch zu erzeugen")
    ],
    h_company: [
      Q(1, "Was beschreibt ein Organigramm?", "Den Aufbau des Unternehmens mit Abteilungen und Zuständigkeiten", "Den Ablauf eines Programms als Diagramm mit Verzweigungen", "Die Netzwerkverkabelung und die Geräte im Gebäude", "Den Zeitplan eines Projekts mit allen Meilensteinen"),
      Q(2, "Was ist eine GmbH?", "Eine Kapitalgesellschaft mit beschränkter Haftung", "Eine Einzelunternehmung ohne eigene Rechtsform", "Ein Verein ohne Gewinnabsicht", "Eine öffentliche Behörde"),
      Q(3, "Warum ist es wichtig, den Kund*innenkreis des Lehrbetriebs zu kennen?", "Um Anforderungen und Kommunikation passend auszurichten", "Weil sonst keine Rechnungen geschrieben werden können", "Damit man die Konkurrenz besser imitieren kann", "Weil das im Lehrvertrag als Prüfungsfrage steht")
    ],
    h_rights: [
      Q(1, "Welches Gesetz regelt die Lehrlingsausbildung in Österreich?", "Das Berufsausbildungsgesetz (BAG)", "Das Allgemeine Bürgerliche Gesetzbuch", "Das Datenschutzgesetz", "Das Gewerbeordnungsgesetz für Lehrlinge"),
      Q(2, "Was gehört zu den Pflichten von Lehrlingen?", "Sich um den Erwerb der Kenntnisse bemühen und die Berufsschule besuchen", "Die Ausbildung der anderen Lehrlinge im Betrieb selbst organisieren", "Den Lehrbetrieb nach außen rechtlich vertreten", "Die Kosten der Berufsschule selbst tragen"),
      Q(3, "Wer vertritt die Interessen der Lehrlinge im Betrieb?", "Der Jugendvertrauensrat bzw. der Betriebsrat", "Die Geschäftsführung des Lehrbetriebs", "Die Wirtschaftskammer als Arbeitgebervertretung", "Das Finanzamt")
    ],
    h_goals: [
      Q(1, "Wie schließt die Lehre zur Applikationsentwicklung ab?", "Mit der Lehrabschlussprüfung (LAP)", "Mit der Matura", "Mit einem Bachelorabschluss", "Mit einer Zertifizierung des Herstellers"),
      Q(2, "Was ermöglicht die „Lehre mit Matura“?", "Die Berufsreifeprüfung parallel zur Lehre abzulegen", "Die Lehre ganz ohne Besuch der Berufsschule abzuschließen", "Ein Studium ohne Lehrabschluss zu beginnen", "Die Lehrzeit auf ein Jahr zu verkürzen"),
      Q(3, "Wozu dient ein SMART formuliertes Ziel?", "Es ist spezifisch, messbar, attraktiv, realistisch und terminiert", "Es ist besonders kurz, damit man es leicht merkt", "Es wird von der Ausbilderin oder vom Ausbilder vorgegeben", "Es gilt nur für technische Lernziele")
    ],
    h_userdoc: [
      Q(1, "Was zeichnet eine gute Benutzerdokumentation aus?", "Kurz, prägnant und verständlich für die Zielgruppe", "Möglichst vollständig mit allen Details des Quellcodes", "Ausschließlich in Fachsprache für Entwickler*innen", "Ohne Bilder, damit sie schneller gedruckt werden kann"),
      Q(2, "Was ist kontextsensitive Hilfe?", "Hilfe, die passend zur aktuellen Stelle in der Anwendung erscheint", "Eine Hilfe, die nur nach Anmeldung mit Administratorrechten verfügbar ist", "Ein Handbuch, das nach Kapiteln sortiert ist", "Ein Chat mit dem Support außerhalb der Anwendung"),
      Q(3, "Wann ist eine FAQ besonders sinnvoll?", "Wenn dieselben Fragen von Benutzer*innen immer wieder auftreten", "Wenn die Anwendung noch gar nicht entwickelt ist", "Wenn ausschließlich Entwickler*innen die Software nutzen", "Wenn die Dokumentation sonst zu kurz wirkt")
    ],
    h_pmconcept: [
      Q(1, "Welche Methode ist ein agiles Vorgehen?", "Scrum", "Wasserfallmodell", "V-Modell", "Netzplantechnik"),
      Q(2, "Was unterscheidet agiles von klassischem Projektmanagement?", "Agil plant in kurzen Iterationen und reagiert auf Änderungen", "Agil verzichtet vollständig auf Planung und Dokumentation", "Klassisch arbeitet immer in zweiwöchigen Sprints", "Klassisch erlaubt keine Projektziele vor dem Start"),
      Q(3, "Was enthält ein Projektauftrag typischerweise?", "Ziele, Umfang, Termine, Budget und Verantwortliche", "Den fertigen Quellcode und die Testprotokolle", "Nur die Namen der Teammitglieder", "Die Abrechnung der geleisteten Arbeitsstunden")
    ],
    h_practicum: [
      Q(1, "Was gehört zu einer Projektevaluation?", "Ergebnisse mit den Zielen vergleichen und Verbesserungen ableiten", "Die Teammitglieder nach ihrer Beliebtheit im Projekt bewerten", "Den Quellcode nach Projektende löschen", "Nur die Kosten des Projekts ausrechnen"),
      Q(2, "Wozu dient ein Projektstatusbericht?", "Er informiert über Fortschritt, Risiken und nächste Schritte", "Er ersetzt am Projektende die gesamte technische Dokumentation", "Er wird nur am ersten Projekttag erstellt", "Er dient ausschließlich der Arbeitszeiterfassung"),
      Q(3, "Was ist eine „Lessons Learned“-Runde?", "Ein Rückblick, was gut lief und was künftig besser gemacht wird", "Eine Schulung zu neuen Programmiersprachen", "Eine Abschlussprüfung, in der jedes Projektmitglied bewertet wird", "Eine Liste der Fehler einzelner Personen")
    ],
    k_social: [
      Q(1, "Was zählt zur Methodenkompetenz?", "Informationen selbstständig beschaffen, strukturieren und Entscheidungen treffen", "Sich im Team durchsetzen und andere von der eigenen Meinung überzeugen", "Fremdsprachen fließend sprechen", "Pünktlich und zuverlässig arbeiten"),
      Q(2, "Was zeigt Verantwortungsbewusstsein im Betrieb?", "Fehler offen ansprechen und für Lösungen sorgen", "Fehler verschweigen, um niemanden zu beunruhigen", "Aufgaben nur erledigen, wenn sie kontrolliert werden", "Verantwortung grundsätzlich an Vorgesetzte abgeben"),
      Q(3, "Was ist ein Beispiel für personale Kompetenz?", "Eigene Stärken kennen und Lernbedarf selbst erkennen", "Eine Datenbank fehlerfrei bis zur dritten Normalform normalisieren", "Ein Team als Projektleitung führen", "Einen Vertrag rechtlich prüfen")
    ],
    k_talk: [
      Q(1, "Was gehört zum aktiven Zuhören?", "Nachfragen und das Gehörte in eigenen Worten zusammenfassen", "Schon während des Zuhörens die eigene Antwort planen", "Das Gegenüber unterbrechen, um Zeit zu sparen", "Nebenbei E-Mails lesen und nur kurz nicken"),
      Q(2, "Wie klärst du ein mögliches Missverständnis?", "Gezielt nachfragen und das Verständnis bestätigen lassen", "Annehmen, dass das Gegenüber es schon richtig meint", "Das Thema wechseln und später darauf zurückkommen", "Die eigene Aussage einfach lauter wiederholen"),
      Q(3, "Was bedeutet „zielgruppengerecht kommunizieren“?", "Sprache und Detailtiefe an das Wissen des Gegenübers anpassen", "Allen Personen immer genau die gleiche Erklärung geben", "Möglichst viele Fachbegriffe verwenden", "Nur schriftlich kommunizieren")
    ],
    k_text: [
      Q(1, "Was macht eine gute E-Mail im Beruf aus?", "Aussagekräftiger Betreff, klare Struktur und höflicher Ton", "Möglichst viel Text ohne Absätze, damit nichts vergessen wird", "Keine Anrede, um Zeit zu sparen", "Viele Emojis für eine lockere Stimmung"),
      Q(2, "Wie erschließt man ein unbekanntes Fachwort am besten?", "Aus dem Zusammenhang ableiten und in einem Nachschlagewerk prüfen", "Den Satz überspringen und hoffen, dass es später erklärt wird", "Ein ähnlich klingendes Wort annehmen", "Den Text als unverständlich zurückgeben"),
      Q(3, "Welche Lesetechnik nutzt man, um schnell einen Überblick zu bekommen?", "Überfliegendes Lesen (Skimming)", "Genaues Wort-für-Wort-Lesen", "Lautes Vorlesen", "Auswendiglernen")
    ],
    k_present: [
      Q(1, "Wie beginnt man eine Präsentation am besten?", "Mit einem klaren Einstieg und einem Überblick über den Ablauf", "Mit einer Entschuldigung für mögliche Fehler in den Folien", "Direkt mit den technischen Details", "Mit dem Vorlesen aller Folien"),
      Q(2, "Was macht konstruktives Feedback aus?", "Konkret, auf Verhalten bezogen und mit Verbesserungsvorschlag", "Allgemein gehalten, damit sich niemand angegriffen fühlt", "Nur auf Fehler bezogen, damit es kurz bleibt", "Vor der ganzen Gruppe, damit alle davon lernen"),
      Q(3, "Was hilft in einer Konfliktsituation im Team?", "Ich-Botschaften und sachliche Argumente statt Vorwürfe", "Die eigene Position so lange wiederholen, bis andere nachgeben", "Den Konflikt ignorieren, bis er sich von selbst löst", "Andere Teammitglieder auf die eigene Seite ziehen")
    ],
    k_en1: [
      Q(1, "What does „to deploy“ mean in software development?", "To release software to a target environment", "To delete old versions of the code from Git", "To write the documentation", "To design the user interface"),
      Q(2, "What is a „bug“?", "An error in a program", "A new feature request", "A type of database", "A programming language"),
      Q(3, "Which phrase fits a polite business e-mail?", "„I would appreciate it if you could send me the file.“", "„Send me the file now, I really need it immediately.“", "„Where is the file?!“", "„File. Today. Thanks.“")
    ],
    k_en2: [
      Q(1, "What does „deprecated“ mean in API documentation?", "Still available, but should no longer be used", "Completely removed from the current library", "Newly added in the latest version", "Only available for paid customers"),
      Q(2, "A customer says: „The app crashes when I upload a file.“ What is a good first question?", "„Could you tell me which file type and size you used?“", "„Have you tried using a different app instead?“", "„Did you read the whole manual before uploading?“", "„Are you sure the app really crashed?“"),
      Q(3, "What is a „workaround“?", "A temporary solution that avoids a problem", "A permanent fix in the source code", "A meeting to discuss the project plan", "A report about the working hours")
    ],
    w_money: [
      Q(1, "Was ist die Arbeitnehmerveranlagung?", "Der jährliche Steuerausgleich beim Finanzamt", "Die monatliche Lohnabrechnung des Betriebs", "Ein Kredit für Lehrlinge", "Die Anmeldung zur Sozialversicherung"),
      Q(2, "Was ist auf der Lohnabrechnung der Unterschied zwischen brutto und netto?", "Netto ist der Betrag nach Abzug von Sozialversicherung und Steuer", "Brutto ist der Betrag, der nach allen Abzügen ausbezahlt wird", "Netto enthält zusätzlich das Urlaubsgeld", "Es gibt keinen Unterschied bei Lehrlingen"),
      Q(3, "Woran erkennst du eine Phishing-Nachricht der „Bank“?", "Aufforderung, über einen Link Zugangsdaten einzugeben", "Persönliche Anrede mit vollem Namen", "Hinweis auf neue Öffnungszeiten der nächsten Filiale", "Ein Kontoauszug im Online-Banking")
    ],
    w_society: [
      Q(1, "Wie prüft man, ob eine Nachricht im Internet stimmt?", "Quelle prüfen und mit anderen seriösen Quellen vergleichen", "Auf die Anzahl der Likes und geteilten Beiträge achten", "Der Nachricht glauben, wenn Freunde sie teilen", "Nur die Überschrift lesen"),
      Q(2, "Was bedeutet der Generationenvertrag?", "Die Erwerbstätigen finanzieren mit ihren Beiträgen die aktuellen Pensionen", "Jede Generation spart ausschließlich für die eigene spätere Pension", "Eltern müssen ihren Kindern ein Erbe hinterlassen", "Junge Menschen zahlen keine Sozialversicherung"),
      Q(3, "Was solltest du vor dem Posten eines Fotos von Kolleg*innen tun?", "Die abgebildeten Personen um Erlaubnis fragen", "Das Foto zuerst mit einem Filter bearbeiten", "Den Standort hinzufügen", "Das Foto zuerst privat speichern")
    ],
    w_contracts: [
      Q(1, "Wie lange beträgt die gesetzliche Gewährleistung bei beweglichen Sachen in Österreich?", "2 Jahre", "6 Monate", "1 Jahr", "5 Jahre"),
      Q(2, "Wo bekommst du Hilfe bei Problemen mit einem Kaufvertrag?", "Bei Konsumentenschutzstellen wie AK oder VKI", "Beim Finanzamt", "Bei der Wirtschaftskammer als Händlervertretung", "Bei der Polizei"),
      Q(3, "Was ist eine Haftpflichtversicherung?", "Sie zahlt, wenn du anderen einen Schaden zufügst", "Sie zahlt Schäden an deinem eigenen Handy", "Sie zahlt bei Krankheit dein Gehalt weiter", "Sie ersetzt eine Kfz-Zulassung")
    ],
    w_business: [
      Q(1, "Was ist ein Businessplan?", "Ein schriftliches Konzept für Gründung und Finanzierung", "Ein Organigramm mit allen Mitarbeiter*innen", "Ein Zeitplan für ein Softwareprojekt mit Meilensteinen", "Eine Liste aller Kund*innen des Betriebs"),
      Q(2, "Was gehört in eine Preiskalkulation für Softwareentwicklung?", "Personalkosten, Gemeinkosten und Gewinnaufschlag", "Nur die Kosten für Lizenzen der Entwicklungstools", "Ausschließlich der Wunschpreis der Kund*innen", "Nur die Anzahl der geschriebenen Codezeilen"),
      Q(3, "Was zeigt die Bilanz eines Unternehmens?", "Vermögen und Kapital zu einem Stichtag", "Alle Einnahmen und Ausgaben eines Monats", "Die Arbeitszeiten der Mitarbeiter*innen", "Den Marktanteil im Vergleich zur Konkurrenz")
    ],
    w_democracy: [
      Q(1, "Wie viele Bundesländer hat Österreich?", "9", "8", "10", "7"),
      Q(2, "Was bedeutet Gewaltenteilung?", "Gesetzgebung, Verwaltung und Rechtsprechung sind getrennt", "Polizei und Bundesheer teilen sich die Aufgaben der Sicherheit", "Bund und Länder teilen sich die Steuern", "Parteien teilen sich die Regierungsämter"),
      Q(3, "Welche EU-Institution wird direkt von den Bürger*innen gewählt?", "Das Europäische Parlament", "Die Europäische Kommission", "Der Rat der Europäischen Union", "Der Europäische Gerichtshof")
    ],
    w_startup: [
      Q(1, "Was ist ein Pitch?", "Eine kurze, überzeugende Präsentation einer Geschäftsidee", "Ein ausführlicher Vertrag mit Investorinnen und Investoren", "Eine Marktanalyse über mehrere Jahre", "Ein Antrag auf Gewerbeberechtigung"),
      Q(2, "Wozu dient ein Minimum Viable Product (MVP)?", "Mit minimalem Aufwand testen, ob eine Idee bei Kund*innen ankommt", "Ein fertiges Produkt mit allen geplanten Funktionen ausliefern", "Die Kosten eines Projekts möglichst hoch ansetzen", "Ein Produkt vor Kund*innen geheim halten"),
      Q(3, "Welche Kreativitätstechnik sammelt zunächst möglichst viele Ideen ohne Bewertung?", "Brainstorming", "SWOT-Analyse", "Nutzwertanalyse", "ABC-Analyse")
    ],
    w_economy: [
      Q(1, "Was beschreibt Inflation?", "Einen allgemeinen Anstieg der Preise", "Einen Rückgang der Arbeitslosigkeit", "Eine Erhöhung der Löhne um einen fixen Betrag", "Den Wert einer Währung im Ausland"),
      Q(2, "Welche Freiheit gehört zu den Grundfreiheiten des EU-Binnenmarkts?", "Personenfreizügigkeit", "Freiheit der Berufswahl", "Pressefreiheit", "Religionsfreiheit"),
      Q(3, "Wie wirkt eine Leitzinserhöhung der EZB typischerweise?", "Kredite werden teurer, die Inflation soll sinken", "Kredite werden billiger, die Wirtschaft wächst sofort", "Löhne steigen automatisch an", "Die Steuern werden gesenkt")
    ]
  };
})();
