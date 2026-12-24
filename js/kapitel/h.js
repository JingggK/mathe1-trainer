// Kurzformen für die Lerninhalte. «…» = Code im Text, $…$ = Formel, **…** = fett, ⟦…⟧ = Lücke
export const R = String.raw;
export const C = (c, o = {}) => ({ k: 'c', c, ...o });
export const F = (m) => ({ k: 'm', m });
export const T = (t) => ({ k: 'tip', t });
export const W = (t) => ({ k: 'warn', t });
export const X = (t) => ({ k: 'exam', t });
export const L = (...l) => ({ k: 'list', l });
// Nachträglich ergänzte Blöcke: verschieben die Kennungen älterer Fragen nicht
export const N = (...b) => ({ k: 'neu', b });
// Befehl erklärt: E('cumsum', 'Sn = cumsum(an)', ['Sn', 'neuer Name'], …)
// Ein einzelner Text dazwischen ist eine versteckte Vorgabe für die Prüfung in MATLAB.
export const E = (name, c, ...p) => ({ k: 'erk', name, c, s: p.find((x) => typeof x === 'string') || '', p: p.filter(Array.isArray) });
// Lösungsweg zum Durchtippen: S('Titel', ['Gedanke', 'Code', 'Warum'], …)
export const S = (t, ...s) => ({ k: 'weg', t, s });
export const fig = (type, d) => ({ k: 'fig', type, ...d });
export const mc = (q, a, w) => ({ k: 'mc', q, a, w });
export const num = (q, n, m, w, o = {}) => ({ k: 'num', q, n, m, w, ...o });
export const code = (q, r, o = {}) => ({ k: 'code', q, r, ...o });
export const gap = (q, t, o = {}) => ({ k: 'gap', q, t, ...o });
export const ord = (q, l, w) => ({ k: 'ord', q, l, w });
