// A four-round taste of Attune, on "Off Road". Real filters in the browser, matched in loudness by measuring each version.
const sec = document.querySelector('.ab'), $ = (q) => sec.querySelector(q), pads = [...sec.querySelectorAll('[data-ab]')], go = $('[data-go]'), say = $('.ab-say'), cv = $('canvas');
const BANDS = [
  { name: 'bass', more: 'More bass', less: 'Less bass', type: 'lowshelf', f: 110, q: 0.7, db: 4.5 }, { name: 'warmth', more: 'Warmer', less: 'Leaner', type: 'peaking', f: 320, q: 0.7, db: 3.5 },
  { name: 'voices', more: 'Voices forward', less: 'Voices back', type: 'peaking', f: 2600, q: 0.8, db: 3.5 }, { name: 'treble', more: 'More treble', less: 'Less treble', type: 'highshelf', f: 7000, q: 0.7, db: 4.5 },
];
const LOOP = [0.5, 0.5 + 12.63158];                          // eight bars; the file has half a second spare at each end
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let ctx, buf, src, chain, trim, vol, round = -1, gains = [0, 0, 0, 0], opts = {}, on = null, stage = 'idle';
let shown = [0, 0, 0, 0], raf = 0;
const filter = (c, b, g) => { const n = c.createBiquadFilter(); n.type = b.type; n.frequency.value = b.f; n.Q.value = b.q; n.gain.value = g; return n; };
const wire = (...n) => n.reduce((a, b) => (a.connect(b), b));
async function loudness(g) {
  const n = Math.round((LOOP[1] - LOOP[0]) * 22050), o = new OfflineAudioContext(1, n, 22050), s = o.createBufferSource(); s.buffer = buf;
  const hp = o.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = 0.5; const hs = o.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 1500; hs.gain.value = 4;
  wire(s, ...BANDS.map((b, i) => filter(o, b, g[i])), hp, hs, o.destination); s.start(0, LOOP[0]);
  const d = (await o.startRendering()).getChannelData(0); let sum = 0; for (let i = 0; i < d.length; i++) sum += d[i] * d[i]; return 10 * Math.log10(sum / d.length);
}
let flat;
async function setRound(r) {
  round = r; const b = BANDS[r], up = Math.random() < 0.5 ? 1 : -1;
  opts = {}; for (const [k, s] of [['a', up], ['b', -up]]) { const g = [...gains]; g[r] = s * b.db; opts[k] = { g, s, cut: flat - (await loudness(g)) }; }
  hear('a'); say.textContent = `Round ${r + 1} of ${BANDS.length}. Listen to the ${b.name}. Which do you like?`; go.textContent = 'Keep A';
}
function hear(k) {
  on = k; const o = opts[k], t = ctx.currentTime; chain.forEach((n, i) => n.gain.setTargetAtTime(o.g[i], t, 0.02)); trim.gain.setTargetAtTime(10 ** ((o.cut - 5) / 20), t, 0.02);
  pads.forEach((p) => p.setAttribute('aria-pressed', p.dataset.ab === k)); go.textContent = 'Keep ' + k.toUpperCase(); draw();
}
async function begin() {
  stage = 'loading'; go.disabled = true; say.textContent = 'Getting the song…';
  try {
    ctx = ctx || new AudioContext(); await ctx.resume();
    if (!buf) buf = await ctx.decodeAudioData(await (await fetch((window.WLP && window.WLP.song) || '/home/off-road-loop.mp3')).arrayBuffer());
  } catch (e) { stage = 'idle'; go.disabled = false; say.textContent = 'The song didn’t load. Press play to try again.'; return; }
  flat = await loudness([0, 0, 0, 0]); gains = [0, 0, 0, 0];
  src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; [src.loopStart, src.loopEnd] = LOOP; chain = BANDS.map((b) => filter(ctx, b, 0)); trim = ctx.createGain(); vol = ctx.createGain(); vol.gain.value = 0;
  wire(src, ...chain, trim, vol, ctx.destination); src.start(0, LOOP[0]); vol.gain.setTargetAtTime(1, ctx.currentTime, 0.12);
  stage = 'play'; sec.classList.add('playing'); sec.classList.remove('done'); go.disabled = false; await setRound(0);
}
const stop = () => { if (!src) return; vol.gain.setTargetAtTime(0, ctx.currentTime, 0.08); src.stop(ctx.currentTime + 0.5); src = null; sec.classList.remove('playing'); };
async function keep() {
  const o = opts[on]; gains = o.g; if (round < BANDS.length - 1) { go.disabled = true; await setRound(round + 1); go.disabled = false; return; }
  // four halves of a full step: the app narrows in from here, so the demo stops at a believable curve
  stage = 'done'; sec.classList.add('done'); pads.forEach((p) => p.setAttribute('aria-pressed', 'false')); draw();
  say.textContent = 'That’s your curve: ' + BANDS.map((b, i) => (gains[i] > 0 ? b.more : b.less).toLowerCase()).join(', ') + '. Attune does this with your own music.'; go.textContent = 'Start over';
}
go.onclick = () => (stage === 'play' ? keep() : stage === 'done' ? (stop(), begin()) : stage === 'idle' && begin());
pads.forEach((p) => (p.onclick = async () => { if (stage === 'play') hear(p.dataset.ab); else if (stage === 'idle') { await begin(); if (stage === 'play') hear(p.dataset.ab); } }));
function reset(why) { stop(); stage = 'idle'; round = -1; pads.forEach((p) => p.setAttribute('aria-pressed', 'false')); go.textContent = 'Play “Off Road”'; say.textContent = why; sec.classList.remove('done'); gains = [0, 0, 0, 0]; on = null; draw(); }
$('[data-stop]').onclick = () => { reset('Stopped. Press play to start again.'); go.focus(); };
new IntersectionObserver(([e]) => { if (!e.isIntersecting && src) reset('Stopped when you scrolled away.'); if (e.isIntersecting) draw(); }).observe(sec);
// the line: the shape of what you are hearing
const N = 220, hz = Float32Array.from({ length: N }, (_, i) => 20 * 1000 ** (i / (N - 1)));
const off = new OfflineAudioContext(1, 1, 44100), probe = BANDS.map((b) => filter(off, b, 0)), mag = new Float32Array(N), ph = new Float32Array(N);
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function paint() {
  raf = 0; const to = stage === 'play' && on ? opts[on].g : gains; let busy = false;
  shown = shown.map((v, i) => { const d = to[i] - v; if (Math.abs(d) < 0.01 || calm) return to[i]; busy = true; return v + d * 0.16; });
  const W = cv.clientWidth, H = cv.clientHeight, R = Math.min(devicePixelRatio, 2); if (cv.width !== Math.round(W * R) || cv.height !== Math.round(H * R)) { cv.width = Math.round(W * R); cv.height = Math.round(H * R); }
  const y = new Float32Array(N); probe.forEach((n, i) => { n.gain.value = shown[i]; n.getFrequencyResponse(hz, mag, ph); for (let k = 0; k < N; k++) y[k] += 20 * Math.log10(mag[k]); });
  const c = cv.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); c.clearRect(0, 0, W, H); c.beginPath(); for (let k = 0; k < N; k++) c.lineTo((k / (N - 1)) * W, H / 2 - (y[k] / 8) * (H / 2)); c.lineWidth = Math.max(5, W / 200); c.lineJoin = 'round'; c.strokeStyle = '#15171a'; c.stroke();
  if (busy) draw();
}
addEventListener('resize', draw); draw();
