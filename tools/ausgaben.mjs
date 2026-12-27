// Wertet die MATLAB-Läufe aus und schreibt js/outputs.js (echte Ausgaben für die Lektionen).
import fs from 'node:fs';
const dir = process.argv[2], jobs = JSON.parse(fs.readFileSync(`${dir}/jobs.json`)), by = Object.fromEntries(jobs.map((j) => [j.f, j]));
const res = [0, 1, 2, 3].flatMap((w) => JSON.parse(fs.readFileSync(`${dir}/erg${w}.json`)));
const bad = [], out = {}, wege = []; let exams = 0;
if (res.length !== jobs.length) bad.push(`Nur ${res.length} von ${jobs.length} Aufträgen gelaufen`);
for (const r of res) {
  const j = by[r.f], src = () => fs.readFileSync(`${dir}/m/${r.f}.m`, 'utf8');
  if (!r.ok) { bad.push(`${r.f} [${j.type}] ${j.id}: ${r.out}\n${src().split('\n').slice(-6).join('\n')}`); continue; }
  if (j.type === 'num') { const [id, n, tol] = j.id.split('|'); if (!(Math.abs(r.val - n) <= Math.max(+tol, 1e-9))) bad.push(`${id}: erwartet ${n}, MATLAB sagt ${r.val}`); }
  if (j.type === 'weg') { wege.push(`### ${j.id}\n${src()}\n--- MATLAB\n${r.out.replace(/\n\s*\n/g, '\n')}`); if (/Probe erfolgreich/.test(src()) && !/Probe erfolgreich/.test(r.out)) bad.push(`${j.id}: Probe scheitert`); }
  if (j.type === 'out') out[j.id] = r.out.replace(/<[^>]*>/g, '').replace(/^\s*Get insights using Copilot.*$/gm, '').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');
  if (j.type === 'exam') { const q = src(), t = +j.id.split('.')[1];
    if (t === 5 && !/LGS eindeutig/.test(r.out)) bad.push(`${j.id}: LGS nicht eindeutig`);
    if (t === 2 && /isAlways/.test(q) && !/streng monoton/.test(r.out)) bad.push(`${j.id}: keine Monotonie\n${r.out.slice(-400)}`);
    if (/Warning|NaN/.test(r.out) && t !== 2) bad.push(`${j.id}: Warnung oder NaN\n${r.out.slice(-400)}`); }
  if (j.type === 'exam' && /Probe/.test(src())) { exams++; if (!/Probe erfolgreich/.test(r.out)) bad.push(`${j.id}: Probe scheitert\n${r.out.slice(-300)}`); }
}
fs.writeFileSync(`${dir}/wege.txt`, wege.join('\n\n')); // zum Gegenlesen der Lösungswege
fs.writeFileSync('js/outputs.js', `// Automatisch erzeugt mit tools/ausgaben.mjs: echte Ausgaben aus MATLAB\nexport const OUT = ${JSON.stringify(out, null, 1)};\n`);
console.log(res.length, 'Läufe,', Object.keys(out).length, 'Ausgaben,', exams, 'Klausur-Proben'); console.log('FEHLER:', bad.length); bad.forEach((b) => console.log('-', b));
