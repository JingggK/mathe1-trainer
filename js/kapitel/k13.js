import { R, C, F, T, W, X, L, fig, mc, num, code, gap, ord } from './h.js';
const A3 = 'A = sym([0 0.5 0.2; 0 0.5 0.4; 0 0 0.2])';
const LS = `${A3}\nI = sym(eye(size(A)))\nL = I - A`;
const g3 = { n: [['R', 60, 80], ['Z', 200, 80], ['E', 340, 80]], e: [[0, 1, '0,5'], [1, 2, '0,4'], [0, 2, '0,2', 1], [1, 1, '0,5'], [2, 2, '0,2']] };
export default { id: 'leontief', t: 'Leontief-Modell', sub: 'Produktion, interner Verbrauch, Überschuss', exam: 5, lessons: [
{ t: 'Die Idee', b: [
 'Eine Firma braucht Teile ihrer Produktion **selbst**: Ein Kraftwerk braucht Kohle, das Bergwerk braucht Strom. Was übrig bleibt, kann verkauft werden.',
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
 fig('graph', { n: [['R', 60, 80], ['Z', 200, 80], ['E', 340, 80]], e: [[0, 0, '0,2'], [0, 1, '0,4'], [1, 2, '0,5'], [2, 1, '0,25', 1]], cap: 'Reihenfolge: (R, Z, E)' }),
 '(a) Produktion $(10,8,4)$, (b) gewünschter Überschuss $(0,0,7)$.',
 gap('Vorlage', "% Matrix des internen Verbrauchs\nA  = ⟦sym([0.2 0.4 0; 0 0 0.5; 0 0.25 0])⟧\nI  = ⟦sym(eye(size(A)))⟧\nL  = ⟦I - A⟧\n% (a)\nxa  = ⟦sym([10; 8; 4])⟧\nya  = ⟦L*xa⟧\niVa = ⟦xa - ya⟧\n% (b)\niL  = ⟦inv(L)⟧\nyb  = ⟦sym([0; 0; 7])⟧\nRangL  = ⟦rank(L)⟧\nRangLy = ⟦rank([L yb])⟧\nn      = ⟦min(size(L))⟧\nif ⟦RangL == RangLy⟧\n    if ⟦RangL == n⟧\n        disp('LGS eindeutig lösbar')\n        xb = ⟦L\\yb⟧\n    end\nend", {}) ] },
], test: [
 mc('Pfeil von Z1 nach E mit 0,4. In welcher Zeile steht der Eintrag?', ['In der Zeile von Z1', 'In der Zeile von E', 'Auf der Diagonalen'], 'Zeile = Start.'),
 code('Leontief-Matrix «L» aus «I» und «A».', 'L = I - A', { s: `${A3}\nI = sym(eye(size(A)))` }),
 code('Überschuss «ya» zur Produktion «xa».', 'ya = L*xa', { s: `${LS}\nxa = sym([5; 5; 5])` }),
 code('Leontief-Inverse in «iL».', 'iL = inv(L)', { s: LS }),
 num('Zwei Sektoren: $A=\\begin{pmatrix}0{,}5&0\\\\0{,}2&0\\end{pmatrix}$, $x=(10,8)$. Zweiter Eintrag von y?', 6, '8-(0.2*10+0*8)', '$8-(0{,}2\\cdot 10) = 6$.'),
 mc('In «ya» steht ein negativer Wert. Was heißt das?', ['Es wird mehr verbraucht als hergestellt', 'Rechenfehler', 'Es gibt keine Lösung'], ''),
 code('Produktion «xb» zum Überschuss «yb».', 'xb = L\\yb', { s: `${LS}\nyb = sym([1; 1; 1])` }),
 gap('Ergänze die zwei Bedingungen.', "if ⟦RangL == RangLy⟧ % lösbar?\n    if ⟦RangL == n⟧ % eindeutig?\n        xb = L\\yb\n    end\nend", { s: 'RangL = 3\nRangLy = 5\nn = 4' }) ] };
