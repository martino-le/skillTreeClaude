/*
 * Prüfungsfragen für die Semesterprüfungen (zusätzlich zu den Quizfragen in content.js).
 * Schlüssel = Skill-ID. d = Schwierigkeit: 1 = leicht, 2 = mittel, 3 = schwer, 4 = sehr schwer (LAP-Niveau).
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
      Q(3, "Was unterscheidet eine kompilierte von einer interpretierten Sprache?", "Der Code wird vor dem Start vollständig übersetzt", "Kompilierte Sprachen sind immer statisch typisiert", "Interpretierter Code läuft nur in einer virtuellen Maschine", "Kompilierte Programme laufen auf jedem Betriebssystem"),
      Q(4, "Welche Aussage zu C# und Java trifft zu?", "Beide werden in Zwischencode übersetzt, den eine Laufzeitumgebung per JIT ausführt", "Beide werden direkt in Maschinencode für das jeweilige Zielsystem kompiliert", "C# wird interpretiert, Java dagegen vollständig vorab in Maschinencode kompiliert", "Java nutzt einen JIT-Compiler, C# läuft dagegen ausschließlich interpretiert"),
      Q(4, "Welche Kombination aus Sprache und Paradigma ist korrekt?", "Haskell – rein funktional", "SQL – objektorientiert", "C – logisch", "Prolog – prozedural")
    ],
    a_tools: [
      Q(1, "Wofür nutzt man eine IDE wie Visual Studio?", "Code schreiben, kompilieren und debuggen", "Datenbanken anlegen und Backups planen", "Server im Netzwerk verwalten und überwachen", "Versionen auf einem Git-Server hosten"),
      Q(1, "Mit welchem Werkzeug verwaltet man SQL-Server-Datenbanken typischerweise?", "SQL Server Management Studio", "Visual Studio Code ohne Erweiterungen", "Windows-Ereignisanzeige", "Microsoft Access Runtime"),
      Q(2, "Was macht ein Debugger?", "Er hält das Programm an und zeigt Variablen zur Laufzeit", "Er findet Fehler automatisch und korrigiert den Quellcode", "Er prüft den Code vor dem Kompilieren auf Stilfehler", "Er misst die Testabdeckung einer Anwendung"),
      Q(3, "Was ist ein bedingter Breakpoint?", "Er hält nur an, wenn ein angegebener Ausdruck zutrifft", "Er hält an, sobald eine Ausnahme geworfen wird", "Er hält bei jedem Aufruf der Methode genau einmal kurz an", "Er protokolliert Werte, ohne jemals anzuhalten"),
      Q(4, "Was zeigt dir der Call Stack im Debugger?", "Die Kette der Methodenaufrufe, die zur aktuellen Zeile geführt hat", "Alle Variablen, die im Programm jemals angelegt wurden", "Die Reihenfolge, in der der Compiler die Dateien übersetzt", "Den Speicherverbrauch jedes einzelnen Objekts im Heap"),
      Q(4, "Wozu dient ein Profiler?", "Er misst, wo ein Programm Zeit und Speicher verbraucht", "Er prüft den Code vor dem Kompilieren auf Stilfehler", "Er erzeugt automatisch Unit-Tests für alle Methoden", "Er verwaltet Benutzerprofile in der Entwicklungsumgebung")
    ],
    a_types: [
      Q(1, "Welcher Datentyp speichert eine Zeichenkette?", "string", "char", "int", "bool"),
      Q(2, "Welcher Wert passt NICHT in einen int (32 Bit)?", "5 000 000 000", "-2 000 000", "2 147 483 647", "-2 147 483 648"),
      Q(2, "Was ergibt 7 / 2 in C#, wenn beide Operanden int sind?", "3", "3.5", "4", "3.0"),
      Q(3, "Warum ist decimal für Geldbeträge besser geeignet als double?", "decimal stellt Dezimalbrüche wie 0,1 exakt dar", "decimal hat einen größeren Wertebereich als double", "double kann keine negativen Beträge speichern", "decimal wird vom Prozessor schneller berechnet"),
      Q(4, "Warum ergibt 0.1 + 0.2 mit double in C# nicht exakt 0.3?", "Weil sich 0.1 im Binärsystem nicht exakt darstellen lässt", "Weil double nur ganze Zahlen exakt speichern kann", "Weil C# Kommazahlen beim Addieren immer abrundet", "Weil das Ergebnis den Wertebereich von double übersteigt"),
      Q(4, "Welchen Datentyp verwendest du in C# für Geldbeträge?", "decimal", "double", "float", "long")
    ],
    a_csharp: [
      Q(2, "Was ist der Unterschied zwischen Klasse und Objekt?", "Die Klasse ist der Bauplan, das Objekt eine Instanz davon", "Ein Objekt ist eine Klasse ohne Methoden und Eigenschaften", "Eine Klasse existiert erst zur Laufzeit, ein Objekt im Code", "Objekte sind Werttypen, Klassen sind Referenztypen"),
      Q(2, "Welcher Zugriffsmodifizierer macht ein Member nur in der eigenen Klasse sichtbar?", "private", "protected", "internal", "sealed"),
      Q(2, "Wozu dient ein try-catch-Block?", "Um Ausnahmen abzufangen und kontrolliert zu behandeln", "Um Code zu testen, bevor er kompiliert wird", "Um Fehler zur Laufzeit automatisch im Code zu korrigieren", "Um Code nur im Debug-Modus auszuführen"),
      Q(3, "Was passiert, wenn man einen struct einer anderen Variable zuweist?", "Der Wert wird kopiert", "Nur die Referenz wird kopiert", "Beide Variablen teilen sich ein Objekt", "Es entsteht ein Kompilierfehler"),
      Q(3, "Was bewirkt das Schlüsselwort static bei einer Methode?", "Sie gehört zur Klasse und wird ohne Objekt aufgerufen", "Sie kann in abgeleiteten Klassen nicht überschrieben werden", "Ihre lokalen Variablen behalten ihren Wert zwischen Aufrufen", "Sie wird beim Programmstart automatisch einmal ausgeführt"),
      Q(4, "Du übergibst einen struct an eine Methode und änderst ihn dort. Was passiert?", "Die Methode ändert nur eine Kopie, das Original bleibt gleich", "Das Original wird geändert, weil structs Referenztypen sind", "Der Compiler meldet einen Fehler, structs sind unveränderlich", "Das Original wird geändert, aber erst nach dem Methodenende"),
      Q(4, "Was gibt dieser Code aus? int x = 5; Console.WriteLine(x++ + ++x);", "12", "11", "13", "10")
    ],
    a_clean: [
      Q(1, "Welcher Variablenname ist am aussagekräftigsten?", "invoiceTotal", "total", "totalValueTmp", "tmpSum"),
      Q(2, "Was ist Refactoring?", "Die Struktur verbessern, ohne das Verhalten zu ändern", "Bestehenden Code um neue Funktionen erweitern", "Fehler beheben, die Tester*innen gemeldet haben", "Bestehenden Code in eine andere Programmiersprache übertragen"),
      Q(3, "Was ist ein „Code Smell“?", "Ein Hinweis auf ein mögliches Strukturproblem", "Ein Fehler, den der Compiler als Warnung meldet", "Eine Sicherheitslücke, die ausgenutzt werden kann", "Ein Test, der manchmal grundlos fehlschlägt"),
      Q(4, "Eine Klasse berechnet Rechnungen, speichert sie als PDF und verschickt sie per Mail. Welches SOLID-Prinzip ist verletzt?", "Single Responsibility Principle", "Liskov Substitution Principle", "Interface Segregation Principle", "Dependency Inversion Principle"),
      Q(4, "Was ist der Code-Smell „Magic Number“?", "Eine unbenannte Zahl im Code, deren Bedeutung nicht erkennbar ist", "Eine Zahl, die zur Laufzeit zufällig erzeugt wird", "Eine Konstante, die in mehreren Klassen definiert ist", "Ein Zahlenwert, der den Wertebereich von int überschreitet")
    ],
    b_sql: [
      Q(1, "Mit welchem Befehl ändert man Werte bestehender Datensätze?", "UPDATE", "ALTER", "INSERT", "MODIFY"),
      Q(2, "Welche Funktion zählt Zeilen?", "COUNT()", "SUM()", "MAX()", "LEN()"),
      Q(2, "Was macht GROUP BY?", "Es fasst Zeilen mit gleichen Werten für Aggregate zusammen", "Es sortiert das Ergebnis nach den angegebenen Spaltenwerten", "Es entfernt doppelte Zeilen aus dem Ergebnis", "Es verbindet Tabellen über gemeinsame Spalten"),
      Q(3, "Worin unterscheiden sich WHERE und HAVING?", "WHERE filtert Zeilen vorher, HAVING Gruppen danach", "HAVING filtert Zeilen vorher, WHERE Gruppen danach", "HAVING ist nur zusammen mit einem JOIN erlaubt", "WHERE darf keine Vergleiche mit NULL enthalten"),
      Q(3, "Was liefert SELECT COUNT(spalte), wenn die Spalte NULL-Werte enthält?", "Die Anzahl der Zeilen ohne NULL in dieser Spalte", "Die Anzahl aller Zeilen einschließlich NULL", "NULL, sobald mindestens ein Wert NULL ist", "Einen Fehler, weil NULL nicht gezählt werden kann"),
      Q(4, "Was liefert SELECT COUNT(spalte) im Unterschied zu COUNT(*)?", "Nur die Zeilen, in denen die Spalte nicht NULL ist", "Die Anzahl der unterschiedlichen Werte der Spalte", "Die Summe aller Werte der angegebenen Spalte", "Dasselbe Ergebnis, nur langsamer berechnet"),
      Q(4, "Warum ist „WHERE gehalt > AVG(gehalt)“ in SQL ungültig?", "Aggregatfunktionen sind in WHERE nicht erlaubt, nur über Unterabfragen", "AVG funktioniert nur zusammen mit ORDER BY und einem Alias", "Vergleiche mit > sind bei Dezimalzahlen in SQL nicht zulässig", "Die Spalte muss vorher zwingend mit GROUP BY gruppiert werden")
    ],
    b_model1: [
      Q(1, "Was ist ein Primärschlüssel?", "Ein Attribut, das jeden Datensatz eindeutig identifiziert", "Die erste Spalte, die beim Anlegen einer Tabelle definiert wurde", "Ein Attribut, das auf eine andere Tabelle verweist", "Ein Index, der die Tabelle alphabetisch sortiert"),
      Q(2, "Wie bildet man eine n:m-Beziehung relational ab?", "Mit einer Zwischentabelle mit zwei Fremdschlüsseln", "Mit einem Fremdschlüssel in einer der beiden Tabellen", "Mit einem gemeinsamen Primärschlüssel in beiden Tabellen", "Mit einer Spalte, die eine Liste von IDs enthält"),
      Q(3, "Was verlangt die 1. Normalform?", "Atomare Werte, keine Listen in einer Spalte", "Jede Tabelle hat genau einen Fremdschlüssel", "Keine transitiven Abhängigkeiten zum Schlüssel", "Alle Spalten hängen vom ganzen Schlüssel ab"),
      Q(3, "Was verletzt die 3. Normalform?", "Ein Nicht-Schlüsselattribut hängt von einem anderen Nicht-Schlüsselattribut ab", "Ein Attribut hängt nur von einem Teil eines zusammengesetzten Schlüssels ab", "Eine Spalte enthält mehrere Werte, getrennt durch Kommas", "Die Tabelle besitzt einen zusammengesetzten Primärschlüssel"),
      Q(4, "Bestellung(BestellNr, KundenNr, KundenAdresse): KundenAdresse hängt nur von KundenNr ab. Welche Normalform ist verletzt?", "Die 3. Normalform (transitive Abhängigkeit)", "Die 1. Normalform (nicht atomare Werte)", "Die 2. Normalform (Teilschlüssel-Abhängigkeit)", "Keine, solange es einen Primärschlüssel gibt"),
      Q(4, "Wie bildest du eine n:m-Beziehung zwischen Schüler und Kurs relational ab?", "Mit einer Zwischentabelle, die beide Fremdschlüssel enthält", "Mit einem Fremdschlüssel in der Tabelle Kurs auf Schüler", "Mit einer Liste von Kurs-IDs in einer Spalte von Schüler", "Mit zwei Fremdschlüsseln, je einer in Schüler und Kurs")
    ],
    b_access: [
      Q(2, "Warum öffnet man Datenbankverbindungen in C# mit using?", "Damit die Verbindung sicher freigegeben wird", "Damit die Verbindung automatisch verschlüsselt wird", "Damit mehrere Threads sie gleichzeitig nutzen", "Damit SQL-Befehle schneller ausgeführt werden"),
      Q(2, "Was ist SQL-Injection?", "Einschleusen von SQL-Code über ungeprüfte Eingaben", "Gleichzeitiges Ausführen vieler SQL-Abfragen", "Nachträgliches Einfügen von Spalten in eine Tabelle", "Automatisches Ergänzen fehlender Werte durch Defaults"),
      Q(3, "Welcher Aufruf eignet sich für ein INSERT ohne Ergebnismenge?", "ExecuteNonQuery()", "ExecuteReader()", "ExecuteScalar()", "ExecuteXmlReader()"),
      Q(4, "Warum sollte man eine SqlConnection in einem using-Block verwenden?", "Damit die Verbindung auch bei Ausnahmen sicher geschlossen wird", "Damit die Abfrage automatisch in einer Transaktion läuft", "Weil SqlConnection sonst keine Parameter annehmen kann", "Damit die Verbindungsdaten verschlüsselt übertragen werden"),
      Q(4, "Was liefert ExecuteScalar() bei einem SqlCommand?", "Den Wert der ersten Spalte der ersten Ergebniszeile", "Die Anzahl der Zeilen, die der Befehl geändert hat", "Alle Ergebniszeilen in einem DataReader", "Das Ergebnis asynchron in einem eigenen Thread")
    ],
    c_formats: [
      Q(2, "Welcher Ausdruck ist gültiges JSON?", "{\"name\": \"Max\", \"alter\": 20}", "{name: \"Max\", alter: 20}", "{'name': 'Max', 'alter': 20}", "{\"name\": \"Max\", \"alter\": 20,}"),
      Q(3, "Womit lässt sich die Struktur eines XML-Dokuments formal festlegen?", "XML Schema (XSD)", "XSLT", "XPath", "Document Object Model (DOM)"),
      Q(3, "Welchen Datentyp kennt JSON NICHT als eigenen Typ?", "Datum", "Zahl", "Boolean", "null"),
      Q(4, "Was ist ein Vorteil von XML gegenüber JSON?", "XML lässt sich mit XSD-Schemas und Namespaces streng validieren", "XML-Dateien sind bei gleichem Inhalt meist deutlich kleiner", "XML kennt eigene Datentypen für Zahlen und Wahrheitswerte", "XML lässt sich in JavaScript ohne Parser direkt verwenden"),
      Q(4, "Welcher JSON-Ausdruck ist gültig?", "{\"name\": \"Lea\", \"alter\": 17}", "{name: \"Lea\", alter: 17}", "{'name': 'Lea', 'alter': 17}", "{\"name\": \"Lea\", \"alter\": 17,}")
    ],
    c_api: [
      Q(2, "Was beschreibt eine API-Dokumentation typischerweise?", "Endpunkte, Parameter, Rückgabewerte und Fehler", "Die interne Implementierung jeder Funktion", "Den Aufbau der Datenbank hinter der API", "Die Server und Rechenzentren, auf denen die API betrieben wird"),
      Q(2, "Was ist ein API-Key?", "Ein Schlüssel, mit dem sich ein Client ausweist", "Ein Schlüssel, mit dem Antworten verschlüsselt werden", "Die eindeutige ID eines Endpunkts in der API", "Ein Index, der Abfragen an die API beschleunigt"),
      Q(3, "Was ist ein „Breaking Change“ bei einer API?", "Eine Änderung, nach der bestehende Clients angepasst werden müssen", "Eine Änderung, die einen bekannten Fehler in der API kurzfristig behebt", "Eine Änderung, die vorübergehend zu einem Ausfall führt", "Eine Änderung, die neue optionale Felder hinzufügt"),
      Q(4, "Was bedeutet es, dass eine REST-API zustandslos ist?", "Jede Anfrage enthält alle nötigen Infos, der Server speichert keine Sitzung", "Die API liefert immer dieselbe Antwort, egal welche Daten gespeichert sind", "Die API darf keine Daten in einer Datenbank speichern", "Clients müssen sich vor jeder Anfrage neu registrieren"),
      Q(4, "Welcher Statuscode passt, wenn ein Client ohne gültiges Token auf eine geschützte Ressource zugreift?", "401 Unauthorized", "403 Forbidden", "404 Not Found", "400 Bad Request")
    ],
    c_exchange: [
      Q(1, "Welches Protokoll überträgt klassisch Dateien zwischen Rechnern?", "FTP", "SMTP", "DNS", "SNMP"),
      Q(2, "Wofür steht der HTTP-Statuscode 500?", "Interner Serverfehler", "Dienst nicht verfügbar", "Ungültige Anfrage", "Nicht autorisiert"),
      Q(2, "Was unterscheidet HTTPS von HTTP?", "HTTPS verschlüsselt die Verbindung mit TLS", "HTTPS komprimiert alle Daten vor dem Senden", "HTTPS nutzt UDP statt TCP für die Übertragung", "HTTPS erlaubt nur GET- und POST-Anfragen"),
      Q(3, "Welche HTTP-Methode ist idempotent und ersetzt eine Ressource vollständig?", "PUT", "POST", "PATCH", "OPTIONS"),
      Q(4, "Wodurch unterscheidet sich SOAP grundlegend von REST?", "SOAP: Protokoll mit XML-Umschlag und WSDL – REST: Architekturstil", "SOAP nutzt immer JSON als Format, REST dagegen ausschließlich XML", "SOAP funktioniert nur über FTP-Verbindungen, REST nur über HTTP", "SOAP ist zustandslos, REST benötigt dagegen immer eine Sitzung"),
      Q(4, "Welche Aufgabe hat der Header Content-Type bei einer HTTP-Anfrage?", "Er gibt an, in welchem Format der Body gesendet wird", "Er legt fest, wie lange die Antwort gecacht wird", "Er bestimmt, in welcher Sprache der Server antwortet", "Er enthält das Token zur Authentifizierung")
    ],
    d_arch1: [
      Q(2, "Was beschreibt eine Schichtenarchitektur?", "Die Aufteilung in Präsentation, Logik und Datenzugriff", "Die Verteilung einer Anwendung auf mehrere Server", "Die Zerlegung einer Anwendung in Microservices", "Die Verteilung der Tabellen auf mehrere getrennte Datenbanken"),
      Q(3, "Welchen Vorteil bringt lose Kopplung?", "Komponenten lassen sich unabhängig ändern und testen", "Komponenten tauschen Daten schneller untereinander aus", "Der Code kommt mit weniger Schnittstellen aus", "Alle Komponenten teilen sich denselben Datenbestand"),
      Q(4, "Was ist der Hauptvorteil einer Schichtenarchitektur (Präsentation, Logik, Daten)?", "Schichten lassen sich unabhängig ändern, testen und austauschen", "Die Anwendung läuft dadurch automatisch schneller", "Man braucht dadurch keine Datenbank mehr", "Jede Schicht kann in einer eigenen Sprache geschrieben werden"),
      Q(4, "Was ist ein Nachteil von Microservices gegenüber einem Monolithen?", "Höherer Aufwand für Kommunikation, Deployment und Fehlersuche", "Einzelne Teile lassen sich nicht unabhängig skalieren", "Alle Services müssen in derselben Sprache geschrieben sein", "Jede Änderung erfordert einen Neustart des ganzen Systems")
    ],
    f_models: [
      Q(1, "Wie heißt das tägliche kurze Abstimmungsmeeting in Scrum?", "Daily Scrum", "Sprint Review", "Sprint Planning", "Retrospektive"),
      Q(2, "Wer priorisiert in Scrum das Product Backlog?", "Product Owner", "Scrum Master", "Entwicklungsteam", "Stakeholder"),
      Q(2, "Was bedeutet DevOps?", "Entwicklung und Betrieb arbeiten eng zusammen und automatisieren", "Entwickler*innen übernehmen zusätzlich die Systemadministration", "Ein Vorgehensmodell mit festen Phasen und Freigaben", "Ein Werkzeug zum automatischen Ausrollen von Software"),
      Q(3, "Was ordnet das V-Modell jeder Entwicklungsphase zu?", "Eine passende Teststufe", "Einen festen Meilenstein", "Eine verantwortliche Rolle", "Ein eigenes Budget"),
      Q(4, "Warum passt das Wasserfallmodell schlecht zu Projekten mit unklaren Anforderungen?", "Weil Phasen nacheinander abgeschlossen werden und späte Änderungen teuer sind", "Weil es überhaupt keine eigene Testphase vorsieht und erlaubt", "Weil es nur für sehr kleine Teams mit maximal drei Personen gedacht ist", "Weil es keine schriftliche Dokumentation der Anforderungen erlaubt"),
      Q(4, "Was ist im V-Modell jeder Entwicklungsphase gegenübergestellt?", "Eine passende Teststufe, z. B. Anforderungen ↔ Abnahmetest", "Ein eigener Sprint mit festem Zeitrahmen von zwei Wochen", "Eine Kundin oder ein Kunde, die bzw. der die Phase freigibt", "Ein Wegwerf-Prototyp, der danach neu programmiert wird")
    ],
    f_git: [
      Q(2, "Was macht git commit?", "Es speichert vorgemerkte Änderungen im lokalen Repository", "Es überträgt Änderungen auf das Remote-Repository", "Es merkt geänderte Dateien für den nächsten gespeicherten Stand vor", "Es führt einen anderen Branch in den aktuellen ein"),
      Q(2, "Was ist ein Merge-Konflikt?", "Zwei Änderungen an derselben Stelle, die Git nicht selbst zusammenführt", "Ein Push, den der Server wegen fehlender Rechte ablehnt", "Ein Branch, der mehrere Commits hinter dem Hauptstand auf dem Server liegt", "Eine Datei, die gleichzeitig gelöscht und umbenannt wurde"),
      Q(3, "Was ist ein Pull Request?", "Eine Anfrage, Änderungen nach Review in einen anderen Branch zu übernehmen", "Der Befehl, mit dem man Änderungen vom Server holt und zusammenführt", "Eine Anfrage an den Server, ein Repository vollständig zu klonen", "Eine automatische Prüfung, die vor jedem Commit ausgeführt wird"),
      Q(3, "Was macht git rebase main auf einem Feature-Branch?", "Es setzt die eigenen Commits auf den aktuellen Stand von main", "Es führt main mit einem zusätzlichen Merge-Commit in den Branch ein", "Es löscht den Feature-Branch nach dem Zusammenführen", "Es überträgt den Feature-Branch auf den Server"),
      Q(4, "Was ist der Unterschied zwischen git merge und git rebase?", "Rebase setzt Commits auf eine neue Basis, Merge erzeugt einen Merge-Commit", "Rebase löscht den anderen Branch, Merge lässt beide Branches bestehen", "Merge funktioniert nur im lokalen Repository, Rebase nur auf dem Server", "Rebase fasst alle Commits automatisch zu einem einzigen zusammen"),
      Q(4, "Warum sollte man bereits gepushte Commits nicht mit rebase umschreiben?", "Weil andere darauf aufbauen und ihre Historie dann nicht mehr passt", "Weil Git gepushte Commits dauerhaft schreibgeschützt auf dem Server speichert", "Weil rebase grundsätzlich nur mit noch nicht gepushten Dateien funktioniert", "Weil dadurch alle Tags im Repository unwiderruflich gelöscht werden")
    ],
    g_re1: [
      Q(1, "Was ist eine funktionale Anforderung?", "Was das System tun soll, z. B. „Benutzer*innen können sich anmelden“", "Wie schnell das System auf eine Anfrage antworten muss", "Welche Programmiersprache für die Umsetzung verwendet wird", "Wie viele Benutzer*innen das System gleichzeitig nutzen können"),
      Q(2, "Wozu dient ein Lastenheft?", "Es beschreibt die Anforderungen aus Sicht der Auftraggeber*innen", "Es beschreibt, wie die Auftragnehmer*innen die Lösung umsetzen", "Es listet alle Aufgaben mit Terminen und Verantwortlichen auf", "Es dokumentiert die Testfälle für die Abnahme der Software"),
      Q(3, "Was unterscheidet Lastenheft und Pflichtenheft?", "Lastenheft: WAS (Auftraggeber*in), Pflichtenheft: WIE (Auftragnehmer*in)", "Lastenheft: WIE (Auftragnehmer*in), Pflichtenheft: WAS (Auftraggeber*in)", "Das Lastenheft ist verbindlich, das Pflichtenheft nur eine Empfehlung", "Das Pflichtenheft wird erst nach der Abnahme der Software erstellt"),
      Q(4, "Welche Formulierung ist eine prüfbare Anforderung?", "Die Suche liefert bei 10.000 Datensätzen in unter 2 Sekunden Ergebnisse", "Die Suche soll möglichst schnell und benutzerfreundlich sein", "Die Suche muss modern aussehen und den Benutzer*innen Spaß machen", "Die Suche soll besser funktionieren als beim alten System"),
      Q(4, "Wozu dient die MoSCoW-Methode?", "Zum Priorisieren von Anforderungen in Must, Should, Could und Won't", "Zum Schätzen des Aufwands von Anforderungen in Story Points", "Zum Modellieren von Geschäftsabläufen als UML-Diagramm", "Zum Testen der Anforderungen gemeinsam mit echten Benutzer*innen")
    ],
    g_cust1: [
      Q(1, "Was ist bei einer Einschulung von Kund*innen wichtig?", "Verständlich erklären und auf Fragen eingehen", "Alle Funktionen vollständig der Reihe nach zeigen", "Fachbegriffe verwenden, damit es professionell wirkt", "Nur das Handbuch übergeben und Zeit sparen"),
      Q(2, "Wie reagierst du zuerst auf eine Beschwerde?", "Zuhören und das Problem genau verstehen", "Sofort erklären, warum das System korrekt ist", "Direkt eine Gutschrift oder Entschädigung anbieten", "Die Beschwerde an die Vorgesetzte weiterleiten"),
      Q(4, "Eine Kundin versteht die Fachbegriffe in deiner Einschulung nicht. Was ist am sinnvollsten?", "Begriffe mit Beispielen aus ihrem Arbeitsalltag erklären", "Die Begriffe langsamer und lauter wiederholen", "Auf das Handbuch mit dem Glossar verweisen", "Die Einschulung abbrechen und den Termin verschieben"),
      Q(4, "Was gehört zur Nachbereitung einer Einschulung?", "Offene Fragen klären, Feedback einholen und Unterlagen nachreichen", "Die Zugangsdaten aller Teilnehmenden aus Sicherheitsgründen zurücksetzen", "Die Software für alle Teilnehmenden neu installieren", "Die Teilnehmerliste an alle Abteilungen schicken")
    ],
    a_multi: [
      Q(2, "Wie heißt in Java der Typ für Zeichenketten?", "String", "string", "Text", "CharSequence[]"),
      Q(2, "Womit werden Java-Projekte häufig gebaut und Abhängigkeiten verwaltet?", "Maven oder Gradle", "NuGet oder MSBuild", "npm oder Yarn", "pip oder Poetry"),
      Q(3, "Was nutzt man in Java üblicherweise anstelle von C#-Properties?", "Getter- und Setter-Methoden", "Öffentliche Felder mit final", "Annotationen wie @Property", "Statische Hilfsklassen"),
      Q(4, "Was unterscheidet Java-Generics grundlegend von C#-Generics?", "Java entfernt Typinformationen beim Kompilieren (Type Erasure), C# behält sie", "C# entfernt Typinformationen beim Kompilieren, Java behält sie zur Laufzeit", "Java unterstützt Generics nur für Klassen, nicht für Methoden", "C#-Generics funktionieren nur mit Referenztypen, nicht mit int"),
      Q(4, "In Java sind a und b zwei verschiedene String-Objekte mit gleichem Inhalt. Was prüft a == b?", "Die Referenzen – das Ergebnis kann daher false sein", "Immer den Inhalt – das Ergebnis ist daher true", "Nichts, der Compiler meldet einen Fehler", "Die Länge der beiden Strings")
    ],
    a_web: [
      Q(2, "Was ist eine Razor-View?", "Eine Vorlage aus HTML und C#, serverseitig gerendert", "Eine Komponente, die im Browser per WebAssembly läuft", "Eine JavaScript-Bibliothek zum Erzeugen von HTML", "Eine Klasse, die HTTP-Anfragen entgegennimmt"),
      Q(3, "Was ist Model Binding in ASP.NET Core?", "Anfragedaten werden automatisch Parametern zugeordnet", "Modelle werden automatisch in Datenbanktabellen gespeichert", "Views werden automatisch an das passende Model gebunden", "Validierungsregeln werden automatisch im Browser geprüft"),
      Q(3, "Wozu dient ein Anti-Forgery-Token in Formularen?", "Schutz vor Cross-Site Request Forgery (CSRF)", "Schutz vor Cross-Site Scripting (XSS)", "Schutz vor SQL-Injection über Formularfelder", "Schutz vor doppeltem Absenden des Formulars"),
      Q(4, "Wozu dient [ValidateAntiForgeryToken] an einer POST-Action in ASP.NET Core MVC?", "Es schützt vor Cross-Site Request Forgery (CSRF)", "Es verhindert SQL-Injection in den Formularfeldern", "Es prüft, ob die Eingaben dem Model entsprechen", "Es verschlüsselt das Formular vor dem Absenden"),
      Q(4, "Was ist das Post-Redirect-Get-Muster?", "Nach einem POST auf eine GET-Seite umleiten, damit F5 nichts doppelt sendet", "Jedes Formular zuerst per GET absenden und danach per POST bestätigen", "Nach jedem GET-Aufruf automatisch einen POST zum Speichern ausführen", "POST-Anfragen immer an einen anderen Server weiterleiten")
    ],
    a_ui1: [
      Q(1, "Was gehört zu einer guten Formulargestaltung?", "Klare Beschriftungen und verständliche Fehlermeldungen", "Platzhaltertexte anstelle von Beschriftungen", "Alle Felder als Pflichtfelder kennzeichnen", "Fehlermeldungen gesammelt erst nach dem Absenden anzeigen"),
      Q(2, "Warum prüft man Eingaben auch auf dem Server?", "Weil Prüfungen im Browser umgangen werden können", "Weil Browser keine regulären Ausdrücke prüfen können", "Weil Prüfungen im Browser die Seite verlangsamen", "Weil der Server sonst keine Fehlermeldung senden darf"),
      Q(4, "Warum friert eine Desktop-Oberfläche ein, wenn im Klick-Handler eine lange Berechnung läuft?", "Weil der UI-Thread blockiert ist und keine Ereignisse mehr verarbeitet", "Weil die Grafikkarte während der Berechnung abgeschaltet wird", "Weil Klick-Handler nur eine Sekunde lang laufen dürfen", "Weil das Fenster für Berechnungen neu geladen werden muss"),
      Q(4, "Wofür ist das Interface INotifyPropertyChanged beim Data Binding da?", "Es meldet der Oberfläche, dass sich ein Wert geändert hat", "Es prüft Eingaben auf gültige Formate", "Es speichert Änderungen automatisch in der Datenbank", "Es sperrt Eigenschaften gegen weitere Änderungen")
    ],
    a_legacy: [
      Q(2, "Was hilft am meisten beim Einarbeiten in fremden Code?", "Code lesen, debuggen sowie Tests und Doku nutzen", "Den Code zuerst komplett neu strukturieren", "Nur die Kommentare und Commit-Texte lesen", "Den Code zuerst in eine bekannte Sprache übersetzen"),
      Q(3, "Warum schreibt man vor Änderungen an altem Code Tests?", "Um zu sichern, dass bestehendes Verhalten erhalten bleibt", "Um die Testabdeckung für die Qualitätskennzahl zu erhöhen", "Um den alten Code anschließend gefahrlos zu löschen", "Um herauszufinden, welche Teile am langsamsten sind"),
      Q(4, "Du sollst Code ohne Tests ändern. Was ist der sicherste erste Schritt?", "Charakterisierungstests schreiben, die das aktuelle Verhalten festhalten", "Den Code sofort komplett neu schreiben, damit er verständlich ist", "Alle Kommentare entfernen, weil sie veraltet sein könnten", "Die Änderung direkt im Produktivsystem ausprobieren"),
      Q(4, "Wie findest du am schnellsten heraus, warum eine bestimmte Codezeile so geschrieben wurde?", "Mit git blame bzw. der Historie den Commit und seine Nachricht ansehen", "Die Zeile einfach löschen und abwarten, ob sich jemand beschwert", "Den gesamten Code durch einen automatischen Formatter laufen lassen", "Die Zeile mit einem Kommentar „TODO prüfen“ markieren")
    ],
    b_expert: [
      Q(2, "Was ist eine Transaktion?", "Eine Folge von Operationen, die ganz oder gar nicht wirkt", "Eine Abfrage, die Daten aus mehreren Tabellen verbindet", "Eine Sicherung der Datenbank zu einem festen Zeitpunkt", "Eine gespeicherte Abfrage, die regelmäßig ausgeführt wird"),
      Q(2, "Was ist bei einer Datenmigration besonders wichtig?", "Vorher sichern, Daten bereinigen und das Ergebnis prüfen", "Die alte Datenbank sofort nach dem Kopieren löschen", "Alle Daten unverändert und ohne Prüfung übernehmen", "Die Migration ohne Ankündigung während der Hauptarbeitszeit durchführen"),
      Q(3, "Wie heißen die Pseudo-Tabellen in einem SQL-Server-Trigger?", "inserted und deleted", "old und new", "before und after", "source und target"),
      Q(3, "Wofür steht das „I“ in ACID?", "Isolation", "Integrity", "Indexing", "Idempotence"),
      Q(4, "Ein UPDATE ändert 100 Zeilen. Wie oft feuert ein AFTER-UPDATE-Trigger in SQL Server?", "Einmal pro Anweisung, mit allen 100 Zeilen in inserted/deleted", "Hundertmal, also einmal für jede einzelne geänderte Zeile", "Gar nicht, weil Trigger nur bei INSERT-Anweisungen feuern", "Nur einmal für die erste geänderte Zeile der Anweisung"),
      Q(4, "Wie historisiert eine temporale Tabelle (System-Versioned) in SQL Server Änderungen?", "Alte Zeilenversionen kommen samt Gültigkeitszeitraum in eine Verlaufstabelle", "Jede Änderung wird als neue Spalte an die Tabelle angehängt", "Die Datenbank erstellt bei jeder Änderung ein komplettes Backup", "Gelöschte Zeilen werden in der Tabelle nur als ungültig markiert, nicht verschoben")
    ],
    b_perf: [
      Q(2, "Was zeigt ein Ausführungsplan (Execution Plan)?", "Wie die Datenbank eine Abfrage intern abarbeitet", "Wann geplante Aufträge der Datenbank laufen", "Welche Benutzer*innen eine Abfrage ausführen dürfen", "Welche Abfragen zuletzt am häufigsten liefen"),
      Q(2, "Wie speichert man Passwörter sicher?", "Als gesalzenen Hash mit bcrypt, scrypt oder Argon2", "Mit AES verschlüsselt, Schlüssel in der Konfiguration", "Als SHA-256-Hash ohne Salt für schnelle Prüfung", "Base64-kodiert, damit sie nicht lesbar sind"),
      Q(3, "Welchen Nachteil haben sehr viele Indizes?", "INSERT und UPDATE werden langsamer", "SELECT-Abfragen werden langsamer", "Fremdschlüssel funktionieren nicht mehr", "Die Tabelle kann nicht mehr sortiert werden"),
      Q(3, "Was unterscheidet Hashing von Verschlüsselung?", "Hashing ist nicht umkehrbar, Verschlüsselung schon", "Verschlüsselung ist nicht umkehrbar, Hashing schon", "Hashing braucht einen Schlüssel, Verschlüsselung nicht", "Beide sind umkehrbar, Hashing ist nur schneller"),
      Q(4, "Warum kann ein Index das Einfügen von Daten verlangsamen?", "Weil bei jedem INSERT auch der Index aktualisiert werden muss", "Weil ein Index die Tabelle beim Einfügen komplett sperrt", "Weil Indizes nur bei leeren Tabellen erlaubt sind", "Weil der Index alle Daten zusätzlich verschlüsselt"),
      Q(4, "Was bewirkt „WHERE YEAR(datum) = 2026“ bei einem Index auf der Spalte datum?", "Der Index wird meist nicht genutzt, weil eine Funktion die Spalte umhüllt", "Die Abfrage wird durch die Funktion YEAR automatisch deutlich schneller", "Der Index wird bei jeder einzelnen Ausführung komplett neu aufgebaut", "Die Abfrage liefert nur Zeilen ohne Datum zurück")
    ],
    c_rest: [
      Q(1, "Wie sieht eine REST-konforme URL für Kunde 42 aus?", "/kunden/42", "/getKunde?id=42", "/kunden/load/42", "/kunde.php?id=42"),
      Q(2, "Welcher Statuscode passt zu „Ressource erfolgreich angelegt“?", "201", "200", "202", "204"),
      Q(2, "Was beschreibt OpenAPI (Swagger)?", "Eine maschinenlesbare Beschreibung einer REST-API", "Ein Protokoll für den Datenaustausch zwischen Servern", "Ein Framework, das REST-APIs automatisch testet", "Ein Verfahren zur Anmeldung an einer REST-API"),
      Q(3, "Welcher Statuscode bedeutet „nicht authentifiziert“?", "401", "403", "407", "400"),
      Q(4, "Welche Antwort passt nach einem erfolgreichen POST, der eine neue Ressource anlegt?", "201 Created mit Location-Header", "200 OK ohne weiteren Header", "204 No Content mit leerem Body", "302 Found mit Weiterleitung"),
      Q(4, "Was ist bei der Versionierung einer öffentlichen REST-API am wichtigsten?", "Bestehende Clients dürfen durch Änderungen nicht unangekündigt brechen", "Jede neue Version muss alle alten Endpunkte sofort und ersatzlos entfernen", "Die Version darf nur im Body der Antwort stehen", "Jede Änderung braucht eine komplett neue Domain")
    ],
    c_iface1: [
      Q(2, "Was gehört in eine Schnittstellendefinition?", "Parameter, Datenformate und Fehlerfälle", "Der Quellcode der aufrufenden Anwendung", "Die Datenbankstruktur hinter der Schnittstelle", "Die Namen der zuständigen Entwickler*innen"),
      Q(3, "Warum versioniert man Schnittstellen (z. B. /api/v2)?", "Damit Änderungen bestehende Clients nicht brechen", "Damit Clients immer automatisch die neueste Version nutzen", "Damit der Server alte Anfragen schneller beantwortet", "Damit Anfragen leichter im Log zu finden sind"),
      Q(4, "Was beschreibt eine OpenAPI-Spezifikation?", "Endpunkte, Parameter, Datenformate und Antworten einer HTTP-API", "Den vollständigen Quellcode, mit dem eine API intern umgesetzt ist", "Die Server-Hardware, auf der eine API betrieben wird", "Die Lizenzbedingungen für die Nutzung einer API"),
      Q(4, "Zwei Systeme tauschen Zeitpunkte aus. Wie legst du das Format am sichersten fest?", "ISO 8601 mit Zeitzone, z. B. 2026-12-04T10:00:00+01:00", "Im deutschen Format TT.MM.JJJJ ohne Uhrzeit und Zeitzone", "Als ausgeschriebener Text wie „4. Dezember 2026, 10 Uhr“", "Als Anzahl der Tage seit Monatsbeginn")
    ],
    d_principles: [
      Q(2, "Was besagt das Open/Closed-Prinzip?", "Offen für Erweiterung, geschlossen für Änderung", "Offen für Änderung, geschlossen für Erweiterung", "Öffentliche Methoden, private Felder", "Jede Klasse hat genau eine Aufgabe"),
      Q(2, "Welches Pattern stellt sicher, dass es nur eine Instanz einer Klasse gibt?", "Singleton", "Observer", "Adapter", "Prototype"),
      Q(3, "Was besagt das Dependency-Inversion-Prinzip?", "Module hängen von Abstraktionen statt von konkreten Klassen ab", "Abhängigkeiten werden immer im Konstruktor selbst erzeugt", "Unterklassen müssen ihre Basisklasse ersetzen können", "Schnittstellen sollen klein und spezifisch gehalten werden"),
      Q(3, "Welches Pattern benachrichtigt abhängige Objekte bei Zustandsänderungen?", "Observer", "Strategy", "Decorator", "Mediator"),
      Q(4, "Was besagt das Liskovsche Substitutionsprinzip?", "Objekte einer Unterklasse müssen überall statt der Basisklasse funktionieren", "Jede Klasse darf in einem Projekt höchstens eine einzige Unterklasse haben", "Unterklassen müssen alle Methoden der Basisklasse überschreiben", "Basisklassen dürfen keine konkreten Methoden enthalten"),
      Q(4, "Welches Muster tauscht einen Algorithmus zur Laufzeit aus, z. B. verschiedene Rabattberechnungen?", "Strategy", "Singleton", "Adapter", "Facade")
    ],
    d_arch2: [
      Q(2, "Was zeigt ein UML-Klassendiagramm?", "Klassen mit Attributen, Methoden und Beziehungen", "Den zeitlichen Nachrichtenaustausch zwischen Objekten", "Die Zustände eines Objekts und ihre Übergänge", "Die Abläufe und Entscheidungen eines Prozesses"),
      Q(3, "Was beschreibt ein UML-Sequenzdiagramm?", "Den zeitlichen Nachrichtenaustausch zwischen Objekten", "Die Klassen eines Systems mit ihren Beziehungen", "Die Verteilung der Software auf Hardwareknoten", "Die Anwendungsfälle des Systems aus Sicht der Benutzer*innen"),
      Q(4, "Was ist Dependency Injection?", "Abhängigkeiten werden von außen übergeben statt in der Klasse erzeugt", "Eine Klasse erzeugt alle benötigten Objekte immer selbst mit new", "Abhängigkeiten werden zur Laufzeit aus dem Internet geladen", "Alle Klassen erben von einer gemeinsamen Basisklasse"),
      Q(4, "Was beschreibt ein Architecture Decision Record (ADR) idealerweise?", "Kontext, Entscheidung, Alternativen und Konsequenzen", "Nur die gewählte Technologie samt ihrem Lizenzpreis", "Den Quellcode der betroffenen Komponenten", "Die Namen aller Personen im Projektteam")
    ],
    e_basics: [
      Q(2, "Was ist ein Mock in Unit Tests?", "Ein Ersatzobjekt, das eine Abhängigkeit simuliert", "Ein Test, der absichtlich fehlschlägt", "Eine Sammlung fester Testdaten in einer eigenen Datei", "Ein Protokoll aller ausgeführten Testfälle"),
      Q(2, "Wofür steht das AAA-Muster in Unit Tests?", "Arrange, Act, Assert", "Assert, Act, Arrange", "Analyze, Apply, Assert", "Arrange, Assert, Archive"),
      Q(2, "Was prüft ein Integrationstest?", "Das Zusammenspiel mehrerer Komponenten", "Eine einzelne Methode isoliert von allem", "Die Anwendung unter sehr hoher Last", "Die Oberfläche aus Sicht der Benutzer*in"),
      Q(2, "Was ist Testabdeckung (Code Coverage)?", "Der Anteil des Codes, den Tests ausführen", "Der Anteil der Anforderungen mit Testfall", "Der Anteil der Tests, die erfolgreich sind", "Der Anteil der Fehler, die Tests finden"),
      Q(3, "Was ist ein Regressionstest?", "Prüfen, ob Bestehendes nach Änderungen noch funktioniert", "Prüfen, wie sich das System unter hoher Last verhält", "Prüfen, ob eine neue Funktion die Anforderung erfüllt", "Prüfen, ob die Anwendung auf allen Browsern läuft"),
      Q(4, "Was ist ein Mock in Unit-Tests?", "Ein Ersatzobjekt, das Abhängigkeiten simuliert und Aufrufe prüfen lässt", "Ein Test, der absichtlich fehlschlägt, um das Framework zu prüfen", "Eine vollständige Kopie der Produktionsdatenbank für alle Tests", "Ein Werkzeug, das die Testabdeckung des Codes in Prozent misst"),
      Q(4, "Was sagt eine Codeabdeckung von 100 % aus?", "Jede Zeile wurde ausgeführt – nicht, dass alle Fälle richtig geprüft sind", "Die Software ist damit garantiert fehlerfrei und kann ausgeliefert werden", "Alle Anforderungen der Kund*innen wurden vollständig getestet", "Es sind für dieses Projekt keine weiteren Tests mehr nötig")
    ],
    e_concept: [
      Q(1, "Was ist ein Testfall?", "Vorbedingungen, Eingaben und erwartetes Ergebnis", "Ein beim Testen gefundener und gemeldeter Fehler", "Eine Umgebung, auf der Tests ausgeführt werden", "Eine Sammlung aller Tests für ein Release"),
      Q(2, "Was ist eine Grenzwertanalyse?", "Testen an den Rändern von Wertebereichen", "Testen, bis das System unter Last ausfällt", "Testen mit zufällig erzeugten Eingaben", "Testen nur der häufigsten Anwendungsfälle"),
      Q(3, "Was ist Äquivalenzklassenbildung?", "Eingaben mit gleichem Verhalten gruppieren und je einen Wert testen", "Alle möglichen Eingabewerte vollständig nacheinander testen", "Tests nach ihrer Priorität in gleich große Gruppen einteilen", "Testergebnisse verschiedener Versionen miteinander vergleichen"),
      Q(4, "Wozu dient die Äquivalenzklassenbildung beim Testentwurf?", "Eingaben mit gleichem Verhalten gruppieren und je Gruppe einen Wert testen", "Alle möglichen Eingaben einzeln und vollständig nacheinander durchtesten", "Tests nach der Reihenfolge ihrer Entstehung sortieren", "Gleich lange Tests in dieselbe Testsuite verschieben"),
      Q(4, "Ein Feld erlaubt das Alter 18–65. Welche Werte prüft eine Grenzwertanalyse?", "17, 18, 65 und 66", "18, 40 und 65", "0, 18, 65 und 100", "nur 17 und 66")
    ],
    e_tosca: [
      Q(2, "Was ist ein Vorteil automatisierter Tests?", "Sie lassen sich schnell und beliebig oft wiederholen", "Sie ersetzen manuelle und explorative Tests vollständig", "Sie müssen nach Änderungen nie angepasst werden", "Sie finden auch Fehler, für die es keinen Testfall gibt"),
      Q(3, "Was bedeutet modellbasiertes Testen, wie es Tosca verwendet?", "Tests werden aus einem Modell der Anwendung zusammengesetzt", "Tests werden aus dem Datenbankmodell automatisch erzeugt", "Tests prüfen, ob der Code dem UML-Modell entspricht", "Tests werden von einem KI-Modell selbstständig geschrieben"),
      Q(4, "Was ist ein Vorteil modellbasierter Testautomatisierung wie in TOSCA?", "Testfälle werden aus wiederverwendbaren Modulen statt aus Skriptcode aufgebaut", "Tests laufen ganz ohne die zu testende Anwendung im Hintergrund", "Gefundene Fehler werden automatisch direkt im Quellcode behoben", "Es sind für die Testfälle überhaupt keine Testdaten mehr erforderlich"),
      Q(4, "Warum sind automatisierte UI-Tests anfälliger als API-Tests?", "Kleine UI-Änderungen brechen Tests, obwohl die Logik stimmt", "UI-Tests können grundsätzlich keine echten Fehler finden", "UI-Tests laufen technisch nur auf Linux-Servern", "UI-Tests dürfen keine echten Testdaten verwenden")
    ],
    f_deliver: [
      Q(2, "Was ist Continuous Integration?", "Änderungen häufig zusammenführen, automatisch bauen und testen", "Änderungen automatisch und ohne Freigabe in Produktion ausrollen", "Alle Entwickler*innen arbeiten gemeinsam auf einem Branch", "Fehler werden laufend im Ticketsystem erfasst und priorisiert"),
      Q(3, "Was ist eine Staging-Umgebung?", "Eine produktionsnahe Umgebung zum Testen vor dem Go-live", "Die lokale Umgebung, in der Entwickler*innen arbeiten", "Eine Umgebung nur für automatisierte Unit Tests", "Die Umgebung, in der Kund*innen produktiv arbeiten"),
      Q(4, "Was unterscheidet Continuous Delivery von Continuous Deployment?", "Delivery: jederzeit auslieferbar – Deployment: geht automatisch live", "Delivery betrifft nur die Tests, Deployment nur das Kompilieren", "Bei Deployment wird nur einmal pro Jahr ausgeliefert", "Delivery braucht keinen Build-Server, Deployment schon"),
      Q(4, "Was ist ein Build-Artefakt?", "Das fertige Ergebnis eines Builds, z. B. ein auslieferbares Paket", "Ein Fehler, der nur beim Kompilieren auf dem Build-Server auftritt", "Der Quellcode, der für den Build ausgecheckt wurde", "Eine Notiz im Ticket zum aktuellen Build")
    ],
    f_qs1: [
      Q(2, "Warum dokumentiert man durchgeführte Tests?", "Für Nachvollziehbarkeit und als Qualitätsnachweis", "Damit die Tests später nicht wiederholt werden müssen", "Damit die Entwickler*innen keine Tests schreiben müssen", "Damit die Testabdeckung automatisch berechnet wird"),
      Q(2, "Was unterscheidet Server- und Clientanwendungen?", "Server stellen Dienste bereit, Clients nutzen sie", "Server laufen im Browser, Clients auf dem Rechner", "Clients speichern alle Daten, Server nur Kopien", "Server haben eine Oberfläche, Clients nicht"),
      Q(4, "Was unterscheidet Qualitätssicherung von Qualitätskontrolle?", "QS beugt Fehlern im Prozess vor, QK prüft fertige Ergebnisse", "QS prüft fertige Ergebnisse, QK beugt Fehlern im Prozess vor", "Beide Begriffe bedeuten genau dasselbe", "QS betrifft nur Hardware, QK nur Software"),
      Q(4, "Was gehört in ein Deployment-Protokoll?", "Version, Zeitpunkt, Umgebung, durchgeführte Schritte und Ergebnis", "Nur der Name der Person, die das Deployment durchgeführt hat", "Der komplette Quellcode der ausgelieferten Version als Anhang", "Die Passwörter aller verwendeten Server")
    ],
    f_rollout1: [
      Q(2, "Was ist ein Rollback?", "Zurücksetzen auf die vorherige funktionierende Version", "Schrittweises Ausrollen an immer mehr Benutzer*innen", "Erneutes Ausrollen derselben Version auf alle Server", "Automatisches Neustarten nach einem Absturz"),
      Q(2, "Was gehört zu einem Roll-out-Plan?", "Zeitpunkt, Schritte, Verantwortliche und Rückfallplan", "Der vollständige Quellcode der neuen Version", "Die vollständige Liste aller Commits seit der letzten Version", "Die Testfälle aller Unit Tests der Anwendung"),
      Q(3, "Welchen Vorteil hat ein Blue-Green-Deployment?", "Umschalten ohne Ausfall und schnelles Zurückschalten", "Es braucht nur eine einzige Server-Umgebung", "Neue Versionen müssen vorher nicht getestet werden", "Datenbankänderungen werden automatisch rückgängig gemacht"),
      Q(4, "Was ist ein Blue-Green-Deployment?", "Zwei gleiche Umgebungen; der Verkehr wird auf die neue umgeschaltet", "Die neue Version wird nur farblich anders dargestellt", "Zuerst wird die Datenbank, dann der Code ausgeliefert", "Die Auslieferung erfolgt nur bei grünem Ampelstatus im Ticket"),
      Q(4, "Was ist ein Canary-Release?", "Die neue Version geht zuerst nur an einen kleinen Teil der Nutzer*innen", "Die neue Version wird nur an einzelne Testgeräte im Lehrbetrieb verteilt", "Jede Version wird vorher von einer Fremdfirma geprüft", "Die neue Version ersetzt sofort alle alten Versionen")
    ],
    f_qs2: [
      Q(2, "Was ist ein Ziel von Qualitätsmanagement?", "Prozesse so gestalten, dass Ergebnisse die Anforderungen zuverlässig erfüllen", "Fehler erst am Ende des Projekts durch eine umfangreiche Endkontrolle finden", "Möglichst viele Kennzahlen erheben und regelmäßig berichten", "Verantwortliche für aufgetretene Fehler eindeutig feststellen"),
      Q(3, "Wofür steht der PDCA-Zyklus?", "Plan, Do, Check, Act", "Plan, Develop, Control, Approve", "Prepare, Do, Check, Archive", "Plan, Deliver, Correct, Act"),
      Q(4, "Wofür steht der PDCA-Zyklus?", "Plan, Do, Check, Act – kontinuierliche Verbesserung in Schleifen", "Prüfen, Dokumentieren, Codieren, Ausliefern – in genau dieser Reihenfolge", "Projektphase, Design, Code, Abnahme", "Personal, Daten, Controlling, Audit"),
      Q(4, "Was regelt die Norm ISO 9001?", "Anforderungen an ein Qualitätsmanagementsystem einer Organisation", "Sicherheitsanforderungen an Informationssysteme", "Die Darstellung von Datum und Uhrzeit", "Ergonomische Anforderungen an Bildschirmarbeitsplätze und Software")
    ],
    f_rollout2: [
      Q(3, "Was prüfst du direkt nach einem Roll-out?", "Kernfunktionen, Logs und Monitoring (Smoke-Test)", "Den vollständigen Regressionstest aller Funktionen", "Nur, ob der Server noch auf Ping antwortet", "Die Codequalität der neu ausgerollten Version"),
      Q(4, "Was muss ein Rollback-Plan vor einem Roll-out enthalten?", "Abbruchkriterien und die Schritte zurück zur alten Version", "Die vollständige Liste aller neuen Funktionen der Version", "Die Namen aller Kund*innen der Anwendung", "Einen festen Termin für das darauffolgende Release"),
      Q(4, "Warum ist eine Datenbankänderung beim Roll-out besonders heikel?", "Weil sie oft nicht einfach rückgängig zu machen ist und Daten betrifft", "Weil Datenbanken grundsätzlich nur nachts geändert werden dürfen", "Weil jede Änderung eine neue Lizenz erfordert", "Weil sie den Quellcode automatisch verändert")
    ],
    g_re2: [
      Q(2, "Wie ist eine User Story typischerweise aufgebaut?", "Als <Rolle> möchte ich <Ziel>, damit <Nutzen>", "Gegeben <Zustand>, wenn <Aktion>, dann <Ergebnis>", "Wer <Rolle>, was <Aufgabe>, bis wann <Termin>", "Problem <Ist>, Lösung <Soll>, Aufwand <Stunden>"),
      Q(3, "Was sind Akzeptanzkriterien?", "Prüfbare Bedingungen, wann eine Anforderung erfüllt ist", "Bedingungen, unter denen ein Sprint begonnen werden darf", "Kriterien, nach denen das Backlog priorisiert wird", "Vorgaben, wie der Code formatiert sein muss"),
      Q(4, "Was unterscheidet ein Lastenheft von einem Pflichtenheft?", "Lastenheft: was gewünscht ist – Pflichtenheft: wie es umgesetzt wird", "Lastenheft beschreibt die Hardware, Pflichtenheft die Software", "Beide werden von der Kundin geschrieben und sind identisch", "Das Pflichtenheft entsteht immer vor dem Lastenheft"),
      Q(4, "Was ist eine User Story nach dem Muster „Als … möchte ich … damit …“?", "Eine Anforderung aus Sicht einer Rolle mit Ziel und Nutzen", "Eine technische Spezifikation einer Datenbanktabelle", "Ein Testprotokoll mit erwartetem Ergebnis", "Eine Geschichte über die Entstehung des Projekts")
    ],
    g_re3: [
      Q(2, "Was prüfst du, wenn du eine Anforderung auf Umsetzbarkeit prüfst?", "Technische Machbarkeit, Aufwand und Abhängigkeiten", "Ob sie sprachlich korrekt und eindeutig formuliert ist", "Ob sie von der Geschäftsführung unterschrieben wurde", "Ob sie bereits in einem früheren Projekt umgesetzt wurde"),
      Q(3, "Wofür steht die MoSCoW-Priorisierung?", "Must, Should, Could, Won't", "Must, Shall, Can, Will", "Major, Small, Critical, Weak", "Must, Simple, Complex, Wish"),
      Q(4, "Wie deckst du implizite Anforderungen einer Kundin am besten auf?", "Sie bei der täglichen Arbeit beobachten und gezielt nachfragen", "Nur das schriftliche Angebot noch einmal durchlesen", "Die Anforderungen der Konkurrenz übernehmen und anpassen", "Abwarten, bis sie im Betrieb Fehler meldet"),
      Q(4, "Was beschreibt das Kano-Modell?", "Basis-, Leistungs- und Begeisterungsmerkmale und ihre Wirkung", "Die Reihenfolge, in der Anforderungen umgesetzt werden müssen", "Die Kosten jeder einzelnen Anforderung in Personentagen und Euro", "Die Aufteilung der Anforderungen auf die verschiedenen Teams")
    ],
    g_re4: [
      Q(3, "Was gehört zu einer gut vorbereiteten Abstimmungsbesprechung?", "Agenda, Ziel, passende Teilnehmende und ein Protokoll", "Möglichst viele Beteiligte, damit niemand fehlt", "Eine offene Diskussion ohne festgelegte Themen", "Eine Präsentation, die alle Details vollständig zeigt"),
      Q(3, "Welches Grundprinzip gilt für Zugriffsregeln?", "Least Privilege – nur so viele Rechte wie nötig", "Need to Share – Rechte großzügig im Team teilen", "Default Allow – alles erlaubt, was nicht verboten ist", "Role Inheritance – alle erben die Rechte der Leitung"),
      Q(4, "Was ist das Ziel eines Abstimmungsmeetings zu Systemanforderungen?", "Gemeinsames Verständnis schaffen und Entscheidungen festhalten", "Möglichst viele neue Wünsche aller Beteiligten sammeln", "Die Kosten der Kundin durch Verhandeln deutlich senken", "Die Architektur der Lösung bereits im Detail entwerfen"),
      Q(4, "Wie bewertest du zwei Umsetzungsvarianten nachvollziehbar?", "Mit einer Nutzwertanalyse aus gewichteten Kriterien", "Nach dem Bauchgefühl der erfahrensten Person", "Indem man die günstigere Variante immer nimmt", "Durch Abstimmung aller Beteiligten per Handzeichen")
    ],
    g_cust2: [
      Q(2, "Was ist das Ziel einer Lösungsberatung?", "Die passende Lösung für das Problem der Kund*innen finden", "Die technisch modernste verfügbare Lösung empfehlen", "Die Lösung mit dem höchsten Umsatz für die Firma wählen", "Die Wünsche der Kund*innen ungeprüft übernehmen"),
      Q(4, "Eine Kundin meldet: „Das System ist langsam.“ Was fragst du zuerst?", "Was genau, seit wann und bei welchen Schritten es langsam ist", "Ob sie ihren Rechner heute schon einmal neu gestartet hat", "Ob sie das System überhaupt richtig und vollständig bedienen kann", "Ob sie bereit ist, für eine Lösung extra zu bezahlen"),
      Q(4, "Was bedeutet Second-Level-Support?", "Fachlich tiefere Hilfe für Fälle, die der First Level nicht löst", "Support, der nur in der zweiten Tageshälfte erreichbar ist", "Hilfe, die erst nach der zweiten Beschwerde einsetzt", "Ein Ersatzteam, wenn der erste Support krank ist")
    ],
    g_cust3: [
      Q(2, "Was bedeutet aktives Zuhören?", "Aufmerksam zuhören, nachfragen und zusammenfassen", "Sofort passende Lösungen und Beispiele vorschlagen", "Schweigend zuhören und sich alles genau notieren", "Eigene Erfahrungen zu ähnlichen Fällen einbringen"),
      Q(3, "Welche Fragetechnik eignet sich, um Bedürfnisse zu erkunden?", "Offene Fragen (Wie? Was? Warum?)", "Geschlossene Fragen (Ja/Nein)", "Alternativfragen (A oder B?)", "Suggestivfragen (Sie wollen doch …?)"),
      Q(4, "Was ist bei einer Lösungsberatung der wichtigste erste Schritt?", "Das eigentliche Problem und Ziel der Kundin verstehen", "Sofort das teuerste Produkt vorstellen", "Die eigene Lieblingstechnologie empfehlen", "Einen fertigen Vertrag zur Unterschrift vorlegen"),
      Q(4, "Eine Kundin wünscht eine Funktion, die ihr Problem aus deiner Sicht nicht löst. Wie gehst du vor?", "Nachfragen, das Ziel klären und eine passendere Alternative vorschlagen", "Die Funktion genau so umsetzen, wie gewünscht, ohne etwas zu sagen", "Den Auftrag ablehnen und das Gespräch beenden", "Die Funktion umsetzen und später extra verrechnen")
    ],
    h_sys: [
      Q(2, "Wofür nutzt man ein Ticketsystem?", "Anfragen und Störungen erfassen, zuweisen und nachverfolgen", "Arbeitszeiten der Mitarbeitenden erfassen und abrechnen", "Quellcode versionieren und Änderungen zusammenführen", "Server überwachen und bei Ausfällen alarmieren"),
      Q(4, "Was ist ein Ticketsystem wie Remedy im IT-Service-Management?", "Ein Werkzeug zum nachvollziehbaren Erfassen und Bearbeiten von Störungen", "Ein Programm zum Verkauf von Eintrittskarten für interne Firmenevents", "Eine Datenbank, in der nur Passwörter gespeichert werden", "Ein Tool, das Server bei einem Ausfall automatisch neu startet"),
      Q(4, "Was unterscheidet nach ITIL einen Incident von einem Problem?", "Ein Incident ist eine Störung, ein Problem die oft unbekannte Ursache dahinter", "Ein Problem ist einfach eine kleinere, harmlosere Form eines Incidents", "Incidents betreffen nur die Hardware, Problems dagegen nur Software", "Beide Begriffe bezeichnen nach ITIL genau dasselbe Ereignis")
    ],
    h_pm1: [
      Q(1, "Was ist ein Meilenstein?", "Ein Zeitpunkt, an dem ein wichtiges Zwischenergebnis vorliegt", "Eine besonders große Aufgabe, die mehrere Wochen Arbeit erfordert", "Ein Arbeitspaket, das nur eine Person bearbeitet", "Ein Abschnitt des Projektbudgets für eine Phase"),
      Q(2, "Was zeigt ein Gantt-Diagramm?", "Aufgaben als Balken auf einer Zeitachse", "Die Zuständigkeiten in einer Matrix", "Die Abhängigkeiten als Netz ohne Zeitachse", "Den Arbeitsfortschritt als Kurve"),
      Q(4, "Was ist der Gesamtpuffer eines Vorgangs im Netzplan?", "Wie weit sich ein Vorgang verschieben darf, ohne das Projektende zu verzögern", "Die Zeit zwischen dem Projektende und der Abnahme durch die Kundin", "Das Budget, das für unvorhergesehene Kosten im Projekt reserviert ist", "Die Anzahl der Personen, die zusätzlich verfügbar sind"),
      Q(4, "A dauert 5 Tage, B (3 Tage) startet erst nach A, C (4 Tage) läuft parallel zu A und B. Wie lange dauert das Projekt mindestens?", "8 Tage", "12 Tage", "9 Tage", "5 Tage")
    ],
    h_pm2: [
      Q(3, "Was ist der kritische Pfad?", "Die Aufgabenfolge, deren Verzögerung das Projektende verschiebt", "Die Aufgaben mit dem höchsten technischen Risiko im Projekt", "Die Aufgaben, die die meisten Ressourcen binden", "Die Abfolge von Freigaben durch die Projektleitung"),
      Q(4, "Was zeigt ein Burndown-Chart in Scrum?", "Die verbleibende Arbeit im Sprint über die Zeit", "Die Überstunden jedes Teammitglieds", "Die Fehler, die nach dem Release gefunden wurden", "Die Kosten des Projekts im Vergleich zum Budget"),
      Q(4, "Was ist der Earned Value im Projektcontrolling?", "Der Wert der bis zu einem Stichtag tatsächlich erledigten Arbeit", "Der Gewinn, den das Projekt am Ende für das Unternehmen abwirft", "Das Gehalt der Projektleitung inklusive aller Prämien", "Die Summe aller bereits gestellten Rechnungen an die Kundin")
    ],
    h_doc1: [
      Q(1, "Was macht eine gute Präsentation aus?", "Klare Struktur und Kernaussagen für die Zielgruppe", "Möglichst vollständiger Text auf jeder einzelnen Folie", "Viele Animationen, damit die Aufmerksamkeit bleibt", "Alle Details, damit keine Fragen offen bleiben"),
      Q(4, "Was gehört in eine gute technische Dokumentation einer Schnittstelle?", "Zweck, Parameter, Beispiele, Fehlerfälle und Version", "Nur der Quellcode der Methode ohne Erklärung", "Die persönliche Meinung zur Qualität der Schnittstelle", "Eine Liste aller Personen, die sie benutzt haben"),
      Q(4, "Wie viel Text gehört idealerweise auf eine Präsentationsfolie?", "Wenige Stichworte zur Kernaussage, Details erzählt man mündlich", "Der komplette Vortragstext, damit nichts vergessen wird", "So viel Text wie möglich, damit die Folie ganz selbsterklärend ist", "Gar kein Text, nur Animationen und Übergänge")
    ],
    h_doc2: [
      Q(2, "Für wen schreibt man eine Benutzerdokumentation?", "Für Anwender*innen – mit Aufgaben statt Codedetails", "Für Entwickler*innen – mit Klassen und Schnittstellen", "Für Administrator*innen – mit Installation und Betrieb", "Für die Projektleitung – mit Aufwand und Kosten"),
      Q(3, "Welchen Vorteil hat Dokumentation im Repository (z. B. README.md)?", "Sie wird zusammen mit dem Code versioniert und gepflegt", "Sie wird automatisch aus den Kommentaren erzeugt", "Sie ist nur für Personen mit Schreibrechten sichtbar", "Sie wird beim Build automatisch auf Fehler geprüft"),
      Q(4, "Was bedeutet „Docs as Code“?", "Dokumentation wird wie Code versioniert, geprüft und automatisch gebaut", "Dokumentation wird nur als Kommentar im Quellcode geschrieben", "Code wird nachträglich aus der Dokumentation erzeugt", "Dokumentation wird ausschließlich von Entwickler*innen gelesen"),
      Q(4, "Für wen schreibst du die README eines Repositorys in erster Linie?", "Für Entwickler*innen, die das Projekt aufsetzen und verstehen wollen", "Für Endkund*innen, die die fertige Software im Alltag bedienen", "Für die Buchhaltung, die die Kosten prüft", "Für Suchmaschinen, damit das Projekt gefunden wird")
    ],
    b_orm: [
      Q(2, "Wofür steht LINQ?", "Language Integrated Query", "Linked Integrated Query", "Language Indexed Query", "Library for Integrated Queries"),
      Q(2, "Was ist eine Migration in Entity Framework Core?", "Eine versionierte Schemaänderung aus dem Code-Modell", "Der Umzug einer Datenbank auf einen anderen Server", "Das Kopieren aller Daten in eine neue Datenbank", "Die Umstellung von EF 6 auf EF Core im Projekt"),
      Q(3, "Was ist das N+1-Problem?", "Für jedes Element einer Liste folgt eine weitere Abfrage", "Eine Abfrage liefert genau einen Datensatz zu viel", "Ein Index wird bei jeder weiteren Abfrage neu erstellt", "Jede Änderung erzeugt eine zusätzliche Migration"),
      Q(3, "Was bewirkt Include() in EF Core?", "Es lädt verknüpfte Entitäten in derselben Abfrage mit", "Es fügt eine neue Entität in den Kontext ein", "Es lädt verknüpfte Daten erst beim ersten Zugriff", "Es erzeugt einen Index auf der Navigationseigenschaft"),
      Q(4, "Was ist das N+1-Problem bei ORMs?", "Für jede geladene Entität folgt eine eigene Abfrage für ihre Beziehungen", "Jede Abfrage liefert genau eine Zeile mehr als erwartet", "Das ORM legt für jede Tabelle eine zusätzliche Hilfstabelle an", "Eine Transaktion wird bei jedem Speichern einmal zu oft gestartet"),
      Q(4, "Wann wird eine IQueryable-Abfrage in Entity Framework an die Datenbank geschickt?", "Erst beim Auflisten, z. B. mit ToList() oder foreach", "Sofort beim Schreiben der Where-Bedingung im Code", "Beim Starten der Anwendung gleich für alle Abfragen", "Erst beim Aufruf von SaveChanges()")
    ],
    b_model2: [
      Q(2, "Wozu formuliert man Testdaten?", "Um Funktionen mit realistischen Fällen und Grenzfällen zu prüfen", "Um die Datenbank vor dem Go-live vollständig mit Echtdaten zu befüllen", "Um die Performance der Datenbank im Betrieb zu überwachen", "Um Benutzer*innen eine Vorlage für ihre Eingaben zu geben"),
      Q(4, "Wann ist eine bewusste Denormalisierung sinnvoll?", "Wenn Leseperformance wichtiger ist und Redundanz kontrolliert wird", "Immer, weil normalisierte Daten für Menschen schwer zu verstehen sind", "Nie, weil Redundanz grundsätzlich verboten ist", "Nur bei Datenbanken mit weniger als 100 Zeilen"),
      Q(4, "Was ist ein Surrogatschlüssel?", "Ein künstlicher Schlüssel ohne fachliche Bedeutung, z. B. eine laufende ID", "Ein Schlüssel, der aus mehreren fachlichen Spalten zusammengesetzt ist", "Ein Fremdschlüssel, der auf eine Zeile derselben Tabelle verweist", "Ein Schlüssel, der nur vorübergehend gilt")
    ],
    b_indep: [
      Q(2, "Was ist ein View in SQL?", "Eine gespeicherte Abfrage, die wie eine Tabelle genutzt wird", "Eine physische Kopie einer Tabelle für schnellere Abfragen", "Ein Index, der mehrere Spalten zusammenfasst", "Eine gespeicherte Prozedur ohne Parameter"),
      Q(3, "Was bedeutet referentielle Integrität?", "Fremdschlüssel verweisen nur auf existierende Datensätze", "Jeder Datensatz hat einen eindeutigen Primärschlüssel", "Alle Spalten einer Tabelle haben einen Standardwert", "Änderungen werden in einem Protokoll mitgeschrieben"),
      Q(4, "Was ist ein Deadlock in einer Datenbank?", "Zwei Transaktionen warten gegenseitig auf Sperren der jeweils anderen", "Eine Abfrage läuft länger als das eingestellte Timeout", "Eine Tabelle ist so groß geworden, dass sie nicht mehr wachsen kann", "Ein Index wurde gelöscht, während er benutzt wurde"),
      Q(4, "Wie stellst du sicher, dass ein Datenbank-Backup im Ernstfall funktioniert?", "Das Backup regelmäßig testweise wiederherstellen", "Das Backup doppelt auf demselben Server speichern", "Die Backup-Datei regelmäßig umbenennen", "Das Backup nur bei geringer Last erstellen")
    ],
    c_net: [
      Q(1, "Was ist DNS?", "Ein Dienst, der Domainnamen in IP-Adressen auflöst", "Ein Dienst, der Rechnern automatisch IP-Adressen zuteilt", "Ein Protokoll, das Webseiten verschlüsselt überträgt", "Ein Verfahren, das Pakete zum Zielnetz weiterleitet"),
      Q(2, "Was ist eine Session?", "Serverseitig gespeicherter Zustand einer Benutzer*in", "Eine dauerhafte Verbindung zwischen Browser und Server", "Ein im Browser gespeicherter Schlüssel zur Anmeldung", "Ein Zeitraum, in dem der Server Anfragen annimmt"),
      Q(3, "Was bedeuten „Sticky Sessions“ beim Load Balancing?", "Anfragen einer Benutzer*in gehen immer an denselben Server", "Sessions werden auf alle Server gleichzeitig repliziert", "Sessions bleiben auch nach dem Abmelden noch gültig", "Der Load Balancer speichert alle Sessions selbst"),
      Q(3, "Welches Cookie-Attribut verhindert den Zugriff per JavaScript?", "HttpOnly", "Secure", "SameSite", "Domain"),
      Q(4, "Warum brauchen Webanwendungen hinter einem Load Balancer oft Sticky Sessions oder einen zentralen Session-Speicher?", "Weil sonst Folgeanfragen auf Server landen, die die Sitzung nicht kennen", "Weil der Load Balancer sonst keine HTTPS-Verbindungen annimmt", "Weil Sessions nur auf dem ersten Server gespeichert werden dürfen", "Weil ohne Sessions keine Cookies verwendet werden können"),
      Q(4, "Was bewirkt das Attribut HttpOnly bei einem Cookie?", "JavaScript im Browser kann das Cookie nicht auslesen", "Das Cookie wird nur über unverschlüsselte Verbindungen gesendet", "Das Cookie wird nach dem Schließen des Tabs gelöscht", "Das Cookie darf nur von HTTP/1.1-Servern gesetzt werden")
    ],
    c_iface2: [
      Q(2, "Welches Datumsformat ist für Schnittstellen empfehlenswert?", "ISO 8601, z. B. 2026-11-27T14:00:00Z", "Deutsches Format, z. B. 27.11.2026 14:00", "US-Format, z. B. 11/27/2026 2:00 PM", "Freitext, z. B. 27. November 2026"),
      Q(3, "Was ist bei Schnittstellen mit Geldbeträgen wichtig?", "Ein exakter Datentyp und die Angabe der Währung", "Ein Gleitkommatyp wie double für hohe Genauigkeit", "Beträge immer auf ganze Euro runden und übertragen", "Beträge als formatierten Text wie „1.234,50 €“"),
      Q(4, "Was bedeutet Rückwärtskompatibilität bei einer Schnittstellenänderung?", "Bestehende Clients funktionieren ohne Anpassung weiter", "Neue Clients können alte Server nicht mehr erreichen", "Die Schnittstelle liefert Daten in umgekehrter Reihenfolge", "Alte Versionen werden automatisch gelöscht"),
      Q(4, "Welche Änderung an einer JSON-Antwort ist für bestehende Clients meist unkritisch?", "Ein neues, optionales Feld hinzufügen", "Ein bestehendes Feld umbenennen", "Den Datentyp eines Feldes von Zahl auf Text ändern", "Ein Pflichtfeld aus der Antwort entfernen")
    ],
    d_design: [
      Q(2, "Was ist ein Memory Leak?", "Speicher wird belegt und nie wieder freigegeben", "Vertrauliche Daten gelangen aus dem Speicher nach außen", "Der Stack läuft wegen zu tiefer Rekursion über", "Zwei Threads schreiben gleichzeitig in denselben Speicher"),
      Q(2, "Was ist Caching?", "Häufig benötigte Daten für schnelleren Zugriff zwischenspeichern", "Daten in kleinere Pakete aufteilen und nacheinander einzeln übertragen", "Daten vor dem Speichern komprimieren, um Platz zu sparen", "Daten regelmäßig auf einen zweiten Server spiegeln"),
      Q(3, "Wozu dient Connection Pooling?", "Verbindungen wiederverwenden statt ständig neu aufbauen", "Mehrere Datenbanken über eine Verbindung ansprechen", "Verbindungen automatisch verschlüsseln und prüfen", "Abfragen auf mehrere Datenbankserver verteilen"),
      Q(4, "Was beschreibt das Muster CQRS?", "Lese- und Schreibmodell werden getrennt entworfen", "Jede Abfrage wird zweimal zur Kontrolle ausgeführt", "Daten werden ausschließlich in Queues gespeichert", "Jede Klasse bekommt genau ein eigenes Interface"),
      Q(4, "Warum ist ein Singleton oft schlecht testbar?", "Er bringt globalen Zustand mit, den man in Tests schwer ersetzen kann", "Er kann nur einmal pro Programmstart aufgerufen werden", "Er funktioniert nur in Anwendungen mit grafischer Oberfläche", "Er verbietet die Verwendung von Interfaces in der Klasse")
    ],
    d_tech: [
      Q(2, "Wonach bewertest du eine neue Technologie für ein Projekt?", "Reife, Lizenz, Passung zu den Anforderungen und Team-Know-how", "Vor allem danach, wie neu und modern die Technologie ist", "Danach, welche Technologie große Konzerne gerade einsetzen", "Danach, ob sie in Benchmarks die schnellste Lösung ist"),
      Q(4, "Was ist ein typisches Risiko beim Einsatz generativer KI für Code?", "Plausibel wirkender, aber fehlerhafter oder unsicherer Code", "Der erzeugte Code lässt sich grundsätzlich nicht kompilieren", "KI-Code darf rechtlich nie in Firmen verwendet werden", "KI-Tools funktionieren nur mit der Sprache Python"),
      Q(4, "Was ist WebAssembly?", "Ein Binärformat, mit dem kompilierter Code im Browser nahezu nativ läuft", "Eine JavaScript-Bibliothek zum schnellen Erstellen moderner Webseiten", "Ein Protokoll für schnellere Datenübertragung im Web", "Eine Datenbank, die im Browser installiert wird")
    ],
    e_exec: [
      Q(2, "Was gehört in einen Fehlerbericht?", "Reproduktionsschritte, erwartetes und tatsächliches Ergebnis", "Eine begründete Vermutung, welche Codezeile den Fehler verursacht", "Der Name der Person, die den Code zuletzt geändert hat", "Eine Schätzung, wie lange die Behebung dauern wird"),
      Q(3, "Was unterscheidet Schweregrad und Priorität eines Fehlers?", "Schweregrad = Auswirkung, Priorität = Dringlichkeit der Behebung", "Schweregrad = Dringlichkeit, Priorität = Auswirkung des Fehlers", "Der Schweregrad wird geschätzt, die Priorität gemessen", "Beide bewerten dasselbe, nur aus verschiedenen Rollen"),
      Q(4, "Was gehört zwingend in einen guten Fehlerbericht?", "Schritte zum Nachstellen, erwartetes und tatsächliches Verhalten, Umgebung", "Eine Vermutung, welche Person im Team den Fehler verursacht hat", "Die vollständige Liste aller erfolgreich durchgelaufenen Testfälle", "Ein Vorschlag für die neue Version der Software"),
      Q(4, "Ein Test schlägt ohne Codeänderung manchmal fehl und manchmal nicht. Was ist das?", "Ein „flaky“ Test, oft wegen Timing oder Abhängigkeiten", "Ein Regressionstest, der einen alten Fehler gefunden hat", "Ein Smoke-Test, der nur grobe Fehler meldet", "Ein Akzeptanztest der Fachabteilung")
    ],
    e_manage: [
      Q(3, "Was ist ein Testendekriterium?", "Eine vorab festgelegte Bedingung, wann genug getestet wurde", "Der Zeitpunkt, an dem das geplante Testbudget vollständig aufgebraucht ist", "Der letzte Testfall in der geplanten Testreihenfolge", "Die Freigabe der Software durch die Projektleitung"),
      Q(3, "Ein Test zeigt einen Fehler an der Schnittstelle zu einem anderen System. Was tust du?", "Ursache eingrenzen, betroffene Teams informieren, Auswirkungen bewerten", "Den eigenen Code so anpassen, dass der Test wieder erfolgreich ist", "Den Test als instabil markieren und beim nächsten Lauf wiederholen", "Das andere Team informieren und den Fehler dort vollständig abgeben"),
      Q(4, "Was enthält ein Testabschlussbericht?", "Getestete Umfänge, Ergebnisse, offene Fehler, Risiken und Empfehlung", "Nur die vollständige Liste aller erfolgreich durchgelaufenen Tests", "Den Quellcode aller automatisierten Tests", "Die Arbeitszeiten der Testerinnen und Tester"),
      Q(4, "Wie priorisierst du gefundene Fehler kurz vor einem Release?", "Nach Schwere der Auswirkung und Häufigkeit für die Nutzer*innen", "Nach der zeitlichen Reihenfolge, in der sie gemeldet wurden", "Nach der Person, die den Fehler gemeldet hat", "Nach der Anzahl der betroffenen Codezeilen")
    ],
    a_indep: [
      Q(2, "Was ist ein Code-Review?", "Andere prüfen Änderungen vor dem Zusammenführen", "Ein Werkzeug prüft den Code auf Stilverletzungen", "Kund*innen bewerten die neue Version der Software", "Die Entwickler*in testet die eigene Änderung"),
      Q(3, "Was ist Dependency Injection?", "Abhängigkeiten werden von außen übergeben statt selbst erzeugt", "Abhängigkeiten werden beim Kompilieren in den Code kopiert", "Pakete werden automatisch aus dem Internet nachgeladen", "Schadcode wird über eine Bibliothek eingeschleust"),
      Q(3, "Was bewirken async/await in C#?", "Warten auf Ergebnisse, ohne den aufrufenden Thread zu blockieren", "Die Methode läuft garantiert in einem neuen, eigenen Hintergrund-Thread", "Mehrere Aufrufe werden automatisch parallel ausgeführt", "Ausnahmen in der Methode werden still ignoriert"),
      Q(4, "Was ist eine Race Condition?", "Das Ergebnis hängt von der Reihenfolge paralleler Thread-Zugriffe ab", "Zwei Threads warten gegenseitig aufeinander und blockieren dauerhaft", "Ein Thread läuft schneller als vorgesehen und beendet sich zu früh", "Ein Programm verbraucht mit der Zeit immer mehr Arbeitsspeicher"),
      Q(4, "Was passiert mit dem Thread bei await in C#, während auf eine I/O-Operation gewartet wird?", "Er wird freigegeben und kann andere Arbeit erledigen", "Er wird blockiert, bis die Operation fertig ist", "Er wird beendet und später neu erzeugt", "Er führt die Operation parallel doppelt aus")
    ],
    a_ux: [
      Q(2, "Was bedeutet Barrierefreiheit (Accessibility)?", "Anwendungen sind auch mit Einschränkungen nutzbar", "Anwendungen laufen auf allen Geräten und Browsern", "Anwendungen sind ohne Anmeldung frei zugänglich", "Anwendungen laden auch bei langsamer Verbindung"),
      Q(2, "Was ist ein Wireframe?", "Eine einfache Skizze der Seitenstruktur ohne Design-Details", "Ein klickbarer Prototyp mit fertigem Design, Farben und Schriften", "Eine Vorlage für Farben, Schriften und Abstände", "Ein Diagramm der Datenflüsse zwischen den Seiten"),
      Q(3, "Welches Kontrastverhältnis verlangt WCAG (Stufe AA) mindestens für normalen Text?", "4,5 : 1", "3 : 1", "7 : 1", "2,5 : 1"),
      Q(4, "Was erfährst du bei einem Usability-Test mit der „Thinking Aloud“-Methode?", "Wie Nutzer*innen beim Lösen von Aufgaben denken und wo sie hängen bleiben", "Wie schnell die Anwendung auf verschiedenen Geräten und Browsern lädt", "Wie viele Nutzer*innen die Anwendung täglich öffnen", "Welche Farben Nutzer*innen spontan am schönsten finden"),
      Q(4, "Was besagt Fitts' Gesetz für die Gestaltung von Bedienelementen?", "Große, nahe Ziele trifft man schneller als kleine, ferne", "Nutzer*innen lesen Webseiten immer in Form eines großen F", "Mehr als sieben Menüpunkte überfordern das Gedächtnis", "Die Antwortzeit sollte unter einer Sekunde liegen")
    ],
    a_pro: [
      Q(2, "Was ist technische Schuld (Technical Debt)?", "Künftiger Mehraufwand durch schnelle, unsaubere Lösungen", "Laufende Kosten für Lizenzen, die jedes Jahr erneut anfallen", "Aufwand für Fehler, die Kund*innen gemeldet haben", "Veraltete Hardware, die ersetzt werden muss"),
      Q(3, "Was bedeutet semantische Versionierung (z. B. 2.3.1)?", "MAJOR.MINOR.PATCH – MAJOR steigt bei inkompatiblen Änderungen", "MAJOR.MINOR.PATCH – PATCH steigt bei neuen Funktionen", "JAHR.MONAT.BUILD – die Version zeigt das Erscheinungsdatum", "RELEASE.SPRINT.COMMIT – jede Stelle zählt Ereignisse"),
      Q(4, "Was ist bei einem Code-Review am wertvollsten?", "Verständlichkeit, Korrektheit und Risiken prüfen und konkret begründen", "Möglichst viele kleine Stilfehler finden, egal wie wichtig sie sind", "Den Code ohne Lesen freigeben, um Zeit zu sparen", "Den Code in den eigenen Stil umschreiben"),
      Q(4, "Was ist technische Schuld?", "Mehraufwand in der Zukunft durch heute gewählte schnelle Lösungen", "Offene Rechnungen für Software-Lizenzen und Cloud-Dienste", "Fehler, die erst bei der Kundin im Betrieb gefunden werden", "Überstunden, die das Entwicklungsteam noch abbauen muss")
    ],
    h_law: [
      Q(2, "Welches Recht haben Betroffene nach der DSGVO?", "Auskunft über die zu ihnen gespeicherten Daten", "Einsicht in den Quellcode der verarbeitenden Software", "Entschädigung für jede Speicherung ihrer Daten", "Kostenlose Nutzung der Dienste des Unternehmens"),
      Q(2, "Was bedeutet Datenminimierung?", "Nur die Daten erheben, die für den Zweck nötig sind", "Daten komprimieren, damit sie weniger Platz brauchen", "Daten nach einer festen Frist automatisch löschen", "Daten nur verschlüsselt und anonymisiert speichern"),
      Q(3, "Was ist eine Auftragsverarbeitung nach DSGVO?", "Ein Dienstleister verarbeitet Daten im Auftrag und nach Weisung", "Ein Unternehmen verarbeitet Daten ausschließlich für eigene Zwecke", "Zwei Unternehmen legen Zweck und Mittel gemeinsam fest", "Betroffene beauftragen ein Unternehmen mit der Löschung"),
      Q(4, "Was bedeutet „Privacy by Design“?", "Datenschutz wird von Anfang an in Architektur und Abläufe eingebaut", "Datenschutz wird erst kurz vor dem Go-live von der Rechtsabteilung geprüft", "Die Datenschutzerklärung wird besonders schön gestaltet", "Nur Designer*innen dürfen personenbezogene Daten sehen"),
      Q(4, "Binnen welcher Frist ist eine Datenpanne mit Risiko für Betroffene der Datenschutzbehörde zu melden?", "Binnen 72 Stunden", "Binnen 24 Stunden", "Binnen 14 Tagen", "Binnen eines Monats")
    ],
    h_biz: [
      Q(2, "Was sind Fixkosten?", "Kosten, die unabhängig von der Menge anfallen, z. B. Miete", "Kosten, die mit jeder zusätzlich produzierten Einheit steigen", "Kosten, die nur einmal bei der Gründung anfallen", "Kosten, die einem Produkt direkt zugeordnet werden"),
      Q(2, "Was schützt das Urheberrecht bei Software?", "Den Programmcode als geistiges Werk", "Die zugrunde liegende Idee des Programms", "Die verwendeten Algorithmen als solche", "Den Namen und das Logo des Produkts"),
      Q(3, "Was unterscheidet Gewährleistung von Garantie?", "Gewährleistung ist gesetzlich, Garantie eine freiwillige Zusage", "Garantie ist gesetzlich, Gewährleistung eine freiwillige Zusage", "Gewährleistung gilt nur für Software, Garantie für Hardware", "Gewährleistung gilt ein Jahr, Garantie immer zwei Jahre"),
      Q(3, "Was erlaubt die MIT-Lizenz?", "Nutzung, Änderung und Weitergabe – auch kommerziell – mit Lizenzhinweis", "Nutzung und Änderung, aber Weitergabe nur unter derselben Lizenz und mit Quellcode", "Nutzung und Weitergabe, aber keine Änderungen am Quellcode", "Nutzung nur für private und nicht-kommerzielle Zwecke"),
      Q(4, "Was sind Fixkosten in einem IT-Betrieb?", "Kosten, die unabhängig von der Auslastung anfallen, z. B. Miete", "Kosten, die ausschließlich bei neuen Kundenprojekten entstehen", "Kosten, die sich jedes Jahr verdoppeln", "Kosten, die die Kundin direkt bezahlt"),
      Q(4, "Was regelt das E-Commerce-Gesetz (ECG) für einen Webshop?", "Informationspflichten wie Impressum und Infos zum Vertragsabschluss", "Die maximale Höhe der Versandkosten für Pakete ins Ausland", "Die erlaubten Farben und Schriften auf der Webseite", "Die Umsatzsteuersätze für digitale Produkte und Dienstleistungen")
    ],
    l_repeat: [
      Q(4, "Welche Laufzeit hat Bubble Sort im schlechtesten Fall?", "O(n²)", "O(n log n)", "O(n)", "O(2ⁿ)"),
      Q(4, "Was ist eine binäre Suche?", "Suche in einer sortierten Liste durch wiederholtes Halbieren", "Suche in einer unsortierten Liste durch Vergleich aller Werte", "Suche in einem Baum, der nur Nullen und Einsen enthält", "Suche, die gleichzeitig von vorne und hinten beginnt"),
      Q(4, "Was unterscheidet TCP von UDP?", "TCP sichert die Zustellung, UDP nicht", "UDP sichert die Zustellung, TCP nicht", "TCP verschlüsselt Daten, UDP nicht", "UDP arbeitet auf Schicht 3, TCP auf 4"),
      Q(4, "Welches Sortierverfahren ist stabil und garantiert O(n log n)?", "Mergesort", "Quicksort", "Heapsort", "Insertion Sort"),
      Q(4, "Wie lautet die Subnetzmaske 255.255.255.0 in CIDR-Schreibweise?", "/24", "/16", "/8", "/28"),
      Q(4, "Welche durchschnittliche Laufzeit hat Quicksort?", "O(n log n)", "O(n²)", "O(n)", "O(log n)"),
      Q(4, "Was ermöglichen Generics?", "Typsichere, wiederverwendbare Klassen und Methoden", "Klassen, die zur Laufzeit beliebige Typen annehmen", "Automatische Umwandlung zwischen allen Datentypen", "Mehrfachvererbung von Klassen in C#"),
      Q(4, "Auf welcher OSI-Schicht arbeitet IP?", "Schicht 3 – Vermittlung", "Schicht 2 – Sicherung", "Schicht 4 – Transport", "Schicht 7 – Anwendung"),
      Q(4, "Warum hat Quicksort im schlechtesten Fall eine Laufzeit von O(n²)?", "Ein ungünstiges Pivot teilt die Liste immer in 0 und n−1 Elemente", "Jedes Element wird mit jedem anderen genau zweimal verglichen", "Die Rekursion lässt sich bei großen Listen nicht mehr abbrechen", "Quicksort legt bei jedem Schritt eine Kopie der ganzen Liste an"),
      Q(4, "Welche Aussage zu Heapsort stimmt?", "Er sortiert in O(n log n) ohne Zusatzspeicher, ist aber nicht stabil", "Er ist stabil und braucht O(n) zusätzlichen Speicher für den Heap", "Er läuft im besten Fall in O(n), weil der Heap schon sortiert ist", "Er eignet sich nur für Zahlen, nicht für beliebige Objekte"),
      Q(4, "Was bewirkt die Einschränkung „where T : IComparable<T>“ in C#?", "T muss sich mit anderen T vergleichen lassen, z. B. per CompareTo", "T darf nur ein Werttyp wie int oder double sein", "T wird zur Laufzeit automatisch in IComparable umgewandelt", "T muss einen öffentlichen, parameterlosen Konstruktor haben"),
      Q(4, "Warum lässt sich List<string> nicht List<object> zuweisen, IEnumerable<string> aber IEnumerable<object> schon?", "IEnumerable<out T> ist kovariant, List<T> ist wegen Schreibzugriff invariant", "List<T> ist versiegelt und kann deshalb in keinen anderen Typ umgewandelt werden", "IEnumerable<T> wandelt jedes Element beim Zugriff automatisch in object um", "string ist ein Werttyp und müsste für List<object> erst geboxt werden"),
      Q(4, "Welches Entwurfsmuster entkoppelt die Erzeugung von Objekten, sodass der Aufrufer nur ein Interface kennt?", "Factory Method", "Template Method", "Decorator", "Singleton"),
      Q(4, "Worin unterscheidet sich das Decorator-Muster von Vererbung beim Erweitern von Verhalten?", "Decorator erweitert einzelne Objekte zur Laufzeit, Vererbung ganze Klassen zur Compilezeit", "Decorator funktioniert nur mit abstrakten Klassen, Vererbung nur mit Interfaces", "Decorator ändert den Quellcode der Klasse, Vererbung lässt ihn unverändert", "Decorator ist schneller, weil keine virtuellen Methoden aufgerufen werden"),
      Q(4, "Welches Problem entsteht beim Observer-Muster, wenn sich Beobachter nie abmelden?", "Speicherlecks, weil das Subjekt Referenzen auf die Beobachter hält", "Endlosschleifen, weil jede Benachrichtigung eine neue auslöst", "Deadlocks, weil Beobachter das Subjekt gleichzeitig sperren", "Datenverlust, weil Ereignisse nur an den ersten Beobachter gehen"),
      Q(4, "In einer MVC-Anwendung soll eine Preisberechnung an mehreren Stellen genutzt werden. Wohin gehört sie?", "In das Model bzw. eine Service-Schicht, nicht in Controller oder View", "In den Controller, weil er jede Anfrage entgegennimmt und auswertet", "In die View, damit der berechnete Preis direkt angezeigt werden kann", "In die Routing-Konfiguration, damit jede URL die Berechnung nutzt"),
      Q(4, "Wie viele nutzbare Host-Adressen hat das Netz 192.168.10.0/26?", "62", "64", "30", "126"),
      Q(4, "Ein Client erreicht einen Server per IP-Adresse, aber nicht per Namen. Was ist die wahrscheinlichste Ursache?", "Die DNS-Auflösung funktioniert nicht", "Das Standard-Gateway ist falsch eingetragen", "Die Subnetzmaske passt nicht zum Netz", "Der Switch-Port des Clients ist deaktiviert"),
      Q(4, "Welche Isolationsstufe verhindert nach SQL-Standard auch Phantom-Reads?", "Serializable", "Read Committed", "Repeatable Read", "Read Uncommitted"),
      Q(4, "Welche HTTP-Methode ist idempotent, aber nicht „sicher“ (safe)?", "PUT", "GET", "POST", "PATCH")
    ],
    l_trial: [
      Q(2, "Wie gehst du eine Aufgabe mit fester Zeit (7 Stunden) am besten an?", "Anforderungen lesen, priorisieren, Kernfunktionen zuerst umsetzen", "Zuerst die Oberfläche vollständig gestalten, dann die Logik", "Alle Anforderungen gleichzeitig beginnen, um Zeit zu sparen", "Zuerst eine vollständige Dokumentation schreiben, danach programmieren"),
      Q(4, "In der praktischen LAP bleiben noch 30 Minuten, eine Funktion fehlt. Was tust du?", "Den Stand lauffähig sichern, committen und die Lücke dokumentieren", "Noch schnell alles umbauen, damit es eleganter wird", "Die Funktion halb fertig einbauen, auch wenn nichts mehr startet", "Die Dokumentation weglassen und nur weiterprogrammieren"),
      Q(4, "Was zählt bei der praktischen LAP meist mehr als zusätzliche Funktionen?", "Lauffähige Kernfunktionen, sauberer Code und nachvollziehbare Doku", "Eine besonders aufwendige und auffällige Gestaltung der Oberfläche", "Möglichst viele verschiedene eingebundene Bibliotheken", "Ein möglichst kurzer Quellcode mit wenigen Zeilen")
    ],
    l_sim: [
      Q(1, "Wie beantwortest du eine Prüfungsfrage, bei der du unsicher bist?", "Vom Bekannten ausgehen und den Lösungsweg erklären", "Eine kurze Antwort geben und auf die nächste Frage warten", "Möglichst viele Fachbegriffe zum Thema aufzählen", "Offen sagen, dass das Thema nicht gelernt wurde"),
      Q(4, "Im Fachgespräch fragt die Kommission nach einem Thema, das du nicht kennst. Was ist am besten?", "Ehrlich sagen und zeigen, wie du dir die Antwort erarbeiten würdest", "Eine Antwort erfinden, die fachlich möglichst überzeugend klingt", "Schweigen, bis die nächste Frage kommt", "Auf ein anderes Thema ausweichen, das du kennst"),
      Q(4, "Wie erklärst du im Fachgespräch einen technischen Begriff am überzeugendsten?", "Kurz definieren und mit einem Beispiel aus deinem Projekt verknüpfen", "Die Definition aus dem Lehrbuch wörtlich aufsagen", "Möglichst viele verwandte Fachbegriffe hintereinander aufzählen", "Auf die Dokumentation verweisen statt zu erklären")
    ],
    l_project: [
      Q(3, "Was gehört zur Abgabe eines LAP-Projekts typischerweise dazu?", "Lauffähige Anwendung, Dokumentation und Präsentation", "Der Quellcode als ZIP-Datei ohne weitere Unterlagen", "Eine Liste aller Commits mit Zeitstempeln", "Screenshots der Anwendung und eine Kurzbeschreibung"),
      Q(4, "Was gehört neben dem Code in die Projektdokumentation der LAP?", "Anforderungen, Entwurf, Testprotokoll und Begründung von Entscheidungen", "Eine vollständige Liste aller verwendeten Tastenkürzel der IDE", "Möglichst viele Screenshots, aber ohne jede weitere Erklärung", "Die private Zeiterfassung der gesamten Lernzeit vor der Prüfung"),
      Q(4, "Warum solltest du im LAP-Projekt regelmäßig committen?", "Damit Fortschritt nachvollziehbar ist und du jederzeit zurückkannst", "Weil die Prüfungskommission ausschließlich die Commits bewertet", "Damit der Code durch jeden Commit automatisch schneller wird", "Weil Git sonst die Dateien löscht")
    ],
    i_safety: [
      Q(1, "Was ist bei einem Arbeitsunfall als Erstes zu tun?", "Eigene Sicherheit prüfen, Gefahrenquelle sichern, dann Hilfe leisten", "Sofort den Unfallbericht für die Versicherung ausfüllen", "Zuerst die Arbeitsergebnisse speichern und das Gerät ausschalten", "Abwarten, bis eine Ersthelferin oder ein Ersthelfer eintrifft"),
      Q(2, "Welche Bildschirmposition gilt als ergonomisch?", "Oberkante etwa auf Augenhöhe, rund eine Armlänge entfernt", "Deutlich über Augenhöhe, damit der Kopf aufrecht bleibt", "Möglichst nah am Gesicht, damit kleine Schrift lesbar ist", "Seitlich neben der Tastatur, damit Platz für Unterlagen bleibt"),
      Q(3, "Welches Gesetz regelt in Österreich den Arbeitnehmerschutz allgemein?", "ArbeitnehmerInnenschutzgesetz (ASchG)", "Kinder- und Jugendlichen-Beschäftigungsgesetz", "Berufsausbildungsgesetz (BAG)", "Gleichbehandlungsgesetz (GlBG)"),
      Q(4, "Nach wie vielen Minuten ununterbrochener Bildschirmarbeit ist laut Bildschirmarbeitsverordnung eine Pause oder ein Tätigkeitswechsel nötig?", "Nach 50 Minuten", "Nach 90 Minuten", "Nach 2 Stunden", "Nach 30 Minuten"),
      Q(4, "Wozu dient die Arbeitsplatzevaluierung nach dem ASchG?", "Gefahren am Arbeitsplatz ermitteln, beurteilen und Schutzmaßnahmen festlegen", "Die Arbeitsleistung der Mitarbeiter*innen am Arbeitsplatz regelmäßig bewerten", "Den Wert der Büroausstattung für die Bilanz ermitteln", "Die Arbeitszeiten aller Beschäftigten kontrollieren")
    ],
    i_hw: [
      Q(1, "Welche Komponente führt die Befehle eines Programms aus?", "Die CPU (Prozessor)", "Der Arbeitsspeicher (RAM)", "Die Grafikkarte (GPU)", "Das Netzteil"),
      Q(2, "Was passiert mit dem Inhalt des Arbeitsspeichers beim Ausschalten?", "Er geht verloren, weil RAM flüchtig ist", "Er wird automatisch auf die SSD kopiert", "Er bleibt erhalten, bis neue Daten kommen", "Er wird im BIOS zwischengespeichert"),
      Q(2, "Wofür eignet sich eine Ethernet-Verbindung besonders?", "Stabile, schnelle Netzwerkverbindung über Kabel", "Kabellose Verbindung von Maus und Tastatur", "Übertragung von Bild und Ton zum Monitor", "Stromversorgung von externen Festplatten"),
      Q(3, "Was bedeutet „Kompatibilität“ beim Hardwarekauf?", "Komponenten arbeiten technisch zusammen, z. B. CPU und Mainboard-Sockel", "Komponenten stammen alle vom selben Hersteller und werden gemeinsam geliefert", "Die Hardware ist für jedes Betriebssystem gleich schnell", "Die Geräte haben dieselbe Garantiezeit und Farbe"),
      Q(4, "Warum ist eine NVMe-SSD deutlich schneller als eine SATA-SSD?", "Sie hängt direkt an PCIe und ist nicht durch SATA begrenzt", "Sie speichert Daten auf schnell drehenden Magnetscheiben", "Sie nutzt einen größeren Cache im Arbeitsspeicher des PCs", "Sie komprimiert alle Daten automatisch vor dem Speichern"),
      Q(4, "Wozu dient der Cache einer CPU?", "Häufig benötigte Daten nahe am Prozessor schneller bereitzustellen", "Daten dauerhaft zu speichern, auch wenn der Strom plötzlich ausfällt", "Mehrere Programme gleichzeitig auf einem einzigen Kern auszuführen", "Die Taktfrequenz der CPU bei Bedarf zu erhöhen")
    ],
    i_green: [
      Q(1, "Wie werden alte Computer in Österreich richtig entsorgt?", "Als Elektroaltgerät bei Sammelstelle oder Händler abgeben", "Im Restmüll, wenn die Festplatte vorher ausgebaut wurde", "Im Altmetall-Container, weil das Gehäuse aus Metall ist", "Im Gelben Sack, weil viele Teile aus Kunststoff sind"),
      Q(2, "Was sollte vor der Entsorgung eines Laptops passieren?", "Daten sicher löschen oder den Datenträger vernichten", "Den Akku vollständig aufladen", "Das Betriebssystem auf den neuesten Stand bringen", "Alle Schrauben entfernen und separat entsorgen"),
      Q(3, "Welche Maßnahme spart im IT-Alltag am meisten Energie?", "Geräte nach Gebrauch ausschalten statt im Stand-by lassen", "Den Bildschirmschoner mit Animationen aktivieren", "Den Rechner über Nacht für Updates laufen lassen", "Mehrere Monitore parallel mit voller Helligkeit nutzen"),
      Q(4, "Was misst der PUE-Wert eines Rechenzentrums?", "Gesamtenergie im Verhältnis zur Energie der IT-Geräte", "Den Anteil erneuerbarer Energie am Stromverbrauch", "Die Anzahl der Server pro Quadratmeter Fläche", "Die durchschnittliche Auslastung aller Prozessoren"),
      Q(4, "Welche EU-Richtlinie regelt die Sammlung und Rücknahme von Elektroaltgeräten?", "Die WEEE-Richtlinie", "Die DSGVO", "Die RoHS-Richtlinie", "Die NIS-2-Richtlinie")
    ],
    i_net1: [
      Q(1, "Welches Gerät verbindet unterschiedliche Netzwerke miteinander?", "Router", "Switch", "Repeater", "Patchpanel"),
      Q(2, "Welche Adresse ist eine private IPv4-Adresse?", "192.168.1.20", "8.8.8.8", "142.250.180.14", "1.1.1.1"),
      Q(2, "Wofür ist DNS zuständig?", "Es übersetzt Domainnamen in IP-Adressen", "Es verteilt IP-Adressen automatisch an Geräte", "Es verschlüsselt den Datenverkehr im Browser", "Es leitet E-Mails an den richtigen Server weiter"),
      Q(3, "Worin unterscheidet sich eine MAC-Adresse von einer IP-Adresse?", "Die MAC-Adresse ist an die Netzwerkkarte gebunden, die IP-Adresse logisch vergeben", "Die MAC-Adresse gilt weltweit im Internet, die IP-Adresse nur im lokalen Netzwerk", "Die MAC-Adresse ändert sich bei jedem Neustart, die IP-Adresse nie", "Die MAC-Adresse ist dezimal, die IP-Adresse immer hexadezimal"),
      Q(4, "Welche Aufgabe hat ARP im lokalen Netzwerk?", "Es ermittelt zu einer IPv4-Adresse die passende MAC-Adresse", "Es vergibt IP-Adressen automatisch an neue Geräte", "Es übersetzt Domainnamen in IP-Adressen", "Es leitet Pakete zwischen verschiedenen Netzen weiter"),
      Q(4, "Was unterscheidet einen Layer-3-Switch von einem normalen Switch?", "Er kann zusätzlich zwischen IP-Netzen routen", "Er arbeitet ausschließlich mit Funkverbindungen", "Er verbindet nur Geräte mit derselben MAC-Adresse", "Er verschlüsselt den gesamten Datenverkehr")
    ],
    i_devenv: [
      Q(1, "Wozu dient ein Paketmanager wie NuGet oder npm?", "Bibliotheken samt Abhängigkeiten installieren und aktualisieren", "Quellcode in Maschinencode übersetzen und dabei automatisch optimieren", "Änderungen am Code versionieren und zusammenführen", "Die Oberfläche der IDE an eigene Wünsche anpassen"),
      Q(2, "Ein Tool startet nach der Installation nicht. Was ist der sinnvollste erste Schritt?", "Fehlermeldung und Log lesen und gezielt danach suchen", "Den Rechner neu installieren, um sicherzugehen", "Eine ältere Version von einer beliebigen Seite laden", "Alle Sicherheitsprogramme dauerhaft deaktivieren"),
      Q(3, "Warum dokumentiert man die Einrichtung der Entwicklungsumgebung?", "Damit andere sie reproduzierbar gleich aufsetzen können", "Damit die Lizenzkosten automatisch abgerechnet werden", "Weil sonst die IDE keine Updates mehr installiert", "Damit der Code schneller kompiliert wird"),
      Q(4, "Wozu dient die Umgebungsvariable PATH?", "Sie legt fest, in welchen Ordnern das System ausführbare Programme sucht", "Sie speichert das Passwort des aktuell angemeldeten Benutzerkontos", "Sie bestimmt, welche Entwicklungsumgebung beim Systemstart geöffnet wird", "Sie enthält den Pfad zur zuletzt geöffneten Datei"),
      Q(4, "Warum legt man die .NET-SDK-Version in einer global.json fest?", "Damit alle im Team und der Build-Server mit derselben SDK-Version bauen", "Damit das SDK automatisch auf die neueste Vorschauversion aktualisiert wird", "Damit Visual Studio ohne Lizenz gestartet werden kann", "Damit NuGet-Pakete nicht mehr heruntergeladen werden müssen")
    ],
    i_virt: [
      Q(1, "Was ist eine virtuelle Maschine?", "Ein per Software nachgebildeter Computer auf einem Host", "Ein besonders schneller physischer Server im Rechenzentrum", "Ein Programm, das nur im Browser ausgeführt wird", "Eine Sicherungskopie des Betriebssystems"),
      Q(2, "Was ist ein Vorteil der Virtualisierung?", "Bessere Auslastung der Hardware und schnelle Bereitstellung", "Virtuelle Maschinen brauchen keinen Arbeitsspeicher", "Programme laufen in virtuellen Maschinen immer schneller als nativ", "Man braucht dafür keinerlei Lizenzen mehr"),
      Q(3, "Worin unterscheiden sich Container von virtuellen Maschinen?", "Container teilen sich den Kernel des Hosts, VMs haben ein eigenes Betriebssystem", "Container laufen nur unter Windows, VMs nur unter Linux", "Container brauchen immer einen eigenen Hypervisor, virtuelle Maschinen dagegen nicht", "Container speichern Daten dauerhaft, VMs nur temporär"),
      Q(4, "Was unterscheidet einen Typ-1- von einem Typ-2-Hypervisor?", "Typ 1 läuft direkt auf der Hardware, Typ 2 auf einem Host-Betriebssystem", "Typ 1 läuft nur unter Windows-Servern, Typ 2 nur unter Linux-Desktops", "Typ 2 ist immer schneller, weil er weniger Schichten hat", "Typ 1 virtualisiert nur Speicher, Typ 2 nur Prozessoren"),
      Q(4, "Was ist ein Snapshot einer virtuellen Maschine – und was ist er nicht?", "Ein Zwischenstand zum Zurückspringen, aber kein Ersatz für ein Backup", "Ein vollständiges Backup, das man auf jeden Server kopieren kann", "Eine Kopie nur der Netzwerkeinstellungen der VM", "Ein Bildschirmfoto der aktuellen VM-Oberfläche")
    ],
    i_server: [
      Q(1, "Was zeichnet ein Serverbetriebssystem aus?", "Es ist auf Dauerbetrieb und Dienste für viele Clients ausgelegt", "Es hat eine besonders einfache Oberfläche für Einsteiger", "Es läuft nur auf Geräten ohne Netzwerkanschluss", "Es kann ausschließlich Webseiten ausliefern"),
      Q(2, "Was gehört zur Grundkonfiguration eines neuen Servers?", "Updates, Netzwerkeinstellungen, Benutzer und Firewall einrichten", "Spiele und Office-Programme für die Benutzer installieren", "Alle Ports öffnen, damit jeder Dienst erreichbar ist", "Das Administratorkonto ohne Passwort freischalten"),
      Q(3, "Wann ist ein Linux-Server eine gute Wahl?", "Für Webserver und Container, wo freie Software gut unterstützt ist", "Nur dann, wenn ausschließlich Windows-Clients im Netz sind", "Immer dann, wenn eine grafische Oberfläche Pflicht ist", "Nur für Datenbanken, nicht für andere Dienste"),
      Q(4, "Was ist ein Vorteil von Windows Server Core gegenüber der Variante mit Desktop?", "Weniger Angriffsfläche und Updates, weil keine grafische Oberfläche läuft", "Es lassen sich deutlich mehr Benutzer gleichzeitig am Server anmelden", "Es ist die einzige Variante, die Active Directory betreiben kann", "Es kann ohne Lizenz betrieben werden"),
      Q(4, "Was ist ein Reverse Proxy?", "Ein Server, der Anfragen von Clients annimmt und an interne Server weiterleitet", "Ein Proxy, der jede Antwort rückwärts an den ursprünglichen Absender schickt", "Ein VPN-Zugang für Mitarbeitende im Homeoffice mit eigener Firewall", "Ein zweiter DNS-Server für Notfälle")
    ],
    i_cloud: [
      Q(1, "Wofür steht SaaS?", "Software as a Service", "Server as a System", "Storage and Application Service", "Secure Application as Standard"),
      Q(2, "Was ist ein typisches Risiko von Cloud-Lösungen?", "Abhängigkeit vom Anbieter und Fragen des Datenschutzes", "Die Software kann in der Cloud grundsätzlich nie aktualisiert werden", "Man braucht dafür eigene Server im Keller", "Cloud-Dienste funktionieren nur ohne Internet"),
      Q(3, "Was unterscheidet IaaS von PaaS?", "Bei IaaS verwaltet man das Betriebssystem selbst, bei PaaS der Anbieter", "Bei IaaS bekommt man fertige Software, bei PaaS nur die nackte Hardware", "IaaS ist immer kostenlos, PaaS immer kostenpflichtig", "IaaS gibt es nur in Europa, PaaS nur in den USA"),
      Q(4, "Was regelt das Shared-Responsibility-Modell in der Cloud?", "Welche Sicherheitsaufgaben der Anbieter und welche die Kundin übernimmt", "Wie die monatlichen Kosten auf mehrere Kund*innen aufgeteilt werden", "Welche Server mehrere Kund*innen gemeinsam nutzen dürfen", "Wer im Team Zugang zum Cloud-Konto bekommt"),
      Q(4, "Warum ist der Serverstandort bei Cloud-Diensten für personenbezogene Daten wichtig?", "Weil Übermittlungen in Drittländer nach DSGVO besondere Garantien brauchen", "Weil Server außerhalb Europas technisch immer deutlich langsamer sind", "Weil Cloud-Dienste in der EU grundsätzlich kostenlos sind", "Weil nur EU-Server HTTPS unterstützen dürfen")
    ],
    s_privacy: [
      Q(1, "Was regelt die DSGVO?", "Den Schutz personenbezogener Daten in der EU", "Die Lizenzbedingungen von Open-Source-Software", "Die Gewährleistung beim Kauf von Hardware", "Die Arbeitszeiten von Lehrlingen in der IT"),
      Q(2, "Darfst du Code aus einem Repository ohne Lizenzangabe frei verwenden?", "Nein, ohne Lizenz liegen alle Rechte bei den Urheber*innen", "Ja, alles Öffentliche im Internet ist automatisch frei", "Ja, solange man den Code für die Firma verwendet", "Nein, Code ist grundsätzlich nicht urheberrechtlich geschützt"),
      Q(3, "Was ist der Unterschied zwischen Gewährleistung und Garantie?", "Gewährleistung ist gesetzlich, Garantie ist freiwillig vom Hersteller", "Garantie ist gesetzlich, Gewährleistung ist eine freiwillige Leistung", "Beide sind gesetzlich und dauern immer genau gleich lang", "Gewährleistung gilt nur für Software, Garantie nur für Hardware"),
      Q(4, "Wann ist eine Verarbeitung personenbezogener Daten nach DSGVO auch ohne Einwilligung zulässig?", "Wenn sie zur Erfüllung eines Vertrags mit der Person erforderlich ist", "Wenn die Daten irgendwo öffentlich im Internet auffindbar sind", "Wenn das Unternehmen insgesamt weniger als 50 Mitarbeitende hat", "Wenn die Daten spätestens nach einem Jahr wieder gelöscht werden"),
      Q(4, "Du bindest eine GPL-Bibliothek in ein Programm ein, das du verkaufst und verteilst. Was gilt?", "Das Programm muss ebenfalls unter GPL samt Quellcode weitergegeben werden", "Du darfst sie nutzen, musst aber nur den Namen der Autorin nennen", "Die Nutzung ist verboten, sobald Geld verlangt wird", "Es gelten keine Pflichten, solange der Code nicht verändert wird")
    ],
    s_rights: [
      Q(1, "Was besagt das Prinzip „Least Privilege“?", "Jeder erhält nur die Rechte, die für die Aufgabe nötig sind", "Alle Benutzer bekommen zunächst Administratorrechte", "Rechte werden nur an die dienstältesten Personen vergeben", "Rechte werden jeden Tag zufällig neu verteilt"),
      Q(2, "Mit welchem SQL-Befehl vergibt man einem Benutzer Rechte?", "GRANT", "REVOKE", "ALTER", "COMMIT"),
      Q(3, "Welche drei Schutzziele der Datensicherheit gibt es klassisch?", "Vertraulichkeit, Integrität, Verfügbarkeit", "Geschwindigkeit, Speicherplatz, Bedienbarkeit", "Lesbarkeit, Wartbarkeit, Erweiterbarkeit", "Anonymität, Kosten, Skalierbarkeit"),
      Q(4, "Was unterscheidet Authentifizierung von Autorisierung?", "Authentifizierung: wer jemand ist – Autorisierung: was er darf", "Authentifizierung prüft Rechte, Autorisierung das Passwort", "Beide Begriffe meinen dasselbe, nur in anderen Sprachen", "Autorisierung findet immer vor der Authentifizierung statt"),
      Q(4, "Was bedeutet RBAC?", "Rechte werden Rollen zugeordnet und Benutzer bekommen Rollen", "Jeder Benutzer bekommt seine Rechte einzeln zugewiesen", "Rechte richten sich nach der Uhrzeit des Zugriffs", "Alle Benutzer haben grundsätzlich dieselben Rechte")
    ],
    s_crypto: [
      Q(1, "Was kennzeichnet symmetrische Verschlüsselung?", "Derselbe Schlüssel ver- und entschlüsselt", "Ein öffentlicher und ein privater Schlüssel", "Daten werden nur gekürzt, nicht verschlüsselt", "Es wird gar kein Schlüssel benötigt"),
      Q(2, "Wie speichert man Passwörter richtig?", "Als Hash mit Salt, z. B. mit bcrypt oder Argon2", "Verschlüsselt mit einem fest im Code stehenden Schlüssel", "Im Klartext, aber in einer eigenen Tabelle", "Base64-kodiert, damit sie nicht lesbar sind"),
      Q(3, "Wofür nutzt man asymmetrische Verschlüsselung bei TLS hauptsächlich?", "Für den sicheren Austausch eines gemeinsamen Sitzungsschlüssels", "Für das Verschlüsseln aller übertragenen Nutzdaten während der Sitzung", "Für das Komprimieren der Webseite vor dem Versand", "Für das Speichern von Cookies auf dem Gerät"),
      Q(4, "Warum gilt der Betriebsmodus ECB bei Blockchiffren als unsicher?", "Gleiche Klartextblöcke ergeben gleiche Chiffreblöcke, Muster bleiben sichtbar", "ECB verwendet für jeden einzelnen Block einen anderen, zufälligen Schlüssel", "ECB funktioniert technisch nur mit sehr kurzen Schlüsseln bis 56 Bit", "ECB verschlüsselt nur jeden zweiten Block"),
      Q(4, "Was garantiert eine digitale Signatur?", "Herkunft und Unverändertheit einer Nachricht", "Dass niemand außer dem Empfänger die Nachricht lesen kann", "Dass die Nachricht schneller übertragen wird", "Dass die Nachricht nach dem Lesen gelöscht wird")
    ],
    s_secure: [
      Q(1, "Wie verhindert man SQL-Injection?", "Parametrisierte Abfragen statt zusammengesetzter SQL-Strings", "Eingaben vor dem Speichern in Großbuchstaben umwandeln", "Fehlermeldungen der Datenbank direkt im Browser anzeigen", "Die Datenbank nur nachts für Abfragen freigeben"),
      Q(2, "Warum prüft man Benutzereingaben auch am Server?", "Weil Prüfungen im Browser umgangen werden können", "Weil der Browser keine Eingaben prüfen kann", "Weil der Server sonst die Seite nicht lädt", "Weil es die Antwortzeit der Anwendung verbessert"),
      Q(3, "Wie geht man mit Zugangsdaten im Quellcode um?", "Nicht in den Code, sondern aus Konfiguration oder Secret Store laden", "Im Code lassen, aber die Datei im Repository gut verstecken", "Im Code als Kommentar notieren, damit Kolleg*innen sie finden", "Base64-kodiert in den Code schreiben"),
      Q(4, "Was ist Cross-Site Scripting (XSS)?", "Eingeschleustes JavaScript wird im Browser anderer Nutzer*innen ausgeführt", "Ein Angriff, der Datenbankabfragen über Eingabefelder manipuliert", "Das Abhören unverschlüsselter Verbindungen im WLAN", "Ein Angriff, der Server mit Anfragen überlastet"),
      Q(4, "Wie verhinderst du XSS bei der Ausgabe von Benutzereingaben in HTML?", "Ausgaben kontextgerecht kodieren, z. B. < als &lt;", "Eingaben nur auf maximale Länge prüfen", "Die Seite ausschließlich über HTTPS ausliefern", "Benutzereingaben nur in Großbuchstaben speichern")
    ],
    m_numsys: [
      Q(1, "Welche Dezimalzahl entspricht der Binärzahl 1010?", "10", "12", "5", "20"),
      Q(2, "Wie lautet die Dezimalzahl 255 hexadezimal?", "FF", "EF", "F0", "1F"),
      Q(3, "Wie viele verschiedene Werte lassen sich mit 8 Bit darstellen?", "256", "255", "128", "512"),
      Q(4, "Wie lautet −5 als 8-Bit-Zweierkomplement?", "11111011", "10000101", "11111010", "00000101"),
      Q(4, "Wie lautet die Hexadezimalzahl 0x2F im Binärsystem?", "0010 1111", "0010 1110", "0011 1111", "1111 0010")
    ],
    m_bool: [
      Q(1, "Wann ist A UND B wahr?", "Nur wenn A und B beide wahr sind", "Wenn mindestens einer der beiden wahr ist", "Wenn genau einer der beiden wahr ist", "Wenn beide falsch sind"),
      Q(2, "Was ergibt 1 XOR 1?", "0", "1", "2", "Undefiniert"),
      Q(3, "Welcher Ausdruck ist gleichwertig zu NICHT (A UND B)?", "(NICHT A) ODER (NICHT B)", "(NICHT A) UND (NICHT B)", "A ODER (NICHT B)", "NICHT A UND B"),
      Q(4, "Bei wie vielen der 8 Belegungen von A, B, C ist (A UND B) ODER (NICHT A UND C) wahr?", "4", "3", "5", "6"),
      Q(4, "Welche Bedingung ist gleichwertig zu !(alter < 18 || ohneAusweis)?", "alter >= 18 && !ohneAusweis", "alter >= 18 || !ohneAusweis", "alter > 18 && ohneAusweis", "alter < 18 && !ohneAusweis")
    ],
    m_data: [
      Q(1, "Wie viele Bit hat ein Byte?", "8", "4", "10", "16"),
      Q(2, "Wie viel sind 2 KiB in Byte?", "2048 Byte", "2000 Byte", "1024 Byte", "2096 Byte"),
      Q(3, "Ein unkomprimiertes Bild hat 1000 × 1000 Pixel mit 3 Byte pro Pixel. Wie groß ist es ungefähr?", "3 MB", "3 KB", "30 MB", "300 KB"),
      Q(4, "Ein Video: 1920 × 1080 Pixel, 24 Bit Farbtiefe, 25 Bilder/s. Wie groß sind 10 Sekunden unkomprimiert ungefähr?", "ca. 1,6 GB", "ca. 156 MB", "ca. 16 GB", "ca. 622 MB"),
      Q(4, "Eine Festplatte wird mit „1 TB“ verkauft. Welche Größe zeigt Windows (in Zweierpotenzen) ungefähr an?", "ca. 931 GB", "ca. 1024 GB", "ca. 1000 GB", "ca. 976 GB")
    ],
    m_tech: [
      Q(1, "In welcher Einheit wird Datendurchsatz meist angegeben?", "Bit pro Sekunde (z. B. Mbit/s)", "Byte pro Datei (z. B. MB/Datei)", "Hertz (z. B. GHz)", "Pixel pro Zoll (ppi)"),
      Q(2, "Wie lange dauert die Übertragung von 100 MB bei 100 Mbit/s (ohne Overhead)?", "8 Sekunden", "1 Sekunde", "100 Sekunden", "0,8 Sekunden"),
      Q(3, "Die Formel t = D / r wird nach r umgeformt. Was ergibt sich?", "r = D / t", "r = t / D", "r = D · t", "r = t − D"),
      Q(4, "Wie lange dauert die Übertragung von 2 GB über eine 50-Mbit/s-Leitung ohne Overhead ungefähr?", "ca. 5,3 Minuten", "ca. 40 Sekunden", "ca. 40 Minuten", "ca. 2,7 Minuten"),
      Q(4, "P = U · I wird nach I umgestellt; P = 60 W, U = 230 V. Wie groß ist I ungefähr?", "0,26 A", "3,83 A", "13 800 A", "2,6 A")
    ],
    m_project: [
      Q(1, "Ein Paket dauert 3 Personentage, 2 Personen arbeiten parallel. Wie lange dauert es mindestens?", "1,5 Tage", "3 Tage", "6 Tage", "1 Tag"),
      Q(2, "Was ist der kritische Pfad in einem Projektplan?", "Die längste Kette abhängiger Vorgänge, die die Projektdauer bestimmt", "Der Arbeitsschritt mit den höchsten Kosten im Projekt", "Die Liste aller Risiken, sortiert nach Wahrscheinlichkeit", "Der kürzeste Weg vom Projektstart bis zum ersten Meilenstein"),
      Q(3, "Ein Projekt braucht 120 Stunden zu je 65 €. Wie hoch sind die Personalkosten?", "7.800 €", "6.500 €", "1.850 €", "78.000 €"),
      Q(4, "400 Stunden à 70 €, dazu 20 % Gemeinkostenzuschlag und 10 % Gewinnaufschlag. Wie hoch ist der Angebotspreis?", "36 960 €", "36 400 €", "33 600 €", "28 000 €"),
      Q(4, "Drei-Punkt-Schätzung (PERT): optimistisch 4, wahrscheinlich 6, pessimistisch 14 Tage. Wie lautet der Erwartungswert?", "7 Tage", "8 Tage", "6 Tage", "9 Tage")
    ],
    m_plus: [
      Q(1, "Ein Preis steigt von 80 € auf 100 €. Um wie viel Prozent ist er gestiegen?", "25 %", "20 %", "80 %", "125 %"),
      Q(2, "Was beschreibt bei y = k · x + d der Parameter k?", "Die Steigung der Geraden", "Den Schnittpunkt mit der y-Achse", "Den Schnittpunkt mit der x-Achse", "Die Länge der Geraden"),
      Q(3, "Welcher Kennwert ist robust gegenüber Ausreißern?", "Der Median", "Das arithmetische Mittel", "Die Spannweite", "Die Summe aller Werte"),
      Q(4, "Eine Lizenz kostet nach 20 % Rabatt 480 €. Wie hoch war der ursprüngliche Preis?", "600 €", "576 €", "500 €", "580 €"),
      Q(4, "Messwerte: 2, 3, 3, 4, 18. Welche Aussage stimmt?", "Der Median ist 3, der Mittelwert 6", "Median und Mittelwert sind beide 3", "Der Median ist 6, der Mittelwert 3", "Der Median ist 4, der Mittelwert 6")
    ],
    a_algo: [
      Q(1, "Wofür verwendet man ein Struktogramm?", "Um den Ablauf eines Algorithmus grafisch darzustellen", "Um die Tabellen einer Datenbank zu modellieren", "Um die Netzwerktopologie eines Büros zu zeichnen", "Um die Klassenhierarchie eines Programms zu zeigen"),
      Q(2, "Welches Symbol stellt im Programmablaufplan eine Verzweigung dar?", "Die Raute", "Das Rechteck", "Das Oval", "Das Parallelogramm"),
      Q(3, "Welche Kontrollstrukturen reichen aus, um jeden Algorithmus darzustellen?", "Sequenz, Verzweigung und Wiederholung", "Klassen, Objekte und Vererbung", "Variablen, Konstanten und Kommentare", "Funktionen, Rekursion und Ausnahmen"),
      Q(4, "Ein Struktogramm enthält eine Schleife mit Prüfung am Ende. Was gilt für sie?", "Der Schleifenkörper wird mindestens einmal ausgeführt", "Der Schleifenkörper wird eventuell gar nicht ausgeführt", "Die Anzahl der Durchläufe steht schon vorher fest", "Die Schleife kann nur mit break verlassen werden"),
      Q(4, "Wie oft wird „x“ ausgegeben? for (i = 0; i < 4; i++) for (j = i; j < 4; j++) ausgabe(\"x\");", "10", "16", "8", "6")
    ],
    a_ergo: [
      Q(1, "Was bedeutet „Fehlertoleranz“ als Kriterium der Softwareergonomie?", "Trotz Eingabefehlern ist das Ziel mit wenig Aufwand erreichbar", "Die Software startet auch bei Hardwarefehlern zuverlässig", "Fehlermeldungen werden vor Benutzer*innen verborgen", "Die Software ignoriert ungültige Eingaben stillschweigend"),
      Q(2, "Welche Norm beschreibt Grundsätze der Dialoggestaltung?", "ISO 9241-110", "ISO 27001", "ISO 9001", "ISO 8601"),
      Q(3, "Was ist beim Portieren einer Desktop-Anwendung ins Web besonders zu beachten?", "Unterschiedliche Bildschirmgrößen und Eingabearten (Touch, Maus)", "Dass alle Fenster dieselbe feste Pixelgröße behalten", "Dass Tastenkürzel nicht mehr nötig sind", "Dass das Layout wie in der Desktop-Version gleich bleibt"),
      Q(4, "Ein Klick löscht ohne Rückfrage alle Daten, ein Rückgängig gibt es nicht. Welches Kriterium nach ISO 9241-110 ist vor allem verletzt?", "Fehlertoleranz", "Individualisierbarkeit", "Lernförderlichkeit", "Selbstbeschreibungsfähigkeit"),
      Q(4, "Was verlangt WCAG (Stufe AA) für den Kontrast von normalem Text?", "Ein Kontrastverhältnis von mindestens 4,5 : 1", "Ein Kontrastverhältnis von mindestens 2 : 1", "Ein Kontrastverhältnis von mindestens 10 : 1", "Ausschließlich schwarzer Text auf weißem Grund")
    ],
    b_dbschool: [
      Q(1, "Wie sind Daten in einem relationalen Datenbankmodell organisiert?", "In Tabellen mit Zeilen und Spalten", "In Dokumenten mit frei wählbarer Struktur", "In Knoten und Kanten eines Graphen", "In Schlüssel-Wert-Paaren ohne Schema"),
      Q(2, "Welcher Teil von SQL ist die DDL?", "Befehle zur Definition der Struktur, z. B. CREATE TABLE", "Befehle zum Abfragen von Daten, z. B. SELECT", "Befehle zur Rechtevergabe, z. B. GRANT", "Befehle zur Transaktionssteuerung, z. B. COMMIT und ROLLBACK"),
      Q(3, "Was beschreibt die Semantik einer SQL-Abfrage?", "Welches Ergebnis die Abfrage liefert, also ihre Bedeutung", "Die Reihenfolge der Schlüsselwörter in der Abfrage", "Ob die Abfrage in Groß- oder Kleinbuchstaben steht", "Wie schnell die Abfrage auf dem Server ausgeführt wird"),
      Q(4, "Was unterscheidet einen LEFT JOIN von einem INNER JOIN?", "LEFT JOIN liefert auch Zeilen der linken Tabelle ohne Partner, mit NULL rechts", "LEFT JOIN liefert nur Zeilen der linken Tabelle mit Partner", "INNER JOIN liefert alle Zeilen beider Tabellen ganz ohne Join-Bedingung", "LEFT JOIN sortiert das Ergebnis nach der linken Tabelle"),
      Q(4, "Was ist ein Vorteil einer dokumentenorientierten Datenbank wie MongoDB?", "Flexible Struktur: Dokumente dürfen unterschiedlich aufgebaut sein", "Sie garantiert immer strengere Konsistenz als relationale Datenbanken", "Sie braucht keine Abfragesprache und keinen Server", "Sie speichert alle Daten ausschließlich im Arbeitsspeicher")
    ],
    b_struct: [
      Q(1, "Was ist ein DBMS?", "Ein Datenbankmanagementsystem wie SQL Server oder PostgreSQL", "Eine Datei, in der die Tabellenstruktur beschrieben ist", "Ein Diagramm zur Modellierung von Entitäten", "Eine Programmiersprache für Datenbankabfragen"),
      Q(2, "Was enthält das physische Datenmodell zusätzlich zum logischen?", "Konkrete Datentypen, Indizes und Speicherdetails des DBMS", "Nur die Entitäten und ihre Beziehungen in Textform", "Die Benutzeroberfläche, über die Daten eingegeben werden", "Die fachlichen Anforderungen der Kund*innen"),
      Q(3, "Was ist bei einer Datenmigration besonders wichtig?", "Daten vorher sichern und das Ergebnis prüfen", "Die alte Datenbank zuerst löschen, um Platz zu schaffen", "Alle Constraints dauerhaft entfernen", "Die Migration ohne Test direkt im Echtbetrieb starten"),
      Q(4, "Warum bekommt eine Anwendung einen eigenen Datenbank-Login statt sa?", "Damit die Anwendung nur die Rechte hat, die sie wirklich braucht", "Weil sa sich nur lokal direkt am Datenbankserver anmelden kann", "Weil sa grundsätzlich keine Stored Procedures ausführen darf", "Damit die Datenbank schneller antwortet"),
      Q(4, "Was ist bei einem Migrationsskript, das eine Spalte umbenennt, besonders wichtig?", "Es muss versioniert und wiederholbar sein und darf keine Daten verlieren", "Es muss die gesamte Datenbank vorher vollständig löschen und neu anlegen", "Es darf nur außerhalb der Arbeitszeit geschrieben werden", "Es braucht keine Tests, weil SQL deklarativ ist")
    ],
    b_import: [
      Q(1, "Welches Format eignet sich gut zum Austausch einfacher Tabellen?", "CSV", "PNG", "EXE", "MP3"),
      Q(2, "Warum prüft man importierte Daten vor der Weiterverarbeitung?", "Um fehlerhafte oder unvollständige Datensätze früh zu erkennen", "Weil importierte Daten sonst nicht gespeichert werden dürfen", "Damit die Datei danach automatisch gelöscht wird", "Weil das Prüfen die Daten verschlüsselt"),
      Q(3, "Welches Problem tritt beim CSV-Import häufig auf?", "Falsches Trennzeichen oder falsche Zeichenkodierung", "Die Datei ist grundsätzlich zu groß für jede Datenbank", "CSV kann keine Zahlen enthalten", "CSV-Dateien lassen sich nur unter Linux öffnen"),
      Q(4, "In einer importierten CSV erscheinen Umlaute als „Ã¼“. Was ist die wahrscheinlichste Ursache?", "UTF-8-Daten werden als Windows-1252 gelesen", "Die Datei hat das falsche Trennzeichen", "Die Spalten sind nicht richtig sortiert", "Die Datei ist größer als 1 MB"),
      Q(4, "Warum importiert man große Datenmengen zuerst in eine Staging-Tabelle?", "Um Daten erst zu prüfen und zu bereinigen, bevor sie übernommen werden", "Weil Zieltabellen keine großen Datenmengen aufnehmen können", "Weil Staging-Tabellen automatisch und ohne Zusatzaufwand verschlüsselt sind", "Damit der Import ohne Primärschlüssel möglich ist")
    ],
    b_stored: [
      Q(1, "Was ist eine Stored Procedure?", "Eine in der Datenbank gespeicherte, aufrufbare Abfolge von SQL-Befehlen", "Eine Sicherungskopie der Datenbank, die auf einem anderen Server liegt", "Eine Tabelle, die nur gespeicherte Abfragen enthält", "Ein Programm, das Datenbanken automatisch installiert"),
      Q(2, "Mit welchem Befehl ruft man in T-SQL eine Stored Procedure auf?", "EXEC", "RUN", "CALLBACK", "START"),
      Q(3, "Was ist ein Vorteil von Stored Procedures?", "Logik liegt zentral in der Datenbank und Rechte lassen sich gezielt vergeben", "Sie funktionieren in jedem Datenbanksystem ohne jede Anpassung am Code", "Sie ersetzen Tabellen vollständig", "Sie machen Indizes überflüssig"),
      Q(4, "Wie gibst du aus einer Stored Procedure in SQL Server einen Wert über einen Parameter zurück?", "Parameter mit OUTPUT deklarieren und beim Aufruf ebenfalls OUTPUT angeben", "Den Wert mit RETURN als beliebige Zeichenkette an den Aufrufer zurückgeben", "Den Wert in eine globale Systemvariable namens @@RESULT schreiben", "Den Wert mit PRINT an den Aufrufer senden"),
      Q(4, "Warum schützt eine Stored Procedure mit Parametern nicht automatisch vor SQL-Injection?", "Baut sie intern SQL als String und führt es mit EXEC aus, bleibt die Lücke", "Weil Parameter in Prozeduren intern immer als reiner Text übergeben werden", "Weil Prozeduren grundsätzlich mit Administratorrechten laufen", "Weil SQL Server Parameter vor der Ausführung entfernt")
    ],
    b_tx: [
      Q(1, "Was bedeutet das „A“ in ACID?", "Atomicity – alles oder nichts", "Availability – immer erreichbar", "Authentication – angemeldet", "Aggregation – zusammengefasst"),
      Q(2, "Was passiert bei einem ROLLBACK?", "Alle Änderungen der Transaktion werden zurückgenommen", "Die Transaktion wird dauerhaft gespeichert", "Die Datenbank wird auf das letzte Backup gesetzt", "Die Verbindung zur Datenbank wird neu aufgebaut"),
      Q(3, "Wann ist ein ORM wie Entity Framework weniger geeignet?", "Bei sehr performancekritischen, komplexen Massenabfragen", "Bei einfachen CRUD-Operationen in einer typischen Web-App", "Bei Projekten mit C# als Programmiersprache", "Wenn die Datenbank relational aufgebaut ist"),
      Q(4, "Welches Problem verhindert die Isolationsstufe Read Committed?", "Dirty Reads, also das Lesen nicht bestätigter Änderungen", "Phantom-Reads bei wiederholten Abfragen innerhalb einer Transaktion", "Deadlocks zwischen zwei gleichzeitig laufenden Transaktionen", "Lost Updates bei gleichzeitigem Schreiben"),
      Q(4, "Was ist optimistisches Sperren (Optimistic Concurrency)?", "Beim Speichern prüfen, ob sich der Datensatz seit dem Lesen geändert hat", "Den Datensatz schon beim Lesen sofort für alle anderen Benutzer sperren", "Änderungen grundsätzlich ohne jede Prüfung überschreiben", "Nur eine Person gleichzeitig mit der Datenbank verbinden")
    ],
    d_green: [
      Q(1, "Was trägt zu nachhaltiger Software bei?", "Effiziente Algorithmen, die weniger Rechenleistung verbrauchen", "Möglichst viele Animationen für ein modernes, ansprechendes Aussehen", "Regelmäßig neue Hardware als Mindestanforderung", "Alle Daten in voller Auflösung mehrfach speichern"),
      Q(2, "Warum ist Wartbarkeit ein Nachhaltigkeitsfaktor?", "Gut wartbare Software kann lange genutzt statt neu geschrieben werden", "Wartbare Software verbraucht im Betrieb grundsätzlich keinen Strom", "Wartbare Software läuft ausschließlich auf neuer, sparsamer Hardware", "Wartbare Software muss nie getestet werden"),
      Q(3, "Welche Maßnahme senkt den Datenverkehr einer Web-App?", "Caching und komprimierte Ressourcen ausliefern", "Bilder bei jedem Aufruf neu in voller Größe laden", "Alle Skripte doppelt einbinden", "Auf HTTP-Statuscodes verzichten"),
      Q(4, "Welche Maßnahme senkt den Energieverbrauch eines Backend-Dienstes meist am stärksten?", "Unnötige Arbeit vermeiden, z. B. durch Caching und effiziente Abfragen", "Den gesamten Dienst in einer anderen Programmiersprache neu schreiben", "Mehr Logausgaben einbauen, um den Verbrauch zu sehen", "Die Server-Uhrzeit auf die Nacht verschieben"),
      Q(4, "Was versteht man unter „Carbon-Aware Computing“?", "Rechenintensive Aufgaben dann ausführen, wenn der Strom besonders sauber ist", "Programme ausschließlich in der neuen Programmiersprache Carbon schreiben", "Server aus Kostengründen ausschließlich mit Kohlestrom betreiben", "CO₂-Werte in einer Datenbank speichern")
    ],
    d_trends: [
      Q(1, "Welche Quelle ist für Technologietrends besonders verlässlich?", "Offizielle Dokumentation und anerkannte Fachmedien", "Kommentare unter einem einzelnen Social-Media-Video", "Werbeanzeigen von Herstellern ohne Belege", "Gerüchte in privaten Chatgruppen"),
      Q(2, "Was sollte man vor dem Einsatz einer neuen Technologie prüfen?", "Reifegrad, Support, Lizenz und Nutzen für das Projekt", "Ob das Logo modern aussieht", "Ob sie in sozialen Medien gerade beliebt ist", "Ob sie von möglichst vielen Start-ups genutzt wird"),
      Q(3, "Was zeigt der „Hype Cycle“?", "Den typischen Verlauf von Erwartungen an neue Technologien", "Die Zyklen, in denen neue Prozessorgenerationen erscheinen", "Den Release-Plan eines Betriebssystems", "Die Reihenfolge der Phasen im Wasserfallmodell"),
      Q(4, "Woran erkennst du, ob eine neue Bibliothek reif genug für ein Firmenprojekt ist?", "Aktive Wartung, Releases, Lizenz, Dokumentation und Community prüfen", "Sie hat die meisten Sterne auf GitHub in der letzten Woche", "Sie wird in vielen Werbeanzeigen und Social-Media-Beiträgen genannt", "Sie ist die neueste verfügbare Version"),
      Q(4, "Was ist eine sinnvolle Quelle, um Technologietrends strukturiert zu verfolgen?", "Ein Technology Radar wie das von Thoughtworks", "Die Startseite einer beliebigen Suchmaschine", "Kommentare unter den Produktvideos von Herstellern", "Die Werbung von Hardware-Herstellern")
    ],
    d_trendlab: [
      Q(1, "Was ist ein guter erster Schritt, um einen Trend praktisch zu erproben?", "Einen kleinen Prototyp für einen konkreten Anwendungsfall bauen", "Sofort das bestehende Produkt komplett auf die neue Technik umbauen", "Eine Präsentation ohne praktische Erprobung halten", "Abwarten, bis die Technologie veraltet ist"),
      Q(2, "Worauf achtest du beim Einschulen von Kund*innen in eine neue Technologie?", "Am Nutzen der Kund*innen orientieren und verständlich erklären", "Möglichst viele Fachbegriffe verwenden, um kompetent zu wirken", "Nur die technischen Details der Implementierung zeigen", "Auf Fragen erst am Ende der Schulung eingehen"),
      Q(3, "Was bedeutet „Proof of Concept“?", "Ein Nachweis, dass eine Idee technisch grundsätzlich funktioniert", "Ein fertiges Produkt, das an Kund*innen ausgeliefert wird", "Ein Vertrag über die Nutzung einer Technologie", "Eine Prüfung der Rechtschreibung in der Dokumentation"),
      Q(4, "Was ist ein sinnvolles Erfolgskriterium für einen Proof of Concept?", "Vorher festgelegte, messbare Fragen, die der PoC beantworten soll", "Dass der PoC möglichst viele Funktionen des späteren Produkts enthält", "Dass der PoC direkt in Produktion gehen kann", "Dass alle im Team die Technologie mögen"),
      Q(4, "Was ist bei einer Einschulung in eine neue Technologie wichtiger als Vollständigkeit?", "Ein konkreter Anwendungsfall, den die Teilnehmenden selbst ausprobieren", "Alle Konfigurationsoptionen der Reihe nach vollständig vorzustellen", "Die Geschichte der Technologie ausführlich zu erklären", "Möglichst viele Folien in kurzer Zeit zu zeigen")
    ],
    e_types: [
      Q(1, "Was prüft ein Unit-Test?", "Eine einzelne Funktion oder Klasse isoliert", "Das Zusammenspiel aller Systeme im Echtbetrieb", "Die Benutzerfreundlichkeit mit echten Personen", "Die Lastgrenze des Servers unter Hochlast"),
      Q(2, "Was ist der Unterschied zwischen Black-Box- und White-Box-Test?", "Black-Box testet ohne Kenntnis des Codes, White-Box mit", "Black-Box testet nur die Oberfläche, White-Box nur die Datenbank", "Black-Box ist automatisiert, White-Box immer manuell", "Black-Box findet nur Syntaxfehler, White-Box nur Logikfehler"),
      Q(3, "Wann führt man einen Regressionstest durch?", "Nach Änderungen, um sicherzustellen, dass Bestehendes noch funktioniert", "Nur ein einziges Mal ganz am Anfang des Projekts vor der Entwicklung", "Ausschließlich nach dem Roll-out beim Kunden", "Nur wenn sich die Anforderungen nicht geändert haben"),
      Q(4, "Was unterscheidet einen Lasttest von einem Stresstest?", "Verhalten bei erwarteter Last – Stresstest: über die Grenze hinaus", "Lasttest prüft die Sicherheit, Stresstest dagegen die Bedienbarkeit", "Lasttest läuft nur einmal, Stresstest dauerhaft", "Beide prüfen ausschließlich die Datenbank"),
      Q(4, "Was ist Mutation Testing?", "Den Code gezielt verändern und prüfen, ob die Tests die Änderung bemerken", "Tests automatisch aus den schriftlichen Anforderungen generieren lassen", "Tests mit zufälligen Eingabedaten wiederholt ausführen", "Die Reihenfolge der Tests bei jedem Lauf zufällig ändern")
    ],
    f_installer: [
      Q(1, "Was sollte eine gute Installationsroutine können?", "Abhängigkeiten mitinstallieren und sauber deinstallierbar sein", "Alle bestehenden Einstellungen der Benutzer*innen überschreiben", "Nur mit Administratorrechten im Verborgenen laufen", "Ohne jede Rückmeldung an Benutzer*innen arbeiten"),
      Q(2, "Was ist ein Vorteil eines Container-Images für die Auslieferung?", "Die Anwendung läuft überall mit derselben Umgebung", "Die Anwendung braucht danach kein Betriebssystem mehr", "Container-Images sind immer kleiner als der Quellcode", "Die Anwendung kann dann nicht mehr aktualisiert werden"),
      Q(3, "Warum testet man eine Installationsroutine auf einem frischen System?", "Damit Abhängigkeiten auffallen, die nur am Entwicklerrechner vorhanden sind", "Weil frische Systeme Programme grundsätzlich schneller installieren", "Weil die Routine sonst keine Lizenz bekommt", "Damit der Quellcode nicht mehr kompiliert werden muss"),
      Q(4, "Was kann ein MSI-Paket, was eine ZIP-Datei mit Programmdateien nicht kann?", "Installieren, reparieren und sauber deinstallieren", "Dateien verlustfrei und platzsparend komprimieren", "Mehrere ausführbare Programme in einer Datei enthalten", "Ohne Anpassung auf jedem Betriebssystem laufen"),
      Q(4, "Warum signiert man Installationspakete digital?", "Damit Herkunft und Unverändertheit des Pakets geprüft werden können", "Damit die Installation auf dem Zielsystem deutlich schneller abläuft", "Damit das Paket ohne Administratorrechte läuft", "Damit die Lizenz automatisch verlängert wird")
    ],
    g_service: [
      Q(1, "Wie reagierst du zuerst auf eine verärgerte Reklamation?", "Ruhig zuhören, das Anliegen ernst nehmen und nachfragen", "Sofort erklären, warum der Fehler nicht bei uns liegt", "Das Gespräch freundlich, aber schnell beenden", "Auf schriftliche Kommunikation bestehen"),
      Q(2, "Was gehört an das Ende eines Beratungsgesprächs?", "Zusammenfassung und klare Vereinbarung der nächsten Schritte", "Eine ausführliche Erklärung aller internen Abläufe im Betrieb", "Ein Hinweis auf alle anderen Produkte des Betriebs", "Ein schnelles Auflegen, um Zeit zu sparen"),
      Q(3, "Warum dokumentiert man Reklamationen?", "Um Ursachen zu erkennen und Fehler künftig zu vermeiden", "Um Kund*innen später Fehler nachweisen zu können", "Weil sonst keine Rechnung gestellt werden darf", "Damit die Reklamation automatisch abgelehnt wird"),
      Q(4, "Was beschreibt das „Service Recovery Paradox“?", "Gut gelöste Reklamationen können die Zufriedenheit sogar steigern", "Je mehr Reklamationen es gibt, desto zufriedener sind Kund*innen", "Kund*innen beschweren sich nie zweimal über dasselbe", "Reklamationen sollte man grundsätzlich ignorieren"),
      Q(4, "Ein Kunde ist wütend und unterbricht dich ständig. Was hilft am meisten?", "Ausreden lassen, Ärger anerkennen, dann sachlich nach Lösungen suchen", "Ihn ebenfalls immer wieder unterbrechen, damit er endlich zuhört", "Das Gespräch sofort und ohne Erklärung an die Chefin weitergeben", "Deutlich darauf hinweisen, dass er gerade sehr unhöflich ist")
    ],
    g_concept: [
      Q(1, "Was ist ein Abnahmekriterium?", "Eine prüfbare Bedingung, wann eine Anforderung erfüllt ist", "Eine Liste der Personen, die das Projekt bezahlen", "Der geplante Termin für den Projektabschluss", "Ein Vorschlag für die Farbgestaltung der Oberfläche"),
      Q(2, "Was gehört zur Barrierefreiheit einer Web-Oberfläche?", "Ausreichender Kontrast, Tastaturbedienung und Alternativtexte", "Möglichst kleine Schrift, damit mehr Inhalt sichtbar ist", "Informationen nur über Farben unterscheidbar machen", "Bilder ohne Beschreibung, um Ladezeit zu sparen"),
      Q(3, "Wozu dient ein Mockup oder Wireframe?", "Um die Oberfläche früh mit Kund*innen abzustimmen", "Um die Datenbankstruktur endgültig festzulegen", "Um die Serverlast vor dem Roll-out zu messen", "Um den fertigen Code automatisch zu erzeugen"),
      Q(4, "Was ist eine „Definition of Done“?", "Gemeinsame Kriterien, wann eine Aufgabe als wirklich fertig gilt", "Der geplante Endtermin des gesamten Projekts samt Abnahme", "Die Liste aller Aufgaben, die noch offen sind", "Die Unterschrift der Kundin unter dem Vertrag"),
      Q(4, "Welches Muster nutzt man für Abnahmekriterien im Gherkin-Format?", "Gegeben … Wenn … Dann …", "Als … möchte ich … damit …", "Muss … Soll … Kann …", "Ziel … Weg … Ergebnis …")
    ],
    h_company: [
      Q(1, "Was beschreibt ein Organigramm?", "Den Aufbau des Unternehmens mit Abteilungen und Zuständigkeiten", "Den Ablauf eines Programms als Diagramm mit Verzweigungen", "Die Netzwerkverkabelung und die Geräte im Gebäude", "Den Zeitplan eines Projekts mit allen Meilensteinen"),
      Q(2, "Was ist eine GmbH?", "Eine Kapitalgesellschaft mit beschränkter Haftung", "Eine Einzelunternehmung ohne eigene Rechtsform", "Ein Verein ohne Gewinnabsicht", "Eine öffentliche Behörde"),
      Q(3, "Warum ist es wichtig, den Kund*innenkreis des Lehrbetriebs zu kennen?", "Um Anforderungen und Kommunikation passend auszurichten", "Weil sonst keine Rechnungen geschrieben werden können", "Damit man die Konkurrenz besser imitieren kann", "Weil das im Lehrvertrag als Prüfungsfrage steht"),
      Q(4, "Wer haftet bei einer GmbH grundsätzlich für die Schulden der Gesellschaft?", "Die Gesellschaft mit ihrem Vermögen, nicht die Gesellschafter*innen privat", "Alle Gesellschafter*innen unbeschränkt und solidarisch mit ihrem Privatvermögen", "Die Geschäftsführung persönlich mit ihrem Privatvermögen", "Die Bank, bei der die GmbH ihr Geschäftskonto führt"),
      Q(4, "Was unterscheidet eine Matrixorganisation von einer Linienorganisation?", "In der Matrix haben Mitarbeiter*innen zwei Vorgesetzte, etwa Fach und Projekt", "In der Linienorganisation gibt es keine Hierarchie zwischen den Abteilungen", "In der Matrixorganisation arbeitet jede Abteilung ganz ohne Vorgesetzte", "In der Linie wechseln die Vorgesetzten jede Woche")
    ],
    h_rights: [
      Q(1, "Welches Gesetz regelt die Lehrlingsausbildung in Österreich?", "Das Berufsausbildungsgesetz (BAG)", "Das Allgemeine Bürgerliche Gesetzbuch", "Das Datenschutzgesetz", "Das Gewerbeordnungsgesetz für Lehrlinge"),
      Q(2, "Was gehört zu den Pflichten von Lehrlingen?", "Sich um den Erwerb der Kenntnisse bemühen und die Berufsschule besuchen", "Die Ausbildung der anderen Lehrlinge im Betrieb selbst organisieren", "Den Lehrbetrieb nach außen rechtlich vertreten", "Die Kosten der Berufsschule selbst tragen"),
      Q(3, "Wer vertritt die Interessen der Lehrlinge im Betrieb?", "Der Jugendvertrauensrat bzw. der Betriebsrat", "Die Geschäftsführung des Lehrbetriebs", "Die Wirtschaftskammer als Arbeitgebervertretung", "Das Finanzamt"),
      Q(4, "Wie lange dauert die Probezeit in einem Lehrverhältnis nach dem BAG?", "Drei Monate", "Ein Monat", "Sechs Monate", "Zwei Wochen"),
      Q(4, "Welche Arbeitszeitgrenze gilt laut KJBG grundsätzlich für Jugendliche?", "Höchstens 8 Stunden täglich und 40 Stunden pro Woche", "Höchstens 10 Stunden täglich und 50 Stunden pro Woche", "Höchstens 6 Stunden täglich und 30 Stunden pro Woche", "Überstunden sind ab 16 Jahren unbegrenzt erlaubt")
    ],
    h_goals: [
      Q(1, "Wie schließt die Lehre zur Applikationsentwicklung ab?", "Mit der Lehrabschlussprüfung (LAP)", "Mit der Matura", "Mit einem Bachelorabschluss", "Mit einer Zertifizierung des Herstellers"),
      Q(2, "Was ermöglicht die „Lehre mit Matura“?", "Die Berufsreifeprüfung parallel zur Lehre abzulegen", "Die Lehre ganz ohne Besuch der Berufsschule abzuschließen", "Ein Studium ohne Lehrabschluss zu beginnen", "Die Lehrzeit auf ein Jahr zu verkürzen"),
      Q(3, "Wozu dient ein SMART formuliertes Ziel?", "Es ist spezifisch, messbar, attraktiv, realistisch und terminiert", "Es ist besonders kurz, damit man es leicht merkt", "Es wird von der Ausbilderin oder vom Ausbilder vorgegeben", "Es gilt nur für technische Lernziele"),
      Q(4, "Welche Prüfung baut auf einem Lehrabschluss auf und führt zur allgemeinen Studienberechtigung?", "Berufsreifeprüfung", "Lehrabschlussprüfung", "Gewerbeprüfung", "Pflichtschulabschluss"),
      Q(4, "Welches Ziel ist nach den SMART-Kriterien am besten formuliert?", "Bis Ende Juni drei REST-Endpunkte mit Unit-Tests selbst umsetzen", "Ich will in Zukunft deutlich besser und schneller programmieren können", "Ich möchte in den nächsten Jahren möglichst viel über Datenbanken lernen", "Irgendwann eine Zertifizierung machen")
    ],
    h_userdoc: [
      Q(1, "Was zeichnet eine gute Benutzerdokumentation aus?", "Kurz, prägnant und verständlich für die Zielgruppe", "Möglichst vollständig mit allen Details des Quellcodes", "Ausschließlich in Fachsprache für Entwickler*innen", "Ohne Bilder, damit sie schneller gedruckt werden kann"),
      Q(2, "Was ist kontextsensitive Hilfe?", "Hilfe, die passend zur aktuellen Stelle in der Anwendung erscheint", "Eine Hilfe, die nur nach Anmeldung mit Administratorrechten verfügbar ist", "Ein Handbuch, das nach Kapiteln sortiert ist", "Ein Chat mit dem Support außerhalb der Anwendung"),
      Q(3, "Wann ist eine FAQ besonders sinnvoll?", "Wenn dieselben Fragen von Benutzer*innen immer wieder auftreten", "Wenn die Anwendung noch gar nicht entwickelt ist", "Wenn ausschließlich Entwickler*innen die Software nutzen", "Wenn die Dokumentation sonst zu kurz wirkt"),
      Q(4, "Was zeichnet eine gute Schritt-für-Schritt-Anleitung aus?", "Ein Schritt pro Handlung, im Imperativ, mit dem erwarteten Ergebnis", "Ein ausführlicher Fließtext ohne Nummerierung und ohne Bilder", "Möglichst viele Fachbegriffe für Genauigkeit", "Alle Optionen in einem einzigen langen Absatz"),
      Q(4, "Was ist kontextsensitive Hilfe am Beispiel eines Formulars?", "Ein Hinweis direkt am Feld, der genau dieses Feld erklärt", "Ein Link auf das komplette Handbuch im Footer jeder Seite", "Eine FAQ-Seite mit allen häufigen Fragen", "Ein Video, das die ganze Anwendung zeigt")
    ],
    h_pmconcept: [
      Q(1, "Welche Methode ist ein agiles Vorgehen?", "Scrum", "Wasserfallmodell", "V-Modell", "Netzplantechnik"),
      Q(2, "Was unterscheidet agiles von klassischem Projektmanagement?", "Agil plant in kurzen Iterationen und reagiert auf Änderungen", "Agil verzichtet vollständig auf Planung und Dokumentation", "Klassisch arbeitet immer in zweiwöchigen Sprints", "Klassisch erlaubt keine Projektziele vor dem Start"),
      Q(3, "Was enthält ein Projektauftrag typischerweise?", "Ziele, Umfang, Termine, Budget und Verantwortliche", "Den fertigen Quellcode und die Testprotokolle", "Nur die Namen der Teammitglieder", "Die Abrechnung der geleisteten Arbeitsstunden"),
      Q(4, "Wer ist in Scrum für das Product Backlog verantwortlich?", "Product Owner", "Scrum Master", "Entwicklungsteam", "Projektleitung"),
      Q(4, "Wann ist ein klassisches Vorgehen einem agilen meist überlegen?", "Bei stabilen, klar definierten Anforderungen und festen Vorgaben", "Wenn sich die Anforderungen während des Projekts häufig ändern", "Wenn die Kundin regelmäßig Feedback geben möchte", "Wenn das Team selbstorganisiert arbeiten will")
    ],
    h_practicum: [
      Q(1, "Was gehört zu einer Projektevaluation?", "Ergebnisse mit den Zielen vergleichen und Verbesserungen ableiten", "Die Teammitglieder nach ihrer Beliebtheit im Projekt bewerten", "Den Quellcode nach Projektende löschen", "Nur die Kosten des Projekts ausrechnen"),
      Q(2, "Wozu dient ein Projektstatusbericht?", "Er informiert über Fortschritt, Risiken und nächste Schritte", "Er ersetzt am Projektende die gesamte technische Dokumentation", "Er wird nur am ersten Projekttag erstellt", "Er dient ausschließlich der Arbeitszeiterfassung"),
      Q(3, "Was ist eine „Lessons Learned“-Runde?", "Ein Rückblick, was gut lief und was künftig besser gemacht wird", "Eine Schulung zu neuen Programmiersprachen", "Eine Abschlussprüfung, in der jedes Projektmitglied bewertet wird", "Eine Liste der Fehler einzelner Personen"),
      Q(4, "Was ist ein Meilenstein in einem Projekt?", "Ein überprüfbares Zwischenergebnis zu einem festen Zeitpunkt", "Ein besonders schwieriges und aufwendiges Arbeitspaket im Projekt", "Die erste Besprechung mit der Kundin", "Ein Fehler, der das Projekt verzögert"),
      Q(4, "Was ist bei einer Projektevaluation („Lessons Learned“) am wichtigsten?", "Konkrete Verbesserungen ableiten, die im nächsten Projekt umgesetzt werden", "Schuldige für alle Verzögerungen im Projekt klar benennen", "Nur die positiven Ergebnisse des Projekts schriftlich festhalten", "Die Projektdokumentation nach Abschluss sofort vollständig löschen")
    ],
    k_social: [
      Q(1, "Was zählt zur Methodenkompetenz?", "Informationen selbstständig beschaffen, strukturieren und Entscheidungen treffen", "Sich im Team durchsetzen und andere von der eigenen Meinung überzeugen", "Fremdsprachen fließend sprechen", "Pünktlich und zuverlässig arbeiten"),
      Q(2, "Was zeigt Verantwortungsbewusstsein im Betrieb?", "Fehler offen ansprechen und für Lösungen sorgen", "Fehler verschweigen, um niemanden zu beunruhigen", "Aufgaben nur erledigen, wenn sie kontrolliert werden", "Verantwortung grundsätzlich an Vorgesetzte abgeben"),
      Q(3, "Was ist ein Beispiel für personale Kompetenz?", "Eigene Stärken kennen und Lernbedarf selbst erkennen", "Eine Datenbank fehlerfrei bis zur dritten Normalform normalisieren", "Ein Team als Projektleitung führen", "Einen Vertrag rechtlich prüfen"),
      Q(4, "Du merkst, dass du eine zugesagte Aufgabe nicht rechtzeitig schaffst. Was zeigt Verantwortungsbewusstsein?", "Früh Bescheid geben, den Stand zeigen und eine Lösung vorschlagen", "Weiterarbeiten und hoffen, dass niemand die Verspätung merkt", "Die Aufgabe still an eine Kollegin oder einen Kollegen abgeben", "Erst am Abgabetag erklären, warum es nicht geklappt hat"),
      Q(4, "Wonach teilt die Eisenhower-Matrix Aufgaben ein?", "Nach Wichtigkeit und Dringlichkeit", "Nach der Reihenfolge ihres Eingangs", "Nach den Teammitgliedern, die sie erledigen", "Nach dem geschätzten Aufwand in Stunden")
    ],
    k_talk: [
      Q(1, "Was gehört zum aktiven Zuhören?", "Nachfragen und das Gehörte in eigenen Worten zusammenfassen", "Schon während des Zuhörens die eigene Antwort planen", "Das Gegenüber unterbrechen, um Zeit zu sparen", "Nebenbei E-Mails lesen und nur kurz nicken"),
      Q(2, "Wie klärst du ein mögliches Missverständnis?", "Gezielt nachfragen und das Verständnis bestätigen lassen", "Annehmen, dass das Gegenüber es schon richtig meint", "Das Thema wechseln und später darauf zurückkommen", "Die eigene Aussage einfach lauter wiederholen"),
      Q(3, "Was bedeutet „zielgruppengerecht kommunizieren“?", "Sprache und Detailtiefe an das Wissen des Gegenübers anpassen", "Allen Personen immer genau die gleiche Erklärung geben", "Möglichst viele Fachbegriffe verwenden", "Nur schriftlich kommunizieren"),
      Q(4, "Was beschreibt das Vier-Ohren-Modell von Schulz von Thun?", "Jede Nachricht hat Sach-, Beziehungs-, Selbstoffenbarungs- und Appellseite", "Man soll im Gespräch doppelt so lange zuhören, wie man selbst spricht", "Ein Gespräch braucht vier Teilnehmende, um ausgewogen zu sein", "Man sollte eine Nachricht viermal anhören, bevor man darauf antwortet"),
      Q(4, "Welche Aussage ist eine Ich-Botschaft?", "„Ich bin verärgert, weil der Termin ohne Absprache verschoben wurde.“", "„Du hast den Termin schon wieder einfach ohne mich verschoben.“", "„Man verschiebt Termine doch nicht einfach ohne jede Absprache.“", "„Ihr haltet euch im Team nie an die gemeinsamen Vereinbarungen.“")
    ],
    k_text: [
      Q(1, "Was macht eine gute E-Mail im Beruf aus?", "Aussagekräftiger Betreff, klare Struktur und höflicher Ton", "Möglichst viel Text ohne Absätze, damit nichts vergessen wird", "Keine Anrede, um Zeit zu sparen", "Viele Emojis für eine lockere Stimmung"),
      Q(2, "Wie erschließt man ein unbekanntes Fachwort am besten?", "Aus dem Zusammenhang ableiten und in einem Nachschlagewerk prüfen", "Den Satz überspringen und hoffen, dass es später erklärt wird", "Ein ähnlich klingendes Wort annehmen", "Den Text als unverständlich zurückgeben"),
      Q(3, "Welche Lesetechnik nutzt man, um schnell einen Überblick zu bekommen?", "Überfliegendes Lesen (Skimming)", "Genaues Wort-für-Wort-Lesen", "Lautes Vorlesen", "Auswendiglernen"),
      Q(4, "Was unterscheidet ein Protokoll von einem Kommentar?", "Ein Protokoll hält Verlauf und Ergebnisse eines Termins sachlich fest", "Ein Protokoll enthält vor allem die persönliche Meinung der Schreibenden", "Ein Protokoll wird immer erst Wochen nach dem Termin geschrieben", "Ein Protokoll darf nur von der Leitung eines Meetings erstellt werden"),
      Q(4, "Du übernimmst einen Absatz aus einer Online-Doku in deine Projektdokumentation. Was ist richtig?", "Als Zitat kennzeichnen und die Quelle mit Link und Datum angeben", "Ohne Angabe übernehmen, weil Online-Dokus frei verwendbar sind", "Nur dann eine Quelle angeben, wenn der Text länger als eine Seite ist", "Den Text leicht umformulieren, dann ist keine Quelle nötig")
    ],
    k_present: [
      Q(1, "Wie beginnt man eine Präsentation am besten?", "Mit einem klaren Einstieg und einem Überblick über den Ablauf", "Mit einer Entschuldigung für mögliche Fehler in den Folien", "Direkt mit den technischen Details", "Mit dem Vorlesen aller Folien"),
      Q(2, "Was macht konstruktives Feedback aus?", "Konkret, auf Verhalten bezogen und mit Verbesserungsvorschlag", "Allgemein gehalten, damit sich niemand angegriffen fühlt", "Nur auf Fehler bezogen, damit es kurz bleibt", "Vor der ganzen Gruppe, damit alle davon lernen"),
      Q(3, "Was hilft in einer Konfliktsituation im Team?", "Ich-Botschaften und sachliche Argumente statt Vorwürfe", "Die eigene Position so lange wiederholen, bis andere nachgeben", "Den Konflikt ignorieren, bis er sich von selbst löst", "Andere Teammitglieder auf die eigene Seite ziehen"),
      Q(4, "Was ist die Pyramidenstruktur (Minto-Prinzip) in einer Präsentation?", "Mit der Kernaussage beginnen und sie dann mit Argumenten stützen", "Mit Details beginnen und die Aussage erst am Ende nennen", "Jede Folie enthält genau drei Aufzählungspunkte", "Die Präsentation wird von unten nach oben gelesen"),
      Q(4, "Wie reagierst du auf ein Gegenargument, das du nicht widerlegen kannst?", "Den Punkt anerkennen und prüfen, was er für deinen Vorschlag bedeutet", "Das Argument einfach übergehen und beim eigenen Standpunkt bleiben", "Das Thema wechseln, damit niemand es bemerkt", "Die Person persönlich auf frühere Fehler hinweisen")
    ],
    k_en1: [
      Q(1, "What does „to deploy“ mean in software development?", "To release software to a target environment", "To delete old versions of the code from Git", "To write the documentation", "To design the user interface"),
      Q(2, "What is a „bug“?", "An error in a program", "A new feature request", "A type of database", "A programming language"),
      Q(3, "Which phrase fits a polite business e-mail?", "„I would appreciate it if you could send me the file.“", "„Send me the file now, I really need it immediately.“", "„Where is the file?!“", "„File. Today. Thanks.“"),
      Q(4, "What does “to refactor” mean?", "To restructure code without changing its behaviour", "To add several new features to the existing code base", "To delete all the code that is no longer being used", "To translate source code into another programming language"),
      Q(4, "Which sentence is correct for a bug report?", "The app crashes when I click “Save” without entering a name.", "The app is crashing since I am clicking “Save” without a name.", "The app crash when I am click “Save” without enter a name.", "The app crashes if I will click “Save” without entering name.")
    ],
    k_en2: [
      Q(1, "What does „deprecated“ mean in API documentation?", "Still available, but should no longer be used", "Completely removed from the current library", "Newly added in the latest version", "Only available for paid customers"),
      Q(2, "A customer says: „The app crashes when I upload a file.“ What is a good first question?", "„Could you tell me which file type and size you used?“", "„Have you tried using a different app instead?“", "„Did you read the whole manual before uploading?“", "„Are you sure the app really crashed?“"),
      Q(3, "What is a „workaround“?", "A temporary solution that avoids a problem", "A permanent fix in the source code", "A meeting to discuss the project plan", "A report about the working hours"),
      Q(4, "What does “backward compatible” mean?", "A new version still works with things made for an older one", "A new version only works on older hardware and operating systems", "An old version can install the newest updates", "A program can be uninstalled without errors"),
      Q(4, "A customer writes: “Could you please elaborate on the issue?” What do they want?", "More details about the problem", "A quick fix for the problem", "A refund for the product", "A meeting with your manager")
    ],
    w_money: [
      Q(1, "Was ist die Arbeitnehmerveranlagung?", "Der jährliche Steuerausgleich beim Finanzamt", "Die monatliche Lohnabrechnung des Betriebs", "Ein Kredit für Lehrlinge", "Die Anmeldung zur Sozialversicherung"),
      Q(2, "Was ist auf der Lohnabrechnung der Unterschied zwischen brutto und netto?", "Netto ist der Betrag nach Abzug von Sozialversicherung und Steuer", "Brutto ist der Betrag, der nach allen Abzügen ausbezahlt wird", "Netto enthält zusätzlich das Urlaubsgeld", "Es gibt keinen Unterschied bei Lehrlingen"),
      Q(3, "Woran erkennst du eine Phishing-Nachricht der „Bank“?", "Aufforderung, über einen Link Zugangsdaten einzugeben", "Persönliche Anrede mit vollem Namen", "Hinweis auf neue Öffnungszeiten der nächsten Filiale", "Ein Kontoauszug im Online-Banking"),
      Q(4, "Was ist bei der Arbeitnehmerveranlagung als Werbungskosten absetzbar?", "Kosten einer beruflichen Fortbildung, z. B. einer IT-Zertifizierung", "Die monatlichen Kosten für das private Streaming-Abo zu Hause", "Die Miete der eigenen Wohnung samt den monatlichen Betriebskosten", "Kleidung, die man in der Arbeit und auch privat tragen kann"),
      Q(4, "Was beschreibt der effektive Jahreszinssatz eines Kredits?", "Die Gesamtkosten inkl. Spesen und Gebühren als jährlicher Prozentsatz", "Nur den reinen Zinssatz ohne Gebühren, den die Bank pro Jahr verlangt", "Die monatliche Rate in Prozent des Nettoeinkommens", "Den Zinssatz, den die Bank für Sparguthaben zahlt")
    ],
    w_society: [
      Q(1, "Wie prüft man, ob eine Nachricht im Internet stimmt?", "Quelle prüfen und mit anderen seriösen Quellen vergleichen", "Auf die Anzahl der Likes und geteilten Beiträge achten", "Der Nachricht glauben, wenn Freunde sie teilen", "Nur die Überschrift lesen"),
      Q(2, "Was bedeutet der Generationenvertrag?", "Die Erwerbstätigen finanzieren mit ihren Beiträgen die aktuellen Pensionen", "Jede Generation spart ausschließlich für die eigene spätere Pension", "Eltern müssen ihren Kindern ein Erbe hinterlassen", "Junge Menschen zahlen keine Sozialversicherung"),
      Q(3, "Was solltest du vor dem Posten eines Fotos von Kolleg*innen tun?", "Die abgebildeten Personen um Erlaubnis fragen", "Das Foto zuerst mit einem Filter bearbeiten", "Den Standort hinzufügen", "Das Foto zuerst privat speichern"),
      Q(4, "Was ist ein „Deepfake“?", "Ein mit KI manipuliertes Video oder Audio, das echt wirkt", "Ein besonders tief versteckter Beitrag in einem Forum", "Eine Falschmeldung, die nur in Printmedien erscheint", "Ein gefälschtes Profil mit einem echten Foto"),
      Q(4, "Was beschreibt eine „Filterblase“?", "Algorithmen zeigen vor allem Inhalte, die zur eigenen Meinung passen", "Ein Werbeblocker filtert alle politischen Inhalte aus dem Feed", "Eine Plattform löscht automatisch alle Beiträge mit Falschinfos", "Nutzer*innen sehen nur Beiträge von Personen in ihrer Nähe")
    ],
    w_contracts: [
      Q(1, "Wie lange beträgt die gesetzliche Gewährleistung bei beweglichen Sachen in Österreich?", "2 Jahre", "6 Monate", "1 Jahr", "5 Jahre"),
      Q(2, "Wo bekommst du Hilfe bei Problemen mit einem Kaufvertrag?", "Bei Konsumentenschutzstellen wie AK oder VKI", "Beim Finanzamt", "Bei der Wirtschaftskammer als Händlervertretung", "Bei der Polizei"),
      Q(3, "Was ist eine Haftpflichtversicherung?", "Sie zahlt, wenn du anderen einen Schaden zufügst", "Sie zahlt Schäden an deinem eigenen Handy", "Sie zahlt bei Krankheit dein Gehalt weiter", "Sie ersetzt eine Kfz-Zulassung"),
      Q(4, "Wie lange hast du bei einem Online-Kauf in Österreich grundsätzlich ein Rücktrittsrecht?", "14 Tage", "7 Tage", "30 Tage", "2 Jahre"),
      Q(4, "Was gilt bei der Gewährleistung in den ersten 12 Monaten nach Übergabe (VGG, seit 2022)?", "Es wird vermutet, dass der Mangel schon bei Übergabe vorlag", "Die Käuferin muss beweisen, dass der Mangel bei Übergabe da war", "Gewährleistung gilt nur, wenn eine Garantie vereinbart wurde", "Mängel müssen innerhalb von 14 Tagen gemeldet werden")
    ],
    w_business: [
      Q(1, "Was ist ein Businessplan?", "Ein schriftliches Konzept für Gründung und Finanzierung", "Ein Organigramm mit allen Mitarbeiter*innen", "Ein Zeitplan für ein Softwareprojekt mit Meilensteinen", "Eine Liste aller Kund*innen des Betriebs"),
      Q(2, "Was gehört in eine Preiskalkulation für Softwareentwicklung?", "Personalkosten, Gemeinkosten und Gewinnaufschlag", "Nur die Kosten für Lizenzen der Entwicklungstools", "Ausschließlich der Wunschpreis der Kund*innen", "Nur die Anzahl der geschriebenen Codezeilen"),
      Q(3, "Was zeigt die Bilanz eines Unternehmens?", "Vermögen und Kapital zu einem Stichtag", "Alle Einnahmen und Ausgaben eines Monats", "Die Arbeitszeiten der Mitarbeiter*innen", "Den Marktanteil im Vergleich zur Konkurrenz"),
      Q(4, "Was unterscheidet Gewinn von Cashflow?", "Gewinn ist ein Rechenergebnis, Cashflow der tatsächliche Geldfluss", "Beide Begriffe bezeichnen in der Buchhaltung genau dasselbe", "Cashflow ist einfach der Gewinn nach Abzug aller Steuern", "Gewinn entsteht ausschließlich bei Zahlungen in bar"),
      Q(4, "Wie berechnet man den Deckungsbeitrag?", "Umsatz minus variable Kosten", "Umsatz minus alle Kosten", "Fixkosten plus variable Kosten", "Gewinn plus Steuern")
    ],
    w_democracy: [
      Q(1, "Wie viele Bundesländer hat Österreich?", "9", "8", "10", "7"),
      Q(2, "Was bedeutet Gewaltenteilung?", "Gesetzgebung, Verwaltung und Rechtsprechung sind getrennt", "Polizei und Bundesheer teilen sich die Aufgaben der Sicherheit", "Bund und Länder teilen sich die Steuern", "Parteien teilen sich die Regierungsämter"),
      Q(3, "Welche EU-Institution wird direkt von den Bürger*innen gewählt?", "Das Europäische Parlament", "Die Europäische Kommission", "Der Rat der Europäischen Union", "Der Europäische Gerichtshof"),
      Q(4, "Wer bestellt in Österreich die Bundesregierung?", "Niemand wählt sie direkt: Der Bundespräsident ernennt sie", "Das Volk in einer eigenen, direkten Regierungswahl", "Der Bundesrat mit einer Zweidrittelmehrheit seiner Mitglieder", "Die neun Landeshauptleute gemeinsam in einer Sitzung"),
      Q(4, "Was ist ein Volksbegehren in Österreich?", "Ein Antrag, den der Nationalrat ab 100.000 Unterschriften behandeln muss", "Eine verbindliche Abstimmung der Bevölkerung über ein Gesetz", "Eine Befragung der Bevölkerung durch ein Meinungsforschungsinstitut", "Eine Wahl, bei der neue Parteien gegründet werden")
    ],
    w_startup: [
      Q(1, "Was ist ein Pitch?", "Eine kurze, überzeugende Präsentation einer Geschäftsidee", "Ein ausführlicher Vertrag mit Investorinnen und Investoren", "Eine Marktanalyse über mehrere Jahre", "Ein Antrag auf Gewerbeberechtigung"),
      Q(2, "Wozu dient ein Minimum Viable Product (MVP)?", "Mit minimalem Aufwand testen, ob eine Idee bei Kund*innen ankommt", "Ein fertiges Produkt mit allen geplanten Funktionen ausliefern", "Die Kosten eines Projekts möglichst hoch ansetzen", "Ein Produkt vor Kund*innen geheim halten"),
      Q(3, "Welche Kreativitätstechnik sammelt zunächst möglichst viele Ideen ohne Bewertung?", "Brainstorming", "SWOT-Analyse", "Nutzwertanalyse", "ABC-Analyse"),
      Q(4, "Was beschreibt ein Business Model Canvas?", "Ein Geschäftsmodell auf einer Seite in neun Bausteinen", "Den vollständigen Finanzplan des Unternehmens für fünf Jahre", "Die Gestaltung des Logos und der Marke", "Den Gesellschaftsvertrag einer GmbH"),
      Q(4, "Was ist ein „Pivot“ bei einem Start-up?", "Eine grundlegende Änderung der Strategie aufgrund von Erkenntnissen", "Die erste große Finanzierungsrunde mit externen Investor*innen", "Der Zeitpunkt, an dem das Start-up Gewinn macht", "Die Gründung einer zweiten Firma im Ausland")
    ],
    w_economy: [
      Q(1, "Was beschreibt Inflation?", "Einen allgemeinen Anstieg der Preise", "Einen Rückgang der Arbeitslosigkeit", "Eine Erhöhung der Löhne um einen fixen Betrag", "Den Wert einer Währung im Ausland"),
      Q(2, "Welche Freiheit gehört zu den Grundfreiheiten des EU-Binnenmarkts?", "Personenfreizügigkeit", "Freiheit der Berufswahl", "Pressefreiheit", "Religionsfreiheit"),
      Q(3, "Wie wirkt eine Leitzinserhöhung der EZB typischerweise?", "Kredite werden teurer, die Inflation soll sinken", "Kredite werden billiger, die Wirtschaft wächst sofort", "Löhne steigen automatisch an", "Die Steuern werden gesenkt"),
      Q(4, "Was misst das Bruttoinlandsprodukt (BIP)?", "Den Wert aller in einem Jahr im Land erzeugten Güter und Leistungen", "Das gesamte private Vermögen aller Bürger*innen eines Landes", "Die Summe aller Steuereinnahmen des Staates", "Den Wert aller Exporte eines Landes"),
      Q(4, "Was passiert typischerweise mit Krediten, wenn die EZB die Leitzinsen senkt?", "Sie werden günstiger, was Investitionen und Konsum anregen soll", "Sie werden teurer, um die Inflation möglichst schnell zu senken", "Sie werden nur noch an Unternehmen vergeben", "Sie bleiben gleich, weil Banken unabhängig sind")
    ]
  };
})();
