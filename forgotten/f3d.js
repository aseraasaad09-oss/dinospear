// DINOSPEAR — FORGOTTEN GAMES 3D engine V01
// shared by every game in /forgotten: three.js r169 (jsDelivr import map), HD lights + shadows + bloom,
// keyboard + phone joystick + buttons, drag-to-look, HUD, menus, sounds, particles, blocky characters. AR / EN.
import * as THREE from 'three';
export { THREE };

// ---------- language & storage ----------
export let LANG = 'ar';
try { LANG = (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang') || 'ar') === 'en' ? 'en' : 'ar'; } catch (e) {}
export const T = (en, ar) => LANG === 'en' ? en : ar;
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const langFns = [];
export function onLang(fn) { langFns.push(fn); }
export function setLang(l) {
  LANG = l === 'en' ? 'en' : 'ar';
  try { localStorage.setItem('aser_lang', LANG); } catch (e) {}
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.ar; });
  langFns.forEach(f => { try { f(LANG); } catch (e) {} });
}

// ---------- quality (same levels as games/engine.js: 0 best … 3 lowest, ?q= forces) ----------
export const IS_PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
export function qualityLevel(hd) {
  const q = new URLSearchParams(location.search).get('q');
  if (q !== null && /^[0-3]$/.test(q)) return +q;
  const saved = Math.min(2, +store.get('ds_q', IS_PHONE ? 1 : 0) || 0);
  return hd ? Math.min(saved, IS_PHONE ? 1 : 0) : saved;
}

// ---------- sound (tiny synth, no files) ----------
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } return AC; }
export function beep(f = 440, d = 0.12, type = 'square', vol = 0.08, slide = 0) {
  const a = ac(); if (!a || store.get('fg_mute', false)) return;
  try {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
export function noise(d = 0.25, vol = 0.12) {
  const a = ac(); if (!a || store.get('fg_mute', false)) return;
  try {
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(a.destination); s.start();
  } catch (e) {}
}

// ---------- the 3D world ----------
export function createWorld(opt = {}) {
  const Q = qualityLevel(!!opt.hd);
  const canvas = document.createElement('canvas'); canvas.id = 'gl'; document.body.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: Q <= 1, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [2, 1.5, 1.15, 0.85][Q]));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opt.exposure || 1.05;
  renderer.shadowMap.enabled = Q <= 2; renderer.shadowMap.type = Q === 0 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const sky = new THREE.Color(opt.sky ?? 0x0b1020);
  scene.background = sky;
  if (opt.fog !== false) scene.fog = new THREE.Fog(opt.fogColor ?? sky, opt.fogNear ?? 25, opt.fogFar ?? 110);
  const camera = new THREE.PerspectiveCamera(opt.fov || 60, innerWidth / innerHeight, 0.1, opt.far || 400);
  const hemi = new THREE.HemisphereLight(opt.skyLight ?? 0xbfd8ff, opt.groundLight ?? 0x30241a, opt.hemi ?? 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(opt.sunColor ?? 0xffffff, opt.sun ?? 2.2);
  sun.position.set(30, 50, 20); sun.castShadow = Q <= 2;
  const sm = [4096, 2048, 1024, 512][Q]; sun.shadow.mapSize.set(sm, sm);
  const sc = opt.shadowSize || 40;
  Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 1, far: 160 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  // soft reflections from a studio room (only on good devices)
  if (Q <= 1) import('three/addons/environments/RoomEnvironment.js').then(m => {
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new m.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = opt.env ?? 0.45; pm.dispose();
  }).catch(() => {});
  // graphics: the shared DINOSPEAR cinema pass (HDR bloom, soft shadows, AO, god-rays, colour grade) — same as the main games.
  // If it cannot load, fall back to the old bloom.
  let composer = null, bloom = null;
  const oldBloom = () => { if (opt.bloom && Q <= 1) buildBloom(); };
  if (Q <= 2) import('../games/ds_gfx3d.js?v=V04').then(m => { if (!m.install(renderer, scene, sun, { level: Q })) oldBloom(); }).catch(oldBloom); else oldBloom();
  function buildBloom() {
    Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js')
    ]).then(([a, b, c, d]) => {
      const cp = new a.EffectComposer(renderer); cp.addPass(new b.RenderPass(scene, camera));
      bloom = new c.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), opt.bloom.strength ?? 0.7, opt.bloom.radius ?? 0.5, opt.bloom.threshold ?? 0.85);
      cp.addPass(bloom); cp.addPass(new d.OutputPass()); cp.setSize(innerWidth, innerHeight); composer = cp;
    }).catch(() => { composer = null; });
  }
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); if (composer) composer.setSize(innerWidth, innerHeight);
  });
  const W = { THREE, Q, scene, camera, renderer, sun, hemi, paused: true, time: 0, shakeAmt: 0, update: null };
  W.follow = (target, off) => { sun.position.set(target.x + 30, target.y + 50, target.z + 20); sun.target.position.copy(target); };
  W.shake = a => { W.shakeAmt = Math.max(W.shakeAmt, a); };
  W.render = () => { if (composer) composer.render(); else renderer.render(scene, camera); };
  const clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!W.paused) { W.time += dt; if (W.update) W.update(dt); }
    if (W.always) W.always(dt);
    tickFx(dt);
    let sx = 0, sy = 0;
    if (W.shakeAmt > 0.001) { sx = (Math.random() - 0.5) * W.shakeAmt; sy = (Math.random() - 0.5) * W.shakeAmt; camera.position.x += sx; camera.position.y += sy; W.shakeAmt *= 0.86; }
    W.render();
    camera.position.x -= sx; camera.position.y -= sy;
    endFrame();
  }
  FX.scene = scene;
  requestAnimationFrame(loop);
  window.FG_WORLD = W;
  return W;
}

// ---------- materials & shapes ----------
const MATS = {};
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!MATS[k]) MATS[k] = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0.05 }, o));
  return MATS[k];
}
export function glow(color, i = 2.5) { return mat(color, { emissive: color, emissiveIntensity: i, roughness: 0.4 }); }
export function box(w, h, d, m, x = 0, y = 0, z = 0, shadow = true) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z);
  b.castShadow = shadow; b.receiveShadow = true; return b;
}
export function sphere(r, m, seg = 20) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.6 | 0)), m); s.castShadow = true; return s; }
export function ground(size, color, o = {}) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size, o.seg || 1, o.seg || 1), mat(color, o));
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g;
}

// blocky person (head, body, arms, legs) with a walk animation
export function makeChar(c = {}) {
  const g = new THREE.Group();
  const skin = mat(c.skin ?? 0xf1c27d), shirt = mat(c.shirt ?? 0x2563eb), pants = mat(c.pants ?? 0x1f2937);
  const body = box(0.7, 0.8, 0.4, shirt, 0, 1.2, 0); g.add(body);
  const head = box(0.55, 0.55, 0.55, skin, 0, 1.9, 0); g.add(head);
  const eyeM = c.eyes ? glow(c.eyes, 3) : mat(0x111111);
  const e1 = box(0.1, 0.1, 0.05, eyeM, -0.13, 1.95, 0.28, false), e2 = box(0.1, 0.1, 0.05, eyeM, 0.13, 1.95, 0.28, false); g.add(e1, e2);
  // V2: jointed limbs (knee / elbow) — upper part + lower part on a hinge
  const mk = (x, y, w, h, m) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(box(w, h / 2, w, m, 0, -h / 4, 0)); const k = new THREE.Group(); k.position.y = -h / 2; k.add(box(w * 0.96, h / 2, w * 0.96, m, 0, -h / 4, 0)); p.add(k); p.userData.k = k; g.add(p); return p; };
  const aL = mk(-0.48, 1.58, 0.22, 0.75, c.arms ? mat(c.arms) : skin), aR = mk(0.48, 1.58, 0.22, 0.75, c.arms ? mat(c.arms) : skin);
  const lL = mk(-0.18, 0.8, 0.28, 0.8, pants), lR = mk(0.18, 0.8, 0.28, 0.8, pants);
  g.userData = { aL, aR, lL, lR, head, body, phase: 0 };
  // V2: knees and elbows bend when you walk; a jump tucks the knees going up, reaches the legs down falling, and crouches on landing.
  // Works by itself: the height change of the character tells if it is in the air (no game changes needed).
  g.anim = (dt, speed) => {
    const u = g.userData; u.phase += dt * (4 + speed * 2.2);
    const a = Math.min(1, speed / 3) * 0.9, sn = Math.sin(u.phase), s = sn * a;
    const y = g.position.y, vy = u.py == null || dt <= 0 ? 0 : (y - u.py) / dt; u.py = y;
    const air = Math.abs(vy) > 1.2; if (air) u.air = 0.08; else if (u.air > 0) { u.air -= dt; if (u.air <= 0) u.land = 0.22; }
    if (u.land > 0) u.land -= dt;
    let q;
    if (u.air > 0) q = vy > 2 ? [-1.35, 1.95, -0.35, 0.7, -2.6, -2.4, -0.3, -0.3, 1.2] : vy > -2 ? [-1, 1.5, -0.55, 1.1, -2.2, -2, -0.5, -0.5, 1.2] : [-0.4, 0.55, 0.05, 0.3, -1.2, -1.3, -0.45, -0.4, 1.2];
    else if (u.land > 0) q = [-0.6, 1.1, -0.6, 1.1, -0.7, -0.7, -0.7, -0.7, 1.16];
    else q = [s, Math.max(0, -sn) * 1.2 * a + 0.05, -s, Math.max(0, sn) * 1.2 * a + 0.05, -s * 0.9, s * 0.9, -0.12 - 0.4 * a, -0.12 - 0.4 * a, 1.2 + Math.abs(Math.cos(u.phase)) * a * 0.06];
    const P = [u.lL, u.lL.userData.k, u.lR, u.lR.userData.k, u.aL, u.aR, u.aL.userData.k, u.aR.userData.k], f = Math.min(1, dt * 18);
    for (let i = 0; i < 8; i++) P[i].rotation.x += (q[i] - P[i].rotation.x) * f;
    u.body.position.y += (q[8] - u.body.position.y) * f;
  };
  g.scale.setScalar(c.scale || 1);
  return g;
}

// ---------- particles ----------
const FX = { scene: null, list: [], geo: null };
export function burst(pos, color = 0xffaa33, n = 14, speed = 6, size = 0.14, life = 0.7) {
  if (!FX.scene) return;
  if (!FX.geo) FX.geo = new THREE.BoxGeometry(1, 1, 1);
  const m = glow(color, 2.2);
  for (let i = 0; i < n; i++) {
    const p = new THREE.Mesh(FX.geo, m); p.scale.setScalar(size * (0.6 + Math.random() * 0.8)); p.position.copy(pos);
    const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
    FX.scene.add(p); FX.list.push({ p, v, t: life * (0.6 + Math.random() * 0.6), s: p.scale.x });
  }
  if (FX.list.length > 400) FX.list.splice(0, FX.list.length - 400).forEach(o => FX.scene.remove(o.p));
}
function tickFx(dt) {
  for (let i = FX.list.length - 1; i >= 0; i--) {
    const o = FX.list[i]; o.t -= dt;
    if (o.t <= 0) { FX.scene.remove(o.p); FX.list.splice(i, 1); continue; }
    o.v.y -= 12 * dt; o.p.position.addScaledVector(o.v, dt); o.p.rotation.x += dt * 6; o.p.scale.setScalar(Math.max(0.001, o.s * Math.min(1, o.t * 2)));
  }
}

// ---------- input ----------
const keys = new Set(), hit = new Set();
const btnHeld = {}, btnTap = {};
export const look = { dx: 0, dy: 0 };
export const joy = { x: 0, y: 0, on: false };
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (!keys.has(e.code)) hit.add(e.code); keys.add(e.code);
  if (/Arrow|Space/.test(e.code)) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
export const down = c => keys.has(c);
export const pressed = c => hit.has(c);
export function axis() {
  let x = 0, y = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1;
  if (joy.on) { x = joy.x; y = joy.y; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  return { x, y };
}
export const held = id => !!btnHeld[id];
export const tapped = id => !!btnTap[id];
function endFrame() { hit.clear(); for (const k in btnTap) btnTap[k] = false; }
export function consumeLook() { const o = { dx: look.dx, dy: look.dy }; look.dx = look.dy = 0; return o; }

// ---------- UI ----------
export function ui(o) {
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const hud = el('div', 'fg-hud');
  const back = el('a', 'fg-ib', '←'); back.href = o.back || 'index.html'; back.title = T('Forgotten games', 'الألعاب المنسية');
  const title = el('div', 'fg-title', o.title);
  const stats = el('div', 'fg-stats');
  const pause = el('button', 'fg-ib', '⏸'); pause.type = 'button';
  const mute = el('button', 'fg-ib', store.get('fg_mute', false) ? '🔇' : '🔊'); mute.type = 'button';
  mute.onclick = () => { const m = !store.get('fg_mute', false); store.set('fg_mute', m); mute.textContent = m ? '🔇' : '🔊'; };
  const lang = el('button', 'fg-ib fg-lang', LANG === 'ar' ? 'EN' : 'ع'); lang.type = 'button';
  lang.onclick = () => { setLang(LANG === 'ar' ? 'en' : 'ar'); lang.textContent = LANG === 'ar' ? 'EN' : 'ع'; };
  hud.append(back, title, stats, mute, lang, pause); document.body.append(hud);
  const bar = el('div', 'fg-bar'); bar.hidden = true; bar.innerHTML = '<i></i>'; document.body.append(bar);
  const toastEl = el('div', 'fg-toast'); document.body.append(toastEl);
  const ov = el('div', 'fg-ov'); document.body.append(ov);
  // phone controls
  const touch = el('div', 'fg-touch');
  const stick = el('div', 'fg-stick', '<i></i>'); touch.append(stick);
  const btns = el('div', 'fg-btns'); touch.append(btns);
  (o.buttons || []).forEach(b => {
    const d = el('button', 'fg-btn', b.label); d.type = 'button';
    const on = e => { e.preventDefault(); btnHeld[b.id] = true; btnTap[b.id] = true; ac(); };
    const off = e => { e.preventDefault(); btnHeld[b.id] = false; };
    d.addEventListener('pointerdown', on); d.addEventListener('pointerup', off); d.addEventListener('pointercancel', off); d.addEventListener('pointerleave', off);
    btns.append(d);
    // keyboard twins
    addEventListener('keydown', e => { if ((b.keys || []).includes(e.code) && !e.repeat) { btnHeld[b.id] = true; btnTap[b.id] = true; } });
    addEventListener('keyup', e => { if ((b.keys || []).includes(e.code)) btnHeld[b.id] = false; });
  });
  document.body.append(touch);
  if (IS_PHONE) document.body.classList.add('fg-phone');
  // joystick
  let sid = null, sx = 0, sy = 0; const knob = stick.firstChild;
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; const r = stick.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top + r.height / 2; stick.setPointerCapture(sid); move(e); ac(); });
  const move = e => {
    if (e.pointerId !== sid) return; let dx = e.clientX - sx, dy = e.clientY - sy; const l = Math.hypot(dx, dy), R = 46;
    if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / R; joy.y = -dy / R; joy.on = true;
  };
  stick.addEventListener('pointermove', move);
  const up = e => { if (e.pointerId !== sid) return; sid = null; joy.x = joy.y = 0; joy.on = false; knob.style.transform = ''; };
  stick.addEventListener('pointerup', up); stick.addEventListener('pointercancel', up);
  // drag to look (mouse anywhere on the canvas, touch on the right half)
  let lid = null, lx = 0, ly = 0;
  addEventListener('pointerdown', e => {
    if (e.target.id !== 'gl') return; ac();
    if (e.pointerType === 'mouse' && o.clickTap) { btnHeld[o.clickTap] = true; btnTap[o.clickTap] = true; }
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.4) return;
    lid = e.pointerId; lx = e.clientX; ly = e.clientY;
  });
  addEventListener('pointermove', e => { if (e.pointerId !== lid) return; look.dx += e.clientX - lx; look.dy += e.clientY - ly; lx = e.clientX; ly = e.clientY; });
  addEventListener('pointerup', e => { if (e.pointerId === lid) lid = null; if (o.clickTap && e.pointerType === 'mouse') btnHeld[o.clickTap] = false; });

  const U = {
    stats: html => { stats.innerHTML = html; },
    bar: (v, label) => { bar.hidden = v == null; if (v != null) { bar.firstChild.style.width = Math.max(0, Math.min(1, v)) * 100 + '%'; bar.dataset.l = label || ''; } },
    toast: (t, ms = 1400) => { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(U._tt); U._tt = setTimeout(() => toastEl.classList.remove('on'), ms); },
    show: (html, buttons) => {
      ov.innerHTML = `<div class="fg-card">${html}<div class="fg-row"></div></div>`; ov.classList.add('on');
      const row = ov.querySelector('.fg-row');
      buttons.forEach((b, i) => { const x = el('button', 'fg-go' + (i ? ' ghost' : ''), b[0]); x.type = 'button'; x.onclick = () => { ac(); b[1](); }; row.append(x); });
      document.body.classList.remove('fg-playing');
    },
    hide: () => { ov.classList.remove('on'); document.body.classList.add('fg-playing'); },
    pauseBtn: pause
  };
  return U;
}

// standard flow: menu → play → pause → end
export function game(W, U, o) {
  const menu = () => {
    W.paused = true;
    const levels = o.levels ? `<div class="fg-lv">${o.levels.map((l, i) => `<button type="button" data-l="${i}" class="${i === (o.level || 0) ? 'on' : ''}${i > (store.get(o.id + '_unlock', 0)) && !o.allOpen ? ' lock' : ''}">${l}</button>`).join('')}</div>` : '';
    U.show(`<div class="fg-kick">${T('FORGOTTEN · 3D V01', 'منسية · 3D V01')}</div><h1>${o.title}</h1><p>${o.story()}</p><ul>${o.controls().map(c => `<li>${c}</li>`).join('')}</ul>${levels}<p class="fg-best">${o.best ? o.best() : ''}</p>`,
      [[T('▶ PLAY', '▶ العب'), () => start()], [T('← Back', '← رجوع'), () => { location.href = 'index.html'; }]]);
    document.querySelectorAll('.fg-lv button').forEach(b => b.onclick = () => {
      if (b.classList.contains('lock')) { U.toast(T('Win the level before it first', 'اكسب المستوى اللي قبله الأول')); return; }
      o.level = +b.dataset.l; document.querySelectorAll('.fg-lv button').forEach(x => x.classList.toggle('on', x === b));
    });
  };
  const start = () => { o.reset(o.level || 0); U.hide(); W.paused = false; };
  const pause = () => {
    if (W.paused || W.ended) return; W.paused = true;
    U.show(`<h2>⏸ ${T('PAUSED', 'إيقاف مؤقت')}</h2>`, [[T('RESUME', 'كمّل'), () => { U.hide(); W.paused = false; }], [T('RESTART', 'من الأول'), () => start()], [T('MENU', 'القائمة'), () => menu()]]);
  };
  U.pauseBtn.onclick = pause;
  addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  W.end = (win, html) => {
    W.paused = true; W.ended = true; beep(win ? 660 : 160, 0.5, win ? 'triangle' : 'sawtooth', 0.1, win ? 400 : -100);
    const lv = o.level || 0;
    if (win && o.levels) store.set(o.id + '_unlock', Math.max(store.get(o.id + '_unlock', 0), lv + 1));
    const btn = [[T('PLAY AGAIN', 'العب تاني'), () => { W.ended = false; start(); }], [T('MENU', 'القائمة'), () => { W.ended = false; menu(); }]];
    if (win && o.levels && lv < o.levels.length - 1) btn.unshift([T('NEXT LEVEL', 'المستوى الجاي'), () => { W.ended = false; o.level = lv + 1; start(); }]);
    U.show(`<h2 class="${win ? 'good' : 'bad'}">${html}</h2>`, btn);
  };
  onLang(() => { if (W.paused && !W.ended) menu(); });
  menu();
}
