// Bilder als SVG: Stem-Plot, Funktionsgraph, Pfeile, Pfeilbild (Leontief)
const r1 = (x) => Math.round(x * 10) / 10, e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const nice = (span) => { const p = 10 ** Math.floor(Math.log10(span / 5)), q = span / 5 / p; return p * (q > 5 ? 10 : q > 2 ? 5 : q > 1 ? 2 : 1); };
const lab = (v) => String(+v.toFixed(6)).replace('.', ',').replace('-', '−');
function axes(W, H, [x0, x1], [y0, y1], M = 26) {
  const X = (x) => r1(M + ((x - x0) / (x1 - x0)) * (W - 2 * M)), Y = (y) => r1(H - M - ((y - y0) / (y1 - y0)) * (H - 2 * M)); let g = '';
  const ox = Math.min(Math.max(0, x0), x1), oy = Math.min(Math.max(0, y0), y1), dx = nice(x1 - x0), dy = nice(y1 - y0);
  for (let x = Math.ceil(x0 / dx) * dx; x <= x1 + 1e-9; x += dx) { g += `<line class="g" x1="${X(x)}" x2="${X(x)}" y1="${M}" y2="${H - M}"/>`; if (Math.abs(x) > 1e-9) g += `<text class="t" x="${X(x)}" y="${Math.min(Y(oy) + 14, H - 6)}" text-anchor="middle">${lab(x)}</text>`; }
  for (let y = Math.ceil(y0 / dy) * dy; y <= y1 + 1e-9; y += dy) { g += `<line class="g" x1="${M}" x2="${W - M}" y1="${Y(y)}" y2="${Y(y)}"/>`; if (Math.abs(y) > 1e-9) g += `<text class="t" x="${X(ox) - 5}" y="${Y(y) + 4}" text-anchor="end">${lab(y)}</text>`; }
  g += `<line class="ax" x1="${M}" x2="${W - M}" y1="${Y(oy)}" y2="${Y(oy)}"/><line class="ax" x1="${X(ox)}" x2="${X(ox)}" y1="${M}" y2="${H - M}"/>`;
  return { X, Y, g };
}
function arrow(x1, y1, x2, y2, cls, h = 9) { const a = Math.atan2(y2 - y1, x2 - x1), p = (d) => `${r1(x2 - h * Math.cos(a + d))},${r1(y2 - h * Math.sin(a + d))}`; return `<line class="${cls}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2 - h * 0.7 * Math.cos(a))}" y2="${r1(y2 - h * 0.7 * Math.sin(a))}"/><polygon class="${cls} hd" points="${r1(x2)},${r1(y2)} ${p(0.42)} ${p(-0.42)}"/>`; }
function bogen(x0, y0, x1, y1, x2, y2, x3, y3, h = 10) { const a = Math.atan2(y3 - y2, x3 - x2), p = (d) => `${r1(x3 - h * Math.cos(a + d))},${r1(y3 - h * Math.sin(a + d))}`, ex = x3 - h * 0.7 * Math.cos(a), ey = y3 - h * 0.7 * Math.sin(a); return `<path class="ed" d="M${r1(x0)} ${r1(y0)} C${r1(x1)} ${r1(y1)} ${r1(x2)} ${r1(y2)} ${r1(ex)} ${r1(ey)}"/><polygon class="ed hd" points="${r1(x3)},${r1(y3)} ${p(0.42)} ${p(-0.42)}"/>`; }
const wrap = (W, H, s, cap) => `<figure><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(cap || 'Grafik').replace(/"/g, '&quot;')}">${s}</svg>${cap ? `<figcaption>${e(cap)}</figcaption>` : ''}</figure>`;
export function figur(f) {
  if (f.type === 'stem') {
    const xs = f.d.map((p) => p[0]), ys = f.d.map((p) => p[1]), lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), pad = (hi - lo) * 0.08, a = axes(400, 220, [Math.min(0, ...xs), Math.max(...xs) + 0.5], [lo - (lo < 0 ? pad : 0), hi + pad]);
    return wrap(400, 220, a.g + f.d.map(([x, y]) => `<line class="c0" x1="${a.X(x)}" x2="${a.X(x)}" y1="${a.Y(0)}" y2="${a.Y(y)}"/><circle class="c0 dot" cx="${a.X(x)}" cy="${a.Y(y)}" r="4.5"/>`).join(''), f.cap);
  }
  if (f.type === 'fn') {
    const a = axes(400, 260, f.x, f.y); let s = a.g; const [x0, x1] = f.x, [y0, y1] = f.y, m = (y1 - y0) * 0.02;
    (f.v || []).forEach((v) => { s += `<line class="pole" x1="${a.X(v)}" x2="${a.X(v)}" y1="26" y2="234"/>`; });
    f.f.forEach((fn, k) => {
      let d = '', on = false, prev = null;
      for (let i = 0; i <= 600; i++) { const x = x0 + ((x1 - x0) * i) / 600, y = fn(x), ok = Number.isFinite(y) && y >= y0 - m && y <= y1 + m && !(f.v || []).some((v) => prev !== null && prev < v && x >= v); if (ok) d += `${on ? 'L' : 'M'}${a.X(x)} ${a.Y(y)}`; on = ok; prev = x; }
      s += `<path class="c${k} ln" d="${d}"/>`;
    });
    (f.pts || []).forEach(([x, y]) => { s += `<circle class="pt" cx="${a.X(x)}" cy="${a.Y(y)}" r="4.5"/>`; });
    return wrap(400, 260, s, f.cap);
  }
  if (f.type === 'arrows') {
    const a = axes(300, 300, [-f.r, f.r], [-f.r, f.r]); let s = a.g;
    f.a.forEach(([x, y, l], k) => { const c = `c${k % 4}`, n = Math.hypot(x, y) || 1, lx = a.X(x) + (x / n) * 14, ly = a.Y(y) - (y / n) * 14 + 4; s += arrow(a.X(0), a.Y(0), a.X(x), a.Y(y), c) + `<text class="lb ${c}" x="${r1(Math.min(lx, 270))}" y="${r1(ly + (y === 0 ? -10 : 0))}" text-anchor="${lx > 250 ? 'end' : x < -0.01 ? 'end' : x > 0.01 ? 'start' : 'middle'}">${e(l)}</text>`; });
    return wrap(300, 300, s, f.cap);
  }
  if (f.type === 'graph') {
    const bw = 46, bh = 32, N = f.n; let s = '', T = ''; const edge = (x, y, dx, dy) => { const k = Math.min(dx ? (bw / 2 + 3) / Math.abs(dx) : 9e9, dy ? (bh / 2 + 3) / Math.abs(dy) : 9e9); return [x + dx * k, y + dy * k]; };
    const label = (x, y, t) => { const w = 9 * String(t).length + 6; T += `<rect class="lbg" x="${r1(x - w / 2)}" y="${r1(y - 10)}" width="${w}" height="19" rx="5"/><text class="wt" x="${r1(x)}" y="${r1(y + 5)}" text-anchor="middle">${e(t)}</text>`; };
    for (const [i, j, w, bend] of f.e) {
      const [, x1, y1] = N[i], [, x2, y2] = N[j];
      if (i === j) { const u = -1, yb = y1 + u * (bh / 2 + 2); s += bogen(x1 - 10, yb, x1 - 26, yb + u * 40, x1 + 26, yb + u * 40, x1 + 11, yb + u); label(x1, yb + u * 42, w); continue; }
      if (bend) { const d = Math.sign(x2 - x1), q = (x2 - x1) * 0.25, A = y1 + bh / 2 + 2, B = y2 + bh / 2 + 3; s += bogen(x1 + d * 8, A, x1 + q, A + 48, x2 - q, B + 48, x2 - d * 8, B); label((x1 + x2) / 2, (A + B) / 2 + 36, w); continue; }
      const back = f.e.some(([a, b, , c]) => a === j && b === i && !c), o = back ? 7 : 0, nn = Math.hypot(x2 - x1, y2 - y1), ox = (-(y2 - y1) / nn) * o, oy = ((x2 - x1) / nn) * o;
      const [ax, ay] = edge(x1, y1, x2 - x1, y2 - y1), [bx, by] = edge(x2, y2, x1 - x2, y1 - y2); s += arrow(ax + ox, ay + oy, bx + ox, by + oy, 'ed', 9); const q = 0.42; label(ax + (bx - ax) * q + ox * 2, ay + (by - ay) * q + oy * 2, w);
    }
    const nodes = N.map(([t, x, y]) => `<rect class="nd" x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="8"/><text class="nt" x="${x}" y="${y + 5}" text-anchor="middle">${e(t)}</text>`).join('');
    const top = Math.min(...N.map(([, , y], i) => y - (f.e.some((x) => x[0] === i && x[1] === i) ? 78 : 28))), bot = Math.max(...N.map((n) => n[2] + 28), ...f.e.filter((x) => x[3]).map((x) => N[x[0]][2] + 74));
    return `<figure><svg viewBox="0 ${top} 400 ${bot - top}" role="img" aria-label="Pfeilbild: ${f.e.map(([i, j, w]) => `${N[i][0]} nach ${N[j][0]} ${w}`).join('; ')}">${s}${T}${nodes}</svg>${f.cap ? `<figcaption>${e(f.cap)}</figcaption>` : ''}</figure>`;
  }
  throw new Error(`Unbekanntes Bild ${f.type}`);
}
