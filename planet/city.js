// PLANET towns V01: capitals and pirate camps. Every wall, step and table is one box, and the same box is what you see, what stops you and
// what stops a bullet, so there is no wall that can't be seen and no wall that can be walked through. Every building has an open door,
// stairs and a roof you can stand on.
import * as THREE from 'three';
import * as G from './gen.js';
import { E, Frame, place, unplace, matrixOf, onReanchor } from './engine.js';
const hex = c => new THREE.Color(c);
export const towns = new Map();                     // id → town

// ---------- a list of boxes ----------
class Boxes {
  constructor() { this.b = []; }
  add(x0, x1, y0, y1, z0, z1, c, o = {}) { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3 && z1 - z0 > 1e-3) this.b.push({ x0, x1, y0, y1, z0, z1, c, ...o }); }
}
const FH = 3.2, TH = .24;                             // floor height, wall thickness
// one wall along x (or z) with openings [from, to, bottom, top] cut out of it
function wall(B, axis, a0, a1, at, y0, y1, holes, c, glass) {
  const put = (p, q, r, s, col, o) => axis === 'x' ? B.add(p, q, r, s, at - TH / 2, at + TH / 2, col, o) : B.add(at - TH / 2, at + TH / 2, r, s, p, q, col, o);
  let x = a0; holes.sort((m, n) => m[0] - n[0]).forEach(h => { put(x, h[0], y0, y1, c); put(h[0], h[1], y0, y0 + h[2], c); put(h[0], h[1], y0 + h[3], y1, c); if (h[2] > 0 && glass) { const g = .02; axis === 'x' ? B.add(h[0], h[1], y0 + h[2], y0 + h[3], at - g, at + g, '#9fd0e6', { glass: 1 }) : B.add(at - g, at + g, y0 + h[2], y0 + h[3], h[0], h[1], '#9fd0e6', { glass: 1 }); } x = h[1]; }); put(x, a1, y0, y1, c);
}
// a building: middle (cx, cz), w along x, d along z, number of floors, side of the door (0 south, 1 north, 2 east, 3 west)
function building(B, cx, cz, w, d, fl, side, k, kind) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, base = .15, wood = '#9a7148', dark = '#3b3f46'; B.add(x0 - .3, x1 + .3, -.6, base, z0 - .3, z1 + .3, '#8d8a84');
  const sx = side === 3 ? -1 : 1, stairsNorth = side !== 1, sz0 = stairsNorth ? z0 + TH / 2 : z1 - TH / 2 - 1.2, sz1 = sz0 + 1.2;    // the stairs stand along the wall that has no door
  const N = 16, run = .28, L = N * run, st = u => sx > 0 ? x0 + 1.35 + u : x1 - 1.35 - u;                                       // from u = 0 up to u = L
  for (let f = 0; f < fl; f++) {
    const y = base + f * FH, top = y + FH, win = (a, b) => { const o = [], n = Math.max(1, Math.floor((b - a - .8) / 2.6)), s = (b - a) / n; for (let i = 0; i < n; i++) o.push([a + s * (i + .5) - .6, a + s * (i + .5) + .6, .95, 2.35]); return o; };
    const door = (a, b, o) => { if (f) return o; const m = (a + b) / 2, dw = kind === 'palace' ? 1.5 : .75; return o.filter(h => h[1] < m - dw - .25 || h[0] > m + dw + .25).concat([[m - dw, m + dw, 0, 2.5]]); };
    wall(B, 'x', x0, x1, z1, y, top, side === 0 ? door(x0, x1, win(x0, x1)) : stairsNorth ? win(x0, x1) : [], k.wall, 1); wall(B, 'x', x0, x1, z0, y, top, side === 1 ? door(x0, x1, win(x0, x1)) : stairsNorth ? [] : win(x0, x1), k.wall, 1);
    wall(B, 'z', z0 + TH / 2, z1 - TH / 2, x1, y, top, side === 2 ? door(z0, z1, win(z0, z1)) : win(z0, z1), k.wall, 1); wall(B, 'z', z0 + TH / 2, z1 - TH / 2, x0, y, top, side === 3 ? door(z0, z1, win(z0, z1)) : win(z0, z1), k.wall, 1);
    // the floor above, with the hole of the stairs
    const hx0 = Math.min(st(0), st(L)), hx1 = Math.max(st(0), st(L)), s0 = top - .18, sc = f === fl - 1 ? k.roof : '#b9a88c'; const fz0 = z0 + TH / 2, fz1 = z1 - TH / 2, X0 = x0 + TH / 2, X1 = x1 - TH / 2;
    if (stairsNorth) B.add(X0, X1, s0, top, sz1, fz1, sc); else B.add(X0, X1, s0, top, fz0, sz0, sc); B.add(X0, hx0, s0, top, sz0, sz1, sc); B.add(hx1, X1, s0, top, sz0, sz1, sc);
    for (let i = 0; i < N; i++) { const a = st(i * run), b = st((i + 1) * run), h = y + (i + 1) * FH / N; B.add(Math.min(a, b), Math.max(a, b), h - .2, h, sz0, sz1, wood); }
  }
  const rt = base + fl * FH, rim = (a, b, c, e) => B.add(a, b, rt, rt + .95, c, e, k.roof); rim(x0 - TH / 2, x1 + TH / 2, z0 - TH / 2, z0 + TH / 2); rim(x0 - TH / 2, x1 + TH / 2, z1 - TH / 2, z1 + TH / 2); rim(x0 - TH / 2, x0 + TH / 2, z0 + TH / 2, z1 - TH / 2); rim(x1 - TH / 2, x1 + TH / 2, z0 + TH / 2, z1 - TH / 2);
  // what is inside
  const far = stairsNorth ? 1 : -1, fz = far > 0 ? z1 - .5 : z0 + .5, inx = sx > 0 ? x1 - 1.2 : x0 + 1.2, t = (x, z, a, b, h, y) => { B.add(x - a / 2, x + a / 2, y + h - .06, y + h, z - b / 2, z + b / 2, wood); for (const i of [-1, 1]) for (const j of [-1, 1]) B.add(x + i * (a / 2 - .08) - .03, x + i * (a / 2 - .08) + .03, y, y + h - .06, z + j * (b / 2 - .08) - .03, z + j * (b / 2 - .08) + .03, dark); };
  const mz = (stairsNorth ? sz1 + z1 : z0 + sz0) / 2;
  if (kind === 'house') { t(cx + sx * w * .22, mz, 1.5, .85, .75, base); B.add(cx + sx * w * .22 - .22, cx + sx * w * .22 + .22, base, base + .45, mz + .65, mz + 1.1, k.a); if (fl > 1) { const y = base + FH; B.add(inx - .7, inx + .7, y, y + .45, mz - 1, mz + 1, wood); B.add(inx - .66, inx + .66, y + .45, y + .6, mz - .96, mz + .96, k.a); B.add(inx - .6, inx + .6, y + .6, y + .72, mz - .95, mz - .5, '#f4f4f0'); } }
  if (kind === 'shop' || kind === 'bank' || kind === 'armory') { const y = base; B.add(cx - w * .28 + sx * .8, cx + w * .28 + sx * .8, y, y + 1.02, mz - .3, mz + .3, kind === 'bank' ? '#d9d4c8' : wood); B.add(cx - w * .28 + sx * .8 - .05, cx + w * .28 + sx * .8 + .05, y + 1.02, y + 1.08, mz - .36, mz + .36, dark); if (kind === 'bank') B.add(inx - .6, inx + .6, y, y + 2, mz - .6, mz + .6, '#5a6470'); if (kind === 'armory') for (let i = 0; i < 3; i++) B.add(inx - .4, inx + .4, y + .02 + i * .5, y + .47 + i * .5, mz - .55, mz + .55, i % 2 ? '#4b5a34' : '#5d6c40'); if (kind === 'shop') for (let i = 0; i < 4; i++) B.add(inx - .25, inx + .25, y + i * .55, y + i * .55 + .08, z0 + 1.7, z1 - 1.7, wood); }
  if (kind === 'palace') { const y = base; B.add(cx - .6, cx + .6, y, y + .35, mz - .9, mz + .9, '#8b1e2b'); B.add(cx - .5, cx + .5, y + .35, y + .8, mz - .4, mz + .4, '#c9a227'); B.add(cx - .5, cx + .5, y + .8, y + 2.1, mz - .5, mz - .36, '#c9a227'); for (const i of [-1, 1]) for (const j of [-1, 1]) B.add(cx + i * w * .3 - .22, cx + i * w * .3 + .22, y, y + FH - .18, cz + j * 1.2 + (stairsNorth ? 1.2 : -1.2) - .22, cz + j * 1.2 + (stairsNorth ? 1.2 : -1.2) + .22, '#efe9dc'); for (const i of [-1, 1]) { const px = cx + i * (w / 2 + .1), pz = side === 0 ? z1 + .1 : z0 - .1; B.add(px - .9, px + .9, 0, rt + 2.4, pz - .9, pz + .9, k.wall); B.add(px - 1.05, px + 1.05, rt + 2.4, rt + 3.3, pz - 1.05, pz + 1.05, k.a); } }
  return { x0, x1, z0, z1, side, kind, cx, cz, top: rt };
}

// ---------- flag and coin pictures ----------
export function drawFlag(cv, k, n) {                 // 12 patterns from the three colours of the country
  const x = cv.getContext('2d'), w = cv.width, h = cv.height, r = (c, a, b, d, e) => { x.fillStyle = c; x.fillRect(a * w, b * h, d * w, e * h); }, { a, b, c } = k; r(a, 0, 0, 1, 1);
  const star = (cx, cy, q, col, p = 5) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < p * 2; i++) { const s = i % 2 ? q * .42 : q, g = -Math.PI / 2 + i * Math.PI / p; x.lineTo(cx * w + Math.cos(g) * s * h, cy * h + Math.sin(g) * s * h); } x.fill(); }, disc = (cx, cy, q, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx * w, cy * h, q * h, 0, 7); x.fill(); };
  if (n === 0) { r(b, 0, 1 / 3, 1, 1 / 3); r(c, 0, 2 / 3, 1, 1 / 3); } if (n === 1) { r(b, 1 / 3, 0, 1 / 3, 1); r(c, 2 / 3, 0, 1 / 3, 1); } if (n === 2) disc(.5, .5, .3, b); if (n === 3) { r(b, 0, 1 / 3, 1, 1 / 3); r(c, 0, 2 / 3, 1, 1 / 3); star(.5, .5, .15, c); }
  if (n === 4) { disc(.46, .5, .3, b); disc(.53, .5, .25, a); star(.62, .5, .13, b); } if (n === 5) { r(b, .3, 0, .13, 1); r(b, 0, .4, 1, .2); r(c, .335, 0, .06, 1); r(c, 0, .45, 1, .1); } if (n === 6) { x.fillStyle = b; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .5, h / 2); x.lineTo(0, h); x.fill(); star(.17, .5, .14, c); } if (n === 7) { x.fillStyle = b; x.beginPath(); x.moveTo(0, h); x.lineTo(w, 0); x.lineTo(w, h); x.fill(); disc(.5, .5, .2, c); }
  if (n === 8) for (let i = 0; i < 4; i++) r(i % 2 ? c : b, 0, i * .25 + .08, 1, .1); if (n === 9) { r(b, .06, .09, .88, .82); r(a, .12, .18, .76, .64); star(.5, .5, .24, c, 8); } if (n === 10) { r(b, .5, 0, .5, .5); r(b, 0, .5, .5, .5); disc(.5, .5, .2, c); } if (n === 11) { disc(.5, 1, .55, b); for (let i = 0; i < 9; i++) { const g = Math.PI * (1 + i / 8); x.strokeStyle = c; x.lineWidth = h * .035; x.beginPath(); x.moveTo(w / 2 + Math.cos(g) * h * .62, h + Math.sin(g) * h * .62); x.lineTo(w / 2 + Math.cos(g) * h * .85, h + Math.sin(g) * h * .85); x.stroke(); } }
}
export function drawCoin(cv, o) {                    // {img, icon, name, a, b, style}
  const x = cv.getContext('2d'), s = cv.width, c = s / 2, st = o.style || 0; x.clearRect(0, 0, s, s); const metal = [['#fff3b8', '#d9a521', '#8a5a08'], ['#ffffff', '#b8c1cc', '#66707c'], ['#ffd9b0', '#b87333', '#6d3d14'], [o.b || '#fff', o.a || '#7c3aed', '#1b1330']][st % 4], g = x.createRadialGradient(c * .7, c * .6, s * .05, c, c, c); g.addColorStop(0, metal[0]); g.addColorStop(.55, metal[1]); g.addColorStop(1, metal[2]);
  x.fillStyle = g; x.beginPath(); x.arc(c, c, c * .98, 0, 7); x.fill(); x.strokeStyle = metal[2]; x.lineWidth = s * .012; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; x.beginPath(); x.moveTo(c + Math.cos(a) * c * .92, c + Math.sin(a) * c * .92); x.lineTo(c + Math.cos(a) * c * .97, c + Math.sin(a) * c * .97); x.stroke(); } x.beginPath(); x.arc(c, c, c * .86, 0, 7); x.stroke();
  if (o.img) { x.save(); x.beginPath(); x.arc(c, c, c * .84, 0, 7); x.clip(); const k = Math.max(s * .84 / o.img.width, s * .84 / o.img.height) * 1; x.drawImage(o.img, c - o.img.width * k / 2, c - o.img.height * k / 2, o.img.width * k, o.img.height * k); x.restore(); return; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${s * .4}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.fillText(o.icon || '🏮', c, c * .92); x.fillStyle = metal[2]; x.font = `900 ${s * .1}px Cairo,Tahoma,sans-serif`; x.fillText(o.name || '', c, s * .78, s * .6);
}

// ---------- making a town ----------
const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86 }), glassMat = new THREE.MeshStandardMaterial({ color: 0x9fd0e6, transparent: true, opacity: .28, roughness: .08, metalness: .2, depthWrite: false });
const lampMat = new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffc766, emissiveIntensity: 0 }); let lights = null;
export function night(day, p) {                      // lamps and windows light up after sunset; two real lights stand at the lamps nearest to you
  const k = Math.max(0, 1 - day * 2.2); lampMat.emissiveIntensity = k * 2.6; glassMat.emissive.set(0xffb74d); glassMat.emissiveIntensity = k * .55; glassMat.opacity = .28 + k * .4; if (E.q > 1) return;
  if (!lights) lights = [0, 1].map(() => { const l = new THREE.PointLight(0xffc37a, 0, 26, 1.4); E.scene.add(l); return l; }); if (!k) { lights.forEach(l => { l.intensity = 0; }); return; }
  const L = []; towns.forEach(t => { if (t.lamps) t.lamps.forEach(a => { const v = new THREE.Vector3(a[0], 3.7, a[1]).applyMatrix4(t.m); L.push([v.distanceToSquared(p), v]); }); }); L.sort((a, b) => a[0] - b[0]); lights.forEach((l, i) => { l.intensity = L[i] && L[i][0] < 6400 ? k * 26 : 0; if (L[i]) l.position.copy(L[i][1]); });
}
function meshOf(list, colour) {
  const n = list.length, pos = new Float32Array(n * 72), nor = new Float32Array(n * 72), col = new Float32Array(n * 72), ix = new Uint32Array(n * 36), F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], cc = {}; let v = 0, q = 0;
  list.forEach((b, bi) => { const c = cc[b.c] || (cc[b.c] = hex(b.c)), t = .94 + G.hash(bi, 3, 1, 1) * .1; for (const f of F) { const ax = f[0] ? 0 : f[1] ? 1 : 2, s = f[ax], u = (ax + 1) % 3, w = (ax + 2) % 3, lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1], st = v / 3; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [0, 0, 0]; p[ax] = s > 0 ? hi[ax] : lo[ax]; p[u] = i ? hi[u] : lo[u]; p[w] = j ? hi[w] : lo[w]; pos[v] = p[0]; pos[v + 1] = p[1]; pos[v + 2] = p[2]; nor[v + ax] = s; const k = t * (p[1] < b.y0 + .01 && b.y1 - b.y0 > 1 ? .86 : 1); col[v] = c.r * k; col[v + 1] = c.g * k; col[v + 2] = c.b * k; v += 3; } const o = s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of o) ix[q++] = st + i; } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (colour) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
class Town {
  constructor(id, frame, h, B, r) {
    this.id = id; this.frame = frame; this.h = h; this.boxes = B.b; this.r = r; this.group = new THREE.Group(); this.grid = new Map(); this.m = new THREE.Matrix4(); this.im = new THREE.Matrix4(); this.targets = []; this.spots = {};
    const solid = new THREE.Mesh(meshOf(B.b.filter(b => !b.glass && !b.glow), true), mat), lm = B.b.filter(b => b.glow), gl = B.b.filter(b => b.glass); solid.castShadow = solid.receiveShadow = true; this.root = new THREE.Group(); this.root.position.y = h; this.root.add(solid); if (lm.length) { this.root.add(new THREE.Mesh(meshOf(lm), lampMat)); this.lamps = lm.map(b => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]); } if (gl.length) { const m = new THREE.Mesh(meshOf(gl), glassMat); m.renderOrder = 60; this.root.add(m); } this.group.add(this.root); place(this.group, frame);
    B.b.forEach((b, i) => { for (let x = Math.floor((b.x0 - 1) / 4); x <= Math.floor((b.x1 + 1) / 4); x++) for (let z = Math.floor((b.z0 - 1) / 4); z <= Math.floor((b.z1 + 1) / 4); z++) { const k = x * 1000 + z; (this.grid.get(k) || this.grid.set(k, []).get(k)).push(i); } }); this.sync();
  }
  sync() { matrixOf(this.frame, this.m).multiply(new THREE.Matrix4().makeTranslation(0, this.h, 0)); this.im.copy(this.m).invert(); }
  at(x, z) { return this.grid.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || []; }
}
onReanchor(() => towns.forEach(t => t.sync()));
const loader = new THREE.TextureLoader(); export const coinArt = { get: null };       // main.js gives the function that asks the server for a coin picture
export const DEF = { a: '#c1121f', b: '#ffffff', c: '#111111', wall: '#efe3cc', roof: '#b5532e' };
export function capital(c) {
  const pad = G.padOf(c.id); if (!pad) return null; const k = { ...DEF, ...c.colors }, B = new Boxes(), f = Frame.north(pad.d), H = n => G.hash(c.id, n, 5, 9);
  const L = []; L.push(building(B, 0, -34, 22, 14, 2, 0, k, 'palace')); L.push(building(B, 27, -8, 12, 9, 1, 3, k, 'bank')); L.push(building(B, -27, -8, 12, 9, 1, 2, k, 'armory')); L.push(building(B, 27, 12, 11, 9, 1, 3, k, 'shop'));
  const spot = [[-27, 12, 2], [-46, -10, 2], [-46, 12, 2], [46, -10, 3], [46, 12, 3], [-20, 38, 1], [0, 40, 1], [20, 38, 1], [-42, 36, 1], [42, 36, 1], [-34, -40, 0], [34, -40, 0]], W = ['#ffffff', '#f3e2c0', '#e9d5c4', '#dfe6ea'];
  spot.forEach((s, i) => L.push(building(B, s[0], s[1], 9 + Math.floor(H(i) * 3), 8 + Math.floor(H(i + 40) * 2), 1 + Math.floor(H(i + 20) * 3), s[2], { ...k, wall: '#' + hex(k.wall).lerp(hex(W[i % 4]), .45).getHexString() }, 'house')));
  // the square: steps, flag pole, coin monument, resource, lamps, benches
  B.add(-9, 9, -.5, .12, -9, 9, '#c9bfae'); for (let i = 0; i < 3; i++) B.add(-2.4 + i * .5, 2.4 - i * .5, .12 + i * .3, .42 + i * .3, -2.4 + i * .5, 2.4 - i * .5, '#a79c8a'); B.add(-13.08, -12.92, 0, 15, -.08, .08, '#d6d9dd'); B.add(-13.5, -12.5, 0, .5, -.5, .5, '#8d8a84');
  for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9], [-18, 24], [18, 24]]) { B.add(x - .07, x + .07, 0, 4, z - .07, z + .07, '#2d3138'); B.add(x - .22, x + .22, 4, 4.4, z - .22, z + .22, '#ffe9a8', { glow: 1 }); } for (const x of [-6, 6]) { B.add(x - .25, x + .25, .5, .58, -1.2, 1.2, '#9a7148'); B.add(x - .2, x + .2, .12, .5, -1.1, -.95, '#2d3138'); B.add(x - .2, x + .2, .12, .5, .95, 1.1, '#2d3138'); }
  const RS = { salt: ['#f7f4f0', '#ecdfe0'], gold: ['#e0ac2b', '#f4cf5c'], wheat: ['#dcb95a', '#c99f3e'], fish: ['#7fa8bd', '#a9c7d6'], wood: ['#8a5f38', '#a87a4b'], oil: ['#23262b', '#b3261e'] }[c.resource] || ['#f7f4f0', '#ecdfe0']; for (let i = 0; i < 14; i++) { const x = 13 + (i % 5) * .9 + (i > 9 ? .9 : i > 4 ? .45 : 0), l = i > 9 ? 2 : i > 4 ? 1 : 0; B.add(x - .4, x + .4, l * .6, l * .6 + .58, -.4 + (i % 2) * .05, .4, RS[i % 2]); }
  // streets, hedges and market stalls in the colours of the country
  const road = (x0, x1, z0, z1) => B.add(x0, x1, -.4, .04, z0, z1, '#4a4a4c'); road(-60, 60, 20.5, 26.5); road(-37, -34, -30, 20.5); road(34, 37, -30, 20.5); road(-3, 3, 26.5, 34); road(-60, -37, 0, 3); road(37, 60, 0, 3); for (let i = 0; i < 14; i++) if (Math.abs(-56 + i * 8.6) > 3) B.add(-57 + i * 8.6, -54 + i * 8.6, .04, .05, 23.4, 23.6, '#e8e4d4');
  for (const [x, z, a, b] of [[-15, 17.5, 10, .9], [15, 17.5, 10, .9], [-15, -20, 12, .9], [15, -20, 12, .9], [-18, 3, .9, 12], [21.5, 28, 9, .9], [-21.5, 28, 9, .9]]) { B.add(x - a / 2 - .12, x + a / 2 + .12, 0, .3, z - b / 2 - .12, z + b / 2 + .12, '#8d8a84'); B.add(x - a / 2, x + a / 2, .3, .85, z - b / 2, z + b / 2, '#3f6b2c'); for (let i = 0; i < 4; i++) { const u = (i + .5) / 4 - .5, fx = x + (a > b ? u * a : 0), fz = z + (a > b ? 0 : u * b); B.add(fx - .16, fx + .16, .85, 1.0, fz - .16, fz + .16, [k.a, '#f6c453', k.b, '#e56b8a'][i]); } }
  for (let i = 0; i < 3; i++) { const x = 12 + i * 4.6, z = 8.5; B.add(x - 1.5, x + 1.5, .78, .86, z - .6, z + .6, '#9a7148'); B.add(x - 1.4, x + 1.4, 0, .78, z - .5, z + .5, '#7a5835'); for (const a of [-1.45, 1.45]) for (const b of [-.95, .95]) B.add(x + a - .04, x + a + .04, 0, 2.4, z + b - .04, z + b + .04, '#2d3138'); for (let j = 0; j < 6; j++) B.add(x - 1.6 + j * .5333, x - 1.6 + (j + 1) * .5333, 2.4, 2.48, z - 1.15, z + 1.15, j % 2 ? '#f4efe2' : k.a); for (let j = 0; j < 8; j++) B.add(x - 1.3 + j * .33, x - 1.06 + j * .33, .86, 1.04, z - .4 + (j % 2) * .4, z - .12 + (j % 2) * .4, ['#d9482b', '#e8a531', '#5a9a3a', '#c23b5e'][(j + i) % 4]); }
  // shooting range behind the houses, with a wall that stops every bullet
  B.add(-16, 16, 0, 1.0, 60, 60.3, '#8a5f38'); B.add(-20, 20, 0, 4.5, 84.6, 85.4, '#8c6b4a');
  const t = new Town(c.id, f, pad.h, B, 92); t.country = c; t.places = L; t.spots = { armory: [-27, -8], bank: [27, -8], range: [0, 58], spawn: [0, 15] };
  // flag
  const fc = document.createElement('canvas'); fc.width = 192; fc.height = 128; drawFlag(fc, k, c.flag | 0); const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const flag = t.flag = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8, 14, 6).translate(2.1, 0, 0), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .9 })); flag.position.set(-12.9, 13.4, 0); flag.castShadow = true; t.root.add(flag);
  // coin
  const cc = document.createElement('canvas'); cc.width = cc.height = 256; drawCoin(cc, { icon: c.icon, name: c.coin, a: k.a, b: k.b }); const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; const fm = new THREE.MeshStandardMaterial({ map: ct, roughness: .35, metalness: .35 }), coin = t.coin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .22, 48).rotateX(Math.PI / 2), [new THREE.MeshStandardMaterial({ color: 0xc9971f, metalness: .8, roughness: .3 }), fm, fm]); coin.position.y = 2.75; coin.castShadow = true; t.root.add(coin);
  if (c.coin_v && coinArt.get) coinArt.get(c).then(u => { if (!u) return; const i = new Image(); i.onload = () => { drawCoin(cc, { img: i }); ct.needsUpdate = true; }; i.src = u; });
  for (let i = 0; i < 6; i++) { const z = [66, 70, 74, 78, 82, 82][i], x = -12 + i * 5, tg = targetMesh(); tg.position.set(x, 0, z); t.root.add(tg); t.targets.push({ x, z, o: tg, fall: 0 }); }
  towns.set(c.id, t); return t;
}
function targetMesh() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');['#f5f5f0', '#1d1f22', '#2e6fb5', '#c8202c', '#f2c230'].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.arc(64, 64, 64 - i * 12.8, 0, 7); x.fill(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .05, 32).rotateX(Math.PI / 2), [new THREE.MeshStandardMaterial({ color: 0x555b62 }), new THREE.MeshStandardMaterial({ map: t }), new THREE.MeshStandardMaterial({ map: t })]); a.position.y = 1.4; const s = new THREE.Mesh(new THREE.BoxGeometry(.07, 1, .07).translate(0, .45, 0), new THREE.MeshStandardMaterial({ color: 0x6b4b2c })); g.add(a, s); a.castShadow = s.castShadow = true; return g; }
export function camp(is) {                           // a pirate camp on an island: covers, a hut with a door, a chest
  const o = G.at(is.c), f = Frame.north(is.c), B = new Boxes(); let h = Math.max(2.5, o.h); const H = n => G.hash(is.id, n, 7, 7), k = { ...DEF, wall: '#8a6a44', roof: '#5d4527', a: '#1b1b1f' }; const floor = (x, z) => G.height(f.dir(x, z)) - h;
  let lo = 0; for (let i = 0; i < 12; i++) lo = Math.min(lo, floor(Math.cos(i) * 6, -14 + Math.sin(i) * 6)); const top = Math.max(0, ...Array.from({ length: 12 }, (_, i) => floor(Math.cos(i) * 5.5, -14 + Math.sin(i) * 5.5))); const n0 = B.b.length; building(B, 0, -14, 9, 8, 1, 0, k, 'house'); B.b.slice(n0).forEach(b => { b.y0 += top; b.y1 += top; }); B.add(-5.5, 5.5, lo - 1, top + .1, -19, -9, '#7a5c3a'); for (let i = 0; i < 12; i++) { const y = top - i * .3; B.add(-1.5, 1.5, lo - 1, y - .15, -9 + i * .45, -9 + (i + 1) * .45, '#7a5c3a'); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + H(i), r = 7 + H(i + 9) * 7, x = Math.cos(a) * r, z = 4 + Math.sin(a) * r, y = floor(x, z); B.add(x - .55, x + .55, y - .4, y + 1.05, z - .55, z + .55, i % 2 ? '#8a5f38' : '#7a5230'); if (H(i + 30) > .5) B.add(x - .4, x + .4, y + 1.05, y + 1.8, z - .4, z + .4, '#94683e'); }
  const y = floor(0, 4); B.add(-.6, .6, y - .3, y + .65, 3.6, 4.4, '#6b3f1d'); B.add(-.64, .64, y + .65, y + .85, 3.56, 4.44, '#c9a227'); const t = new Town('p' + is.id, f, h, B, 30); t.camp = is; t.spots = { chest: [0, 4] }; towns.set(t.id, t); return t;
}
export function drop(id) { const t = towns.get(id); if (!t) return; unplace(t.group); t.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); towns.delete(id); }
export function animate(p, t, dt) {
  towns.forEach(w => { w.group.visible = p.distanceTo(new THREE.Vector3().setFromMatrixPosition(w.m)) < 6000; if (!w.group.visible) return; if (w.flag) { const a = w.flag.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(x * 1.9 - t * 5) * .16 * x * .5); } a.needsUpdate = true; } if (w.coin) w.coin.rotation.y += dt * .7; w.targets.forEach(g => { if (g.fall > 0) { g.fall -= dt; g.o.rotation.x += ((g.fall > .4 ? 1.5 : 0) - g.o.rotation.x) * Math.min(1, dt * 12); } }); });
}

// ---------- walking into boxes ----------
const V = new THREE.Vector3();
// moves the feet point p (frame of now) by (dx, dz); r = body radius, tall = height. Returns the height of the box under the feet or -1e9.
export function walk(p, dx, dz, r, tall) {
  let floor = -1e9, roof = 1e9, hit = false;
  for (const t of towns.values()) {
    V.copy(p).applyMatrix4(t.im); if (Math.abs(V.x) > t.r + 5 || Math.abs(V.z) > t.r + 5 || V.y < -20 || V.y > 60) continue;
    const e = t.m.elements, i = t.im.elements, mx = i[0] * dx + i[8] * dz, mz = i[2] * dx + i[10] * dz, STEP = .45; let x = V.x, z = V.z; const y = V.y;
    const push = (ax) => { for (const n of t.at(x, z)) { const b = t.boxes[n]; if (b.y1 <= y + STEP || b.y0 >= y + tall) continue; if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) { hit = true; if (ax) { const l = x - b.x0 + r, q = b.x1 + r - x; x += l < q ? -l : q; } else { const l = z - b.z0 + r, q = b.z1 + r - z; z += l < q ? -l : q; } } } };
    const st = Math.max(1, Math.ceil(Math.hypot(mx, mz) / .12)); for (let s = 0; s < st; s++) { x += mx / st; push(1); z += mz / st; push(0); }
    for (const n of t.at(x, z)) { const b = t.boxes[n]; if (x > b.x0 - r * .6 && x < b.x1 + r * .6 && z > b.z0 - r * .6 && z < b.z1 + r * .6) { if (b.y1 <= y + STEP + .01) { V.set(x, b.y1, z).applyMatrix4(t.m); floor = Math.max(floor, V.y); } else if (b.y0 >= y + tall - .3) { V.set(x, b.y0, z).applyMatrix4(t.m); roof = Math.min(roof, V.y); } } }
    V.set(x, y, z).applyMatrix4(t.m); p.x = V.x; p.z = V.z; return { floor, roof, hit, town: t };
  }
  p.x += dx; p.z += dz; return { floor, roof, hit, town: null };
}
// a straight line a→b against all boxes: {t: 0…1, town, box, n} or null
const A = new THREE.Vector3(), D = new THREE.Vector3();
export function ray(a, b, noGlass) {
  let best = null;
  for (const t of towns.values()) {
    A.copy(a).applyMatrix4(t.im); D.copy(b).applyMatrix4(t.im).sub(A); const L = t.r + 6; if (Math.min(A.x, A.x + D.x) > L || Math.max(A.x, A.x + D.x) < -L || Math.min(A.z, A.z + D.z) > L || Math.max(A.z, A.z + D.z) < -L) continue;
    for (const q of t.boxes) { if (noGlass && q.glass) continue; let lo = 0, hi = best ? best.t : 1, ax = 0, sg = 0; for (let k = 0; k < 3; k++) { const o = k === 0 ? A.x : k === 1 ? A.y : A.z, d = k === 0 ? D.x : k === 1 ? D.y : D.z, m = k === 0 ? q.x0 : k === 1 ? q.y0 : q.z0, n = k === 0 ? q.x1 : k === 1 ? q.y1 : q.z1; if (Math.abs(d) < 1e-9) { if (o < m || o > n) { lo = 2; break; } continue; } let u = (m - o) / d, v = (n - o) / d; if (u > v) { const w = u; u = v; v = w; } if (u > lo) { lo = u; ax = k; sg = d > 0 ? -1 : 1; } hi = Math.min(hi, v); if (lo > hi) break; } if (lo <= hi && lo < 1 && (!best || lo < best.t)) best = { t: lo, town: t, box: q, n: new THREE.Vector3(ax === 0 ? sg : 0, ax === 1 ? sg : 0, ax === 2 ? sg : 0).transformDirection(t.m) }; }
  } return best;
}
