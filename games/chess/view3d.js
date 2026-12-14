// CHESS 500 — 3D view V02 (14/12, V2.22.0): real Staunton pieces made in Blender (assets/models/chess/set.glb: K Q R B N P),
// the camera fits the whole board on any screen (phone portrait too) and starts behind YOUR side, light pieces vs dark-blue pieces
// that stay readable, and 4 camera buttons: ↻ turn, ⬆ from above, 🎥 tilt, ⟲ back to start. The view resizes with the page.
// V01: the same game drawn with three.js (any board size, holes, 2–4 players, two floors stacked).
// Turn it on with the 🧊 3D button. Drag to turn the camera, pinch / wheel to zoom, tap a square or a piece to play.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// the Blender set: one mesh per kind; exotic pieces use the nearest classic shape + their picture on top
const SET = {}; let setReady = false;
new GLTFLoader().load(new URL('../../assets/models/chess/set.glb?v=V01', import.meta.url).href, g => {
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { if (o.isMesh && /^[KQRBNP]$/.test(o.name)) { const geo = o.geometry.clone(); geo.applyMatrix4(new THREE.Matrix4().makeScale(o.scale.x, o.scale.y, o.scale.z)); SET[o.name] = geo; } });
  setReady = true; dirty = true; if (lastDraw) draw(...lastDraw);
}, undefined, () => {});
const CLASSIC = { K: 'K', Q: 'Q', R: 'R', B: 'B', N: 'N', P: 'P' };
let lastDraw = null;

const COL = ['#f3ede0', '#3b4a6b', '#e05252', '#3b82f6'];
let R = null, scene, cam, ctl, root, host, ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), pickables = [], lastKey = '';
const glyphTex = {};

function tex(g, img, fg) {
  const k = (img || g) + '|' + fg; if (glyphTex[k]) return glyphTex[k];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; glyphTex[k] = t;
  if (img) { const im = new Image(); im.onload = () => { x.save(); x.beginPath(); x.arc(64, 64, 60, 0, 7); x.clip(); x.drawImage(im, 4, 4, 120, 120); x.restore(); t.needsUpdate = true; }; im.src = img; }
  else { x.font = '84px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg; x.fillText(g || '?', 64, 70); t.needsUpdate = true; }
  return t;
}
const mats = {};
function mat(key, make) { return mats[key] || (mats[key] = make()); }
const GEO = {
  sq: new THREE.BoxGeometry(1, 0.2, 1),
  base: new THREE.CylinderGeometry(0.38, 0.44, 0.22, 32),
  body: new THREE.CylinderGeometry(0.24, 0.34, 0.55, 32),
  head: new THREE.SphereGeometry(0.26, 32, 16),
  crown: new THREE.ConeGeometry(0.2, 0.3, 5),
  disc: new THREE.CircleGeometry(0.3, 32),
  dot: new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20),
  ring: new THREE.TorusGeometry(0.42, 0.05, 8, 32),
  pillar: new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8)
};
// memory: every geometry, material and picture is made once and reused, so playing for hours does not fill the phone's memory

function init() {
  host = document.createElement('div'); host.id = 'v3d';
  host.style.cssText = 'position:relative;width:min(96vw,900px);height:min(72vh,760px);min-height:320px;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 25%,#4b3f8a,#151a35);touch-action:none';
  document.getElementById('bd').after(host);
  // camera buttons
  const bar = document.createElement('div');
  bar.style.cssText = 'position:absolute;right:8px;bottom:8px;display:flex;gap:6px;z-index:2';
  [['↻', () => turn(1)], ['⬆', () => view('top')], ['🎥', () => view('tilt')], ['⟲', () => view('home')]].forEach(([t, f]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
    b.style.cssText = 'width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.75);color:#fff;font:700 18px system-ui;cursor:pointer';
    b.onclick = e => { e.stopPropagation(); f(); }; b.onpointerdown = e => e.stopPropagation(); bar.appendChild(b);
  });
  host.appendChild(bar);
  R = new THREE.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(R.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color('#26294d');
  cam = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  ctl = new OrbitControls(cam, R.domElement); ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.enablePan = false; ctl.rotateSpeed = 0.7; ctl.maxPolarAngle = Math.PI * 0.46; ctl.minDistance = 3; ctl.maxDistance = 80;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.6));
  const rim = new THREE.DirectionalLight(0x93c5fd, 0.9); rim.position.set(-8, 6, -10); scene.add(rim);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(8, 16, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const s = sun.shadow.camera; s.left = s.bottom = -16; s.right = s.top = 16; scene.add(sun);
  root = new THREE.Group(); scene.add(root);
  let down = null;
  R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  R.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; down = null;
    const r = R.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(pickables, true)[0];
    if (hit) { let o = hit.object; while (o && o.userData.i == null) o = o.parent; if (o) window.CHXUI.click(o.userData.i); }
  });
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();
  try { new ResizeObserver(() => { fit(); home(); dirty = true; }).observe(host); } catch (e) {}
  ctl.addEventListener('change', () => { dirty = true; });
  loop(true);
}

function piece(c, P) {
  const p = P[c.t] || {}, g = new THREE.Group(), col = COL[c.o] || COL[0], fg = c.o === 0 ? '#0f172a' : '#ffffff';
  const m = mat('pc' + c.o, () => new THREE.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: c.o === 0 ? 0.05 : 0.25, emissive: c.o === 0 ? '#000' : col, emissiveIntensity: c.o === 0 ? 0 : 0.12 }));
  const kind = p.royal ? 'K' : CLASSIC[c.t];
  if (setReady && kind && SET[kind]) {
    const mesh = new THREE.Mesh(SET[kind], m); mesh.castShadow = true; mesh.receiveShadow = true;
    // knights look at the other side (their forward)
    if (kind === 'N') { const f = (window.CHX && window.CHX.SIDES && c.o != null) ? null : null; mesh.rotation.y = c.o === 0 ? Math.PI / 2 : c.o === 1 ? -Math.PI / 2 : c.o === 2 ? 0 : Math.PI; }
    g.add(mesh);
    if (!CLASSIC[c.t] || p.custom) {   // an exotic or custom piece: its picture floats above the classic shape
      const fk = 'sp|' + (p.img || p.g) + '|' + fg, face = new THREE.Sprite(mat(fk, () => new THREE.SpriteMaterial({ map: tex(p.g, p.img, p.img ? '#000' : fg), transparent: true, depthWrite: false })));
      face.scale.set(0.7, 0.7, 1); face.position.y = 1.55; g.add(face);
    }
    return g;
  }
  const base = new THREE.Mesh(GEO.base, m); base.position.y = 0.21; const body = new THREE.Mesh(GEO.body, m); body.position.y = 0.58; const head = new THREE.Mesh(GEO.head, m); head.position.y = 0.98;
  [base, body, head].forEach(o => { o.castShadow = true; g.add(o); });
  if (p.royal) { const cr = new THREE.Mesh(GEO.crown, mat('gold', () => new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.8, roughness: 0.25, emissive: '#6b4f00' }))); cr.position.y = 1.3; g.add(cr); }
  const fk = 'sp|' + (p.img || p.g) + '|' + fg, face = new THREE.Sprite(mat(fk, () => new THREE.SpriteMaterial({ map: tex(p.g, p.img, p.img ? '#000' : fg), transparent: true, depthWrite: false })));
  face.scale.set(0.8, 0.8, 1); face.position.y = p.royal ? 1.75 : 1.5; g.add(face);
  return g;
}

// ---------- camera: fit the whole board, from the player's side ----------
let span = 8, lift = 0, yaw = 0, pitch = 0.95;   // pitch: angle down from horizontal (radians)
function place() {
  if (!cam) return;
  const vfov = cam.fov * Math.PI / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * cam.aspect);
  const need = span * 0.62 + 0.6;   // half-size of the board + a margin
  const d = Math.max(need / Math.tan(vfov / 2), need / Math.tan(hfov / 2)) * (pitch > 1.3 ? 1.0 : 1.12);
  const ty = lift;
  cam.position.set(Math.sin(yaw) * Math.cos(pitch) * d, ty + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
  ctl.target.set(0, ty, 0); cam.lookAt(ctl.target); ctl.update(); dirty = true;
}
function home() { yaw = -((window.CHXUI && window.CHXUI.ang) || 0) * Math.PI / 180; pitch = 0.95; place(); }
function turn(dir) { const off = cam.position.clone().sub(ctl.target); yaw = Math.atan2(off.x, off.z) + dir * Math.PI / 2; pitch = Math.asin(Math.min(1, off.y / off.length())); place(); }
function view(k) { const off = cam.position.clone().sub(ctl.target); yaw = Math.atan2(off.x, off.z); if (k === 'top') pitch = 1.45; else if (k === 'tilt') pitch = 0.62; else return home(); place(); }

export function draw(G, sel, mv, sw, P, last, fog) {
  lastDraw = [G, sel, mv, sw, P, last, fog];
  if (!R) init();
  host.hidden = false; loop(true); dirty = true; document.getElementById('bd').style.display = 'none';
  root.clear(); pickables = [];
  const W = G.W, H = G.H, cx = (W - 1) / 2;
  const fl = G.floors ? G.fl : -1, LIFT = 3.2;
  // where a grid square sits in 3D (floor 2 is lifted above floor 1)
  const pos = i => { const x = i % W, y = Math.floor(i / W); if (fl < 0) return [x - cx, 0, y - (H - 1) / 2]; return y < fl ? [x - cx, LIFT, y - (fl - 1) / 2] : [x - cx, 0, y - fl - 1 - (fl - 1) / 2]; };
  const light = mat('l', () => new THREE.MeshStandardMaterial({ color: '#e8d9b5', roughness: 0.7 })), dark = mat('d', () => new THREE.MeshStandardMaterial({ color: '#a47a52', roughness: 0.7 }));
  const glass = (k, c) => mat(k, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, transparent: true, opacity: 0.72 }));
  for (let i = 0; i < W * H; i++) {
    if (G.h[i]) continue;
    const [x, yy, z] = pos(i), up = fl >= 0 && Math.floor(i / W) < fl, d = ((i % W) + Math.floor(i / W)) % 2;
    const sq = new THREE.Mesh(GEO.sq, up ? glass(d ? 'gd' : 'gl', d ? '#7c6ab0' : '#c9bdf0') : (d ? dark : light));
    sq.position.set(x, yy - 0.1, z); sq.receiveShadow = true; sq.userData.i = i; root.add(sq); pickables.push(sq);
    if (i === sel || (last && (last[0] === i || last[1] === i))) { const r = new THREE.Mesh(GEO.ring, mat(i === sel ? 'sel' : 'last', () => new THREE.MeshBasicMaterial({ color: i === sel ? '#facc15' : '#38bdf8' }))); r.rotation.x = -Math.PI / 2; r.position.set(x, yy + 0.02, z); root.add(r); }
    if (sw[i] || mv[i]) { const dot = new THREE.Mesh(GEO.dot, mat(sw[i] ? 'sw' : G.c[i] ? 'cap' : 'mv', () => new THREE.MeshBasicMaterial({ color: sw[i] ? '#facc15' : G.c[i] ? '#ef4444' : '#22c55e' }))); dot.position.set(x, yy + 0.03, z); if (G.c[i]) dot.scale.set(3, 1, 3); root.add(dot); }
    const c = G.c[i]; if (c && !(fog && !fog[i])) { const pc = piece(c, P); pc.position.set(x, yy, z); pc.userData.i = i; root.add(pc); pickables.push(pc); }
  }
  if (fl >= 0) {   // glass pillars at the corners of floor 2
    const pm = mat('pil', () => new THREE.MeshStandardMaterial({ color: '#a78bfa', transparent: true, opacity: 0.35 }));
    [[-cx - 0.5, -(fl - 1) / 2 - 0.5], [cx + 0.5, -(fl - 1) / 2 - 0.5], [-cx - 0.5, (fl - 1) / 2 + 0.5], [cx + 0.5, (fl - 1) / 2 + 0.5]].forEach(([x, z]) => { const p = new THREE.Mesh(GEO.pillar, pm); p.position.set(x, LIFT / 2 - 0.1, z); root.add(p); });
  }
  const key = W + 'x' + H + (G.floors ? 'f' : '');
  const angKey = (window.CHXUI && window.CHXUI.ang) || 0;
  if (key + '|' + angKey !== lastKey) { lastKey = key + '|' + angKey; span = Math.max(W, fl >= 0 ? fl : H); lift = fl >= 0 ? 1.4 : 0; home(); }
}
export function hide() { if (host) host.hidden = true; loop(false); document.getElementById('bd').style.display = ''; }
// draw only while the 3D board is on screen and something moved (saves battery and memory on phones)
var dirty = true, idle = 0;
function loop(on) {
  if (!R) return;
  R.setAnimationLoop(on ? () => { if (!host.isConnected || host.hidden || document.hidden) return; const moved = ctl.update(); if (moved || dirty) { R.render(scene, cam); dirty = false; idle = 0; } else if (++idle > 600) { R.renderLists.dispose(); idle = 0; } } : null);
}
document.addEventListener('visibilitychange', () => { dirty = true; });
window.CHX3D = { draw, hide };
