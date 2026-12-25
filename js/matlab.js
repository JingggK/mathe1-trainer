// Kleiner MATLAB-Rechner: für die Übungskonsole und zum inhaltlichen Vergleich von Antworten.
// Symbolische Variablen werden beim Prüfen durch Testzahlen ersetzt.

export class MatlabError extends Error {}
const fail = (m) => { throw new MatlabError(m); };

/* ---------- Werte: Matrizen aus komplexen Zahlen ---------- */
export const M = (r, c, re, im) => ({ r, c, re, im: im || re.map(() => 0) });
const S = (re, im = 0) => M(1, 1, [re], [im]);
const isM = (v) => v && v.re !== undefined;
const isScalar = (v) => isM(v) && v.r === 1 && v.c === 1;
const need = (v) => (isM(v) ? v : fail('Damit kann hier nicht gerechnet werden.'));
const mapM = (a, f) => { const re = [], im = []; a.re.forEach((x, i) => { const z = f(x, a.im[i]); re.push(z[0]); im.push(z[1]); }); return M(a.r, a.c, re, im); };
const cmul = (a, b, c, d) => [a * c - b * d, a * d + b * c];
const cdiv = (a, b, c, d) => { const n = c * c + d * d; return n === 0 ? [b === 0 && a !== 0 ? a / 0 : NaN, 0] : [(a * c + b * d) / n, (b * c - a * d) / n]; };
const cpow = (a, b, c, d) => {
  if (d === 0 && Number.isInteger(c) && Math.abs(c) <= 200) {
    let r = [1, 0]; for (let i = 0; i < Math.abs(c); i++) r = cmul(r[0], r[1], a, b);
    return c < 0 ? cdiv(1, 0, r[0], r[1]) : r;
  }
  if (b === 0 && d === 0 && a >= 0) return [a ** c, 0];
  if (a === 0 && b === 0) return [0, 0];
  const lr = Math.log(Math.hypot(a, b)), t = Math.atan2(b, a);
  const e = Math.exp(c * lr - d * t), w = d * lr + c * t;
  return [e * Math.cos(w), e * Math.sin(w)];
};
function bcast(a, b, f, op) {
  need(a); need(b);
  const r = a.r === b.r ? a.r : a.r === 1 ? b.r : b.r === 1 ? a.r : -1;
  const c = a.c === b.c ? a.c : a.c === 1 ? b.c : b.c === 1 ? a.c : -1;
  if (r < 0 || c < 0) fail(`Die Größen passen bei „${op}“ nicht zusammen: ${a.r}×${a.c} und ${b.r}×${b.c}.`);
  const re = [], im = [];
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
    const p = (a.r === 1 ? 0 : i) * a.c + (a.c === 1 ? 0 : j), q = (b.r === 1 ? 0 : i) * b.c + (b.c === 1 ? 0 : j);
    const z = f(a.re[p], a.im[p], b.re[q], b.im[q]); re.push(z[0]); im.push(z[1]);
  }
  return M(r, c, re, im);
}
const transpose = (a, conj) => { const re = [], im = []; for (let j = 0; j < a.c; j++) for (let i = 0; i < a.r; i++) { re.push(a.re[i * a.c + j]); im.push((conj ? -1 : 1) * a.im[i * a.c + j]); } return M(a.c, a.r, re, im); };
const eye = (n) => M(n, n, Array.from({ length: n * n }, (_, i) => (i % (n + 1) === 0 ? 1 : 0)));
function matmul(a, b) {
  if (isScalar(a) || isScalar(b)) return bcast(a, b, cmul, '*');
  if (a.c !== b.r) fail(`Matrixprodukt „*“ geht nicht: ${a.r}×${a.c} mal ${b.r}×${b.c}. Innere Größen müssen gleich sein. Elementweise rechnest du mit „.*“.`);
  const re = [], im = [];
  for (let i = 0; i < a.r; i++) for (let j = 0; j < b.c; j++) {
    let x = 0, y = 0;
    for (let k = 0; k < a.c; k++) { const z = cmul(a.re[i * a.c + k], a.im[i * a.c + k], b.re[k * b.c + j], b.im[k * b.c + j]); x += z[0]; y += z[1]; }
    re.push(x); im.push(y);
  }
  return M(a.r, b.c, re, im);
}
// Gauß-Verfahren: liefert Lösung, Determinante und Rang
function gauss(A, B) {
  const a = { ...A, re: [...A.re], im: [...A.im] }, b = B ? { ...B, re: [...B.re], im: [...B.im] } : null;
  let det = [1, 0], rank = 0;
  const swap = (m, i, j) => { for (let k = 0; k < m.c; k++) for (const p of ['re', 'im']) [m[p][i * m.c + k], m[p][j * m.c + k]] = [m[p][j * m.c + k], m[p][i * m.c + k]]; };
  const scale = Math.max(1e-300, ...A.re.map((x, i) => Math.hypot(x, A.im[i])));
  for (let col = 0; col < a.c && rank < a.r; col++) {
    let p = rank, best = 0;
    for (let i = rank; i < a.r; i++) { const h = Math.hypot(a.re[i * a.c + col], a.im[i * a.c + col]); if (h > best + 1e-14) { best = h; p = i; } }
    if (best <= 1e-11 * scale) { det = [0, 0]; continue; }
    if (p !== rank) { swap(a, p, rank); if (b) swap(b, p, rank); det = [-det[0], -det[1]]; }
    const pr = a.re[rank * a.c + col], pi = a.im[rank * a.c + col];
    det = cmul(det[0], det[1], pr, pi);
    for (const m of b ? [a, b] : [a]) for (let k = 0; k < m.c; k++) { const z = cdiv(m.re[rank * m.c + k], m.im[rank * m.c + k], pr, pi); m.re[rank * m.c + k] = z[0]; m.im[rank * m.c + k] = z[1]; }
    for (let i = 0; i < a.r; i++) if (i !== rank) {
      const fr = a.re[i * a.c + col], fi = a.im[i * a.c + col];
      if (fr || fi) for (const m of b ? [a, b] : [a]) for (let k = 0; k < m.c; k++) { const z = cmul(fr, fi, m.re[rank * m.c + k], m.im[rank * m.c + k]); m.re[i * m.c + k] -= z[0]; m.im[i * m.c + k] -= z[1]; }
    }
    rank++;
  }
  if (rank < a.r) det = [0, 0];
  return { x: b, det, rank };
}
const square = (a, n) => { need(a); if (a.r !== a.c) fail(`${n} braucht eine quadratische Matrix.`); return a; };
const inv = (a) => { square(a, 'inv()'); const g = gauss(a, eye(a.r)); if (g.rank < a.r) fail('Die Matrix ist singulär: Es gibt keine Inverse.'); return g.x; };
function mpower(a, b) {
  if (isScalar(a) && isScalar(b)) return bcast(a, b, cpow, '^');
  if (isScalar(b) && a.r === a.c && Number.isInteger(b.re[0]) && b.im[0] === 0) {
    let base = b.re[0] < 0 ? inv(a) : a, r = eye(a.r);
    for (let i = 0; i < Math.abs(b.re[0]); i++) r = matmul(r, base);
    return r;
  }
  return fail('„^“ geht nur bei Zahlen und quadratischen Matrizen. Für jedes Element einzeln schreibst du „.^“.');
}

/* ---------- Zerlegen in Zeichen ---------- */
export const clean = (s) => s.replace(/[‘’‚′`´]/g, "'").replace(/[“”„]/g, '"').replace(/[−–—]/g, '-').replace(/[·×]/g, '*').replace(/\u00a0/g, ' ');
const KW = new Set(['for', 'while', 'if', 'elseif', 'else', 'end', 'break', 'switch', 'case', 'otherwise']);
function lex(src) {
  const s = clean(src).replace(/\.\.\.[^\n]*\n/g, ' '), t = [], stack = [];
  let i = 0, sp = false;
  const last = () => t[t.length - 1];
  const operandEnd = () => { const l = last(); return l && (l.k === 'num' || l.k === 'id' || l.k === 'str' || (l.k === 'end' ) || (l.k === 'op' && /^(\)|\]|'|\.')$/.test(l.v))); };
  const push = (k, v, x) => {
    // In [ ] trennt ein Leerzeichen die Einträge
    if (sp && stack[stack.length - 1] === '[' && operandEnd()) {
      const next = s[i], starts = k !== 'op' || v === '(' || v === '[' || v === '~' || ((v === '+' || v === '-') && next !== undefined && !/\s/.test(next));
      if (starts) t.push({ k: 'op', v: ',' });
    }
    t.push({ k, v, x, sp }); sp = false;
  };
  while (i < s.length) {
    const ch = s[i];
    if (ch === '%') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (ch === ' ' || ch === '\t' || ch === '\r') { sp = true; i++; continue; }
    if (ch === '\n') { i++; sp = false; if (stack.length) { if (stack[stack.length - 1] === '[' && last().v !== ';') t.push({ k: 'op', v: ';' }); } else t.push({ k: 'nl', v: '\n' }); continue; }
    let m;
    if ((m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i))) && !(m[0].endsWith('.') && /[*/^\\']/.test(s[i + m[0].length] || ''))) {
      i += m[0].length; let im = false;
      if (/[ij]/.test(s[i] || '') && !/\w/.test(s[i + 1] || '')) { im = true; i++; }
      push('num', +m[0], im); continue;
    }
    if ((m = /^\d+/.exec(s.slice(i)))) { i += m[0].length; push('num', +m[0], false); continue; }
    if ((m = /^[A-Za-zÄÖÜäöüß]\w*/.exec(s.slice(i)))) { i += m[0].length; if (m[0] === 'end' && stack.length) push('end', 'end'); else push(KW.has(m[0]) ? 'kw' : 'id', m[0]); continue; }
    if (ch === "'" && operandEnd() && !(sp && stack[stack.length - 1] === '[')) { i++; push('op', "'"); continue; }
    if (ch === "'" || ch === '"') {
      let j = i + 1, v = '';
      while (j < s.length && (s[j] !== ch || s[j + 1] === ch) && s[j] !== '\n') { if (s[j] === ch) j++; v += s[j++]; }
      if (s[j] !== ch) fail("Ein Anführungszeichen ' fehlt.");
      i = j + 1; push('str', v); continue;
    }
    m = /^(\.\*|\.\/|\.\\|\.\^|\.'|==|~=|<=|>=|&&|\|\||[-+*/\\^=<>&|~:,;()[\].@])/.exec(s.slice(i));
    if (!m) fail(`Das Zeichen „${ch}“ kennt MATLAB hier nicht.`);
    i += m[0].length; push('op', m[0]);
    if (m[0] === '(' || m[0] === '[') stack.push(m[0]);
    if (m[0] === ')' || m[0] === ']') { const o = stack.pop(); if (o !== (m[0] === ')' ? '(' : '[')) fail(`Klammern passen nicht zusammen: „${m[0]}“ ist zu viel oder falsch.`); }
  }
  if (stack.length) fail(`Eine Klammer „${stack.pop()}“ wird nicht geschlossen.`);
  return t;
}

/* ---------- Syntaxbaum ---------- */
export function parse(src) {
  const t = lex(src); let p = 0;
  const peek = (v) => t[p] && t[p].k === 'op' && t[p].v === v;
  const eat = (v) => (peek(v) ? (p++, true) : false);
  const expect = (v) => { if (!eat(v)) fail(t[p] ? `Hier fehlt „${v}“ (vor „${t[p].v === '\n' ? 'Zeilenende' : t[p].v}“).` : `Am Ende fehlt „${v}“.`); };
  const level = (ops, next) => () => { let a = next(); while (t[p] && t[p].k === 'op' && ops.includes(t[p].v)) { const o = t[p++].v; a = ['bin', o, a, next()]; } return a; };
  const primary = () => {
    const x = t[p];
    if (!x || x.k === 'nl') fail('Der Ausdruck ist unvollständig: Am Ende fehlt noch etwas.');
    p++;
    if (x.k === 'num') return ['num', x.v, x.x];
    if (x.k === 'str') return ['str', x.v];
    if (x.k === 'end') return ['end'];
    if (x.k === 'id') return ['id', x.v];
    if (x.v === '(') { const e = expr(); expect(')'); return ['par', e]; }
    if (x.v === '[') {
      const rows = [[]];
      while (!peek(']')) { if (eat(';')) { if (rows[rows.length - 1].length) rows.push([]); } else if (eat(',')) { /* Trennzeichen */ } else rows[rows.length - 1].push(expr()); }
      expect(']'); return ['mat', rows.filter((r) => r.length)];
    }
    return fail(`„${x.v}“ steht hier an einer falschen Stelle.`);
  };
  const postfix = () => {
    let a = primary();
    for (;;) {
      if (peek('(') && (a[0] === 'id' || a[0] === 'call')) {
        p++; const args = [];
        while (!peek(')')) { if (peek(':') && (t[p + 1].v === ',' || t[p + 1].v === ')')) { p++; args.push(['colon']); } else args.push(expr()); if (!eat(',')) break; }
        expect(')'); a = ['call', a, args];
      } else if (peek("'") || peek(".'")) a = ['post', t[p++].v, a];
      else return a;
    }
  };
  const power = () => { let a = postfix(); while (peek('^') || peek('.^')) { const o = t[p++].v; let sgn = null; if (peek('-') || peek('+')) sgn = t[p++].v; let b = postfix(); if (sgn) b = ['un', sgn, b]; a = ['bin', o, a, b]; } return a; };
  const unary = () => (peek('-') || peek('+') || peek('~') ? ['un', t[p++].v, unary()] : power());
  const mul = level(['*', '/', '\\', '.*', './', '.\\'], unary), add = level(['+', '-'], mul);
  const range = () => { const a = add(); if (!peek(':')) return a; p++; const b = add(); if (!eat(':')) return ['range', a, null, b]; return ['range', a, b, add()]; };
  const cmp = level(['==', '~=', '<', '>', '<=', '>='], range), and1 = level(['&'], cmp), or1 = level(['|'], and1), and2 = level(['&&'], or1);
  const expr = level(['||'], and2);
  const COMMANDS = new Set(['syms', 'clear', 'clc', 'close', 'clf', 'hold', 'grid', 'figure', 'format', 'help', 'doc', 'axis', 'disp']);
  const sepEnd = () => { let quiet = false; while (t[p] && (t[p].k === 'nl' || t[p].v === ';' || t[p].v === ',')) { if (t[p].v === ';') quiet = true; const nl = t[p].k === 'nl'; p++; if (nl) break; } return quiet; };
  const skip = () => { while (t[p] && (t[p].k === 'nl' || t[p].v === ';' || t[p].v === ',')) p++; };
  const block = () => { const b = []; skip(); while (t[p] && !(t[p].k === 'kw' && ['end', 'else', 'elseif', 'case', 'otherwise'].includes(t[p].v))) { b.push(statement()); skip(); } if (!t[p]) fail('Zu einem for, while, if oder switch fehlt das „end“.'); return b; };
  const statement = () => {
    const x = t[p];
    if (x.k === 'kw') {
      p++;
      if (x.v === 'for') { const par = eat('('); if (!t[p] || t[p].k !== 'id') fail('Nach „for“ kommt der Name der Laufvariablen.'); const v = t[p++].v; expect('='); const e = expr(); if (par) eat(')'); const b = block(); p++; return ['for', v, e, b]; }
      if (x.v === 'while') { const e = expr(), b = block(); p++; return ['while', e, b]; }
      if (x.v === 'if') {
        const arms = [[expr(), block()]]; let other = null;
        while (t[p].v === 'elseif') { p++; arms.push([expr(), block()]); }
        if (t[p].v === 'else') { p++; other = block(); }
        if (t[p].v !== 'end') fail('Zum „if“ fehlt das „end“.'); p++;
        return ['if', arms, other];
      }
      if (x.v === 'switch') {
        const e = expr(), arms = []; let other = null; skip();
        while (t[p] && t[p].v === 'case') { p++; arms.push([expr(), block()]); }
        if (t[p] && t[p].v === 'otherwise') { p++; other = block(); }
        if (!t[p] || t[p].v !== 'end') fail('Zum „switch“ fehlt das „end“.'); p++;
        return ['switch', e, arms, other];
      }
      if (x.v === 'break') return ['break'];
      fail(`„${x.v}“ steht hier ohne passendes for oder if.`);
    }
    if (x.k === 'id' && COMMANDS.has(x.v) && !(t[p + 1] && t[p + 1].k === 'op' && (t[p + 1].v === '(' && !(x.v === 'syms') || t[p + 1].v === '='))) {
      p++; const w = []; while (t[p] && t[p].k !== 'nl' && !(t[p].k === 'op' && t[p].v === ';')) { const y = t[p++]; if (y.v === '(' || y.v === ')' || y.v === ',' || (w.length && w[w.length - 1].endsWith('('))) w[w.length - 1] = (w[w.length - 1] || '') + y.v; else if (w.length && /[(,]$/.test(w[w.length - 1])) w[w.length - 1] += y.v; else w.push(String(y.v)); }
      sepEnd(); return ['cmd', x.v, w];
    }
    // [a,b] = ... oder name = ... oder name(...) = ...
    const start = p; let depth = 0, eq = -1;
    for (let q = p; q < t.length && t[q].k !== 'nl'; q++) { if ('(['.includes(t[q].v) && t[q].k === 'op') depth++; else if ((t[q].v === ')' || t[q].v === ']') && t[q].k === 'op') depth--; else if (t[q].k === 'op' && t[q].v === '=' && depth === 0) { eq = q; break; } else if (t[q].k === 'op' && t[q].v === ';' && depth === 0) break; }
    if (eq >= 0) {
      const lhs = t[start].v === '[' ? primary() : postfix();
      expect('='); const e = expr(), quiet = sepEnd();
      const names = lhs[0] === 'mat' ? lhs[1][0] : [lhs];
      for (const n of names) if (!(n[0] === 'id' || (n[0] === 'call' && n[1][0] === 'id'))) fail('Links vom „=“ muss ein Variablenname stehen.');
      return ['set', names, e, quiet];
    }
    const e = expr();
    if (t[p] && t[p].k !== 'nl' && t[p].v !== ';' && t[p].v !== ',') fail(t[p].k === 'id' || t[p].k === 'num' || t[p].v === '(' ? `Vor „${t[p].v}“ fehlt ein Rechenzeichen (zum Beispiel *).` : `„${t[p].v}“ steht hier an einer falschen Stelle.`);
    return ['expr', e, sepEnd()];
  };
  const out = []; skip(); while (p < t.length) { out.push(statement()); skip(); } return out;
}

/* ---------- Rechnen ---------- */
const PLOTS = new Set(['stem', 'plot', 'plot3', 'fplot', 'quiver', 'quiver3', 'xline', 'yline', 'figure', 'subplot', 'xlabel', 'ylabel', 'zlabel', 'title', 'legend', 'axis', 'view', 'area', 'bar', 'histogram']);
const SAME = new Set(['sym', 'double', 'expand', 'simplify', 'collect', 'factor', 'vpa', 'simplifyFraction']);
const op1 = (f) => (a) => mapM(need(a), f);
const realf = (f) => op1((x, y) => [y === 0 ? f(x) : NaN, 0]);
const cexp = (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)];
const csin = (x, y) => [Math.sin(x) * Math.cosh(y), Math.cos(x) * Math.sinh(y)], ccos = (x, y) => [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)];
const D = 180 / Math.PI;
const vec = (a) => need(a).re.map((x, i) => [x, a.im[i]]);
// Summen usw. laufen wie in MATLAB spaltenweise, bei Zeilenvektoren über die Zeile
const along = (a, f) => { need(a); if (a.r === 1) return f(vec(a)); const cols = Array.from({ length: a.c }, (_, j) => f(Array.from({ length: a.r }, (_, i) => [a.re[i * a.c + j], a.im[i * a.c + j]]))); return cols; };
const reduce = (a, f) => { const r = along(a, f); return a.r === 1 ? S(...r) : M(1, a.c, r.map((z) => z[0]), r.map((z) => z[1])); };
const scan = (a, f) => { const r = along(a, f); if (a.r === 1) return M(1, a.c, r.map((z) => z[0]), r.map((z) => z[1])); const re = [], im = []; for (let i = 0; i < a.r; i++) for (let j = 0; j < a.c; j++) { re.push(r[j][i][0]); im.push(r[j][i][1]); } return M(a.r, a.c, re, im); };
const csum = (v) => v.reduce((s, z) => [s[0] + z[0], s[1] + z[1]], [0, 0]);
const cprod = (v) => v.reduce((s, z) => cmul(s[0], s[1], z[0], z[1]), [1, 0]);
const dims = (args) => { const n = args.filter(isM); if (!n.length) return [1, 1]; if (n[0].re.length > 1) return n[0].re; return n.length === 1 ? [n[0].re[0], n[0].re[0]] : [n[0].re[0], n[1].re[0]]; };
const fill = (args, v) => { const [r, c] = dims(args); return M(r, c, Array(r * c).fill(v)); };
const dot = (a, b) => { if (need(a).re.length !== need(b).re.length) fail('dot() braucht zwei gleich lange Vektoren.'); return S(...csum(vec(a).map((z, i) => cmul(z[0], -z[1], b.re[i], b.im[i])))); };
const cmpv = (x, y) => Math.hypot(...x) - Math.hypot(...y) || Math.atan2(x[1], x[0]) - Math.atan2(y[1], y[0]);
const FN = {
  abs: op1((x, y) => [Math.hypot(x, y), 0]), sqrt: op1((x, y) => (y === 0 ? (x >= 0 ? [Math.sqrt(x), 0] : [0, Math.sqrt(-x)]) : cpow(x, y, 0.5, 0))),
  exp: op1(cexp), log: op1((x, y) => [Math.log(Math.hypot(x, y)), Math.atan2(y, x)]), log10: realf(Math.log10), log2: realf(Math.log2),
  sin: op1(csin), cos: op1(ccos), tan: op1((x, y) => cdiv(...csin(x, y), ...ccos(x, y))),
  asin: realf(Math.asin), acos: realf(Math.acos), atan: realf(Math.atan), asind: realf((x) => Math.asin(x) * D), acosd: realf((x) => Math.acos(x) * D), atand: realf((x) => Math.atan(x) * D),
  sind: realf((x) => Math.sin(x / D)), cosd: realf((x) => Math.cos(x / D)), rad2deg: realf((x) => x * D), deg2rad: realf((x) => x / D),
  real: op1((x) => [x, 0]), imag: op1((x, y) => [y, 0]), conj: op1((x, y) => [x, -y]), angle: op1((x, y) => [Math.atan2(y, x), 0]),
  sign: realf(Math.sign), floor: realf(Math.floor), ceil: realf(Math.ceil), factorial: realf((x) => { let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; }),
  round: (a, n) => { const k = n ? 10 ** n.re[0] : 1, f = (x) => (Math.sign(x) * Math.round(Math.abs(x) * k)) / k; return mapM(need(a), (x, y) => [f(x), f(y)]); },
  nchoosek: (n, k) => { let r = 1; for (let i = 1; i <= k.re[0]; i++) r = (r * (n.re[0] - k.re[0] + i)) / i; return S(Math.round(r)); },
  mod: (a, b) => bcast(a, b, (x, _, y) => [x - Math.floor(x / y) * y, 0], 'mod'), power: (a, b) => bcast(a, b, cpow, '.^'),
  sum: (a) => reduce(a, csum), prod: (a) => reduce(a, cprod), mean: (a) => reduce(a, (v) => csum(v).map((x) => x / v.length)),
  max: (a) => reduce(a, (v) => [Math.max(...v.map((z) => z[0])), 0]), min: (a) => reduce(a, (v) => [Math.min(...v.map((z) => z[0])), 0]),
  cumsum: (a) => scan(a, (v) => { let s = [0, 0]; return v.map((z) => (s = [s[0] + z[0], s[1] + z[1]])); }), sort: (a) => scan(a, (v) => (v.every((z) => z[1] === 0) ? [...v].sort((x, y) => x[0] - y[0]) : [...v].sort(cmpv))),
  length: (a) => S(need(a).re.length ? Math.max(a.r, a.c) : 0), numel: (a) => S(need(a).re.length), size: (a, d) => (d ? S([need(a).r, a.c][d.re[0] - 1]) : M(1, 2, [need(a).r, a.c])),
  zeros: (...a) => fill(a, 0), ones: (...a) => fill(a, 1), eye: (...a) => { const [r, c] = dims(a); return M(r, c, Array.from({ length: r * c }, (_, i) => (Math.floor(i / c) === i % c ? 1 : 0))); },
  linspace: (a, b, n) => { const k = n ? n.re[0] : 100; return M(1, k, Array.from({ length: k }, (_, i) => a.re[0] + ((b.re[0] - a.re[0]) * i) / (k - 1))); },
  norm: (a) => { need(a); if (a.r > 1 && a.c > 1) fail('norm() wird hier nur für Vektoren berechnet.'); return S(Math.hypot(...a.re, ...a.im)); }, dot,
  cross: (a, b) => { if (need(a).re.length !== 3 || need(b).re.length !== 3) fail('cross() braucht zwei Vektoren mit genau 3 Einträgen.'); const [x, y] = [a.re, b.re]; return M(a.r, a.c, [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); },
  inv, det: (a) => S(...gauss(square(a, 'det()')).det), rank: (a) => S(gauss(need(a)).rank), trace: (a) => S(square(a, 'trace()').re.reduce((s, x, i) => s + (i % (a.r + 1) === 0 ? x : 0), 0)),
  transpose: (a) => { need(a); const ix = Array.from({ length: a.re.length }, (_, i) => (i % a.r) * a.c + Math.floor(i / a.r)); return M(a.c, a.r, ix.map((j) => a.re[j]), ix.map((j) => a.im[j])); }, isequal: (a, b) => S(same(a, b) ? 1 : 0),
  diag: (a) => { const n = need(a).re.length; if (a.r === 1 || a.c === 1) { const e = eye(n); return M(n, n, e.re.map((x, i) => (x ? a.re[i % n] : 0)), e.re.map((x, i) => (x ? a.im[i % n] : 0))); } const k = Math.min(a.r, a.c), ix = Array.from({ length: k }, (_, i) => i * a.c + i); return M(k, 1, ix.map((i) => a.re[i]), ix.map((i) => a.im[i])); },
};
const CONST = { pi: S(Math.PI), i: S(0, 1), j: S(0, 1), inf: S(Infinity), Inf: S(Infinity), NaN: S(NaN), eps: S(2 ** -52), true: S(1), false: S(0) };
export const KNOWN = new Set([...Object.keys(FN), ...Object.keys(CONST), ...SAME, ...PLOTS]);
const FLAGS = new Set(['real', 'integer', 'positive', 'rational', 'clear']);
const LATE = new Set(['subs', 'diff', 'int', 'symsum', 'solve', 'limit']);

export class Env {
  constructor({ check = false, seed = 0 } = {}) { this.check = check; this.seed = seed; this.vars = {}; this.over = {}; this.out = []; this.endv = []; this.steps = 0; this.nsym = 0; }
  copy() { const e = new Env({ check: this.check, seed: this.seed }); e.vars = { ...this.vars }; e.nsym = this.nsym; return e; }
  deps(ast, set = new Set(), seen = new Set()) {
    if (!Array.isArray(ast)) return set;
    if (ast[0] === 'id') { const v = this.vars[ast[1]]; if (v && !seen.has(ast[1])) { if (v.sym) set.add(ast[1]); else { seen.add(ast[1]); if (v.ast) this.deps(v.ast, set, seen); if (v.body) this.deps(v.body, set, seen); } } return set; }
    ast.forEach((x) => this.deps(x, set, seen)); return set;
  }
  withOver(o, f) { const old = this.over; this.over = { ...old, ...o }; try { return f(); } finally { this.over = old; } }
  lookup(n) {
    if (n in this.over) return this.over[n];
    const v = this.vars[n];
    if (!v) { if (n in CONST) return CONST[n]; if (FN[n] || PLOTS.has(n)) return this.call(n, []); const alt = [...Object.keys(this.vars), ...KNOWN].find((k) => k.toLowerCase() === n.toLowerCase()); return fail(`„${n}“ ist unbekannt.${alt ? ` Meinst du „${alt}“? Groß- und Kleinschreibung zählt.` : ' Ist die Variable schon angelegt und richtig geschrieben?'}`); }
    if (v.body) return this.ev(v.body);
    if (v.fn) return fail(`„${n}(${v.fn.join(',')})“ ist noch nicht definiert.`);
    if (v.ast && Object.keys(this.over).length && this.deps(v.ast).size) return this.ev(v.ast);
    return v.val;
  }
  ev(a) {
    if (++this.steps > 400000) fail('Das dauert zu lange. Läuft vielleicht eine Schleife endlos?');
    switch (a[0]) {
      case 'num': return a[2] ? S(0, a[1]) : S(a[1]);
      case 'str': return { str: a[1] };
      case 'par': return this.ev(a[1]);
      case 'id': return this.lookup(a[1]);
      case 'end': return this.endv.length ? S(this.endv[this.endv.length - 1]) : fail('„end“ geht nur beim Zugriff auf Elemente.');
      case 'un': { const v = this.ev(a[2]); if (a[1] === '~') return v.kind ? { kind: 'not', args: [v] } : mapM(need(v), (x) => [x ? 0 : 1, 0]); return a[1] === '-' ? mapM(need(v), (x, y) => [x === 0 ? 0 : -x, y === 0 ? 0 : -y]) : need(v); }
      case 'post': return transpose(need(this.ev(a[2])), a[1] === "'");
      case 'range': { const f = this.ev(a[1]), s = a[2] ? this.ev(a[2]) : S(1), l = this.ev(a[3]); const st = s.re[0], n = Math.floor((l.re[0] - f.re[0]) / st + 1e-10) + 1; if (n > 20000) fail('Der Bereich ist zu groß.'); return n > 0 ? M(1, n, Array.from({ length: n }, (_, i) => f.re[0] + i * st)) : M(1, 0, []); }
      case 'mat': return this.matrix(a[1]);
      case 'bin': return this.bin(a);
      case 'call': return this.callAst(a);
      default: return fail('Das kann hier nicht berechnet werden.');
    }
  }
  matrix(rows) {
    let c = -1, r = 0; const re = [], im = [];
    if (rows.length === 1 && rows[0].length === 1) { const v = this.ev(rows[0][0]); if (v.str !== undefined || v.kind) return v; }
    for (const row of rows) {
      const parts = row.map((e) => need(this.ev(e))).filter((v) => v.re.length); if (!parts.length) continue;
      const h = parts[0].r, w = parts.reduce((s, v) => s + v.c, 0);
      if (parts.some((v) => v.r !== h)) fail('In den eckigen Klammern sind die Teile verschieden hoch.');
      if (c >= 0 && w !== c) fail(`Die Zeilen der Matrix sind verschieden lang (${c} und ${w} Einträge).`);
      c = w; r += h;
      for (let i = 0; i < h; i++) for (const v of parts) for (let j = 0; j < v.c; j++) { re.push(v.re[i * v.c + j]); im.push(v.im[i * v.c + j]); }
    }
    return c < 0 ? M(0, 0, []) : M(r, c, re, im);
  }
  bin([, op, x, y]) {
    const a = this.ev(x), b = this.ev(y);
    if (['==', '~=', '<', '>', '<=', '>='].includes(op)) {
      if (this.check) return { kind: 'cmp', op, args: [a, b] };
      const f = { '==': (p, q, r, s) => p === r && q === s, '~=': (p, q, r, s) => p !== r || q !== s, '<': (p, _, r) => p < r, '>': (p, _, r) => p > r, '<=': (p, _, r) => p <= r, '>=': (p, _, r) => p >= r }[op];
      return bcast(a, b, (...z) => [f(...z) ? 1 : 0, 0], op);
    }
    if (['&', '|', '&&', '||'].includes(op)) { if (a.kind || b.kind) return { kind: op[0], args: [a, b] }; return bcast(a, b, (p, _, q) => [(op[0] === '&' ? p && q : p || q) ? 1 : 0, 0], op); }
    need(a); need(b);
    switch (op) {
      case '+': return bcast(a, b, (p, q, r, s) => [p + r, q + s], op); case '-': return bcast(a, b, (p, q, r, s) => [p - r, q - s], op);
      case '.*': return bcast(a, b, cmul, op); case './': return bcast(a, b, cdiv, op); case '.\\': return bcast(b, a, cdiv, op); case '.^': return bcast(a, b, cpow, op);
      case '*': return matmul(a, b); case '^': return mpower(a, b);
      case '/': return isScalar(b) ? bcast(a, b, cdiv, op) : transpose(this.solveLin(transpose(b), transpose(a)));
      case '\\': return isScalar(a) ? bcast(b, a, cdiv, op) : this.solveLin(a, b);
      default: return fail(`„${op}“ geht hier nicht.`);
    }
  }
  solveLin(a, b) { if (a.r !== b.r) fail('Beim Lösen mit „\\“ müssen Matrix und Vektor gleich viele Zeilen haben.'); square(a, '„\\“'); const g = gauss(a, b); if (g.rank < a.r) fail('Das Gleichungssystem ist nicht eindeutig lösbar (Rang zu klein).'); return g.x; }
  callAst([, f, args]) {
    if (f[0] !== 'id') return fail('Zweimal Klammern hintereinander geht hier nicht.');
    const n = f[1], v = this.vars[n];
    if (n in this.over || (v && !v.fn)) return this.index(this.lookup(n), args);
    if (v && v.fn) {
      if (!v.body) return fail(`„${n}(${v.fn.join(',')})“ ist noch nicht definiert.`);
      if (args.length !== v.fn.length) return fail(`„${n}“ braucht ${v.fn.length} Argument(e).`);
      const vals = args.map((x) => need(this.ev(x)));
      if (vals.length === 1 && !isScalar(vals[0])) { const w = vals[0], z = w.re.map((x, i) => this.withOver({ [v.fn[0]]: S(x, w.im[i]) }, () => need(this.ev(v.body)))); return M(w.r, w.c, z.map((q) => q.re[0]), z.map((q) => q.im[0])); }
      return this.withOver(Object.fromEntries(v.fn.map((p, i) => [p, vals[i]])), () => this.ev(v.body));
    }
    if (this.check && LATE.has(n)) { const r = this.late(n, args); if (r) return r; }
    return this.call(n, args.map((x) => (x[0] === 'colon' ? { kind: 'colon', args: [] } : this.ev(x))));
  }
  call(n, args) {
    if (SAME.has(n)) return args[0];
    if (FN[n]) { if (args.some((x) => x && x.kind)) return { kind: n, args }; if (!args.length && !/^(zeros|ones|eye)$/.test(n)) fail(`${n}() braucht noch ein Argument.`); return FN[n](...args); }
    if (n === 'num2str') return { str: fmtNum(need(args[0]).re[0], 4) };
    if (this.check) return { kind: n, args: PLOTS.has(n) ? args.slice(0, args.findIndex((x) => x.str !== undefined) < 0 ? args.length : args.findIndex((x) => x.str !== undefined)) : args };
    const alt = [...KNOWN, ...Object.keys(this.vars)].find((k) => k.toLowerCase() === n.toLowerCase());
    if (PLOTS.has(n) || /^(sym|table|solve|diff|int|limit|subs|eig|null|polynomial)/.test(n)) return fail(`„${n}“ gibt es nur im echten MATLAB, nicht in dieser Übungskonsole.`);
    return fail(`„${n}“ ist unbekannt.${alt ? ` Meinst du „${alt}“?` : ''}`);
  }
  // Symbolische Befehle: mit Testzahlen auswerten
  late(n, args) {
    const symOf = (x) => { while (x && x[0] === 'par') x = x[1]; return x && x[0] === 'id' && this.vars[x[1]] && this.vars[x[1]].sym ? x[1] : null; };
    const main = (e, not = []) => { const d = [...this.deps(e)].filter((s) => !not.includes(s)); return d.includes('x') ? 'x' : d.sort((p, q) => Math.abs(p.charCodeAt(0) - 120) - Math.abs(q.charCodeAt(0) - 120))[0]; };
    const e = args[0]; if (!e) return null;
    if (n === 'subs') {
      if (args.length === 1) return this.ev(e);
      let o = args.length === 2 ? [['id', main(e)]] : args[1][0] === 'mat' ? args[1][1].flat() : [args[1]];
      const names = o.map(symOf); if (names.some((s) => !s)) return null;
      const val = need(this.ev(args[args.length - 1])); if (val.re.length !== names.length) return null;
      return this.withOver(Object.fromEntries(names.map((s, i) => [s, S(val.re[i], val.im[i])])), () => this.ev(e));
    }
    if (n === 'diff') {
      let v = null, k = 1;
      for (const x of args.slice(1)) { const s = symOf(x); if (s) v = s; else k = need(this.ev(x)).re[0]; }
      v = v || main(e); if (!v) return args.length === 1 ? null : S(0);
      const x0 = this.lookup(v), R = 0.04, P = 24; let sx = 0, sy = 0, fact = 1; for (let i = 2; i <= k; i++) fact *= i;
      for (let q = 0; q < P; q++) { const w = (2 * Math.PI * q) / P, z = need(this.withOver({ [v]: S(x0.re[0] + R * Math.cos(w), x0.im[0] + R * Math.sin(w)) }, () => this.ev(e))); if (!isScalar(z)) return null; const u = cmul(z.re[0], z.im[0], Math.cos(k * w), -Math.sin(k * w)); sx += u[0]; sy += u[1]; }
      return S((sx * fact) / P / R ** k, (sy * fact) / P / R ** k);
    }
    if (n === 'int') {
      let v = args.length === 2 || args.length === 4 ? symOf(args[1]) : main(e); if (!v) return null;
      const lim = args.length >= 3 ? args.slice(-2).map((x) => need(this.ev(x)).re[0]) : [0, this.lookup(v).re[0]];
      if (!lim.every(Number.isFinite)) return null;
      const [p, q] = lim, N = 200, h = (q - p) / N; let s = 0;
      for (let i = 0; i <= N; i++) s += need(this.withOver({ [v]: S(p + i * h) }, () => this.ev(e))).re[0] * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2);
      return S((s * h) / 3);
    }
    if (n === 'symsum') {
      if (args.length < 3) return null; const [p, q] = args.slice(-2).map((x) => need(this.ev(x)).re[0]); if (!Number.isFinite(q)) return null;
      const v = args.length === 4 ? symOf(args[1]) : main(e, [...this.deps(args[args.length - 1])]); let s = 0;
      for (let k = p; k <= q; k++) s += need(v ? this.withOver({ [v]: S(k) }, () => this.ev(e)) : this.ev(e)).re[0];
      return S(s);
    }
    if (n === 'solve') {
      const v = args[1] ? symOf(args[1]) : main(e); if (!v || args.length > 2) return null;
      let l = e, neg = null; while (l[0] === 'par') l = l[1];
      if (l[0] === 'bin' && l[1] === '==') { neg = l[3]; l = l[2]; }
      const g = [0.37, 1.21, -0.83, 2.6, -1.9].map((x) => this.withOver({ [v]: S(x) }, () => { const a = this.ev(l); return neg ? this.bin(['bin', '-', l, neg]) : need(a); }));
      if (g.some((z) => !isScalar(z))) return null;
      // Gleichungen sind gleichwertig, wenn sie sich nur um einen festen Faktor unterscheiden
      return { kind: 'solve', args: [{ str: v }, M(1, g.length, ...(() => { const w = g.map((z) => cdiv(z.re[0], z.im[0], g[0].re[0], g[0].im[0])); return [w.map((z) => z[0]), w.map((z) => z[1])]; })())] };
    }
    if (n === 'limit') { const v = args[1] ? symOf(args[1]) : null; if (!v) return null; const g = [0.37, 1.21, -0.83].map((x) => this.withOver({ [v]: S(x) }, () => need(this.ev(e)))); return { kind: 'limit', args: [...g, ...args.slice(2).map((x) => this.ev(x))] }; }
    return null;
  }
  index(v, args) {
    if (v && v.kind) return { kind: 'index', args: [v, ...args.map((x) => (x[0] === 'colon' ? { str: ':' } : x[0] === 'end' ? { str: 'end' } : this.ev(x)))] };
    need(v); const pick = (x, n) => { if (x[0] === 'colon') return Array.from({ length: n }, (_, i) => i); this.endv.push(n); try { return need(this.ev(x)).re.map((k) => { if (!Number.isInteger(k) || k < 1) fail(`Der Index ${k} ist ungültig. MATLAB zählt ab 1.`); if (k > n) fail(`Der Index ${k} ist zu groß: Es gibt nur ${n} Element(e).`); return k - 1; }); } finally { this.endv.pop(); } };
    if (args.length === 0) return v;
    if (args.length === 1) { const n = v.re.length, ix = pick(args[0], n).map((k) => (k % v.r) * v.c + Math.floor(k / v.r)); const col = args[0][0] === 'colon' || (v.r > 1 && v.c === 1); return M(col ? ix.length : 1, col ? 1 : ix.length, ix.map((k) => v.re[k]), ix.map((k) => v.im[k])); }
    const R = pick(args[0], v.r), C = pick(args[1], v.c), re = [], im = []; for (const i of R) for (const j of C) { re.push(v.re[i * v.c + j]); im.push(v.im[i * v.c + j]); } return M(R.length, C.length, re, im);
  }
  assign(l, val, ast) {
    if (l[0] === 'id') { this.vars[l[1]] = { val, ast: this.check && ast && this.deps(ast).size && !this.deps(ast).has(l[1]) && !JSON.stringify(ast).includes(`["id","${l[1]}"]`) ? ast : null }; return l[1]; }
    const n = l[1][1], args = l[2];
    if (this.check && args.length && args.every((x) => x[0] === 'id' && this.vars[x[1]] && this.vars[x[1]].sym)) { if (JSON.stringify(ast).includes(`["id","${n}"]`)) return n; this.vars[n] = { fn: args.map((x) => x[1]), body: ast }; return n; }
    const old = this.vars[n] && this.vars[n].val ? this.vars[n].val : M(0, 0, []); need(old); need(val);
    const ix = (x, len) => { if (x[0] === 'colon') return Array.from({ length: len || 1 }, (_, i) => i); this.endv.push(len); try { return need(this.ev(x)).re.map((k) => (Number.isInteger(k) && k >= 1 ? k - 1 : fail(`Der Index ${k} ist ungültig. MATLAB zählt ab 1.`))); } finally { this.endv.pop(); } };
    let R, C;
    if (args.length === 1) { const k = ix(args[0], old.re.length); if (old.c === 1 && old.r > 1) { R = k; C = [0]; } else if (old.r <= 1) { R = [0]; C = k; } else { R = null; for (const q of k) { old.re[(q % old.r) * old.c + Math.floor(q / old.r)] = val.re[0]; } this.vars[n] = { val: M(old.r, old.c, [...old.re], [...old.im]) }; return n; } } else { R = args[0][0] === 'colon' && !old.r ? val.re.map((_, i) => i) : ix(args[0], old.r); C = ix(args[1], old.c); }
    const cnt = R.length * C.length; if (val.re.length !== 1 && val.re.length !== cnt) fail(`Links sind ${cnt} Plätze, rechts ${val.re.length} Werte.`);
    const r = Math.max(old.r, ...R.map((x) => x + 1)), c = Math.max(old.c, ...C.map((x) => x + 1)), re = Array(r * c).fill(0), im = Array(r * c).fill(0);
    for (let i = 0; i < old.r; i++) for (let j = 0; j < old.c; j++) { re[i * c + j] = old.re[i * old.c + j]; im[i * c + j] = old.im[i * old.c + j]; }
    let q = 0; for (const i of R) for (const j of C) { const s = val.re.length === 1 ? 0 : q++; re[i * c + j] = val.re[s]; im[i * c + j] = val.im[s]; }
    this.vars[n] = { val: M(r, c, re, im) }; return n;
  }
  syms(words) {
    const flags = words.filter((w) => FLAGS.has(w));
    for (const w of words) if (!FLAGS.has(w)) {
      const m = /^(\w+)\((.*)\)$/.exec(w);
      if (m) { const ps = m[2].split(','); ps.forEach((p) => { if (!this.vars[p] || !this.vars[p].sym) this.syms([p, ...flags]); }); this.vars[m[1]] = { fn: ps, body: null }; continue; }
      const k = this.nsym++;
      const val = flags.includes('integer') ? S(5 + k * 2 + this.seed) : flags.length || true ? S(0.4137 + 0.2718 * k + 0.1931 * this.seed) : S(0);
      this.vars[w] = { sym: true, val };
    }
  }
  run(stmts) {
    for (const s of stmts) {
      if (s[0] === 'cmd') { if (s[1] === 'syms') { if (!this.check) fail('Symbolische Variablen (syms) gibt es nur im echten MATLAB, nicht in dieser Übungskonsole.'); this.syms(s[2]); } else if (s[1] === 'clear') { if (s[2].length) s[2].forEach((v) => delete this.vars[v]); else this.vars = {}; } else if (s[1] === 'clc') this.out.push({ clear: true }); else if (!this.check && !['format', 'close'].includes(s[1])) fail(`„${s[1]}“ gibt es nur im echten MATLAB.`); }
      else if (s[0] === 'set') {
        if (s[1].length > 1) { const v = this.ev(s[2]); if (v.kind) { s[1].forEach((l, i) => this.assign(l, { kind: 'part', args: [S(i), v] })); continue; } if (s[2][0] === 'call' && s[2][1][1] === 'size') { s[1].forEach((l, i) => { const n = this.assign(l, S(v.re[i])); if (!s[3]) this.show(n); }); continue; } fail('Mehrere Rückgabewerte gehen hier nur bei [z,s] = size(A).'); }
        const isDef = this.check && s[1][0][0] === 'call' && s[1][0][2].every((x) => x[0] === 'id' && this.vars[x[1]] && this.vars[x[1]].sym);
        const n = this.assign(s[1][0], isDef ? null : this.ev(s[2]), s[2]); if (!s[3] && !this.check) this.show(n);
      } else if (s[0] === 'expr') {
        if (!this.check && s[1][0] === 'call' && s[1][1][1] === 'disp' && !this.vars.disp) { const v = this.ev(s[1][2][0]); this.out.push({ text: v.str !== undefined ? v.str : format(v) }); continue; }
        if (!this.check && s[1][0] === 'call' && s[1][1][1] === 'fprintf' && !this.vars.fprintf) { this.out.push({ raw: druck(s[1][2].map((x) => this.ev(x))) }); continue; }
        const v = this.ev(s[1]); if (this.check) continue;
        if (s[1][0] === 'id' && this.vars[s[1][1]]) { if (!s[2]) this.show(s[1][1]); } else { this.vars.ans = { val: v }; if (!s[2]) this.show('ans'); }
      } else if (s[0] === 'if') { const arm = s[1].find(([c]) => truth(this.ev(c))); if (arm) { if (this.run(arm[1]) === 'break') return 'break'; } else if (s[2] && this.run(s[2]) === 'break') return 'break'; }
      else if (s[0] === 'switch') { const v = this.ev(s[1]), arm = s[2].find(([c]) => same(v, this.ev(c))), b = arm ? arm[1] : s[3]; if (b && this.run(b) === 'break') return 'break'; }
      else if (s[0] === 'for') { const v = need(this.ev(s[2])); for (let j = 0; j < v.c && v.r; j++) { this.assign(['id', s[1]], M(v.r, 1, Array.from({ length: v.r }, (_, i) => v.re[i * v.c + j]), Array.from({ length: v.r }, (_, i) => v.im[i * v.c + j]))); if (this.run(s[3]) === 'break') break; } }
      else if (s[0] === 'while') { let k = 0; while (truth(this.ev(s[1]))) { if (++k > 10000) fail('Die while-Schleife hört nicht auf.'); if (this.run(s[2]) === 'break') break; } }
      else if (s[0] === 'break') return 'break';
    }
    return null;
  }
  show(n) { const v = this.vars[n].val; this.out.push({ name: n, text: v.str !== undefined ? `'${v.str}'` : format(v), scalar: v.str !== undefined || isScalar(v), size: isM(v) && !isScalar(v) ? `${v.r}×${v.c}` : '' }); }
}
const truth = (v) => need(v).re.length > 0 && v.re.every((x, i) => x !== 0 || v.im[i] !== 0);

/** fprintf: Vorlage mit %i, %d, %f, %g, %s füllen und so oft wiederholen, bis alle Werte verbraucht sind */
function druck([f, ...rest]) {
  if (!f || f.str === undefined) fail('fprintf braucht zuerst einen Text in einfachen Anführungszeichen.');
  const w = rest.flatMap((v) => (v.str !== undefined ? [v.str] : Array.from({ length: need(v).re.length }, (_, i) => v.re[(i % v.r) * v.c + Math.floor(i / v.r)]))), esc = f.str.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
  const teile = esc.split(/(%%|%-?\d*(?:\.\d+)?[idfges])/); let k = 0, out = '';
  const zeig = (x, m) => { const [, links, breit, nach, art] = /^%(-?)(\d*)(?:\.(\d+))?(\w)$/.exec(m); const t = typeof x === 'string' ? x : art === 'f' ? x.toFixed(nach ?? 6) : art === 'e' || ((art === 'i' || art === 'd') && !Number.isInteger(x)) ? x.toExponential(nach ?? 6).replace(/e([+-])(\d)$/, 'e$10$2') : String(art === 'g' ? +x.toPrecision(nach || 5) : x); return links ? t.padEnd(+breit) : t.padStart(+breit); };
  do { const vor = k; for (const m of teile) { if (m === '%%') out += '%'; else if (/^%.*\w$/.test(m)) { if (k >= w.length) { if (w.length) return out; continue; } out += zeig(w[k++], m); } else out += m; } if (k === vor) break; } while (k < w.length);
  return out;
}

/* ---------- Ausgabe wie format short ---------- */
function fmtNum(x, d = 4) { if (Number.isNaN(x)) return 'NaN'; if (!Number.isFinite(x)) return x > 0 ? 'Inf' : '-Inf'; if (Number.isInteger(x) && Math.abs(x) < 1e9) return String(x); const a = Math.abs(x); return a >= 1000 || a < 0.001 ? x.toExponential(4).replace(/e([+-])(\d)$/, 'e$10$2') : x.toFixed(d); }
export function format(v) {
  if (!v.re.length) return '[]';
  const cell = (x, y) => (Math.abs(y) < 1e-15 ? fmtNum(x) : `${fmtNum(x)} ${y < 0 ? '-' : '+'} ${fmtNum(Math.abs(y))}i`);
  const c = v.re.map((x, i) => cell(x, v.im[i])), w = Math.max(...c.map((x) => x.length)) + 3, rows = [];
  if (isScalar(v)) return c[0];
  for (let i = 0; i < v.r; i++) rows.push(c.slice(i * v.c, (i + 1) * v.c).map((x) => x.padStart(w)).join(''));
  return rows.join('\n');
}

/* ---------- Antworten vergleichen ---------- */
const near = (a, b) => a === b || (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '==': '==', '~=': '~=' };
export function same(a, b) {
  if (isM(a) && isM(b)) return a.r === b.r && a.c === b.c && a.re.every((x, i) => near(x, b.re[i]) && near(a.im[i], b.im[i]));
  if (a.str !== undefined || b.str !== undefined) return a.str === b.str;
  if (!a.kind || !b.kind) return false;
  if (a.kind === 'cmp' && b.kind === 'cmp') return (a.op === b.op && same(a.args[0], b.args[0]) && same(a.args[1], b.args[1])) || (FLIP[a.op] === b.op && same(a.args[0], b.args[1]) && same(a.args[1], b.args[0]));
  if (a.kind !== b.kind || a.args.length !== b.args.length) return false;
  if (a.kind === '&' || a.kind === '|') return (same(a.args[0], b.args[0]) && same(a.args[1], b.args[1])) || (same(a.args[0], b.args[1]) && same(a.args[1], b.args[0]));
  return a.args.every((x, i) => same(x, b.args[i]));
}
export const norm = (s) => clean(s).replace(/%.*$/gm, '').trim().replace(/[;,\s]+$/, '').replace(/"/g, "'").replace(/\s*\n\s*/g, '\n').replace(/\s*([-+*/\\^=<>&|~:,;()[\]{}.'])\s*/g, '$1').replace(/\s+/g, ' ');

/** Prüft eine Antwort gegen die Referenz. setup = Code, der vorher schon gelaufen ist. */
export function check(ref, answer, { setup = '', alt = [] } = {}) {
  if (!answer.trim()) return { ok: false, msg: 'Hier steht noch nichts.' };
  const n = norm(answer);
  if ([ref, ...alt].some((r) => norm(r) === n)) return { ok: true };
  let A, B;
  try { A = parse(answer); } catch (e) { return { ok: false, msg: e.message }; }
  try { B = parse(ref); } catch { return { ok: false, msg: 'Das stimmt noch nicht.' }; }
  if (A.length !== 1) return { ok: false, msg: 'Bitte genau eine Anweisung eingeben.' };
  const [a] = A, [b] = B, name = (l) => (l[0] === 'id' ? l[1] : l[1][1]);
  if (b[0] === 'cmd') {
    if (a[0] === 'cmd' && a[1] === b[1]) { const x = new Set(a[2]), y = new Set(b[2]); if (x.size === y.size && [...x].every((w) => y.has(w))) return { ok: true }; const miss = [...y].filter((w) => !x.has(w)); return { ok: false, msg: miss.length ? `Es fehlt noch: ${miss.map((w) => `„${w}“`).join(', ')}.` : 'Da steht etwas zu viel.' }; }
    return { ok: false, msg: `Hier brauchst du den Befehl „${b[1]}“.` };
  }
  if (b[0] === 'set') {
    if (a[0] !== 'set') return { ok: false, msg: `Das Ergebnis muss gespeichert werden: ${b[1].length > 1 ? `[${b[1].map(name).join(',')}]` : name(b[1][0])} = …` };
    if (a[1].length !== b[1].length) return { ok: false, msg: `Links brauchst du ${b[1].length} Namen in eckigen Klammern.` };
    for (let i = 0; i < b[1].length; i++) if (name(a[1][i]) !== name(b[1][i])) return { ok: false, msg: `Die Variable muss genau „${name(b[1][i])}“ heißen. Groß- und Kleinschreibung zählt.` };
    if (b[1][0][0] === 'call' && a[1][0][0] !== 'call') return { ok: false, msg: `Links fehlt die Klammer, zum Beispiel ${name(b[1][0])}(…) = …` };
  } else if (a[0] === 'set') return { ok: false, msg: 'Hier ist kein „=“ gefragt. Zum Vergleichen schreibst du „==“.' };
  const ea = a[0] === 'set' ? a[2] : a[1], eb = b[0] === 'set' ? b[2] : b[1];
  if (/\bsym\(/.test(ref) && !/\bsym\(|'sym'/.test(answer) && b[0] === 'set') { let eq = false; try { eq = evalBoth(ea, eb, setup, a, b); } catch { /* unten */ } if (eq) return { ok: false, msg: 'Die Zahlen stimmen. Verlangt ist aber ein symbolischer Wert: Setze sym( … ) darum.' }; }
  if (/\bdouble\(/.test(ref) && !/\bdouble\(/.test(answer)) return { ok: false, msg: 'Hier werden normale Zahlen verlangt: Setze double( … ) darum.' };
  if (a[0] === 'set' && b[1].length > 1) return { ok: evalText(ea, eb, setup) };
  try { return evalBoth(ea, eb, setup, a, b) ? optionen(ref, answer) : { ok: false, msg: 'Der Code läuft, liefert aber ein anderes Ergebnis.' }; } catch (e) { return { ok: false, msg: e instanceof MatlabError ? e.message : 'Das stimmt noch nicht.' }; }
}
/** Zeichenbefehle: Die in der Aufgabe verlangten Zusätze müssen da sein ('LineWidth',2 / 'AutoScale','off' / 'filled' / Linienart) */
function optionen(ref, answer) {
  const c = /^(?:[^=]*=\s*)?(\w+)\(/.exec(norm(ref)); if (!c || !PLOTS.has(c[1])) return { ok: true };
  const opts = (t) => new Set((norm(t).match(/'(?:LineWidth|AutoScale)',(?:'\w+'|[\d.]+)|'[^']*'/gi) || []).map((x) => x.toLowerCase()));
  const have = opts(answer), miss = [...opts(ref)].filter((x) => !/^'[-rgbcmykw]'$/.test(x) && !have.has(x));
  return miss.length ? { ok: false, msg: `Fast richtig. Verlangt ist noch: ${miss.map((x) => x.replace('linewidth', 'LineWidth').replace('autoscale', 'AutoScale')).join(' und ')}` } : { ok: true };
}
function prep(setup, seed) {
  const env = new Env({ check: true, seed });
  // Zeilenweise: Was der Rechner nicht kann (Zeichnen, Schleifen), wird übersprungen. „%!“ sind versteckte Vorgaben.
  const lines = setup.replace(/^\s*%!\s?/gm, '').replace(/\.\.\.[^\n]*\n/g, ' ').split('\n');
  for (const l of lines) { if (/^\s*(for|while|if|elseif|else|end)\b/.test(l)) continue; try { env.run(parse(l)); } catch { /* übersprungen */ } }
  return env;
}
const evalText = (ea, eb, setup) => { const env = prep(setup, 0); try { return same(env.ev(ea), env.ev(eb)); } catch { return false; } };
function evalBoth(ea, eb, setup, a, b) {
  for (const seed of [0, 1]) {
    const env = prep(setup, seed);
    // Zugewiesene Funktionsargumente (f(x) = …) müssen bekannt sein
    for (const l of [...(b[0] === 'set' ? b[1] : [])]) if (l[0] === 'call') l[2].forEach((x) => { if (x[0] === 'id' && !env.vars[x[1]]) env.syms([x[1]]); });
    if (b[0] === 'set' && b[1][0][0] === 'call' && JSON.stringify(a[1][0]) !== JSON.stringify(b[1][0])) { const ia = a[1][0][2].map((x) => (x[0] === 'colon' ? { str: ':' } : env.ev(x))), ib = b[1][0][2].map((x) => (x[0] === 'colon' ? { str: ':' } : env.ev(x))); if (ia.length !== ib.length || !ia.every((x, i) => same(x, ib[i]))) return false; }
    const vb = env.ev(eb), va = env.ev(ea);
    if (!same(va, vb)) return false;
  }
  return true;
}
/** Für die Inhaltsprüfung: null, wenn die Musterlösung wirklich ausgerechnet werden kann, sonst der Grund */
export function evaluable(ref, setup = '') {
  try { const [b] = parse(ref); if (b[0] === 'cmd') return null; const e = b[0] === 'set' ? b[2] : b[1]; return evalBoth(e, e, setup, b, b) ? null : 'Vergleich mit sich selbst schlägt fehl'; } catch (e) { return e.message; }
}
