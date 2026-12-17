// TOWN COLLIDE V04 (17/12, plan 2.7): no more walking through thin walls.
// V03 looked at the floor height on a 0.5 m grid, so a wall thinner than the grid (a house wall is ~0.2 m) could sit between two
// samples and you walked straight through it. Now every frame we also cast two short rays (knee and chest height) along the step
// you just took; if one hits a wall, you slide along it instead of going in. Doors are open gaps, so they still let you in.
// TOWN COLLIDE V03 (13/12, V2.13): obstacles have a real height now.
// Before: every obstacle was an endless invisible column (from the ground to the sky), so a 30 cm bench blocked you like a wall.
// Now the town measures the real 3D surface under the player (a ray from the sky straight down, cached on a 0.5 m grid):
//  * feet above that surface (you jumped high enough) → you pass over it
//  * low surfaces (up to 3.2 m) can be stood on: a bench, the fountain rim, a box…
//  * up on something and the next step is a tall part (the fountain's pillar) → you just stop, no teleport
// Hooked into the town's movement code through window.DSH (per obstacle) and window.DSFloor (the floor under you).
import * as THREE from 'three';

let K = null, list = [], listAt = -1e9;   // -1e9: fill the list on the first call, not 2.5 s after the page opened
const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), cache = new Map();
function root() {
  const T = window.Town3D; if (!T || !T.me) return null; let s = T.me(); if (!s) return null; while (s.parent) s = s.parent; if (!s.isScene) return null;
  if (K) { let r = K; while (r.parent) r = r.parent; if (r === s) return K; }
  K = null; s.traverse(o => { if (!K && o.userData && o.userData.span && o.userData.R) K = o; }); return K;
}
function solid(o) {
  if (!o.isMesh || o.isSprite || !o.visible) return false;
  const m = o.material; if (m && !Array.isArray(m) && m.transparent && m.opacity < .3) return false;
  const me = window.Town3D.me();
  for (let p = o; p; p = p.parent) { if (p === me || (p.userData && (p.userData.arms || p.name === 'dsCars'))) return false; }
  return true;
}
// walls for the side rays: solid, and not a character (players, robots, pets carry their body parts in userData.P / knee), a car or a bird
function wall(o) {
  if (o.isSkinnedMesh) return false;
  for (let p = o; p; p = p.parent) { const u = p.userData; if (u && (u.P || u.knee || u.robot || u.car || u.bird)) return false; }
  return true;
}
let wlist = [], wlistAt = null;
function walls() { meshes(); if (wlistAt !== listAt) { wlistAt = listAt; wlist = list.filter(wall); } return wlist; }
const side = new THREE.Raycaster(), dir = new THREE.Vector3(), org = new THREE.Vector3(), nrm = new THREE.Vector3();
const PREV = { x: 0, z: 0, y: 0, ok: false }, RAD = .3, LEGS = [1.1];   // one ray at chest-ish height: walls are tall, and one ray keeps phones fast
// first wall hit along the step (x0,z0) → (x1,z1) at knee and chest height; null = the way is clear
function hitWall(x0, z0, x1, z1, y) {
  const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz); if (d < 1e-4) return null;
  dir.set(dx / d, 0, dz / d); let best = null;
  for (const lh of LEGS) {
    org.set(x0, y + lh, z0); side.set(org, dir); side.far = d + RAD;
    let h; try { h = side.intersectObjects(walls(), false)[0]; } catch (e) { h = null; }
    if (h && (!best || h.distance < best.distance)) best = h;
  }
  return best;
}
// stops a step that goes into a wall: keep the part of the step that runs along the wall (slide), drop the part that goes in
function blockWalls(u) {
  if (!PREV.ok) return;
  const x0 = PREV.x, z0 = PREV.z, mx = u.x - x0, mz = u.z - z0, d = Math.hypot(mx, mz);
  if (d < .005 || d > 1.2) return;                                   // standing still, or a teleport (respawn, door, map)
  const h = hitWall(x0, z0, u.x, u.z, Math.min(PREV.y, u.y)); if (!h) return;
  if (h.face) nrm.copy(h.face.normal).transformDirection(h.object.matrixWorld); else nrm.set(-mx / d, 0, -mz / d);
  nrm.y = 0; if (nrm.lengthSq() < 1e-6) nrm.set(-mx / d, 0, -mz / d); nrm.normalize();
  if (nrm.x * mx + nrm.z * mz > 0) nrm.negate();                        // the side of the wall facing us
  const into = mx * nrm.x + mz * nrm.z, sx = mx - nrm.x * into, sz = mz - nrm.z * into;   // the slide along the wall
  const gap = Math.max(0, h.distance - RAD), ax = x0 + dir.x * gap, az = z0 + dir.z * gap; // as close as the wall lets us
  if (Math.hypot(sx, sz) > 1e-4 && !hitWall(ax, az, ax + sx, az + sz, u.y)) { u.x = ax + sx; u.z = az + sz; }
  else { u.x = ax; u.z = az; }
}
function meshes() {
  const now = performance.now();
  if (now - listAt > 2500) { listAt = now; list = []; const k = root(); if (k) k.traverse(o => { if (solid(o)) list.push(o); }); cache.clear(); }
  return list;
}
// height of the solid surface at (x, z), 0 = bare ground
function hAt(x, z) {
  const gx = Math.round(x * 2), gz = Math.round(z * 2), key = gx + ',' + gz, ms = meshes();
  if (cache.has(key)) return cache.get(key);
  from.set(gx / 2, 80, gz / 2); ray.set(from, down); ray.far = 100;
  let h = 0; try { const hit = ray.intersectObjects(ms, false)[0]; if (hit) h = hit.point.y; } catch (e) {}
  if (h > 30) h = 99;
  cache.set(key, h); return h;
}
const L = { x: 0, z: 0, ok: false };
const RING = [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]];
function bodyH(x, z) { let h = 0; for (const [dx, dz] of RING) h = Math.max(h, hAt(x + dx, z + dz)); return h; }   // the player's body, not just a point
// called for every obstacle the player touches. true = the player is free here (above it, or stopped in place).
window.DSH = function (o, e) {
  try {
    if (!e || !root()) return false;
    const h = bodyH(e.x, e.z);
    // V04: a thin box is a wall segment. The 0.5 m floor samples can miss a thin wall, so for a wall we never say
    // "nothing here" unless you really are up above it: the normal wall push runs, the same every frame (no shaking)
    const thin = !o.r && Math.min(o.c - o.a, o.d - o.b) < .6;
    if (thin && h < .45 && e.y < 3.2) return false;
    if (h < .45) return true;                       // nothing solid right here (the obstacle box is bigger than the thing)
    if (e.y >= h - .35) return true;                // above it → walk / jump over it, or stand on it
    if (e.y > .6 && L.ok) { e.x = L.x; e.z = L.z; return true; }   // up on something and the next step is too tall: stop
    return false;                                   // on the ground: the normal wall push
  } catch (err) { return false; }
};
// the floor under the player: the ground (.25) or the top of a low thing they stand on
window.DSFloor = function (u, obs) {
  let F = .25;
  try {
    if (!root()) return F;
    queueMicrotask(() => { PREV.x = u.x; PREV.z = u.z; PREV.y = u.y; PREV.ok = true; });   // where this frame ends (after the push)
    let inside = !obs;
    if (obs) for (const o of obs) { if (!o.on) continue; if (o.r ? Math.hypot(u.x - o.x, u.z - o.z) < o.r + .34 : (u.x > o.a - .34 && u.x < o.c + .34 && u.z > o.b - .34 && u.z < o.d + .34)) { inside = true; break; } }
    if (inside) blockWalls(u);                     // the wall rays only run next to a building, not in the open street
    if (!obs) return F;
    if (inside) {
      let h = hAt(u.x, u.z); if (h > 3.2 && L.ok) h = hAt(L.x, L.z);   // walking into a tall part: keep the floor you were on
      if (h <= 3.2 && h > F && u.y >= h - .35) F = h;
      const b = bodyH(u.x, u.z); if (b < .45 || u.y >= b - .35) { L.x = u.x; L.z = u.z; L.ok = true; }   // remember the last free spot
    } else { L.x = u.x; L.z = u.z; L.ok = true; }
  } catch (e) {}
  return F;
};
