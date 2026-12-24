import { R, C, F, T, W, X, L, fig, mc, num, code, gap, ord } from './h.js';
const PS = 'syms z\nsyms p(z) q(z)\np(z) = z^4 - 2*z^3 + 6*z^2 - 7*z + 9\nq(z) = z^2 + 4\n[r(z),t(z)] = polynomialReduce(p(z),q(z))\n%! r(z) = z + 1\n%! t(z) = z^2 - 2*z + 2';
export default { id: 'polynome', t: 'Polynome und Polynomdivision', sub: 'Nullstellen, Rest, gemeinsame Nullstellen', exam: 3, lessons: [
{ t: 'Polynome und ihre Nullstellen', b: [
 'Ein **Polynom** besteht aus Potenzen: $p(z) = z^3-2z^2+z-2$. Der **Grad** ist die höchste Potenz, hier 3.',
 'Wichtigster Satz: Ein Polynom vom Grad n hat **genau n Nullstellen**, wenn man komplexe und mehrfache mitzählt. Und es lässt sich komplett zerlegen:',
 F(R`p(z)=(z-z_1)(z-z_2)\cdots(z-z_n)`),
 '(So gilt es, wenn vor der höchsten Potenz eine 1 steht.)',
 C("syms z\np(z) = z^3 - 2*z^2 + z - 2;\nn  = polynomialDegree(p(z))\nz0 = solve(p(z) == 0, z)"),
 T('Von Hand: Erst eine Nullstelle **raten** (0, ±1, ±2, …), dann durch $(z-z_1)$ teilen. Der Rest hat einen kleineren Grad.'),
 num('Wie viele Nullstellen (mit Vielfachheit) hat $z^5-z^4+4z-3$?', 5, 'polynomialDegree(sym("z")^5-sym("z")^4+4*sym("z")-3)', 'So viele wie der Grad.'),
 mc('Welche Zahl ist eine Nullstelle von $z^3-7z+6$?', ['$1$', '$0$', '$-1$'], '$1-7+6 = 0$.') ] },
{ t: 'Polynomdivision', b: [
 'Polynome teilst du wie Zahlen, mit Ergebnis und **Rest**. Bei Zahlen: $17 = 3\\cdot 5+2$. Bei Polynomen:',
 F(R`p(z)=t(z)\cdot q(z)+r(z)`),
 L('$p$ wird geteilt durch $q$', '$t$ ist das Ergebnis (Teiler-Polynom)', '$r$ ist der Rest. Sein Grad ist kleiner als der von $q$.'),
 '**Von Hand**: $(z^3+2z^2-z+3) : (z^2+1)$',
 L('$z^3 : z^2 = z$. Zurück: $z(z^2+1) = z^3+z$. Abziehen: $2z^2-2z+3$', '$2z^2 : z^2 = 2$. Zurück: $2z^2+2$. Abziehen: $-2z+1$', 'Fertig: $t = z+2$, $r = -2z+1$'),
 C('syms z\nsyms p(z) q(z)\np(z) = z^3 + 2*z^2 - z + 3;\nq(z) = z^2 + 1;\n[r(z),t(z)] = polynomialReduce(p(z),q(z))\nexpand(t(z)*q(z) + r(z))'),
 W('**Reihenfolge merken:** «polynomialReduce» liefert **zuerst den Rest** «r», dann das Ergebnis «t». Wer das vertauscht, verliert in der ganzen Aufgabe Punkte.'),
 code('Teile «p(z)» durch «q(z)». Rest in «r(z)», Ergebnis in «t(z)».', '[r(z),t(z)] = polynomialReduce(p(z),q(z))', { s: 'syms z\np(z) = z^3 - 1\nq(z) = z - 2' }),
 mc('$z^3+z+1$ geteilt durch $z^2+1$: Wie lautet der Rest?', ['$1$', '$z$', '$z+1$'], '$z\\cdot(z^2+1) = z^3+z$, übrig bleibt 1.') ] },
{ t: 'Der Trick mit p − r', b: [
 'Ziehst du den Rest ab, geht die Division auf:',
 F(R`p(z)-r(z)=t(z)\cdot q(z)`),
 'Ein Produkt ist null, wenn **einer** der Faktoren null ist. Deshalb sind die Nullstellen von $p-r$ genau die Nullstellen von $t$ **und** $q$ zusammen.',
 C("sympref('FloatingPointOutput',false);\nsyms z\nsyms p(z) q(z)\np(z) = z^4 - 2*z^3 + 6*z^2 - 7*z + 9;\nq(z) = z^2 + 4;\n[r(z),t(z)] = polynomialReduce(p(z),q(z))\nzpr0 = solve(p(z)-r(z) == 0, z)\nzt0  = solve(t(z) == 0, z)\nzq0  = solve(q(z) == 0, z)"),
 'Zum Vergleichen müssen beide Listen **gleich sortiert** sein. Dafür gibt es «sort»:',
 C("syms z\nzpr0 = solve((z^2-2*z+2)*(z^2+4) == 0, z);\nzt0 = solve(z^2-2*z+2 == 0, z);\nzq0 = solve(z^2+4 == 0, z);\nif sort(zpr0) == sort([zt0; zq0])\n    disp('Probe erfolgreich')\nend"),
 T('«[zt0; zq0]» hängt zwei Spalten mit **Semikolon** untereinander.'),
 code('Berechne die Nullstellen des um den Rest reduzierten Polynoms in «zpr0».', 'zpr0 = solve(p(z)-r(z) == 0, z)', { s: PS }),
 code('Hänge «zt0» und «zq0» untereinander und sortiere sie. Name: «zq0t0_sort».', 'zq0t0_sort = sort([zt0; zq0])', { s: 'zt0 = [1+1i; 1-1i]\nzq0 = [2i; -2i]', alt: ['zq0t0_sort = sort([zq0; zt0])'] }),
 mc('Warum wird «r(z)» abgezogen?', ['Damit p − r ohne Rest durch q teilbar ist', 'Damit der Grad kleiner wird', 'Weil MATLAB sonst nicht rechnen kann'], '') ] },
{ t: 'Klausuraufgabe 3 komplett', b: [
 X('**15 Punkte**, in allen vier vorliegenden Klausuren derselbe Ablauf. Nur p und q ändern sich. Das ist ein Aufgabentyp, bei dem du dir volle Punkte **antrainieren** kannst.'),
 'Gegeben: $p(z) = z^4-2z^3+6z^2-7z+9$ und $q(z) = z^2+4$.',
 gap('Vorlage', "syms z\nsyms p(z) q(z)\np(z) = ⟦z^4 - 2*z^3 + 6*z^2 - 7*z + 9⟧\nq(z) = ⟦z^2 + 4⟧\n% Polynomdivision\n⟦[r(z),t(z)]⟧ = ⟦polynomialReduce(p(z),q(z))⟧\n%! r(z) = z + 1\n%! t(z) = z^2 - 2*z + 2\n% Nullstellen von p - r, t und q\nzpr0 = ⟦solve(p(z)-r(z) == 0, z)⟧\nzt0  = ⟦solve(t(z) == 0, z)⟧\nzq0  = ⟦solve(q(z) == 0, z)⟧\n%! zpr0 = [1+1i; 1-1i; 2i; -2i]\n%! zt0 = [1+1i; 1-1i]\n%! zq0 = [2i; -2i]\n% Polarform: Beträge und Winkel in Grad\nrz   = ⟦abs(zpr0)⟧\nphi  = ⟦angle(zpr0)*180/pi⟧\n% Grad von p - r\nn    = ⟦polynomialDegree(p(z)-r(z))⟧\n%! n = 4\n% sortieren und vergleichen\nzpr0_sort  = ⟦sort(zpr0)⟧\nzq0t0_sort = ⟦sort([zt0; zq0])⟧\nif ⟦zpr0_sort == zq0t0_sort⟧\n    disp('Probe erfolgreich')\nend\n%! k = 1\nfor k = 1:n\n    ⟦quiver(0,0,real(zpr0(k)),imag(zpr0(k)),'AutoScale','off','LineWidth',2)⟧\nend", {}),
 fig('arrows', { a: [[1, 1, 'z₁'], [1, -1, 'z₂'], [0, 2, 'z₃'], [0, -2, 'z₄']], r: 2.6, cap: 'Die vier Nullstellen von p − r' }) ] },
], test: [
 mc('Was liefert «[a,b] = polynomialReduce(p,q)» in «a»?', ['Den Rest', 'Das Ergebnis der Division', 'Die Nullstellen'], 'Rest zuerst.'),
 num('Grad von $(z^2+1)(z^3-z)$?', 5, '2+3', 'Grade addieren sich beim Multiplizieren.'),
 code('Teile «p(z)» durch «q(z)», Rest «r(z)», Ergebnis «t(z)».', '[r(z),t(z)] = polynomialReduce(p(z),q(z))', { s: 'syms z\np(z) = z^4 + 1\nq(z) = z^2 - 1' }),
 code('Berechne die Nullstellen von «t(z)» in «zt0».', 'zt0 = solve(t(z) == 0, z)', { s: 'syms z\nt(z) = z^2 + 2*z + 2' }),
 code('Berechne die Winkel aller Nullstellen «zpr0» in **Grad** in «phi».', 'phi = angle(zpr0)*180/pi', { s: 'zpr0 = [1+1i; 1-1i; 2i]' }),
 code('Bestimme den Grad von $p(z)-r(z)$ in «n».', 'n = polynomialDegree(p(z)-r(z))', { s: PS }),
 mc('Die Nullstellen von $p-r$ sind …', ['die von t und q zusammen', 'nur die von q', 'die von p'], ''),
 mc('$z^3-1$ geteilt durch $z-1$ ergibt …', ['$z^2+z+1$, Rest 0', '$z^2-1$, Rest 0', '$z^2+1$, Rest 1'], 'Probe: $(z-1)(z^2+z+1) = z^3-1$.') ] };
