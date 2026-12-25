// Kleiner Umwandler: TeX-Teilmenge → MathML (läuft ohne Bibliothek und offline)
const SY = { cdot: '·', pi: 'π', varphi: 'φ', lambda: 'λ', sum: '∑', int: '∫', cdots: '⋯', ldots: '…', ge: '≥', le: '≤', approx: '≈', ne: '≠', pm: '±', infty: '∞', cup: '∪', in: '∈', to: '→', times: '×', prime: '′', Longleftrightarrow: '⟺', Rightarrow: '⇒' };
const IDENT = new Set(['pi', 'varphi', 'lambda', 'infty']), FN = new Set(['ln', 'tan', 'sin', 'cos', 'arctan', 'arccos', 'det', 'lim']);
const BIG = new Set(['sum', 'int', 'lim']), BB = { R: 'ℝ', N: 'ℕ', C: 'ℂ' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mo = (s, a = '') => `<mo${a}>${esc(s)}</mo>`, row = (a) => (a.length === 1 ? a[0] : `<mrow>${a.join('')}</mrow>`);
export function tex(src, display = false) {
  const t = src.match(/\\[a-zA-Z]+|\\[^a-zA-Z]|\d+(?:\.\d+)?|\s+|[^\\\s]/g) || []; let i = 0;
  const sp = () => { while (/^\s+$/.test(t[i] || '')) i++; };
  const raw = () => { sp(); if (t[i] !== '{') throw new Error(`{ erwartet in ${src}`); i++; let s = '', d = 1; for (;;) { const x = t[i++]; if (x === undefined) throw new Error(`} fehlt in ${src}`); if (x === '{') d++; if (x === '}' && !--d) return s; s += x; } };
  const arg = () => { sp(); if (t[i] === '{') { i++; const r = list((x) => x === '}'); i++; return row(r); } if (/^\d\d/.test(t[i])) { const d = t[i][0]; t[i] = t[i].slice(1); return `<mn>${d}</mn>`; } return atom(); };
  const delim = () => { sp(); const x = t[i++]; return x === '.' ? '' : x.replace('\\', ''); };
  function list(end) {
    const out = [];
    for (;;) {
      sp(); const x = t[i]; if (x === undefined) { if (end('')) return out; throw new Error(`Ende fehlt in ${src}`); } if (end(x)) return out;
      const big = BIG.has(x.slice(1)) && x[0] === '\\'; let b = atom(), sub, sup; if (b === null) continue;
      for (;;) { sp(); if (t[i] === '_') { i++; sub = arg(); } else if (t[i] === '^') { i++; sup = arg(); } else break; }
      if (sub || sup) { const u = big && display && x !== '\\int'; const n = u ? ['munderover', 'munder', 'mover'] : ['msubsup', 'msub', 'msup']; b = sub && sup ? `<${n[0]}>${b}${sub}${sup}</${n[0]}>` : sub ? `<${n[1]}>${b}${sub}</${n[1]}>` : `<${n[2]}>${b}${sup}</${n[2]}>`; }
      out.push(b);
    }
  }
  function atom() {
    sp(); const x = t[i++];
    if (/^\d/.test(x)) { let n = x; if (t[i] === '{' && t[i + 1] === ',' && t[i + 2] === '}') { n += `,${t[i + 3]}`; i += 4; } return `<mn>${n}</mn>`; }
    if (/^[a-zA-ZäöüÄÖÜ]$/.test(x)) return `<mi>${x}</mi>`;
    if (x === '{') { i--; return arg(); }
    if (x[0] !== '\\') return mo(x === '-' ? '−' : x, '()[]|'.includes(x) ? ' stretchy="false"' : '');
    const c = x.slice(1);
    switch (c) {
      case 'frac': return `<mfrac>${arg()}${arg()}</mfrac>`;
      case 'binom': return `<mrow>${mo('(')}<mfrac linethickness="0">${arg()}${arg()}</mfrac>${mo(')')}</mrow>`;
      case 'sqrt': { sp(); if (t[i] === '[') { i++; const n = row(list((y) => y === ']')); i++; return `<mroot>${arg()}${n}</mroot>`; } return `<msqrt>${arg()}</msqrt>`; }
      case 'text': return `<mtext>${esc(raw())}</mtext>`;
      case 'textbf': return `<mtext class="b">${esc(raw())}</mtext>`;
      case 'mathbb': return `<mi>${BB[raw()] || '?'}</mi>`;
      case 'vec': return `<mover accent="true">${arg()}${mo('→', ' stretchy="false"')}</mover>`;
      case 'bar': return `<mover accent="true">${arg()}${mo('¯', ' stretchy="false"')}</mover>`;
      case 'left': { const l = delim(), r = list((y) => y === '\\right'); i++; const e = delim(); return `<mrow>${l && mo(l, ' stretchy="true"')}${r.join('')}${e && mo(e, ' stretchy="true"')}</mrow>`; }
      case 'begin': {
        const n = raw(), rows = [[]];
        for (;;) { rows[rows.length - 1].push(row(list((y) => y === '&' || y === '\\\\' || y === '\\end'))); const y = t[i++]; if (y === '\\\\') rows.push([]); else if (y === '\\end') { raw(); break; } }
        const tb = `<mtable>${rows.map((r) => `<mtr>${r.map((z) => `<mtd>${z}</mtd>`).join('')}</mtr>`).join('')}</mtable>`;
        return n === 'pmatrix' ? `<mrow>${mo('(', ' stretchy="true"')}${tb}${mo(')', ' stretchy="true"')}</mrow>` : tb;
      }
      case 'quad': return '<mspace width="1em"></mspace>'; case 'qquad': return '<mspace width="1.8em"></mspace>';
      case ',': return '<mspace width="0.17em"></mspace>'; case ' ': return '<mspace width="0.35em"></mspace>';
      default:
        if (FN.has(c)) return `<mi>${c}</mi>`;
        if (SY[c]) return IDENT.has(c) ? `<mi>${SY[c]}</mi>` : mo(SY[c], c === 'prime' ? '' : c === 'sum' && display ? ' largeop="true"' : '');
        throw new Error(`Unbekannter Befehl ${x} in ${src}`);
    }
  }
  const body = list((x) => x === '');
  return `<math${display ? ' display="block"' : ''}><mrow>${body.join('')}</mrow></math>`;
}
/** Abgesetzte Formel: Teile mit \qquad oder „,\quad“ dazwischen dürfen auf schmalen Bildschirmen umbrechen */
export const texBlock = (m) => m.split(/\\qquad|(?<=,)\\quad/).map((p) => tex(p.trim(), true)).join('');
