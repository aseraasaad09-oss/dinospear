/* PACK 50 — group 4: puzzles part 1 (7 games) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box;
  function swipe(onDir) { var sx = 0, sy = 0, on = 0; return function (t, x, y) { if (t === 'down') { sx = x; sy = y; on = 1; } else if (t === 'up' && on) { on = 0; var dx = x - sx, dy = y - sy; if (Math.hypot(dx, dy) > 30) { if (Math.abs(dx) > Math.abs(dy)) onDir(dx > 0 ? 'right' : 'left'); else onDir(dy > 0 ? 'down' : 'up'); } } }; }

  PK.add({ id: 'g2048', n: ['٢٠٤٨', '2048'], i: '🔢', c: 'puzzle', h: 3, t: 'k', d: ['الأسهم (أو اسحب) عشان تحرّك الرقام. الرقمين المتشابهين بيتدمجوا. وصّل لـ ٢٠٤٨!', 'Arrows (or swipe) slide the tiles. Equal tiles merge. Reach 2048!'], make: function (G) {
    var g = [], over = false;
    for (var i = 0; i < 16; i++) g.push(0);
    function add() { var e = []; g.forEach(function (v, i2) { if (!v) e.push(i2); }); if (e.length) g[e[PK.ri(0, e.length - 1)]] = Math.random() < .9 ? 2 : 4; }
    add(); add();
    function line(a) { var r = a.filter(function (v) { return v; }), sc = 0; for (var i2 = 0; i2 < r.length - 1; i2++) if (r[i2] === r[i2 + 1]) { r[i2] *= 2; sc += r[i2]; r.splice(i2 + 1, 1); } while (r.length < 4) r.push(0); return { r: r, sc: sc }; }
    function mv(dir) {
      if (over) return; var before = g.join(), gain = 0;
      for (var k = 0; k < 4; k++) { var idx = []; for (var j = 0; j < 4; j++) idx.push(dir === 'left' ? k * 4 + j : dir === 'right' ? k * 4 + 3 - j : dir === 'up' ? j * 4 + k : (3 - j) * 4 + k); var res = line(idx.map(function (q) { return g[q]; })); gain += res.sc; idx.forEach(function (q, n) { g[q] = res.r[n]; }); }
      if (g.join() === before) return; G.add(gain); G.beep(300 + gain, .05); add();
      if (g.indexOf(2048) >= 0) { over = true; G.end(true); return; }
      if (!can()) { over = true; G.end(false); }
    }
    function can() { for (var i2 = 0; i2 < 16; i2++) { if (!g[i2]) return true; var x = i2 % 4, y = (i2 / 4) | 0; if (x < 3 && g[i2] === g[i2 + 1]) return true; if (y < 3 && g[i2] === g[i2 + 4]) return true; } return false; }
    var sw = swipe(mv);
    return {
      key: function (k, d) { if (d && (k === 'left' || k === 'right' || k === 'up' || k === 'down')) mv(k); }, ptr: sw,
      update: function () {},
      draw: function (c) {
        bg(c, '#faf8ef', '#f3eedd'); box(c, 200, 30, 400, 440, '#bbada0', 14);
        g.forEach(function (v, i2) { var x = 212 + (i2 % 4) * 97, y = 42 + ((i2 / 4) | 0) * 104; box(c, x, y, 90, 98, v ? 'hsl(' + (40 - Math.log2(v) * 3) + ',' + (60 + Math.log2(v) * 3) + '%,' + (92 - Math.log2(v) * 4.5) + '%)' : '#cdc1b4', 8); if (v) txt(c, String(v), x + 45, y + 49, v > 999 ? 28 : v > 99 ? 34 : 42, v > 4 ? '#fff' : '#776e65'); });
      }
    };
  } });

  PK.add({ id: 'memory', n: ['لعبة الذاكرة', 'Memory Match'], i: '🃏', c: 'puzzle', h: 1, t: 'p', d: ['اقلب كارتين. لو متشابهين يفضلوا مفتوحين. خلّص كل الأزواج بأقل محاولات.', 'Flip two cards. Matching pairs stay open. Clear all pairs in few tries.'], make: function (G) {
    var E = ['🐶', '🐱', '🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🍕', '🚀'], cards = PK.shuffle(E.concat(E)).map(function (e) { return { e: e, open: 0, done: 0 }; }), sel = [], lock = 0, tries = 0, found = 0;
    return {
      ptr: function (t, x, y) { if (t !== 'down' || lock > 0) return; var cx = Math.floor((x - 80) / 128), cy = Math.floor((y - 50) / 112); if (cx < 0 || cx > 4 || cy < 0 || cy > 3) return; var c = cards[cy * 5 + cx]; if (!c || c.open || c.done) return; c.open = 1; sel.push(c); G.beep(500, .04); if (sel.length === 2) { tries++; if (sel[0].e === sel[1].e) { sel[0].done = sel[1].done = 1; sel = []; found++; G.beep(900, .1); G.set(Math.max(0, 300 - tries * 8 + found * 20)); if (found >= 10) G.end(true); } else lock = .8; } },
      update: function (dt) { if (lock > 0) { lock -= dt; if (lock <= 0) { sel.forEach(function (c) { c.open = 0; }); sel = []; } } },
      draw: function (c) { bg(c, '#4c1d95', '#2e1065'); cards.forEach(function (cd, i2) { var x = 90 + (i2 % 5) * 128, y = 56 + ((i2 / 5) | 0) * 112; box(c, x, y, 110, 98, cd.open || cd.done ? '#fef3c7' : '#7c3aed', 12); if (cd.open || cd.done) { c.font = '52px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cd.e, x + 55, y + 52); } else txt(c, '?', x + 55, y + 50, 40, '#c4b5fd'); }); txt(c, PK.T('محاولات: ', 'Tries: ') + tries, 400, 490, 18, '#ddd6fe'); }
    };
  } });

  PK.add({ id: 'lights', n: ['طفّي النور', 'Lights Out'], i: '💡', c: 'puzzle', h: 3, t: 'p', d: ['دوس على مربع بيقلب لونه ولون جيرانه. طفّي كل المربعات!', 'Tapping a cell flips it and its neighbours. Turn every light off!'], make: function (G) {
    var N = 5, g = [], moves = 0, lv = 0;
    function flip(x, y) { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = x + d[0], b = y + d[1]; if (a >= 0 && a < N && b >= 0 && b < N) g[b * N + a] ^= 1; }); }
    function mk() { g = []; for (var i = 0; i < 25; i++) g.push(0); for (var k = 0; k < 6 + lv * 2; k++) flip(PK.ri(0, 4), PK.ri(0, 4)); if (!g.some(function (v) { return v; })) flip(2, 2); moves = 0; }
    mk();
    return {
      ptr: function (t, x, y) { if (t !== 'down') return; var cx = Math.floor((x - 190) / 84), cy = Math.floor((y - 40) / 84); if (cx < 0 || cx >= N || cy < 0 || cy >= N) return; flip(cx, cy); moves++; G.beep(400 + moves * 5, .04); if (!g.some(function (v) { return v; })) { G.add(Math.max(10, 60 - moves * 3)); lv++; G.beep(1000, .2); if (lv >= 5) G.end(true); else mk(); } },
      update: function () {},
      draw: function (c) { bg(c, '#0f172a', '#1e293b'); g.forEach(function (v, i2) { var x = 190 + (i2 % N) * 84, y = 40 + ((i2 / N) | 0) * 84; box(c, x, y, 78, 78, v ? '#facc15' : '#334155', 12); if (v) circ(c, x + 39, y + 39, 18, '#fef9c3'); }); txt(c, PK.T('لفّة ', 'Round ') + (lv + 1) + '/5   ' + PK.T('حركات: ', 'Moves: ') + moves, 400, 478, 18, '#cbd5e1'); }
    };
  } });

  PK.add({ id: 'slide15', n: ['ترتيب الأرقام', 'Sliding 15'], i: '🔟', c: 'puzzle', h: 3, t: 'p', d: ['دوس على رقم جنب الخانة الفاضية (أو الأسهم) عشان تحرّكه. رتّبهم من ١ لـ ١٥.', 'Tap a tile next to the gap (or arrows) to slide it. Order 1 to 15.'], make: function (G) {
    var g = [], e = 15, moves = 0;
    for (var i = 0; i < 16; i++) g.push(i);
    function nb(p) { var r = [], x = p % 4, y = (p / 4) | 0; if (x > 0) r.push(p - 1); if (x < 3) r.push(p + 1); if (y > 0) r.push(p - 4); if (y < 3) r.push(p + 4); return r; }
    function mv(p) { if (nb(e).indexOf(p) < 0) return; g[e] = g[p]; g[p] = 15; e = p; moves++; G.beep(350, .03); if (g.every(function (v, i2) { return v === i2; })) { G.set(Math.max(10, 500 - moves * 3)); G.end(true); } }
    var last = -1; for (var k = 0; k < 160; k++) { var o = nb(e).filter(function (q) { return q !== last; }); var q = o[PK.ri(0, o.length - 1)]; g[e] = g[q]; g[q] = 15; last = e; e = q; }
    return {
      key: function (k2, d) { if (!d) return; var x = e % 4, y = (e / 4) | 0; if (k2 === 'left' && x < 3) mv(e + 1); if (k2 === 'right' && x > 0) mv(e - 1); if (k2 === 'up' && y < 3) mv(e + 4); if (k2 === 'down' && y > 0) mv(e - 4); },
      ptr: function (t, x, y) { if (t !== 'down') return; var cx = Math.floor((x - 190) / 105), cy = Math.floor((y - 40) / 105); if (cx < 0 || cx > 3 || cy < 0 || cy > 3) return; mv(cy * 4 + cx); },
      update: function () {},
      draw: function (c) { bg(c, '#064e3b', '#022c22'); g.forEach(function (v, i2) { if (v === 15) return; var x = 190 + (i2 % 4) * 105, y = 40 + ((i2 / 4) | 0) * 105; box(c, x, y, 99, 99, v === i2 ? '#34d399' : '#10b981', 14); txt(c, String(v + 1), x + 50, y + 50, 44, '#052e16'); }); txt(c, PK.T('حركات: ', 'Moves: ') + moves, 400, 478, 18, '#a7f3d0'); }
    };
  } });

  PK.add({ id: 'simon', n: ['سيمون بيقول', 'Simon Says'], i: '🔴', c: 'puzzle', h: 3, t: 'p', d: ['اتفرّج على التسلسل وكرّره بالضبط. كل مرة بيطول واحد.', 'Watch the sequence and repeat it exactly. It grows each round.'], make: function (G) {
    var seq = [], ph = 'show', i = 0, t = .6, lit = -1, inp = 0, C = ['#ef4444', '#22c55e', '#3b82f6', '#eab308'], F = [262, 330, 392, 523];
    function nxt() { seq.push(PK.ri(0, 3)); ph = 'show'; i = 0; t = .7; }
    nxt();
    function press(p) { if (ph !== 'in') return; lit = p; t = .25; G.beep(F[p], .2, 'sine', .1); if (p !== seq[inp]) { G.end(false); return; } inp++; if (inp >= seq.length) { G.set(seq.length); inp = 0; ph = 'wait'; t = .8; } }
    return {
      key: function (k, d) { if (!d) return; var m = { up: 0, right: 1, down: 2, left: 3 }; if (k in m) press(m[k]); },
      ptr: function (tp, x, y) { if (tp !== 'down') return; var cx = x - 400, cy = y - 250; if (Math.hypot(cx, cy) > 230 || Math.hypot(cx, cy) < 40) return; var p = cy < 0 ? (cx < 0 ? 0 : 1) : (cx < 0 ? 3 : 2); press(p); },
      update: function (dt) { t -= dt; if (t > 0) return; lit = -1; if (ph === 'show') { if (i < seq.length) { lit = seq[i]; G.beep(F[lit], .35, 'sine', .1); i++; t = .55; } else { ph = 'in'; inp = 0; } } else if (ph === 'wait') nxt(); },
      draw: function (c) { bg(c, '#111827', '#0b1220'); for (var p = 0; p < 4; p++) { var a0 = [Math.PI, -Math.PI / 2, 0, Math.PI / 2][p]; c.fillStyle = lit === p ? '#fff' : C[p]; c.globalAlpha = lit === p ? 1 : .55; c.beginPath(); c.moveTo(400, 250); c.arc(400, 250, 220, a0, a0 + Math.PI / 2); c.fill(); c.globalAlpha = 1; } circ(c, 400, 250, 40, '#111827'); txt(c, String(seq.length), 400, 250, 30); txt(c, ph === 'show' ? PK.T('اتفرّج…', 'Watch…') : ph === 'in' ? PK.T('دورك!', 'Your turn!') : '✔', 400, 20, 20, '#cbd5e1'); }
    };
  } });

  PK.add({ id: 'mines', n: ['كاسحة الألغام', 'Minesweeper'], i: '💣', c: 'puzzle', h: 3, t: 'p', d: ['دوس تكشف مربع. الرقم = عدد الألغام حواليه. زرار 🚩 بيبدّل لوضع العلم.', 'Tap to reveal. A number = mines around it. The 🚩 button toggles flag mode.'], make: function (G) {
    var N = 9, M = 10, cs = 44, ox = 202, oy = 50, cells = [], first = true, flag = false, done = false, rev = 0;
    for (var i = 0; i < N * N; i++) cells.push({ m: 0, r: 0, f: 0, n: 0 });
    function nbs(p) { var r = [], x = p % N, y = (p / N) | 0; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { if (!a && !b) continue; var X = x + a, Y = y + b; if (X >= 0 && X < N && Y >= 0 && Y < N) r.push(Y * N + X); } return r; }
    function plant(safe) { var n = 0; while (n < M) { var p = PK.ri(0, N * N - 1); if (cells[p].m || Math.abs(p - safe) < 2 || nbs(safe).indexOf(p) >= 0) continue; cells[p].m = 1; n++; } cells.forEach(function (c2, p2) { c2.n = nbs(p2).filter(function (q) { return cells[q].m; }).length; }); }
    function reveal(p) { var c2 = cells[p]; if (c2.r || c2.f) return; c2.r = 1; rev++; if (c2.m) { done = true; cells.forEach(function (q) { if (q.m) q.r = 1; }); G.shake(.4); G.beep(90, .5, 'sawtooth'); G.set(rev * 5); setTimeout(function () { G.end(false); }, 600); return; } if (!c2.n) nbs(p).forEach(reveal); }
    return {
      ptr: function (t, x, y) { if (t !== 'down' || done) return; if (x > 600 && y > 430) { flag = !flag; return; } var cx = Math.floor((x - ox) / cs), cy = Math.floor((y - oy) / cs); if (cx < 0 || cx >= N || cy < 0 || cy >= N) return; var p = cy * N + cx; if (flag) { if (!cells[p].r) cells[p].f ^= 1; return; } if (first) { first = false; plant(p); } reveal(p); G.beep(450, .03); G.set(rev * 5); if (!done && rev >= N * N - M) { done = true; G.add(100); G.end(true); } },
      update: function () {},
      draw: function (c) { bg(c, '#1e293b', '#0f172a'); cells.forEach(function (c2, p) { var x = ox + (p % N) * cs, y = oy + ((p / N) | 0) * cs; box(c, x + 1, y + 1, cs - 2, cs - 2, c2.r ? (c2.m ? '#dc2626' : '#cbd5e1') : '#64748b', 6); if (c2.r && c2.m) txt(c, '💣', x + cs / 2, y + cs / 2, 24); else if (c2.r && c2.n) txt(c, String(c2.n), x + cs / 2, y + cs / 2, 24, ['', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#b45309', '#0891b2', '#000', '#444'][c2.n]); else if (c2.f) txt(c, '🚩', x + cs / 2, y + cs / 2, 22); }); box(c, 640, 440, 120, 44, flag ? '#f59e0b' : '#475569', 12); txt(c, flag ? '🚩 ON' : '🚩', 700, 462, 20); }
    };
  } });

  PK.add({ id: 'ttt', n: ['إكس أو (ضد الكمبيوتر)', 'Tic-Tac-Toe vs CPU'], i: '❌', c: 'puzzle', h: 4, t: 'p', d: ['إنت X. الكمبيوتر شاطر جداً! كل جولة تكسبها +١٠، التعادل +٣، لو خسرت اللعبة تخلص.', 'You are X. The CPU is sharp! Win +10, draw +3, one loss ends the run.'], make: function (G) {
    var b = [0, 0, 0, 0, 0, 0, 0, 0, 0], turn = 1, t = 0, msg = '', wait = 0, L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    function win(bd) { for (var i = 0; i < 8; i++) { var l = L[i]; if (bd[l[0]] && bd[l[0]] === bd[l[1]] && bd[l[1]] === bd[l[2]]) return bd[l[0]]; } return bd.indexOf(0) < 0 ? 3 : 0; }
    function mm(bd, p) { var w = win(bd); if (w === 2) return 10; if (w === 1) return -10; if (w === 3) return 0; var best = p === 2 ? -99 : 99; for (var i = 0; i < 9; i++) if (!bd[i]) { bd[i] = p; var v = mm(bd, p === 2 ? 1 : 2); bd[i] = 0; if (p === 2 ? v > best : v < best) best = v; } return best; }
    function ai() { var free = []; for (var i = 0; i < 9; i++) if (!b[i]) free.push(i); if (Math.random() < .12) return free[PK.ri(0, free.length - 1)]; var best = -99, mv = free[0]; free.forEach(function (i2) { b[i2] = 2; var v = mm(b, 1) + Math.random() * .1; b[i2] = 0; if (v > best) { best = v; mv = i2; } }); return mv; }
    function check() { var w = win(b); if (!w) return false; wait = 1.1; if (w === 1) { G.add(10); msg = PK.T('كسبت! +١٠', 'You win! +10'); G.beep(900, .2); } else if (w === 3) { G.add(3); msg = PK.T('تعادل', 'Draw'); } else { msg = PK.T('الكمبيوتر كسب', 'CPU wins'); G.beep(110, .3, 'sawtooth'); wait = 1; setTimeout(function () { G.end(false); }, 900); wait = 99; } return true; }
    return {
      ptr: function (tp, x, y) { if (tp !== 'down' || turn !== 1 || wait > 0) return; var cx = Math.floor((x - 200) / 133), cy = Math.floor((y - 60) / 133); if (cx < 0 || cx > 2 || cy < 0 || cy > 2) return; var p = cy * 3 + cx; if (b[p]) return; b[p] = 1; G.beep(500, .04); if (!check()) { turn = 2; t = .45; } },
      update: function (dt) { if (wait > 0 && wait < 50) { wait -= dt; if (wait <= 0) { b = [0, 0, 0, 0, 0, 0, 0, 0, 0]; turn = 1; msg = ''; } } if (turn === 2 && wait <= 0) { t -= dt; if (t <= 0) { b[ai()] = 2; G.beep(300, .04); turn = 1; check(); } } },
      draw: function (c) { bg(c, '#1e1b4b', '#312e81'); c.strokeStyle = '#a5b4fc'; c.lineWidth = 6; for (var i = 1; i < 3; i++) { c.beginPath(); c.moveTo(200 + i * 133, 60); c.lineTo(200 + i * 133, 460); c.stroke(); c.beginPath(); c.moveTo(200, 60 + i * 133); c.lineTo(600, 60 + i * 133); c.stroke(); } b.forEach(function (v, p) { var x = 200 + (p % 3) * 133 + 66, y = 60 + ((p / 3) | 0) * 133 + 66; if (v === 1) { c.strokeStyle = '#38bdf8'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - 36, y - 36); c.lineTo(x + 36, y + 36); c.moveTo(x + 36, y - 36); c.lineTo(x - 36, y + 36); c.stroke(); } else if (v === 2) { c.strokeStyle = '#fb7185'; c.lineWidth = 12; c.beginPath(); c.arc(x, y, 38, 0, 7); c.stroke(); } }); txt(c, msg, 400, 28, 28, '#fde68a'); }
    };
  } });
})();
