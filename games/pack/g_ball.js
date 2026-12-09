/* PACK 50 — group 3: balls & grids (4 games) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box;

  PK.add({ id: 'breakout', n: ['طوب النيون', 'Neon Bricks'], i: '🧱', c: 'ball', h: 2, t: 'k', d: ['يمين/شمال (أو اسحب) تحرّك المضرب · مسافة/لمسة = إطلاق. اكسر كل الطوب.', 'Left/Right (or drag) moves the paddle · Space/tap = launch. Break all the bricks.'], make: function (G) {
    var px = 400, b = { x: 400, y: 460, vx: 0, vy: 0, on: 0 }, br = [], lives = 3, lv = 1;
    function mk() { br = []; for (var r = 0; r < 4 + Math.min(3, lv); r++) for (var i = 0; i < 10; i++) br.push({ x: 40 + i * 72, y: 60 + r * 28, w: 66, h: 22, r: r }); b.on = 0; }
    mk();
    function launch() { if (!b.on) { b.on = 1; b.vx = PK.rnd(-160, 160); b.vy = -330 - lv * 20; } }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'up')) launch(); },
      ptr: function (t, x) { if (t === 'down') launch(); if (G.p.d || t === 'move') px = x; },
      update: function (dt) {
        if (G.k.left) px -= 560 * dt; if (G.k.right) px += 560 * dt; px = PK.clamp(px, 50, 750);
        if (!b.on) { b.x = px; b.y = 460; return; }
        b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); } if (b.x > 792) { b.x = 792; b.vx = -Math.abs(b.vx); } if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }
        if (b.vy > 0 && b.y > 462 && b.y < 480 && Math.abs(b.x - px) < 56) { var off = (b.x - px) / 56, sp = Math.hypot(b.vx, b.vy) * 1.01; b.vx = off * sp * .8; b.vy = -Math.sqrt(Math.max(1, sp * sp - b.vx * b.vx)); G.beep(400, .04); }
        for (var i = 0; i < br.length; i++) { var k = br[i]; if (b.x > k.x - 6 && b.x < k.x + k.w + 6 && b.y > k.y - 6 && b.y < k.y + k.h + 6) { br.splice(i, 1); var ox = Math.min(Math.abs(b.x - k.x), Math.abs(b.x - k.x - k.w)), oy = Math.min(Math.abs(b.y - k.y), Math.abs(b.y - k.y - k.h)); if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy; G.add(10); G.beep(600 + k.r * 80, .04); break; } }
        if (!br.length) { lv++; G.add(100); b.vx = b.vy = 0; mk(); }
        if (b.y > 520) { lives--; b.on = 0; G.beep(110, .3, 'sawtooth'); if (lives <= 0) G.end(false); }
      },
      draw: function (c) {
        bg(c, '#09090b', '#18181b'); br.forEach(function (k) { box(c, k.x, k.y, k.w, k.h, 'hsl(' + (k.r * 50 + 170) + ',85%,58%)', 5); });
        box(c, px - 50, 470, 100, 14, '#e4e4e7', 7); circ(c, b.x, b.y, 8, '#fff'); txt(c, '❤️'.repeat(lives) + '  L' + lv, 90, 30, 22);
        if (!b.on) txt(c, PK.T('مسافة / لمسة = ابدأ', 'Space / tap = launch'), 400, 330, 22, '#a1a1aa');
      }
    };
  } });

  PK.add({ id: 'airhockey', n: ['هوكي النيون', 'Neon Air Hockey'], i: '🏒', c: 'ball', h: 3, t: 'p', d: ['حرّك المضرب بصباعك/الماوس (أو الأسهم). أول واحد يجيب ٥ جون يكسب.', 'Move the mallet with finger/mouse (or arrows). First to 5 goals wins.'], make: function (G) {
    var me = { x: 400, y: 440 }, ai = { x: 400, y: 70 }, pk = { x: 400, y: 250, vx: 0, vy: 0 }, sm = 0, sa = 0;
    function reset(dir) { pk.x = 400; pk.y = 250; pk.vx = PK.rnd(-80, 80); pk.vy = dir * 180; }
    reset(1);
    function col(m, vx, vy) { var d = PK.dist(pk.x, pk.y, m.x, m.y); if (d < 48 && d > 0) { var nx = (pk.x - m.x) / d, ny = (pk.y - m.y) / d; pk.x = m.x + nx * 48; pk.y = m.y + ny * 48; var sp = Math.max(300, Math.hypot(pk.vx, pk.vy) * 1.02, Math.hypot(vx, vy) * 1.1); sp = Math.min(sp, 760); pk.vx = nx * sp; pk.vy = ny * sp; G.beep(500, .04); } }
    return {
      update: function (dt) {
        var px = me.x, py = me.y; if (G.p.d) { me.x = G.p.x; me.y = G.p.y; } if (G.k.left) me.x -= 520 * dt; if (G.k.right) me.x += 520 * dt; if (G.k.up) me.y -= 520 * dt; if (G.k.down) me.y += 520 * dt;
        me.x = PK.clamp(me.x, 180, 620); me.y = PK.clamp(me.y, 280, 470); var mvx = (me.x - px) / dt, mvy = (me.y - py) / dt;
        var tx = pk.y < 260 ? pk.x : 400, ty = pk.y < 260 && pk.vy < 0 ? Math.max(40, pk.y - 40) : 70, spd = 300 + sa * 18; ai.x += PK.clamp(tx - ai.x, -spd * dt, spd * dt); ai.y += PK.clamp(ty - ai.y, -spd * dt, spd * dt); ai.x = PK.clamp(ai.x, 180, 620); ai.y = PK.clamp(ai.y, 40, 230);
        pk.x += pk.vx * dt; pk.y += pk.vy * dt; pk.vx *= .999; pk.vy *= .999; if (pk.x < 170) { pk.x = 170; pk.vx = Math.abs(pk.vx); } if (pk.x > 630) { pk.x = 630; pk.vx = -Math.abs(pk.vx); }
        col(me, mvx, mvy); col(ai, 0, 0);
        if (pk.y < 8) { if (Math.abs(pk.x - 400) < 80) { sm++; G.add(20); G.beep(900, .2); if (sm >= 5) { G.end(true); return; } reset(1); } else { pk.y = 8; pk.vy = Math.abs(pk.vy); } }
        if (pk.y > 492) { if (Math.abs(pk.x - 400) < 80) { sa++; G.beep(120, .3, 'sawtooth'); if (sa >= 5) { G.end(false); return; } reset(-1); } else { pk.y = 492; pk.vy = -Math.abs(pk.vy); } }
      },
      draw: function (c) {
        bg(c, '#0c4a6e', '#082f49'); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.strokeRect(150, 4, 500, 492); c.beginPath(); c.moveTo(150, 250); c.lineTo(650, 250); c.stroke(); circ(c, 400, 250, 50, 'rgba(56,189,248,.15)');
        c.fillStyle = '#facc15'; c.fillRect(320, 0, 160, 6); c.fillRect(320, 494, 160, 6);
        circ(c, ai.x, ai.y, 30, '#f43f5e'); circ(c, me.x, me.y, 30, '#22c55e'); circ(c, pk.x, pk.y, 18, '#f8fafc'); txt(c, sa + ' : ' + sm, 740, 250, 40, '#e0f2fe');
      }
    };
  } });

  PK.add({ id: 'snake', n: ['الثعبان', 'Snake'], i: '🐍', c: 'ball', h: 2, t: 'k', d: ['الأسهم/WASD أو اسحب في أي اتجاه. كل التفاح وكبّر من غير ما تخبط في نفسك.', 'Arrows/WASD or swipe. Eat apples and grow without hitting yourself.'], make: function (G) {
    var s = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], d = { x: 1, y: 0 }, nd = d, ap = null, t = 0, sx = 0, sy = 0;
    function spawn() { do { ap = { x: PK.ri(0, 31), y: PK.ri(0, 19) }; } while (s.some(function (p) { return p.x === ap.x && p.y === ap.y; })); }
    spawn();
    function turn(x, y) { if (x === -d.x && y === -d.y) return; nd = { x: x, y: y }; }
    return {
      key: function (k, dn) { if (!dn) return; if (k === 'left') turn(-1, 0); if (k === 'right') turn(1, 0); if (k === 'up') turn(0, -1); if (k === 'down') turn(0, 1); },
      ptr: function (tp, x, y) { if (tp === 'down') { sx = x; sy = y; } if (tp === 'move' && G.p.d) { var dx = x - sx, dy = y - sy; if (Math.hypot(dx, dy) > 30) { if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0); else turn(0, dy > 0 ? 1 : -1); sx = x; sy = y; } } },
      update: function (dt) {
        t += dt; var step = Math.max(.07, .16 - s.length * .002); if (t < step) return; t = 0; d = nd; var h = { x: s[0].x + d.x, y: s[0].y + d.y };
        if (h.x < 0 || h.x >= 32 || h.y < 0 || h.y >= 20 || s.some(function (p) { return p.x === h.x && p.y === h.y; })) { G.shake(.3); G.beep(100, .3, 'sawtooth'); G.end(false); return; }
        s.unshift(h); if (h.x === ap.x && h.y === ap.y) { G.add(10); G.beep(800, .06); spawn(); } else s.pop();
      },
      draw: function (c) {
        bg(c, '#052e16', '#14532d'); c.strokeStyle = 'rgba(255,255,255,.05)'; for (var i = 0; i <= 32; i++) { c.beginPath(); c.moveTo(i * 25, 0); c.lineTo(i * 25, 500); c.stroke(); } for (i = 0; i <= 20; i++) { c.beginPath(); c.moveTo(0, i * 25); c.lineTo(800, i * 25); c.stroke(); }
        circ(c, ap.x * 25 + 12.5, ap.y * 25 + 12.5, 10, '#ef4444'); s.forEach(function (p, i) { box(c, p.x * 25 + 1, p.y * 25 + 1, 23, 23, i ? '#4ade80' : '#bbf7d0', 7); });
      }
    };
  } });

  PK.add({ id: 'muncher', n: ['آكل النقط', 'Maze Muncher'], i: '🟡', c: 'ball', h: 3, t: 'k', d: ['الأسهم تحرّك. كُل كل النقط وابعد عن الأشباح. الدايرة الكبيرة تخليهم يخافوا!', 'Arrows move. Eat every dot and avoid the ghosts. Big dots scare them!'], make: function (G) {
    var M = ['###############', '#.............#', '#.##.#####.##.#', '#o#.........#o#', '#.#.##.#.##.#.#', '#....#...#....#', '#.##.#.#.#.##.#', '#.............#', '###############'], cs = 50, W = 15, Hh = 9, grid = [], pl = { x: 1, y: 1, dx: 0, dy: 0, nx: 0, ny: 0 }, gh = [], pw = 0, left = 0, mt = 0;
    M.forEach(function (r, y) { grid[y] = r.split(''); r.split('').forEach(function (ch) { if (ch === '.' || ch === 'o') left++; }); });
    var CL = ['#ef4444', '#f472b6', '#22d3ee']; for (var i = 0; i < 3; i++) gh.push({ x: 13 - i * 2, y: 7, dx: 0, dy: -1, c: CL[i] });
    function wall(x, y) { return y < 0 || y >= Hh || x < 0 || x >= W || grid[y][x] === '#'; }
    return {
      key: function (k, d) { if (!d) return; pl.nx = k === 'left' ? -1 : k === 'right' ? 1 : 0; pl.ny = k === 'up' ? -1 : k === 'down' ? 1 : 0; },
      update: function (dt) {
        mt += dt; var st = .16; pw -= dt;
        while (mt >= st) {
          mt -= st;
          if ((pl.nx || pl.ny) && !wall(pl.x + pl.nx, pl.y + pl.ny)) { pl.dx = pl.nx; pl.dy = pl.ny; }
          if (!wall(pl.x + pl.dx, pl.y + pl.dy)) { pl.x += pl.dx; pl.y += pl.dy; }
          var ch = grid[pl.y][pl.x]; if (ch === '.') { grid[pl.y][pl.x] = ' '; left--; G.add(10); G.beep(500, .02); } else if (ch === 'o') { grid[pl.y][pl.x] = ' '; left--; pw = 6; G.add(50); G.beep(300, .1); }
          gh.forEach(function (g) {
            var opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (o) { return !wall(g.x + o[0], g.y + o[1]) && !(o[0] === -g.dx && o[1] === -g.dy); }); if (!opts.length) opts = [[-g.dx, -g.dy]];
            var best = opts[0], bd = pw > 0 ? -1 : 1e9; opts.forEach(function (o) { var d = Math.abs(g.x + o[0] - pl.x) + Math.abs(g.y + o[1] - pl.y); if (Math.random() < .25) d += PK.ri(-3, 3); if (pw > 0 ? d > bd : d < bd) { bd = d; best = o; } });
            g.dx = best[0]; g.dy = best[1]; g.x += g.dx; g.y += g.dy;
          });
          gh.forEach(function (g) { if (g.x === pl.x && g.y === pl.y) { if (pw > 0) { g.x = 7; g.y = 5; G.add(100); G.beep(900, .15); } else { G.shake(.3); G.beep(90, .4, 'sawtooth'); G.end(false); } } });
          if (left <= 0) { G.add(200); G.end(true); }
        }
      },
      draw: function (c) {
        bg(c, '#0f172a', '#0f172a'); c.save(); c.translate(25, 25);
        for (var y = 0; y < Hh; y++) for (var x = 0; x < W; x++) { var ch = grid[y][x]; if (ch === '#') box(c, x * cs + 3, y * cs + 3, cs - 6, cs - 6, '#1d4ed8', 10); else if (ch === '.') circ(c, x * cs + 25, y * cs + 25, 4, '#fde68a'); else if (ch === 'o') circ(c, x * cs + 25, y * cs + 25, 10 + Math.sin(G.time * 8) * 2, '#fde68a'); }
        var ang = Math.atan2(pl.dy, pl.dx || .001), m = .15 + Math.abs(Math.sin(G.time * 12)) * .5; c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(pl.x * cs + 25, pl.y * cs + 25); c.arc(pl.x * cs + 25, pl.y * cs + 25, 20, ang + m, ang + 6.28 - m); c.fill();
        gh.forEach(function (g) { var col = pw > 0 ? (pw < 2 && Math.floor(G.time * 8) % 2 ? '#fff' : '#3b82f6') : g.c; box(c, g.x * cs + 7, g.y * cs + 8, 36, 34, col, 14); circ(c, g.x * cs + 18, g.y * cs + 22, 4, '#fff'); circ(c, g.x * cs + 32, g.y * cs + 22, 4, '#fff'); });
        c.restore();
      }
    };
  } });
})();
