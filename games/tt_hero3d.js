// THE TEXT · hero from drawings V01 (9/12)
// You draw your hero from the FRONT, the SIDE and the BACK. The 3D body is carved from those drawings,
// like a sculptor who looks from each side: a thick line from the front + a thin line from the side = a flat, wide part.
//   buildHero3D(THREE, { front, side, back }, opts) → Group facing +z, feet at y=0, ~2 units tall, userData.anim(dt, speed)
//   front / side / back: an <img> or <canvas> (transparent background). Side = the hero looking to the RIGHT of the picture.
export const HERO_GRID = 48;

function cells(img, N) {
  if (!img || !(img.naturalWidth || img.width)) return null;
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true; g.drawImage(img, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data, on = new Uint8Array(N * N); let n = 0;
  for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 70) { on[i] = 1; n++; }
  return n > 3 ? { on, d } : null;
}

export function buildHero3D(THREE, views, opts) {
  opts = opts || {}; const N = HERO_GRID, H = opts.height || 2.0;
  const F = cells(views.front, N); if (!F) return null;
  const S = cells(views.side, N), B = cells(views.back, N);
  // rows / bounds of the front drawing
  let y0 = N, y1 = -1, x0 = N, x1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (F.on[y * N + x]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const cx = (x0 + x1) / 2;
  let cz = N / 2; if (S) { let a = N, b = -1; for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) if (S.on[y * N + z]) { a = Math.min(a, z); b = Math.max(b, z); } cz = (a + b) / 2; }
  // no side drawing: give every row a round-ish depth from its width
  const rowW = []; for (let y = 0; y < N; y++) { let a = N, b = -1; for (let x = 0; x < N; x++) if (F.on[y * N + x]) { a = Math.min(a, x); b = Math.max(b, x); } rowW[y] = b >= a ? b - a + 1 : 0; }
  const side = (z, y) => S ? S.on[y * N + z] : Math.abs(z - cz) <= Math.max(1.5, Math.min(8, rowW[y] * 0.3));
  const vox = new Uint8Array(N * N * N), id = (x, y, z) => (z * N + y) * N + x;
  for (let y = y0; y <= y1; y++) for (let x = 0; x < N; x++) if (F.on[y * N + x]) for (let z = 0; z < N; z++) if (side(z, y)) vox[id(x, y, z)] = 1;
  // legs: if the bottom of the front drawing has a gap in the middle, the part under the hip becomes two legs that swing
  const hip = Math.round(y0 + (y1 - y0) * 0.62); let gap = 0; for (let y = y1 - 2; y <= y1; y++) { const cxi = Math.round(cx); if (y >= 0 && !F.on[y * N + cxi] && !F.on[y * N + Math.floor(cx)]) gap++; }
  const legs = gap >= 2 && opts.legs !== false;
  const part = (x, y) => !legs || y < hip ? 0 : x < cx ? 1 : 2;
  const vs = H / Math.max(1, y1 - y0 + 1);
  const col = (V, i, fb) => V && V.on[i] ? [V.d[i * 4] / 255, V.d[i * 4 + 1] / 255, V.d[i * 4 + 2] / 255] : fb;
  const avg = (() => { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < N * N; i++) if (F.on[i]) { r += F.d[i * 4]; g += F.d[i * 4 + 1]; b += F.d[i * 4 + 2]; n++; } return [r / n / 255, g / n / 255, b / n / 255]; })();
  const buf = [0, 1, 2].map(() => ({ p: [], c: [], i: [] }));
  const DIRS = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 1, 0]];   // grid y goes DOWN (picture rows)
  const tmpC = new THREE.Color();
  for (let z = 0; z < N; z++) for (let y = y0; y <= y1; y++) for (let x = 0; x < N; x++) {
    if (!vox[id(x, y, z)]) continue; const pt = part(x, y);
    for (let k = 0; k < 6; k++) {
      const [dx, dy, dz] = DIRS[k], nx = x + dx, ny = y + dy, nz = z + dz;
      const nb = nx >= 0 && ny >= 0 && nz >= 0 && nx < N && ny < N && nz < N && vox[id(nx, ny, nz)] && part(nx, ny) === pt;
      if (nb) continue;
      const fi = y * N + x, front = col(F, fi, avg);
      let c = k === 0 || k >= 4 ? front : k === 1 ? col(B, y * N + (N - 1 - x), front) : col(S, y * N + z, front);
      if (k >= 4) c = c.map(v => v * (k === 5 ? 0.78 : 1.0));
      tmpC.setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
      // quad corners in world units (z of the grid: bigger = more to the front)
      const W = (gx, gy, gz) => [(gx - cx - 0.5) * vs, (y1 + 1 - gy) * vs, (gz - cz - 0.5) * vs];
      let q;
      if (k === 0) q = [W(x, y + 1, z + 1), W(x + 1, y + 1, z + 1), W(x + 1, y, z + 1), W(x, y, z + 1)];
      else if (k === 1) q = [W(x + 1, y + 1, z), W(x, y + 1, z), W(x, y, z), W(x + 1, y, z)];
      else if (k === 2) q = [W(x + 1, y + 1, z + 1), W(x + 1, y + 1, z), W(x + 1, y, z), W(x + 1, y, z + 1)];
      else if (k === 3) q = [W(x, y + 1, z), W(x, y + 1, z + 1), W(x, y, z + 1), W(x, y, z)];
      else if (k === 4) q = [W(x, y, z + 1), W(x + 1, y, z + 1), W(x + 1, y, z), W(x, y, z)];
      else q = [W(x, y + 1, z), W(x + 1, y + 1, z), W(x + 1, y + 1, z + 1), W(x, y + 1, z + 1)];
      const b = buf[pt], base = b.p.length / 3;
      q.forEach(v => { b.p.push(v[0], v[1], v[2]); b.c.push(tmpC.r, tmpC.g, tmpC.b); });
      b.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.02, flatShading: true });
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const hipY = (y1 + 1 - hip) * vs;
  const pieces = buf.map((b, k) => {
    if (!b.i.length) return null;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); geo.setIndex(b.i); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true;
    if (!k) { body.add(m); return m; }
    const p = new THREE.Group(); p.position.y = hipY; m.position.y = -hipY; p.add(m); g.add(p); return p;
  });
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false })); sh.name = 'shadow'; sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);
  const head = new THREE.Group(); head.name = 'Head'; head.position.y = H * 0.92; g.add(head);   // hats sit here
  const L = pieces[1], R = pieces[2]; let t = 0, lastY = null, land = 0, wasAir = false;
  g.userData.anim = (dt, speed) => {
    t += dt * (3 + speed * 2.5);
    const y = g.position.y, vy = lastY == null || dt <= 0 ? 0 : (y - lastY) / dt; lastY = y;
    const air = Math.abs(vy) > 1.2; if (wasAir && !air) land = 0.18; wasAir = air; land = Math.max(0, land - dt);
    let a = Math.sin(t) * Math.min(1, speed) * 0.6, sy = 1 + Math.abs(Math.sin(t)) * 0.03 * Math.min(1, speed);
    if (air && vy > 0) { a = 0; sy = 1.08; if (L) L.rotation.x = -0.7; if (R) R.rotation.x = -0.5; }       // going up: knees up
    else if (air) { a = 0; sy = 1.02; if (L) L.rotation.x = 0.25; if (R) R.rotation.x = 0.35; }          // falling: legs reach down
    else { if (L) L.rotation.x = a; if (R) R.rotation.x = -a; if (land > 0) sy = 0.86; }                 // walking / landing squash
    body.scale.y += (sy - body.scale.y) * Math.min(1, dt * 14); body.rotation.z = Math.sin(t * 0.5) * 0.03 * Math.min(1, speed);
  };
  g.userData.head = head; g.userData.drawn = true; g.userData.legs = legs;
  return g;
}
