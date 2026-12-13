// EARTH V01 (13/12, V2.13): the globe is the real Earth.
// The land shapes are the real coastlines (Natural Earth 1:110m, public domain, from the world-atlas package),
// painted onto a 2048×1024 map with simple biomes: ice near the poles, deserts, jungles, grassland, high mountains.
// Gives back the map texture, a bump map, and isLand(lat, lon) for taps and for placing cities on land.
const W = 2048, H = 1024;   // painted in small steps so the page never freezes
const SRC = {
  land: 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json',
  topo: 'https://cdn.jsdelivr.net/npm/topojson-client@3/+esm',
  geo: 'https://cdn.jsdelivr.net/npm/d3-geo@3/+esm'
};
// rough boxes [lat0, lat1, lon0, lon1] — only used to colour the land
const DESERT = [[15, 33, -17, 35], [12, 32, 35, 60], [36, 46, 52, 68], [38, 46, 75, 112], [-32, -19, 117, 142], [27, 37, -118, -103], [-28, -18, 14, 25], [-26, -16, -72, -66]];
const MOUNT = [[27, 40, 70, 102], [32, 50, -122, -106], [-40, 5, -78, -66], [42, 48, 5, 16], [37, 43, 40, 50]];
const JUNGLE = [[-15, 6, -75, -45], [-6, 8, 9, 30], [-8, 22, 95, 125], [5, 20, 72, 90]];
// how deep inside one of the boxes a point is: 0 outside → 1 when 5° in (soft edges, no rectangles)
const inBox = (b, la, lo) => { let w = 0; for (const [a, z, x, y] of b) { const d = Math.min(la - a, z - la, (lo - x) * .8, (y - lo) * .8); if (d > 0) w = Math.max(w, Math.min(1, d / 5)); } return w; };
const hash = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {   // smooth value noise for natural colour variation
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
const COL = { grass: [92, 168, 72], plain: [138, 176, 86], jungle: [34, 118, 52], desert: [222, 190, 120], mount: [140, 122, 104], ice: [236, 244, 250], tundra: [150, 160, 140] };

let mask = null;
export function isLand(lat, lon) {
  if (!mask) return false;
  const x = Math.max(0, Math.min(W - 1, Math.floor((lon + 180) / 360 * W))), y = Math.max(0, Math.min(H - 1, Math.floor((90 - lat) / 180 * H)));
  return mask[y * W + x] > 127;
}
// the nearest land point to (lat, lon), searching outwards in rings
export function snapLand(lat, lon, maxDeg = 14) {
  if (!mask || isLand(lat, lon)) return [lat, lon];
  for (let r = 1; r <= maxDeg; r += 1) for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, la = lat + Math.sin(a) * r, lo = lon + Math.cos(a) * r * 1.3;
    if (isLand(la, lo)) return [la, lo];
  }
  return [lat, lon];
}
const CACHE = 'ds-earth-v2';
async function fromCache(THREE) {
  if (!('caches' in window)) return null;
  const c = await caches.open(CACHE), parts = await Promise.all(['map', 'bump', 'mask'].map(k => c.match('/ds-earth/' + k + '.png')));
  if (parts.some(p => !p)) return null;
  const imgs = await Promise.all(parts.map(p => p.blob().then(b => createImageBitmap(b, { imageOrientation: 'flipY' }))));
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mc = m.getContext('2d', { willReadFrequently: true }); mc.drawImage(imgs[2], 0, 0);
  const md = mc.getImageData(0, 0, W, H).data; mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = md[((H - 1 - y) * W + x) * 4];
  const map = new THREE.Texture(imgs[0]); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.flipY = false; map.needsUpdate = true;
  const bumpMap = new THREE.Texture(imgs[1]); bumpMap.flipY = false; bumpMap.needsUpdate = true;
  return { map, bumpMap };
}
async function toCache(canvases) {
  try { if (!('caches' in window)) return; const c = await caches.open(CACHE);
    for (const [k, cv] of Object.entries(canvases)) { const b = await new Promise(r => cv.toBlob(r, 'image/png')); await c.put('/ds-earth/' + k + '.png', new Response(b, { headers: { 'Content-Type': 'image/png' } })); }
  } catch (e) {}
}
export async function buildEarth(THREE) {
  try { const hit = await fromCache(THREE); if (hit) return hit; } catch (e) {}
  const [topo, geo, land] = await Promise.all([import(SRC.topo), import(SRC.geo), fetch(SRC.land).then(r => { if (!r.ok) throw new Error('land'); return r.json(); })]);
  const shape = topo.feature(land, land.objects.land);
  // 1) land mask
  const m = document.createElement('canvas'); m.width = W; m.height = H; const mc = m.getContext('2d', { willReadFrequently: true });
  const proj = geo.geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  mc.fillStyle = '#000'; mc.fillRect(0, 0, W, H); mc.fillStyle = '#fff';
  mc.beginPath(); geo.geoPath(proj, mc)(shape); mc.fill();
  const md = mc.getImageData(0, 0, W, H).data; mask = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) mask[i] = md[i * 4];
  // 2) a soft coast glow (blurred mask) for shallow water
  const g = document.createElement('canvas'); g.width = W / 4; g.height = H / 4; const gc = g.getContext('2d', { willReadFrequently: true });
  gc.filter = 'blur(3px)'; gc.drawImage(m, 0, 0, W / 4, H / 4); const gd = gc.getImageData(0, 0, W / 4, H / 4).data;
  // 3) colour
  const c = document.createElement('canvas'); c.width = W; c.height = H; const cc = c.getContext('2d');
  const img = cc.createImageData(W, H), d = img.data;
  const bump = document.createElement('canvas'); bump.width = W; bump.height = H; const bc = bump.getContext('2d'); const bi = bc.createImageData(W, H), bd = bi.data;
  for (let y = 0; y < H; y++) {
    if ((y & 15) === 0) await new Promise(r => setTimeout(r));   // let the page breathe while painting
    const lat = 90 - (y + .5) / H * 180;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, o = i * 4, lon = (x + .5) / W * 360 - 180, n = noise(x / 22, y / 22) * .65 + hash(x >> 2, y >> 2) * .35;
      let col, h = 0;
      if (mask[i] > 127) {
        const al = Math.abs(lat);
        // start from grass/plains, then blend the other biomes in by how strongly each applies here
        col = mix(COL.grass, COL.plain, n); h = 45 + n * 30;
        const jg = Math.max(inBox(JUNGLE, lat, lon), Math.max(0, 1 - al / 10)) * (.6 + n * .4); col = mix(col, COL.jungle, jg);
        const tn = Math.max(0, Math.min(1, (al - 52) / 8)); col = mix(col, COL.tundra, tn);
        const ds = Math.min(1, inBox(DESERT, lat, lon) * 1.7) * (.8 + n * .2); col = mix(col, mix(COL.desert, [198, 160, 96], n), ds); h += ds * 10;
        const mt = inBox(MOUNT, lat, lon) * Math.max(0, Math.min(1, (n - .3) * 2.5)); col = mix(col, mix(COL.mount, COL.ice, Math.max(0, n - .62) * 2.2), mt); h += mt * 150;
        const ic = Math.max(Math.max(0, Math.min(1, (al - 63) / 5)), lat > 59 && lon > -55 && lon < -20 ? 1 : 0); col = mix(col, COL.ice, ic); h += ic * 30;
        const k = .88 + n * .2; d[o] = col[0] * k; d[o + 1] = col[1] * k; d[o + 2] = col[2] * k;
      } else {
        const gx = Math.min(W / 4 - 1, x >> 2), gy = Math.min(H / 4 - 1, y >> 2), coast = gd[(gy * (W / 4) + gx) * 4] / 255;
        const deep = [10, 52, 104], shallow = [28, 132, 170], ice = Math.abs(lat) > 72 ? .5 : 0;
        col = mix(mix(deep, shallow, Math.min(1, coast * 1.6)), [210, 228, 240], ice);
        const k = .94 + n * .1; d[o] = col[0] * k; d[o + 1] = col[1] * k; d[o + 2] = col[2] * k;
      }
      d[o + 3] = 255; bd[o] = bd[o + 1] = bd[o + 2] = h; bd[o + 3] = 255;
    }
  }
  cc.putImageData(img, 0, 0); bc.putImageData(bi, 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(bump);
  toCache({ map: c, bump, mask: m });
  return { map, bumpMap };
}
