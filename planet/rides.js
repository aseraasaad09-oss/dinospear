// PLANET rides V01: car, boat and plane. They follow the ground, the waves and the air; all numbers are m, s.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { E, groundY, seaY, onReanchor, trunks } from './engine.js';
import { walk } from './city.js';
export const SRC = {}; export const load = () => Promise.all([new GLTFLoader().loadAsync('../assets/models/planet/rides.glb?v=V01').then(g => { SRC.boat = g.scene.getObjectByName('boat'); SRC.plane = g.scene.getObjectByName('plane'); }), new GLTFLoader().loadAsync('../assets/models/car_sedan.glb?v=V01').then(g => { SRC.car = g.scene; })]);
export const SEAT = { car: [-.38, .22, -.05], boat: [0, .12, .4], plane: [0, .2, .1] };
export function mesh(kind) {
  const g = new THREE.Group(), m = SRC[kind].clone(true); m.position.set(0, 0, 0); if (kind === 'car') m.rotation.y = Math.PI / 2; m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.add(m); g.userData.wheels = []; m.traverse(o => { if (/^wheel\d/.test(o.name)) g.userData.wheels.push(o); if (o.name === 'plane_prop') g.userData.prop = o; }); g.rotation.order = 'YXZ'; return g;
}
export const list = [];                               // rides of this device
export function spawn(kind, p, yaw) { const o = { kind, p: p.clone(), yaw, pitch: 0, roll: 0, v: 0, vy: 0, thr: 0, g: mesh(kind), used: 0 }; E.scene.add(o.g); list.push(o); while (list.length > 3) kill(list[0]); return o; }
export function kill(o) { o.g.removeFromParent(); const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); }
onReanchor(M => { const a = Math.atan2(-M.elements[8], M.elements[0]); list.forEach(o => { o.p.applyMatrix4(M); o.yaw -= a; }); });
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), to = (a, b, k) => a + (b - a) * Math.min(1, k); const tmp = new THREE.Vector3();
export const topSpeed = alt => 95 + Math.pow(Math.max(0, alt - 300), 1.05) * .22;       // the thinner the air, the faster: about 2.4 km/s at 10 km
// i = {f: -1…1 forward, s: -1…1 right, up: -1…1 nose up, boost}; returns '' | 'crash' | 'sink'
export function drive(o, i, dt) {
  const fx = () => -Math.sin(o.yaw), fz = () => -Math.cos(o.yaw); let out = '';
  if (o.kind === 'plane') {
    const alt = o.p.y - Math.max(groundY(o.p.x, o.p.z), seaY(o.p.x, o.p.z)), high = o.p.y - seaY(o.p.x, o.p.z), top = topSpeed(high); o.thr = cl(o.thr + (i.boost || 0) * dt * .5, 0, 1); const air = alt > 1.2, want = o.thr * top;
    o.v = to(o.v, want, dt * (o.v < want ? .28 : .16)); o.v -= Math.sin(o.pitch) * 9.8 * dt * (air ? 1 : 0); o.v = Math.max(0, o.v); const lift = cl((o.v - 18) / 14, 0, 1);
    if (air) { o.roll = to(o.roll, -i.s * .95, dt * 2.6); o.pitch = to(o.pitch, i.up * .62 - (1 - lift) * .5, dt * 1.5); o.yaw += o.roll * dt * .75; } else { o.roll = to(o.roll, 0, dt * 6); o.pitch = to(o.pitch, i.up > 0 && lift > .4 ? i.up * .3 : 0, dt * 2); o.yaw -= i.s * dt * cl(o.v / 8, 0, 1) * .9; }
    o.vy = to(o.vy, Math.sin(o.pitch) * o.v - (1 - lift) * 22, dt * 2.4); const c = Math.cos(o.pitch) * o.v; const w = walk(o.p, fx() * c * dt, fz() * c * dt, 1.4, 2); if (w.hit && o.v > 12) return 'crash'; if (w.hit) o.v *= .5; o.p.y += o.vy * dt; const fl = Math.max(groundY(o.p.x, o.p.z), seaY(o.p.x, o.p.z) - .1, w.floor);
    if (o.p.y <= fl) { if (o.vy < -9 || Math.abs(o.roll) > .75 && o.v > 25) return 'crash'; o.p.y = fl; o.vy = Math.max(0, o.vy); if (!o.thr) o.v = to(o.v, 0, dt * 1.2); } for (const t of trunks) if (o.p.y < t[1] + t[4] && Math.hypot(o.p.x - t[0], o.p.z - t[2]) < t[3] + 1.2 && o.v > 14) return 'crash';
    if (o.g.userData.prop) o.g.userData.prop.rotation.z += dt * (4 + o.thr * 60);
  } else {
    const boat = o.kind === 'boat', max = boat ? 24 : 42, acc = boat ? .55 : .75; o.v = to(o.v, i.f * (i.f < 0 ? max * .3 : max * (i.boost > 0 ? 1 : .72)), dt * (i.f ? (Math.sign(i.f) !== Math.sign(o.v) && Math.abs(o.v) > 1 ? 2 : acc) : .5)); o.yaw -= i.s * dt * cl(Math.abs(o.v) / 6, 0, 1) * (boat ? .9 : 1.35 / (1 + Math.abs(o.v) / 24)) * Math.sign(o.v || 1);
    const x0 = o.p.x, z0 = o.p.z, w = walk(o.p, fx() * o.v * dt, fz() * o.v * dt, 1.05, 1.5); if (w.hit) o.v *= -.2; const gy = Math.max(groundY(o.p.x, o.p.z), w.floor < o.p.y + .6 ? w.floor : -1e9), sy = seaY(o.p.x, o.p.z);
    for (const t of trunks) if (t[3] > .3 || !boat) { const d = Math.hypot(o.p.x - t[0], o.p.z - t[2]); if (d < t[3] + 1 && Math.abs(t[1] - o.p.y) < 4) { o.p.x = x0; o.p.z = z0; o.v *= -.25; break; } }
    if (boat) { if (gy > sy - .55) { o.p.x = x0; o.p.z = z0; if (groundY(x0, z0) > sy - .5) { o.v = cl(o.v, -4, 4); o.p.x += fx() * o.v * dt; o.p.z += fz() * o.v * dt; } else o.v *= -.15; } const t = performance.now() / 1000; o.p.y = Math.max(seaY(o.p.x, o.p.z) + Math.sin(t * 1.4 + o.p.x * .1) * .07, groundY(o.p.x, o.p.z) + .3); o.pitch = to(o.pitch, cl(o.v / 24, 0, 1) * .1 + Math.sin(t * 1.1) * .015, dt * 3); o.roll = to(o.roll, -i.s * cl(o.v / 24, 0, 1) * .22 + Math.sin(t * 1.7) * .02, dt * 3); }
    else {
      const f = 1.3, h1 = floorAt(o, fx() * f, fz() * f), h2 = floorAt(o, -fx() * f, -fz() * f), rx = Math.cos(o.yaw), rz = -Math.sin(o.yaw), h3 = floorAt(o, rx * .8, rz * .8), h4 = floorAt(o, -rx * .8, -rz * .8), sl = (h1 - h2) / 2.6; if (o.p.y > gy + .25) { o.vy -= 9.8 * dt; o.p.y = Math.max(gy, o.p.y + o.vy * dt); } else { o.vy = Math.max(-1, (gy - o.p.y) / Math.max(dt, .008) * .3); o.p.y = to(o.p.y, gy, dt * 22); o.pitch = to(o.pitch, Math.atan(sl), dt * 9); o.roll = to(o.roll, Math.atan((h3 - h4) / 1.6), dt * 9); }
      if (sl * Math.sign(o.v) > .6) o.v *= 1 - dt * 2.5 * sl; if (sy - gy > .9) out = 'sink'; o.g.userData.wheels.forEach(q => { q.rotation.z -= o.v * dt / .45; });
    }
  }
  show(o); return out;
}
const floorAt = (o, dx, dz) => { const g = groundY(o.p.x + dx, o.p.z + dz); if (o.p.y - g < .5) return g; tmp.copy(o.p); const w = walk(tmp, dx, dz, .2, 1.5); return Math.max(g, w.floor); };
export function show(o) { o.g.position.copy(o.p); o.g.rotation.set(o.pitch, o.yaw, o.roll); }
