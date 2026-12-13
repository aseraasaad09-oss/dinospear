/* PACK 50 — group 7: mixed (7 games): tower defense, dungeon, lander, racer, cannon, plinko, mini golf */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box, T = PK.T;

  // ------------------------------------------------------------------ tower defense
  PK.add({ id: 'tower', n: ['دفاع البرج', 'Tower Defense'], i: '🏹', c: 'misc', h: 3, t: 'p', d: ['اختار نوع البرج من تحت ودوس على الأرض الخضرا عشان تبنيه. امنع الأعداء من الوصول للنهاية. ١٢ موجة.', 'Pick a tower type below and tap the grass to build. Stop enemies reaching the end. 12 waves.'], make: function (G) {
    var path = [[0, 100], [200, 100], [200, 300], [450, 300], [450, 130], [650, 130], [650, 380], [800, 380]], len = [], tot = 0;
    for (var i = 1; i < path.length; i++) { var d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); len.push(d); tot += d; }
    function at(s) { var q = 0; for (var i2 = 0; i2 < len.length; i2++) { if (s <= q + len[i2]) { var t = (s - q) / len[i2]; return { x: path[i2][0] + (path[i2 + 1][0] - path[i2][0]) * t, y: path[i2][1] + (path[i2 + 1][1] - path[i2][1]) * t }; } q += len[i2]; } return { x: 800, y: 380 }; }
    var TY = [{ n: '🏹', c: 50, r: 130, cd: .45, d: 9, col: '#22c55e' }, { n: '💣', c: 110, r: 110, cd: 1.3, d: 20, sp: 55, col: '#f97316' }, { n: '❄️', c: 80, r: 120, cd: .8, d: 3, slow: .5, col: '#38bdf8' }], sel = 0, tw = [], en = [], pr = [], money = 130, lives = 15, wave = 0, spawn = 0, left = 0, gap = 3, kills = 0;
    function onPath(x, y) { for (var i2 = 1; i2 < path.length; i2++) { var a = path[i2 - 1], b = path[i2], t = PK.clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (len[i2 - 1] * len[i2 - 1]), 0, 1), px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t; if (Math.hypot(x - px, y - py) < 34) return true; } return false; }
    return {
      ptr: function (t, x, y) {
        if (t !== 'down') return; if (y > 430) { var k = Math.floor((x - 150) / 170); if (k >= 0 && k < 3) sel = k; return; }
        var ty = TY[sel]; if (money < ty.c || onPath(x, y) || tw.some(function (w) { return Math.hypot(w.x - x, w.y - y) < 34; })) { G.beep(140, .08); return; } money -= ty.c; tw.push({ x: x, y: y, t: ty, cd: 0 }); G.beep(500, .06);
      },
      update: function (dt) {
        gap -= dt; if (left <= 0 && !en.length && gap <= 0) { wave++; if (wave > 12) { G.set(G.score + lives * 10); G.end(true); return; } left = 6 + wave * 3; gap = 99; spawn = 0; money += 40; }
        if (left > 0) { spawn -= dt; if (spawn <= 0) { spawn = Math.max(.35, .9 - wave * .04); left--; var hp = 20 + wave * 14 + wave * wave * 1.2; en.push({ s: 0, hp: hp, max: hp, v: 55 + wave * 3 + PK.rnd(-6, 6), slow: 0, c: 'hsl(' + (wave * 40 % 360) + ',70%,55%)' }); if (left === 0) gap = 3; } }
        en.forEach(function (e) { e.slow -= dt; e.s += e.v * (e.slow > 0 ? .5 : 1) * dt; var p = at(e.s); e.x = p.x; e.y = p.y; if (e.s >= tot) { e.dead = 1; lives--; G.shake(.2); G.beep(110, .2, 'sawtooth'); if (lives <= 0) G.end(false); } });
        tw.forEach(function (w) { w.cd -= dt; if (w.cd > 0) return; var best = null, bs = -1; en.forEach(function (e) { if (!e.dead && Math.hypot(e.x - w.x, e.y - w.y) < w.t.r && e.s > bs) { bs = e.s; best = e; } }); if (best) { w.cd = w.t.cd; pr.push({ x: w.x, y: w.y, tg: best, t: w.t }); G.beep(w.t.sp ? 120 : 600, .03, 'square', .02); } });
        pr.forEach(function (p) { var e = p.tg; if (e.dead) { p.done = 1; return; } var a = Math.atan2(e.y - p.y, e.x - p.x); p.x += Math.cos(a) * 420 * dt; p.y += Math.sin(a) * 420 * dt; if (Math.hypot(e.x - p.x, e.y - p.y) < 10) { p.done = 1; if (p.t.sp) en.forEach(function (o) { if (Math.hypot(o.x - e.x, o.y - e.y) < p.t.sp) o.hp -= p.t.d; }); else e.hp -= p.t.d; if (p.t.slow) e.slow = 1.6; } });
        en.forEach(function (e) { if (e.hp <= 0 && !e.dead) { e.dead = 1; money += 8 + (wave >> 1); kills++; G.set(kills * 5 + wave * 20); G.beep(300, .04, 'triangle'); } }); en = en.filter(function (e) { return !e.dead; }); pr = pr.filter(function (p) { return !p.done; });
      },
      draw: function (c) {
        bg(c, '#4d7c0f', '#3f6212'); c.strokeStyle = '#a16207'; c.lineWidth = 48; c.lineJoin = 'round'; c.beginPath(); path.forEach(function (p, i2) { i2 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.strokeStyle = '#ca8a04'; c.lineWidth = 38; c.stroke();
        tw.forEach(function (w) { circ(c, w.x, w.y, 17, '#1f2937'); c.font = '22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.t.n, w.x, w.y + 1); });
        en.forEach(function (e) { circ(c, e.x, e.y, 12, e.slow > 0 ? '#7dd3fc' : e.c); box(c, e.x - 12, e.y - 20, 24, 4, '#111', 2); box(c, e.x - 12, e.y - 20, 24 * Math.max(0, e.hp / e.max), 4, '#22c55e', 2); });
        pr.forEach(function (p) { circ(c, p.x, p.y, 4, p.t.col); });
        box(c, 0, 436, 800, 64, '#0f172a'); TY.forEach(function (t, k) { box(c, 150 + k * 170, 442, 160, 50, k === sel ? '#4f46e5' : '#1e293b', 12); txt(c, t.n + ' ' + t.c + '$', 230 + k * 170, 467, 22); });
        txt(c, '💰' + money + '  ❤️' + lives + '  🌊' + wave + '/12', 14, 22, 18, '#fff', 'left');
        if (gap > 0 && gap < 50 && left <= 0 && !en.length) txt(c, T('الموجة الجاية…', 'Next wave…'), 400, 220, 22, '#fde68a');
      }
    };
  } });

  // ------------------------------------------------------------------ dungeon crawler
  PK.add({ id: 'dungeon', n: ['زنزانة المغامر', 'Dungeon Crawler'], i: '🗡️', c: 'misc', h: 3, t: 'k', d: ['الأسهم = حركة · A/مسافة = ضربة سيف. اقتل كل اللي في الأوضة عشان الباب يفتح. كل ٥ أدوار زعيم!', 'Arrows move · A/Space swings the sword. Clear the room to open the door. A boss every 5 rooms!'], make: function (G) {
    var P = { x: 400, y: 400, hp: 6, fx: 0, fy: -1, atk: 0, cd: 0, inv: 0 }, en = [], items = [], room = 0, door = false, wallT = 70;
    function mk() { room++; en = []; items = []; door = false; P.x = 400; P.y = 430; var boss = room % 5 === 0, n = boss ? 1 : 2 + Math.min(8, room); for (var i = 0; i < n; i++) { var t = boss ? 3 : PK.ri(0, Math.min(2, room > 2 ? 2 : 1)); en.push({ x: PK.rnd(120, 680), y: PK.rnd(110, 250), t: t, hp: boss ? 12 + room * 2 : [2, 3, 4][t] + (room > 6 ? 1 : 0), v: [70, 100, 50, 60][t], cd: PK.rnd(1, 2.5), f: 0 }); } }
    mk();
    return {
      key: function (k, d) { if (d && k === 'a' && P.cd <= 0) { P.atk = .22; P.cd = .38; G.beep(400, .05, 'sawtooth', .03); en.forEach(function (e) { var dx = e.x - P.x, dy = e.y - P.y, dd = Math.hypot(dx, dy); if (dd < 64 + (e.t === 3 ? 20 : 0) && (dx * P.fx + dy * P.fy) / (dd || 1) > .2) { e.hp--; e.f = .25; e.x += dx / (dd || 1) * 26; e.y += dy / (dd || 1) * 26; G.beep(160, .06); if (e.hp <= 0) { e.dead = 1; G.add(e.t === 3 ? 100 : 10); if (Math.random() < .25 || e.t === 3) items.push({ x: e.x, y: e.y }); } } }); en = en.filter(function (e) { return !e.dead; }); } },
      update: function (dt) {
        var dx = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0), dy = (G.k.down ? 1 : 0) - (G.k.up ? 1 : 0); if (dx || dy) { var m = Math.hypot(dx, dy); P.x = PK.clamp(P.x + dx / m * 200 * dt, wallT, 800 - wallT); P.y = PK.clamp(P.y + dy / m * 200 * dt, wallT, 500 - wallT); P.fx = dx / m; P.fy = dy / m; } P.cd -= dt; P.atk -= dt; P.inv -= dt;
        en.forEach(function (e) { if (e.f > 0) { e.f -= dt; return; } var a = Math.atan2(P.y - e.y, P.x - e.x); e.x += Math.cos(a) * e.v * dt; e.y += Math.sin(a) * e.v * dt; if (e.t === 2 || e.t === 3) { e.cd -= dt; if (e.cd <= 0) { e.cd = e.t === 3 ? .8 : 2; var n = e.t === 3 ? 3 : 1; for (var i = -(n >> 1); i <= (n >> 1); i++) items.push({ x: e.x, y: e.y, bullet: 1, vx: Math.cos(a + i * .3) * 200, vy: Math.sin(a + i * .3) * 200, t: 3 }); } } if (P.inv <= 0 && Math.hypot(e.x - P.x, e.y - P.y) < (e.t === 3 ? 38 : 22)) { P.hp--; P.inv = 1; G.shake(.2); G.beep(110, .25, 'sawtooth'); if (P.hp <= 0) G.end(false); } });
        items.forEach(function (it) { if (it.bullet) { it.x += it.vx * dt; it.y += it.vy * dt; it.t -= dt; if (P.inv <= 0 && Math.hypot(it.x - P.x, it.y - P.y) < 14) { it.t = 0; P.hp--; P.inv = 1; G.shake(.2); if (P.hp <= 0) G.end(false); } } else if (Math.hypot(it.x - P.x, it.y - P.y) < 22) { it.got = 1; P.hp = Math.min(8, P.hp + 1); G.beep(900, .1); } }); items = items.filter(function (it) { return !it.got && !(it.bullet && it.t <= 0); });
        if (!door && !en.length) { door = true; G.add(20); }
        if (door && P.y < wallT + 6 && Math.abs(P.x - 400) < 40) { G.add(50); mk(); }
      },
      draw: function (c) {
        bg(c, '#1c1917', '#1c1917'); c.fillStyle = '#44403c'; c.fillRect(wallT - 20, wallT - 20, 800 - 2 * wallT + 40, 500 - 2 * wallT + 40); c.fillStyle = '#57534e'; c.fillRect(wallT, wallT, 800 - 2 * wallT, 500 - 2 * wallT); c.strokeStyle = 'rgba(0,0,0,.18)'; for (var i = wallT; i < 800 - wallT; i += 50) { c.beginPath(); c.moveTo(i, wallT); c.lineTo(i, 500 - wallT); c.stroke(); } box(c, 360, wallT - 22, 80, 24, door ? '#22c55e' : '#7f1d1d', 6);
        items.forEach(function (it) { if (it.bullet) circ(c, it.x, it.y, 6, '#f43f5e'); else { c.font = '22px serif'; c.textAlign = 'center'; c.fillText('❤️', it.x, it.y); } });
        en.forEach(function (e) { circ(c, e.x, e.y, e.t === 3 ? 34 : 15, e.f > 0 ? '#fff' : ['#84cc16', '#a78bfa', '#38bdf8', '#dc2626'][e.t]); circ(c, e.x - 4, e.y - 3, 3, '#000'); circ(c, e.x + 4, e.y - 3, 3, '#000'); });
        if (P.inv <= 0 || Math.floor(G.time * 14) % 2) { circ(c, P.x, P.y, 14, '#fbbf24'); circ(c, P.x, P.y, 8, '#92400e'); } if (P.atk > 0) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); var a = Math.atan2(P.fy, P.fx); c.arc(P.x, P.y, 46, a - .9, a + .9); c.stroke(); }
        txt(c, '❤️'.repeat(Math.max(0, P.hp)) + '   ' + T('أوضة ', 'Room ') + room + (room % 5 === 0 ? ' 👹' : ''), 20, 28, 20, '#fff', 'left');
      }
    };
  } });

  // ------------------------------------------------------------------ moon lander
  PK.add({ id: 'lander', n: ['هبوط على القمر', 'Moon Lander'], i: '🛸', c: 'misc', h: 4, t: 'k', d: ['فوق = دفع · يمين/شمال = لف. انزل على المنصة الخضرا بهدوء (سرعة واطية وعدل). الوقود محدود!', 'Up = thrust · Left/Right = rotate. Land softly and upright on the green pad. Fuel is limited!'], make: function (G) {
    var s, lv = 0, pad, ter, fuel, msg = '', wait = 0;
    function mk() { s = { x: 100 + PK.rnd(0, 100), y: 60, vx: PK.rnd(20, 50), vy: 0, a: -Math.PI / 2 }; fuel = 100; var px = PK.rnd(300, 700); pad = { x: px, w: 90 - lv * 12, y: 440 - PK.ri(0, 60) }; ter = []; for (var i = 0; i <= 16; i++) { var x = i * 50; ter.push([x, (x > pad.x - 50 && x < pad.x + pad.w + 50) ? pad.y : 380 + PK.rnd(0, 90)]); } ter = ter.map(function (p) { return [p[0], p[1]]; }); }
    mk();
    function gy(x) { for (var i = 0; i < ter.length - 1; i++) if (x >= ter[i][0] && x <= ter[i + 1][0]) { var t = (x - ter[i][0]) / 50; return ter[i][1] + (ter[i + 1][1] - ter[i][1]) * t; } return 450; }
    return {
      update: function (dt) {
        if (wait > 0) { wait -= dt; if (wait <= 0) mk(); return; }
        if (G.k.left) s.a -= 2.6 * dt; if (G.k.right) s.a += 2.6 * dt; s.vy += 40 * dt; if (G.k.up && fuel > 0) { s.vx += Math.cos(s.a) * 130 * dt; s.vy += Math.sin(s.a) * 130 * dt; fuel -= 14 * dt; } s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 0 || s.x > 800 || s.y < -80) { G.end(false); return; }
        if (s.y + 14 >= gy(s.x)) { var up = Math.abs(((s.a + Math.PI / 2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI), onPad = s.x > pad.x && s.x < pad.x + pad.w; if (onPad && up < .35 && s.vy < 70 && Math.abs(s.vx) < 45) { G.add(100 + Math.floor(fuel)); G.beep(900, .3); lv++; if (lv >= 4) { G.end(true); return; } msg = T('هبوط ناجح!', 'Landed!'); wait = 1.2; } else { G.shake(.4); G.beep(80, .5, 'sawtooth'); G.end(false); } }
      },
      draw: function (c) {
        bg(c, '#020617', '#0f172a'); for (var i = 0; i < 40; i++) circ(c, (i * 97) % 800, (i * 53) % 330, 1.2, '#cbd5e1'); c.fillStyle = '#6b7280'; c.beginPath(); c.moveTo(0, 500); ter.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(800, 500); c.fill(); box(c, pad.x, pad.y - 3, pad.w, 6, '#22c55e', 3);
        if (wait <= 0 || Math.floor(G.time * 10) % 2) { c.save(); c.translate(s.x, s.y); c.rotate(s.a + Math.PI / 2); box(c, -10, -14, 20, 24, '#e5e7eb', 5); c.fillStyle = '#94a3b8'; c.beginPath(); c.moveTo(-10, 10); c.lineTo(-18, 18); c.lineTo(-6, 10); c.fill(); c.beginPath(); c.moveTo(10, 10); c.lineTo(18, 18); c.lineTo(6, 10); c.fill(); if (G.k.up && fuel > 0) { c.fillStyle = '#fb923c'; c.beginPath(); c.moveTo(-6, 12); c.lineTo(0, 28 + Math.random() * 10); c.lineTo(6, 12); c.fill(); } c.restore(); }
        txt(c, '⛽ ' + Math.max(0, Math.floor(fuel)) + '   ↓' + Math.floor(s.vy) + '  →' + Math.floor(s.vx) + '   ' + T('مرحلة ', 'Level ') + (lv + 1) + '/4', 20, 26, 17, '#e2e8f0', 'left'); if (wait > 0) txt(c, msg, 400, 200, 32, '#86efac');
      }
    };
  } });

  // ------------------------------------------------------------------ pseudo-3D racer
  PK.add({ id: 'racer', n: ['سباق الطريق السريع', 'Highway Racer'], i: '🏎️', c: 'misc', h: 3, t: 'k', d: ['يمين/شمال = توجيه · فوق = بنزين · تحت = فرامل. وصّل لنقط التفتيش قبل الوقت. ابعد عن العربيات!', 'Left/Right steer · Up gas · Down brake. Reach checkpoints before time ends. Avoid cars!'], make: function (G) {
    var pos = 0, spd = 0, x = 0, cars = [], tl = 40, nxt = 3000, curve = 0, ct = 0, off = 0, nc = 0, cp = 1;
    function rd() { return 1; }
    return {
      update: function (dt) {
        var acc = G.k.up || G.p.d ? 1 : 0; if (acc) spd = Math.min(9000, spd + 4500 * dt); else spd = Math.max(0, spd - 2500 * dt); if (G.k.down) spd = Math.max(0, spd - 9000 * dt);
        pos += spd * dt; ct += dt; curve = Math.sin(pos / 3500) * 1.4 + Math.sin(pos / 1300) * .5; var st = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0); if (G.p.d) st = PK.clamp((G.p.x - 400) / 160, -1, 1); x += st * 1.9 * (spd / 9000) * dt * 2.2; x -= curve * (spd / 9000) * dt * .85; if (Math.abs(x) > 1.15) { spd *= Math.pow(.2, dt * 3); x = PK.clamp(x, -1.4, 1.4); } G.set(pos / 100);
        tl -= dt; if (pos > nxt) { tl += 18; nxt += 3000; cp++; G.beep(900, .2); } if (tl <= 0) G.end(false, T('الوقت خلص', 'Time up'));
        nc -= dt; if (nc <= 0) { nc = PK.rnd(.5, 1.2); cars.push({ z: pos + 1800, x: PK.rnd(-.8, .8), v: PK.rnd(2500, 4500), c: 'hsl(' + PK.ri(0, 360) + ',70%,50%)' }); }
        cars.forEach(function (o) { o.z += o.v * dt; var dz = o.z - pos; if (dz > -40 && dz < 70 && Math.abs(o.x - x) < .26) { spd *= .3; o.z = pos - 500; G.shake(.25); G.beep(90, .3, 'sawtooth'); } }); cars = cars.filter(function (o) { return o.z - pos > -300 && o.z - pos < 2200; });
      },
      draw: function (c) {
        bg(c, '#38bdf8', '#e0f2fe'); c.fillStyle = '#15803d'; c.fillRect(0, 250, 800, 250); var dx = 0, xo = 0, hor = 250;
        for (var y = 499; y > hor; y--) { var p = (y - hor) / (500 - hor), z = 1 / Math.max(.01, p), w = 380 * p + 20, cx = 400 - (curve * 260) * Math.pow(1 - p, 2) * (spd / 9000 * .5 + .5) * 1 + (-x * 220 * p) * 0, band = Math.floor((z * 6 + pos / 90) % 2) === 0; c.fillStyle = band ? '#16a34a' : '#15803d'; c.fillRect(0, y, 800, 1); c.fillStyle = band ? '#dc2626' : '#f8fafc'; c.fillRect(cx - w - 22 * p - x * 100 * p * 0, y, 22 * p + 2, 1); c.fillRect(cx + w, y, 22 * p + 2, 1); c.fillStyle = band ? '#4b5563' : '#52525b'; c.fillRect(cx - w, y, w * 2, 1); if (Math.floor((z * 6 + pos / 90) % 4) === 0) { c.fillStyle = '#fef08a'; c.fillRect(cx - 3 * p - 1, y, 6 * p + 2, 1); } }
        var list = cars.slice().sort(function (a, b) { return b.z - a.z; }); list.forEach(function (o) { var dz = o.z - pos; if (dz < 30) return; var p = PK.clamp(1 - dz / 2200, .02, 1), y = 250 + p * 250 * .98, sc = Math.pow(p, 1.3), cx = 400 - (curve * 260) * Math.pow(1 - p, 2) * .75 + (o.x - x) * 380 * p; box(c, cx - 70 * sc, y - 90 * sc, 140 * sc, 90 * sc, o.c, 8 * sc); box(c, cx - 50 * sc, y - 80 * sc, 100 * sc, 30 * sc, '#bae6fd', 4 * sc); });
        box(c, 340, 400, 120, 70, '#facc15', 14); box(c, 360, 410, 80, 24, '#bae6fd', 6); circ(c, 352, 470, 14, '#111'); circ(c, 448, 470, 14, '#111');
        txt(c, '⏱ ' + Math.ceil(tl) + '   🏁 ' + cp + '   ' + Math.floor(spd / 60) + ' km/h', 20, 24, 20, '#0f172a', 'left');
      }
    };
  } });

  // ------------------------------------------------------------------ cannon
  PK.add({ id: 'cannon', n: ['مدفع القلعة', 'Cannon Blast'], i: '💥', c: 'misc', h: 2, t: 'p', d: ['اسحب بصباعك/الماوس لورا من المدفع واسيبه عشان تضرب (السحب بيحدد الزاوية والقوة). اهدم كل الأهداف 🎯 بأقل قذايف.', 'Drag back from the cannon and release to fire (drag sets angle and power). Hit every target 🎯 with few shots.'], make: function (G) {
    var CX = 90, CY = 420, ball = null, drag = null, shots = 8, lv = 0, tg = [], wall = [], wind = 0, ptsb = [];
    function mk() { shots = 8 - (lv > 1 ? 1 : 0); ball = null; tg = []; wall = []; var n = 3 + lv; for (var i = 0; i < n; i++) tg.push({ x: PK.rnd(380, 740), y: PK.rnd(120, 400), r: 22 }); for (i = 0; i < lv + 1; i++) wall.push({ x: PK.rnd(300, 600), y: PK.rnd(220, 380), w: 24, h: PK.rnd(90, 160) }); wind = (lv > 0 ? PK.rnd(-40, 40) : 0); }
    mk();
    return {
      ptr: function (t, x, y) { if (t === 'down' && !ball && shots > 0) drag = { x: PK.clamp(x, 0, 200), y: PK.clamp(y, 380, 500) }; else if (t === 'move' && drag) { drag.x = x; drag.y = y; } else if (t === 'up' && drag) { var dx = CX - drag.x, dy = CY - drag.y, p = Math.min(200, Math.hypot(dx, dy)); if (p > 20) { var a = Math.atan2(dy, dx); ball = { x: CX, y: CY, vx: Math.cos(a) * p * 4.2, vy: Math.sin(a) * p * 4.2, t: 0 }; shots--; G.beep(120, .25, 'sawtooth'); } drag = null; } },
      update: function (dt) {
        if (!ball) { if (shots <= 0 && tg.length) { G.end(false); } return; }
        ball.vy += 520 * dt; ball.vx += wind * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.t += dt; ptsb.push({ x: ball.x, y: ball.y, t: .6 });
        tg.forEach(function (k) { if (Math.hypot(k.x - ball.x, k.y - ball.y) < k.r + 8) { k.dead = 1; G.add(30); G.beep(800, .1); } }); tg = tg.filter(function (k) { return !k.dead; });
        wall.forEach(function (w) { if (ball.x > w.x - 8 && ball.x < w.x + w.w + 8 && ball.y > w.y - 8 && ball.y < w.y + w.h + 8) { ball.vx = -ball.vx * .5; ball.x += ball.vx * dt * 2; G.beep(180, .05); } });
        if (ball.y > 470 || ball.x > 840 || ball.x < -40 || ball.t > 6) { ball = null; if (!tg.length) { G.add(shots * 20); G.beep(1000, .25); lv++; if (lv >= 4) G.end(true); else mk(); } else if (shots <= 0) G.end(false); }
        if (!tg.length && ball) { /* keep flying until it lands */ }
        ptsb.forEach(function (p) { p.t -= dt; }); ptsb = ptsb.filter(function (p) { return p.t > 0; });
      },
      draw: function (c) {
        bg(c, '#7dd3fc', '#e0f2fe'); c.fillStyle = '#65a30d'; c.fillRect(0, 440, 800, 60); wall.forEach(function (w) { box(c, w.x, w.y, w.w, w.h, '#78716c', 4); }); tg.forEach(function (k) { circ(c, k.x, k.y, k.r, '#ef4444'); circ(c, k.x, k.y, k.r * .62, '#fff'); circ(c, k.x, k.y, k.r * .3, '#ef4444'); });
        ptsb.forEach(function (p) { circ(c, p.x, p.y, 2, 'rgba(0,0,0,' + p.t + ')'); }); var a = drag ? Math.atan2(CY - drag.y, CX - drag.x) : -.8; c.save(); c.translate(CX, CY); c.rotate(a); box(c, -10, -12, 62, 24, '#1f2937', 8); c.restore(); circ(c, CX, CY, 24, '#374151'); if (ball) circ(c, ball.x, ball.y, 8, '#111');
        if (drag) { var p = Math.min(200, Math.hypot(CX - drag.x, CY - drag.y)); c.strokeStyle = 'rgba(0,0,0,.5)'; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(CX, CY); var vx = Math.cos(a) * p * 4.2, vy = Math.sin(a) * p * 4.2, x = CX, y = CY; for (var i = 0; i < 24; i++) { vy += 520 * .05; vx += wind * .05; x += vx * .05; y += vy * .05; c.lineTo(x, y); } c.stroke(); c.setLineDash([]); box(c, 20, 40, p, 8, '#f59e0b', 4); }
        txt(c, '💥×' + shots + '   🎯' + tg.length + '   ' + T('مرحلة ', 'Level ') + (lv + 1) + '/4' + (wind ? '   🌬 ' + (wind > 0 ? '→' : '←') + Math.abs(Math.round(wind)) : ''), 400, 20, 18, '#0c4a6e');
      }
    };
  } });

  // ------------------------------------------------------------------ plinko
  PK.add({ id: 'plinko', n: ['بلينكو الحظ', 'Lucky Plinko'], i: '🔮', c: 'misc', h: 1, t: 'p', d: ['دوس فوق عشان تنزّل الكورة من المكان ده. بتنط بين المسامير وتقع في خانة بنقط. ١٠ كور!', 'Tap the top to drop a ball there. It bounces through the pegs into a scoring slot. 10 balls!'], make: function (G) {
    var pegs = [], balls = [], left = 10, slots = [10, 20, 50, 100, 200, 100, 50, 20, 10], hist = [], fin = 0;
    for (var r = 0; r < 9; r++) for (var i = 0; i < 12 + (r % 2 ? -1 : 0); i++) pegs.push({ x: 100 + i * 54 + (r % 2 ? 27 : 0), y: 90 + r * 38 });
    return {
      ptr: function (t, x, y) { if (t !== 'down' || left <= 0 || y > 120) return; left--; balls.push({ x: PK.clamp(x, 80, 720) + PK.rnd(-3, 3), y: 40, vx: 0, vy: 0 }); G.beep(500, .05); },
      update: function (dt) {
        for (var sub = 0; sub < 3; sub++) { var d = dt / 3; balls.forEach(function (b) { if (b.done) return; b.vy += 900 * d; b.x += b.vx * d; b.y += b.vy * d; if (b.x < 60) { b.x = 60; b.vx = Math.abs(b.vx) * .6; } if (b.x > 740) { b.x = 740; b.vx = -Math.abs(b.vx) * .6; } pegs.forEach(function (p) { var dx = b.x - p.x, dy = b.y - p.y, dd = Math.hypot(dx, dy); if (dd < 15 && dd > 0) { var nx = dx / dd, ny = dy / dd, dot = b.vx * nx + b.vy * ny; b.x = p.x + nx * 15; b.y = p.y + ny * 15; if (dot < 0) { b.vx -= 1.7 * dot * nx; b.vy -= 1.7 * dot * ny; b.vx += PK.rnd(-12, 12); G.beep(300 + Math.random() * 300, .015, 'triangle', .015); } } }); if (b.y > 455) { b.done = 1; var k = PK.clamp(Math.floor((b.x - 60) / (680 / 9)), 0, 8); G.add(slots[k]); hist.push(slots[k]); G.beep(500 + slots[k] * 3, .2); } }); }
        balls = balls.filter(function (b) { return !b.done; }); if (left <= 0 && !balls.length && !fin) { fin = 1; setTimeout(function () { G.end(true); }, 500); }
      },
      draw: function (c) { bg(c, '#312e81', '#1e1b4b'); pegs.forEach(function (p) { circ(c, p.x, p.y, 6, '#c7d2fe'); }); slots.forEach(function (v, k) { var x = 60 + k * (680 / 9); box(c, x + 2, 460, 680 / 9 - 4, 36, v >= 100 ? '#16a34a' : v >= 50 ? '#ca8a04' : '#475569', 8); txt(c, String(v), x + 680 / 18, 478, 18); }); balls.forEach(function (b) { circ(c, b.x, b.y, 9, '#fde047'); }); txt(c, '🔮×' + left, 740, 24, 20, '#fde68a'); txt(c, T('دوس فوق عشان تنزّل', 'Tap up here to drop'), 400, 24, 16, '#a5b4fc'); }
    };
  } });

  // ------------------------------------------------------------------ mini golf
  PK.add({ id: 'golf', n: ['ميني جولف', 'Mini Golf'], i: '⛳', c: 'misc', h: 3, t: 'p', d: ['اسحب لورا من الكورة واسيب عشان تضرب (السحب بيحدد القوة والاتجاه). دخّلها الحفرة بأقل ضربات. ٣ حفر.', 'Drag back from the ball and release to hit (drag sets power and direction). Sink it in as few strokes as possible. 3 holes.'], make: function (G) {
    var HOLES = [
      { par: 2, ball: [120, 250], hole: [680, 250], w: [] },
      { par: 3, ball: [100, 400], hole: [700, 110], w: [[380, 120, 24, 260]] },
      { par: 4, ball: [100, 250], hole: [710, 250], w: [[260, 60, 24, 240], [260, 330, 24, 140], [500, 160, 24, 280], [500, 30, 24, 60]] }
    ], hi = 0, b = { x: 0, y: 0, vx: 0, vy: 0 }, st = 0, drag = null, tot = 0, wait = 0, msg = '';
    function load() { var h = HOLES[hi]; b.x = h.ball[0]; b.y = h.ball[1]; b.vx = b.vy = 0; st = 0; msg = ''; }
    load();
    return {
      ptr: function (t, x, y) { if (wait > 0) return; var mov = Math.hypot(b.vx, b.vy) > 8; if (t === 'down' && !mov) drag = { x: x, y: y }; else if (t === 'move' && drag) { drag.x = x; drag.y = y; } else if (t === 'up' && drag) { var dx = b.x - drag.x, dy = b.y - drag.y, p = Math.min(180, Math.hypot(dx, dy)); if (p > 12) { var a = Math.atan2(dy, dx); b.vx = Math.cos(a) * p * 4.4; b.vy = Math.sin(a) * p * 4.4; st++; G.beep(300, .06); } drag = null; } },
      update: function (dt) {
        if (wait > 0) { wait -= dt; if (wait <= 0) { hi++; if (hi >= HOLES.length) G.end(true); else load(); } return; }
        var h = HOLES[hi]; b.x += b.vx * dt; b.y += b.vy * dt; var f = Math.pow(.42, dt); b.vx *= f; b.vy *= f; if (Math.hypot(b.vx, b.vy) < 6) { b.vx = b.vy = 0; }
        if (b.x < 24) { b.x = 24; b.vx = Math.abs(b.vx) * .8; } if (b.x > 776) { b.x = 776; b.vx = -Math.abs(b.vx) * .8; } if (b.y < 24) { b.y = 24; b.vy = Math.abs(b.vy) * .8; } if (b.y > 476) { b.y = 476; b.vy = -Math.abs(b.vy) * .8; }
        h.w.forEach(function (w) { if (b.x > w[0] - 8 && b.x < w[0] + w[2] + 8 && b.y > w[1] - 8 && b.y < w[1] + w[3] + 8) { var ox = Math.min(b.x - (w[0] - 8), w[0] + w[2] + 8 - b.x), oy = Math.min(b.y - (w[1] - 8), w[1] + w[3] + 8 - b.y); if (ox < oy) { b.vx = -b.vx * .8; b.x += (b.x < w[0] + w[2] / 2 ? -ox : ox); } else { b.vy = -b.vy * .8; b.y += (b.y < w[1] + w[3] / 2 ? -oy : oy); } G.beep(200, .03); } });
        if (Math.hypot(b.x - h.hole[0], b.y - h.hole[1]) < 14 && Math.hypot(b.vx, b.vy) < 330) { var sc = Math.max(10, (h.par * 2 - st) * 25 + 20); G.add(sc); tot += st; msg = st === 1 ? T('ضربة واحدة!!', 'HOLE IN ONE!') : T('دخلت في ', 'Sunk in ') + st; wait = 1.4; G.beep(900, .3); }
      },
      draw: function (c) {
        bg(c, '#365314', '#4d7c0f'); var h = HOLES[hi]; c.fillStyle = '#65a30d'; c.fillRect(20, 20, 760, 460); h.w.forEach(function (w) { box(c, w[0], w[1], w[2], w[3], '#78350f', 4); }); circ(c, h.hole[0], h.hole[1], 14, '#111'); box(c, h.hole[0], h.hole[1] - 40, 3, 40, '#e5e7eb'); c.fillStyle = '#ef4444'; c.fillRect(h.hole[0] + 3, h.hole[1] - 40, 16, 10);
        if (drag && Math.hypot(b.vx, b.vy) < 8) { var a = Math.atan2(b.y - drag.y, b.x - drag.x), p = Math.min(180, Math.hypot(b.x - drag.x, b.y - drag.y)); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(a) * p * 1.1, b.y + Math.sin(a) * p * 1.1); c.stroke(); c.setLineDash([]); box(c, 30, 28, p * 1.1, 8, '#f59e0b', 4); }
        circ(c, b.x + 2, b.y + 3, 8, 'rgba(0,0,0,.3)'); circ(c, b.x, b.y, 8, '#fff'); txt(c, T('حفرة ', 'Hole ') + (hi + 1) + '/3  ·  par ' + h.par + '  ·  ' + T('ضربات: ', 'Strokes: ') + st, 400, 14, 18, '#fff'); if (msg) txt(c, msg, 400, 250, 36, '#fde047');
      }
    };
  } });
  // ------------------------------------------------------------------ dig for diamonds (idea from the "cloud" TikTok collection: a mining video, made as our own game)
  PK.add({ id: 'digdiamond', n: ['احفر وطلّع الألماظ', 'Dig for Diamonds'], i: '⛏️', c: 'misc', h: 2, t: 'k', d: ['الأسهم = احفر وامشي (أو دوس جنب الراجل). كل حفرة بتاكل طاقة ⚡. اطلع فوق عشان تبيع الشنطة وتشحن. B = طوّر الفاس، C = كبّر الشنطة (فوق بس). بيع 10 ألماظات تكسب. تحت خالص فيه حمم 🔥!', 'Arrows dig and move (or tap beside the miner). Every dig costs energy ⚡. Go back up to sell your bag and recharge. B = better pickaxe, C = bigger bag (on the surface only). Sell 10 diamonds to win. Deep down there is lava 🔥!'], make: function (G) {
    var CW = 16, RW = 140, S = 50, g = [], px = 7, py = 0, ry = 0, dig = null, fall = 0, mv = 0;
    var ORE = { 1: ['#8b5a2b', 1, 0, ''], 2: ['#6b7280', 2, 0, ''], 3: ['#374151', 3, 2, '⚫'], 4: ['#6b7280', 3, 5, '🔩'], 5: ['#6b7280', 4, 12, '🟡'], 6: ['#4b5563', 5, 25, '🔴'], 7: ['#334155', 6, 60, '💎'], 8: ['#b91c1c', 0, 0, '🔥'], 9: ['#111827', 99, 0, ''] };
    for (var r = 0; r < RW; r++) { g.push([]); for (var c0 = 0; c0 < CW; c0++) { var t = 0; if (r > 0) { var d = r / RW, x = Math.random(); t = r < 12 ? 1 : 2; if (x < .10) t = 3; else if (x < .16 && r > 8) t = 4; else if (x < .2 && r > 25) t = 5; else if (x < .225 && r > 45) t = 6; else if (x < .24 + d * .03 && r > 40) t = 7; else if (x < .3 && r > 60 && Math.random() < d) t = 8; if (r === RW - 1) t = 9; } g[r].push(t); } }
    var en = 30, enMax = 30, pick = 1, bag = [], bagMax = 8, money = 0, dia = 0, msg = '', msgT = 0, pickCost = 40, bagCost = 30;
    function say(s) { msg = s; msgT = 1.8; }
    function solid(r, c) { return r >= 0 && r < RW && c >= 0 && c < CW && g[r][c] > 0 && g[r][c] !== 8; }
    function surface() { if (bag.length) { var v = 0, nd = 0; bag.forEach(function (t) { v += ORE[t][2]; if (t === 7) nd++; }); money += v; dia += nd; G.add(v); say(T('بعت بـ ', 'Sold for ') + v + '$' + (nd ? '  💎×' + nd : '')); G.beep(880, .12, 'triangle'); bag = []; if (dia >= 10) { G.end(true, T('طلّعت 10 ألماظات!', '10 diamonds sold!')); return; } } en = enMax; }
    function tryMove(dx, dy) {
      if (dig || fall > 0 || mv > 0) return; var nx = px + dx, ny = py + dy; if (nx < 0 || nx >= CW || ny < 0 || ny >= RW) return;
      if (dy < 0 && solid(ny, nx)) { say(T('مش قادر تحفر لفوق', "Can't dig up")); return; }
      var t = g[ny][nx];
      if (t === 9) { say(T('صخر ما يتكسرش', 'Bedrock')); return; }
      if (t === 8) { g[ny][nx] = 0; en -= 8; G.shake(.25); G.beep(90, .3, 'sawtooth'); say(T('حمم! -8 ⚡', 'Lava! -8 ⚡')); px = nx; py = ny; mv = .12; return; }
      if (t > 0) { if (en <= 0) { say(T('الطاقة خلصت! اطلع فوق', 'Out of energy! Go up')); return; } dig = { x: nx, y: ny, t: Math.max(.08, ORE[t][1] * .28 / pick), max: Math.max(.08, ORE[t][1] * .28 / pick) }; return; }
      px = nx; py = ny; mv = .1; if (py === 0) surface();
    }
    function upgrade(which) { if (py !== 0) { say(T('طوّر فوق بس', 'Upgrade on the surface')); return; }
      if (which === 'b') { if (money < pickCost) { say(T('محتاج ', 'Need ') + pickCost + '$'); return; } money -= pickCost; pick += .6; pickCost = Math.round(pickCost * 1.9); enMax += 10; en = enMax; say(T('فاس أحسن! ⛏️', 'Better pickaxe! ⛏️')); }
      else { if (money < bagCost) { say(T('محتاج ', 'Need ') + bagCost + '$'); return; } money -= bagCost; bagMax += 4; bagCost = Math.round(bagCost * 1.8); say(T('شنطة أكبر! 🎒', 'Bigger bag! 🎒')); }
      G.beep(660, .1, 'triangle'); }
    return {
      key: function (k, d) { if (!d) return; if (k === 'b' || k === 'c') upgrade(k); else if (k === 'left') tryMove(-1, 0); else if (k === 'right') tryMove(1, 0); else if (k === 'down') tryMove(0, 1); else if (k === 'up') tryMove(0, -1); },
      ptr: function (t, x, y) { if (t !== 'down') return; if (y > 450 && py === 0) { upgrade(x < 400 ? 'b' : 'c'); return; } var sx = px * S + S / 2, sy = (py - ry) * S + S / 2 + 60, dx = x - sx, dy = y - sy; if (Math.abs(dx) > Math.abs(dy)) tryMove(dx > 0 ? 1 : -1, 0); else tryMove(0, dy > 0 ? 1 : -1); },
      update: function (dt) {
        msgT -= dt; mv -= dt;
        if (dig) { dig.t -= dt; if (dig.t <= 0) { var t = g[dig.y][dig.x]; g[dig.y][dig.x] = 0; en--; G.beep(200 + t * 60, .04, 'square', .03); if (ORE[t][2]) { if (bag.length < bagMax) { bag.push(t); if (t === 7) { say('💎!'); G.beep(1200, .15, 'triangle'); } } else say(T('الشنطة مليانة! اطلع بيع', 'Bag full! Go sell')); } px = dig.x; py = dig.y; dig = null; mv = .05; } }
        else if (mv <= 0) { if (py < RW - 1 && !solid(py + 1, px) && !G.k.up && py > 0) { fall += dt; if (fall > .09) { fall = 0; if (g[py + 1][px] === 8) { g[py + 1][px] = 0; en -= 8; G.shake(.25); } py++; } } else fall = 0;
          if (G.k.left) tryMove(-1, 0); else if (G.k.right) tryMove(1, 0); else if (G.k.down) tryMove(0, 1); else if (G.k.up) tryMove(0, -1); }
        if (en < -5 && py > 0) { bag = bag.slice(0, Math.floor(bag.length / 2)); py = 0; px = 7; en = enMax; say(T('أُغمى عليك! رجعت فوق ووقع نص الشنطة', 'You fainted! Back up, lost half the bag')); }
        ry += (Math.max(0, py - 4) - ry) * Math.min(1, dt * 8);
      },
      draw: function (c) {
        var oy = 60 - ry * S; bg(c, '#7dd3fc', '#1e1b4b');
        var r0 = Math.max(0, Math.floor(ry) - 2), r1 = Math.min(RW, r0 + 14);
        for (var r = r0; r < r1; r++) for (var cc = 0; cc < CW; cc++) { var t = g[r][cc], X = cc * S, Y = r * S + oy; if (!t) { if (r > 0) { c.fillStyle = 'rgba(15,10,5,' + Math.min(.85, .35 + r / RW) + ')'; c.fillRect(X, Y, S, S); } continue; } c.fillStyle = ORE[t][0]; c.fillRect(X, Y, S, S); c.fillStyle = 'rgba(0,0,0,' + Math.min(.6, r / RW * .7) + ')'; c.fillRect(X, Y, S, S); c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(X + .5, Y + .5, S - 1, S - 1); var gem = { 3: '#0a0a0a', 4: '#e7e5e4', 5: '#facc15', 6: '#ef4444', 7: '#67e8f9', 8: '#fb923c' }[t]; if (gem) { [[14, 16, 6], [32, 22, 7], [22, 34, 5]].forEach(function (q) { circ(c, X + q[0], Y + q[1], q[2] + (t === 7 ? 1 + Math.sin(G.time * 5 + cc) : 0), gem); }); if (t === 7) circ(c, X + 30, Y + 20, 2, '#fff'); } if (r === 1) { c.fillStyle = '#16a34a'; c.fillRect(X, Y, S, 8); } }
        if (dig) { var k = 1 - dig.t / dig.max; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(dig.x * S + 10, dig.y * S + oy + 10); c.lineTo(dig.x * S + 10 + k * 30, dig.y * S + oy + 10 + k * 30); c.stroke(); }
        var mx = px * S + S / 2, my = py * S + oy + S / 2, sw = dig ? Math.sin(G.time * 30) * .6 : 0; box(c, mx - 10, my - 2, 20, 20, '#2563eb', 5); circ(c, mx, my - 10, 10, '#fcd34d'); box(c, mx - 12, my - 22, 24, 8, '#f59e0b', 4); circ(c, mx, my - 22, 3, '#fff'); c.save(); c.translate(mx + 10, my + 2); c.rotate(-.6 + sw); box(c, 0, -2, 18, 4, '#78350f'); box(c, 14, -8, 4, 16, '#cbd5e1', 2); c.restore();
        if (oy > -60) { box(c, 6, oy + S - 46, 60, 40, '#b45309', 6); box(c, 2, oy + S - 52, 68, 12, '#ef4444', 4); txt(c, '$', 36, oy + S - 22, 20, '#fde047'); }
        box(c, 0, 0, 800, 40, 'rgba(2,6,23,.75)');
        txt(c, '⚡' + Math.max(0, en) + '/' + enMax + '   🎒' + bag.length + '/' + bagMax + '   💰' + money + '   💎' + dia + '/10   ⬇️' + py + 'm', 14, 20, 18, '#fff', 'left');
        if (py === 0) { box(c, 0, 452, 800, 48, 'rgba(2,6,23,.8)'); txt(c, 'B ⛏️ ' + T('فاس أحسن ', 'Pickaxe ') + pickCost + '$', 200, 476, 18, money >= pickCost ? '#86efac' : '#94a3b8'); txt(c, 'C 🎒 ' + T('شنطة أكبر ', 'Bigger bag ') + bagCost + '$', 600, 476, 18, money >= bagCost ? '#86efac' : '#94a3b8'); }
        if (msgT > 0) txt(c, msg, 400, 240, 26, '#fde047');
      }
    };
  } });

})();
