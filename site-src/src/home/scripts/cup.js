// The cup in live 3D. Geometry comes from public/cup.glb (npm run model). Distances are millimetres.
import * as T from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Which model pieces move together, and how far each group travels along the cup's axis when apart.
const GROUPS = {
  back: { of: ['back', 'dome'], go: -118, at: -2, r: 46 }, cup: { of: ['body', 'plugs', 'jack'], go: -62, at: 12, r: 52 },
  ring: { of: ['clamp', 'clampscrews'], go: -8, at: 16, r: 33 }, driver: { of: ['magnet', 'basket', 'paper', 'cone'], go: 28, at: 20, r: 26 },
  baffle: { of: ['baffle', 'bafflescrews'], go: 70, at: 23, r: 49 }, cloth: { of: ['ventcloth'], go: 112, at: 28, r: 33 }, pad: { of: ['pad'], go: 148, at: 37, r: 50 },
};
// The headband and its yoke, from public/home/frame.glb. Only the homepage loads them.
const FRAME = { yoke: 'both', bracket: 'both', cap: 'both', rod: 'both', screw: 'both', pins: 'both', band: '', stitch: '' }, CENTER = 70;
const INNER = new Set(['ring', 'driver', 'baffle', 'cloth']);
const MID = 14, C = (v) => new T.Color().setRGB(v, v, v * 1.03);
const MAT = {
  body: { color: C(0.022), roughness: 0.4 }, plugs: { color: C(0.022), roughness: 0.45 }, clamp: { color: C(0.03), roughness: 0.42 }, baffle: { color: C(0.024), roughness: 0.5 },
  basket: { color: C(0.02), roughness: 0.45 }, cone: { color: C(0.08), roughness: 0.4 }, paper: { color: new T.Color(0.5, 0.45, 0.33), roughness: 0.9 },
  magnet: { color: C(0.6), roughness: 0.26, metalness: 1 }, clampscrews: { color: C(0.6), roughness: 0.25, metalness: 1 }, bafflescrews: { color: C(0.6), roughness: 0.25, metalness: 1 },
  jack: { color: new T.Color(0.83, 0.58, 0.26), roughness: 0.24, metalness: 1 }, ventcloth: { color: C(0.03), roughness: 0.9, transparent: true, opacity: 0.72, side: T.DoubleSide },
  pad: { color: new T.Color(0.02, 0.0185, 0.017), roughness: 0.52, sheen: 0.5, sheenRoughness: 0.5, sheenColor: C(0.25) },
  yoke: { color: C(0.02), roughness: 0.4, metalness: 0.3 }, bracket: { color: C(0.014), roughness: 0.5, specularIntensity: 0.6 }, pins: { color: C(0.02), roughness: 0.4, metalness: 0.3 }, screw: { color: C(0.6), roughness: 0.3, metalness: 1 },
  rod: { color: C(0.5), roughness: 0.3, metalness: 1 }, cap: { color: new T.Color(0.78, 0.5, 0.2), roughness: 0.24, metalness: 1 }, band: { color: new T.Color(0.017, 0.0145, 0.0125), roughness: 0.56, specularIntensity: 0.55 }, stitch: { color: new T.Color(0.3, 0.24, 0.17), roughness: 0.8 },
  back: { color: new T.Color(1.35, 1.2, 1.1), roughness: 0.55, specularIntensity: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.4 }, dome: { color: new T.Color(1.35, 1.2, 1.1), roughness: 0.5, specularIntensity: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.35 },
};
// Softboxes: [direction az, el, width, height, brightness]. Edge lights do most of the work, as in the photo study.
const LIGHT = {
  dark: { fill: 0.035, boxes: [[-70, 38, 5, 7, 9], [62, 30, 2, 8, 13], [150, 35, 9, 2.2, 16], [-150, 10, 2, 8, 12], [10, -58, 8, 1.6, 4], [0, 80, 7, 3, 7]] },
  light: { fill: 0.55, boxes: [[-146, 20, 4, 5, 3.2], [-60, 42, 7, 7, 6], [60, 25, 3, 8, 5], [160, 40, 9, 3, 7], [0, 82, 8, 5, 6]] },
};

export async function makeCup(canvas, { base = '', glb, walnut, whole = false, frameUrl } = {}) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(13, 1, 100, 6000), rig = new T.Group(), pm = new T.PMREMGenerator(gl), envs = {};
  scene.add(rig);
  function env(name) {
    if (envs[name]) return envs[name];
    const s = new T.Scene(), L = LIGHT[name];
    s.add(new T.Mesh(new T.SphereGeometry(40), new T.MeshBasicMaterial({ side: T.BackSide, color: C(L.fill) })));
    for (const [a, e, w, h, p] of L.boxes) {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(p), side: T.DoubleSide })), A = T.MathUtils.degToRad(a), E = T.MathUtils.degToRad(e);
      m.position.set(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)).multiplyScalar(11); m.lookAt(0, 0, 0); s.add(m);
    }
    return (envs[name] = pm.fromScene(s, 0.012).texture);
  }
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf, fgltf, tex] = await Promise.all([
    glb ? fetch(glb).then((r) => r.arrayBuffer()).then((b) => loader.parseAsync(b, '')) : loader.loadAsync(base + 'cup.glb'),
    whole ? loader.loadAsync(frameUrl || base + 'frame.glb') : null,
    new T.TextureLoader().loadAsync(walnut || base + 'walnut.webp'),
  ]);
  tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8;
  const groups = {}, axis = new T.Matrix4().set(0, 0, 1, -MID, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1);
  function build(from, name, id) {
    const src = from.scene.getObjectByName(name); if (!src) throw new Error('The model has no part called ' + name);
    const geo = src.geometry.clone(), P = geo.attributes.position, uv = new Float32Array(P.count * 2), v = new T.Vector3(), real = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(src.matrixWorld); uv[i * 2] = v.x * 0.0017 + 0.31; uv[i * 2 + 1] = v.y * 0.0068 + 0.42; v.applyMatrix4(axis).toArray(real, i * 3); }
    const N = geo.attributes.normal, n = new Float32Array(N.count * 3), rot = new T.Matrix3().setFromMatrix4(axis);
    for (let i = 0; i < N.count; i++) v.fromBufferAttribute(N, i).applyMatrix3(rot).normalize().toArray(n, i * 3);
    geo.setAttribute('position', new T.BufferAttribute(real, 3)); geo.setAttribute('normal', new T.BufferAttribute(n, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
    const m = new T.MeshPhysicalMaterial({ ...MAT[name], vertexColors: !!geo.attributes.color }); if (name === 'back' || name === 'dome') m.map = tex;
    const mesh = new T.Mesh(geo, m); mesh.name = name; mesh.userData.id = id; return mesh;
  }
  gltf.scene.updateMatrixWorld(true);
  for (const [id, g] of Object.entries(GROUPS)) { rig.add((groups[id] = new T.Group())); for (const name of g.of) groups[id].add(build(gltf, name, id)); }
  // The other cup is this one in a mirror. It and the headband leave before the cup comes apart.
  const frame = new T.Group(), far = new T.Group(), mirror = (o) => { const m = o.clone(); m.name = 'far-' + o.name; m.userData = {}; return m; };
  if (whole) {
    fgltf.scene.updateMatrixWorld(true); const other = new T.Group(); other.scale.x = far.scale.x = -1; other.position.x = CENTER * 2;
    for (const [name, sides] of Object.entries(FRAME)) { const m = build(fgltf, name); frame.add(m); if (sides) other.add(mirror(m)); }
    for (const g of Object.values(groups)) for (const m of g.children) if (m.name !== 'dome') far.add(mirror(m));
    frame.add(other); rig.add(frame, far);
  }
  const part = (n) => rig.getObjectByName(n), ray = new T.Raycaster(); part('dome').visible = false;
  const S = { apart: 1, az: -32, el: 14, zoom: 1, look: 0, up: 0, shiftX: 0, shiftY: 0, roll: 0, pop: 0, clearA: 0, clearB: 0, clearC: 0, clearD: 0, lean: 0, lift: 0, away: 0, theme: 'dark' };
  let w = 0, h = 0;
  function draw() {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    if (W !== w || H !== h) { w = W; h = H; gl.setSize(W, H, false); }
    scene.environment = env(S.theme); gl.toneMappingExposure = S.theme === 'dark' ? 1.15 : 1;
    for (const [id, g] of Object.entries(GROUPS)) groups[id].position.x = (g.go - 14) * S.apart - (id === 'back' ? S.pop : 0) - (id === 'back' || id === 'cup' ? S.clearA : 0) - (id === 'ring' || id === 'driver' ? S.clearB : 0) + (id === 'baffle' || id === 'cloth' ? S.clearC : 0) + (id === 'pad' ? S.clearD : 0);
    frame.position.y = S.lift; frame.visible = whole && S.lift < 399; far.position.x = CENTER * 2 + S.away; far.visible = whole && S.away < 399;
    // inside a closed-up cup it is dark, so the inner parts lose light as it comes together
    const open = Math.min(1, S.apart * 3 + S.pop / 60);
    rig.traverse((o) => { if (o.isMesh) o.material.envMapIntensity = INNER.has(o.userData.id) ? 0.16 + 0.84 * open : 1; });
    rig.rotation.set(T.MathUtils.degToRad(S.lean), 0, (-Math.PI / 2) * S.roll);
    // zoom 1 fits the whole spread: across the picture, or down it when rolled upright for phones
    const t = Math.tan(T.MathUtils.degToRad(cam.fov / 2)), d = (165 / t) * (h / w + (1 - h / w) * S.roll) / S.zoom, a = T.MathUtils.degToRad(S.az), e = T.MathUtils.degToRad(S.el);
    const L = new T.Vector3(S.look, 0, 0).applyEuler(rig.rotation); L.y += S.up;
    cam.aspect = w / h; cam.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(L); cam.lookAt(L);
    cam.setViewOffset(w, h, -S.shiftX * w, -S.shiftY * h, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rig.updateMatrixWorld(true);
    gl.render(scene, cam);
  }
  /** Screen position of a part's top (1), middle (0) or bottom (-1), in CSS pixels. */
  function point(id, side = 0) {
    const g = GROUPS[id], x = g.at - MID + groups[id].position.x;
    const v = new T.Vector3(x, 0, 0).applyMatrix4(rig.matrixWorld); v.y += side * g.r * (1 - S.roll); v.project(cam);
    return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
  }
  function hit(x, y) { ray.setFromCamera(new T.Vector2((x / w) * 2 - 1, 1 - (y / h) * 2), cam); const r = ray.intersectObjects(rig.children, true).find((q) => q.object.visible); return r ? r.object.userData.id : null; }
  return { S, draw, point, hit, ids: Object.keys(GROUPS), back(k) { part('back').visible = k !== 'closed'; part('dome').visible = k === 'closed'; } };
}
