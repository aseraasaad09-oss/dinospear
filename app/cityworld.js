// DINOSPEAR world map V04 (17/12: ruler's palace only in cities that have a ruler) · V03 (10/12) — the world as CONTINENTS: cities of the same land (sea, desert, mountain, snow, forest)
// sit together on one big landmass, with ocean between the continents. Each city is still its own little low-poly town
// (buildings, roofs, trees, roads, 50 people walking), one InstancedMesh per kind so even a phone keeps 60 fps. A city starts
// small and grows with its players and houses; its army (tanks) shows from 25 players on. The ruler's look sets the colours.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const TER = {
  sea: { g: '#7fbf6a', e: '#e9d8a6', w: 1 }, land: { g: '#8cc26b', e: '#6aa84f' }, desert: { g: '#e8c98a', e: '#d4a95f' },
  mountain: { g: '#9aa57a', e: '#7c7f6b' }, snow: { g: '#eef4fb', e: '#c9d6e6' }, forest: { g: '#4f9a4a', e: '#3d7a3a' }
};
let R, scene, cam, ctl, host, clock = new THREE.Clock(), water, cities = {}, fx = [], onPick = null, ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let conts = [], LAYOUT = { pos: {}, continents: [] };   // V03: continent grounds + per-city positions
const tmp = new THREE.Object3D(), col = new THREE.Color();

// the ruler picks the look: wall colours, roof colours and the tower
const LOOK = {
  classic: { w: ['#f1e6d2', '#f5d0a9', '#e7e5e4', '#fde68a', '#fecaca'], r: ['#c2410c', '#b91c1c', '#9a3412', '#475569'], t: '#c2410c' },
  sand: { w: ['#f3dfb5', '#e9c98f', '#f6e7c8', '#e2c08d', '#f1d7a8'], r: ['#d6a756', '#b7791f', '#e0b46b', '#a16207'], t: '#b7791f' },
  modern: { w: ['#f8fafc', '#e2e8f0', '#cbd5e1', '#f1f5f9', '#e5e7eb'], r: ['#334155', '#1e293b', '#0f766e', '#475569'], t: '#0f766e' },
  royal: { w: ['#fef3c7', '#fde68a', '#f5f5f4', '#fae8ff', '#ede9fe'], r: ['#6d28d9', '#7c3aed', '#a16207', '#4c1d95'], t: '#a16207' },
  neon: { w: ['#e0f2fe', '#fce7f3', '#ede9fe', '#dcfce7', '#fef9c3'], r: ['#db2777', '#7c3aed', '#0891b2', '#16a34a'], t: '#db2777' },
  garden: { w: ['#ecfccb', '#fef9c3', '#f7fee7', '#fde68a', '#dcfce7'], r: ['#15803d', '#4d7c0f', '#b45309', '#166534'], t: '#15803d' }
};
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function windowTex() {   // one shared facade texture: rows of lit and dark windows
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f3ead8'; x.fillRect(0, 0, 64, 128);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { x.fillStyle = Math.random() < 0.25 ? '#fde68a' : '#5b6b82'; x.fillRect(6 + k * 15, 8 + r * 15, 9, 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let WT;
const GEO = {};
function geos() {
  GEO.box = new THREE.BoxGeometry(1, 1, 1); GEO.box.translate(0, 0.5, 0);
  GEO.roof = new THREE.ConeGeometry(0.78, 0.6, 4); GEO.roof.rotateY(Math.PI / 4); GEO.roof.translate(0, 0.3, 0);
  GEO.trunk = new THREE.CylinderGeometry(0.06, 0.08, 0.35, 6); GEO.trunk.translate(0, 0.17, 0);
  GEO.crown = new THREE.IcosahedronGeometry(0.32, 0); GEO.crown.translate(0, 0.55, 0);
  GEO.pine = new THREE.ConeGeometry(0.3, 0.8, 7); GEO.pine.translate(0, 0.6, 0);
  GEO.tank = new THREE.BoxGeometry(0.5, 0.22, 0.34); GEO.tank.translate(0, 0.11, 0);
  GEO.turret = new THREE.CylinderGeometry(0.11, 0.13, 0.12, 8); GEO.turret.translate(0, 0.28, 0);
  GEO.spire = new THREE.ConeGeometry(0.25, 1.1, 8); GEO.spire.translate(0, 0.55, 0);
  GEO.body = new THREE.CapsuleGeometry(0.075, 0.2, 2, 6); GEO.body.translate(0, 0.17, 0);
  GEO.head = new THREE.SphereGeometry(0.07, 8, 6); GEO.head.translate(0, 0.42, 0);
}
const M = {};
function mats() {
  WT = windowTex();
  M.wall = new THREE.MeshStandardMaterial({ color: '#f1e6d2', roughness: 0.9 });
  M.block = new THREE.MeshStandardMaterial({ map: WT, roughness: 0.8 });
  M.roof = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.7, flatShading: true });
  M.roof2 = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.7, flatShading: true });
  M.trunk = new THREE.MeshStandardMaterial({ color: '#7c4a2d' });
  M.leaf = new THREE.MeshStandardMaterial({ color: '#4d9f3a', flatShading: true });
  M.pine = new THREE.MeshStandardMaterial({ color: '#2f6b3a', flatShading: true });
  M.road = new THREE.MeshStandardMaterial({ color: '#4b5563', roughness: 1 });
  M.plaza = new THREE.MeshStandardMaterial({ color: '#d6cfc2', roughness: 1 });
  M.tankA = new THREE.MeshStandardMaterial({ color: '#4d5d2a', flatShading: true });
  M.tankB = new THREE.MeshStandardMaterial({ color: '#7f1d1d', flatShading: true });
  M.body = new THREE.MeshStandardMaterial({ roughness: 0.8 }); M.head = new THREE.MeshStandardMaterial({ color: '#f2c9a0', roughness: 0.8 });
}

export function init(el, pick) {
  host = el; onPick = pick;
  // no WebGL on this device or browser: say so and let the rest of City Wars work
  try { R = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { R = null; const h = document.getElementById('mapHint'); if (h) { h.textContent = document.documentElement.lang === 'en' ? 'The 3D map needs WebGL, which is off here. Everything below still works.' : 'الخريطة الـ3D مش شغالة على المتصفح ده (WebGL مقفول). كل اللي تحت شغال عادي.'; } return; }
  geos(); mats();
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; host.appendChild(R.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color('#9fd3f0'); scene.fog = new THREE.Fog('#9fd3f0', 170, 470);   // V03: wider world, fog pushed back
  cam = new THREE.PerspectiveCamera(42, 1, 0.5, 900); cam.position.set(0, 120, 150);
  ctl = new OrbitControls(cam, R.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = 1.15; ctl.minPolarAngle = 0.3; ctl.minDistance = 10; ctl.maxDistance = 300; ctl.target.set(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#fff7e6', '#5b7a55', 1.1));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(-30, 50, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 160 }); sun.shadow.bias = -0.0005; scene.add(sun);
  // the sea everywhere, gently moving
  const wg = new THREE.PlaneGeometry(1400, 1400, 90, 90); wg.rotateX(-Math.PI / 2);
  water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: '#2b8cc4', roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 })); water.position.y = -0.35; water.receiveShadow = true; scene.add(water);
  let down = null;
  R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  R.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
    const r = R.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
    const hit = ray.intersectObjects(Object.values(cities).map(c => c.land), false)[0]; if (hit && onPick) onPick(hit.object.userData.id);
  });
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();
  R.setAnimationLoop(loop);
}

// V03: the world laid out as continents — cities with the same terrain gather on one landmass, oceans between.
function worldLayout(list) {
  const groups = {}; list.forEach(c => { const b = c.terrain || 'land'; (groups[b] = groups[b] || []).push(c); });
  const biomes = Object.keys(groups), pos = {}, continents = [];
  const BR = biomes.length <= 1 ? 0 : biomes.length <= 3 ? 50 : biomes.length <= 5 ? 72 : 92;   // how far the continents sit from the centre
  biomes.forEach((b, bi) => {
    const g = groups[b], m = g.length;
    const ca = bi / Math.max(1, biomes.length) * Math.PI * 2 + 0.6;
    const center = new THREE.Vector3(Math.cos(ca) * BR, 0, Math.sin(ca) * BR);
    const cr = m <= 1 ? 0 : 16 / (2 * Math.sin(Math.PI / m));   // cities spaced so their islands touch into one landmass
    g.forEach((c, k) => { const a = m <= 1 ? 0 : k / m * Math.PI * 2 + bi * 0.5; pos[c.id] = new THREE.Vector3(center.x + Math.cos(a) * cr, 0, center.z + Math.sin(a) * cr); });
    continents.push({ center, biome: b, r: cr + 11 });
  });
  return { pos, continents };
}
// a big landmass under a cluster of cities, tinted by its biome, with a beach rim
function continentGround(cn) {
  const t = TER[cn.biome] || TER.land, grp = new THREE.Group(), rr = rng(Math.round(cn.center.x * 7 + cn.center.z * 3) + 99);
  const lg = new THREE.CylinderGeometry(cn.r, cn.r + 2.5, 1.3, 40, 1); lg.translate(0, 0.05, 0);
  const p = lg.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) > 0.4) { const f = 0.84 + rr() * 0.28; p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); }
  lg.computeVertexNormals();
  const land = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ color: t.g, roughness: 1, flatShading: true })); land.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(cn.r + 3, cn.r + 5, 0.8, 40), new THREE.MeshStandardMaterial({ color: t.e || '#e9d8a6', roughness: 1, flatShading: true })); rim.position.y = -0.5;
  grp.add(land, rim); grp.position.copy(cn.center); grp.position.y = -0.55; return grp;
}

function town(c, i) {
  const g = new THREE.Group(), r = rng(c.id * 97 + 13), t = TER[c.terrain] || TER.land, P = LAYOUT.pos[c.id] || new THREE.Vector3(0, 0, 0); g.position.copy(P);
  // land
  const lg = new THREE.CylinderGeometry(9, 10.5, 1, 9); lg.translate(0, 0.15, 0);
  const pos = lg.attributes.position; for (let k = 0; k < pos.count; k++) if (pos.getY(k) > 0.5) { pos.setX(k, pos.getX(k) * (0.9 + r() * 0.2)); pos.setZ(k, pos.getZ(k) * (0.9 + r() * 0.2)); }
  lg.computeVertexNormals();
  const land = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ color: t.g, roughness: 1, flatShading: true })); land.receiveShadow = true; land.userData.id = c.id; g.add(land);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 11.2, 0.6, 9), new THREE.MeshStandardMaterial({ color: t.e, roughness: 1, flatShading: true })); rim.position.y = -0.3; g.add(rim);
  if (c.terrain === 'mountain') for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(2 + r() * 1.5, 4 + r() * 3, 6), new THREE.MeshStandardMaterial({ color: '#8b8f7a', flatShading: true })); m.position.set(-6 + k * 1.6, 2, -5 + r()); m.castShadow = true; g.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 6), new THREE.MeshStandardMaterial({ color: '#fff' })); cap.position.set(m.position.x, m.position.y + 1.9 + (m.geometry.parameters.height - 4) / 2, m.position.z); g.add(cap); }
  // roads: a cross and a ring, plaza in the middle
  const road = (w, d, x, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), M.road); m.position.set(x, 0.66, z); m.rotation.y = ry || 0; m.receiveShadow = true; g.add(m); };
  road(15, 0.7, 0, 0); road(0.7, 15, 0, 0); road(9, 0.5, 0, 3.6); road(9, 0.5, 0, -3.6); road(0.5, 9, 3.6, 0); road(0.5, 9, -3.6, 0);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.07, 20), M.plaza); pl.position.y = 0.68; g.add(pl);
  // buildings: more players → a bigger town
  // a city starts small (a few houses) and grows with its houses and players
  const n = Math.min(70, 6 + (c.houses || 5) * 2 + (c.members || 0)), houses = [], blocks = [], L = LOOK[c.look] || LOOK.classic, big = (c.members || 0) >= 25;
  for (let k = 0; k < n * 3 && houses.length + blocks.length < n; k++) {
    const x = (r() - 0.5) * 14, z = (r() - 0.5) * 14; if (Math.hypot(x, z) > 7.6 || Math.hypot(x, z) < 1.8) continue;
    if (Math.abs(x) < 0.7 || Math.abs(z) < 0.7 || Math.abs(Math.abs(x) - 3.6) < 0.45 || Math.abs(Math.abs(z) - 3.6) < 0.45) continue;   // not on the roads
    if (houses.concat(blocks).some(b => Math.hypot(b.x - x, b.z - z) < 1.05)) continue;
    const near = big && Math.hypot(x, z) < 4.2; (near && r() < 0.55 ? blocks : houses).push({ x, z, h: near ? 1.6 + r() * 2.8 : 0.6 + r() * 0.5, w: 0.75 + r() * 0.3, ry: (r() < 0.5 ? 0 : Math.PI / 2) });
  }
  const hm = new THREE.InstancedMesh(GEO.box, M.wall, houses.length), rm = new THREE.InstancedMesh(GEO.roof, M.roof, houses.length), bm = new THREE.InstancedMesh(GEO.box, M.block, blocks.length), br = new THREE.InstancedMesh(GEO.box, M.roof2, blocks.length);
  houses.forEach((b, k) => { tmp.position.set(b.x, 0.68, b.z); tmp.rotation.set(0, b.ry, 0); tmp.scale.set(b.w, b.h, b.w); tmp.updateMatrix(); hm.setMatrixAt(k, tmp.matrix); tmp.position.y = 0.68 + b.h; tmp.scale.set(b.w, 1, b.w); tmp.updateMatrix(); rm.setMatrixAt(k, tmp.matrix); col.set(L.w[k % 5]); hm.setColorAt(k, col); col.set(L.r[k % 4]); rm.setColorAt(k, col); });
  blocks.forEach((b, k) => { tmp.position.set(b.x, 0.68, b.z); tmp.rotation.set(0, b.ry, 0); tmp.scale.set(b.w * 1.1, b.h, b.w * 1.1); tmp.updateMatrix(); bm.setMatrixAt(k, tmp.matrix); tmp.position.y = 0.68 + b.h; tmp.scale.set(b.w * 1.15, 0.08, b.w * 1.15); tmp.updateMatrix(); br.setMatrixAt(k, tmp.matrix); });
  [hm, rm, bm, br].forEach(m => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
  // V04 (17/12, plan 4.2): the middle of the town. A city WITH a ruler gets the ruler's palace (dome, gold pillars, flag);
  // a city with nobody ruling it only keeps a small empty town hall, so you can see from the map which cities are free.
  if (c.owner) palace(g, L); else {
    const hall = new THREE.Mesh(GEO.box, M.wall); hall.scale.set(1.2, 1.4, 1.2); hall.position.set(0, 0.68, 0); hall.castShadow = true; g.add(hall);
    const sp = new THREE.Mesh(GEO.spire, new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.8, flatShading: true })); sp.position.set(0, 2.08, 0); sp.scale.setScalar(0.8); sp.castShadow = true; g.add(sp);
  }
  // 50 people walking up and down the streets
  const paths = [[-7, 0, 7, 0], [0, -7, 0, 7], [-4.4, 3.6, 4.4, 3.6], [-4.4, -3.6, 4.4, -3.6], [3.6, -4.4, 3.6, 4.4], [-3.6, -4.4, -3.6, 4.4]];
  const walkers = [], body = new THREE.InstancedMesh(GEO.body, M.body, 50), head = new THREE.InstancedMesh(GEO.head, M.head, 50);
  const shirts = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#0ea5e9', '#ec4899', '#f8fafc', '#1f2937'];
  for (let k = 0; k < 50; k++) { const pa = paths[k % paths.length]; walkers.push({ p: pa, t: r(), v: (0.03 + r() * 0.04) * (r() < 0.5 ? 1 : -1), side: (r() < 0.5 ? -1 : 1) * (0.14 + r() * 0.12), ph: r() * 6.28 }); col.set(shirts[k % shirts.length]); body.setColorAt(k, col); }
  body.castShadow = true; g.add(body, head);
  // trees
  const tr = [], pine = c.terrain === 'snow' || c.terrain === 'mountain' || c.terrain === 'forest';
  for (let k = 0; k < (c.terrain === 'forest' ? 70 : c.terrain === 'desert' ? 8 : 34); k++) { const a = r() * 6.28, d = 7.6 + r() * 1.6; tr.push([Math.cos(a) * d, Math.sin(a) * d, 0.7 + r() * 0.6]); }
  const tm = new THREE.InstancedMesh(GEO.trunk, M.trunk, tr.length), cm = new THREE.InstancedMesh(pine ? GEO.pine : GEO.crown, pine ? M.pine : M.leaf, tr.length);
  tr.forEach((p, k) => { tmp.position.set(p[0], 0.65, p[1]); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(p[2]); tmp.updateMatrix(); tm.setMatrixAt(k, tmp.matrix); cm.setMatrixAt(k, tmp.matrix); });
  tm.castShadow = cm.castShadow = true; g.add(tm, cm);
  if (c.terrain === 'snow') { const s = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.2, 0.02, 9), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.35 })); s.position.y = 0.7; g.add(s); }
  // the army standing outside the town
  const tanks = Math.min(24, Math.ceil((c.tanks || 0) / 5)), am = new THREE.InstancedMesh(GEO.tank, M.tankA, Math.max(1, tanks)), at = new THREE.InstancedMesh(GEO.turret, M.tankA, Math.max(1, tanks));
  for (let k = 0; k < tanks; k++) { const a = Math.PI * 1.25 + (k - tanks / 2) * 0.12; tmp.position.set(Math.cos(a) * 9.6, 0.62, Math.sin(a) * 9.6); tmp.rotation.set(0, -a, 0); tmp.scale.setScalar(1.3); tmp.updateMatrix(); am.setMatrixAt(k, tmp.matrix); at.setMatrixAt(k, tmp.matrix); }
  am.count = at.count = big ? tanks : 0; g.add(am, at);
  // name sign
  const sign = label(c); sign.position.set(0, 6.5, 0); g.add(sign);
  scene.add(g);
  return { g, land, sign, c, walk: { walkers, body, head } };
}
function palace(g, L) {   // the ruler's palace: only built when the city has a ruler
  const gold = new THREE.MeshStandardMaterial({ color: '#f5c542', metalness: 0.6, roughness: 0.35 });
  const wall = new THREE.MeshStandardMaterial({ color: L.w[0], roughness: 0.6 });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 2.4), new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.8 })), 0, 0.8, 0);   // steps
  add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.9), wall), 0, 1.68, 0);                                                         // body
  add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold), 0, 2.43, 0);                       // dome
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {                                                                         // 4 towers with gold tips
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.3, 10), wall), x * 0.95, 2.05, z * 0.95);
    add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 10), gold), x * 0.95, 3.42, z * 0.95);
  }
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), gold), 0, 3.8, 0);                                              // flag pole
  add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.03), new THREE.MeshStandardMaterial({ color: L.t, roughness: 0.7 })), 0.3, 4.15, 0);
}
function label(c) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const x = cv.getContext('2d');
  x.fillStyle = 'rgba(15,23,42,.82)'; x.beginPath(); x.roundRect(6, 6, 500, 148, 34); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 54px Cairo, system-ui'; x.fillText(c.name, 256, 66);
  x.font = '700 36px Cairo, system-ui'; x.fillStyle = '#fde68a'; x.fillText(((c.members || 0) >= 25 ? '⚔️ ' + (c.power || 0) + '  ' : '') + '👥 ' + c.members + '  ' + (c.coin_icon || '') + (c.econ >= 70 ? '📈' : c.econ >= 40 ? '' : '📉') + (c.occupied_by ? '  🏴' : ''), 256, 124);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(8, 2.5, 1); s.renderOrder = 10; return s;
}

export function setCities(list) {
  if (!scene) return;
  const keep = {};
  // V03: rebuild the continents (positions depend on the whole list, so redraw cities when the layout changes)
  const lkey = list.map(c => c.id + ':' + (c.terrain || 'land')).sort().join(',');
  if (lkey !== LAYOUT.key) {
    LAYOUT = worldLayout(list); LAYOUT.key = lkey;
    conts.forEach(m => { scene.remove(m); dispose(m); }); conts = [];
    LAYOUT.continents.forEach(cn => { const m = continentGround(cn); scene.add(m); conts.push(m); });
    Object.keys(cities).forEach(id => { scene.remove(cities[id].g); dispose(cities[id].g); delete cities[id]; });
  }
  list.forEach((c, i) => {
    const key = [c.id, c.name, c.owner || '', c.members, c.tanks, c.power, c.terrain, !!c.occupied_by, c.houses, c.look, c.coin_icon, c.econ >= 70 ? 2 : c.econ >= 40 ? 1 : 0].join('|');
    keep[c.id] = 1;
    if (cities[c.id] && cities[c.id].key === key) return;
    if (cities[c.id]) { scene.remove(cities[c.id].g); dispose(cities[c.id].g); }
    cities[c.id] = town(c, i); cities[c.id].key = key; cities[c.id].i = i;
  });
  Object.keys(cities).forEach(id => { if (!keep[id]) { scene.remove(cities[id].g); dispose(cities[id].g); delete cities[id]; } });
}
function dispose(o) { o.traverse(x => { if (x.geometry && !Object.values(GEO).includes(x.geometry)) x.geometry.dispose(); if (x.material && x.material.map && x.material.map !== WT) x.material.map.dispose(); }); }
export function focus(id) { const c = cities[id]; if (!c) return; ctl.target.copy(c.g.position); cam.position.set(c.g.position.x, 26, c.g.position.z + 26); }
export function overview() { if (!ctl) return; ctl.target.set(0, 0, 0); cam.position.set(0, 120, 150); }

// ---------- effects ----------
function add(kind, obj, life, upd) { scene.add(obj); fx.push({ kind, obj, t: 0, life, upd }); }
export function war(fromId, toId) {
  const A = cities[fromId], B = cities[toId]; if (!A || !B) return;
  const a = A.g.position, b = B.g.position, dir = new THREE.Vector3().subVectors(b, a), len = dir.length(); dir.normalize();
  for (let k = 0; k < 10; k++) {
    const t = new THREE.Group(); t.add(new THREE.Mesh(GEO.tank, M.tankA), new THREE.Mesh(GEO.turret, M.tankA)); t.scale.setScalar(1.6);
    const side = (k % 5 - 2) * 0.9, row = Math.floor(k / 5) * 1.4, off = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side);
    t.lookAt(t.position.clone().add(dir)); t.rotateY(-Math.PI / 2);
    add('tank', t, 9, (f) => { const p = Math.min(1, f.t / 7); t.position.copy(a).addScaledVector(dir, 10 + (len - 20) * p - row).add(off); t.position.y = 0.2; if (p >= 1 && Math.random() < 0.08) boom(B.g.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 12, 0.8, (Math.random() - 0.5) * 12)), 1); });
  }
}
function boom(P, s) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 * s, 12, 8), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true }));
  m.position.copy(P); add('boom', m, 0.7, (f) => { const k = f.t / 0.7; m.scale.setScalar(1 + k * 3); m.material.opacity = 1 - k; m.material.color.set(k < 0.3 ? '#fde68a' : '#f97316'); });
}
function loop() {
  const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  if (!host || !host.isConnected || document.hidden) return;
  const a = water.geometry.attributes.position.array; for (let k = 0; k < a.length; k += 3) a[k + 1] = Math.sin(a[k] * 0.15 + t * 1.2) * 0.12 + Math.cos(a[k + 2] * 0.18 + t) * 0.1;
  water.geometry.attributes.position.needsUpdate = true;
  // people walking
  for (const id in cities) { const W = cities[id].walk; if (!W) continue; W.walkers.forEach((w, k) => {
    w.t += w.v * dt; if (w.t > 1 || w.t < 0) { w.v = -w.v; w.t = Math.max(0, Math.min(1, w.t)); }
    const p = w.p, dx = p[2] - p[0], dz = p[3] - p[1], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
    tmp.position.set(p[0] + dx * w.t + nx * w.side, 0.68 + Math.abs(Math.sin(t * 9 + w.ph)) * 0.04, p[1] + dz * w.t + nz * w.side);
    tmp.rotation.set(0, Math.atan2(dx * Math.sign(w.v), dz * Math.sign(w.v)), 0); tmp.scale.setScalar(1.7); tmp.updateMatrix();
    W.body.setMatrixAt(k, tmp.matrix); W.head.setMatrixAt(k, tmp.matrix);
  }); W.body.instanceMatrix.needsUpdate = true; W.head.instanceMatrix.needsUpdate = true; }
  for (let k = fx.length - 1; k >= 0; k--) { const f = fx[k]; f.t += dt; if (f.upd) f.upd(f, dt); if (f.t > f.life || f.done) { scene.remove(f.obj); fx.splice(k, 1); } }
  ctl.update();
  R.render(scene, cam);
}
window.CityWorld = { init, setCities, focus, overview, war };
