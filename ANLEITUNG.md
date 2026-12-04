# Grundriss-Planer – Anleitung

## Benutzen
- **Am PC:** `index.html` doppelklicken. Läuft komplett offline, auch 3D.
  Nur das Einlesen einer **PDF-Vorlage** braucht Internet.
- **Weitergeben:** nur die Datei `index.html` verschicken (ca. 900 KB).
- **Smartphone/Tablet:** den ganzen Ordner (ohne `src/`, `build.py`, `ANLEITUNG.md`) auf einen
  Webspace mit https hochladen. Link am Handy öffnen →
  Android/Chrome: „App installieren“ · iPhone/Safari: Teilen → „Zum Home-Bildschirm“.
  Danach startet er wie eine App und funktioniert auch offline.

Pläne werden im jeweiligen Browser gespeichert (Menü „Projekte“). Zum Übertragen auf ein
anderes Gerät: „Speichern“ → `.grundriss.json` → dort „Öffnen“.

**Mit Beispielwohnung beginnen:** im Startfenster (Hilfe „?“) oder unter „Projekte“ →
„Neues Projekt aus Beispielwohnung“. Zur Auswahl stehen 2- bis 6-Zimmer-Wohnungen (43–99 m²,
eine davon im Dachgeschoss mit Schräge) und ein Einfamilienhaus. Es entsteht ein neues Projekt,
das man anpasst (Wände ziehen, Maße eintippen, Möbel verschieben).

**Tabelle (Strg+E** oder Menü „Tabelle“): alle Räume, Wände, Türen/Fenster, Möbel und Texte der
Etage in einer Liste zum schnellen Eintippen. Tab / Enter springt weiter, Pfeil hoch/runter wechselt
die Zeile, Klick auf den Spaltenkopf sortiert, ⌖ zeigt das Objekt im Plan, ✕ löscht es.
Änderungen erscheinen sofort im Plan und lassen sich mit Strg+Z zurücknehmen.

## Dateien
| Datei | Zweck |
|---|---|
| `index.html` | **Fertiges Programm** (wird erzeugt, nicht von Hand bearbeiten) |
| `src/index.html`, `src/css/app.css`, `src/js/*.js` | Quellcode, nach Themen aufgeteilt |
| `src/lib/` | 3D-Bibliothek Three.js 0.160 (MIT-Lizenz) |
| `build.py` | baut aus `src/` die `index.html` |
| `beispiele/` | Beispielwohnungen als `.grundriss.json` (werden in die App eingebaut); `erzeugen.js` erzeugt sie neu (`node beispiele/erzeugen.js`, danach `python build.py`) |
| `manifest.webmanifest`, `sw.js`, `icon*` | nur für die Installation als App auf dem Smartphone |
| `index.vorher.html` | Stand vor dem Umbau (kann gelöscht werden) |

## Ändern
Dateien in `src/` bearbeiten, dann:

```
python build.py
```
