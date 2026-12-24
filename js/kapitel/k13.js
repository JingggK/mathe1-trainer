import { N, E, S, R, C, F, T, W, X, L, fig, mc, num, code, gap, ord } from './h.js';
const A3 = 'A = sym([0 0.5 0.2; 0 0.5 0.4; 0 0 0.2])';
const LS = `${A3}\nI = sym(eye(size(A)))\nL = I - A`;
const g3 = { n: [['R', 60, 80], ['Z', 200, 80], ['E', 340, 80]], e: [[0, 1, '0,5'], [1, 2, '0,4'], [0, 2, '0,2', 1], [1, 1, '0,5'], [2, 2, '0,2']] };
export default { id: 'leontief', t: 'Leontief-Modell', sub: 'Produktion, interner Verbrauch, Überschuss', exam: 5, lessons: [
{ t: 'Die Idee', b: [
 'Eine Firma braucht Teile ihrer Produktion **selbst**: Ein Kraftwerk braucht Kohle, das Bergwerk braucht Strom. Was übrig bleibt, kann verkauft werden.',
 N(S('Eine Bäckerei als Beispiel', ['Die Bäckerei backt 100 Brote. 10 davon isst das Team selbst.'], ['Verkaufen kann sie also $100-10=90$. Das ist der **Überschuss**.'], ['Rückwärts gefragt: Sie will 180 verkaufen und isst immer 10 % selbst. Dann bleiben von jedem Brot 0,9 übrig, sie muss also $180:0{,}9=200$ backen.'], ['Genau diese zwei Fragen kommen in der Klausur. (a) Produktion bekannt, Überschuss gesucht. (b) Überschuss bekannt, Produktion gesucht. Nur mit mehreren Produkten gleichzeitig, deshalb mit Matrizen.'])),
 F(R`\text{Produktion}-\text{Eigenverbrauch}=\text{Überschuss}`),
 F(R`\vec{x}-A\vec{x}=\vec{y}`),
 L('$\\vec x$ Gesamtproduktion', '$A$ Matrix des **internen Verbrauchs**', '$A\\vec x$ wird intern verbraucht', '$\\vec y$ Überschuss (Marktabgabe)'),
 'Kurz geschrieben mit der **Leontief-Matrix** $L = I-A$:',
 F(R`L\vec{x}=\vec{y},\qquad \vec{x}=L^{-1}\vec{y}`),
 mc('Du produzierst 100, intern werden 35 verbraucht. Überschuss?', ['65', '135', '35'], ''),
 mc('Was ist $L$?', ['$I-A$', '$A-I$', '$A^{-1}$'], 'Einheitsmatrix **minus** Verbrauchsmatrix.') ] },
{ t: 'Die Matrix aus der Grafik lesen', b: [
 'In der Klausur bekommst du ein **Pfeilbild** und musst daraus A aufstellen. Regel:',
 F(R`\textbf{Zeile = Start},\qquad\textbf{Spalte = Ziel}`),
 fig('graph', { ...g3, cap: 'Pfeil von R nach Z mit 0,5: Eintrag in Zeile R, Spalte Z.' }),
 'Gehe **Pfeil für Pfeil** vor:',
 L('R → Z: 0,5, also Zeile 1, Spalte 2', 'R → E: 0,2, also Zeile 1, Spalte 3', 'Z → Z (Schleife): 0,5, also Zeile 2, Spalte 2', 'Z → E: 0,4, also Zeile 2, Spalte 3', 'E → E (Schleife): 0,2, also Zeile 3, Spalte 3', 'Kein Pfeil → 0'),
 F(R`A=\begin{pmatrix}0&0{,}5&0{,}2\\0&0{,}5&0{,}4\\0&0&0{,}2\end{pmatrix}`),
 W('Eine **Schleife** (Pfeil auf sich selbst) steht auf der **Diagonalen**. Sie wird am häufigsten vergessen.'),
 T('Zähle zum Schluss: **Anzahl Pfeile = Anzahl Einträge ungleich 0**. Hier 5 und 5.'),
 N(S('So stellst du A auf, ohne dich zu vertun', ['Male eine leere Tabelle. Links schreibst du „von R, von Z, von E“, oben „nach R, nach Z, nach E“.'], ['Nimm den ersten Pfeil und fahre ihn mit dem Finger nach. Wo startet er? Das ist die Zeile. Wo endet er? Das ist die Spalte.'], ['Zahl eintragen, Pfeil im Bild abhaken. Dann der nächste.'], ['Alle leeren Felder werden 0.'], ['Zeile für Zeile abtippen.', 'A = sym([0 0.5 0.2; 0 0.5 0.4; 0 0 0.2])', 'Kommazahlen mit **Punkt** schreiben, auch wenn im Bild ein Komma steht.'])),
 X('Die Reihenfolge der Zeilen steht in der Aufgabe, zum Beispiel $\\vec x^t=(R,Z,E)$. Halte dich genau daran, auch wenn das Bild anders angeordnet ist.'),
 mc('Ein Pfeil geht von E nach R mit 0,3. Reihenfolge (R, Z, E). Wohin kommt die 0,3?', ['Zeile 3, Spalte 1', 'Zeile 1, Spalte 3', 'Zeile 3, Spalte 3'], 'Start E = Zeile 3, Ziel R = Spalte 1.'),
 code('Stelle A symbolisch auf: R→Z 0.5, Z→E 0.25, E→E 0.5. Reihenfolge (R, Z, E).', 'A = sym([0 0.5 0; 0 0 0.25; 0 0 0.5])') ] },
{ t: 'Teil (a): Überschuss berechnen', b: [
 'Gegeben ist die Produktion «xa», gesucht der Überschuss «ya».',
 C(`sympref('FloatingPointOutput',false);\n${A3};\nI   = sym(eye(size(A)));\nL   = I - A\nxa  = sym([100; 80; 50]);\nya  = L*xa\niVa = xa - ya`),
 '«iVa» ist der interne Verbrauch: Produktion minus Überschuss.',
 T('**Deute negative Werte:** Steht in «ya» eine negative Zahl, reicht die Produktion nicht für den Eigenbedarf. Diese Menge müsste zugekauft werden.'),
 code('Berechne die Leontief-Matrix «L».', 'L = I - A', { s: `${A3}\nI = sym(eye(size(A)))` }),
 code('Berechne den Überschuss «ya» zur Produktion «xa».', 'ya = L*xa', { s: `${LS}\nxa = sym([10; 5; 2])` }),
 code('Berechne den internen Verbrauch «iVa».', 'iVa = xa - ya', { s: `${LS}\nxa = sym([10; 5; 2])\nya = L*xa`, alt: ['iVa = A*xa'], w: '«A*xa» ist dasselbe.' }) ] },
{ t: 'Teil (b): Produktion berechnen', b: [
 'Jetzt ist der gewünschte Überschuss «yb» gegeben. Gesucht ist die nötige Produktion «xb». Du löst also ein Gleichungssystem.',
 C(`sympref('FloatingPointOutput',false);\n${A3};\nL  = sym(eye(3)) - A;\nyb = sym([0; 0; 40]);\niL = inv(L)\nxb = L\\yb\nisequal(L*xb,yb)`),
 'Bedeutung: Um 40 Endprodukte abzugeben, müssen 50 E, 40 Z und 30 R hergestellt werden.',
 W('**Richtung beachten:** Von Produktion zu Überschuss mit «L*x». Von Überschuss zu Produktion mit «L\\y» oder «inv(L)*y».'),
 code('Berechne die nötige Produktion «xb» für den Überschuss «yb».', 'xb = L\\yb', { s: `${LS}\nyb = sym([0; 0; 4])` }),
 mc('Gegeben ist der gewünschte Überschuss. Womit rechnest du?', ['«xb = L\\yb»', '«xb = L*yb»', '«xb = A*yb»'], '') ] },
{ t: 'Klausuraufgabe 5 komplett', b: [
 X('**15 Punkte.** Die Lösbarkeits-Prüfung mit dem doppelten «if» war in allen vier vorliegenden Klausuren dabei. Lerne sie auswendig.'),
 N('**Erst zusammen.** Reihenfolge (R, Z, E):',
 fig('graph', { n: [['R', 60, 80], ['Z', 200, 80], ['E', 340, 80]], e: [[0, 1, '0,5'], [1, 2, '0,25'], [0, 2, '0,2', 1], [2, 2, '0,5']], cap: '(a) Produktion (20, 10, 8), (b) gewünschter Überschuss (0, 0, 6)' }),
 S('Aufgabe 5, Zeile für Zeile', ['Vier Pfeile, also vier Zahlen. R→Z: Zeile 1, Spalte 2. R→E: Zeile 1, Spalte 3. Z→E: Zeile 2, Spalte 3. E→E: Zeile 3, Spalte 3.', 'clear\nA = sym([0 0.5 0.2; 0 0 0.25; 0 0 0.5])'], ['„Einheitsmatrix der Dimensionen von A“: immer dieselbe Zeile.', 'I = sym(eye(size(A)))'], ['„Leontief-Matrix“: Einheitsmatrix minus A.', 'L = I - A'], ['**(a)** „gegebene Gesamtproduktion symbolisch“: als Spalte.', 'xa = sym([20; 10; 8])'], ['„gesuchter Überschuss“: vorwärts, also **mal** L.', 'ya = L*xa', 'Von 8 E bleiben 4 übrig, weil E die Hälfte selbst braucht.'], ['„interner Verbrauch“: Produktion minus Überschuss.', 'iVa = xa - ya'], ['**(b)** „Leontief-Inverse“:', 'iL = inv(L)'], ['„gegebener Überschuss“:', 'yb = sym([0; 0; 6])'], ['„Rang von L“ und „Rang der erweiterten Matrix“: Beim zweiten hängst du yb rechts an.', 'RangL = rank(L)\nRangLy = rank([L yb])\nn = min(size(L))'], ['Doppelte Frage: Gibt es eine Lösung? Wenn ja: Ist es nur eine?', "if RangL == RangLy\n    if RangL == n\n        disp('LGS eindeutig lösbar')\n        xb = L\\yb\n    else\n        disp('LGS lösbar, aber nicht eindeutig')\n    end\nelse\n    disp('LGS nicht lösbar')\nend", 'Rückwärts, vom Überschuss zur Produktion: «L\\yb». Man braucht 12 E, 3 Z und 3,9 R.']),
 'Jetzt du:'),
 fig('graph', { n: [['R', 60, 80], ['Z', 200, 80], ['E', 340, 80]], e: [[0, 0, '0,2'], [0, 1, '0,4'], [1, 2, '0,5'], [2, 1, '0,25', 1]], cap: 'Reihenfolge: (R, Z, E)' }),
 '(a) Produktion $(10,8,4)$, (b) gewünschter Überschuss $(0,0,7)$.',
 gap('Vorlage', "% Matrix des internen Verbrauchs\nA  = ⟦sym([0.2 0.4 0; 0 0 0.5; 0 0.25 0])⟧\nI  = ⟦sym(eye(size(A)))⟧\nL  = ⟦I - A⟧\n% (a)\nxa  = ⟦sym([10; 8; 4])⟧\nya  = ⟦L*xa⟧\niVa = ⟦xa - ya⟧\n% (b)\niL  = ⟦inv(L)⟧\nyb  = ⟦sym([0; 0; 7])⟧\nRangL  = ⟦rank(L)⟧\nRangLy = ⟦rank([L yb])⟧\nn      = ⟦min(size(L))⟧\nif ⟦RangL == RangLy⟧\n    if ⟦RangL == n⟧\n        disp('LGS eindeutig lösbar')\n        xb = ⟦L\\yb⟧\n    end\nend", { typ: 5 }) ] },
{ t: 'Großes Beispiel mit vier Stationen', neu: 'gross', b: [
 'Mehr Kreise im Bild machen die Aufgabe nicht schwerer, nur länger. Reihenfolge hier: (R, Z1, Z2, E).',
 fig('graph', { n: [['R', 60, 130], ['Z1', 200, 50], ['Z2', 200, 210], ['E', 340, 130]], e: [[0, 1, '2'], [0, 2, '1'], [1, 1, '0,5'], [1, 2, '3'], [2, 3, '1'], [1, 3, '1']], cap: 'Die Zahl 2 am Pfeil R → Z1 heißt: Für 1 Stück Z1 braucht man 2 Stück R.' }),
 'Zahlen über 1 sind erlaubt. Sie bedeuten: Man braucht mehrere Teile für ein Stück.',
 S('10 Endprodukte sollen verkauft werden', ['Sechs Pfeile, sechs Zahlen. Zeile R: nach Z1 eine 2, nach Z2 eine 1.', 'A = sym([0 2 1 0; 0 0.5 3 1; 0 0 0 1; 0 0 0 0])', 'Zeile Z1 hat drei Einträge: die Schleife 0,5, dann nach Z2 die 3 und nach E die 1.'], ['L aufstellen wie immer.', 'L = sym(eye(size(A))) - A'], ['Nur E wird verkauft, alles andere ist 0.', 'yb = sym([0; 0; 0; 10])'], ['Rückwärts rechnen.', 'xb = L\\yb', 'E: 10. Z2: 10. Z1: $\\frac{3\\cdot 10+1\\cdot 10}{0{,}5}=80$. R: $2\\cdot 80+10=170$.'], ['Probe.', 'isequal(L*xb,yb)']),
 T('Du kannst auch mit «det(L) ~= 0» prüfen, ob es genau eine Lösung gibt. In der Vorlage ist aber meistens der Weg über den Rang gefragt.'),
 code('Stelle A symbolisch auf: R→Z1 0.5, R→Z2 0.2, Z1→E 0.4, Z2→E 0.1. Reihenfolge (R, Z1, Z2, E).', 'A = sym([0 0.5 0.2 0; 0 0 0 0.4; 0 0 0 0.1; 0 0 0 0])', { h: 'Vier Zeilen mit je vier Zahlen. Die letzte Zeile (Start bei E) hat nur Nullen.' }),
 mc('Bei 4 Stationen: Wie viele Zahlen stehen in A?', ['16', '8', '4'], '4 Zeilen mal 4 Spalten, die Nullen zählen mit.') ] },
], test: [
 mc('Pfeil von Z1 nach E mit 0,4. In welcher Zeile steht der Eintrag?', ['In der Zeile von Z1', 'In der Zeile von E', 'Auf der Diagonalen'], 'Zeile = Start.'),
 code('Leontief-Matrix «L» aus «I» und «A».', 'L = I - A', { s: `${A3}\nI = sym(eye(size(A)))` }),
 code('Überschuss «ya» zur Produktion «xa».', 'ya = L*xa', { s: `${LS}\nxa = sym([5; 5; 5])` }),
 code('Leontief-Inverse in «iL».', 'iL = inv(L)', { s: LS }),
 num('Zwei Sektoren: $A=\\begin{pmatrix}0{,}5&0\\\\0{,}2&0\\end{pmatrix}$, $x=(10,8)$. Zweiter Eintrag von y?', 6, '8-(0.2*10+0*8)', '$8-(0{,}2\\cdot 10) = 6$.'),
 mc('In «ya» steht ein negativer Wert. Was heißt das?', ['Es wird mehr verbraucht als hergestellt', 'Rechenfehler', 'Es gibt keine Lösung'], ''),
 code('Produktion «xb» zum Überschuss «yb».', 'xb = L\\yb', { s: `${LS}\nyb = sym([1; 1; 1])` }),
 gap('Ergänze die zwei Bedingungen.', "if ⟦RangL == RangLy⟧ % lösbar?\n    if ⟦RangL == n⟧ % eindeutig?\n        xb = L\\yb\n    end\nend", { s: 'RangL = 3\nRangLy = 5\nn = 4' }) ] };
