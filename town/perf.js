// TOWN PERF V01 (10/12) — the town drew ~7,300 separate meshes a frame (and ~6,800 of them again for the shadow map),
// ~14,000 draw calls: that was the lag on every phone and the "lag in the servers" when players and effects add more.
// After the town is built, everything that stands still is merged into one mesh per material (a few hundred draws).
// The originals stay in the scene, hidden, so clicks/raycasts and game logic that read them still work.
// Anything that moves, animates its vertices, is skinned, transparent or belongs to a player is left alone.
// Runs again after Town3D.rebuild() (house upgrades, new plots). Off switch: localStorage ds_merge = 'off'.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// V02: on a computer (graphics "High") the town keeps its full original look — the merge only runs on phones / "Fast" graphics
const OFF = (() => { try {
  const m = localStorage.getItem('ds_merge'), q = localStorage.getItem('town_q');
  if (m === 'off') return true; if (m === 'on') return false;
  if (q === 'low') return false; if (q === 'high') return true;
  return !(matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent));
} catch (e) { return false; } })();
let scene = null, merged = [], busy = false, stats = { before: 0, after: 0, groups: 0, ms: 0 };

function root() { const T = window.Town3D; if (!T || !T.me) return null; let s = T.me(); if (!s) return null; while (s.parent) s = s.parent; return s.isScene ? s : null; }
const sig = g => Object.keys(g.attributes).sort().join() + '|' + (g.index ? 'i' : 'n') + '|' + Object.keys(g.morphAttributes || {}).length;

function snapshot(s) {
  const m = new Map();
  s.traverse(o => { if (o.isMesh && !o.userData.dsMerged) m.set(o, { w: o.matrixWorld.clone(), v: o.geometry.attributes.position.version, vis: o.visible }); });
  return m;
}
function moving(o) { // a player, a pet, a car… anything under a skinned mesh or a named actor
  for (let p = o; p; p = p.parent) { if (p.userData && (p.userData.dsMerged || p.userData.noMerge)) return true; if (p.isSkinnedMesh || p.isBone) return true; }
  return false;
}
function upShown(o) { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true; }   // every parent is visible
function hasSkinned(o) { let f = false; o.traverse(c => { if (c.isSkinnedMesh || c.isBone) f = true; }); return f; }

async function merge(s, a, b) {
  const t0 = performance.now(), groups = new Map(); let before = 0;
  const me = window.Town3D.me && window.Town3D.me();
  const mine = new Set(); if (me) me.traverse(o => mine.add(o));
  // top-level actors (children of the scene) that contain anything skinned are skipped whole
  const skip = new Set(); s.children.forEach(c => { if (hasSkinned(c)) c.traverse(o => skip.add(o)); });
  a.forEach((x, o) => {
    if (!o.isMesh) return; before++;
    const y = b.get(o); if (!y || !o.parent || !o.visible || !x.vis || !upShown(o)) return;
    if (mine.has(o) || skip.has(o) || moving(o) || o.isInstancedMesh || o.isSkinnedMesh || o.morphTargetInfluences) return;
    if (!x.w.equals(y.w) || x.v !== y.v || o.geometry.attributes.position.version !== y.v) return;   // it moved or its vertices change
    const mat = o.material; if (!mat || Array.isArray(mat) || mat.transparent || mat.isShaderMaterial) return;
    const k = mat.uuid + '|' + sig(o.geometry) + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + (o.renderOrder || 0);
    let g = groups.get(k); if (!g) groups.set(k, g = { mat, list: [], cast: o.castShadow, recv: o.receiveShadow }); g.list.push(o);
  });
  let after = before, made = 0;
  let slice = performance.now();
  for (const g of groups.values()) {
    if (performance.now() - slice > 20) { await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); slice = performance.now(); if (root() !== s) return stats; }   // a little each frame: no freeze
    if (g.list.length < 2) continue;
    if (g.list.some(o => !o.parent || !o.visible || !upShown(o))) continue;
    const geos = [];
    for (const o of g.list) { const c = o.geometry.clone(); c.clearGroups(); c.applyMatrix4(o.matrixWorld); for (const n in c.morphAttributes) delete c.morphAttributes[n]; geos.push(c); }
    let geo = null; try { geo = mergeGeometries(geos, false); } catch (e) { geo = null; }
    geos.forEach(c => c.dispose());
    if (!geo) continue;
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const m = new THREE.Mesh(geo, g.mat); m.castShadow = g.cast; m.receiveShadow = g.recv; m.matrixAutoUpdate = false; m.updateMatrix();
    m.userData.dsMerged = true; m.raycast = () => {};       // clicks still hit the hidden originals
    m.userData.src = g.list; s.add(m); merged.push(m);
    for (const o of g.list) { o.visible = false; o.userData.dsHidden = true; o.userData.dsW = o.matrixWorld.elements.slice(); }
    after -= g.list.length - 1; made++;
  }
  stats = { before, after, groups: made, ms: Math.round(performance.now() - t0) };
  return stats;
}
// a hidden original that the game shows again, moves or removes: give it back its own draw
function guard() {
  for (let i = merged.length - 1; i >= 0; i--) {
    const m = merged[i], src = m.userData.src; let broken = false;
    for (const o of src) {
      if (!o.parent || o.visible || !upShown(o)) { broken = true; break; }
      const w = o.userData.dsW, e = o.matrixWorld.elements;   // V02: it moved (a door opening, a car…) → draw it by itself from now on
      if (w && (Math.abs(w[0] - e[0]) + Math.abs(w[2] - e[2]) + Math.abs(w[8] - e[8]) + Math.abs(w[12] - e[12]) + Math.abs(w[13] - e[13]) + Math.abs(w[14] - e[14]) > 1e-3)) { o.userData.noMerge = true; broken = true; break; }
    }
    if (broken) { for (const o of src) if (o.parent && o.userData.dsHidden) { o.visible = true; o.userData.dsHidden = false; } m.parent && m.parent.remove(m); m.geometry.dispose(); merged.splice(i, 1); }
  }
}
setInterval(() => { if (merged.length) guard(); }, 250);   // V02: check 4×/s — and moving parts (doors) now break their merge too
function unmerge() { merged.forEach(m => { m.userData.src.forEach(o => { if (o.userData.dsHidden) { o.visible = true; o.userData.dsHidden = false; } }); m.parent && m.parent.remove(m); m.geometry.dispose(); }); merged = []; }

async function run() {
  if (OFF || busy) return; busy = true;
  try {
    scene = root(); if (!scene) return;
    unmerge();
    const a = snapshot(scene); await new Promise(r => setTimeout(r, 2500));
    if (root() !== scene) return;
    const b = snapshot(scene); await merge(scene, a, b);
    console.log('[town perf] meshes', stats.before, '→ draws ≈', stats.after, '(' + stats.groups + ' merged groups, ' + stats.ms + ' ms)');
  } finally { busy = false; }
}
function boot() {
  const T = window.Town3D; if (!T || !T.me || !T.me()) return setTimeout(boot, 500);
  let tries = 0; const first = async () => { await run(); if (stats.groups < 5 && ++tries < 8) setTimeout(first, 4000); };   // the town is hidden behind the loading screen at first
  setTimeout(first, 3000);
  ['rebuild', 'start'].forEach(k => { const f = T[k]; if (typeof f === 'function' && !f.__ds) { T[k] = function () { const r = f.apply(this, arguments); setTimeout(run, 1500); return r; }; T[k].__ds = true; } });
  setInterval(guard, 1000);
  // the world can also be rebuilt by other code: re-merge when many hidden originals left the scene
  setInterval(() => { if (merged.length && merged.some(m => m.userData.src.some(o => !o.parent))) run(); }, 5000);
}
if (!OFF) boot();
window.DS_TOWN_PERF = { run, unmerge, stats: () => stats, merged: () => merged.length };

// V03 (13/12, V2.12.1): automatic smoothness — when the frames drop (under ~40 FPS for 4 s) the town lowers its render
// resolution a step and uses cheaper shadows; when it runs smooth again (58+ FPS for 15 s) it climbs back up.
// Off switch: localStorage ds_autofps = 'off'. Watch it with ⚙ → 📊 frames counter.
(function autoFps() {
  try { if (localStorage.getItem('ds_autofps') === 'off') return; } catch (e) {}
  // three.js puts render() on each renderer (not the prototype), so the renderer is picked up from the first object it draws
  let R = null; const O = THREE.Object3D.prototype, ob = O.onBeforeRender;
  O.onBeforeRender = function (r) { if (!R && r && r.domElement && r.domElement.id === 'cv') { R = r; O.onBeforeRender = ob; window.DS_AUTOFPS = r.getPixelRatio(); } return ob.apply(this, arguments); };
  const top = Math.min(devicePixelRatio || 1, 2); let n = 0, t0 = performance.now(), low = 0, high = 0;
  (function fr(now) {
    requestAnimationFrame(fr); n++;
    if (now - t0 < 1000) return;
    const f = n * 1000 / (now - t0); n = 0; t0 = now;
    if (!R || document.hidden) return;
    const capped30 = Math.abs(f - 30) < 1.5;   // a screen locked at 30 Hz (battery saver) is steady, not lagging
    low = f < 40 && !capped30 ? low + 1 : 0; high = f > 58 ? high + 1 : 0;
    const pr = R.getPixelRatio();
    const floor = Math.min(devicePixelRatio || 1, 1.25);   // V2.22.1: never below this (0.75 looked like an old pixel screen)
    if (low >= 4 && pr > floor) { R.setPixelRatio(Math.max(floor, pr - .25)); if (R.shadowMap.type !== THREE.PCFShadowMap) { R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.needsUpdate = true; } low = 0; window.DS_AUTOFPS = R.getPixelRatio(); }
    else if (high >= 15 && pr < top) { R.setPixelRatio(Math.min(top, pr + .25)); high = 0; window.DS_AUTOFPS = R.getPixelRatio(); }
  })(t0);
})();
