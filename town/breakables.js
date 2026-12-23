// TOWN BREAKABLES V01 (V2.44) — things on the sidewalks that really break.
// Bins, cones, fruit crates, barrels, fire hydrants, post boxes, fences and kiosks (assets/models/break, tools/blender/break_models.py).
//  * light things (bin, cone, fruit crate) break when you walk into them; heavy ones stop you like a wall
//    until you RUN into them, or hit them with a car (town/drive.js, and the town's own traffic)
//  * they break into real shards cut in Blender: every shard flies, bounces, rolls and ends up lying flat
//  * a hydrant shoots water, a fruit crate spills its fruit and sometimes drops something useful
//  * what broke comes back after a minute (never on top of the player)
// The places come from a fixed seed, so every player sees the same street; the breaking itself is on this device only.
// Collision: every thing is a normal town obstacle (window.DSObs) and window.DSH asks us first (town/collide.js keeps the rest).
// Light on phones: only things near you are drawn (2 draws a type), fewer of them, fewer shards, no shadows; weak devices get less again.
// Off switch: localStorage ds_break = 'off'.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const T = (a, e) => (document.documentElement.lang || 'ar') !== 'en' ? a : e;
const OFF = ls('ds_break') === 'off';
const PHONE = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const LOW = ls('town_q') === 'low' || (navigator.deviceMemory && navigator.deviceMemory <= 3) || document.documentElement.classList.contains('dsLess');
const Q = LOW ? { per: 3, range: 34, shards: 40, water: 70, keep: .5 } : PHONE ? { per: 5, range: 44, shards: 80, water: 120, keep: .75 } : { per: 10, range: 78, shards: 240, water: 280, keep: 1 };
const BACK = 60, KE = 52, HALF = 19;             // seconds until it comes back · town grid · half a block (sidewalk edge)
const BASE = new URL('../assets/models/break/', import.meta.url).href;

// r: round size, or w/d: box size · h: height · light: a walk breaks it · snd: what it sounds like
const TYPES = {
  trash:   { r: .34, h: .9, light: 1, snd: 'metal', w8: 5 },
  cone:    { r: .24, h: .72, light: 1, snd: 'soft', w8: 5 },
  fruit:   { w: .86, d: .6, h: .8, light: 1, snd: 'wood', w8: 4 },
  barrel:  { r: .33, h: .95, snd: 'metal', w8: 4 },
  hydrant: { r: .26, h: .85, snd: 'metal', w8: 2 },
  mailbox: { w: .56, d: .5, h: 1.25, snd: 'metal', w8: 2 },
  fence:   { w: 2, d: .16, h: 1.1, snd: 'wood', w8: 0 },
  kiosk:   { w: 1.95, d: 1.5, h: 2.5, snd: 'wood', w8: 0 },
};
const RUN = 7.4, WALK = 1.1;                      // m/s: the town walks at 5.6 and runs at 10

// ---------- models: every material becomes a vertex colour, so one type = one painted mesh + one metal mesh ----------
const MATS = [new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: .04, side: THREE.DoubleSide }),
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .78, side: THREE.DoubleSide })];
const LIB = {};
function bake(node, dirty) {
  const out = [[], []], c = new THREE.Color(); node.updateMatrixWorld(true);
  const inv = node.matrixWorld.clone().invert(), m4 = new THREE.Matrix4();
  node.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
    const n = g.attributes.position.count, col = new Float32Array(n * 3), p = g.attributes.position;
    for (let i = 0; i < n; i++) {
      c.copy(o.material.color);
      if (dirty) c.multiplyScalar(.7 + .3 * Math.min(1, p.getY(i) / .35));   // a little street dirt near the ground
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); out[o.material.metalness > .5 ? 1 : 0].push(g);
  });
  return out.map(l => l.length ? mergeGeometries(l, false) : null);
}
async function load() {
  const L = new GLTFLoader();
  await Promise.all(Object.keys(TYPES).map(async k => {
    try {
      const s = (await L.loadAsync(BASE + k + '.glb?v=V01')).scene, lib = { whole: null, parts: [] };
      for (const o of [...s.children]) {
        if (o.name === 'whole') { lib.whole = bake(o, true); continue; }
        const at = o.position.clone(); o.position.set(0, 0, 0);
        const geos = bake(o, false).map((g, i) => [g, i]).filter(x => x[0]), box = new THREE.Box3();
        geos.forEach(([g]) => { g.computeBoundingBox(); box.union(g.boundingBox); });
        lib.parts.push({ at, geos, ext: box.getSize(new THREE.Vector3()).multiplyScalar(.5).max(new THREE.Vector3(.01, .01, .01)), loose: /^f\d/.test(o.name) });
      }
      if (lib.whole) LIB[k] = lib;
    } catch (e) {}                                   // one model that did not load never stops the rest
  }));
}

// ---------- the street plan ----------
let K = null, OBS = null, group = null, items = [], meshes = {}, planned = false;
const rnd = seed => { let s = seed >>> 0 || 1; return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9E3779B9 >>> 0; const t = Math.imul(s ^ (s >>> 13), 3266489917) >>> 0; return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; };
const me = () => { const t = window.Town3D; return t && t.me ? t.me() : null; };
function root() {
  let s = me(); if (!s) return null; while (s.parent) s = s.parent; if (!s.isScene) return null;
  if (s.userData.span && s.userData.R) return s; let k = null; s.traverse(o => { if (!k && o.userData.span && o.userData.R) k = o; }); return k;
}
const GOV = [[-38, 2], [4, 38], [46, 0], [-52, -2], [54, 12], [-66, 2], [66, 2], [-66, 14], [-38, -62], [-38, 62], [-56, -48], [52, 56]];   // the state's building lots (town/state.js SLOTS)
const onRoad = (x, z) => { const f = v => Math.abs(((v % KE) + KE * 1.5) % KE - KE / 2) > HALF + .02; return f(x) || f(z); };
const ground = (x, z) => onRoad(x, z) ? .03 : .245;
function wish() {                                  // where we would like to put things; canStand() then says yes or no
  const R = K.userData.R, list = [], pick = Object.entries(TYPES).flatMap(([k, t]) => Array(t.w8).fill(k));
  for (let bx = -R; bx <= R; bx++) for (let bz = -R; bz <= R; bz++) {
    const r = rnd((bx + 50) * 7919 + (bz + 50) * 104729), L = [];
    // side 0: +z edge, 1: +x, 2: -z, 3: -x. u runs along the edge, o is the distance from the middle of the block
    const put = (side, u, o, type) => { const a = side * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); L.push({ type, x: bx * KE + u * c + o * s, z: bz * KE - u * s + o * c, ry: a, side }); };
    const kiosk = r() < .34;
    if (kiosk) put(Math.floor(r() * 4), 0, 18.05, 'kiosk');
    if (r() < .5) { const sd = Math.floor(r() * 4), u0 = r() < .5 ? -14.6 : 12.6; for (let i = 0; i < (PHONE ? 2 : 3); i++) put(sd, u0 + i * 2.02 * Math.sign(-u0), 18.72, 'fence'); }
    let n = 0;
    for (let tries = 0; n < Q.per && tries < 40; tries++, n++) {
      const side = Math.floor(r() * 4), type = pick[Math.floor(r() * pick.length)], u = (r() - .5) * 33;
      const road = (type === 'cone' || type === 'barrel') && r() < .45;
      put(side, u, road ? 19.75 : 18.42, type);
      if (type === 'cone' && r() < .7) for (let i = 1; i < 3; i++) put(side, u + i * 1.5, road ? 19.75 : 18.42, 'cone');
      if (type === 'barrel' && r() < .35) put(side, u + .8, road ? 19.75 : 18.42, 'barrel');
    }
    list.push(...L);
  }
  return list;
}
const ray = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), v1 = new THREE.Vector3();
let solids = [];
function topAt(x, z) { ray.set(v1.set(x, 3.4, z), DOWN); ray.far = 4; const near = solids.filter(s => (s.c.x - x) ** 2 + (s.c.z - z) ** 2 <= s.r2); const h = ray.intersectObjects(near.map(s => s.o), false)[0]; return h ? h.point.y : 0; }
function size(t, ry) { if (t.r) return [t.r, t.r]; return Math.abs(Math.sin(ry)) > .5 ? [t.d / 2, t.w / 2] : [t.w / 2, t.d / 2]; }
function canStand(w, spawn) {
  const t = TYPES[w.type], [hx, hz] = size(t, w.ry), m = .28;
  if (spawn && Math.hypot(w.x - spawn.x, w.z - spawn.z) < 3.4) return false;
  const lx = ((w.x % KE) + KE * 1.5) % KE - KE / 2, lz = ((w.z % KE) + KE * 1.5) % KE - KE / 2, along = w.side % 2 ? lz : lx;
  if (w.side % 2 === 0 && Math.abs(Math.abs(along) - 9.5) < 2.3) return false;                        // the way to a front door stays open
  if (w.type !== 'kiosk' && Math.abs(along) < 1.7) return false;                                      // the path between the houses
  for (const [x, z] of GOV) if (Math.hypot(w.x - x, w.z - z) < 6.4) return false;
  for (const o of OBS) if (o.on && w.x + hx + m > o.a && w.x - hx - m < o.c && w.z + hz + m > o.b && w.z - hz - m < o.d) return false;
  const g = ground(w.x, w.z), lim = w.type === 'kiosk' ? .3 : .1;
  for (const [sx, sz] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (Math.abs(topAt(w.x + sx * hx * .9, w.z + sz * hz * .9) - g) > lim) return false;
  return true;
}
let planning = null;
function plan() {
  items.forEach(i => { i.obs.on = false; }); items = []; planned = false; clearShards();
  if (group && group.parent) group.parent.remove(group);
  group = new THREE.Group(); group.name = 'dsBreak'; group.userData.noMerge = group.userData.arms = true;   // arms: the floor and wall rays of collide.js skip us, the box below does the work
  K.add(group); meshes = {};
  solids = []; const sp = new THREE.Sphere();
  K.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.userData.dsMerged || !o.geometry.attributes.position) return; for (let p = o; p; p = p.parent) if (p.userData.noMerge || p.userData.P || p === me()) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); solids.push({ o, c: sp.center.clone(), r2: sp.radius * sp.radius }); });
  const list = wish().filter(w => LIB[w.type]), spawn = me() ? me().position.clone() : null, k0 = K; let i = 0;
  clearInterval(planning);
  planning = setInterval(() => {                    // a few a time, so the town never freezes
    if (K !== k0) return clearInterval(planning);
    const t0 = performance.now();
    while (i < list.length && performance.now() - t0 < 5) { const w = list[i++]; if (canStand(w, spawn)) addItem(w); }
    if (i >= list.length) { clearInterval(planning); solids = []; planned = true; dirty = true; }
  }, 30);
}
function addItem(w) {
  const t = TYPES[w.type], it = { ...w, t, y: ground(w.x, w.z), broken: false, back: 0, pop: 1 };
  if (t.r) it.ry += (w.x * 7.3 + w.z * 3.1) % 6;
  const [hx, hz] = size(t, w.ry), o = window.DSObs(w.x, w.z, t.r || .5);
  if (!t.r) { o.r = 0; o.a = w.x - hx; o.c = w.x + hx; o.b = w.z - hz; o.d = w.z + hz; }
  o.brk = it; it.obs = o; it.hx = hx; it.hz = hz; items.push(it); dirty = true; return it;
}

// ---------- drawing the whole ones: only those near the player ----------
let dirty = true, drawAt = 0;
const mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), sv = new THREE.Vector3(), pv = new THREE.Vector3();
function draw(px, pz) {
  const R2 = Q.range * Q.range, by = {};
  for (const it of items) { if (it.broken) continue; const d = (it.x - px) ** 2 + (it.z - pz) ** 2; if (d < R2) (by[it.type] = by[it.type] || []).push(it); }
  for (const k in LIB) {
    const l = by[k] || [];
    if (!meshes[k] || meshes[k].cap < l.length) {
      if (meshes[k]) meshes[k].m.forEach(m => { group.remove(m); m.dispose(); });
      const cap = Math.max(12, l.length * 2);
      meshes[k] = { cap, m: LIB[k].whole.map((g, i) => { if (!g) return null; const m = new THREE.InstancedMesh(g, MATS[i], cap); m.castShadow = !PHONE && !LOW; m.receiveShadow = !PHONE; m.frustumCulled = false; group.add(m); return m; }).filter(Boolean) };
    }
    l.forEach((it, i) => { const s = it.pop < 1 ? 1 + Math.sin(it.pop * Math.PI) * .18 - (1 - it.pop) ** 2 : 1; mt.compose(pv.set(it.x, it.y, it.z), qt.setFromAxisAngle(UP, it.ry), sv.set(s, s, s)); meshes[k].m.forEach(m => m.setMatrixAt(i, mt)); });
    meshes[k].m.forEach(m => { m.count = l.length; m.visible = l.length > 0; m.instanceMatrix.needsUpdate = true; });
  }
}

// ---------- breaking ----------
const shards = [], waters = [], gifts = [];
let weak = false;                                  // measured while you play: slow frames → fewer shards and drops
const V = () => new THREE.Vector3();
function smash(it, dx, dz, speed) {
  if (it.broken) return; it.broken = true; it.obs.on = false; it.back = BACK; dirty = true;
  const lib = LIB[it.type], l = Math.hypot(dx, dz) || 1, pow = Math.min(14, Math.max(3, speed)), rot = new THREE.Quaternion().setFromAxisAngle(UP, it.ry), max = Q.shards * (weak ? .5 : 1);
  dx /= l; dz /= l;
  lib.parts.forEach((p, i) => {
    if (i && Math.random() > (weak ? .5 : Q.keep) && !p.loose) return;
    while (shards.length >= max) dropShard(0);
    const o = new THREE.Group(); p.geos.forEach(([g, m]) => { const a = new THREE.Mesh(g, MATS[m]); a.castShadow = !PHONE && !LOW; o.add(a); });
    const off = p.at.clone().applyQuaternion(rot); o.quaternion.copy(rot); o.position.set(it.x, it.y, it.z).add(off); group.add(o);
    const mass = .6 + Math.min(1.4, p.ext.length() * 1.6), out = V().set(off.x, 0, off.z).normalize(), f = pow * (.45 + Math.random() * .5) / mass, hi = off.y / it.t.h;
    shards.push({ o, e: p.ext, ball: p.loose, life: 5.5 + Math.random() * 2.5, still: 0,
      v: V().set(dx * f + out.x * pow * .16 + (Math.random() - .5) * 1.6, 1.2 + pow * (.12 + .26 * Math.random()) * (.5 + hi), dz * f + out.z * pow * .16 + (Math.random() - .5) * 1.6),
      w: V().set((Math.random() - .5) * 9, (Math.random() - .5) * 7, (Math.random() - .5) * 9).addScaledVector(V().set(dz, 0, -dx), pow * .5) });
  });
  sound(it.t.snd, pow); dust(it, pow);
  if (it.type === 'hydrant') water(it);
  if (it.type === 'fruit' && Math.random() < .38) gift(it, dx, dz);
  if (speed > RUN && navigator.vibrate) { try { navigator.vibrate(25); } catch (e) {} }
  if (!it.t.light || speed > RUN) count++;
}
let count = 0;
function dropShard(i) { const s = shards[i]; group.remove(s.o); shards.splice(i, 1); }
function clearShards() { shards.length = 0; waters.forEach(w => w.end()); waters.length = 0; gifts.length = 0; puffs.length = 0; }
// a shard is a box in the physics: it bounces on its lowest corner, rolls, and turns until it lies on its flat side
const ax = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], dq = new THREE.Quaternion(), ev = new THREE.Vector3();
function stepShards(dt, p, pv2) {
  for (let i = shards.length - 1; i >= 0; i--) {
    const s = shards[i], o = s.o; s.life -= dt;
    if (s.life <= 0) { dropShard(i); continue; }
    if (s.life < .6) o.scale.setScalar(Math.max(.01, s.life / .6));
    if (p && s.still !== 2) { const dx = o.position.x - p.x, dz = o.position.z - p.z, d = dx * dx + dz * dz; if (d < .3 && pv2 > 1 && o.position.y < 1) { const k = Math.min(5, pv2 * .5) / (Math.sqrt(d) + .2); s.v.x += dx * k; s.v.z += dz * k; s.v.y += 1.2; s.still = 0; } }   // you kick what lies in your way
    if (s.still === 1) continue;
    s.v.y -= 19 * dt; o.position.addScaledVector(s.v, dt);
    const wl = s.w.length(); if (wl > .01) o.quaternion.premultiply(dq.setFromAxisAngle(ev.copy(s.w).divideScalar(wl), wl * dt)).normalize();
    o.matrix.makeRotationFromQuaternion(o.quaternion).extractBasis(ax[0], ax[1], ax[2]);
    const E = [s.e.x, s.e.y, s.e.z], low = s.ball ? s.e.y : Math.abs(ax[0].y) * E[0] + Math.abs(ax[1].y) * E[1] + Math.abs(ax[2].y) * E[2], g = ground(o.position.x, o.position.z);
    if (o.position.y - low < g) {
      o.position.y = g + low; const hit = -s.v.y;
      if (hit > 1.1) { s.v.y = hit * (s.ball ? .5 : .36); s.w.multiplyScalar(.72).x += (Math.random() - .5) * hit; s.w.z += (Math.random() - .5) * hit; if (hit > 3 && Math.random() < .25) tick(); }
      else s.v.y = 0;
      const fr = Math.exp(-dt * (s.ball ? 1.1 : 5)); s.v.x *= fr; s.v.z *= fr;
      if (s.ball) { s.w.set(s.v.z / s.e.y, 0, -s.v.x / s.e.y); }
      else {
        let k = 0; if (E[1] < E[k]) k = 1; if (E[2] < E[k]) k = 2;                    // the thin side wants to face up
        const a = ax[k]; if (a.y < 0) a.negate(); ev.crossVectors(a, UP); s.w.multiplyScalar(Math.exp(-dt * 6)).addScaledVector(ev, dt * 60);
        if (hit <= 1.1 && s.v.lengthSq() < .02 && ev.lengthSq() < .004) { s.still = 1; }
      }
      if (s.ball && s.v.lengthSq() < .01) s.still = 1;
    }
  }
}
// ---------- water ----------
const dropMat = new THREE.PointsMaterial({ color: 0xd8f1ff, size: PHONE ? .17 : .13, transparent: true, opacity: .8, depthWrite: false });
const poolMat = new THREE.MeshStandardMaterial({ color: 0x7fb4d8, roughness: .06, metalness: .2, transparent: true, opacity: .5, depthWrite: false });
const poolGeo = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
function water(it) {
  if (waters.length > 1) waters.shift().end();
  const n = Math.round(Q.water * (weak ? .45 : 1)), pos = new Float32Array(n * 3).fill(-50), vel = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, dropMat); pts.frustumCulled = false; const pool = new THREE.Mesh(poolGeo, poolMat.clone()); pool.position.set(it.x, it.y + .012, it.z); pool.scale.setScalar(.01); group.add(pts, pool);
  const hiss = noise(13, .05, 1400, 'highpass'); let t = 0, next = 0; const y0 = it.y + .12;
  waters.push({ end() { group.remove(pts, pool); geo.dispose(); pool.material.dispose(); try { hiss && hiss.stop(); } catch (e) {} },
    step(dt) {
      t += dt; const on = t < 13, force = on ? Math.min(1, t * 3) * (t > 10.5 ? Math.max(.12, (13 - t) / 2.5) : 1) : 0;
      let born = on ? Math.ceil(n * dt / 1.35) : 0;
      while (born-- > 0) { const i = next; next = (next + 1) % n; const a = Math.random() * 6.283, sp = Math.random() * .9; pos[i * 3] = it.x; pos[i * 3 + 1] = y0; pos[i * 3 + 2] = it.z; vel[i * 3] = Math.cos(a) * sp; vel[i * 3 + 2] = Math.sin(a) * sp; vel[i * 3 + 1] = (8.4 + Math.random() * 1.8) * force; }
      for (let i = 0; i < n; i++) { if (pos[i * 3 + 1] < -40) continue; vel[i * 3 + 1] -= 14 * dt; for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt; if (pos[i * 3 + 1] < it.y && vel[i * 3 + 1] < 0) { if (vel[i * 3 + 1] < -5) { vel[i * 3 + 1] *= -.16; vel[i * 3] *= 1.7; vel[i * 3 + 2] *= 1.7; pos[i * 3 + 1] = it.y + .01; } else pos[i * 3 + 1] = -50; } }
      geo.attributes.position.needsUpdate = true;
      pool.scale.setScalar(Math.min(2.3, .3 + t * .34)); if (t > 20) pool.material.opacity = .5 * Math.max(0, (26 - t) / 6);
      return t < 26;
    } });
}
// ---------- dust ----------
const puffs = [], puffMat = new THREE.PointsMaterial({ color: 0xcfc3ae, size: .5, transparent: true, opacity: .5, depthWrite: false });
function dust(it, pow) {
  if (weak || LOW || puffs.length > 4) return; const n = PHONE ? 8 : 18, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([it.x + (Math.random() - .5) * it.hx * 2, it.y + Math.random() * it.t.h * .6, it.z + (Math.random() - .5) * it.hz * 2], i * 3); vel.push([(Math.random() - .5) * pow * .3, .4 + Math.random(), (Math.random() - .5) * pow * .3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const p = new THREE.Points(g, puffMat.clone()); group.add(p); puffs.push({ p, vel, t: 0 });
}
// ---------- the useful thing in a fruit crate ----------
const GIFT = [
  { k: 'heart', col: 0xff3b5c, w: 5, give() { const A = window.DS_ARMS; if (A && A.heal) A.heal(50); toast('❤️ ' + T('فاكهة طازة: +50 دم', 'Fresh fruit: +50 health')); } },
  { k: 'spear', col: 0xfbbf24, w: 4, give() { const n = window.DSWallet ? window.DSWallet.add(2, T('صندوق فاكهة', 'Fruit crate')) : 0; toast(n ? '🪙 +' + n + ' ' + T('سبير لقيتهم في الصندوق', 'SPEAR found in the crate') : '🍎 ' + T('الصندوق كان فيه فاكهة بس', 'Only fruit in this one')); } },
];
function gift(it, dx, dz) {
  const tot = GIFT.reduce((a, g) => a + g.w, 0); let r = Math.random() * tot; const G = GIFT.find(g => (r -= g.w) < 0) || GIFT[0], g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: G.col, roughness: .25, metalness: .3, emissive: G.col, emissiveIntensity: .35 });
  if (G.k === 'spear') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .07, 24), mat); m.rotation.x = Math.PI / 2; g.add(m); }
  else for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), mat); b.position.set(s * .12, .08, 0); g.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(.255, .36, 18), mat); c.rotation.x = Math.PI; c.position.y = -.14; if (s < 0) g.add(c); }
  g.position.set(it.x + dx * 1.7, it.y + .7, it.z + dz * 1.7); group.add(g); gifts.push({ g, G, t: 0, y: g.position.y });
}
function toast(m) { try { if (window.__TA && __TA.toast) __TA.toast(m); } catch (e) {} }
// ---------- sound (made here, no files) ----------
let ac = null; const AC = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac.state === 'running' ? ac : (ac.resume(), null); } catch (e) { return null; } };
function noise(d, vol, f, type, q) { const a = AC(); if (!a) return null; const n = Math.floor(a.sampleRate * Math.min(d, 1.5)), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), g = a.createGain(), F = a.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q || .7; s.buffer = b; s.loop = d > 1.5; g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + d); s.connect(F).connect(g).connect(a.destination); s.start(); s.stop(a.currentTime + d); return s; }
function ping(f, d, vol, type) { const a = AC(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d); }
function sound(k, pow) { const v = Math.min(.3, .08 + pow * .016); if (k === 'metal') { noise(.25, v, 2400, 'bandpass', 1.2); [311, 523, 830].forEach((f, i) => ping(f * (.95 + Math.random() * .1), .5 - i * .1, v * .35, 'square' === k ? k : 'triangle')); } else if (k === 'wood') { noise(.22, v * 1.3, 900, 'bandpass', 1.4); setTimeout(() => noise(.12, v, 1500, 'bandpass', 2), 60); ping(140, .16, v, 'sine'); } else { noise(.14, v * .8, 500, 'lowpass'); ping(180, .1, v * .7, 'sine'); } }
let tickAt = 0; function tick() { const n = performance.now(); if (n - tickAt < 90) return; tickAt = n; noise(.05, .035, 1800 + Math.random() * 1400, 'bandpass', 3); }

// ---------- who is hitting what ----------
const P = { x: 0, z: 0, ok: false, v: 0, vx: 0, vz: 0 };      // the player's real speed over the last moments
function hook() {
  const oldH = window.DSH, oldF = window.DSFloor;
  window.DSH = function (o, e) {
    const it = o.brk; if (!it) return oldH ? oldH(o, e) : false;
    if (it.broken) return true;
    const R = .34;                                                 // the engine asks about every obstacle: first, do we touch this one?
    if (o.r ? Math.hypot(e.x - o.x, e.z - o.z) >= o.r + R : (e.x + R <= o.a || e.x - R >= o.c || e.z + R <= o.b || e.z - R >= o.d)) return true;
    if (e.y > it.y + it.t.h - .2) return true;                    // jumped over it
    const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz), v = P.v, car = window.DSDrive && window.DSDrive.on();
    if (car ? window.DSDrive.speed() > 2.5 : v > (it.t.light ? WALK : RUN)) { smash(it, l > 1e-4 ? dx : P.vx, l > 1e-4 ? dz : P.vz, car ? window.DSDrive.speed() : v); return true; }
    return false;                                                  // stops you like a wall
  };
  window.DSH.__brk = true;
  window.DSFloor = function (u, obs) { if (obs) OBS = obs; return oldF ? oldF(u, obs) : .25; };
}
// everything inside a circle breaks: a car, the traffic, an explosion
function hit(x, z, r, dx, dz, speed) { let n = 0; for (const it of items) if (!it.broken && Math.abs(it.x - x) < r + it.hx && Math.abs(it.z - z) < r + it.hz) { smash(it, dx, dz, speed); n++; } return n; }

let last = 0, slow = 0, fast = 0, ta = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; if (document.hidden) return;
  if (raw < 1) { if (raw > .042) { slow += raw; fast = 0; if (slow > 4) weak = true; } else { fast += raw; if (fast > 3) slow = 0; if (fast > 20) weak = false; } }
  const m = me(); if (!m || !OBS) return;
  const k = root(); if (!k) return;
  if (k !== K) { K = k; OBS = null; plan.wait = now + 1200; P.ok = false; return; }           // a new or rebuilt town: wait for it to settle
  if (plan.wait) { if (now < plan.wait) return; plan.wait = 0; plan(); }
  if (!group) return;
  const p = m.position;
  if (P.ok) { const vx = (p.x - P.x) / dt, vz = (p.z - P.z) / dt, v = Math.hypot(vx, vz); if (v < 40) { P.v = Math.max(v, P.v * Math.exp(-dt * 9)); if (v > 1) { P.vx = vx; P.vz = vz; } } }
  P.x = p.x; P.z = p.z; P.ok = true;
  ta -= dt; if (ta <= 0 && planned) { ta = .1; const C = window.DSCars && window.DSCars.cars ? window.DSCars.cars() : []; for (const c of C) { const q = c.mesh.position; if (c.speed > 2 && Math.abs(q.x - p.x) < 60 && Math.abs(q.z - p.z) < 60) hit(q.x, q.z, 1, c.axis === 'x' ? c.dir : 0, c.axis === 'z' ? c.dir : 0, c.speed); } }
  let popping = false;
  for (const it of items) { if (it.broken) { it.back -= dt; if (it.back <= 0 && Math.hypot(it.x - p.x, it.z - p.z) > 2.2) { it.broken = false; it.obs.on = true; it.pop = 0; } } else if (it.pop < 1) { it.pop = Math.min(1, it.pop + dt * 2.5); popping = true; } }
  if (dirty || popping || now - drawAt > 400) { dirty = false; drawAt = now; draw(p.x, p.z); }
  stepShards(dt, p, P.v);
  for (let i = waters.length - 1; i >= 0; i--) if (!waters[i].step(dt)) { waters[i].end(); waters.splice(i, 1); }
  for (let i = puffs.length - 1; i >= 0; i--) { const f = puffs[i], a = f.p.geometry.attributes.position; f.t += dt; f.vel.forEach((v, j) => a.setXYZ(j, a.getX(j) + v[0] * dt, a.getY(j) + v[1] * dt, a.getZ(j) + v[2] * dt)); a.needsUpdate = true; f.p.material.opacity = .5 * Math.max(0, 1 - f.t / .8); if (f.t > .8) { group.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); puffs.splice(i, 1); } }
  for (let i = gifts.length - 1; i >= 0; i--) { const g = gifts[i]; g.t += dt; g.g.rotation.y += dt * 2.4; g.g.position.y = g.y + Math.sin(g.t * 3) * .1; const near = g.t > .5 && Math.hypot(g.g.position.x - p.x, g.g.position.z - p.z) < 1.3; if (near || g.t > 25) { if (near) { g.G.give(); ping(880, .12, .1); setTimeout(() => ping(1320, .2, .1), 90); } group.remove(g.g); gifts.splice(i, 1); } }
}
function boot() {
  if (!window.Town3D || !me() || !window.DSObs || !window.DSFloor) return setTimeout(boot, 500);
  hook(); last = performance.now(); requestAnimationFrame(frame);
}
if (!OFF) load().then(boot);
window.DSBreak = { items: () => items, hit, smash, ready: () => planned, obs: () => OBS, ground, stats: () => ({ items: items.length, broken: items.filter(i => i.broken).length, shards: shards.length, water: waters.length, gifts: gifts.length, weak, count, speed: P.v, q: Q }) };
