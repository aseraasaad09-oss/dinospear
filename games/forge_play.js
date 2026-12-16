// STORY FORGE PLAYER V02 (13/12, V2.14: Blender backdrops + decorations per theme, rounded platforms with a top layer) — one engine for 2D, 2.5D and 3D, built on Three.js.
// Your story becomes chapters; every chapter is a platform level, then questions about what happened in it.
//   2D   = flat side view (orthographic camera, no depth)        — move left/right, jump
//   2.5D = side view with real perspective and depth on the 3D models
//   3D   = free third-person camera, platforms you can walk around
// Characters and props are Blender models (assets/models/kit + the DINOSPEAR mascot), not drawings.
// Used by text.html: import('./forge_play.js').then(m => m.playForge(game, spec, { mode, onExit }))
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const EN = (() => { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
const T = (en, ar) => EN ? en : ar;
const KIT = new URL('../assets/models/kit/', import.meta.url).href;
const loader = new GLTFLoader(), cache = {};
function glb(f) {
  if (!cache[f]) cache[f] = new Promise(res => loader.load(KIT + f, g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); res(g); }, undefined, () => res(null)));
  return cache[f];
}
function rnd(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function hash(t) { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

// ---------- theme from the story words ----------
const THEMES = [
  { k: /غاب|شجر|forest|tree|jungle/i, kit: 'forest', cap: '#4ade80', sky: '#7dd3fc', ground: '#16a34a', plat: '#a16207', props: ['objects/o000.glb', 'objects/o001.glb', 'objects/o115.glb'], enemy: ['creatures/c002.glb', 'creatures/c046.glb'] },
  { k: /صحر|رمل|desert|sand/i, kit: 'desert', cap: '#fcd34d', sky: '#fde68a', ground: '#d97706', plat: '#92400e', props: ['objects/o113.glb', 'objects/o010.glb'], enemy: ['creatures/c072.glb', 'creatures/c006.glb'] },
  { k: /تلج|ثلج|snow|ice|cold/i, kit: 'snow', cap: '#ffffff', sky: '#e0f2fe', ground: '#f1f5f9', plat: '#7dd3fc', props: ['objects/o000.glb', 'objects/o015.glb'], enemy: ['creatures/c001.glb', 'creatures/c089.glb'] },
  { k: /فضا|نجم|كوكب|space|star|planet/i, kit: 'space', cap: '#a5b4fc', sky: '#0f172a', ground: '#334155', plat: '#6366f1', props: ['objects/o158.glb', 'objects/o161.glb'], enemy: ['creatures/c099.glb', 'creatures/c009.glb'] },
  { k: /بحر|مية|سمك|sea|ocean|water/i, kit: 'sea', cap: '#fde68a', sky: '#38bdf8', ground: '#fcd34d', plat: '#0ea5e9', props: ['objects/o002.glb', 'objects/o134.glb'], enemy: ['creatures/c038.glb', 'creatures/c060.glb'] },
  { k: /مدين|شارع|city|street|town/i, kit: 'city', cap: '#cbd5e1', sky: '#a5b4fc', ground: '#475569', plat: '#64748b', props: ['objects/o143.glb', 'objects/o146.glb', 'objects/o133.glb'], enemy: ['creatures/c099.glb', 'creatures/c066.glb'] },
  { k: /.*/, kit: 'forest', cap: '#86efac', sky: '#93c5fd', ground: '#4ade80', plat: '#94a3b8', props: ['objects/o148.glb', 'objects/o146.glb', 'objects/o001.glb'], enemy: ['creatures/c011.glb', 'creatures/c088.glb'] },
];

// ---------- questions from the story ----------
const STOP = new Set('the and but when then they she he it in on at a an of to was is were with for from his her that this في من على عن الى إلى إن ان كان كانت هو هي اللي ده دي و ف مع لما بس قبل بعد كل حاجة'.split(' '));
function words(t) { return (t.match(/[A-Za-z\u0621-\u064A]{3,}/g) || []).filter(w => !STOP.has(w.toLowerCase())); }
export function makeQuiz(chText, storyText, hero, rr) {
  const sent = chText.split(/(?<=[.!?؟،\n])\s*/).map(s => s.trim()).filter(s => words(s).length >= 3);
  const pool = [...new Set(words(storyText))]; const out = [];
  for (const s of sent.sort(() => rr() - .5)) {
    if (out.length >= 2) break;
    const ws = words(s).filter(w => w.length >= 3 && w !== hero); if (!ws.length) continue;
    const ans = ws.sort((a, b) => b.length - a.length)[Math.floor(rr() * Math.min(2, ws.length))];
    const wrong = pool.filter(w => w !== ans && w.length >= 4 && !s.includes(w)).sort(() => rr() - .5).slice(0, 2);
    if (wrong.length < 2) continue;
    out.push({ q: s.replace(ans, '_____'), a: ans, opts: [ans, ...wrong].sort(() => rr() - .5) });
  }
  if (hero && out.length < 3) {
    const others = pool.filter(w => w !== hero && /^[A-Z؀-ۿ]/.test(w)).sort(() => rr() - .5).slice(0, 2);
    if (others.length === 2) out.push({ q: T('Who is the hero of this story?', 'مين بطل الحكاية دي؟'), a: hero, opts: [hero, ...others].sort(() => rr() - .5) });
  }
  return out;
}

// ---------- the player ----------
export function playForge(game, spec, opts = {}) {
  if (!spec || !spec.chapters || !spec.chapters.length) spec = { chapters: String(game.story || '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean).map(t => ({ text: t })), hero: '' };
  if (!spec.chapters.length) spec.chapters = [{ text: game.title || 'DINOSPEAR' }];
  const storyText = game.story || spec.chapters.map(c => c.text).join('\n');
  let mode = opts.mode || (game.ans && game.ans.view === '2d' ? '2d' : game.ans && game.ans.view === '25d' ? '25d' : '3d');
  const theme = THEMES.find(t => t.k.test(storyText));
  const css = document.createElement('style'); css.textContent = `
  #fp{position:fixed;inset:0;z-index:50;background:#000;font-family:Cairo,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none}
  #fp canvas{position:absolute;inset:0;width:100%;height:100%}
  #fp .hud{position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;right:70px;bottom:auto;height:auto;flex-wrap:wrap;display:flex;gap:8px;align-items:center;pointer-events:none;z-index:2}
  #fp .pill{background:rgba(15,23,42,.75);border-radius:999px;padding:6px 12px;font-weight:800;pointer-events:auto}
  #fp .sp{flex:1}#fp button{font:800 15px inherit;border:0;border-radius:12px;cursor:pointer}
  #fp .modes button{background:rgba(15,23,42,.75);color:#fff;padding:6px 10px;margin-inline-start:4px}#fp .modes button.on{background:#facc15;color:#1e1b4b}
  #fp .fpc{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,23,.6);z-index:5}
  #fp .fpc>div{max-width:min(560px,92vw);background:#0f172a;border:1px solid #334155;border-radius:20px;padding:20px;box-shadow:0 20px 60px #000a;animation:fpIn .35s ease}
  #fp .fpc h3{margin:0 0 8px;color:#facc15}#fp .fpc p{line-height:1.8;margin:0 0 12px;color:#e2e8f0}
  #fp .go{background:linear-gradient(90deg,#facc15,#fb923c);color:#1e1b4b;padding:12px 20px;width:100%}
  #fp .opt{display:block;width:100%;margin:6px 0;padding:12px;background:#1e293b;color:#fff;text-align:center}
  #fp .opt.ok{background:#16a34a}#fp .opt.no{background:#b91c1c}
  #fp .pad{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));z-index:3;display:flex;gap:12px}
  #fp .pad button{width:72px;height:72px;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:24px;backdrop-filter:blur(4px)}
  #fp .joy{position:absolute;left:18px;bottom:max(18px,env(safe-area-inset-bottom));width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.12);z-index:3}
  #fp .joy i{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.5)}
  @keyframes fpIn{from{transform:translateY(16px) scale(.96);opacity:0}}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'fp'; root.dir = EN ? 'ltr' : 'rtl';
  root.innerHTML = `<canvas></canvas><div class="hud"><span class="pill" id="fpCh"></span><span class="pill" id="fpHp"></span><span class="pill" id="fpCoin"></span><span class="sp"></span>
   <span class="modes pill"><button data-m="2d">2D</button><button data-m="25d">2.5D</button><button data-m="3d">3D</button></span><button class="pill" id="fpX">✕</button></div>
   <div class="joy"><i></i></div><div class="pad" style="right:16px"><button id="fpAtk">🗡️</button><button id="fpJump">⤴</button></div>`;
  document.body.appendChild(root); document.body.style.overflow = 'hidden';
  const $ = s => root.querySelector(s), cv = $('canvas');
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.toneMapping = THREE.ACESFilmicToneMapping;
  const S = new THREE.Scene(); S.background = new THREE.Color(theme.sky); S.fog = new THREE.Fog(theme.sky, 40, 140);
  S.add(new THREE.HemisphereLight('#ffffff', '#334155', 1.5));
  const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(10, 25, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -20, far: 120 }); S.add(sun, sun.target);
  const persp = new THREE.PerspectiveCamera(50, 1, .1, 400), ortho = new THREE.OrthographicCamera(-10, 10, 6, -6, .1, 400);
  let cam = persp;
  function size() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); persp.aspect = w / h; persp.updateProjectionMatrix(); const v = 7.5; ortho.left = -v * w / h; ortho.right = v * w / h; ortho.top = v; ortho.bottom = -v; ortho.updateProjectionMatrix(); }
  addEventListener('resize', size); size();

  // ----- state -----
  const st = { ch: 0, hp: 3, coins: 0, score: 0, paused: true, level: null };
  const hero = { yaw: 0, stride: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3(), ground: false, face: 1, atk: 0, inv: 0, obj: new THREE.Group() };
  S.add(hero.obj);
  glb('dinospear_mascot.glb').then(g => { if (!g) { hero.obj.add(new THREE.Mesh(new THREE.CapsuleGeometry(.4, .8), new THREE.MeshStandardMaterial({ color: '#f97316' }))); return; }
    const m = g.scene.clone(true), b = new THREE.Box3().setFromObject(m), s = 1.7 / (b.max.y - b.min.y); m.scale.setScalar(s); m.position.y = -b.min.y * s - .85; m.rotation.y = Math.PI / 2; hero.model = m; hero.obj.add(m); hero.obj.rotation.y = hero.yaw; rigLegs(m, b); });
  // the mascot is one static model: collect the parts of each leg under a hip pivot, so they can swing
  function rigLegs(m, b) {
    m.updateMatrixWorld(true); const h = b.max.y - b.min.y, cx = (b.min.x + b.max.x) / 2, parts = [[], []], inv = m.matrixWorld.clone().invert();
    m.traverse(o => { if (!o.isMesh) return; const q = new THREE.Box3().setFromObject(o).applyMatrix4(inv), c = q.getCenter(new THREE.Vector3()), sz = q.getSize(new THREE.Vector3());
      if (q.max.y < b.min.y + h * .36 && c.z > b.min.z + (b.max.z - b.min.z) * .4 && sz.y < h * .4) parts[c.x > cx ? 1 : 0].push([o, c]); });
    if (!parts[0].length || !parts[1].length) return;
    hero.legs = parts.map(ps => { const g = new THREE.Group(), n = ps.length; g.position.set(ps.reduce((a, q) => a + q[1].x, 0) / n, b.min.y + h * .34, ps.reduce((a, q) => a + q[1].z, 0) / n); m.add(g); g.updateMatrixWorld(true); ps.forEach(q => g.attach(q[0])); return g; });
  }

  // ----- level from a chapter -----
  function buildLevel(i) {
    if (st.level) { S.remove(st.level.g); }
    const ch = spec.chapters[i], rr = rnd(hash(ch.text + i)), g = new THREE.Group(), plats = [], coins = [], foes = [], movers = [];
    const pm = new THREE.MeshStandardMaterial({ color: theme.plat, roughness: .7 }), gm = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.ground).multiplyScalar(.62), roughness: .95 }), capM = new THREE.MeshStandardMaterial({ color: theme.cap, roughness: .85 });
    const deep = mode === '3d' ? 6 : 3;
    function plat(x, y, w, h = 1, d = deep, mat = pm, move = 0) {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(.18, h * .3)), mat); m.position.set(x, y - h / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m);
      const cap = new THREE.Mesh(new RoundedBoxGeometry(w + .12, .26, d + .12, 2, .1), capM); cap.position.y = h / 2 - .1; cap.receiveShadow = true; m.add(cap);   // grass / sand / snow layer on top
      if (w > 2.4 && rr() < .75) { const n = w > 6 ? 2 : 1; for (let q = 0; q < n; q++) { const dx = (rr() - .5) * (w - 1.2), dz = -d / 2 + .45 + rr() * .3, sc = .8 + rr() * .6;   // Blender decorations at the back edge
        glb('../forge/deco_' + theme.kit + '_' + (rr() < .5 ? 0 : 1) + '.glb').then(gl => { if (!gl) return; const o = gl.scene.clone(true); o.position.set(dx, h / 2 + .03, dz); o.scale.setScalar(sc); o.rotation.y = rr() * 6.3; m.add(o); }); } }
      const p = { m, w, h, d, move, x0: x, t: rr() * 6 }; plats.push(p); if (move) movers.push(p); return p;
    }
    const len = 60 + i * 12 + Math.floor(rr() * 20); let x = -4;
    plat(2, 0, 14, 4, deep, gm);
    x = 9;
    while (x < len) {
      const kind = rr(); const gap = 2 + rr() * (2.2 + i * .25);
      x += gap;
      if (kind < .45) { const w = 4 + rr() * 6; plat(x + w / 2, 0, w, 4, deep, gm); x += w; }
      else if (kind < .8) { const w = 3 + rr() * 2.5, y = 1.2 + rr() * 2.6; plat(x + w / 2, y, w, .7, deep, pm, kind > .7 ? 2 + rr() * 2 : 0); x += w; }
      else { for (let k = 0; k < 3; k++) { plat(x + 1, 1 + k * 1.3, 2, .6); x += 2.6; } }
      if (rr() < .7) coins.push({ p: new THREE.Vector3(x - 1.5, (plats[plats.length - 1].m.position.y + plats[plats.length - 1].h / 2) + 1.3, 0) });
      if (rr() < .25 + i * .05) { const pl = plats[plats.length - 1]; if (pl.w >= 2.6) foes.push({ x: pl.m.position.x, y: pl.m.position.y + pl.h / 2, pl, off: 0, range: Math.min(3, pl.w / 2 - .8), dir: 1, alive: true }); }   // V03: walks on its own platform only, never in the air
    }
    x += 3; plat(x + 4, 0, 10, 4, deep, gm); const goal = new THREE.Vector3(x + 6, 0, 0);
    // props, coins, foes, goal (Blender models)
    for (let k = 0; k < 14; k++) { const f = theme.props[k % theme.props.length], px = rr() * len, pz = -deep / 2 - 2 - rr() * 8;
      glb(f).then(m => { if (!m) return; const o = m.scene.clone(true); o.position.set(px, -0.0, pz); o.scale.setScalar(1.4 + rr()); g.add(o); }); }
    const coinGeo = new THREE.CylinderGeometry(.35, .35, .08, 24), coinMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 1, roughness: .2, emissive: '#7c5800', emissiveIntensity: .4 });
    coins.forEach(c => { c.m = new THREE.Mesh(coinGeo, coinMat); c.m.rotation.x = Math.PI / 2; c.m.position.copy(c.p); c.m.castShadow = true; g.add(c.m); });
    foes.forEach((f, k) => { f.g = new THREE.Group(); f.g.position.set(f.x, f.y, 0); g.add(f.g);
      glb(theme.enemy[k % theme.enemy.length]).then(m => { if (!m) return; const o = m.scene.clone(true), b = new THREE.Box3().setFromObject(o), s = 1.2 / Math.max(.01, b.max.y - b.min.y); o.scale.setScalar(s); o.position.y = -b.min.y * s; o.rotation.y = Math.PI / 2; f.g.add(o);   // V03: every kit model looks at +Z, so +90 makes it look where it walks (was -90 = walking backwards)
        if (m.animations.length) { f.mix = new THREE.AnimationMixer(o); f.mix.timeScale = 1.9; m.animations.forEach(a => f.mix.clipAction(a).play()); } }); });
    glb('objects/o151.glb').then(m => { if (!m) return; const o = m.scene.clone(true); o.scale.setScalar(1.8); o.position.copy(goal); g.add(o); });
    glb('../forge/backdrop_' + theme.kit + '.glb').then(gl => { if (!gl || st.level.g !== g) return; const b = gl.scene.clone(true); b.traverse(o => { if (o.isMesh) o.castShadow = false; }); b.position.set(len / 2, -2, mode === '2d' ? -12 : 0); if (mode === '2d') b.scale.setScalar(.5); g.add(b); st.level.back = b; });
    S.add(g);
    st.level = { g, plats, coins, foes, movers, goal, len, deep };
    hero.pos.set(0, 1, 0); hero.vel.set(0, 0, 0); hero.inv = 1; hero.yaw = 0; hero.face = 1;
  }

  // ----- input -----
  const view = { yaw: -.35, pitch: .42, dist: innerWidth < innerHeight ? 11 : 8.5 };   // 3D: camera behind the hero, drag to look around
  const turn = (a, b, k, dt) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * (1 - Math.exp(-k * dt));   // shortest way round
  let vid = null, vx = 0, vy = 0;
  cv.addEventListener('pointerdown', e => { if (mode !== '3d') return; vid = e.pointerId; vx = e.clientX; vy = e.clientY; cv.setPointerCapture(vid); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== vid) return; view.yaw += (e.clientX - vx) * .006; view.pitch = Math.min(1.1, Math.max(.08, view.pitch + (e.clientY - vy) * .004)); vx = e.clientX; vy = e.clientY; });
  cv.addEventListener('pointerup', () => { vid = null; }); cv.addEventListener('pointercancel', () => { vid = null; });
  const key = {}; const joy = { x: 0, y: 0 };
  const kd = e => { key[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); }, ku = e => { key[e.code] = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const J = $('.joy'), Ji = $('.joy i'); let jid = null;
  J.addEventListener('pointerdown', e => { jid = e.pointerId; J.setPointerCapture(jid); mv(e); });
  J.addEventListener('pointermove', e => { if (e.pointerId === jid) mv(e); });
  J.addEventListener('pointerup', () => { jid = null; joy.x = joy.y = 0; Ji.style.transform = ''; });
  function mv(e) { const r = J.getBoundingClientRect(); let dx = (e.clientX - r.left - 65) / 50, dy = (e.clientY - r.top - 65) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; Ji.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; }
  let jumpQ = 0, atkQ = 0;
  $('#fpJump').onpointerdown = () => { jumpQ = .15; }; $('#fpAtk').onpointerdown = () => { atkQ = .1; };
  root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  $('#fpX').onclick = exit;

  function setMode(m) {
    mode = m; root.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    cam = m === '2d' ? ortho : persp;
    S.traverse(o => { if (o.isMesh && o.material && o.material.flatShading !== undefined) { o.material.flatShading = m === '2d'; o.material.needsUpdate = true; } });
    if (st.level) { const keep = hero.pos.x; buildLevel(st.ch); hero.pos.x = Math.max(0, keep - 3); hero.pos.y = 6; }
  }

  // ----- cards: chapter intro, quiz, end -----
  function card(html, onGo) {
    const c = document.createElement('div'); c.className = 'fpc'; c.innerHTML = '<div>' + html + '</div>'; root.appendChild(c); st.paused = true;
    c.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { c.remove(); st.paused = false; onGo && onGo(b.dataset.go); });
    return c;
  }
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  function intro(i) {
    st.ch = i; buildLevel(i); hud();
    card(`<h3>${T('Chapter', 'الفصل')} ${i + 1} / ${spec.chapters.length} — ${esc(game.title || '')}</h3><p>${esc(spec.chapters[i].text)}</p>
      <p style="color:#94a3b8">${T('Reach the flag. Read well: questions about this chapter come after it!', 'وصّل للعلم. اقرا كويس: هيجيلك أسئلة على الفصل ده بعده!')}</p>
      <button class="go" data-go="1">${T('Play', 'العب')}</button>`);
  }
  function quiz(i) {
    const qs = makeQuiz(spec.chapters[i].text, storyText, spec.hero, rnd(hash(spec.chapters[i].text) + 7)); let k = 0, right = 0;
    const next = () => { if (i + 1 < spec.chapters.length) intro(i + 1); else end(); };
    if (!qs.length) return next();
    const ask = () => {
      const q = qs[k];
      const c = card(`<h3>❓ ${T('Question', 'سؤال')} ${k + 1}/${qs.length}</h3><p>${esc(q.q)}</p>` + q.opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join(''));
      c.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const ok = b.dataset.o === q.a; if (ok) { right++; st.coins += 5; }
        c.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        setTimeout(() => { c.remove(); k++; if (k < qs.length) ask(); else { st.paused = false; card(`<h3>${right === qs.length ? '🌟' : '👍'} ${right}/${qs.length}</h3><p>${T('+5 coins for every right answer', '+5 عملات على كل إجابة صح')}</p><button class="go" data-go="1">${T('Next', 'اللي بعده')}</button>`, next); } }, 900);
      });
    };
    ask();
  }
  function end() {
    card(`<h3>🏆 ${T('The end!', 'خلصت الحكاية!')}</h3><p>${T('Coins', 'عملات')}: ${st.coins} · ${T('Score', 'النقط')}: ${st.score}</p>
      <button class="go" data-go="again">${T('Play again', 'العب تاني')}</button><button class="opt" data-go="out">${T('Back', 'رجوع')}</button>`, g => { if (g === 'again') { st.hp = 3; st.coins = 0; st.score = 0; intro(0); } else exit(); });
  }
  function hud() { $('#fpCh').textContent = T('Ch.', 'فصل') + ' ' + (st.ch + 1) + '/' + spec.chapters.length; $('#fpHp').textContent = '❤️'.repeat(Math.max(0, st.hp)); $('#fpCoin').textContent = '🪙 ' + st.coins; }
  function hurt() { if (hero.inv > 0) return; st.hp--; hero.inv = 1.5; hero.vel.y = 7; hud(); if (st.hp <= 0) { st.hp = 3; card(`<h3>💥 ${T('Try again', 'حاول تاني')}</h3><button class="go" data-go="1">${T('Restart chapter', 'ابدأ الفصل من الأول')}</button>`, () => { buildLevel(st.ch); hud(); }); } }

  // ----- physics -----
  const HW = .4, HH = .85, HD = .4;
  function solid(p) { const m = p.m.position; return { x0: m.x - p.w / 2, x1: m.x + p.w / 2, y0: m.y - p.h / 2, y1: m.y + p.h / 2, z0: -p.d / 2, z1: p.d / 2 }; }
  function step(dt) {
    const L = st.level; if (!L) return;
    L.movers.forEach(p => { p.t += dt; const nx = p.x0 + Math.sin(p.t) * p.move; p.dx = nx - p.m.position.x; p.m.position.x = nx; });
    let ix = (key.ArrowRight || key.KeyD ? 1 : 0) - (key.ArrowLeft || key.KeyA ? 1 : 0) + joy.x;
    let iz = mode === '3d' ? ((key.ArrowDown || key.KeyS ? 1 : 0) - (key.ArrowUp || key.KeyW ? 1 : 0) + joy.y) : 0;
    if (mode === '3d') { const f = -iz, c = Math.cos(view.yaw), s = Math.sin(view.yaw), l = Math.max(1, Math.hypot(ix, f)), r = ix; ix = (f * c - r * s) / l; iz = (f * s + r * c) / l; }   // W = away from the camera, always
    const sp = 7; hero.vel.x = THREE.MathUtils.damp(hero.vel.x, ix * sp, 12, dt); hero.vel.z = THREE.MathUtils.damp(hero.vel.z, iz * sp, 12, dt);
    if (Math.abs(ix) > .1) hero.face = Math.sign(ix);
    hero.move = Math.hypot(ix, iz); if (hero.move > .15) hero.yaw = Math.atan2(-iz, ix);   // keeps the last direction when you stop
    if ((key.Space || key.KeyW && mode !== '3d' || key.ArrowUp && mode !== '3d' || jumpQ > 0) && hero.ground) { hero.vel.y = 11.5; hero.ground = false; jumpQ = 0; }
    jumpQ = Math.max(0, jumpQ - dt);
    hero.vel.y -= 30 * dt;
    // move each axis and resolve against the platforms
    const p = hero.pos;
    for (const ax of ['x', 'y', 'z']) {
      p[ax] += hero.vel[ax] * dt;
      for (const pl of L.plats) {
        const b = solid(pl);
        if (p.x + HW > b.x0 && p.x - HW < b.x1 && p.y + HH > b.y0 && p.y - HH < b.y1 && p.z + HD > b.z0 && p.z - HD < b.z1) {
          if (ax === 'y') { if (hero.vel.y <= 0) { p.y = b.y1 + HH; hero.ground = true; if (pl.dx) p.x += pl.dx; } else p.y = b.y0 - HH; hero.vel.y = 0; }
          else if (ax === 'x') { p.x = hero.vel.x > 0 ? b.x0 - HW : b.x1 + HW; hero.vel.x = 0; }
          else { p.z = hero.vel.z > 0 ? b.z0 - HD : b.z1 + HD; hero.vel.z = 0; }
        }
      }
      if (ax === 'y' && hero.vel.y < -1) hero.ground = false;
    }
    if (mode !== '3d') p.z = 0;
    if (p.y < -10) { hurt(); p.set(Math.max(0, p.x - 6), 6, 0); hero.vel.set(0, 0, 0); }
    hero.inv = Math.max(0, hero.inv - dt);
    // attack
    if ((key.KeyF || key.KeyJ || atkQ > 0) && hero.atk <= 0) { hero.atk = .35; atkQ = 0; }
    atkQ = Math.max(0, atkQ - dt); hero.atk -= dt;
    // coins
    L.coins.forEach(c => { if (!c.got) { c.m.rotation.z += dt * 3; if (c.m.position.distanceTo(p) < 1.1) { c.got = true; c.m.visible = false; st.coins++; st.score += 10; hud(); } } });
    // foes: patrol; stomp or spear them
    L.foes.forEach(f => { if (!f.alive) return; f.mix && f.mix.update(dt); f.off += f.dir * 1.6 * dt; if (Math.abs(f.off) > f.range) { f.off = f.range * Math.sign(f.off); f.dir *= -1; } f.g.position.x = f.pl.m.position.x + f.off; f.g.rotation.y = turn(f.g.rotation.y, f.dir > 0 ? 0 : Math.PI, 9, dt);
      const d = f.g.position.clone().add(new THREE.Vector3(0, .6, 0)).sub(p);
      if (hero.atk > 0 && Math.abs(d.y) < 1.4 && Math.abs(d.z) < 1.5 && (mode === '3d' ? d.x * Math.cos(hero.yaw) - d.z * Math.sin(hero.yaw) : d.x * hero.face) > -.3 && Math.abs(d.x) < 2.2) { f.alive = false; f.g.visible = false; st.score += 50; hud(); return; }
      if (Math.abs(d.x) < .9 && Math.abs(d.z) < 1 && Math.abs(d.y) < 1.4) { if (hero.vel.y < -1 && d.y < -.3) { f.alive = false; f.g.visible = false; hero.vel.y = 9; st.score += 50; } else hurt(); } });
    // goal
    if (p.distanceTo(L.goal) < 2.2) { st.paused = true; st.score += 100; quiz(st.ch); }
  }
  // ----- camera + draw -----
  function frame(dt) {
    const p = hero.pos, o = hero.obj; o.position.copy(p);
    o.rotation.y = turn(o.rotation.y, hero.yaw, 14, dt);
    const spd = Math.hypot(hero.vel.x, hero.vel.z), walk = hero.ground && !st.paused ? Math.min(1, spd / 5) : 0; hero.stride += spd * dt * 2.4; hero.walk = THREE.MathUtils.damp(hero.walk || 0, walk, 14, dt);
    if (hero.legs) hero.legs.forEach((g, n) => { g.rotation.x = hero.ground ? Math.sin(hero.stride + n * Math.PI) * .75 * hero.walk : THREE.MathUtils.damp(g.rotation.x, n ? -.5 : .35, 10, dt); });
    const sq = hero.ground ? 1 + Math.sin(hero.stride * 2) * .025 * hero.walk : 1 + THREE.MathUtils.clamp(hero.vel.y / 40, -.12, .15);
    o.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); if (hero.model) hero.model.rotation.z = hero.atk > 0 ? -.5 : 0;
    o.visible = hero.inv <= 0 || Math.floor(performance.now() / 90) % 2 === 0;
    if (mode === '3d') { const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), d = view.dist * Math.cos(view.pitch); persp.position.lerp(new THREE.Vector3(p.x - cy * d, p.y + 1 + view.dist * Math.sin(view.pitch), p.z - sy * d), 1 - Math.exp(-9 * dt)); persp.lookAt(p.x + cy * 1.5, p.y + .9, p.z + sy * 1.5); }
    else if (mode === '25d') { persp.position.lerp(new THREE.Vector3(p.x + 2, p.y + 3, 16), 1 - Math.exp(-5 * dt)); persp.lookAt(p.x + 2, p.y + 1.5, 0); }
    else { const cy = THREE.MathUtils.damp(ortho.position.y || 3, Math.max(3, p.y + 1), 5, dt); ortho.position.set(p.x + 3, cy, 30); ortho.lookAt(p.x + 3, cy, 0); }
    if (st.level && st.level.back) st.level.back.position.x = st.level.len / 2 + (p.x - st.level.len / 2) * (mode === '2d' ? .8 : .45);   // far layer moves slower = depth
    sun.position.set(p.x + 10, 25, 12); sun.target.position.set(p.x, 0, 0);
    R.render(S, cam);
  }
  let last = performance.now(), alive = true;
  R.setAnimationLoop(now => { if (!alive) return; const dt = Math.min(.04, (now - last) / 1000); last = now; if (!st.paused) step(dt); frame(dt); });
  function exit() { alive = false; R.setAnimationLoop(null); R.dispose(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', size); root.remove(); css.remove(); document.body.style.overflow = ''; opts.onExit && opts.onExit(); }
  setMode(mode); intro(0);
  return { exit, st, hero, view, setMode };
}
