// Cable physics from the original patchbay (a verlet rope), now with a plug you can pull out and drag.
const bay = document.querySelector('.bay'), cv = bay.querySelector('canvas'), c = cv.getContext('2d'), plug = bay.querySelector('.plug'), link = document.querySelector('.patched a');
const you = bay.querySelector('.you'), jacks = [...bay.querySelectorAll('button')], N = 32, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, u = 1, p = [], rest = 10, at = jacks[0], end = null, hand = null, seen = false, raf = 0, still = 0;
const mid = (el) => { const a = el.querySelector('i').getBoundingClientRect(), b = cv.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top }; };
function size() {
  const R = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * R; cv.height = H * R; c.setTransform(R, 0, 0, R, 0, 0); u = you.querySelector('i').clientWidth / 84;
  const a = mid(you), b = (end = mid(at)); p = Array.from({ length: N + 1 }, (_, i) => { const f = i / N, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f + Math.sin(f * Math.PI) * 90 * u; return { x, y, px: x, py: y }; }); home(); for (let i = 0; i < 120; i++) step(); kick();
}
const home = () => { plug.style.transform = `translate(${end.x}px,${end.y}px) translate(-50%,-50%)`; };
function step() {
  const a = mid.you || (mid.you = mid(you)), goal = hand || mid(at); end.x += (goal.x - end.x) * (hand ? 0.6 : 0.24); end.y += (goal.y - end.y) * (hand ? 0.6 : 0.24);
  rest = (Math.hypot(end.x - a.x, end.y - a.y) * 1.03 + 100 * u) / N; let move = Math.abs(goal.x - end.x) + Math.abs(goal.y - end.y);
  for (let i = 1; i < N; i++) { const q = p[i], vx = (q.x - q.px) * 0.982, vy = (q.y - q.py) * 0.982; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + 0.6; move += Math.abs(vx) + Math.abs(vy); }
  for (let k = 0; k < 8; k++) { p[0].x = a.x; p[0].y = a.y; p[N].x = end.x; p[N].y = end.y; for (let i = 0; i < N; i++) { const A = p[i], B = p[i + 1], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-4, m = ((d - rest) / d) * 0.5; if (i) { A.x += dx * m; A.y += dy * m; } if (i + 1 < N) { B.x -= dx * m; B.y -= dy * m; } } }
  return move;
}
const path = (o) => { c.beginPath(); c.moveTo(p[0].x + o, p[0].y + o * 1.8); for (let i = 1; i < N; i++) c.quadraticCurveTo(p[i].x + o, p[i].y + o * 1.8, (p[i].x + p[i + 1].x) / 2 + o, (p[i].y + p[i + 1].y) / 2 + o * 1.8); };
function tip(a, b) {
  c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(u, u);
  c.fillStyle = '#0a0b0d'; c.beginPath(); c.arc(0, 0, 23, 0, 7); c.fill(); c.fillStyle = '#c9cdd1'; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -13, 0, 13); g.addColorStop(0, '#50565d'); g.addColorStop(0.35, '#2a2e33'); g.addColorStop(1, '#101214'); c.fillStyle = g; c.beginPath(); c.roundRect(-6, -13, 58, 26, 8); c.fill(); c.fillStyle = '#FF9E2C'; c.fillRect(38, -13, 5, 26); c.restore();
}
function frame() {
  raf = 0; const move = step(); if (hand) home(); else { end && home(); }
  c.clearRect(0, 0, W, H); c.lineCap = 'round'; path(5 * u); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 17 * u; c.stroke(); path(0); c.strokeStyle = '#8f520b'; c.lineWidth = 15 * u; c.stroke(); c.strokeStyle = '#FF9E2C'; c.lineWidth = 11.5 * u; c.stroke(); c.save(); c.translate(-1.5 * u, -2 * u); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2 * u; c.stroke(); c.restore();
  tip(p[0], p[3]); tip(p[N], p[N - 3]); still = move < 0.6 ? still + 1 : 0; if (seen && (still < 20 || hand)) kick();
}
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
function go(j) {
  at = j; jacks.forEach((q) => q.setAttribute('aria-pressed', q === j)); link.textContent = j.dataset.say; link.href = j.dataset.href; still = 0;
  if (calm) { end = mid(j); for (let i = 0; i < 200; i++) step(); } else for (let k = N - 8; k < N; k++) p[k].py = p[k].y + 12; kick();
}
jacks.forEach((j) => (j.onclick = () => go(j)));
const near = (q) => jacks.map((j) => [j, Math.hypot(mid(j).x - q.x, mid(j).y - q.y)]).sort((a, b) => a[1] - b[1])[0];
const where = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
plug.onpointerdown = (e) => { e.preventDefault(); plug.setPointerCapture(e.pointerId); hand = where(e); still = 0; bay.classList.add('pull'); kick(); };
plug.onpointermove = (e) => { if (!hand) return; hand = where(e); const [j, d] = near(hand); jacks.forEach((q) => q.classList.toggle('near', q === j && d < 110 * u + 20)); };
plug.onpointerup = plug.onpointercancel = () => { if (!hand) return; const [j, d] = near(hand); hand = null; bay.classList.remove('pull'); jacks.forEach((q) => q.classList.remove('near')); go(d < 110 * u + 20 ? j : at); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { still = 0; kick(); } }).observe(bay);
new ResizeObserver(() => { mid.you = null; size(); }).observe(bay);
