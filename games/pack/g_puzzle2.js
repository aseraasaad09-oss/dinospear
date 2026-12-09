/* PACK 50 — group 5: puzzles part 2 (7 games) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box;

  PK.add({ id: 'connect4', n: ['أربعة في صف', 'Connect Four'], i: '🔵', c: 'puzzle', h: 3, t: 'p', d: ['دوس على العمود عشان تنزّل قرصك. وصّل ٤ في صف قبل الكمبيوتر. كل فوز = +٢٥.', 'Tap a column to drop your disc. Connect 4 before the CPU. Each win = +25.'], make: function (G) {
    var R = 6, C = 7, b = [], turn = 1, msg = '', wait = 0, over = false, anim = 0;
    function reset() { b = []; for (var i = 0; i < R * C; i++) b.push(0); turn = 1; msg = ''; }
    reset();
    function drop(bd, c, p) { for (var r = R - 1; r >= 0; r--) if (!bd[r * C + c]) { bd[r * C + c] = p; return r; } return -1; }
    function win(bd, p) { for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { if (bd[r * C + c] !== p) continue; var D = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (var k = 0; k < 4; k++) { var n = 1; while (n < 4) { var rr = r + D[k][0] * n, cc = c + D[k][1] * n; if (rr < 0 || rr >= R || cc < 0 || cc >= C || bd[rr * C + cc] !== p) break; n++; } if (n === 4) return true; } } return false; }
    function full(bd) { for (var c = 0; c < C; c++) if (!bd[c]) return false; return true; }
    function cpu() {
      var cols = [3, 2, 4, 1, 5, 0, 6].filter(function (c) { return !b[c]; }), i, t;
      for (i = 0; i < cols.length; i++) { t = b.slice(); drop(t, cols[i], 2); if (win(t, 2)) return cols[i]; }
      for (i = 0; i < cols.length; i++) { t = b.slice(); drop(t, cols[i], 1); if (win(t, 1)) return cols[i]; }
      var safe = cols.filter(function (c) { var t2 = b.slice(); drop(t2, c, 2); for (var c2 = 0; c2 < C; c2++) { var t3 = t2.slice(); if (drop(t3, c2, 1) >= 0 && win(t3, 1)) return false; } return true; });
      var pool = safe.length ? safe : cols; if (Math.random() < .2) return pool[PK.ri(0, pool.length - 1)]; return pool[0];
    }
    function fin(w) {
      if (w === 1) { G.add(25); msg = PK.T('كسبت! +٢٥', 'You win! +25'); wait = 1.3; G.beep(900, .25); }
      else if (w === 2) { msg = PK.T('الكمبيوتر كسب', 'CPU wins'); G.beep(110, .3, 'sawtooth'); over = true; setTimeout(function () { G.end(false); }, 900); }
      else { G.add(5); msg = PK.T('تعادل', 'Draw'); wait = 1.3; }
    }
    return {
      ptr: function (t, x) {
        if (t !== 'down' || turn !== 1 || wait > 0 || over) return; var c = Math.floor((x - 130) / 78); if (c < 0 || c >= C || b[c]) return;
        drop(b, c, 1); G.beep(450, .05); if (win(b, 1)) return fin(1); if (full(b)) return fin(3); turn = 2; anim = .5;
      },
      update: function (dt) {
        if (over) return;
        if (wait > 0) { wait -= dt; if (wait <= 0) reset(); return; }
        if (turn === 2) { anim -= dt; if (anim <= 0) { drop(b, cpu(), 2); G.beep(330, .05); if (win(b, 2)) { turn = 0; fin(2); } else if (full(b)) { turn = 0; fin(3); } else turn = 1; } }
      },
      draw: function (c) {
        bg(c, '#1e3a8a', '#172554'); box(c, 122, 40, 556, 450, '#2563eb', 18);
        for (var r = 0; r < R; r++) for (var cc = 0; cc < C; cc++) { var v = b[r * C + cc]; circ(c, 169 + cc * 78, 92 + r * 72, 30, v === 1 ? '#fde047' : v === 2 ? '#ef4444' : '#0b1b4d'); }
        txt(c, msg, 400, 20, 22, '#fde68a');
      }
    };
  } });

  PK.add({ id: 'flood', n: ['تغطية الألوان', 'Colour Flood'], i: '🌈', c: 'puzzle', h: 2, t: 'p', d: ['دوس على لون من تحت عشان تغيّر لون المنطقة اللي في الركن. غطّي اللوحة كلها في ٢٢ حركة.', 'Tap a colour below to flood from the corner. Cover the board within 22 moves.'], make: function (G) {
    var N = 14, g = [], moves = 22, K = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'], lv = 0;
    function mk() { g = []; for (var i = 0; i < N * N; i++) g.push(PK.ri(0, 5)); moves = 22 - lv; }
    mk();
    function fill(to) { var from = g[0]; if (from === to) return false; var st = [0], seen = {}; while (st.length) { var p = st.pop(); if (seen[p] || g[p] !== from) continue; seen[p] = 1; g[p] = to; var x = p % N, y = (p / N) | 0; if (x > 0) st.push(p - 1); if (x < N - 1) st.push(p + 1); if (y > 0) st.push(p - N); if (y < N - 1) st.push(p + N); } return true; }
    return {
      ptr: function (t, x, y) {
        if (t !== 'down') return; var k = Math.floor((x - 130) / 90); if (y < 440 || k < 0 || k > 5) return; if (!fill(k)) return; moves--; G.beep(400 + k * 80, .05);
        if (g.every(function (v) { return v === g[0]; })) { G.add(50 + moves * 5); lv++; G.beep(1000, .2); if (lv >= 3) G.end(true); else mk(); } else if (moves <= 0) G.end(false);
      },
      update: function () {},
      draw: function (c) {
        bg(c, '#0f172a', '#1e293b'); var s = 30; g.forEach(function (v, p) { box(c, 190 + (p % N) * s, 10 + ((p / N) | 0) * s, s - 1, s - 1, K[v], 3); });
        K.forEach(function (col, k) { box(c, 135 + k * 90, 442, 80, 44, col, 12); });
        txt(c, PK.T('حركات: ', 'Moves: ') + moves + '   ' + PK.T('جولة ', 'Round ') + (lv + 1) + '/3', 20, 470, 15, '#fff', 'left');
      }
    };
  } });

  PK.add({ id: 'hanoi', n: ['أبراج هانوي', 'Tower of Hanoi'], i: '🗼', c: 'puzzle', h: 3, t: 'p', d: ['دوس على عمود تاخد أعلى حلقة وبعدين دوس على العمود اللي عايز تنقلها له. مفيش حلقة كبيرة فوق صغيرة. انقل البرج كله للعمود الأخير.', 'Tap a peg to lift its top ring, then tap where to drop it. Never a big ring on a small one. Move the tower to the last peg.'], make: function (G) {
    var n = 3, pegs = [[], [], []], sel = -1, moves = 0;
    function mk() { pegs = [[], [], []]; for (var i = n; i >= 1; i--) pegs[0].push(i); sel = -1; moves = 0; }
    mk();
    return {
      ptr: function (t, x) {
        if (t !== 'down') return; var p = Math.floor(x / 267); if (p < 0 || p > 2) return;
        if (sel < 0) { if (pegs[p].length) { sel = p; G.beep(500, .04); } return; }
        if (p === sel) { sel = -1; return; }
        var r = pegs[sel][pegs[sel].length - 1], top = pegs[p][pegs[p].length - 1]; if (top && top < r) { G.beep(150, .1); sel = -1; return; }
        pegs[p].push(pegs[sel].pop()); sel = -1; moves++; G.beep(400, .05);
        if (pegs[2].length === n) { var best = Math.pow(2, n) - 1; G.add(Math.max(10, 50 - (moves - best) * 2)); G.beep(1000, .2); if (n >= 6) G.end(true); else { n++; mk(); } }
      },
      update: function () {},
      draw: function (c) {
        bg(c, '#312e81', '#1e1b4b');
        for (var p = 0; p < 3; p++) {
          var cx = 133 + p * 267; box(c, cx - 6, 120, 12, 300, '#a5b4fc', 6); box(c, cx - 120, 420, 240, 14, '#6366f1', 7); if (sel === p) box(c, cx - 130, 110, 260, 330, 'rgba(250,204,21,.12)', 14);
          pegs[p].forEach(function (r, i) { var w = 30 + r * 26; box(c, cx - w / 2, 394 - i * 30 - (sel === p && i === pegs[p].length - 1 ? 60 : 0), w, 26, 'hsl(' + r * 55 + ',75%,60%)', 10); });
        }
        txt(c, PK.T('حركات: ', 'Moves: ') + moves + '   ' + n + ' ' + PK.T('حلقات', 'rings'), 400, 40, 22, '#e0e7ff');
      }
    };
  } });

  PK.add({ id: 'numlock', n: ['الخزنة السرية', 'Number Lock'], i: '🔐', c: 'puzzle', h: 4, t: 'p', d: ['خمّن الرقم السري (٤ أرقام مختلفة). 🟢 = رقم صح في مكانه، 🟡 = رقم صح في مكان غلط. ٨ محاولات.', 'Guess the secret 4 different digits. 🟢 = right digit right place, 🟡 = right digit wrong place. 8 tries.'], make: function (G) {
    var secret = PK.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), cur = [], hist = [];
    function sub() {
      if (cur.length < 4) return; var g = cur.slice(), a = 0, b = 0; g.forEach(function (d, i) { if (d === secret[i]) a++; else if (secret.indexOf(d) >= 0) b++; });
      hist.push({ g: g, a: a, b: b }); cur = []; G.beep(500, .06);
      if (a === 4) { G.set(100 + (8 - hist.length) * 25); G.end(true); }
      else if (hist.length >= 8) { G.set(hist.reduce(function (s, h) { return s + h.a * 3 + h.b; }, 0)); G.end(false, PK.T('الرقم كان ', 'It was ') + secret.join('')); }
    }
    return {
      ptr: function (t, x, y) {
        if (t !== 'down') return;
        for (var k = 0; k < 12; k++) { var bx = 520 + (k % 3) * 80, by = 120 + ((k / 3) | 0) * 80; if (x > bx && x < bx + 72 && y > by && y < by + 72) { if (k === 9) cur.pop(); else if (k === 11) sub(); else { var d = k === 10 ? 0 : k + 1; if (cur.length < 4 && cur.indexOf(d) < 0) { cur.push(d); G.beep(300 + d * 40, .03); } } } }
      },
      update: function () {},
      draw: function (c) {
        bg(c, '#0f172a', '#111827');
        for (var r = 0; r < 8; r++) { var h = hist[r], y = 40 + r * 54; box(c, 60, y, 380, 48, '#1e293b', 10); if (h) { h.g.forEach(function (d, i) { txt(c, String(d), 100 + i * 52, y + 24, 28); }); txt(c, '🟢' + h.a + ' 🟡' + h.b, 360, y + 24, 20); } else if (r === hist.length) { for (var i = 0; i < 4; i++) txt(c, cur[i] != null ? String(cur[i]) : '_', 100 + i * 52, y + 24, 28, '#fde68a'); } }
        for (var k = 0; k < 12; k++) { var bx = 520 + (k % 3) * 80, by = 120 + ((k / 3) | 0) * 80; box(c, bx, by, 72, 72, k === 11 ? '#16a34a' : k === 9 ? '#b91c1c' : '#334155', 14); txt(c, k === 9 ? '⌫' : k === 11 ? '✔' : String(k === 10 ? 0 : k + 1), bx + 36, by + 36, 30); }
      }
    };
  } });

  PK.add({ id: 'sokoban', n: ['زقّ الصناديق', 'Box Pusher'], i: '📦', c: 'puzzle', h: 3, t: 'k', d: ['الأسهم تحرّكك. ادفع الصناديق 📦 لحد ما تقفل كل النقط 🎯. (زرار B = تراجع · ↻ = ابدأ المرحلة من الأول)', 'Arrows move you. Push the boxes 📦 onto every target 🎯. (B = undo · ↻ restarts the level)'], make: function (G) {
    var LV = [
      ['#######', '#  .  #', '# $$  #', '#  @  #', '# .   #', '#######'],
      ['########', '#   #  #', '# $ .  #', '#  $#. #', '# @    #', '########'],
      ['#########', '#   #   #', '# $ $ . #', '# @ #.  #', '#   #   #', '#########'],
      ['########', '#      #', '# .$$. #', '#  @   #', '# .$ . #', '#      #', '########']
    ], lv = 0, g = [], pl = { x: 0, y: 0 }, moves = 0, hist = [];
    function load() { g = LV[lv].map(function (r) { return r.split(''); }); g.forEach(function (r, y) { r.forEach(function (ch, x) { if (ch === '@') { pl = { x: x, y: y }; r[x] = ' '; } }); }); moves = 0; hist = []; }
    load();
    function mv(dx, dy) {
      var nx = pl.x + dx, ny = pl.y + dy, t = g[ny] && g[ny][nx]; if (t === undefined || t === '#') return;
      if (t === '$' || t === '*') { var bx = nx + dx, by = ny + dy, bt = g[by] && g[by][bx]; if (bt === undefined || bt === '#' || bt === '$' || bt === '*') return; hist.push(JSON.stringify([g, pl])); g[ny][nx] = t === '*' ? '.' : ' '; g[by][bx] = bt === '.' ? '*' : '$'; }
      else hist.push(JSON.stringify([g, pl]));
      pl = { x: nx, y: ny }; moves++; G.beep(300, .02);
      if (g.every(function (r) { return r.indexOf('$') < 0; })) { G.add(Math.max(20, 100 - moves)); G.beep(1000, .25); lv++; if (lv >= LV.length) G.end(true); else load(); }
    }
    return {
      key: function (k, d) { if (!d) return; if (k === 'left') mv(-1, 0); if (k === 'right') mv(1, 0); if (k === 'up') mv(0, -1); if (k === 'down') mv(0, 1); if (k === 'b' && hist.length) { var s = JSON.parse(hist.pop()); g = s[0]; pl = s[1]; } },
      ptr: function (t, x, y) { if (t !== 'down') return; if (x > 680 && y < 70) { load(); return; } var dx = x - 400, dy = y - 250; if (Math.abs(dx) > Math.abs(dy)) mv(dx > 0 ? 1 : -1, 0); else mv(0, dy > 0 ? 1 : -1); },
      update: function () {},
      draw: function (c) {
        bg(c, '#292524', '#1c1917'); var R = g.length, W = g[0].length, s = Math.min(70, Math.floor(420 / R), Math.floor(700 / W)), ox = 400 - W * s / 2, oy = 260 - R * s / 2;
        g.forEach(function (r, y) { r.forEach(function (ch, x) { var X = ox + x * s, Y = oy + y * s; if (ch === '#') box(c, X, Y, s - 1, s - 1, '#78716c', 6); else { box(c, X, Y, s - 1, s - 1, '#44403c', 4); if (ch === '.' || ch === '*') circ(c, X + s / 2, Y + s / 2, s / 5, '#fde047'); if (ch === '$') box(c, X + 5, Y + 5, s - 11, s - 11, '#d97706', 6); if (ch === '*') box(c, X + 5, Y + 5, s - 11, s - 11, '#22c55e', 6); } }); });
        circ(c, ox + pl.x * s + s / 2, oy + pl.y * s + s / 2, s / 2.6, '#38bdf8');
        txt(c, PK.T('مرحلة ', 'Level ') + (lv + 1) + '/' + LV.length + '  ' + PK.T('حركات ', 'Moves ') + moves, 300, 24, 18, '#d6d3d1'); box(c, 700, 6, 90, 44, '#475569', 12); txt(c, '↻', 745, 28, 24);
      }
    };
  } });

  PK.add({ id: 'tetris', n: ['سقوط الكتل', 'Block Fall'], i: '🟦', c: 'puzzle', h: 3, t: 'k', d: ['يمين/شمال تحريك · فوق = لف · تحت = نزول أسرع · مسافة = وقّعها على طول. كمّل صفوف كاملة.', 'Left/Right move · Up rotate · Down soft drop · Space hard drop. Complete full rows.'], make: function (G) {
    var W = 10, H = 20, s = 24, grid = [], cur = null, nt = 0, lines = 0, hold = { l: 0, r: 0 };
    var P = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 0]], [[1, 1, 0], [0, 1, 1]]], CL = ['#22d3ee', '#facc15', '#a855f7', '#3b82f6', '#fb923c', '#22c55e', '#ef4444'];
    for (var y = 0; y < H; y++) grid.push(new Array(W).fill(0));
    function coll(m, x, y) { for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c]) { var X = x + c, Y = y + r; if (X < 0 || X >= W || Y >= H || (Y >= 0 && grid[Y][X])) return true; } return false; }
    function spawn() { var k = PK.ri(0, 6); cur = { m: P[k].map(function (r) { return r.slice(); }), x: 3, y: 0, c: k + 1 }; if (coll(cur.m, cur.x, cur.y)) G.end(false); }
    function rot(m) { var R = m.length, C = m[0].length, o = []; for (var c = 0; c < C; c++) { o.push([]); for (var r = R - 1; r >= 0; r--) o[c].push(m[r][c]); } return o; }
    function lock() {
      cur.m.forEach(function (r, ry) { r.forEach(function (v, cx) { if (v && cur.y + ry >= 0) grid[cur.y + ry][cur.x + cx] = cur.c; }); }); var n = 0;
      for (var y2 = H - 1; y2 >= 0; y2--) if (grid[y2].every(function (v) { return v; })) { grid.splice(y2, 1); grid.unshift(new Array(W).fill(0)); n++; y2++; }
      if (n) { lines += n; G.add([0, 100, 300, 500, 800][n]); G.beep(700 + n * 100, .15); } else G.beep(200, .04); spawn();
    }
    spawn();
    function sh(dx) { if (cur && !coll(cur.m, cur.x + dx, cur.y)) cur.x += dx; }
    function ro() { if (!cur) return; var m = rot(cur.m); for (var k = 0; k < 3; k++) { var dx = [0, -1, 1][k]; if (!coll(m, cur.x + dx, cur.y)) { cur.m = m; cur.x += dx; return; } } }
    function hd() { if (!cur) return; while (!coll(cur.m, cur.x, cur.y + 1)) cur.y++; lock(); }
    var sx = 0, sy = 0, mvd = 0, t0 = 0;
    return {
      key: function (k, d) { if (!d) return; if (k === 'left') { sh(-1); hold.l = .18; } if (k === 'right') { sh(1); hold.r = .18; } if (k === 'up') ro(); if (k === 'a') hd(); },
      ptr: function (t, x, y) { if (t === 'down') { sx = x; sy = y; mvd = 0; t0 = G.time; } else if (t === 'move' && G.p.d) { var dx = x - sx; if (Math.abs(dx) > 28) { sh(dx > 0 ? 1 : -1); sx = x; mvd = 1; } if (y - sy > 60) { hd(); sy = y; mvd = 1; } } else if (t === 'up' && !mvd && G.time - t0 < .3) ro(); },
      update: function (dt) {
        nt += dt; var sp = (G.k.down ? .05 : Math.max(.1, .6 - lines * .02));
        if (G.k.left) { hold.l -= dt; if (hold.l <= 0) { sh(-1); hold.l = .07; } } if (G.k.right) { hold.r -= dt; if (hold.r <= 0) { sh(1); hold.r = .07; } }
        if (nt >= sp) { nt = 0; if (!coll(cur.m, cur.x, cur.y + 1)) cur.y++; else lock(); }
      },
      draw: function (c) {
        bg(c, '#0b1020', '#111827'); var ox = 280, oy = 10; box(c, ox - 6, oy - 6, W * s + 12, H * s + 12, '#1e293b', 8);
        for (var y3 = 0; y3 < H; y3++) for (var x = 0; x < W; x++) { var v = grid[y3][x]; box(c, ox + x * s, oy + y3 * s, s - 1, s - 1, v ? CL[v - 1] : '#0f172a', 3); }
        if (cur) { var gy = cur.y; while (!coll(cur.m, cur.x, gy + 1)) gy++; cur.m.forEach(function (r, ry) { r.forEach(function (v, cx) { if (v) { box(c, ox + (cur.x + cx) * s, oy + (gy + ry) * s, s - 1, s - 1, 'rgba(255,255,255,.12)', 3); box(c, ox + (cur.x + cx) * s, oy + (cur.y + ry) * s, s - 1, s - 1, CL[cur.c - 1], 3); } }); }); }
        txt(c, PK.T('صفوف: ', 'Lines: ') + lines, 640, 80, 22, '#cbd5e1');
      }
    };
  } });

  PK.add({ id: 'maze', n: ['اهرب من المتاهة', 'Maze Escape'], i: '🌀', c: 'puzzle', h: 2, t: 'k', d: ['الأسهم (أو اسحب) توصّلك للمخرج 🚪 قبل الوقت ما يخلص. كل متاهة أكبر من اللي قبلها.', 'Arrows (or drag) get you to the exit 🚪 before time runs out. Each maze is bigger.'], make: function (G) {
    var n = 7, m = null, px = 0, py = 0, tl = 0, lv = 0, ex = 0, ey = 0, mt = 0;
    function gen(N) {
      var cells = [], i, j; for (i = 0; i < N; i++) { cells[i] = []; for (j = 0; j < N; j++) cells[i][j] = { v: 0, w: [1, 1, 1, 1] }; }
      var st = [[0, 0]], D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; cells[0][0].v = 1;
      while (st.length) { var c = st[st.length - 1], o = []; D.forEach(function (d, k) { var x = c[0] + d[0], y = c[1] + d[1]; if (x >= 0 && x < N && y >= 0 && y < N && !cells[y][x].v) o.push(k); }); if (!o.length) { st.pop(); continue; } var k = o[PK.ri(0, o.length - 1)], x2 = c[0] + D[k][0], y2 = c[1] + D[k][1]; cells[c[1]][c[0]].w[k] = 0; cells[y2][x2].w[(k + 2) % 4] = 0; cells[y2][x2].v = 1; st.push([x2, y2]); }
      return cells;
    }
    function mk() { m = gen(n); px = 0; py = 0; ex = n - 1; ey = n - 1; tl = n * 4.5 + 6; }
    mk();
    function mv(dx, dy) { var k = dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0; if (!m[py][px].w[k]) { px += dx; py += dy; G.beep(300, .02); if (px === ex && py === ey) { G.add(50 + Math.floor(tl)); G.beep(1000, .2); lv++; n++; if (n > 16) G.end(true); else mk(); } } }
    var sx = 0, sy = 0;
    return {
      key: function (k, d) { if (!d) return; if (k === 'left') mv(-1, 0); if (k === 'right') mv(1, 0); if (k === 'up') mv(0, -1); if (k === 'down') mv(0, 1); },
      ptr: function (t, x, y) { if (t === 'down') { sx = x; sy = y; } if (t === 'move' && G.p.d) { var dx = x - sx, dy = y - sy; if (Math.hypot(dx, dy) > 24) { if (Math.abs(dx) > Math.abs(dy)) mv(dx > 0 ? 1 : -1, 0); else mv(0, dy > 0 ? 1 : -1); sx = x; sy = y; } } },
      update: function (dt) {
        tl -= dt; if (tl <= 0) G.end(false);
        if (G.k.left || G.k.right || G.k.up || G.k.down) { mt -= dt; if (mt <= 0) { mt = .12; if (G.k.left) mv(-1, 0); else if (G.k.right) mv(1, 0); else if (G.k.up) mv(0, -1); else mv(0, 1); } } else mt = 0;
      },
      draw: function (c) {
        bg(c, '#0c0a1d', '#1a1033'); var s = Math.floor(440 / n), ox = 400 - n * s / 2, oy = 20; c.strokeStyle = '#a78bfa'; c.lineWidth = 3; c.lineCap = 'round';
        m.forEach(function (r, y) { r.forEach(function (cl, x) { var X = ox + x * s, Y = oy + y * s; c.beginPath(); if (cl.w[0]) { c.moveTo(X, Y); c.lineTo(X + s, Y); } if (cl.w[1]) { c.moveTo(X + s, Y); c.lineTo(X + s, Y + s); } if (cl.w[2]) { c.moveTo(X, Y + s); c.lineTo(X + s, Y + s); } if (cl.w[3]) { c.moveTo(X, Y); c.lineTo(X, Y + s); } c.stroke(); }); });
        c.font = Math.floor(s * .7) + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚪', ox + ex * s + s / 2, oy + ey * s + s / 2); circ(c, ox + px * s + s / 2, oy + py * s + s / 2, s * .3, '#fde047');
        txt(c, '⏱ ' + Math.ceil(tl) + '   ' + PK.T('متاهة ', 'Maze ') + (lv + 1), 400, 485, 18, '#ddd6fe');
      }
    };
  } });
})();
