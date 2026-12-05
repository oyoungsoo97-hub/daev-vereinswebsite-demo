# Deutsch-Äthiopischer Verein · Website-Prototyp

Interaktiver Gestaltungsentwurf für die Präsentation bei Kaffee Pura. Der öffentliche Stand vom 5. Dezember 2026 umfasst 256 Vereinsseiten und 65 Ausgaben der DÄV-Infoblätter. Termine, Mitgliedschaft und Archiv lassen sich auf Desktop und Smartphone durchspielen. [Live-Demo öffnen](https://oyoungsoo97-hub.github.io/daev-vereinswebsite-demo/)

## Lokal starten

Die fertige `index.html` lässt sich direkt im Browser öffnen. Zum Bearbeiten den folgenden Ablauf verwenden. Voraussetzung ist Python 3.9 oder neuer mit Standardbibliothek. Alle Bilder und Schriften für die Website liegen im Repository.

```sh
git clone https://github.com/oyoungsoo97-hub/daev-vereinswebsite-demo.git
cd daev-vereinswebsite-demo
python3 scripts/build.py --check
python3 -m http.server 8000 --bind 127.0.0.1
```

Danach [die lokale Startseite öffnen](http://127.0.0.1:8000/). Nach einer Änderung in einem zweiten Terminal im Projektordner bauen und den Browser neu laden.

```sh
python3 scripts/build.py
python3 scripts/build.py --check
```

## Wo ändere ich was?

| Aufgabe | Einstieg |
| --- | --- |
| Deutschen Starttext, Vereinsinformationen oder eine Nachricht ändern | [Startseitentext](content/pages/index.html) und [alle Seitenfragmente](content/pages/) |
| Veranstaltung ändern | [Originalprogramm](content/pages/termine.html) sowie `agendaList()` und `agendaOpening()` in der [Seitengestaltung](src/js/composition.js) |
| Mitgliedsbeiträge oder Formulare aktualisieren | [Mitgliedschaftsseite](content/pages/mitglied-werden.html), `feeForm()` in der [Seitengestaltung](src/js/composition.js) und [Dokumentverzeichnis](content/documents.json) |
| Eine Ausgabe oder deren Inhaltsverzeichnis bearbeiten | [Ausgabenregister](content/issues.json), passendes [Seitenfragment](content/pages/) und [Dokumentverzeichnis](content/documents.json) |
| Logo, Menü oder Seitenleiste ändern | [Navigation und Markenressourcen](content/navigation.json), [Medienverzeichnis](assets/media.json) und [HTML-Rahmen](src/shell.html) |
| Typografie, Farben, Abstände und responsive Ansichten ändern | [Grundstile](src/styles/base.css) und [Gestaltung der aktuellen Fassung](src/styles/edition.css) |
| Suche, Filter, Tastatursteuerung oder Sprungmarken ändern | [Navigation und Suche](src/js/navigation-search.js), [Seitenaufbau und Bedienung](src/js/application.js) |
| Aufbau verstehen, Seiten ergänzen oder die Abnahme durchführen | [Entwicklerhandbuch](docs/ENTWICKLUNG.md) |
| Herkunft oder Lizenz einer Ressource prüfen | [Quellen und Rechte](docs/QUELLEN.md) |

## Veröffentlichung

GitHub Pages veröffentlicht den Stammordner des Branches `main`. Die fertige `index.html` wird zusammen mit den bearbeiteten Quellen eingecheckt. Vor dem Push `python3 scripts/build.py --check` ausführen. Nach dem Push zeigt **Actions → pages build and deployment** den Status. Die öffentliche Adresse bleibt bei diesem Ablauf gleich. [Pages-Einstellungen](https://github.com/oyoungsoo97-hub/daev-vereinswebsite-demo/settings/pages)

## Dokumente und Mitgliedszugang

In der Online-Demo öffnen die PDF-Links die Dateien des Vereins. Der Mitgliedszugang führt ebenfalls zur offiziellen Website. Eine vollständig lokale Präsentation mit den 298 erfassten Dokumenten lässt sich separat erzeugen. Das Skript lädt die Dateien vom Verein und prüft Größe und SHA-256-Prüfsumme. [Anleitung zur Offline-Ausgabe](docs/ENTWICKLUNG.md#offline-ausgabe)
