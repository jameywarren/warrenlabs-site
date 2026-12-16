// The sine waves from the 2026 homepage, now running behind the cup. They swell toward the pointer, and rest swelled at the cup.
export function waves(cv, fade) {
  const c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L = [{ a: 62, f: 0.0085, s: 1.5, o: 1, w: 3.5 }, { a: 38, f: 0.0145, s: -1.05, o: 0.42, w: 2 }, { a: 92, f: 0.005, s: 0.75, o: 0.2, w: 1.5 }];
  let W = 0, H = 0, t = 2, want = null, x0 = 0, push = 0, seen = true, raf = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { want = e.clientX; push = Math.min(1, push + 0.05); } }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }).observe(cv);
  const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
  function paint() {
    raf = 0; const k = fade(); cv.style.opacity = k; if (!seen || k <= 0) return;
    const R = Math.min(devicePixelRatio, 2); if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * R; cv.height = H * R; x0 = W * 0.75; }
    const tall = H > W || W < 761, mid = H * (tall ? 0.66 : 0.29), K = Math.min(1.25, H / 900) * (tall ? 0.8 : 1), home = W * (tall ? 0.52 : 0.77);
    t += 0.016; push *= 0.992; x0 += ((want === null || push < 0.02 ? home : want) - x0) * 0.05;
    c.setTransform(R, 0, 0, R, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--mark'); c.lineJoin = 'round';
    for (const l of L) {
      c.beginPath(); c.globalAlpha = l.o; c.lineWidth = l.w;
      for (let x = 0; x <= W + 4; x += 4) { const a = l.a * K * (0.56 + 0.3 * push + Math.exp(-(((x - x0) / (W * 0.2)) ** 2)) * 0.85), f = l.f * (tall ? 1.7 : 1440 / Math.max(W, 1000)); c.lineTo(x, mid + Math.sin(x * f - t * l.s) * a + Math.sin(x * f * 2.7 - t * l.s * 1.7) * a * 0.3); }
      c.stroke();
    }
    if (!calm) kick();
  }
  kick(); return kick;
}
