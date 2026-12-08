/* DINOSPEAR BOSS EVENT V01 (9/12) — up to 5 players against one very strong boss.
   The room's host runs the boss (moves, attacks, health); every phone draws the same attacks from the host's messages
   and checks only its own player, so it stays smooth on slow internet.
   Move with the left thumb (or WASD), you shoot the boss by yourself, DASH to dodge (Space). A friend standing next to you for 2 seconds gets you up.
   Beat it → a medal: the first team platinum, the second gold, everyone after rusty (the server decides, see sql/boss_medals_v01.sql). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var T = function (a, e) { return EN ? e : a; };
  if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  var q = new URLSearchParams(location.search);
  var KEY_MED = 'ds_medals', KEY_PEND = 'ds_medals_pending';
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---------- which boss ----------
  var B = (q.get('boss') && DSBoss.byId(q.get('boss'))) || DSBoss.live() || DSBoss.past().pop() || DSBoss.boss(0);
  var OPEN = DSBoss.open(B);
  document.documentElement.style.setProperty('--bc', B.c);

  // ---------- screen ----------
  var cv = $('cv'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
  function size() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; }
  addEventListener('resize', size); size();
  function show(id) { ['menu', 'wait', 'end'].forEach(function (s) { $(s).hidden = s !== id; }); $('hud').hidden = !!id; $('dash').hidden = !!id; $('back').hidden = !id; }

  // ---------- small helpers ----------
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function d2(ax, ay, bx, by) { var x = ax - bx, y = ay - by; return x * x + y * y; }
  var COLS = ['#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#14b8a6'];
  var AC = null; function tone(f, d, v, ty) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = ty || 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, f * 0.5), t + d); g.gain.setValueAtTime(v || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) {} }
  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

  // ---------- game state ----------
  var R = 900;   // arena radius
  var me, others, boss, bullets, shots, mines, beams, emit, tele, pops, room = null, isHost = true, playing = false, over = false;
  var tNow = 0, last = 0, sendT = 0, dmgAcc = 0, dmgT = 0, atkT = 0, moveT = 0, startN = 1, goSeed = 1, rnd = rng(1), revive = {};
  function reset(n, seed, maxHp) {
    goSeed = seed; rnd = rng(seed); startN = n;
    me = { id: DSNet.id, n: DSNet.name(), x: (Math.random() - 0.5) * 300, y: 420, hp: 100, a: true, dash: 0, dcd: 0, fire: 0, inv: 0, c: COLS[0] };
    others = {}; bullets = []; shots = []; mines = []; beams = []; emit = []; tele = []; pops = []; revive = {};
    boss = { x: 0, y: -250, tx: 0, ty: -250, hp: maxHp, max: maxHp, ph: 1, r: 86 + 6 * (B.lvl - 1), r0: 86 + 6 * (B.lvl - 1), vx: 0, vy: 0, charge: null, vm: '' };
    tNow = 0; atkT = 2.2; moveT = 0; dmgAcc = 0; over = false; playing = true;
    $('bossName').textContent = B.ic + ' ' + B.name[EN ? 1 : 0]; hud();
  }
  // V04 the virus: it sits in its thick forest and grows and grows, then bursts out and chases the players until the clock ends
  var VIR = B.kind === 'virus', GROW = 75, CLOCK = 240, LAIR = { x: 0, y: -250, r: 360 }, TREES = [];
  (function () { var r = rng(912); for (var i = 0; i < 90; i++) { var a = r() * 6.283, d = Math.sqrt(r()) * LAIR.r; TREES.push({ x: LAIR.x + Math.cos(a) * d, y: LAIR.y + Math.sin(a) * d * 0.9, s: 34 + r() * 34, c: r() }); } TREES.sort(function (p, q) { return p.y - q.y; }); })();
  function vmode() { return !VIR ? '' : tNow < GROW ? 'grow' : tNow < CLOCK ? 'chase' : 'tired'; }
  function nearest() { var L = [me].concat(Object.keys(others).map(function (k) { return others[k]; })).filter(function (p) { return p.a; }), best = null, bd = 1e12; L.forEach(function (p) { var d = d2(p.x, p.y, boss.x, boss.y); if (d < bd) { bd = d; best = p; } }); return best; }
  function clockTxt() { var s = Math.max(0, Math.ceil(CLOCK - tNow)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  function maxHpFor(n) { return Math.round((4000 + 3200 * n) * (1 + 0.35 * (B.lvl - 1))); }

  // ---------- attacks (same on every phone) ----------
  function spawn(k, p) {
    var sp = 210 + 25 * (B.lvl - 1) + 30 * (p.ph - 1), r = rng(p.s);
    if (k === 'ring') { var n = 14 + 5 * p.ph; for (var i = 0; i < n; i++) { var a = p.a + i * Math.PI * 2 / n; bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 11, l: 6 }); } tone(180, 0.25); }
    if (k === 'spiral') emit.push({ x: p.x, y: p.y, a: p.a, spin: (r() < 0.5 ? -1 : 1) * (2.2 + 0.4 * p.ph), every: 0.075, next: 0, until: tNow + 2.6, sp: sp * 0.9, arms: 1 + p.ph });
    if (k === 'aimed') { for (var j = 0; j < 3; j++) emit.push({ aimed: 1, x: p.x, y: p.y, tx: p.tx, ty: p.ty, start: tNow + j * 0.38, done: 0, sp: sp * 1.35, spread: 4 + p.ph }); }
    if (k === 'mines') { var m = 5 + 2 * p.ph; for (var z = 0; z < m; z++) { var ang = r() * Math.PI * 2, dd = 120 + r() * 520; mines.push({ x: p.tx + Math.cos(ang) * dd * 0.6, y: p.ty + Math.sin(ang) * dd * 0.6, r: 78, boom: tNow + 1.3 + z * 0.08, hit: 0 }); } tone(520, 0.12, 0.03, 'sine'); }
    if (k === 'beam') beams.push({ a: p.a, spin: (r() < 0.5 ? -1 : 1) * (0.7 + 0.15 * p.ph), t0: tNow + 0.9, t1: tNow + 0.9 + 2.6, w: 30 });
    if (k === 'charge') tele.push({ x0: p.x, y0: p.y, x1: p.tx, y1: p.ty, until: tNow + 0.8 });
  }

  // ---------- the host runs the boss ----------
  function hostTick(dt) {
    var ph = boss.hp < boss.max * 0.33 ? 3 : boss.hp < boss.max * 0.66 ? 2 : 1;
    if (ph !== boss.ph) { boss.ph = ph; atkT = Math.min(atkT, 0.6); send('ph', { ph: ph }); phaseFx(ph); }
    // move: wander between points, or charge
    if (boss.charge) {
      var c = boss.charge; if (tNow >= c.go) { boss.x += c.vx * dt; boss.y += c.vy * dt; if (tNow > c.go + c.len) boss.charge = null; }
    } else if (vmode() === 'grow') {
      var gx = LAIR.x - boss.x, gy = LAIR.y - boss.y, gl = Math.hypot(gx, gy) || 1; if (gl > 4) { boss.x += gx / gl * Math.min(gl, 90 * dt); boss.y += gy / gl * Math.min(gl, 90 * dt); }
    } else if (vmode() === 'chase' && nearest()) {
      var nt = nearest(), cs = 150 + 12 * ph, qx = nt.x - boss.x, qy = nt.y - boss.y, ql = Math.hypot(qx, qy) || 1; boss.x += qx / ql * Math.min(ql, cs * dt); boss.y += qy / ql * Math.min(ql, cs * dt);
    } else {
      moveT -= dt; if (moveT <= 0) { var a = rnd() * Math.PI * 2, d = rnd() * 380; boss.tx = Math.cos(a) * d; boss.ty = Math.sin(a) * d - 80; moveT = 2.5 + rnd() * 2; }
      var sp = 70 + 25 * ph; var dx = boss.tx - boss.x, dy = boss.ty - boss.y, L = Math.hypot(dx, dy) || 1; if (L > 4) { boss.x += dx / L * Math.min(L, sp * dt); boss.y += dy / L * Math.min(L, sp * dt); }
    }
    // attack
    atkT -= dt;
    if (atkT <= 0 && !boss.charge) {
      var pool = B.atk.slice(0, 2 + ph), k = pool[Math.floor(rnd() * pool.length)], tgt = target();
      var p = { x: Math.round(boss.x), y: Math.round(boss.y), a: +(rnd() * 6.283).toFixed(3), tx: Math.round(tgt.x), ty: Math.round(tgt.y), ph: ph, s: Math.floor(rnd() * 1e9) };
      if (k === 'charge') { var dx2 = p.tx - p.x, dy2 = p.ty - p.y, L2 = Math.hypot(dx2, dy2) || 1, v = 900; boss.charge = { go: tNow + 0.8, len: Math.min(1.1, L2 / v + 0.15), vx: dx2 / L2 * v, vy: dy2 / L2 * v }; }
      spawn(k, p); send('atk', { k: k, p: p });
      atkT = (k === 'beam' ? 3.6 : k === 'spiral' ? 3.0 : 2.0) / (1 + 0.25 * (ph - 1)) / (1 + 0.1 * (B.lvl - 1));
    }
    var rr = Math.hypot(boss.x, boss.y); if (rr > R - boss.r) { boss.x *= (R - boss.r) / rr; boss.y *= (R - boss.r) / rr; }
    // win / lose
    if (boss.hp <= 0 && !over) { send('win', { t: Math.round(tNow) }); win(); }
    var anyone = me.a; for (var id in others) if (others[id].a) anyone = true;
    if (!anyone && !over) { send('lose', {}); lose(); }
  }
  function target() { var L = [me].concat(Object.keys(others).map(function (k) { return others[k]; })).filter(function (p) { return p.a; }); return L.length ? L[Math.floor(rnd() * L.length)] : { x: 0, y: 300 }; }

  // ---------- net ----------
  function send(ev, d) { if (room) room.send(ev, d); }
  function wire(r) {
    room = r;
    r.on('go', function (d) { if (!d || typeof d.seed !== 'number') return; reset(Math.max(1, Math.min(5, d.n | 0)), d.seed >>> 0, Math.max(1000, Math.min(1e6, d.hp | 0))); isHost = r.isHost; me.c = COLS[Math.max(0, r.people.findIndex(function (p) { return p.id === me.id; })) % 5]; show(null); msg(T('يلا!', 'GO!'), 1.2); });
    r.on('atk', function (d) { if (playing && !isHost && d && d.p && typeof d.k === 'string') { spawn(d.k, d.p); if (d.k === 'charge') { boss.cx = d.p.tx; boss.cy = d.p.ty; } } });
    r.on('b', function (d) { if (playing && !isHost && d) { boss.tx = +d.x || 0; boss.ty = +d.y || 0; boss.hp = Math.min(boss.max, +d.hp || 0); boss.ph = d.ph | 0 || 1; } });
    r.on('ph', function (d) { if (playing && !isHost) phaseFx(d.ph | 0); });
    r.on('p', function (d, from) { if (!playing || !d || from === me.id) return; var o = others[from] || (others[from] = { x: +d.x || 0, y: +d.y || 0 }); o.tx = +d.x || 0; o.ty = +d.y || 0; o.hp = d.hp | 0; o.a = !!d.a; o.n = String(d.n || '?').slice(0, 14); o.c = COLS[(d.c | 0) % 5]; o.seen = tNow; });
    r.on('d', function (d) { if (playing && isHost && d) boss.hp -= Math.max(0, Math.min(500, +d.v || 0)); });
    r.on('rv', function (d) { if (playing && d && d.id === me.id && !me.a) { me.a = true; me.hp = 50; me.inv = 2; msg(T('صاحبك قوّمك! 💪', 'A friend got you up! 💪'), 1.2); tone(660, 0.3, 0.05, 'sine'); } });
    r.on('win', function () { if (playing && !isHost) win(); });
    r.on('lose', function () { if (playing && !isHost) lose(); });
    r.onPeople(function (ppl) {
      isHost = r.isHost;
      for (var id in others) if (!ppl.some(function (p) { return p.id === id; })) delete others[id];   // left the room
      if (!$('wait').hidden) waitPaint(ppl);
    });
  }

  // ---------- local loop ----------
  var keys = {}, joy = null;
  addEventListener('keydown', function (e) { keys[e.key.toLowerCase()] = 1; if (e.key === ' ' || e.key === 'Shift') doDash(); });
  addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = 0; });
  cv.addEventListener('pointerdown', function (e) { if (e.clientX < W * 0.6 || e.pointerType === 'mouse') { joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', function (e) { if (joy && joy.id === e.pointerId) { joy.x = e.clientX; joy.y = e.clientY; } });
  var endJoy = function (e) { if (joy && joy.id === e.pointerId) joy = null; }; cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
  $('dash').addEventListener('pointerdown', function (e) { e.preventDefault(); doDash(); });
  function doDash() { if (!playing || !me.a || me.dcd > 0) return; me.dash = 0.22; me.dcd = 1.1; me.inv = Math.max(me.inv, 0.3); tone(300, 0.12, 0.03, 'sawtooth'); }

  function hurt(v) { if (me.inv > 0 || !me.a || over) return; me.hp -= v; me.inv = 0.6; buzz(40); tone(110, 0.2, 0.06); pops.push({ x: me.x, y: me.y - 30, t: tNow, s: '-' + v, c: '#f87171' }); if (me.hp <= 0 && !me.again && !Object.keys(others).length) { me.again = 1; me.hp = 40; me.inv = 2.5; msg(T('فرصة أخيرة! 💚', 'Last chance! 💚'), 1.6); tone(660, 0.3, 0.05, 'sine'); }   // alone there is no friend to get you up: one second chance
    else if (me.hp <= 0) { me.hp = 0; me.a = false; msg(T('وقعت! استنى صاحبك يقوّمك', 'You are down! Wait for a friend'), 2); } }

  function step(dt) {
    tNow += dt;
    if (VIR && boss) { var vm = vmode(), want = boss.r0 * (vm === 'grow' ? 1 + 0.9 * tNow / GROW : vm === 'chase' ? 1.9 : 1.25); boss.r += (want - boss.r) * Math.min(1, dt * 3);
      if (vm !== boss.vm) { if (vm === 'chase') { msg(T('🦠 الفيروس خرج من الغابة — اجري!', '🦠 The virus is out of the forest — run!'), 2.6); tone(70, 0.8, 0.09, 'sawtooth'); buzz([120, 60, 220]); } if (vm === 'tired') { msg(T('⏱ المؤقت خلص — الفيروس تعب وبطّل يطاردك!', '⏱ Time is up — the virus is tired and stopped chasing!'), 2.6); tone(520, 0.4, 0.06, 'sine'); } boss.vm = vm; } }
    // my movement
    var mx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), my = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if (joy) { var jx = joy.x - joy.x0, jy = joy.y - joy.y0, jl = Math.hypot(jx, jy); if (jl > 8) { mx = jx / Math.max(jl, 50); my = jy / Math.max(jl, 50); } }
    var ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    me.dcd = Math.max(0, me.dcd - dt); me.inv = Math.max(0, me.inv - dt);
    if (me.a) {
      var spd = me.dash > 0 ? 820 : 280; me.dash = Math.max(0, me.dash - dt);
      if (me.dash > 0 && ml < 0.1) { var ba = Math.atan2(me.y - boss.y, me.x - boss.x); mx = Math.cos(ba); my = Math.sin(ba); }
      me.x += mx * spd * dt; me.y += my * spd * dt;
      var rr = Math.hypot(me.x, me.y); if (rr > R - 20) { me.x *= (R - 20) / rr; me.y *= (R - 20) / rr; }
      // shoot the boss by yourself
      me.fire -= dt; if (me.fire <= 0) { me.fire = 0.15; var aa = Math.atan2(boss.y - me.y, boss.x - me.x) + (Math.random() - 0.5) * 0.06; shots.push({ x: me.x, y: me.y, vx: Math.cos(aa) * 760, vy: Math.sin(aa) * 760, l: 1.3 }); }
    }
    // others glide to where they are
    for (var id in others) { var o = others[id]; o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10); }
    if (isHost) hostTick(dt); else { boss.x += (boss.tx - boss.x) * Math.min(1, dt * 8); boss.y += (boss.ty - boss.y) * Math.min(1, dt * 8); }
    // my shots
    for (var i = shots.length - 1; i >= 0; i--) { var s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (d2(s.x, s.y, boss.x, boss.y) < boss.r * boss.r) { dmgAcc += 10; if (Math.random() < 0.15) pops.push({ x: s.x, y: s.y, t: tNow, s: '10', c: '#fde68a' }); shots.splice(i, 1); continue; } if (s.l <= 0) shots.splice(i, 1); }
    if (dmgAcc && tNow - dmgT > 0.2) { if (isHost) boss.hp -= dmgAcc; else send('d', { v: dmgAcc }); dmgAcc = 0; dmgT = tNow; }
    // emitters
    for (var e = emit.length - 1; e >= 0; e--) {
      var em = emit[e];
      if (em.aimed) { if (tNow >= em.start && !em.done) { em.done = 1; var base = Math.atan2(em.ty - em.y, em.tx - em.x); for (var k = 0; k < em.spread; k++) { var a2 = base + (k - (em.spread - 1) / 2) * 0.13; bullets.push({ x: em.x, y: em.y, vx: Math.cos(a2) * em.sp, vy: Math.sin(a2) * em.sp, r: 10, l: 5 }); } tone(240, 0.08, 0.025); } if (em.done) emit.splice(e, 1); continue; }
      while (em.next <= tNow && tNow < em.until) { for (var m = 0; m < em.arms; m++) { var a3 = em.a + m * Math.PI * 2 / em.arms; bullets.push({ x: em.x, y: em.y, vx: Math.cos(a3) * em.sp, vy: Math.sin(a3) * em.sp, r: 9, l: 5 }); } em.a += em.spin * em.every; em.next = (em.next || tNow) + em.every; }
      if (tNow >= em.until) emit.splice(e, 1);
    }
    // boss bullets
    for (var b = bullets.length - 1; b >= 0; b--) { var u = bullets[b]; u.x += u.vx * dt; u.y += u.vy * dt; u.l -= dt; if (me.a && d2(u.x, u.y, me.x, me.y) < (u.r + 16) * (u.r + 16)) { hurt(12); bullets.splice(b, 1); continue; } if (u.l <= 0 || u.x * u.x + u.y * u.y > (R + 60) * (R + 60)) bullets.splice(b, 1); }
    // mines
    for (var n = mines.length - 1; n >= 0; n--) { var mi = mines[n]; if (!mi.hit && tNow >= mi.boom) { mi.hit = 1; if (me.a && d2(mi.x, mi.y, me.x, me.y) < mi.r * mi.r) hurt(30); tone(90, 0.3, 0.05); } if (tNow > mi.boom + 0.35) mines.splice(n, 1); }
    // beams
    for (var z = beams.length - 1; z >= 0; z--) { var bm = beams[z]; if (tNow > bm.t1) { beams.splice(z, 1); continue; } if (tNow >= bm.t0 && me.a) { var ang = bm.a + bm.spin * (tNow - bm.t0), px = me.x - boss.x, py = me.y - boss.y, along = px * Math.cos(ang) + py * Math.sin(ang), side = Math.abs(-px * Math.sin(ang) + py * Math.cos(ang)); if (along > 0 && side < bm.w + 14) hurt(18); } }
    for (var y = tele.length - 1; y >= 0; y--) if (tNow > tele[y].until) tele.splice(y, 1);
    // touching the boss hurts
    if (me.a && d2(me.x, me.y, boss.x, boss.y) < (boss.r + 14) * (boss.r + 14)) hurt(20);
    // getting a friend up: stand next to them for 2 seconds
    for (var oid in others) { var f = others[oid]; if (!f.a && me.a && d2(f.x, f.y, me.x, me.y) < 70 * 70) { revive[oid] = (revive[oid] || 0) + dt; if (revive[oid] >= 2) { revive[oid] = 0; f.a = true; send('rv', { id: oid }); tone(660, 0.3, 0.05, 'sine'); } } else revive[oid] = 0; }
    if (!room && !me.a && !over) lose();   // alone: nobody can get you up
    // send my state
    sendT -= dt; if (sendT <= 0 && room) { sendT = 0.15; send('p', { x: Math.round(me.x), y: Math.round(me.y), hp: me.hp, a: me.a, n: me.n, c: COLS.indexOf(me.c) }); if (isHost) send('b', { x: Math.round(boss.x), y: Math.round(boss.y), hp: Math.round(boss.hp), ph: boss.ph }); }
    for (var pp = pops.length - 1; pp >= 0; pp--) if (tNow - pops[pp].t > 0.8) pops.splice(pp, 1);
    hud();
  }
  var hudT = 0;
  function hud() {
    if (!boss) return; $('bossFill').style.width = Math.max(0, 100 * boss.hp / boss.max) + '%';
    if (tNow - hudT < 0.3) return; hudT = tNow;
    if (VIR) { var vm = vmode(); $('bossName').textContent = B.ic + ' ' + B.name[EN ? 1 : 0] + (vm === 'tired' ? '' : '  ·  ⏱ ' + clockTxt() + '  ·  ' + (vm === 'grow' ? T('بيكبر في الغابة…', 'growing in the forest…') : T('بيطاردك!', 'chasing you!'))); $('bossName').style.color = vm === 'chase' ? '#fca5a5' : ''; }
    var L = [me].concat(Object.keys(others).map(function (k) { return others[k]; }));
    $('team').innerHTML = ''; L.forEach(function (p) { var s = document.createElement('span'); s.style.borderBottom = '3px solid ' + p.c; s.textContent = (p.a ? '❤️ ' + Math.max(0, p.hp | 0) : '💤') + ' ' + p.n; $('team').appendChild(s); });
  }
  var msgT = 0; function msg(s, sec) { $('msg').textContent = s; clearTimeout(msgT); msgT = setTimeout(function () { $('msg').textContent = ''; }, (sec || 1.5) * 1000); }
  function phaseFx(ph) { if (me && me.a) { me.hp = Math.min(100, me.hp + 30); pops.push({ x: me.x, y: me.y - 30, t: tNow, s: '+30', c: '#4ade80' }); }   // hard but possible: a breath at every new phase
    msg(ph === 2 ? T('البوس اتعصّب! 😠', 'The boss is angry! 😠') : T('آخر مرحلة! 🔥', 'Last phase! 🔥'), 1.6); buzz(120); tone(90, 0.6, 0.07, 'sawtooth'); }

  // ---------- drawing ----------
  function draw() {
    var g = cx; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#0b1020'; g.fillRect(0, 0, W, H);
    if (!boss) return;
    var sc = Math.min(W, H) / (W < 700 ? 600 : 820), camX = me.x * 0.75 + boss.x * 0.25, camY = me.y * 0.75 + boss.y * 0.25;
    g.translate(W / 2, H / 2); g.scale(sc, sc); g.translate(-camX, -camY);
    // arena
    var grd = g.createRadialGradient(0, 0, 100, 0, 0, R); grd.addColorStop(0, B.c2); grd.addColorStop(1, '#0b1020');
    g.fillStyle = grd; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = B.c; g.lineWidth = 6; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 0.08; g.lineWidth = 2;
    for (var i = -R; i <= R; i += 90) { g.beginPath(); g.moveTo(i, -R); g.lineTo(i, R); g.moveTo(-R, i); g.lineTo(R, i); g.stroke(); }
    g.globalAlpha = 1;
    if (VIR) {   // the thick forest where the virus lives
      var fg = g.createRadialGradient(LAIR.x, LAIR.y, 40, LAIR.x, LAIR.y, LAIR.r + 60); fg.addColorStop(0, 'rgba(5,46,22,.95)'); fg.addColorStop(0.75, 'rgba(6,78,59,.6)'); fg.addColorStop(1, 'rgba(6,78,59,0)'); g.fillStyle = fg; g.beginPath(); g.arc(LAIR.x, LAIR.y, LAIR.r + 60, 0, 7); g.fill();
      TREES.forEach(function (t) { if (d2(t.x, t.y, boss.x, boss.y) < (boss.r + t.s * 0.6) * (boss.r + t.s * 0.6)) return;   // the growing virus flattens the trees it touches
        g.fillStyle = '#3f2a14'; g.fillRect(t.x - 4, t.y - 4, 8, t.s * 0.55); var sw = Math.sin(tNow * 1.3 + t.c * 9) * 3;
        g.fillStyle = t.c < 0.33 ? '#14532d' : t.c < 0.66 ? '#166534' : '#15803d'; g.beginPath(); g.arc(t.x + sw, t.y - t.s * 0.35, t.s * 0.62, 0, 7); g.fill();
        g.fillStyle = 'rgba(74,222,128,.22)'; g.beginPath(); g.arc(t.x + sw - t.s * 0.18, t.y - t.s * 0.52, t.s * 0.3, 0, 7); g.fill(); });
    }
    // telegraphs
    tele.forEach(function (t) { g.strokeStyle = 'rgba(239,68,68,' + (0.35 + 0.3 * Math.sin(tNow * 30)) + ')'; g.lineWidth = boss.r * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(t.x0, t.y0); g.lineTo(t.x1, t.y1); g.stroke(); });
    mines.forEach(function (m) { var k = Math.max(0, Math.min(1, 1 - (m.boom - tNow) / 1.3)); if (!m.hit) { g.fillStyle = 'rgba(239,68,68,' + (0.12 + 0.25 * k) + ')'; g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill(); g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, m.r * k, 0, 7); g.stroke(); } else { g.fillStyle = 'rgba(253,186,116,' + Math.max(0, 1 - (tNow - m.boom) / 0.35) + ')'; g.beginPath(); g.arc(m.x, m.y, m.r * 1.1, 0, 7); g.fill(); } });
    beams.forEach(function (bm) { var on = tNow >= bm.t0, ang = bm.a + bm.spin * Math.max(0, tNow - bm.t0); g.save(); g.translate(boss.x, boss.y); g.rotate(ang); g.fillStyle = on ? 'rgba(255,255,255,.9)' : 'rgba(239,68,68,.25)'; g.fillRect(0, -(on ? bm.w : 6), 1300, (on ? bm.w : 6) * 2); if (on) { g.fillStyle = B.c; g.globalAlpha = 0.5; g.fillRect(0, -bm.w * 1.6, 1300, bm.w * 3.2); } g.restore(); });
    // boss
    g.save(); g.translate(boss.x, boss.y);
    var pulse = 1 + 0.04 * Math.sin(tNow * 6) + (boss.ph - 1) * 0.03;
    g.shadowColor = B.c; g.shadowBlur = 40; g.fillStyle = B.c; g.beginPath();
    var spikes = B.kind === 'virus' ? 12 : B.kind === 'golem' ? 7 : B.kind === 'mecha' ? 8 : 0;
    if (spikes) { for (var s = 0; s <= spikes * 2; s++) { var a = s * Math.PI / spikes + tNow * 0.3, rr = (s % 2 ? boss.r : boss.r * 1.22) * pulse; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
    else g.arc(0, 0, boss.r * pulse, 0, 7);
    g.fill(); g.shadowBlur = 0;
    g.fillStyle = B.c2; g.beginPath(); g.arc(0, 0, boss.r * 0.72, 0, 7); g.fill();
    var look = Math.atan2(me.y - boss.y, me.x - boss.x);
    [-1, 1].forEach(function (sd) { var ex = Math.cos(look) * 14 + sd * 26, ey = Math.sin(look) * 10 - 12; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 15, 0, 7); g.fill(); g.fillStyle = boss.ph === 3 ? '#ef4444' : '#111'; g.beginPath(); g.arc(ex + Math.cos(look) * 5, ey + Math.sin(look) * 5, 7, 0, 7); g.fill(); });
    g.strokeStyle = '#111'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 52, 26, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();   // angry mouth
    g.beginPath(); g.moveTo(-44, -38); g.lineTo(-12, -26); g.moveTo(44, -38); g.lineTo(12, -26); g.stroke();   // angry brows
    g.fillStyle = '#fff'; for (var tth = -2; tth <= 2; tth++) { g.beginPath(); g.moveTo(tth * 9 - 4, 28); g.lineTo(tth * 9 + 4, 28); g.lineTo(tth * 9, 36); g.fill(); }
    g.restore();
    // bullets
    g.fillStyle = B.c; g.shadowColor = B.c; g.shadowBlur = 14;
    bullets.forEach(function (u) { g.beginPath(); g.arc(u.x, u.y, u.r, 0, 7); g.fill(); });
    g.shadowBlur = 0; g.fillStyle = '#fff'; bullets.forEach(function (u) { g.beginPath(); g.arc(u.x, u.y, u.r * 0.45, 0, 7); g.fill(); });
    g.fillStyle = '#fde68a'; shots.forEach(function (s) { g.beginPath(); g.arc(s.x, s.y, 5, 0, 7); g.fill(); });
    // players
    function pl(p, mine) {
      g.globalAlpha = p.a ? (mine && me.inv > 0 && Math.floor(tNow * 20) % 2 ? 0.4 : 1) : 0.45;
      g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 18, 0, 7); g.fill(); g.strokeStyle = mine ? '#fff' : '#0b1020'; g.lineWidth = 4; g.stroke();
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '800 15px system-ui'; g.textAlign = 'center'; g.fillText(p.a ? p.n : '💤 ' + p.n, p.x, p.y - 28);
      if (!p.a && revive[p.id]) { g.strokeStyle = '#22c55e'; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y, 28, -1.57, -1.57 + 6.283 * revive[p.id] / 2); g.stroke(); }
    }
    for (var id in others) { others[id].id = id; pl(others[id], false); }
    pl(me, true);
    pops.forEach(function (p) { g.globalAlpha = 1 - (tNow - p.t) / 0.8; g.fillStyle = p.c; g.font = '900 18px system-ui'; g.fillText(p.s, p.x, p.y - (tNow - p.t) * 40); }); g.globalAlpha = 1;
    // joystick
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (joy) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(joy.x0, joy.y0, 50, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; var jx = joy.x - joy.x0, jy = joy.y - joy.y0, jl = Math.hypot(jx, jy), k = jl > 50 ? 50 / jl : 1; g.beginPath(); g.arc(joy.x0 + jx * k, joy.y0 + jy * k, 22, 0, 7); g.fill(); }
    if (!me.a) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H); }
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (playing && !document.hidden) step(dt);
    draw(); if (!TEST) requestAnimationFrame(frame);
  }
  var TEST = q.get('debug') === '1';
  if (TEST) setInterval(function () { frame(performance.now()); }, 16); else requestAnimationFrame(frame);
  if (q.get('debug') === '1') window.__bossT = function (v) { tNow = v; me.hp = 100; return [Math.round(boss.x), Math.round(boss.y), Math.round(boss.r), Math.round(me.x), Math.round(me.y), vmode()]; };
  if (q.get('debug') === '1') window.__boss = function () { return { t: +tNow.toFixed(1), hp: boss && Math.round(boss.hp), max: boss && boss.max, shots: shots && shots.length, bullets: bullets && bullets.length, me: me && { hp: me.hp, a: me.a }, over: over }; };   // tests only

  // ---------- end ----------
  function win() {
    if (over) return; over = true; playing = false;
    tone(523, 0.2, 0.06, 'sine'); setTimeout(function () { tone(659, 0.2, 0.06, 'sine'); }, 180); setTimeout(function () { tone(784, 0.5, 0.06, 'sine'); }, 360); buzz([80, 60, 160]);
    $('eIc').textContent = '🏆'; $('eT').textContent = T('هزمتوا ' + B.name[0] + '!', 'You beat ' + B.name[1] + '!');
    $('eInfo').textContent = T('شرف ليك إنك قتلت البوس. الميدالية بتتحط في البروفايل بتاعك.', 'An honour: you killed the boss. The medal goes on your profile.');
    $('eMed').innerHTML = ''; $('eMed').appendChild(badge(null, T('بنشوف ميداليتك…', 'Getting your medal…')));
    claim(); show('end');
  }
  function lose() {
    if (over) return; over = true; playing = false;
    $('eIc').textContent = '💀'; $('eT').textContent = T('البوس كسب المرة دي', 'The boss won this time');
    $('eInfo').textContent = T('جرّبوا تاني — اتحركوا كتير، واستخدموا الداش، وقوّموا بعض.', 'Try again — keep moving, dash, and get each other up.');
    $('eMed').innerHTML = ''; show('end');
  }
  function badge(tier, text) {
    var m = tier && DSBoss.MEDAL[tier], d = document.createElement('div'); d.className = 'med';
    d.style.background = m ? m.bg : '#1e293b'; d.style.color = m ? m.fg : '#fff';
    d.textContent = m ? m.ic + ' ' + T('ميدالية ' + m.n[0], m.n[1] + ' medal') + ' · ' + B.name[EN ? 1 : 0] : text;
    return d;
  }
  // the server decides the medal: 1st team platinum, 2nd gold, the rest rusty
  var sb = null;
  function client() { if (!sb && window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); return sb; }
  function claim() {
    var grp = (room ? room.code : 'solo' + me.id) + '-' + goSeed.toString(36), c = client();
    var keep = function (tier) { var M = ls(KEY_MED) || {}; var rank = { platinum: 3, gold: 2, rusty: 1 }; if (!M[B.id] || rank[tier] > rank[M[B.id].t]) M[B.id] = { t: tier, at: Date.now(), n: B.name }; ls(KEY_MED, M); $('eMed').innerHTML = ''; $('eMed').appendChild(badge(tier)); };
    var pending = function (why) { var P = ls(KEY_PEND) || []; if (!P.some(function (x) { return x.b === B.id; })) P.push({ b: B.id, g: grp, at: Date.now() }); ls(KEY_PEND, P); $('eMed').innerHTML = ''; $('eMed').appendChild(badge(null, '🎖️ ' + why)); };
    if (!c || !navigator.onLine) return pending(T('ميداليتك محفوظة — هتتسجّل أول ما النت يرجع', 'Your medal is saved — it is sent when you are online'));
    c.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return pending(T('سجّل دخول عشان الميدالية تتحط في بروفايلك', 'Sign in so the medal goes on your profile'));
      return c.rpc('boss_medal', { p_boss: B.id, p_group: grp }).then(function (r) {
        if (r.error || !DSBoss.MEDAL[r.data]) return pending(T('ميداليتك محفوظة — السيرفر هيسجّلها بعدين', 'Your medal is saved — the server records it later'));
        keep(r.data);
      });
    }).catch(function () { pending(T('ميداليتك محفوظة — هتتسجّل بعدين', 'Your medal is saved — it is sent later')); });
  }

  // ---------- menu / rooms ----------
  function fmtDay(t) { try { return new Date(t).toLocaleDateString(EN ? 'en-GB' : 'ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return new Date(t).toDateString(); } }
  function menu() {
    show('menu'); $('mIc').textContent = B.ic; $('mName').textContent = B.name[EN ? 1 : 0];
    var st = $('mSt');
    if (OPEN === 'live') { st.textContent = T('🔴 الإيفنت شغال دلوقتي', '🔴 EVENT LIVE NOW'); st.style.background = '#dc2626'; $('mInfo').textContent = Date.now() < 1796940000000 ? T('بوس قوي جداً. اهزموه مع بعض: أول فريق ياخد ميدالية بلاتينيوم (موجودة يوم 9 و10/12 بس!)، التاني ذهبية، واللي بعدهم مصدية.', 'A very strong boss. Beat it together: the first team gets platinum (only on 9 and 10 Dec!), the second gold, everyone after rusty.') : T('بوس قوي جداً. اهزموه مع بعض: أول فريق ياخد ميدالية ذهبية، واللي بعده مصدية. (البلاتينيوم كانت يوم 9 و10/12 بس)', 'A very strong boss. Beat it together: the first team gets gold, everyone after rusty. (Platinum was only on 9 and 10 Dec)'); }
    else if (OPEN === 'replay') { st.textContent = T('🔁 يوم 4 — تقدر تلعبه تاني', '🔁 The 4th — play it again'); st.style.background = '#2563eb'; $('mInfo').textContent = T('ألعاب الإيفنتات بترجع يوم 4 من كل شهر بس.', 'Event games come back only on the 4th of every month.'); }
    else { st.textContent = T('🔒 مقفول دلوقتي', '🔒 Locked now'); st.style.background = '#475569'; var nx = DSBoss.next(), nr = DSBoss.nextReplay(); $('mInfo').textContent = T('بيرجع يوم 4: ', 'Comes back on the 4th: ') + fmtDay(nr) + (nx ? T(' · البوس الجاي: ', ' · Next boss: ') + nx.ic + ' ' + nx.name[EN ? 1 : 0] + ' — ' + fmtDay(nx.s) : '');
      if (window.DSTimer && !$('mTm')) { var tb = document.createElement('button'); tb.id = 'mTm'; tb.className = 'btn'; tb.type = 'button'; tb.textContent = '⏳ ' + T('شيل التايمر والعب دلوقتي', 'Remove the timer and play now'); tb.onclick = function () { DSTimer.open(); }; $('mInfo').parentNode.insertBefore(tb, $('mInfo').nextSibling); } }
    var M = ls(KEY_MED) || {}; $('mMed').innerHTML = ''; if (M[B.id]) $('mMed').appendChild(badge(M[B.id].t));
    $('bRand').textContent = '🎲 ' + T('العب مع لاعيبة عشوائيين (5)', 'Play with random players (5)');
    $('bFr').textContent = '👥 ' + T('العب مع صحابك', 'Play with your friends');
    $('bSolo').textContent = '🦖 ' + T('لوحدك', 'Alone');
    $('mHow').textContent = T('اتحرك بصباعك الشمال (أو WASD) — بتضرب البوس لوحدك — DASH عشان تفادى. صاحبك يقف جنبك ثانيتين يقوّمك.', 'Move with your left thumb (or WASD) — you shoot by yourself — DASH to dodge. A friend next to you for 2 s gets you up.');
    var ok = !!OPEN; ['bRand', 'bFr', 'bSolo'].forEach(function (id) { $(id).disabled = !ok; });
    if (DSNet.offline()) { $('bRand').disabled = $('bFr').disabled = true; }
  }
  var autoT = 0, want = 5;
  function waitPaint(ppl) {
    $('wIc').textContent = B.ic; $('wT').textContent = T('مستنيين اللاعيبة…', 'Waiting for players…') + ' ' + ppl.length + '/' + want;
    $('wPpl').textContent = ppl.map(function (p) { return p.n; }).join(' · ') + (room ? '  ·  ' + T('كود الأوضة: ', 'Room code: ') + room.code : '');
    $('wGo').hidden = !(room && room.isHost); $('wGo').disabled = ppl.length < 2; $('wGo').textContent = T('ابدأ', 'Start') + ' (' + ppl.length + ')';
    if (room && room.isHost && ppl.length >= want) start();
  }
  function start() { if (!room || !room.isHost || playing) return; clearTimeout(autoT); var n = Math.min(5, room.people.length), d = { seed: (Math.random() * 1e9) >>> 0, n: n, hp: maxHpFor(n) }; room.send('go', d); reset(n, d.seed, d.hp); isHost = true; show(null); msg(T('يلا!', 'GO!'), 1.2); }
  function joinCode(code, n) {
    want = Math.max(2, Math.min(5, n || 5)); show('wait'); $('wT').textContent = T('بندخل الأوضة…', 'Joining the room…');
    DSNet.join('boss-' + B.id, code, { max: 5, title: 'BOSS' }).then(function (r) {
      wire(r); waitPaint(r.people);
      // matched players: start when everyone is in, or after 25 s with whoever came
      autoT = setTimeout(function () { if (room && room.isHost && room.people.length >= 2) start(); }, 25000);
    }).catch(function () { menu(); alert(T('ما قدرناش ندخل الأوضة', 'Could not join the room')); });
  }
  $('bSolo').onclick = function () { room = null; isHost = true; reset(1, (Math.random() * 1e9) >>> 0, maxHpFor(1)); show(null); msg(T('يلا!', 'GO!'), 1.2); };
  $('bFr').onclick = function () { DSNet.lobby({ game: 'boss-' + B.id, title: B.ic + ' BOSS', max: 5, onJoin: function (r) { want = 5; wire(r); show('wait'); waitPaint(r.people); } }); };
  $('bRand').onclick = function () { if (window.DSBossQ) DSBossQ.queue(B, function (code, n) { joinCode(code, n); }); };
  $('wGo').onclick = start;
  $('wLeave').onclick = function () { try { room && room.leave(); } catch (e) {} room = null; menu(); };
  $('eAgain').textContent = T('العب تاني', 'Play again'); $('eProf').textContent = T('بروفايلي', 'My profile');
  $('eAgain').onclick = function () { if (room && room.isHost) { start(); } else if (room) { show('wait'); waitPaint(room.people); } else $('bSolo').onclick(); };
  [].forEach.call(document.querySelectorAll('[data-t=home]'), function (e) { e.textContent = T('الرئيسية', 'Home'); });

  if (q.get('room') && OPEN && /^[A-Z0-9]{4,8}$/.test(q.get('room'))) joinCode(q.get('room'), +q.get('n') || 5); else menu();
  // the 5-player invite also works on this page
  var s = document.createElement('script'); s.src = '../../assets/js/ds_bossq.js?v=V01'; document.head.appendChild(s);
})();
