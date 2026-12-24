import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { tex, texBlock } from '../js/tex.js'; import { figur } from '../js/fig.js'; import { KAPITEL } from '../js/kapitel/index.js'; import { OUT } from '../js/outputs.js'; import { hash } from '../js/hash.js';
import { zufall, rng, klausur, teile, FEST, verdeckt, loesung } from '../js/klausur.js';
const balanced = (h) => { const st = []; for (const m of h.matchAll(/<(\/?)([a-z]+)([^>]*?)(\/?)>/g)) { if (m[4]) continue; if (m[1]) assert.equal(st.pop(), m[2], h); else st.push(m[2]); } assert.equal(st.length, 0, h); };
const walk = (o, f) => { if (typeof o === 'string') f(o); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => ['c', 's', 'r', 'alt', 'type'].includes(k) || typeof v === 'function' || walk(v, f)); };
test('jede Formel lässt sich umwandeln', () => {
  let n = 0; const go = (o) => { if (Array.isArray(o)) return o.forEach(go); if (o && o.k === 'm') { balanced(texBlock(o.m)); n++; return; } if (o && typeof o === 'object') { Object.entries(o).forEach(([k, v]) => ['c', 's', 'r', 'alt'].includes(k) || go(v)); return; } if (typeof o === 'string') for (const m of o.replace(/«[^»]*»/g, '').matchAll(/\$([^$]+)\$/g)) { balanced(tex(m[1])); n++; } };
  go(KAPITEL); const r = rng(9); for (let i = 0; i < 240; i++) go(zufall(1 + (i % 6), r).q); assert.ok(n > 800);
});
test('Markierungen im Text gehen auf', () => walk(KAPITEL, (s) => { const t = s.replace(/«[^»]*»/g, ''); assert.ok(!/[«»]/.test(t), s); assert.equal((t.match(/\$/g) || []).length % 2, 0, s); assert.equal((t.replace(/\$[^$]*\$/g, '').match(/\*\*/g) || []).length % 2, 0, s); assert.ok(!/undefined|NaN/.test(s.replace(/'?NaN'?/g, (x) => (/NaN/.test(s) ? '' : x))), s); }));
test('Bilder', () => { const go = (o) => { if (Array.isArray(o)) o.forEach(go); else if (o && o.k === 'fig') { const h = figur(o); balanced(h); assert.ok(!/NaN|undefined|Infinity/.test(h), h.slice(0, 300)); } else if (o && typeof o === 'object') Object.values(o).forEach(go); }; go(KAPITEL); const r = rng(3); for (let i = 0; i < 60; i++) go(zufall(5, r).q); });
test('jeder Beispielcode hat eine echte Ausgabe', () => { for (const k of KAPITEL) for (const l of k.lessons) for (const b of l.b) if (b.k === 'c' && b.out !== false) assert.ok(hash(b.c) in OUT, b.c); });
test('Klausuren: 6 Aufgaben mit je 15 Punkten', () => { for (let s = 0; s < 200; s++) { const k = klausur(s); assert.equal(k.length, 6); for (const a of k) assert.equal(teile(a.tpl).gaps.reduce((x, g) => x + g.pts, 0), 15); } assert.equal(FEST.length, 3); });
test('Service Worker kennt alle Dateien', () => { const sw = fs.readFileSync('sw.js', 'utf8'); const files = ['index.html', 'style.css', 'manifest.webmanifest', ...fs.readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => `js/${f}`), ...fs.readdirSync('js/kapitel').map((f) => `js/kapitel/${f}`), ...fs.readdirSync('icons').filter((f) => f.endsWith('.png')).map((f) => `icons/${f}`)]; for (const f of files) assert.ok(sw.includes(`'${f}'`), f); });
test('Lückentext: versteckte Zeilen verschwinden, Zeilenumbrüche bleiben', () => {
  const r = rng(4), T = []; for (let i = 0; i < 60; i++) T.push(zufall(1 + (i % 6), r).tpl); for (const k of KAPITEL) for (const b of [...k.lessons.flatMap((l) => l.b), ...k.test]) if (b.k === 'gap') T.push(b.t);
  for (const t of T) { const s = teile(t).parts.map((p) => (typeof p === 'string' ? verdeckt(p) : p.ref)).join(''); assert.equal(s, loesung(t)); assert.ok(!s.includes('%!')); }
});
