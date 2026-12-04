/* DINOSPEAR BOARD GAMES V01 — part 1: XO, Connect Four, Reversi, Dama, Chess, Pente, Go, Dots */
/* ---------- XO (vanishing) ---------- */
reg({ id: 'xo', icon: '❌', col: '#db2777', cat: 'quick strategy', en: 'Tic-Tac-Toe', ar: 'إكس أو', tags: 'xo x o tic tac toe اكس او اكس او',
  de: ['Three in a row on 3×3.', 'تلاتة في صف على 3×3.'],
  tw: ['You only keep 3 marks — your 4th mark erases your oldest one.', 'معاك 3 علامات بس — العلامة الرابعة بتمسح أقدم علامة ليك.'],
  ru: ['Take turns putting X or O. Make 3 in a row (line, column or diagonal). The faded mark is the one that vanishes on your next move. No draws!', 'كل واحد يحط X أو O بالدور. اعمل 3 في صف (أفقي أو رأسي أو مايل). العلامة الباهتة هي اللي هتختفي في دورك الجاي. مفيش تعادل!'],
  start: function (X) {
    var b = Array(9).fill(-1), h = [[], []], turn = 0, L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    function win(bb, p) { return L.some(function (l) { return l.every(function (i) { return bb[i] === p; }); }); }
    function place(i, p, bb, hh) { bb[i] = p; hh[p].push(i); if (hh[p].length > 3) bb[hh[p].shift()] = -1; }
    function draw() { X.grid(3, 3, function (r, c) { var i = r * 3 + c, v = b[i]; return { t: v < 0 ? '' : '<b style="font-size:clamp(40px,14vw,90px);color:' + (v ? '#1d4ed8' : '#dc2626') + '">' + (v ? 'O' : 'X') + '</b>', c: 'lt' + (v >= 0 && h[v].length === 3 && h[v][0] === i ? ' fadec' : ''), s: v >= 0 && h[v].length === 3 && h[v][0] === i ? 'opacity:.45' : '' }; }); if (!X.done) X.say(X.turnText(turn)); }
    function move(i) { if (b[i] >= 0) return; place(i, turn, b, h); if (win(b, turn)) { draw(); return X.end(turn); } turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot); }
    function sim(i, p) { var bb = b.slice(), hh = [h[0].slice(), h[1].slice()]; place(i, p, bb, hh); return win(bb, p); }
    function bot() { var f = b.map(function (v, i) { return v < 0 ? i : -1; }).filter(function (i) { return i >= 0; }); var m = f.find(function (i) { return sim(i, 1); }); if (m == null) m = f.find(function (i) { return sim(i, 0); }); if (m == null && b[4] < 0) m = 4; if (m == null) m = X.pick(f); move(m); }
    X.click = function (r, c) { if (!X.isBot(turn)) move(r * 3 + c); }; draw();
  } });

/* ---------- Connect Four (pop out) ---------- */
reg({ id: 'c4', icon: '🔴', col: '#2563eb', cat: 'quick strategy', en: 'Connect Four', ar: 'أربعة في صف', tags: 'connect 4 four اربعه في صف كونكت فور',
  de: ['Drop discs, make 4 in a row.', 'نزّل القطع واعمل 4 في صف.'],
  tw: ['POP OUT: instead of dropping you may pull your own disc out of the bottom row.', 'POP OUT: بدل ما تنزّل، ممكن تشيل قطعة ليك من الصف اللي تحت خالص.'],
  ru: ['Tap a column to drop a disc. 4 in a row wins. Press "Pop mode" then tap a bottom disc of yours to remove it — everything above falls down. If a pop makes 4 for both players, the one who popped wins.', 'دوس على عمود عشان تنزّل قطعة. 4 في صف تكسب. دوس «وضع الشيل» وبعدين دوس على قطعة ليك في آخر صف تحت عشان تشيلها — اللي فوقها بينزل. لو الشيلة عملت 4 للاتنين، اللي شال يكسب.'],
  start: function (X) {
    var R = 6, C = 7, g = [], turn = 0, pop = false, last = null; for (var r = 0; r < R; r++) g.push(Array(C).fill(-1));
    function win(G, p) { for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { if (G[r][c] !== p) continue; var D = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (var k = 0; k < 4; k++) { var n = 1; while (n < 4) { var rr = r + D[k][0] * n, cc = c + D[k][1] * n; if (rr < 0 || rr >= R || cc < 0 || cc >= C || G[rr][cc] !== p) break; n++; } if (n === 4) return true; } } return false; }
    function drop(G, c, p) { for (var r = R - 1; r >= 0; r--) if (G[r][c] < 0) { G[r][c] = p; return r; } return -1; }
    function popc(G, c) { for (var r = R - 1; r > 0; r--) G[r][c] = G[r - 1][c]; G[0][c] = -1; }
    function copy() { return g.map(function (x) { return x.slice(); }); }
    function draw() { X.grid(R, C, function (r, c) { return { t: g[r][c] >= 0 ? X.pc(g[r][c]) : '', c: 'blue' + (last && last[0] === r && last[1] === c ? ' last' : '') + (pop && r === R - 1 && g[r][c] === turn ? ' hl' : '') }; });
      X.btns([[pop ? T('⬇ Drop mode', '⬇ وضع التنزيل') : T('⬆ Pop mode', '⬆ وضع الشيل'), function () { pop = !pop; draw(); }, pop ? 'on' : '', X.isBot(turn)]]);
      if (!X.done) X.say(X.turnText(turn, pop ? T('tap your bottom disc', 'دوس على قطعتك اللي تحت') : '')); }
    function after() { var a = win(g, turn), b = win(g, turn ^ 1); if (a) { draw(); return X.end(turn); } if (b) { draw(); return X.end(turn ^ 1); } if (g[0].every(function (v) { return v >= 0; })) { draw(); return X.end(-1); } turn ^= 1; pop = false; draw(); if (X.isBot(turn)) X.later(bot); }
    function act(c, isPop) { if (isPop) { if (g[R - 1][c] !== turn) return; popc(g, c); last = null; } else { var r = drop(g, c, turn); if (r < 0) return; last = [r, c]; } after(); }
    function bot() { var cols = [3, 2, 4, 1, 5, 0, 6].filter(function (c) { return g[0][c] < 0; }), m;
      m = cols.find(function (c) { var G = copy(); drop(G, c, 1); return win(G, 1); }); if (m != null) return act(m, false);
      for (var c = 0; c < C; c++) if (g[R - 1][c] === 1) { var G = copy(); popc(G, c); if (win(G, 1) && !win(G, 0)) return act(c, true); }
      m = cols.find(function (c) { var G = copy(); drop(G, c, 0); return win(G, 0); }); if (m != null) return act(m, false);
      var safe = cols.filter(function (c) { var G = copy(); drop(G, c, 1); return !cols.some(function (d) { var H = G.map(function (x) { return x.slice(); }); return drop(H, d, 0) >= 0 && win(H, 0); }); });
      var pool = safe.length ? safe : cols; act(Math.random() < 0.6 ? pool[0] : X.pick(pool), false); }
    X.click = function (r, c) { if (X.isBot(turn)) return; act(c, pop && r === R - 1); }; draw();
  } });

/* ---------- Reversi (rocks) ---------- */
reg({ id: 'rev', icon: '⚫', col: '#16a34a', cat: 'strategy', en: 'Reversi', ar: 'أوتيلو', tags: 'reversi othello اوتيلو ريفرسي',
  de: ['Trap the other colour to flip it.', 'احبس لون التاني عشان يقلب لونك.'],
  tw: ['4 rocks are on the board — nobody can place on them and they block lines.', 'فيه 4 صخور على اللوحة — محدش يقدر يحط عليها وبتقطع الخطوط.'],
  ru: ['Place a disc so that a line of the other colour is closed between your new disc and another of yours — they flip to your colour. If you cannot move you pass. Most discs at the end wins.', 'حط قطعة بحيث صف من لون التاني يتقفل بين قطعتك الجديدة وقطعة تانية ليك — يقلبوا لونك. لو مفيش حركة بتعدّي. اللي معاه قطع أكتر في الآخر يكسب.'],
  start: function (X) {
    var N = 8, g = [], turn = 0; for (var r = 0; r < N; r++) g.push(Array(N).fill(-1)); g[3][3] = g[4][4] = 1; g[3][4] = g[4][3] = 0;
    var n = 0; while (n < 4) { var a = Math.floor(Math.random() * N), b = Math.floor(Math.random() * N); if (g[a][b] === -1 && (a < 2 || a > 5 || b < 2 || b > 5)) { g[a][b] = 9; n++; } }
    var D = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    function flips(r, c, p) { if (g[r][c] !== -1) return []; var out = []; D.forEach(function (d) { var l = [], rr = r + d[0], cc = c + d[1]; while (rr >= 0 && rr < N && cc >= 0 && cc < N && g[rr][cc] === (p ^ 1)) { l.push([rr, cc]); rr += d[0]; cc += d[1]; } if (l.length && rr >= 0 && rr < N && cc >= 0 && cc < N && g[rr][cc] === p) out = out.concat(l); }); return out; }
    function moves(p) { var m = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var f = flips(r, c, p); if (f.length) m.push([r, c, f]); } return m; }
    function count(p) { var s = 0; g.forEach(function (x) { x.forEach(function (v) { if (v === p) s++; }); }); return s; }
    function draw() { var mv = moves(turn); X.grid(N, N, function (r, c) { var v = g[r][c]; return { t: v === 9 ? '<i class="rock"></i>' : v >= 0 ? X.pc(v) : '', c: 'grn' + (!X.isBot(turn) && mv.some(function (m) { return m[0] === r && m[1] === c; }) ? ' tg' : '') }; });
      if (!X.done) X.say(X.turnText(turn) + ' · 🔴 ' + count(0) + ' : ' + count(1) + ' ⚫'); }
    function next() { turn ^= 1; if (!moves(turn).length) { turn ^= 1; if (!moves(turn).length) { draw(); var a = count(0), b = count(1); return X.end(a > b ? 0 : b > a ? 1 : -1, a + ' : ' + b); } } draw(); if (X.isBot(turn)) X.later(bot, 550); }
    function play(r, c) { var f = flips(r, c, turn); if (!f.length) return; g[r][c] = turn; f.forEach(function (x) { g[x[0]][x[1]] = turn; }); next(); }
    function w(r, c) { var e = r === 0 || r === 7, f = c === 0 || c === 7; if (e && f) return 30; if ((r < 2 || r > 5) && (c < 2 || c > 5)) return -6; return e || f ? 5 : 0; }
    function bot() { var mv = moves(1); mv.sort(function (a, b) { return (b[2].length + w(b[0], b[1]) + Math.random()) - (a[2].length + w(a[0], a[1]) + Math.random()); }); play(mv[0][0], mv[0][1]); }
    X.click = function (r, c) { if (!X.isBot(turn)) play(r, c); }; draw();
  } });

/* ---------- Dama / Checkers (flying kings, free capture) ---------- */
reg({ id: 'dama', icon: '🟤', col: '#92400e', cat: 'strategy egypt', en: 'Checkers (Dama)', ar: 'داما', tags: 'checkers draughts dama داما ضامة الضامة',
  de: ['Jump over pieces to take them.', 'انط فوق القطع عشان تاكلها.'],
  tw: ['Eating is NOT forced, men may eat backwards, and kings fly any distance.', 'الأكل مش إجباري، العسكري يقدر ياكل لورا، والملك بيطير أي مسافة.'],
  ru: ['Move diagonally forward one square. Jump over an enemy piece to take it; you can keep jumping with the same piece or press "End turn". Reach the far row to become a king (♛). Take all enemy pieces or block them to win.', 'اتحرك مايل لقدام خانة. انط فوق قطعة العدو عشان تاكلها؛ تقدر تكمّل نط بنفس القطعة أو تدوس «خلّص الدور». وصّل لآخر صف تبقى ملك (♛). كُل كل قطع العدو أو اقفل عليه تكسب.'],
  start: function (X) {
    var N = 8, g = [], turn = 0, sel = null, chain = null;
    for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push((r + c) % 2 && r < 3 ? { p: 1, k: false } : (r + c) % 2 && r > 4 ? { p: 0, k: false } : null); }
    var D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], In = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N; };
    function caps(r, c) { var q = g[r][c], out = []; D.forEach(function (d) { var rr = r + d[0], cc = c + d[1];
        if (q.k) { while (In(rr, cc) && !g[rr][cc]) { rr += d[0]; cc += d[1]; } }
        if (In(rr, cc) && g[rr][cc] && g[rr][cc].p !== q.p) { var er = rr, ec = cc; rr += d[0]; cc += d[1]; while (In(rr, cc) && !g[rr][cc]) { out.push({ r: rr, c: cc, er: er, ec: ec }); if (!q.k) break; rr += d[0]; cc += d[1]; } } }); return out; }
    function steps(r, c) { var q = g[r][c], out = []; D.forEach(function (d) { if (!q.k && d[0] !== (q.p ? 1 : -1)) return; var rr = r + d[0], cc = c + d[1]; while (In(rr, cc) && !g[rr][cc]) { out.push({ r: rr, c: cc }); if (!q.k) break; rr += d[0]; cc += d[1]; } }); return out; }
    function targets(r, c) { return chain ? caps(r, c) : caps(r, c).concat(steps(r, c)); }
    function all(p) { var m = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (g[r][c] && g[r][c].p === p) targets(r, c).forEach(function (t) { m.push({ fr: r, fc: c, t: t }); }); return m; }
    function draw() { var tg = sel ? targets(sel[0], sel[1]) : [];
      X.grid(N, N, function (r, c) { var q = g[r][c]; return { t: q ? X.pc(q.p, q.k ? 'k' : '') : '', c: ((r + c) % 2 ? 'dk' : 'lt') + (sel && sel[0] === r && sel[1] === c ? ' hl' : '') + (tg.some(function (t) { return t.r === r && t.c === c; }) ? ' tg' : '') }; });
      X.btns(chain && !X.isBot(turn) ? [[T('End turn', 'خلّص الدور'), function () { endTurn(); }]] : []);
      if (!X.done) X.say(X.turnText(turn, chain ? T('you can jump again', 'تقدر تنط تاني') : '')); }
    function count(p) { var s = 0; g.forEach(function (x) { x.forEach(function (q) { if (q && q.p === p) s++; }); }); return s; }
    function endTurn() { chain = null; sel = null; turn ^= 1; if (!count(turn) || !all(turn).length) { draw(); return X.end(turn ^ 1); } draw(); if (X.isBot(turn)) X.later(bot, 500); }
    function move(fr, fc, t) { var q = g[fr][fc]; g[t.r][t.c] = q; g[fr][fc] = null; var ate = t.er != null; if (ate) g[t.er][t.ec] = null;
      if ((q.p === 0 && t.r === 0) || (q.p === 1 && t.r === N - 1)) q.k = true;
      if (ate && caps(t.r, t.c).length) { chain = [t.r, t.c]; sel = [t.r, t.c]; draw(); if (!count(turn ^ 1)) return X.end(turn); if (X.isBot(turn)) X.later(bot, 450); return; }
      endTurn(); }
    function bot() { var m = all(1); if (!m.length) return endTurn(); var c = m.filter(function (x) { return x.t.er != null; });
      if (chain && !c.length) return endTurn(); var pick = c.length ? X.pick(c) : null;
      if (!pick) { var safe = m.filter(function (x) { var q = g[x.fr][x.fc]; g[x.t.r][x.t.c] = q; g[x.fr][x.fc] = null; var bad = all(0).some(function (y) { return y.t.er === x.t.r && y.t.ec === x.t.c; }); g[x.fr][x.fc] = q; g[x.t.r][x.t.c] = null; return !bad; }); pick = X.pick(safe.length ? safe : m); }
      move(pick.fr, pick.fc, pick.t); }
    X.click = function (r, c) { if (X.isBot(turn)) return; var q = g[r][c];
      if (q && q.p === turn && !chain) { sel = [r, c]; return draw(); }
      if (sel) { var t = targets(sel[0], sel[1]).find(function (t) { return t.r === r && t.c === c; }); if (t) move(sel[0], sel[1], t); } };
    draw();
  } });

/* ---------- Chess (king capture, swapped minor pieces) ---------- */
reg({ id: 'chess', icon: '♟️', col: '#475569', cat: 'strategy', en: 'Chess', ar: 'شطرنج', tags: 'chess شطرنج شطرنج king queen',
  de: ['The classic war of kings.', 'حرب الملوك الكلاسيك.'],
  tw: ['No check rule — you win by EATING the king. Knights and bishops start in each other\'s places.', 'مفيش «كش» — بتكسب لما تاكل الملك. الحصان والفيل بادئين مكان بعض.'],
  ru: ['Pieces move like normal chess (no castling, no en-passant). A pawn that reaches the end becomes a queen. There is no check or checkmate: if you leave your king in danger it can be eaten and you lose.', 'القطع بتتحرك زي الشطرنج العادي (من غير تبييت ولا أكل في المرور). العسكري لما يوصل للآخر يبقى وزير. مفيش كش ولا كش مات: لو سبت ملكك في خطر ممكن يتاكل وتخسر.'],
  start: function (X) {
    var V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }, GL = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
    var back = ['r', 'b', 'n', 'q', 'k', 'n', 'b', 'r'], g = [], turn = 0, sel = null, last = null;
    for (var r = 0; r < 8; r++) { g.push([]); for (var c = 0; c < 8; c++) g[r].push(r === 0 ? { t: back[c], p: 1 } : r === 1 ? { t: 'p', p: 1 } : r === 6 ? { t: 'p', p: 0 } : r === 7 ? { t: back[c], p: 0 } : null); }
    var In = function (r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; };
    function gen(G, r, c) { var q = G[r][c], out = [], p = q.p;
      function ray(dr, dc, slide) { var rr = r + dr, cc = c + dc; while (In(rr, cc)) { if (!G[rr][cc]) out.push([rr, cc]); else { if (G[rr][cc].p !== p) out.push([rr, cc]); break; } if (!slide) break; rr += dr; cc += dc; } }
      if (q.t === 'p') { var f = p ? 1 : -1; if (In(r + f, c) && !G[r + f][c]) { out.push([r + f, c]); if ((p ? r === 1 : r === 6) && !G[r + 2 * f][c]) out.push([r + 2 * f, c]); } [-1, 1].forEach(function (d) { if (In(r + f, c + d) && G[r + f][c + d] && G[r + f][c + d].p !== p) out.push([r + f, c + d]); }); }
      else if (q.t === 'n') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) { ray(d[0], d[1], false); });
      else { var dirs = q.t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : q.t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]; dirs.forEach(function (d) { ray(d[0], d[1], q.t !== 'k'); }); }
      return out; }
    function all(G, p) { var m = []; for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) if (G[r][c] && G[r][c].p === p) gen(G, r, c).forEach(function (t) { m.push([r, c, t[0], t[1]]); }); return m; }
    function apply(G, m) { var H = G.map(function (x) { return x.slice(); }), q = H[m[0]][m[1]], cap = H[m[2]][m[3]]; H[m[2]][m[3]] = q.t === 'p' && (m[2] === 0 || m[2] === 7) ? { t: 'q', p: q.p } : q; H[m[0]][m[1]] = null; return { G: H, cap: cap }; }
    function score(G) { var s = 0; G.forEach(function (x, r) { x.forEach(function (q, c) { if (q) s += (q.p ? 1 : -1) * (V[q.t] + (q.t === 'p' ? (q.p ? r : 7 - r) * 0.08 : 0) + ((c > 1 && c < 6 && r > 1 && r < 6) ? 0.1 : 0)); }); }); return s; }
    function bot() { var best = -1e9, pick = null; all(g, 1).forEach(function (m) { var a = apply(g, m); if (a.cap && a.cap.t === 'k') { best = 1e9; pick = m; return; } var worst = 1e9; all(a.G, 0).forEach(function (n) { var b = apply(a.G, n); var s = b.cap && b.cap.t === 'k' ? -1e6 : score(b.G); if (s < worst) worst = s; }); if (worst === 1e9) worst = score(a.G); worst += Math.random() * 0.3; if (worst > best) { best = worst; pick = m; } }); if (pick) doMove(pick); }
    function doMove(m) { var a = apply(g, m); g = a.G; last = m; sel = null; if (a.cap && a.cap.t === 'k') { draw(); return X.end(turn); } turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 350); }
    function draw() { var tg = sel ? gen(g, sel[0], sel[1]) : [];
      X.grid(8, 8, function (r, c) { var q = g[r][c]; return { t: q ? '<span class="cp ' + (q.p ? 'b' : 'w') + '">' + GL[q.t] + '</span>' : '', c: ((r + c) % 2 ? 'dk' : 'lt') + (sel && sel[0] === r && sel[1] === c ? ' hl' : '') + (tg.some(function (t) { return t[0] === r && t[1] === c; }) ? ' tg' : '') + (last && ((last[0] === r && last[1] === c) || (last[2] === r && last[3] === c)) ? ' last' : '') }; });
      if (!X.done) X.say(X.turnText(turn, turn ? T('black', 'الأسود') : T('white', 'الأبيض'))); }
    X.click = function (r, c) { if (X.isBot(turn)) return; var q = g[r][c]; if (q && q.p === turn) { sel = [r, c]; return draw(); } if (sel && gen(g, sel[0], sel[1]).some(function (t) { return t[0] === r && t[1] === c; })) doMove([sel[0], sel[1], r, c]); };
    draw();
  } });

/* ---------- Gomoku / Pente (captures) ---------- */
reg({ id: 'pente', icon: '⭕', col: '#0891b2', cat: 'strategy', en: 'Gomoku (Five)', ar: 'خمسة في صف', tags: 'gomoku pente five in a row خمسه في صف جوموكو بنتي',
  de: ['Make 5 in a row on a big board.', 'اعمل 5 في صف على لوحة كبيرة.'],
  tw: ['PENTE rule: close exactly 2 enemy stones between yours and you eat them. 5 eats (10 stones) also wins.', 'قانون PENTE: لو قفلت على حجرين بالظبط من العدو بين حجارتك تاكلهم. 5 أكلات (10 حجارة) برضه تكسب.'],
  ru: ['Take turns placing stones. 5 in a row (any direction) wins. If you place so that two enemy stones sit between your new stone and another of yours, the two are removed.', 'كل واحد يحط حجر بالدور. 5 في صف في أي اتجاه تكسب. لو حطيت حجر بحيث حجرين بس من العدو يبقوا بين حجرك الجديد وحجر تاني ليك، الحجرين بيتشالوا.'],
  start: function (X) {
    var N = 13, g = [], turn = 0, eat = [0, 0], last = null; for (var r = 0; r < N; r++) g.push(Array(N).fill(-1));
    var D = [[0, 1], [1, 0], [1, 1], [1, -1]], A = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]], In = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N; };
    function line(r, c, p, d) { var n = 1; for (var s = -1; s <= 1; s += 2) { var rr = r + d[0] * s, cc = c + d[1] * s; while (In(rr, cc) && g[rr][cc] === p) { n++; rr += d[0] * s; cc += d[1] * s; } } return n; }
    function capsAt(r, c, p) { var o = []; A.forEach(function (d) { var a = [r + d[0], c + d[1]], b = [r + 2 * d[0], c + 2 * d[1]], e = [r + 3 * d[0], c + 3 * d[1]]; if (In(e[0], e[1]) && g[a[0]][a[1]] === (p ^ 1) && g[b[0]][b[1]] === (p ^ 1) && g[e[0]][e[1]] === p) o.push(a, b); }); return o; }
    function draw() { X.grid(N, N, function (r, c) { return { t: g[r][c] >= 0 ? X.pc(g[r][c]) : '', c: 'wood' + (last && last[0] === r && last[1] === c ? ' last' : '') }; }); if (!X.done) X.say(X.turnText(turn) + ' · ' + T('eats', 'أكلات') + ' ' + eat[0] + ' : ' + eat[1]); }
    function place(r, c) { if (g[r][c] >= 0) return; g[r][c] = turn; last = [r, c]; var cs = capsAt(r, c, turn); for (var i = 0; i < cs.length; i++) g[cs[i][0]][cs[i][1]] = -1; eat[turn] += cs.length / 2;
      if (D.some(function (d) { return line(r, c, turn, d) >= 5; }) || eat[turn] >= 5) { draw(); return X.end(turn); }
      if (g.every(function (x) { return x.every(function (v) { return v >= 0; }); })) { draw(); return X.end(-1); }
      turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 350); }
    function bot() { var best = -1, pick = null; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { if (g[r][c] >= 0) continue; var near = false; for (var a = -2; a <= 2 && !near; a++) for (var b = -2; b <= 2; b++) if (In(r + a, c + b) && g[r + a][c + b] >= 0) { near = true; break; } if (!near) continue;
        var s = 0; [1, 0].forEach(function (p) { D.forEach(function (d) { g[r][c] = p; var n = line(r, c, p, d); g[r][c] = -1; s += n >= 5 ? (p ? 100000 : 50000) : Math.pow(10, n - 1) * (p ? 1.1 : 1); }); s += capsAt(r, c, p).length * (p ? 300 : 200); }); s += Math.random();
        if (s > best) { best = s; pick = [r, c]; } }
      if (!pick) pick = [6, 6]; place(pick[0], pick[1]); }
    X.click = function (r, c) { if (!X.isBot(turn)) place(r, c); }; draw();
  } });

/* ---------- Go 9x9 (capture go) ---------- */
reg({ id: 'go', icon: '⚪', col: '#a16207', cat: 'strategy', en: 'Go 9×9', ar: 'جو', tags: 'go baduk weiqi جو بادوك',
  de: ['Surround stones to capture them.', 'حاوط الحجارة عشان تاخدها.'],
  tw: ['CAPTURE GO: the first player to capture 5 stones wins at once.', 'جو الأسر: أول واحد ياخد 5 حجارة يكسب على طول.'],
  ru: ['Place stones on the crossings. A group with no empty neighbour is captured. You cannot place a stone that would have no liberties (unless it captures). Both pass → more stones on the board wins.', 'حط حجارة على التقاطعات. أي مجموعة مالهاش خانة فاضية جنبها بتتاخد. مينفعش تحط حجر ملوش مكان يتنفس منه (إلا لو بياخد). لو الاتنين عدّوا → اللي حجارته أكتر على اللوحة يكسب.'],
  start: function (X) {
    var N = 9, g = [], turn = 0, cap = [0, 0], passes = 0, last = null; for (var r = 0; r < N; r++) g.push(Array(N).fill(-1));
    var D = [[0, 1], [1, 0], [0, -1], [-1, 0]], In = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N; };
    function group(G, r, c) { var p = G[r][c], seen = {}, st = [[r, c]], libs = {}, out = []; seen[r * N + c] = 1; while (st.length) { var q = st.pop(); out.push(q); D.forEach(function (d) { var rr = q[0] + d[0], cc = q[1] + d[1]; if (!In(rr, cc)) return; if (G[rr][cc] === -1) libs[rr * N + cc] = 1; else if (G[rr][cc] === p && !seen[rr * N + cc]) { seen[rr * N + cc] = 1; st.push([rr, cc]); } }); } return { s: out, l: Object.keys(libs).length }; }
    function tryPlace(r, c, p) { if (g[r][c] !== -1) return null; var G = g.map(function (x) { return x.slice(); }); G[r][c] = p; var took = 0;
      D.forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (In(rr, cc) && G[rr][cc] === (p ^ 1)) { var gr = group(G, rr, cc); if (!gr.l) { gr.s.forEach(function (q) { G[q[0]][q[1]] = -1; }); took += gr.s.length; } } });
      if (!group(G, r, c).l) return null; return { G: G, took: took }; }
    function count(p) { var s = 0; g.forEach(function (x) { x.forEach(function (v) { if (v === p) s++; }); }); return s; }
    function draw() { X.grid(N, N, function (r, c) { return { t: g[r][c] >= 0 ? X.pc(g[r][c]) : '<i style="position:absolute;inset:50% 0 auto;height:2px;background:#5b3a1a"></i><i style="position:absolute;inset:0 auto 0 50%;width:2px;background:#5b3a1a"></i>', c: 'wood' + (last && last[0] === r && last[1] === c ? ' last' : '') }; });
      X.btns([[T('Pass', 'عدّي'), function () { if (!X.isBot(turn)) pass(); }, '', X.isBot(turn)]]);
      if (!X.done) X.say(X.turnText(turn) + ' · ' + T('captured', 'أسر') + ' ' + cap[0] + ' : ' + cap[1] + ' / 5'); }
    function next() { turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 400); }
    function pass() { passes++; if (passes >= 2) { var a = count(0) + cap[0], b = count(1) + cap[1]; draw(); return X.end(a > b ? 0 : b > a ? 1 : -1, a + ' : ' + b); } last = null; next(); }
    function place(r, c) { var t = tryPlace(r, c, turn); if (!t) return; g = t.G; cap[turn] += t.took; passes = 0; last = [r, c]; if (cap[turn] >= 5) { draw(); return X.end(turn); } next(); }
    function bot() { var best = -1e9, pick = null; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var t = tryPlace(r, c, 1); if (!t) continue; var s = t.took * 100, mine = group(t.G, r, c).l; s += mine >= 2 ? mine * 3 : -60;
        D.forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (In(rr, cc) && t.G[rr][cc] === 0) { var l = group(t.G, rr, cc).l; if (l === 1) s += 40; else if (l === 2) s += 10; } if (In(rr, cc) && g[rr][cc] === 1 && group(g, rr, cc).l === 1) s += 50; });
        s += Math.random() * 4 - (Math.abs(r - 4) + Math.abs(c - 4)) * 0.4; if (s > best) { best = s; pick = [r, c]; } }
      if (pick) place(pick[0], pick[1]); else pass(); }
    X.click = function (r, c) { if (!X.isBot(turn)) place(r, c); }; draw();
  } });

/* ---------- Dots and Boxes (golden box) ---------- */
reg({ id: 'dots', icon: '🔲', col: '#7c3aed', cat: 'quick strategy', en: 'Dots and Boxes', ar: 'مربعات النقط', tags: 'dots boxes مربعات النقط نقط ومربعات',
  de: ['Draw lines, close boxes.', 'ارسم خطوط واقفل مربعات.'],
  tw: ['The golden box in the middle is worth 3 boxes.', 'المربع الدهبي اللي في النص بـ 3 مربعات.'],
  ru: ['Tap between two dots to draw a line. If you close the 4th side of a box it is yours and you play again. When all lines are drawn, most points wins.', 'دوس بين نقطتين عشان ترسم خط. لو قفلت الضلع الرابع لمربع يبقى بتاعك وتلعب تاني. لما كل الخطوط تترسم، اللي نقطه أكتر يكسب.'],
  start: function (X) {
    var n = 5, S = 2 * n + 1, line = {}, box = {}, turn = 0, pts = [0, 0], mid = Math.floor(n / 2);
    function isLine(r, c) { return (r + c) % 2 === 1; }
    function sides(r, c) { return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(function (q) { return line[q[0] + ',' + q[1]]; }).length; }
    function draw() { var sz = 'repeat(' + n + ',10px 1fr) 10px'; X.grid(S, S, function (r, c) { var k = r + ',' + c;
        if (r % 2 === 0 && c % 2 === 0) return { c: 'void', s: 'background:#fff;border-radius:50%;aspect-ratio:auto' };
        if (isLine(r, c)) return { c: '', s: 'aspect-ratio:auto;background:' + (line[k] != null ? (line[k] ? '#1e293b' : '#ef4444') : '#2a1f55') };
        var gold = (r - 1) / 2 === mid && (c - 1) / 2 === mid; return { t: box[k] != null ? X.pc(box[k], 'sm') : gold ? '⭐' : '', c: '', s: 'background:' + (gold ? '#fde68a' : '#3b2f70') }; }, { cols: sz, rows: sz, cls: 'dots' });
      $('board').style.gap = '0'; if (!X.done) X.say(X.turnText(turn) + ' · ' + pts[0] + ' : ' + pts[1]); }
    function allLines() { var o = []; for (var r = 0; r < S; r++) for (var c = 0; c < S; c++) if (isLine(r, c) && line[r + ',' + c] == null) o.push([r, c]); return o; }
    function draws(r, c) { var o = []; (r % 2 === 0 ? [[r - 1, c], [r + 1, c]] : [[r, c - 1], [r, c + 1]]).forEach(function (b) { if (b[0] > 0 && b[0] < S && b[1] > 0 && b[1] < S) o.push(b); }); return o; }
    function play(r, c) { var k = r + ',' + c; if (!isLine(r, c) || line[k] != null) return; line[k] = turn; var got = 0;
      draws(r, c).forEach(function (b) { if (sides(b[0], b[1]) === 4) { box[b[0] + ',' + b[1]] = turn; got++; pts[turn] += ((b[0] - 1) / 2 === mid && (b[1] - 1) / 2 === mid) ? 3 : 1; } });
      if (!allLines().length) { draw(); return X.end(pts[0] > pts[1] ? 0 : pts[1] > pts[0] ? 1 : -1, pts[0] + ' : ' + pts[1]); }
      if (!got) turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 380); }
    function bot() { var L = allLines(), take = L.find(function (l) { return draws(l[0], l[1]).some(function (b) { return sides(b[0], b[1]) === 3; }); });
      if (!take) { var safe = L.filter(function (l) { return !draws(l[0], l[1]).some(function (b) { return sides(b[0], b[1]) === 2; }); }); take = X.pick(safe.length ? safe : L); }
      play(take[0], take[1]); }
    X.click = function (r, c) { if (!X.isBot(turn)) play(r, c); }; draw();
  } });
