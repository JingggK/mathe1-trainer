// Listet alle benutzten TeX-Befehle auf
import { KAPITEL } from '../js/kapitel/index.js';
import { klausur, FEST, zufall, rng } from '../js/klausur.js';
const S = new Set(), all = [];
const add = (t) => { all.push(t); for (const m of t.matchAll(/\\([a-zA-Z]+|[^a-zA-Z])/g)) S.add(m[0]); };
const walk = (o) => { if (typeof o === 'string') { for (const m of o.replace(/«[^»]*»/g, '').matchAll(/\$([^$]+)\$/g)) add(m[1]); } else if (o && o.k === 'm') add(o.m); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => (k === 'c' || k === 's' || k === 'r') || walk(v)); };
walk(KAPITEL); const r = rng(1); for (let i = 0; i < 300; i++) walk(zufall(1 + (i % 6), r).q);
export { all }; console.log([...S].join(' '), all.length);
if (process.argv[2]) for (const f of FEST) console.log(klausur(f.seed, f.v2).map((a) => a.q.map((x) => (typeof x === 'string' ? x : x.m || JSON.stringify(x.e))).join(' | ')).join('\n'), '\n');
