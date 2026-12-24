// Sucht abwechslungsreiche Startwerte für die drei festen Probeklausuren
import { klausur } from '../js/klausur.js';
const f = (s, v) => { const k = klausur(s, v), L = k[4].q[0].n.length, e = k[4].q[0].e; return { op: /cdot/.test(k[0].q[1].m) ? '*' : /- a_/.test(k[0].q[1].m) ? '-' : '+', rot: /sqrt/.test(k[5].q[1].m), L, e: e.length, w: new Set(e.map((x) => x[2])).size, p: Math.max(...(k[2].q[1].m.match(/\d+(?=z| |$)/g) || [0]).map(Number)), k }; };
const want = [[0, '*', false, 3], [1, '-', true, 4], [2, '+', false, 5]];
for (const [v, op, rot, L] of want) { let c = 0; for (let s = 1; s < 60000 && c < 3; s++) { const x = f(s, v); if (x.op === op && x.rot === rot && x.L === L && x.w >= 3 && x.p <= 20) { c++; console.log(v, s, x.k.map((a) => a.q.filter((y) => y.m).map((y) => y.m).join(' ')).join(' | ').slice(0, 520)); } } }
