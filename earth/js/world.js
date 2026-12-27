// EARTH world V01: one real place (2 km × 2 km from OpenStreetMap) in the middle of endless green land and sea.
//   W.floor(x,z,y) ground under the feet · W.push(p,r,h) walls push you out · W.ray(a,b) first wall on a line · W.kind(x,z) what is on the ground
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PLACES, seeded, h2, clamp, sm, lerp } from './core.js';
import { scene, gl, V, setFar } from './render.js';
export const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const HALF = 1040; const CELL = 16, GN = 1024, GS = 2120, OUT = 5200, ON = 168;
export const GREEN = 1, WATER = 2, ROAD = 3, SAND = 4, PLAIN = 0;
export const W = { key: '', group: null, info: null, mini: null, roads: [], nodes: new Map(), spots: {}, night: [], water: null, blocks: [], props: [], wide: 0 };
let hash = new Map(), polys = [], posts = new Map(), kinds = new Uint8Array(GN * GN), land = null, landH = null, marks = null;
const ck = (x, z) => (Math.floor(x / CELL) + 2048) * 4096 + Math.floor(z / CELL) + 2048;

// ---------- what is on the ground (a picture from above, read once) ----------
function readGround(group) {
  const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-GS / 2, GS / 2, GS / 2, -GS / 2, 1, 4000), rt = new THREE.WebGLRenderTarget(GN, GN), px = new Uint8Array(GN * GN * 4), hid = []; c.position.set(0, 2000, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); s.add(new THREE.AmbientLight('#fff', Math.PI));
  const par = group.parent, box = new THREE.Box3(); s.add(group); group.updateMatrixWorld(true); const tm = gl.toneMapping, cc = gl.getClearColor(new THREE.Color()), ca = gl.getClearAlpha(); gl.toneMapping = THREE.NoToneMapping; gl.setClearColor('#000', 0);
  group.traverse(o => { if (o.isMesh && (o.userData.prop || box.setFromObject(o).max.y > .6)) { if (o.visible) { hid.push(o); o.visible = false; } } });
  const shot = () => { gl.setRenderTarget(rt); gl.clear(); gl.render(s, c); gl.readRenderTargetPixels(rt, 0, 0, GN, GN, px); };
  shot();
  for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) { const i = ((GN - 1 - y) * GN + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2]; kinds[y * GN + x] = px[i + 3] < 9 ? PLAIN : g > r * 1.6 && g > b * 2 ? GREEN : b > r * 3 && b > 40 ? WATER : r < 46 && Math.abs(r - b) < 12 ? ROAD : r > g * 1.12 && g > b * 1.4 ? SAND : PLAIN; }
  hid.forEach(o => { o.visible = !o.userData.prop; }); shot(); const cv = document.createElement('canvas'); cv.width = cv.height = GN; const g = cv.getContext('2d'), im = g.createImageData(GN, GN), lut = new Uint8Array(256).map((_, i) => 255 * Math.pow(i / 255, 1 / 2.2));
  for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) { const i = ((GN - 1 - y) * GN + x) * 4, j = (y * GN + x) * 4, no = px[i + 3] < 9; im.data[j] = no ? 104 : lut[px[i]]; im.data[j + 1] = no ? 168 : lut[px[i + 1]]; im.data[j + 2] = no ? 78 : lut[px[i + 2]]; im.data[j + 3] = 255; }
  g.putImageData(im, 0, 0); W.mini = cv; hid.forEach(o => { o.visible = true; }); gl.setRenderTarget(null); gl.setClearColor(cc, ca); gl.toneMapping = tm; rt.dispose(); par.add(group);
}
export function kindAt(x, z) { const i = Math.floor((x / GS + .5) * GN), j = Math.floor((z / GS + .5) * GN); if (i < 0 || j < 0 || i >= GN || j >= GN) return landY(x, z) < .02 ? WATER : GREEN; return kinds[j * GN + i]; }
W.kind = kindAt;

// ---------- the green Earth outside the place ----------
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
function wet(x, z) { const X = clamp(x, -HALF + 12, HALF - 12), Z = clamp(z, -HALF + 12, HALF - 12); let n = 0; for (let k = -2; k <= 2; k++) { const e = Math.abs(x) > Math.abs(z), q = kindAt(e ? X : clamp(X + k * 70, -HALF + 12, HALF - 12), e ? clamp(Z + k * 70, -HALF + 12, HALF - 12) : Z); if (q === WATER) n++; } return n / 5; }
function rawY(x, z) { const d = Math.max(Math.abs(x), Math.abs(z)) - HALF; if (d < 0) return -.6; const w = wet(x, z), hill = (vn(x / 420, z / 420) * 70 + vn(x / 130 + 9, z / 130) * 16) * sm(60, 1300, d) + vn(x / 40, z / 40) * 2.2 * sm(10, 200, d); return lerp(hill + .04, -7 + Math.max(0, vn(x / 500 + 5, z / 500) - .62) * 160 * sm(900, 2200, d), sm(.25, .75, w)); }
function landY(x, z) {                                                         // height on the same triangles that are drawn
  if (!landH) return 0; const st = OUT * 2 / ON, u = (x + OUT) / st, v = (z + OUT) / st, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= ON || j >= ON) return -7; const a = u - i, b = v - j, n = ON + 1, A = landH[j * n + i], B = landH[j * n + i + 1], C = landH[(j + 1) * n + i], D = landH[(j + 1) * n + i + 1]; return a + b < 1 ? A + (B - A) * a + (C - A) * b : D + (C - D) * (1 - a) + (B - D) * (1 - b);
}
function makeLand() {
  const n = ON + 1, st = OUT * 2 / ON, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx = []; landH = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -OUT + i * st, z = -OUT + j * st, k = j * n + i, y = landH[k] = rawY(x, z); pos.set([x, y, z], k * 3); const s = sm(1.6, .3, y), v = .82 + vn(x / 90, z / 90) * .36, hi = sm(45, 85, y); col.set([lerp(lerp(.085, .2, hi), .5, s) * v, lerp(lerp(.2, .24, hi), .42, s) * v, lerp(lerp(.03, .11, hi), .26, s) * v], k * 3); }
  for (let j = 0; j < ON; j++) for (let i = 0; i < ON; i++) { const x = -OUT + (i + .5) * st, z = -OUT + (j + .5) * st; if (Math.max(Math.abs(x), Math.abs(z)) < HALF - st * .8) continue; const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .96 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; float hh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);} float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);} `).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.72+.38*nn(vP.xz*.9)+.22*nn(vP.xz*.11);'); };
  land = new THREE.Mesh(g, m); land.receiveShadow = true; land.name = 'land'; W.group.add(land);
}

// ---------- walls ----------
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const z1 = p[i + 1], z2 = p[j + 1]; if ((z1 > z) !== (z2 > z) && x < (p[j] - p[i]) * (z - z1) / (z2 - z1) + p[i]) c = !c; } return c; };
function addPoly(h, name, p) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); } const b = { i: polys.length, h, name, p, x: (x0 + x1) / 2, z: (z0 + z1) / 2, x0, x1, z0, z1, area: 0 }; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) b.area += p[j] * p[i + 1] - p[i] * p[j + 1]; b.area = Math.abs(b.area / 2); polys.push(b); for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) for (let z = Math.floor(z0 / CELL); z <= Math.floor(z1 / CELL); z++) { const k = (x + 2048) * 4096 + z + 2048; (hash.get(k) || hash.set(k, []).get(k)).push(b); } return b; }
const addPost = (x, z, r, h) => { const k = ck(x, z); (posts.get(k) || posts.set(k, []).get(k)).push([x, z, r, h]); };
// landmarks are not boxes: every metre keeps the lowest and highest point of the real shape, so you can walk under the Eiffel Tower and climb a pyramid
function readMarks(list) {
  marks = new Map(); const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (const m of list) { m.updateMatrixWorld(true); const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m.matrixWorld); const L = Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])), s = Math.min(220, Math.ceil(L / .7)) || 1;
    for (let a = 0; a <= s; a++) for (let b = 0; b <= s - a; b++) { const A = a / s, B = b / s, C = 1 - A - B, x = v[0].x * A + v[1].x * B + v[2].x * C, y = v[0].y * A + v[1].y * B + v[2].y * C, z = v[0].z * A + v[1].z * B + v[2].z * C; if (Math.abs(x) > 1400 || Math.abs(z) > 1400) continue; const k = (Math.floor(x) + 2048) * 4096 + Math.floor(z) + 2048, c = marks.get(k); if (!c) marks.set(k, [y, y]); else { if (y < c[0]) c[0] = y; if (y > c[1]) c[1] = y; } } } }
  for (const c of marks.values()) if (c[0] < 1.9) c[0] = -1;
}
const markAt = (x, z) => marks && marks.get((Math.floor(x) + 2048) * 4096 + Math.floor(z) + 2048);
W.floor = (x, z, y = 0) => {
  let f = Math.abs(x) < HALF && Math.abs(z) < HALF ? .14 : landY(x, z); if (f < 0) f = kindAt(x, z) === WATER ? -.9 : f; else if (kindAt(x, z) === WATER && f < .2) f = -.9;
  const m = markAt(x, z); if (m && m[1] <= y + 1.7 && m[1] > f) f = m[1]; const l = hash.get(ck(x, z)); if (l) for (const b of l) if (b.h > f && b.h <= y + .7 && inside(b.p, x, z)) f = b.h; return f;
};
W.under = (x, z) => { const l = hash.get(ck(x, z)); if (l) for (const b of l) if (inside(b.p, x, z)) return b; return null; };
W.push = (p, r = .35, h = 1.7) => {                                            // moves p out of every wall; true when it touched one
  let hit = false; const cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL), seen = new Set();
  for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const k = (cx + a + 2048) * 4096 + cz + c + 2048, l = hash.get(k), q = posts.get(k);
    if (l) for (const b of l) { if (seen.has(b) || p.y > b.h - .7 || p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue; seen.add(b); const P = b.p, ins = inside(P, p.x, p.z); let bd = 1e9, nx = 0, nz = 0; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const ex = P[i] - P[j], ez = P[i + 1] - P[j + 1], t = clamp(((p.x - P[j]) * ex + (p.z - P[j + 1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), dx = p.x - P[j] - ex * t, dz = p.z - P[j + 1] - ez * t, d = Math.hypot(dx, dz); if (d < bd) { bd = d; nx = dx; nz = dz; } } if (ins) { const s = (r + bd) / (bd || 1); p.x -= nx * s; p.z -= nz * s; hit = true; } else if (bd < r) { const s = (r - bd) / (bd || 1); p.x += nx * s; p.z += nz * s; hit = true; } }
    if (q) for (const o of q) { if (p.y > o[3]) continue; const dx = p.x - o[0], dz = p.z - o[1], d = Math.hypot(dx, dz), R = r + o[2]; if (d < R && d > 1e-4) { p.x += dx / d * (R - d); p.z += dz / d * (R - d); hit = true; } } }
  if (marks) for (let t = 0; t < 2; t++) { let sx = 0, sz = 0; for (let i = 0; i < 8; i++) { const a = i * .785, c = Math.cos(a), s = Math.sin(a), m = markAt(p.x + c * (r + .15), p.z + s * (r + .15)); if (m && m[1] > p.y + 1.7 && m[0] < p.y + h) { sx -= c; sz -= s; } } const d = Math.hypot(sx, sz); if (d < .01) break; p.x += sx / d * .16; p.z += sz / d * .16; hit = true; }
  return hit;
};
W.ray = (a, b) => {                                                            // 0…1 along the line where the first wall or the ground is, 1 = nothing
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.ceil(L / 7) + 1, seen = new Set(); let best = 1;
  for (let i = 0; i <= n; i++) { const t = i / n, l = hash.get(ck(a.x + dx * t, a.z + dz * t)); if (!l) continue; for (const q of l) { if (seen.has(q)) continue; seen.add(q); const P = q.p; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const ex = P[i] - P[j], ez = P[i + 1] - P[j + 1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const s = ((P[j] - a.x) * ez - (P[j + 1] - a.z) * ex) / D, u = ((P[j] - a.x) * dz - (P[j + 1] - a.z) * dx) / D; if (s > 0 && s < best && u >= 0 && u <= 1 && a.y + dy * s < q.h) best = s; } } }
  if (marks) { const m = Math.min(260, Math.ceil(L)); for (let i = 1; i <= m && i / m < best; i++) { const t = i / m, c = markAt(a.x + dx * t, a.z + dz * t), y = a.y + dy * t; if (c && y > c[0] && y < c[1]) { best = t; break; } } }
  if (dy < 0) { const t = (a.y - .1) / -dy; if (Math.abs(a.x) < HALF && Math.abs(a.z) < HALF && t > 0 && t < best) best = t; } return best;
};

// ---------- roads ----------
const nk = (x, z) => Math.round(x / 3) + '_' + Math.round(z / 3);
function readRoads(list) {
  W.roads = []; W.nodes = new Map(); for (const [k, w, n, p] of list) { const pts = []; for (let i = 0; i < p.length; i += 2) if (Math.abs(p[i]) < HALF - 14 && Math.abs(p[i + 1]) < HALF - 14) pts.push([p[i], p[i + 1]]); if (pts.length < 2) continue; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (len < 8) continue; const r = { k, w, n, p: pts, len }; W.roads.push(r); pts.forEach((q, i) => { const id = nk(q[0], q[1]); (W.nodes.get(id) || W.nodes.set(id, []).get(id)).push([r, i]); }); }
}
W.joins = (r, i) => (W.nodes.get(nk(r.p[i][0], r.p[i][1])) || []).filter(a => a[0] !== r);
W.nearRoad = (x, z, kinds, max = 400) => { let b = null, bd = max * max; for (const r of W.roads) { if (kinds && !kinds.includes(r.k)) continue; for (let i = 0; i < r.p.length; i++) { const d = (r.p[i][0] - x) ** 2 + (r.p[i][1] - z) ** 2; if (d < bd) { bd = d; b = [r, i, Math.sqrt(d)]; } } } return b; };
W.clear = (x, z, r = .5) => { if (kindAt(x, z) === WATER) return false; if (W.under(x, z) || markAt(x, z)) return false; const p = { x, y: .2, z }; return !W.push(p, r, 1.7); };
W.near = (x, z, r0, r1) => { for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, d = r0 + Math.random() * (r1 - r0), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (W.clear(X, Z, .8)) return [X, Z]; } return [x, z]; };

// ---------- load ----------
export function unload() { if (!W.group) return; scene.remove(W.group); if (grass) grass.removeFromParent(); W.group.traverse(o => { if (o === grass) return; if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) { for (const k of ['map', 'emissiveMap']) if (m[k] && m[k] !== leafT) m[k].dispose(); m.dispose(); } }); W.group = null; W.blocks = []; W.props = []; W.night = []; W.water = null; hash = new Map(); posts = new Map(); polys = []; marks = null; land = null; landH = null; }
export async function load(key, onp = () => {}) {
  unload(); const base = new URL('../cities/', import.meta.url).href, info = await (await fetch(base + key + '.json')).json(); onp(.12);
  const g = await new Promise((ok, no) => loader.load(base + key + '.glb', ok, e => onp(.12 + .6 * clamp(e.loaded / (e.total || 5e6), 0, 1)), no)); onp(.74);
  const group = W.group = new THREE.Group(); W.key = key; W.info = info; scene.add(group); const root = g.scene, shapes = {}, mk = [], box = new THREE.Box3(), mats = new Set(), city = new THREE.Group(); root.updateMatrixWorld(true);
  const all = []; root.traverse(o => { if (o.isMesh) all.push(o); });
  for (const o of all) { const n = /^(city|mark|water|prop)\d+/.exec(o.name) || /^(city|mark|water|prop)\d+/.exec(o.parent.name || '') || ['', 'city']; o.matrixWorld.decompose(o.position, o.quaternion, o.scale);
    if (n[1] === 'prop') { shapes[n[0]] = o; continue; } city.add(o); o.updateMatrixWorld(true); mats.add(o.material); box.setFromObject(o); if (n[1] === 'mark') mk.push(o); if (n[1] === 'water') { W.water = W.water || []; W.water.push(o); }
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), flat = s.y < .6; o.receiveShadow = n[1] !== 'water'; o.castShadow = !flat; o.matrixAutoUpdate = false; if (!flat && n[1] === 'city') W.blocks.push([o, c.x, c.z, Math.hypot(s.x, s.z) / 2, s.y]); }
  group.add(city); readGround(city); onp(.8);
  for (const m of mats) if (m.map && m.map.image) { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.drawImage(m.map.image, 0, 0, 4, 4); const d = g.getImageData(1, 1, 1, 1).data; if (d[1] > d[0] * 1.25 && d[1] > d[2] * 1.25) m.color.setRGB(.5, .56, .5); }   // calmer lawns
  info.b.forEach(([h, name, p]) => { const b = { p }; if (mk.length && h >= 60 && info.m.some(m => Math.hypot(m.x - p[0], m.z - p[1]) < 400 && inside(p, m.x, m.z))) return; addPoly(h, name || '', p); }); readMarks(mk.filter(m => { box.setFromObject(m); return box.max.x < 1500 && box.min.x > -1500 && box.max.z < 1500 && box.min.z > -1500; })); readRoads(info.r); onp(.86);
  // trees, lamps, benches, cars: one shape drawn many times, in blocks of 250 m so that far ones are skipped
  const ids = Object.keys(info.p), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  if (shapes[ids[3]]) leafy(shapes[ids[3]]);
  ids.forEach((id, at) => { const s = shapes[id]; if (!s) return; mats.add(s.material); const cells = new Map(), reach = [380, 380, 380, 700, 260, 260, 130, 320][at] || 300, local = new THREE.Matrix4().compose(s.position, s.quaternion, s.scale); let mat = s.material;
    if (at === 7 && V.q > 1) { mat = new THREE.MeshPhysicalMaterial({ color: mat.color, vertexColors: mat.vertexColors, map: mat.map, roughness: .32, metalness: .25, clearcoat: 1, clearcoatRoughness: .06 }); }
    info.p[id].forEach(a => { const k = Math.floor(a[0] / 250) + '_' + Math.floor(a[2] / 250); (cells.get(k) || cells.set(k, []).get(k)).push(a); if (at === 3) addPost(a[0], a[2], .28, 5); if (at === 4) addPost(a[0], a[2], .14, 6); if (at === 7) for (const f of [-1.1, 1.1]) addPost(a[0] + Math.sin(a[3]) * f, a[2] + Math.cos(a[3]) * f, .95, 1.35); });
    for (const [k, l] of cells) { const im = new THREE.InstancedMesh(s.geometry, mat, l.length); l.forEach((a, i) => { M.compose(new THREE.Vector3(a[0], a[1], a[2]), Q.setFromAxisAngle(up, a[3]), new THREE.Vector3(a[4], a[5], a[4])).multiply(local); im.setMatrixAt(i, M); if (a[6]) im.setColorAt(i, C.set(a[6])); }); im.castShadow = V.q > 1 && at !== 5; im.receiveShadow = V.q > 1; im.computeBoundingSphere(); const [x, z] = k.split('_').map(v => (+v + .5) * 250); W.props.push([im, x, z, 177, reach]); group.add(im); } });
  W.tree = shapes[ids[3]] && { g: shapes[ids[3]].geometry, m: shapes[ids[3]].material, l: new THREE.Matrix4().compose(shapes[ids[3]].position, shapes[ids[3]].quaternion, shapes[ids[3]].scale) };
  onp(.92); makeLand(); wild(key);
  for (const m of mats) { if (m.emissiveMap || (m.emissive && m.emissive.r + m.emissive.g > .01)) W.night.push([m, m.emissiveIntensity, !!m.emissiveMap]); if (m.map) m.map.anisotropy = [1, 2, 8, 16][V.q]; if (V.q > 2 && m.map) { m.bumpMap = m.map; m.bumpScale = 1.1; } if (m.roughness !== undefined) m.userData.rough = m.roughness; }
  W.mats = [...mats]; await makeWater(); W.spots = {}; for (const s of (info.souk && info.souk.spots) || []) W.spots[s.k] = s; setFar([420, 620, 1300, 3200][V.q]); onp(1); return W;
}
// round trees get real leaves: a trunk and crossed cards with a drawn branch of leaves. Palms and pines keep their own shape.
let leafT = null;
function leafy(o) {
  const key = W.key, kind = { paris: 1, london: 1, newyork: 1, barcelona: 1, istanbul: 1, tokyo: 1, sydney: 1, rome: 2, agra: 1, capetown: 1 }[key]; if (!kind) return;
  if (!leafT) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = seeded(5); for (let i = 0; i < 230; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, k = .55 + R() * .45; g.save(); g.translate(x, y); g.rotate(R() * 6.28); g.fillStyle = `rgb(${70 * k + 30 | 0},${128 * k + 22 | 0},${44 * k | 0})`; g.beginPath(); g.ellipse(0, 0, 15, 7, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,225,140,.35)'; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.restore(); } leafT = new THREE.CanvasTexture(c); leafT.colorSpace = THREE.SRGBColorSpace; leafT.anisotropy = 4; }
  o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o), H = box.max.y - box.min.y, rad = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2, R = seeded(31), P = [], N = [], U = [], CO = [], I = [], n = [16, 26, 46, 80][V.q], bot = H * (kind === 2 ? .68 : .34);
  const quad = (c, x, y, nm, col, uv) => { const b = P.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(c.x + x.x * i + y.x * j, c.y + x.y * i + y.y * j, c.z + x.z * i + y.z * j); N.push(nm.x, nm.y, nm.z); U.push(...(uv ? [(i + 1) / 2, (j + 1) / 2] : [.5, .5])); CO.push(...col); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const tw = [[0, 0, .2], [.05, H * .36, .15], [-.04, H * .7, .07]]; for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, b = (k + 1) / 6 * 6.283, A = tw[i], B = tw[i + 1], s = P.length / 3; for (const [q, w] of [[A, a], [A, b], [B, b], [B, a]]) { P.push(q[0] + Math.cos(w) * q[2], q[1], Math.sin(w) * q[2]); N.push(Math.cos(w), 0, Math.sin(w)); U.push(.5, .5); CO.push(.62, .3, .28); } I.push(s, s + 2, s + 1, s, s + 3, s + 2); }
  const c = new THREE.Vector3(), nm = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), mid = (bot + H) / 2; for (let i = 0; i < n; i++) { const a = R() * 6.283, v = R() * 2 - 1, d = Math.cbrt(.25 + R() * .75), r = Math.sqrt(1 - v * v) * d; nm.set(Math.cos(a) * r, v * d, Math.sin(a) * r); c.set(nm.x * rad * .95, mid + nm.y * (H - bot) * .46, nm.z * rad * .95); nm.y += .35; nm.normalize(); x.set(R() - .5, (R() - .5) * .7, R() - .5).normalize(); y.crossVectors(x, new THREE.Vector3(R() - .5, .4, R() - .5)).normalize(); const s = rad * (.42 + R() * .3) * (n < 40 ? 1.3 : 1), k = .62 + .5 * ((c.y - bot) / (H - bot)); quad(c, x.multiplyScalar(s), y.multiplyScalar(s), nm, [k, k, k], true); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setIndex(I);
  o.geometry = g; o.material = new THREE.MeshStandardMaterial({ map: leafT, vertexColors: true, alphaTest: .45, side: THREE.DoubleSide, roughness: .85 }); o.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); }; o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); if (o.parent) o.parent.matrixWorld.identity(); o.matrixWorld.identity();
}
// the woods of the green land
function wild(key) {
  const R = seeded(key.length * 977 + key.charCodeAt(0) * 31 + key.charCodeAt(1)), t = W.tree, n = [160, 420, 1100, 2600][V.q]; if (!t) return; const cells = new Map(); let i = 0, tries = 0;
  while (i < n && tries++ < n * 8) { const a = R() * 6.283, d = HALF * 1.02 + Math.pow(R(), 1.6) * 2300, x = Math.cos(a) * d * 1.2, z = Math.sin(a) * d * 1.2; if (Math.max(Math.abs(x), Math.abs(z)) < HALF + 14 || vn(x / 160, z / 160) < .42) continue; const y = landY(x, z); if (y < .5) continue; const k = Math.floor(x / 500) + '_' + Math.floor(z / 500); (cells.get(k) || cells.set(k, []).get(k)).push([x, y - .15, z, R() * 6, .8 + R() * .9]); addPost(x, z, .3, y + 5); i++; }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (const [k, l] of cells) { const im = new THREE.InstancedMesh(t.g, t.m, l.length); l.forEach((a, j) => im.setMatrixAt(j, M.compose(new THREE.Vector3(a[0], a[1], a[2]), Q.setFromAxisAngle(up, a[3]), new THREE.Vector3(a[4], a[4], a[4])).multiply(t.l))); im.castShadow = V.q > 1; im.computeBoundingSphere(); const [x, z] = k.split('_').map(v => (+v + .5) * 500); W.props.push([im, x, z, 354, 1400]); W.group.add(im); }
}

// ---------- water ----------
function waves() { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), H = new Float32Array(n * n), W0 = []; const R = seeded(77); for (let i = 0; i < 26; i++) W0.push([Math.round((R() - .5) * 18), Math.round((R() - .5) * 18), R() * 6.28, .3 + R()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let h = 0; for (const w of W0) h += Math.sin((x * w[0] + y * w[1]) / n * 6.28318 + w[2]) * w[3] / (1 + Math.hypot(w[0], w[1]) * .4); H[y * n + x] = h; } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x], i = (y * n + x) * 4; im.data[i] = 128 - a * 95; im.data[i + 1] = 128 - b * 95; im.data[i + 2] = 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
let wn = null;
async function makeWater() {
  wn = wn || waves(); const sea = new THREE.PlaneGeometry(16000, 16000); W.seas = [];
  if (V.q > 2) { const { Water } = await import('../lib/addons/objects/Water.js');       // planar reflections: the city is drawn again upside down in the water
    const mk = g => { const w = new Water(g, { textureWidth: 1024, textureHeight: 1024, waterNormals: wn, sunDirection: V.sunDir.clone(), sunColor: '#fff2dd', waterColor: '#0a3a4a', distortionScale: 2.2, fog: true, clipBias: .02 }); w.rotation.x = -Math.PI / 2; W.group.add(w); W.seas.push(w); return w; };
    for (const o of W.water || []) { const g = o.geometry.clone(), src = o.geometry.attributes.position, a = new Float32Array(src.count * 3), v = new THREE.Vector3(); for (let i = 0; i < src.count; i++) { v.fromBufferAttribute(src, i).applyMatrix4(o.matrixWorld); a.set([v.x, -v.z, 0], i * 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(a, 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(src.count * 3).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); q.setIndex(o.geometry.index); mk(q).position.y = .12; g.dispose(); o.visible = false; }
    if (!W.seas.length) return; }
  const m = new THREE.MeshStandardMaterial({ color: '#1f6f8f', roughness: .12, metalness: .1, normalMap: wn, normalScale: new THREE.Vector2(.5, .5) }); const s = new THREE.Mesh(sea, m); s.rotation.x = -Math.PI / 2; s.position.y = -.25; const uv = sea.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 900, uv.getY(i) * 900); W.group.add(s); W.sea = m;
  if (V.q < 3) for (const o of W.water || []) { const p = o.geometry.attributes.position, u = new Float32Array(p.count * 2), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); u.set([v.x / 17.8, -v.z / 17.8], i * 2); } o.geometry.setAttribute('uv', new THREE.BufferAttribute(u, 2)); o.material = m; }
}
// ---------- grass: thousands of blades drawn around you only, where the ground is green ----------
let grass = null, gAt = [1e9, 0]; const GR = [0, 18, 34, 46][V.q], GD = [1, 1.0, .62, .42][V.q];
function mow(p) {
  if (!GR) return; if (!grass) { const g = new THREE.BufferGeometry(), P = [], C = [], I = [], R = seeded(9); for (let i = 0; i < 7; i++) { const a = R() * 6.28, x = (R() - .5) * .5, z = (R() - .5) * .5, h = .2 + R() * .22, w = .022, c = Math.cos(a) * w, s = Math.sin(a) * w, b = P.length / 3, lx = (R() - .5) * .16, lz = (R() - .5) * .16; P.push(x - c, 0, z - s, x + c, 0, z + s, x + lx * .4 - c * .7, h * .55, z + lz * .4 - s * .7, x + lx * .4 + c * .7, h * .55, z + lz * .4 + s * .7, x + lx, h, z + lz); C.push(.05, .13, .025, .05, .13, .025, .13, .3, .05, .13, .3, .05, .26, .46, .1); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }); m.onBeforeCompile = s => { s.uniforms.t = W.gt = { value: 0 }; s.uniforms.me = W.gm = { value: new THREE.Vector3() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t; uniform vec3 me;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 o=instanceMatrix[3].xyz; float bend=transformed.y*transformed.y*2.2; transformed.xz+=vec2(sin(t*1.7+o.x*.35+o.z*.2),cos(t*1.3+o.z*.4))*bend*.5; vec2 aw=o.xz-me.xz; float dd=length(aw); transformed.xz+=aw/max(dd,.1)*max(0.,.7-dd)*transformed.y*2.;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal; float faceDirection=1.;'); };
    grass = new THREE.InstancedMesh(g, m, Math.ceil((GR * 2 / GD) ** 2)); grass.frustumCulled = false; grass.receiveShadow = true; }
  if (grass.parent !== W.group) W.group.add(grass); gAt = [p.x, p.z]; let n = 0; const a = grass.instanceMatrix.array, i0 = Math.floor((p.x - GR) / GD), j0 = Math.floor((p.z - GR) / GD), N = Math.floor(GR * 2 / GD);
  for (let i = i0; i < i0 + N; i++) for (let j = j0; j < j0 + N; j++) { const r = h2(i, j), q = h2(j + 77, i), x = (i + r) * GD, z = (j + q) * GD, d = Math.hypot(x - p.x, z - p.z); if (d > GR || kindAt(x, z) !== GREEN) continue; const y = Math.abs(x) < HALF && Math.abs(z) < HALF ? .1 : landY(x, z), e = (.75 + r * .7) * sm(GR, GR * .7, d), c = Math.cos(q * 6.28) * e, s = Math.sin(q * 6.28) * e; a.set([c, 0, -s, 0, 0, e, 0, 0, s, 0, c, 0, x, y, z, 1], n++ * 16); }
  grass.count = n; grass.instanceMatrix.needsUpdate = true;
}
let tick = 0;
W.update = (dt, t, p) => {
  if (!W.group) return; if (GR && (Math.hypot(p.x - gAt[0], p.z - gAt[1]) > 5 || !grass || grass.parent !== W.group)) mow(p); if (W.gt) { W.gt.value = t; W.gm.value.copy(p); } if (wn) wn.offset.set(t * .012, t * .008); for (const w of W.seas || []) { w.material.uniforms.time.value = t * .6; w.material.uniforms.sunDirection.value.copy(V.sunDir.y > 0 ? V.sunDir : V.sunDir.clone().negate()); w.material.uniforms.sunColor.value.setRGB(1, .9, .75).multiplyScalar(1 - V.night * .85); }
  if ((tick = (tick + 1) % 12) !== 1) return; const f = V.far;
  for (const b of W.blocks) b[0].visible = Math.hypot(b[1] - p.x, b[2] - p.z) - b[3] < f * (b[4] > 60 ? 2.4 : 1); for (const b of W.props) b[0].visible = Math.hypot(b[1] - p.x, b[2] - p.z) - b[3] < Math.min(f, b[4] * [.4, .65, 1, 2.2][V.q]);
  for (const [m, e, win] of W.night) m.emissiveIntensity = win ? e * (.02 + V.night * 1.1) : e * (.15 + V.night * 2); for (const m of W.mats) if (m.userData.rough > .85) m.roughness = lerp(m.userData.rough, .28, V.rain * .85);
};
W.polys = () => polys;
