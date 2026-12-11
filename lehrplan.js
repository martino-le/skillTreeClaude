/*
 * Lehrplan-Katalog – wörtliche Auszüge aus den drei Dokumenten im Ordner lehrplaene/.
 * Anforderungen in skills.js verweisen mit dem Feld „lp“ (eine ID oder eine Liste) auf diese Einträge;
 * in der App zeigt der Chip „📘 ID“ den Originaltext.
 *
 *   AO  – Ausbildungsdokumentation Applikationsentwicklung – Coding (Berufsbild-Positionen des Lehrbetriebs)
 *   RLP – Rahmenlehrplan für den Lehrberuf Applikationsentwicklung – Coding (Berufsschule, Anlage 205)
 *   LLP – Wiener Übergangs-Landeslehrplan Applikationsentwicklung – Coding (ab SJ 2018/19, mit Aufteilung auf Klassen)
 *
 * Felder: id, doc, subject (Unterrichtsgegenstand bzw. Pos. im Berufsbild), area (Kompetenzbereich/Abschnitt),
 *         klasse (Schulstufe laut Wiener LLP, falls angegeben), text (wörtlich; Trennstriche und
 *         Zeilenumbrüche aus dem PDF entfernt).
 * Prüfen mit: node tools/check-sources.js   (mit „pdftotext“ im PATH werden die Texte auch gegen die PDFs geprüft)
 *
 * Bewusst NICHT aufgenommen:
 *   - Berufsbild-Positionen, die LehrstoffLehrjahre.docx schon abdeckt (u. a. 1.6, 2.2, 5.2, 5.3, 5.5–5.14,
 *     5.17, 5.18, 6.1, 6.2, 6.4, 6.6, 7.1–7.6, 8.2) und gleichlautende Berufsschul-Inhalte dazu
 *     (z. B. „Programmiersprachen nennen und klassifizieren“).
 *   - Religion, Bewegung und Sport, Lebende Fremdsprache, Freigegenstand Deutsch, Angewandte Informatik
 *     (Office-Grundlagen), Demokratiewerkstatt, Soziale und personale Kompetenz (durch Berufsbild 4.1–4.6
 *     abgedeckt) und Förderunterricht.
 *   - Die Niveaus A1 der berufsbezogenen Fremdsprache (Einstieg; der Skilltree setzt bei A2 an).
 */
window.LEHRPLAN = {
  docs: {
    AO: { short: "Berufsbild (Ausbildungsdokumentation)", file: "lehrplaene/dokumentation-applikationsentwicklung-coding.pdf" },
    RLP: { short: "Rahmenlehrplan Berufsschule", file: "lehrplaene/Applikationsentwicklung-Coding.pdf" },
    LLP: { short: "Wiener Landeslehrplan", file: "lehrplaene/LLP-Applikationsentwicklung-ab-SJ-2018_19.pdf" }
  },
  items: [
    /* ── Berufsbild (Lehrbetrieb) ─────────────────────────────── */
    { id: "AO-1.1", doc: "AO", subject: "Pos. 1.1", area: "Lehrbetrieb", text: "Kenntnis der Betriebs- und Rechtsform des Lehrbetriebes" },
    { id: "AO-1.2", doc: "AO", subject: "Pos. 1.2", area: "Lehrbetrieb", text: "Kenntnis des organisatorischen Aufbaus und der Aufgaben und Zuständigkeiten der einzelnen Betriebsbereiche" },
    { id: "AO-1.3", doc: "AO", subject: "Pos. 1.3", area: "Lehrbetrieb", text: "Einführung in die Aufgaben, die Branchenstellung und das Angebot des Lehrbetriebes" },
    { id: "AO-1.3b", doc: "AO", subject: "Pos. 1.3", area: "Lehrbetrieb", text: "Kenntnis der Marktposition und des Kund*innenkreises des Lehrbetriebes" },
    { id: "AO-1.4", doc: "AO", subject: "Pos. 1.4", area: "Lehrbetrieb", text: "Ergonomisches Gestalten des Arbeitsplatzes" },
    { id: "AO-1.5", doc: "AO", subject: "Pos. 1.5", area: "Lehrbetrieb", text: "Verantwortungsbewusstes Umgehen mit sozialen Netzwerken und neuen digitalen Medien" },
    { id: "AO-1.7", doc: "AO", subject: "Pos. 1.7", area: "Lehrbetrieb", text: "Kenntnis über Inhalt und Ziel der Ausbildung sowie über wesentliche einschlägige Weiterbildungsmöglichkeiten" },
    { id: "AO-1.8", doc: "AO", subject: "Pos. 1.8", area: "Lehrbetrieb", text: "Grundkenntnisse der betrieblichen Maßnahmen zum sinnvollen Energieeinsatz im berufsrelevanten Arbeitsbereich; Grundkenntnisse der im berufsrelevanten Arbeitsbereich anfallenden Reststoffe und über deren Trennung, Verwertung sowie über die Entsorgung des Abfalls" },
    { id: "AO-1.9", doc: "AO", subject: "Pos. 1.9", area: "Lehrbetrieb", text: "Kenntnis der einschlägigen Sicherheitsvorschriften und Normen sowie der einschlägigen Vorschriften zum Schutz des Lebens und der Gesundheit" },
    { id: "AO-1.10", doc: "AO", subject: "Pos. 1.10", area: "Lehrbetrieb", text: "Kenntnis der Erstversorgung bei betriebsspezifischen Arbeitsunfällen" },
    { id: "AO-1.11", doc: "AO", subject: "Pos. 1.11", area: "Lehrbetrieb", text: "Kenntnis der sich aus dem Lehrvertrag ergebenden Verpflichtungen (§§ 9 und 10 BAG)" },
    { id: "AO-1.12", doc: "AO", subject: "Pos. 1.12", area: "Lehrbetrieb", text: "Grundkenntnisse von arbeitsrechtlichen Gesetzen, insbesondere dem KJBG (samt KJBG-VO), dem ASchG und dem GlBG" },
    { id: "AO-2.1", doc: "AO", subject: "Pos. 2.1", area: "Lehrbetrieb", text: "Kenntnis der berufsspezifischen kaufmännischen Grundlagen (z.B. Kalkulation, Anbot, Lieferung, Rechnung, verkaufsbezogene rechtliche Bestimmungen) einschließlich des Zahlungsverkehrs" },
    { id: "AO-2.3", doc: "AO", subject: "Pos. 2.3", area: "Lehrbetrieb", text: "Kenntnis über Verhalten bei Reklamationen, Bearbeiten von Reklamationsfällen" },
    { id: "AO-3.1", doc: "AO", subject: "Pos. 3.1", area: "IT-Basics", text: "Anwenden englischer Fachausdrücke" },
    { id: "AO-3.2", doc: "AO", subject: "Pos. 3.2", area: "IT-Basics", text: "Lesen und Anwenden technischer Unterlagen auch in englischer Sprache" },
    { id: "AO-3.3", doc: "AO", subject: "Pos. 3.3", area: "IT-Basics", text: "Kenntnis der berufsspezifischen rechtlichen Grundlagen (z.B. Datenschutz, Lizenzen, Normen, Gewährleistung, Garantie, Schadenersatz, Urheberrecht, E-Commerce-Recht)" },
    { id: "AO-3.4", doc: "AO", subject: "Pos. 3.4", area: "IT-Basics", text: "Kenntnis des Hard- und Software-Produktmarktes sowie der Kompatibilität der Produkte untereinander" },
    { id: "AO-3.5", doc: "AO", subject: "Pos. 3.5", area: "IT-Basics", text: "Informieren über neue Produkttrends durch Recherchen (z.B. Internet, Fachliteratur, Messebesuche)" },
    { id: "AO-3.7", doc: "AO", subject: "Pos. 3.7", area: "IT-Basics", text: "Kenntnis der Funktionsweise, Möglichkeiten (z.B. Hosting-Lösungen), Vorteile und Risiken von Cloud-Lösungen sowie der Voraussetzungen zu deren Nutzung" },
    { id: "AO-4.1", doc: "AO", subject: "Pos. 4.1", area: "Lehrbetrieb", text: "Methodenkompetenz, z.B. Lösungsstrategien entwickeln, Informationen selbstständig beschaffen, auswählen und strukturieren, Entscheidungen treffen" },
    { id: "AO-4.2", doc: "AO", subject: "Pos. 4.2", area: "Lehrbetrieb", text: "Soziale Kompetenz, z.B. in Teams arbeiten, Mitarbeiter*innen führen" },
    { id: "AO-4.3", doc: "AO", subject: "Pos. 4.3", area: "Lehrbetrieb", text: "Personale Kompetenz, z.B. Selbstvertrauen und Selbstbewusstsein, Bereitschaft zur Weiterbildung, Bedürfnisse und Interessen artikulieren" },
    { id: "AO-4.4", doc: "AO", subject: "Pos. 4.4", area: "Lehrbetrieb", text: "Kommunikative Kompetenz, z.B. mit Kunden*innen, Vorgesetzten, Kollegen*innen und anderen Personengruppen zielgruppengerecht kommunizieren; Englisch auf branchen- und betriebsüblichem Niveau zum Bestreiten von Alltags- und Fachgesprächen beherrschen" },
    { id: "AO-4.5", doc: "AO", subject: "Pos. 4.5", area: "Lehrbetrieb", text: "Arbeitsgrundsätze, z.B. Sorgfalt, Zuverlässigkeit, Verantwortungsbewusstsein, Pünktlichkeit etc." },
    { id: "AO-4.6", doc: "AO", subject: "Pos. 4.6", area: "Lehrbetrieb", text: "Kund*innenorientierung: Im Zentrum aller Tätigkeiten im Betrieb hat die Orientierung an den Bedürfnissen der Kund*innen unter Berücksichtigung der Sicherheit zu stehen" },
    { id: "AO-5.1", doc: "AO", subject: "Pos. 5.1", area: "IT-Basics", text: "Kenntnis des prinzipiellen Aufbaus und der Arbeitsweise von Computersystemen" },
    { id: "AO-5.4", doc: "AO", subject: "Pos. 5.4", area: "Applikationsentwicklung", text: "Definieren der Ziele und Erarbeiten der Systemanforderungen (unter Berücksichtigung unterschiedlicher Endgeräte, Benutzer*innenfreundlichkeit, Barrierefreiheit, Nutzen, Kosten, möglicher Probleme) der Kund*innen inklusive geeigneter Abnahmekriterien" },
    { id: "AO-5.15", doc: "AO", subject: "Pos. 5.15", area: "User Experience", text: "Kenntnis des Erstellens von technischen Dokumentationen und Hilfestellungen für Benutzer*innen (z.B. FAQ, Handbücher, kontextsensitive Hilfe) und deren Anforderungen (kurz, prägnant, verständlich) für Applikationen" },
    { id: "AO-5.16", doc: "AO", subject: "Pos. 5.16", area: "User Experience", text: "Erstellen von technischen Dokumentationen und Hilfestellungen für Benutzer*innen" },
    { id: "AO-6.3", doc: "AO", subject: "Pos. 6.3", area: "Applikationsentwicklung", text: "Kenntnis der Abläufe und Prozessschritte (Auswählen des Datenbankmanagementsystems, Erstellen des physischen Modells, Performance- und Stresstests, Datensicherheit, Datenschutz, Datenverschlüsselung – Kryptografie, Datenmigration) zum Umsetzen von Datenmodellen in eine Datenbank" },
    { id: "AO-6.5", doc: "AO", subject: "Pos. 6.5", area: "Applikationsentwicklung", text: "Kenntnis der Abläufe und Prozessschritte (Zugriffschnittstelle, Zugriffstechnologie, Transaktionskonzept, Programmierung, Testreihen, Benutzer*innenabnahmetest, Ergebnisprüfung) zum Entwickeln von Zugriffen auf eine Datenbank mit geeigneten Abfragesprachen" },
    { id: "AO-7.7", doc: "AO", subject: "Pos. 7.7", area: "Projektmanagement", text: "Mitarbeiten an Projekten (Erstellen der eigenen Zeit- und Ressourcenplanung, Übernehmen von Teilaufträgen, Präsentieren von Lösungen, Abgleichen des Projektstandes mit anderen Teammitgliedern, Erstellen von Teilprojektberichten)" },
    { id: "AO-7.8", doc: "AO", subject: "Pos. 7.8", area: "Projektmanagement", text: "Durchführen von Projekten (Erstellen der Zeit- und Ressourcenplanung, Erteilen von Teilaufträgen, Präsentieren von Lösungen, Abgleichen des Projektstandes mit anderen Teammitgliedern, Erstellen von Projektberichten)" },
    { id: "AO-8.1", doc: "AO", subject: "Pos. 8.1", area: "Lehrbetrieb", text: "Kenntnis des kund*innengerechten Verhaltens und der kund*innengerechten Kommunikation inkl. des Ablaufes und der Gestaltung des Beratungsgespräches" },

    /* ── Politische Bildung ─────────────────────────────────── */
    { id: "PB-1", doc: "RLP", subject: "Politische Bildung", area: "Lernen und Arbeiten", klasse: [1], text: "die für sie geltenden schul-, arbeits- und sozialrechtlichen Bestimmungen des dualen Ausbildungssystems recherchieren und deren Umsetzung beschreiben" },
    { id: "PB-2", doc: "RLP", subject: "Politische Bildung", area: "Lernen und Arbeiten", klasse: [1], text: "kennen die Mitbestimmungs- und Mitgestaltungsmöglichkeiten in Interessenvertretungen und können diese zur Artikulation ihrer Standpunkte und Interessen nutzen" },
    { id: "PB-3", doc: "RLP", subject: "Politische Bildung", area: "Lernen und Arbeiten", klasse: [1], text: "können sich persönliche und berufliche Ziele setzen, bereits erworbene Fähigkeiten und Fertigkeiten reflektieren sowie darauf aufbauend Fort- und Weiterbildungsangebote recherchieren und darstellen" },
    { id: "PB-4", doc: "RLP", subject: "Politische Bildung", area: "Leben in der Gesellschaft", klasse: [1], text: "Diskriminierungen erkennen, Vorurteile reflektieren und persönliche Strategien zur Vermeidung von diesen entwickeln" },
    { id: "PB-5", doc: "RLP", subject: "Politische Bildung", area: "Leben in der Gesellschaft", klasse: [1], text: "Inhalt und Wirkung von Medien kritisch analysieren, den Wahrheitsgehalt bewerten und Maßnahmen zum verantwortungsvollen Umgang mit Informationen darlegen" },
    { id: "PB-6", doc: "RLP", subject: "Politische Bildung", area: "Leben in der Gesellschaft", klasse: [1], text: "den Generationenvertrag erklären und die Auswirkungen auf die eigene Person sowie die Gesellschaft darlegen" },
    { id: "PB-7", doc: "RLP", subject: "Politische Bildung", area: "Mitgestalten in der Gesellschaft", klasse: [3], text: "kennen zentrale Kriterien von Demokratie und können diese im Vergleich zu anderen Regierungsformen darstellen" },
    { id: "PB-8", doc: "RLP", subject: "Politische Bildung", area: "Mitgestalten in der Gesellschaft", klasse: [3], text: "kennen die Bedeutung der Grund- und Menschenrechte, können deren Inhalte interpretieren sowie daraus Konsequenzen für das persönliche Verhalten ableiten und beschreiben" },
    { id: "PB-9", doc: "RLP", subject: "Politische Bildung", area: "Mitgestalten in der Gesellschaft", klasse: [3], text: "können politische Strukturen und Prozesse in Österreich und der EU darlegen sowie Möglichkeiten der aktiven Teilnahme aufzeigen" },
    { id: "PB-10", doc: "RLP", subject: "Politische Bildung", area: "Mitgestalten in der Gesellschaft", klasse: [3], text: "können Leistungen der öffentlichen Hand recherchieren, deren Bedeutung für das Gemeinwohl präsentieren sowie daraus die Notwendigkeit der eigenen Beiträge ableiten und begründen" },

    /* ── Deutsch und Kommunikation ──────────────────────────── */
    { id: "DK-1", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Zuhören", klasse: [1, 4], text: "aktiv zuhören, verbale und nonverbale Signale deuten, unterschiedliche Kommunikationsebenen wahrnehmen und sich in die Gedanken- und Gefühlswelt anderer hineinversetzen sowie situationsadäquate Reaktionen ableiten" },
    { id: "DK-2", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "können mögliche Ursachen für Missverständnisse aufzeigen, diese in Gesprächen erkennen und vermeiden sowie durch Nachfragen klären" },
    { id: "DK-3", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "können Strategien für verschiedene Gesprächsformen beschreiben und umsetzen, in Konfliktsituationen sprachlich angemessen kommunizieren und fachlich argumentieren sowie kooperativ und wertschätzend agieren" },
    { id: "DK-4", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "können eigene Umgangsformen reflektieren, geeignete Umgangsformen für berufliche, gesellschaftliche und kulturelle Anlässe erarbeiten sowie diese in unterschiedlichen Kommunikationssituationen einsetzen" },
    { id: "DK-5", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "können berufsspezifische Inhalte unter Verwendung der Fachsprache erklären sowie Fachgespräche zielgruppen- und situationsadäquat führen" },
    { id: "DK-6", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "kennen unterschiedliche Präsentationstechniken und können allgemeine und berufsspezifische Inhalte strukturieren, zielgruppenspezifisch formulieren und präsentieren" },
    { id: "DK-7", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Sprechen", klasse: [1, 4], text: "können sich in ein Team einbringen, konstruktives Feedback geben sowie mit Feedback umgehen" },
    { id: "DK-8", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Lesen", klasse: [1, 4], text: "Fach- und Sachtexten Informationen zielgerichtet entnehmen und Lösungskonzepte für berufliche Problemstellungen entwickeln" },
    { id: "DK-9", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Lesen", klasse: [1, 4], text: "unbekannte Wörter aus dem Kontext erschließen und sowohl ihren allgemeinen Wortschatz als auch ihren Fachwortschatz erweitern und festigen" },
    { id: "DK-10", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Schreiben", klasse: [1, 4], text: "in beruflichen und außerberuflichen Situationen Informationen notieren, gliedern und zielgruppenspezifisch aufbereiten" },
    { id: "DK-11", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Schreiben", klasse: [1, 4], text: "situationsadäquat, zielgruppenorientiert sowie sprachsensibel formulieren, Texte strukturieren, allgemeine und berufsbezogene Texte sowohl sachlich, formal als auch sprachlich richtig verfassen und geeignete Medien zu deren Verbreitung auswählen" },
    { id: "DK-12", doc: "RLP", subject: "Deutsch und Kommunikation", area: "Schreiben", klasse: [1, 4], text: "Texte inhaltlich und sprachlich überarbeiten" },

    /* ── Berufsbezogene Fremdsprache (Englisch) ─────────────── */
    { id: "BF-1", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Hören A2", klasse: [1, 4], text: "einzelne Sätze und häufig verwendete Fachbegriffe im Zusammenhang mit Computer-Systemen, Datenbanken und der Programmiertechnik verstehen" },
    { id: "BF-2", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Sprechen A2", klasse: [1, 4], text: "einzelne Sätze und häufig verwendete Fachbegriffe im Zusammenhang mit Computer-Systemen, Datenbanken und der Programmiertechnik verwenden und Informationen zu diesen Themenbereichen auf einfachem und direktem Weg austauschen" },
    { id: "BF-3", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Schreiben A2", klasse: [1, 4], text: "kurze einfache Notizen, Mitteilungen und Mails schreiben" },
    { id: "BF-4", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Schreiben A2", klasse: [1, 4], text: "einen Lebenslauf und Bewerbungen schreiben" },
    { id: "BF-5", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Lesen B1", klasse: [1, 4], text: "berufsbezogenen Fach- und Sachtexten, in denen sehr gebräuchliche Fachsprache zur Anwendung kommt, Informationen entnehmen und Handlungen daraus ableiten" },
    { id: "BF-6", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Sprechen B1", klasse: [1, 4], text: "sich einfach und zusammenhängend zu Computer-Systemen, Datenbanken und der Programmiertechnik in normalem Sprechtempo äußern" },
    { id: "BF-7", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Sprechen B1", klasse: [1, 4], text: "initiativ an Kundinnen- und Kundengesprächen teilnehmen" },
    { id: "BF-8", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Schreiben B1", klasse: [1, 4], text: "einfache berufsspezifische und persönliche Korrespondenz schreiben" },
    { id: "BF-9", doc: "RLP", subject: "Berufsbezogene Fremdsprache", area: "Hören B1", klasse: [1, 4], text: "sofern klare Standardsprache zur Anwendung kommt, Hörtexten und Dialogen, die sich mit Computer-Systemen, Datenbanken und der Programmiertechnik befassen, Hauptpunkte entnehmen" },

    /* ── Angewandte Wirtschaftslehre ────────────────────────── */
    { id: "AW-1", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Wirtschaftliches Denken und Handeln", klasse: [1, 4], text: "ihre Lohn- bzw. Gehaltsabrechnung rechtlich und rechnerisch kontrollieren sowie bei Abweichungen geeignete Maßnahmen setzen" },
    { id: "AW-2", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Wirtschaftliches Denken und Handeln", klasse: [1, 4], text: "die Arbeitnehmerveranlagung online durchführen" },
    { id: "AW-3", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Wirtschaftliches Denken und Handeln", klasse: [1, 4], text: "Einnahmen und Ausgaben aufzeichnen, das eigene Konsumverhalten reflektieren sowie finanzielle Entscheidungen treffen und begründen" },
    { id: "AW-4", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Wirtschaftliches Denken und Handeln", klasse: [1, 4], text: "Bankdienstleistungen im nationalen und internationalen Zahlungsverkehr unter Berücksichtigung der Konditionen und der Datensicherheit nutzen" },
    { id: "AW-5", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Wirtschaftliches Denken und Handeln", klasse: [1, 4], text: "Spar- und Finanzierungsformen recherchieren, vergleichen und unter Berücksichtigung ihrer Möglichkeiten auswählen und begründen" },
    { id: "AW-6", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Dokumente verwalten und Verträge abschließen", klasse: [1, 3], text: "Preise, Tarife und Konditionen für Anschaffungen vergleichen und das Preis-Leistungsverhältnis beurteilen" },
    { id: "AW-7", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Dokumente verwalten und Verträge abschließen", klasse: [1, 3], text: "Verträge unter Berücksichtigung der rechtlichen Grundlagen abschließen, die daraus resultierenden Konsequenzen abschätzen sowie die notwendige mündliche und schriftliche Kommunikation abwickeln" },
    { id: "AW-8", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Dokumente verwalten und Verträge abschließen", klasse: [1, 3], text: "bei vertraglichen Unregelmäßigkeiten angemessen agieren, Konsumentenschutzeinrichtungen nutzen und ihre Handlungsweise argumentieren" },
    { id: "AW-9", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Dokumente verwalten und Verträge abschließen", klasse: [1, 3], text: "ihren Versicherungsbedarf abschätzen, das Kosten-Nutzenverhältnis beurteilen, ihre Versicherungsabschlüsse begründen sowie eine Schadensmeldung durchführen" },
    { id: "AW-10", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Unternehmerisches Denken und Handeln", klasse: [3, 4], text: "die erforderlichen Schritte für eine Unternehmensgründung aufzeigen und die Umsetzung im Rahmen eines Projektes präsentieren" },
    { id: "AW-11", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Unternehmerisches Denken und Handeln", klasse: [3, 4], text: "anhand konkreter Belege betriebliche Abläufe erkennen, beurteilen und für die weitere buchhalterische Bearbeitung vorbereiten" },
    { id: "AW-12", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Unternehmerisches Denken und Handeln", klasse: [3, 4], text: "einen branchenspezifischen Jahresabschluss lesen und daraus Schlüsse ziehen" },
    { id: "AW-13", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Unternehmerisches Denken und Handeln", klasse: [3, 4], text: "eine branchenspezifische Preiskalkulation erstellen und argumentieren" },
    { id: "AW-14", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Volkswirtschaftliches Denken und Handeln", klasse: [4], text: "volkswirtschaftliche Auswirkungen ihres Konsumverhaltens analysieren und darstellen" },
    { id: "AW-15", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Volkswirtschaftliches Denken und Handeln", klasse: [4], text: "anhand von Medienberichten grundlegende Mechanismen der Volkswirtschaft und Wirtschaftspolitik erklären" },
    { id: "AW-16", doc: "RLP", subject: "Angewandte Wirtschaftslehre", area: "Volkswirtschaftliches Denken und Handeln", klasse: [4], text: "Möglichkeiten, die der europäische Wirtschaftsraum und der europäische Arbeitsmarkt bieten, recherchieren und aufzeigen" },

    /* ── Datentechnik und Systemmanagement ──────────────────── */
    { id: "DSM-1", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [1], text: "kennen berufsspezifische Sicherheitsvorschriften sowie berufseinschlägige Umwelt- und Qualitätsstandards und können die Unfallgefahren im beruflichen Alltag analysieren" },
    { id: "DSM-2", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [1], text: "kennen die ergonomisch richtige Haltung bei der Ausführung berufsspezifischer Arbeiten und können diese beschreiben" },
    { id: "DSM-3", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [1], text: "können Geräteverbindungen nach Einsatzgebieten unterscheiden" },
    { id: "DSM-4", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [2], text: "können Virtualisierungskonzepte erklären sowie die Vor- und Nachteile der Virtualisierung beschreiben" },
    { id: "DSM-5", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [1, 2], text: "können den prinzipiellen Aufbau aktueller Computer-Systeme beschreiben" },
    { id: "DSM-6", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [1], text: "können die umwelt- und fachgerechte Entsorgung von Hardware und Verbrauchsmaterialien beschreiben" },
    { id: "DSM-7", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Netzwerke und Infrastruktur", klasse: [3], text: "können aktuelle Client- und Serversysteme anwendungsspezifisch auswählen sowie die Auswahl argumentieren" },
    { id: "DSM-8", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Datenbankentwicklung und Datensicherheit", klasse: [2], text: "kennen Grundzüge des Urheberrechts und Datenschutzes und können urheber- und datenschutzrechtliche Bestimmungen in geeigneten Quellen recherchieren sowie Konsequenzen für ihre beruflichen Tätigkeiten ableiten und präsentieren" },
    { id: "DSM-9", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Programmiertechnik", klasse: [1], text: "können Daten in unterschiedlichen Datenformaten erkennen und entsprechenden Applikationen zuordnen" },
    { id: "DSM-10", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Programmiertechnik", klasse: [2], text: "kennen Kriterien der Softwareergonomie und können diese erklären" },
    { id: "DSM-11", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Programmiertechnik", klasse: [2], text: "kennen Anforderungen an eine nachhaltige Softwareentwicklung und können diese beschreiben" },
    { id: "DSM-12", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Projektmanagement", klasse: [3, 4], text: "eine agile Methode des Projektmanagements beschreiben und Unterschiede zum klassischen Projektmanagement aufzeigen" },
    { id: "DSM-13", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Projektmanagement", klasse: [3, 4], text: "eine Projektidee entwickeln, die Projektziele formulieren sowie die zur Projektrealisierung erforderlichen Schritte aufzeigen" },
    { id: "DSM-14", doc: "RLP", subject: "Datentechnik und Systemmanagement", area: "Projektmanagement", klasse: [3, 4], text: "ein Projektteam unter Berücksichtigung der Sozialformen des Arbeitsprozesses zusammenstellen, Teilaufgaben für ein Projekt festlegen und argumentieren sowie diese auf die einzelnen Projektmitglieder verteilen" },

    /* ── Angewandte Mathematik (Pflichtgegenstand) ──────────── */
    { id: "AM-1", doc: "RLP", subject: "Angewandte Mathematik", area: "Netzwerke und Infrastruktur", klasse: [1], text: "Dateigrößen und Datenkapazitäten berechnen sowie die Ergebnisse auf Plausibilität überprüfen" },
    { id: "AM-2", doc: "RLP", subject: "Angewandte Mathematik", area: "Netzwerke und Infrastruktur", klasse: [2], text: "den Datendurchsatz verschiedener Übertragungsmedien berechnen und bewerten" },
    { id: "AM-3", doc: "RLP", subject: "Angewandte Mathematik", area: "Netzwerke und Infrastruktur", klasse: [2, 4], text: "berufsspezifische Zusammenhänge mit Hilfe von Variablen, Termen und Formeln beschreiben, Terme vereinfachen sowie Formeln und Gleichungen nach vorgegebenen Größen umformen" },
    { id: "AM-4", doc: "RLP", subject: "Angewandte Mathematik", area: "Programmiertechnik", klasse: [1], text: "können Zahlensysteme anwenden und Umrechnungen zwischen diesen durchführen" },
    { id: "AM-5", doc: "RLP", subject: "Angewandte Mathematik", area: "Programmiertechnik", klasse: [1], text: "kennen Boolesche Verknüpfungen und können diese einsetzen sowie berufsrelevante Sachverhalte mit Hilfe der Aussagenlogik formulieren" },
    { id: "AM-6", doc: "RLP", subject: "Angewandte Mathematik", area: "Projektmanagement", klasse: [3, 4], text: "können projektspezifische Berechnungen durchführen" },

    /* ── Angewandte Mathematik (Freigegenstand) ─────────────── */
    { id: "AMF-1", doc: "RLP", subject: "Angewandte Mathematik (Freigegenstand)", area: "Zahlen und Maße", text: "Prozentangaben verstehen, berufsspezifische Berechnungen mit diesen durchführen sowie absolute Größen als Prozentwerte ausdrücken und Änderungsraten bestimmen" },
    { id: "AMF-2", doc: "RLP", subject: "Angewandte Mathematik (Freigegenstand)", area: "Algebra und Geometrie", text: "berufsspezifische Fragestellungen als lineare Gleichungssysteme darstellen und diese lösen" },
    { id: "AMF-3", doc: "RLP", subject: "Angewandte Mathematik (Freigegenstand)", area: "Funktionale Zusammenhänge", text: "Funktionsparameter interpretieren, anhand vorgegebener Daten ermitteln und die Funktionsgleichung zur Bestimmung unbekannter Funktionswerte nutzen" },
    { id: "AMF-4", doc: "RLP", subject: "Angewandte Mathematik (Freigegenstand)", area: "Stochastik", text: "kennen Verfahren der deskriptiven Statistik und können diese auf berufsspezifische Daten anwenden sowie die Ergebnisse interpretieren und präsentieren" },

    /* ── Informatik ─────────────────────────────────────────── */
    { id: "INF-1", doc: "RLP", subject: "Informatik", area: "Netzwerke und Infrastruktur", klasse: [1], text: "kennen Netzwerkgeräte und können deren Einsatzgebiete beschreiben" },
    { id: "INF-2", doc: "RLP", subject: "Informatik", area: "Netzwerke und Infrastruktur", klasse: [1], text: "können Netzwerkadressen nach Typen unterscheiden" },
    { id: "INF-3", doc: "RLP", subject: "Informatik", area: "Netzwerke und Infrastruktur", klasse: [1], text: "können aktuelle Anwendungsprotokolle unterscheiden und erläutern" },
    { id: "INF-4", doc: "RLP", subject: "Informatik", area: "Datenbankentwicklung und Datensicherheit", klasse: [1, 2], text: "können den Aufbau von Datenbankmodellen erklären und präsentieren" },
    { id: "INF-5", doc: "RLP", subject: "Informatik", area: "Datenbankentwicklung und Datensicherheit", klasse: [2, 4], text: "können die Syntax und Semantik einer Datenbankabfragesprache beschreiben" },
    { id: "INF-6", doc: "RLP", subject: "Informatik", area: "Datenbankentwicklung und Datensicherheit", klasse: [3, 4], text: "kennen Benutzer- und Zugriffsrechte sowie Rollen und können Aspekte der Datensicherheit erklären" },
    { id: "INF-7", doc: "RLP", subject: "Informatik", area: "Datenbankentwicklung und Datensicherheit", klasse: [3], text: "kennen Verschlüsselungsmethoden und können Unterschiede zwischen diesen beschreiben" },
    { id: "INF-8", doc: "RLP", subject: "Informatik", area: "Programmiertechnik", klasse: [1, 2], text: "können Algorithmen mit unterschiedlichen Modellierungssprachen darstellen und argumentieren" },
    { id: "INF-9", doc: "RLP", subject: "Informatik", area: "Programmiertechnik", klasse: [3, 4], text: "können Anforderungsanalysen und Konzepte für Programme und Benutzeroberflächen erstellen und dokumentieren" },
    { id: "INF-10", doc: "RLP", subject: "Informatik", area: "Programmiertechnik", klasse: [2, 4], text: "kennen Datenbankzugriffsmethoden und können diese einsatzbezogen auswählen" },
    { id: "INF-11", doc: "RLP", subject: "Informatik", area: "Programmiertechnik", klasse: [3, 4], text: "können Testarten und Testmethoden beschreiben sowie diese Anwendungsfällen und Entwicklungsstadien zuordnen" },

    /* ── IT-Labor ───────────────────────────────────────────── */
    { id: "ITL-1", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1], text: "berufsspezifische Sicherheitsvorschriften anwenden, Unfallgefahren im beruflichen Alltag analysieren sowie Maßnahmen zur Verhütung von Unfällen und erforderlichenfalls Erste-Hilfe Maßnahmen ergreifen" },
    { id: "ITL-2", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1], text: "bestehende Arbeitsplätze nach gesundheitlichen und ergonomischen Gesichtspunkten analysieren, Optimierungsmöglichkeiten vorschlagen sowie Arbeitsplätze fachgerecht einrichten" },
    { id: "ITL-3", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1], text: "Geräte nach Anleitung verbinden" },
    { id: "ITL-4", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1], text: "Virtualisierungskonzepte einsetzen" },
    { id: "ITL-5", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1], text: "aktuelle Client- und Serversysteme installieren und konfigurieren" },
    { id: "ITL-6", doc: "RLP", subject: "IT-Labor", area: "Netzwerke und Infrastruktur", klasse: [1, 4], text: "Anwendungssoftware, Tools und Programmierumgebungen installieren und konfigurieren, Fehler erkennen und beheben sowie eine Dokumentation anfertigen" },
    { id: "ITL-7", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [2, 4], text: "Datenbankstrukturen für Anwendungssoftware anlegen, die Installation dokumentieren sowie Fehleranalysen und Fehlerbehebungen durchführen" },
    { id: "ITL-8", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [2, 4], text: "Datenbankmodelle erstellen und präsentieren sowie das Ergebnis argumentieren" },
    { id: "ITL-9", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [2, 4], text: "Datenbankabfragen mit vorhandenen Frameworks programmieren" },
    { id: "ITL-10", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [2, 4], text: "Daten importieren, exportieren, überprüfen und weiterverarbeiten" },
    { id: "ITL-11", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [3, 4], text: "Stored Procedures erstellen" },
    { id: "ITL-12", doc: "RLP", subject: "IT-Labor", area: "Datenbankentwicklung und Datensicherheit", klasse: [3], text: "Verschlüsselungsmethoden fachgerecht anwenden" },
    { id: "ITL-13", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "Daten unterschiedlichen Applikationen zuordnen und zwischen diesen austauschen" },
    { id: "ITL-14", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "Software nach ergonomischen Gesichtspunkten gestalten" },
    { id: "ITL-15", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "Anwendungssoftware unter Berücksichtigung der Datensicherheit programmieren, in verschiedene Benutzeroberflächen portieren sowie auftretende Fehler erkennen und diese beseitigen" },
    { id: "ITL-16", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "programmiertechnisch auf Datenbanken zugreifen" },
    { id: "ITL-17", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "Testkonzepte entwickeln, Software anforderungsgemäß testen sowie die Ergebnisse beurteilen und gegebenenfalls Maßnahmen ableiten" },
    { id: "ITL-18", doc: "RLP", subject: "IT-Labor", area: "Programmiertechnik", klasse: [2, 4], text: "Installationsroutinen bereitstellen" },
    { id: "ITL-19", doc: "RLP", subject: "IT-Labor / Informatik", area: "Projektmanagement", klasse: [3, 4], text: "können projektspezifische Arbeitsaufträge durchführen" },

    /* ── Projektpraktikum ───────────────────────────────────── */
    { id: "PP-1", doc: "RLP", subject: "Projektpraktikum", area: "Projektmanagement", klasse: [3, 4], text: "Projektschritte unter Einbeziehung von Maßnahmen zur Qualitätssicherung umsetzen, bedarfsbezogen anpassen und den Informationsfluss zwischen den einzelnen Projektmitgliedern steuern" },
    { id: "PP-2", doc: "RLP", subject: "Projektpraktikum", area: "Projektmanagement", klasse: [3, 4], text: "Teile eines Projektes in der berufsbezogenen Fremdsprache entwickeln und erläutern" },
    { id: "PP-3", doc: "RLP", subject: "Projektpraktikum", area: "Projektmanagement", klasse: [3, 4], text: "die Durchführung und die Ergebnisse eines Projektes dokumentieren, reflektieren, evaluieren und präsentieren sowie Verbesserungsvorschläge aufzeigen" },

    /* ── Wiener Freigegenstände ─────────────────────────────── */
    { id: "ATE-1", doc: "LLP", subject: "Aktuelle Trends und Entwicklungen in der Applikationsentwicklung", area: "Innovation", klasse: [2, 4], text: "aktuelle Trends und Entwicklungen der Informationstechnologie recherchieren und diskutieren" },
    { id: "ATE-2", doc: "LLP", subject: "Aktuelle Trends und Entwicklungen in der Applikationsentwicklung", area: "Innovation", klasse: [2, 4], text: "Anwendungsfälle entwickeln, umsetzen und eventuell weiterentwickeln" },
    { id: "ATE-3", doc: "LLP", subject: "Aktuelle Trends und Entwicklungen in der Applikationsentwicklung", area: "Innovation", klasse: [2, 4], text: "Kunden einschulen, Fachgespräche führen" },
    { id: "EI-1", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Kreativität und Innovation", klasse: [2, 4], text: "neue Ideen mit Hilfe moderner Entrepreneurship-Techniken generieren" },
    { id: "EI-2", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Kreativität und Innovation", klasse: [2, 4], text: "ihre Ideen mit Hilfe von Kreativitätstechniken entwickeln bzw. weiterführen" },
    { id: "EI-3", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Entscheiden und Entwickeln", klasse: [2, 4], text: "ihre Ideen einem kritischen Publikum mit Hilfe verschiedener Präsentationstechniken vorstellen" },
    { id: "EI-4", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Entscheiden und Entwickeln", klasse: [2, 4], text: "mit Hilfe von Methoden zur Entscheidungsfindung ihre Ideen verwerfen, verändern oder weiterentwickeln" },
    { id: "EI-5", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Commercializing", klasse: [2, 4], text: "geeignete Unternehmensformen für ihre Idee auswählen" },
    { id: "EI-6", doc: "LLP", subject: "Entrepreneurship & Innovation", area: "Commercializing", klasse: [2, 4], text: "grundlegende Vermarktungs- und Werbestrategien für ihre Idee auswählen und anwenden" }
  ]
};
