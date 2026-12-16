// Moves the 3D cup with the scroll (homepage) or the slider (headphone page), and keeps the labels on the parts.
import { makeCup } from './cup.js';
import { waves } from './waves.js';
const $ = (q) => sec.querySelector(q), sec = document.querySelector('.cup'), root = document.documentElement, story = sec.classList.contains('story');
const parts = JSON.parse(document.getElementById('parts-data').textContent), canvas = $('canvas.model'), say = $('.say'), beats = [...sec.querySelectorAll('[data-beat]')], range = $('#p');
const labels = parts.map((p) => { const b = $(`[data-k=${p.id}]`); return { p, b, li: b.parentElement }; });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, narrow = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');
// Where the camera is at each point of the scroll. at: 0 is the top of the section, 1 the end.
const WIDE = [
  [0, { apart: 0, clearA: 0, clearB: 0, zoom: 1.72, az: -50, el: 13, look: 0, shiftX: 0.27, shiftY: 0.045 }], [0.06, { apart: 0, clearA: 0, clearB: 0, zoom: 1.72, az: -50, el: 13, look: 0, shiftX: 0.27, shiftY: 0.045 }],
  [0.26, { apart: 1, clearA: 0, clearB: 0, zoom: 0.9, az: -33, el: 14, look: 3, shiftX: 0, shiftY: -0.02 }], [0.4, { apart: 1, clearA: 0, clearB: 0, zoom: 0.9, az: -30, el: 14, look: 3, shiftX: 0, shiftY: -0.02 }],
  [0.52, { apart: 1, clearA: 250, clearB: 0, zoom: 2.9, az: -38, el: 10, look: -4, shiftX: 0.2, shiftY: 0 }], [0.62, { apart: 1, clearA: 250, clearB: 0, zoom: 3.05, az: -30, el: 8, look: -2, shiftX: 0.2, shiftY: 0 }],
  [0.72, { apart: 1, clearA: 250, clearB: 250, zoom: 2.35, az: -14, el: 12, look: 88, shiftX: 0.2, shiftY: 0 }], [0.8, { apart: 1, clearA: 250, clearB: 250, zoom: 2.5, az: -24, el: 14, look: 84, shiftX: 0.2, shiftY: 0 }],
  [0.92, { apart: 0, clearA: 0, clearB: 0, zoom: 1.8, az: -50, el: 13, look: 0, shiftX: 0.23, shiftY: 0 }], [1, { apart: 0, clearA: 0, clearB: 0, zoom: 1.8, az: -46, el: 13, look: 0, shiftX: 0.23, shiftY: 0 }],
];
const TALL = [
  [0, { apart: 0, clearA: 0, clearB: 0, zoom: 2.5, az: -48, el: 13, look: 0, shiftX: 0.02, shiftY: 0.17, roll: 0, clearC: 0, clearD: 0 }], [0.06, { apart: 0, clearA: 0, clearB: 0, zoom: 2.5, az: -48, el: 13, look: 0, shiftX: 0.02, shiftY: 0.17, roll: 0, clearC: 0, clearD: 0 }],
  [0.26, { apart: 1, clearA: 0, clearB: 0, zoom: 0.9, az: -14, el: 28, look: 8, shiftX: -0.22, shiftY: -0.035, roll: 1, clearC: 0, clearD: 0 }], [0.4, { apart: 1, clearA: 0, clearB: 0, zoom: 0.9, az: -10, el: 28, look: 8, shiftX: -0.22, shiftY: -0.035, roll: 1, clearC: 0, clearD: 0 }],
  [0.52, { apart: 1, clearA: 250, clearB: 0, zoom: 2.3, az: -16, el: 30, look: 4, shiftX: 0, shiftY: -0.19, roll: 1, clearC: 300, clearD: 300 }], [0.62, { apart: 1, clearA: 250, clearB: 0, zoom: 2.4, az: -8, el: 27, look: 4, shiftX: 0, shiftY: -0.19, roll: 1, clearC: 300, clearD: 300 }],
  [0.72, { apart: 1, clearA: 250, clearB: 250, zoom: 2, az: -10, el: 34, look: 78, shiftX: 0, shiftY: -0.19, roll: 1, clearC: 0, clearD: 300 }], [0.8, { apart: 1, clearA: 250, clearB: 250, zoom: 2.1, az: -16, el: 36, look: 78, shiftX: 0, shiftY: -0.19, roll: 1, clearC: 0, clearD: 300 }],
  [0.92, { apart: 0, clearA: 0, clearB: 0, zoom: 2.4, az: -48, el: 13, look: 0, shiftX: 0.02, shiftY: -0.14, roll: 0, clearC: 0, clearD: 0 }], [1, { apart: 0, clearA: 0, clearB: 0, zoom: 2.4, az: -44, el: 13, look: 0, shiftX: 0.02, shiftY: -0.14, roll: 0, clearC: 0, clearD: 0 }],
];
const SHOW = [[-1, 0.09], [0.24, 0.43], [0.49, 0.64], [0.69, 0.82], [0.9, 2]];
const ease = (t) => t * t * (3 - 2 * t);
function at(K, p) {
  let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const [a, A] = K[i], [b, B] = K[i + 1], t = ease(Math.min(1, Math.max(0, (p - a) / (b - a)))), o = { roll: 0 };
  for (const k in A) o[k] = A[k] + (B[k] - A[k]) * t; return o;
}
let cup, want = 0, pos = 0, spin = 0, spinTo = 0, last = '', picked = null, live = false, raf = 0, popping = 0;
const back = () => $('[name=b]:checked').value, word = (p) => (back() === 'closed' && p.closed) || p;
const names = () => labels.forEach(({ p, b }) => (b.textContent = word(p).name));
function pick(id) {
  picked = picked === id ? null : id; labels.forEach(({ p, b }) => b.setAttribute('aria-pressed', p.id === picked)); tell();
}
function tell() {
  const p = parts.find((q) => q.id === picked); if (!p) { say.textContent = 'Pick a part to see what it does.'; return; }
  const b = document.createElement('b'); b.textContent = word(p).name + '. '; say.replaceChildren(b, word(p).line);
}
const still = story && calm;   // reduced motion: no pinning, the cup simply lies apart
function measure() {
  if (story && !still) { const r = sec.getBoundingClientRect(); want = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); }
  else want = range ? range.value / 100 : 1;
}
function frame() {
  raf = 0; measure();
  const d = want - pos; pos = calm || Math.abs(d) < 0.0004 ? want : pos + d * 0.14; spin += (spinTo - spin) * 0.16; if (Math.abs(spinTo - spin) < 0.02) spin = spinTo;
  const K = narrow.matches ? TALL : WIDE; let s;
  if (story && !still) {
    s = at(K, pos);                                         // keep the cup inside screens that are very wide or not very tall
    const r = innerHeight / innerWidth, f = K === WIDE ? Math.min(1, 1.6 * r) : Math.min(1, r / 2.16); if (s.zoom > 1) s.zoom = Math.max(1, s.zoom * (f + (1 - f) * s.roll));
  }
  else { const o = narrow.matches ? { roll: 1, el: 30, az: -12, shiftX: -0.22, look: 8 * pos, zoom: 0.8 } : { roll: 0, az: -33, el: 14, look: 3 * pos, shiftX: 0, zoom: 0.94 + (1 - pos) * 0.7 }; s = { ...o, apart: still ? 1 : pos, shiftY: -0.02 }; }
  if (popping) { const t = (performance.now() - popping) / 620; cup.S.pop = t >= 1 ? 0 : Math.sin(Math.PI * t) * 70; if (t >= 0.5) cup.back(back()); if (t >= 1) popping = 0; }
  Object.assign(cup.S, s, { theme: root.dataset.theme || 'dark' }); cup.S.az += spin;
  const key = JSON.stringify(cup.S) + canvas.clientWidth + 'x' + canvas.clientHeight + back();
  if (key !== last) { last = key; cup.draw(); place(); }
  if (live && (pos !== want || spin !== spinTo || popping)) kick();
}
function place() {
  if (still) $('.labels').style.top = canvas.offsetTop + 'px';
  const apart = cup.S.apart > 0.94 && (!story || still || (pos > 0.22 && pos < 0.43)); sec.classList.toggle('apart', apart);
  if (apart) {
    const tall = cup.S.roll > 0.5; let prev = -99;
    for (const { p, b, li } of labels) {
      let [x, y] = cup.point(p.id, tall ? 0 : p.up ? 1 : -1);
      if (tall) { x = canvas.clientWidth * (canvas.clientWidth < 361 ? 0.575 : 0.6); y = Math.max(y, prev + 34); prev = y; } else if (p.lift) { const l = Math.max(60, canvas.clientWidth * 0.062); li.style.setProperty('--lift', l - 4 + 'px'); y -= l + 38; } else y += p.up ? -38 : 12;
      li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${tall ? '0,-50%' : '-50%,0'})`;
    }
  }
  if (story && !still) beats.forEach((b) => { const [a, z] = SHOW[b.dataset.beat]; const on = pos > a && pos < z; b.classList.toggle('on', on); b.inert = !on; });
}
const kick = () => { if (!raf && cup) raf = requestAnimationFrame(frame); };
async function start() {
  const P = window.WLP || {};                               // the private preview carries its files inside the page
  cup = await makeCup(canvas, { base: '/home/', glb: P.glb, walnut: P.walnut });
  if (/back=closed/.test(location.hash)) $('[value=closed]').checked = true;
  cup.back(back()); names(); measure(); pos = want; live = true; sec.classList.add('ready');
  new IntersectionObserver(([e]) => { live = e.isIntersecting; kick(); }).observe(sec);
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('wl-theme', kick); range?.addEventListener('input', () => { range.setAttribute('aria-valuetext', range.value > 94 ? 'Apart' : range.value < 5 ? 'Together' : 'Partly apart'); kick(); });
  labels.forEach(({ p, b }) => (b.onclick = () => pick(p.id)));
  sec.querySelectorAll('[name=b]').forEach((i) => (i.onchange = () => { names(); tell(); if (calm) cup.back(back()); else popping = performance.now(); kick(); }));
  // Drag to look around it. Vertical swipes still scroll the page.
  let down = null;
  canvas.onpointerdown = (e) => { down = { x: e.clientX, s: spinTo, moved: false }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 4) down.moved = true; spinTo = Math.max(-38, Math.min(62, down.s - dx * 0.16)); kick(); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { if (down && !down.moved && e.type === 'pointerup' && sec.classList.contains('apart')) { const r = canvas.getBoundingClientRect(), id = cup.hit(e.clientX - r.left, e.clientY - r.top); if (id) pick(id); } if (story) spinTo = 0; down = null; kick(); };
  frame();
}
if (story) { const w = waves($('.waves'), () => { measure(); return still ? 0.22 : Math.max(0, 1 - want / 0.13); }); addEventListener('scroll', w, { passive: true }); addEventListener('wl-theme', w); }
start().catch((e) => { console.warn('3D cup unavailable:', e.message); sec.classList.add('no3d'); });
