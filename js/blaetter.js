// Übungsblätter → Lektionen (Kennungen aus js/kapitel/index.js) und Regeln der Prüfung
export const BLAETTER = [
  ['Blatt 1, 1a, 1b', 'Summen', ['summen.0', 'summen.2', 'summen.3'], ['Zahlenweg: «n» ist eine Liste, also «n.^2» und «cumsum». Buchstabenweg: «k^2» und «symsum».', 'Bei Brüchen: «1./(…)», auch vor dem Schrägstrich ein Punkt.']],
  ['Blatt 1c', 'Einfache Zinsen und Sparen', ['zinsen.0', 'zinsen.1', 'zinsen.2'], ['Tage zählen: Jeder Monat hat 30 Tage.', 'Bei zwei Jahren Sparen ändern sich die Faktoren auf 25 und 23.']],
  ['Blatt 1d', 'Zinseszins und Investition', ['zinsen.3', 'zinsen.zahlungen', 'zinsen.4'], ['Lies genau, ob nach dem Anfangs- oder dem Endkapital gefragt ist.', 'Zinssatz und Laufzeit nicht vertauschen: 6 % für 10 Jahre ist etwas anderes als 10 % für 6 Jahre.']],
  ['Blatt 2, 2a, 2b', 'Ungleichungen mit Betrag', ['funktionen.0', 'funktionen.betrag'], ['Bei zwei Beträgen jeden einzeln: «abs(f1(x)) + abs(f2(x))».', '«\'-\'» ist eine durchgezogene Linie, «\'--\'» eine gestrichelte.']],
  ['Blatt 3, 3a, 3b', 'Klammern hoch n', ['funktionen.1'], ['«nchoosek» allein liefert nur die Zahl aus dem Dreieck. Vorzeichen und Vorfaktoren kommen noch dazu.', 'Zur Kontrolle: «expand».']],
  ['Blatt 4, 4a, 4b, 4c', 'Eigenschaften von Funktionen', ['funktionen.3', 'funktionen.4', 'analysis.1'], ['Umkehrfunktion zeichnen: «plot(yn,xn)». Mit «plot(xn,yn)» kommt nur wieder dieselbe Kurve.', 'Der Sinus hat für x gegen unendlich keinen Grenzwert.']],
  ['Blatt 5 und 6', 'Komplexe Zahlen und Polarform', ['komplex.0', 'komplex.1'], ['Winkel immer mit «angle». «atan(b/a)» ist falsch, sobald der Realteil negativ ist.']],
  ['Blatt 7', 'Quadratische Gleichungen', ['komplex.2', 'komplex.4'], ['Beim Zeichnen den Bereich in «axis» so groß wählen, dass alle Pfeile hineinpassen.']],
  ['Blatt 8', 'Potenzen und Wurzeln', ['komplex.3'], ['Für ein exaktes Ergebnis: «sqrt(sym(3))». Bei «sym(sqrt(3)/…)» entstehen oft riesige Brüche.']],
  ['Blatt 9 und 10', 'Polynome und Division', ['polynome.0', 'polynome.1', 'polynome.2'], ['Vor dem Vergleichen beide Listen mit «sort» sortieren. Sonst kommt 0 heraus, obwohl die Nullstellen gleich sind.']],
  ['Blatt 11', 'Basis', ['vektorprodukte.1'], ['«solve» zeigt bei abhängigen Vektoren trotzdem nur 0, 0, 0. Sicher ist der Test mit «rank» oder «det».']],
  ['Blatt 12', 'Skalar- und Kreuzprodukt', ['vektorprodukte.2', 'vektorprodukte.3', 'vektorprodukte.4'], ['Zeigen a und b genau entgegengesetzt, ist das Kreuzprodukt 0 und «asin» liefert 0°. Richtig sind 180° über «acos».']],
  ['Blatt 13', 'Inverse und Kern', ['matrizen.1', 'matrizen.4'], ['„Empty sym: 3-by-0“ ist kein Fehler: Der Kern besteht nur aus dem Nullvektor.', 'Vergiss den letzten Teil der Aufgabe nicht: «x = A\\b».']],
  ['Blatt 14', 'Gleichungssysteme', ['matrizen.2', 'matrizen.3', 'matrizen.4'], ['Für die Probe einen neuen Namen nehmen, zum Beispiel «bP = A*x». Sonst überschreibst du b und vergleichst nichts.']],
  ['Blatt 15', 'Leontief', ['leontief.1', 'leontief.2', 'leontief.3', 'leontief.gross'], ['Zeile = Start, Spalte = Ziel. Schleifen kommen auf die Diagonale.']],
  ['Blatt 16', 'Eigenwerte', ['eigenwerte.0', 'eigenwerte.schritte'], ['Kommt ein Eigenwert doppelt vor, kann «null» zwei Eigenvektoren liefern.', 'Vektoren mit 3 Einträgen zeichnest du mit «quiver3», nicht mit «quiver».']],
  ['Blatt 17', 'Entwicklung über die Zeit', ['eigenwerte.2', 'eigenwerte.3', 'eigenwerte.gruppen'], ['Vergleiche auf beiden Seiten gleich stark gerundet: «round(…,1)».']],
];
export const PRUEFUNG = [
  ['Vorher erledigen', ['Prüfe die Voraussetzungen in deinem Kurs, zum Beispiel Anwesenheit, Zertifikate der MATLAB-Onlinekurse und Teilnahme an der Probeklausur. Ohne sie darfst du vielleicht nicht mitschreiben.', 'Teste dein Laptop in der Probeklausur: Akku, WLAN, Prüfungsprogramm.', 'Drucke die Formelsammlung aus. Ohne eigene Notizen darauf, wenn das bei euch so vorgeschrieben ist.']],
  ['So funktioniert MATLAB Grader', ['Du bekommst eine Vorlage mit Lücken und füllst sie aus. Genau wie in dieser App.', '**Skript ausführen** prüft nur, ob MATLAB deinen Code versteht. Das sagt noch nicht, ob das Ergebnis stimmt.', '**Senden** prüft, ob dein Ergebnis richtig ist.', 'Die Bewertung macht der Computer. Ein falscher Variablenname zählt also als falsch, auch wenn du richtig gerechnet hast.']],
  ['Zwei Regeln, die Punkte kosten', ['**Läuft das Skript nicht, gibt es keine Punkte.** Eine einzige falsche Klammer kann die ganze Aufgabe kosten. Führe das Skript deshalb nach jeder Zeile aus.', '**Folgefehler zählen als falsch.** Ist die Matrix A falsch, ist alles falsch, was mit A gerechnet wird. Prüfe die ersten Zeilen doppelt.']],
  ['Was du auswendig können musst', ['Die Formelsammlung hilft bei Formeln. Verlass dich nicht darauf, dass dort auch die MATLAB-Befehle stehen, und schau vorher nach.', 'Übe die Befehle unter **Üben → Befehle auswendig lernen**, bis du sie ohne Nachdenken schreibst.']],
  ['Wenn du eine Zeile nicht weißt', ['Lass keine halbe Zeile wie «Sn =» stehen, denn damit läuft das Skript nicht.', 'Schreibe etwas, das läuft, zum Beispiel «Sn = an». Diese Zeile bringt keinen Punkt, aber der Rest kann noch zählen.']],
];
