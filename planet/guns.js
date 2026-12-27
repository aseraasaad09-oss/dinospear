// PLANET weapons V01: true sizes (Blender) and true numbers: the bullet's speed, how the air slows it, gravity, rounds a minute, magazine, weight and recoil.
//   v0 m/s · drag 1/m (how quickly air slows it) · rpm · mag · moa spread at rest · kick (up, side) in radians · dmg at the muzzle (body) · kg · re/ree seconds to reload with a round left / empty · rank that opens it
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { E, groundY, onReanchor, seaY } from './engine.js';
import { ray, towns } from './city.js';
import { hitPerson } from './people.js';
export const GUNS = {
  knife: { ar: 'سكينة', en: 'Knife', cal: '18 cm', kg: .3, dmg: 45, melee: 1, rank: 0, rpm: 100 },
  pistol: { ar: 'مسدس خدمة', en: 'Service pistol', cal: '9 mm', v0: 375, drag: .0016, rpm: 420, mag: 17, res: 68, moa: 9, kick: [.016, .006], dmg: 26, kg: .85, re: 1.5, ree: 2.0, modes: ['semi'], rank: 0, zoom: 1.25 },
  smg: { ar: 'رشاش صغير', en: 'Submachine gun', cal: '9 mm', v0: 400, drag: .0016, rpm: 800, mag: 30, res: 120, moa: 8, kick: [.0085, .005], dmg: 24, kg: 2.9, re: 2.1, ree: 2.8, modes: ['auto', 'burst', 'semi'], rank: 2, zoom: 1.35 },
  shotgun: { ar: 'خرطوش', en: 'Pump shotgun', cal: '12 ga', v0: 400, drag: .0042, rpm: 70, mag: 7, res: 35, moa: 60, pel: 9, kick: [.055, .012], dmg: 17, kg: 3.4, re: .55, ree: .55, one: 1, modes: ['pump'], rank: 3, zoom: 1.2 },
  battle: { ar: 'رشاش خشب', en: 'Battle rifle', cal: '7.62×39', v0: 715, drag: .00088, rpm: 600, mag: 30, res: 120, moa: 4, kick: [.0155, .0075], dmg: 40, kg: 4.1, re: 2.4, ree: 3.2, modes: ['auto', 'semi'], rank: 5, zoom: 1.4 },
  rifle: { ar: 'بندقية حديثة', en: 'Modern rifle', cal: '5.56×45', v0: 910, drag: .00074, rpm: 780, mag: 30, res: 150, moa: 2, kick: [.0095, .0042], dmg: 34, kg: 3.4, re: 2.1, ree: 2.7, modes: ['auto', 'burst', 'semi'], rank: 7, zoom: 1.6 },
  heavy: { ar: 'مسدس تقيل', en: 'Heavy pistol', cal: '.50', v0: 470, drag: .0017, rpm: 190, mag: 7, res: 35, moa: 6, kick: [.05, .012], dmg: 58, kg: 2, re: 1.8, ree: 2.3, modes: ['semi'], rank: 9, zoom: 1.3 },
  grenade: { ar: 'قنبلة يدوية', en: 'Hand grenade', cal: '4 s', thr: 15, dmg: 150, blast: 9, fuse: 4, rpm: 40, mag: 1, res: 3, kg: .4, re: .8, ree: .8, modes: ['throw'], rank: 10, zoom: 1.1 },
  sniper: { ar: 'قناصة', en: 'Bolt sniper', cal: '7.62×51', v0: 840, drag: .00055, rpm: 42, mag: 5, res: 25, moa: .6, kick: [.045, .008], dmg: 95, kg: 6.2, re: 2.8, ree: 3.5, modes: ['bolt'], rank: 12, zoom: 8, scope: 1 },
  lmg: { ar: 'رشاش تقيل', en: 'Light machine gun', cal: '7.62×51', v0: 850, drag: .00058, rpm: 700, mag: 100, res: 200, moa: 5, kick: [.0125, .009], dmg: 44, kg: 9.5, re: 5.2, ree: 6.2, modes: ['auto'], rank: 15, zoom: 1.4 },
  rocket: { ar: 'قاذف صواريخ', en: 'Rocket launcher', cal: '85 mm', v0: 115, boost: 295, drag: 0, rpm: 20, mag: 1, res: 3, moa: 6, kick: [.03, .01], dmg: 260, blast: 11, kg: 8.5, re: 3.6, ree: 3.6, modes: ['semi'], rank: 18, zoom: 2.2 }
};
export const ORDER = Object.keys(GUNS); let src = null;
export const load = () => new GLTFLoader().loadAsync('../assets/models/planet/guns.glb?v=V01').then(g => { src = g.scene; });
export function model(id) { const n = src && src.getObjectByName(id); if (!n) return new THREE.Group(); const o = n.clone(true); o.position.set(0, 0, 0); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; }

// ---------- sound: made from noise, with the real delay of 343 m/s ----------
let ac = null, nb = null; export const sound = { on: true }; export function wake() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); }
export function noise(freq, len, vol, dist = 0, type = 'lowpass') { if (!ac || !sound.on || document.hidden) return; const t = ac.currentTime + dist / 343, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = type; f.frequency.setValueAtTime(freq / (1 + dist / 160), t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * .12), t + len); const v = Math.max(.0005, vol / (1 + dist / 22)); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + len); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + len + .05); }
const bang = (g, d) => { const big = Math.min(1.4, .5 + g.dmg * (g.pel || 1) / 110); noise(6500, .06, .5 * big, d, 'highpass'); noise(2400, .16 + big * .1, .85 * big, d); noise(420, .35 + big * .4, .6 * big, d); }; export const click = f => noise(f || 3800, .035, .16, 0, 'bandpass');

// ---------- bullets in the air ----------
const shots = [], bits = [], pool = [], v1 = new THREE.Vector3(), v2 = new THREE.Vector3(); let tracer, dust, dustN = 0; const DN = 500;
export const world = { people: () => [], onHit: () => {}, onBlast: () => {}, eye: new THREE.Vector3() };
export function init() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(400 * 6), 3)); tracer = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .75, fog: false })); tracer.frustumCulled = false; E.scene.add(tracer);
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(c); for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.visible = false; E.scene.add(s); pool.push(s); }
  onReanchor(M => { const R3 = new THREE.Matrix3().setFromMatrix4(M); shots.forEach(s => { s.p.applyMatrix4(M); s.v.applyMatrix3(R3); }); bits.forEach(b => b.s.position.applyMatrix4(M)); });
}
export function puff(p, col, size, life, vy = .6, add) { const s = pool.find(q => !q.visible); if (!s) return; s.visible = true; s.position.copy(p); s.material.color.set(col); s.material.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; s.scale.setScalar(size * .4); bits.push({ s, size, life, t: 0, vy }); }
export function shoot(id, from, dir, moaAll, by, silent) {   // dir = unit vector; by = who shot
  const g = GUNS[id], n = g.pel || 1; for (let i = 0; i < n; i++) { const s = moaAll / 60 * Math.PI / 180 * (Math.random() + Math.random()) / 2, a = Math.random() * 6.283; v1.set(0, 1, 0).cross(dir).normalize(); v2.copy(dir).cross(v1); const d = dir.clone().addScaledVector(v1, Math.cos(a) * s).addScaledVector(v2, Math.sin(a) * s).normalize(); shots.push({ g, id, p: from.clone(), v: d.multiplyScalar(g.thr || g.v0), t: 0, by, d0: from.clone() }); }
  if (!silent && !g.thr) bang(g, from.distanceTo(world.eye)); if (g.thr) noise(900, .12, .1);
}
export function boom(p, g, by) {
  const d = p.distanceTo(world.eye); noise(1400, .5, 1.6, d); noise(180, 1.6, 1.8, d); puff(p, '#fff0b0', g.blast * .9, .16, 0, 1); for (let i = 0; i < 9; i++) puff(v1.copy(p).add(v2.randomDirection().multiplyScalar(g.blast * .18)), i % 2 ? '#ff9a3c' : '#ffcf66', g.blast * .5, .35 + i * .04, 1.4, 1); for (let i = 0; i < 9; i++) puff(v1.copy(p).add(v2.randomDirection().multiplyScalar(g.blast * .25)), i % 2 ? '#4a4642' : '#6b645c', g.blast * .7, 1.6 + Math.random(), 2.2);
  for (const q of world.people()) { if (q.dead) continue; v1.copy(q.p); v1.y += 1; const l = v1.distanceTo(p); if (l > g.blast) continue; const wall = ray(p, v1, true); if (wall && wall.t < .95) continue; world.onHit(q, Math.round(g.dmg * Math.pow(1 - l / g.blast, 1.4)), 'blast', by, v1.clone(), l); }
  towns.forEach(t => t.targets.forEach(k => { v1.set(k.x, 1.4, k.z).applyMatrix4(t.m); if (v1.distanceTo(p) < g.blast * .8) k.fall = 3; })); world.onBlast(p, g.blast, d);
}
const seg = new THREE.Vector3(), hitP = new THREE.Vector3();
export function update(dt) {
  const arr = tracer.geometry.attributes.position; let n = 0;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i], g = s.g; s.t += dt; let dead = s.t > (g.fuse || 6), left = dt;
    while (left > 1e-6 && !dead) {
      const h = Math.min(left, .012); left -= h; const sp = s.v.length(); if (g.boost && s.t > .1 && sp < g.boost) s.v.multiplyScalar(1 + 700 * h / sp); else if (!g.thr) s.v.multiplyScalar(1 / (1 + g.drag * sp * h)); s.v.y -= (g.boost ? 2.5 : 9.81) * h; seg.copy(s.p).addScaledVector(s.v, h);
      let best = 1.01, kind = null, info = null; const w = ray(s.p, seg); if (w) { best = w.t; kind = 'box'; info = w; }
      for (const q of world.people()) { if (q.id === s.by && s.t < .4) continue; const e = hitPerson(q.p, q.yaw, s.p, seg, q.dead); if (e && e.t < best) { best = e.t; kind = 'man'; info = [q, e.zone]; } }
      for (const t of towns.values()) for (const k of t.targets) { if (k.fall > 0) continue; v1.set(k.x, 1.4, k.z).applyMatrix4(t.m); if (v1.distanceTo(s.p) > sp * h + 1) continue; const l = seg.distanceTo(s.p), a = Math.max(0, Math.min(1, v2.copy(v1).sub(s.p).dot(hitP.copy(seg).sub(s.p)) / (l * l))); hitP.copy(s.p).lerp(seg, a); if (hitP.distanceTo(v1) < .5 && a < best) { best = a; kind = 'target'; info = [k, hitP.distanceTo(v1), t, v1.clone()]; } }
      const L = sp * h, m = Math.max(1, Math.ceil(L / 3.5)); for (let k = 1; k <= m; k++) { const a = k / m; if (a >= best) break; hitP.copy(s.p).lerp(seg, a); const gy = groundY(hitP.x, hitP.z), sy = seaY(hitP.x, hitP.z); if (hitP.y < Math.max(gy, sy)) { best = a; kind = gy < sy ? 'sea' : 'ground'; break; } }
      if (!kind) { s.p.copy(seg); continue; } hitP.copy(s.p).lerp(seg, best);
      if (g.thr) { if (kind === 'sea') { s.v.multiplyScalar(.2); s.p.copy(seg); continue; } const nn = kind === 'box' ? info.n : v1.set(0, 1, 0), dn = s.v.dot(nn); if (kind !== 'man') { s.v.addScaledVector(nn, -1.42 * dn).multiplyScalar(.72); s.p.copy(hitP).addScaledVector(nn, .04); if (Math.abs(dn) > 1) noise(1500, .05, .2, hitP.distanceTo(world.eye)); } else s.v.multiplyScalar(.2); continue; }
      dead = true; s.p.copy(hitP); if (g.blast) break; const slow = Math.min(1, Math.pow(sp / g.v0, 1.1)), dist = hitP.distanceTo(s.d0);
      if (kind === 'man') { const z = info[1], dm = Math.round(g.dmg * slow * (z === 'head' ? (g.pel ? 1.8 : 3.2) : z === 'legs' ? .7 : 1)); puff(hitP, '#9c1b1b', .35, .35); world.onHit(info[0], dm, z, s.by, hitP.clone(), dist); }
      else if (kind === 'target') { info[0].fall = 2.2; noise(3200, .4, .5, dist, 'bandpass'); world.onHit({ target: 1, ring: 10 - Math.floor(info[1] / .05) }, 0, 'target', s.by, hitP.clone(), info[3].distanceTo(s.d0)); }
      else { puff(hitP, kind === 'sea' ? '#dff3fb' : kind === 'box' ? '#cdbfa8' : '#b79a6d', kind === 'sea' ? 1.3 : .6, kind === 'sea' ? .5 : .7, kind === 'sea' ? 2.2 : .8); noise(kind === 'box' ? 4200 : 1500, .07, .25, hitP.distanceTo(world.eye), 'bandpass'); }
    }
    if (dead) { if (g.blast) boom(s.p.clone(), g, s.by); shots.splice(i, 1); if (s.o) E.scene.remove(s.o); continue; }
    if (g.thr || g.boost) { if (!s.o) { s.o = g.thr ? model('grenade') : model('rocket').getObjectByName('rocket_mag'); if (s.o) E.scene.add(s.o); } if (s.o) { s.o.position.copy(s.p); if (g.boost) { s.o.lookAt(v1.copy(s.p).sub(s.v)); puff(s.p, '#d8d4cc', 1.1, 1.1, .3); } else s.o.rotation.x += dt * 9; } }
    else if (n < 400) { const l = Math.min(s.v.length() * .012, 9); v1.copy(s.v).normalize(); arr.setXYZ(n * 2, s.p.x, s.p.y, s.p.z); arr.setXYZ(n * 2 + 1, s.p.x - v1.x * l, s.p.y - v1.y * l, s.p.z - v1.z * l); n++; }
  }
  tracer.geometry.setDrawRange(0, n * 2); arr.needsUpdate = true;
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; const k = b.t / b.life; if (k >= 1) { b.s.visible = false; bits.splice(i, 1); continue; } b.s.position.y += b.vy * dt * (1 - k); b.s.scale.setScalar(b.size * (.4 + .6 * Math.sqrt(k))); b.s.material.opacity = (1 - k) * .85; }
}
// how far a bullet falls below the aim line: shown in the weapon's card
export function drop(id, m) { const g = GUNS[id]; if (!g.v0 || g.boost) return 0; let x = 0, y = 0, v = g.v0, t = 0; while (x < m && t < 8) { x += v * .002; v /= 1 + g.drag * v * .002; t += .002; } y = 9.81 * t * t / 2; return y; }
