/* DINOSPEAR HORROR · world V01 — draws a level and lights it.
   Light: every lamp gets a small "patch" (what it reaches, with walls in the way + a soft bounce) worked out once.
   All patches are added into one top-down light map, so a hundred lamps cost the phone the same as one, and any lamp can
   flicker or be switched off for free. The torch is worked out per pixel. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LAYERS, LAYER_ID, TEX, paintLayer, heroSheet, reedCard } from './art.js';

const BASE = new URL('./models/', import.meta.url).href;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
#if defined(TILED)
attribute float aL; attribute vec2 aUv; varying float vL;
#endif
#if defined(TILED) || defined(MAP)
varying vec2 vUv;
#endif
#ifdef VCOL
attribute vec4 color; varying vec3 vC;
#endif
#ifdef INST_E
attribute vec3 aE; varying vec3 vE;
#endif
uniform float uCut; varying vec3 vW; varying vec3 vN;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
  mm = modelMatrix * instanceMatrix;
  #endif
  vec4 w = mm * vec4(transformed, 1.); 
  #ifdef CUT
  w.y = min(w.y, uCut);
  #endif
  vW = w.xyz; vN = normalize(mat3(mm) * objectNormal);
  #ifdef TILED
  vL = aL; vUv = aUv;
  #endif
  #ifdef MAP
  vUv = uv;
  #endif
  #ifdef VCOL
  vC = color.rgb * color.rgb;
  #endif
  #ifdef INST_E
  vE = aE;
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */`
precision highp float; precision highp sampler2DArray;
varying vec3 vW; varying vec3 vN;
uniform sampler2D uLM; uniform vec2 uWorld; uniform float uS, uH, uT, uCut; uniform vec3 uAmb; uniform vec4 uFog;
uniform vec3 uEye, uFP, uFD, uFC; uniform float uFlat; uniform vec3 uPP; uniform float uGlow;
uniform vec4 uPL[4]; uniform vec3 uPC[4];
uniform vec3 uTint; uniform float uEmis, uGloss, uFade;
#ifdef TILED
uniform sampler2DArray uTex; uniform float uGl[16]; varying float vL;
#endif
#if defined(TILED) || defined(MAP)
varying vec2 vUv;
#endif
#ifdef MAP
uniform sampler2D uMap; uniform vec4 uCell;
#endif
#ifdef VCOL
varying vec3 vC;
#endif
#ifdef INST_E
varying vec3 vE;
#endif
vec3 lm(vec2 p){ vec3 c = texture2D(uLM, p / uWorld).rgb; return c * c * 4.; }
float occ(vec2 p){ return texture2D(uLM, p / uWorld).a; }
float lum(vec3 c){ return dot(c, vec3(.3,.55,.15)); }
float march(vec2 a, vec2 b){ float v = 1.; vec2 d = (b - a) / 15.; float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.98,78.2))) * 43758.5); for (int i = 1; i < 14; i++) { v = min(v, 1. - smoothstep(.72, .96, occ(a + d * (float(i) + j * .8)))); } return v; }
vec3 tone(vec3 x){ x *= 1.15; return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.), vec3(1./2.2)); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float gloss = uGloss, h = 0.; vec3 A = vec3(.6); float emis = uEmis;
  #ifdef TILED
  vec4 t = texture(uTex, vec3(vUv, vL)); A = pow(t.rgb, vec3(2.2)); gloss = uGl[int(vL + .5)]; h = t.a;
  #ifdef HQ
  { vec3 dx = dFdx(vW), dy = dFdy(vW); float hx = dFdx(h), hy = dFdy(h); vec3 r1 = cross(dy, N), r2 = cross(N, dx); float dt = dot(dx, r1); N = normalize(abs(dt) * N - sign(dt) * (hx * r1 + hy * r2) * .022); }
  #endif
  #endif
  #ifdef VCOL
  A = vC;
  #endif
  #ifdef MAP
  vec4 m = texture2D(uMap, uCell.xy + vUv * uCell.zw); if (m.a < .45) discard; A = pow(m.rgb, vec3(2.2)); N = normalize(vec3(0., .25, 0.) + (uEye - vW) * vec3(1.,0.,1.) / max(.1, length((uEye - vW).xz)));
  #endif
  A *= uTint;
  vec3 V = normalize(uEye - vW);
  vec2 q = vW.xz + N.xz * uS * .3; vec3 L0 = lm(q);
  float e = uS * .45, gx = lum(lm(q + vec2(e,0.))) - lum(lm(q - vec2(e,0.))), gz = lum(lm(q + vec2(0.,e))) - lum(lm(q - vec2(0.,e)));
  vec2 gr = vec2(gx, gz) / (lum(L0) * 1.1 + .03); vec3 Ld = normalize(vec3(clamp(gr, -1.6, 1.6), .85).xzy);
  float nl = max(0., dot(N, Ld)); vec3 col = A * L0 * (.42 + .8 * nl);
  float o = occ(vW.xz), low = exp(-max(vW.y, 0.) * 3.2), top = exp(-max(uH - vW.y, 0.) * 3.2), ao = 1.;
  #ifdef TILED
  ao = abs(vN.y) > .5 ? 1. - .55 * smoothstep(.0, .75, o) : 1. - .42 * low - .34 * top;
  #endif
  col += A * uAmb * (.7 + .3 * N.y); 
  vec3 Hv = normalize(Ld + V); col += L0 * pow(max(dot(N, Hv), 0.), 12. + gloss * 60.) * gloss * .55 * nl;
  // small glow around the player so the dark is never a plain black screen
  float pd = distance(vW, uPP); col += A * uGlow / (1. + pd * pd * 1.6);
  // torch
  if (uFC.r > 0.) { vec3 T = vW - uFP; float d = length(T); T /= d; float c = dot(T, uFD), k = smoothstep(.80, .97, c) * .75 + smoothstep(.95, .995, c) * .55 + smoothstep(.55, .85, c) * .07;
    if (k > .001) { k *= 1. / (1. + d * d * .045); if (uFlat > .5) k *= march(uFP.xz, vW.xz + N.xz * .12); float f = max(0., dot(N, -T)); col += uFC * k * (A * (.18 + .82 * f) + gloss * .5 * pow(max(dot(reflect(T, N), V), 0.), 24.)); } }
  for (int i = 0; i < 4; i++) { if (uPL[i].w <= 0.) continue; vec3 T = uPL[i].xyz - vW; float d = length(T), r = uPL[i].w; float k = max(0., 1. - d / r); if (k > 0.) col += A * uPC[i] * k * k * (.3 + .7 * max(0., dot(N, T / max(d, .01)))) ; }
  col *= ao;
  #ifdef WATER
  { float t1 = sin(vW.x * 3.1 + uT * 1.3) + sin(vW.z * 2.7 - uT * 1.1) + sin((vW.x + vW.z) * 4.3 + uT * 1.9); vec3 Wn = normalize(vec3(cos(vW.x * 3.1 + uT * 1.3) * .06, 1., cos(vW.z * 2.7 - uT) * .06)); float fr = pow(1. - max(dot(V, Wn), 0.), 3.); vec3 Hw = normalize(Ld + V); col = uTint * (L0 * .5 + uAmb * 1.5) + L0 * (fr * .55 + pow(max(dot(Wn, Hw), 0.), 90.) * 1.6 + smoothstep(2.1, 2.9, t1) * .22) + uAmb * fr * 3.; vec3 T = normalize(vW - uFP); col += uFC * smoothstep(.86, .98, dot(T, uFD)) * (.03 + pow(max(dot(reflect(T, Wn), V), 0.), 30.)) / (1. + pd * .2); }
  #endif
  #ifdef INST_E
  col += vE;
  #endif
  col += A * emis;
  #ifdef CAP
  col = vec3(.006,.006,.008);
  #endif
  if (uFlat > .5) { float vis = march(uPP.xz, vW.xz + N.xz * .15); col *= mix(.34, 1., vis); }
  float fd = uFlat > .5 ? pd * .7 : distance(uEye, vW); col = mix(uFog.rgb, col, exp(-fd * uFog.a * (1. + fd * uFog.a)));
  gl_FragColor = vec4(col, uFade);
  #ifdef WATER
  gl_FragColor.a = .8 * uFade;
  #endif
  #ifdef DIRECT
  gl_FragColor.rgb = tone(gl_FragColor.rgb);
  #endif
}`;

/* skin, wet flesh and teeth under one hard light from below; the jaw drops, and the picture tears when uBad > 0 */
const EYES = { slk: [0, 0, 0.0014, 0], crawler: [0, 0, 0, 0], guest: [0.0062, 0, 0.0026, 0], wax: [0.0072, 0, 0.0036, 1], nurse: [0, 0, 0, 0], naddaha: [0, 0, 0.0018, 0] };   // iris, -, pupil, only one eye
const FACE_V = `attribute float aJ; attribute vec4 aC; uniform float uT, uJaw, uBad; varying vec3 vP, vN, vE; varying vec4 vC;
float h1(float n){ return fract(sin(n) * 43758.5453); }
void main(){ vec3 p = position * .4; vP = p; vC = aC; p.y -= aJ * uJaw * .03; p.z -= aJ * uJaw * .008; p.x *= 1. - aJ * uJaw * .12; p.y += max(0., p.y) * uJaw * .1;
  float s = floor((p.y + .3) * 38.), f = floor(uT * 24.); p.x += (h1(s * 7.1 + f) - .5) * .09 * uBad * step(.72, h1(s + f * 3.7)); p += (h1(f + 4.) - .5) * .006 * uBad;
  vec4 e = modelViewMatrix * vec4(p, 1.); vE = e.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * e; }`;
const FACE_F = `varying vec3 vP, vN, vE; varying vec4 vC; uniform float uT, uLit, uSide, uBad; uniform vec4 uE;
float h(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return ns(p) * .5 + ns(p * 2.3) * .28 + ns(p * 5.1) * .22; }
void main(){ vec3 A = pow(vC.rgb, vec3(2.2)); float wet = vC.a, n = fb(vP * 130.), b = fb(vP * 26. + 7.); vec3 N = normalize(vN), dx = dFdx(vE), dy = dFdy(vE), r1 = cross(dy, N), r2 = cross(N, dx); float dt = dot(dx, r1); N = normalize(abs(dt) * N - sign(dt) * (dFdx(n) * r1 + dFdy(n) * r2) * .0022);
  if (uE.z > 0. && vP.z > .045 && wet > .9) { float q = distance(vP.xy, vec2(sign(vP.x) * .031, .004) + vec2(.0012, -.001)); if (q < .02 && (uE.w < .5 || vP.x > 0.)) { A = mix(A, vec3(.11, .08, .05), smoothstep(uE.x + .0006, uE.x - .0006, q)); A *= 1. - .98 * smoothstep(uE.z + .0004, uE.z - .0004, q); n = .7; b = .7; } }
  A *= mix(vec3(1.), vec3(.42, .3, .3) + b * vec3(1., .95, .9), 1. - wet * .7) * (.6 + .7 * n);
  vec3 V = normalize(-vE), L = normalize(vec3(.05 * uSide, -.13, .02) - vE * .35), K = normalize(vec3(.75 * uSide, .25, -.32)); float d = max(dot(N, L), 0.), k = pow(max(dot(N, K), 0.), 2.), s = pow(max(dot(N, normalize(L + V)), 0.), mix(14., 90., wet)) * (.12 + wet * 1.1);
  float fall = smoothstep(-.25, -.1, vP.y) * smoothstep(-.12, .05, vP.z + .04);
  vec3 c = A * (pow(d, 1.35) * 2.6 + .06) * vec3(1.05, .97, .84) + s * vec3(.9, .88, .8) * d + (A + .03) * k * vec3(.75, .07, .04) * 1.4; c *= fall; c += A * smoothstep(.93, 1., wet) * .4; c *= uLit;
  gl_FragColor = vec4(c, 1.);
  #ifdef DIRECT
  c *= 1.15; gl_FragColor.rgb = pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14), 0., 1.), vec3(1./2.2));
  #endif
}`;
const POST = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tA, tB; uniform float uT, uFear, uVig, uGrain, uVhs, uDark, uCamera, uRed, uAsp; uniform vec3 uGrade;
vec3 tone(vec3 x){ x *= 1.15; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 u = vUv, c = u - .5; float r2 = dot(c, c);
  { float k = .05 + uFear * .16; u = .5 + c * (1. + r2 * k) / (1. + .5 * k); }
  u.x += sin(u.y * 9. + uT * 3.) * .0022 * uFear;
  if (uVhs > 0.) { float ln = floor(u.y * 240.), j = h21(vec2(ln, floor(uT * 12.))); u.x += (j - .5) * .0016 * uVhs; float band = smoothstep(.035, 0., abs(fract(u.y + uT * .07) - .5)); u.x += band * (h21(vec2(ln, uT)) - .5) * .012 * uVhs; }
  float ca = (.0009 + .005 * uFear + .0012 * uVhs) * (1. + r2 * 6.);
  vec3 col = vec3(texture2D(tA, u + c * ca * 2.).r, texture2D(tA, u).g, texture2D(tA, u - c * ca * 2.).b);
  col += texture2D(tB, u).rgb * .42;
  col = tone(col) * uGrade; float g = dot(col, vec3(.3,.59,.11));
  if (uCamera > 0.) col = mix(col, vec3(g * .75, g * 1.12, g * .85) + .02, uCamera);
  col = pow(max(col, 0.), vec3(1. / 2.2));
  col += (h21(vUv * 900. + fract(uT) * 61.) - .5) * uGrain * (1.2 - g);
  if (uVhs > 0.) col *= 1. - .05 * uVhs * step(.5, fract(gl_FragCoord.y * .5));
  col *= 1. - smoothstep(.12, .62, r2 * (1. + uFear * .6)) * uVig; col = mix(col, vec3(col.r + .22, col.g * .3, col.b * .3), uRed * smoothstep(.05, .5, r2));
  col *= 1. - uDark; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) col = vec3(0.);
  gl_FragColor = vec4(col, 1.);
}`;
const BLUR = `precision highp float; varying vec2 vUv; uniform sampler2D tA; uniform vec2 uD; uniform float uTh; void main(){ vec3 s = vec3(0.); float w[5]; w[0]=.227; w[1]=.194; w[2]=.121; w[3]=.054; w[4]=.016; for (int i = -4; i <= 4; i++) { vec3 c = texture2D(tA, vUv + uD * float(i)).rgb; if (uTh > 0.) c = min(max(c - uTh, 0.), 6.); s += c * w[i < 0 ? -i : i]; } gl_FragColor = vec4(s, 1.); }`;

export class World {
  constructor(host, q = 0) {
    this.q = q; const r = this.r = new THREE.WebGLRenderer({ antialias: q > 1, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; host.appendChild(r.domElement);
    this.post = q < 2; this.scale = 1; host.classList.toggle('lite', !this.post);
    this.scene = new THREE.Scene(); this.fp = new THREE.PerspectiveCamera(72, 1, 0.04, 140); this.fl = new THREE.PerspectiveCamera(42, 1, 0.1, 140); this.td = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80); this.mode = '3d'; this.cam = this.fp;
    this.scene.add(this.fp);
    const V3 = () => new THREE.Vector3();
    this.U = { uLM: { value: null }, uWorld: { value: new THREE.Vector2(1, 1) }, uS: { value: 1 }, uH: { value: 3 }, uT: { value: 0 }, uCut: { value: 99 }, uAmb: { value: V3() }, uFog: { value: new THREE.Vector4(0, 0, 0, 0.05) }, uEye: { value: V3() }, uFP: { value: V3() }, uFD: { value: V3() }, uFC: { value: V3() }, uFlat: { value: 0 }, uPP: { value: V3() }, uGlow: { value: 0.05 }, uPL: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uPC: { value: [0, 1, 2, 3].map(V3) } };
    if (this.post) {
      const o = { type: THREE.HalfFloatType, samples: q === 0 ? 4 : 0 }; this.A = new THREE.WebGLRenderTarget(4, 4, o); this.B = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
      const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
      this.pm = sm(POST, { tA: { value: this.A.texture }, tB: { value: this.B[1].texture }, uT: { value: 0 }, uFear: { value: 0 }, uVig: { value: 0.75 }, uGrain: { value: 0.07 }, uVhs: { value: 0 }, uDark: { value: 0 }, uCamera: { value: 0 }, uRed: { value: 0 }, uAsp: { value: 1 }, uGrade: { value: new THREE.Vector3(1, 1, 1) } });
      this.bm = sm(BLUR, { tA: { value: null }, uD: { value: new THREE.Vector2() }, uTh: { value: 0 } });
      this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pm); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.Camera();
    }
    this.fx = { fear: 0, vhs: 0, dark: 0, camera: 0, red: 0, grade: [1, 1, 1] };
    this.level = null; this.resize(); this._rs = () => this.resize(); addEventListener('resize', this._rs);
  }
  resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, this.q === 0 ? 2 : this.q === 1 ? 1.4 : 1) * this.scale; this.r.setPixelRatio(dpr); this.r.setSize(w, h);
    const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); if (this.post) { this.A.setSize(W, H); this.B.forEach((b) => b.setSize(W >> 2 || 1, H >> 2 || 1)); }
    this.fp.aspect = this.fl.aspect = w / h; this.fp.fov = w < h ? 84 : 72; this.fp.updateProjectionMatrix(); this.fl.fov = w < h ? 58 : 42; this.fl.updateProjectionMatrix();
    const k = w < h ? 7.2 : 5.4; Object.assign(this.td, { left: -k * w / h * (w < h ? 1.2 : 1), right: k * w / h * (w < h ? 1.2 : 1), top: k * (w < h ? 1.2 : 1), bottom: -k * (w < h ? 1.2 : 1) }); this.td.updateProjectionMatrix();
  }
  // ---------- models ----------
  async load(kinds) {
    const L = this.loader || (this.loader = new GLTFLoader()); this.src = this.src || {}; const jobs = [];
    if (!this.props) jobs.push(L.loadAsync(BASE + 'props.glb').then((g) => { this.props = {}; g.scene.children.forEach((o) => { this.props[o.name] = o.geometry; o.geometry.computeBoundingBox(); }); }));
    for (const k of new Set(kinds)) if (k && !this.src[k]) jobs.push(L.loadAsync(BASE + k + '.glb').then((g) => { this.src[k] = g.scene; if (/guest|wax|naddaha|nurse/.test(k)) this.freeCloth(g.scene); }));
    await Promise.all(jobs);
  }
  freeCloth(scene) {   // the skirt must not follow the hands: cloth that is far from an arm hangs from the body instead
    scene.updateMatrixWorld(true); scene.traverse((o) => {
      if (!o.isSkinnedMesh) return; const N = o.skeleton.bones.map((b) => b.name.replace(/[._]/g, '')), at = o.skeleton.boneInverses.map((m) => new THREE.Vector3().setFromMatrixPosition(m.clone().invert())), id = (n) => N.indexOf(n), hips = id('hips'), chest = id('chest'), seg = {};
      for (const s of ['L', 'R']) { const a = at[id('upperarm' + s)], b = at[id('forearm' + s)], c = at[id('hand' + s)]; if (!a || !b || !c) return; seg[id('upperarm' + s)] = [a, b]; seg[id('forearm' + s)] = [b, c]; seg[id('hand' + s)] = [c, c.clone().addScaledVector(c.clone().sub(b).normalize(), 0.2)]; }
      const g = o.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, p = new THREE.Vector3(), l = new THREE.Line3(), q = new THREE.Vector3(), mid = (at[hips].y + at[chest].y) / 2;
      for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix); let k = 1, arm = 0; const w = [0, 1, 2, 3].map((c) => W.getComponent(i, c)), x = [0, 1, 2, 3].map((c) => I.getComponent(i, c)); let d = 9; for (const c of x) if (seg[c]) { l.set(...seg[c]); l.closestPointToPoint(p, true, q); d = Math.min(d, q.distanceTo(p)); } if (d > 8 || d < 0.08) continue; k = 1 - clamp((d - 0.08) / 0.08, 0, 1); for (let c = 0; c < 4; c++) if (seg[x[c]]) { arm += w[c] * (1 - k); w[c] *= k; } if (arm < 0.01) continue; const to = p.y < mid ? hips : chest; let s = x.findIndex((v, c) => v === to && w[c] > 0); if (s < 0) s = w.indexOf(Math.min(...w)); if (x[s] !== to) { arm += w[s]; w[s] = 0; x[s] = to; } w[s] += arm; for (let c = 0; c < 4; c++) { W.setComponent(i, c, w[c]); I.setComponent(i, c, x[c]); } }
      W.needsUpdate = I.needsUpdate = true;
    });
  }
  mat(def, extra = {}, opt = {}) {
    const u = Object.assign({}, this.U, { uTint: { value: new THREE.Vector3(1, 1, 1) }, uEmis: { value: 0 }, uGloss: { value: 0.15 }, uFade: { value: 1 } }, extra), d = {}; def.forEach((k) => { d[k] = 1; }); if (this.q === 0) d.HQ = 1; if (!this.post) d.DIRECT = 1;
    return new THREE.ShaderMaterial(Object.assign({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, defines: d }, opt));
  }
  prop(k) { const m = new THREE.Mesh(this.props[k], this.mat(['VCOL'])); m.userData.k = k; this.root.add(m); return m; }
  /* the close-up face of a monster (models/face_*.bin, made by tools/horror/make_faces.py): only for the moment it is in yours */
  async loadFace(k) {
    const F = this.faces || (this.faces = {}); if (F[k] || !/^(slk|crawler|guest|wax|nurse|naddaha)$/.test(k)) return; const b = await (await fetch(new URL('./models/face_' + k + '.bin', import.meta.url).href)).arrayBuffer(), [n, m] = new Uint32Array(b, 0, 2), g = new THREE.BufferGeometry(), I = new THREE.InterleavedBuffer(new Uint8Array(b, 8 + n * 8, n * 8), 8), J = new THREE.InterleavedBuffer(new Int8Array(b, 8 + n * 8, n * 8), 8);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int16Array(b, 8, n * 4), 4), 3, 0, true)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(J, 3, 0, true)); g.setAttribute('aJ', new THREE.InterleavedBufferAttribute(I, 1, 3, true)); g.setAttribute('aC', new THREE.InterleavedBufferAttribute(I, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, 8 + n * 16, m), 1)); F[k] = g;
  }
  mug(k) {   // → a mesh in front of everything, or null when its file never came
    const g = this.faces && this.faces[k]; if (!g) return null; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: FACE_V, fragmentShader: FACE_F, defines: this.post ? {} : { DIRECT: 1 }, uniforms: { uT: { value: 0 }, uJaw: { value: 0 }, uBad: { value: 0 }, uLit: { value: 1 }, uSide: { value: 1 }, uE: { value: new THREE.Vector4(...EYES[k]) } } })); m.frustumCulled = false; m.renderOrder = 90; m.onBeforeRender = (r) => r.clearDepth(); this.root.add(m); return m;
  }
  body(kind) {   // a rigged monster ready for engine.js to move
    const s = this.src[kind]; const map = {}; const clone = s.clone(true); let sk = null; const from = []; s.traverse((o) => from.push(o)); let i = 0; clone.traverse((o) => { map[from[i++].uuid] = o; });
    s.traverse((o) => { if (o.isSkinnedMesh) { const c = map[o.uuid]; const bones = o.skeleton.bones.map((b) => map[b.uuid]); c.bind(new THREE.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix); sk = c; } });
    const mat = this.mat(['VCOL'], {}, {}); if (sk) { sk.material = mat; sk.frustumCulled = false; } const g = new THREE.Group(); g.add(clone); clone.updateMatrixWorld(true);
    const B = {}; clone.traverse((o) => { if (o.isBone) { const w = new THREE.Quaternion(); o.getWorldQuaternion(w); B[o.name.replace(/[._]/g, '')] = { b: o, rest: o.quaternion.clone(), w, wi: w.clone().invert(), p: o.position.clone() }; } });
    this.root.add(g); return { g, B, mat, mesh: sk };
  }
  dispose() { removeEventListener('resize', this._rs); this.clear(); this.r.dispose(); this.r.domElement.remove(); }
  free(g) { g.parent.remove(g); g.traverse((o) => { if (o.material) o.material.dispose(); if (o.geometry && o.userData.own) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); if (this.lmTex) this.lmTex.dispose(); }
  clear() { if (!this.root) return; this.scene.remove(this.root); this.root.traverse((o) => { if (o.material && o.material.dispose) o.material.dispose(); if (o.geometry && o.userData.own) o.geometry.dispose(); }); if (this.lmTex) this.lmTex.dispose(); if (this.arr) this.arr.dispose(); this.root = null; }
  // ---------- build a level ----------
  /* keep = the same game goes on in a moved piece of an endless world: monsters, lamps already worked out and paint stay */
  build(M, keep) {
    if (keep) this.free(this.stat); else { this.clear(); this.root = new THREE.Group(); this.scene.add(this.root); } this.M = M; this.root.add(this.stat = new THREE.Group()); const { w, h, S, H } = M, U = this.U;
    U.uWorld.value.set(w * S, h * S); U.uS.value = S; U.uH.value = M.outdoor ? 40 : H; U.uAmb.value.fromArray(M.amb || [0.004, 0.004, 0.006]); U.uFog.value.fromArray(M.fog || [0, 0, 0, 0.03]); this.scene.background = new THREE.Color(...(M.fog || [0, 0, 0]).slice(0, 3)); if (!this.post) this.scene.background.convertLinearToSRGB(); this.bg = this.scene.background; this.bg2 = new THREE.Color(0.006, 0.006, 0.008); if (!this.post) this.bg2.convertLinearToSRGB();
    U.uPL.value.forEach((v) => v.set(0, 0, 0, 0));
    // the paint used in this level, in one texture array
    const used = [...new Set(M.zones.flatMap((z) => [z.wall, z.floor, z.ceil]).filter(Boolean))], id = Object.fromEntries(used.map((k, i) => [k, i]));
    if (!keep) { const data = new Uint8Array(TEX * TEX * 4 * used.length); used.forEach((k, i) => data.set(paintLayer(k), TEX * TEX * 4 * i)); const arr = this.arr = new THREE.DataArrayTexture(data, TEX, TEX, used.length); arr.wrapS = arr.wrapT = THREE.RepeatWrapping; arr.magFilter = THREE.LinearFilter; arr.minFilter = THREE.LinearMipmapLinearFilter; arr.generateMipmaps = true; arr.anisotropy = this.q === 0 ? 8 : 2; arr.needsUpdate = true; } const arr = this.arr;
    const gl = new Array(16).fill(0); used.forEach((k, i) => { gl[i] = LAYERS[k][0]; });
    const uni = { uTex: { value: arr }, uGl: { value: gl } };
    const mk = () => ({ p: [], n: [], u: [], l: [], i: [] }), wall = mk(), flo = mk(), cei = mk(), cap = mk();
    const quad = (G, a, b, c, d, n, uv, L) => { const o = G.p.length / 3; G.p.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) { G.n.push(...n); G.l.push(L); } G.u.push(...uv); G.i.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const open = (i, j) => i >= 0 && j >= 0 && i < w && j < h && M.cell[j * w + i] !== 1, F = 2.4;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i * S, z = j * S, X = x + S, Z = z + S;
      if (!open(i, j)) { let near = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (open(i + a, j + b)) near = 1; if (near && !M.outdoor) quad(cap, [x, H, Z], [X, H, Z], [X, H, z], [x, H, z], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], 0); if (!M.outdoor) continue; }
      const zn = M.zones[M.zone[j * w + i]], y = M.pit && M.pit[j * w + i] ? -M.pit[j * w + i] : 0;
      quad(flo, [x, y, Z], [X, y, Z], [X, y, z], [x, y, z], [0, 1, 0], [x / F, -Z / F, X / F, -Z / F, X / F, -z / F, x / F, -z / F], id[zn.floor]);
      if (M.outdoor) continue;
      quad(cei, [x, H, z], [X, H, z], [X, H, Z], [x, H, Z], [0, -1, 0], [x / F, z / F, X / F, z / F, X / F, Z / F, x / F, Z / F], id[zn.ceil]);
      const L = id[zn.wall], K = H, y0 = y, v0 = y / H;
      if (!open(i, j - 1)) quad(wall, [x, y0, z], [X, y0, z], [X, H, z], [x, H, z], [0, 0, 1], [x / K, v0, X / K, v0, X / K, 1, x / K, 1], L);
      if (!open(i, j + 1)) quad(wall, [X, y0, Z], [x, y0, Z], [x, H, Z], [X, H, Z], [0, 0, -1], [-X / K, v0, -x / K, v0, -x / K, 1, -X / K, 1], L);
      if (!open(i - 1, j)) quad(wall, [x, y0, Z], [x, y0, z], [x, H, z], [x, H, Z], [1, 0, 0], [-Z / K, v0, -z / K, v0, -z / K, 1, -Z / K, 1], L);
      if (!open(i + 1, j)) quad(wall, [X, y0, z], [X, y0, Z], [X, H, Z], [X, H, z], [-1, 0, 0], [z / K, v0, Z / K, v0, Z / K, 1, z / K, 1], L);
    }
    if (M.pit) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {   // banks between ground and a lower floor
      const d = M.pit[j * w + i]; if (!d) continue; const x = i * S, z = j * S, X = x + S, Z = z + S, L = id[M.zones[M.zone[j * w + i]].floor], q = (a, b) => { const k = (j + b) * w + i + a; return i + a >= 0 && j + b >= 0 && i + a < w && j + b < h && (M.outdoor || M.cell[k] !== 1) && !M.pit[k]; }, uv = [0, 0, S / F, 0, S / F, d / F, 0, d / F];
      if (q(0, -1)) quad(flo, [x, -d, z], [X, -d, z], [X, 0, z], [x, 0, z], [0, 0, 1], uv, L); if (q(0, 1)) quad(flo, [X, -d, Z], [x, -d, Z], [x, 0, Z], [X, 0, Z], [0, 0, -1], uv, L); if (q(-1, 0)) quad(flo, [x, -d, Z], [x, -d, z], [x, 0, z], [x, 0, Z], [1, 0, 0], uv, L); if (q(1, 0)) quad(flo, [X, -d, z], [X, -d, Z], [X, 0, Z], [X, 0, z], [-1, 0, 0], uv, L);
    }
    const geo = (G) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(G.u, 2)); g.setAttribute('aL', new THREE.Float32BufferAttribute(G.l, 1)); g.setIndex(G.i); return g; };
    const add = (G, def) => { const m = new THREE.Mesh(geo(G), this.mat(def, uni)); m.userData.own = 1; m.frustumCulled = false; this.stat.add(m); return m; };
    this.waterM = null; this.walls = add(wall, ['TILED', 'CUT']); this.floor = add(flo, ['TILED']); this.ceil = add(cei, ['TILED']); this.caps = add(cap, ['TILED', 'CUT', 'CAP']);
    if (M.water) {
      const G = mk(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (M.water[j * w + i]) { const x = i * S, z = j * S; quad(G, [x, 0, z + S], [x + S, 0, z + S], [x + S, 0, z], [x, 0, z], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], 0); }
      const m = this.waterM = new THREE.Mesh(geo(G), this.mat(['WATER'], {}, { transparent: true, depthWrite: false })); m.position.y = M.waterY ?? 0.18; m.material.uniforms.uTint.value.fromArray(M.waterCol || [0.05, 0.16, 0.16]); m.userData.own = 1; m.renderOrder = 3; this.stat.add(m);
    }
    if (M.outdoor) this.outdoor(M);
    this.instProps(M); this.shadows(M); this.lampMeshes(M); this.bake(M, keep); this.view(this.mode);
  }
  outdoor(M) {
    const { w, h, S } = M, P = []; const near = (i, j) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < w && y < h && M.cell[y * w + x] !== 1) return 1; } return 0; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (M.cell[j * w + i] === 1 && !(M.water && M.water[j * w + i]) && near(i, j)) for (let k = 0; k < (this.q > 1 ? 2 : 3); k++) { const r = Math.sin(i * 91.7 + j * 37.3 + k * 11) * 43758.5, f = r - Math.floor(r); P.push([(i + 0.2 + 0.6 * f) * S, (j + 0.2 + 0.6 * ((f * 7.13) % 1)) * S, k * 1.05 + f, 0.85 + f * 0.45]); }
    const t = new THREE.CanvasTexture(reedCard()); t.anisotropy = 4; const g = new THREE.PlaneGeometry(S * 1.5, 2.9); g.translate(0, 1.4, 0);
    const m = new THREE.InstancedMesh(g, this.mat(['MAP'], { uMap: { value: t }, uCell: { value: new THREE.Vector4(0, 0, 1, 1) } }, { side: THREE.DoubleSide }), P.length), o = new THREE.Object3D(); P.forEach((p, i) => { o.position.set(p[0], 0, p[1]); o.rotation.y = p[2]; o.scale.setScalar(p[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; this.root.add(m); this.reeds = m;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: this.U.uT }, defines: this.post ? {} : { DIRECT: 1 }, vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform float uT; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9,78.2,37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(d); vec3 c = mix(vec3(.018,.03,.036), vec3(.002,.004,.012), smoothstep(-.02,.5,n.y)); vec3 m = normalize(vec3(-.45,.36,-.8)); float k = dot(n, m); c += vec3(.55,.6,.5) * smoothstep(.9986,.9992,k) * (.75 + .25 * h(floor(n * 60.))); c += vec3(.05,.07,.07) * pow(max(k,0.), 60.) + vec3(.012,.018,.018) * pow(max(k,0.), 6.); vec3 q = floor(n * 150.); float s = h(q); if (s > .9975 && n.y > .05) c += vec3(.25,.28,.3) * (.6 + .4 * sin(uT * 2. + s * 900.)) * smoothstep(.5,.0,length(fract(n * 150.) - .5)); 
      #ifdef DIRECT
      c = pow(c, vec3(1./2.2));
      #endif
      gl_FragColor = vec4(c, 1.); }` })); sky.renderOrder = -1; sky.userData.own = 1; this.root.add(sky); this.sky = sky;
  }
  instProps(M) {
    const by = {}, o = new THREE.Object3D(); for (const p of M.props) if (!p.dyn) (by[p.k] = by[p.k] || []).push(p);
    for (const k in by) { if (!this.props[k]) { console.warn('no prop', k); continue; } const L = by[k], m = new THREE.InstancedMesh(this.props[k], this.mat(['VCOL']), L.length); L.forEach((p, i) => { o.position.set(p.x, p.y || 0, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.scale.setScalar(p.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.computeBoundingSphere(); this.stat.add(m); }
    for (const p of M.props) if (p.dyn) { p.m = this.prop(p.k); this.stat.add(p.m); p.m.position.set(p.x, p.y || 0, p.z); p.m.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); p.m.scale.setScalar(p.s || 1); }
  }
  blobTex() { if (this._bt) return this._bt; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.85)'); q.addColorStop(0.55, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (this._bt = new THREE.CanvasTexture(c)); }
  blob(r) { const m = new THREE.Mesh(this._bg || (this._bg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: this.blobTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.scale.set(r, 1, r); m.position.y = 0.015; m.renderOrder = 1; this.root.add(m); return m; }
  shadows(M) {   // a soft dark patch under furniture
    const L = M.props.filter((p) => !p.dyn && !p.y && this.props[p.k] && !/glass|file|window|frame|poster/.test(p.k)); if (!L.length) return; const o = new THREE.Object3D(), b = this.blob(1); this.root.remove(b); const m = new THREE.InstancedMesh(b.geometry, b.material, L.length);
    L.forEach((p, i) => { const q = this.props[p.k].boundingBox, s = p.s || 1; o.position.set(p.x, 0.012, p.z); o.rotation.set(0, p.ry || 0, 0); o.scale.set((q.max.x - q.min.x) * 1.3 * s + 0.12, 1, (q.max.z - q.min.z) * 1.3 * s + 0.12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.renderOrder = 1; m.frustumCulled = false; this.stat.add(m);
  }
  lampMeshes(M) {
    this.lampI = {}; const o = new THREE.Object3D(); for (const st of ['panel', 'bulb', 'lantern']) {
      const L = M.lamps.filter((l) => (l.st || 'panel') === st); if (!L.length) continue; const g = this.props[st].clone(), e = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); g.setAttribute('aE', e); const m = new THREE.InstancedMesh(g, this.mat(['VCOL', 'INST_E']), L.length);
      L.forEach((l, i) => { l._i = i; o.position.set(l.x, st === 'lantern' ? (l.y || 0) : M.H, l.z); o.rotation.y = l.ry || 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; m.userData.own = 1; this.stat.add(m); this.lampI[st] = { m, e };
    }
  }
  // ---------- light map ----------
  bake(M, keep) {
    const K = M.S > 1 ? 4 : 3, W = M.w * K, H = M.h * K, t = M.S / K, solid = new Uint8Array(W * H), F = new Uint8Array(W * H * 4); this.lk = { K, W, H, t, solid }; this.acc = new Float32Array(W * H * 3); this.px = F;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = M.cell[(y / K | 0) * M.w + (x / K | 0)]; solid[y * W + x] = c === 1 && !M.outdoor ? 1 : 0; }
    // soft "how close is a wall" in the alpha channel: corners get darker
    const s2 = new Float32Array(W * H), wa = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wa[y * W + x] = M.cell[(y / K | 0) * M.w + (x / K | 0)] === 1 ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = clamp(x + a, 0, W - 1), Y = clamp(y + b, 0, H - 1), k = a || b ? 1 : 3; s += wa[Y * W + X] * k; n += k; } s2[y * W + x] = s / n; }
    for (let i = 0; i < W * H; i++) F[i * 4 + 3] = s2[i] * 255;
    const tex = this.lmTex = new THREE.DataTexture(F, W, H, THREE.RGBAFormat, THREE.UnsignedByteType); tex.magFilter = tex.minFilter = THREE.LinearFilter; this.U.uLM.value = tex;
    for (const l of M.lamps) { l.col = l.col || [1, 0.9, 0.7]; l.int = l.int ?? 1; if (l.on === undefined) l.on = true; const was = l.cur || 0; l.cur = 0; if (!keep) l.patch = null; else if (l.patch && was) this.setLamp(l, was); }
    if (!keep) this.tickLamps(0, true); else this.dirty = true;
  }
  patch(l) {   // what this lamp reaches
    const { W, H, t, solid } = this.lk, R = l.r || 7.5, x0 = Math.max(0, Math.floor((l.x - R) / t)), y0 = Math.max(0, Math.floor((l.z - R) / t)), x1 = Math.min(W - 1, Math.ceil((l.x + R) / t)), y1 = Math.min(H - 1, Math.ceil((l.z + R) / t)), w = x1 - x0 + 1, h = y1 - y0 + 1, P = new Float32Array(w * h), hh = l.h ?? (this.M.H * 0.75), out = this.M.outdoor, off = out ? [[0, 0]] : [[-0.22, 0], [0.22, 0.1], [0, -0.24], [0.05, 0.24]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (solid[(y + y0) * W + x + x0]) continue; const px = (x + x0 + 0.5) * t, pz = (y + y0 + 0.5) * t, dx = l.x - px, dz = l.z - pz, d = Math.hypot(dx, dz); if (d >= R) continue; let v = 0;
      for (const o of off) { const ax = dx + o[0], az = dz + o[1], n = Math.ceil(Math.hypot(ax, az) / (t * 0.7)); let ok = 1; for (let i = 1; i < n; i++) { const X = Math.floor((px + ax * i / n) / t), Y = Math.floor((pz + az * i / n) / t); if (X < 0 || Y < 0 || X >= W || Y >= H || solid[Y * W + X]) { ok = 0; break; } } v += ok; }
      const f = 1 - (d / R) ** 2; P[y * w + x] = v / off.length * f * f * 5.2 / (1 + (d * d + hh * hh) * 0.55);
    }
    // the bounce: light creeps a little round corners, never through walls
    let A = P.slice(); const N = new Float32Array(w * h); for (let it = 0; it < 9; it++) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (solid[(y + y0) * W + x + x0]) { N[i] = 0; continue; } let s = 0, n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h || solid[(Y + y0) * W + X + x0]) continue; s += A[Y * w + X]; n++; } N[i] = n ? A[i] * 0.3 + s / n * 0.7 : A[i]; } A.set(N); }
    for (let i = 0; i < P.length; i++) P[i] = P[i] * 0.82 + A[i] * 0.34;
    for (let it = 0; it < 2; it++) { N.set(P); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!solid[(y + y0) * W + x + x0] || P[i]) continue; let s = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = P[Y * w + X]; if (v) { s += v; n++; } } if (n) N[i] = s / n; } P.set(N); }
    l.patch = { x0, y0, w, h, P };
  }
  setLamp(l, v) {
    const d = v - l.cur; if (Math.abs(d) < 0.004) return; if (!l.patch) { if (v <= 0 || this.budget-- <= 0) return; this.patch(l); } l.cur = v; const { W } = this.lk, p = l.patch, a = this.acc, r = l.col[0] * d, g = l.col[1] * d, b = l.col[2] * d;
    for (let y = 0; y < p.h; y++) { let o = ((y + p.y0) * W + p.x0) * 3, i = y * p.w; for (let x = 0; x < p.w; x++, i++, o += 3) { const q = p.P[i]; if (q) { a[o] += r * q; a[o + 1] += g * q; a[o + 2] += b * q; } } }
    const I = this.lampI[l.st || 'panel']; if (I) { const k = (l.st === 'bulb' ? 2.4 : l.st === 'lantern' ? 1.3 : 1.5) * v; I.e.setXYZ(l._i, l.col[0] * k, l.col[1] * k, l.col[2] * k); I.e.needsUpdate = true; } this.dirty = true;
  }
  tickLamps(T, all) {
    const calm = this.calm; this.budget = all ? 1e9 : 3; for (const l of this.M.lamps) { let v = l.on ? l.int : 0; if (l.on && l.flick && !calm) { const n = Math.sin(T * 11 + l.x * 7) + Math.sin(T * 27.3 + l.z * 5) + Math.sin(T * 3.1 + l.x); v *= n > 1.1 - l.flick ? 0.08 : 0.85 + 0.15 * Math.sin(T * 60 + l.x); } if (all || l.on || l.cur > 0) this.setLamp(l, all ? v : lerp(l.cur, v, l.flick ? 0.8 : 0.45) * (Math.abs(l.cur - v) < 0.01 ? 0 : 1) + (Math.abs(l.cur - v) < 0.01 ? v : 0)); }
    if (this.dirty) { const a = this.acc, F = this.px; for (let i = 0, j = 0; i < a.length; i += 3, j += 4) { for (let k = 0; k < 3; k++) { const v = a[i + k]; F[j + k] = v <= 0 ? 0 : v >= 4 ? 255 : Math.sqrt(v / 4) * 255; } } this.lmTex.needsUpdate = true; this.dirty = false; }
  }
  lightAt(x, z) { const { W, H, t } = this.lk, i = (clamp(z / t | 0, 0, H - 1) * W + clamp(x / t | 0, 0, W - 1)) * 3; return this.acc[i] * 0.3 + this.acc[i + 1] * 0.55 + this.acc[i + 2] * 0.15; }
  // ---------- three ways to look ----------
  view(m) { this.mode = m; const flat = m !== '3d'; this.cam = m === '3d' ? this.fp : m === 'flat' ? this.fl : this.td; this.U.uFlat.value = flat ? 1 : 0; if (this.bg) this.scene.background = flat && !this.M.outdoor ? this.bg2 : this.bg; if (this.M) this.U.uAmb.value.fromArray(this.M.amb || [0.004, 0.004, 0.006]).multiplyScalar(flat ? 3.4 : 1); this.U.uCut.value = flat ? (m === 'flat' ? 1.25 : 0.95) : 99; if (this.ceil) { this.ceil.visible = !flat; this.caps.visible = flat; for (const k of ['panel', 'bulb']) if (this.lampI[k]) this.lampI[k].m.visible = !flat; } }
  place(P) {
    const U = this.U, y = P.y; if (this.mode === '3d') { const c = this.fp; c.position.set(P.x + (P.bx || 0), y, P.z); c.rotation.set(P.pitch, P.yaw, P.roll || 0, 'YXZ'); }
    else if (this.mode === 'flat') { this.fl.position.set(P.x, 7.4, P.z + 6.2); this.fl.lookAt(P.x, 0.6, P.z - 0.4); } else { this.td.position.set(P.x, 17, P.z + 7.4); this.td.lookAt(P.x, 0.4, P.z); }
    U.uEye.value.copy(this.cam.position); U.uPP.value.set(P.x, 1.0, P.z); const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), cp = this.mode === '3d' ? Math.cos(P.pitch) : 1;
    U.uFD.value.set(fx * cp, this.mode === '3d' ? Math.sin(P.pitch) : -0.09, fz * cp).normalize(); U.uFP.value.set(P.x, this.mode === '3d' ? y - 0.12 : 1.15, P.z);
    if (this.sky) this.sky.position.set(P.x, 0, P.z);
  }
  render(T) {
    const r = this.r, f = this.fx; this.U.uT.value = T; r.setRenderTarget(this.post ? this.A : null); r.clear(); r.render(this.scene, this.cam);
    if (!this.post) { const o = String(1 - Math.min(1, f.dark)); if (o !== this._o) this.r.domElement.style.opacity = this._o = o; return; } const q = (m, t) => { this.qm.material = m; r.setRenderTarget(t); r.render(this.qs, this.qc); }, b = this.bm.uniforms, w = this.B[0].width, h = this.B[0].height;
    b.tA.value = this.A.texture; b.uTh.value = 0.75; b.uD.value.set(1.6 / w, 0); q(this.bm, this.B[0]); b.tA.value = this.B[0].texture; b.uTh.value = 0; b.uD.value.set(0, 1.6 / h); q(this.bm, this.B[1]);
    const p = this.pm.uniforms; p.uT.value = T % 100; p.uFear.value = f.fear; p.uVhs.value = f.vhs; p.uDark.value = f.dark; p.uCamera.value = f.camera; p.uRed.value = f.red; p.uGrade.value.fromArray(f.grade); q(this.pm, null);
  }
  hero() {   // flat paper player for the "flat" and 2D looks
    const c = heroSheet(), t = new THREE.CanvasTexture(c); t.anisotropy = 4; const g = new THREE.PlaneGeometry(1.2, 1.8); g.translate(0, 0.9, 0); const cell = new THREE.Vector4(0, 0, 0.25, 0.25), m = new THREE.Mesh(g, this.mat(['MAP'], { uMap: { value: t }, uCell: { value: cell } }, { side: THREE.DoubleSide })); m.userData.own = 1; this.root.add(m); const b = this.blob(0.9);
    return { m, b, set: (P, T, moving) => { const on = this.mode !== '3d'; m.visible = b.visible = on; if (!on) return; m.position.set(P.x, P.gy || 0, P.z); b.position.set(P.x, 0.02 + (P.gy || 0), P.z); m.rotation.x = this.mode === 'flat' ? -0.35 : -0.75; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), side = Math.abs(fx) > Math.abs(fz), row = side ? 1 : fz > 0 ? 0 : 2, f = moving ? (T * 8 | 0) % 4 : 0; m.scale.x = side && fx < 0 ? -1 : 1; cell.set(f * 0.25, 0.75 - row * 0.25, 0.25, 0.25); m.material.uniforms.uEmis.value = 0.12; } };
  }
}
export { THREE, lerp, clamp };
