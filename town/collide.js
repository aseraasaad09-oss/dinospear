// TOWN COLLIDE V03 (13/12, V2.13): obstacles have a real height now.
// Before: every obstacle was an endless invisible column (from the ground to the sky), so a 30 cm bench blocked you like a wall.
// Now the town measures the real 3D surface under the player (a ray from the sky straight down, cached on a 0.5 m grid):
//  * feet above that surface (you jumped high enough) → you pass over it
//  * low surfaces (up to 3.2 m) can be stood on: a bench, the fountain rim, a box…
//  * up on something and the next step is a tall part (the fountain's pillar) → you just stop, no teleport
// Hooked into the town's movement code through window.DSH (per obstacle) and window.DSFloor (the floor under you).
import * as THREE from 'three';

let K = null, list = [], listAt = 0;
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
    if (!obs || !root()) return F;
    let inside = false;
    for (const o of obs) { if (!o.on) continue; if (o.r ? Math.hypot(u.x - o.x, u.z - o.z) < o.r + .34 : (u.x > o.a - .34 && u.x < o.c + .34 && u.z > o.b - .34 && u.z < o.d + .34)) { inside = true; break; } }
    if (inside) {
      let h = hAt(u.x, u.z); if (h > 3.2 && L.ok) h = hAt(L.x, L.z);   // walking into a tall part: keep the floor you were on
      if (h <= 3.2 && h > F && u.y >= h - .35) F = h;
      const b = bodyH(u.x, u.z); if (b < .45 || u.y >= b - .35) { L.x = u.x; L.z = u.z; L.ok = true; }   // remember the last free spot
    } else { L.x = u.x; L.z = u.z; L.ok = true; }
  } catch (e) {}
  return F;
};
