# Änderungsprotokoll

Format: pro Version ein Abschnitt `## <Version> – <Datum>` mit Unterabschnitten `### Neu`, `### Verbessert`, `### Behoben`, `### Hinweis`. Einträge sind Aufzählungspunkte; `**fett**` und `` `Code` `` sind erlaubt. Die neueste Version steht oben. Der Inhalt wird Mitarbeitenden beim ersten Anmelden nach einem Update angezeigt.

## 2.3.0 – 2026-11-29

### Neu
- **Suche und Befehle (Strg+K):** Eine globale Suche über Kunden, Offerten, Aufträge und Rechnungen, dazu Schnellbefehle (neue Offerte, Berichte, Einstellungen …). Öffnen mit «Strg K» (Mac: «⌘ K»), mit «/» oder über das Suchfeld in der Seitenleiste. Ohne Eingabe zeigt sie die zuletzt besuchten Seiten.
- **Tastaturkürzel:** «N» neue Offerte, «G» dann «D/O/A/R/K» für Dashboard, Offerten, Aufträge, Rechnungen, Kunden, «Strg S» speichert das Formular, «?» zeigt die Übersicht.
- **Entwürfe:** Offerten- und Kundenformulare werden lokal im Browser zwischengespeichert. Nach einem versehentlichen Schliessen bietet das Formular «Wiederherstellen» an. Der Browser warnt ausserdem vor dem Verlassen mit ungespeicherten Änderungen.
- **Heute zu tun:** Das Dashboard zeigt, was Aufmerksamkeit braucht: überfällige Rechnungen, bald ablaufende Offerten, geöffnete Offerten ohne Antwort, neue Aufträge, ungelesene Nachrichten, neue Anfragen und Rechnungsentwürfe, jeweils mit Direktlink.
- **CSV-Export der Listen:** Offerten, Aufträge, Rechnungen und Kunden lassen sich mit den aktuellen Filtern und der Suche als CSV (Excel) herunterladen. Der Kunden-Export ist Administratoren vorbehalten; jeder Export steht im Aktivitätsprotokoll.

### Hinweis
- Keine Schema-Änderung. Entwürfe liegen nur im Browser des jeweiligen Benutzers und werden nach 14 Tagen verworfen.

## 2.2.3 – 2026-11-06

### Verbessert
- **«Position aus Link»:** Antwortet eine Seite gar nicht auf automatische Abrufe (Zeitüberschreitung, abgebrochene Verbindung, z. B. Alltron), erscheint die Meldung «blockiert automatische Abrufe oder antwortet nicht» und das Feld zum Einfügen des Seitentexts.

## 2.2.2 – 2026-11-06

### Behoben
- **«Position aus Link»:** Bricht ein Shop die HTTP/2-Verbindung ab (Fehler «HTTP/2 stream 1 was not closed cleanly», z. B. Alltron), wird der Abruf automatisch einmal mit HTTP/1.1 wiederholt.

## 2.2.1 – 2026-11-06

### Verbessert
- **Gesperrte Shops:** Blockiert eine Seite automatische Abrufe (HTTP 403/429, z. B. Galaxus), erscheint eine klare Meldung und im Fenster «Aus Link» ein Feld, in das der kopierte Seitentext eingefügt werden kann. Die KI erstellt daraus die Position; das Bild laden Sie selbst hoch.

### Hinweis
- Der Bot-Schutz solcher Seiten wird bewusst nicht umgangen: Abrufe erfolgen mit ehrlicher Kennung.

## 2.2.0 – 2026-11-06

### Neu
- **KI-Assistent:** Unter «Verwaltung → KI-Assistent» (nur Administratoren) lässt sich ein beliebiges OpenAI-kompatibles Gateway anbinden: Adresse, Modellname, API-Schlüssel (verschlüsselt), Zeitlimit, JSON-Modus, zusätzliche Vorgaben und Verbindungstest.
- **Position aus Link:** Im Offerten-Editor erstellt «Aus Link» (oder ein ins Titelfeld eingefügter Link) eine Position. Die KI liest die Webseite und übernimmt Titel, Beschreibung, Einheit, Preis und das Hauptbild.

### Hinweis
- Es werden nur öffentliche Webseiten geladen (interne Adressen sind gesperrt). Der Seitentext wird an das konfigurierte Gateway gesendet. Preise bitte prüfen: sie werden nicht umgerechnet.
- Keine Schema-Änderung; die Einstellungen liegen in der Tabelle `settings`.

## 2.1.0 – 2026-10-30

### Neu
- **Bild pro Position:** Im Offerten-Editor lässt sich bei jeder Position ein Bild hochladen (Klick auf das Bildfeld neben dem Titel, «×» entfernt es). Das Bild wird automatisch verkleinert und als JPEG ohne Metadaten gespeichert.
- Das Bild erscheint als Vorschau in der Offerte (Desktop und Mobil, Klick vergrössert), im Auftrag, in der Rechnung und im PDF. Es wird beim Duplizieren, in Rechnungen, in Positionsvorlagen («Als Vorlage speichern») und im Kundendaten-Export übernommen; die API liefert `image_url`.

### Hinweis
- Schema-Version 15 (Spalte `image` bei Positionen und Vorlagen). Nicht mehr verwendete Bilder werden vom Cron nach 2 Tagen gelöscht.

## 2.0.0 – 2026-10-29

### Hinweis
- Neue Hauptversion: Sie bündelt die Neuerungen aus 1.7 und 1.8 (Dokumentvorlagen, PWA, erweitertes Kundenportal, Wegfall der Lizenzprüfung). Es gibt keine inhaltlichen Änderungen gegenüber 1.8.0; das Update erfolgt wie gewohnt, ohne weitere Schritte.

## 1.8.0 – 2026-10-29

### Verbessert
- **Ohne Lizenz nutzbar:** Das Lizenzsystem wurde vollständig entfernt. Alle Funktionen (Rechnungen, Abos, Online-Zahlung, Berichte, API, Webhooks, Kundenportal, Website, Single Sign-On, digitale Unterschrift) stehen immer zur Verfügung; es gibt keinen Lesemodus, keine Lizenzseite und keine Lizenzprüfung mehr.

### Hinweis
- Schema-Version 14: Reste der Lizenz-Einstellungen werden beim ersten Aufruf automatisch aus der Datenbank gelöscht.
- Die Zeile `'license'` in `app/config.php` wird nicht mehr gelesen und kann entfernt werden.

## 1.7.2 – 2026-10-24

### Verbessert
- **Hinweis «Powered by VylarisOffers»** steht jetzt unten links in der Seitenleiste der Administration, gut lesbar und dezent, mit Link auf vylaris.ch. Er ist fest eingebaut und lässt sich weder über Einstellungen noch über das Layout ausblenden oder ändern.

## 1.7.1 – 2026-10-22

### Neu

### Behoben

## 1.7.0 – 2026-10-17

### Neu
- **Dokumentvorlagen:** Das PDF-Layout von Offerten und Rechnungen ist jetzt einstellbar – Akzentfarbe, Schrift und Schriftgrösse, Seitenrand, Logo (Position und Grösse), Firmenangaben, Tabellenstil, Gesamtbetrag-Feld, Fusszeile mit Platzhaltern und Seitenzahlen. Unter «Katalog → Dokumentvorlagen» mit **Live-Vorschau** (Beispieldaten). Drei Vorlagen sind mitgeliefert (Standard, Elegant, Kompakt); je Offerten und Rechnungen lässt sich eine Standardvorlage festlegen. Gewählt wird die Vorlage in der Offerte (Abschnitt «Texte») bzw. im Rechnungsentwurf. Vorlagen können auch eigene Standardtexte für Einleitung und Schluss mitbringen.
- **PWA:** Administration und Kundenportal lassen sich als App installieren (Smartphone, Tablet, Desktop) – mit eigenem Symbol aus Logo und Markenfarbe, Vollbild und Offline-Hinweisseite. Es werden nur Design-Dateien zwischengespeichert, nie Dokumente oder Kundendaten. Ein- und ausschaltbar sowie Kurzname unter «Einstellungen → Branding».
- **Kundenportal erweitert:** «Nachrichten» (Kunden schreiben dem Team, optional mit Bezug auf Offerte, Auftrag oder Rechnung; Antworten des Teams mit E-Mail-Hinweis), «Dokumente» (alle Offerten-/Rechnungs-PDFs und freigegebenen Dateien an einem Ort, Datei-Upload zu Aufträgen), «Meine Angaben» (Kunden pflegen Adresse und Telefon selbst). Im Admin-Bereich gibt es dazu den Posteingang «Kunden → Nachrichten» mit Zähler.

### Verbessert
- Vom Kunden hochgeladene Dateien sind bei den Anhängen des Auftrags gekennzeichnet; das Team wird per E-Mail benachrichtigt.
- Datenschutz: Nachrichten sind im Datenexport enthalten und werden beim Einschränken, Anonymisieren und Löschen eines Kunden entfernt.

### Hinweis
- Schema-Version 13 (Tabellen `doc_templates`, `portal_messages`; Spalten `template_id` und `by_customer`) – wird beim ersten Aufruf automatisch angelegt.
- Der Zahlteil der QR-Rechnung bleibt wegen der Schweizer Vorgaben unabhängig von der Vorlage unverändert.

## 1.6.1 – 2026-10-16

### Behoben
- Formulare mit Assistenten (Kunde, Offerte): Im normalen Formular-Modus war das Layout verschoben, weil der Umschalter «Formular | Assistent» eine Spalte belegte.
- Assistent in Dialogen: Die Wahl «Assistent» wurde fälschlich für alle Dialoge gemeinsam gemerkt (Benutzer, Bereiche, Vorlagen …); sie gilt jetzt pro Dialog.
- Schrittanzeige in Dialogen und bei vielen Schritten: nur der aktuelle Schritt zeigt seine Bezeichnung, die übrigen sind abgekürzte Punkte (vorher abgeschnittene Buchstaben).

## 1.6.0 – 2026-10-16

### Neu
- **Assistent (Schritt für Schritt):** Kunde, Offerte, Benutzer, Produktbereich, Positionsvorlage, Steuervorlage und Versandart lassen sich jetzt auch Schritt für Schritt erfassen – mit Fortschrittsanzeige, Prüfung pro Schritt und Zusammenfassung vor dem Speichern. Oben im Formular zwischen **Formular** und **Assistent** umschalten; das bisherige Formular bleibt unverändert verfügbar.
- **Schnellzugriff:** Neben «Neue Offerte» öffnet der Pfeil ein Menü mit den Assistenten für Offerte und Kunde.

### Verbessert
- **Seitenleiste mit ausklappbaren Gruppen** (Verkauf, Kunden, Katalog, Verwaltung, System). Die Gruppe der aktuellen Seite ist immer offen, die Auswahl wird pro Browser gemerkt, zugeklappte Gruppen zeigen offene Hinweise als Zähler.

## 1.5.1 – 2026-10-16

### Neu
- **Änderungsprotokoll:** Nach einem Update zeigt das System beim ersten Anmelden im Admin-Bereich, was neu ist. Die vollständige Historie steht unter *Änderungsprotokoll* (Link bei der Versionsnummer in der Navigation).

## 1.5.0 – 2026-10-16

### Neu
- **Single Sign-On** per OpenID Connect: Anmeldung mit dem Vylaris-Login, Einrichtung unter *Einstellungen → Single Sign-On*.
- **Updates aus GitHub:** Neue Versionen lassen sich unter *Update* per Klick oder automatisch installieren – mit Sicherung und Rückgängig-Funktion.
- **Styleguide** (`style.md`) für Entwickler.

### Verbessert
- Schweizer MWST-System und Werkzeuge für Datenschutz (DSG/DSGVO) erweitert.

### Behoben
- Abweichende Lieferadresse bei der Offerten-Erstellung, Löschen von Offerten, Ablaufdatum und vom Kunden gewählte Lieferadresse bei der Annahme.

## 1.0.0 – 2026-09-01

### Neu
- Erste Version: Offerten, Aufträge, Rechnungen mit QR-Rechnung, Abos, Kundenportal, Website-Baukasten und API.
