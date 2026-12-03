/* DINOSPEAR BOARD GAMES — part 4: GIANT CHESS V01
   Idea from the TikTok collection "cloud" (massive-board chess video), built as our own variant:
   - 16×16 or 20×20 board, pawns run far on their first move.
   - Big pieces take more than one square: Big Rook (2 wide), Big Bishop (2 on a diagonal), Wall (3 wide), Car (2 long).
   - Fragment rule: hitting ONE square of a big piece only breaks that square — the rest of the piece keeps playing.
   - Big pieces can't pass through anything: a slide stops at the first piece it touches.
   - No check: eat the king to win. */
reg({ id: 'giant', icon: '🏰', col: '#7c3aed', cat: 'strategy', en: 'Giant Chess', ar: 'الشطرنج العملاق', tags: 'giant massive big chess شطرنج عملاق كبير ضخم 20 سور عربيه',
  de: ['A huge board with pieces bigger than one square.', 'لوحة ضخمة وقطع أكبر من مربع.'],
  tw: ['Big pieces break one square at a time — hit the corner of the Wall and only that corner falls.', 'القطع الكبيرة بتتكسر حتة حتة — اضرب طرف السور يقع الطرف ده بس.'],
  ru: ['Pawn: first move up to 4 squares (7 on the 20 board), then up to 2 forward; eats one square diagonally; reaching the end makes a queen. Big Rook (2 wide) slides straight. Big Bishop (2 on a diagonal) slides diagonally. Wall (3 wide) moves up to 2 squares any way. Car (2 long) drives any distance forward/back, or 1 square sideways. Knight, Queen and King move like chess. A piece can\'t pass through others — a slide stops at the first piece it touches. Landing on part of a big piece breaks only the squares you land on. No check: eat the king to win.',
       'العسكري: أول نقلة لحد 4 مربعات (7 في لوحة الـ20)، بعد كده لحد 2 لقدّام، وبياكل مربع بالوِرب، ولو وصل للآخر يبقى وزير. الطابية الكبيرة (عرضها 2) بتمشي مستقيم. الفيل الكبير (2 بالوِرب) بيمشي بالوِرب. السور (عرضه 3) بيتحرك لحد مربعين في أي اتجاه. العربية (طولها 2) بتسوق أي مسافة لقدّام وورا، أو مربع واحد للجنب. الحصان والوزير والملك زي الشطرنج. محدّش بيعدّي من فوق حد — الحركة بتقف عند أول قطعة تلمسها. لو نزلت على حتة من قطعة كبيرة بتكسر المربعات اللي نزلت عليها بس. مفيش كش: كُل الملك تكسب.'],
  start: function (X) {
    var N = X.giantN || 16, F1 = N === 20 ? 7 : 4;
    var GL = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟', w: '🧱', c: '🏎️' };
    var VAL = { p: 1, n: 3, b: 2, r: 3, w: 1.5, c: 2, q: 9, k: 1000 };
    var D8 = [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
    var P = [], uid = 0, turn = 0, sel = null, selCell = null, last = null;
    // ---- setup (row 0 = own back row, mirrored for the top player) ----
    function put(p, t, cells) { P.push({ id: uid++, p: p, t: t, cells: cells.map(function (x) { return [p ? x[0] : N - 1 - x[0], x[1]]; }) }); }
    var o = N === 20 ? 2 : 0;
    [0, 1].forEach(function (p) {
      put(p, 'r', [[0, o], [0, o + 1]]); put(p, 'r', [[0, o + 14], [0, o + 15]]);
      put(p, 'c', [[0, o + 2], [1, o + 2]]); put(p, 'c', [[0, o + 13], [1, o + 13]]);
      put(p, 'n', [[0, o + 3]]); put(p, 'n', [[0, o + 12]]);
      put(p, 'b', [[0, o + 4], [1, o + 5]]); put(p, 'b', [[0, o + 11], [1, o + 10]]);
      put(p, 'w', [[1, o + 6], [1, o + 7], [1, o + 8]]);
      put(p, 'q', [[0, o + 7]]); put(p, 'k', [[0, o + 8]]);
      if (o) { put(p, 'n', [[0, 0]]); put(p, 'n', [[0, 19]]); put(p, 'n', [[0, 1]]); put(p, 'n', [[0, 18]]); }
      for (var c = 0; c < N; c++) put(p, 'p', [[2, c]]);
      P.filter(function (q) { return q.p === p && q.t === 'p'; }).forEach(function (q) { q.fresh = true; });
    });
    // ---- helpers ----
    function occ(S) { var m = {}; S.forEach(function (q) { q.cells.forEach(function (x) { m[x[0] * N + x[1]] = q; }); }); return m; }
    function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
    function clone(S) { return S.map(function (q) { return { id: q.id, p: q.p, t: q.t, fresh: q.fresh, cells: q.cells.map(function (x) { return x.slice(); }) }; }); }
    // check footprint of q moved by (dr,dc): 'out' | 'own' | 'hit' | 'free'
    function look(M, q, dr, dc) { var hit = false;
      for (var i = 0; i < q.cells.length; i++) { var r = q.cells[i][0] + dr, c = q.cells[i][1] + dc; if (!inB(r, c)) return 'out'; var z = M[r * N + c]; if (z && z !== q) { if (z.p === q.p) return 'own'; hit = true; } }
      return hit ? 'hit' : 'free'; }
    function gen(S, M, q) { var out = [], f = q.p ? 1 : -1;
      function ray(dr, dc, lim) { for (var k = 1; k <= lim; k++) { var s = look(M, q, dr * k, dc * k); if (s === 'out' || s === 'own') return; out.push([dr * k, dc * k]); if (s === 'hit') return; } }
      if (q.t === 'p') { var lim = q.fresh ? F1 : 2; for (var k = 1; k <= lim; k++) { if (look(M, q, f * k, 0) !== 'free') break; out.push([f * k, 0]); } [-1, 1].forEach(function (d) { if (look(M, q, f, d) === 'hit') out.push([f, d]); }); }
      else if (q.t === 'n') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) { var s = look(M, q, d[0], d[1]); if (s === 'free' || s === 'hit') out.push(d); });
      else if (q.t === 'k') D8.forEach(function (d) { ray(d[0], d[1], 1); });
      else if (q.t === 'q') D8.forEach(function (d) { ray(d[0], d[1], N); });
      else if (q.t === 'r') D8.slice(4).forEach(function (d) { ray(d[0], d[1], N); });
      else if (q.t === 'b') D8.slice(0, 4).forEach(function (d) { ray(d[0], d[1], N); });
      else if (q.t === 'w') D8.forEach(function (d) { ray(d[0], d[1], 2); });
      else if (q.t === 'c') { ray(1, 0, N); ray(-1, 0, N); ray(0, 1, 1); ray(0, -1, 1); }
      return out; }
    function allMoves(S, p) { var M = occ(S), m = []; S.forEach(function (q) { if (q.p === p) gen(S, M, q).forEach(function (d) { m.push([q.id, d[0], d[1]]); }); }); return m; }
    // apply: returns { S, gain (material taken), king (true if a king fell) }
    function apply(S0, mv) { var S = clone(S0), q = S.find(function (x) { return x.id === mv[0]; }), gain = 0, king = false;
      q.cells.forEach(function (x) { x[0] += mv[1]; x[1] += mv[2]; }); q.fresh = false;
      var mine = {}; q.cells.forEach(function (x) { mine[x[0] * N + x[1]] = 1; });
      S.forEach(function (e) { if (e.p === q.p) return; var keep = e.cells.filter(function (x) { return !mine[x[0] * N + x[1]]; }); gain += (e.cells.length - keep.length) * VAL[e.t]; e.cells = keep; if (!keep.length && e.t === 'k') king = true; });
      S = S.filter(function (e) { return e.cells.length; });
      if (q.t === 'p' && q.cells[0][0] === (q.p ? N - 1 : 0)) q.t = 'q';
      return { S: S, gain: gain, king: king }; }
    function score(S, p) { var s = 0; S.forEach(function (q) { var v = q.cells.length * VAL[q.t]; if (q.t === 'p') v += (q.p ? q.cells[0][0] : N - 1 - q.cells[0][0]) * 0.03; s += q.p === p ? v : -v; }); return s; }
    function bot() {
      var me = turn, best = -1e9, pick = null;
      allMoves(P, me).forEach(function (mv) { var a = apply(P, mv); if (a.king) { best = 1e9; pick = mv; return; }
        var threat = 0; allMoves(a.S, me ^ 1).forEach(function (rv) { var b = apply(a.S, rv); var g = b.king ? 5000 : b.gain; if (g > threat) threat = g; });
        var s = score(a.S, me) - threat * 0.9 + Math.random() * 0.25; if (s > best) { best = s; pick = mv; } });
      if (pick) doMove(pick); else X.end(me ^ 1, T('No moves left.', 'مفيش نقلات.'));
    }
    function doMove(mv) { var q = P.find(function (x) { return x.id === mv[0]; }), from = q.cells.map(function (x) { return x.slice(); });
      var a = apply(P, mv); P = a.S; sel = null; selCell = null;
      var nq = P.find(function (x) { return x.id === mv[0]; }); last = from.concat(nq ? nq.cells : []);
      if (a.king) { draw(); return X.end(turn, T('The king fell!', 'الملك وقع!')); }
      turn ^= 1;
      if (!allMoves(P, turn).length) { draw(); return X.end(turn ^ 1, T('No moves left.', 'مفيش نقلات.')); }
      draw(); if (X.isBot(turn)) X.later(bot, 300); }
    function draw() {
      var M = occ(P), tg = {}, selQ = sel != null ? P.find(function (x) { return x.id === sel; }) : null;
      if (selQ) gen(P, M, selQ).forEach(function (d) { tg[(selCell[0] + d[0]) * N + selCell[1] + d[1]] = 1; });
      var lastM = {}; (last || []).forEach(function (x) { lastM[x[0] * N + x[1]] = 1; });
      X.grid(N, N, function (r, c) { var q = M[r * N + c], k = r * N + c, t = '', cl = (r + c) % 2 ? 'dk' : 'lt';
        if (q) { var big = q.cells.length > 1, bs = '';
          if (big) { var same = function (rr, cc) { return inB(rr, cc) && M[rr * N + cc] === q; }, G = 'var(--gold)';
            bs = ' style="box-shadow:' + [same(r - 1, c) ? '' : 'inset 0 3px 0 ' + G, same(r + 1, c) ? '' : 'inset 0 -3px 0 ' + G, same(r, c - 1) ? '' : 'inset 3px 0 0 ' + G, same(r, c + 1) ? '' : 'inset -3px 0 0 ' + G].filter(Boolean).join(',') + '"'; }
          t = '<span class="gp ' + (q.p ? 'b' : 'w') + (big ? ' big' : '') + (q === selQ ? ' on' : '') + '"' + bs + '>' + GL[q.t] + '</span>'; }
        if (tg[k]) cl += ' tg'; if (lastM[k]) cl += ' last';
        return { t: t, c: cl }; }, { cls: 'giant' + (N === 20 ? ' g20' : '') });
      if (!X.done) X.say(X.turnText(turn, (turn ? T('dark', 'الغامق') : T('light', 'الفاتح')) + ' · ' + N + '×' + N));
      if (X.mode !== 'net') X.btns([[N === 16 ? '▣ 20×20' : '▣ 16×16', function () { X.giantN = N === 16 ? 20 : 16; startGame(X.g); }]]);
    }
    X.click = function (r, c) { if (X.isBot(turn)) return; var M = occ(P), q = M[r * N + c];
      if (q && q.p === turn) { sel = q.id; selCell = [r, c]; return draw(); }
      if (sel == null) return; var selQ = P.find(function (x) { return x.id === sel; }), d = [r - selCell[0], c - selCell[1]];
      if (gen(P, M, selQ).some(function (m) { return m[0] === d[0] && m[1] === d[1]; })) doMove([sel, d[0], d[1]]); };
    if (!document.getElementById('giantCss')) { var st = document.createElement('style'); st.id = 'giantCss';
      st.textContent = '#board.giant{gap:1px;max-width:min(96vw,760px);margin:0 auto;padding:0}#board.giant .cell{font-size:clamp(9px,2.6vw,22px)}#board.g20 .cell{font-size:clamp(8px,2.1vw,19px)}' +
        '.gp{display:flex;align-items:center;justify-content:center;width:100%;height:100%;line-height:1}.gp.w{background:rgba(255,255,255,.55);color:#7f1d1d}.gp.b{background:rgba(15,23,42,.6);color:#f8fafc}' +
        '.gp.big.w{background:rgba(254,226,226,.8)}.gp.big.b{background:rgba(30,41,59,.85)}.gp.on{outline:3px solid #38bdf8;outline-offset:-3px}';
      document.head.appendChild(st); }
    draw();
    if (X.isBot(turn)) X.later(bot, 300);
  } });
