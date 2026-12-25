// Nachschlagen: Befehle, Namen aus den Klausurvorlagen, Zeichen, Checklisten
export const BEFEHLE = [
['Grundlagen', [
 ['=', 'Legt einen Wert in eine Variable. Links der Name, rechts die Rechnung.', 'N = 12'],
 ['clear', 'Löscht alle Variablen. Steht am Anfang jeder Aufgabe.', 'clear'],
 ['clc', 'Leert das Ausgabefenster. Variablen bleiben.', 'clc'],
 ['%', 'Kommentar: Alles dahinter ignoriert MATLAB.', 'N = 5 % maximaler Index'],
 [';', 'Am Zeilenende: Ergebnis nicht anzeigen. In Klammern: neue Zeile der Matrix.', 'N = 5;'],
 ['disp', 'Zeigt einen Text oder Wert an.', "disp('Probe erfolgreich')"],
 ['sqrt', 'Quadratwurzel.', 'sqrt(16)'], ['abs', 'Betrag. Bei komplexen Zahlen: Länge des Pfeils.', 'abs(-7)'],
 ['exp', 'e-Funktion. „e^x“ gibt es in MATLAB nicht.', 'exp(1)'], ['log', 'Natürlicher Logarithmus ln.', 'log(5)'],
 ['round', 'Rundet, mit 2. Zahl auf Nachkommastellen.', 'round(3.14159,2)'], ['ceil / floor', 'Aufrunden / abrunden auf ganze Zahlen.', 'ceil(7.2)'],
 ['pi, inf, 1i', 'Kreiszahl, unendlich, imaginäre Einheit.', '3 + 2i'],
 ['...', 'Die Zeile geht in der nächsten Zeile weiter.', 'summe = 1 + 2 ...\n    + 3'], ['fprintf', 'Text mit eingesetzten Zahlen. %i ganze Zahl, %.2f zwei Nachkommastellen, \\n neue Zeile.', "fprintf('Kapital: %.2f Euro\\n',1124.86)"],
 ['num2str', 'Macht aus einer Zahl Text, zum Beispiel für disp.', "disp(['N = ',num2str(5)])"] ]],
['Vektoren und Matrizen', [
 ['[ , ; ]', 'Komma oder Leerzeichen: nebeneinander. Semikolon: untereinander.', 'A = [1 2; 3 4]'],
 ['a:b, a:s:b', 'Zahlenreihe von a bis b, mit Schrittweite s.', '0:0.5:2'], ["'", 'Dreht Zeile und Spalte um.', "n = (1:5)'"],
 ['.*  ./  .^', 'Rechnet Eintrag für Eintrag. Bei Zahlenlisten fast immer nötig.', "n = (1:3)'; n.^2"],
 ['A(z,s)', 'Eintrag in Zeile z, Spalte s. Ein „:“ steht für alle.', 'A = [1 2; 3 4]; A(:,1)'], ['end', 'Der letzte Eintrag (oder Ende eines Blocks).', 'v = [5 6 7]; v(end)'],
 ['zeros / ones', 'Matrix voller Nullen / Einsen.', 'zeros(2,3)'], ['eye', 'Einheitsmatrix.', 'eye(3)'], ['size', 'Größe: Zeilen und Spalten.', 'size([1 2; 3 4; 5 6])'], ['length', 'Länge der Liste.', 'length([4 5 6])'],
 ['sum', 'Eine Gesamtsumme.', 'sum([1 2 3])'], ['cumsum', 'Laufende Summe, eine Liste aller Teilsummen.', 'cumsum([1 2 3])'], ['sort', 'Sortiert, zum Beispiel zum Vergleichen.', 'sort([3 1 2])'],
 ['prod', 'Multipliziert alle Werte der Liste.', 'prod([2 3 4])'],
 ['table', 'Tabelle aus gleich langen Spalten.', "n = (1:3)'; q = n.^2; table(n,q)"] ]],
['Symbolisch rechnen', [
 ['syms', 'Legt Buchstaben zum Rechnen an. Zusätze: real, positive, integer.', 'syms k K integer positive'], ['syms f(x)', 'Legt eine Funktion f mit der Variablen x an.', 'syms f(x)'],
 ['sym', 'Macht aus einer Zahl einen exakten Wert.', 'sym(1/3)'], ['double', 'Macht aus einem exakten Wert eine normale Zahl.', 'double(sqrt(sym(2)))'],
 ['subs', 'Setzt etwas für einen Buchstaben ein.', 'SN = subs(SK,K,N)'], ['solve', 'Löst eine Gleichung nach einem Buchstaben auf.', 'x0 = solve(f(x) == 0, x)'],
 ['simplify', 'Vereinfacht. Zusammen mit expand hilft es bei Vergleichen.', 'simplify(expand(xn))'], ['expand', 'Multipliziert Klammern aus.', 'expand((x+2)^4)'],
 ['assume', 'Schränkt einen Buchstaben ein (Definitionsbereich).', 'assume(xp(1) < x & x < xp(2))'], ['isAlways', 'Prüft, ob eine Aussage immer stimmt.', 'isAlways(d1f(x) > 0)'],
 ['symsum', 'Symbolische Summe.', 'SK = symsum(ak,1,K)'], ['sympref', 'Anzeige: false = Brüche, true = Kommazahlen.', "sympref('FloatingPointOutput',false);"] ]],
['Analysis', [
 ['diff', 'Ableitung. Die letzte Zahl sagt, wie oft.', 'd2f(x) = diff(f(x),x,2)'], ['int', 'Integral. Ohne Grenzen: Stammfunktion.', 'int(f(x),x,0,2)'], ['limit', 'Grenzwert.', 'limit(f(x),x,inf)'],
 ['vpasolve', 'Löst eine Gleichung als Kommazahl, mit Suchbereich.', 'vpasolve(P(q) == 0, q, [1 2])'],
 ['nchoosek', 'Binomialkoeffizient „n über k“.', 'nchoosek(4,2)'], ['factorial', 'Fakultät n!', 'factorial(5)'] ]],
['Komplexe Zahlen und Polynome', [
 ['real / imag', 'Realteil / Imaginärteil.', 'real(3+2i)'], ['conj', 'Konjugiert komplexe Zahl.', 'conj(3+2i)'], ['angle', 'Winkel im Bogenmaß. Für Grad: *180/pi.', 'angle(1+1i)*180/pi'],
 ['cart2pol', 'Liefert zuerst den Winkel, dann die Länge.', '[phi,r] = cart2pol(1,1)'],
 ['polynomialReduce', 'Polynomdivision. Zuerst kommt der Rest, dann das Ergebnis.', '[r(z),t(z)] = polynomialReduce(p(z),q(z))'], ['polynomialDegree', 'Grad des Polynoms.', 'n = polynomialDegree(p(z)-r(z))'] ]],
['Vektoren im Raum', [
 ['norm', 'Länge eines Vektors.', 'norm([2; -1; 2])'], ['dot', 'Skalarprodukt, eine Zahl.', 'dot([1; 2; 3],[4; -1; 0])'], ['cross', 'Kreuzprodukt, ein Vektor.', 'cross([1; 2; 0],[3; 1; 0])'],
 ['acosd / asind', 'Winkel in Grad aus Kosinus / Sinus. asind liefert höchstens 90°.', 'acosd(0.5)'] ]],
['Lineare Algebra', [
 ['A*B', 'Matrixprodukt. Die Reihenfolge zählt.', '[1 2; 3 4]*[5; 6]'], ['A\\b', 'Löst das Gleichungssystem A·x = b.', '[1 2; 3 -1]\\[5; 1]'], ['inv', 'Inverse Matrix.', 'inv([2 1; 5 3])'], ['det', 'Determinante.', 'det([2 1; 5 3])'],
 ['rank', 'Rang. Entscheidet über die Lösbarkeit.', 'rank([1 2; 2 4])'], ['null', 'Kern der Matrix.', 'KernL = null(L)'], ['eig', 'Eigenvektoren S (Spalten) und Eigenwerte D (Diagonale).', '[S,D] = eig(A)'],
 ['diag', 'Holt die Diagonale als Liste heraus.', 'diag([3 0; 0 6])'], ['isequal', 'Sind zwei Matrizen komplett gleich? 1 = ja, 0 = nein.', 'isequal([1 2],[1 2])'], ['pinv', 'Ersatz für die Inverse, wenn es keine gibt. Kommt nur auf dem Übungsblatt vor.', 'pinv([1 2; 2 4])'] ]],
['Programmieren', [
 ['if … end', 'Führt Code nur aus, wenn die Bedingung stimmt.', "x = 3;\nif x > 0\n    disp('positiv')\nend"], ['for … end', 'Wiederholt für jeden Wert der Liste.', 's = 0;\nfor k = 1:4\n    s = s + k;\nend\ns'],
 ['switch … end', 'Wählt je nach Wert einen Fall aus.', "Tag = 3;\nswitch Tag\n    case 3\n        disp('Mittwoch')\n    otherwise\n        disp('anderer Tag')\nend"],
 ['while … end', 'Wiederholt, solange die Bedingung stimmt.', 'x = 1;\nwhile x < 50\n    x = 2*x;\nend\nx'], ['==  ~=  <  <=', 'Vergleiche: gleich, ungleich, kleiner, kleiner gleich.', '3 == 3'], ['&  |  ~', 'und, oder, nicht.', '(2 > 1) & (3 > 1)'] ]],
['Diagramme', [
 ['figure, clf', 'Öffnet ein Bild und leert es.', 'figure(1)'], ['hold on', 'Neue Kurven kommen dazu, statt die alte zu ersetzen.', 'hold on'], ['grid on', 'Gitterlinien.', 'grid on'],
 ['plot', 'Linie aus Zahlenwerten: erst x, dann y.', "plot(xn,yn,'LineWidth',2)"], ['fplot', 'Zeichnet eine symbolische Funktion auf einem Bereich.', "fplot(f(x),[-2 2],'LineWidth',2)"], ['stem', 'Punkte mit Stiel, für Folgen.', "stem(n,Sn,'filled')"],
 ['quiver', 'Pfeil in 2D: Start x, y, dann Richtung x, y.', "quiver(0,0,x0(1),x0(2),'AutoScale','off')"], ['quiver3', 'Pfeil in 3D.', "quiver3(0,0,0,d(1),d(2),d(3),'AutoScale','off')"], ['xline', 'Senkrechte Linie, zum Beispiel an einer Polstelle.', "xline(double(xp(1)),'r--')"],
 ['xlabel, title, legend', 'Beschriftungen.', "xlabel('n')"], ['axis', 'Sichtbarer Bereich: [xmin xmax ymin ymax].', 'axis([-5 5 -5 5])'], ['axis square / equal', 'square: quadratischer Rahmen. equal: gleiche Einheiten auf beiden Achsen.', 'axis equal'],
 ['yline', 'Waagerechte Linie.', "yline(5,'k--')"], ['subplot', 'Teilt das Fenster: Zeilen, Spalten, Feldnummer.', 'subplot(2,1,1)'], ['view', 'Dreht den Blick auf ein 3D-Bild.', 'view([-50 30])'],
 ["'r--', 'mo-'", 'Farbe r g b k m y, Punkte o *, Linie - durchgezogen, -- gestrichelt, : gepunktet.', "plot(1:3,[2 4 3],'r--')"] ]],
];
export const NAMEN = [
['Aufgabe 1: Summe', [['N', 'größter Index'], ['n', 'Spalte 1 bis N'], ['a1n, a2n', 'die zwei Teil-Glieder'], ['an', 'das ganze Glied'], ['Sn', 'Liste der Teilsummen (Zahlen)'], ['ak', 'Glied mit Buchstabe k'], ['SK', 'Summenformel mit K'], ['SN', 'Formel mit eingesetztem N'], ['P', '1 = Probe erfolgreich, 0 = nicht']]],
['Aufgabe 2: Funktionen', [['x0, y0', 'Nullstellen und ihr y-Wert'], ['xp', 'Polstellen'], ['d1f, d2f, d3f', '1., 2., 3. Ableitung („d“ wie derivative)'], ['xe, ye', 'Extrempunkte'], ['xw, yw', 'Wendepunkte'], ['xn, yn', 'Zahlenwerte fürs Zeichnen („n“ wie numerisch)'], ['M', 'Ergebnis der Monotonie-Prüfung'], ['E, W', 'Art der Extrempunkte, Wendepunkte'], ['h(y), g(x)', 'Umkehrfunktion vor und nach dem Tauschen'], ['gminf, gpinf', 'Grenzwert bei minus / plus unendlich („inf“)']]],
['Aufgabe 3: Komplexe Zahlen', [['p, q', 'die zwei Polynome'], ['t, r', 'Ergebnis der Division und Rest'], ['zpr0', 'Nullstellen („0“) von p minus r'], ['zt0, zq0', 'Nullstellen von t und q'], ['rz, phi', 'Länge und Winkel (Polarform)'], ['n', 'Grad des Polynoms'], ['…_sort', 'sortierte Liste']]],
['Aufgabe 4: Vektoren', [['aNorm, bNorm', 'Längen'], ['ea, eb', 'Einheitsvektoren'], ['aDotb', 'Skalarprodukt'], ['aAglb1, aAglb2', 'Winkel („Agl“ wie angle), über Skalar- und Kreuzprodukt'], ['ab', 'Projektion von a auf b'], ['d', 'Kreuzprodukt'], ['A', 'Fläche'], ['V', 'Spatprodukt']]],
['Aufgabe 5: Leontief', [['A', 'interner Verbrauch'], ['I', 'Einheitsmatrix'], ['L', 'Leontief-Matrix I − A'], ['xa, ya', 'Produktion und Überschuss in Teil (a)'], ['iVa', 'interner Verbrauch in Teil (a)'], ['iL', 'Inverse von L'], ['yb, xb', 'Überschuss und Produktion in Teil (b)'], ['RangL, RangLy', 'Rang von L und von L mit yb'], ['KernL, lambda', 'Kern und freier Faktor']]],
['Aufgabe 6: Dynamik', [['x0', 'Startzustand'], ['xt', 'alle Perioden, jede eine Spalte'], ['xn', 'Zustand nach n Perioden'], ['S, D', 'Eigenvektoren und Eigenwerte'], ['iS', 'Inverse von S']]],
];
export const FEHLER = [
['„Undefined function or variable“ / „Unrecognized“', 'Tippfehler im Namen, falsche Groß- und Kleinschreibung oder die Zeile davor wurde nicht ausgeführt.'],
['„Incorrect dimensions for matrix multiplication“', 'Punkt vergessen: «.*» oder «.^» statt «*» oder «^». Oder Zeile statt Spalte.'],
['„Invalid expression“', 'Klammer fehlt, Komma statt Punkt, oder «2x» statt «2*x».'],
['„Index exceeds …“', 'Du greifst auf einen Eintrag zu, den es nicht gibt. MATLAB zählt ab 1.'],
['Kein Fehler, aber falsches Ergebnis', 'Oft fehlen Klammern im Nenner oder beim Minus: «a - (b + 1)».'],
['Warnung „Solution is not unique“', 'Kein Fehler. Es gibt mehrere Lösungen, MATLAB zeigt eine davon.'],
['„Empty sym: 2-by-0“', 'Kein Fehler. Bei «null(A)» heißt das: Der Kern besteht nur aus dem Nullvektor. Bei «solve»: keine Lösung gefunden.'],
['Vergleich gibt 0, obwohl es gleich aussieht', 'Beide Listen mit «sort» sortieren oder beide Seiten mit «simplify(expand( … ))» vereinfachen.'],
['In der Inversen steht überall Inf', 'Die Determinante ist 0. Es gibt keine Inverse.'],
['Riesiger Bruch mit 15 Ziffern oben und unten', '«sym» muss direkt um die Zahl unter der Wurzel: «sqrt(sym(3))» statt «sym(sqrt(3)+1)».'],
['Lange Kommazahl statt Bruch', '«sym( … )» um die Zahlen setzen und «FloatingPointOutput» auf false stellen.'],
];
export const CHECK = [
['Zuerst (2 Minuten)', ['Alle sechs Aufgaben überfliegen', 'Mit der anfangen, die dir am leichtesten fällt', 'Zahlen aus der Aufgabe doppelt lesen: Vorzeichen, Hochzahlen, N']],
['In jeder Aufgabe', ['Kommentar über der Zeile lesen: Er sagt, was verlangt ist', 'Variablennamen aus der Vorlage niemals ändern', '„symbolisch“ steht da → «sym( … )»', '„in Grad“ steht da → «acosd» oder «*180/pi»', 'Nach **jeder** Lücke **Skript ausführen** drücken: Läuft es nicht, gibt es für die Aufgabe keine Punkte', 'Mit **Senden** prüfen, ob das Ergebnis stimmt', 'Die ersten Zeilen doppelt prüfen: Folgefehler zählen als falsch']],
['Wenn es hakt', ['Nur Zeilen stehen lassen, die laufen. Eine kaputte Zeile kann die ganze Aufgabe kosten', 'Fällt dir nichts ein, schreibe etwas Einfaches, das läuft, zum Beispiel «Sn = an»', 'Die Proben in der Vorlage nutzen: „nicht erfolgreich“ heißt, ein Fehler liegt darüber', 'Nach 5 Minuten ohne Fortschritt weitergehen und später zurückkommen']],
['Zum Schluss', ['Einmal mit «clear» alles von oben laufen lassen', 'Keine rote Meldung mehr?', 'Alle Lücken gefüllt?', 'Rechtzeitig abgeben']],
];
