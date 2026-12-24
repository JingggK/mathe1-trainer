import { R, C, F, T, W, X, L, fig, mc, num, code, gap, ord } from './h.js';
const S1 = "N = 12\nn = (1:N)'";
export default { id: 'summen', t: 'Folgen und Summen', sub: 'Glieder, Teilsummen, symsum', exam: 1, lessons: [
{ t: 'Was bedeutet das Summenzeichen?', b: [
 F(R`S_N=\sum_{n=1}^{N} a_n = a_1+a_2+\cdots+a_N`),
 'Gelesen: „Setze für n nacheinander 1, 2, 3, … bis N ein und **addiere alles**.“',
 L('$n$ ist der **Index** (läuft hoch)', '$a_n$ ist die Vorschrift für ein **Glied**', '$N$ ist das Ende', '$S_N$ ist die **Teilsumme** bis N'),
 'Beispiel: $a_n = 2n$ und $N = 4$ ergibt $2+4+6+8 = 20$.',
 num('Berechne $\\sum_{n=1}^{4} n^2$.', 30, 'sum((1:4).^2)', '$1 + 4 + 9 + 16 = 30$.'),
 num('Berechne $\\sum_{n=1}^{3} (n^2 - n)$.', 8, 'sum((1:3).^2-(1:3))', 'Glieder: $0,\\ 2,\\ 6$. Zusammen 8.') ] },
{ t: 'Bekannte Summen', b: [
 'Für manche Summen gibt es fertige Formeln:',
 F(R`\sum_{n=1}^{N} n=\frac{N(N+1)}{2}`), F(R`\sum_{n=1}^{N} n^2=\frac{N(N+1)(2N+1)}{6}`), F(R`\sum_{n=0}^{N} q^n=\frac{1-q^{N+1}}{1-q}`),
 'Bei einer **Teleskopsumme** hebt sich fast alles weg:',
 F(R`\sum_{n=1}^{N}\left(\frac{1}{n}-\frac{1}{n+1}\right)=1-\frac{1}{N+1}`),
 T('**Vollständige Induktion** beweist solche Formeln: (1) Die Formel stimmt für $N=1$. (2) Wenn sie für $N$ stimmt, dann auch für $N+1$. Wie bei Dominosteinen fallen dann alle.'),
 num('Summe der Zahlen 1 bis 50?', 1275, 'sum(1:50)', '$\\frac{50 \\cdot 51}{2} = 1275$.'),
 mc('Was ist $\\sum_{n=1}^{9} \\left(\\frac{1}{n}-\\frac{1}{n+1}\\right)$?', ['$\\frac{9}{10}$', '$\\frac{1}{10}$', '$\\frac{10}{9}$'], 'Es bleibt $1 - \\frac{1}{10}$ übrig.') ] },
{ t: 'Summen in MATLAB: der Zahlenweg', b: [
 'Das Rezept hat immer dieselben Schritte. Beispiel mit $a_{1n} = n^2$, $a_{2n} = 3n+1$ und $a_n = a_{1n} - a_{2n}$:',
 C("N   = 6;\nn   = (1:1:N)';\na1n = n.^2;\na2n = 3*n + 1;\nan  = a1n - a2n;\nSn  = cumsum(an);\nFolgen_Tab = table(n,a1n,a2n,an,Sn)"),
 '«cumsum» ist die **laufende** Summe: In Zeile 3 steht $a_1+a_2+a_3$. Der letzte Wert «Sn(N)» ist das Gesamtergebnis.',
 W('«sum» liefert nur **eine** Zahl, «cumsum» die ganze Liste. In der Klausur ist die Liste «Sn» gefragt.'),
 fig('stem', { d: [[1, -3], [2, -6], [3, -7], [4, -4], [5, 5], [6, 22]], cap: "Teilsummen als stem(n,Sn,'filled')" }),
 code('Berechne $a_{1n} = 2n^2 - 3n + 4$ als Spalte «a1n».', 'a1n = 2*n.^2 - 3*n + 4', { s: S1 }),
 code('Bilde «an» als Produkt von «a1n» und «a2n».', 'an = a1n .* a2n', { s: `${S1}\na1n = n - 2\na2n = n + 5` }),
 code('Berechne die Teilsummen «Sn» aus «an».', 'Sn = cumsum(an)', { s: `${S1}\nan = n.^2 - 1` }) ] },
{ t: 'Summen in MATLAB: der Formelweg', b: [
 'Mit «symsum» berechnet MATLAB die **allgemeine Formel** für beliebiges K. Danach setzt du dein N ein und vergleichst.',
 C("N = 6;\nn = (1:N)';\nSn = cumsum(n.^2 - (3*n + 1));\nsympref('FloatingPointOutput',false);\nsyms k K integer positive\nak = k^2 - (3*k + 1)\nSK = symsum(ak,1,K)\nSN = subs(SK,K,N)\nif SN == Sn(N)\n    disp('Probe erfolgreich')\nend"),
 L('«symsum(ak,1,K)»: Summe von «ak» für k von 1 bis K', 'Beim symbolischen «k» schreibst du «k^2» **ohne** Punkt, denn k ist ein einzelner Buchstabe.'),
 W('Beim Abziehen gehören Klammern um den zweiten Teil: «k^2 - (3*k + 1)». Ohne Klammern stimmt das Vorzeichen der 1 nicht.'),
 code('Definiere «ak» symbolisch für $a_{1k} = k^2+2$ **minus** $a_{2k} = 2k-3$.', 'ak = (k^2 + 2) - (2*k - 3)', { s: 'syms k K integer positive' }),
 code('Bilde die Summe von «ak» von 1 bis «K» in «SK».', 'SK = symsum(ak,1,K)', { s: 'syms k K integer positive\nak = k^2 - 2*k', alt: ['SK = symsum(ak,k,1,K)'] }),
 ord('Bringe den Formelweg in die richtige Reihenfolge.', ['syms k K integer positive', 'ak = k^2 - 1', 'SK = symsum(ak,1,K)', 'SN = subs(SK,K,N)', 'if SN == Sn(N)'], 'Buchstaben anlegen → Glied → Summe → Einsetzen → Probe.') ] },
{ t: 'Klausuraufgabe 1 komplett', b: [
 X('**15 Punkte.** Dieser Aufgabentyp kam in allen vier vorliegenden Klausuren als Aufgabe 1. Nur N, die Glieder und das Rechenzeichen dazwischen ändern sich.'),
 'Fülle die ganze Vorlage aus. Gegeben: $N = 8$, $a_n = a_{1n} \\cdot a_{2n}$ mit $a_{1n} = n+2$ und $a_{2n} = n-3$.',
 gap('Zahlenweg', "N   = ⟦8⟧\n% Spalten-Vektor der Indices von 1 bis N\nn   = ⟦(1:1:N)'⟧;\n% Teil-Glieder\na1n = ⟦n + 2⟧;\na2n = ⟦n - 3⟧;\n% Glieder an\nan  = ⟦a1n .* a2n⟧;\n% Teilsummen\nSn  = ⟦cumsum(an)⟧;", {}),
 gap('Formelweg', "syms k K integer positive\n% Glieder ak\nak = ⟦(k + 2)*(k - 3)⟧\n% Teilsummen von 1 bis K\nSK = ⟦symsum(ak,1,K)⟧\n% N für K einsetzen\nSN = ⟦subs(SK,K,N)⟧\nif ⟦SN == Sn(N)⟧\n    disp('Probe erfolgreich')\nend", { s: "N = 8\nn = (1:N)'\nSn = cumsum((n+2).*(n-3))" }),
 L('**Punktefallen:**', '«.*» und «.^» bei der Liste «n»', '«*» und «^» beim Buchstaben «k»', "Spalte statt Zeile: das «'» hinter der Klammer", 'Klammern beim Minus') ] },
], test: [
 num('$\\sum_{n=1}^{5} (2n-1) = ?$', 25, 'sum(2*(1:5)-1)', '$1+3+5+7+9 = 25$.'),
 code('Berechne «an» als **Summe** von «a1n» und «a2n».', 'an = a1n + a2n', { s: `${S1}\na1n = n.^2\na2n = 3 - n` }),
 code('Berechne $a_{2n} = 2n^2 - 2n + 1$ in «a2n».', 'a2n = 2*n.^2 - 2*n + 1', { s: S1 }),
 code('Lege «k» und «K» als positive ganze Zahlen an.', 'syms k K integer positive'),
 mc('Was steht in «Sn(3)», wenn «Sn = cumsum(an)»?', ['$a_1+a_2+a_3$', '$a_3$', 'Die Summe aller Glieder'], ''),
 code('Setze in «SK» für «K» die Zahl «N» ein. Name: «SN».', 'SN = subs(SK,K,N)', { s: 'syms k K integer positive\nN = 15\nSK = symsum(k^2,1,K)' }),
 mc('Was ist richtig für den Buchstaben «k» («syms k»)?', ['«ak = k^2 - 1»', '«ak = cumsum(k)»', "«ak = (1:k)'»"], 'Mit Symbolen rechnest du wie auf Papier.'),
 code('Zeichne «Sn» gegen «n» als gefüllten Stem-Plot in «s4».', "s4 = stem(n,Sn,'filled')", { s: `${S1}\nSn = cumsum(n)` }),
 num('Berechne $\\sum_{n=1}^{12} (n-1)(n+1)$.', 638, 'sum(((1:12)-1).*((1:12)+1))', '$\\sum n^2 - 12 = 650 - 12 = 638$.') ] };
