/* DINOSPEAR HORROR · engine V01 — the player, the monsters, items, doors, hiding, noise and the rules every game shares.
   A game (games.js) gives a level (M) and a few functions; this file runs it. */
import { World, THREE, lerp, clamp } from './world.js';
import * as SND from './sound.js';
import { Fear } from './fear.js';

const hyp = Math.hypot, TAU = Math.PI * 2, angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const _q = new THREE.Quaternion(), _e = new THREE.Euler();

/* ---------- monsters ---------- */
export const KINDS = {   // sizes and habits
  slk: { h: 2.25, walk: 1.25, run: 4.1, sight: 15, hear: 1, step: 'thud', idle: ['wire', 'growl'], reach: 1.0 },
  crawler: { h: 1, walk: 1.5, run: 4.35, sight: 11, hear: 1.3, step: 'skitter', idle: ['breath', 'growl'], reach: 1.0 },
  guest: { h: 1.95, walk: 1.0, run: 2.6, sight: 9, hear: 1, step: 'drag', idle: ['breath'], reach: 0.9 },
  wax: { h: 1.75, walk: 2.6, run: 3.6, sight: 40, hear: 0, step: 'stone', idle: [], reach: 0.85 },
  nurse: { h: 1.85, walk: 0.95, run: 3.7, sight: 0, hear: 1.6, step: 'drag', idle: ['breath', 'whisper'], reach: 0.95 },
  naddaha: { h: 1.8, walk: 1.2, run: 3.6, sight: 13, hear: 0.6, step: '', idle: ['whisper'], reach: 1.0 }
};
export class Monster {
  constructor(G, kind, x, z, o = {}) {
    this.G = G; this.kind = kind; this.K = Object.assign({}, KINDS[kind], o); this.x = x; this.z = z; this.yaw = o.yaw ?? Math.random() * TAU; this.y = 0; this.st = o.st || 'wander'; this.t = 0; this.ph = 0; this.v = 0; this.path = null; this.pt = 0; this.seen = 0; this.lost = 9; this.nx = 3 + Math.random() * 6; this.fade = 1; this.aggr = 0; this.tw = 0; this.pose = o.pose || '';
    const b = G.W.body(kind); this.g = b.g; this.B = b.B; this.mat = b.mat; if (kind === 'nurse') b.mat.uniforms.uTint.value.setScalar(0.62); this.sh = G.W.blob(kind === 'crawler' ? 1.5 : 1); this.place();
  }
  place() { this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.yaw; this.sh.position.set(this.x, 0.016 + Math.max(0, this.y), this.z); }
  remove() { this.g.parent && this.g.parent.remove(this.g); this.sh.parent && this.sh.parent.remove(this.sh); this.dead = true; }
  bone(n, x, y, z) { const b = this.B[n]; if (!b) return; _q.setFromEuler(_e.set(x, y, z, 'YXZ')); b.b.quaternion.copy(b.rest).multiply(b.wi).multiply(_q).multiply(b.w); }
  dist() { const P = this.G.P; return hyp(P.x - this.x, P.z - this.z); }
  sees() {
    const G = this.G, P = G.P, d = this.dist(); if (P.hid || !this.K.sight) return false; let R = this.K.sight; const lit = G.W.lightAt(P.x, P.z); if (!P.light && lit < 0.08) R *= 0.35; else if (P.light) R *= 1.1; if (P.crouch) R *= 0.75;
    if (d > R) return false; const a = Math.atan2(P.x - this.x, P.z - this.z); if (this.st !== 'chase' && d > 2.2 && Math.abs(angd(this.yaw, a)) > 1.15) return false; return G.los(this.x, this.z, P.x, P.z);
  }
  goTo(x, z, sp, dt, stop = 0.25) {   // walk along the grid; returns true when there
    const G = this.G; if (hyp(x - this.x, z - this.z) < stop) { this.v = lerp(this.v, 0, 0.2); return true; } this.pt -= dt; const key = ((x / G.M.S) | 0) + ',' + ((z / G.M.S) | 0);
    if (!this.path || this.pt <= 0 && this.pk !== key) { this.path = G.route(this.x, this.z, x, z); this.pk = key; this.pt = 0.35; if (!this.path) { this.v = 0; this.path = null; return true; } }
    let q = this.path[0]; while (q && (hyp(q[0] - this.x, q[1] - this.z) < Math.max(0.3, G.M.S * 0.3))) { this.path.shift(); q = this.path[0]; } const tx = q ? q[0] : x, tz = q ? q[1] : z, dx = tx - this.x, dz = tz - this.z, d = hyp(dx, dz) || 1;
    this.v = lerp(this.v, sp, 0.12); this.yaw += angd(this.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); const m = Math.min(d, this.v * dt); this.x += dx / d * m; this.z += dz / d * m; return false;
  }
  stepSound(dt) { this.ph += this.v * dt * (this.kind === 'crawler' ? 1.3 : this.kind === 'slk' ? 0.75 : 0.95); const k = Math.floor(this.ph * 2); if (k !== this.pk2) { this.pk2 = k; if (this.v > 0.3 && this.K.step && this.fade > 0.3) SND.play(this.K.step, this, this.v > 2.5 ? 1 : 0.55); } }
  hearNoise(x, z, r) { if (!this.K.hear || this.st === 'chase' && this.K.sight || this.st === 'off') return; if (hyp(x - this.x, z - this.z) < r * this.K.hear) { this.st = this.K.sight ? 'check' : 'rush'; this.tx = x; this.tz = z; this.t = 0; this.path = null; this.G.onHeard && this.G.onHeard(this); } }
  think(dt) {   // the shared brain: wander → hear/see → chase → search
    if (this.G.t0 < 7 && this.dist() > 5) { this.v = 0; return; }   // a few calm seconds at the start
    const G = this.G, P = G.P, K = this.K; this.t += dt; this.nx -= dt; const s = this.sees(); if (this.nx < 0) { this.nx = 6 + Math.random() * 9; if (this.kind !== 'wax') SND.play('idle', this, 1, this.kind); }
    if (s) { this.seen += dt * (this.dist() < 5 ? 3 : 1.4); this.lost = 0; } else { this.seen = Math.max(0, this.seen - dt * 0.5); this.lost += dt; }
    if (this.seen > 0.55 && this.st !== 'chase') { this.st = 'chase'; SND.play('spot', this, 1, this.kind); SND.play('sting', null, 0.55); G.W.fx.kick = 1; G.chased = (G.chased || 0) + 1; }
    if (this.st === 'chase') { if (this.lost < 1.2) { this.tx = P.x; this.tz = P.z; } const there = this.goTo(this.tx, this.tz, K.run * G.hard, dt); if (this.lost > 3.5 && there || this.lost > 9) { this.st = 'search'; this.t = 0; this.seen = 0; } }
    else if (this.st === 'rush') { if (this.goTo(this.tx, this.tz, K.run * G.hard, dt, 0.5)) { this.st = 'search'; this.t = 0; } }
    else if (this.st === 'check') { if (this.goTo(this.tx, this.tz, lerp(K.walk, K.run, 0.35), dt, 0.6)) { this.st = 'search'; this.t = 0; } }
    else if (this.st === 'search') { this.v = lerp(this.v, 0, 0.1); this.yaw += Math.sin(this.t * 1.7) * dt * 1.6; if (this.t > 3.5) { this.st = 'wander'; this.wt = null; } }
    else if (this.st === 'wander') { if (!this.wt) { const c = G.randCell(this.x, this.z, Math.random() < 0.45 ? [P.x, P.z, 5, 16] : null); this.wt = c; } if (this.goTo(this.wt[0], this.wt[1], K.walk, dt, 0.7)) { if ((this.rest = (this.rest || 0) + dt) > 1.6) { this.wt = null; this.rest = 0; } } }
    if (P.hid) { if (this.st === 'chase' && this.lost > 0.6 && this.dist() < 1.6 && !this.peek) { this.peek = 1; G.say('peek'); } if (this.st !== 'chase') this.peek = 0; }
    else if (this.dist() < K.reach && G.los(this.x, this.z, P.x, P.z) && this.st !== 'off') G.die(this);
  }
  update(dt, T) { if (this.brain) this.brain(this, dt, T); else this.think(dt); this.stepSound(dt); this.anim(dt, T); this.place(); this.mat.uniforms.uFade.value = this.fade; this.mat.transparent = this.fade < 0.99; this.g.visible = this.sh.visible = this.fade > 0.02 && (this.G.W.mode === '3d' || this.G.showAll || this.dist() < 1.8 || this.G.los(this.x, this.z, this.G.P.x, this.G.P.z)); this.sh.material.opacity = this.fade; }
  anim(dt, T) {
    const k = this.kind, a = Math.min(1, this.v / 1.2), run = clamp((this.v - 1.8) / 2, 0, 1), p = this.ph * Math.PI * 2 * 0.5, s = Math.sin(p), c = Math.cos(p), B = (n, x, y, z) => this.bone(n, x, y, z), br = Math.sin(T * 1.7 + this.x), tw = this.tw = Math.random() < 0.025 ? (Math.random() - 0.5) * 1.1 : this.tw * 0.86;
    if (this.frozen) return;
    if (k === 'crawler') { for (const [n, m, q] of [['L', 'R', 1], ['R', 'L', -1]]) { B('upperarm' + n, s * q * 0.5 * a, 0, Math.max(0, c * q) * 0.45 * a * q); B('forearm' + n, -s * q * 0.35 * a, 0, 0); B('thigh' + m, s * q * 0.5 * a, 0, Math.max(0, c * q) * 0.4 * a * -q); B('shin' + m, -s * q * 0.3 * a, 0, 0); } B('spine', br * 0.03, s * 0.12 * a, 0); B('neck', -0.1 + br * 0.08, tw * 0.6 + Math.sin(T * 0.8) * 0.2 * (1 - a), 0); B('head', this.st === 'chase' ? -0.35 : 0.1, tw, tw * 0.8); this.y = Math.abs(s) * 0.05 * a; return; }
    const skirt = k === 'guest' || k === 'naddaha' || k === 'wax', leg = skirt ? 0.28 : 0.62 + run * 0.25, arms = this.st === 'chase' || this.st === 'rush' || this.pose === 'reach';
    this.ar = lerp(this.ar || 0, arms ? 1 : 0, 0.12); const r = this.ar;
    B('thighL', -s * leg * a, 0, 0); B('thighR', s * leg * a, 0, 0); B('shinL', Math.max(0, c) * leg * 1.3 * a, 0, 0); B('shinR', Math.max(0, -c) * leg * 1.3 * a, 0, 0); B('hips', 0.04 * a + run * 0.1, s * 0.08 * a, 0); B('spine', 0.05 + run * 0.16 + br * 0.015, -s * 0.1 * a, tw * 0.12); B('chest', 0.05 + br * 0.03 + run * 0.08, 0, 0);
    let hx = this.st === 'chase' ? -0.22 : 0.08, hz = tw * 0.7, hy = tw * 0.5 + (this.look || 0); if (k === 'nurse') { hz += Math.sin(T * 0.9) * 0.35; hy += Math.sin(T * 0.63) * 0.5 * (1 - r); } if (k === 'slk') hz += Math.sin(T * 0.5 + this.z) * 0.22; B('neck', hx * 0.5, hy * 0.4, hz * 0.4); B('head', hx, hy * 0.6, hz * 0.6);
    if (this.pose === 'clap') { const q = this.clapT > 0 ? Math.abs(Math.cos((0.62 - this.clapT) / 0.31 * Math.PI)) : 1; if (this.clapT > 0) this.clapT -= dt; for (const [n, m] of [['L', 1], ['R', -1]]) { B('upperarm' + n, -0.95, 0, m * (0.12 + q * 0.34)); B('forearm' + n, -0.55, 0, -m * (0.82 - q * 0.62)); B('hand' + n, -0.2, 0, -m * 0.16); } return; }
    if (this.pose === 'hold') { B('upperarmL', -0.5, 0, 0.1); B('upperarmR', -0.5, 0, -0.1); B('forearmL', -1.2, 0, -0.4); B('forearmR', -1.2, 0, 0.4); return; } if (this.pose === 'up') { B('upperarmL', -2.7, 0, 0.35); B('upperarmR', -2.7, 0, -0.35); return; } if (this.pose === 'point') { B('upperarmR', -1.45, 0, -0.1); B('upperarmL', 0, 0, 0.06); return; }
    const sw = 0.45 * a * (1 - r); for (const [n, m] of [['L', 1], ['R', -1]]) { B('upperarm' + n, s * m * sw - r * (1.25 + 0.12 * Math.sin(T * 5 + m)) + br * 0.02, 0, m * (0.07 + r * 0.12 + (k === 'slk' ? 0.1 : 0))); B('forearm' + n, -0.18 - r * 0.35 - Math.max(0, -s * m) * 0.4 * a, 0, -m * r * 0.18); B('hand' + n, r * 0.7 + tw * 0.4, 0, 0); }
    if (k === 'naddaha') this.y = 0.06 + Math.sin(T * 1.3) * 0.04; else this.y = skirt ? 0 : -Math.abs(c) * 0.03 * a;
  }
}

/* ---------- the running game ---------- */
export class Game {
  constructor(host, hud, opt) {
    this.hud = hud; this.opt = opt; this.W = new World(host, opt.q); this.W.calm = opt.calm; this.keys = {}; this.mv = { x: 0, y: 0 }; this.lk = { x: 0, y: 0 }; this.on = false; this.T = 0; this.raf = 0; this.slow = 0; this.nf = 0; this.bindKeys();
  }
  async start(def, args) {
    this.stop(); this.def = def; this.args = args; let M = this.M = def.level(args, this); this.mons = []; this.items = []; this.doors = []; this.uses = []; this.say_ = {}; this.over = false; this.hard = args.hard || 1; this.showAll = false; this.camera = null; this.chased = 0; this.got = {};
    await this.W.load([...(def.kinds || []), ...(M.kinds || []), 'hand']); this.mug_ = null; for (const k of def.kinds || []) this.W.loadFace(k).catch(() => {}); if (M.world) M = this.M = M.world.first(this); this.W.fx.dark = 1; Object.assign(this.W.fx, { fear: 0, red: 0, camera: 0, vhs: M.vhs || 0, grade: M.grade || [1, 1, 1] });
    this.grid(); this.W.build(M); this.hero = this.W.hero(); const s = M.start;
    this.P = { x: s.x, z: s.z, yaw: s.yaw || 0, pitch: 0, y: 1.62, gy: 0, vx: 0, vz: 0, r: Math.min(0.27, M.S * 0.24 + 0.08), st: 1, light: M.torch !== false, torch: M.torch !== false, bat: 1, crouch: false, hid: null, noise: 0, bob: 0, san: 1, roll: 0 };
    this.hands(); for (const p of M.items || []) this.addItem(p); for (const d of M.doors || []) this.addDoor(d); for (const u of M.uses || []) this.uses.push(u); for (const m of M.monsters || []) this.spawn(m.k, m.x, m.z, m.o);
    this.t0 = 0; this.on = true; this.paused = false; SND.init(); SND.loop('hum', M.hum ?? 0.12); SND.loop('drone', M.drone ?? 0.3, M.root || 55); if (M.wind) SND.loop('wind', M.wind); if (M.waterSnd) SND.loop('water', M.waterSnd); SND.ear.wall = (x, z) => !this.los(this.P.x, this.P.z, x, z);
    def.start && def.start(this); this.fear = new Fear(this); this.last = performance.now(); if (!this.raf) this.loop();
  }
  loop() { this.raf = requestAnimationFrame(() => this.loop()); const n = performance.now(); let dt = Math.min(0.05, (n - this.last) / 1000); const real = n - this.last; this.last = n; if (!this.on || this.paused || this.manual) return; this.autoQ(real); this.step(dt); this.W.render(this.T); }
  autoQ(ms) { if (document.hidden || ms > 400) return; this.slow = lerp(this.slow, ms, 0.03); if (++this.nf > 150 && this.slow > 34 && this.W.scale > 0.55) { this.W.scale = Math.max(0.5, this.W.scale - 0.15); this.W.resize(); this.nf = 60; this.slow = 20; } }
  stop() { this.on = false; SND.stopLoops(); if (document.pointerLockElement) document.exitPointerLock(); }
  destroy() { this.stop(); cancelAnimationFrame(this.raf); this.W.dispose(); }
  // ---------- grid ----------
  grid() {
    const M = this.M, { w, h, S } = M; this.blk = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) if (M.cell[i] === 1 || (M.deep && M.deep[i])) this.blk[i] = 1; this.box = {};
    // a finer walking map (about half a metre): monsters walk round furniture, and nothing that would close a way stays in the level
    const c = this.nc = S >= 1 ? Math.round(S / 0.5) : 1, W = this.nw = w * c, H = this.nh = h * c, s = this.ns = S / c, nv = this.nv = new Uint8Array(W * H), at = (x, z) => clamp(z / s | 0, 0, H - 1) * W + clamp(x / s | 0, 0, W - 1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) nv[j * W + i] = this.blk[(j / c | 0) * w + (i / c | 0)];
    const NOT = /glass|file|frame|poster|window|fuse$|bottle|key|cat|bowl|pipe|panel|bulb|balloons/, must = M.vetted ? [] : [M.start, ...(M.must || []), ...(M.items || []), ...(M.monsters || [])].map((q) => at(q.x, q.z)), KEEP = /exit|post|pedestal|kosha/, hide = (p) => (M.uses || []).some((u) => u.hide && hyp(u.x - p.x, u.z - p.z) < 0.3), seen = new Uint8Array(W * H), q = new Int32Array(W * H);
    const flood = () => { seen.fill(0); let n = 1, k = 0; q[0] = must[0]; seen[must[0]] = 1; while (k < n) { const v = q[k++], x = v % W; for (const o of [v - 1, v + 1, v - W, v + W]) if (o >= 0 && o < W * H && !seen[o] && !nv[o] && Math.abs(o % W - x) < 2) { seen[o] = 1; q[n++] = o; } } return n; };
    let open = M.vetted ? 0 : flood(); const drop = new Set(); for (const p of M.props.slice().sort((a, b) => hide(b) - hide(a) || KEEP.test(b.k) - KEEP.test(a.k))) {
      if (p.ghost || (p.y || 0) > 0.8 || NOT.test(p.k)) continue; const b = this.boxOf(p); if (!b) continue; const g = S < 1 ? 0.12 : 0.22, own = []; for (let j = Math.max(0, Math.floor((b[1] - g) / s)); j <= Math.min(H - 1, Math.floor((b[3] + g) / s)); j++) for (let i = Math.max(0, Math.floor((b[0] - g) / s)); i <= Math.min(W - 1, Math.floor((b[2] + g) / s)); i++) { const x = (i + 0.5) * s, z = (j + 0.5) * s, k = j * W + i; if (!nv[k] && x > b[0] - g && x < b[2] + g && z > b[1] - g && z < b[3] + g) { nv[k] = 1; own.push(k); } }
      if (M.vetted) { this.solid(p, b); continue; } const n = flood(); if (!M.fixed && !KEEP.test(p.k) && (open - n > own.length + 5 || must.some((k) => !seen[k]))) { own.forEach((k) => { nv[k] = 0; }); drop.add(p); continue; } open = n; this.solid(p, b);
    }
    if (drop.size) { M.props = M.props.filter((p) => !drop.has(p)); M.uses = (M.uses || []).filter((u) => !u.hide || ![...drop].some((p) => hyp(u.x - p.x, u.z - p.z) < 0.3)); }
    this.free = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!this.blk[j * w + i]) this.free.push([i, j]);
  }
  boxOf(p) { const q = this.W.props[p.k] && this.W.props[p.k].boundingBox; if (!q) return null; const s = p.s || 1, c = Math.abs(Math.cos(p.ry || 0)), n = Math.abs(Math.sin(p.ry || 0)), ax = Math.max(-q.min.x, q.max.x) * s, az = Math.max(-q.min.z, q.max.z) * s; return p.r ? [p.x - p.r, p.z - p.r, p.x + p.r, p.z + p.r] : [p.x - ax * c - az * n, p.z - ax * n - az * c, p.x + ax * c + az * n, p.z + ax * n + az * c]; }
  solid(p, b) { const M = this.M, S = M.S; p.box = b; for (let j = Math.floor(b[1] / S); j <= Math.floor(b[3] / S); j++) for (let i = Math.floor(b[0] / S); i <= Math.floor(b[2] / S); i++) { const k = j * M.w + i; (this.box[k] = this.box[k] || []).push(b); if (S < 1 && i >= 0 && j >= 0 && i < M.w && j < M.h) { const cx = (i + 0.5) * S, cz = (j + 0.5) * S; if (cx > b[0] - 0.12 && cx < b[2] + 0.12 && cz > b[1] - 0.12 && cz < b[3] + 0.12) this.blk[k] = 1; } } }
  shut(k) { const c = this.nc, W = this.nw; return this.nv[k] || this.M.cell[((k / W | 0) / c | 0) * this.M.w + ((k % W) / c | 0)] === 2; }
  nearFree(x, z) { const W = this.nw, H = this.nh, s = this.ns, i = clamp(x / s | 0, 0, W - 1), j = clamp(z / s | 0, 0, H - 1); if (!this.shut(j * W + i)) return j * W + i; let b = -1, bd = 1e9; for (let r = 1; r < 6 && b < 0; r++) for (let n = -r; n <= r; n++) for (let m = -r; m <= r; m++) { if (Math.max(Math.abs(n), Math.abs(m)) !== r) continue; const a = i + m, c = j + n; if (a < 0 || c < 0 || a >= W || c >= H || this.shut(c * W + a)) continue; const X = (a + 0.5) * s, Z = (c + 0.5) * s, d = hyp(X - x, Z - z); if (d < bd && this.los(x, z, X, Z)) { bd = d; b = c * W + a; } } return b; }
  clear(x, z, X, Z) { const d = hyp(X - x, Z - z), n = Math.ceil(d / (this.ns * 0.4)); for (let i = 1; i <= n; i++) { const a = x + (X - x) * i / n, b = z + (Z - z) * i / n; for (const [u, v] of [[0.12, 0.12], [-0.12, 0.12], [0.12, -0.12], [-0.12, -0.12]]) { const I = (a + u) / this.ns | 0, J = (b + v) / this.ns | 0; if (this.shut(J * this.nw + I)) return false; } } return true; }
  wall(i, j) { const M = this.M; if (i < 0 || j < 0 || i >= M.w || j >= M.h) return true; const k = j * M.w + i; return M.cell[k] === 1 || (M.deep && M.deep[k]) || M.cell[k] === 2; }
  los(x, z, X, Z) { const M = this.M, S = M.S, d = hyp(X - x, Z - z), n = Math.ceil(d / (S * 0.3)); for (let i = 1; i < n; i++) { const a = Math.floor((x + (X - x) * i / n) / S), b = Math.floor((z + (Z - z) * i / n) / S); if (a < 0 || b < 0 || a >= M.w || b >= M.h) return false; const c = M.cell[b * M.w + a]; if ((c === 1 && !(M.water && M.water[b * M.w + a])) || c === 2) return false; } return true; }
  route(x, z, X, Z) {   // shortest way over the fine map, with the corners pulled straight
    const W = this.nw, H = this.nh, s = this.ns, A = this.nearFree(x, z), Bk = this.nearFree(X, Z); if (A < 0 || Bk < 0) return null; const direct = this.nv[clamp(Z / s | 0, 0, H - 1) * W + clamp(X / s | 0, 0, W - 1)]; if (A === Bk) return [[X, Z]];
    const pr = this._pr && this._pr.length === W * H ? this._pr : (this._pr = new Int32Array(W * H)), q = this._q && this._q.length === W * H ? this._q : (this._q = new Int32Array(W * H)); pr.fill(-1); q[0] = Bk; pr[Bk] = Bk; let hd = 0, n = 1, ok = false; while (hd < n) { const c = q[hd++]; if (c === A) { ok = true; break; } const ci = c % W; for (const k of [c - 1, c + 1, c - W, c + W]) { if (k < 0 || k >= W * H || pr[k] >= 0 || Math.abs(k % W - ci) > 1 || this.shut(k)) continue; pr[k] = c; q[n++] = k; } } if (!ok) return null;
    const P = []; let c = A; while (c !== Bk) { c = pr[c]; P.push([(c % W + 0.5) * s, ((c / W | 0) + 0.5) * s]); } if (!direct) P[P.length - 1] = [X, Z]; const out = []; let at = [x, z], i = 0; if (this.nv[clamp(z / s | 0, 0, H - 1) * W + clamp(x / s | 0, 0, W - 1)]) { at = [(A % W + 0.5) * s, ((A / W | 0) + 0.5) * s]; out.push(at); }
    while (i < P.length) { let j = Math.min(P.length - 1, i + 14); while (j > i && !this.clear(at[0], at[1], P[j][0], P[j][1])) j--; out.push(P[j]); at = P[j]; i = j + 1; } return out;
  }
  field(x, z) { const M = this.M, { w, h, S } = M, d = new Int32Array(w * h).fill(-1), s = (z / S | 0) * w + (x / S | 0), q = [s]; d[s] = 0; let hd = 0; while (hd < q.length) { const c = q[hd++], ci = c % w, cj = c / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = ci + a, j = cj + b, k = j * w + i; if (i < 0 || j < 0 || i >= w || j >= h || d[k] >= 0 || this.blk[k]) continue; d[k] = d[c] + 1; q.push(k); } } return d; }
  randCell(x, z, near) { const S = this.M.S, F = this.field(x, z); for (let t = 0; t < 60; t++) { const c = this.free[Math.random() * this.free.length | 0], X = (c[0] + 0.5) * S, Z = (c[1] + 0.5) * S; if (F[c[1] * this.M.w + c[0]] < 0) continue; if (near) { const d = hyp(X - near[0], Z - near[1]); if (d < near[2] || d > near[3]) continue; } return [X, Z]; } return [x, z]; }
  // ---------- a world with no end: only the piece around you is built, and it moves with you ----------
  roam() {
    const M = this.M, S = M.S, P = this.P, E = M.world, di = Math.floor(P.x / S) - (M.w >> 1), dj = Math.floor(P.z / S) - (M.h >> 1); if (P.hid || Math.max(Math.abs(di), Math.abs(dj)) < 9) return;
    const N = E.window(this, E.cx + di, E.cy + dj), dx = di * S, dz = dj * S, far = N.w * S; P.x -= dx; P.z -= dz;
    for (const m of this.mons) { m.x -= dx; m.z -= dz; m.path = m.wt = null; if (m.tx !== undefined) { m.tx -= dx; m.tz -= dz; } if (m.x < S * 2 || m.z < S * 2 || m.x > far - S * 2 || m.z > far - S * 2) m.remove(); else m.place(); } this.mons = this.mons.filter((m) => !m.dead);
    const off = (o) => { o.parent && o.parent.remove(o); o.material.dispose(); }; for (const it of this.items) { off(it.m); off(it.b); } for (const d of this.doors) { d.g.parent.remove(d.g); d.m.material.dispose(); } this.items = []; this.doors = []; this.uses = N.uses; this.near_ = this.hold_ = null;
    this.M = N; for (const d of N.doors) this.addDoor(d); this.grid(); this.W.build(N, true); for (const p of N.items) this.addItem(p); E.people(this, 14);
  }
  // ---------- things ----------
  spawn(k, x, z, o) { const m = new Monster(this, k, x, z, o); this.mons.push(m); return m; }
  addItem(p) { const m = this.W.prop(p.k); m.scale.setScalar(p.s || 1.5); const it = Object.assign({ m, y: p.y ?? 0.75 }, p); m.position.set(p.x, it.y, p.z); it.b = this.W.blob(0.4); it.b.position.set(p.x, 0.02, p.z); this.items.push(it); return it; }
  addDoor(d) { const M = this.M; M.cell[d.j * M.w + d.i] = 2; d.g = new THREE.Group(); const m = this.W.prop('door'), S = M.S; m.scale.set(S / 0.9, M.H / 2.08, 1); d.g.add(m); m.position.x = -S / 2; d.g.position.set((d.i + 0.5) * S, 0, (d.j + 0.5) * S); d.g.rotation.y = d.v ? Math.PI / 2 : 0; if (d.lock) m.material.uniforms.uTint.value.set(1.6, 0.55, 0.45); this.W.root.add(d.g); d.m = m; d.x = d.g.position.x; d.z = d.g.position.z; if (d.open) { M.cell[d.j * M.w + d.i] = 0; d.a = 1.75; m.rotation.y = d.a; } this.doors.push(d); }
  open(d) { d.open = true; if (d.key) this.M.world.opened.add(d.key); this.M.cell[d.j * this.M.w + d.i] = 0; SND.play('door', d); this.noise(d.x, d.z, 6); }
  noise(x, z, r) { this.P.noise = Math.max(this.P.noise, Math.min(1, r / 16)); for (const m of this.mons) m.hearNoise(x, z, r); }
  say(k, sec = 3.4) { const t = this.def.txt && this.def.txt[k] || TXT[k] || k; this.hud.say(t, sec); }
  goal(t) { this.hud.goal(t); }
  hands() { const P = new THREE.Group(); this.hd = P; P.visible = false; this.W.fp.add(P); const mk = (s) => { const b = this.W.body('hand'); b.g.parent.remove(b.g); const o = new THREE.Group(); b.g.rotation.set(0, 0, 0); o.add(b.g); b.g.rotation.z = Math.PI; b.g.rotation.y = Math.PI; o.scale.set(s, 1, 1); b.mat.side = THREE.DoubleSide; P.add(o); return o; }; if (this.hL) { this.W.fp.children.filter((c) => c !== P).forEach((c) => this.W.fp.remove(c)); } this.hR = mk(1); this.hL = mk(-1); this.clapT = 0; }
  clapAnim() { this.clapT = 0.28; SND.play('clap'); }
  // ---------- one frame ----------
  step(dt) {
    let M = this.M; const P = this.P, W = this.W, T = (this.T += dt); this.t0 += dt; if (!this.over) { W.fx.dark = Math.max(0, W.fx.dark - dt * 0.9); this.move(dt); if (M.world) { this.roam(); M = this.M; } }
    SND.ear.x = P.x; SND.ear.z = P.z; SND.ear.yaw = P.yaw;
    let near = 99; for (const m of this.mons) { if (m.dead) continue; if (!this.over || m === this.killer) { if (!this.over) m.update(dt, T); } if (m.fade > 0.3 && m.st !== 'off') near = Math.min(near, m.dist()); } this.mons = this.mons.filter((m) => !m.dead); this.near = near;
    for (const it of this.items) { if (it.got) continue; if (!it.still) { it.m.rotation.y = T * 1.4 + it.x; it.m.position.y = it.y + Math.sin(T * 2.2 + it.x) * 0.05; it.m.material.uniforms.uEmis.value = 0.35 + 0.2 * Math.sin(T * 3); } if (!this.over && !it.lock && !P.hid && hyp(it.x - P.x, it.z - P.z) < (it.reach || 0.95) && this.los(P.x, P.z, it.x, it.z)) this.take(it); }
    for (const d of this.doors) if (d.open && (d.a || 0) < 1.75) { d.a = Math.min(1.75, (d.a || 0) + dt * 2.4); d.m.rotation.y = d.a; }
    if (!this.over) { this.def.tick && this.def.tick(this, dt, T); if (this.over) return; this.useCheck(); }
    const real = this.mons.filter((m) => !m.fk && m.fade > 0.3 && m.st !== 'off'), hunt = real.some((m) => m.st === 'chase'), known = hunt || this.def.noisebar || real.some((m) => m.dist() < 9 && this.los(m.x, m.z, P.x, P.z));
    if (near < 9 && known) { this.hb = (this.hb || 0) - dt; if (this.hb < 0) { this.hb = lerp(0.42, 1.1, clamp((near - 1.5) / 7, 0, 1)); SND.play('beat', null, clamp(1.2 - near / 9, 0.15, 1)); } }   // your heart only knows what you know…
    const hush = !this.over && near < 6 && !known; if (hush !== !!this.hush && !this.fear.run) { this.hush = hush; SND.duck(hush ? 0.25 : 1, 1.5); }   // …but if the room goes silent, something is close
    if (!this.over) this.fear.tick(dt);
    const f = W.fx, chase = this.mons.some((m) => m.st === 'chase' && m.fade > 0.3); f.kick = Math.max(0, (f.kick || 0) - dt * 1.2); f.fear = lerp(f.fear, clamp((1 - near / 7) * 0.6 + (chase ? 0.35 : 0) + (1 - P.san) * 0.55 + f.kick * 0.8, 0, 1.2) * (this.opt.calm ? 0.35 : 1), 0.06); SND.loop('static', clamp((0.42 - P.san) * 0.35, 0, 0.14));
    W.U.uGlow.value = (M.glow ?? 0.035) * this.fear.glow * (P.hid ? 0.4 : 1) * (W.mode === '3d' ? 1 : 2.4); const tc = P.light && P.torch && !P.hid ? (P.bat < 0.12 && Math.sin(T * 31) > 0.3 ? 0.15 : 1) * (M.torchI || 2.5) * this.fear.torch * (this.fear.lv > 0.75 && !this.fear.run && Math.sin(T * 23) + Math.sin(T * 7.7) > 1.75 ? 0.35 : 1) : 0; W.U.uFC.value.set(tc, tc * 0.93, tc * 0.78); if (this.fear.flash) W.U.uFC.value.set(2.6, 2, 1.7);
    W.tickLamps(T); if (W.waterM) W.waterM.position.y = (M.waterY ?? 0.18) + Math.sin(T * 0.8) * 0.012; W.place(P); this.hero.set(P, T, P.sp > 0.4); this.hero.m.visible = this.hero.m.visible && !P.hid; this.handAnim(dt); this.hud.frame(this);
  }
  handAnim(dt) { this.clapT = Math.max(0, this.clapT - dt); const v = this.clapT > 0 && this.W.mode === '3d'; this.hd.visible = v; if (!v) return; const k = this.clapT / 0.28, o = 0.04 + 0.2 * Math.abs(Math.cos((1 - k) * Math.PI * 0.95 + 0.4)); for (const [h, s] of [[this.hR, 1], [this.hL, -1]]) { h.position.set(s * o, -0.21 - k * 0.02, -0.42); h.rotation.set(-0.35, s * -0.5 * 0, s * -(0.1 + o * 1.3)); } }
  move(dt) {
    const P = this.P, M = this.M, k = this.keys, W = this.W; let mx = this.mv.x + (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), my = this.mv.y + (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0); const pad = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); let run = k.ShiftLeft || k.ShiftRight || this.runB;
    if (pad) { const d = (v) => (Math.abs(v) > 0.18 ? v : 0); mx += d(pad.axes[0]); my += d(pad.axes[1]); this.lk.x += d(pad.axes[2] || 0) * 950 * dt; this.lk.y += d(pad.axes[3] || 0) * 600 * dt; run = run || pad.buttons[10]?.pressed || pad.buttons[6]?.pressed; const b = (i, f) => { const p = pad.buttons[i]?.pressed; if (p && !(this.pb || {})[i]) f(); (this.pb = this.pb || {})[i] = p; }; b(0, () => this.act('use')); b(2, () => this.act('main')); b(3, () => this.act('torch')); b(1, () => this.act('crouch')); }
    const l = hyp(mx, my); if (l > 1) { mx /= l; my /= l; } if (this.def.pull) { const q = this.def.pull(this, dt); if (q) { this.pullV = q; } else this.pullV = null; } const flat = W.mode !== '3d';
    if (!flat) { P.yaw -= this.lk.x * 0.0023 * this.opt.sens; P.pitch = clamp(P.pitch - this.lk.y * 0.0023 * this.opt.sens, -1.45, 1.45); } this.lk.x = this.lk.y = 0;
    if (P.hid) { P.sp = 0; P.y = lerp(P.y, 1.45, 0.2); P.x = lerp(P.x, P.hid.ix, 0.25); P.z = lerp(P.z, P.hid.iz, 0.25); P.st = Math.min(1, P.st + dt * 0.25); P.noise = Math.max(0, P.noise - dt); return; }
    const want = l > 0.1, canRun = run && want && P.st > 0.02 && !P.crouch && !P.tired, wet = M.water && M.water[(P.z / M.S | 0) * M.w + (P.x / M.S | 0)]; let sp = (P.crouch ? 1.25 : canRun ? 4.5 : 2.45) * (wet ? 0.72 : 1) * (this.slowK || 1); P.st = clamp(P.st + (canRun ? -dt * 0.17 : dt * (want ? 0.09 : 0.16)), 0, 1); if (P.st <= 0.02) { P.tired = true; SND.play('breath'); } if (P.st > 0.3) P.tired = false;
    let wx, wz; if (flat) { wx = mx; wz = my; if (want && !this.aim) P.yaw += angd(P.yaw, Math.atan2(-mx, -my)) * Math.min(1, dt * 10); if (this.aim) P.yaw += angd(P.yaw, this.aim()) * Math.min(1, dt * 14); } else { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); wx = mx * c + my * s; wz = -mx * s + my * c; }
    P.vx = lerp(P.vx, wx * sp * Math.min(1, l || 0), Math.min(1, dt * 11)); P.vz = lerp(P.vz, wz * sp * Math.min(1, l || 0), Math.min(1, dt * 11)); let vx = P.vx, vz = P.vz; if (this.pullV) { vx += this.pullV[0]; vz += this.pullV[1]; }
    const ox = P.x, oz = P.z; this.slide(P, vx * dt, vz * dt); const mv = hyp(P.x - ox, P.z - oz) / Math.max(dt, 1e-4); P.sp = mv; const pit = M.pit ? M.pit[(P.z / M.S | 0) * M.w + (P.x / M.S | 0)] || 0 : 0; P.gy = lerp(P.gy, -pit, 0.18);
    const b0 = Math.floor(P.bob); P.bob += mv * dt * (canRun ? 0.62 : 0.72); if (Math.floor(P.bob) !== b0 && mv > 0.5) { const s = wet ? 'splash' : M.stepS || 'hard'; SND.play(s, null, P.crouch ? 0.18 : canRun ? 0.9 : 0.45); const r = (P.crouch ? 0.8 : canRun ? 11 : 4) * (wet ? 1.5 : 1) * (M.quiet || 1); this.noise(P.x, P.z, r); }
    P.noise = Math.max(0, P.noise - dt * 0.7); const bb = Math.min(1, mv / 2.4); P.y = lerp(P.y, (P.crouch ? 0.95 : 1.62) + P.gy, 0.18) + Math.abs(Math.sin(P.bob * Math.PI)) * 0.012 * bb; P.bx = 0; P.roll = Math.sin(P.bob * Math.PI) * 0.004 * bb + this.W.fx.fear * Math.sin(this.T * 0.9) * 0.012;
    if (P.light && P.torch && M.battery) P.bat = Math.max(0, P.bat - dt / M.battery); if (P.bat <= 0) P.light = false;
  }
  slide(P, dx, dz) {   // walls and furniture: a round body that slides along, never through and never stuck on air
    const S = this.M.S, r = P.r, n = Math.max(1, Math.ceil(hyp(dx, dz) / 0.12)); for (let s = 0; s < n; s++) {
      P.x += dx / n; P.z += dz / n; for (let it = 0; it < 2; it++) { const a = Math.floor(P.x / S), b = Math.floor(P.z / S), R = [], q = Math.ceil((r + 0.02) / S); for (let j = b - q; j <= b + q; j++) for (let i = a - q; i <= a + q; i++) { if (this.wall(i, j)) R.push([i * S, j * S, i * S + S, j * S + S]); const B = this.box[j * this.M.w + i]; if (B) for (const x of B) if (!R.includes(x)) R.push(x); }
        for (const B of R) { const cx = clamp(P.x, B[0], B[2]), cz = clamp(P.z, B[1], B[3]); let ex = P.x - cx, ez = P.z - cz, d = hyp(ex, ez); if (d >= r) continue; if (d < 1e-5) { const o = [P.x - B[0], B[2] - P.x, P.z - B[1], B[3] - P.z], m = o.indexOf(Math.min(...o)); if (m === 0) P.x = B[0] - r; else if (m === 1) P.x = B[2] + r; else if (m === 2) P.z = B[1] - r; else P.z = B[3] + r; } else { P.x += ex / d * (r - d); P.z += ez / d * (r - d); } } }
    }
  }
  useCheck() {   // what "use" would do right now
    const P = this.P; let best = null, bd = 9; if (P.hid) { this.near_ = { t: TXT.out, f: () => this.unhide() }; return this.hud.prompt(TXT.out); }
    const look = (x, z, r) => { const d = hyp(x - P.x, z - P.z); if (d > r) return 9; if (this.W.mode === '3d' && d > 0.8) { const a = Math.atan2(-(x - P.x), -(z - P.z)); if (Math.abs(angd(P.yaw, a)) > 0.95) return 9; } return d; };
    for (const u of this.uses) { if (u.off || (typeof u.t === 'function' && !u.t(this))) continue; const d = look(u.x, u.z, u.r || 1.7) - (u.pri || 0); if (d < bd && d < 8) { bd = d; best = u; } } for (const d of this.doors) if (!d.open) { const q = look(d.x, d.z, this.M.S * 0.5 + 1.1); if (q < bd) { bd = q; best = { t: d.lock ? TXT.unlock : TXT.open, f: () => { if (d.lock && !(this.got.key > 0)) { SND.play('locked', d); this.say('needkey'); return; } if (d.lock) this.got.key--; this.open(d); } }; } }
    this.near_ = best; this.hud.prompt(best ? (typeof best.t === 'function' ? best.t(this) : best.t) : null, best && best.hold ? (this.hold_ === best ? this.holdT / best.hold : 0) : null);
    if (best && best.hold && this.useDown) { if (this.hold_ !== best) { this.hold_ = best; this.holdT = 0; } this.holdT += 1 / 60; if (this.holdT >= best.hold) { this.useDown = false; this.hold_ = null; best.f(this, best); } } else this.hold_ = null;
  }
  act(a, down = true) {
    if (!this.on || this.paused || this.over) return; const P = this.P; if (a === 'use') { this.useDown = down; if (down && this.near_ && !this.near_.hold) this.near_.f(this, this.near_); } if (!down) return;
    if (a === 'torch' && this.def.torch) return this.def.torch(this); if (a === 'torch') { if (!P.torch) return; if (P.bat <= 0) { SND.play('locked'); return this.say('nobat'); } P.light = !P.light; SND.play('tick'); } if (a === 'crouch') P.crouch = !P.crouch; if (a === 'main') this.def.main && this.def.main(this);
  }
  hideIn(u) { const P = this.P; if (this.mons.some((m) => m.st === 'chase' && m.lost < 0.4 && m.dist() < 6)) { this.say('watched'); return; } P.hid = u; P.back = [P.x, P.z]; u.ix = u.x; u.iz = u.z; SND.play('door', null, 0.5); if (this.W.mode === '3d') P.yaw = u.yaw ?? P.yaw; }
  unhide() { const P = this.P; [P.x, P.z] = P.back; P.hid = null; SND.play('door', null, 0.5); }
  take(it) { it.got = true; if (it.key) this.M.world.taken.add(it.key); it.m.visible = false; it.b.visible = false; this.got[it.k] = (this.got[it.k] || 0) + 1; SND.play('pick'); if (it.k === 'bottle') { this.P.san = Math.min(1, this.P.san + 0.45); this.P.st = 1; this.say('drink'); } this.def.item && this.def.item(this, it); if (this.t0 > 15 && Math.random() < 0.4) this.fear.soon(1 + Math.random() * 2.5); this.hud.count(this); }
  scareFx() { if (!this.opt.calm) this.W.fx.kick = 1; SND.play('sting'); }
  /* puts a face in front of your eyes. size < 1 makes it smaller AND nearer: it looks the same but no wall can cover it */
  loom(m, yaw, d, t, size = 1) {
    const P = this.P, V = this._v || (this._v = new THREE.Vector3()); m.g.visible = true; m.fade = 1; m.mat.uniforms.uFade.value = 1; m.mat.transparent = false; m.mat.uniforms.uEmis.value = 0.5; m.g.scale.setScalar(size); m.sh.visible = false; const ex = P.x, ey = P.y, ez = P.z, tx = ex - Math.sin(yaw) * d * size, tz = ez - Math.cos(yaw) * d * size;
    if (d < 1.05) {   // near enough: the real face
      if (!this.mug_ || this.mug_.k !== m.kind) { this.unmask(); const f = this.W.mug(m.kind); if (f) this.mug_ = { k: m.kind, f, t0: t, tilt: (Math.random() - 0.5) * 0.7, u: f.material.uniforms, bad: 1 }; }
      if (this.mug_) {
        const { f, u, tilt } = this.mug_, q = Math.max(0.22, d * 0.43), n = this.mug_.n = (this.mug_.n || 0) + 1, a = Math.min(1, n / 9), j = () => (Math.random() - 0.5) * 0.03; m.g.visible = false; f.visible = true; f.position.set(ex - Math.sin(yaw) * q, ey + 0.012 + P.pitch * q + j() * 0.4, ez - Math.cos(yaw) * q); f.rotation.set(-0.12 + j(), yaw + j() * 2, tilt * a + j() * 1.5, 'YXZ');
        u.uT.value = t; u.uJaw.value = 0.25 + 0.95 * a + 0.12 * Math.sin(t * 3); u.uBad.value = n % 11 < 3 ? 1 : 0.15; u.uLit.value = n % 13 === 6 ? 0.15 : 1; u.uSide.value = tilt < 0 ? 1 : -1; return;
      }
    }
    m.x = tx; m.z = tz; m.yaw = yaw; m.y = 0; m.frozen = false; m.ar = 1; const st = m.st; m.st = 'chase'; m.v = 0; m.anim(0.016, t); m.st = st; m.y = 0; m.place(); m.g.updateMatrixWorld(true); if (m.B.head) { m.B.head.b.getWorldPosition(V); m.x += tx - V.x; m.z += tz - V.z; m.y = ey - 0.09 * size - V.y; } else m.y = ey - m.K.h * 0.87 * size; m.place(); m.sh.visible = false;
  }
  unmask() { if (this.mug_) { const f = this.mug_.f; f.parent && f.parent.remove(f); f.material.dispose(); this.mug_ = null; } }
  /* caught. Everything stops for a breath, and then each of them has its own way */
  die(m) {
    if (this.over || this.god) return; this.fear.end(); this.over = true; this.killer = m; this.on = true; SND.stopLoops(); const W = this.W, P = this.P, calm = this.opt.calm; if (W.mode !== '3d') { W.view('3d'); this.back = true; } this.hud.prompt(null); P.hid = null; m.pose = m.pose === 'clap' ? '' : m.pose; m.st = 'chase'; m.g.visible = false;
    const t0 = performance.now(), yaw = Math.atan2(-(m.x - P.x), -(m.z - P.z)), y0 = P.yaw, p0 = P.pitch, k = m.kind, Y = 1.6 + P.gy, near = k === 'crawler' ? 0.95 : 0.55, hit = calm ? 0.05 : { slk: 0.42, crawler: 0.5, guest: 1.15, wax: 0.95, nurse: 1.05, naddaha: 1.25 }[k] || 0.4, end = hit + 1.25, ev = [];
    const at = (t, f) => ev.push([t, f]); at(hit, () => { SND.play('scare', null, calm ? 0.3 : 1, k); if (!calm) { SND.play('jolt', null, 0.7); navigator.vibrate && navigator.vibrate([220, 60, 300]); } });
    if (!calm) { if (k === 'slk') at(0, () => SND.play('thump', null, 0.7)); if (k === 'crawler') { at(0, () => SND.play('thump')); at(0.12, () => SND.play('skitter', null, 1.4)); } if (k === 'guest') { at(0.25, () => SND.play('clap', null, 1.3)); at(0.6, () => SND.play('clap', null, 1.3)); } if (k === 'wax') for (const t of [0, 0.32, 0.6]) at(t, () => SND.play('stone', null, 1.4)); if (k === 'nurse') { at(0, () => SND.play('ear')); at(0.6, () => SND.play('breath', null, 2)); } if (k === 'naddaha') at(0, () => SND.play('whisper', null, 1.4)); }
    const f = () => {
      if (this.killer !== m) return; const t = (performance.now() - t0) / 1000, h = t - hit; while (ev.length) { const i = ev.findIndex((e) => e[0] <= t); if (i < 0) break; ev.splice(i, 1)[0][1](); }
      let d = 9, dk = 0, li = 1; const q = Math.min(1, t / hit), s = calm ? 0 : h > 0 ? 0.05 * Math.max(0.2, 1 - h) : 0.006;
      if (calm) { d = lerp(1.8, 1.1, Math.min(1, t * 3)); P.yaw = yaw; P.pitch = 0; }
      else if (k === 'crawler') { P.y = lerp(Y, 0.42 + P.gy, Math.min(1, t * 5)); P.pitch = lerp(p0, 0.1, q); P.yaw = y0 + angd(y0, yaw) * q; d = h > 0 ? lerp(1.5, near, Math.min(1, h * 9)) : lerp(3.6, 2, q); li = h > 0 ? 1 : 0.35; }   // pulls you down, then climbs onto you
      else if (k === 'guest' || k === 'nurse') { const e = Math.min(1, t / (hit * 0.85)), v = e * e * (3 - 2 * e); P.yaw = y0 + angd(y0, yaw) * v; P.pitch = p0 * (1 - v); d = h > 0 ? near : 9; li = h > 0 ? 1 : 0.25; if (k === 'guest' && t > 0.6 && h < 0) dk = 1; }   // your own head turns to look
      else if (k === 'wax') { P.yaw = y0 + angd(y0, yaw) * Math.min(1, t * 7); P.pitch = 0; d = h > 0 ? near : t < 0.32 ? 2.6 : t < 0.6 ? 1.7 : 1.05; if (h < 0 && (t < 0.12 || Math.abs(t - 0.32) < 0.06 || Math.abs(t - 0.6) < 0.06 || t > 0.8)) dk = 1; }   // every blink it is nearer
      else if (k === 'naddaha') { P.yaw = y0 + angd(y0, yaw) * Math.min(1, t * 3); P.pitch = 0; P.y = lerp(Y, Y - 0.5, q); d = h > 0 ? near : lerp(2.8, 0.95, q * q); li = h > 0 ? 1 : 0.45; }   // she comes slowly, and smiles
      else { P.yaw = yaw; P.pitch = 0; d = h > 0 ? lerp(1.4, near, Math.min(1, h * 12)) : 9; if (h < 0) dk = 1; if (h > 0.55) d = near - 0.1 * Math.min(1, (h - 0.55) * 8); }   // black. Then all of it at once
      P.roll = (Math.random() - 0.5) * s * 2; this.loom(m, P.yaw + (k === 'crawler' || h > 0 || calm ? 0 : angd(P.yaw, yaw)), d, this.T + t * (h > 0 ? 8 : 2), 0.34); if (d >= 9) m.g.visible = false; const py = P.y; P.y += (Math.random() - 0.5) * s;
      W.fx.red = h > 0 ? (calm ? 0.2 : 0.75) : 0; W.fx.fear = h > 0 ? (calm ? 0.2 : 1.1) : 0.5; W.fx.dark = t > end - 0.3 ? Math.min(1, (t - end + 0.3) * 4) : dk; W.U.uFC.value.set(2.6 * li, 2 * li, 1.7 * li); W.place(P); P.y = py; if (t < end) requestAnimationFrame(f); else { this.killer = null; P.roll = 0; this.unmask(); this.end(false); }
    }; f();
  }
  lose(why) { if (this.over) return; this.over = true; SND.play('bad'); this.why = why; this.fadeEnd(false); }
  win(o = {}) { if (this.over) return; this.over = true; SND.play('good'); this.fadeEnd(true, o); }
  fadeEnd(w, o) { const t0 = performance.now(), f = () => { const t = (performance.now() - t0) / 900; this.W.fx.dark = Math.min(1, t); if (t < 1) requestAnimationFrame(f); else this.end(w, o); }; f(); }
  end(w, o = {}) { if (this.back) { this.back = false; this.W.view(this.opt.view); } this.on = false; SND.stopLoops(); if (document.pointerLockElement) document.exitPointerLock(); this.hud.end(w, this, o); }
  setView(v) { this.opt.view = v; if (this.M) this.W.view(v); if (v !== '3d' && document.pointerLockElement) document.exitPointerLock(); }
  bindKeys() {
    const K = this.keys; this._kd = (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.repeat) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); return; } K[e.code] = true; if (/Arrow|Space|Tab/.test(e.code) && this.on) e.preventDefault(); if (e.code === 'KeyE') this.act('use'); if (e.code === 'KeyF') this.act('torch'); if (e.code === 'KeyC' || e.code === 'ControlLeft') this.act('crouch'); if (e.code === 'Space') this.act('main'); };
    this._ku = (e) => { K[e.code] = false; if (e.code === 'KeyE') this.act('use', false); }; addEventListener('keydown', this._kd); addEventListener('keyup', this._ku); addEventListener('blur', () => { for (const k in K) K[k] = false; });
  }
}
let EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) { /* private mode */ }
export const isEN = () => EN; export const L = (ar, en) => (EN ? en : ar);
export const TXT = { peek: L('واقف قدام الباب… ما تتحركش', 'It is right outside… do not move'), out: L('اطلع', 'Get out'), open: L('افتح الباب', 'Open the door'), unlock: L('الباب مقفول بمفتاح', 'Locked door'), needkey: L('محتاج مفتاح', 'You need a key'), nobat: L('البطارية خلصت', 'The battery is dead'), watched: L('شايفك! ما ينفعش تستخبى قدامه', 'It sees you! You cannot hide now'), drink: L('ميّة… أعصابك هديت', 'Water… your nerves calm down') };
export { THREE, lerp, clamp, SND, hyp, angd, TAU };
