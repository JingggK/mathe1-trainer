# Mathe 1 Trainer

Wirtschaftsmathematik mit MATLAB von null lernen. Eine App für Handy, Tablet und Computer, die auch offline läuft.

- 15 Kapitel in kurzen Lektionen, vom ersten Befehl bis zur Klausuraufgabe
- Jeder Befehl wird Stück für Stück erklärt, jede Klausuraufgabe Zeile für Zeile vorgerechnet
- Beispiele direkt in der Lektion ändern und ausführen, mit Hilfe zu jeder Lücke
- Test nach jedem Kapitel, falsche Fragen kommen zum Wiederholen zurück
- 3 Probeklausuren und beliebig viele Zufallsklausuren mit Auswertung pro Lücke
- Befehle, Abkürzungen, Musterlösungen, Prüfungsablauf und Checkliste zum Nachschlagen

## Installieren

**iPhone und iPad:** Seite in Safari öffnen, **Teilen**, dann **Zum Home-Bildschirm**.
**Mac:** Seite in Safari öffnen, **Ablage**, dann **Zum Dock hinzufügen**.

## Datenschutz

Der Fortschritt bleibt auf dem Gerät. Kein Konto, keine Werbung, keine Datenübertragung durch die App.

## Entwicklung

Ohne Abhängigkeiten und ohne Build-Schritt. Lokal starten: `python3 -m http.server 8765`

- `node --test tests/*.mjs`: automatische Tests
- `tools/alles.sh <Ordner>`: führt alle Beispiele, Lösungen und Klausuren in einem installierten MATLAB aus und erneuert `js/outputs.js`
- `tests/browser.js`: klickt im Browser alle Seiten und Fragen durch
- Vor jeder Veröffentlichung die Nummer in `sw.js` erhöhen

Unabhängiges Lernprojekt, nicht verbunden mit MathWorks oder einer Hochschule. MATLAB ist eine Marke von The MathWorks, Inc. Ohne Gewähr.
