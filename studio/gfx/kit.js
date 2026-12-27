// Shared pieces for the graphics lab: full-screen passes, bloom, generated textures, subdivision, small models.
import * as THREE from 'three';

export const F = value => ({ value });
export const HASH = `float hash(uint n){ n=(n<<13U)^n; n=n*(n*n*15731U+789221U)+1376312589U; return float(n&0x7fffffffU)/2147483647.; }`;
export const lerp = (a, b, k) => a + (b - a) * k;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

// ---- full-screen passes
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const quadGeo = new THREE.PlaneGeometry(2, 2), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export function pass(frag, uniforms, extra) {
  const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false, ...extra });
  const q = new THREE.Mesh(quadGeo, m); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q);
  return { u: uniforms, m, draw(R, target = null) { R.setRenderTarget(target); R.render(s, quadCam); }, dispose() { m.dispose(); } };
}
export const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const target = (w, h, depth, samples = 0) => {
  const r = new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: !!depth, samples });
  if (depth) r.depthTexture = new THREE.DepthTexture(r.width, r.height, THREE.UnsignedIntType);
  return r;
};
// the scene in HDR (+ depth), then whatever passes the station adds on top
export class Screen {
  constructor(ctx, samples = 4) { this.R = ctx.R; this.samples = ctx.phone ? 0 : samples; this.main = target(4, 4, true, this.samples); }
  resize(w, h) { this.main.dispose(); this.main.depthTexture.dispose(); this.main = target(w, h, true, this.samples); }
  scene(s, c) { this.R.setRenderTarget(this.main); this.R.render(s, c); }
  dispose() { this.main.depthTexture.dispose(); this.main.dispose(); }
}
// glow: 6 halvings down, then back up adding every step; only light brighter than white starts it
export class Bloom {
  constructor() {
    this.down = pass(`uniform sampler2D t; uniform vec2 px; uniform float first;
      vec3 s(float x,float y){ return min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(40.)); }
      void main(){ vec3 c=s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625;
        if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.9,1.6,l); } gl_FragColor=vec4(c,1.); }`, { t: F(null), px: F(new THREE.Vector2()), first: F(0) });
    this.up = pass(`uniform sampler2D t; uniform vec2 px; vec3 s(float x,float y){ return texture2D(t,vUv+vec2(x,y)*px).rgb; }
      void main(){ gl_FragColor=vec4((s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*2.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))/16.,1.); }`,
    { t: F(null), px: F(new THREE.Vector2()) }, { blending: THREE.AdditiveBlending, transparent: true });
    this.m = [];
  }
  resize(w, h) { this.m.forEach(r => r.dispose()); this.m = [1, 2, 3, 4, 5, 6].map(i => target(w >> i, h >> i)); }
  run(R, tex, w, h) {
    let src = tex;
    this.m.forEach((r, i) => { const u = this.down.u; u.t.value = src; u.px.value.set(1 / w, 1 / h); u.first.value = i ? 0 : 1; this.down.draw(R, r); src = r.texture; w = r.width; h = r.height; });
    const ac = R.autoClear; R.autoClear = false;
    for (let i = this.m.length - 1; i > 0; i--) { this.up.u.t.value = this.m[i].texture; this.up.u.px.value.set(1 / this.m[i].width, 1 / this.m[i].height); this.up.draw(R, this.m[i - 1]); }
    R.autoClear = ac; return this.m[0].texture;
  }
  dispose() { this.m.forEach(r => r.dispose()); this.down.dispose(); this.up.dispose(); }
}

// ---- a plain lit stage
export function stage({ bg = 0x9fc4e8, ground = 0x6d7f5a, sun = 3, sky = 1.1, size = 60, shadow = 12, fog = 0 } = {}) {
  const s = new THREE.Scene(); s.background = new THREE.Color(bg); if (fog) s.fog = new THREE.Fog(bg, fog * 0.35, fog);
  const l = new THREE.DirectionalLight(0xfff0d8, sun); l.position.set(8, 14, 6); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 60 }); s.add(l, l.target);
  s.add(new THREE.HemisphereLight(0xcfe4ff, 0x6b5b45, sky));
  if (ground !== null) { const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: ground, roughness: 0.95 })); g.receiveShadow = true; s.add(g); s.ground = g; }
  s.sun = l; return s;
}
export const mat = (color, roughness = 0.6, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export function mesh(geo, m, x = 0, y = 0, z = 0, parent) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o; }

// ---- brick wall textures made from one height map: colour, bumps, roughness, dirt in the joints
export function bricks(n = 512) {
  const r = rng(5), H = new Float32Array(n * n), col = new Uint8Array(n * n * 4), nor = new Uint8Array(n * n * 4), orm = new Uint8Array(n * n * 4);
  const rows = 8, cols = 4, tint = Array.from({ length: rows * cols }, () => r()), G = 64, g = Array.from({ length: G * G }, r);
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = (a, b) => g[((b % G + G) % G) * G + (a % G + G) % G]; return lerp(lerp(s(i, j), s(i + 1, j), u), lerp(s(i, j + 1), s(i + 1, j + 1), u), v); };
  const id = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const ry = y / n * rows, row = Math.floor(ry), rx = (x / n * cols + (row % 2) * 0.5) % cols, c = Math.floor(rx);
    const ex = Math.min(rx - c, 1 - rx + c) * n / cols, ey = Math.min(ry - row, 1 - ry + row) * n / rows, e = Math.min(ex, ey);
    const nz = vn(x / 8, y / 8) * 0.5 + vn(x / 4, y / 4) * 0.3 + vn(x / 2, y / 2) * 0.2, k = THREE.MathUtils.smoothstep(e + nz * 3, 4, 9);
    H[y * n + x] = k * (0.75 + nz * 0.25) + (1 - k) * nz * 0.12; id[y * n + x] = row * cols + c;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, o = i * 4, h = H[i], at = (a, b) => H[((b + n) % n) * n + (a + n) % n];
    const dx = (at(x - 1, y) - at(x + 1, y)) * 3, dy = (at(x, y - 1) - at(x, y + 1)) * 3, l = Math.hypot(dx, dy, 1), b = THREE.MathUtils.smoothstep(h, 0.2, 0.7), q = tint[id[i]];
    const br = [lerp(120, 178, q) * (0.6 + h * 0.5), lerp(52, 88, q) * (0.6 + h * 0.5), lerp(38, 62, q) * (0.6 + h * 0.5)], mo = 132 + h * 160;
    col.set([lerp(mo, br[0], b), lerp(mo * 0.95, br[1], b), lerp(mo * 0.86, br[2], b), 255], o);
    nor.set([(dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], o);
    orm.set([lerp(90, 255, b), lerp(245, 120 + q * 70, b), 0, 255], o);
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tex(col, true), normalMap: tex(nor), roughnessMap: tex(orm), aoMap: tex(orm) };
}

// ---- Catmull-Clark subdivision on quads
export function voxelCage(cells) {
  const has = new Set(cells.map(c => c.join())), key = new Map(), P = [], Q = [];
  const v = (x, y, z) => { const k = x + ',' + y + ',' + z; if (!key.has(k)) { key.set(k, P.length); P.push([x, y, z]); } return key.get(k); };
  const N = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]],
    [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  for (const [x, y, z] of cells) for (const [d, f] of N) if (!has.has([x + d[0], y + d[1], z + d[2]].join())) Q.push(f.map(p => v(x + p[0], y + p[1], z + p[2])));
  return { P, Q };
}
export function catmullClark({ P, Q }) {
  const E = new Map(), avg = (...a) => [0, 1, 2].map(k => a.reduce((s, p) => s + p[k], 0) / a.length);
  const fp = Q.map(q => avg(...q.map(i => P[i]))), ek = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a;
  const vf = P.map(() => []), ve = P.map(() => []);
  Q.forEach((q, f) => q.forEach((a, i) => { const b = q[(i + 1) % 4], k = ek(a, b); vf[a].push(fp[f]); let e = E.get(k); if (!e) { E.set(k, e = { a, b, f: [] }); const m = avg(P[a], P[b]); ve[a].push(m); ve[b].push(m); } e.f.push(fp[f]); }));
  const out = P.map((p, i) => { const n = vf[i].length, f = avg(...vf[i]), r = avg(...ve[i]); return p.map((c, k) => (f[k] + 2 * r[k] + (n - 3) * c) / n); });
  fp.forEach(p => out.push(p)); const base = P.length;
  for (const e of E.values()) { e.i = out.length; out.push(avg(P[e.a], P[e.b], ...e.f)); }
  const nq = [];
  Q.forEach((q, f) => q.forEach((a, i) => nq.push([a, E.get(ek(a, q[(i + 1) % 4])).i, base + f, E.get(ek(q[(i + 3) % 4], a)).i])));
  return { P: out, Q: nq };
}
export function quadGeometry({ P, Q }, flat) {
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setIndex(Q.flatMap(([a, b, c, d]) => [a, b, c, a, c, d]));
  if (flat) { const f = g.toNonIndexed(); g.dispose(); g = f; }
  g.computeVertexNormals(); return g;
}

// ---- a small car: extruded side view, glass, wheels, lamps
export function car(paint) {
  const c = new THREE.Group(), side = (pts, w, b) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: w - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6 }); g.translate(0, 0, -w / 2 + b); return g; };
  mesh(side([[-2.05, 0.45], [2, 0.45], [2.1, 0.75], [1.9, 0.98], [0.95, 1.1], [-1.75, 1.14], [-2.1, 1]], 1.8, 0.14), paint, 0, 0, 0, c);
  mesh(side([[-1.45, 1.15], [0.85, 1.15], [0.12, 1.62], [-0.95, 1.66]], 1.5, 0.1), new THREE.MeshStandardMaterial({ color: 0x0a0f16, roughness: 0.05, metalness: 0.6 }), 0, 0, 0, c);
  const tyre = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 32).rotateX(Math.PI / 2), rim = new THREE.CylinderGeometry(0.26, 0.26, 0.32, 10).rotateX(Math.PI / 2), tm = mat(0x111111, 0.9), rm = mat(0xc8ccd4, 0.25, 1);
  c.wheels = [];
  for (const x of [-1.28, 1.3]) for (const z of [-0.86, 0.86]) { const w = new THREE.Group(); w.position.set(x, 0.42, z); mesh(tyre, tm, 0, 0, 0, w); mesh(rim, rm, 0, 0, 0, w); c.add(w); c.wheels.push(w); }
  const lamp = new THREE.BoxGeometry(0.08, 0.14, 0.36), on = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xfff2d0, emissiveIntensity: 4 }), red = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xff1a10, emissiveIntensity: 3 });
  for (const z of [-0.62, 0.62]) { mesh(lamp, on, 2.12, 0.82, z, c); mesh(lamp, red, -2.2, 0.92, z, c); }
  return c;
}
// lantern (fanous)
export function fanous(color, k = 1) {
  const g = new THREE.Group(), brass = mat(0xb88a3a, 0.3, 1), glow = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: color, emissiveIntensity: k });
  mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.12, 6), brass, 0, 0.06, 0, g); mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.72, 6), glow, 0, 0.48, 0, g);
  mesh(new THREE.ConeGeometry(0.48, 0.4, 6), brass, 0, 1.04, 0, g); mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), brass, 0, 1.34, 0, g);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, b = mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), brass, Math.sin(a) * 0.33, 0.48, Math.cos(a) * 0.33, g); b.rotation.y = a; }
  g.glow = glow; return g;
}
