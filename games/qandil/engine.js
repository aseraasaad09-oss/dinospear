/* ليالي قنديل · engine V01 — the night loop shared by all five parts.
   A night = systems (doors, cams, booth, vault, radio, finale…) + puppets with an AI level 0..20.
   Drawn on one canvas in a 1280×720 virtual space that is scaled to any phone, iPad or laptop. */
(function () {
  'use strict';
  var D = window.QD, A = window.QA, S = window.QS;
  var E = window.QE = {};
  var W = 1280, H = 720;
  E.W = W; E.H = H;
  E.en = false; try { E.en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = E.T = function (p) { return p ? (typeof p === 'string' ? p : p[E.en ? 1 : 0]) : ''; };
  var rnd = E.rnd = function (a, b) { return a + Math.random() * (b - a); };
  var ri = E.ri = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  var pick = E.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = E.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  var cv, c, sc = 1, ox = 0, oy = 0, raf = 0, last = 0;
  var G = null;
  E.sys = {};   /* systems register themselves here (systems.js) */

  /* ---------------- text + buttons ---------------- */
  var FONT = '"Cairo", system-ui, "Segoe UI", Tahoma, sans-serif';
  E.txt = function (s, x, y, size, col, align, weight, maxW) {
    c.font = (weight || 800) + ' ' + size + 'px ' + FONT; c.fillStyle = col || '#fff'; c.textAlign = align || 'center'; c.textBaseline = 'middle';
    c.direction = E.en ? 'ltr' : 'rtl';
    if (maxW) c.fillText(s, x, y, maxW); else c.fillText(s, x, y);
  };
  E.btnDraw = function (b) {
    var on = b.on, dis = b.dis;
    c.save();
    if (dis) c.globalAlpha = .38;
    A.rr(c, b.x, b.y, b.w, b.h, 14);
    var g = c.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (on) { g.addColorStop(0, b.onCol || '#ffd36a'); g.addColorStop(1, b.onCol2 || '#b8801c'); }
    else { g.addColorStop(0, b.col || '#3a2c22'); g.addColorStop(1, b.col2 || '#1d1510'); }
    c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = on ? '#fff3c4' : (b.edge || '#7a5a3a'); c.stroke();
    if (b.prog != null) { c.save(); A.rr(c, b.x, b.y, b.w, b.h, 14); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(b.x, b.y, b.w * b.prog, b.h); c.restore(); }
    E.txt(b.label, b.x + b.w / 2, b.y + b.h / 2 - (b.sub ? 9 : 0), b.fs || 22, on ? '#1a1008' : '#fbeed6', 'center', 900, b.w - 12);
    if (b.sub) E.txt(b.sub, b.x + b.w / 2, b.y + b.h / 2 + 15, 13, on ? '#3a2a10' : '#c9b59a', 'center', 700, b.w - 10);
    c.restore();
  };

  /* ---------------- canvas fitting ---------------- */
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), vw = window.innerWidth, vh = window.innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    sc = Math.min(vw / W, vh / H) * dpr; ox = (cv.width - W * sc) / 2; oy = (cv.height - H * sc) / 2;
  }
  function toV(e) {
    var r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
    return { x: ((e.clientX - r.left) * dpr - ox) / sc, y: ((e.clientY - r.top) * dpr - oy) / sc };
  }
  function hit(b, p) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }

  /* ---------------- night setup ---------------- */
  E.start = function (cfg, done) {
    cv = document.getElementById('cv'); c = cv.getContext('2d'); E.c = c;
    cv.hidden = false; fit();
    S.init();
    G = E.G = {
      cfg: cfg, part: cfg.part, night: cfg.night, t: 0, hourLen: cfg.hourLen || 45, view: 'office',
      power: 100, drainBase: cfg.drain || .1, out: false, outT: 0, chars: [], sys: [], btns: [], holds: {},
      flashT: 0, msg: null, msgT: 0, end: null, scare: null, overlay: null, shake: 0, noise: 0, done: done,
      camRoom: null, camGlitch: 0, rooms: cfg.rooms ? D.rooms[cfg.rooms] : null, keys: {}
    };
    cfg.systems.forEach(function (s) { var name = typeof s === 'string' ? s : s[0]; var sys = Object.create(E.sys[name]); sys.opt = typeof s === 'string' ? {} : s[1]; G.sys.push(sys); });
    (cfg.chars || []).forEach(function (ch) { E.addChar(ch); });
    G.sys.forEach(function (s) { s.init && s.init(G); });
    S.ambient(true, cfg.drone || 55);
    E.toast(T(['الليلة ', 'Night ']) + cfg.night + ' · 12 ' + T(['ص', 'AM']), 3);
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    bind();
  };
  E.addChar = function (ch) {
    var o = Object.assign({ i: 0, timer: 0, atDoor: false, doorT: 0, back: 0, iv: 5, lvl: 0, doorWait: 3, fl: 0 }, ch);
    o.timer = o.iv * rnd(.6, 1.4);
    G.chars.push(o); return o;
  };
  E.charAt = function (room) { return G.chars.filter(function (ch) { return ch.path && ch.path[ch.i] === room && !ch.hidden; }); };
  E.room = function (ch) { return ch.path ? ch.path[ch.i] : null; };
  E.toast = function (s, sec) { G.msg = s; G.msgT = sec || 2.5; };
  E.retreat = function (ch, to) {
    ch.atDoor = false; ch.fl = 0; ch.i = to != null ? to : (typeof ch.back === 'function' ? ch.back() : ch.back);
    ch.timer = ch.iv * rnd(1, 1.6);
    if (ch.onRetreat) ch.onRetreat(ch);
    if (G.view === 'cams') G.camGlitch = .4;
  };
  E.attack = function (id, why) {
    if (G.end || G.scare) return;
    G.scare = { id: id, t: 0, why: why || null };
    S.hold('flash', false); S.hold('pump', false); S.hold('radio', false);
    S.play('scare'); G.view = 'office'; G.overlay = null;
  };
  E.act = function (kind) { G.sys.forEach(function (s) { s.onAct && s.onAct(G, kind); }); };
  E.has = function (name) { return G.sys.some(function (s) { return s.name === name; }); };
  E.getSys = function (name) { for (var i = 0; i < G.sys.length; i++) if (G.sys[i].name === name) return G.sys[i]; return null; };
  E.hour = function () { return Math.min(6, Math.floor(G.t / G.hourLen)); };
  E.defended = function (entry, ch) { for (var i = 0; i < G.sys.length; i++) { var s = G.sys[i]; if (s.defends && s.defends(G, entry, ch)) return true; } return false; };

  /* ---------------- AI ---------------- */
  function moveChars(dt) {
    var hb = E.hour() >= 4 ? 2 : E.hour() >= 2 ? 1 : 0;
    G.chars.forEach(function (ch) {
      if (ch.custom || !ch.path || ch.lvl <= 0) return;
      if (ch.atDoor) {
        ch.doorT -= dt;
        if (ch.doorTick) ch.doorTick(ch, dt);
        if (ch.doorT <= 0) {
          if (E.defended(ch.entry, ch)) { if (ch.onBlocked) ch.onBlocked(ch); E.retreat(ch); }
          else if (G.view === 'cams' && !ch.ignoreCams) { ch.doorT = .01; ch.waitCams = (ch.waitCams || 0) + dt; if (ch.waitCams > 3.5) E.attack(ch.id); }
          else E.attack(ch.id);
        }
        return;
      }
      var mul = ch.speed ? ch.speed(ch) : 1;
      ch.timer -= dt * mul;
      if (ch.timer > 0) return;
      ch.timer = ch.iv * rnd(.85, 1.2);
      if (ri(1, 20) > ch.lvl + hb + (ch.bonus ? ch.bonus(ch) : 0)) return;
      if (ch.canMove && !ch.canMove(ch)) return;
      var from = ch.path[ch.i];
      if (ch.choose) ch.choose(ch);
      ch.i = Math.min(ch.i + 1, ch.path.length - 1);
      if (G.view === 'cams' && (from === G.camRoom || ch.path[ch.i] === G.camRoom)) G.camGlitch = .5;
      if (ch.onMove) ch.onMove(ch);
      if (ch.i >= ch.path.length - 1) { ch.atDoor = true; ch.waitCams = 0; ch.doorT = typeof ch.doorWait === 'function' ? ch.doorWait(ch) : ch.doorWait * rnd(.85, 1.25); if (ch.onDoor) ch.onDoor(ch); }
    });
  }

  /* ---------------- loop ---------------- */
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!G) return;
    if (!document.hidden && !G.paused) update(dt);
    draw();
  }
  function update(dt) {
    if (G.scare) { G.scare.t += dt; G.shake = 18; if (G.scare.t > 1.7) finish(false); return; }
    if (G.end) { G.end.t += dt; if (G.end.t > 5) finish(true); return; }
    G.t += dt;
    if (G.view !== 'cams') lookStep(dt);
    if (G.msgT > 0) G.msgT -= dt;
    if (G.camGlitch > 0) G.camGlitch -= dt;
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 40);
    G.noise = Math.max(0, G.noise - dt * (G.noiseDecay || 6));
    /* power */
    var use = 0; G.sys.forEach(function (s) { if (s.usage) use += s.usage(G); });
    G.use = use;
    if (!G.out && !G.cfg.noPower) {
      G.power -= dt * (G.drainBase + use) * (G.cfg.drainMul || 1);
      if (G.power <= 0) { G.power = 0; G.out = true; G.outT = rnd(6, 14); G.view = 'office'; S.play('off'); S.ambient(false); G.sys.forEach(function (s) { s.onOut && s.onOut(G); }); }
    }
    if (G.out) { G.outT -= dt; if (G.outT <= 0) E.attack(G.cfg.outChar || (G.chars[0] && G.chars[0].id) || 'qandil'); }
    G.sys.forEach(function (s) { s.update && s.update(G, dt); });
    if (G.scare) return;
    moveChars(dt);
    if (G.scare) return;
    /* dawn */
    if (G.t >= G.hourLen * 6 && !G.cfg.noDawn) {
      var block = G.sys.some(function (s) { return s.blockDawn && s.blockDawn(G); });
      if (block) return;
      E.win();
    }
  }
  E.win = function (why) { if (G.end || G.scare) return; G.end = { t: 0, why: why || null }; S.stopAll(); S.play('sixam'); G.overlay = null; };
  function finish(won) {
    var g = G; if (!g || g.finished) return; g.finished = true;
    cancelAnimationFrame(raf); unbind(); S.stopAll(); cv.hidden = true;
    var res = { won: won, id: g.scare && g.scare.id, why: (g.scare && g.scare.why) || (g.end && g.end.why), t: g.t };
    G = E.G = null;
    g.done && g.done(res);
  };
  E.quit = function () { if (!G) return; var d = G.done; G.done = null; finish(false); d && d({ quit: true }); };

  /* ---------------- drawing ---------------- */
  function draw() {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
    if (!G) return;
    var sh = G.shake ? (Math.random() - .5) * G.shake : 0;
    c.setTransform(sc, 0, 0, sc, ox + sh * sc, oy + sh * .6 * sc);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    G.btns = [];
    if (G.scare) { drawScare(); c.restore(); return; }
    if (G.end) { drawEnd(); c.restore(); return; }
    if (G.view === 'cams') drawCams(); else drawOfficeLook();
    if (G.out) { c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(0, 0, W, H); if (Math.sin(G.t * 3) > .2) { A.puppet(c, G.cfg.outChar || 'mismar', W / 2, H * .98, 1.6, { t: G.t, noStrings: true, dark: .35 }); } }
    G.sys.forEach(function (s) { s.drawTop && s.drawTop(G, c); });
    if (G.overlay) G.overlay.draw(G, c);
    hud();
    G.btns.forEach(E.btnDraw);
    c.restore();
  }
  /* free look: the office is wider than the screen; drag, arrow keys or the edge arrows turn your head */
  var LOOK = 230;
  function drawOfficeLook() {
    var lx = G.look || 0, k0 = G.btns.length;
    c.save(); c.translate(-lx, 0);
    G.sys.forEach(function (s) { s.drawOffice && s.drawOffice(G, c); });
    sideWall(-LOOK, 'L'); sideWall(W, 'R');
    c.restore();
    for (var i = k0; i < G.btns.length; i++) G.btns[i].x -= lx;
    if (!G.out && !G.overlay) {
      if (lx > -LOOK + 4) E.addBtn({ id: 'lookL', hold: true, x: 0, y: H / 2 - 60, w: 46, h: 120, label: '◀', fs: 22, col: 'rgba(20,14,10,.55)', col2: 'rgba(0,0,0,.55)' });
      if (lx < LOOK - 4) E.addBtn({ id: 'lookR', hold: true, x: W - 46, y: H / 2 - 60, w: 46, h: 120, label: '▶', fs: 22, col: 'rgba(20,14,10,.55)', col2: 'rgba(0,0,0,.55)' });
    }
  }
  function sideWall(x0, side) {
    var sw = G.cfg.side || {}, col = sw.col || ['#120c09', '#1e140e'];
    var g = c.createLinearGradient(x0, 0, x0 + LOOK, 0);
    g.addColorStop(side === 'L' ? 0 : 1, '#000'); g.addColorStop(side === 'L' ? 1 : 0, col[1]);
    c.fillStyle = g; c.fillRect(x0, 0, LOOK, H);
    c.fillStyle = col[0]; c.fillRect(x0, H * .78, LOOK, H * .22);
    G.sys.forEach(function (s) { s.drawSide && s.drawSide(G, c, side, x0, LOOK); });
    if (G.cfg.secret && G.cfg.secret.side === side && !G.secretFound) {
      var sx = x0 + LOOK * .5, sy = H * .66, a = .25 + Math.sin(G.t * 2) * .15;
      c.save(); c.globalAlpha = a; c.shadowColor = '#ffcf6a'; c.shadowBlur = 18; A.ell(c, sx, sy, 10, 10, '#ffcf6a'); c.restore();
      E.addBtn({ id: 'secret', x: sx - 26, y: sy - 26, w: 52, h: 52, label: '', col: 'rgba(0,0,0,0)', col2: 'rgba(0,0,0,0)', edge: 'rgba(0,0,0,0)' });
    }
  }
  function lookStep(dt) {
    var v = (G.holds.lookL || G.keys.arrowleft ? -1 : 0) + (G.holds.lookR || G.keys.arrowright ? 1 : 0);
    if (v) G.look = Math.max(-LOOK, Math.min(LOOK, (G.look || 0) + v * dt * 520));
  }
  E.addBtn = function (b) { G.btns.push(b); return b; };
  function hud() {
    var h = E.hour(), lbl = (h === 0 ? 12 : h) + ' ' + T(['ص', 'AM']);
    c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; A.rr(c, W - 230, 10, 220, 70, 14); c.fill(); c.restore();
    E.txt(lbl, W - 120, 36, 34, '#fff4d6', 'center', 900);
    E.txt(T(['الليلة ', 'Night ']) + G.night + (G.cfg.label ? ' · ' + G.cfg.label : ''), W - 120, 66, 15, '#d9c6a4', 'center', 700, 210);
    if (!G.cfg.noPower) {
      c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; A.rr(c, 10, 10, 250, 70, 14); c.fill(); c.restore();
      var pw = Math.ceil(G.power);
      E.txt(T(G.cfg.powerName || ['الكهربا', 'Power']) + ' ' + pw + '%', 135, 34, 22, pw < 20 ? '#ff7b6b' : '#fff4d6', 'center', 900);
      var bars = Math.min(5, 1 + Math.round(G.use / .1));
      for (var i = 0; i < 5; i++) { c.fillStyle = i < bars ? (i < 2 ? '#7bd389' : i < 4 ? '#f2c14e' : '#ff6b5b') : 'rgba(255,255,255,.15)'; c.fillRect(60 + i * 30, 54, 24, 14); }
    }
    E.addBtn({ id: 'pause', x: W / 2 - 34, y: 8, w: 68, h: 40, label: '❚❚', fs: 18, col: 'rgba(30,20,14,.7)', col2: 'rgba(10,6,4,.7)' });
    if (innerHeight > innerWidth * 1.05) { c.fillStyle = 'rgba(120,60,10,.85)'; A.rr(c, W / 2 - 300, H - 150, 600, 44, 12); c.fill(); E.txt(T(['🔄 لف الجهاز بالعرض عشان تشوف أحسن', '🔄 Turn your device sideways for a better view']), W / 2, H - 128, 20, '#fff', 'center', 800, 580); }
    if (G.msgT > 0 && G.msg) { c.save(); c.globalAlpha = Math.min(1, G.msgT); c.fillStyle = 'rgba(0,0,0,.6)'; A.rr(c, W / 2 - 330, 60, 660, 52, 16); c.fill(); E.txt(G.msg, W / 2, 86, 22, '#fff', 'center', 800, 640); c.restore(); }
    if (G.paused) {
      c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(0, 0, W, H);
      E.txt(T(['واقف مؤقتًا', 'Paused']), W / 2, H / 2 - 110, 50, '#fff', 'center', 900);
      E.addBtn({ id: 'resume', x: W / 2 - 160, y: H / 2 - 50, w: 320, h: 70, label: T(['كمّل', 'Resume']) });
      E.addBtn({ id: 'quit', x: W / 2 - 160, y: H / 2 + 40, w: 320, h: 70, label: T(['اخرج من الليلة', 'Leave the night']), col: '#5a1a1a', col2: '#2a0808' });
    }
  }
  /* camera view: feed of the picked room + map */
  function drawCams() {
    var r = G.rooms[G.camRoom];
    c.save();
    A.room(c, r.k, W, H);
    var here = E.charAt(G.camRoom).filter(function (ch) { return !ch.atDoor || !r.nocam; });
    here.forEach(function (ch, k) {
      var n = here.length, x = W * (n === 1 ? .5 : .28 + k * (.44 / Math.max(1, n - 1))), hgt = A.height[ch.look || ch.id] || 320;
      var s = Math.min(1.5, (H * .74) / hgt) * (ch.camScale || 1);
      A.puppet(c, ch.look || ch.id, x, H * .96, s, { t: G.t, dark: .75, face: ch.face, glow: 1 });
    });
    G.sys.forEach(function (s) { s.drawFeed && s.drawFeed(G, c, G.camRoom); });
    A.noise(c, W, H, .18 + (G.camGlitch > 0 ? .7 : 0), G.t);
    A.vignette(c, W, H, .7);
    c.restore();
    E.txt('● CAM · ' + T(r.n), 30, 110, 24, '#ff5c5c', E.en ? 'left' : 'left', 800);
    /* map */
    var mx = W - 470, my = H - 360, mw = 450, mh = 300;
    c.save(); c.fillStyle = 'rgba(10,8,6,.78)'; A.rr(c, mx - 10, my - 10, mw + 20, mh + 20, 16); c.fill(); c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; c.stroke(); c.restore();
    var ys = Object.keys(G.rooms);
    ys.forEach(function (id) {
      var rm = G.rooms[id], bx = mx + rm.x * mw - 52, by = my + rm.y * mh - 20;
      if (rm.nocam) { c.save(); c.fillStyle = 'rgba(255,255,255,.08)'; A.rr(c, bx + 12, by + 6, 80, 28, 8); c.fill(); c.restore(); E.txt(T(['أنت', 'You']), bx + 52, by + 20, 12, '#9a8a70', 'center', 700); return; }
      E.addBtn({ id: 'cam:' + id, x: bx, y: by, w: 104, h: 40, label: T(rm.n), fs: 13, on: G.camRoom === id, onCol: '#ffcf6a' });
    });
    E.addBtn({ id: 'cams', x: W / 2 - 170, y: H - 70, w: 340, h: 60, label: T(['▼ نزّل الكاميرا', '▼ Lower camera']), sub: 'Space' });
  }
  function drawScare() {
    var s = G.scare, k = Math.min(1, s.t / .18);
    c.fillStyle = s.t < .08 ? '#fff' : '#0a0000'; c.fillRect(0, 0, W, H);
    var id = s.id, hgt = A.height[id] || 320;
    var ps = (H * 1.6 / hgt) * (.7 + .4 * k), feet = H * .45 + .78 * hgt * ps;
    A.puppet(c, id, W / 2 + (Math.random() - .5) * 30, feet + (Math.random() - .5) * 20, ps, { t: G.t * 4, noStrings: true, glow: 2 });
    c.fillStyle = 'rgba(255,0,0,' + (.15 + Math.random() * .2) + ')'; c.fillRect(0, 0, W, H);
    A.noise(c, W, H, .35, G.t);
  }
  function drawEnd() {
    var t = G.end.t;
    c.fillStyle = '#05030a'; c.fillRect(0, 0, W, H);
    var g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(255,170,90,' + Math.min(.7, t / 4) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var five = t < 2.2;
    E.txt(five ? '5:59' : '6:00', W / 2, H / 2 - 30, 120, '#fff6dc', 'center', 900);
    E.txt(five ? T(['…', '…']) : T(['الصبح طلع! عدّيت الليلة', 'Dawn! You made it through the night']), W / 2, H / 2 + 70, 34, '#ffd98a', 'center', 800);
  }

  /* ---------------- input ---------------- */
  var holding = null;
  function down(e) {
    if (!G) return; S.init();
    var p = toV(e);
    if (G.scare || G.end) return;
    for (var i = G.btns.length - 1; i >= 0; i--) {
      var b = G.btns[i];
      if (b.dis || !hit(b, p)) continue;
      e.preventDefault();
      if (b.id === 'pause') { G.paused = true; return; }
      if (b.id === 'resume') { G.paused = false; return; }
      if (b.id === 'quit') { E.quit(); return; }
      if (G.paused) return;
      if (b.hold) { holding = b.id; G.holds[b.id] = true; press(b.id, true); }
      else press(b.id, false);
      return;
    }
    if (G.paused) return;
    if (G.view !== 'cams' && !G.overlay) drag = { x: p.x, l: G.look || 0 };
    if (G.overlay && G.overlay.click) G.overlay.click(G, p);
    G.sys.forEach(function (s) { s.tap && s.tap(G, p); });
  }
  var drag = null;
  function move(e) { if (!drag || !G) return; var p = toV(e); G.look = Math.max(-LOOK, Math.min(LOOK, drag.l - (p.x - drag.x))); }
  function up() { drag = null; if (holding && G) { G.holds[holding] = false; release(holding); } holding = null; }
  function press(id, hold) {
    if (!G) return;
    if (G.out && !/^(pause|resume|quit)$/.test(id)) return;
    if (id === 'cams') { toggleCams(); return; }
    if (id === 'lookL' || id === 'lookR') return;
    if (id === 'secret') { G.secretFound = true; S.play('good'); E.toast(T(G.cfg.secret.msg || ['لقيت سر!', 'You found a secret!']), 3.5); try { var ss = JSON.parse(localStorage.getItem('qandil_secrets') || '{}'); ss[G.cfg.secret.id] = 1; localStorage.setItem('qandil_secrets', JSON.stringify(ss)); } catch (er) {} return; }
    if (id.indexOf('cam:') === 0) { G.camRoom = id.slice(4); S.play('cam'); G.camGlitch = .25; E.act('camswitch'); return; }
    if (G.overlay && G.overlay.btn && G.overlay.btn(G, id)) return;
    G.sys.forEach(function (s) { s.press && s.press(G, id, hold); });
  }
  function release(id) { if (!G) return; G.sys.forEach(function (s) { s.release && s.release(G, id); }); }
  function toggleCams() {
    if (!E.has('cams')) return;
    G.view = G.view === 'cams' ? 'office' : 'cams';
    if (!G.camRoom || !G.rooms[G.camRoom] || G.rooms[G.camRoom].nocam) G.camRoom = Object.keys(G.rooms).filter(function (k) { return !G.rooms[k].nocam; })[0];
    S.play('cam'); E.act('cams');
  }
  E.toggleCams = toggleCams;
  function key(e) {
    if (!G || G.scare || G.end) return;
    var k = e.key.toLowerCase();
    if (k === 'escape' || k === 'p') { G.paused = !G.paused; return; }
    if (G.paused) return;
    if (k === 'arrowleft' || k === 'arrowright') { G.keys[k] = true; e.preventDefault(); return; }
    if (e.repeat) return;
    if (k === ' ') { e.preventDefault(); toggleCams(); return; }
    if (G.overlay && G.overlay.key && G.overlay.key(G, k)) return;
    G.sys.forEach(function (s) { s.key && s.key(G, k, true); });
  }
  function keyUp(e) { if (!G) return; var k = e.key.toLowerCase(); G.keys[k] = false; G.sys.forEach(function (s) { s.key && s.key(G, k, false); }); }
  function vis() { if (document.hidden && G && !G.end && !G.scare) G.paused = true; }
  function bind() {
    cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key); window.addEventListener('keyup', keyUp); window.addEventListener('resize', fit); document.addEventListener('visibilitychange', vis);
  }
  function unbind() {
    cv.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    window.removeEventListener('keydown', key); window.removeEventListener('keyup', keyUp); window.removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis);
  }
  E.press = press; E.release = release;
})();
