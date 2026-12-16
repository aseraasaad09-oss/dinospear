/* SOMBIE V01 — the game rules. Pure code with no drawing, so the same rules run on the host's screen, in the 2D and 3D views,
   and in the node test with 20 bot players.  One host runs Sim.step(); everyone else draws the snapshots it sends. */
(function (G) {
  var D = G.SOMBIE_DATA;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var ARENA = 21, DAWN = 150;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function len(x, z) { return Math.sqrt(x * x + z * z); }
  function d2(a, b) { var x = a.x - b.x, z = a.z - b.z; return Math.sqrt(x * x + z * z); }
  function angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

  // ---------- the village: palms, ruins, houses, a well and lantern posts (all solid) ----------
  function makeArena(R) {
    var obs = [];
    function free(x, z, r) { if (len(x, z) < 6) return false; return obs.every(function (o) { return len(o.x - x, o.z - z) > (o.r || Math.max(o.w, o.d) * 0.7) + r + 1.6; }); }
    obs.push({ t: 'c', k: 'well', x: 0, z: -8.5, r: 1.2 });
    var houses = [[-13, -10, 0], [13, -9, 1], [-12, 11, 2], [12, 12, 0]];
    houses.forEach(function (h) { obs.push({ t: 'b', k: 'house', x: h[0], z: h[1], w: 4.2, d: 3.6, v: h[2] }); });
    for (var i = 0, tries = 0; i < 9 && tries < 300; tries++) { var a = R() * Math.PI * 2, r = 7 + R() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r; if (free(x, z, 0.5)) { obs.push({ t: 'c', k: 'palm', x: x, z: z, r: 0.45 }); i++; } }
    for (i = 0, tries = 0; i < 6 && tries < 300; tries++) { a = R() * Math.PI * 2; r = 8 + R() * 11; x = Math.cos(a) * r; z = Math.sin(a) * r; if (free(x, z, 0.8)) { obs.push({ t: 'c', k: 'pillar', x: x, z: z, r: 0.7 }); i++; } }
    for (i = 0; i < 6; i++) { a = i / 6 * Math.PI * 2 + 0.3; obs.push({ t: 'c', k: 'lamp', x: Math.cos(a) * (ARENA - 1.2), z: Math.sin(a) * (ARENA - 1.2), r: 0.3 }); }
    return obs;
  }
  // push a circle out of every solid thing and keep it inside the village wall
  function collide(e, r, obs, ghost) {
    var L = len(e.x, e.z), max = ARENA - r;
    if (L > max) { e.x *= max / L; e.z *= max / L; }
    if (ghost) return;
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i], dx, dz, dist, m;
      if (o.t === 'c') {
        dx = e.x - o.x; dz = e.z - o.z; dist = len(dx, dz); m = o.r + r;
        if (dist < m) { if (dist < 1e-4) { dx = 1; dz = 0; dist = 1; } e.x = o.x + dx / dist * m; e.z = o.z + dz / dist * m; }
      } else {
        var hx = o.w / 2, hz = o.d / 2, cx = clamp(e.x, o.x - hx, o.x + hx), cz = clamp(e.z, o.z - hz, o.z + hz);
        dx = e.x - cx; dz = e.z - cz; dist = len(dx, dz);
        if (dist < r) {
          if (dist < 1e-4) { // centre inside the box: push out the shortest way
            var px = hx - Math.abs(e.x - o.x), pz = hz - Math.abs(e.z - o.z);
            if (px < pz) e.x = o.x + Math.sign(e.x - o.x || 1) * (hx + r); else e.z = o.z + Math.sign(e.z - o.z || 1) * (hz + r);
          } else { e.x = cx + dx / dist * r; e.z = cz + dz / dist * r; }
        }
      }
    }
  }
  // steer around solid things: bend the wanted direction away from anything right ahead
  function steer(e, dx, dz, obs, r) {
    var L = len(dx, dz); if (L < 1e-5) return [0, 0];
    dx /= L; dz /= L;
    var ax = 0, az = 0;
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i], or = o.r || Math.max(o.w, o.d) * 0.62, ox = o.x - e.x, oz = o.z - e.z, od = len(ox, oz);
      if (od > or + r + 3.2) continue;
      var ahead = (ox * dx + oz * dz) / (od || 1);
      if (ahead < 0.1) continue;
      var side = dx * oz - dz * ox, w = (or + r + 3.2 - od) / 3.2 * ahead;
      ax += (side > 0 ? dz : -dz) * w * 1.6; az += (side > 0 ? -dx : dx) * w * 1.6;
    }
    var nx = dx + ax, nz = dz + az, nl = len(nx, nz) || 1;
    return [nx / nl, nz / nl];
  }

  function Sim(opt) {
    opt = opt || {};
    var S = this;
    S.seed = opt.seed || (Math.random() * 1e9) | 0;
    S.R = rng(S.seed);
    S.obs = makeArena(S.R);
    S.t = 0; S.phase = 'play'; S.result = null; S.dawn = opt.dawn || DAWN; S.events = []; S.nid = 1; S.shots = [];
    S.charms = (opt.charms || []).slice(0, 2); S.charmCd = {};
    S.child = { x: 0, z: 0, hp: 100, max: 100, face: 0, anim: 'idle', shield: 0, called: 0, carried: null, carryT: 0, hurtT: 0 };
    S.players = {}; S.mons = [];
    S.lvl = opt.lvl || 1; S.allnight = !!opt.allnight; S.heartsBroken = 0;
    var list = S.allnight ? D.MON.map(function (m) { return m.id; }) : [opt.mon || 'ghoul'];
    S.queue = list.map(function (id, i) { return { id: id, at: S.allnight ? i * 2.5 : 0 }; });
    S.nPlayers = 1;
  }
  Sim.ARENA = ARENA;
  Sim.collide = collide;
  Sim.makeArena = function (seed) { return makeArena(rng(seed)); };
  Sim.rng = rng;
  var P = Sim.prototype;
  P.ev = function (k, x, z, a, b) { this.events.push([k, +x.toFixed(2), +z.toFixed(2), a == null ? 0 : a, b == null ? 0 : b]); };
  P.addPlayer = function (id, name, sav, lvl) {
    var s = D.sav(sav), mult = 1 + 0.08 * ((lvl || 1) - 1), a = this.R() * Math.PI * 2;
    var p = { id: id, name: String(name || 'Player').slice(0, 14), sav: s.id, lvl: lvl || 1, x: Math.cos(a) * 2.5, z: Math.sin(a) * 2.5 + 1.5, face: 0, hp: Math.round(s.hp * mult), max: Math.round(s.hp * mult),
      spd: s.spd, dmg: s.dmg * mult, cdA: 0, cdB: 0, cdD: 0, cry: 0, stun: 0, stone: 0, flip: 0, dash: 0, dead: 0, anim: 'idle', animT: 0, inp: { mx: 0, mz: 0 }, hits: 0, dealt: 0 };
    collide(p, 0.45, this.obs);
    this.players[id] = p;
    var n = Object.keys(this.players).length;
    if (n > this.nPlayers && this.mons.length) { // someone joined mid-fight: the nightmare gets tougher
      var f = (1 + 0.35 * (n - 1)) / (1 + 0.35 * (this.nPlayers - 1));
      this.mons.forEach(function (m) { m.hearts.forEach(function (h) { h.max = Math.round(h.max * f); h.hp = Math.round(h.hp * f); }); });
    }
    this.nPlayers = Math.max(this.nPlayers, n);
    this.ev('join', p.x, p.z, id);
    return p;
  };
  P.removePlayer = function (id) { delete this.players[id]; };
  P.spawnMon = function (id) {
    var m = D.mon(id), lvl = this.lvl, n = Math.max(1, Object.keys(this.players).length);
    var hearts = this.allnight ? 1 : Math.min(7, 3 + Math.floor(lvl / 3) + (m.giant ? 1 : 0));
    var hp = Math.round((110 + 40 * lvl) * (m.giant ? 1.2 : 1) * (1 + 0.35 * (n - 1)) * (this.allnight ? 0.7 : 1));
    var a = this.R() * Math.PI * 2, mon = { uid: this.nid++, id: m.id, x: Math.cos(a) * (ARENA - 3), z: Math.sin(a) * (ARENA - 3), face: a + Math.PI, hearts: [], spd: m.spd * (1 + 0.03 * lvl), dmg: m.dmg * (1 + 0.12 * (lvl - 1)),
      reach: m.reach, r: m.giant ? 1.0 : 0.55, cdA: 1.5, cdB: m.cd * (0.4 + this.R() * 0.4), frozen: 0, stun: 0, lost: 0, invis: 0, buff: 0, sprint: 0, fly: 0, charge: 0, cx: 0, cz: 0, aggro: null, aggroT: 0, anim: 'walk', animT: 0, dead: 0, spawnT: 1.2 };
    for (var i = 0; i < hearts; i++) mon.hearts.push({ hp: hp, max: hp });
    collide(mon, mon.r, this.obs, m.fly);
    this.mons.push(mon);
    this.ev('spawn', mon.x, mon.z, mon.uid);
    return mon;
  };
  P.alive = function () { return this.mons.filter(function (m) { return !m.dead; }); };
  P.heartOf = function (m) { for (var i = 0; i < m.hearts.length; i++) if (m.hearts[i].hp > 0) return i; return -1; };
  P.hurtMon = function (m, dmg, by) {
    if (m.dead || m.spawnT > 0) return;
    if (m.fly > 0 && !m.carry) return; // in the air: cannot be hit
    var hi = this.heartOf(m); if (hi < 0) return;
    var h = m.hearts[hi]; dmg = Math.round(dmg);
    h.hp = Math.max(0, h.hp - dmg); m.lastHit = this.t;
    if (by) { by.dealt += dmg; m.aggro = by.id; m.aggroT = 3; }
    this.ev('hit', m.x, m.z, dmg, m.uid);
    if (m.carry) { m.carryHits = (m.carryHits || 0) + dmg; if (m.carryHits > 45) this.dropChild(m); }
    if (h.hp <= 0) {
      this.heartsBroken++; this.ev('heart', m.x, m.z, hi, m.uid); m.stun = Math.max(m.stun, 1.0);
      if (this.heartOf(m) < 0) { m.dead = 1; m.anim = 'die'; this.ev('mdie', m.x, m.z, m.uid); if (m.carry) this.dropChild(m); }
    }
  };
  P.hurtChild = function (dmg, m) {
    var c = this.child;
    if (c.shield > 0 || this.phase !== 'play') { this.ev('block', c.x, c.z); return; }
    c.hp = Math.max(0, c.hp - Math.round(dmg)); c.hurtT = 0.4;
    this.ev('chit', c.x, c.z, Math.round(dmg));
    if (m && this.charms.indexOf('kaff') >= 0 && !(this.charmCd.kaff > 0)) { this.charmCd.kaff = 6; this.ev('zap', m.x, m.z, m.uid); this.hurtMon(m, 35 + 6 * this.lvl, null); m.stun = Math.max(m.stun, 0.8); }
    if (c.hp <= 0) this.end('lose', 'hp');
  };
  P.hurtPlayer = function (p, dmg, m) {
    if (p.dead || p.dash > 0) return;
    p.hp = Math.max(0, p.hp - Math.round(dmg)); this.ev('phit', p.x, p.z, Math.round(dmg), p.id);
    if (p.hp <= 0) { p.dead = 5; p.anim = 'die'; this.ev('pdie', p.x, p.z, p.id); }
  };
  P.dropChild = function (m) { var c = this.child; if (c.carried !== m.uid) { m.carry = 0; return; } c.carried = null; c.carryT = 0; m.carry = 0; m.fly = 0; m.stun = 2; m.carryHits = 0; this.ev('drop', c.x, c.z); };
  P.end = function (res, why) { if (this.phase !== 'play') return; this.phase = 'end'; this.result = { win: res === 'win', why: why, t: Math.round(this.t), hearts: this.heartsBroken }; this.ev('end', 0, 0, res === 'win' ? 1 : 0); };

  // ---------- savior powers ----------
  P.ability = function (p) {
    var S = this, s = D.sav(p.sav), c = S.child, near = S.nearestMon(p, 99);
    p.cdB = s.cd; p.anim = 'attack'; p.animT = 0.5;
    S.ev('ab', p.x, p.z, s.ab, p.id);
    if (s.ab === 'heal') { c.hp = Math.min(c.max, c.hp + 25); p.hp = Math.min(p.max, p.hp + 20); S.ev('heal', c.x, c.z); }
    else if (s.ab === 'cry') p.cry = 6;
    else if (s.ab === 'smoke') { S.alive().forEach(function (m) { if (d2(m, p) < 9) m.lost = 4; }); var a = S.R() * 6.28; p.x = c.x + Math.cos(a) * 1.6; p.z = c.z + Math.sin(a) * 1.6; collide(p, 0.45, S.obs); }
    else if (s.ab === 'hook' && near) { var dx = near.x - c.x, dz = near.z - c.z, L = len(dx, dz) || 1; near.x += dx / L * 6; near.z += dz / L * 6; collide(near, near.r, S.obs, D.mon(near.id).fly); near.stun = Math.max(near.stun, 1.2); S.hurtMon(near, p.dmg, p); if (near.carry) S.dropChild(near); }
    else if (s.ab === 'whirl') S.alive().forEach(function (m) { if (d2(m, p) < 3.4) S.hurtMon(m, 40 + p.dmg, p); });
    else if (s.ab === 'spirit') { c.hp = Math.min(c.max, c.hp + 30); S.ev('heal', c.x, c.z); if (near) { near.frozen = Math.max(near.frozen, 2); S.ev('freeze', near.x, near.z, near.uid); } }
    else if (s.ab === 'slash') { var fx = Math.sin(p.face), fz = Math.cos(p.face); S.alive().forEach(function (m) { var rx = m.x - p.x, rz = m.z - p.z, along = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx); if (along > 0 && along < 12 && side < 1.6 + m.r) S.hurtMon(m, 50 + p.dmg * 1.5, p); }); }
    else if (s.ab === 'smash') S.alive().forEach(function (m) { if (d2(m, p) < 5.5) { m.stun = Math.max(m.stun, 2.5); S.hurtMon(m, 30 + p.dmg, p); if (m.carry) S.dropChild(m); } });
    else if (s.ab === 'shield') { c.shield = 5; S.alive().forEach(function (m) { m.aggro = p.id; m.aggroT = 5; }); }
  };
  P.nearestMon = function (e, max) { var best = null, bd = max; this.alive().forEach(function (m) { if (m.spawnT > 0) return; var d = d2(m, e) - m.r; if (d < bd) { bd = d; best = m; } }); return best; };
  P.attack = function (p) {
    var S = this, s = D.sav(p.sav), m = S.nearestMon(p, s.range + 2.5);
    p.cdA = s.rate; p.anim = 'attack'; p.animT = 0.35;
    if (m) p.face = Math.atan2(m.x - p.x, m.z - p.z);
    var dmg = p.dmg * (p.cry > 0 ? 2 : 1);
    if (s.range > 4) { S.shots.push({ x: p.x, z: p.z, vx: Math.sin(p.face) * 16, vz: Math.cos(p.face) * 16, life: s.range / 16, dmg: dmg, by: p.id, k: 'fox' }); S.ev('shoot', p.x, p.z, p.id); return; }
    S.ev('swing', p.x, p.z, p.id);
    S.alive().forEach(function (mm) {
      var dx = mm.x - p.x, dz = mm.z - p.z, d = len(dx, dz) - mm.r;
      if (d > s.range) return;
      if (Math.abs(angDiff(Math.atan2(dx, dz), p.face)) > 1.2 && d > 0.6) return;
      S.hurtMon(mm, dmg, p);
    });
  };

  // ---------- nightmare powers ----------
  P.monAbility = function (m) {
    var S = this, md = D.mon(m.id), c = S.child;
    m.cdB = md.cd; S.ev('mab', m.x, m.z, md.ab, m.uid);
    var near = function (r) { return Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return !p.dead && d2(p, m) < r; }); };
    switch (md.ab) {
      case 'vanish': m.invis = 3; m.buff = 3.2; break;
      case 'silent': m.invis = 4; m.sprint = 4; break;
      case 'call': if (d2(m, c) < 16) c.called = 3; break;
      case 'mimic': near(9).forEach(function (p) { p.flip = 3; S.ev('flip', p.x, p.z, p.id); }); break;
      case 'sprint': m.sprint = 2.5; break;
      case 'scream': near(6.5).forEach(function (p) { p.stun = 1.5; }); break;
      case 'howl': m.buff = 5; m.sprint = 5; break;
      case 'fireball': var tg = [c].concat(near(18)); for (var i = 0; i < 3; i++) { var t = tg[i % tg.length], a = Math.atan2(t.x - m.x, t.z - m.z) + (i - 1) * 0.18; S.shots.push({ x: m.x, z: m.z, vx: Math.sin(a) * 9, vz: Math.cos(a) * 9, life: 2.4, dmg: m.dmg * 0.8, mon: m.uid, k: 'fire' }); } break;
      case 'charge': var ca = Math.atan2(c.x - m.x, c.z - m.z); m.charge = 1.1; m.cx = Math.sin(ca); m.cz = Math.cos(ca); m.face = ca; break;
      case 'gaze': near(9).forEach(function (p) { var a2 = Math.atan2(p.x - m.x, p.z - m.z); if (Math.abs(angDiff(a2, m.face)) < 0.6) { p.stone = 2; S.ev('stone', p.x, p.z, p.id); } }); break;
      case 'slam': near(6).forEach(function (p) { S.hurtPlayer(p, m.dmg * 1.6, m); }); if (d2(c, m) < 6) S.hurtChild(m.dmg * 0.9, m); m.anim = 'attack'; m.animT = 0.8; break;
      case 'bite': near(m.reach + 1.5).forEach(function (p) { S.hurtPlayer(p, m.dmg * 1.3, m); }); if (d2(c, m) < m.reach + 1.5) S.hurtChild(m.dmg, m); m.anim = 'attack'; m.animT = 0.8; break;
      case 'swoop': m.fly = 1.6; m.sprint = 1.6; break;
    }
  };

  P.step = function (dt) {
    var S = this; if (S.phase !== 'play') { S.t += dt; return; }
    dt = Math.min(dt, 0.05); S.t += dt;
    var c = S.child, ps = Object.keys(S.players).map(function (k) { return S.players[k]; });
    // spawn queue
    S.queue = S.queue.filter(function (q) { if (S.t >= q.at) { S.spawnMon(q.id); return false; } return true; });
    for (var k in S.charmCd) S.charmCd[k] -= dt;
    // ---- players ----
    ps.forEach(function (p) {
      ['cdA', 'cdB', 'cdD', 'cry', 'stun', 'stone', 'flip', 'dash', 'animT'].forEach(function (f) { if (p[f] > 0) p[f] = Math.max(0, p[f] - dt); });
      if (p.dead) { p.dead -= dt; if (p.dead <= 0) { p.dead = 0; p.hp = p.max; p.x = c.x + 1.5; p.z = c.z + 1; collide(p, 0.45, S.obs); S.ev('respawn', p.x, p.z, p.id); } return; }
      var inp = p.inp || {}, mx = +inp.mx || 0, mz = +inp.mz || 0, ml = len(mx, mz);
      if (ml > 1) { mx /= ml; mz /= ml; ml = 1; }
      if (p.flip > 0) { mx = -mx; mz = -mz; }
      if (p.stun > 0 || p.stone > 0) { mx = mz = 0; ml = 0; }
      var sp = p.spd * (p.dash > 0 ? 3.2 : 1);
      if (p.dash > 0 && ml < 0.1) { mx = Math.sin(p.face); mz = Math.cos(p.face); ml = 1; }
      p.x += mx * sp * dt; p.z += mz * sp * dt;
      if (ml > 0.1 && !(p.animT > 0 && p.anim === 'attack')) p.face = Math.atan2(mx, mz);
      collide(p, 0.45, S.obs);
      if (!(p.animT > 0)) p.anim = ml > 0.1 ? 'walk' : 'idle';
      if (p.stun > 0 || p.stone > 0) return;
      if (inp.atk && p.cdA <= 0) S.attack(p);
      if (inp.abl && p.cdB <= 0) S.ability(p);
      if (inp.dash && p.cdD <= 0) { p.cdD = 2.2; p.dash = 0.22; S.ev('dash', p.x, p.z, p.id); }
      inp.abl = 0; inp.dash = 0;
    });
    // ---- shots ----
    S.shots = S.shots.filter(function (s) {
      s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
      if (s.life <= 0 || len(s.x, s.z) > ARENA) return false;
      for (var i = 0; i < S.obs.length; i++) { var o = S.obs[i]; if (o.t === 'c' && o.k !== 'lamp' && len(s.x - o.x, s.z - o.z) < o.r) return false; if (o.t === 'b' && Math.abs(s.x - o.x) < o.w / 2 && Math.abs(s.z - o.z) < o.d / 2) return false; }
      if (s.by) { var hit = S.alive().filter(function (m) { return len(m.x - s.x, m.z - s.z) < m.r + 0.4; })[0]; if (hit) { S.hurtMon(hit, s.dmg, S.players[s.by]); return false; } }
      else {
        if (len(c.x - s.x, c.z - s.z) < 0.6 && !c.carried) { S.hurtChild(s.dmg, null); S.ev('boom', s.x, s.z); return false; }
        var hp = ps.filter(function (p) { return !p.dead && len(p.x - s.x, p.z - s.z) < 0.6; })[0]; if (hp) { S.hurtPlayer(hp, s.dmg, null); S.ev('boom', s.x, s.z); return false; }
      }
      return true;
    });
    // ---- nightmares ----
    S.alive().forEach(function (m) {
      var md = D.mon(m.id);
      ['cdA', 'cdB', 'frozen', 'stun', 'lost', 'invis', 'buff', 'sprint', 'fly', 'charge', 'aggroT', 'animT', 'spawnT'].forEach(function (f) { if (m[f] > 0) m[f] = Math.max(0, m[f] - dt); });
      if (m.spawnT > 0) return;
      if (md.regen && m.lastHit != null && S.t - m.lastHit > 2) { var hi = S.heartOf(m); if (hi >= 0) { var h = m.hearts[hi]; h.hp = Math.min(h.max, h.hp + h.max * 0.05 * dt); } }
      // carrying the child away to the village edge
      if (m.carry) {
        var L0 = len(m.x, m.z) || 1, cs = m.spd * 0.55;
        m.x += m.x / L0 * cs * dt; m.z += m.z / L0 * cs * dt; m.face = Math.atan2(m.x, m.z); m.fly = 1; m.anim = 'walk';
        collide(m, m.r, S.obs, true);
        c.x = m.x; c.z = m.z; c.carryT += dt;
        if (len(m.x, m.z) > ARENA - m.r - 0.2) S.end('lose', 'taken');
        return;
      }
      if (m.frozen > 0 || m.stun > 0) { m.anim = 'hit'; return; }
      if (m.charge > 0) { m.x += m.cx * 9 * dt; m.z += m.cz * 9 * dt; collide(m, m.r, S.obs, false); m.anim = 'walk';
        ps.forEach(function (p) { if (!p.dead && d2(p, m) < m.r + 0.6) S.hurtPlayer(p, m.dmg * 0.7 * dt * 4, m); });
        if (d2(c, m) < m.r + 0.6) { S.hurtChild(m.dmg * 0.7, m); m.charge = 0; m.stun = 0.8; }
        return; }
      if (m.cdB <= 0) S.monAbility(m);
      // charms around the child
      var dc = d2(m, c);
      if (S.charms.indexOf('bead') >= 0 && dc < 4.5 && !(S.charmCd.bead > 0) && S.R() < dt * 0.6) { S.charmCd.bead = 9; m.frozen = 5; S.ev('freeze', m.x, m.z, m.uid); return; }
      var slow = S.charms.indexOf('fanoos') >= 0 && dc < 6 ? 0.7 : 1;
      if (slow < 1 && m.invis > 0) m.invis = 0;
      // choose a target: usually the child, sometimes the savior who keeps hitting it or stands in the way
      var tgt = c, tp = null;
      if (m.aggro && m.aggroT > 0 && S.players[m.aggro] && !S.players[m.aggro].dead && S.R() < 0.985) tp = S.players[m.aggro];
      ps.forEach(function (p) { if (!p.dead && d2(p, m) < 2.0 && d2(p, c) < dc) tp = tp || p; });
      if (c.shield > 0 && tp == null) { var any = ps.filter(function (p) { return !p.dead; })[0]; if (any) tp = any; }
      if (tp && (d2(tp, m) < 6 || c.shield > 0)) tgt = tp;
      if (m.lost > 0) tgt = { x: -m.x * 0.5 + Math.sin(S.t) * 6, z: -m.z * 0.5 + Math.cos(S.t) * 6 };
      if (c.carried) tgt = { x: m.x, z: m.z };
      var dx = tgt.x - m.x, dz = tgt.z - m.z, d = len(dx, dz), reach = m.reach + (tgt === c ? 0.3 : 0.45);
      var spd = m.spd * slow * (m.sprint > 0 ? (md.ab === 'swoop' ? 2.6 : 1.9) : 1) * (m.buff > 0 && md.ab === 'howl' ? 1.25 : 1);
      if (d > reach * 0.85) {
        var st = md.fly || m.fly > 0 ? [dx / d, dz / d] : steer(m, dx, dz, S.obs, m.r);
        m.x += st[0] * spd * dt; m.z += st[1] * spd * dt; m.face = Math.atan2(st[0], st[1]);
        if (!(m.animT > 0)) m.anim = 'walk';
      } else if (!(m.animT > 0)) m.anim = 'idle';
      collide(m, m.r, S.obs, md.fly || m.fly > 0);
      // snatch the child (Rukh and Ifrit)
      if (md.carry && tgt === c && !c.carried && c.shield <= 0 && d < reach + 0.2 && (m.fly > 0 || (md.ab !== 'swoop' && S.R() < dt * 0.25))) {
        m.carry = 1; m.carryHits = 0; c.carried = m.uid; c.carryT = 0; S.ev('snatch', c.x, c.z, m.uid); return;
      }
      if (d <= reach && m.cdA <= 0 && m.lost <= 0) {
        m.cdA = 1.25; m.anim = 'attack'; m.animT = 0.55; m.face = Math.atan2(dx, dz);
        var dmg = m.dmg * (m.buff > 0 ? 1.5 : 1);
        if (tgt === c) S.hurtChild(dmg, m); else if (tgt.id) S.hurtPlayer(tgt, dmg, m);
        if (m.invis > 0) m.invis = 0;
      }
    });
    // keep nightmares from stacking on each other
    var al = S.alive();
    for (var i = 0; i < al.length; i++) for (var j = i + 1; j < al.length; j++) { var a = al[i], b = al[j], ddx = b.x - a.x, ddz = b.z - a.z, dd = len(ddx, ddz), mm = a.r + b.r; if (dd < mm && dd > 1e-4) { var push = (mm - dd) / 2; a.x -= ddx / dd * push; a.z -= ddz / dd * push; b.x += ddx / dd * push; b.z += ddz / dd * push; } }
    // ---- the child ----
    ['shield', 'called', 'hurtT'].forEach(function (f) { if (c[f] > 0) c[f] = Math.max(0, c[f] - dt); });
    if (!c.carried) {
      var cspd = 2.3 * (S.charms.indexOf('sandal') >= 0 ? 1.3 : 1), mx2 = 0, mz2 = 0;
      var threat = null, td = 9;
      al.forEach(function (m) { if (m.spawnT > 0) return; var dd2 = d2(m, c); if (dd2 < td && !(m.invis > 0 && S.charms.indexOf('fanoos') < 0 && dd2 > 3)) { td = dd2; threat = m; } });
      var caller = c.called > 0 ? al.filter(function (m) { return D.mon(m.id).ab === 'call'; })[0] : null;
      if (caller) { mx2 = caller.x - c.x; mz2 = caller.z - c.z; cspd = 1.7; }
      else if (threat) {
        mx2 = c.x - threat.x; mz2 = c.z - threat.z;
        var Lc = len(c.x, c.z); if (Lc > ARENA - 5) { mx2 -= c.x / Lc * 1.5; mz2 -= c.z / Lc * 1.5; } // do not run into the wall
        ps.forEach(function (p) { if (!p.dead) { var pd = d2(p, c); if (pd > 1.2) { mx2 += (p.x - c.x) / pd * 0.6; mz2 += (p.z - c.z) / pd * 0.6; } } }); // run toward the saviors
      } else {
        var near = null, nd = 99; ps.forEach(function (p) { if (!p.dead && d2(p, c) < nd) { nd = d2(p, c); near = p; } });
        if (near && nd > 3.5) { mx2 = near.x - c.x; mz2 = near.z - c.z; cspd = 1.6; }
      }
      if (len(mx2, mz2) > 0.01) { var sc = steer(c, mx2, mz2, S.obs, 0.35); c.x += sc[0] * cspd * dt; c.z += sc[1] * cspd * dt; c.face = Math.atan2(sc[0], sc[1]); c.anim = 'walk'; } else c.anim = 'idle';
      ps.forEach(function (p) { if (!p.dead) { var pd = d2(p, c); if (pd < 0.8 && pd > 1e-4) { c.x += (c.x - p.x) / pd * (0.8 - pd); c.z += (c.z - p.z) / pd * (0.8 - pd); } } });
      collide(c, 0.35, S.obs);
    } else c.anim = 'carried';
    // ---- win / dawn ----
    if (!S.queue.length && S.alive().length === 0) S.end('win', 'hearts');
    else if (S.t >= S.dawn) S.end('win', 'dawn');
  };
  P.coins = function () {
    var r = this.result; if (!r) return 0;
    if (this.allnight) return r.win ? 1000 : 60 + r.hearts * 15;
    if (!r.win) return 10 + r.hearts * 5;
    return r.why === 'dawn' ? 40 + 10 * this.lvl + r.hearts * 8 : 70 + 25 * this.lvl + r.hearts * 10;
  };
  // ---- snapshots for online play (short keys, rounded numbers) ----
  function r2(v) { return Math.round(v * 100) / 100; }
  P.snap = function () {
    var S = this, c = S.child;
    return { t: r2(S.t), ph: S.phase, res: S.result, dw: S.dawn, hb: S.heartsBroken, an: S.allnight ? 1 : 0, lv: S.lvl,
      c: [r2(c.x), r2(c.z), r2(c.face), Math.round(c.hp), c.anim, r2(c.shield), c.carried || 0, r2(c.called)],
      p: Object.keys(S.players).map(function (k) { var p = S.players[k]; return [p.id, p.name, p.sav, r2(p.x), r2(p.z), r2(p.face), Math.round(p.hp), p.max, p.anim, p.dead > 0 ? 1 : 0, r2(p.cdA), r2(p.cdB), r2(p.cdD), (p.stun > 0 ? 1 : 0) | (p.stone > 0 ? 2 : 0) | (p.flip > 0 ? 4 : 0) | (p.cry > 0 ? 8 : 0) | (p.dash > 0 ? 16 : 0), p.lvl]; }),
      m: S.mons.map(function (m) { return [m.uid, m.id, r2(m.x), r2(m.z), r2(m.face), m.anim, m.hearts.map(function (h) { return [Math.round(h.hp), h.max]; }), (m.frozen > 0 ? 1 : 0) | (m.stun > 0 ? 2 : 0) | (m.invis > 0 ? 4 : 0) | (m.fly > 0 ? 8 : 0) | (m.dead ? 16 : 0) | (m.carry ? 32 : 0) | (m.spawnT > 0 ? 64 : 0) | (m.lost > 0 ? 128 : 0)]; }),
      s: S.shots.map(function (s) { return [r2(s.x), r2(s.z), s.k]; }), e: S.events.splice(0) };
  };
  G.SombieSim = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
