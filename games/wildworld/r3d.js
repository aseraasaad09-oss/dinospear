/* WILD WORLD ZOMBIE V01 — the 3D world (three.js) with paper characters standing in it (billboards),
   the same paper 2.5D way as SOMBIE's mix mode, with its own valley: biomes, a river, places, sky, rain and fire light. */
import * as THREE from 'three';

const D = window.WWZ_DATA, ART = window.WWZ_ART;
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
const lerpC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

export function create(host, S) {
  const W = S.W, q = +(localStorage.getItem('ds_q') || 0);
  const renderer = new THREE.WebGLRenderer({ antialias: q === 0, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q === 0 ? 2 : q === 1 ? 1.5 : 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = q === 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc9e8);
  scene.fog = new THREE.Fog(0x9fc9e8, 30, 85);
  const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 300);
  const hemi = new THREE.HemisphereLight(0xdfeeff, 0x4a3a22, 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d6, 1.8); sun.castShadow = q === 0;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); scene.add(sun); scene.add(sun.target);
  const torch = new THREE.PointLight(0xffb060, 0, 14, 1.7); scene.add(torch);
  const fireLights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8a30, 0, 18, 1.5); scene.add(l); return l; });

  // ---------- ground painted from the biome map ----------
  const N = 512, SZ = W.size, H = W.half;
  const groundC = canvas(N, N, (g) => {
    const img = g.createImageData(N, N), cols = {};
    for (const k in D.BIOMES) cols[k] = [new THREE.Color(D.BIOMES[k].col), new THREE.Color(D.BIOMES[k].col2)];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -H + (i + 0.5) / N * SZ, z = -H + (j + 0.5) / N * SZ, b = W.biome(x, z), c = cols[b];
      const r = ((i * 928371 + j * 12345) % 97) / 97, k = (Math.sin(i * 0.37) + Math.cos(j * 0.41)) * 0.5 + 0.5;
      const cc = c[0].clone().lerp(c[1], k * 0.6 + r * 0.4);
      const o = (j * N + i) * 4; img.data[o] = cc.r * 255; img.data[o + 1] = cc.g * 255; img.data[o + 2] = cc.b * 255; img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const px = (x) => (x + H) / SZ * N;
    // river banks and water
    g.lineCap = 'round';
    [[W.riverW * 2.0, '#6b5a3a'], [W.riverW * 1.2, '#2f5a72'], [W.riverW * 0.6, '#3f7a95']].forEach(([w, col]) => { g.strokeStyle = col; g.lineWidth = w / SZ * N; g.beginPath(); for (let x = -H; x <= H; x += 2) { const z = W.riverZ(x); x === -H ? g.moveTo(px(x), px(z)) : g.lineTo(px(x), px(z)); } g.stroke(); });
    // dirt around places and the camp
    W.places.forEach((P) => { const gr = g.createRadialGradient(px(P.x), px(P.z), 2, px(P.x), px(P.z), P.r / SZ * N * 1.3); gr.addColorStop(0, 'rgba(120,96,64,.85)'); gr.addColorStop(1, 'rgba(120,96,64,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px(P.x), px(P.z), P.r / SZ * N * 1.3, 0, 7); g.fill(); });
    const cg = g.createRadialGradient(px(0), px(0), 1, px(0), px(0), 10 / SZ * N); cg.addColorStop(0, 'rgba(110,88,60,.9)'); cg.addColorStop(1, 'rgba(110,88,60,0)'); g.fillStyle = cg; g.beginPath(); g.arc(px(0), px(0), 10 / SZ * N, 0, 7); g.fill();
  });
  const gt = tex(groundC); gt.anisotropy = 4;
  const detail = tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { const v = 100 + Math.random() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); } }));
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping; detail.repeat.set(60, 60); detail.colorSpace = THREE.NoColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SZ, SZ), new THREE.MeshStandardMaterial({ map: gt, roughness: 1, bumpMap: detail, bumpScale: 0.6 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const outer = new THREE.Mesh(new THREE.RingGeometry(SZ * 0.7, SZ * 2, 32), new THREE.MeshStandardMaterial({ color: 0x4f6a3a, roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.05; scene.add(outer);
  // water surface that shimmers
  const rv = []; const ri = [];
  for (let x = -H, n = 0; x <= H; x += 2, n++) { const z = W.riverZ(x); rv.push(x, 0.06, z - W.riverW / 2, x, 0.06, z + W.riverW / 2); if (n) { const a = (n - 1) * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setIndex(ri); rg.computeVertexNormals();
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x4a90b0, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1 });
  scene.add(new THREE.Mesh(rg, waterMat));

  // ---------- nature (instanced) ----------
  const dummy = new THREE.Object3D();
  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.95, flatShading: true }, o || {}));
  const kinds = {
    forest: { trunk: new THREE.CylinderGeometry(0.18, 0.28, 1.6, 6).translate(0, 0.8, 0), crown: new THREE.ConeGeometry(1.5, 4.2, 7).translate(0, 3.4, 0), tc: 0x5a3e24, cc: 0x2c5a2e },
    grass: { trunk: new THREE.CylinderGeometry(0.2, 0.3, 2.0, 6).translate(0, 1, 0), crown: new THREE.IcosahedronGeometry(1.7, 0).translate(0, 3.1, 0), tc: 0x6a4a2a, cc: 0x4f8a3a },
    desert: { trunk: new THREE.CylinderGeometry(0.28, 0.32, 2.4, 7).translate(0, 1.2, 0), crown: new THREE.CylinderGeometry(0.16, 0.18, 1.1, 6).rotateZ(1.2).translate(0.5, 1.6, 0), tc: 0x5f8a3a, cc: 0x5f8a3a },
    swamp: { trunk: new THREE.CylinderGeometry(0.12, 0.3, 3.2, 5).translate(0, 1.6, 0), crown: new THREE.ConeGeometry(0.9, 1.6, 5).translate(0, 3.5, 0), tc: 0x3f3a2a, cc: 0x4a5a35 },
    hills: { trunk: new THREE.CylinderGeometry(0.16, 0.26, 1.6, 6).translate(0, 0.8, 0), crown: new THREE.ConeGeometry(1.2, 3.2, 6).translate(0, 2.8, 0), tc: 0x5a4632, cc: 0x3a5a3a }
  };
  const treeSets = {};
  for (const k in kinds) {
    const list = W.trees.filter((t) => t.b === k); if (!list.length) continue;
    const K = kinds[k], tm = new THREE.InstancedMesh(K.trunk, M(K.tc), list.length), cm = new THREE.InstancedMesh(K.crown, M(K.cc), list.length);
    tm.castShadow = cm.castShadow = q === 0; tm.receiveShadow = true;
    treeSets[k] = { list, tm, cm }; scene.add(tm, cm);
  }
  function placeTrees() {
    for (const k in treeSets) {
      const T = treeSets[k], col = new THREE.Color();
      T.list.forEach((t, i) => {
        const s = t.s, st = t.stump;
        dummy.position.set(t.x, 0, t.z); dummy.rotation.set(0, t.x * 3.1, 0); dummy.scale.set(s, st ? 0.25 : s, s); dummy.updateMatrix(); T.tm.setMatrixAt(i, dummy.matrix);
        dummy.scale.set(st ? 0 : s, st ? 0 : s * (0.9 + (t.v % 3) * 0.1), st ? 0 : s); dummy.updateMatrix(); T.cm.setMatrixAt(i, dummy.matrix);
        col.set(kinds[k].cc).offsetHSL((t.v - 1) * 0.02, 0, (t.v - 1) * 0.04); T.cm.setColorAt(i, col);
      });
      T.tm.instanceMatrix.needsUpdate = T.cm.instanceMatrix.needsUpdate = true; if (T.cm.instanceColor) T.cm.instanceColor.needsUpdate = true;
    }
  }
  placeTrees();
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), M(0x8c8578), W.rocks.length || 1); rocks.castShadow = q === 0; rocks.receiveShadow = true; scene.add(rocks);
  function placeRocks() { W.rocks.forEach((r, i) => { const s = r.stump ? 0 : r.r * (0.5 + r.hp / 10); dummy.position.set(r.x, s * 0.35, r.z); dummy.rotation.set(r.v, r.x, r.z * 0.3); dummy.scale.set(s, s * 0.7, s); dummy.updateMatrix(); rocks.setMatrixAt(i, dummy.matrix); }); rocks.instanceMatrix.needsUpdate = true; }
  placeRocks();
  const bushGeo = new THREE.IcosahedronGeometry(0.7, 0);
  const bushes = new THREE.InstancedMesh(bushGeo, M(0x3f7a3a), W.bushes.length || 1); scene.add(bushes);
  const berryDots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 5, 4), new THREE.MeshStandardMaterial({ color: 0x5a3aa8, emissive: 0x201040 }), W.bushes.length * 3 || 1); scene.add(berryDots);
  function placeBushes() {
    const col = new THREE.Color(); let bi = 0;
    W.bushes.forEach((b, i) => {
      const full = b.t <= 0, s = full ? 1 : 0.55;
      dummy.position.set(b.x, 0.45 * s, b.z); dummy.rotation.set(0, b.x, 0); dummy.scale.set(s, s * 0.8, s); dummy.updateMatrix(); bushes.setMatrixAt(i, dummy.matrix);
      col.set(b.kind === 'herb' ? 0x6aa84a : b.kind === 'dry' ? 0x9a8a5a : 0x3f7a3a); bushes.setColorAt(i, col);
      for (let k = 0; k < 3; k++) { const on = full && b.kind === 'berry'; dummy.position.set(b.x + Math.cos(k * 2.1) * 0.5, 0.6 + k * 0.1, b.z + Math.sin(k * 2.1) * 0.5); dummy.scale.setScalar(on ? 1 : 0); dummy.updateMatrix(); berryDots.setMatrixAt(bi++, dummy.matrix); }
    });
    bushes.instanceMatrix.needsUpdate = berryDots.instanceMatrix.needsUpdate = true; if (bushes.instanceColor) bushes.instanceColor.needsUpdate = true;
  }
  placeBushes();

  // ---------- places ----------
  const wood = tex(canvas(128, 128, (g, w, h) => { g.fillStyle = '#8a6440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7a5636' : '#946c46'; g.fillRect(0, i * 16, w, 15); } g.strokeStyle = 'rgba(40,24,10,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); const y = Math.random() * h; g.moveTo(Math.random() * w, y); g.lineTo(Math.random() * w, y + Math.random() * 2); g.stroke(); } }));
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  const fade = [];
  function solid(m) { m.castShadow = q === 0; m.receiveShadow = true; return m; }
  const houseCols = [0xd8c8a8, 0xa8402e, 0x9a7a52, 0xe0d8c8, 0x7a6a52];
  W.boxes.forEach((b) => {
    const g = new THREE.Group(); g.position.set(b.x, 0, b.z);
    if (b.kind === 'house' || b.kind === 'barn' || b.kind === 'hut' || b.kind === 'shop') {
      const wm = b.kind === 'hut' ? new THREE.MeshStandardMaterial({ map: wood, roughness: 1 }) : M(houseCols[b.v], { flatShading: false });
      const body = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h * 0.7, b.d), wm)); body.position.y = b.h * 0.35; g.add(body);
      const roofH = b.h * 0.35, roof = solid(new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(b.w, b.d) / 2 * 1.05, roofH, 4), M(b.kind === 'barn' ? 0x5a2a1e : b.kind === 'shop' ? 0x3a4a5a : 0x6a3a2a)));
      roof.rotation.y = Math.PI / 4; roof.scale.set(b.w / Math.hypot(b.w, b.d) * 1.42, 1, b.d / Math.hypot(b.w, b.d) * 1.42); roof.position.y = b.h * 0.7 + roofH / 2; g.add(roof);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1, 1.8, 0.05), M(0x3a2414)); door.position.set(0, 0.9, b.d / 2 + 0.03); g.add(door);
      const win = M(0x2a3a4a, { emissive: 0x000000 }); [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.05), win); w.position.set(s * b.w * 0.3, b.h * 0.42, b.d / 2 + 0.03); g.add(w); });
      if (b.kind === 'shop') { const sign = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.7, 0.6, 0.1), M(0xe0b030, { emissive: 0x302000 })); sign.position.set(0, b.h * 0.62, b.d / 2 + 0.1); g.add(sign); }
      fade.push({ g, b, r: Math.max(b.w, b.d) / 2 + 1 });
    } else if (b.kind === 'tower') {
      const leg = M(0x5a4030);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, b.h * 0.75, 5), leg)); l.position.set(sx * b.w * 0.4, b.h * 0.375, sz * b.d * 0.4); g.add(l); });
      const cab = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.6, 1.8, b.d + 0.6), new THREE.MeshStandardMaterial({ map: wood }))); cab.position.y = b.h * 0.75 + 0.9; g.add(cab);
      const rf = solid(new THREE.Mesh(new THREE.ConeGeometry(b.w * 0.95, 1.4, 4), M(0x4a2a1e))); rf.rotation.y = Math.PI / 4; rf.position.y = b.h * 0.75 + 2.5; g.add(rf);
      fade.push({ g, b, r: 3 });
    } else if (b.kind === 'tent') {
      const t = solid(new THREE.Mesh(new THREE.ConeGeometry(b.r + 0.3, b.h, 6), M([0xd8b060, 0xb05a3a, 0x6a8ab0, 0xd8d0b8][b.v % 4]))); t.position.y = b.h / 2; g.add(t);
    } else if (b.kind === 'canopy') {
      const top = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.3, b.d), M(0xd04a3a))); top.position.y = b.h; g.add(top);
      const pump = solid(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.4), M(0xe8e0d0))); pump.position.y = 0.7; g.add(pump);
    } else if (b.kind === 'post') {
      const p = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4, 6), M(0xc8c8c8))); p.position.y = 2; g.add(p);
    } else if (b.kind === 'car') {
      const body = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.8, b.d), M([0x8a2a2a, 0x2a4a8a, 0x6a6a5a][b.v]))); body.position.y = 0.7; g.add(body);
      const top = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.55, 0.6, b.d * 0.9), M(0x2a3038))); top.position.set(-0.2, 1.4, 0); g.add(top);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 10), M(0x151515)); w.rotation.x = Math.PI / 2; w.position.set(sx * b.w * 0.33, 0.35, sz * b.d * 0.5); g.add(w); });
    } else if (b.kind === 'cart') {
      const c = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.7, b.d), new THREE.MeshStandardMaterial({ map: wood }))); c.position.y = 0.8; g.add(c);
      [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 10), M(0x4a3020)); w.rotation.x = Math.PI / 2; w.position.set(0, 0.55, s * b.d * 0.55); g.add(w); });
    } else if (b.kind === 'fence') {
      const f = solid(new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ map: wood }))); f.position.y = b.h / 2; g.add(f);
    }
    scene.add(g);
  });
  fade.forEach((f) => f.g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; } }));
  // loot spots
  const contMeshes = W.conts.map((c) => {
    let m;
    if (c.kind === 'crate') m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), new THREE.MeshStandardMaterial({ map: wood }));
    else if (c.kind === 'cabinet') m = new THREE.Mesh(new THREE.BoxGeometry(1, 1.4, 0.6), M(0x6a7078));
    else if (c.kind === 'sack') m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6).scale(1, 0.8, 1), M(0xb8a070));
    else m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.6), M(0x2a2a2a));
    m.position.set(c.x, c.kind === 'cabinet' ? 0.7 : 0.4, c.z); solid(m); scene.add(m);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 24), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.0, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(c.x, 0.05, c.z); scene.add(glow);
    return { m, glow, c };
  });

  // ---------- camp pieces ----------
  const buildMeshes = new Map();
  const spikeGeo = new THREE.ConeGeometry(0.12, 0.7, 5);
  function makeBuild(b) {
    const g = new THREE.Group(); g.position.set(b.x, 0, b.z);
    const wm = new THREE.MeshStandardMaterial({ map: wood, roughness: 1 });
    if (b.piece === 'wall' || b.piece === 'spike') {
      for (let i = 0; i < 5; i++) { const l = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, b.piece === 'wall' ? 2 : 1.3, 6), wm)); l.position.set(-0.8 + i * 0.4, b.piece === 'wall' ? 1 : 0.65, 0); g.add(l); const l2 = l.clone(); l2.position.set(0, l.position.y, -0.8 + i * 0.4); g.add(l2); }
      if (b.piece === 'spike') for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(spikeGeo, M(0xd8c8a0)); const a = i / 8 * 6.28; s.position.set(Math.cos(a) * 0.9, 0.7, Math.sin(a) * 0.9); s.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); g.add(s); }
    } else if (b.piece === 'gate') {
      [-0.9, 0.9].forEach((x) => { const p = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.4, 6), wm)); p.position.set(x, 1.2, 0); g.add(p); });
      const d = solid(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.15), wm)); d.position.y = 0.95; g.add(d);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.2), M(0x3a3a3a)); bar.position.y = 1.3; g.add(bar);
    } else if (b.piece === 'fire') {
      for (let i = 0; i < 8; i++) { const s = solid(new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M(0x7a7a7a))); const a = i / 8 * 6.28; s.position.set(Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6); g.add(s); }
      for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 5), M(0x4a2a14)); l.rotation.set(1.3, i * 2.1, 0); l.position.y = 0.2; g.add(l); }
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 7), new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0.9 })); fl.position.y = 0.6; g.add(fl); g.userData.flame = fl;
      const fl2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), new THREE.MeshBasicMaterial({ color: 0xfff080 })); fl2.position.y = 0.45; g.add(fl2); g.userData.flame2 = fl2;
      const lr = new THREE.Mesh(new THREE.RingGeometry(D.PIECES.fire.light - 0.15, D.PIECES.fire.light, 48), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.18, depthWrite: false }));
      lr.rotation.x = -Math.PI / 2; lr.position.y = 0.04; g.add(lr); g.userData.ring = lr;
    } else if (b.piece === 'chest') {
      const c = solid(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.8), wm)); c.position.y = 0.4; g.add(c);
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 0.85), M(0x3a3a3a)); band.position.y = 0.6; g.add(band);
    } else if (b.piece === 'barrel') {
      const c = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 1.2, 12, 1, true), wm)); c.position.y = 0.6; g.add(c);
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), M(0x3f8ab0, { flatShading: false, roughness: 0.2 })); w.rotation.x = -Math.PI / 2; g.add(w); g.userData.water = w;
    }
    scene.add(g); return g;
  }

  // ---------- characters (paper billboards) ----------
  const texCache = {};
  function ftex(id, f) { const k = id + ':' + f; return texCache[k] || (texCache[k] = tex(ART.frame(id, f))); }
  const ents = new Map();
  const blobGeo = new THREE.CircleGeometry(1, 16), blobMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.3, depthWrite: false });
  function heightOf(id) { if (D.ZOMB[id]) return D.ZOMB[id].h; if (D.ANIM[id]) return D.ANIM[id].h * 1.3; return id === 'karam' ? 1.9 : 1.8; }
  function makeEnt(id, kind) {
    const g = new THREE.Group();
    const blob = new THREE.Mesh(blobGeo, blobMat); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; const r = kind === 'a' && id === 'rabbit' ? 0.3 : id === 'brute' ? 0.8 : 0.5; blob.scale.setScalar(r); g.add(blob);
    const mat = new THREE.SpriteMaterial({ map: ftex(id, 0), transparent: true, alphaTest: 0.08 });
    const sp = new THREE.Sprite(mat); sp.center.set(0.5, 0.02); g.add(sp);
    scene.add(g);
    return { g, sp, id, h: heightOf(id) * 1.25, fl: 1 };
  }
  const hawkSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ftex('hawk', 0), transparent: true })); hawkSp.scale.set(1.6, 2.4, 1); hawkSp.visible = false; scene.add(hawkSp);
  const lureRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0, depthWrite: false })); lureRing.rotation.x = -Math.PI / 2; lureRing.position.y = 0.06; scene.add(lureRing);
  const noiseRing = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false })); noiseRing.rotation.x = -Math.PI / 2; noiseRing.position.y = 0.05; scene.add(noiseRing);
  const dropGeo = new THREE.SphereGeometry(0.3, 8, 6).scale(1, 0.7, 1), dropMat = M(0x8a6a3a);
  const dropMeshes = new Map();
  const arrowGeo = new THREE.BoxGeometry(0.05, 0.05, 0.8), arrowMat = M(0xe0d0a0); const arrowMs = [];
  const ghost = new THREE.Mesh(new THREE.BoxGeometry(2, 1.2, 2), new THREE.MeshBasicMaterial({ color: 0x40ff80, transparent: true, opacity: 0.35, depthWrite: false })); ghost.visible = false; scene.add(ghost);
  // rain
  const RN = q === 2 ? 500 : 1400, rainPos = new Float32Array(RN * 6);
  for (let i = 0; i < RN; i++) { const x = (Math.random() - 0.5) * 50, y = Math.random() * 20, z = (Math.random() - 0.5) * 50; rainPos.set([x, y, z, x + 0.1, y - 0.7, z], i * 6); }
  const rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0x9fe08a, transparent: true, opacity: 0.45 })); rain.visible = false; scene.add(rain);
  // stars + moon
  const sg = new THREE.BufferGeometry(), spp = []; for (let i = 0; i < 500; i++) { const a = Math.random() * 6.28, e = 0.2 + Math.random() * 1.2, r = 200; spp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(spp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, fog: false, transparent: true, opacity: 0 })); scene.add(stars);
  // particles
  const parts = []; const partGeo = new THREE.PlaneGeometry(0.18, 0.18);
  function burst(x, z, col, n, up) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(partGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x, 0.9 + Math.random() * 0.6, z); scene.add(m); parts.push({ m, vx: (Math.random() - 0.5) * 4, vy: (up || 2) + Math.random() * 2, vz: (Math.random() - 0.5) * 4, t: 0.6 + Math.random() * 0.4 }); } }
  const rings = [];
  function ring(x, z, col, r1, life) { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 36), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.08, z); scene.add(m); rings.push({ m, r1, life, t: 0 }); }
  const gasMs = [];

  const camPos = new THREE.Vector3(0, 14, 14), camLook = new THREE.Vector3(), tmp = new THREE.Vector3();
  let Wd = 1, Ht = 1, natT = 0;
  function resize() { Wd = host.clientWidth || innerWidth; Ht = host.clientHeight || innerHeight; renderer.setSize(Wd, Ht, false); cam.aspect = Wd / Ht; cam.updateProjectionMatrix(); }
  resize();

  function draw(S, dt, events) {
    const t = performance.now() / 1000, p = S.p;
    // ---- sky ----
    const tod = S.tod, sunA = (tod - 0.25) * Math.PI * 2; // 0.25 sunrise .. 0.75 sunset
    const dayK = Math.max(0, Math.min(1, Math.sin(sunA) * 2.2 + 0.25)), duskK = Math.max(0, 1 - Math.abs(Math.sin(sunA)) * 3) * (Math.sin(sunA) > -0.3 ? 1 : 0);
    let sky = lerpC(0x0a1028, 0x9fc9e8, dayK).lerp(new THREE.Color(0xe8905a), duskK * 0.5);
    const rk = S.rain > 0 ? Math.min(1, S.rain / 5) : 0; if (rk) sky.lerp(new THREE.Color(0x5a7a4a), 0.45 * rk);
    scene.background.copy(sky); scene.fog.color.copy(sky);
    scene.fog.near = 26 - rk * 8; scene.fog.far = (dayK > 0.3 ? 90 : 55) - rk * 20;
    hemi.intensity = 0.35 + dayK * 0.75; hemi.color.copy(lerpC(0x5a6aa8, 0xdfeeff, dayK));
    sun.intensity = 0.25 + dayK * 1.6; sun.color.copy(lerpC(0x9fb0ff, 0xfff2d6, dayK).lerp(new THREE.Color(0xffa060), duskK * 0.6));
    const sx = Math.cos(sunA) * 40, sy = Math.max(12, Math.abs(Math.sin(sunA)) * 50);
    sun.position.set(p.x + sx, sy, p.z + 18); sun.target.position.set(p.x, 0, p.z); sun.target.updateMatrixWorld();
    stars.material.opacity = Math.max(0, 1 - dayK * 1.6); stars.position.set(p.x, 0, p.z);
    renderer.toneMappingExposure = 0.9 + dayK * 0.3;
    // hand light
    const hd = S.p.hand >= 0 && S.p.inv[S.p.hand];
    const hasTorch = hd && D.ITEMS[hd.id].light;
    torch.intensity = hasTorch ? 28 + Math.sin(t * 13) * 3 : (1 - dayK) * 6; torch.distance = hasTorch ? 16 : 7;
    torch.position.set(p.x, 2.2, p.z);
    // ---- nature updates (stumps, picked bushes) ----
    natT -= dt; if (natT <= 0) { natT = 0.5; placeTrees(); placeRocks(); placeBushes(); }
    // ---- fade buildings between camera and you ----
    fade.forEach((f) => { const dz = f.b.z - p.z, dx = Math.abs(f.b.x - p.x); const hide = dz > -0.5 && dz < 9 && dx < f.r; const to = hide ? 0.3 : 1; f.a = f.a == null ? 1 : f.a; if (Math.abs(f.a - to) < 0.01) return; f.a += (to - f.a) * Math.min(1, dt * 8); f.g.traverse((m) => { if (m.isMesh) { m.material.opacity = f.a; m.material.depthWrite = f.a > 0.9; } }); });
    // ---- loot glow (the hawk shows everything nearby) ----
    const reveal = S.hawk.t > 0;
    contMeshes.forEach((cm) => { const c = cm.c, d = Math.hypot(c.x - p.x, c.z - p.z), live = !c.done || (c.items && c.items.length); cm.glow.material.opacity = live && (d < 4 || (reveal && d < 45)) ? 0.55 + Math.sin(t * 4) * 0.25 : 0; cm.m.material.emissive && cm.m.material.emissive.setHex(live && reveal && d < 45 ? 0x3a2a00 : 0); });
    // ---- camp pieces ----
    const seenB = new Set(); let fi = 0;
    const fires = S.builds.filter((b) => b.piece === 'fire' && b.fuel > 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
    S.builds.forEach((b) => {
      seenB.add(b.id); let g = buildMeshes.get(b.id); if (!g) { g = makeBuild(b); buildMeshes.set(b.id, g); }
      if (b.piece === 'fire') { const on = b.fuel > 0, k = on ? Math.min(1, b.fuel / 60) * 0.5 + 0.5 : 0; g.userData.flame.visible = g.userData.flame2.visible = on; g.userData.flame.scale.set(k, k * (1 + Math.sin(t * 11 + b.x) * 0.15), k); g.userData.ring.visible = on; g.userData.ring.material.opacity = 0.12 + Math.sin(t * 3) * 0.05; }
      if (b.piece === 'barrel') g.userData.water.position.y = 0.1 + Math.min(5, b.water || 0) / 5 * 1.0;
      if (b.max && b.hp < b.max) g.rotation.z = Math.sin(t * 30) * (b.hp < b.max * 0.3 ? 0.02 : 0);
    });
    buildMeshes.forEach((g, id) => { if (!seenB.has(id)) { scene.remove(g); buildMeshes.delete(id); } });
    fireLights.forEach((l, i) => { const f = fires[i]; if (f) { l.position.set(f.x, 1.6, f.z); l.intensity = (30 + Math.sin(t * 9 + i) * 5) * (0.4 + (1 - dayK) * 0.9); } else l.intensity = 0; });
    // ---- drops ----
    const seenD = new Set();
    S.drops.forEach((d) => { if (!d.items.length) return; seenD.add(d.id); let m = dropMeshes.get(d.id); if (!m) { m = new THREE.Mesh(dropGeo, dropMat); m.position.set(d.x, 0.22, d.z); scene.add(m); dropMeshes.set(d.id, m); } m.rotation.y = t; });
    dropMeshes.forEach((m, id) => { if (!seenD.has(id)) { scene.remove(m); dropMeshes.delete(id); } });
    S.drops = S.drops.filter((d) => d.items.length);
    // ---- arrows ----
    while (arrowMs.length < S.arrows.length) { const m = new THREE.Mesh(arrowGeo, arrowMat); scene.add(m); arrowMs.push(m); }
    arrowMs.forEach((m, i) => { const a = S.arrows[i]; m.visible = !!a; if (a) { m.position.set(a.x, 1.2, a.z); m.rotation.y = Math.atan2(a.vx, a.vz); } });
    // ---- characters ----
    const seen = new Set();
    const list = [['p', S.hero, p, 'p']].concat(S.zs.map((o) => ['z' + o.uid, o.type, o, 'z']), S.an.map((o) => ['a' + o.uid, o.type, o, 'a']));
    list.forEach(([key, id, o, kind]) => {
      seen.add(key); let e = ents.get(key); if (!e) { e = makeEnt(id, kind); ents.set(key, e); }
      e.g.position.set(o.x, 0, o.z);
      const walking = kind === 'p' ? o.moving : o.anim === 'walk', atk = kind === 'p' ? o.act > 0 : o.anim === 'attack';
      const f = atk ? 4 : walking ? Math.floor(t * (kind === 'p' && o.run ? 12 : 8) + (o.x + o.z) * 0.3) % 4 : 0;
      const map = ftex(id, kind === 'a' ? f % 4 : f); if (e.sp.material.map !== map) { e.sp.material.map = map; e.sp.material.needsUpdate = true; }
      const hh = e.h, wd = hh * ART.W / ART.H;
      const want = Math.sin(o.face) < -0.15 ? -1 : Math.sin(o.face) > 0.15 ? 1 : Math.sign(e.fl || 1);
      e.fl += (want - e.fl) * Math.min(1, dt * 12); const fk = Math.sign(e.fl || 1) * Math.max(0.08, Math.abs(e.fl));
      e.sp.scale.set(wd * fk, hh, 1);
      const down = o.down > 0 || (kind === 'z' && o.anim === 'down');
      e.sp.material.rotation = down ? 1.35 * Math.sign(fk) : 0; e.sp.center.set(0.5, down ? 0.4 : 0.02);
      e.sp.position.y = down ? 0.25 : walking ? Math.abs(Math.sin(t * 9 + o.x)) * 0.1 : 0;
      const hurt = o.hurt > 0; e.sp.material.color.setHex(hurt ? 0xff7070 : 0xffffff);
    });
    ents.forEach((e, k) => { if (!seen.has(k)) { scene.remove(e.g); ents.delete(k); } });
    // hawk circles above you while it scouts
    hawkSp.visible = S.hawk.t > 0;
    if (hawkSp.visible) { const a = t * 1.6; hawkSp.position.set(p.x + Math.cos(a) * 6, 8 + Math.sin(t * 2) * 0.5, p.z + Math.sin(a) * 6); hawkSp.material.map = ftex('hawk', Math.floor(t * 10) % 4); }
    lureRing.material.opacity = S.hawk.t > 8 ? 0.7 : 0; if (S.hawk.t > 8) { lureRing.position.set(S.hawk.lx, 0.06, S.hawk.lz); lureRing.scale.setScalar(3 + Math.sin(t * 6)); }
    // noise ring
    noiseRing.position.set(p.x, 0.05, p.z); const nr = Math.max(0.5, p.noise); noiseRing.scale.setScalar(noiseRing.scale.x + (nr - noiseRing.scale.x) * Math.min(1, dt * 6)); noiseRing.material.opacity = p.noise > 1 ? 0.35 : 0.1;
    // build ghost
    const gh = S.ghost; ghost.visible = !!gh; if (gh) { ghost.position.set(gh.x, 0.6, gh.z); ghost.material.color.setHex(gh.ok ? 0x40ff80 : 0xff4040); }
    // rain follows you
    rain.visible = S.rain > 0; if (rain.visible) { rain.position.set(p.x, 0, p.z); const arr = rainG.attributes.position.array; for (let i = 0; i < RN; i++) { const o = i * 6; arr[o + 1] -= dt * 22; arr[o + 4] -= dt * 22; if (arr[o + 4] < 0) { arr[o + 1] += 20; arr[o + 4] += 20; } } rainG.attributes.position.needsUpdate = true; }
    // ---- effects ----
    (events || []).forEach((ev) => {
      if (ev[0] !== 'fx') return; const [, k, x, z] = ev;
      if (k === 'blood') burst(x, z, 0x6aa83a, 5);
      else if (k === 'die') { burst(x, z, D.ANIM[ev[4]] ? 0xa02020 : 0x5a8a2a, 12); ring(x, z, 0x9fe07a, 2.5, 0.5); }
      else if (k === 'chop') burst(x, z, 0x9a6a3a, 6);
      else if (k === 'rock') burst(x, z, 0xa8a090, 6);
      else if (k === 'hurt') burst(x, z, 0xd02a2a, 6);
      else if (k === 'call') ring(x, z, 0xe2e86a, 12, 0.9);
      else if (k === 'shove') ring(x, z, 0xffffff, 1.6, 0.3);
      else if (k === 'thud' || k === 'break') burst(x, z, 0x8a6440, k === 'break' ? 18 : 4);
      else if (k === 'gas') { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x9fe050, transparent: true, opacity: 0.35, depthWrite: false })); m.position.set(x, 0.8, z); scene.add(m); gasMs.push({ m, t: 6 }); }
    });
    for (let i = parts.length - 1; i >= 0; i--) { const pa = parts[i]; pa.t -= dt; pa.vy -= dt * 9; pa.m.position.x += pa.vx * dt; pa.m.position.y = Math.max(0.05, pa.m.position.y + pa.vy * dt); pa.m.position.z += pa.vz * dt; pa.m.quaternion.copy(cam.quaternion); pa.m.material.opacity = Math.min(1, pa.t * 2); if (pa.t <= 0) { scene.remove(pa.m); parts.splice(i, 1); } }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; const k = r.t / r.life; r.m.scale.setScalar(0.3 + r.r1 * k); r.m.material.opacity = 0.9 * (1 - k); if (k >= 1) { scene.remove(r.m); rings.splice(i, 1); } }
    for (let i = gasMs.length - 1; i >= 0; i--) { const gm = gasMs[i]; gm.t -= dt; gm.m.scale.setScalar(Math.min(2.6, 0.5 + (6 - gm.t) * 1.5)); gm.m.material.opacity = Math.min(0.35, gm.t * 0.1); if (gm.t <= 0) { scene.remove(gm.m); gasMs.splice(i, 1); } }
    waterMat.color.setHSL(0.55, 0.45, 0.4 + Math.sin(t * 0.8) * 0.03);
    // ---- camera ----
    const portrait = Ht > Wd, zoom = S.zoom || 1;
    const up = (portrait ? 13 : 9.5) * zoom, back = (portrait ? 12 : 11) * zoom;
    tmp.set(p.x, up, p.z + back); camPos.lerp(tmp, Math.min(1, dt * 5));
    camLook.lerp(tmp.set(p.x, 1, p.z - (portrait ? 2.5 : 1)), Math.min(1, dt * 6));
    if (S.shake > 0) { camPos.x += (Math.random() - 0.5) * S.shake; camPos.y += (Math.random() - 0.5) * S.shake; }
    cam.position.copy(camPos); cam.lookAt(camLook);
    renderer.render(scene, cam);
  }
  function project(x, y, z) { tmp.set(x, y, z).project(cam); return { x: (tmp.x + 1) / 2 * Wd, y: (1 - tmp.y) / 2 * Ht, on: tmp.z < 1 && tmp.z > -1 }; }
  function destroy() { renderer.dispose(); renderer.domElement.remove(); }
  return { draw, resize, project, destroy, groundC, heightOf };
}
