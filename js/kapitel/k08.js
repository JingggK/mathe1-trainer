import { R, C, F, T, W, X, L, fig, mc, num, code, gap, ord } from './h.js';
const FS = 'syms x real\nsyms f(x)\nf(x) = x^3 - 3*x\nd1f(x) = diff(f(x),x,1)\nd2f(x) = diff(f(x),x,2)\nd3f(x) = diff(f(x),x,3)';
const f = (x) => x ** 3 - 3 * x;
export default { id: 'analysis', t: 'Ableiten und Integrieren', sub: 'Kurvendiskussion, Newton, Flächen', exam: 2, lessons: [
{ t: 'Was ist eine Ableitung?', b: [
 'Die Ableitung $f^{\\prime}(x)$ gibt die **Steigung** der Kurve an der Stelle x an. Sie entsteht aus der Sekante durch zwei Punkte, die immer näher zusammenrücken:',
 F(R`f^{\prime}(x)=\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}`),
 'Die wichtigsten Regeln:',
 L('**Potenz**: $(x^n)^{\\prime} = n\\cdot x^{n-1}$', '**Faktor** bleibt, **Zahl allein** wird 0: $(5x^2+7)^{\\prime} = 10x$', '**Produkt**: $(uv)^{\\prime} = u^{\\prime}v+uv^{\\prime}$', '**Quotient**: $\\left(\\frac{u}{v}\\right)^{\\prime} = \\frac{u^{\\prime}v-uv^{\\prime}}{v^2}$', '**Kette**: $f(g(x))^{\\prime} = f^{\\prime}(g(x))\\cdot g^{\\prime}(x)$', '$(e^x)^{\\prime}=e^x$, $(\\ln x)^{\\prime}=\\frac{1}{x}$, $(\\sin x)^{\\prime}=\\cos x$, $(\\cos x)^{\\prime}=-\\sin x$'),
 'In MATLAB: «diff(f(x),x,1)». Die letzte Zahl sagt, **wie oft** abgeleitet wird.',
 C('syms x real\nf(x) = x^3 - 3*x;\nd1f(x) = diff(f(x),x,1)\nd2f(x) = diff(f(x),x,2)\nd3f(x) = diff(f(x),x,3)'),
 mc('Ableitung von $4x^3-2x+9$?', ['$12x^2-2$', '$12x^2-2x$', '$4x^2-2$'], '$4\\cdot 3x^2 = 12x^2$, $-2x$ wird $-2$, die 9 fällt weg.'),
 mc('Ableitung von $\\sin(3x)$?', ['$3\\cos(3x)$', '$\\cos(3x)$', '$-3\\cos(3x)$'], 'Kettenregel: innere Ableitung 3.'),
 code('Berechne die **zweite** Ableitung von «f(x)» in «d2f(x)».', 'd2f(x) = diff(f(x),x,2)', { s: 'syms x real\nf(x) = x^4 - x^2' }) ] },
{ t: 'Nullstellen und Extrempunkte', b: [
 '**Extrempunkte** sind Gipfel (Maximum) und Täler (Minimum). Dort ist die Steigung null.',
 L('Kandidaten: $f^{\\prime}(x_e) = 0$', '$f^{\\prime\\prime}(x_e) < 0$ → **Maximum**', '$f^{\\prime\\prime}(x_e) > 0$ → **Minimum**', '$f^{\\prime\\prime}(x_e) = 0$ → so nicht entscheidbar'),
 T('Eselsbrücke: Zweite Ableitung **negativ** = trauriger Mund ∩ = Maximum. **Positiv** = lachender Mund ∪ = Minimum.'),
 C("sympref('FloatingPointOutput',false);\nsyms x real\nf(x) = x^3 - 3*x;\nd1f(x) = diff(f(x),x,1);\nd2f(x) = diff(f(x),x,2);\nx0 = solve(f(x) == 0, x)\nxe = solve(d1f(x) == 0, x)\nye = f(xe)\nd2f(xe)"),
 fig('fn', { f: [f], x: [-2.4, 2.4], y: [-3.5, 3.5], pts: [[-1, 2], [1, -2], [0, 0], [-Math.sqrt(3), 0], [Math.sqrt(3), 0]], cap: 'f(x) = x³ − 3x mit Nullstellen, Maximum bei x = −1 und Minimum bei x = 1' }),
 code('Berechne die Extremstellen in «xe».', 'xe = solve(d1f(x) == 0, x)', { s: FS }),
 code('Berechne die zugehörigen y-Werte in «ye».', 'ye = f(xe)', { s: `${FS}\nxe = [-1; 1]`, w: 'In **f** einsetzen, nicht in die Ableitung.' }),
 mc('$f^{\\prime}(2)=0$ und $f^{\\prime\\prime}(2)=5$. Was liegt bei $x=2$?', ['Ein Minimum', 'Ein Maximum', 'Ein Wendepunkt'], 'Positiv = lachender Mund = Tal.') ] },
{ t: 'Alle Punkte in einer Schleife prüfen', b: [
 'Weil es mehrere Kandidaten gibt, prüft die Klausurvorlage sie in einer «for»-Schleife:',
 C("syms x real\nf(x) = x^3 - 3*x;\nd1f(x) = diff(f(x),x,1);\nd2f(x) = diff(f(x),x,2);\nxe = solve(d1f(x) == 0, x);\nE = zeros(size(xe));\nfor k = 1:length(xe)\n    if d2f(xe(k)) < sym(0)\n        E(k) = 1;\n        disp('lokales Maximum')\n    elseif d2f(xe(k)) > sym(0)\n        E(k) = 2;\n        disp('lokales Minimum')\n    else\n        E(k) = 3;\n        disp('nicht entscheidbar')\n    end\nend"),
 '**Wendepunkte** sind Stellen, an denen die Kurve von Links- auf Rechtskrümmung wechselt:',
 L('Kandidaten: $f^{\\prime\\prime}(x_w) = 0$', 'Sicher ist es, wenn $f^{\\prime\\prime\\prime}(x_w) \\ne 0$'),
 gap('Ergänze die Prüfung der Extrempunkte.', "for k = 1:length(xe)\n    if ⟦d2f(xe(k)) < sym(0)⟧\n        disp('Maximum')\n    elseif ⟦d2f(xe(k)) > sym(0)⟧\n        disp('Minimum')\n    end\nend", { s: `${FS}\nxe = [-1; 1]\nk = 2` }),
 gap('Ergänze die Prüfung der Wendepunkte.', "xw = ⟦solve(d2f(x) == 0, x)⟧\n%! xw = 0\n%! k = 1\nfor k = 1:length(xw)\n    if ⟦d3f(xw(k)) ~= sym(0)⟧\n        disp('Wendepunkt')\n    end\nend", { s: FS }) ] },
{ t: 'Newton-Verfahren', b: [
 'Manche Nullstellen lassen sich nicht exakt ausrechnen. Newton nähert sich **Schritt für Schritt**: Lege an der aktuellen Stelle die Tangente an und nimm deren Nullstelle als nächsten Wert.',
 F(R`x_{n+1}=x_n-\frac{f(x_n)}{f^{\prime}(x_n)}`),
 'Beispiel $f(x) = x^2-2$ mit Start $x_0 = 1$. Die Nullstelle ist $\\sqrt{2}$.',
 C("syms x real\nf(x)   = x^2 - 2;\nd1f(x) = diff(f(x),x,1);\nxn     = 1;\ndelta  = 1e-4;\nk      = 1;\nweiter = true;\nwhile weiter\n    xn(k+1) = double(xn(k) - f(xn(k))/d1f(xn(k)));\n    weiter  = abs(xn(k+1) - xn(k)) > delta;\n    k = k + 1;\nend\nxn'"),
 'Eine «while»-Schleife läuft, **solange** die Bedingung stimmt. Hier: solange sich der Wert noch um mehr als «delta» ändert.',
 W('Newton scheitert, wenn $f^{\\prime}(x_n) = 0$ ist (Teilen durch null). Welche Nullstelle herauskommt, hängt vom **Startwert** ab.'),
 num('$f(x)=x^2-5$, Start $x_0=2$. Wie groß ist $x_1$?', 2.25, '2-(2^2-5)/(2*2)', '$2 - \\frac{-1}{4} = 2{,}25$.'),
 code('Schreibe einen Newton-Schritt: «x1» aus «x0».', 'x1 = x0 - f(x0)/d1f(x0)', { s: `${FS}\nx0 = 2` }) ] },
{ t: 'Integral und Fläche', b: [
 'Integrieren ist die **Umkehrung** des Ableitens. Eine **Stammfunktion** $F$ erfüllt $F^{\\prime} = f$.',
 F(R`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\qquad \int_a^b f(x)\,dx=F(b)-F(a)`),
 C('syms x real\nf(x) = x^3 - 3*x;\nF(x) = int(f(x),x)\nA1 = int(f(x),x,0,1)\nA2 = int(f(x),x,-1,1)'),
 W('Flächen **unter** der x-Achse zählen negativ. Bei «A2» heben sich beide Hälften auf, deshalb kommt 0 heraus. Willst du den echten Flächeninhalt, integriere von Nullstelle zu Nullstelle und nimm die Beträge.'),
 num('$\\int_0^2 3x^2\\,dx = ?$', 8, '2^3-0', 'Stammfunktion $x^3$, also $8 - 0$.'),
 code('Berechne die Fläche unter «f(x)» von 0 bis 2 in «A».', 'A = int(f(x),x,0,2)', { s: 'syms x real\nf(x) = x^2 + 1' }),
 mc('Stammfunktion von $6x^2-4x$?', ['$2x^3-2x^2+C$', '$12x-4$', '$6x^3-4x^2+C$'], 'Probe: $2x^3-2x^2$ ableiten ergibt $6x^2-4x$.') ] },
{ t: 'Klausuraufgabe 2, Typ „Kurvendiskussion“', b: [
 X('**15 Punkte.** Dieser Typ kam in der neuesten vorliegenden Klausur (WiSe 25/26). Übe ihn also genauso gründlich wie den Bruch-Typ.'),
 'Gegeben: $f(x) = 12x - x^3$.',
 gap('Vorlage', "syms x real\nsyms f(x)\nf(x)   = ⟦12*x - x^3⟧\n% Nullstellen\nx0     = ⟦solve(f(x) == 0, x)⟧\n% 1. bis 3. Ableitung\nd1f(x) = ⟦diff(f(x),x,1)⟧\nd2f(x) = ⟦diff(f(x),x,2)⟧\nd3f(x) = ⟦diff(f(x),x,3)⟧\n% potentielle Extrempunkte und y-Werte\nxe     = ⟦solve(d1f(x) == 0, x)⟧\n%! xe = [-2; 2]\nye     = ⟦f(xe)⟧\n% potentielle Wendepunkte\nxw     = ⟦solve(d2f(x) == 0, x)⟧\n%! xw = 0\n% Bereich zwischen den Extrempunkten\nassume(⟦x > xe(1) & x < xe(2)⟧)\nif ⟦isAlways(d1f(x) > 0)⟧\n    disp('streng monoton wachsend')\nend", {}),
 num('Welchen y-Wert hat das Maximum von $f(x)=12x-x^3$?', 16, '12*2-2^3', 'Maximum bei $x=2$: $24-8 = 16$.') ] },
], test: [
 mc('Ableitung von $x^5-2x^2$?', ['$5x^4-4x$', '$5x^4-2x$', '$x^4-4x$'], ''),
 code('Berechne die erste Ableitung in «d1f(x)».', 'd1f(x) = diff(f(x),x,1)', { s: 'syms x real\nf(x) = x^4 - 2*x^2' }),
 code('Berechne die Wendestellen in «xw».', 'xw = solve(d2f(x) == 0, x)', { s: FS }),
 mc('$f^{\\prime}(a)=0$, $f^{\\prime\\prime}(a)<0$. Bei a liegt …', ['ein lokales Maximum', 'ein lokales Minimum', 'eine Nullstelle'], ''),
 num('$f(x)=x^2-10$, $x_0=3$. Newton-Schritt: $x_1 = ?$ (3 Nachkommastellen)', 3.1667, '3-(9-10)/6', '$3+\\frac{1}{6}$', { tol: 0.001 }),
 num('$\\int_1^3 2x\\,dx = ?$', 8, '9-1', '$x^2$ von 1 bis 3: $9-1$.'),
 code('Berechne eine Stammfunktion von «f(x)» in «F(x)».', 'F(x) = int(f(x),x)', { s: 'syms x real\nf(x) = x^3 - x' }),
 mc('$\\int_{-1}^{1} x^3\\,dx = 0$. Warum?', ['Flächen über und unter der Achse heben sich auf', '$x^3$ hat keine Fläche', 'Rechenfehler'], ''),
 gap('Prüfe, ob «xw(k)» wirklich ein Wendepunkt ist.', "if ⟦d3f(xw(k)) ~= sym(0)⟧\n    disp('Wendepunkt')\nend", { s: `${FS}\nxw = [0; 1]\nk = 1` }) ] };
