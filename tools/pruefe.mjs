// Prüft alle Inhalte: schreibt Skripte für MATLAB und testet, ob der App-Rechner jede Musterlösung auswerten kann.
// Aufruf: node tools/pruefe.mjs <Arbeitsordner>   → danach pruefe_alles.m in MATLAB, dann node tools/ausgaben.mjs <Arbeitsordner>
import fs from 'node:fs';
import { KAPITEL } from '../js/kapitel/index.js';
import { klausur, FEST, teile, loesung, zufall, rng } from '../js/klausur.js';
import { check, evaluable } from '../js/matlab.js';
import { hash } from '../js/hash.js';
const dir = process.argv[2]; fs.rmSync(`${dir}/m`, { recursive: true, force: true }); fs.mkdirSync(`${dir}/m`, { recursive: true });
const jobs = [], bad = [], textOnly = []; let nGap = 0;
const job = (type, id, src) => { const f = `t${String(jobs.length).padStart(4, '0')}`; fs.writeFileSync(`${dir}/m/${f}.m`, src); jobs.push({ f, type, id }); };
const refs = (id, tpl, setup) => { const { gaps } = teile(tpl); for (const g of gaps) { nGap++; const s = `${setup || ''}\n${g.setup}`, ref = g.lhs ? `${g.lhs} = ${g.ref}` : g.ref; const c = check(ref, ref, { setup: s }); if (!c.ok) bad.push(`${id} ${ref}: ${c.msg}`); const e = evaluable(ref, s); if (e) textOnly.push(`${id}: ${ref}  → ${e}`); } };
const item = (id, x) => {
  if (x.k === 'erk') { job('run', `${id} ${x.name}`, `${x.s}\n${x.c}`); return; }
  if (x.k === 'weg') { const c = x.s.map((y) => y[1]).filter(Boolean).join('\n'); if (c) job('weg', `${id} ${x.t}`, c); return; }
  if (x.k === 'c') { job(x.out === false ? 'run' : 'out', hash(x.c), x.c); return; }
  if (x.k === 'num') { job('num', `${id}|${x.n}|${x.tol || 1e-9}`, `ERG = ${x.m};`); return; }
  if (x.k === 'code') { for (const r of [x.r, ...(x.alt || [])]) { job('run', `${id} ${r}`, `${x.s || ''}\n${r}`); const c = check(x.r, r, { setup: x.s, alt: x.alt }); if (!c.ok) bad.push(`${id} ${r}: ${c.msg}`); const e = evaluable(r, x.s || ''); if (e) textOnly.push(`${id}: ${r}  → ${e}`); } return; }
  if (x.k === 'gap') { const full = loesung(x.t); if (!/^\s*xt\(:,t\)/.test(full)) job('run', id, `${x.s || ''}\n${full}`); else job('run', id, `${x.s}\n${full}`); refs(id, x.t, x.s); return; }
  if (x.k === 'mc' && (x.a.length < 2 || new Set(x.a).size !== x.a.length)) bad.push(`${id}: Antworten doppelt`);
  if (x.k === 'ord' && new Set(x.l).size !== x.l.length) bad.push(`${id}: Zeilen doppelt`);
};
for (const k of KAPITEL) { k.lessons.forEach((l, i) => l.b.forEach((x, j) => typeof x === 'object' && item(`${k.id}.${i}.${j}`, x))); k.test.forEach((x, j) => item(`${k.id}.t.${j}`, x)); }
const exams = FEST.map((f) => [f.id, klausur(f.seed, f.v2)]);
for (let s = 1; s <= 6; s++) exams.push([`Z${s}`, klausur(s * 7919)]);
for (const [id, ks] of exams) for (const a of ks) { const p = teile(a.tpl).gaps.reduce((s, g) => s + g.pts, 0); if (p !== 15) bad.push(`Klausur ${id} Aufgabe ${a.typ}: ${p} Punkte`); job('exam', `${id}.${a.typ}`, loesung(a.tpl)); refs(`Klausur ${id}.${a.typ}`, a.tpl); }
// Viele Zufallsaufgaben nur mit dem App-Rechner
const r = rng(5); for (let i = 0; i < 600; i++) { const a = zufall(1 + (i % 6), r); refs(`Zufall ${i}.${a.typ}`, a.tpl); }
fs.writeFileSync(`${dir}/jobs.json`, JSON.stringify(jobs));
const W = 4;
for (let w = 0; w < W; w++) fs.writeFileSync(`${dir}/lauf${w}.m`, `cd('${dir}'); set(0,'DefaultFigureVisible','off'); warning('off','all'); format compact
J = jsondecode(fileread('jobs.json')); R = struct('f',{},'ok',{},'out',{},'val',{});
for q = ${w + 1}:${W}:numel(J), R(end+1) = eins(J(q)); end %#ok<SAGROW>
fid = fopen('erg${w}.json','w'); fprintf(fid,'%s',jsonencode(R)); fclose(fid);
function r = eins(j)
  r = struct('f',j.f,'ok',true,'out','','val',[]);
  sympref('default'); syms x y z k K p t n; assume([x y z k K p t n],'clear'); clear x y z k K p t n
  try
    [o,v] = lauf(fullfile('m',[j.f '.m']),strcmp(j.type,'num')); r.out = o; r.val = v;
  catch e
    r.ok = false; r.out = e.message;
  end
  close all
end
function [OUT__,VAL__] = lauf(DATEI__,NUM__)
  OUT__ = evalc('run(DATEI__)');
  if exist('ERG','var'), VAL__ = double(ERG); else, VAL__ = []; end
end
`);
console.log(jobs.length, 'MATLAB-Aufträge,', nGap, 'Lücken geprüft');
console.log('FEHLER:', bad.length); [...new Set(bad)].slice(0, 40).forEach((b) => console.log('  ', b));
const seen = new Set(), T = textOnly.filter((t) => { const k = t.replace(/^(Zufall \d+|Klausur \w+)/, ''); if (seen.has(k)) return false; seen.add(k); return true; });
console.log('nur per Text vergleichbar:', T.length); T.slice(0, 60).forEach((b) => console.log('  ', b));
