// PLANET people around you V01: pirates who guard their islands (they see, hear, take their time to aim, and miss) and citizens who walk in the towns.
import * as THREE from 'three';
import * as G from './gen.js';
import { E, groundY, seaY, onReanchor } from './engine.js';
import * as TOWN from './city.js';
import { person, pose, flatten } from './people.js';
import * as W from './guns.js';
export const foes = [], folk = []; const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(); let nid = 1;
onReanchor(M => { [...foes, ...folk].forEach(f => { f.p.applyMatrix4(M); f.g.position.copy(f.p); if (f.go) f.go.applyMatrix4(M); if (f.home) f.home.applyMatrix4(M); }); });
export function addPirates(t) {
  const n = 3 + Math.floor(G.hash(t.camp.id, 5, 5, 5) * 4); for (let i = 0; i < n; i++) { const x = Math.cos(i * 2.2) * (5 + i * 2), z = 6 + Math.sin(i * 2.2) * (5 + i * 2), p = new THREE.Vector3(x, 0, z).applyMatrix4(t.m); p.y = groundY(p.x, p.z); const g = person({ skin: i, hair: i + 1, shirt: ['#7f1d1d', '#1f2937', '#78350f'][i % 3], pants: '#1c1917' }); E.scene.add(g); const gun = ['pistol', 'smg', 'battle', 'shotgun'][(i + t.camp.id) % 4 & 3] || 'pistol', m = W.model(gun); g.userData.hold.add(m); foes.push({ id: 'f' + nid++, town: t.id, p, yaw: Math.random() * 6, g, hp: 100, gun, mag: W.GUNS[gun].mag, st: 0, see: 0, cd: 1, home: p.clone(), go: null, dead: false, gone: 0, sp: 0 }); }
}
export function addFolk(t) { for (let i = 0; i < [8, 6, 4][E.q]; i++) { const p = spot(t, i), g = person({ skin: i * 3 + 1, hair: i, shirt: ['#2563eb', '#e5e7eb', '#16a34a', '#d97706', '#be185d', '#0f766e'][i % 6], pants: ['#27334a', '#57534e', '#1f2937'][i % 3] }); E.scene.add(g); folk.push({ town: t.id, p, yaw: 0, g, go: null, wait: i, fear: 0 }); } }
const spot = (t, i) => { const r = Math.random; v.set(r() * 40 - 20, .2, i % 2 ? 22 + r() * 8 : -20 + r() * 6); if (i % 3 === 0) v.set((r() < .5 ? -1 : 1) * (36 + r() * 3), .2, r() * 40 - 20); return v.clone().applyMatrix4(t.m); };
export function clear(id) { for (const L of [foes, folk]) for (let i = L.length - 1; i >= 0; i--) if (L[i].town === id) { L[i].g.removeFromParent(); L.splice(i, 1); } }
const seesWay = (p, q) => { a.set(p.x, p.y + 1.55, p.z); b.set(q.x, q.y + 1.3, q.z); if (TOWN.ray(a, b, true)) return false; for (let i = 1; i < 6; i++) { v.copy(a).lerp(b, i / 6); if (groundY(v.x, v.z) > v.y) return false; } return true; };
function step(f, dt, sp) { const w = TOWN.walk(f.p, -Math.sin(f.yaw) * sp * dt, -Math.cos(f.yaw) * sp * dt, .27, 1.78), g = groundY(f.p.x, f.p.z), fl = Math.max(g, w.floor); f.p.y += Math.max(-6 * dt, Math.min(4 * dt, fl - f.p.y)); if (w.hit) f.go = null; return w; }
const turn = (f, yaw, k) => { let d = (yaw - f.yaw) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; f.yaw += d * Math.min(1, k); return Math.abs(d); };
let scare = 0; export const loud = () => { scare = 3; };
// me = {p, dead, moving}; quiet = nobody may shoot (safe country)
export function update(dt, me, flat) {
  scare = Math.max(0, scare - dt);
  let firing = foes.filter(f => !f.dead && f.busy).length;      // no more than two shoot at the same moment
  for (const f of foes) {
    const d = f.p.distanceTo(me.p); f.g.visible = d < 900; if (f.dead) { f.busy = false; f.gone += dt; pose(f.g, dt, 0, 'dead'); f.g.position.copy(f.p); if (f.gone > 20) f.g.visible = false; continue; } if (d > 420) { f.busy = false; continue; } if (!f.saw) f.busy = false; let sp = 0; f.cd -= dt; f.tick = (f.tick || 0) - dt;
    if (f.tick <= 0) { f.tick = .3; const ahead = Math.abs(((Math.atan2(-(me.p.x - f.p.x), -(me.p.z - f.p.z)) - f.yaw + 9.4248) % 6.2832) - 3.1416) < 1.15; f.saw = !me.dead && d < 170 && (f.st > 0 || ahead || d < 12 || scare > 0) && seesWay(f.p, me.p); }
    if (f.saw) { f.see = Math.min(3, f.see + dt * (d < 40 ? 1.6 : .8)); f.st = 6; if (!f.last) f.last = new THREE.Vector3(); f.last.copy(me.p); } else { f.see = Math.max(0, f.see - dt * .5); f.st = Math.max(0, f.st - dt); }
    const want = Math.atan2(-(me.p.x - f.p.x), -(me.p.z - f.p.z)), G0 = W.GUNS[f.gun]; let pit = 0;
    if (f.st > 0) { const off = f.saw ? turn(f, want, dt * 5) : 0; pit = Math.atan2(me.p.y - f.p.y, Math.max(2, d)); const far = { pistol: 28, smg: 40, battle: 90, shotgun: 18 }[f.gun]; if (f.saw && d > far) { sp = 3.6; } else if (!f.saw && f.last) { if (Math.hypot(f.last.x - f.p.x, f.last.z - f.p.z) > 3) { turn(f, Math.atan2(-(f.last.x - f.p.x), -(f.last.z - f.p.z)), dt * 5); sp = 2.6; } }
      if (f.saw && f.see > .9 && f.cd <= 0 && off < .15 && d < far * 1.6) {
        if (f.mag <= 0) { f.cd = G0.ree + .6; f.mag = G0.mag; } else { if (!f.busy && firing >= 2) { f.cd = .4 + Math.random() * .8; } else { if (!f.busy) firing++; f.mag--; f.burst = (f.burst || 3) - 1; f.busy = f.burst > 0; f.cd = f.burst > 0 && G0.modes.includes('auto') ? 60 / G0.rpm : (f.burst = 2 + Math.floor(Math.random() * 3), .7 + Math.random() * .9); a.set(0, 0, 0); (f.g.userData.hold.getObjectByName(f.gun + '_muzzle') || f.g).getWorldPosition(a); if (a.distanceTo(f.p) > 4) a.copy(f.p).setY(f.p.y + 1.4); b.copy(me.p); b.y += 1.05 + W.drop(f.gun, d); b.sub(a).normalize(); W.shoot(f.gun, a.clone(), b.clone(), 85 + 170 / (1 + f.see) + (me.moving ? 70 : 0), f.id); W.puff(a, '#ffd27a', .35, .06, 0, 1); } }
      } }
    else { if (!f.go || f.p.distanceTo(f.go) < 1) { f.wait = (f.wait || 0) - dt; if (f.wait <= 0) { f.wait = 2 + Math.random() * 5; f.go = f.home.clone(); f.go.x += Math.random() * 16 - 8; f.go.z += Math.random() * 16 - 8; } } else { turn(f, Math.atan2(-(f.go.x - f.p.x), -(f.go.z - f.p.z)), dt * 3); sp = 1.2; } }
    if (seaY(f.p.x, f.p.z) - groundY(f.p.x - Math.sin(f.yaw) * 1.5, f.p.z - Math.cos(f.yaw) * 1.5) > .5) sp = 0; for (const q of [me, ...foes]) if (q !== f && !q.dead) { const x = f.p.x - q.p.x, z = f.p.z - q.p.z, l = Math.hypot(x, z), m = q === me ? 1.1 : 1.4; if (l < m && l > .01) TOWN.walk(f.p, x / l * (m - l) * Math.min(1, dt * 6), z / l * (m - l) * Math.min(1, dt * 6), .27, 1.78); } step(f, dt, sp); f.g.position.copy(f.p); f.g.rotation.y = f.yaw; pose(f.g, dt, sp, '', f.st > 0, pit); flatten(f.g, flat);
  }
  for (const f of folk) { const d = f.p.distanceTo(me.p); f.g.visible = d < 260; if (d > 260) continue; if (scare > 0 && d < 60) f.fear = 4; f.fear = Math.max(0, f.fear - dt); let sp = 0; if (!f.go || Math.hypot(f.p.x - f.go.x, f.p.z - f.go.z) < 1) { f.wait -= dt; if (f.wait <= 0 || f.fear) { f.wait = 1 + Math.random() * 6; const t = TOWN.towns.get(f.town); if (t) f.go = spot(t, Math.floor(Math.random() * 6)); } } else { turn(f, Math.atan2(-(f.go.x - f.p.x), -(f.go.z - f.p.z)), dt * 5); sp = f.fear ? 4.6 : 1.35; } step(f, dt, sp); f.g.position.copy(f.p); f.g.rotation.y = f.yaw; pose(f.g, dt, sp, '', false, 0); flatten(f.g, flat); }
}
