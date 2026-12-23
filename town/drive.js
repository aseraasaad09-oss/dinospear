// TOWN DRIVE V01 (V2.44) — parked cars you can get into and drive.
// Walk to a parked car → 🚗 button (or the C key) → drive with the same keys / joystick you walk with → 🚪 (or C) to get out.
// The town engine keeps moving and colliding the player as always; while you drive we read where it wanted to go, turn the car
// that way, and move the player along with the car. Things on the sidewalk break when the car hits them (town/breakables.js).
// Models: assets/models/car_sedan.glb and car_taxi.glb. Only you see your car (other players see you running fast).
// Off switch: localStorage ds_drive = 'off'.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const T = (a, e) => (document.documentElement.lang || 'ar') !== 'en' ? a : e;
const OFF = (() => { try { return localStorage.getItem('ds_drive') === 'off'; } catch (e) { return false; } })();
const PHONE = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const KE = 52, TOP = 21, RAD = 1.05;               // m/s, and how wide the car is for the walls
const COL = [0xef4444, 0x3b82f6, 0xf8fafc, 0x22c55e, 0xa855f7];
const SRC = {};
const load = () => Promise.all(['car_sedan', 'car_taxi'].map(n => new GLTFLoader().loadAsync('../assets/models/' + n + '.glb?v=V01').then(g => { SRC[n] = g.scene; }).catch(() => {})));
const me = () => { const t = window.Town3D; return t && t.me ? t.me() : null; };
let K = null, cars = [], cur = null, near = null, speed = 0, yaw = 0, prev = null, btn = null, meter = null, hidden = null;

function make(i) {
  const kind = i % 4 === 3 ? 'car_taxi' : 'car_sedan', src = SRC[kind] || SRC.car_sedan; if (!src) return null;
  const g = src.clone(true), w = new THREE.Group(), wheels = [];
  g.traverse(o => {
    if (o.isMesh) { o.castShadow = !PHONE; if (kind === 'car_sedan' && o.material && o.material.name === 'Paint') { o.material = o.material.clone(); o.material.color.setHex(COL[i % COL.length]); } }
    if (/^wheel/.test(o.name) && !wheels.some(q => { for (let p = o; p; p = p.parent) if (p === q) return true; return false; })) wheels.push(o);
  });
  w.add(g); w.userData.noMerge = w.userData.arms = true; w.userData.wheels = wheels; return w;   // arms: our own box does the collision, not the mesh rays
}
// the box a parked car takes on the street
function park(c) { const s = Math.abs(Math.sin(c.yaw)), a = 2.1 * (1 - s) + .95 * s, b = 2.1 * s + .95 * (1 - s), o = c.obs; o.x = c.x; o.z = c.z; o.r = 0; o.a = c.x - a; o.c = c.x + a; o.b = c.z - b; o.d = c.z + b; o.on = true; }
function build() {
  cars.forEach(c => { c.m.parent && c.m.parent.remove(c.m); c.obs.on = false; }); cars = []; const was = cur && { x: cur.x, z: cur.z, yaw, i: cur.i }; if (cur) leave(true);   // the town was rebuilt under us (someone built a house): stay in the car
  const R = K.userData.R, spots = [[0, 0, 0, 1], [1, 0, 1, -1], [-1, 0, 0, -1], [0, 1, 1, 1], [1, 1, 0, 1], [-1, -1, 1, -1], [2, 0, 0, 1], [0, -2, 0, -1]].slice(0, PHONE ? 5 : 8);
  spots.forEach(([bx, bz, axis, side], i) => {     // against the kerb, out of the traffic lane
    if (Math.abs(bx) > R || Math.abs(bz) > R) return; const m = make(i); if (!m) return;
    const off = side * 20.25, along = (i % 2 ? -1 : 1) * 7, c = { m, i, x: bx * KE + (axis ? off : along), z: bz * KE + (axis ? along : off), yaw: axis ? Math.PI / 2 : 0, y: .03 };
    m.position.set(c.x, c.y, c.z); m.rotation.y = c.yaw; K.add(m); c.obs = window.DSObs(c.x, c.z, .5); c.obs.car = c; park(c); cars.push(c);
    if (window.DSBreak) window.DSBreak.items().forEach(it => { if (Math.abs(it.x - c.x) < 2.6 && Math.abs(it.z - c.z) < 2.6) { it.broken = true; it.back = 1e9; it.obs.on = false; } });
  });
  const c = was && (cars.find(q => q.i === was.i) || cars[0]); if (c) { c.x = was.x; c.z = was.z; c.yaw = was.yaw; enter(c, true); }
}
function enter(c, quiet) {
  const m = me(); if (!m || cur) return; cur = c; c.obs.on = false; speed = 0; yaw = c.yaw; hidden = m; m.visible = false; m.position.x = c.x; m.position.z = c.z; prev = null;
  hum(true); if (quiet) return; sfx('door'); if (window.__TA && __TA.toast) __TA.toast('🚗 ' + T('سوق بنفس أزرار المشي، وخبّط في اللي على الرصيف!', 'Drive with the walking controls, and smash what is on the sidewalk!'));
}
function leave(quiet) {
  const c = cur, m = me(); if (!c) return; cur = null; speed = 0; if (hidden) hidden.visible = true; if (m) m.visible = true; hidden = null; hum(false);
  if (quiet) return; park(c);
  // step out on a free side of the car
  for (const [f, s] of [[0, 1], [0, -1], [1.3, 0], [-1.3, 0]]) { const x = c.x + Math.cos(c.yaw) * 2.6 * f + Math.sin(c.yaw) * 1.7 * s, z = c.z - Math.sin(c.yaw) * 2.6 * f + Math.cos(c.yaw) * 1.7 * s; if (!blocked(x, z, .4, c)) { m.position.x = x; m.position.z = z; break; } }
  sfx('door');
}
const sfx = n => { try { window.__TA && __TA.sfx(n); } catch (e) {} };
const at = new THREE.Vector3();
function blocked(x, z, r, own) {
  const L = window.DSBreak && window.DSBreak.obs(); if (!L) return false;
  for (const o of L) {
    if (!o.on || o.brk || (own && o === own.obs)) continue;
    const cx = o.r ? o.x + (x - o.x) * Math.min(1, o.r / (Math.hypot(x - o.x, z - o.z) || 1)) : Math.max(o.a, Math.min(o.c, x)), cz = o.r ? o.z + (z - o.z) * Math.min(1, o.r / (Math.hypot(x - o.x, z - o.z) || 1)) : Math.max(o.b, Math.min(o.d, z));
    if (Math.hypot(x - cx, z - cz) >= r) continue;
    if (o.car) return true;
    at.set(cx, .25, cz); if (!(window.DSH && window.DSH(o, at))) return true;   // collide.js: is there really something solid here?
  }
  return false;
}
function traffic(x, z, ox, oz) { const C = window.DSCars && window.DSCars.cars ? window.DSCars.cars() : []; return C.some(c => { const q = c.mesh.position, l = (c.mesh.userData.len || 4.3) / 2, a = c.axis === 'x'; return Math.abs(q.x - x) < (a ? l : 1) + RAD && Math.abs(q.z - z) < (a ? 1 : l) + RAD && Math.hypot(q.x - x, q.z - z) < Math.hypot(q.x - ox, q.z - oz); }); }   // driving away from it is always allowed

let bump = 0;
function drive(dt) {
  const m = me(), p = m.position, c = cur; if (hidden !== m) { hidden = m; } m.visible = false;
  if (!prev) prev = { x: p.x, z: p.z };
  const dx = p.x - prev.x, dz = p.z - prev.z, want = Math.hypot(dx, dz) / dt;   // what the town engine did with the keys
  if (want > 60) { prev = { x: p.x, z: p.z }; c.x = p.x; c.z = p.z; speed = 0; }   // the player was moved (respawn, map)
  else {
    const law = window.DSLaws && window.DSLaws.speed ? window.DSLaws.speed / 3.6 : 99, top = Math.min(TOP, law);
    if (want > 1.2) {
      const aim = Math.atan2(-dz, dx); let d = aim - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      const turn = Math.sign(d) * Math.min(Math.abs(d), dt * (1.5 + Math.min(1.7, speed * .22))); yaw += turn;
      const go = Math.abs(d) > 2 ? top * .25 : top * (want > 7 ? 1 : .62) * (1 - Math.min(.55, Math.abs(d) * .35)); speed += (go - speed) * Math.min(1, dt * (go < speed ? 2.4 : 1.1));
    } else speed *= Math.exp(-dt * 1.9);
    if (speed < .05) speed = 0;
    let x = prev.x, z = prev.z; const n = Math.max(1, Math.ceil(speed * dt / .35)), fx = Math.cos(yaw), fz = -Math.sin(yaw), b = K.userData.bounds;
    for (let i = 0; i < n && speed; i++) {
      const nx = x + fx * speed * dt / n, nz = z + fz * speed * dt / n, tx = nx + fx * 1.25, tz = nz + fz * 1.25;
      if (window.DSBreak && speed > 2.5) { if (window.DSBreak.hit(tx, tz, RAD, fx, fz, speed)) speed *= .93; }
      if (blocked(tx, tz, RAD, c) || traffic(tx, tz, x + fx * 1.25, z + fz * 1.25) || nx < b.a + 1 || nx > Math.min(b.c, b.ex0) - 1 || nz < b.b + 1 || nz > b.d - 1) { if (speed > 5 && performance.now() - bump > 500) { bump = performance.now(); sfx('boom'); } speed *= -.25; if (Math.abs(speed) < .8) speed = 0; if (speed) { x -= fx * .12; z -= fz * .12; } speed = 0; break; }
      x = nx; z = nz;
    }
    p.x = x; p.z = z; prev = { x, z }; c.x = x; c.z = z;
  }
  const gy = window.DSBreak ? window.DSBreak.ground(c.x, c.z) : .1; c.y += (gy - c.y) * Math.min(1, dt * 12); c.yaw = yaw;
  c.m.position.set(c.x, c.y, c.z); c.m.rotation.y = yaw; m.rotation.y = yaw + Math.PI / 2;
  c.m.userData.wheels.forEach(w => { w.rotation.y -= speed * dt / .45; });
  if (meter) meter.textContent = Math.round(speed * 3.6) + ' ' + T('كم/س', 'km/h');
  if (eng) { try { eng.o.frequency.setTargetAtTime(48 + speed * 6, eng.a.currentTime, .08); eng.g.gain.setTargetAtTime(.018 + speed * .0011, eng.a.currentTime, .1); } catch (e) {} }
}
let eng = null, ac = null;
function hum(on) {
  try {
    if (!on) { if (eng) { eng.o.stop(); eng = null; } return; }
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 48; f.type = 'lowpass'; f.frequency.value = 340; g.gain.value = .018; o.connect(f).connect(g).connect(ac.destination); o.start(); eng = { o, g, a: ac };
  } catch (e) {}
}
function ui() {
  const st = document.createElement('style');
  st.textContent = '#drvBtn{position:fixed;left:50%;bottom:calc(max(26px,env(safe-area-inset-bottom)) + 92px);transform:translateX(-50%);z-index:7;min-height:52px;padding:0 20px;border-radius:18px;border:2px solid #fff;background:linear-gradient(180deg,#f59e0b,#d97706);color:#fff;font:800 17px system-ui,Tahoma,sans-serif;box-shadow:0 8px 22px #0007;cursor:pointer;display:flex;align-items:center;gap:8px}#drvBtn[hidden]{display:none}@media(max-height:480px){#drvBtn{bottom:74px;min-height:44px;font-size:15px}}#drvBtn small{font:800 14px system-ui;background:#0005;border-radius:9px;padding:3px 8px}';
  document.head.appendChild(st); btn = document.createElement('button'); btn.id = 'drvBtn'; btn.type = 'button'; btn.hidden = true; document.body.appendChild(btn);
  btn.onclick = toggle;
  addEventListener('keydown', e => { if (e.code !== 'KeyC' || e.repeat || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || !window.Town3D.on()) return; toggle(); });
}
function toggle() { if (cur) leave(); else if (near) enter(near); paint(); }
let state = ''; function paint() {
  const s = cur ? 'in' : near ? 'near' : ''; if (s === state) return; state = s; btn.hidden = !s; meter = null;
  if (s) { btn.innerHTML = s === 'in' ? '🚪 ' + T('انزل', 'Get out') + ' <small></small>' : '🚗 ' + T('اركب العربية', 'Drive this car') + (PHONE ? '' : ' <small>C</small>'); if (s === 'in') meter = btn.querySelector('small'); }
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden || !dt) return;
  const m = me(), B = window.DSBreak; if (!m) return;
  let s = m; while (s.parent) s = s.parent; if (!s.isScene || !s.userData.span) return;
  if (s !== K || cars.some(c => !c.m.parent)) { if (B && !B.ready() && now < 4e4) return; K = s; build(); }   // after the street things are placed
  if (cur) drive(dt);
  else { near = null; let d = 3.3; if (window.Town3D.on()) for (const c of cars) { const q = Math.hypot(c.x - m.position.x, c.z - m.position.z); if (q < d) { d = q; near = c; } } }
  paint();
}
function boot() { if (!me() || !window.DSObs || !window.DSH) return setTimeout(boot, 600); ui(); last = performance.now(); requestAnimationFrame(frame); }
if (!OFF) load().then(boot);
window.DSDrive = { on: () => !!cur, speed: () => speed, cars: () => cars, enter: i => enter(cars[i || 0]), leave };
