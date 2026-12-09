/* PACK 50 — group 2: shooters (6 games) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box;

  PK.add({ id: 'invaders', n: ['غزاة الفضاء', 'Star Invaders'], i: '👾', c: 'shoot', h: 2, t: 'k', d: ['يمين/شمال + مسافة (أو اسحب بصباعك، بيضرب لوحده).', 'Left/Right + Space (or drag, auto-fire).'], make: function (G) {
    var px = 400, al = [], dir = 1, sp = 30, bl = [], eb = [], cd = 0, wave = 1, lives = 3, tm = 0;
    function mk() { al = []; for (var r = 0; r < 4; r++) for (var i = 0; i < 9; i++) al.push({ x: 150 + i * 56, y: 70 + r * 46, r: r }); dir = 1; sp = 30 + wave * 8; }
    mk();
    return {
      ptr: function (t, x) { if (G.p.d) px = x; },
      update: function (dt) {
        if (G.k.left) px -= 420 * dt; if (G.k.right) px += 420 * dt; px = PK.clamp(px, 30, 770); cd -= dt;
        if ((G.k.a || G.p.d) && cd <= 0) { bl.push({ x: px, y: 440 }); cd = .35; G.beep(900, .04); }
        var mx = 0; al.forEach(function (a) { a.x += dir * sp * dt; if (a.x > 770 || a.x < 30) mx = 1; });
        if (mx) { dir = -dir; al.forEach(function (a) { a.y += 18; a.x += dir * 4; }); sp *= 1.06; }
        bl.forEach(function (b) { b.y -= 640 * dt; al.forEach(function (a) { if (!a.dead && Math.abs(a.x - b.x) < 22 && Math.abs(a.y - b.y) < 18) { a.dead = 1; b.y = -99; G.add(10 + (3 - a.r) * 5); G.beep(300, .06, 'sawtooth'); } }); });
        bl = bl.filter(function (b) { return b.y > 0; }); al = al.filter(function (a) { return !a.dead; });
        tm -= dt; if (tm <= 0 && al.length) { tm = Math.max(.35, 1.1 - wave * .08); var a = al[PK.ri(0, al.length - 1)]; eb.push({ x: a.x, y: a.y + 14 }); }
        eb.forEach(function (b) { b.y += 280 * dt; if (Math.abs(b.x - px) < 24 && b.y > 440 && b.y < 478) { b.y = 999; lives--; G.shake(.25); G.beep(120, .3, 'sawtooth'); if (lives <= 0) G.end(false); } });
        eb = eb.filter(function (b) { return b.y < 520; });
        if (!al.length) { G.add(50); wave++; mk(); }
        al.forEach(function (a) { if (a.y > 430) G.end(false); });
      },
      draw: function (c) {
        bg(c, '#020617', '#0f172a');
        al.forEach(function (a) { var col = ['#f43f5e', '#f59e0b', '#22c55e', '#38bdf8'][a.r]; box(c, a.x - 18, a.y - 12, 36, 24, col, 8); circ(c, a.x - 7, a.y - 3, 3, '#000'); circ(c, a.x + 7, a.y - 3, 3, '#000'); });
        bl.forEach(function (b) { box(c, b.x - 2, b.y - 10, 4, 14, '#fff'); }); eb.forEach(function (b) { box(c, b.x - 3, b.y - 8, 6, 14, '#ef4444'); });
        c.fillStyle = '#22d3ee'; c.beginPath(); c.moveTo(px, 440); c.lineTo(px + 24, 478); c.lineTo(px - 24, 478); c.fill();
        txt(c, '❤️'.repeat(lives) + '   🌊' + wave, 100, 30, 22);
      }
    };
  } });

  PK.add({ id: 'shmup', n: ['طيّارة النار', 'Sky Fighter'], i: '✈️', c: 'shoot', h: 3, t: 'k', d: ['الأسهم/WASD أو اسحب بصباعك. بتضرب لوحدها. اجمع ⭐ للتحسين.', 'Arrows/WASD or drag. Auto-fire. Collect ⭐ to power up.'], make: function (G) {
    var x = 400, y = 420, bl = [], en = [], eb = [], st = [], cd = 0, nt = 0, pw = 1, hp = 5, inv = 0;
    return {
      ptr: function (t, px, py) { if (G.p.d) { x += (px - x) * .6; y += (py - 40 - y) * .6; } },
      update: function (dt) {
        var s = 330 * dt; if (G.k.left) x -= s; if (G.k.right) x += s; if (G.k.up) y -= s; if (G.k.down) y += s; x = PK.clamp(x, 20, 780); y = PK.clamp(y, 40, 480); inv -= dt;
        cd -= dt; if (cd <= 0) { cd = .17; for (var i = 0; i < pw; i++) bl.push({ x: x + (i - (pw - 1) / 2) * 14, y: y - 18 }); G.beep(1100, .02, 'square', .02); }
        nt -= dt; if (nt <= 0) { nt = Math.max(.35, 1.1 - G.score / 900); var k = PK.ri(0, 2); en.push({ x: PK.rnd(40, 760), y: -30, k: k, hp: k === 2 ? 5 : 1 + k, t: 0, sx: PK.rnd(-60, 60) }); }
        en.forEach(function (e) {
          e.t += dt; e.y += (e.k === 1 ? 150 : 90) * dt; e.x += Math.sin(e.t * 2) * e.sx * dt * (e.k === 1 ? 2 : 1);
          if (Math.random() < dt * (e.k === 2 ? 1.3 : .35) && e.y > 30 && e.y < 380) { var a = Math.atan2(y - e.y, x - e.x); eb.push({ x: e.x, y: e.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190 }); }
        });
        bl.forEach(function (b) { b.y -= 760 * dt; en.forEach(function (e) { if (!e.dead && Math.abs(e.x - b.x) < 22 && Math.abs(e.y - b.y) < 22) { e.hp--; b.y = -99; if (e.hp <= 0) { e.dead = 1; G.add(e.k === 2 ? 40 : 10); G.beep(200, .1, 'sawtooth'); if (Math.random() < .25) st.push({ x: e.x, y: e.y }); } } }); });
        bl = bl.filter(function (b) { return b.y > -10; }); en = en.filter(function (e) { return !e.dead && e.y < 540; });
        eb.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; if (inv <= 0 && PK.dist(b.x, b.y, x, y) < 16) { b.y = 999; hp--; inv = 1; G.shake(.25); G.beep(110, .3, 'sawtooth'); if (hp <= 0) G.end(false); } });
        eb = eb.filter(function (b) { return b.y < 520 && b.y > -20 && b.x > -20 && b.x < 820; });
        en.forEach(function (e) { if (inv <= 0 && PK.dist(e.x, e.y, x, y) < 28) { e.dead = 1; hp--; inv = 1; G.shake(.25); if (hp <= 0) G.end(false); } });
        st.forEach(function (s2) { s2.y += 90 * dt; if (PK.dist(s2.x, s2.y, x, y) < 28) { s2.y = 999; pw = Math.min(4, pw + 1); G.add(5); G.beep(1300, .1); } }); st = st.filter(function (s2) { return s2.y < 520; });
      },
      draw: function (c) {
        bg(c, '#0b1026', '#1e1b4b'); for (var i = 0; i < 30; i++) circ(c, (i * 137) % 800, (i * 61 + G.time * (40 + i * 3)) % 500, 1.5, '#cbd5e1');
        en.forEach(function (e) { c.fillStyle = ['#f87171', '#fb923c', '#c084fc'][e.k]; c.beginPath(); c.moveTo(e.x, e.y + 20); c.lineTo(e.x - 20 - e.k * 4, e.y - 14); c.lineTo(e.x + 20 + e.k * 4, e.y - 14); c.fill(); });
        bl.forEach(function (b) { box(c, b.x - 2, b.y - 8, 4, 14, '#fde047'); }); eb.forEach(function (b) { circ(c, b.x, b.y, 5, '#fb7185'); });
        st.forEach(function (s2) { c.font = '26px serif'; c.textAlign = 'center'; c.fillText('⭐', s2.x, s2.y); });
        if (inv <= 0 || Math.floor(G.time * 14) % 2) { c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 20, y + 18); c.lineTo(x, y + 8); c.lineTo(x - 20, y + 18); c.fill(); }
        txt(c, '❤️'.repeat(Math.max(0, hp)) + '  ⭐' + pw, 110, 30, 22);
      }
    };
  } });

  PK.add({ id: 'arena', n: ['ساحة الزومبي', 'Zombie Arena'], i: '🧟', c: 'shoot', h: 3, t: 'k', d: ['WASD/الأسهم للحركة — بتضرب أقرب زومبي لوحدك. (باللمس: اسحب عشان تتحرك)', 'WASD/arrows to move — auto-shoots the nearest zombie. (touch: drag to move)'], make: function (G) {
    var x = 400, y = 250, hp = 5, en = [], bl = [], cd = 0, nt = 0, inv = 0, sp = 200;
    return {
      update: function (dt) {
        var dx = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0), dy = (G.k.down ? 1 : 0) - (G.k.up ? 1 : 0);
        if (G.p.d) { var l = PK.dist(G.p.x, G.p.y, x, y); if (l > 16) { dx = (G.p.x - x) / l; dy = (G.p.y - y) / l; } }
        var m = Math.hypot(dx, dy) || 1; if (dx || dy) { x = PK.clamp(x + dx / m * sp * dt, 14, 786); y = PK.clamp(y + dy / m * sp * dt, 14, 486); } inv -= dt;
        nt -= dt; if (nt <= 0) { nt = Math.max(.25, 1 - G.score / 500); var s = PK.ri(0, 3), ex = s < 2 ? (s ? 830 : -30) : PK.rnd(0, 800), ey = s < 2 ? PK.rnd(0, 500) : (s === 2 ? -30 : 530); en.push({ x: ex, y: ey, hp: 2 + Math.floor(G.score / 150), v: PK.rnd(55, 90) + G.score / 12 }); }
        cd -= dt; if (cd <= 0 && en.length) { var best = null, bd = 1e9; en.forEach(function (e) { var d = PK.dist(e.x, e.y, x, y); if (d < bd) { bd = d; best = e; } }); if (best && bd < 420) { var a = Math.atan2(best.y - y, best.x - x); bl.push({ x: x, y: y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640 }); cd = .22; G.beep(700, .03, 'square', .03); } }
        en.forEach(function (e) { var a = Math.atan2(y - e.y, x - e.x); e.x += Math.cos(a) * e.v * dt; e.y += Math.sin(a) * e.v * dt; if (inv <= 0 && PK.dist(e.x, e.y, x, y) < 22) { hp--; inv = 1; G.shake(.25); G.beep(110, .3, 'sawtooth'); if (hp <= 0) G.end(false); } });
        bl.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; en.forEach(function (e) { if (e.hp > 0 && PK.dist(b.x, b.y, e.x, e.y) < 18) { e.hp--; b.x = -999; if (e.hp <= 0) { G.add(10); G.beep(180, .08, 'sawtooth'); } } }); });
        bl = bl.filter(function (b) { return b.x > -50 && b.x < 850 && b.y > -50 && b.y < 550; }); en = en.filter(function (e) { return e.hp > 0; });
      },
      draw: function (c) {
        bg(c, '#1c1917', '#292524'); c.strokeStyle = '#3f3f46'; c.lineWidth = 1; for (var i = 0; i < 800; i += 50) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 500); c.stroke(); } for (i = 0; i < 500; i += 50) { c.beginPath(); c.moveTo(0, i); c.lineTo(800, i); c.stroke(); }
        en.forEach(function (e) { circ(c, e.x, e.y, 16, '#65a30d'); circ(c, e.x - 5, e.y - 4, 3, '#fecaca'); circ(c, e.x + 5, e.y - 4, 3, '#fecaca'); });
        bl.forEach(function (b) { circ(c, b.x, b.y, 4, '#fde047'); });
        if (inv <= 0 || Math.floor(G.time * 14) % 2) { circ(c, x, y, 16, '#38bdf8'); circ(c, x, y - 4, 6, '#fde68a'); }
        txt(c, '❤️'.repeat(Math.max(0, hp)), 70, 30, 22);
      }
    };
  } });

  PK.add({ id: 'asteroids', n: ['طيّار النيازك', 'Asteroid Pilot'], i: '☄️', c: 'shoot', h: 3, t: 'k', d: ['يمين/شمال = لف · فوق = دفع · مسافة = نار. فجّر النيازك.', 'Left/Right = turn · Up = thrust · Space = fire. Blast the rocks.'], make: function (G) {
    var s = { x: 400, y: 250, vx: 0, vy: 0, a: -Math.PI / 2 }, bl = [], ro = [], cd = 0, hp = 3, inv = 2, wave = 0;
    function spawn(n) { for (var i = 0; i < n; i++) { var e = Math.random() < .5; ro.push({ x: e ? PK.rnd(0, 800) : (Math.random() < .5 ? 0 : 800), y: e ? (Math.random() < .5 ? 0 : 500) : PK.rnd(0, 500), vx: PK.rnd(-60, 60), vy: PK.rnd(-60, 60), r: 40 }); } }
    spawn(4);
    function wr(o) { if (o.x < -50) o.x = 850; if (o.x > 850) o.x = -50; if (o.y < -50) o.y = 550; if (o.y > 550) o.y = -50; }
    return {
      update: function (dt) {
        if (G.k.left) s.a -= 4 * dt; if (G.k.right) s.a += 4 * dt; if (G.k.up) { s.vx += Math.cos(s.a) * 300 * dt; s.vy += Math.sin(s.a) * 300 * dt; }
        s.vx *= .995; s.vy *= .995; s.x += s.vx * dt; s.y += s.vy * dt; wr(s); inv -= dt; cd -= dt;
        if (G.k.a && cd <= 0) { bl.push({ x: s.x + Math.cos(s.a) * 20, y: s.y + Math.sin(s.a) * 20, vx: Math.cos(s.a) * 520 + s.vx, vy: Math.sin(s.a) * 520 + s.vy, t: 1.1 }); cd = .25; G.beep(800, .04); }
        bl.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; wr(b); ro.forEach(function (r) { if (!r.dead && PK.dist(b.x, b.y, r.x, r.y) < r.r) { r.dead = 1; b.t = 0; G.add(r.r > 30 ? 10 : r.r > 18 ? 20 : 30); G.beep(150, .12, 'sawtooth'); if (r.r > 18) for (var i = 0; i < 2; i++) ro.push({ x: r.x, y: r.y, vx: PK.rnd(-120, 120), vy: PK.rnd(-120, 120), r: r.r / 2 }); } }); });
        bl = bl.filter(function (b) { return b.t > 0; }); ro = ro.filter(function (r) { return !r.dead; });
        ro.forEach(function (r) { r.x += r.vx * dt; r.y += r.vy * dt; wr(r); if (inv <= 0 && PK.dist(r.x, r.y, s.x, s.y) < r.r + 10) { hp--; inv = 2; s.x = 400; s.y = 250; s.vx = s.vy = 0; G.shake(.3); G.beep(90, .4, 'sawtooth'); if (hp <= 0) G.end(false); } });
        if (!ro.length) { wave++; spawn(4 + wave); G.add(50); }
      },
      draw: function (c) {
        bg(c, '#020617', '#0f172a');
        ro.forEach(function (r) { c.strokeStyle = '#a8a29e'; c.lineWidth = 3; c.beginPath(); for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, d = r.r * (.8 + ((i * 7) % 5) / 12); c.lineTo(r.x + Math.cos(a) * d, r.y + Math.sin(a) * d); } c.closePath(); c.stroke(); });
        bl.forEach(function (b) { circ(c, b.x, b.y, 3, '#fde047'); });
        if (inv <= 0 || Math.floor(G.time * 12) % 2) { c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 0); c.lineTo(-14, 11); c.lineTo(-8, 0); c.lineTo(-14, -11); c.closePath(); c.stroke(); if (G.k.up) { c.strokeStyle = '#fb923c'; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-22 - Math.random() * 6, 0); c.lineTo(-10, -4); c.stroke(); } c.restore(); }
        txt(c, '❤️'.repeat(Math.max(0, hp)), 70, 30, 22);
      }
    };
  } });

  PK.add({ id: 'turret', n: ['حارس القلعة', 'Castle Turret'], i: '🏰', c: 'shoot', h: 3, t: 'p', d: ['المس/اضغط عشان تضرب ناحية المكان. الأعداء بيجروا على القلعة!', 'Tap/click to fire toward that spot. Enemies rush the castle!'], make: function (G) {
    var en = [], bl = [], cd = 0, nt = 0, hp = 10, ang = -Math.PI / 2;
    function fire() { bl.push({ x: 400, y: 440, vx: Math.cos(ang) * 760, vy: Math.sin(ang) * 760 }); cd = .28; G.beep(500, .05); }
    return {
      ptr: function (t, x, y) { ang = Math.atan2(y - 440, x - 400); if (t === 'down' && cd <= 0) fire(); },
      update: function (dt) {
        cd -= dt; if (G.p.d && cd <= 0) { ang = Math.atan2(G.p.y - 440, G.p.x - 400); fire(); }
        nt -= dt; if (nt <= 0) { nt = Math.max(.3, 1.2 - G.score / 500); var side = PK.ri(0, 2); en.push({ x: side === 0 ? -20 : side === 1 ? 820 : PK.rnd(0, 800), y: side === 2 ? -20 : PK.rnd(0, 250), hp: 1 + Math.floor(G.score / 200), v: PK.rnd(45, 75) + G.score / 20 }); }
        en.forEach(function (e) { var a = Math.atan2(440 - e.y, 400 - e.x); e.x += Math.cos(a) * e.v * dt; e.y += Math.sin(a) * e.v * dt; if (PK.dist(e.x, e.y, 400, 440) < 36) { e.hp = 0; hp--; G.shake(.25); G.beep(100, .3, 'sawtooth'); if (hp <= 0) G.end(false); } });
        bl.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; en.forEach(function (e) { if (e.hp > 0 && PK.dist(b.x, b.y, e.x, e.y) < 20) { e.hp--; b.x = -999; if (e.hp <= 0) { G.add(10); G.beep(200, .08, 'sawtooth'); } } }); });
        bl = bl.filter(function (b) { return b.x > -50 && b.x < 850 && b.y > -50 && b.y < 550; }); en = en.filter(function (e) { return e.hp > 0; });
      },
      draw: function (c) {
        bg(c, '#365314', '#3f6212'); en.forEach(function (e) { circ(c, e.x, e.y, 14, '#b91c1c'); circ(c, e.x - 4, e.y - 3, 2.5, '#fff'); circ(c, e.x + 4, e.y - 3, 2.5, '#fff'); });
        bl.forEach(function (b) { circ(c, b.x, b.y, 4, '#fde047'); }); box(c, 360, 440, 80, 60, '#78716c', 6); for (var i = 0; i < 4; i++) box(c, 360 + i * 22, 430, 14, 14, '#a8a29e', 2);
        c.save(); c.translate(400, 440); c.rotate(ang); box(c, 0, -6, 40, 12, '#1c1917', 4); c.restore(); txt(c, '🏰' + hp, 70, 30, 24);
      }
    };
  } });

  PK.add({ id: 'tank', n: ['دبابات الصحرا', 'Desert Tanks'], i: '🪖', c: 'shoot', h: 4, t: 'k', d: ['الأسهم تحرّك الدبابة · مسافة = قذيفة. اهزم ٥ دبابات أعداء واحدة ورا التانية.', 'Arrows move · Space = shell. Beat 5 enemy tanks in a row.'], make: function (G) {
    var P = { x: 120, y: 250, a: 0, hp: 4, cd: 0 }, E = null, sh = [], n = 0;
    var wall = [{ x: 340, y: 120, w: 24, h: 120 }, { x: 440, y: 260, w: 24, h: 120 }, { x: 560, y: 100, w: 90, h: 24 }, { x: 160, y: 380, w: 90, h: 24 }];
    function mkE() { E = { x: 680, y: PK.rnd(80, 420), a: Math.PI, hp: 2, cd: 1.4, mv: 0, dir: 1, sp: 1 }; }
    mkE();
    function blocked(x, y) { if (x < 20 || x > 780 || y < 20 || y > 480) return true; for (var i = 0; i < wall.length; i++) { var w = wall[i]; if (x > w.x - 16 && x < w.x + w.w + 16 && y > w.y - 16 && y < w.y + w.h + 16) return true; } return false; }
    function inWall(x, y) { return x < 4 || x > 796 || y < 4 || y > 496 || wall.some(function (w) { return x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h; }); }
    function shoot(t, own) { sh.push({ x: t.x + Math.cos(t.a) * 26, y: t.y + Math.sin(t.a) * 26, vx: Math.cos(t.a) * 420, vy: Math.sin(t.a) * 420, o: own, t: 1.6 }); G.beep(own ? 250 : 180, .1, 'sawtooth'); }
    return {
      update: function (dt) {
        var dx = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0), dy = (G.k.down ? 1 : 0) - (G.k.up ? 1 : 0);
        if (dx || dy) { P.a = Math.atan2(dy, dx); var nx = P.x + dx * 150 * dt * (dy ? .7 : 1), ny = P.y + dy * 150 * dt * (dx ? .7 : 1); if (!blocked(nx, P.y)) P.x = nx; if (!blocked(P.x, ny)) P.y = ny; }
        P.cd -= dt; if (G.k.a && P.cd <= 0) { shoot(P, 1); P.cd = .6; }
        if (E) {
          var a = Math.atan2(P.y - E.y, P.x - E.x); E.a = a; E.mv -= dt; if (E.mv <= 0) { E.mv = PK.rnd(.5, 1.4); E.dir = Math.random() < .5 ? 1 : -1; E.sp = PK.ri(0, 2); }
          var ma = a + (E.sp === 2 ? E.dir * 1.2 : 0), ex = E.x + Math.cos(ma) * 75 * dt * (E.sp === 0 ? 0 : 1), ey = E.y + Math.sin(ma) * 75 * dt * (E.sp === 0 ? 0 : 1);
          if (!blocked(ex, E.y)) E.x = ex; if (!blocked(E.x, ey)) E.y = ey; E.cd -= dt; if (E.cd <= 0) { shoot(E, 0); E.cd = Math.max(.9, 1.7 - n * .15); }
        }
        sh.forEach(function (s) {
          s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (inWall(s.x, s.y)) s.t = 0;
          if (s.o && E && PK.dist(s.x, s.y, E.x, E.y) < 20) { s.t = 0; E.hp--; G.shake(.1); if (E.hp <= 0) { G.add(50); n++; G.beep(120, .3, 'sawtooth'); if (n >= 5) G.end(true); else mkE(); } }
          if (!s.o && PK.dist(s.x, s.y, P.x, P.y) < 18) { s.t = 0; P.hp--; G.shake(.3); if (P.hp <= 0) G.end(false); }
        });
        sh = sh.filter(function (s) { return s.t > 0; });
      },
      draw: function (c) {
        bg(c, '#d6b36a', '#c9a35a'); wall.forEach(function (w) { box(c, w.x, w.y, w.w, w.h, '#78350f', 4); });
        function tk(t, col) { c.save(); c.translate(t.x, t.y); c.rotate(t.a); box(c, -16, -12, 32, 24, col, 5); box(c, 0, -3, 26, 6, '#1c1917', 2); c.restore(); }
        tk(P, '#16a34a'); if (E) tk(E, '#b91c1c'); sh.forEach(function (s) { circ(c, s.x, s.y, 4, '#1c1917'); });
        txt(c, '❤️'.repeat(Math.max(0, P.hp)) + '   ' + n + '/5', 100, 30, 22, '#1c1917');
      }
    };
  } });
})();
