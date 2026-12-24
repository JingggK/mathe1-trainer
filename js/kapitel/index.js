import k1 from './k01.js'; import k2 from './k02.js'; import k3 from './k03.js'; import k4 from './k04.js'; import k5 from './k05.js'; import k6 from './k06.js'; import k7 from './k07.js';
import k8 from './k08.js'; import k9 from './k09.js'; import k10 from './k10.js'; import k11 from './k11.js'; import k12 from './k12.js'; import k13 from './k13.js'; import k14 from './k14.js'; import basis from './k15.js';
import { hash } from '../hash.js';
export const KAPITEL = [k1, k2, k3, k4, basis, k5, k6, k7, k8, k9, k10, k11, k12, k13, k14];
// Feste Kennungen für Fortschritt und Wiederholen. Neues steht in N(…) oder hat «neu» und zählt bei den alten Nummern nicht mit.
const fragen = (liste, vor) => { let j = 0; return liste.flatMap((b) => { if (b.k === 'neu') return b.b.map((x) => (x.q ? { ...x, id: `${vor}.${hash(x.q)}` } : x)); const id = `${vor}.${j++}`; return [b.q ? { ...b, id } : b]; }); };
for (const k of KAPITEL) { let n = 0; for (const l of k.lessons) { l.id = `${k.id}.${l.neu ?? n++}`; l.b = fragen(l.b, l.id); } k.test = fragen(k.test, `${k.id}.t`); }
