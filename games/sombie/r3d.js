/* SOMBIE V02 — the 3D views (three.js).
   mode '3d'  : every character is its Blender model (models/<id>.glb, R16/R32 rig, idle/walk/attack/hit).
   mode 'mix' : the world is 3D and the characters are flat pictures standing in it (billboards).
   The village is an Egyptian night: mud-brick houses with lit windows, palms, old pillars, a well, lanterns, pyramids far away. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const D = window.SOMBIE_DATA, SPR = window.SOMBIE_SPR, ARENA = window.SombieSim.ARENA;
const loader = new GLTFLoader();
const glbCache = {};
function loadGLB(id) {
  if (!glbCache[id]) glbCache[id] = new Promise((ok) => loader.load('models/' + id + '.glb', ok, undefined, (e) => { console.warn('[sombie] model', id, e); ok(null); }));
  return glbCache[id];
}
function heightOf(id) {
  if (id === 'child') return 1.05;
  const s = D.SAV.find((x) => x.id === id); if (s) return id === 'talos' ? 2.3 : id === 'kitsune' ? 1.1 : 1.85;
  return D.mon(id).h;
}
function texCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function create(host, mode, opts) {
  opts = opts || {};
  const q = +(localStorage.getItem('ds_q') || 0); // 0 high, 1 mid, 2 low
  const renderer = new THREE.WebGLRenderer({ antialias: q === 0, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q === 0 ? 2 : q === 1 ? 1.5 : 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = q === 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.className = 'sb-gl';
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1030);
  scene.fog = new THREE.Fog(0x0c1030, 28, 70);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0x8aa0ff, 0x2a1a10, 0.9));
  const moon = new THREE.DirectionalLight(0xbfd0ff, 1.5); moon.position.set(-12, 24, 8); moon.castShadow = q === 0;
  moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24 }); scene.add(moon);
  const warm = new THREE.PointLight(0xffa040, 30, 18, 1.6); scene.add(warm); // follows the child: a lantern glow around it

  // ---------- village ----------
  const world = new THREE.Group(); scene.add(world);
  const sand = texCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#6b5236'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60 | 0},${110 + Math.random() * 50 | 0},${70 + Math.random() * 30 | 0},${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 2 + Math.random() * 3); }
  });
  sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.repeat.set(10, 10);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 64), new THREE.MeshStandardMaterial({ map: sand, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  const plaza = new THREE.Mesh(new THREE.RingGeometry(0, ARENA, 64), new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 1, transparent: true, opacity: 0.35 }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.01; world.add(plaza);
  // mud-brick wall around the village
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9c7650, roughness: 1 });
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * Math.PI * 2; if (i % 12 === 3) continue; // gaps
    const seg = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.1 + (i % 3) * 0.15, 0.6), wallMat);
    seg.position.set(Math.cos(a) * (ARENA + 0.6), 0.55, Math.sin(a) * (ARENA + 0.6)); seg.rotation.y = -a + Math.PI / 2; seg.castShadow = seg.receiveShadow = true; world.add(seg);
  }
  // pyramids and dunes far away
  const pyrMat = new THREE.MeshStandardMaterial({ color: 0x5c4630, roughness: 1, flatShading: true });
  [[-38, -44, 16], [-18, -55, 22], [10, -50, 12], [44, -30, 9]].forEach(([x, z, s]) => { const p = new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.95, 4), pyrMat); p.position.set(x, s * 0.47, z); p.rotation.y = Math.PI / 4; world.add(p); });
  // moon and stars
  const moonS = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); moonS.position.set(-40, 34, -60); scene.add(moonS);
  const sg = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 600; i++) { const a = Math.random() * 6.28, e = 0.15 + Math.random() * 1.2, r = 90; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, fog: false })));

  const winMat = new THREE.MeshStandardMaterial({ color: 0xffc060, emissive: 0xffa030, emissiveIntensity: 1.6 });
  const houseMats = [0xb08a5e, 0xc79b6a, 0x9e7b55].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  const palmTrunk = new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 1 }), palmLeaf = new THREE.MeshStandardMaterial({ color: 0x2f6b2a, roughness: 0.9, side: THREE.DoubleSide, flatShading: true });
  const leafGeo = new THREE.BoxGeometry(2.6, 0.05, 0.6); leafGeo.translate(1.3, 0, 0);
  const stone = new THREE.MeshStandardMaterial({ color: 0xbfae8c, roughness: 0.95, flatShading: true });
  const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffd080, emissive: 0xff9a20, emissiveIntensity: 2.2 });
  function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
  function buildObs(obs) {
    obs.forEach((o) => {
      const g = new THREE.Group(); g.position.set(o.x, 0, o.z);
      if (o.k === 'house') {
        const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(o.w, 3.2, o.d), houseMats[o.v % 3])); b.position.y = 1.6; g.add(b);
        const roof = shadowed(new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.3, 0.25, o.d + 0.3), houseMats[(o.v + 1) % 3])); roof.position.y = 3.3; g.add(roof);
        for (let i = -1; i <= 1; i += 2) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.05), winMat); w.position.set(i * o.w * 0.25, 2.1, o.d / 2 + 0.03); g.add(w); const w2 = w.clone(); w2.position.z = -o.d / 2 - 0.03; g.add(w2); }
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0x3a2414 })); door.position.set(0, 0.8, o.d / 2 + 0.03); g.add(door);
      } else if (o.k === 'palm') {
        const h = 4.2 + (o.x * 7 % 1.5);
        const t = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, h, 7), palmTrunk)); t.position.y = h / 2; t.rotation.z = 0.06; g.add(t);
        for (let i = 0; i < 8; i++) { // drooping fronds
          const arm = new THREE.Group(); arm.position.y = h; arm.rotation.y = i / 8 * Math.PI * 2 + (o.x % 1);
          const l = shadowed(new THREE.Mesh(leafGeo, palmLeaf)); l.position.x = 0.15; l.rotation.z = -0.45 - (i % 2) * 0.2; arm.add(l); g.add(arm);
        }
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), palmTrunk); nut.position.y = h; g.add(nut);
      } else if (o.k === 'pillar') {
        const h = 1.6 + Math.abs(o.z * 3 % 2);
        const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(o.r * 0.8, o.r, h, 9), stone)); p.position.y = h / 2; g.add(p);
        const cap = shadowed(new THREE.Mesh(new THREE.BoxGeometry(o.r * 2.2, 0.3, o.r * 2.2), stone)); cap.position.y = h + 0.15; cap.rotation.z = 0.12; g.add(cap);
      } else if (o.k === 'well') {
        const w = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, 0.9, 14, 1, true), stone)); w.position.y = 0.45; g.add(w);
        const water = new THREE.Mesh(new THREE.CircleGeometry(o.r * 0.9, 14), new THREE.MeshStandardMaterial({ color: 0x1b3a5c, emissive: 0x0a2040, roughness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.5; g.add(water);
        [-1, 1].forEach((s) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2, 0.15), palmTrunk); post.position.set(s * o.r, 1, 0); g.add(post); });
        const beam = new THREE.Mesh(new THREE.BoxGeometry(o.r * 2.2, 0.15, 0.15), palmTrunk); beam.position.y = 2; g.add(beam);
      } else if (o.k === 'lamp') {
        const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x222222 }))); post.position.y = 1.3; g.add(post);
        const lan = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), lampGlow); lan.position.y = 2.75; g.add(lan);
      }
      world.add(g);
      // tall things can fade when they stand between the camera and your savior: each gets its own copy of its materials
      if (o.k === 'house' || o.k === 'palm' || o.k === 'pillar') {
        const ms = [];
        g.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; ms.push(m.material); } });
        occl.push({ o, ms, a: 1, r: o.k === 'house' ? Math.max(o.w, o.d) / 2 + 0.8 : o.k === 'palm' ? 2.4 : 2 });
      }
    });
  }
  const occl = [];
  if (opts.obs) buildObs(opts.obs);

  // ---------- characters ----------
  const FLAT = mode === 'mix' ? 1.3 : 1.12; // flat characters stand a bit bigger so they read well in the 3D world
  const ents = new Map(); // key -> { g, kind, mixer, actions, cur, ring }
  const blobGeo = new THREE.CircleGeometry(1, 20), blobMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false });
  function makeEnt(key, id, isMon) {
    const e = { g: new THREE.Group(), id, model: null, mixer: null, actions: {}, cur: '', h: heightOf(id), mats: [] };
    const blob = new THREE.Mesh(blobGeo, blobMat); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; const r = isMon && D.mon(id).giant ? 1.2 : id === 'child' ? 0.4 : 0.6; blob.scale.set(r, r, r); e.g.add(blob);
    const ringMat = new THREE.MeshBasicMaterial({ color: isMon ? 0xff3030 : id === 'child' ? 0xffd030 : 0x3b9bff, transparent: true, opacity: 0.8, depthWrite: false });
    e.ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.95, r * 1.12, 28), ringMat); e.ring.rotation.x = -Math.PI / 2; e.ring.position.y = 0.03; e.g.add(e.ring);
    e.body = new THREE.Group(); e.g.add(e.body);
    if (mode === '3d') {
      addSprite(e); // the flat picture shows until the model has loaded
      loadGLB(id).then((gl) => {
        if (!gl || e.dead) return;
        e.body.remove(e.sprite); e.sprite = null; e.mats = [];
        const m = SkeletonUtils.clone(gl.scene);
        const box = new THREE.Box3().setFromObject(m), hh = box.max.y - box.min.y || 1, s = e.h / hh;
        m.scale.setScalar(s); m.position.y = -box.min.y * s;
        m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); e.mats.push(o.material); } });
        e.body.add(m); e.model = m;
        e.mixer = new THREE.AnimationMixer(m);
        gl.animations.forEach((a) => { e.actions[a.name] = e.mixer.clipAction(a); });
        play(e, 'idle');
      });
    } else addSprite(e);
    scene.add(e.g); ents.set(key, e); return e;
  }
  function addSprite(e) {
    e.frames = [0, 1, 2, 3].map((f) => { const t = new THREE.CanvasTexture(SPR.get(e.id, f)); t.colorSpace = THREE.SRGBColorSpace; return t; });
    const mat = new THREE.SpriteMaterial({ map: e.frames[0], transparent: true, alphaTest: 0.2 });
    const s = new THREE.Sprite(mat); s.center.set(0.5, 0); const hh = e.h * FLAT; s.scale.set(hh * SPR.W / SPR.H, hh, 1);
    e.body.add(s); e.sprite = s; e.mats.push(mat);
  }
  function play(e, name) {
    if (!e.mixer || e.cur === name) return;
    const a = e.actions[name] || e.actions.idle; if (!a) return;
    const prev = e.actions[e.cur];
    a.reset(); a.setLoop(name === 'attack' || name === 'hit' ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true;
    a.timeScale = name === 'walk' ? 1.3 : name === 'attack' ? 1.6 : 1;
    a.fadeIn(0.12).play(); if (prev && prev !== a) prev.fadeOut(0.12);
    e.cur = name;
  }
  function tint(e, kind) {
    if (e.tint === kind) return; e.tint = kind;
    e.mats.forEach((m) => {
      if (m.isSpriteMaterial) { m.color.set(kind === 'ice' ? 0x9fdcff : kind === 'stone' ? 0x9a9a9a : kind === 'hurt' ? 0xff8080 : 0xffffff); m.opacity = kind === 'ghost' ? 0.18 : 1; return; }
      if (!m.userData.e0) m.userData.e0 = m.emissive ? m.emissive.clone() : null;
      if (m.emissive) m.emissive.copy(kind === 'ice' ? new THREE.Color(0x2a7fff) : kind === 'stone' ? new THREE.Color(0x333333) : kind === 'hurt' ? new THREE.Color(0x802020) : m.userData.e0 || new THREE.Color(0));
      m.transparent = kind === 'ghost'; m.opacity = kind === 'ghost' ? 0.15 : 1;
    });
  }

  // ---------- shots and effects ----------
  const shotGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const shotMats = { fox: new THREE.MeshBasicMaterial({ color: 0x5ab0ff }), fire: new THREE.MeshBasicMaterial({ color: 0xff6a10 }) };
  const shots = [];
  const fx = []; // expanding rings
  function ring(x, z, col, r0, r1, life) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.08, z); scene.add(m); fx.push({ m, r0, r1, life, t: 0 });
  }
  const shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x5aa9ff, transparent: true, opacity: 0.25, depthWrite: false })); shieldMesh.visible = false; scene.add(shieldMesh);

  const camPos = new THREE.Vector3(0, 14, 12), camLook = new THREE.Vector3(), tmp = new THREE.Vector3();
  let W = 1, H = 1, last = performance.now(), camDist = 1;
  function resize() { W = host.clientWidth || innerWidth; H = host.clientHeight || innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  resize();

  function draw(v, meId, dt, extra) {
    extra = extra || {};
    camDist = extra.camDist || 1;
    const seen = new Set(), t = performance.now() / 1000;
    const all = [['c', 'child', v.c, 0]].concat(v.p.map((p) => ['p' + p.id, p.sav, p, 0]), v.m.map((m) => ['m' + m.uid, m.id, m, 1]));
    all.forEach(([key, id, o, isMon]) => {
      if (isMon && (o.fl & 16) && o.deadT > 1.6) return;
      seen.add(key);
      const e = ents.get(key) || makeEnt(key, id, isMon);
      const fly = isMon && (o.fl & 8) ? 2.2 + Math.sin(t * 4) * 0.2 : 0;
      let y = fly;
      if (key === 'c' && v.c.carried) { const cm = v.m.find((m) => m.uid === v.c.carried); y = cm ? 2.2 + 0.2 : 0; }
      e.g.position.set(o.x, 0, o.z); e.body.position.y = y;
      e.body.rotation.y = mode === '3d' ? o.face : 0;
      e.ring.visible = !fly && !(isMon && (o.fl & 4));
      if (isMon && (o.fl & 64)) { const k = 1 - (o.spawnT || 0); e.body.scale.setScalar(Math.max(0.05, Math.min(1, 1 - (o.fl & 64 ? 0.6 : 0) * Math.sin(t * 9) * 0.1))); }
      if (isMon && (o.fl & 16)) { e.body.rotation.z = Math.min(1.5, (o.deadT || 0) * 2); e.body.position.y = -Math.max(0, (o.deadT || 0) - 0.8) * 1.5; }
      else e.body.rotation.z = 0;
      const pdead = !isMon && key !== 'c' && o.dead;
      e.g.visible = !pdead;
      const kind = isMon ? ((o.fl & 1) ? 'ice' : (o.fl & 4) ? 'ghost' : (o.hurt > 0 ? 'hurt' : '')) : (o.fl & 2) ? 'stone' : (o.hurt > 0 ? 'hurt' : '');
      tint(e, kind);
      let an = o.anim === 'carried' ? 'hit' : o.anim === 'die' ? 'hit' : o.anim || 'idle';
      if (isMon && (o.fl & 3)) an = 'hit';
      if (e.mixer) { play(e, an); e.mixer.update(dt * ((o.fl & 3) && isMon ? 0 : 1)); }
      if (e.sprite) {
        const walking = an === 'walk', f = walking ? Math.floor(t * 8 + (o.x + o.z)) % 4 : 0;
        if (e.sprite.material.map !== e.frames[f]) { e.sprite.material.map = e.frames[f]; }
        const sq = an === 'attack' ? 1 + Math.sin(t * 30) * 0.06 : 1 + Math.sin(t * 3 + o.x) * 0.02;
        const hh = e.h * FLAT; e.sprite.scale.set(hh * SPR.W / SPR.H * (2 - sq), hh * sq, 1);
        // face left or right: the flat picture turns over like a paper card
        const want = Math.sin(o.face) < -0.1 ? -1 : Math.sin(o.face) > 0.1 ? 1 : Math.sign(e.fl || 1);
        e.fl = e.fl == null ? want : e.fl + (want - e.fl) * Math.min(1, dt * 12);
        const fk = Math.sign(e.fl || 1) * Math.max(0.06, Math.abs(e.fl));
        e.sprite.material.rotation = 0; e.sprite.scale.x = Math.abs(e.sprite.scale.x) * fk;
        e.sprite.position.y = walking ? Math.abs(Math.sin(t * 9 + o.x)) * 0.12 : 0;
      }
    });
    ents.forEach((e, k) => { if (!seen.has(k)) { e.dead = 1; scene.remove(e.g); ents.delete(k); } });
    // child shield and lantern light
    shieldMesh.visible = v.c.shield > 0; if (shieldMesh.visible) { shieldMesh.position.set(v.c.x, 0.7, v.c.z); shieldMesh.scale.setScalar(1.1 + Math.sin(t * 6) * 0.05); }
    warm.position.set(v.c.x, 2.4, v.c.z);
    // shots
    while (shots.length < v.s.length) { const m = new THREE.Mesh(shotGeo, shotMats.fox); scene.add(m); shots.push(m); }
    shots.forEach((m, i) => { const s = v.s[i]; m.visible = !!s; if (s) { m.position.set(s.x, 1.1, s.z); m.material = shotMats[s.k] || shotMats.fox; } });
    // effects from events
    (extra.events || []).forEach((ev) => {
      const [k, x, z] = ev;
      if (k === 'heart') ring(x, z, 0xff3050, 0.5, 4, 0.6);
      else if (k === 'freeze') ring(x, z, 0x7fd0ff, 0.5, 3, 0.8);
      else if (k === 'zap') ring(x, z, 0xfff070, 0.3, 2.5, 0.4);
      else if (k === 'ab') ring(x, z, 0x3b9bff, 0.4, ev[3] === 'smash' ? 5.5 : ev[3] === 'whirl' ? 3.4 : 2.2, 0.5);
      else if (k === 'mab') ring(x, z, 0xff3030, 0.4, 3, 0.5);
      else if (k === 'heal') ring(x, z, 0x40ff90, 0.3, 2, 0.6);
      else if (k === 'boom') ring(x, z, 0xff8020, 0.2, 1.8, 0.35);
    });
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; const k = f.t / f.life, r = f.r0 + (f.r1 - f.r0) * k; f.m.scale.set(r, r, r); f.m.material.opacity = 0.9 * (1 - k); if (k >= 1) { scene.remove(f.m); fx.splice(i, 1); } }
    // camera: behind and above my savior; higher on tall phone screens so you see more around you
    const me = v.p.find((p) => p.id === meId) || v.c;
    const portrait = H > W, flat = mode === 'mix';
    const up = (flat ? (portrait ? 11.5 : 8) : (portrait ? 17 : 12.5)) * camDist, back = (flat ? (portrait ? 13 : 11.5) : (portrait ? 11 : 10.5)) * camDist;
    tmp.set(me.x, up, me.z + back); camPos.lerp(tmp, Math.min(1, dt * 5));
    camLook.lerp(tmp.set(me.x, flat ? 1.1 : 0.6, me.z - (portrait ? (flat ? 2.5 : 1.5) : 0.5)), Math.min(1, dt * 6));
    const who = [me, v.c];
    occl.forEach((oc) => {
      let hide = false;
      for (const w of who) { const dz = oc.o.z - w.z, dx = Math.abs(oc.o.x - w.x); if (dz > -0.6 && dz < (flat ? 6 : 4.5) && dx < oc.r) { hide = true; break; } }
      const to = hide ? 0.28 : 1; if (Math.abs(oc.a - to) < 0.01) return;
      oc.a += (to - oc.a) * Math.min(1, dt * 8); oc.ms.forEach((m) => { m.opacity = oc.a; m.depthWrite = oc.a > 0.9; });
    });
    if (extra.shake) { camPos.x += (Math.random() - 0.5) * extra.shake; camPos.y += (Math.random() - 0.5) * extra.shake; }
    cam.position.copy(camPos); cam.lookAt(camLook);
    moon.position.set(me.x - 12, 24, me.z + 8); moon.target.position.set(me.x, 0, me.z); moon.target.updateMatrixWorld();
    renderer.render(scene, cam);
  }
  // world position -> screen pixels (for names, bars and numbers drawn on the 2D layer above)
  function project(x, y, z) { tmp.set(x, y, z).project(cam); return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, on: tmp.z < 1 && tmp.z > -1 }; }
  function destroy() { renderer.dispose(); renderer.domElement.remove(); ents.forEach((e) => { e.dead = 1; }); }
  return { draw, resize, project, destroy, buildObs, mode, heightOf };
}

// small turntable used by the legends book to show a model
export function preview(host, id) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(r.domElement); r.domElement.style.cssText = 'width:100%;height:100%;display:block';
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  s.add(new THREE.HemisphereLight(0xffffff, 0x443322, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(3, 5, 4); s.add(dl);
  let mixer = null, obj = null, stop = false, last = performance.now();
  loadGLB(id).then((gl) => {
    if (!gl || stop) return; obj = SkeletonUtils.clone(gl.scene); s.add(obj);
    const box = new THREE.Box3().setFromObject(obj), h = box.max.y - box.min.y, sc = 2 / h; obj.scale.setScalar(sc); obj.position.y = -box.min.y * sc - 1;
    mixer = new THREE.AnimationMixer(obj); const a = gl.animations.find((x) => x.name === 'walk') || gl.animations[0]; if (a) mixer.clipAction(a).play();
  });
  c.position.set(0, 0.4, 5.2); c.lookAt(0, 0, 0);
  (function loop() { if (stop) return; const now = performance.now(), dt = (now - last) / 1000; last = now; const w = host.clientWidth, h = host.clientHeight; r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); if (obj) obj.rotation.y += dt * 0.8; if (mixer) mixer.update(dt); r.render(s, c); requestAnimationFrame(loop); })();
  return { destroy() { stop = true; r.dispose(); r.domElement.remove(); } };
}
