// DINOSPEAR 3D kit V04 (V04: the dino is the Blender model hero_dino.glb; V03: V03: post = shared ds_gfx3d cinema pass with AO + god-rays; V02: rbox is now exactly w×h×d) — shared by the 3D copies of the 2D games (dash3d, duel3d, arcade3d, versus3d).
// three.js r169 (same as engine.js). Gives: renderer with filmic tone mapping + soft shadows, gradient sky, sun/fill/rim lights,
// cached PBR materials, a pooled glowing-particle system, a cute 3D dino builder, bloom on strong devices, and AR/EN helpers.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { THREE };

// ---------- language + storage ----------
let lang = 'ar';
try { lang = localStorage.getItem('aser_lang') || 'ar'; } catch (e) {}
if (lang !== 'en') lang = 'ar';
export const L = () => lang;
export const T = (en, ar) => (lang === 'en' ? en : ar);
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'ar';
  try { localStorage.setItem('aser_lang', lang); } catch (e) {}
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = lang === 'en' ? el.dataset.en : el.dataset.ar; });
}
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
export const IS_PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
const qParam = new URLSearchParams(location.search).get('q');
export const QUALITY = qParam !== null && /^[0-3]$/.test(qParam) ? +qParam : store.get('ds_q', IS_PHONE ? 1 : 0);

// ---------- sound (tiny synth, no files) ----------
let ac = null;
export function beep(f, d, type, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.value = f; g.gain.value = vol || 0.035;
    o.connect(g); g.connect(ac.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (d || 0.1)); o.stop(ac.currentTime + (d || 0.1) + 0.02);
  } catch (e) {}
}

// ---------- renderer ----------
export function makeRenderer(canvas, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: QUALITY < 2, alpha: !!opts.alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, [1.5, 1.25, 1, 0.85][QUALITY] || 1));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = opts.exposure || 1.05;
  r.shadowMap.enabled = QUALITY < 2; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setSize(innerWidth, innerHeight, false);
  return r;
}

// gradient sky dome (top colour → horizon colour) with a soft sun glow
export function skyDome(top, bottom, sunDir) {
  const g = new THREE.SphereGeometry(400, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, bot: { value: new THREE.Color(bottom) }, sun: { value: (sunDir || new THREE.Vector3(0.4, 0.5, -0.6)).clone().normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 sun; varying vec3 vP;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1.,0.)), f.x), mix(h2(i+vec2(0.,1.)), h2(i+vec2(1.,1.)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += vn(p)*a; p = p*2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
      void main(){ vec3 d = normalize(vP); float h = clamp(d.y*0.5+0.5,0.0,1.0); vec3 c = mix(bot, top, pow(h,1.4)); float s = max(dot(d, sun),0.0);
        c += vec3(1.0,0.85,0.6)*pow(s,64.0)*0.9 + vec3(1.0,0.7,0.4)*pow(s,6.0)*0.12;
        if (d.y > 0.) { vec2 p = d.xz/(d.y+.12)*.9; float n = fbm(p); float m = smoothstep(.5,.78,n)*smoothstep(0.,.22,d.y);
          float lit = clamp((n - fbm(p + sun.xz*.06))*6. + .6, 0., 1.);
          vec3 cc = mix(vec3(1.), bot, .2)*mix(.75,1.08,lit) + vec3(1.,.85,.6)*pow(s,5.)*.5; c = mix(c, cc, m*.85); }
        gl_FragColor = vec4(c,1.0); }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = -10; mesh.frustumCulled = false;
  return mesh;
}

// a full lit scene: sky, fog, hemisphere + sun (shadows) + rim light
export function makeScene(o = {}) {
  const scene = new THREE.Scene();
  const top = o.sky ? o.sky[0] : 0x1e3a8a, bot = o.sky ? o.sky[1] : 0xfbbf24;
  scene.background = new THREE.Color(bot);
  if (o.fog !== false) scene.fog = new THREE.Fog(bot, o.fogNear || 40, o.fogFar || 160);
  const sunDir = new THREE.Vector3(...(o.sunDir || [0.5, 0.8, 0.45])).normalize();
  if (o.dome !== false) scene.add(skyDome(top, bot, sunDir));
  const hemi = new THREE.HemisphereLight(o.hemiTop || 0xdbeafe, o.hemiBot || 0x3f2d20, o.hemi || 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunCol || 0xfff1d6, o.sunI || 2.4);
  sun.position.copy(sunDir).multiplyScalar(60);
  sun.castShadow = QUALITY < 2;
  const sz = o.shadowSize || 30, ms = IS_PHONE ? 1024 : 2048;
  sun.shadow.mapSize.set(ms, ms);
  Object.assign(sun.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 1, far: 160 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun); scene.add(sun.target);
  const rim = new THREE.DirectionalLight(o.rimCol || 0x93c5fd, o.rimI || 0.9); rim.position.set(-30, 20, -40); scene.add(rim);
  return { scene, sun, hemi, rim };
}

// keep the shadow box centred on what matters (the player)
export function followSun(sun, x, y, z) {
  const d = sun.position.clone().sub(sun.target.position);
  sun.target.position.set(x, y, z); sun.position.copy(sun.target.position).add(d);
}

// V03: the shared DINOSPEAR cinema pass (ds_gfx3d.js): bloom + ambient occlusion + sun god-rays + colour grade + sharpen.
// The kit keeps its own sky dome and rim light. Falls back to plain rendering at quality 3 or if the module fails.
export function makePost(renderer, scene, camera, o = {}) {
  if (QUALITY < 3 && o.bloom !== false) {
    let sun = null; scene.traverse(x => { if (!sun && x.isDirectionalLight && x.castShadow) sun = x; });
    import('./ds_gfx3d.js?v=V04').then(m => {
      const G = m.install(renderer, scene, sun, { level: QUALITY }, { sky: false, rim: false, aoRadius: o.aoRadius || 1.1 });
      if (G && o.strength) G.bloom = Math.min(0.75, 0.25 + o.strength * 0.4);
    }).catch(e => console.warn('ds_gfx3d', e));
  }
  return { render() { renderer.render(scene, camera); }, setSize() {}, set camera(c) { camera = c; } };
}

// ---------- materials (cached) ----------
const MATS = new Map();
export function mat(color, o = {}) {
  const key = color + '|' + JSON.stringify(o);
  if (MATS.has(key)) return MATS.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.r != null ? o.r : 0.55, metalness: o.m || 0,
    emissive: o.e != null ? o.e : 0x000000, emissiveIntensity: o.ei != null ? o.ei : 1,
    transparent: o.op != null, opacity: o.op != null ? o.op : 1, flatShading: !!o.flat
  });
  MATS.set(key, m); return m;
}
export function glowMat(color, op) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op == null ? 0.9 : op, blending: THREE.AdditiveBlending, depthWrite: false });
}
// a tiled ground texture made on a canvas (checker + noise), so floors are never flat colour
export function groundTex(a, b, n, noise) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), s = 256 / (n || 4);
  for (let i = 0; i < (n || 4); i++) for (let j = 0; j < (n || 4); j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); }
  for (let k = 0; k < (noise || 900); k++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + (Math.random() * 0.06) + ')'; x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 2 + Math.random() * 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function box(w, h, d, m) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = true; o.receiveShadow = true; return o; }
export function ball(r, m, seg) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg || 20, Math.max(8, (seg || 20) * 0.6 | 0)), m); o.castShadow = true; o.receiveShadow = true; return o; }
export function cyl(rt, rb, h, m, seg) { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), m); o.castShadow = true; o.receiveShadow = true; return o; }
// a rounded box (soft edges look much better under light than sharp boxes)
export function rbox(w, h, d, r, m) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  // the bevel grows the shape by r on every side, so the shape itself is w-2r × h-2r (final size = exactly w × h × d)
  const iw = w - 2 * r, ih = h - 2 * r, c = Math.min(r * 0.6, iw / 2.01, ih / 2.01);
  const s = new THREE.Shape(), x = -iw / 2 + c, y = -ih / 2 + c, ww = iw - 2 * c, hh = ih - 2 * c;
  { const r0 = r; r = c;
  s.moveTo(x, y - r); s.lineTo(x + ww, y - r); s.quadraticCurveTo(x + ww + r, y - r, x + ww + r, y); s.lineTo(x + ww + r, y + hh);
  s.quadraticCurveTo(x + ww + r, y + hh + r, x + ww, y + hh + r); s.lineTo(x, y + hh + r); s.quadraticCurveTo(x - r, y + hh + r, x - r, y + hh);
  s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r);
  r = r0; }
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.98, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o;
}

// ---------- glowing particles (one pooled InstancedMesh, additive) ----------
export function makeParticles(scene, max) {
  max = max || 600;
  const geo = new THREE.SphereGeometry(1, 6, 4);
  const m = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexColors: false });
  const im = new THREE.InstancedMesh(geo, m, max); im.frustumCulled = false; im.count = 0;
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  scene.add(im);
  const P = []; const dummy = new THREE.Object3D(), col = new THREE.Color();
  return {
    mesh: im,
    burst(x, y, z, color, n, speed, size, grav, life) {
      col.set(color);
      for (let i = 0; i < n; i++) {
        if (P.length >= max) P.shift();
        const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), s = (speed || 6) * (0.35 + Math.random() * 0.65);
        P.push({ x, y, z, vx: Math.sin(b) * Math.cos(a) * s, vy: Math.cos(b) * s * 0.8 + (speed || 6) * 0.25, vz: Math.sin(b) * Math.sin(a) * s, t: 0, life: (life || 0.6) * (0.6 + Math.random() * 0.6), s: (size || 0.12) * (0.6 + Math.random() * 0.8), r: col.r, g: col.g, b: col.b, grav: grav == null ? 9 : grav });
      }
    },
    trail(x, y, z, color, size, life) { col.set(color); if (P.length >= max) P.shift(); P.push({ x, y, z, vx: 0, vy: 0.3, vz: 0, t: 0, life: life || 0.3, s: size || 0.15, r: col.r, g: col.g, b: col.b, grav: 0 }); },
    update(dt) {
      let n = 0;
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) P.splice(i, 1); }
      for (const p of P) {
        p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.97; p.vz *= 0.97;
        const k = 1 - p.t / p.life;
        dummy.position.set(p.x, p.y, p.z); dummy.scale.setScalar(Math.max(0.001, p.s * k)); dummy.updateMatrix();
        im.setMatrixAt(n, dummy.matrix); im.instanceColor.setXYZ(n, p.r * k * 1.6, p.g * k * 1.6, p.b * k * 1.6); n++;
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    },
    clear() { P.length = 0; im.count = 0; }
  };
}

// ---------- the DINOSPEAR dino, in 3D (faces +X; ~1.6 tall) ----------
export function dino(color, o = {}) {
  const g = new THREE.Group(), body = mat(color, { r: 0.45 }), belly = mat(o.belly || 0xfef3c7, { r: 0.6 }), dark = mat(0x0b0b12, { r: 0.3 }), white = mat(0xffffff, { r: 0.2 });
  const torso = ball(0.5, body); torso.scale.set(1.05, 1, 0.85); torso.position.y = 0.75; g.add(torso);
  const bel = ball(0.36, belly); bel.scale.set(0.8, 0.95, 0.7); bel.position.set(0.2, 0.7, 0); g.add(bel);
  const head = ball(0.38, body); head.scale.set(1.15, 0.95, 0.9); head.position.set(0.45, 1.35, 0); g.add(head);
  const snout = ball(0.22, body); snout.scale.set(1.3, 0.8, 0.9); snout.position.set(0.78, 1.27, 0); g.add(snout);
  for (const s of [-1, 1]) {
    const e = ball(0.11, white, 12); e.position.set(0.66, 1.47, s * 0.19); g.add(e);
    const p = ball(0.06, dark, 10); p.position.set(0.75, 1.48, s * 0.21); g.add(p);
    const leg = rbox(0.26, 0.42, 0.24, 0.08, body); leg.position.set(0.05, 0.22, s * 0.25); g.add(leg); g.userData['leg' + (s < 0 ? 'L' : 'R')] = leg;
    const arm = rbox(0.12, 0.26, 0.1, 0.04, body); arm.position.set(0.45, 0.78, s * 0.33); arm.rotation.z = -0.6; g.add(arm);
  }
  const tail = cyl(0.04, 0.26, 0.8, body, 10); tail.rotation.z = Math.PI / 2 + 0.45; tail.position.set(-0.62, 0.62, 0); g.add(tail); g.userData.tail = tail;
  const sp = mat(o.spikes || 0xfde047, { r: 0.4 });
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), sp); c.position.set(0.35 - i * 0.28, 1.25 - i * 0.12 + (i === 0 ? 0.35 : 0), 0); c.rotation.z = 0.3 * i; c.castShadow = true; g.add(c); }
  if (o.scarf) { const sc = cyl(0.3, 0.32, 0.1, mat(o.scarf, { r: 0.7 }), 16); sc.position.set(0.35, 1.08, 0); sc.rotation.z = -0.4; sc.userData.keep = 1; g.add(sc); }
  g.userData.t = 0;
  heroGLB(g, color, o);
  return g;
}
// V04 (14/12, V2.18): the dino is now the Blender model assets/models/game/hero_dino.glb (made by blender_src/make_game_kit.py).
// dino() still returns at once with the simple shape, then the Blender dino takes its place as soon as the file is loaded
// (one download, every dino after that is a clone). Its parts legL / legR / armL / armR / tail move like before.
// localStorage ds_blender = 'off' keeps the old shape.
let heroP = null;
function loadHero() {
  if (!heroP) heroP = new Promise((res) => {
    try { new GLTFLoader().load(new URL('../assets/models/game/hero_dino.glb?v=V01', import.meta.url).href, (gl) => res(gl.scene), undefined, () => res(null)); } catch (e) { res(null); }
  });
  return heroP;
}
function heroGLB(g, color, o) {
  try { if (localStorage.getItem('ds_blender') === 'off') return; } catch (e) {}
  loadHero().then((src) => {
    if (!src) return;
    const m = src.clone(true), cols = { Paint: color, Belly: o.belly || 0xfef3c7, Spike: o.spikes || 0xfde047 }, made = {};
    m.traverse((n) => {
      if (!n.isMesh) return;
      n.castShadow = true; n.receiveShadow = true;
      const fix = (mt) => { const base = (mt.name || '').replace(/\.\d+$/, ''); if (cols[base] == null) return mt; if (!made[base]) { made[base] = mt.clone(); made[base].color.set(cols[base]); } return made[base]; };
      n.material = Array.isArray(n.material) ? n.material.map(fix) : fix(n.material);
    });
    const keep = g.children.filter((c) => c.userData.keep);
    while (g.children.length) g.remove(g.children[0]);
    g.add(m); keep.forEach((c) => g.add(c));
    const u = g.userData;
    for (const k of ['legL', 'legR', 'armL', 'armR', 'tail']) u[k] = m.getObjectByName(k) || null;
    u.blender = true;
  });
}
// little run/idle animation for the dino
export function animDino(g, dt, speed, air) {
  const u = g.userData; u.t += dt * (2 + Math.abs(speed) * 1.4);
  const s = air ? 0.6 : Math.min(1, Math.abs(speed) / 4);
  if (u.legL) { u.legL.rotation.z = Math.sin(u.t * 3) * 0.7 * s; u.legR.rotation.z = -Math.sin(u.t * 3) * 0.7 * s; }
  if (u.tail) u.tail.rotation.y = Math.sin(u.t * 1.5) * 0.3;
  if (u.armL && u.armR) { u.armL.rotation.z = -Math.sin(u.t * 3) * 0.5 * s; u.armR.rotation.z = Math.sin(u.t * 3) * 0.5 * s; }
}

// a soft round shadow blob (cheap, also works with shadows off)
export function blobShadow(r) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
}

// text on a sprite (names, damage numbers, "YOU")
export function textSprite(s, color, size) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 64;
  x.font = '900 40px system-ui,Segoe UI,Tahoma'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#0b0b12';
  x.strokeText(s, 128, 34); x.fillStyle = color || '#fff'; x.fillText(s, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  sp.scale.set((size || 1) * 4, (size || 1), 1); sp.renderOrder = 20; return sp;
}

// camera shake helper
export function shakeCam(cam, amount) { if (amount <= 0) return; cam.position.x += (Math.random() - 0.5) * amount; cam.position.y += (Math.random() - 0.5) * amount; }

// let classic (non-module) game scripts use the kit too
window.G3D = { THREE, makeRenderer, makeScene, makePost, followSun, skyDome, mat, glowMat, groundTex, box, ball, cyl, rbox, makeParticles, dino, animDino, blobShadow, textSprite, shakeCam, beep, T, L, setLang, store, IS_PHONE, QUALITY };
window.dispatchEvent(new Event('g3d-ready'));
