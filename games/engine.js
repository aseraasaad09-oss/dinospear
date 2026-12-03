// DINOSPEAR mini-game engine V01 — shared by Zombie Lab and Hide & Seek
// three.js scene, blocky characters, wall collision, line of sight, phone joystick + keyboard, AR/EN text
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { install as dsGfx } from './ds_gfx3d.js?v=V63';   // graphics V01: sky, bloom, colour grade, vignette
export { THREE };

// ---------- models made in Blender (games/models/*.glb) ----------
const MODELS = {};
export async function preload(names) {
  const l = new GLTFLoader();
  await Promise.all(names.map(n => new Promise(res => {
    if (MODELS[n]) return res();
    l.load(new URL('models/' + n + '.glb', import.meta.url).href, g => { MODELS[n] = g.scene; res(); }, undefined, () => res());
  })));
}
export const hasModel = n => !!MODELS[n];
// a fresh copy; colours = { MaterialName: 0xrrggbb } (Skin, Shirt, Pants, Hair …)
export function model(n, colours) {
  if (!MODELS[n]) return null;
  const m = MODELS[n].clone(true);
  m.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const nm = o.material && o.material.name;
    if (colours && nm in colours) { o.material = o.material.clone(); o.material.color.set(colours[nm]); }
  });
  return m;
}

// ---------- language ----------
let lang = 'ar';
try { lang = localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang') || 'ar'; } catch (e) {}
if (lang !== 'en') lang = 'ar';
export const L = () => lang;
export const T = (en, ar) => (lang === 'en' ? en : ar);
export function setLang(l) {
  lang = l; try { localStorage.setItem('aser_lang', l); } catch (e) {}
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = l === 'en' ? el.dataset.en : el.dataset.ar; });
}
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

// ---------- scene ----------
export function makeWorld(opts) {
  const o = Object.assign({ sky: 0x0b1020, fog: 0x0b1020, fogNear: 18, fogFar: 60, ambient: 0.55, sun: 1.1 }, opts || {});
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'gl';
  document.getElementById('app').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.sky);
  // soft studio reflections: materials look rounder and richer (cheap, built once)
  import('three/addons/environments/RoomEnvironment.js').then(m => { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new m.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; }).catch(() => {});
  scene.fog = new THREE.Fog(o.fog, o.fogNear, o.fogFar);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, o.ambient));
  const sun = new THREE.DirectionalLight(0xffffff, o.sun);
  sun.position.set(18, 30, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = sun.shadow.camera; s.left = -40; s.right = 40; s.top = 40; s.bottom = -40; s.far = 90;
  scene.add(sun); scene.add(sun.target);
  dsGfx(renderer, scene, sun);   // graphics V01 (ds_gfx3d.js) — before any lag-fix wrapper so that wrapper still sees one render per frame
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < h ? 68 : 55; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  autoQuality(renderer, sun);
  return { renderer, scene, camera, sun };
}

// ---------- auto quality (player idea: "less lag") ----------
// Watches real frame time; if the game is slow it lowers resolution, then shadows, step by step.
// The level is remembered per device (ds_gfx_lvl), so the next game starts already light.
// Levels: 0 full • 1 lighter pixels • 2 small soft shadows • 3 no shadows, low pixels.
function autoQuality(renderer, sun) {
  const touch = matchMedia('(pointer:coarse)').matches;
  let lvl = 0; try { lvl = +localStorage.getItem('ds_gfx_lvl') || 0; } catch (e) {}
  if (touch && lvl < 1) lvl = 1;               // phones start one step lighter
  const apply = () => {
    const dpr = devicePixelRatio || 1;
    renderer.setPixelRatio([Math.min(dpr, 2), Math.min(dpr, 1.5), Math.min(dpr, 1), Math.min(dpr, 0.8)][lvl]);
    const ms = [2048, 1536, 1024, 512][lvl];
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    renderer.shadowMap.type = lvl >= 2 ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.shadowMap.enabled = lvl < 3; renderer.shadowMap.needsUpdate = true;
    renderer.setSize(innerWidth, innerHeight, false);
    try { localStorage.setItem('ds_gfx_lvl', String(lvl)); } catch (e) {}
  };
  apply();
  const orig = renderer.render.bind(renderer);
  let last = 0, sum = 0, n = 0, good = 0;
  renderer.render = function (s, c) {
    const now = performance.now();
    if (last && !document.hidden) {
      const d = now - last;
      if (d < 250) { sum += d; n++; }            // ignore pauses / tab switches
      if (n >= 90) {
        const avg = sum / n; sum = 0; n = 0;
        if (avg > 30 && lvl < 3) { lvl++; good = 0; apply(); }
        else if (avg < 17 && lvl > (touch ? 1 : 0)) { if (++good >= 6) { lvl--; good = 0; apply(); } }
        else good = 0;
      }
    }
    last = now;
    return orig(s, c);
  };
}

// ---------- materials & boxes ----------
const matCache = {};
export function mat(color, extra) {
  const key = color + JSON.stringify(extra || {});
  if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, metalness: 0.05 }, extra || {}));
  return matCache[key];
}
// walls[] holds 2D rectangles {x0,z0,x1,z1} for collision and sight
export const walls = [];
export function box(scene, x, z, w, d, h, color, o) {
  o = o || {};
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, o.mat));
  m.position.set(x, (o.y || 0) + h / 2, z);
  m.castShadow = o.shadow !== false; m.receiveShadow = true;
  scene.add(m);
  if (o.solid !== false) walls.push({ x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2, tall: h > 1.2, mesh: m });
  return m;
}
export function floor(scene, w, d, color, tile) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const col = new THREE.Color(color);
  g.fillStyle = '#' + col.getHexString(); g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(8, 8, 120, 120); g.fillRect(136, 136, 112, 112);
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(w / (tile || 2), d / (tile || 2)); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m;
}

// ---------- blocky character ----------
export function makeChar(c) {
  c = Object.assign({ skin: 0xf2c49b, shirt: 0x2563eb, pants: 0x1e293b, hair: 0x3b2314, eyes: 0x111111, glow: null }, c || {});
  if (MODELS.person) return charFromModel(c);
  const g = new THREE.Group();
  const part = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const body = part(0.62, 0.72, 0.36, c.shirt, 0, 1.06, 0);
  const head = part(0.52, 0.52, 0.5, c.skin, 0, 1.72, 0);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.52), mat(c.hair)); hair.position.set(0, 0.28, 0); head.add(hair);
  const eyeM = c.glow ? new THREE.MeshBasicMaterial({ color: c.glow }) : mat(c.eyes);
  [-0.12, 0.12].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.02), eyeM); e.position.set(x, 0.04, 0.26); head.add(e); });
  const armL = part(0.2, 0.68, 0.22, c.skin, -0.42, 1.08, 0), armR = part(0.2, 0.68, 0.22, c.skin, 0.42, 1.08, 0);
  const legL = part(0.26, 0.7, 0.28, c.pants, -0.16, 0.35, 0), legR = part(0.26, 0.7, 0.28, c.pants, 0.16, 0.35, 0);
  [armL, armR, legL, legR].forEach(p => { p.geometry.translate(0, -0.3, 0); p.position.y += 0.3; });
  // blob shadow keeps characters grounded on weak phones
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  let t = 0;
  g.userData.anim = (dt, speed, zombie) => {
    t += dt * (3 + speed * 2.2);
    const a = Math.sin(t) * Math.min(1, speed) * 0.7;
    legL.rotation.x = a; legR.rotation.x = -a;
    if (zombie) { armL.rotation.x = armR.rotation.x = -1.45 + Math.sin(t * 0.5) * 0.08; }
    else { armL.rotation.x = -a; armR.rotation.x = a; }
    body.position.y = 1.06 + Math.abs(Math.sin(t)) * 0.04 * Math.min(1, speed);
  };
  g.userData.head = head; g.userData.body = body;
  return g;
}

// ---------- collision & sight ----------
export function moveCircle(p, dx, dz, r) {
  p.x += dx;
  for (const w of walls) if (p.z > w.z0 - r && p.z < w.z1 + r && p.x > w.x0 - r && p.x < w.x1 + r) p.x = dx > 0 ? w.x0 - r : w.x1 + r;
  p.z += dz;
  for (const w of walls) if (p.x > w.x0 - r && p.x < w.x1 + r && p.z > w.z0 - r && p.z < w.z1 + r) p.z = dz > 0 ? w.z0 - r : w.z1 + r;
}
function segHitsRect(ax, az, bx, bz, w) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  const clip = (p, q) => { if (p === 0) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
  return clip(-dx, ax - w.x0) && clip(dx, w.x1 - ax) && clip(-dz, az - w.z0) && clip(dz, w.z1 - az) && t0 < t1;
}
export function canSee(a, b) {
  for (const w of walls) if (w.tall && segHitsRect(a.x, a.z, b.x, b.z, w)) return false;
  return true;
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---------- input: keyboard + phone joystick + action buttons ----------
export const input = { x: 0, z: 0, run: false, keys: new Set(), pressed: new Set() };
addEventListener('keydown', e => {
  if (!input.keys.has(e.code)) input.pressed.add(e.code);
  input.keys.add(e.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => input.keys.delete(e.code));
addEventListener('blur', () => input.keys.clear());
const joy = { active: false, x: 0, z: 0, id: null };
export function setupJoystick() {
  const base = document.getElementById('joy'), knob = document.getElementById('knob');
  if (!base) return;
  const R = 46;
  const set = (cx, cy) => {
    const r = base.getBoundingClientRect(); let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy); if (m > R) { dx *= R / m; dy *= R / m; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / R; joy.z = dy / R;
  };
  base.addEventListener('pointerdown', e => { joy.active = true; joy.id = e.pointerId; base.setPointerCapture(e.pointerId); set(e.clientX, e.clientY); });
  base.addEventListener('pointermove', e => { if (joy.active && e.pointerId === joy.id) set(e.clientX, e.clientY); });
  const end = () => { joy.active = false; joy.x = joy.z = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
}
export function bindButton(id, code) {
  const b = document.getElementById(id); if (!b) return;
  b.addEventListener('pointerdown', e => { e.preventDefault(); input.pressed.add(code); input.keys.add(code); });
  const up = () => input.keys.delete(code);
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
}
export function readInput() {
  let x = 0, z = 0; const k = input.keys;
  if (k.has('KeyW') || k.has('ArrowUp')) z -= 1; if (k.has('KeyS') || k.has('ArrowDown')) z += 1;
  if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1; if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
  if (joy.active) { x = joy.x; z = joy.z; }
  const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; }
  if (typeof view !== 'undefined' && view.yaw) { const d = camDir(x, z); x = d.x; z = d.z; }
  input.x = x; input.z = z; input.run = k.has('ShiftLeft') || k.has('ShiftRight') || k.has('Run');
  return input;
}
export const hit = code => input.pressed.has(code);
export const endFrame = () => input.pressed.clear();

// ---------- small sounds (no files needed) ----------
let ac = null;
export function beep(f, d, type, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.value = f; g.gain.value = vol || 0.05;
    o.connect(g); g.connect(ac.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (d || 0.12)); o.stop(ac.currentTime + (d || 0.12));
  } catch (e) {}
}

// ---------- camera zoom: pinch with two fingers on phones, mouse wheel on PC (a player idea picked by the admin) ----------
export const view = { zoom: store.get('ds_zoom', 1) };
const clampZoom = z => Math.max(0.45, Math.min(1.6, z));
addEventListener('wheel', e => { view.zoom = clampZoom(view.zoom * (e.deltaY > 0 ? 1.08 : 0.93)); store.set('ds_zoom', view.zoom); }, { passive: true });
{
  const pts = new Map(); let d0 = 0, z0 = 1;
  addEventListener('pointerdown', e => { if (e.target.tagName !== 'CANVAS') return; pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = view.zoom; } });
  addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2 && d0 > 0) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); view.zoom = clampZoom(z0 * d0 / Math.max(20, d)); } });
  const up = e => { if (pts.delete(e.pointerId) && pts.size < 2 && d0) { d0 = 0; store.set('ds_zoom', view.zoom); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}

// ---------- camera V03: never from the top — third person behind you, close over the shoulder, or first person ----------
// drag on the screen (finger or mouse) to turn the camera; walking is always "forward = where the camera looks"
view.mode = Math.min(2, store.get('ds_cam3', 0)); view.yaw = 0;
const CAM_NAMES = [['3rd person', 'شخص تالت'], ['Shoulder', 'ورا الكتف'], ['1st person', 'من عينيك']];
let camBtn = null;
export function cycleView() {
  view.mode = (view.mode + 1) % 3; store.set('ds_cam3', view.mode);
  if (camBtn) camBtn.textContent = '🎥 ' + T(CAM_NAMES[view.mode][0], CAM_NAMES[view.mode][1]);
}
{
  let drag = null, nPts = 0;
  addEventListener('pointerdown', e => { if (e.target.tagName !== 'CANVAS') return; nPts++; drag = nPts === 1 ? { id: e.pointerId, x: e.clientX } : null; });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; view.yaw -= (e.clientX - drag.x) * 0.008; drag.x = e.clientX; });
  const up = e => { if (e.target.tagName === 'CANVAS' || drag) { nPts = Math.max(0, nPts - 1); if (drag && e.pointerId === drag.id) drag = null; } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (e.code === 'KeyQ') view.yaw += 0.12; if (e.code === 'KeyR') view.yaw -= 0.12; });
}
// turn joystick/keys (x right, z back) into world directions for the current camera
export function camDir(x, z) {
  const c = Math.cos(view.yaw), s = Math.sin(view.yaw);
  return { x: x * c + z * s, z: -x * s + z * c };
}
function camButton() {
  if (camBtn || !document.body) return;
  camBtn = document.createElement('button'); camBtn.type = 'button'; camBtn.className = 'ds-cam';
  camBtn.textContent = '🎥 ' + T(CAM_NAMES[view.mode][0], CAM_NAMES[view.mode][1]);
  camBtn.style.cssText = 'position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:40;border:0;border-radius:999px;padding:7px 14px;font:700 13px system-ui;background:rgba(15,23,42,.72);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer';
  camBtn.onclick = e => { e.stopPropagation(); cycleView(); };
  document.body.appendChild(camBtn);
  addEventListener('keydown', e => { if ((e.key === 'v' || e.key === 'V') && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) cycleView(); });
}
const _ct = new THREE.Vector3(), _cw = new THREE.Vector3();
export function follow(camera, target, dt, height, back, mesh) {
  camButton();
  const z = view.zoom, m = view.mode || 0, s = Math.sin(view.yaw), c = Math.cos(view.yaw);
  if (mesh) mesh.visible = m !== 2;
  if (m === 2) {   // first person: eyes at head height, look where the camera faces
    camera.position.set(target.x, 1.65, target.z);
    camera.lookAt(target.x - s * 10, 1.45, target.z - c * 10); return;
  }
  let h = m === 1 ? 2.3 : 3.4, bk = (m === 1 ? 3.0 : 5.6) * z;
  // pull the camera in so it never goes behind a wall
  for (let i = 0; i < 8 && bk > 1.2; i++) { if (canSee(target, { x: target.x + s * bk, z: target.z + c * bk })) break; bk *= 0.78; }
  _cw.set(target.x + s * bk + (m === 1 ? c * 0.7 : 0), h * (0.75 + z * 0.25), target.z + c * bk - (m === 1 ? s * 0.7 : 0));
  camera.position.lerp(_cw, 1 - Math.pow(0.0005, dt));
  _ct.set(target.x - s * 2, 1.3, target.z - c * 2);
  camera.lookAt(_ct);
}

function charFromModel(c) {
  const g = new THREE.Group(), m = model('person', { Skin: c.skin, Shirt: c.shirt, Pants: c.pants, Hair: c.hair });
  g.add(m);
  const part = n => m.getObjectByName(n);
  const head = part('Head'), body = part('Body'), armL = part('ArmL'), armR = part('ArmR'), legL = part('LegL'), legR = part('LegR');
  if (c.glow) m.traverse(o => { if (o.isMesh && o.material.name === 'Eye') o.material = new THREE.MeshBasicMaterial({ color: c.glow }); });
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  const by = body ? body.position.y : 1.06; let t = 0;
  g.userData.anim = (dt, speed, zombie) => {
    t += dt * (3 + speed * 2.2);
    const a = Math.sin(t) * Math.min(1, speed) * 0.7;
    if (legL) legL.rotation.x = a; if (legR) legR.rotation.x = -a;
    if (zombie) { if (armL) armL.rotation.x = armR.rotation.x = -1.45 + Math.sin(t * 0.5) * 0.08; }
    else { if (armL) armL.rotation.x = -a; if (armR) armR.rotation.x = a; }
    if (body) body.position.y = by + Math.abs(Math.sin(t)) * 0.04 * Math.min(1, speed);
  };
  g.userData.head = head || g; g.userData.body = body || g;
  return g;
}
