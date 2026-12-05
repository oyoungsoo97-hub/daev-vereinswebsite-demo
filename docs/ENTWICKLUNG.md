# Entwicklerhandbuch

## Vom Inhalt zur Ansicht

1. [build.py](../scripts/build.py) liest die Seitentabelle, pro Route ein HTML-Fragment, die Navigationsgruppen, das Ausgabenregister sowie die Medien und Schriften. Aus jedem Fragment entsteht automatisch der Klartextindex für die Volltextsuche.
2. Der Build setzt CSS, JavaScript und Daten in [shell.html](../src/shell.html) ein. Bilder und WOFF2-Schriften werden als Daten-URLs eingebettet. Das Resultat ist die eigenständig lauffähige `index.html` im Projektstamm. Der Online-Build funktioniert vollständig mit den Dateien aus Git.
3. [navigation-search.js](../src/js/navigation-search.js) liest den JSON-Block `bestand`, löst den Hash der Adresse auf und stellt Menü, Suche, Filter und Formularzustand bereit. Ein Beispiel für eine gefilterte Ansicht ist `#/daev-infoblaetter.html?q=Moringa`.
4. Beim Start und bei `hashchange` setzt `render()` in [application.js](../src/js/application.js) das Seitenfragment in den Hauptbereich ein. `assembleEdition()` in [composition.js](../src/js/composition.js) ordnet Überschrift, Navigation, Foto und Sonderansichten an. Anschließend öffnet die Anwendung bei Bedarf das zugehörige Akkordeon, setzt den Fokus und scrollt zur Sprungmarke. Bilddialog, Drucken und Ereignisse für die Tastatur sind in `application.js` verdrahtet.

Das Laufzeitsystem ist statisches HTML, CSS und Browser-JavaScript. Suche und Filter arbeiten lokal. Der Inhalt ist eine redaktionelle Momentaufnahme. Aktualisierungen erfolgen in den Quelldateien und mit einem neuen Build. Die Original-Website betreibt den tatsächlichen Mitgliedszugang und stellt die Dokumente für die Online-Demo bereit.

## Seitentexte und Routen

[content/routes.json](../content/routes.json) ordnet jedem URL-Pfad den Seitentitel, aktiven Menübereich, die Seitenleiste sowie gegebenenfalls Banner, Alternativtext und Flagge zu. Der Schlüssel `/` verweist auf [content/pages/index.html](../content/pages/index.html). Für alle anderen Routen entspricht der Dateiname unter `content/pages/` dem URL-dekodierten Pfad. Das gilt auch für das Unterverzeichnis `nachrichten-leser/`.

Ein einfaches Beispiel ist die Textänderung in [content/pages/termine.html](../content/pages/termine.html). Einen Absatz im passenden Jahresabschnitt ändern, die vorhandene Überschriften-ID erhalten und neu bauen. Der Direktlink `#/termine.html#abschnitt-2` führt zum Gießener Programm. Wenn sich der auf der Startseite präsentierte Zeitraum ändert, auch die Auswahlliste in `agendaList()` und den Datumsblock der Terminseite in `agendaOpening()` aktualisieren.

Für eine neue Seite ein Fragment unter `content/pages/` anlegen und die Route mit Metadaten in `routes.json` ergänzen. Einträge in Haupt- und Seitenmenüs stehen in [content/navigation.json](../content/navigation.json). Bestehende interne Links verwenden `#/seitenname.html`. Eine Sprungmarke wird als zweites `#` angehängt. Stabile IDs erhalten bereits geteilte Links.

Die Strukturklassen aus dem Vereinsbestand sind Teil der Schnittstelle zur Darstellung. `.page-title` markiert die Hauptüberschrift, `.content-text` einen Inhaltsblock und `.rte` seinen Fließtext. Der Startseitentext verwendet zusätzlich `.opening-paragraph`. Die Anwendung setzt die HTML-Fragmente direkt ins Dokument ein. In diese Dateien gehört redaktionell geprüftes HTML.

## Mitgliedschaft, Archiv und Medien

- **Mitgliedschaft.** Die Originalseite enthält Vereinsangaben und Dokumentlinks. `feeForm()` stellt die drei Beiträge dar und findet die Formulare über `data-doc`. Bei einem neuen Dateinamen die Selektoren für `Beitrittsformular` und `Beitragsminderung` sowie die Einträge in `documents.json` prüfen. Im Online-Modus verwendet der Link `href`, im Offline-Modus den relativen Pfad in `data-doc`.
- **Infoblätter.** [issues.json](../content/issues.json) enthält je Ausgabe `id`, Jahr, Heftnummer, Titel, Seitenzahl, Dateigröße, offizielle PDF-Adresse, Offline-Pfad, Inhaltsverzeichnis und `location`. Letzteres verweist auf den PDF-Link mit der ID `heft-…` im passenden Jahresfragment. Bei einer neuen Ausgabe das Originalfragment, das Register und den Dokumenteintrag gemeinsam ergänzen. Der Build gleicht Anker und beide Dokumentziele ab. Die drei ausgestellten Hefte wählt `coverIndex()` aus. Die Anzahl im Startseitenlink „Alle 65 Ausgaben“ steht in `archiveNote()`.
- **Bilder.** [media.json](../assets/media.json) verbindet jeden Medienschlüssel mit Datei, MIME-Typ und Quelle. Die Bytes liegen unter [assets/media](../assets/media/). `data-asset` im Fragment verweist auf den Schlüssel eines Bildes, `data-image` auf die vergrößerbare Fassung eines Links. Das Titelporträt wird in `homeCover()` gesetzt. Beim Austausch auch Alternativtext, Bildnachweis und die mobile Bildposition prüfen.
- **Gestaltung.** [edition.css](../src/styles/edition.css) setzt die aktuelle Farbpalette und legt die mobile Komposition bis 740 px fest. Die gemeinsamen Inhalts- und Formularstile stehen in [base.css](../src/styles/base.css). Im Build folgt die aktuelle Gestaltung auf die Grundstile. Die Schriftdateien und ihre Lizenztexte liegen unter [assets/fonts](../assets/fonts/).

## Abnahme vor dem Push

`python3 scripts/build.py --check` baut im Speicher, prüft Medien- und Dokumentreferenzen der Inhaltsfragmente, interne Routen, Sprungmarken und Archivziele und vergleicht die erzeugten Bytes mit der eingecheckten `index.html`. Bei Abweichungen endet das Kommando mit einem Fehlerstatus. Neue programmgesteuerte Links und die Erreichbarkeit externer Angebote zusätzlich im Browser prüfen.

| Prüffall | Erwartung im dokumentierten Stand |
| --- | --- |
| Startseite auf 390 px und am Desktop öffnen | Original-Logo, Einführung und beide Personen im Bild sichtbar. Tab-Navigation ist bedienbar. |
| „Termine“ → Gießen → Programm mit Besuch bei Kaffee Pura | Der Abschnitt vom 16. bis 18. Oktober 2026 öffnet sich. Im Freitagsprogramm steht der Besuch ab 15 Uhr. |
| „Mitglied werden“ → „Ermäßigt auf Antrag“ | 30 € sind ausgewählt. Beitrittsformular und Antrag auf Beitragsminderung sind verlinkt. Beim regulären Beitrag erscheint das Beitrittsformular. |
| „DÄV-Infoblätter“ → „Moringa“ → Heft 03/04 | Drei Hefte erscheinen. Das Inhaltsverzeichnis führt den Beitrag zur Wasserreinigung auf Seite 6. |
| Tastatur und Verlauf | Pfeiltasten wechseln im Tabstreifen, Escape schließt das Menü oder Bild, ein kopierter Archivlink öffnet den gewählten Anker neu. |

## Offline-Ausgabe

Der Online-Build enthält alle Darstellungsressourcen. Für eine Präsentation mit lokalen Vereinsdokumenten wird zusätzlicher Speicher für rund 660 MiB Dokumentdateien und das ähnlich große ZIP benötigt.

```sh
python3 scripts/offline.py --download
```

Das Skript lädt fehlende Dateien von den in [documents.json](../content/documents.json) verzeichneten Originaladressen, prüft Größe und SHA-256 und speichert sie unter `.cache/docs-cache/`. Bereits passende Dateien werden wiederverwendet. Der Vorgang lässt sich nach einer Unterbrechung erneut starten. Das ZIP wird erst nach erfolgreicher Prüfung aller Dokumente ersetzt. Wenn eine Originaldatei seit dem Stichtag ersetzt wurde, müssen Redaktion oder Entwicklung die neue Fassung prüfen und den Manifesteintrag gezielt aktualisieren.

Die Ausgabe liegt unter `dist/DAEV-Offline.zip`. Entpacken und `index.html` öffnen. Das Archiv enthält die lokalen Dokumente und Weiterleitungen für die ursprünglichen HTML-Pfade. Wer ein vorhandenes Offline-Paket entpackt hat, kann dessen Ordner direkt als Cache verwenden. So ist auch die Paketerstellung ohne Netzverbindung möglich.

```sh
python3 scripts/offline.py --cache /pfad/zum/entpackten-paket
```

Mit `--output /pfad/datei.zip` lässt sich das Ziel wählen. Externe Websites, E-Mail-Links und der tatsächliche Mitgliedszugang verwenden weiterhin ihre jeweiligen Dienste.
