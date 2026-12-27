/* DINOSPEAR HORROR · fear V01 — the director. It decides WHEN something happens and builds up to it:
   calm → the air gets heavier → the room goes silent → the scare (or nothing at all) → time to breathe.
   What it shows cannot kill you: the real monsters do that. Every scare is a small script (a generator that gets dt),
   so it can wait for you to look, to turn round, or to feel safe. Gentle mode keeps the mood and drops the faces. */
import { lerp, clamp } from './world.js';
import * as SND from './sound.js';
const hyp = Math.hypot, TAU = Math.PI * 2, R = Math.random, rnd = (a, b) => a + R() * (b - a), any = (L) => L[R() * L.length | 0];
const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const HOLD = ['', 'reach', 'up', 'hold', 'point'];

export class Fear {
  constructor(G) { this.G = G; this.o = G.def.fear || {}; this.run = null; this.ph = []; this.off = []; this.used = []; this.n = 0; this.hidT = 0; this.reset(); this.next(this.o.first || [20, 34]); SND.duck(1, 0.2); }
  reset() { this.torch = 1; this.glow = 1; this.flash = 0; this.hard = false; }
  next(r) { this.t = this.gap = rnd(r[0], r[1]); this.farT = rnd(5, 10); }
  soon(s) { if (!this.run && this.t > s) { this.t = s; } }
  get lv() { return this.run ? 1 : clamp(1 - this.t / this.gap, 0, 1); }   // how heavy the air is
  end() { this.run = null; this.G.unmask(); for (const m of this.ph) if (!m.dead) m.remove(); this.ph = []; this.lit(); this.reset(); if (this.back) { this.back = false; this.G.W.view(this.G.opt.view); } this.G.P.roll = 0; this.G.W.fx.red = 0; SND.duck(1, 3); }
  tick(dt) {
    const G = this.G, P = G.P, o = this.o, real = G.mons.some((m) => !m.fk && m.st === 'chase' && m.fade > 0.3), ok = !o.ok || o.ok(G);
    this.hidT = P.hid ? this.hidT + dt : 0;
    if (this.run) { if (!this.hard && (real || !ok || (P.hid && !this.inHide) || (this.inHide && !P.hid) || G.black)) { this.end(); this.next([6, 14]); return; } if (this.run.next(dt).done) { this.end(); this.next(o.gap || [30, 62]); } return; }
    this.far(dt); if (real) { this.t = Math.max(this.t, 9); return; }   // being hunted is enough; and let them breathe after it
    if (P.hid) { if (this.hidT > 3.5 && !P.hid.did && (P.hid.did = 1) && R() < 0.6 && G.near > 6) this.go('hide'); return; }
    this.t -= dt; if (this.t > 0) return; if (!ok || G.black || G.tripT || G.near < (o.near ?? 5.5)) { this.t = o.ok ? 0.25 : 2; return; }
    if (this.n && R() < 0.2 && this.used[0] !== 'fake') return this.go('fake');   // sometimes nothing comes. That is what makes the rest work
    const L = (o.set || ['stand', 'behind', 'blackout', 'fake']).filter((k) => !this.used.slice(0, 2).includes(k)).sort(() => R() - 0.5); for (const k of L) { const c = S[k].can ? S[k].can(this) : 1; if (c) return this.go(k, c); } this.t = 1.2;
  }
  go(k, c) { this.n++; this.name = k; this.used.unshift(k); this.inHide = k === 'hide'; this.run = S[k].go(this, c === undefined && S[k].can ? S[k].can(this) : c); }
  far(dt) {   // noises of the building: far while you are calm, closer and closer as the air gets heavier
    const G = this.G, P = G.P, M = G.M; if ((this.dr = (this.dr || 0) - dt) < 0) { this.dr = 0.5; SND.loop('drone', (M.drone ?? 0.3) * (0.7 + this.lv * 0.9), M.root || 55); }
    if (G.def.far === false || (this.farT -= dt) > 0) return; this.farT = lerp(16, 6, this.lv) * rnd(0.7, 1.3); const F = M.water && R() < 0.5 ? ['drip'] : G.def.far || ['slam', 'knock', 'metal', 'boom', 'creak', 'creak', 'drip', 'scream'], a = P.yaw + Math.PI * rnd(0.45, 1.55), d = lerp(17, 5, this.lv); SND.play('far_' + any(F), { x: P.x - Math.sin(a) * d, z: P.z - Math.cos(a) * d }, 0.8);
  }
  // ---------- tools for the scripts ----------
  get kind() { return any(this.o.kinds || ['slk', 'crawler', 'nurse', 'guest', 'wax']); }
  see(x, z, w = 0.5) { const G = this.G, P = G.P; if (!G.los(P.x, P.z, x, z)) return false; return G.W.mode !== '3d' ? hyp(x - P.x, z - P.z) < 7 : Math.abs(angd(P.yaw, Math.atan2(-(x - P.x), -(z - P.z)))) < w; }
  cell(a, b, f) { const G = this.G, P = G.P, S = G.M.S; for (let t = 0; t < 90; t++) { const c = any(G.free), x = (c[0] + 0.5) * S, z = (c[1] + 0.5) * S, d = hyp(x - P.x, z - P.z); if (d >= a && d <= b && G.los(P.x, P.z, x, z) && f(x, z, d)) return [x, z]; } return null; }
  body(k, x, z, pose = any(HOLD)) { const G = this.G, m = G.spawn(k, x, z, { st: 'off', pose: k === 'crawler' ? '' : pose, yaw: Math.atan2(G.P.x - x, G.P.z - z) }); m.fk = m.gone = true; m.brain = () => {}; this.ph.push(m); return m; }
  turn(m) { m.yaw = Math.atan2(this.G.P.x - m.x, this.G.P.z - m.z); }
  back_(d, side = 0) { const P = this.G.P, a = P.yaw + side; return { x: P.x + Math.sin(a) * d, z: P.z + Math.cos(a) * d }; }
  kill(r = 14) { const P = this.G.P, f = this.o.lamp; for (const l of this.G.M.lamps) if (l.on && !l.exit && (!f || f(l)) && hyp(l.x - P.x, l.z - P.z) < r) this.kill1(l); }
  kill1(l) { l.on = false; this.off.push(l); }
  lit() { for (const l of this.off) l.on = true; this.off = []; }
  dark(v) { this.torch = v ? 0 : 1; this.glow = v ? 0.12 : 1; }
}
function* wait(s, f) { let t = 0; while (t < s) { const dt = yield; t += dt; if (f && f(dt, t)) return true; } return false; }
/* the face. In the flat looks the picture jumps into its eyes for a moment */
function* face(F, k = F.kind, sec = 0.55) {
  const G = F.G, P = G.P, W = G.W; F.hard = true; SND.duck(1, 0.05); G.hits = (G.hits || 0) + 1; P.san = Math.max(0.15, P.san - 0.12);
  if (G.opt.calm) { SND.play('sting', null, 0.35); W.fx.kick = 0.4; yield* wait(0.4); return; }
  if (R() < 0.6) SND.play('jolt'); else SND.play('scare', null, 1, k); if (W.mode !== '3d') { W.view('3d'); F.back = true; }
  const m = F.body(k, P.x, P.z, 'reach'), yaw = P.yaw, side = rnd(-0.16, 0.16), T0 = rnd(0, 9); m.dead = false; F.flash = 1; W.fx.dark = 0; navigator.vibrate && navigator.vibrate(180);
  yield* wait(sec, (dt, t) => { G.loom(m, yaw + side * (1 - t / sec), lerp(1.3, 0.55, Math.min(1, t * 9)), T0 + t * 8, 0.34); P.yaw = lerp(P.yaw, yaw, 0.3); P.roll = rnd(-0.05, 0.05); W.fx.red = 0.6; W.fx.fear = 1.1; });
  m.remove(); G.unmask(); F.flash = 0; W.fx.red = 0; P.roll = 0; W.fx.dark = 1; if (F.back) { F.back = false; W.view(G.opt.view); } W.fx.kick = 1; F.lit(); F.dark(0); SND.duck(0.15, 0.1); yield* wait(0.9); SND.play('breath', null, 1.6);
}
/* somebody is behind you: they only come if you look */
function* turned(F, k, sec) { const P = F.G.P, y = P.yaw, flat = F.G.W.mode !== '3d'; const t = yield* wait(flat ? 2.2 : sec, () => !flat && Math.abs(angd(y, P.yaw)) > 1.35); if (t || flat) { yield* face(F, k); return true; } return false; }

const S = {
  /* far down the way somebody stands and looks at you. Once you have seen it, the lights go out one by one, coming to you */
  watch: { can: (F) => F.cell(7, 17, (x, z, d) => d > 9 && F.see(x, z, 0.55)) || F.cell(6, 12, (x, z) => F.see(x, z, 0.55)), *go(F, c) {
    const G = F.G, P = G.P, k = F.kind, m = F.body(k, c[0], c[1], any(['', 'point', 'hold'])); m.fade = 1; SND.duck(0.12, 1.5); let eye = 0; const seen = yield* wait(11, (dt) => { F.turn(m); if (m.dead) return true; if (F.see(m.x, m.z, 0.42)) eye += dt; return eye > 0.7; }); if (!seen || m.dead) return;
    F.hard = true; const L = G.M.lamps.filter((l) => l.on && !l.exit && (!F.o.lamp || F.o.lamp(l)) && hyp(l.x - P.x, l.z - P.z) < 17).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z)), n = Math.min(6, Math.max(3, L.length)), per = Math.ceil(L.length / n); SND.play('riser', null, 0.8);
    for (let i = 0; i < n; i++) { for (const l of L.slice(i * per, (i + 1) * per)) F.kill1(l); const l = L[i * per] || m; SND.play(i % 2 ? 'pop' : 'thump', l, 0.8); F.torch = 1 - (i + 1) / n * 0.85; yield* wait(0.36 - i * 0.03); const d = m.dist(), q = Math.max(2.2, d * 0.7) / d; m.x = P.x + (m.x - P.x) * q; m.z = P.z + (m.z - P.z) * q; m.pose = any(HOLD); F.turn(m); }
    F.dark(1); m.fade = 0; const e = R(); if (e < 0.45) { yield* wait(0.5); yield* face(F, k); } else if (e < 0.75) { yield* wait(0.9); SND.play('ear', F.back_(0.4, 0.8)); yield* wait(0.8); if (!(yield* turned(F, k, 3.5))) { F.lit(); F.dark(0); SND.play('switchOn'); } } else { yield* wait(1.6); F.lit(); F.dark(0); SND.play('switchOn'); yield* wait(rnd(1.4, 2.6)); yield* face(F, k); }
  } },
  /* it is already standing there, without a sound, waiting for you to turn */
  stand: { can: (F) => F.cell(1.9, 5.5, (x, z) => (F.G.W.mode === '3d' ? !F.see(x, z, 1.1) : hyp(x - F.G.P.x, z - F.G.P.z) > 3)), *go(F, c) {
    const G = F.G, P = G.P, k = F.kind, m = F.body(k, c[0], c[1]); SND.duck(0.1, 2); const flat = G.W.mode !== '3d', seen = yield* wait(14, (dt, t) => { if (m.dead) return true; if (!flat && m.dist() > 5.5 && !F.see(m.x, m.z, 1)) { const q = F.cell(2, 4.5, (x, z) => !F.see(x, z, 1.1)); if (q) { m.x = q[0]; m.z = q[1]; } } F.turn(m); return flat ? t > 0.6 : F.see(m.x, m.z, 0.5); }); if (!seen || m.dead) return;
    F.hard = true; const e = R(); if (e < 0.35) { yield* wait(0.55); SND.play('spot', m, 1, k); const x = m.x, z = m.z; yield* wait(0.22, (dt, t) => { const q = Math.min(0.75, t / 0.22); m.x = lerp(x, P.x, q); m.z = lerp(z, P.z, q); m.pose = 'reach'; }); m.fade = 0; yield* face(F, k, 0.45); } else if (e < 0.7) { SND.play('jolt', null, G.opt.calm ? 0.2 : 0.8); G.W.fx.kick = 1; m.pose = 'reach'; yield* wait(0.38); m.fade = 0; F.kill(); F.dark(1); yield* wait(1.3); F.lit(); F.dark(0); SND.play('switchOn'); } else { yield* wait(1.1); F.kill(); F.dark(1); m.fade = 0; SND.play('trip', null, 0.5); yield* wait(rnd(0.9, 1.7)); SND.play('ear', F.back_(0.4, -0.7)); yield* wait(1); yield* face(F, k); }
  } },
  /* steps behind yours. They stop one step after you do */
  behind: { can: (F) => F.G.P.sp > 1, *go(F) {
    const G = F.G, P = G.P, k = F.kind, st = G.M.stepS || 'hard'; SND.duck(0.35, 1); let n = 0, d = 4, w = 0; const y0 = P.yaw; yield* wait(9, (dt) => { w -= dt; if (P.sp > 0.6 && w < 0) { w = 0.5; n++; d = Math.max(1.3, d - 0.38); SND.play(st, F.back_(d), 1.9); } return n > 7 || (P.sp < 0.3 && n > 2) || (n > 3 && Math.abs(angd(y0, P.yaw)) > 1.9); });
    if (n < 2) return; SND.duck(0.04, 0.3); yield* wait(0.45); SND.play(st, F.back_(1.1), 2); yield* wait(0.55); SND.play(R() < 0.5 ? 'ear' : 'breath', F.back_(0.4, R() < 0.5 ? 0.8 : -0.8), 1.5); if (yield* turned(F, k, 4.5)) return;
    F.hard = true; if (R() < 0.6) { SND.play('run', F.back_(3)); yield* wait(1.7); SND.play('thump', F.back_(0.5), 1.4); G.W.fx.kick = 1; P.roll = 0.09; yield* wait(0.5, () => { P.roll *= 0.85; }); }
  } },
  /* the lights die. When they come back… */
  blackout: { *go(F) {
    const G = F.G, P = G.P, k = F.kind; for (let i = 0; i < 3; i++) { F.kill(); F.torch = 0.2; yield* wait(0.07 + R() * 0.08); F.lit(); F.torch = 1; yield* wait(0.12 + R() * 0.35); } F.hard = true; SND.duck(0, 0.15); SND.play('trip', null, 0.7); F.kill(18); F.dark(1); const a = any([-1, 1]); yield* wait(rnd(0.8, 1.6));
    SND.play('idle', F.back_(4, a), 1, k); yield* wait(rnd(0.9, 1.5)); SND.play('ear', F.back_(0.45, a), 1); yield* wait(rnd(0.7, 1.5)); const e = R();
    if (e < 0.4) { F.lit(); F.dark(0); yield* face(F, k); return; } F.lit(); F.dark(0); SND.play('switchOn'); if (e < 0.65) { yield* wait(rnd(0.9, 2.2)); yield* face(F, k); return; }   // nothing there. You breathe out. Then
    const c = F.cell(1.5, 3.4, (x, z) => F.see(x, z, 0.4)); if (!c) return; const m = F.body(k, c[0], c[1]); yield* wait(rnd(0.7, 1.2)); F.kill(); F.dark(1); m.fade = 0; yield* wait(0.3); yield* face(F, k);
  } },
  fast: { *go(F) { F.hard = true; SND.duck(0, 0.1); F.kill(); F.dark(1); yield* wait(rnd(0.35, 0.7)); F.lit(); F.dark(0); yield* face(F, F.kind, 0.45); } },
  /* something runs across, in front of you */
  runner: { can: (F) => { const a = F.cell(4, 10, (x, z) => F.see(x, z, 0.7)); if (!a) return null; const b = F.cell(4, 11, (x, z) => hyp(x - a[0], z - a[1]) > 3 && F.see(x, z, 0.8) && F.G.clear(a[0], a[1], x, z)); return b && [a, b]; }, *go(F, [a, b]) {
    const m = F.body(F.kind, a[0], a[1], ''); F.hard = true; SND.duck(0.1, 0.2); SND.play('run', m, 1.2); F.G.W.fx.kick = 0.5; const d = hyp(b[0] - a[0], b[1] - a[1]), T = d / 7.5; m.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); yield* wait(T, (dt, t) => { m.v = 6; m.x = lerp(a[0], b[0], t / T); m.z = lerp(a[1], b[1], t / T); m.fade = Math.min(1, (T - t) * 6); }); m.fade = 0; yield* wait(rnd(1.6, 3)); if (R() < 0.45) yield* face(F, m.kind);
  } },
  /* scratching over your head, and then it is not over your head */
  drop: { can: (F) => !F.G.M.outdoor && F.cell(1.7, 3.6, (x, z) => F.see(x, z, 0.35)), *go(F) {
    const G = F.G, P = G.P; SND.duck(0.1, 0.8); for (let i = 0; i < 4; i++) { SND.play('skitter', F.back_(3 - i * 0.8, i), 1.3); yield* wait(0.55 - i * 0.05); } yield* wait(rnd(0.6, 1.4)); const c = F.cell(1.6, 3.4, (x, z) => F.see(x, z, 0.3)); if (!c) return; F.hard = true;
    const m = F.body('crawler', c[0], c[1]), H = G.M.H - 0.4; yield* wait(0.17, (dt, t) => { m.y = H * (1 - (t / 0.17) ** 2); }); m.y = 0; SND.play('thump', m, 1.4); SND.play('spot', m, 1, 'crawler'); G.W.fx.kick = 1; yield* wait(0.42); if (R() < 0.5) { const x = m.x, z = m.z; yield* wait(0.16, (dt, t) => { m.x = lerp(x, P.x, t * 4); m.z = lerp(z, P.z, t * 4); }); m.fade = 0; yield* face(F, 'crawler', 0.45); return; }
    const o = F.cell(6, 14, () => true) || c; yield* wait(1.8, (dt) => { m.goTo(o[0], o[1], 7, dt); }); m.fade = 0;
  } },
  fake: { *go(F) { const e = R(); SND.play('riser', null, 0.6); SND.duck(0.05, 2.5); yield* wait(2.9); if (e < 0.45) { yield* wait(1.2); SND.play('bang', F.back_(1.8, rnd(-1.4, 1.4)), 1.3); F.G.W.fx.kick = 0.6; } else if (e < 0.7) { SND.play('ear', F.back_(0.4, 0.9), 0.8); } yield* wait(2); } },
  /* you are in the wardrobe. Steps come. They stop */
  hide: { *go(F) { const k = F.kind, s = { slk: 'thud', wax: 'stone' }[k] || 'drag', G = F.G; SND.duck(0.08, 1); for (let d = 7; d > 1; d -= 0.95) { SND.play(s, F.back_(-d), 1.5); yield* wait(0.62); } SND.play('idle', F.back_(-1), 1, k); yield* wait(rnd(2, 3.4)); const e = R(); if (e < 0.5) yield* face(F, k); else if (e < 0.8) { SND.play('bang', F.back_(-0.8), 1.6); G.W.fx.kick = 1; yield* wait(2.4); } } },
  /* one clap, right behind you, and it is not yours */
  clapear: { *go(F) { const G = F.G; SND.duck(0, 0.8); yield* wait(1.4); SND.play('clap', F.back_(0.6), 1.6); G.say('he', 2); if (yield* turned(F, 'guest', 2.6)) return; F.hard = true; SND.play('clap', F.back_(0.6), 1.8); yield* wait(0.3); SND.play('clap', F.back_(0.6), 1.8); F.kill(); F.dark(1); yield* wait(rnd(1.1, 1.9)); SND.play('ear', F.back_(0.4, 0.7), 1.2); yield* wait(0.9); F.lit(); F.dark(0); yield* face(F, 'guest'); } },
  /* the guest is in the picture */
  lens: { can: (F) => F.G.cam && !F.G.flash, *go(F) { const G = F.G; SND.duck(0, 0.3); const v = G.W.fx.vhs; for (let i = 0; i < 5; i++) { G.W.fx.vhs = 1.4; yield* wait(0.06); G.W.fx.vhs = v; yield* wait(0.05 + R() * 0.2); if (!G.cam) return; } yield* wait(0.35); yield* face(F); } },
  /* your name, from behind */
  called: { *go(F) { const G = F.G; SND.duck(0.05, 1.5); yield* wait(1.2); SND.play('ear', F.back_(0.6, 0.6), 1.4); F.o.call && F.o.call(G); if (yield* turned(F, 'naddaha', 4)) return; const c = F.cell(1.6, 3, (x, z) => F.see(x, z, 0.45)); if (!c) return; F.hard = true; const m = F.body('naddaha', c[0], c[1], 'hold'); m.fade = 0; yield* wait(0.9, (dt, t) => { m.fade = Math.min(1, t * 1.6); F.turn(m); }); m.fade = 0; yield* face(F, 'naddaha', 0.5); } }
};
export const SCARES = Object.keys(S);
