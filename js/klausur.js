// Erzeugt Klausuraufgaben mit eigenen Zahlen. ⟦2|Lösung⟧ = Lücke mit 2 Punkten, „%!“ = versteckte Vorgaben für die Prüfung.
export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
// Polynom als MATLAB-Code oder Formel, c = [höchster, …, konstant]
export function poly(c, v, mode = '') {
  const g = c.length - 1; let s = '';
  c.forEach((k, i) => {
    if (!k) return; const e = g - i, a = Math.abs(k), sg = k < 0 ? (s ? ' - ' : '-') : s ? ' + ' : '';
    const pw = e === 0 ? '' : e === 1 ? v : mode === 'tex' ? `${v}^{${e}}` : `${v}${mode === 'el' ? '.' : ''}^${e}`;
    s += sg + (e === 0 ? a : a === 1 ? pw : mode === 'tex' ? `${a}${pw}` : `${a}*${pw}`);
  });
  return s || '0';
}
const mul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
const de = (x) => String(x).replace('.', '{,}');
const colTex = (v) => `\\begin{pmatrix}${v.map(de).join('\\\\')}\\end{pmatrix}`;
const PROBE = "    disp('Probe erfolgreich')\n    P = 1;\nelse\n    disp('Probe nicht erfolgreich')\n    P = 0;\nend";

function summe({ N, op, a, b }) {
  const tex = { '+': '+', '-': '-', '*': '\\cdot' }[op], el = op === '*' ? '.*' : op;
  return { typ: 1, t: 'Summe von Zahlen', q: ['Berechne die Summe $S_N=\\sum_{n=1}^{N} a_n$ als Zahl und als allgemeine Formel.', { k: 'm', m: `N=${N},\\quad a_n=a_{1n}${tex} a_{2n}` }, { k: 'm', m: `a_{1n}=${poly(a, 'n', 'tex')},\\quad a_{2n}=${poly(b, 'n', 'tex')}` }],
    tpl: `clear
% maximaler Index
N   = ⟦1|${N}⟧
% Spalten-Vektor der Indices von 1 bis N
n   = ⟦1|(1:1:N)'⟧;
% Folge der Teil-Glieder a1n
a1n = ⟦1|${poly(a, 'n', 'el')}⟧;
% Folge der Teil-Glieder a2n
a2n = ⟦1|${poly(b, 'n', 'el')}⟧;
% Folge der Glieder an
an  = ⟦1|a1n ${el} a2n⟧;
% Teilsummen der Glieder von 1 bis n
Sn  = ⟦1|cumsum(an)⟧;
% tabellarische Ausgabe: n, a1n, a2n, an, Sn
Folgen_Tab = ⟦1|table(n,a1n,a2n,an,Sn)⟧
% Teilsummen Sn gegen n als gefüllter stem-plot
figure(1)
clf
hold on
grid on
s4  = ⟦2|stem(n,Sn,'filled')⟧;
% symbolische Berechnung
sympref('FloatingPointOutput',false);
% k und K als positive ganze Zahlen deklarieren
⟦2|syms k K integer positive⟧
% Glieder ak
ak  = ⟦1|(${poly(a, 'k')}) ${op} (${poly(b, 'k')})⟧
% Teilsummen von 1 bis K über k
SK  = ⟦1|symsum(ak,1,K)⟧
% Einsetzen von N für K in SK
SN  = ⟦1|subs(SK,K,N)⟧
% Ist SN = Sn(N) ?
if ⟦1|SN == Sn(N)⟧
${PROBE}` };
}
const one = (x) => String(Math.round(x * 10) / 10);
function bruch({ s, z0, p1, p2 }) {
  const Z = z0 === 0 ? poly([s, 0], 'x') : poly([s, -s * z0], 'x'), n = mul([1, -p1], [1, -p2]), Nn = poly(n, 'x'), zt = poly([s, -s * z0], 'x', 'tex');
  const lo = one(p1 + 0.1), hi = one(p2 - 0.1), w = one(p2 - p1 - 0.2), num = /[+-]/.test(Z.slice(1)) ? `(${Z})` : Z;
  return { typ: 2, t: 'Eigenschaften von Funktionen', q: ['Untersuche Definitionsbereich, Monotonie und Umkehrfunktion von', { k: 'm', m: `f(x)=\\frac{${zt}}{${poly(n, 'x', 'tex')}}` }, `Der Definitionsbereich soll die Stelle $x=${z0}$ enthalten.`],
    tpl: `clear
sympref('FloatingPointOutput',false);
% reelle Variable x sowie f(x) deklarieren
⟦1|syms x real⟧
syms f(x)
% Funktionsdefinition
f(x) = ⟦1|${num}/(${Nn})⟧
% Nullstelle (Zählerfunktion = 0)
x0   = ⟦1|solve(${Z} == 0, x)⟧
% Polstellen (Nennerfunktion = 0)
xp   = ⟦1|solve(${Nn} == 0, x)⟧
%! xp = [${p1}; ${p2}]
% Definitionsbereich auf xp(1) < x < xp(2) einschränken
assume(⟦1|xp(1) < x & x < xp(2)⟧)
% 1. Ableitung
d1f(x) = ⟦1|diff(f(x),x,1)⟧
% strenge Monotonie: erst "wachsend", dann "fallend" prüfen
if ⟦1|isAlways(d1f(x) > 0)⟧
    disp('streng monoton wachsend, also umkehrbar')
elseif ⟦1|isAlways(d1f(x) < 0)⟧
    disp('streng monoton fallend, also umkehrbar')
else
    disp('keine strenge Monotonie')
end
% xn-Spaltenvektor von ${lo} bis ${hi} mit 50 Zwischenschritten
xn   = ⟦1|(${lo}:${w}/50:${hi})'⟧;
% zugehöriger numerischer yn-Spaltenvektor
yn   = ⟦1|double(f(xn))⟧;
% tabellarische Darstellung von xn, yn
Werte_Tab = ⟦1|table(xn,yn)⟧
figure(1)
clf
hold on
grid on
% f(x) zwischen den Polstellen, Linienbreite 2
f1   = ⟦2|fplot(f(x),[${p1} ${p2}],'LineWidth',2)⟧;
% Umkehrfunktion aus den Zahlenwerten, Linienbreite 2
p1   = ⟦2|plot(yn,xn,'-','LineWidth',2)⟧;
axis([-5 5 -5 5])` };
}
function kurve({ s, a }) {
  const c = [s, 0, -3 * a * a * s, 0];
  return { typ: 2, t: 'Eigenschaften von Funktionen', q: [`Bestimme Nullstellen, Extrempunkte, Wendepunkte und eine Umkehrfunktion auf einem Teilintervall von`, { k: 'm', m: `f(x)=${poly(c, 'x', 'tex')}` }],
    tpl: `clear
sympref('FloatingPointOutput',false);
syms x real
syms f(x)
% Funktionsdefinition
f(x)   = ⟦1|${poly(c, 'x')}⟧
% Nullstellen
x0     = ⟦1|solve(f(x) == 0, x)⟧
% 1. bis 3. Ableitung
d1f(x) = ⟦1|diff(f(x),x,1)⟧
d2f(x) = ⟦1|diff(f(x),x,2)⟧
d3f(x) = ⟦1|diff(f(x),x,3)⟧
% potentielle Extrempunkte
xe     = ⟦1|solve(d1f(x) == 0, x)⟧
%! xe = [${-a}; ${a}]
% y-Werte bei den Extrempunkten
ye     = ⟦1|f(xe)⟧
% Klassifikation der Extrempunkte
%! k = 2
for k = 1:length(xe)
    if ⟦1|d2f(xe(k)) < sym(0)⟧
        disp('lokales Maximum')
    elseif ⟦1|d2f(xe(k)) > sym(0)⟧
        disp('lokales Minimum')
    end
end
% potentielle Wendepunkte
xw     = ⟦1|solve(d2f(x) == 0, x)⟧
%! xw = [0; 0]
for k = 1:length(xw)
    if ⟦1|d3f(xw(k)) ~= sym(0)⟧
        disp('Wendepunkt')
    end
end
% Annahme: xe(1) < x < xe(2)
assume(x > xe(1) & x < xe(2))
% strenge Monotonie: erst "wachsend", dann "fallend" prüfen
if ⟦1|isAlways(d1f(x) > 0)⟧
    disp('streng monoton wachsend, also umkehrbar')
elseif ⟦1|isAlways(d1f(x) < 0)⟧
    disp('streng monoton fallend, also umkehrbar')
end
% Wertetabelle zwischen den Extrempunkten
xn     = double(xe(1):(xe(2)-xe(1))/50:xe(2))';
%! xn = (1:5)'
yn     = double(f(xn));
figure(1)
clf
hold on
grid on
fplot(f(x),[${-2 * a} ${2 * a}],'LineWidth',2)
% Umkehrfunktion aus den Zahlenwerten, Linienbreite 2
p1     = ⟦2|plot(yn,xn,'-','LineWidth',2)⟧;` };
}
function tangens({ a }) {
  return { typ: 2, t: 'Eigenschaften von Funktionen', q: ['Untersuche Definitionsbereich, Grenzverhalten und Umkehrfunktion von', { k: 'm', m: `f(x)=${a}\\tan(x)` }, 'Der Definitionsbereich soll $x=0$ enthalten.'],
    tpl: `clear
sympref('FloatingPointOutput',false);
% reelle Variablen x und y deklarieren
⟦2|syms x y real⟧
syms f(x) g(x) h(y)
% Funktionsdefinition
f(x)  = ⟦1|${a}*tan(x)⟧
% die Polstellen neben x = 0 symbolisch definieren
x1    = ⟦1|sym(-pi/2)⟧
x2    = ⟦1|sym(pi/2)⟧
% f(x) = y nach x auflösen (Warnung ignorieren)
h(y)  = ⟦1|solve(f(x) == y, x)⟧
%! h(y) = atan(y/${a})
% in h(y) das y durch x ersetzen
g(x)  = ⟦1|subs(h(y),y,x)⟧
% Grenzwerte der Umkehrfunktion für x -> -inf und x -> +inf
gminf = ⟦1|limit(g(x),x,-inf)⟧
gpinf = ⟦1|limit(g(x),x,inf)⟧
% xn-Spaltenvektor von -pi/2 bis pi/2 mit 100 Zwischenschritten
xn    = ⟦1|(-pi/2:pi/100:pi/2)'⟧;
% zugehöriger numerischer yn-Spaltenvektor
yn    = ⟦1|double(f(xn))⟧;
figure(1)
clf
hold on
grid on
% f(x) auf -pi/2 bis pi/2, Linienbreite 2
f1    = ⟦2|fplot(f(x),[-pi/2 pi/2],'LineWidth',2)⟧;
% Umkehrfunktion aus den Zahlenwerten, Linienbreite 2
p1    = ⟦2|plot(yn,xn,'-','LineWidth',2)⟧;
axis([-5 5 -5 5])` };
}
// Nullstellenpaar u ± v·i (v = 0: u und −u)
const quad = ([u, v]) => (v ? [1, -2 * u, u * u + v * v] : [1, 0, -u * u]);
const rts = ([u, v]) => (v ? [`${u}+${v}i`, `${u}-${v}i`] : [String(u), String(-u)]);
function division({ t, q, r }) {
  const p = mul(quad(t), quad(q)); p[3] += r[0]; p[4] += r[1];
  return { typ: 3, t: 'Komplexe Zahlen: Nullstellen und Polynomdivision', q: ['Teile $p(z)$ durch $q(z)$, finde gemeinsame Nullstellen und stelle sie grafisch dar.', { k: 'm', m: `p(z)=${poly(p, 'z', 'tex')}` }, { k: 'm', m: `q(z)=${poly(quad(q), 'z', 'tex')}` }],
    tpl: `clear
sympref('FloatingPointOutput',false);
syms z
syms p(z) q(z)
% Polynome symbolisch definieren
p(z) = ⟦1|${poly(p, 'z')}⟧
q(z) = ⟦1|${poly(quad(q), 'z')}⟧
% Polynomdivision: Rest r(z), Ergebnis t(z)
⟦1|[r(z),t(z)]⟧ = ⟦1|polynomialReduce(p(z),q(z))⟧
%! r(z) = ${poly(r, 'z')}
%! t(z) = ${poly(quad(t), 'z')}
% Nullstellen des um r(z) reduzierten p(z)
zpr0 = ⟦2|solve(p(z)-r(z) == 0, z)⟧
% Nullstellen von t(z)
zt0  = ⟦1|solve(t(z) == 0, z)⟧
% Nullstellen von q(z)
zq0  = ⟦1|solve(q(z) == 0, z)⟧
%! zt0 = [${rts(t).join('; ')}]
%! zq0 = [${rts(q).join('; ')}]
%! zpr0 = [${[...rts(t), ...rts(q)].join('; ')}]
% Polarform von zpr0: Beträge
rz   = ⟦1|abs(zpr0)⟧
sympref('FloatingPointOutput',true);
% Phasenwinkel in Grad
phi  = ⟦1|angle(zpr0)*180/pi⟧
% Grad des um r(z) reduzierten Polynoms
n    = ⟦1|polynomialDegree(p(z)-r(z))⟧
%! n = 4
% beide Nullstellen-Listen sortieren
zpr0_sort  = ⟦1|sort(zpr0)⟧
zq0t0_sort = ⟦1|sort([zt0; zq0])⟧
if zpr0_sort == zq0t0_sort
${PROBE}
figure(1)
clf
hold on
grid on
% Nullstellen in zpr0 als Pfeile, 'AutoScale','off','LineWidth',2
%! k = 2
for k = 1:n
    q1(k) = ⟦2|quiver(0,0,real(zpr0(k)),imag(zpr0(k)),'AutoScale','off','LineWidth',2)⟧;
end` };
}
function vektoren({ a, b, c }) {
  const S = (v) => `sym([${v.join('; ')}])`;
  return { typ: 4, t: 'Vektorprodukte', q: ['Berechne Einheitsvektoren, Projektion von $\\vec a$ auf $\\vec b$, Skalar-, Kreuz- und Spatprodukt sowie die Winkel.', { k: 'm', m: `\\vec a=${colTex(a)},\\quad \\vec b=${colTex(b)},\\quad \\vec c=${colTex(c)}` }],
    tpl: `clear
sympref('FloatingPointOutput',false);
% Spalten-Vektoren a, b und c symbolisch definieren
a      = ⟦1|${S(a)}⟧
b      = ⟦1|${S(b)}⟧
c      = ⟦1|${S(c)}⟧
% Beträge von a und b
aNorm  = ⟦1|norm(a)⟧
bNorm  = ⟦1|norm(b)⟧
% Einheitsvektoren in Richtung von a und b
ea     = ⟦1|a/aNorm⟧
eb     = ⟦1|b/bNorm⟧
% Skalarprodukt von a und b
aDotb  = ⟦1|dot(a,b)⟧
% eingeschlossener Winkel in Grad (über das Skalarprodukt)
sympref('FloatingPointOutput',true);
aAglb1 = ⟦1|acosd(aDotb/(aNorm*bNorm))⟧
sympref('FloatingPointOutput',false);
% Projektion von a auf die Richtung von b
ab     = ⟦1|aDotb/(bNorm^2)*b⟧
% Kreuzprodukt d von a und b
d      = ⟦1|cross(a,b)⟧
% Betrag von d (= Flächeninhalt)
A      = ⟦1|norm(d)⟧
% eingeschlossener Winkel in Grad (über das Kreuzprodukt)
aAglb2 = ⟦1|asind(A/(aNorm*bNorm))⟧
% Spatprodukt c.(axb)
V      = ⟦1|dot(c,d)⟧
figure(1)
clf
hold on
grid on
% Vektor ab vom Ursprung, 'm','AutoScale','off','LineWidth',2
q3     = ⟦1|quiver3(0,0,0,ab(1),ab(2),ab(3),'m','AutoScale','off','LineWidth',2)⟧;
view([-50 30])` };
}
// Pfeilbilder: Knoten [Name, x, y], Pfeile [von, nach, gebogen?]
export const NETZE = [
  { n: [['R', 60, 90], ['Z', 200, 90], ['E', 340, 90]], e: [[0, 0], [0, 1], [1, 2], [2, 1, 1]] },
  { n: [['R', 60, 170], ['Z', 200, 60], ['E', 340, 170]], e: [[0, 1], [0, 2], [1, 2], [2, 2]] },
  { n: [['R', 60, 130], ['Z1', 200, 50], ['Z2', 200, 210], ['E', 340, 130]], e: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 3]] },
  { n: [['R', 60, 130], ['Z1', 200, 50], ['Z2', 200, 210], ['E', 340, 130]], e: [[0, 0], [0, 1], [1, 3], [3, 2], [2, 0]] },
  { n: [['R1', 60, 60], ['R2', 60, 200], ['Z1', 200, 60], ['Z2', 200, 200], ['E', 340, 130]], e: [[0, 2], [0, 3], [1, 3], [2, 4], [3, 4]] },
];
function leontief({ netz, g, xa, yb }) {
  const N = NETZE[netz], k = N.n.length, A = Array.from({ length: k }, () => Array(k).fill(0)); N.e.forEach(([i, j], q) => { A[i][j] = g[q]; });
  const nm = N.n.map((x) => x[0]), ro = (v) => v.join('; ');
  return { typ: 5, t: 'Leontief-Modell eines Produktionssystems', q: [{ k: 'fig', type: 'graph', n: N.n, e: N.e.map(([i, j, c], q) => [i, j, String(g[q]).replace('.', ','), c]) }, `Lies die Matrix A des internen Verbrauchs ab (Zeile = Start, Spalte = Ziel). Reihenfolge: (${nm.join(', ')}).`, `(a) Berechne den Überschuss bei der Gesamtproduktion (${xa.join(', ')}).`, `(b) Berechne die nötige Gesamtproduktion für den Überschuss (${yb.join(', ')}) und prüfe die Lösbarkeit.`],
    tpl: `clear
sympref('FloatingPointOutput',false);
% symbolische Matrix A des internen Verbrauchs
A   = ⟦2|sym([${A.map((r) => r.join(' ')).join('; ')}])⟧
% symbolische Einheitsmatrix der Dimensionen von A
I   = ⟦1|sym(eye(size(A)))⟧
% Leontief-Matrix
L   = ⟦1|I - A⟧
% (a) gegebene Gesamtproduktion symbolisch
xa  = ⟦1|sym([${ro(xa)}])⟧
% gesuchter Überschuss
ya  = ⟦1|L*xa⟧
% interner Verbrauch
iVa = ⟦1|xa - ya⟧
% (b) Leontief-Inverse
iL  = ⟦1|inv(L)⟧
% gegebener Überschuss symbolisch
yb  = ⟦1|sym([${ro(yb)}])⟧
% Rang von L, Rang der erweiterten Matrix, Dimension
RangL  = ⟦1|rank(L)⟧
RangLy = ⟦1|rank([L yb])⟧
n      = ⟦1|min(size(L))⟧
%! RangL = 11
%! RangLy = 13
%! n = 17
if ⟦1|RangL == RangLy⟧ % lösbar?
    if ⟦1|RangL == n⟧  % eindeutig lösbar?
        disp('LGS eindeutig lösbar')
        % Lösungsvektor
        xb = ⟦1|L\\yb⟧
    else
        disp('LGS lösbar, aber nicht eindeutig')
        syms lambda
        xb = L\\yb + lambda*null(L)
    end
else
    disp('LGS nicht lösbar')
end` };
}
export const DYN = [
  { m: '1/2 -sqrt(3)/2; sqrt(3)/2 1/2', x: '\\frac{1}{2}&-\\frac{\\sqrt{3}}{2}\\\\\\frac{\\sqrt{3}}{2}&\\frac{1}{2}', rot: 6 },
  { m: 'sqrt(2)/2 sqrt(2)/2; -sqrt(2)/2 sqrt(2)/2', x: '\\frac{\\sqrt{2}}{2}&\\frac{\\sqrt{2}}{2}\\\\-\\frac{\\sqrt{2}}{2}&\\frac{\\sqrt{2}}{2}', rot: 8 },
  { m: '-1/2 sqrt(3)/2; -sqrt(3)/2 -1/2', x: '-\\frac{1}{2}&\\frac{\\sqrt{3}}{2}\\\\-\\frac{\\sqrt{3}}{2}&-\\frac{1}{2}', rot: 3 },
  { m: '1/3 2/3; 2/3 1/3', x: '\\frac{1}{3}&\\frac{2}{3}\\\\\\frac{2}{3}&\\frac{1}{3}' }, { m: '2/5 3/5; 3/5 2/5', x: '\\frac{2}{5}&\\frac{3}{5}\\\\\\frac{3}{5}&\\frac{2}{5}' },
  { m: '4/5 2/5; 1/5 3/5', x: '\\frac{4}{5}&\\frac{2}{5}\\\\\\frac{1}{5}&\\frac{3}{5}' }, { m: '1/2 1/4; 1/2 3/4', x: '\\frac{1}{2}&\\frac{1}{4}\\\\\\frac{1}{2}&\\frac{3}{4}' },
];
function dynamik({ d, x0, n }) {
  const A = DYN[d];
  return { typ: 6, t: 'Volkswirtschaft mit 2 Sektoren', q: [`Untersuche mit Eigenwerten und Eigenvektoren die Entwicklung über $n=${n}$ Perioden.`, { k: 'm', m: `\\vec x_{t+1}=A\\vec x_t,\\quad A=\\begin{pmatrix}${A.x}\\end{pmatrix},\\quad \\vec x_0=${colTex(x0)}` }],
    tpl: `clear
sympref('FloatingPointOutput',false);
% Matrix A symbolisch definieren
A  = ⟦1|sym([${A.m}])⟧
% passende symbolische Einheitsmatrix
I  = ⟦1|sym(eye(size(A)))⟧
% Startspaltenvektor symbolisch festlegen
x0 = ⟦1|sym([${x0.join('; ')}])⟧
% Anzahl der Perioden
n  = ⟦1|${n}⟧
% symbolische Matrix der xt mit Nullen initialisieren (2 Zeilen, n Spalten)
xt = ⟦1|sym(zeros(2,n))⟧;
%! xt = [1:n; (1:n).^2]
%! t = 3
% for-Schleife über die Perioden t = 1..n
for t = ⟦1|1:n⟧
    if t > 1
        % Abbildungsgleichung
        xt(:,t) = ⟦1|A*xt(:,t-1)⟧;
    else
        xt(:,t) = A*x0;
    end
end
% Eigenvektoren S und Eigenwerte D von A
⟦1|[S,D] = eig(A)⟧
%! S = [2 1; 1 3]
%! D = [2 0; 0 1/2]
% Inverse von S
iS = ⟦1|inv(S)⟧
% xn über die Matrixgleichung berechnen
xn = ⟦1|S*D^n*iS*x0⟧
% beide Seiten vereinfachen, damit der Vergleich sicher klappt
xt = simplify(expand(xt));
xn = simplify(expand(xn));
%! xn = [7; 9]
% Vergleich von xt(n) mit xn
if ⟦1|xt(:,n) == xn⟧
${PROBE}
figure(1)
clf
hold on
grid on
% Startvektor x0 als Pfeil vom Ursprung, 'y','AutoScale','off','LineWidth',2
q1 = ⟦2|quiver(0,0,x0(1),x0(2),'y','AutoScale','off','LineWidth',2)⟧;
figure(2)
clf
hold on
grid on
% x0, xt gegen die Perioden 0 bis n plotten, 'o-','LineWidth',1
p1 = ⟦2|plot(0:n,[x0 xt],'o-','LineWidth',1)⟧;` };
}

const TYP2 = [bruch, kurve, tangens];
/** Zufällige Zahlen für einen Aufgabentyp (1–6) */
export function zufall(typ, r, v2) {
  if (typ === 1) { const lin = r() < 0.4; let p; const w = (c) => c.reduce((x, y) => x + y, 0); do { p = ({ N: int(r, 8, 20), op: lin ? '*' : pick(r, ['+', '-']), a: lin ? [1, pick(r, [-3, -2, -1, 1, 2, 4])] : [pick(r, [1, 2, -1]), int(r, -4, 4), int(r, -6, 6)], b: lin ? [1, pick(r, [-4, 3, 5, 6])] : [pick(r, [1, 2, 3]), pick(r, [-5, -3, -2, 2, 3]), int(r, 1, 7)] }) } while (!w(p.a) || !w(p.b) || w(p.a) === w(p.b) || w(p.a) === -w(p.b)); return summe(p); }
  if (typ === 2) {
    const v = v2 ?? int(r, 0, 2);
    if (v === 0) { const p1 = int(r, -4, 1), p2 = p1 + pick(r, [2, 4]); return bruch({ s: pick(r, [1, 2, 3]), z0: (p1 + p2) / 2, p1, p2 }); }
    return v === 1 ? kurve({ s: pick(r, [1, -1, 2]), a: int(r, 1, 3) }) : tangens({ a: int(r, 2, 5) });
  }
  if (typ === 3) { const all = [[1, 1], [1, 2], [-1, 1], [-1, 2], [0, 1], [0, 2], [0, 3], [2, 1], [1, 0], [2, 0]]; const t = pick(r, all); let q = pick(r, all); while (q === t) q = pick(r, all); return division({ t, q, r: [pick(r, [-2, -1, 1, 2, 3]), pick(r, [-3, -1, 1, 2, 4])] }); }
  if (typ === 4) { const v = () => [int(r, -3, 3), int(r, -3, 3), int(r, -3, 3)], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const dt = (u, v) => u.reduce((x, y, i) => x + y * v[i], 0), hyp = (v) => dt(v, v); let a, b, c; do { a = v(); b = v(); c = v(); } while (cr(a, b).every((x) => x === 0) || a.every((x, i) => x * b[i] === 0) || c.every((x) => x === 0) || [a, b].some((v) => hyp(v) === 1) || hyp(a) === hyp(b) || dt(a, b) === 0 || dt(a, b) === hyp(b) || dt(a, b) === hyp(a) || dt(c, cr(a, b)) === 0); return vektoren({ a, b, c }); }
  if (typ === 5) { const netz = int(r, 0, NETZE.length - 1), k = NETZE[netz].n.length; return leontief({ netz, g: NETZE[netz].e.map(() => pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5])), xa: Array.from({ length: k }, () => 2 * int(r, 2, 10)), yb: Array.from({ length: k }, (_, i) => (i === k - 1 ? int(r, 2, 12) : 0)) }); }
  const d = int(r, 0, DYN.length - 1), x0 = [int(r, 1, 6), int(r, 0, 5)]; return dynamik({ d, x0, n: DYN[d].rot ? DYN[d].rot * int(r, 1, 2) + int(r, 0, 2) : int(r, 6, 12) });
}
export const klausur = (seed, v2) => { const r = rng(seed); return [1, 2, 3, 4, 5, 6].map((t) => zufall(t, r, v2)); };
/** Drei feste Probeklausuren; Aufgabe 2 deckt nacheinander alle drei Untertypen ab */
export const FEST = [{ id: 'A', seed: 65, v2: 0 }, { id: 'B', seed: 76, v2: 1 }, { id: 'C', seed: 126, v2: 2 }];

/* Lücken zerlegen: liefert Textstücke und Lücken mit Punkten und dem Code davor */
export function teile(tpl) {
  const parts = [], gaps = []; let pos = 0, before = '';
  for (const m of tpl.matchAll(/⟦(?:(\d+)\|)?([\s\S]*?)⟧/g)) {
    const txt = tpl.slice(pos, m.index); before += txt; parts.push(txt);
    const g = { ref: m[2], pts: +(m[1] || 1), i: gaps.length };
    // Ganze Anweisung (name = Lücke) bilden, damit auch sym() geprüft wird
    const line = before.slice(before.lastIndexOf('\n') + 1), lhs = /^\s*([A-Za-z]\w*(?:\([^=]*\))?)\s*=\s*$/.exec(line);
    const rest = tpl.slice(m.index + m[0].length).split('\n')[0];
    g.lhs = lhs && /^\s*;?\s*(%.*)?$/.test(rest) ? lhs[1] : null;
    g.setup = before.slice(0, before.lastIndexOf('\n') + 1);
    gaps.push(g); parts.push(g); before += m[2]; pos = m.index + m[0].length;
  }
  parts.push(tpl.slice(pos));
  return { parts, gaps };
}
export const loesung = (tpl) => tpl.replace(/⟦(?:\d+\|)?([\s\S]*?)⟧/g, '$1').replace(/^[ \t]*%!.*\n?/gm, '');
export const vorlage = (tpl) => tpl.replace(/^[ \t]*%!.*\n?/gm, '').replace(/⟦(?:\d+\|)?([\s\S]*?)⟧/g, '% …');
/** Entfernt versteckte Vorgaben („%!“) aus einem Textstück */
export const verdeckt = (t) => t.replace(/^[ \t]*%!.*\n?/gm, '');
