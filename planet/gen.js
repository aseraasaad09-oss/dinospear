// PLANET generator V01: a whole planet the real size of the Earth (radius 6,371 km), made on the spot from numbers. Nothing is stored or
// downloaded except coast.png (the real coastlines, Natural Earth, public domain). The same place looks the same for every player, because
// every hill and every island comes out of its position. In the open sea the land makes itself: more than a million islands.
// No three.js here, so tools/planet/test_gen.mjs can run it with node.
//   dir = unit vector [x, y, z] from the middle of the planet · height in metres above the sea (below 0 = sea floor)
export const R = 6371000;
const D2R = Math.PI / 180, W = 2048, H = 1024;
let coast = null;                                    // Float32 km to the coast, + on land
export function setCoast(gray) {                     // gray: 2048×1024 bytes of coast.png
  coast = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { const v = (gray[i] - 128) / 127; coast[i] = Math.sign(v) * v * v * 1000; }
}
export const toDir = (lat, lon) => { const a = lat * D2R, o = lon * D2R, c = Math.cos(a); return [c * Math.cos(o), Math.sin(a), -c * Math.sin(o)]; };
export const toLL = d => [Math.asin(Math.max(-1, Math.min(1, d[1]))) / D2R, Math.atan2(-d[2], d[0]) / D2R];
export const dist = (a, b) => 2 * R * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2));

// ---------- numbers from a place ----------
function h3(x, y, z) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export function hash(a, b, c, d) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647) ^ Math.imul(d | 0, 1597334677); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise(x, y, z) {                            // smooth value noise, -1 … 1
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = h3(xi, yi, zi), b = h3(xi + 1, yi, zi), c = h3(xi, yi + 1, zi), d = h3(xi + 1, yi + 1, zi), e = h3(xi, yi, zi + 1), f = h3(xi + 1, yi, zi + 1), g = h3(xi, yi + 1, zi + 1), k = h3(xi + 1, yi + 1, zi + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (k - g) * u, m = p + (q - p) * v, n = r + (s - r) * v;
  return (m + (n - m) * w) * 2 - 1;
}
function fbm(d, size, oct) {                         // size = metres of the biggest wave
  let f = R / size, a = 1, s = 0, t = 0;
  for (let i = 0; i < oct; i++) { s += noise(d[0] * f + i * 17.3, d[1] * f - i * 9.1, d[2] * f + i * 4.7) * a; t += a; a *= .5; f *= 2.03; }
  return s / t;
}
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---------- the real Earth: coast, mountains, climate ----------
function coastKm(lat, lon) {
  if (!coast) return -1000;
  let x = (lon + 180) / 360 * W - .5, y = (90 - lat) / 180 * H - .5; const x0 = Math.floor(x), y0 = Math.max(0, Math.min(H - 2, Math.floor(y))); x -= x0; y = Math.max(0, Math.min(1, y - y0));
  const a = (x0 + W) % W, b = (x0 + 1 + W) % W, p = y0 * W, q = p + W;
  const t = coast[p + a] + (coast[p + b] - coast[p + a]) * x, u = coast[q + a] + (coast[q + b] - coast[q + a]) * x; return t + (u - t) * y;
}
// [lat0, lat1, lon0, lon1, metres]
const MOUNT = [[27, 36, 72, 100, 5200], [30, 38, 68, 82, 4200], [36, 50, 68, 98, 3000], [33, 60, -128, -106, 2800], [-52, 9, -79, -66, 4300], [43, 48, 5, 16, 3200], [36, 43, 38, 52, 2900], [30, 35, -9, 9, 2400], [5, 14, 36, 42, 2500], [-5, 1, 28, 38, 2600], [22, 29, 32.6, 34.6, 1500], [12, 22, 41, 45, 2000], [58, 68, 6, 16, 1400], [-46, -41, 167, 173, 2500], [35, 38, 136, 139, 2300], [-38, -28, 146, 152, 1100], [-32, -27, 27, 30, 2300], [60, 80, -50, -25, 2200], [-88, -70, -170, 170, 2500], [51, 66, 57, 62, 1100]];
const DESERT = [[15, 33, -17, 35], [12, 33, 34, 60], [24, 31, 60, 75], [36, 46, 52, 68], [38, 46, 75, 112], [-32, -19, 117, 142], [27, 37, -118, -103], [-28, -18, 13, 24], [-27, -5, -77, -69]];
const box = (b, la, lo) => { const y = Math.abs(la - (b[0] + b[1]) / 2) / (b[1] - b[0]) * 2, x = Math.abs(lo - (b[2] + b[3]) / 2) / (b[3] - b[2]) * 2; return x > 1.35 || y > 1.35 ? 0 : sm(1.3, .55, Math.cbrt(x * x * x + y * y * y)); };   // soft rounded areas, 1 in the middle

// ---------- islands of the open sea ----------
// The planet is a cube blown up into a ball: 6 faces × 800 × 800 cells of about 12 km. Many cells hold one island, always whole inside its cell.
export const N = 800, KINDS = ['palm', 'volcano', 'forest', 'desert', 'atoll', 'salt', 'snow'];
function face(d) {
  const x = d[0], y = d[1], z = d[2], X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); let f, u, v;
  if (X >= Y && X >= Z) { f = x > 0 ? 0 : 1; u = z / X; v = y / X; } else if (Y >= Z) { f = y > 0 ? 2 : 3; u = x / Y; v = z / Y; } else { f = z > 0 ? 4 : 5; u = x / Z; v = y / Z; }
  return [f, (Math.atan(u) * 4 / Math.PI + 1) / 2 * N, (Math.atan(v) * 4 / Math.PI + 1) / 2 * N];
}
function unface(f, i, j) {
  const u = Math.tan((i / N * 2 - 1) * Math.PI / 4), v = Math.tan((j / N * 2 - 1) * Math.PI / 4), l = Math.hypot(1, u, v);
  const p = f === 0 ? [1, v, u] : f === 1 ? [-1, v, u] : f === 2 ? [u, 1, v] : f === 3 ? [u, -1, v] : f === 4 ? [u, v, 1] : [u, v, -1]; return [p[0] / l, p[1] / l, p[2] / l];
}
const A = ['نو', 'مر', 'سا', 'زي', 'لو', 'كا', 'رو', 'تي', 'دا', 'في', 'با', 'شا', 'يا', 'جو', 'ها', 'مي'], B = ['رين', 'جان', 'لان', 'ميرا', 'دور', 'سيل', 'تارا', 'كو', 'ريس', 'مون', 'فيرا', 'زان', 'هيل', 'نار', 'لوس', 'بيا'];
const A2 = ['Nu', 'Mar', 'Sa', 'Zi', 'Lu', 'Ka', 'Ro', 'Ti', 'Da', 'Vi', 'Ba', 'Sha', 'Ya', 'Jo', 'Ha', 'Mi'], B2 = ['rin', 'gan', 'lan', 'mira', 'dor', 'sil', 'tara', 'ko', 'ris', 'mon', 'vera', 'zan', 'hil', 'nar', 'los', 'bia'];
const cache = new Map();
export function islandOf(f, i, j) {
  if (i < 0 || j < 0 || i >= N || j >= N) return null;
  const key = (f * N + i) * N + j; let is = cache.get(key); if (is !== undefined) return is; is = null;
  if (hash(f, i, j, 1) < .42) {
    const size = hash(f, i, j, 2), r = 350 + size * size * 2600, m = .3, c = unface(f, i + m + hash(f, i, j, 3) * (1 - 2 * m), j + m + hash(f, i, j, 4) * (1 - 2 * m)), [lat, lon] = toLL(c);
    if (coastKm(lat, lon) < -14) {                   // only where the real map has sea
      const al = Math.abs(lat), k = hash(f, i, j, 5), n1 = Math.floor(hash(f, i, j, 6) * 16), n2 = Math.floor(hash(f, i, j, 7) * 16);
      const kind = al > 60 ? 'snow' : k < .16 ? 'volcano' : k < .3 ? 'atoll' : k < .4 ? 'salt' : k < .52 ? 'desert' : al > 36 || k > .8 ? 'forest' : 'palm';
      is = { id: key, c, lat, lon, r, kind, ar: 'جزيرة ' + A[n1] + B[n2], en: A2[n1] + B2[n2] + ' Island', pirates: hash(f, i, j, 8) < .3 && r > 600, h: kind === 'volcano' ? 160 + r * .16 : kind === 'atoll' ? 7 : kind === 'salt' ? 14 : 28 + r * .035 };
    }
  }
  if (cache.size > 6000) cache.clear(); cache.set(key, is); return is;
}
export function islandAt(d) { const c = face(d); return islandOf(c[0], Math.floor(c[1]), Math.floor(c[2])); }
export function islandsNear(d, cells = 3) { const c = face(d), i0 = Math.floor(c[1]), j0 = Math.floor(c[2]), o = []; for (let i = -cells; i <= cells; i++) for (let j = -cells; j <= cells; j++) { const s = islandOf(c[0], i0 + i, j0 + j); if (s) o.push(s); } return o.map(s => [dist(d, s.c), s]).sort((a, b) => a[0] - b[0]); }

// ---------- flat ground under the capitals ----------
let pads = [];
export function setPads(list) { pads = list.map(p => { const d = toDir(p.lat, p.lon); return { d, r: p.r || 90, cos: Math.cos(((p.r || 90) + 120) / R), h: 0, id: p.id }; }); pads.forEach(p => { p.h = Math.max(3.2, raw(p.d, true).h); }); }
export const padOf = id => pads.find(p => p.id === id);

// ---------- one place ----------
const out = { h: 0, km: 0, dry: 0, mt: 0, cold: 0, is: null, pad: 0 };
function raw(d, fine) {
  const ll = toLL(d), lat = ll[0], lon = ll[1], al = Math.abs(lat); let km = coastKm(lat, lon), h; out.is = null; out.mt = 0;
  if (km > -40 && km < 60) km += fbm(d, 36000, 3) * 7 * sm(60, 20, km) + (fine ? fbm(d, 2600, 3) * .55 : 0);   // small bays and points the map is too coarse for
  const wa = lat + fbm(d, 1300000, 3) * 7, wo = lon + fbm([d[1], d[2], d[0]], 1500000, 3) * 11;       // bend the areas so that no edge is straight
  let dry = 0; if (km > -40) for (const b of DESERT) dry = Math.max(dry, box(b, wa, wo));
  const cold = sm(54, 68, al + fbm(d, 900000, 2) * 5);
  if (km > 0) {
    let mt = 0; for (const b of MOUNT) { const w = box(b, wa, wo); if (w > 0) mt = Math.max(mt, w * b[4]); }
    const in1 = sm(0, 2.5, km), in2 = sm(3, 60, km), hill = fbm(d, 5200, fine ? 5 : 3);
    h = 2.2 * sm(0, .06, km) + in1 * 9 + in2 * 70 + in1 * (hill * .5 + .5) * (38 + 70 * in2) + in2 * (fbm(d, 210000, 3) * .5 + .5) * 260;
    if (mt > 0) { const g = 1 - Math.abs(fbm(d, 26000, fine ? 6 : 4)) * 2.1; h += in2 * mt * 1.45 * Math.max(0, g * .55 + (fbm(d, 160000, 2) * .5 + .3) * .5); out.mt = mt / 5200; }
    if (dry > .3) h += in1 * dry * (1 - Math.abs(fbm(d, 420, 2))) * 7;                  // dunes
    if (fine) h += in1 * fbm(d, 90, 3) * 1.6;
  } else {
    h = -Math.min(4200, 1.2 * sm(0, .05, -km) - km * 22);
    const is = islandAt(d);
    if (is) {
      const q = dist(d, is.c); if (q < is.r * 1.7) {
        const e = q / is.r + fbm(d, is.r * .8, 4) * .3, t = 1 - e; out.is = is; let g;
        if (is.kind === 'atoll') { const ring = 1 - Math.abs(e - .72) / .24; g = ring > 0 ? 6 * sm(0, .7, ring) : e < .72 ? -4 * sm(0, .6, -ring) - .4 : ring * 40; }
        else if (t <= 0) g = t * 90;
        else if (is.kind === 'volcano') { g = 4 * sm(0, .06, t) + is.h * Math.pow(t, 1.7) * (1 + fbm(d, 700, 4) * .25); if (e < .13) g -= (1 - e / .13) * is.h * .3; }
        else if (is.kind === 'salt') g = 3 * sm(0, .08, t) + (t > .3 ? 1.2 * Math.max(0, fbm(d, 300, 2)) : is.h * .3 * Math.max(0, fbm(d, 500, 3)));
        else g = 3 * sm(0, .06, t) + sm(.05, .8, t) * is.h * (1 + fbm(d, 900, 4) * .9) * 1.2;
        if (fine && g > 1) g += fbm(d, 60, 2) * .8 * sm(1, 6, g) * (is.kind === 'salt' ? .15 : 1);
        if (g > h) { h = g; }
      }
    }
  }
  out.h = h; out.km = km; out.dry = out.is ? (is0(out.is.kind)) : dry; out.cold = cold; return out;
}
const is0 = k => k === 'desert' ? 1 : 0;
export function at(d, fine = true) {                 // the object is reused: copy what you keep
  const o = raw(d, fine); o.pad = 0;
  for (const p of pads) { const c = d[0] * p.d[0] + d[1] * p.d[1] + d[2] * p.d[2]; if (c > p.cos) { const q = dist(d, p.d), w = sm(p.r + 110, p.r, q); o.h += (p.h - o.h) * w; if (w > o.pad) o.pad = w; } }
  return o;
}
export const height = (d, fine = true) => at(d, fine).h;

// ---------- colours (linear-ish 0…1) and what grows ----------
const C = { deep: [.03, .12, .24], sand: [.80, .70, .48], grass: [.30, .47, .16], dry: [.55, .55, .25], jungle: [.12, .33, .12], desert: [.80, .60, .34], rock: [.38, .35, .32], lava: [.16, .14, .14], snow: [.90, .94, .98], tundra: [.42, .45, .34], salt: [.93, .91, .90], pave: [.62, .58, .52] };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function biome(d, o) {
  const k = o.is && o.is.kind, al = Math.abs(d[1]);
  if (o.h < 1.8) return 'beach'; if (o.pad > .5) return 'pad'; if (k) return k;
  if (o.cold > .55 || o.h > 3600) return 'snow'; if (o.h > 2300) return 'rock'; if (o.dry > .45) return 'desert'; if (al < .2) return 'jungle'; if (al > .7) return 'pine'; return 'grass';
}
export function colour(d, o, slope) {                // slope: 0 flat … 1 wall
  const n = noise(d[0] * R / 38, d[1] * R / 38, d[2] * R / 38) * .5 + .5, big = noise(d[0] * R / 1700, d[1] * R / 1700, d[2] * R / 1700) * .5 + .5, k = o.is && o.is.kind; let c;
  if (o.h < -1) return mix(C.sand, C.deep, Math.min(1, -o.h / 28));
  const al = Math.abs(d[1]);
  if (k === 'salt') c = mix(C.salt, [.95, .80, .82], big * .5); else if (k === 'desert') c = C.desert; else if (k === 'snow') c = C.snow; else if (k === 'volcano') c = mix(C.jungle, C.lava, sm(.25, .6, o.h / o.is.h)); else if (k === 'atoll') c = mix(C.sand, C.grass, sm(2.5, 4.5, o.h)); else if (k) c = mix(C.grass, C.jungle, k === 'palm' ? big : .7);
  else { c = mix(C.grass, C.dry, big * .7); c = mix(c, C.jungle, sm(.3, .08, al + (big - .5) * .06) * .85); c = mix(c, C.desert, sm(.15, .6, o.dry)); c = mix(c, C.tundra, sm(.2, .5, o.cold)); c = mix(c, C.rock, sm(1500, 2600, o.h)); c = mix(c, C.snow, Math.max(sm(.5, .8, o.cold), sm(3300, 4200, o.h + big * 500))); }
  c = mix(c, C.rock, sm(.34, .6, slope) * (k === 'salt' || k === 'snow' ? .4 : 1)); c = mix(C.sand, c, k === 'snow' || o.cold > .8 ? 1 : sm(1.2, 3.4, o.h + n)); c = mix(c, C.pave, sm(.8, 1, o.pad) * .8);
  const s = .84 + n * .26; return [c[0] * s, c[1] * s, c[2] * s];
}
// what stands in a 16 m square: null or [type, chance number]. Types: palm tree pine cactus rock bush
export function plant(d, o, q) {
  if (o.h < 2.4 || o.pad > .05) return null; const b = biome(d, o), wood = fbm(d, 620, 2) * .5 + .5;
  const T = { palm: ['palm', .2, 'bush', .1], volcano: ['tree', .16, 'rock', .12], forest: ['tree', .5, 'bush', .1], desert: ['cactus', .035, 'rock', .03], atoll: ['palm', .3, 'bush', .08], salt: ['rock', .012, 'rock', 0], snow: ['pine', .1, 'rock', .04], beach: ['palm', .05, 'rock', .02], jungle: ['tree', .55, 'palm', .2], grass: ['tree', .2, 'bush', .1], pine: ['pine', .4, 'rock', .05], rock: ['rock', .16, 'pine', .02] }[b]; if (!T) return null;
  const f = b === 'forest' || b === 'grass' || b === 'jungle' || b === 'pine' || b === 'snow' ? sm(.35, .62, wood) * 1.5 : 1, a = T[1] * f; return q < a ? T[0] : q < a + T[3] ? T[2] : null;
}
// every plant within r metres: the planet has fixed squares of about 16 m, each holds at most one
const GR = 640000, pc = new Map();
export function plantsNear(d, r) {
  const c = face(d), k = GR / N, i0 = Math.floor(c[1] * k), j0 = Math.floor(c[2] * k), n = Math.ceil(r / 12.5), out = []; if (pc.size > 30000) pc.clear();
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
    if (i < 0 || j < 0 || i >= GR || j >= GR) continue; const key = (c[0] * GR + i) * GR + j; let t = pc.get(key);
    if (t === undefined) { t = null; const q = hash(c[0], i, j, 21); if (q < .95) { const p = unface(c[0], (i + .1 + hash(c[0], i, j, 22) * .8) / k, (j + .1 + hash(c[0], i, j, 23) * .8) / k), o = at(p), w = plant(p, o, q); if (w) t = { k: w, d: p, h: o.h, a: hash(c[0], i, j, 24), s: .75 + hash(c[0], i, j, 25) * .6 }; } pc.set(key, t); }
    if (t && dist(d, t.d) < r) out.push(t);
  } return out;
}
export const forgetPlants = () => pc.clear();
