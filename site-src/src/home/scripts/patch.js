// Cable physics from the original patchbay (a verlet rope), now with a plug you can pull out and drag.
const bay = document.querySelector('.bay'), cv = bay.querySelector('canvas'), c = cv.getContext('2d'), plug = bay.querySelector('.plug'), link = document.querySelector('.patched a');
const you = bay.querySelector('.you'), jacks = [...bay.querySelectorAll('button')], N = 32, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, u = 1, p = [], rest = 10, at = bay.querySelector('[aria-pressed=true]'), end = null, hand = null, seen = false, raf = 0, still = 0;
const mid = (el) => { const a = el.querySelector('i').getBoundingClientRect(), b = cv.getBoundingClientRect(); return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top }; };
function size() {
  const R = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * R; cv.height = H * R; c.setTransform(R, 0, 0, R, 0, 0); u = you.querySelector('i').clientWidth / 46;
  const a = mid(you), b = (end = mid(at)); p = Array.from({ length: N + 1 }, (_, i) => { const f = i / N, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f + Math.sin(f * Math.PI) * 90 * u; return { x, y, px: x, py: y }; }); home(); for (let i = 0; i < 120; i++) step(); kick();
}
const home = () => { plug.style.transform = `translate(${end.x}px,${end.y}px) translate(-50%,-50%)`; };
function step() {
  const a = mid.you || (mid.you = mid(you)), goal = hand || mid(at); end.x += (goal.x - end.x) * (hand ? 0.6 : 0.24); end.y += (goal.y - end.y) * (hand ? 0.6 : 0.24);
  const d = Math.max(60, Math.hypot(end.x - a.x, end.y - a.y)), sag = (W < 761 ? 12 : 84) * u + d * (W < 761 ? 0.03 : 0.085); rest = (d + (2.67 * sag * sag) / d) / N; let move = Math.abs(goal.x - end.x) + Math.abs(goal.y - end.y);
  for (let i = 1; i < N; i++) { const q = p[i], vx = (q.x - q.px) * 0.982, vy = (q.y - q.py) * 0.982; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + (W < 761 ? 0.16 : 0.6); move += Math.abs(vx) + Math.abs(vy); }
  for (let k = 0; k < 8; k++) { p[0].x = a.x; p[0].y = a.y; p[N].x = end.x; p[N].y = end.y; for (let i = 0; i < N; i++) { const A = p[i], B = p[i + 1], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-4, m = ((d - rest) / d) * 0.5; if (i) { A.x += dx * m; A.y += dy * m; } if (i + 1 < N) { B.x -= dx * m; B.y -= dy * m; } } }
  return move;
}
const path = (o) => { c.beginPath(); c.moveTo(p[0].x + o, p[0].y + o * 1.8); for (let i = 1; i < N; i++) c.quadraticCurveTo(p[i].x + o, p[i].y + o * 1.8, (p[i].x + p[i + 1].x) / 2 + o, (p[i].y + p[i + 1].y) / 2 + o * 1.8); };
function tip(a, b) {                                        // the plug, seen from the front: a nickel collar, then the black sleeve
  c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(u, u);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
  const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#5d646b'); g.addColorStop(0.3, '#33383d'); g.addColorStop(1, '#0d0e10');
  c.fillStyle = g; c.beginPath(); c.roundRect(2, -7.5, 30, 15, 4); c.fill(); c.beginPath(); c.roundRect(30, -5, 11, 10, 3); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = 'rgba(0,0,0,.55)'; for (let x = 12; x < 27; x += 4) c.fillRect(x, -7.5, 1.4, 15);
  const m = c.createRadialGradient(-3, -4, 1, 0, 0, 11); m.addColorStop(0, '#f2f4f5'); m.addColorStop(0.45, '#9aa1a7'); m.addColorStop(1, '#3d4247'); c.fillStyle = m; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
  c.fillStyle = '#1b1e21'; c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill(); c.restore();
}
function frame() {
  raf = 0; const move = step(); if (hand) home(); else { end && home(); }
  c.clearRect(0, 0, W, H); c.lineCap = 'round'; 
  path(4 * u); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 9 * u; c.stroke();
  path(0); c.strokeStyle = '#7a4405'; c.lineWidth = 7.5 * u; c.stroke(); c.strokeStyle = '#FF9E2C'; c.lineWidth = 5.6 * u; c.stroke();
  c.save(); c.translate(-0.6 * u, -1.1 * u); c.strokeStyle = 'rgba(255,236,206,.55)'; c.lineWidth = 1.2 * u; c.stroke(); c.restore();
  tip(p[0], p[3]); tip(p[N], p[N - 3]); still = move < 0.6 ? still + 1 : 0; if (seen && (still < 20 || hand)) kick();
}
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
function go(j) {
  at = j; jacks.forEach((q) => q.setAttribute('aria-pressed', q === j)); link.textContent = j.dataset.say; if (j.dataset.href) link.href = j.dataset.href; else link.removeAttribute('href'); still = 0;
  if (calm) { end = mid(j); for (let i = 0; i < 200; i++) step(); } else for (let k = N - 8; k < N; k++) p[k].py = p[k].y + 12; kick();
}
jacks.forEach((j) => (j.onclick = () => go(j)));
const near = (q) => jacks.map((j) => [j, Math.hypot(mid(j).x - q.x, mid(j).y - q.y)]).sort((a, b) => a[1] - b[1])[0];
const where = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
plug.onpointerdown = (e) => { e.preventDefault(); plug.setPointerCapture(e.pointerId); hand = where(e); still = 0; bay.classList.add('pull'); kick(); };
plug.onpointermove = (e) => { if (!hand) return; hand = where(e); const [j, d] = near(hand); jacks.forEach((q) => q.classList.toggle('near', q === j && d < 34 * u + 26)); };
plug.onpointerup = plug.onpointercancel = () => { if (!hand) return; const [j, d] = near(hand); hand = null; bay.classList.remove('pull'); jacks.forEach((q) => q.classList.remove('near')); go(d < 34 * u + 26 ? j : at); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { still = 0; kick(); } }).observe(bay);
new ResizeObserver(() => { mid.you = null; size(); }).observe(bay);
