import { KAPITEL } from './kapitel/index.js'; import { OUT } from './outputs.js'; import { hash } from './hash.js'; import { tex, texBlock } from './tex.js'; import { figur } from './fig.js';
import { check, Env, parse, clean, MatlabError } from './matlab.js'; import { klausur, zufall, rng, teile, loesung, vorlage, verdeckt, FEST } from './klausur.js'; import { hilfe } from './hilfe.js'; import { BLAETTER, PRUEFUNG } from './blaetter.js'; import { BEFEHLE, NAMEN, FEHLER, CHECK } from './lexikon.js';

/* ---------- Hilfen ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = (s) => { let b = false; return s.split(/(«[^»]*»|\$[^$]+\$|\*\*)/).map((p) => (p[0] === '«' ? `<code>${esc(p.slice(1, -1))}</code>` : p === '**' ? ((b = !b) ? '<strong>' : '</strong>') : p[0] === '$' && p.length > 2 ? tex(p.slice(1, -1)) : esc(p))).join(''); };
const mix = (a, r = Math.random) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const IC = { back: '<path d="M15 5l-7 7 7 7"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>', go: '<path d="M9 5l7 7-7 7"/>', lernen: '<path d="M4 5.5c3-1.2 5.6-1 8 .8 2.400-1.800 5-2 8-.8v13c-3-1.200-5.600-1-8 .8-2.400-1.800-5-2-8-.8zM12 6.300v13"/>', ueben: '<path d="M4 6l6 6-6 6M12.500 18H20"/>', klausur: '<path d="M12 8v5l3 2M9 2.500h6"/><circle cx="12" cy="13" r="8"/>', nach: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', set: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.1"/>' };
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- Speicher ---------- */
const KEY = 'mathe1-v1', LEER = { done: {}, test: {}, wrong: {}, exams: [], ex: null, mins: 90, theme: 'auto', code: '' };
let S = { ...structuredClone(LEER) };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && typeof x === 'object') for (const k in LEER) if (k in x && (LEER[k] === null || (typeof x[k] === typeof LEER[k] && Array.isArray(x[k]) === Array.isArray(LEER[k])))) S[k] = x[k]; } catch { /* leer starten */ }
let warned = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { if (!warned) { warned = true; toast('Dein Fortschritt kann hier nicht gespeichert werden (privater Modus?).'); } } };
const theme = () => { document.documentElement.dataset.theme = S.theme; };
function toast(t) { const n = el(`<div class="toast" role="status">${esc(t)}</div>`); document.body.append(n); setTimeout(() => n.remove(), 3500); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Kopiert. Jetzt in MATLAB einfügen.'); } catch { toast('Kopieren ging hier nicht. Markiere den Text und kopiere ihn von Hand.'); } }

const MAP = new Map(); // id → Frage
KAPITEL.forEach((k) => [...k.lessons.flatMap((l) => l.b), ...k.test].forEach((b) => b.id && MAP.set(b.id, b)));
for (const id in S.wrong) if (!MAP.has(id)) delete S.wrong[id];
const merke = (id, ok) => { if (!id) return; if (!ok) S.wrong[id] = 2; else if (S.wrong[id]) { S.wrong[id]--; if (S.wrong[id] <= 0) delete S.wrong[id]; } save(); };
const lessonsDone = (k) => k.lessons.filter((l) => S.done[l.id]).length;
const passed = (k) => (S.test[k.id]?.best || 0) >= 80;

/* ---------- Code-Eingabe mit Zeichenleiste ---------- */
const ATT = 'autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false"';
const bar = el(`<div class="keys" hidden role="toolbar" aria-label="Sonderzeichen">${["'", '(', ')', '[', ']', ';', ',', ':', '=', '==', '^', '.^', '*', '.*', '/', '\\', '+', '-', '<', '>', '&', '~='].map((c) => `<button type="button" tabindex="-1">${esc(c)}</button>`).join('')}</div>`);
document.body.append(bar);
let feld = null;
const insert = (f, t) => { const a = f.selectionStart ?? f.value.length, b = f.selectionEnd ?? a; f.setRangeText(t, a, b, 'end'); f.dispatchEvent(new Event('input', { bubbles: true })); };
// Solange der Finger auf der Leiste liegt, bleibt sie offen. Sonst verschwindet sie in Safari, bevor der Tipp ankommt.
let halten = false; bar.addEventListener('pointerdown', () => { halten = true; });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { halten = false; zu(); }, 300));
bar.addEventListener('mousedown', (e) => e.preventDefault());
bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && feld) { insert(feld, b.textContent); feld.focus({ preventScroll: true }); } });
const place = () => { const v = window.visualViewport; if (v) bar.style.bottom = `${Math.max(0, window.innerHeight - v.height - v.offsetTop)}px`; };
window.visualViewport?.addEventListener('resize', place); window.visualViewport?.addEventListener('scroll', place);
document.addEventListener('focusin', (e) => { if (e.target.matches?.('.cin')) { feld = e.target; bar.hidden = false; document.body.classList.add('typing'); place(); } });
function zu() { if (!halten && !document.activeElement?.matches?.('.cin')) { bar.hidden = true; document.body.classList.remove('typing'); } }
document.addEventListener('focusout', () => setTimeout(zu, 60));
// Wer einfach lostippt, ohne vorher ins Feld zu klicken, landet im nächsten sichtbaren leeren Feld
document.addEventListener('keydown', (e) => {
  if (e.key.length !== 1 || e.key === ' ' || e.metaKey || e.ctrlKey || e.isComposing || document.activeElement?.matches?.('input,textarea,select')) return;
  const da = $$('#main .cin:not(.edit), #main .nin').filter((i) => { const r = i.getBoundingClientRect(); return !i.disabled && r.width && r.bottom > 60 && r.top < innerHeight - 60; });
  (da.find((i) => !i.value) || da[0])?.focus({ preventScroll: true });
});
const grow = (i) => { if (i.tagName === 'INPUT') i.size = Math.max(9, Math.min(44, i.value.length + 1)); else { i.style.height = 'auto'; i.style.height = `${i.scrollHeight + 2}px`; } };
document.addEventListener('input', (e) => { if (e.target.matches?.('.cin')) grow(e.target); });

/* ---------- Fragen ---------- */
const zahl = (s) => { let t = clean(s).replace(/\s|€|%|°/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); const m = /^([-+]?\d*\.?\d+)(?:\/(\d*\.?\d+))?$/.exec(t); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const visible = verdeckt;
const kommentar = (t) => esc(t).replace(/(^|\n)(\s*%[^\n]*)/g, '$1<i>$2</i>').replace(/([^\n<>]*?\S)(\s+%[^\n<]*)/g, (m, a, b) => (/&#39;[^&]*$/.test(a) && (a.match(/&#39;/g) || []).length % 2 ? m : `${a}<i>${b}</i>`));
/** Lückentext als HTML. val(i) = vorhandene Eingabe */
function luecken(tpl, val = () => '') {
  const { parts, gaps } = teile(tpl);
  const html = parts.map((p) => (typeof p === 'string' ? kommentar(verdeckt(p)).replace(/,/g, ',<wbr>') : `<input class="cin gap" data-g="${p.i}" size="${Math.max(9, Math.min(44, (val(p.i) || '').length + 1))}" value="${esc(val(p.i) || '')}" aria-label="Lücke ${p.i + 1}, ${p.pts} ${p.pts === 1 ? 'Punkt' : 'Punkte'}" ${ATT}>`)).join('');
  return { html, gaps };
}
function pruefLuecke(g, v) {
  let a = v.trim(); if (!a) return { ok: false, leer: true, msg: 'Diese Lücke ist noch leer.' };
  a = a.replace(/;\s*$/, '');
  if (g.lhs) { const m = /^([A-Za-z]\w*(?:\([^=]*?\))?)\s*=(?!=)\s*/.exec(a); if (m && m[1].replace(/\s/g, '') === g.lhs.replace(/\s/g, '')) a = a.slice(m[0].length); return check(`${g.lhs} = ${g.ref}`, `${g.lhs} = ${a}`, { setup: g.setup }); }
  return check(g.ref, a, { setup: g.setup });
}
/** Baut eine Frage. once = Testmodus; done(ok) wird einmal gerufen, sobald sie entschieden ist */
function frage(x, id, { once = false, done = () => {} } = {}) {
  const art = { mc: 'Auswahl', num: 'Ergebnis', code: 'Befehl schreiben', gap: 'Lücken füllen', ord: 'Reihenfolge' }[x.k];
  const n = el(`<section class="q"><p class="art">${art}</p><div class="qt">${fmt(x.q)}</div><div class="body"></div><div class="fb" aria-live="polite"></div><div class="row"></div></section>`);
  const body = $('.body', n), fb = $('.fb', n), rowEl = $('.row', n); let tries = 0, ended = false, counted = false;
  const max = once ? (x.k === 'code' || x.k === 'gap' ? 2 : 1) : Infinity;
  const say = (ok, t) => { fb.className = `fb ${ok ? 'good' : 'bad'}`; fb.innerHTML = `${ic(ok ? 'ok' : 'no')}<div>${t}</div>`; };
  const why = () => (x.w ? ` ${fmt(x.w)}` : '');
  const sol = () => (x.k === 'num' ? `Richtig ist <strong>${esc(String(x.n).replace('.', ','))}</strong>.` : x.k === 'mc' ? `Richtig ist: ${fmt(x.a[0])}.` : x.k === 'ord' ? `Richtig ist:<pre class="mini">${esc(x.l.join('\n'))}</pre>` : `Eine richtige Lösung:<pre class="mini">${esc(x.k === 'gap' ? loesung(x.t) : x.r)}</pre>`);
  const count = (ok) => { if (!counted) { counted = true; merke(id, ok); } };
  const finish = (ok, t) => { if (ended) return; ended = true; count(ok); rowEl.replaceChildren(); $$('input,button,textarea', body).forEach((b) => { b.disabled = true; }); say(ok, t); if (!once) { const b = el('<button type="button" class="ghost">Noch einmal</button>'); b.onclick = () => n.replaceWith(frage(x, id, { once, done })); rowEl.append(b); } done(ok); };
  const attempt = (ok, msg) => {
    if (ended) return; tries++;
    if (ok) return finish(true, `<strong>Richtig.</strong>${why()}`);
    if (tries >= max) return finish(false, `${msg ? `${esc(msg)} ` : ''}${sol()}${why()}`);
    if (!once) count(false); say(false, `${esc(msg || 'Das stimmt noch nicht.')} Versuch es noch einmal.`); if (!once && !$('.show', rowEl)) { const b = el('<button type="button" class="ghost show">Lösung zeigen</button>'); b.onclick = () => finish(false, sol() + why()); rowEl.append(b); }
  };
  const btn = (fn) => { const b = el('<button type="button" class="main">Prüfen</button>'); b.onclick = fn; rowEl.append(b); if (x.h) { const h = el('<button type="button" class="ghost">Tipp</button>'); h.onclick = () => { h.remove(); body.append(el(`<p class="hint">${fmt(x.h)}</p>`)); }; rowEl.append(h); } };
  if (x.k === 'mc') {
    body.className = 'body opts'; mix(x.a.map((a, i) => [a, i])).forEach(([a, i]) => { const b = el(`<button type="button" class="opt">${fmt(a)}</button>`); b.dataset.i = i; b.onclick = () => { b.classList.add(i ? 'bad' : 'good'); if (i) b.disabled = true; if (i && once) $('[data-i="0"]', body).classList.add('good'); attempt(!i, ''); }; body.append(b); });
  } else if (x.k === 'num') {
    const i = el(`<input class="nin" type="text" inputmode="text" enterkeyhint="done" placeholder="Zahl" aria-label="Dein Ergebnis" ${ATT}>`); body.append(i);
    const go = () => { const v = zahl(i.value); if (Number.isNaN(v)) return say(false, 'Bitte eine Zahl eingeben, zum Beispiel 12,5 oder 3/4.'); attempt(Math.abs(v - x.n) <= Math.max((x.tol || 0) * 1.01, 1e-6), ''); }; i.onkeydown = (e) => e.key === 'Enter' && go(); btn(go);
  } else if (x.k === 'code') {
    if (x.s) body.append(el(`<details class="ctx"><summary>Das ist schon definiert</summary><pre>${esc(visible(x.s))}</pre></details>`));
    const i = el(`<textarea class="cin line" rows="1" enterkeyhint="done" placeholder="Hier tippen" aria-label="Deine MATLAB-Zeile" ${ATT}></textarea>`); body.append(i);
    const go = () => { if (!i.value.trim()) return say(false, 'Hier steht noch nichts.'); const r = check(x.r, i.value, { setup: x.s || '', alt: x.alt || [] }); attempt(r.ok, r.msg); }; i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; btn(go);
  } else if (x.k === 'gap') {
    if (x.s && !/^\s*%!/.test(x.s)) body.append(el(`<details class="ctx"><summary>Das ist schon definiert</summary><pre>${esc(visible(x.s))}</pre></details>`));
    const { html, gaps } = luecken(x.t); gaps.forEach((g) => { g.setup = `${x.s || ''}\n${g.setup}`; }); const c = el(`<pre class="code fill">${html}</pre>`); body.append(c);
    const go = () => { const ins = $$('.gap', c); if (ins.every((i) => !i.value.trim())) return say(false, 'Fülle zuerst die gelben Lücken.'); let first = null; ins.forEach((i, k) => { const r = pruefLuecke(gaps[k], i.value); i.classList.toggle('good', r.ok); i.classList.toggle('bad', !r.ok); if (!r.ok && !first) first = [k, r, i]; }); if (!first) return attempt(true); attempt(false, `Lücke ${first[0] + 1}: ${first[1].msg}`); if (!ended) first[2].focus(); };
    if (x.typ) helfer(c, gaps, x.typ); $$('.gap', c).forEach((i, k, a) => { i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); a[k + 1] ? a[k + 1].focus() : go(); } }; }); btn(go);
  } else {
    const A = el('<ol class="ziel" aria-label="Deine Reihenfolge"></ol>'), B = el('<div class="pool"></div>'); body.append(A, B);
    let start = mix(x.l); if (start.join() === x.l.join()) start = [...start.slice(1), start[0]];
    start.forEach((l) => { const b = el(`<button type="button" class="zeile"><code>${esc(l)}</code></button>`); b.onclick = () => { if (b.parentElement === B) { const li = el('<li></li>'); li.append(b); A.append(li); } else { const li = b.parentElement; B.append(b); li.remove(); } }; B.append(b); });
    btn(() => { if (B.children.length) return say(false, 'Tippe alle Zeilen in der richtigen Reihenfolge an.'); attempt($$('code', A).map((c) => c.textContent).join('\n') === x.l.join('\n'), ''); });
  }
  return n;
}

/* ---------- Ausprobieren, Schritt für Schritt, Lückenhilfe ---------- */
/** Führt Code im App-Rechner aus und liefert die Ausgabe als HTML */
function rechne(code) {
  const env = new Env({}); let err = ''; try { env.run(parse(code)); } catch (e) { err = e instanceof MatlabError ? e.message : 'Das kann die Übungskonsole nicht. Probiere es im echten MATLAB.'; }
  const s = env.out.reduce((a, x) => (x.clear ? '' : x.raw !== undefined ? a + x.raw : a + (x.name ? (x.scalar ? `${x.name} = ${x.text.trim()}\n` : `${x.name} =\n${x.text}\n`) : `${x.text}\n`)), '');
  return `${s ? `<pre>${esc(s)}</pre>` : ''}${err ? `<p class="err">${esc(err)}</p>` : ''}${!s && !err ? '<p>Lief ohne Ausgabe. Lass das Semikolon weg, um ein Ergebnis zu sehen.</p>' : ''}`;
}
/** Beispiel, das man direkt in der Lektion ändern und ausführen kann */
function labor(code, aus) {
  const n = el(`<div class="tafel"><p class="lab">Zum Ausprobieren: Tippe in den Code und ändere etwas</p><textarea class="cin edit" rows="${code.split('\n').length}" aria-label="Beispielcode, änderbar" ${ATT}></textarea><div class="tools"><button type="button" class="los">Ausführen</button><button type="button" class="neu">Original</button><button type="button" class="cp">Kopieren</button></div><div class="aus" aria-live="polite">${aus ? `<span>MATLAB antwortet</span><pre>${esc(aus)}</pre>` : ''}</div></div>`), t = $('textarea', n), o = $('.aus', n), alt = o.innerHTML; t.value = code;
  $('.los', n).onclick = () => { o.innerHTML = `<span>Dein Ergebnis</span>${rechne(t.value)}`; }; $('.neu', n).onclick = () => { t.value = code; o.innerHTML = alt; grow(t); }; $('.cp', n).onclick = () => copy(t.value);
  t.onkeydown = (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('.los', n).click(); }; return n;
}
/** Lösungsweg: ein Schritt nach dem anderen */
function weg(b) {
  const n = el(`<section class="weg"><p class="art">Schritt für Schritt</p><h3>${fmt(b.t)}</h3><ol></ol><div class="row"><button type="button" class="main">Nächster Schritt</button><button type="button" class="ghost">Alles zeigen</button></div></section>`), l = $('ol', n), [w, a] = $$('button', n); let i = 0;
  const zeig = () => { const [t, c, y] = b.s[i++]; l.append(el(`<li><p>${fmt(t)}</p>${c ? `<pre class="mini">${kommentar(c)}</pre>` : ''}${y ? `<p class="why">${fmt(y)}</p>` : ''}</li>`)); if (i >= b.s.length) $('.row', n).remove(); };
  w.onclick = zeig; a.onclick = () => { while (i < b.s.length) zeig(); }; zeig(); return n;
}
/** Erklärt immer die Lücke, in der man gerade steht, direkt unter ihrer Zeile */
function helfer(c, gaps, typ) {
  const n = el('<section class="hilfe" aria-live="polite"><p>Tippe in eine Lücke. Hier steht dann, was dort hineingehört.</p></section>');
  $$('.gap', c).forEach((i, k) => i.addEventListener('focus', () => {
    const y = i.getBoundingClientRect().top; c.normalize(); let z = i; while (z.nextSibling && !(z.nextSibling.nodeType === 3 && z.nextSibling.data.includes('\n'))) z = z.nextSibling;
    n.remove(); const t = z.nextSibling; t ? t.splitText(t.data.indexOf('\n') + 1).before(n) : c.append(n);
    requestAnimationFrame(() => window.scrollBy({ top: i.getBoundingClientRect().top - y, behavior: 'instant' })); // Feld bleibt an seinem Platz
    const g = gaps[k], h = hilfe(typ, g); if (!h) { n.innerHTML = '<p>Zu dieser Lücke gibt es keine Extra-Erklärung.</p>'; return; }
    n.innerHTML = `<p class="art">Lücke ${k + 1}${g.lhs ? `: <code>${esc(g.lhs)}</code>` : ''}</p><p><strong>Was ist gefragt?</strong> ${fmt(h[0])}</p><p><strong>So geht’s:</strong> ${fmt(h[1])}</p>`;
    const b = el('<button type="button" class="ghost">Lösung dieser Lücke</button>'); b.onmousedown = (e) => e.preventDefault(); b.onclick = () => b.replaceWith(el(`<pre class="mini">${esc(g.ref)}</pre>`)); n.append(b);
  })); c.prepend(n);
}

/* ---------- Bausteine der Lektion ---------- */
function block(b, id) {
  if (typeof b === 'string') return el(`<p>${fmt(b)}</p>`);
  switch (b.k) {
    case 'm': return el(`<div class="math">${texBlock(b.m)}</div>`);
    case 'c': {
      const o = b.out === false ? null : OUT[hash(b.c)]; if (b.run) return labor(b.c, o); const n = el(`<div class="tafel"><p class="lab">Beispiel zum Lesen</p><pre class="code">${kommentar(b.c)}</pre>${o ? `<div class="aus"><span>MATLAB antwortet</span><pre>${esc(o)}</pre></div>` : ''}<div class="tools"><button type="button" class="cp">Kopieren</button></div></div>`);
      $('.cp', n).onclick = () => copy(b.c); return n;
    }
    case 'erk': return el(`<section class="erk"><h3>Befehl erklärt: <code>${esc(b.name)}</code></h3><pre class="mini">${esc(b.c)}</pre><dl>${b.p.map(([t, w]) => `<dt><code>${esc(t)}</code></dt><dd>${fmt(w)}</dd>`).join('')}</dl></section>`);
    case 'weg': return weg(b);
    case 'tip': case 'warn': case 'exam': return el(`<aside class="box ${b.k}"><b>${{ tip: 'Merke', warn: 'Achtung', exam: 'Klausur' }[b.k]}</b><p>${fmt(b.t)}</p></aside>`);
    case 'list': return el(`<ul>${b.l.map((l) => `<li>${fmt(l)}</li>`).join('')}</ul>`);
    case 'fig': return el(figur(b));
    default: return frage(b, id);
  }
}

/* ---------- Seiten ---------- */
const main = $('#main'), head = $('#titel'), backB = $('#back');
let leave = null;
function page(title, back, ...nodes) { head.textContent = title; document.title = title === 'Lernen' ? 'Mathe 1 Trainer' : `${title} · Mathe 1 Trainer`; backB.hidden = !back; backB.onclick = () => { location.hash = back; }; main.replaceChildren(...nodes.flat().filter(Boolean)); }
const link = (href, t, sub, right = '', cls = '') => `<a class="card link ${cls}" href="${href}"><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${right || ic('go')}</a>`;
const ring = (p) => `<svg class="ring" viewBox="0 0 36 36" role="img" aria-label="${p} Prozent"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="${p} 100"/>${p === 100 ? '<path d="M12 18.500l4 4 8-9"/>' : ''}</svg>`;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function lernen() {
  const all = KAPITEL.reduce((s, k) => s + k.lessons.length, 0), done = KAPITEL.reduce((s, k) => s + lessonsDone(k), 0);
  let next = null; for (const k of KAPITEL) { const i = k.lessons.findIndex((l) => !S.done[l.id]); if (i >= 0) { next = [`#/l/${k.id}/${i}`, k.lessons[i].t, `Kapitel ${KAPITEL.indexOf(k) + 1}: ${k.t}`]; break; } if (!passed(k)) { next = [`#/t/${k.id}`, 'Kapiteltest', `Kapitel ${KAPITEL.indexOf(k) + 1}: ${k.t}`]; break; } }
  const kap = (k) => { const n = KAPITEL.indexOf(k), d = lessonsDone(k), p = passed(k); return link(`#/k/${k.id}`, `${n + 1}. ${esc(k.t)}`, `${esc(k.sub)}${k.exam ? `<span class="tag">Klausuraufgabe ${k.exam}</span>` : ''}${p ? '<span class="tag ok">Test bestanden</span>' : ''}`, ring(Math.round((100 * (d + (p ? 1 : 0))) / (k.lessons.length + 1)))); };
  page('Lernen', null,
    el(`<section class="hero"><p>${done ? `${done} von ${all} Lektionen geschafft` : 'Von null bis zur Klausur'}</p><h2>${next ? esc(next[1]) : 'Alle Kapitel geschafft'}</h2><p>${next ? esc(next[2]) : 'Jetzt lohnen sich Probeklausuren mit Zufallszahlen.'}</p><a class="main" href="${next ? next[0] : '#/klausur'}">${next ? (done ? 'Weiterlernen' : 'Loslegen') : 'Zur Probeklausur'}</a></section>`),
    !standalone() && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? el('<aside class="box tip"><b>Als App installieren</b><p>In Safari auf <strong>Teilen</strong> tippen, dann <strong>Zum Home-Bildschirm</strong>. Mach das am besten zuerst: Die App auf dem Home-Bildschirm merkt sich ihren eigenen Fortschritt.</p></aside>') : null,
    el('<h2 class="sec">MATLAB von Anfang an</h2>'), KAPITEL.slice(0, 4).map((k) => el(kap(k))), el('<h2 class="sec">Mathe von Anfang an</h2>'), KAPITEL.slice(4).map((k) => el(kap(k))), el(link('#/info', 'Über die App', 'Fortschritt, Darstellung, Datenschutz')));
}
function kapitel(id) {
  const k = KAPITEL.find((x) => x.id === id); if (!k) return lernen(); const t = S.test[id];
  page(k.t, '#/lernen', el(`<p class="lead">${esc(k.sub)}</p>`), k.lessons.map((l, i) => el(link(`#/l/${id}/${i}`, esc(l.t), '', S.done[l.id] ? `<span class="chk">${ic('ok')}</span>` : `<span class="num">${i + 1}</span>`))),
    el(link(`#/t/${id}`, 'Kapiteltest', t ? `Bestes Ergebnis: ${t.best} %${t.best >= 80 ? ', bestanden' : ''}` : `${k.test.length} Fragen, ab 80 % bestanden`, '', 'test')), k.exam ? el(link(`#/a/${k.exam}`, `Klausuraufgabe ${k.exam} üben`, 'Jedes Mal mit neuen Zahlen')) : null);
}
function lektion(id, i) {
  const k = KAPITEL.find((x) => x.id === id), l = k?.lessons[i]; if (!l) return lernen(); const last = i === k.lessons.length - 1;
  const art = el('<article class="lesson"></article>'); art.append(el(`<p class="lead">Kapitel ${KAPITEL.indexOf(k) + 1}, Lektion ${i + 1} von ${k.lessons.length}</p>`), ...l.b.map((b) => block(b, b.id)));
  const b = el(`<button type="button" class="main wide">${last ? 'Fertig, zum Kapiteltest' : 'Fertig, nächste Lektion'}</button>`); b.onclick = () => { S.done[l.id] = 1; save(); location.hash = last ? `#/t/${id}` : `#/l/${id}/${i + 1}`; };
  page(l.t, `#/k/${id}`, art, b);
}
/** Fragen nacheinander, eine pro Bildschirm */
function serie(items, title, back, end) {
  let i = 0, right = 0; const bad = [];
  const show = () => { const [id, x] = items[i]; const next = el(`<button type="button" class="main wide" hidden>${i + 1 < items.length ? 'Nächste Frage' : 'Auswertung'}</button>`); next.onclick = () => { i++; i < items.length ? show() : end(right, items.length, bad); window.scrollTo(0, 0); };
    page(title, back, el(`<div class="prog"><progress max="${items.length}" value="${i}"></progress><span>${i + 1} von ${items.length}</span></div>`), frage(x, id, { once: true, done: (ok) => { ok ? right++ : bad.push(x); next.hidden = false; next.focus({ preventScroll: true }); } }), next); };
  show();
}
function test(id) {
  const k = KAPITEL.find((x) => x.id === id); if (!k) return lernen(); const go = el('<button type="button" class="main wide">Test starten</button>');
  go.onclick = () => serie(mix(k.test.map((x) => [x.id, x])), 'Kapiteltest', `#/k/${id}`, (r, n, bad) => {
    const p = pct(r, n), t = S.test[id] || { best: 0, n: 0 }, ok = p >= 80; S.test[id] = { best: Math.max(t.best, p), last: p, n: t.n + 1 }; save(); const nx = KAPITEL[KAPITEL.indexOf(k) + 1];
    const again = el(`<button type="button" class="${ok ? 'ghost' : 'main'} wide">Test wiederholen</button>`); again.onclick = () => test(id);
    page('Ergebnis', `#/k/${id}`, el(`<section class="hero ${ok ? '' : 'off'}"><p>${esc(k.t)}</p><h2>${r} von ${n} richtig (${p} %)</h2><p>${ok ? 'Bestanden. Du kannst mit dem nächsten Kapitel weitermachen.' : 'Ab 80 % ist der Test bestanden. Schau dir die Punkte unten noch einmal an.'}</p>${ok ? `<a class="main" href="${nx ? `#/k/${nx.id}` : '#/klausur'}">${nx ? `Weiter: ${esc(nx.t)}` : 'Zur Probeklausur'}</a>` : ''}</section>`), bad.length ? el(`<section class="card"><h3>Das solltest du noch üben</h3><ul>${bad.map((x) => `<li>${fmt(x.q)}</li>`).join('')}</ul><p>Diese Fragen liegen jetzt unter „Üben“, „Wiederholen“.</p></section>`) : null, again);
  });
  page('Kapiteltest', `#/k/${id}`, el(`<section class="card"><h3>${esc(k.t)}</h3><p>${k.test.length} Fragen ohne Zeitlimit. Bestanden ab 80 %.</p><p>Bei Code-Aufgaben hast du zwei Versuche, falls du dich vertippst. Sonst zählt die erste Antwort.</p></section>`), go);
}
function ueben() {
  const w = Object.keys(S.wrong).length;
  page('Üben', null, el(link('#/wh', 'Wiederholen', w ? `${w} ${w === 1 ? 'Frage wartet' : 'Fragen warten'} auf dich` : 'Hier landen Fragen, die du falsch hattest', '', w ? 'test' : '')), el(link('#/drill', 'Befehle auswendig lernen', '10 zufällige Zeilen zum Selberschreiben')), el(link('#/konsole', 'Übungskonsole', 'Befehle direkt hier ausprobieren')), el('<h2 class="sec">Klausuraufgaben mit Zufallszahlen</h2>'),
    ['Summe von Zahlen', 'Eigenschaften von Funktionen', 'Komplexe Zahlen', 'Vektorprodukte', 'Leontief-Modell', 'Volkswirtschaft mit 2 Sektoren'].map((t, i) => el(link(`#/a/${i + 1}`, `${i + 1}. ${t}`, '15 Punkte, ohne Zeitlimit'))));
}
function wiederholen() {
  const ids = Object.keys(S.wrong); if (!ids.length) return page('Wiederholen', '#/ueben', el('<section class="card"><h3>Nichts offen</h3><p>Wenn du in einer Lektion oder einem Test eine Frage falsch hast, erscheint sie hier. Nach zwei richtigen Antworten verschwindet sie wieder.</p></section>'), el('<a class="main wide" href="#/lernen">Zu den Kapiteln</a>'));
  serie(mix(ids).slice(0, 10).map((id) => [id, MAP.get(id)]), 'Wiederholen', '#/ueben', (r, n) => page('Wiederholen', '#/ueben', el(`<section class="hero"><p>Runde beendet</p><h2>${r} von ${n} richtig</h2><p>${Object.keys(S.wrong).length ? `Noch ${Object.keys(S.wrong).length} offen. Jede Frage verschwindet nach zwei richtigen Antworten.` : 'Alles wiederholt.'}</p></section>`), el('<a class="main wide" href="#/ueben">Fertig</a>')));
}
function drill() {
  const alle = KAPITEL.flatMap((k) => [...k.lessons.flatMap((l) => l.b), ...k.test]).filter((x) => x.k === 'code');
  serie(mix(alle).slice(0, 10).map((x) => [x.id, x]), 'Befehle auswendig lernen', '#/ueben', (r, n) => { const b = el('<button type="button" class="main wide">Nächste 10</button>'); b.onclick = drill; page('Befehle auswendig lernen', '#/ueben', el(`<section class="hero"><p>Runde beendet</p><h2>${r} von ${n} richtig</h2><p>Falsche Zeilen findest du unter „Wiederholen“.</p></section>`), b); });
}
const BSP = [['Summe', "N = 5;\nn = (1:N)';\nan = n.^2\nSn = cumsum(an)"], ['Schleife', 's = 0;\nfor k = 1:4\n    s = s + k\nend'], ['Vektoren', 'a = [2; -1; 0];\nb = [1; 0; 3];\ndot(a,b)\ncross(a,b)\nnorm(a)'], ['Gleichungssystem', 'A = [1 2; 3 -1];\nb = [5; 1];\nx = A\\b'], ['Komplex', 'z = 3-4i;\nabs(z)\nangle(z)*180/pi']];
function konsole() {
  const n = el(`<section><p class="lead">Ein kleiner Nachbau für Zahlen, Listen, Matrizen, if und for. Buchstaben-Rechnen mit «syms» und Diagramme gibt es nur im echten MATLAB.</p><div class="chips">${BSP.map((b, i) => `<button type="button" data-b="${i}">${b[0]}</button>`).join('')}</div><textarea class="cin big" rows="6" aria-label="Code" placeholder="2 + 3*4" ${ATT}></textarea><div class="row"><button type="button" class="main">Ausführen</button><button type="button" class="ghost cp">Kopieren</button><button type="button" class="ghost lz">Leeren</button></div><div class="aus konsole" aria-live="polite"></div></section>`);
  $('.lead', n).innerHTML = fmt($('.lead', n).textContent); const t = $('textarea', n), o = $('.konsole', n); t.value = S.code; t.oninput = () => { S.code = t.value; save(); };
  const run = () => { o.innerHTML = rechne(t.value); };
  $('.main', n).onclick = run; $('.cp', n).onclick = () => copy(t.value); $('.lz', n).onclick = () => { t.value = ''; S.code = ''; save(); o.textContent = ''; t.focus(); grow(t); }; $('.chips', n).onclick = (e) => { const b = e.target.dataset.b; if (b) { t.value = BSP[b][1]; S.code = t.value; save(); grow(t); run(); } };
  t.onkeydown = (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); };
  page('Übungskonsole', '#/ueben', n); grow(t);
}

/* ---------- Klausur ---------- */
const stellung = (a) => a.q.map((x) => block(x));
/** Eine Aufgabe zum Ausfüllen. ans = { i: Text } */
function aufgabe(a, ans, onInput, res, lernen) {
  const { html, gaps } = luecken(a.tpl, (i) => ans[i]), c = el(`<pre class="code fill">${html}</pre>`), ins = $$('.gap', c);
  ins.forEach((i, k) => { i.oninput = () => onInput(k, i.value); i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ins[k + 1]?.focus(); } }; });
  const n = el('<section class="exam"></section>'), cp = el('<div class="tools"><button type="button">Vorlage für MATLAB kopieren</button></div>'); $('button', cp).onclick = () => copy(res ? loesung(a.tpl) : vorlage(a.tpl)); if (res) $('button', cp).textContent = 'Musterlösung kopieren';
  const t = el('<div class="tafel"></div>'); t.append(c, cp); n.append(...stellung(a), t);
  if (!res) { const pr = el('<div class="row"><button type="button" class="ghost">Schreibweise prüfen</button></div>'), f = el('<div class="fb" aria-live="polite"></div>'); $('button', pr).onclick = () => { const b = syntax(gaps, ans); f.className = `fb ${b.length ? 'bad' : 'good'}`; f.innerHTML = `${ic(b.length ? 'no' : 'ok')}<div>${b.length ? b.slice(0, 4).map(([i, m]) => `<p>Lücke ${i + 1}: ${esc(m)}</p>`).join('') : 'Alles ist richtig geschrieben. Ob auch das Ergebnis stimmt, siehst du beim Auswerten.'}</div>`; }; if (lernen) helfer(c, gaps, a.typ); n.append(pr, f); }
  else { const b = syntax(gaps, ans); if (b.length) n.append(el(`<aside class="box warn"><b>Achtung</b><p>${b.length === 1 ? 'Eine Lücke ist' : `${b.length} Lücken sind`} leer oder falsch geschrieben (Nummer ${b.map(([i]) => i + 1).join(', ')}). In der echten Klausur läuft das Skript dann nicht und die ganze Aufgabe kann 0 Punkte geben.</p></aside>`)); }
  if (res) { ins.forEach((i, k) => { i.disabled = true; i.classList.add(res[k].ok ? 'good' : 'bad'); }); const f = gaps.filter((g, k) => !res[k].ok); n.append(f.length ? el(`<section class="card"><h3>Hier gingen Punkte verloren</h3><ol class="fehler">${f.map((g) => `<li value="${g.i + 1}"><p>Lücke ${g.i + 1} (${g.pts} P.): ${esc(res[g.i].msg)}</p><pre class="mini">${esc(g.lhs ? `${g.lhs} = ${g.ref}` : g.ref)}</pre></li>`).join('')}</ol></section>`) : el('<aside class="box tip"><b>Volle Punktzahl</b><p>Alle Lücken sind richtig.</p></aside>')); }
  return n;
}
/** Lücken, die leer sind oder die MATLAB nicht lesen kann */
const syntax = (gaps, ans) => gaps.flatMap((g, i) => { const v = (ans[i] || '').trim(); if (!v) return [[i, 'Hier steht noch nichts.']]; try { parse(g.lhs && !/^[A-Za-z]\w*(\([^=]*\))?\s*=(?!=)/.test(v) ? `${g.lhs} = ${v}` : v); return []; } catch (e) { return [[i, e.message]]; } });
const werte = (a, ans) => { const { gaps } = teile(a.tpl), res = gaps.map((g, i) => pruefLuecke(g, ans[i] || '')); return { res, pts: gaps.reduce((s, g, i) => s + (res[i].ok ? g.pts : 0), 0), max: gaps.reduce((s, g) => s + g.pts, 0) }; };
function einzel(typ) {
  if (!(typ >= 1 && typ <= 6)) return ueben(); const a = zufall(typ, rng(Math.floor(Math.random() * 2 ** 31))), ans = {};
  const nb = () => { const b = el('<button type="button" class="ghost wide">Neue Zahlen</button>'); b.onclick = () => { einzel(typ); window.scrollTo(0, 0); }; return b; };
  const go = el('<button type="button" class="main wide">Auswerten</button>'); go.onclick = () => { const w = werte(a, ans); page(a.t, '#/ueben', el(`<section class="hero ${w.pts / w.max >= 0.8 ? '' : 'off'}"><p>Aufgabe ${typ}</p><h2>${w.pts} von ${w.max} Punkten</h2></section>`), aufgabe(a, ans, () => {}, w.res), nb()); window.scrollTo(0, 0); };
  page(a.t, '#/ueben', aufgabe(a, ans, (i, v) => { ans[i] = v; }, null, true), go, nb());
}
function klausurStart() {
  const wahl = el(`<section class="card"><h3>Bearbeitungszeit</h3><div class="seg">${[60, 90, 120, 0].map((m) => `<button type="button" data-m="${m}" aria-pressed="${S.mins === m}">${m ? `${m} min` : 'Ohne'}</button>`).join('')}</div><p>90 Minuten sind unser Vorschlag. Wie lange deine echte Klausur dauert, steht in der Ankündigung deiner Hochschule.</p></section>`);
  wahl.onclick = (e) => { const m = e.target.dataset.m; if (m === undefined) return; S.mins = +m; save(); $$('button', wahl).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === S.mins))); };
  const start = (seed, v2, name) => { if (S.ex && !S.ex.fertig && !confirm('Du hast noch eine angefangene Klausur. Neu beginnen und die alte verwerfen?')) return; S.ex = { seed, v2, name, mins: S.mins, t0: Date.now(), a: {}, cur: 0, fertig: 0 }; save(); location.hash = '#/pruefung'; };
  const opt = (t, s, fn) => { const b = el(`<button type="button" class="card link"><div><h3>${t}</h3><p>${s}</p></div>${ic('go')}</button>`); b.onclick = fn; return b; };
  page('Klausur', null, el(link('#/regeln', 'Ablauf der Prüfung', 'Lies das einmal, bevor du übst')), S.ex && !S.ex.fertig ? el(link('#/pruefung', 'Weiter schreiben', `${esc(S.ex.name)}, angefangen`, '', 'test')) : null, el('<p class="lead">Sechs Aufgaben mit je 15 Punkten, aufgebaut wie die echte Klausur: Vorlage mit Kommentaren, du füllst die Lücken.</p>'), wahl,
    FEST.map((f) => opt(`Probeklausur ${f.id}`, `Aufgabe 2: ${['Bruch mit Polstellen', 'Kurvendiskussion', 'Tangens und Umkehrfunktion'][f.v2]}`, () => start(f.seed, f.v2, `Probeklausur ${f.id}`))), opt('Zufallsklausur', 'Jedes Mal neue Zahlen', () => start(Math.floor(Math.random() * 2 ** 31), null, 'Zufallsklausur')),
    S.exams.length ? el(`<section class="card"><h3>Deine Ergebnisse</h3><table>${S.exams.slice(-8).reverse().map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(new Date(x.d).toLocaleDateString('de-DE'))}</td><td>${x.pts} / ${x.max}</td></tr>`).join('')}</table></section>`) : null);
}
function pruefung() {
  const E = S.ex; if (!E) return klausurStart(); const K = klausur(E.seed, E.v2 ?? undefined); const erg = E.fertig ? K.map((a, i) => werte(a, E.a[i] || {})) : null; let timer;
  const kopf = el(`<div class="exhead"><nav class="tabs6" aria-label="Aufgaben">${K.map((_, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('')}</nav><span class="uhr" role="timer"></span></div>`), platz = el('<div></div>');
  const uhr = () => { const u = $('.uhr', kopf); if (!E.mins || E.fertig) { u.textContent = E.fertig ? 'Ausgewertet' : ''; return; } const r = Math.round((E.t0 + E.mins * 60000 - Date.now()) / 1000), a = Math.abs(r); u.textContent = `${r < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; u.classList.toggle('late', r < 0); if (r <= 0 && !E.warn) { E.warn = 1; save(); toast('Die Zeit ist um. Du kannst trotzdem weiterschreiben.'); } };
  const fuell = () => $$('.tabs6 button', kopf).forEach((b, i) => { const g = teile(K[i].tpl).gaps.length, d = Object.values(E.a[i] || {}).filter((v) => v.trim()).length; b.className = erg ? (erg[i].pts === erg[i].max ? 'good' : erg[i].pts / erg[i].max >= 0.5 ? 'mid' : 'bad') : d === g ? 'full' : d ? 'part' : ''; b.setAttribute('aria-current', String(i === E.cur)); b.setAttribute('aria-label', `Aufgabe ${i + 1}, ${erg ? `${erg[i].pts} von ${erg[i].max} Punkten` : `${d} von ${g} Lücken gefüllt`}`); });
  const abgabe = () => { const offen = K.reduce((s, a, i) => s + teile(a.tpl).gaps.filter((g) => !(E.a[i]?.[g.i] || '').trim()).length, 0); if (!confirm(offen ? `Noch ${offen} Lücken sind leer. Trotzdem abgeben?` : 'Klausur jetzt abgeben?')) return; E.fertig = Date.now(); const w = K.map((a, i) => werte(a, E.a[i] || {})); S.exams.push({ name: E.name, d: E.fertig, pts: w.reduce((s, x) => s + x.pts, 0), max: 90 }); S.exams = S.exams.slice(-30); E.cur = 0; save(); clearInterval(timer); pruefung(); window.scrollTo(0, 0); };
  const zeig = () => { const a = K[E.cur], w = erg?.[E.cur], nx = el(`<button type="button" class="${E.cur < 5 || erg ? 'main' : 'ghost'} wide">${E.cur < 5 ? 'Nächste Aufgabe' : 'Zurück zu Aufgabe 1'}</button>`); nx.onclick = () => { E.cur = (E.cur + 1) % 6; save(); zeig(); window.scrollTo(0, 0); }; const ab = erg ? null : el(`<button type="button" class="${E.cur === 5 ? 'main' : 'ghost'} wide">Klausur abgeben</button>`); if (ab) ab.onclick = abgabe;
    platz.replaceChildren(...[el(`<h2 class="sec">Aufgabe ${E.cur + 1}: ${esc(a.t)}${w ? ` (${w.pts} von ${w.max})` : ''}</h2>`), aufgabe(a, E.a[E.cur] || {}, (i, v) => { (E.a[E.cur] ||= {})[i] = v; save(); fuell(); }, w?.res), nx, ab].filter(Boolean)); fuell(); };
  $('.tabs6', kopf).onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) { E.cur = +i; save(); zeig(); window.scrollTo(0, 0); } };
  const sum = erg ? erg.reduce((s, x) => s + x.pts, 0) : 0, weak = erg ? K.map((a, i) => [a, erg[i], i]).filter(([, w]) => w.pts / w.max < 0.8) : [];
  page(E.name, '#/klausur', erg ? el(`<section class="hero ${sum >= 72 ? '' : 'off'}"><p>Dein Ergebnis</p><h2>${sum} von 90 Punkten (${pct(sum, 90)} %)</h2><p>${weak.length ? `Am meisten bringt dir jetzt: ${weak.map(([a, , i]) => `Aufgabe ${i + 1} (${esc(a.t)})`).slice(0, 3).join(', ')}.` : 'Sehr stark in allen Aufgaben.'}</p></section>`) : null, kopf, platz);
  zeig(); uhr(); if (!E.fertig && E.mins) { timer = setInterval(uhr, 1000); leave = () => clearInterval(timer); }
}

/* ---------- Nachschlagen ---------- */
const nach = () => page('Nachschlagen', null, el(link('#/regeln', 'Ablauf der Prüfung', 'Regeln, Technik und was vorher erledigt sein muss')), el(link('#/blaetter', 'Übungsblätter', 'Welches Blatt gehört zu welcher Lektion?')), el(link('#/befehle', 'Befehle', 'Alles, was du in MATLAB brauchst, mit Suche')), el(link('#/namen', 'Abkürzungen', 'Was heißt zpr0, aAglb1 oder iVa?')), el(link('#/muster', 'Muster der 6 Aufgaben', 'Je eine komplette Lösung zum Einprägen')), el(link('#/fehler', 'Fehlermeldungen', 'Was MATLAB dir sagen will')), el(link('#/check', 'Klausur-Checkliste', 'Vorgehen am Prüfungstag')));
const ORT = {}; KAPITEL.forEach((k) => k.lessons.forEach((l, i) => l.b.forEach((b) => { if (b.k === 'erk') ORT[b.name] ??= `#/l/${k.id}/${i}`; })));
function befehle() {
  const n = el(`<section><input class="nin such" type="search" placeholder="Suchen, zum Beispiel Ableitung" aria-label="Befehl suchen" ${ATT}><div class="liste"></div></section>`), li = $('.liste', n);
  const zeig = (q) => { const f = q.trim().toLowerCase(), g = BEFEHLE.map(([t, l]) => [t, l.filter((x) => !f || `${t} ${x.join(' ')}`.toLowerCase().includes(f))]).filter(([, l]) => l.length); li.innerHTML = g.length ? g.map(([t, l]) => `<h2 class="sec">${t}</h2>${l.map(([a, b, c]) => `<div class="card bef"><h3><code>${esc(a)}</code></h3><p>${esc(b)}</p><pre class="mini">${esc(c)}</pre>${ORT[a] ? `<a href="${ORT[a]}">Stück für Stück erklärt</a>` : ''}</div>`).join('')}`).join('') : '<p class="lead">Nichts gefunden. Probiere ein anderes Wort, zum Beispiel „Wurzel“.</p>'; };
  $('input', n).oninput = (e) => zeig(e.target.value); zeig(''); page('Befehle', '#/nach', n);
}
const namen = () => page('Abkürzungen', '#/nach', el('<p class="lead">Diese Namen stehen fest in den Klausurvorlagen. Schreibe sie genau so.</p>'), NAMEN.map(([t, l]) => el(`<section class="card"><h3>${t}</h3><dl>${l.map(([a, b]) => `<dt><code>${esc(a)}</code></dt><dd>${esc(b)}</dd>`).join('')}</dl></section>`)));
function muster() { const K = klausur(FEST[0].seed, 0), K2 = klausur(FEST[1].seed, 1), l = [...K.slice(0, 2), K2[1], ...K.slice(2)]; page('Muster der 6 Aufgaben', '#/nach', el('<p class="lead">In der Klausur ändern sich fast nur die Zahlen. Deck den Code ab und sag dir jede Zeile vor.</p>'), l.map((a, i) => { const d = el(`<details class="card"><summary>Aufgabe ${a.typ}: ${esc(a.t)}${a.typ === 2 ? (i === 1 ? ' (Bruch)' : ' (Kurve)') : ''}</summary></details>`); d.append(...stellung(a), el(`<div class="tafel"><pre class="code">${kommentar(loesung(a.tpl))}</pre><div class="tools"><button type="button">Kopieren</button></div></div>`)); $('.tools button', d).onclick = () => copy(loesung(a.tpl)); return d; })); }
const fehler = () => page('Fehlermeldungen', '#/nach', FEHLER.map(([a, b]) => el(`<section class="card"><h3>${esc(a)}</h3><p>${fmt(b)}</p></section>`)));
const blaetter = () => page('Übungsblätter', '#/nach', el('<p class="lead">Lies zuerst die Lektion, rechne dann das Blatt in MATLAB nach.</p>'), BLAETTER.map(([nr, t, l, w]) => el(`<section class="card"><h3>${esc(nr)}: ${esc(t)}</h3><ul>${w.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul><div class="chips">${l.map((id) => { const k = KAPITEL.find((q) => q.lessons.some((y) => y.id === id)), i = k.lessons.findIndex((y) => y.id === id); return `<a class="ghost" href="#/l/${k.id}/${i}">${esc(k.lessons[i].t)}</a>`; }).join('')}</div></section>`)));
const regeln = () => page('Ablauf der Prüfung', '#/nach', PRUEFUNG.map(([t, l]) => el(`<section class="card"><h3>${esc(t)}</h3><ul>${l.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></section>`)));
const checkl = () => page('Klausur-Checkliste', '#/nach', CHECK.map(([t, l]) => el(`<section class="card"><h3>${t}</h3><ul>${l.map((x) => `<li>${fmt(x)}</li>`).join('')}</ul></section>`)));
function info() {
  const d = el(`<section class="card"><h3>Darstellung</h3><div class="seg">${[['auto', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="${S.theme === k}">${t}</button>`).join('')}</div></section>`); d.onclick = (e) => { const t = e.target.dataset.t; if (!t) return; S.theme = t; save(); theme(); $$('button', d).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === t))); };
  const r = el('<section class="card"><h3>Fortschritt</h3><p>Alles bleibt nur auf diesem Gerät. Die App sendet keine Daten, hat keine Werbung und braucht kein Konto.</p><button type="button" class="ghost">Fortschritt löschen</button></section>'); $('button', r).onclick = () => { if (confirm('Wirklich alle Lektionen, Tests und Ergebnisse löschen? Das lässt sich nicht rückgängig machen.')) { S = { ...structuredClone(LEER), theme: S.theme }; save(); toast('Fortschritt gelöscht.'); } };
  page('Über die App', '#/lernen', d, r, el('<section class="card"><h3>Installieren</h3><p>In Safari: <strong>Teilen</strong>, dann <strong>Zum Home-Bildschirm</strong>. Auf dem Mac: <strong>Ablage</strong>, dann <strong>Zum Dock hinzufügen</strong>. Danach läuft die App auch ohne Internet.</p></section>'), el('<section class="card"><h3>Was die App kann und was nicht</h3><p>Die gezeigten MATLAB-Ausgaben stammen aus dem echten Programm. Deine Eingaben prüft ein eigener kleiner Rechner. Er erkennt viele richtige Schreibweisen, aber nicht jede denkbare. Schreibe die Aufgaben deshalb zusätzlich im echten MATLAB.</p><p>Aufgaben und Zahlen sind selbst erstellt. Ein unabhängiges Lernprojekt, nicht verbunden mit MathWorks oder einer Hochschule. MATLAB ist eine Marke von The MathWorks, Inc. Alle Angaben ohne Gewähr.</p></section>'));
}

/* ---------- Navigation ---------- */
const R = { lernen, k: kapitel, l: (a, b) => lektion(a, +b), t: test, ueben, wh: wiederholen, konsole, drill, blaetter, regeln, a: (t) => einzel(+t), klausur: klausurStart, pruefung, nach, befehle, namen, muster, fehler, check: checkl, info };
const TAB = { k: 'lernen', l: 'lernen', t: 'lernen', info: 'lernen', wh: 'ueben', konsole: 'ueben', drill: 'ueben', blaetter: 'nach', regeln: 'nach', a: 'ueben', pruefung: 'klausur', befehle: 'nach', namen: 'nach', muster: 'nach', fehler: 'nach', check: 'nach' };
function route() { leave?.(); leave = null; const [r = 'lernen', ...a] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); const f = Object.hasOwn(R, r) ? r : 'lernen'; R[f](...a); const t = TAB[f] || f; $$('#nav a').forEach((x) => (x.dataset.t === t ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'))); window.scrollTo(0, 0); }
$('#nav').innerHTML = [['lernen', 'Lernen'], ['ueben', 'Üben'], ['klausur', 'Klausur'], ['nach', 'Nachschlagen']].map(([k, t]) => `<a href="#/${k}" data-t="${k}">${ic(k)}<span>${t}</span></a>`).join('');
backB.innerHTML = ic('back'); theme(); window.addEventListener('hashchange', route); route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
