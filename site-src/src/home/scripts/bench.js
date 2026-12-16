const D = JSON.parse(document.getElementById('curves').textContent), sec = document.querySelector('.bench'), svg = sec.querySelector('svg'), $ = (q) => sec.querySelector(q), btn = [...sec.querySelectorAll('[data-i]')];
const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)').matches, LO = -22, HI = 15;
let W = 0, H = 0, sel = 1, cur = [...D.cans[1].db], raf = 0, hover = null;
const X = (f) => (Math.log(f / 20) / Math.log(1000)) * W, Y = (d) => ((HI - d) / (HI - LO)) * H;
const line = (db) => db.map((d, i) => (i ? 'L' : 'M') + X(D.hz[i]).toFixed(1) + ' ' + Y(d).toFixed(1)).join('');
const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
function size() {
  W = svg.clientWidth; H = svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const g = $('.grid'); g.replaceChildren();
  for (const [f, t] of [[50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1 kHz'], [2000, '2'], [5000, '5'], [10000, '10 kHz']]) { if (W < 600 && ![100, 1000, 10000].includes(f)) continue; g.append(el('line', { x1: X(f), x2: X(f), y1: 0, y2: H - 26 }), el('text', { x: X(f), y: H - 6, 'text-anchor': 'middle' }, t)); }
  for (const d of [-20, -10, 0, 10]) g.append(el('line', { x1: 0, x2: W, y1: Y(d), y2: Y(d), class: d ? '' : 'zero' }), el('text', { x: sec.dataset.pad || 14, y: Y(d) - 7 }, (d > 0 ? '+' : '') + d + (d === 10 ? ' dB' : '')));
  $('.all').replaceChildren(...D.cans.map((c) => el('path', { d: line(c.db) }))); paint();
}
function paint() {
  raf = 0; const to = sel < 0 ? null : D.cans[sel].db; let busy = false;
  if (to) cur = cur.map((v, i) => { const d = to[i] - v; if (Math.abs(d) < 0.02 || calm) return to[i]; busy = true; return v + d * 0.15; });
  $('.now').setAttribute('d', line(cur)); sec.classList.toggle('mine', sel < 0);
  if (hover !== null && to) { const i = hover, x = X(D.hz[i]), y = Y(cur[i]); $('.hair').setAttribute('x1', x); $('.hair').setAttribute('x2', x); $('.hair').setAttribute('y2', H - 26); $('.dot').setAttribute('cx', x); $('.dot').setAttribute('cy', y);
    const f = D.hz[i], r = $('.read'); r.textContent = (f < 1000 ? Math.round(f) + ' Hz' : (f / 1000).toFixed(1) + ' kHz') + '  ' + (to[i] > 0 ? '+' : '') + to[i].toFixed(1) + ' dB'; r.style.transform = `translate(${Math.min(W - 170, Math.max(8, x + 14))}px,${8}px)`; }
  sec.classList.toggle('hov', hover !== null && !!to); if (busy) raf = requestAnimationFrame(paint);
}
const go = () => { if (!raf) raf = requestAnimationFrame(paint); };
btn.forEach((b) => (b.onclick = () => { sel = +b.dataset.i; btn.forEach((q) => q.setAttribute('aria-pressed', q === b)); $('svg').setAttribute('aria-label', sel < 0 ? 'Empty graph. My headphone has not been measured yet.' : `Frequency response of the ${D.cans[sel].brand} ${D.cans[sel].name}`); go(); }));
svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), f = 20 * 1000 ** ((e.clientX - r.left) / W); hover = D.hz.reduce((b, h, i) => (Math.abs(Math.log(h / f)) < Math.abs(Math.log(D.hz[b] / f)) ? i : b), 0); go(); };
svg.onpointerleave = () => { hover = null; go(); };
new ResizeObserver(size).observe(svg);
