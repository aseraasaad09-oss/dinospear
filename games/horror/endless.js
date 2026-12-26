/* DINOSPEAR HORROR · endless V01 — a world with no end. The first area repeats for ever in every direction, and every other
   player owns one area of the same size in it. Only the 60×60 cells around the player exist at any moment; when the player
   walks away from the middle, engine.js (roam) asks for the next piece and everything moves with it. */
import { L, hyp } from './engine.js';
import { THEMES, blank, fromMaker, gates } from './gen.js';
const N = 60, HALF = N >> 1, S = 1.5, MONS = 4, FOG = 0.042;
const hash = (a, b, c = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263) ^ Math.imul(c + 13, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/* where the players' areas go: next to the first area, then further out */
export const SLOTS = (() => { const o = []; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x || y) o.push([x, y]); return o.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]) || Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); })();
function flip(V, fx, fy) {   // the same area seen in a mirror
  if (!fx && !fy) return V; const { w, h } = V; let g = ''; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g += V.g[(fy ? h - 1 - y : y) * w + (fx ? w - 1 - x : x)];
  return { ...V, g, o: V.o.map(([id, i, j, r, t]) => { if (fx) { i = w - 1 - i; r = (4 - r) % 4; } if (fy) { j = h - 1 - j; r = (6 - r) % 4; } return [id, i, j, r, t]; }) };
}
export class Endless {
  constructor(P) {
    const A = this.A = P.L[0]; this.w = A.w; this.h = A.h; this.mix = P.e === 2; this.by = P.by; this.own = new Map(); this.made = new Map(); this.lamps = new Map(); this.taken = new Set(); this.opened = new Set(); this.home = [0, 0];
    (P.parts || []).forEach((p, i) => { const s = SLOTS[i]; if (!s) return; this.own.set(s.join(), p); if (p.me) this.home = s; }); this.seen = new Set([this.home.join()]);
    const all = [A, ...(P.parts || []).map((p) => p.V)]; this.themes = [...new Set(all.map((V) => V.t))]; this.zones = this.themes.map((t) => THEMES[t].z); this.kinds = [...new Set(all.flatMap((V) => V.o.map((o) => o[0])))]; this.exits = A.o.some((o) => o[0] === 'exit'); this.need = this.exits ? A.o.filter((o) => o[0] === 'fuse').length : 0;
  }
  stub() { return { world: this, kinds: this.kinds.filter((k) => /^(slk|crawler|nurse|wax|guest)$/.test(k)) }; }
  area(x, y) {   // which area is at this place of the world
    const p = this.own.get(x + ',' + y); if (p) return { V: p.V, by: p.by, fx: 0, fy: 0, part: 1 }; const m = this.mix && (x || y); return { V: this.A, by: this.by, fx: m ? +(hash(x, y, 1) < 0.5) : 0, fy: m ? +(hash(x, y, 2) < 0.5) : 0, mix: m };
  }
  level(G, a) {   // an area turned into rooms, once. Furniture that would block a way is taken out here, not while playing
    let by = this.made.get(a.V); if (!by) this.made.set(a.V, by = {}); const k = a.fx + a.fy * 2; if (by[k]) return by[k];
    const M = fromMaker(flip(a.V, a.fx, a.fy), S), g = gates(M.w, M.h).map(([i, j]) => ({ x: (i + 0.5) * S, z: (j + 0.5) * S })); M.must = [...g, M.start]; const was = G.M; G.M = M; G.grid(); G.M = was; return (by[k] = M);
  }
  first(G) { const [x, y] = this.home, M = this.level(G, this.area(x, y)), M2 = this.window(G, x * this.w + (M.start.x / S | 0), y * this.h + (M.start.z / S | 0)); M2.start = { x: (HALF + 0.5) * S, z: (HALF + 0.5) * S, yaw: M.start.yaw }; this.G = G; return M2; }
  window(G, cx, cy) {
    const { w, h } = this, x0 = cx - HALF, y0 = cy - HALF, ox = this.cx === undefined ? x0 : this.cx - HALF, oy = this.cy === undefined ? y0 : this.cy - HALF; this.cx = cx; this.cy = cy; const T = THEMES[this.A.t], M = blank(N, N, S, T.H, T.z), home = this.level(G, this.area(0, 0));
    Object.assign(M, { world: this, vetted: true, zones: this.zones, monsters: [], theme: T, title: '', need: this.need, x0, y0, exits: [], cand: [], waterY: home.waterY, waterCol: home.waterCol, glow: home.glow, vhs: home.vhs, root: home.root, hum: G.M && G.M.hum !== undefined ? G.M.hum : home.hum, stepS: G.M && G.M.stepS || home.stepS, amb: G.M && G.M.amb || home.amb, fog: G.M && G.M.fog || [...home.fog.slice(0, 3), Math.max(FOG, home.fog[3])] });
    const lamps = new Map();
    for (let sy = Math.floor(y0 / h); sy <= Math.floor((y0 + N - 1) / h); sy++) for (let sx = Math.floor(x0 / w); sx <= Math.floor((x0 + N - 1) / w); sx++) {
      const a = this.area(sx, sy), B = this.level(G, a), id = sx + ',' + sy, di = sx * w - x0, dj = sy * h - y0, dx = di * S, dz = dj * S, zi = this.themes.indexOf(a.V.t), inn = (o) => o.x + dx > 0 && o.z + dz > 0 && o.x + dx < N * S && o.z + dz < N * S, at = (o) => ({ ...o, x: o.x + dx, z: o.z + dz });
      for (let j = Math.max(0, -dj); j < h && j + dj < N; j++) for (let i = Math.max(0, -di); i < w && i + di < N; i++) { const k = (j + dj) * N + i + di, q = j * w + i; M.cell[k] = B.cell[q] === 1 ? 1 : 0; M.zone[k] = zi; if (B.pit && B.pit[q]) { M.pit = M.pit || new Uint8Array(N * N); M.water = M.water || new Uint8Array(N * N); M.pit[k] = M.water[k] = 1; } }
      B.props.forEach((p, n) => { if (inn(p) && !(a.mix && !/exit|wardrobe|locker|table|file/.test(p.k) && hash(sx, sy, n + 50) < 0.25)) M.props.push(at(p)); });
      B.items.forEach((p, n) => { const key = id + ',i' + n; if (inn(p) && !this.taken.has(key)) M.items.push({ ...at(p), key }); });
      B.doors.forEach((d, n) => { const key = id + ',d' + n, i = d.i + di, j = d.j + dj; if (i >= 0 && j >= 0 && i < N && j < N) M.doors.push({ i, j, v: d.v, lock: d.lock, key, open: this.opened.has(key) }); });
      B.uses.forEach((u) => { if (inn(u)) M.uses.push(at(u)); }); B.monsters.forEach((m, n) => { if (inn(m)) M.cand.push({ ...at(m), key: id + ',m' + n }); });
      if (B.exit && inn(B.exit)) M.uses.push(this.lift(at(B.exit)));
      B.lamps.forEach((l, n) => {
        if (!inn(l)) return; const key = id + ',l' + n; let q = this.lamps.get(key); if (!q) { q = { ...l, patch: null, cur: 0, dead: a.mix && !l.exit && hash(sx, sy, n + 400) < 0.22 }; if (q.dead) q.on = false; if (l.exit && this.lifton) { q.col = [0.15, 1, 0.35]; q.int = 0.7; } if (G.black > 0 && !l.exit) { q.was = q.on; q.on = false; } }
        q.x = l.x + dx; q.z = l.z + dz; const e = Math.min(q.x, q.z, N * S - q.x, N * S - q.z) < (l.r || 7.5) + S; if (q.patch) { if (q.cut) q.patch = null; else { q.patch.x0 += (ox - x0) * 4; q.patch.y0 += (oy - y0) * 4; } } q.cut = e; lamps.set(key, q); M.lamps.push(q);
      });
    }
    this.lamps = lamps; return M;
  }
  lift(e) { return { x: e.x + Math.sin(e.ry) * 0.3, z: e.z + Math.cos(e.ry) * 0.3, pri: 1, r: 1.9, exit: 1, t: () => (this.ready() ? L('اركب الأسانسير', 'Take the lift') : L('الأسانسير ناقصه فيوزات', 'The lift needs fuses')), f: (G) => G.def.leaveWorld(G) }; }
  ready() { return !this.need || (this.G.got.fuse || 0) >= this.need; }
  people(G, min) {   // monsters come from the areas around, never close to the player
    const P = G.P, on = new Set(G.mons.map((m) => m.key)), C = G.M.cand.filter((c) => !on.has(c.key)).map((c) => [hyp(c.x - P.x, c.z - P.z), c]).filter((c) => c[0] > min).sort((a, b) => a[0] - b[0]);
    for (const [, c] of C) { if (G.mons.length >= MONS) break; const m = G.spawn(c.k, c.x, c.z, c.o); m.key = c.key; G.def.monster(G, m); }
  }
  here(G) { const M = G.M, i = M.x0 + Math.floor(G.P.x / S), j = M.y0 + Math.floor(G.P.z / S); return [Math.floor(i / this.w), Math.floor(j / this.h)]; }
  tick(G, dt) {   // the air, the floor sound and the hum change when you walk into another player's area
    const [x, y] = this.here(G), id = x + ',' + y, a = this.area(x, y), B = this.level(G, a), M = G.M, W = G.W; let fresh = false;
    if (id !== this.id) { fresh = !this.seen.has(id); this.seen.add(id); const who = a.part ? 'p' + id : 'home'; if (this.id && who !== this.who) { if (a.part) G.hud.say(a.by ? L('ده جزء ', 'This part belongs to ') + a.by : L('ده جزء لاعب تاني', 'Another player’s part'), 3.5); else if (this.own.size) G.hud.say(L('رجعت للمنطقة الأصلية', 'Back in the first area'), 2.5); } this.who = who; this.id = id; M.stepS = B.stepS; M.hum = B.hum; }
    const k = Math.min(1, dt * 1.2), mixv = (u, v) => u.map((q, i) => q + (v[i] - q) * k); M.amb = mixv(M.amb, B.amb); M.fog = mixv(M.fog, [B.fog[0], B.fog[1], B.fog[2], Math.max(FOG, B.fog[3])]); W.U.uAmb.value.fromArray(M.amb).multiplyScalar(W.mode === '3d' ? 1 : 3.4); W.U.uFog.value.fromArray(M.fog); if (W.bg) { W.bg.setRGB(M.fog[0], M.fog[1], M.fog[2]); if (!W.post) W.bg.convertLinearToSRGB(); } return fresh;
  }
  get count() { return this.seen.size - 1; }
}
