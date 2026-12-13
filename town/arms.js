// TOWN DINOSPEAR — arsenal + online fights (V12 13/12: the others always animate — packet-based speed, real jump detection, jointed stand-in body; V11 13/12: 📶 Nearby — the same chat + 3 servers over a direct phone-to-phone link, no internet; V09 10/12: the others walk/jump/dance, looks sent on change, rejoin after a drop, builds redraw for everyone; V01; V08 10/12: pooled blast lights, no freeze with many molotovs; aim with the camera, mouse fire, fire button keeps firing)
// Weapons: fists, blades, pistols, rifles, RPG, grenades, molotov, mines, flamethrower, nuke.
// Online: every player in the town sees the others, their shots, explosions and hits (Supabase realtime broadcast).
// The shooter decides who was hit; the victim owns their own HP.
import * as THREE from 'three';

const TA = window.__TA, T3 = () => window.Town3D;
const AR = (document.documentElement.lang || 'ar') === 'ar';
const L = (a, e) => AR ? a : e;
const $ = id => document.getElementById(id);

// ---------- weapons ----------
// k: melee | gun | rocket | throw | mine | flame | nuke
const W = [
  { id: 'fist', ic: '👊', n: ['قبضة', 'Fists'], k: 'melee', dmg: 10, cd: .38, range: 2.4, kb: 1.1 },
  { id: 'knife', ic: '🔪', n: ['سكينة', 'Knife'], k: 'melee', dmg: 22, cd: .45, range: 2.5, kb: .5 },
  { id: 'bat', ic: '🏏', n: ['مضرب', 'Bat'], k: 'melee', dmg: 18, cd: .6, range: 3, kb: 2.6 },
  { id: 'katana', ic: '⚔️', n: ['كاتانا', 'Katana'], k: 'melee', dmg: 38, cd: .7, range: 3.4, kb: 1 },
  { id: 'pistol', ic: '🔫', n: ['مسدس', 'Pistol'], k: 'gun', dmg: 12, cd: .32, sp: 90, col: '#ffd040' },
  { id: 'deagle', ic: '🔫', n: ['مسدس ديزرت', 'Desert Eagle'], k: 'gun', dmg: 30, cd: .6, sp: 100, col: '#ffe9a0' },
  { id: 'revolver', ic: '🤠', n: ['ريفولفر', 'Revolver'], k: 'gun', dmg: 40, cd: .9, sp: 100, col: '#ffb060' },
  { id: 'dual', ic: '🔫', n: ['مسدسين', 'Dual pistols'], k: 'gun', dmg: 11, cd: .16, sp: 90, col: '#ffd040', spread: .03 },
  { id: 'uzi', ic: '💥', n: ['أوزي', 'Uzi'], k: 'gun', dmg: 6, cd: .07, sp: 85, col: '#ffd040', spread: .05 },
  { id: 'mp5', ic: '💥', n: ['MP5', 'MP5'], k: 'gun', dmg: 8, cd: .085, sp: 90, col: '#ffd040', spread: .03 },
  { id: 'akm', ic: '🪖', n: ['AKM', 'AKM'], k: 'gun', dmg: 15, cd: .1, sp: 110, col: '#ffb030', spread: .025 },
  { id: 'm4', ic: '🪖', n: ['M4', 'M4'], k: 'gun', dmg: 12, cd: .085, sp: 115, col: '#ffe060', spread: .015 },
  { id: 'shotgun', ic: '💢', n: ['شوتجن', 'Shotgun'], k: 'gun', dmg: 9, cd: .9, sp: 80, col: '#ffcc66', spread: .11, pellets: 7, life: .45 },
  { id: 'sniper', ic: '🎯', n: ['قناصة', 'Sniper'], k: 'gun', dmg: 85, cd: 1.6, sp: 220, col: '#aef', life: 2.2 },
  { id: 'minigun', ic: '🌀', n: ['ميني جن', 'Minigun'], k: 'gun', dmg: 5, cd: .045, sp: 100, col: '#ffd040', spread: .06 },
  { id: 'rpg', ic: '🚀', n: ['RPG', 'RPG'], k: 'rocket', dmg: 95, cd: 1.8, sp: 38, rad: 7 },
  { id: 'gl', ic: '🧨', n: ['قاذف قنابل', 'Grenade launcher'], k: 'throw', dmg: 70, cd: .9, sp: 30, up: 7, rad: 5.5, fuse: 9, impact: true },
  { id: 'grenade', ic: '💣', n: ['قنبلة', 'Grenade'], k: 'throw', dmg: 85, cd: 1.1, sp: 17, up: 9, rad: 6.5, fuse: 2.2 },
  { id: 'molotov', ic: '🔥', n: ['مولوتوف', 'Molotov'], k: 'throw', dmg: 10, cd: 1.2, sp: 16, up: 8, rad: 4, fuse: 9, impact: true, fire: 7 },
  { id: 'dynamite', ic: '🧨', n: ['ديناميت', 'Dynamite'], k: 'throw', dmg: 140, cd: 2.2, sp: 10, up: 6, rad: 10, fuse: 3.6 },
  { id: 'mine', ic: '⛔', n: ['لغم', 'Mine'], k: 'mine', dmg: 110, cd: 1.5, rad: 6 },
  { id: 'flame', ic: '🔥', n: ['قاذف لهب', 'Flamethrower'], k: 'flame', dmg: 4, cd: .06, sp: 17, life: .5 },
  { id: 'nuke', ic: '☢️', n: ['قنبلة نووية', 'Nuke'], k: 'nuke', dmg: 420, cd: 40, rad: 42 }
];
const WB = {}; W.forEach(w => { WB[w.id] = w; });
// orders ("أوردر"): call-ins, armour and team commands
const BOMB = { id: 'bomb', k: 'bomb', dmg: 80, rad: 6.5 }; WB.bomb = BOMB;
const CMDS = [['⚔️', 'هاجم', 'Attack'], ['🏃', 'ارجع', 'Fall back'], ['🛡️', 'احميني', 'Cover me'], ['👉', 'تعالوا هنا', 'Come here'], ['✋', 'استنى', 'Hold']];
const nm = w => AR ? w.n[0] : w.n[1];

// ---------- state ----------
const myId = Math.random().toString(36).slice(2, 10);
let cur = null, held = null, cd = 0, nukeCd = 0, hp = 100, dead = 0, deadPos = null, firing = false, swing = 0;
let armor = 0, airCd = 0, supCd = 0, vest = null; const crates = [];
let sid = 0, shake = 0, lastWall = { t: -1, d: 1e9 };
const shots = [], fx = [], fires = [], mines = [], remotes = new Map(), out = [];
const scene = () => window.DS_SCENE, me = () => { const t = T3(); return t && t.me ? t.me() : null; };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tmp = v3(), tmp2 = v3();
const G_SPH = new THREE.SphereGeometry(1, 14, 10), G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12), G_RING = new THREE.RingGeometry(.8, 1, 40), G_CONE = new THREE.ConeGeometry(1, 1, 8);
const sfx = n => { try { TA.sfx(n); } catch (e) {} };

// ---------- small builders ----------
function box(w, h, d, c, x, y, z) { const m = new THREE.Mesh(G_BOX, new THREE.MeshStandardMaterial({ color: c, roughness: .6, metalness: .3 })); m.scale.set(w, h, d); m.position.set(x || 0, y || 0, z || 0); return m; }
function cyl(r, len, c, z) { const m = new THREE.Mesh(G_CYL, new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .4 })); m.scale.set(r, len, r); m.rotation.x = Math.PI / 2; m.position.z = z || 0; return m; }
function glow(geo, c, op) { return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op == null ? 1 : op, depthWrite: false })); }

function model(w) {
  const g = new THREE.Group();
  if (w.id === 'fist') return g;
  if (w.k === 'melee') {
    if (w.id === 'knife') { g.add(box(.05, .08, .45, '#dfe6ee', 0, 0, .3)); g.add(box(.07, .1, .2, '#3a2a1a')); }
    else if (w.id === 'bat') { g.add(cyl(.07, 1.1, '#b9814a', .55)); g.add(cyl(.045, .3, '#222', -.1)); }
    else { g.add(box(.04, .1, 1.3, '#e8f1ff', 0, 0, .7)); g.add(box(.2, .05, .05, '#c9a227')); g.add(box(.06, .08, .3, '#222', 0, 0, -.18)); }
  } else if (w.id === 'rpg') { g.add(cyl(.09, 1.5, '#4a5a3a', .2)); const t = new THREE.Mesh(G_CONE, new THREE.MeshStandardMaterial({ color: '#2f3d24' })); t.scale.set(.17, .45, .17); t.rotation.x = Math.PI / 2; t.position.z = 1.1; g.add(t); g.add(box(.08, .28, .1, '#111', 0, -.2, 0)); }
  else if (w.id === 'nuke') { g.add(cyl(.14, .8, '#e9e9e9', .2)); g.add(box(.3, .3, .06, '#ffd000', 0, 0, .2)); g.add(box(.1, .3, .1, '#111', 0, -.2, 0)); }
  else if (w.id === 'flame') { g.add(cyl(.07, 1.1, '#b33', .4)); g.add(cyl(.14, .5, '#933', -.3)); g.add(box(.08, .28, .1, '#111', 0, -.2, .1)); }
  else if (w.id === 'minigun') { for (let i = 0; i < 4; i++) { const c = cyl(.04, 1.1, '#222', .5); c.position.x = Math.cos(i * 1.57) * .08; c.position.y = Math.sin(i * 1.57) * .08; g.add(c); } g.add(box(.26, .26, .5, '#3b3f4a', 0, 0, -.2)); }
  else if (w.k === 'throw' && w.id !== 'gl' || w.k === 'mine') {
    if (w.id === 'molotov') { g.add(cyl(.07, .3, '#3a7d44', .1)); g.add(cyl(.03, .14, '#ff7b00', .32)); }
    else if (w.id === 'dynamite') { for (let i = -1; i < 2; i++) { const c = cyl(.05, .4, '#c0392b', .1); c.position.x = i * .1; g.add(c); } }
    else if (w.id === 'mine') { const c = new THREE.Mesh(G_CYL, new THREE.MeshStandardMaterial({ color: '#39452c' })); c.scale.set(.22, .08, .22); g.add(c); }
    else { const s = new THREE.Mesh(G_SPH, new THREE.MeshStandardMaterial({ color: '#2f4f2f', roughness: .8 })); s.scale.setScalar(.13); g.add(s); }
  } else {
    const long = /akm|m4|sniper|shotgun|gl/.test(w.id), mid = /uzi|mp5/.test(w.id);
    const len = long ? (w.id === 'sniper' ? 1.5 : 1.05) : mid ? .6 : .34;
    g.add(box(.09, .13, len * .6, w.id === 'akm' ? '#7a4a22' : '#2b2d42', 0, 0, len * .2));
    g.add(cyl(w.id === 'gl' ? .09 : w.id === 'shotgun' ? .05 : .03, len * .6, '#111', len * .75));
    g.add(box(.07, .22, .1, '#111', 0, -.16, 0));
    if (long || mid) g.add(box(.06, .26, .1, w.id === 'akm' ? '#c98f3a' : '#333', 0, -.2, len * .3));
    if (long) g.add(box(.07, .12, .35, w.id === 'akm' ? '#7a4a22' : '#222', 0, -.03, -.3));
    if (w.id === 'sniper') g.add(cyl(.045, .35, '#000', .3)).position.y = .12;
    if (w.id === 'dual') { const b = g.clone(); b.position.x = -.7; g.add(b); }
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- effects ----------
function addFx(o, dur, up) { scene().add(o); fx.push({ o, t: 0, d: dur, up }); return o; }
// V08 (10/12): blasts and fires borrow one of 3 lights that always stay in the scene. Adding or removing a light makes
// three.js rebuild every material in the town, so a few molotovs at once froze the game.
const LPOOL = []; let lTok = 0;
function poolLight(col, inten, dist, pos, dur, up) {
  const sc = scene(); if (!sc) return;
  if (!LPOOL.length) for (let i = 0; i < 3; i++) { const l = new THREE.PointLight('#ffffff', 0, 1); l.userData.until = 0; LPOOL.push(l); }
  for (const l of LPOOL) if (l.parent !== sc) sc.add(l);
  const now = performance.now(); let l = LPOOL[0];
  for (const q of LPOOL) { if (q.userData.until < now) { l = q; break; } if (q.userData.until < l.userData.until) l = q; }
  l.color.set(col); l.intensity = inten; l.distance = dist; l.position.copy(pos);
  const tok = l.userData.tok = ++lTok; l.userData.until = now + dur * 1000;
  fx.push({ o: l, t: 0, d: dur, pooled: tok, up: (o, k, dt, t) => { if (o.userData.tok === tok) up(o, k, dt, t); } });
}
function killObj(o) { if (o.parent) o.parent.remove(o); o.traverse(m => { if (m.material && m.material.dispose) m.material.dispose(); if (m.material && m.material.map) m.material.map.dispose(); }); }
function spark(p, c, n, sp) {
  for (let i = 0; i < n; i++) {
    const m = glow(G_BOX, c, 1); m.scale.setScalar(.08 + Math.random() * .1); m.position.copy(p);
    const v = v3(Math.random() - .5, Math.random() * .9, Math.random() - .5).multiplyScalar(sp * (1 + Math.random()));
    addFx(m, .35 + Math.random() * .3, (o, k, dt) => { v.y -= 14 * dt; o.position.addScaledVector(v, dt); o.material.opacity = 1 - k; });
  }
}
function boomFx(p, r, big) {
  const a = glow(G_SPH, '#fff2c0', .95); a.position.copy(p); addFx(a, .28, (o, k) => { o.scale.setScalar(r * (.25 + k * .5)); o.material.opacity = .95 * (1 - k); });
  const b = glow(G_SPH, '#ff7b00', .85); b.position.copy(p); addFx(b, .6, (o, k) => { o.scale.setScalar(r * (.2 + k * .85)); o.material.opacity = .85 * (1 - k) * (1 - k); });
  const s = glow(G_SPH, '#33302c', .55); s.position.copy(p); addFx(s, 1.5, (o, k) => { o.scale.setScalar(r * (.4 + k * .8)); o.position.y = p.y + k * r * .9; o.material.opacity = .55 * (1 - k); });
  const ring = glow(G_RING, '#ffe2a8', .8); ring.material.side = THREE.DoubleSide; ring.rotation.x = -Math.PI / 2; ring.position.set(p.x, .35, p.z);
  addFx(ring, .55, (o, k) => { o.scale.setScalar(r * (.3 + k * 1.6)); o.material.opacity = .8 * (1 - k); });
  poolLight('#ffb060', big ? 900 : 260, r * 6, v3(p.x, p.y + 1.5, p.z), .4, (o, k) => { o.intensity = (big ? 900 : 260) * (1 - k); });
  spark(p, '#ffb347', big ? 26 : 12, r * 1.6);
  const m = me(); if (m) { const d = m.position.distanceTo(p); shake = Math.max(shake, Math.min(1.2, r * 2.2 / (d + 3))); }
  sfx('boom');
}
function fireFx(p, r, dur) {
  const g = new THREE.Group(); g.position.set(p.x, .3, p.z);
  const fl = [];
  for (let i = 0; i < 14; i++) { const c = glow(G_CONE, i % 3 ? '#ff7b00' : '#ffd040', .8); const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r; c.position.set(Math.cos(a) * d, .5, Math.sin(a) * d); c.userData.s = .5 + Math.random() * .8; c.userData.p = Math.random() * 6; g.add(c); fl.push(c); }
  const disc = glow(new THREE.CircleGeometry(r, 24), '#3a1500', .55); disc.rotation.x = -Math.PI / 2; disc.position.y = .03; g.add(disc);
  poolLight('#ff7b00', 60, r * 5, v3(p.x, 1.5, p.z), dur, (o, k, dt, t) => { const f = k > .85 ? (1 - k) / .15 : 1; o.intensity = 60 * f * (.8 + .2 * Math.sin(t * 20)); });
  addFx(g, dur, (o, k, dt, t) => { const f = k > .85 ? (1 - k) / .15 : 1; for (const c of fl) { const h = c.userData.s * (1 + .35 * Math.sin(t * 14 + c.userData.p)) * f; c.scale.set(.35 * f, h * 1.6, .35 * f); c.position.y = h * .8; } });
}
let flashEl, vigEl, hudEl, deadEl;
function nukeFx(p) {
  flashEl.style.transition = 'none'; flashEl.style.opacity = '1'; requestAnimationFrame(() => { flashEl.style.transition = 'opacity 2.6s ease-out'; flashEl.style.opacity = '0'; });
  const R = WB.nuke.rad;
  const ball = glow(G_SPH, '#fff6d8', 1); ball.position.copy(p); addFx(ball, 3.2, (o, k) => { o.scale.setScalar(R * (.15 + .75 * Math.min(1, k * 2.2))); o.material.opacity = 1 - k; o.material.color.set(k < .3 ? '#fff6d8' : '#ff8a1e'); });
  const stem = glow(G_CYL, '#6a4a3a', .9); addFx(stem, 9, (o, k) => { const h = R * 1.5 * Math.min(1, k * 2.5); o.scale.set(R * .16, h, R * .16); o.position.set(p.x, h / 2, p.z); o.material.opacity = .9 * (1 - Math.max(0, k - .6) / .4); });
  const cap = glow(G_SPH, '#8a5a3c', .92); addFx(cap, 9, (o, k) => { const u = Math.min(1, k * 2.5); o.scale.set(R * .55 * (.3 + u), R * .3 * (.3 + u), R * .55 * (.3 + u)); o.position.set(p.x, R * 1.5 * u, p.z); o.material.opacity = .92 * (1 - Math.max(0, k - .6) / .4); });
  const core = glow(G_SPH, '#ffb347', .9); addFx(core, 5, (o, k) => { const u = Math.min(1, k * 4.5); o.scale.set(R * .4 * (.3 + u), R * .2 * (.3 + u), R * .4 * (.3 + u)); o.position.set(p.x, R * 1.5 * u * .95, p.z); o.material.opacity = .9 * (1 - k); });
  for (let i = 0; i < 2; i++) { const ring = glow(G_RING, i ? '#ffffff' : '#ffd9a0', .85); ring.material.side = THREE.DoubleSide; ring.rotation.x = -Math.PI / 2; ring.position.set(p.x, .4 + i * 6, p.z); addFx(ring, 2.6 + i, (o, k) => { o.scale.setScalar(R * (.2 + k * 3.2)); o.material.opacity = .85 * (1 - k); }); }
  poolLight('#ffd9a0', 6000, R * 8, v3(p.x, p.y + 12, p.z), 3, (o, k) => { o.intensity = 6000 * (1 - k); });
  spark(p, '#ffb347', 40, 30);
  const m = me(); if (m) shake = Math.max(shake, Math.min(3, R * 5 / (m.position.distanceTo(p) + 8)));
  sfx('boom'); setTimeout(() => sfx('boom'), 250); setTimeout(() => sfx('boom'), 600);
  try { navigator.vibrate && navigator.vibrate([200, 80, 400]); } catch (e) {}
}

// ---------- remote players ----------
function label(r) {
  const c = r.cv, x = c.getContext('2d'); x.clearRect(0, 0, 256, 64);
  let fz = 26; do { x.font = '800 ' + fz + 'px system-ui,sans-serif'; } while (x.measureText(r.name || '').width > 244 && (fz -= 2) > 12); x.textAlign = 'center'; // V08: long names shrink instead of being cut off x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.75)'; x.fillStyle = '#fff';
  x.strokeText(r.name, 128, 28); x.fillText(r.name, 128, 28);
  x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(48, 40, 160, 14); x.fillStyle = r.hp > 50 ? '#4ade80' : r.hp > 25 ? '#facc15' : '#ef4444'; x.fillRect(50, 42, 156 * Math.max(0, r.hp) / 100, 10);
  r.tex.needsUpdate = true;
}
// V12: the stand-in body (before the player's look arrives) has real joints too, so it walks instead of sliding stiff
function simpleBody() {
  const g = new THREE.Group(), hip = new THREE.Group(); hip.position.y = .95; g.add(hip);
  hip.add(box(.9, 1.1, .5, '#3b82f6', 0, .4, 0)); hip.add(box(.6, .6, .6, '#ffd7b0', 0, 1.3, 0));
  const limb = (x, y, w, h, c) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = box(w, h, w, c, 0, -h / 2, 0); p.add(m); const k = new THREE.Group(); k.position.y = -h; p.add(k); p.userData.knee = k; return p; };
  const P = { legL: limb(-.22, 0, .34, .9, '#1e293b'), legR: limb(.22, 0, .34, .9, '#1e293b'), armL: limb(-.6, .9, .26, .8, '#3b82f6'), armR: limb(.6, .9, .26, .8, '#3b82f6') };
  hip.add(P.legL, P.legR, P.armL, P.armR); g.userData.P = P; g.userData.hip = hip; return g;
}
function buildRemote(r, av) {
  if (r.body) killObj(r.body);
  let b = null; try { if (av && T3().mk) b = T3().mk(av); } catch (e) { b = null; }
  r.body = b || simpleBody(); r.g.add(r.body); r.avS = JSON.stringify(av || null);
}
function getRemote(id, name) {
  let r = remotes.get(id); if (r) return r;
  r = { id, name: String(name || '?').slice(0, 18), g: new THREE.Group(), tp: v3(), ty: 0, hp: 100, seen: 0, w: '', held: null, hurt: 0, kx: 0, kz: 0, dead: false, sw: 0, first: true };
  r.cv = document.createElement('canvas'); r.cv.width = 256; r.cv.height = 64; r.tex = new THREE.CanvasTexture(r.cv);
  r.sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: r.tex, depthTest: false, transparent: true, fog: false })); r.sp.scale.set(3.2, .8, 1); r.sp.position.y = 3.5; r.sp.renderOrder = 9;
  r.red = glow(G_SPH, '#ff2020', 0); r.red.scale.set(.9, 1.5, .9); r.red.position.y = 1.4; r.g.add(r.red);
  r.root = new THREE.Group(); r.root.add(r.g); r.root.add(r.sp); r.root.userData.arms = true;
  buildRemote(r, null); label(r); scene().add(r.root); remotes.set(id, r); lastAv = -99; return r;
}
function dropRemote(id) { const r = remotes.get(id); if (!r) return; killObj(r.root); r.tex.dispose(); if (r.bubTex) r.bubTex.dispose(); remotes.delete(id); }
function remoteHurt(r, kx, kz) { r.hurt = .3; r.kx = (kx || 0) * .6; r.kz = (kz || 0) * .6; tmp.copy(r.root.position).y += 1.5; spark(tmp, '#ff4040', 6, 3); }

// ---------- combat ----------
function hitPlayer(r, dmg, dir, wid) {
  const k = WB[wid] && WB[wid].kb || (dmg > 40 ? 1.2 : .35);
  const kx = dir ? dir.x * k : 0, kz = dir ? dir.z * k : 0;
  out.push({ t: 'h', to: r.id, d: Math.round(dmg), k: [+kx.toFixed(2), +kz.toFixed(2)], w: wid });
  remoteHurt(r, kx, kz); sfx('ok');
}
function takeDamage(d, kx, kz) {
  if (dead > 0) return;
  d = Math.max(0, Math.min(500, +d || 0)); if (armor > 0) { const a = Math.min(armor, d * .7); armor -= a; d -= a; } hp -= d;
  vigEl.style.transition = 'none'; vigEl.style.opacity = String(Math.min(1, .35 + d / 60)); requestAnimationFrame(() => { vigEl.style.transition = 'opacity .5s'; vigEl.style.opacity = '0'; });
  shake = Math.max(shake, Math.min(1.2, .25 + d / 70));
  const m = me(); if (m) { m.position.x += Math.max(-2.5, Math.min(2.5, +kx || 0)); m.position.z += Math.max(-2.5, Math.min(2.5, +kz || 0)); tmp.copy(m.position).y += 1.5; spark(tmp, '#ff4040', 6, 3); }
  try { navigator.vibrate && navigator.vibrate(d > 40 ? 160 : 60); } catch (e) {}
  sfx('bad');
  if (hp <= 0) { hp = 0; dead = 4; deadPos = m ? m.position.clone() : null; deadEl.hidden = false; firing = false; }
  hud();
}
function explode(p, w, own, id) {
  if (w.k === 'nuke') nukeFx(p); else { boomFx(p, w.rad, w.rad > 8); if (w.fire) fireFx(p, w.rad, w.fire); }
  if (!own) return;
  out.push({ t: 'x', s: id, w: w.id, p: [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)] });
  blast(p, w.rad, w.dmg, w.id, true);
  if (w.fire) fires.push({ p: p.clone(), r: w.rad, t: w.fire, tick: 0, dmg: w.dmg, w: w.id });
}
function blast(p, rad, dmg, wid, self) {
  for (const r of remotes.values()) { if (r.dead) continue; const d = Math.hypot(r.root.position.x - p.x, r.root.position.z - p.z); if (d < rad) { tmp2.set(r.root.position.x - p.x, 0, r.root.position.z - p.z).normalize().multiplyScalar(1.6); hitPlayer(r, dmg * (1 - d / rad * .8), tmp2, wid); } }
  const m = me(); if (self && m) { const d = Math.hypot(m.position.x - p.x, m.position.z - p.z); if (d < rad) { tmp2.set(m.position.x - p.x, 0, m.position.z - p.z).normalize(); takeDamage(dmg * (1 - d / rad * .8) * .6, tmp2.x * 1.5, tmp2.z * 1.5); } }
  const ts = T3().targets ? T3().targets() : [];
  for (const t of ts) { if (!t.userData.alive) continue; t.getWorldPosition(tmp); if (Math.hypot(tmp.x - p.x, tmp.z - p.z) < rad) popTarget(t, 25); }
}
function popTarget(t, pts) { t.userData.alive = false; t.visible = false; setTimeout(() => { t.userData.alive = true; t.visible = true; }, 3000); try { T3().score(pts); } catch (e) {} }

function wallDist(o, d, t) {
  if (t - lastWall.t < .1) return lastWall.d;
  let best = 1e9;
  try {
    const rc = new THREE.Raycaster(o, d, .5, 260); rc.camera = window.DS_CAM;
    const m = me(), list = scene().children.filter(c => c !== m && !c.userData.arms && !c.isLight && !c.isSprite && c.visible);
    const hits = rc.intersectObjects(list, true);
    for (const h of hits) { if (h.object.isSprite || h.distance > 250) continue; const g = h.object.geometry; if (g && g.boundingSphere && g.boundingSphere.radius > 800) continue; best = h.distance; break; }
  } catch (e) {}
  lastWall = { t, d: best }; return best;
}
function aimDir(m, range) {
  const d = v3(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y)); let best = null, bd = .985;
  const o = tmp.copy(m.position); o.y += 1.45;
  const test = (x, y, z) => { tmp2.set(x - o.x, y - o.y, z - o.z); const len = tmp2.length(); if (len > range || len < .5) return; const h = Math.hypot(tmp2.x, tmp2.z) || 1; const dot = (tmp2.x * d.x + tmp2.z * d.z) / h; if (dot > bd) { bd = dot; best = tmp2.clone().normalize(); } };
  for (const r of remotes.values()) if (!r.dead) test(r.root.position.x, r.root.position.y + 1.3, r.root.position.z);
  return best || d;
}
function spawnShot(w, o, d, own, id, n) {
  let m, g = 0, life = w.life || 1.6, v;
  if (w.k === 'gun') { m = glow(G_BOX, w.col, 1); m.scale.set(.06, .06, w.id === 'sniper' ? 2.4 : 1.1); v = d.clone().multiplyScalar(w.sp); m.lookAt(d); }
  else if (w.k === 'rocket') { m = new THREE.Group(); const b = cyl(.11, .8, '#556b2f', 0); m.add(b); const f = glow(G_SPH, '#ff7b00', .9); f.scale.setScalar(.22); f.position.z = -.5; m.add(f); v = d.clone().multiplyScalar(w.sp); m.lookAt(d); life = 5; }
  else if (w.k === 'flame') { m = glow(G_SPH, '#ff9a1e', .85); m.scale.setScalar(.3); v = d.clone().multiplyScalar(w.sp); }
  else if (w.k === 'mine') { m = new THREE.Group(); const c = new THREE.Mesh(G_CYL, new THREE.MeshStandardMaterial({ color: '#39452c' })); c.scale.set(.35, .12, .35); m.add(c); const led = glow(G_SPH, '#ff2020', 1); led.scale.setScalar(.06); led.position.y = .1; m.add(led); v = v3(); life = 90; }
  else if (w.k === 'nuke') { m = new THREE.Group(); const b = cyl(.6, 4, '#e9e9e9', 0); m.add(b); const f = glow(G_SPH, '#ff7b00', .9); f.scale.set(.8, .8, 2.4); f.position.z = -3; m.add(f); m.rotation.x = Math.PI / 2; v = v3(0, -62, 0); life = 4; }
  else if (w.k === 'bomb') { m = new THREE.Mesh(G_SPH, new THREE.MeshStandardMaterial({ color: '#22262e', metalness: .5, roughness: .4 })); m.scale.set(.35, .8, .35); v = v3(0, -34, 0); life = 4; }
  else { m = new THREE.Group(); const s = new THREE.Mesh(G_SPH, new THREE.MeshStandardMaterial({ color: w.id === 'molotov' ? '#3a7d44' : w.id === 'dynamite' ? '#c0392b' : '#2f4f2f' })); s.scale.setScalar(w.id === 'dynamite' ? .2 : .14); m.add(s); if (w.id === 'molotov') { const f = glow(G_SPH, '#ff7b00', .9); f.scale.setScalar(.12); f.position.y = .18; m.add(f); } v = d.clone().multiplyScalar(w.sp); v.y += w.up; g = 20; life = w.fuse + .1; }
  m.position.copy(o); m.userData.arms = true; scene().add(m);
  shots.push({ m, v, g, life, age: 0, w, own, id, max: n == null ? 1e9 : n, dist: 0, rest: false });
}
// V08: shots go where the CAMERA looks (turn the hero to it), not only where the hero happens to face
function faceCamera(m) {
  const c = window.DS_CAM, t3 = T3(); if (!c || (t3 && t3.selfie && t3.selfie())) return;
  c.getWorldDirection(tmp2); if (Math.hypot(tmp2.x, tmp2.z) < .05) return;
  m.rotation.y = Math.atan2(tmp2.x, tmp2.z);
}
function fire(t) {
  const m = me(); if (!cur || !m || dead > 0) return;
  if (window.DSLaws && DSLaws.no_guns && cur.k !== 'melee') { if (cd <= 0) { TA.toast('🚫🔫 ' + (document.documentElement.lang === 'en' ? 'Guns are banned in this city' : 'السلاح ممنوع في المدينة دي (قانون)')); cd = 1.2; } return; }
  if (cur.k !== 'nuke' && cd <= 0) faceCamera(m);
  if (cur.k === 'nuke') { if (nukeCd > 0) { if (cd <= 0) { TA.toast('☢️ ' + Math.ceil(nukeCd) + 's'); cd = .8; } return; } } else if (cd > 0) return;
  cd = cur.k === 'nuke' ? 1 : cur.cd; const w = cur;
  const o = v3(m.position.x, m.position.y + 1.45, m.position.z);
  if (w.k === 'melee') {
    swing = .25; sfx('pew'); out.push({ t: 'm' });
    const d = v3(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y));
    for (const r of remotes.values()) { if (r.dead) continue; tmp.set(r.root.position.x - m.position.x, 0, r.root.position.z - m.position.z); const len = tmp.length(); if (len < w.range && (len < .9 || tmp.normalize().dot(d) > .45)) hitPlayer(r, w.dmg, d, w.id); }
    for (const tg of (T3().targets ? T3().targets() : [])) { if (!tg.userData.alive) continue; tg.getWorldPosition(tmp); if (Math.hypot(tmp.x - m.position.x, tmp.z - m.position.z) < w.range) popTarget(tg, 5); }
    return;
  }
  if (w.k === 'mine') { const p = v3(m.position.x + Math.sin(m.rotation.y) * 1.2, .32, m.position.z + Math.cos(m.rotation.y) * 1.2); const id = myId + (++sid); spawnShot(w, p, v3(0, 0, 1), true, id); out.push({ t: 's', s: id, w: w.id, o: [+p.x.toFixed(1), .32, +p.z.toFixed(1)], d: [0, 0, 1] }); sfx('ok'); return; }
  if (w.k === 'nuke') {
    nukeCd = w.cd; const p = v3(m.position.x + Math.sin(m.rotation.y) * 48, 130, m.position.z + Math.cos(m.rotation.y) * 48); const id = myId + (++sid);
    spawnShot(w, p, v3(0, -1, 0), true, id); out.push({ t: 's', s: id, w: w.id, o: [+p.x.toFixed(1), 130, +p.z.toFixed(1)], d: [0, -1, 0] });
    TA.toast('☢️ ' + L('اجري!', 'RUN!')); sfx('bad'); return;
  }
  const base = w.k === 'gun' || w.k === 'rocket' || w.k === 'flame' ? aimDir(m, w.k === 'flame' ? 12 : 140) : v3(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y));
  o.addScaledVector(base, .9);
  const wall = w.k === 'gun' || w.k === 'rocket' ? wallDist(o, base, t) : 1e9;
  for (let i = 0; i < (w.pellets || 1); i++) {
    const d = base.clone(); if (w.spread) { d.x += (Math.random() - .5) * 2 * w.spread; d.y += (Math.random() - .5) * w.spread; d.z += (Math.random() - .5) * 2 * w.spread; d.normalize(); }
    const id = myId + (++sid); spawnShot(w, o, d, true, id, wall);
    out.push({ t: 's', s: id, w: w.id, o: [+o.x.toFixed(1), +o.y.toFixed(1), +o.z.toFixed(1)], d: [+d.x.toFixed(3), +d.y.toFixed(3), +d.z.toFixed(3)], n: wall < 1e8 ? Math.round(wall) : 0 });
  }
  if (w.k === 'gun') { const f = glow(G_SPH, '#fff2a8', .9); f.scale.setScalar(.22); f.position.copy(o); addFx(f, .06, (x, k) => { x.material.opacity = .9 * (1 - k); }); }
  sfx(w.k === 'gun' || w.k === 'flame' ? 'pew' : 'ok');
}

function stepShots(dt) {
  const ts = T3().targets ? T3().targets() : [];
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i], w = s.w, p = s.m.position; let end = false, boom = false;
    s.age += dt; s.life -= dt;
    const ax = p.x, ay = p.y, az = p.z;
    if (!s.rest) { s.v.y -= s.g * dt; p.addScaledVector(s.v, dt); s.dist += s.v.length() * dt; }
    if (w.k === 'flame') { s.m.scale.setScalar(.3 + s.age * 2.4); s.m.material.opacity = .85 * Math.max(0, 1 - s.age / w.life); }
    if (w.k === 'throw' && !s.rest) s.m.rotation.x += dt * 9;
    const expl = w.k === 'rocket' || w.k === 'throw' || w.k === 'nuke' || w.k === 'mine' || w.k === 'bomb';
    // ground
    if (w.k !== 'mine' && p.y < .32) {
      p.y = .32;
      if (w.k === 'throw' && !w.impact) { if (Math.abs(s.v.y) < 2.5) { s.rest = true; } else { s.v.y *= -.35; s.v.x *= .55; s.v.z *= .55; } }
      else if (expl) boom = true; else end = true;
    }
    if (s.dist > s.max) { if (expl) boom = true; else { end = true; if (w.k === 'gun') spark(p, '#ddd', 3, 2); } }
    if (s.own) {
      const rr = w.k === 'gun' ? 1 : w.k === 'flame' ? 1.4 : w.k === 'mine' ? 2.3 : 1.3;
      if (w.k !== 'nuke' && w.k !== 'bomb' && !(w.k === 'throw' && !w.impact) && !(w.k === 'mine' && s.age < 1.5)) {
        for (const r of remotes.values()) {
          if (r.dead) continue; const q = r.root.position;
          // swept test: fast bullets must not jump over a player between two frames
          const sx = p.x - ax, sz = p.z - az, sl = sx * sx + sz * sz; let u = sl > 1e-6 ? ((q.x - ax) * sx + (q.z - az) * sz) / sl : 1; u = Math.max(0, Math.min(1, u));
          const cy = ay + (p.y - ay) * u;
          if (Math.hypot(q.x - (ax + sx * u), q.z - (az + sz * u)) < rr && cy > q.y - .3 && cy < q.y + 3.2) {
            p.set(ax + sx * u, cy, az + sz * u); if (expl) boom = true; else { tmp.copy(s.v).setY(0).normalize(); hitPlayer(r, w.dmg, tmp, w.id); end = true; } break; }
        }
        if (!end && !boom && w.k !== 'mine') for (const t of ts) { if (!t.userData.alive) continue; t.localToWorld(tmp.set(0, 1.7, 0)); if (tmp.distanceTo(p) < (expl ? 2.2 : .9)) { if (expl) boom = true; else { popTarget(t, 10); end = true; } break; } }
      }
      if (expl && s.life <= 0 && w.k !== 'mine') boom = true;
      if (boom) { explode(p.clone(), w, true, s.id); end = true; }
    } else if (boom) { s.rest = true; boom = false; if (s.life > 1.2) s.life = 1.2; }
    if (s.life <= 0) end = true;
    if (end) { killObj(s.m); shots.splice(i, 1); }
  }
}

// ---------- orders ----------
function vestMesh() { const g = new THREE.Group(); g.add(box(1.02, .8, .66, '#3b4252', 0, 1.42, 0)); g.add(box(.5, .3, .7, '#5b6478', 0, 1.3, 0)); return g; }
function planeFx(cx, cz, yaw) {
  const g = new THREE.Group(); g.add(cyl(1, 9, '#7d8a99', 0)); g.add(box(12, .25, 2.4, '#6b7785', 0, 0, .5)); g.add(box(4, .25, 1.4, '#6b7785', 0, 0, -3.8)); g.add(box(.25, 1.8, 1.4, '#6b7785', 0, .9, -3.8));
  g.rotation.y = yaw; const dx = Math.sin(yaw), dz = Math.cos(yaw);
  addFx(g, 2.8, (o, k) => { const u = (k - .5) * 190; o.position.set(cx + dx * u, 40, cz + dz * u); });
  sfx('pew');
}
function crateFx(id, x, z) {
  const g = new THREE.Group(); g.add(box(1.3, 1.1, 1.3, '#8b5a2b', 0, .55, 0)); g.add(box(1.36, .18, 1.36, '#f4c430', 0, .55, 0));
  const ch = glow(G_SPH, '#ffffff', .85); ch.scale.set(2.2, 1.2, 2.2); ch.position.y = 3.6; g.add(ch);
  g.position.set(x, 42, z); g.userData.arms = true; scene().add(g); crates.push({ id, g, ch, t: 45 });
}
function cmdFx(parent, i) {
  const c = CMDS[i]; if (!c || !parent) return;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = 'rgba(10,16,40,.85)'; x.beginPath(); x.roundRect(4, 4, 248, 120, 28); x.fill(); x.lineWidth = 6; x.strokeStyle = '#ffd040'; x.stroke();
  x.font = '60px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(c[0], 128, 66); x.font = '800 30px system-ui,sans-serif'; x.fillStyle = '#fff'; x.fillText(AR ? c[1] : c[2], 128, 108);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true })); sp.scale.set(3.4, 1.7, 1); sp.position.y = 4.9; sp.renderOrder = 10;
  parent.add(sp); fx.push({ o: sp, t: 0, d: 4.5, up: (o, k) => { o.material.opacity = k > .85 ? (1 - k) / .15 : 1; o.position.y = 4.9 + Math.sin(k * 26) * .12; } });
  sfx('ok');
}
function order(k, i) {
  const m = me(); if (!m || dead > 0) return;
  const yaw = m.rotation.y, dx = Math.sin(yaw), dz = Math.cos(yaw);
  if (k === 'armor') { armor = 100; sfx('coin'); TA.toast('🦺 ' + L('لبست الدرع', 'Armour on')); hud(); return; }
  if (k === 'cmd') { cmdFx(m, i); out.push({ t: 'o', k: 'cmd', c: i }); return; }
  if (k === 'air') {
    if (airCd > 0) return TA.toast('✈️ ' + Math.ceil(airCd) + 's');
    airCd = 25; const cx = m.position.x + dx * 32, cz = m.position.z + dz * 32;
    planeFx(cx, cz, yaw); out.push({ t: 'o', k: 'air', p: [+cx.toFixed(1), +cz.toFixed(1)], r: +yaw.toFixed(2) }); TA.toast('✈️ ' + L('الطيارة جاية!', 'Plane inbound!'));
    for (let j = -2; j <= 2; j++) setTimeout(() => { const p = v3(cx + dx * j * 6, 40, cz + dz * j * 6), id = myId + (++sid); spawnShot(BOMB, p, v3(0, -1, 0), true, id); out.push({ t: 's', s: id, w: 'bomb', o: [+p.x.toFixed(1), 40, +p.z.toFixed(1)], d: [0, -1, 0] }); }, 1000 + (j + 2) * 230);
    return;
  }
  if (k === 'sup') {
    if (supCd > 0) return TA.toast('📦 ' + Math.ceil(supCd) + 's');
    supCd = 30; const x = m.position.x + dx * 6, z = m.position.z + dz * 6, id = myId + (++sid);
    crateFx(id, x, z); out.push({ t: 'o', k: 'sup', s: id, p: [+x.toFixed(1), +z.toFixed(1)] }); TA.toast('📦 ' + L('الصندوق نازل قدامك', 'Crate dropping ahead'));
  }
}
function stepCrates(dt, m) {
  for (let i = crates.length - 1; i >= 0; i--) {
    const c = crates[i], p = c.g.position;
    if (p.y > .25) { p.y = Math.max(.25, p.y - 11 * dt); c.g.rotation.y += dt * .6; }
    else { c.ch.visible = false; c.t -= dt; if (dead <= 0 && Math.hypot(m.position.x - p.x, m.position.z - p.z) < 2.4) { hp = 100; armor = 100; sfx('coin'); TA.toast('📦 ' + L('دم كامل + درع', 'Full health + armour')); out.push({ t: 'c', s: c.id }); c.t = 0; hud(); } }
    if (c.t <= 0) { killObj(c.g); crates.splice(i, 1); }
  }
}

// ---------- the weapons room ("أوضة السلاح") ----------
const ARM = { x: 48, z: 66, w: 11, d: 8 };   // on the grass block, open side faces the street (+z) so the camera stays outside
let armG = null, armIn = false; const armWalls = [];
function buildArmory() {
  const g = new THREE.Group(), W2 = ARM.w / 2, D2 = ARM.d / 2; g.position.set(ARM.x, .26, ARM.z);
  g.add(box(ARM.w, .12, ARM.d, '#2a2f3a', 0, .06, 0));
  g.add(box(ARM.w, 4.2, .4, '#4b5563', 0, 2.1, -D2)); g.add(box(.4, 4.2, ARM.d, '#4b5563', -W2, 2.1, 0)); g.add(box(.4, 4.2, ARM.d, '#4b5563', W2, 2.1, 0));
  g.add(box(ARM.w + .8, .3, ARM.d + .8, '#1f2937', 0, 4.35, 0)); g.add(box(ARM.w + .8, .55, .3, '#ffd040', 0, 3.95, D2 + .3));
  for (let i = 0; i < 6; i++) g.add(box(.5, .56, .32, '#111', -W2 + 1 + i * 2, 3.95, D2 + .31));
  g.add(box(ARM.w - 1, .12, .5, '#8b5a2b', 0, 1.05, -D2 + .45)); g.add(box(ARM.w - 1, .12, .5, '#8b5a2b', 0, 2.15, -D2 + .45)); g.add(box(ARM.w - 1, .12, .5, '#8b5a2b', 0, 3.2, -D2 + .45));
  const show = W.filter(w => w.id !== 'fist' && w.id !== 'dual');
  show.forEach((w, i) => { const m = model(w); m.scale.setScalar(1.25); m.rotation.y = Math.PI / 2; m.position.set(-W2 + 1.1 + (i % 8) * 1.25, 1.3 + Math.floor(i / 8) * 1.08, -D2 + .5); g.add(m); });
  g.add(box(1.3, 1, 1.3, '#5b3a1e', -W2 + 1.2, .6, D2 - 1.2)); g.add(box(1.3, 1, 1.3, '#5b3a1e', -W2 + 1.2, 1.6, D2 - 1.2)); g.add(box(1.5, .8, 1, '#3f5a2a', W2 - 1.3, .5, D2 - 1.1)); g.add(box(1.2, .6, .8, '#3f5a2a', W2 - 1.3, 1.2, D2 - 1.1));
  const nk = cyl(.45, 2.4, '#e9e9e9', 0); nk.rotation.x = 0; nk.position.set(W2 - 1.3, 1.4, -D2 + 1.6); g.add(nk); g.add(box(.95, .5, .95, '#ffd000', W2 - 1.3, 1.4, -D2 + 1.6));
  const l = new THREE.PointLight('#ffd9a0', 45, 16); l.position.set(0, 3.6, 0); g.add(l);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = '#b91c1c'; x.beginPath(); x.roundRect(4, 4, 504, 120, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = '#fff'; x.stroke();
  x.font = '900 58px system-ui,sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('🔫 ' + L('أوضة السلاح', 'WEAPONS ROOM'), 256, 86);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(9, 2.25, 1); sp.position.set(0, 6, D2); g.add(sp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  armWalls.length = 0; armWalls.push([ARM.x - W2, ARM.x + W2, ARM.z - D2 - .2, ARM.z - D2 + .7], [ARM.x - W2 - .2, ARM.x - W2 + .2, ARM.z - D2, ARM.z + D2], [ARM.x + W2 - .2, ARM.x + W2 + .2, ARM.z - D2, ARM.z + D2]);
  armG = g;
}
function stepArmory(m, sc) {
  if (!armG) buildArmory(); if (armG.parent !== sc) sc.add(armG);
  const p = m.position, r = .5;
  for (const w of armWalls) { if (p.x > w[0] - r && p.x < w[1] + r && p.z > w[2] - r && p.z < w[3] + r) { const a = p.x - (w[0] - r), b = (w[1] + r) - p.x, c = p.z - (w[2] - r), d = (w[3] + r) - p.z, mn = Math.min(a, b, c, d); if (mn === a) p.x = w[0] - r; else if (mn === b) p.x = w[1] + r; else if (mn === c) p.z = w[2] - r; else p.z = w[3] + r; } }
  const inside = Math.abs(p.x - ARM.x) < ARM.w / 2 - .5 && Math.abs(p.z - ARM.z) < ARM.d / 2 - .2;
  if (inside && !armIn && T3().on()) { armIn = true; arsenal(); } else if (!inside) armIn = false;
}

// ---------- network ----------
let ch = null, joined = false, lastSend = 0, lastP = '', lastAv = 0, lastAvS = '';
// V10 (10/12): 3 online servers + auto-join the best one, and a live chat with bubbles over heads.
let SRV = +localStorage.getItem('town_srv') || 0, lob = null, srvCnt = { 1: 0, 2: 0, 3: 0 };   // SRV 0 = auto-pick
const SRV_CAP = 20;
function esc2(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function countSrv() { const cnt = { 1: 0, 2: 0, 3: 0 }; try { const st = lob.presenceState(); Object.keys(st).forEach(k => st[k].forEach(p => { if (cnt[p.srv] != null) cnt[p.srv]++; })); } catch (e) {} return cnt; }
// ---------- V09 (10/12): the others move their arms and legs, dance, and builds show without a reload ----------
function animRemote(r, sp, dt) {
  const b = r.body, P = b && b.userData && b.userData.P; if (!P || r.dead) return;
  r.at = (r.at || 0) + dt; const t = r.at, s = Math.min(1, sp / 4), w = t * (6 + 1.2 * sp), sw = .9 * Math.sin(w) * s;
  const K = x => (x && x.userData && x.userData.knee) || { rotation: {} };
  // V12 (13/12): 'in the air' = really moving up/down, or well above the last floor it stood on (not just standing on a step / the plaza)
  const fy = r.floorY == null ? r.root.position.y : r.floorY, air = Math.abs(r.vy || 0) > 1.2 || r.root.position.y - fy > .6;
  let q;
  if (r.dance > 0) { r.dance -= dt; const d = Math.sin(t * 9); q = [.25 * d, .3, -.25 * d, .3, -2.6 + .5 * d, -2.6 - .5 * d, -.3, -.3, .95 + .07 * Math.abs(d)]; }
  else if (air) q = [-1, 1.5, -.55, 1.1, -2.3, -2.1, -.5, -.5, .95];
  else q = [sw, Math.max(0, -Math.sin(w)) * 1.2 * s + .05, -sw, Math.max(0, Math.sin(w)) * 1.2 * s + .05, .9 * -sw, .9 * sw, -.12 - .4 * s, -.12 - .4 * s, .95 + (s > .05 ? .08 * Math.abs(Math.sin(w)) : .02 * Math.sin(2 * t))];
  const L8 = [P.legL, K(P.legL), P.legR, K(P.legR), P.armL, P.armR, K(P.armL), K(P.armR)], f = Math.min(1, dt * 14);
  for (let i = 0; i < 8; i++) { const c = L8[i] && L8[i].rotation; if (c) c.x = (c.x || 0) + (q[i] - (c.x || 0)) * f; }
  const H = b.userData.hip && b.userData.hip.position; if (H) H.y += (q[8] - H.y) * f;
}
let worldT = 0;
function worldSoon() { clearTimeout(worldT); worldT = setTimeout(() => { try { TA.refreshWorld && TA.refreshWorld(); } catch (e) {} }, 1500); }
// a build, a house change or a plot sale here → tell the others so their town redraws it
(function () {
  const BLD = /\/rpc\/(town_(set_house|buy_plot|sell_plot|move_home|unlock_path|buy|cafe_name)|city_land_(buy|build))\b/;
  const f0 = window.fetch; if (!f0 || f0.__dsBld) return;
  const f1 = function (u, o) { const p = f0.apply(this, arguments); try { const s = String(u && u.url || u); if (BLD.test(s) || (/\/rpc\/life_do\b/.test(s) && /home_(up|path)/.test(String(o && o.body || '')))) p.then(r => { if (r.ok) out.push({ t: 'o', k: 'bld' }); }).catch(() => {}); } catch (e) {} return p; };
  f1.__dsBld = 1; window.fetch = f1;
})();
document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#bDance')) out.push({ t: 'o', k: 'dance' }); }, true);
function connect() {
  const db = DB(); if (!db || !db.channel) { if (nearWanted()) setTimeout(goNear, 900); return; }
  lobby(db, srv => wire(db, srv));
}
// a small presence lobby just to count the 3 servers and pick the best one for a new player
function lobby(db, cb) {
  try {
    lob = db.channel('town-lobby', { config: { presence: { key: myId } } });
    lob.on('presence', { event: 'sync' }, () => { srvCnt = countSrv(); srvBtns(); });
    let done = false;
    lob.subscribe(s => {
      if (s !== 'SUBSCRIBED' || done) return; done = true;
      setTimeout(() => {
        srvCnt = countSrv();
        if (!SRV) {   // auto: the fullest server that still has room (so you meet people), else the emptiest
          let best = 1, bs = -1; for (const n of [1, 2, 3]) { const c = srvCnt[n], sc = c < SRV_CAP ? c : -1; if (sc > bs) { bs = sc; best = n; } }
          if (bs < 0) best = [1, 2, 3].reduce((a, b) => srvCnt[a] <= srvCnt[b] ? a : b);
          SRV = best;
        }
        try { lob.track({ srv: SRV }); } catch (e) {}
        srvBtns(); cb(SRV);
      }, 700);
    });
  } catch (e) { cb(SRV || 1); }
}
function wire(db, srv) {
  try {
    const c = db.channel('town-arms-' + srv, { config: { broadcast: { self: false } } });
    ch = c;
    c.on('broadcast', { event: 'm' }, x => { try { recv(x.payload); } catch (e) {} });
    c.on('broadcast', { event: 'say' }, x => { try { sayRecv(x.payload); } catch (e) {} });
    c.subscribe(s => {
      if (c !== ch) return;   // an old channel we already replaced (e.g. after a server switch) — ignore it
      joined = s === 'SUBSCRIBED';
      if (/CLOSED|TIMED_OUT|CHANNEL_ERROR/.test(s)) { ch = null; setTimeout(() => { try { db.removeChannel(c); } catch (e) {} if (!ch) wire(db, SRV); }, 3000); }
    });
  } catch (e) { ch = null; }
}
// ---------- V11 (13/12): 📶 Nearby — chat + the 3 servers with NO internet ----------
// A DSLocal room (direct WebRTC link, the host phone relays) is wrapped to look like the Supabase client,
// so lobby(), wire(), switchSrv(), chat and bubbles all work the same. Servers 1-3 are separate lanes on the same link.
let LDB = null, nearRoom = null;
const DB = () => LDB || (TA && TA.db);
function nearWanted() { try { return localStorage.getItem('ds_play_mode') === 'near' || !navigator.onLine; } catch (e) { return !navigator.onLine; } }
function localDB(room) {
  const seen = {}; let mySrv = 0, syncFns = [];
  const fireSync = () => syncFns.forEach(f => { try { f(); } catch (e) {} });
  room.on('lob', (d, f) => { if (!d || typeof d.i !== 'string' || d.i === myId) return; const isNew = !seen[d.i]; seen[d.i] = { srv: +d.srv || 0, at: Date.now() }; if (isNew && mySrv) room.send('lob', { i: myId, srv: mySrv }); fireSync(); });
  setInterval(() => { if (mySrv) room.send('lob', { i: myId, srv: mySrv }); const now = Date.now(); let ch2 = false; Object.keys(seen).forEach(k => { if (now - seen[k].at > 9000) { delete seen[k]; ch2 = true; } }); if (ch2) fireSync(); }, 3000);
  return {
    local: true,
    channel(name) {
      if (name === 'town-lobby') return {
        on(kind, o, fn) { if (kind === 'presence') syncFns.push(fn); return this; },
        subscribe(cb) { setTimeout(() => cb('SUBSCRIBED'), 50); return this; },
        track(o) { mySrv = +(o && o.srv) || 0; room.send('lob', { i: myId, srv: mySrv }); fireSync(); return Promise.resolve(); },
        untrack() { room.send('lob', { i: myId, srv: 0 }); mySrv = 0; return Promise.resolve(); },
        presenceState() { const st = {}; Object.keys(seen).forEach(k => { if (seen[k].srv) st[k] = [{ srv: seen[k].srv }]; }); if (mySrv) st[myId] = [{ srv: mySrv }]; return st; }
      };
      const lane = name.split('-').pop(), hs = {}, c = {
        dead: false,
        on(kind, o, fn) { const ev = o.event + '@' + lane; room.on(ev, d => { if (!c.dead && ch === c) fn({ payload: d }); }); return c; },
        subscribe(cb) { setTimeout(() => { if (!c.dead) cb('SUBSCRIBED'); }, 50); return c; },
        send(x) { if (!c.dead && x) room.send(x.event + '@' + lane, x.payload); return Promise.resolve('ok'); }
      };
      return c;
    },
    removeChannel(c) { if (c) c.dead = true; }
  };
}
function loadLocalJs() { return window.DSLocal ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = '../assets/js/ds_local.js?v=V03'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); }
function goNear() {
  if (nearRoom && !nearRoom.left) return TA.toast('📶 ' + L('انت متوصّل جنب بعض', 'You are linked nearby'));
  loadLocalJs().then(() => DSLocal.open({ game: 'town', title: L('سبير تاون', 'Spear Town'), max: 4, onJoin: useNear, onClose() {} }))
    .catch(() => TA.toast(L('معرفتش أفتح جنب بعض', 'Could not open nearby')));
}
function useNear(room) {
  const old = ch, oldDb = TA && TA.db; ch = null; joined = false;
  for (const id of [...remotes.keys()]) dropRemote(id);
  try { if (old) old.send({ type: 'broadcast', event: 'm', payload: { i: myId, bye: 1 } }); } catch (e) {}
  try { if (lob && lob.untrack) lob.untrack(); } catch (e) {}
  setTimeout(() => { try { if (old && oldDb && !old.dead) oldDb.removeChannel(old); } catch (e) {} }, 250);
  nearRoom = room; LDB = localDB(room); lob = null;
  room.on('lost', () => { TA.toast('📶 ' + L('الاتصال جنب بعض اتقطع — رجعنا للأونلاين', 'Nearby link lost — back online')); leaveNear(); });
  TA.toast('📶 ' + L('اتوصلت جنب بعض — الشات والسيرفرات شغالين من غير نت', 'Linked nearby — chat and servers work with no internet'));
  chatAdd('📶', L('اتوصلت جنب بعض. اختار سيرفر 1 أو 2 أو 3 من فوق.', 'Linked nearby. Pick server 1, 2 or 3 at the top.'), true);
  lobby(LDB, srv => wire(LDB, srv));
}
function leaveNear() {
  if (!LDB) return; const old = ch; ch = null; joined = false; try { if (old) LDB.removeChannel(old); } catch (e) {}
  for (const id of [...remotes.keys()]) dropRemote(id);
  try { nearRoom && !nearRoom.left && nearRoom.leave(); } catch (e) {}
  LDB = null; nearRoom = null; lob = null; srvBtns(); connect();
}
function switchSrv(n) {
  const db = DB(); if (!db || n === SRV) return;
  for (const id of [...remotes.keys()]) dropRemote(id);
  SRV = n; localStorage.setItem('town_srv', n);
  try { if (lob) lob.track({ srv: n }); } catch (e) {}
  const old = ch; ch = null; joined = false;
  try { if (old) old.send({ type: 'broadcast', event: 'm', payload: { i: myId, bye: 1 } }); } catch (e) {}   // tell the old server I left
  setTimeout(() => { try { if (old) db.removeChannel(old); } catch (e) {} }, 250);
  wire(db, n); TA.toast('🖥️ ' + L('اتنقلت لسيرفر ', 'Moved to server ') + n); srvBtns();
}
const num = (x, d) => { x = +x; return isFinite(x) ? x : (d || 0); };
function recv(m) {
  if (!m || typeof m.i !== 'string' || m.i === myId || m.i.length > 12 || !scene()) return;
  if (m.bye) return dropRemote(m.i);
  const r = getRemote(m.i, m.n); r.seen = performance.now();
  if (Array.isArray(m.p)) { const nx = num(m.p[0]), ny = num(m.p[1], .25), nz = num(m.p[2]), pn2 = performance.now(), dtp = Math.max(.06, Math.min(1, (pn2 - (r.tpAt || pn2 - 120)) / 1000));   // V12: speed + up/down speed come from the packets, not from the frame-to-frame lerp
    if (!r.first) { r.hs = Math.hypot(nx - r.tp.x, nz - r.tp.z) / dtp; r.vy = (ny - r.tp.y) / dtp; if (Math.abs(r.vy) < .3) r.floorY = ny; } r.tpAt = pn2;
    r.tp.set(nx, ny, nz); r.ty = num(m.p[3]); if (r.first) { r.root.position.copy(r.tp); r.g.rotation.y = r.ty; r.first = false; } }
  const nh = Math.max(0, Math.min(100, num(m.h, 100))), nn = String(m.n || '?').slice(0, 18);
  if (nh !== r.hp || nn !== r.name) { r.hp = nh; r.name = nn; label(r); }
  r.dead = nh <= 0;
  const ra = num(m.a) > 0; if (ra !== !!r.vest) { if (ra) { r.vest = vestMesh(); r.g.add(r.vest); } else { killObj(r.vest); r.vest = null; } }
  if (m.w !== r.w) { r.w = m.w; if (r.held) { killObj(r.held); r.held = null; } const w = WB[m.w]; if (w) { r.held = model(w); r.held.position.set(.35, 1.45, .45); r.g.add(r.held); } }
  if (m.av && typeof m.av === 'object') { const s = JSON.stringify(m.av); if (s.length < 900 && s !== r.avS) { const h = r.held; buildRemote(r, m.av); if (h) r.g.add(h); if (r.vest) r.g.add(r.vest); } }
  if (Array.isArray(m.e)) for (const e of m.e.slice(0, 40)) {
    if (!e) continue;
    if (e.t === 's') { const w = WB[e.w]; if (!w || !Array.isArray(e.o) || !Array.isArray(e.d)) continue; spawnShot(w, v3(num(e.o[0]), num(e.o[1]), num(e.o[2])), v3(num(e.d[0]), num(e.d[1]), num(e.d[2])).normalize(), false, String(e.s), e.n ? num(e.n) : null); if (w.k === 'nuke') { TA.toast('☢️ ' + L('نووي جاي! اجري!', 'Nuke incoming! RUN!')); sfx('bad'); } }
    else if (e.t === 'x') { const w = WB[e.w]; if (!w || !Array.isArray(e.p)) continue; for (let i = shots.length - 1; i >= 0; i--) if (shots[i].id === e.s) { killObj(shots[i].m); shots.splice(i, 1); } explode(v3(num(e.p[0]), num(e.p[1]), num(e.p[2])), w, false); }
    else if (e.t === 'h') { const k = Array.isArray(e.k) ? e.k : [0, 0]; if (e.to === myId) takeDamage(num(e.d), num(k[0]), num(k[1])); else { const v = remotes.get(e.to); if (v) remoteHurt(v, num(k[0]), num(k[1])); } }
    else if (e.t === 'm') r.sw = .25;
    else if (e.t === 'o' && e.k === 'dance') r.dance = 3;
    else if (e.t === 'o' && e.k === 'bld') worldSoon();
    else if (e.t === 'o') {
      if (e.k === 'cmd') cmdFx(r.root, num(e.c) | 0);
      else if (e.k === 'air' && Array.isArray(e.p)) { planeFx(num(e.p[0]), num(e.p[1]), num(e.r)); TA.toast('✈️ ' + L('ضربة طيران!', 'Airstrike!')); }
      else if (e.k === 'sup' && Array.isArray(e.p) && crates.length < 12) crateFx(String(e.s), num(e.p[0]), num(e.p[1]));
    }
    else if (e.t === 'c') { for (const c of crates) if (c.id === e.s) c.t = 0; }
  }
}
function send(t) {
  const m = me(); if (!ch || !joined || !m) { out.length = 0; return; }
  const p = [+m.position.x.toFixed(2), +m.position.y.toFixed(2), +m.position.z.toFixed(2), +m.rotation.y.toFixed(2)], ps = p.join() + hp + (armor > 0) + (cur ? cur.id : '');
  if (!out.length && ps === lastP && t - lastSend < 1) return;
  if (t - lastSend < .12) return;
  const msg = { i: myId, n: (TA.myName && TA.myName()) || L('زائر', 'Guest'), p, h: Math.round(hp), a: Math.round(armor), w: cur ? cur.id : '', e: out.splice(0, 40) };
  const avNow = localStorage.getItem('aser_av') || '';
  if (t - lastAv > 6 || avNow !== lastAvS) { lastAv = t; lastAvS = avNow; try { const a = JSON.parse(avNow || 'null'); if (a && JSON.stringify(a).length < 900) msg.av = a; } catch (e) {} }
  lastSend = t; lastP = ps;
  try { ch.send({ type: 'broadcast', event: 'm', payload: msg }); } catch (e) {}
}
addEventListener('pagehide', () => { try { ch && ch.send({ type: 'broadcast', event: 'm', payload: { i: myId, bye: 1 } }); } catch (e) {} try { lob && lob.untrack(); } catch (e) {} });

// ---------- chat + head bubbles ----------
let chatLog = null, chatIn = null, chatOpen = false, chatBadge = 0;
function sayRecv(m) {
  if (!m || typeof m.i !== 'string' || m.i === myId) return;
  const name = String(m.n || '?').slice(0, 18), text = String(m.x || '').slice(0, 160); if (!text) return;
  chatAdd(name, text, false); bubble(m.i, text); sfx('ok');
}
function chatAdd(name, text, mine) {
  if (!chatLog) return;
  const d = document.createElement('div'); d.style.cssText = 'margin:3px 0;line-height:1.35;word-break:break-word';
  d.innerHTML = '<b style="color:' + (mine ? '#ffd040' : '#67e8f9') + '">' + esc2(name) + ':</b> ' + esc2(text);
  chatLog.appendChild(d); while (chatLog.children.length > 60) chatLog.removeChild(chatLog.firstChild);
  chatLog.scrollTop = chatLog.scrollHeight;
  if (!chatOpen) { chatBadge++; const b = $('chatBtn'); if (b) { b.dataset.n = chatBadge; b.classList.add('ping'); } }
}
function sendSay() {
  if (!chatIn) return; const t = chatIn.value.trim().slice(0, 160); chatIn.value = ''; if (!t) return;
  const name = (TA.myName && TA.myName()) || L('زائر', 'Guest');
  chatAdd(name, t, true);
  try { if (ch && joined) ch.send({ type: 'broadcast', event: 'say', payload: { i: myId, n: name, x: t } }); } catch (e) {}
}
function bubble(id, text) {
  const r = remotes.get(id); if (!r) return;
  if (!r.bub) {
    r.bubCv = document.createElement('canvas'); r.bubCv.width = 256; r.bubCv.height = 72; r.bubTex = new THREE.CanvasTexture(r.bubCv);
    r.bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: r.bubTex, depthTest: false, transparent: true, fog: false }));
    r.bub.scale.set(3.6, 1.02, 1); r.bub.position.y = 4.5; r.bub.renderOrder = 11; r.root.add(r.bub);
  }
  const c = r.bubCv, x = c.getContext('2d'); x.clearRect(0, 0, 256, 72);
  x.fillStyle = 'rgba(10,16,40,.92)'; x.beginPath(); x.roundRect(6, 6, 244, 56, 16); x.fill(); x.lineWidth = 3; x.strokeStyle = '#67e8f9'; x.stroke();
  const s = text.slice(0, 42); let fz = 27; do { x.font = '700 ' + fz + 'px system-ui,sans-serif'; } while (x.measureText(s).width > 228 && (fz -= 2) > 12);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 128, 34);
  r.bubTex.needsUpdate = true; r.bub.visible = true; r.bubT = performance.now() + 5500;
}
function srvBtns() {
  const wrap = $('srvBar'); if (!wrap) return; wrap.innerHTML = '';
  for (const n of [1, 2, 3]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '🖥️' + n + (srvCnt[n] ? '·' + srvCnt[n] : ''); b.className = n === SRV ? 'on' : ''; b.onclick = () => switchSrv(n); wrap.appendChild(b); }
  const nb = document.createElement('button'); nb.type = 'button'; nb.textContent = LDB ? '📶 ' + L('جنب بعض ✓', 'Nearby ✓') : '📶 ' + L('جنب بعض', 'Nearby'); nb.className = LDB ? 'on near' : 'near'; nb.title = L('العب مع اللي جنبك من غير نت', 'Play with people next to you, no internet'); nb.onclick = () => LDB ? leaveNear() : goNear(); wrap.appendChild(nb);
}
function toggleChat(on) {
  const p = $('chatBox'); if (!p) return; chatOpen = on == null ? p.hidden : on; p.hidden = !chatOpen;
  const b = $('chatBtn'); if (b && chatOpen) { chatBadge = 0; b.dataset.n = ''; b.classList.remove('ping'); }
  if (chatOpen && chatIn) setTimeout(() => chatIn.focus(), 30);
}
function chatUI() {
  const st = document.createElement('style');
  st.textContent = '#srvBar{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 92px);z-index:6;display:flex;gap:6px}' +
    '#srvBar button{padding:4px 9px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:rgba(10,16,40,.7);color:#cbd5e1;font:700 12px system-ui;cursor:pointer}' +
    '#srvBar button.on{background:#2563eb;color:#fff;border-color:#fff}#srvBar button.near.on{background:#16a34a}' +
    '#chatBtn{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 150px);width:50px;height:50px;border-radius:50%;border:2px solid #fff;background:#0ea5a5;color:#fff;font-size:23px;z-index:7;cursor:pointer}' +
    '#chatBtn[data-n]:not([data-n=""]):after{content:attr(data-n);position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#ef4444;color:#fff;font:700 11px system-ui;line-height:18px;padding:0 3px}' +
    '#chatBtn.ping{animation:chatp 1s infinite}@keyframes chatp{50%{box-shadow:0 0 0 7px rgba(14,165,165,.35)}}' +
    '#chatBox{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 150px);width:min(300px,78vw);z-index:8;background:rgba(8,12,28,.92);border:1px solid rgba(103,232,249,.5);border-radius:14px;display:flex;flex-direction:column;overflow:hidden}' +
    '#chatBox[hidden]{display:none}#chatBox .hd{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:rgba(14,165,165,.25);color:#fff;font:800 13px system-ui}' +
    '#chatBox .hd button{background:none;border:none;color:#fff;font-size:18px;cursor:pointer}' +
    '#chatLog{height:190px;overflow-y:auto;padding:8px 10px;color:#e5e7eb;font:500 13px system-ui}' +
    '#chatRow{display:flex;gap:6px;padding:8px;border-top:1px solid rgba(255,255,255,.12)}' +
    '#chatRow input{flex:1;min-width:0;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#fff;font-size:14px}' +
    '#chatRow button{padding:8px 12px;border-radius:10px;border:none;background:#0ea5a5;color:#fff;font-size:16px;cursor:pointer}';
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'srvBar'; document.body.appendChild(bar);
  const cb = document.createElement('button'); cb.id = 'chatBtn'; cb.type = 'button'; cb.textContent = '💬'; cb.setAttribute('aria-label', 'Chat'); cb.dataset.n = ''; cb.onclick = () => toggleChat(); document.body.appendChild(cb);
  const box = document.createElement('div'); box.id = 'chatBox'; box.hidden = true;
  box.innerHTML = '<div class="hd"><span id="chatHd">💬 ' + L('شات المدينة', 'Town chat') + '</span><button type="button" aria-label="close">✕</button></div><div id="chatLog"></div><div id="chatRow"><input id="chatIn" maxlength="160" placeholder="' + L('اكتب رسالة…', 'Type a message…') + '"><button type="button" aria-label="send">➤</button></div>';
  document.body.appendChild(box);
  chatLog = $('chatLog'); chatIn = $('chatIn');
  box.querySelector('.hd button').onclick = () => toggleChat(false);
  box.querySelector('#chatRow button').onclick = sendSay;
  chatIn.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendSay(); } });
  srvBtns();
}

// ---------- UI ----------
function hud() {
  if (!hudEl) return;
  hudEl.hidden = !cur && hp >= 100 && armor <= 0;
  hudEl.firstChild.firstChild.style.width = Math.max(0, hp) + '%';
  hudEl.firstChild.firstChild.style.background = hp > 50 ? '#4ade80' : hp > 25 ? '#facc15' : '#ef4444';
  hudEl.lastChild.textContent = (cur ? cur.ic + ' ' + nm(cur) : '✋') + ' · ❤️ ' + Math.round(hp) + (armor > 0 ? ' · 🦺 ' + Math.round(armor) : '') + (nukeCd > 0 && cur && cur.k === 'nuke' ? ' · ⏳' + Math.ceil(nukeCd) : '') + ' · 👥 ' + (remotes.size + 1);
}
function equip(w) {
  cur = w || null; if (held) { killObj(held); held = null; }
  try { T3().weapon(null); } catch (e) {}
  if (cur) held = model(cur);
  $('fireBtn').hidden = !cur; hud();
}
function arsenal() {
  TA.panel('🔫 ' + L('أوضة السلاح', 'Weapons room'), el => {
    const p = document.createElement('p'); p.className = 'lead';
    p.textContent = L('اختار سلاح. اضرب بـ F أو كليك الماوس أو زرار 🔥، وبدّل بـ Q. أي ضربة بتوصل للاعب التاني وكل اللي في المدينة بيشوفوها.', 'Pick a weapon. Fire with F, a mouse click or the 🔥 button, switch with Q. Every hit reaches the other player and everyone in town sees it.');
    el.appendChild(p);
    const g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px';
    W.forEach(w => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (cur === w ? '' : ' ghost'); b.style.cssText = 'padding:10px 6px;font-size:14px'; b.textContent = w.ic + ' ' + nm(w); b.onclick = () => { equip(w); TA.closeAll(); TA.toast(w.ic + ' ' + nm(w) + ' — F'); }; g.appendChild(b); });
    el.appendChild(g);
    const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.style.cssText = 'padding:10px 6px;font-size:14px'; b.textContent = txt; b.onclick = () => { TA.closeAll(); fn(); }; return b; };
    const h = document.createElement('h4'); h.style.margin = '14px 0 6px'; h.textContent = '📻 ' + L('أوردر: اطلب دعم', 'Orders: call support'); el.appendChild(h);
    const g2 = document.createElement('div'); g2.style.cssText = g.style.cssText;
    g2.appendChild(mk('✈️ ' + L('ضربة طيران', 'Airstrike'), () => order('air'))); g2.appendChild(mk('📦 ' + L('صندوق إمداد', 'Supply crate'), () => order('sup'))); g2.appendChild(mk('🦺 ' + L('درع', 'Armour'), () => order('armor')));
    el.appendChild(g2);
    const h3 = document.createElement('h4'); h3.style.margin = '14px 0 6px'; h3.textContent = '📣 ' + L('أوامر للي معاك', 'Commands for your team'); el.appendChild(h3);
    const g3 = document.createElement('div'); g3.style.cssText = g.style.cssText;
    CMDS.forEach((c, i) => g3.appendChild(mk(c[0] + ' ' + (AR ? c[1] : c[2]), () => order('cmd', i)))); el.appendChild(g3);
    const off = document.createElement('button'); off.type = 'button'; off.className = 'btn ghost'; off.style.cssText = 'margin:10px 0 64px'; off.textContent = '✋ ' + L('شيل السلاح', 'Put away'); off.onclick = () => { equip(null); TA.closeAll(); }; el.appendChild(off);
  }, true);
}
function ui() {
  const st = document.createElement('style');
  st.textContent = '#armBtn{position:fixed;left:max(12px,env(safe-area-inset-left));top:46%;width:52px;height:52px;border-radius:50%;border:2px solid #fff;background:#1b2540;color:#fff;font-size:24px;z-index:6;cursor:pointer}' +
    '#armHud{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 52px);z-index:5;pointer-events:none;text-align:center;font:800 13px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000}' +
    '#armHud .bar{width:min(240px,46vw);height:10px;border-radius:9px;background:rgba(0,0,0,.55);border:2px solid #fff;overflow:hidden;margin:0 auto 3px}#armHud .bar i{display:block;height:100%;width:100%;background:#4ade80}' +
    '#armVig,#armFlash,#armDead{position:fixed;inset:0;pointer-events:none;z-index:7;opacity:0}#armVig{box-shadow:inset 0 0 140px 50px rgba(255,0,0,.85)}#armFlash{background:#fff;z-index:8}' +
    '#armDead{opacity:1;background:rgba(60,0,0,.6);display:grid;place-items:center;color:#fff;font:900 34px system-ui,sans-serif;text-shadow:0 2px 8px #000}#armDead[hidden]{display:none}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.id = 'armBtn'; b.type = 'button'; b.textContent = '🔫'; b.setAttribute('aria-label', 'Arsenal'); b.onclick = arsenal; document.body.appendChild(b);
  hudEl = document.createElement('div'); hudEl.id = 'armHud'; hudEl.hidden = true; hudEl.innerHTML = '<div class="bar"><i></i></div><span></span>'; document.body.appendChild(hudEl);
  vigEl = document.createElement('div'); vigEl.id = 'armVig'; document.body.appendChild(vigEl);
  flashEl = document.createElement('div'); flashEl.id = 'armFlash'; document.body.appendChild(flashEl);
  deadEl = document.createElement('div'); deadEl.id = 'armDead'; deadEl.hidden = true; deadEl.textContent = '💀 ' + L('وقعت! هترجع حالاً…', 'Down! Back in a moment…'); document.body.appendChild(deadEl);
  const fb = $('fireBtn');
  // V08: the finger can slide off the button and it keeps firing until lifted (pointer capture)
  fb.addEventListener('pointerdown', e => { if (cur) { e.preventDefault(); firing = true; fire(T); try { fb.setPointerCapture(e.pointerId); } catch (x) {} } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => fb.addEventListener(n, () => { firing = false; }));
  // V08: computer — hold the left mouse button on the town to fire (dragging still turns the camera)
  const cvEl = $('cv');
  if (cvEl) {
    let md = null;   // a click (or a hold without moving) fires; once the mouse moves it is a camera drag and stops firing
    cvEl.addEventListener('pointerdown', e => { if (cur && e.pointerType === 'mouse' && e.button === 0 && T3().on()) { md = [e.clientX, e.clientY]; firing = true; fire(T); } });   // a quick click still fires one shot
    addEventListener('pointermove', e => { if (md && Math.hypot(e.clientX - md[0], e.clientY - md[1]) > 8) { md = null; firing = false; } });
    addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { md = null; firing = false; } });
  }
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || !T3().on()) return;
    if (e.code === 'KeyF' && cur) firing = true;
    else if (e.code === 'KeyQ' && !e.repeat) { const i = cur ? W.indexOf(cur) : -1; equip(W[(i + 1) % W.length]); TA.toast(cur.ic + ' ' + nm(cur)); }
    else if (e.code === 'KeyG' && !e.repeat) arsenal();
  });
  addEventListener('keyup', e => { if (e.code === 'KeyF') firing = false; });
  addEventListener('blur', () => { firing = false; });
  TA.act.range = arsenal;
}

// ---------- loop ----------
let last = performance.now(), T = 0, hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt;
  const m = me(), sc = scene(); if (!m || !sc) return;
  const b = $('armBtn'); if (b) b.hidden = !$('hud') || getComputedStyle($('hud')).display === 'none' || $('hud').hidden;
  cd -= dt; if (nukeCd > 0) nukeCd -= dt; if (airCd > 0) airCd -= dt; if (supCd > 0) supCd -= dt;
  if (armor > 0 && !vest) vest = vestMesh(); if (vest) { if (armor <= 0) { killObj(vest); vest = null; } else if (vest.parent !== m) m.add(vest); }
  stepCrates(dt, m); stepArmory(m, sc);
  if (held && held.parent !== m) { m.add(held); held.position.set(.35, 1.45, .45); }
  if (held) { swing = Math.max(0, swing - dt); held.rotation.x = swing > 0 ? Math.sin((1 - swing / .25) * Math.PI) * 1.3 : 0; }
  if (dead > 0) {
    dead -= dt; if (deadPos) m.position.copy(deadPos); m.rotation.x = -1.45;
    if (dead <= 0) { m.rotation.x = 0; hp = 100; armor = 0; deadEl.hidden = true; try { T3().tp(0, 19); } catch (e) {} hud(); }
  } else if (firing && T3().on()) fire(T);
  if (hp < 100 && dead <= 0 && T - hudT > 1) { /* slow heal */ hp = Math.min(100, hp + 1); }
  stepShots(dt);
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.up && f.up(f.o, Math.min(1, f.t / f.d), dt, f.t); if (f.t >= f.d) { if (f.pooled) { if (f.o.userData.tok === f.pooled) f.o.intensity = 0; } else killObj(f.o); fx.splice(i, 1); } }
  for (let i = fires.length - 1; i >= 0; i--) { const f = fires[i]; f.t -= dt; f.tick -= dt; if (f.tick <= 0) { f.tick = .5; blast(f.p, f.r, f.dmg, f.w, true); } if (f.t <= 0) fires.splice(i, 1); }
  const pn = performance.now();
  for (const r of remotes.values()) {
    if (pn - r.seen > 7000) { dropRemote(r.id); continue; }
    if (r.root.parent !== sc) sc.add(r.root);
    const ox = r.root.position.x, oz = r.root.position.z;
    r.root.position.lerp(r.tp, Math.min(1, dt * 10));
    if (pn - (r.tpAt || 0) > 400) r.hs = 0;   // no packet for a while = standing still
    r.spd = (r.spd || 0) + ((r.hs || 0) - (r.spd || 0)) * Math.min(1, dt * 6);   // smooth: no stutter between packets
    animRemote(r, Math.min(9, r.spd), dt);
    let dy = r.ty - r.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.g.rotation.y += dy * Math.min(1, dt * 10);
    r.hurt = Math.max(0, r.hurt - dt); r.red.material.opacity = r.hurt > 0 ? .55 * r.hurt / .3 : 0;
    const tx = r.dead ? -1.45 : -(r.hurt / .3) * .45; r.g.rotation.x += (tx - r.g.rotation.x) * Math.min(1, dt * 14);
    r.g.position.x = r.kx * (r.hurt / .3); r.g.position.z = r.kz * (r.hurt / .3); r.g.position.y = r.dead ? .35 : 0;
    r.sw = Math.max(0, r.sw - dt); if (r.held) r.held.rotation.x = r.sw > 0 ? Math.sin((1 - r.sw / .25) * Math.PI) * 1.3 : 0;
    r.sp.visible = !r.dead;
    if (r.bub && r.bubT && pn > r.bubT) { r.bub.visible = false; r.bubT = 0; }
  }
  const cv = $('cv'); if (cv) { if (shake > .01) { shake *= Math.pow(.02, dt); cv.style.transform = 'translate(' + ((Math.random() - .5) * 26 * shake).toFixed(1) + 'px,' + ((Math.random() - .5) * 26 * shake).toFixed(1) + 'px)'; } else if (shake) { shake = 0; cv.style.transform = ''; } }
  if (T - hudT > 1) { hudT = T; hud(); }
  send(T);
}

function boot() {
  if (!TA || !window.Town3D || !window.Town3D.me) return setTimeout(boot, 400);
  ui(); chatUI(); connect(); requestAnimationFrame(frame);
  // a tab in the background gets no frames: keep the player alive for the others
  setInterval(() => { if (performance.now() - last > 900) { T += 1; send(T); } }, 1000);
  window.DS_ARMS = { W, equip: id => equip(WB[id]), fire: () => fire(T), arm: ARM, order, state: () => ({ hp, armor, crates: crates.length, dead, cur: cur && cur.id, shots: shots.length, fx: fx.length, remotes: [...remotes.values()].map(r => ({ vest: !!r.vest, id: r.id, n: r.name, hp: r.hp, x: +r.root.position.x.toFixed(1), z: +r.root.position.z.toFixed(1), w: r.w })), joined, srv: SRV, servers: srvCnt }), hurt: takeDamage, id: myId, say: t => { if (chatIn) { chatIn.value = t; sendSay(); } }, toSrv: switchSrv, near: useNear, nearOn: () => !!LDB };
}
boot();
