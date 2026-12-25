// Durchklick-Test: im Browser laden mit  (await import('/tests/browser.js')).default()
import { tex } from '../js/tex.js'; import { KAPITEL } from '../js/kapitel/index.js'; import { klausur, teile, FEST } from '../js/klausur.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const nav = (f) => new Promise((r) => { window.addEventListener('hashchange', () => setTimeout(r, 60), { once: true }); f(); });
const go = async (h) => { if (location.hash !== h) await nav(() => { location.hash = h; }); };
const btn = (r, t) => $$('button', r).find((b) => b.textContent === t);
const set = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
export function loese(n, x) {
  if (x.k === 'mc') { n.querySelector('[data-i="0"]').click(); return; }
  if (x.k === 'num') set(n.querySelector('.nin'), String(x.n).replace('.', ',')); if (x.k === 'code') set(n.querySelector('.line'), x.r);
  if (x.k === 'gap') { const g = teile(x.t).gaps; $$('.gap', n).forEach((i, k) => set(i, g[k].ref)); }
  if (x.k === 'ord') for (const l of x.l) $$('.pool .zeile', n).find((b) => b.textContent === l).click();
  btn(n, 'Prüfen').click();
}
const breit = (w, bad) => { const d = document.documentElement; if (d.scrollWidth > d.clientWidth + 1) bad.push(`${w}: Seite zu breit (${d.scrollWidth})`); $$('.math').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) bad.push(`${w}: Formel zu breit: ${e.textContent.slice(0, 50)}`); }); $$('#main *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > d.clientWidth + 2 && r.width && !e.closest('pre,.math,.aus,.keys,svg')) bad.push(`${w}: ${e.tagName}.${e.className} ragt raus`); }); };
export default async function () {
  const bad = []; let q = 0; window.confirm = () => true; window.addEventListener('error', (e) => bad.push(`Fehler: ${e.message}`)); window.addEventListener('unhandledrejection', (e) => bad.push(`Fehler: ${e.reason}`));
  for (const h of ['lernen', 'ueben', 'wh', 'konsole', 'klausur', 'nach', 'befehle', 'namen', 'muster', 'fehler', 'check', 'info', 'blaetter', 'regeln', 'drill']) { await go(`#/${h}`); $$('details').forEach((d) => { d.open = true; }); breit(h, bad); if (document.querySelector('#main').textContent.length < 40) bad.push(`${h}: leer`); }
  for (const k of KAPITEL) {
    await go(`#/k/${k.id}`); breit(k.id, bad);
    for (let i = 0; i < k.lessons.length; i++) { await go(`#/l/${k.id}/${i}`); $$('.los').forEach((b) => { b.click(); const e = b.closest('.tafel').querySelector('.err'); if (e) bad.push(`${k.id}.${i} Beispiel: ${e.textContent}`); }); $$('.weg .ghost').forEach((b) => b.click()); $$('.gap').forEach((g) => { if (!g.closest('.q').querySelector('.hilfe')) return; g.dispatchEvent(new Event('focus')); if (!/So geht/.test(g.closest('.q').querySelector('.hilfe').textContent)) bad.push(`${k.id}.${i}: Lücke ohne Hilfe`); }); breit(`${k.id}.${i}`, bad); const xs = k.lessons[i].b.filter((b) => b.q); $$('.q').forEach((n, j) => { loese(n, xs[j]); q++; if (!n.querySelector('.fb.good')) bad.push(`${k.id}.${i} Frage ${j}: ${n.querySelector('.fb').textContent}`); }); await nav(() => $$('.main.wide').at(-1).click()); }
    await go(`#/t/${k.id}`); btn(document, 'Test starten').click();
    for (let j = 0; j < k.test.length; j++) { const n = document.querySelector('.q'), t = n.querySelector('.qt').innerHTML, p = document.createElement('div'); let hit = null; for (const x of k.test) { p.textContent = x.q.replace(/[«»$*]/g, ''); if (x.k === { Auswahl: 'mc', Ergebnis: 'num', 'Befehl schreiben': 'code', 'Lücken füllen': 'gap', Reihenfolge: 'ord' }[n.querySelector('.art').textContent] && !x.used && (x.k !== 'mc' || $$('.opt', n).length === x.a.length) && norm(n.querySelector('.qt')) === norm2(x.q)) { hit = x; break; } } if (!hit) { bad.push(`${k.id} Test: Frage nicht gefunden ${t.slice(0, 60)}`); break; } loese(n, hit); q++; breit(`${k.id}.t`, bad); if (!n.querySelector('.fb.good')) bad.push(`${k.id}.t: ${n.textContent}`); (btn(document, 'Nächste Frage') || btn(document, 'Auswertung')).click(); }
    if (!/100 %/.test(document.querySelector('.hero')?.textContent || '')) bad.push(`${k.id}: Test nicht 100 %`);
  }
  for (let t = 1; t <= 6; t++) { await go(`#/a/${t}`); breit(`a${t}`, bad); $$('.gap').forEach((g) => { g.dispatchEvent(new Event('focus')); if (!/So geht/.test(document.querySelector('.hilfe')?.textContent || '')) bad.push(`a${t}: Lücke ohne Hilfe`); }); }
  for (const f of FEST) {
    await go('#/klausur'); $$('.card.link').find((b) => b.textContent.includes(`Probeklausur ${f.id}`) && b.tagName === 'BUTTON').click(); await wait(20);
    const K = klausur(f.seed, f.v2); for (let i = 0; i < 6; i++) { $$('.tabs6 button')[i].click(); breit(`Klausur ${f.id}.${i + 1}`, bad); const g = teile(K[i].tpl).gaps; $$('.gap').forEach((e, k) => { set(e, g[k].ref); q++; }); }
    btn(document, 'Klausur abgeben').click(); await wait(20); if (!/90 von 90/.test(document.querySelector('.hero').textContent)) bad.push(`Klausur ${f.id}: ${document.querySelector('.hero').textContent}`);
  }
  await go('#/lernen'); return { fragen: q, fehler: [...new Set(bad)] };
}
const norm = (n) => n.textContent.replace(/\s/g, '');
const norm2 = (s) => { const d = document.createElement('div'); d.innerHTML = s.replace(/«([^»]*)»|\$([^$]+)\$/g, (m, a, b) => (a !== undefined ? a.replace(/</g, '&lt;') : tex(b))).replace(/\*\*/g, ''); return norm(d); };
