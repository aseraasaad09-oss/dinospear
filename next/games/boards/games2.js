/* DINOSPEAR BOARD GAMES V01 — part 2: Mancala, Snakes & Ladders, Ludo, Tawla (backgammon), Mill, Hex, Battleship, Memory */
function diceHtml(d, used) { return '<span class="dice">' + d.map(function (v, i) { return '<span class="die' + (used && used[i] ? ' used' : '') + '">' + v + '</span>'; }).join('') + '</span>'; }

/* ---------- Mancala / Kalah ---------- */
reg({ id: 'kalah', icon: '🥜', col: '#b45309', cat: 'strategy egypt', en: 'Mancala', ar: 'المنقلة', tags: 'mancala kalah oware منقله المنقلة مانكالا حفر',
  de: ['Sow seeds, fill your store.', 'وزّع البذور واملا مخزنك.'],
  tw: ['Reversed ending: whoever empties their side first takes ALL the seeds left on the other side.', 'نهاية بالعكس: اللي يفضّي ناحيته الأول ياخد كل البذور اللي فاضلة في ناحية التاني.'],
  ru: ['Pick one of your holes (bottom row) — its seeds are sown one by one to the right, into your store, then the other side. Last seed in your store = play again. Last seed in an empty hole of yours = take it plus the seeds in front of it. Most seeds wins.', 'اختار حفرة من حفرك (الصف اللي تحت) — بذورها بتتوزع واحدة واحدة لليمين، في مخزنك، وبعدين ناحية التاني. آخر بذرة في مخزنك = العب تاني. آخر بذرة في حفرة فاضية ليك = خدها هي واللي قدامها. اللي معاه بذور أكتر يكسب.'],
  start: function (X) {
    var p = [], turn = 0; for (var i = 0; i < 14; i++) p.push(i === 6 || i === 13 ? 0 : 4);
    function own(i, t) { return t ? i >= 7 && i <= 12 : i >= 0 && i <= 5; }
    function sow(P, i, t) { var s = P[i]; P[i] = 0; var k = i; while (s) { k = (k + 1) % 14; if (k === (t ? 6 : 13)) continue; P[k]++; s--; }
      if (own(k, t) && P[k] === 1 && P[12 - k] > 0) { P[t ? 13 : 6] += P[12 - k] + 1; P[k] = 0; P[12 - k] = 0; } return k === (t ? 13 : 6); }
    function empty(P, t) { for (var i = t ? 7 : 0; i <= (t ? 12 : 5); i++) if (P[i]) return false; return true; }
    function finish() { for (var t = 0; t < 2; t++) if (empty(p, t)) { var rest = 0; for (var i = t ? 0 : 7; i <= (t ? 5 : 12); i++) { rest += p[i]; p[i] = 0; } p[t ? 13 : 6] += rest; return true; } return false; }
    function draw() { var h = '<div class="kal">'; h += '<div class="pit store" data-i="13">' + p[13] + '</div>';
      for (var i = 12; i >= 7; i--) h += '<div class="pit' + (turn === 1 && !X.isBot(1) && p[i] ? ' hl' : '') + '" data-i="' + i + '">' + p[i] + '</div>';
      h += '<div class="pit store" data-i="6">' + p[6] + '</div>';
      for (i = 0; i <= 5; i++) h += '<div class="pit' + (turn === 0 && p[i] ? ' hl' : '') + '" data-i="' + i + '">' + p[i] + '</div>';
      var b = X.custom(h + '</div>'); b.querySelectorAll('.pit').forEach(function (e) { e.onclick = function () { tap(+e.dataset.i); }; });
      if (!X.done) X.say(X.turnText(turn) + ' · ' + T('store', 'المخزن') + ' ' + p[6] + ' : ' + p[13]); }
    function play(i) { if (!own(i, turn) || !p[i]) return; var again = sow(p, i, turn);
      if (finish()) { draw(); return X.end(p[6] > p[13] ? 0 : p[13] > p[6] ? 1 : -1, p[6] + ' : ' + p[13]); }
      if (!again) turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 600); }
    function tap(i) { if (!X.done && !X.isBot(turn)) play(i); }
    function bot() { var best = -1e9, pick = 7; for (var i = 7; i <= 12; i++) { if (!p[i]) continue; var P = p.slice(), again = sow(P, i, 1), s = P[13] - P[6] + (again ? 3 : 0) + Math.random(); if (s > best) { best = s; pick = i; } } play(pick); }
    draw();
  } });

/* ---------- Snakes and Ladders ---------- */
reg({ id: 'snakes', icon: '🐍', col: '#65a30d', cat: 'dice quick egypt', en: 'Snakes and Ladders', ar: 'السلم والتعبان', tags: 'snakes ladders سلم وتعبان السلم والتعبان سلالم',
  de: ['Roll, climb ladders, dodge snakes.', 'ارمي الزهر، اطلع السلالم وابعد عن التعابين.'],
  tw: ['A 6 lets you roll again — but three 6s in a row send you back to the start.', 'الـ 6 بتخليك ترمي تاني — بس تلات 6 ورا بعض بيرجعوك للبداية.'],
  ru: ['Roll the dice and move. Ladder bottom → climb up. Snake head → slide down. You need the exact number to land on 100; extra steps bounce you back.', 'ارمي الزهر واتحرك. أول السلم → اطلع. راس التعبان → انزل. لازم الرقم بالظبط عشان توصل 100؛ الزيادة بترجّعك لورا.'],
  start: function (X) {
    var J = { 3: 22, 8: 30, 28: 84, 21: 42, 50: 67, 71: 92, 80: 99, 17: 4, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 79 }, pos = [0, 0], turn = 0, sixes = 0, rolled = null;
    function cellNum(r, c) { var row = 9 - r; return row * 10 + (row % 2 ? 10 - c : c + 1); }
    function draw() { X.grid(10, 10, function (r, c) { var n = cellNum(r, c), j = J[n], here = pos.map(function (v, i) { return v === n ? X.pc(i, 'sm') : ''; }).join('');
        return { t: '<span class="num">' + n + '</span>' + (j ? '<span class="mark">' + (j > n ? '🪜' : '🐍') + j + '</span>' : '') + here, c: (r + c) % 2 ? 'lt' : 'wood', s: j ? (j > n ? 'background:#bbf7d0' : 'background:#fecaca') : '' }; });
      X.btns([[T('🎲 Roll', '🎲 ارمي'), function () { if (!X.isBot(turn)) roll(); }, 'go', X.isBot(turn) || X.done]]);
      if (!X.done) X.say(X.turnText(turn) + (rolled ? ' · ' + diceHtml([rolled]) : '') + ' · ' + pos[0] + ' / ' + pos[1]); }
    function roll() { var d = X.die(); rolled = d; if (d === 6) sixes++; else sixes = 0;
      if (sixes === 3) { pos[turn] = 0; sixes = 0; turn ^= 1; draw(); if (X.isBot(turn)) X.later(roll, 700); return; }
      var t = pos[turn] + d; if (t > 100) t = 200 - t; if (J[t]) t = J[t]; pos[turn] = t;
      if (t === 100) { draw(); return X.end(turn); }
      if (d !== 6) { turn ^= 1; sixes = 0; } draw(); if (X.isBot(turn)) X.later(roll, 700); }
    draw();
  } });

/* ---------- Ludo ---------- */
reg({ id: 'ludo', icon: '🎯', col: '#dc2626', cat: 'dice egypt', en: 'Ludo', ar: 'لودو', tags: 'ludo لودو ليدو parchis',
  de: ['Race your pieces round the board.', 'سابق بقطعك حوالين اللوحة.'],
  tw: ['A 1 also lets a piece leave home (not just a 6), and ★ squares are safe.', 'رقم 1 كمان بيطلّع القطعة من البيت (مش الـ 6 بس)، وخانات ★ أمان.'],
  ru: ['Each player has 3 pieces. Roll 6 or 1 to bring a piece out. Go once round the 28-square track and then into the middle (exact roll). Landing on an enemy piece sends it home, unless it stands on ★. A 6 gives another roll. All 3 home wins.', 'كل لاعب معاه 3 قطع. ارمي 6 أو 1 عشان تطلّع قطعة. لف لفة كاملة حوالين الـ 28 خانة وبعدين ادخل النص (بالرقم بالظبط). لو وقفت على قطعة العدو ترجعها البيت، إلا لو واقفة على ★. الـ 6 بتديك رمية تاني. اللي يدخّل الـ 3 يكسب.'],
  start: function (X) {
    var L = 28, P = 3, tk = [[-1, -1, -1], [-1, -1, -1]], turn = 0, d = null, SAFE = { 0: 1, 7: 1, 14: 1, 21: 1 }, START = [0, 14];
    var path = []; for (var c = 0; c < 8; c++) path.push([7, c]); for (var r = 6; r >= 0; r--) path.push([r, 7]); for (c = 6; c >= 0; c--) path.push([0, c]); for (r = 1; r <= 6; r++) path.push([r, 0]);
    path = path.slice(0, 28); var at = {}; path.forEach(function (q, i) { at[q[0] + ',' + q[1]] = i; });
    function abs(p, s) { return (START[p] + s) % L; }
    function legal(p, i) { var s = tk[p][i]; if (s === L + 1) return false; if (s < 0) return d === 6 || d === 1; return s + d <= L + 1; }
    function draw() { var mv = d && !X.isBot(turn) ? [0, 1, 2].filter(function (i) { return legal(turn, i); }) : [];
      X.grid(8, 8, function (r, c) { var k = r + ',' + c, i = at[k];
        if (i == null) { if (r === 3 && c === 3) return { t: '🏠' + tk[0].filter(function (s) { return s < 0; }).length, c: '', s: 'background:#fecaca;font-size:16px' }; if (r === 3 && c === 4) return { t: '🏠' + tk[1].filter(function (s) { return s < 0; }).length, c: '', s: 'background:#cbd5e1;font-size:16px' };
          if (r === 4 && (c === 3 || c === 4)) { var p = c - 3; return { t: '🏁' + tk[p].filter(function (s) { return s === L + 1; }).length, s: 'background:' + (p ? '#cbd5e1' : '#fecaca') + ';font-size:16px' }; } return { c: 'void' }; }
        var h = ''; for (var p = 0; p < 2; p++) tk[p].forEach(function (s, j) { if (s >= 0 && s <= L && abs(p, s) === i) h += X.pc(p, 'sm' + (p === turn && mv.indexOf(j) >= 0 ? ' k' : '')); });
        return { t: (SAFE[i] ? '<span class="mark">★</span>' : '') + h, c: i === START[0] ? '' : 'lt', s: i === START[0] ? 'background:#fca5a5' : i === START[1] ? 'background:#94a3b8' : '' }; }, { cls: 'ludo' });
      var btn = [[T('🎲 Roll', '🎲 ارمي'), function () { if (!X.isBot(turn) && !d) roll(); }, 'go', X.isBot(turn) || !!d]];
      if (mv.length && tk[turn].some(function (s, j) { return s < 0 && mv.indexOf(j) >= 0; })) btn.push([T('Bring a piece out', 'طلّع قطعة'), function () { var j = tk[turn].findIndex(function (s, j) { return s < 0 && legal(turn, j); }); if (j >= 0) move(j); }]);
      X.btns(btn); if (!X.done) X.say(X.turnText(turn) + (d ? ' · ' + diceHtml([d]) : '') + (mv.length ? ' · ' + T('tap a glowing piece', 'دوس على قطعة منوّرة') : '')); }
    function roll() { d = X.die(); var any = [0, 1, 2].some(function (i) { return legal(turn, i); }); draw(); if (!any) { X.later(function () { pass(d === 6); }, 800); return; } if (X.isBot(turn)) X.later(bot, 600); else { var m = [0, 1, 2].filter(function (i) { return legal(turn, i); }); if (m.length === 1) X.later(function () { move(m[0]); }, 350); } }
    function pass(again) { d = null; if (!again) turn ^= 1; draw(); if (X.isBot(turn)) X.later(roll, 600); }
    function move(i) { if (!legal(turn, i)) return; var six = d === 6, s = tk[turn][i]; tk[turn][i] = s < 0 ? 0 : s + d;
      var ns = tk[turn][i]; if (ns <= L - 1) { var a = abs(turn, ns); if (!SAFE[a]) tk[turn ^ 1].forEach(function (o, j) { if (o >= 0 && o < L && abs(turn ^ 1, o) === a) tk[turn ^ 1][j] = -1; }); }
      if (tk[turn].every(function (s) { return s === L + 1; })) { d = null; draw(); return X.end(turn); } pass(six); }
    function bot() { var m = [0, 1, 2].filter(function (i) { return legal(1, i); }), best = -1e9, pick = m[0];
      m.forEach(function (i) { var s = tk[1][i], ns = s < 0 ? 0 : s + d, sc = Math.random(); if (s < 0) sc += 30; if (ns === L + 1) sc += 50; if (ns < L) { var a = abs(1, ns); if (!SAFE[a] && tk[0].some(function (o) { return o >= 0 && o < L && abs(0, o) === a; })) sc += 80; if (SAFE[a]) sc += 10; } sc += ns; if (sc > best) { best = sc; pick = i; } }); move(pick); }
    X.click = function (r, c) { if (X.isBot(turn) || !d) return; var i = at[r + ',' + c]; if (i == null) return; var j = tk[turn].findIndex(function (s, j) { return s >= 0 && s <= L && abs(turn, s) === i && legal(turn, j); }); if (j >= 0) move(j); };
    draw();
  } });

/* ---------- Tawla / Backgammon ---------- */
reg({ id: 'tawla', icon: '🎲', col: '#7c2d12', cat: 'dice strategy egypt', en: 'Tawla (Backgammon)', ar: 'طاولة', tags: 'backgammon tawla tavla طاوله طاولة زهر 31 محبوسه',
  de: ['The Egyptian café classic.', 'الكلاسيك بتاع القهوة المصري.'],
  tw: ['You may skip a die you don\'t like, and a 6-6 gives you a bonus roll.', 'تقدر تسيب زهرة مش عاجباك، والدُّش 6-6 بيديك رمية زيادة.'],
  ru: ['You are red and move from the top-right, along the top, then along the bottom to the bottom-right (points 24 → 1). Tap a point with your pieces, then tap where to go. A single enemy piece can be hit and sent to the bar. When all 15 are in your home (the 6 points at the bottom-right) you can bear them off. First to bear off all wins.', 'إنت الأحمر وبتبدأ من فوق يمين، تمشي على الصف اللي فوق وبعدين اللي تحت لحد تحت يمين (الخانات 24 → 1). دوس على خانة فيها قطعك، وبعدين على المكان اللي رايحله. القطعة الوحيدة بتاعة العدو ممكن تضربها وتطلع على البار. لما الـ 15 يبقوا في بيتك (آخر 6 خانات تحت يمين) تقدر تشيلهم. أول واحد يشيل الكل يكسب.'],
  start: function (X) {
    var b = Array(24).fill(0), bar = [0, 0], off = [0, 0], turn = 0, dice = [], sel = null;
    b[23] = 2; b[12] = 5; b[7] = 3; b[5] = 5; b[0] = -2; b[11] = -5; b[16] = -3; b[18] = -5;
    function own(i, p) { return p ? b[i] < 0 : b[i] > 0; }
    function cnt(i) { return Math.abs(b[i]); }
    function home(p) { if (bar[p]) return false; for (var i = 0; i < 24; i++) if (own(i, p) && (p ? i < 18 : i > 5)) return false; return true; }
    function dest(p, from, d) { // returns target index, 'off' or null
      var t = from === 'bar' ? (p ? d - 1 : 24 - d) : (p ? from + d : from - d);
      if (t < 0 || t > 23) { if (from === 'bar' || !home(p)) return null; var exact = p ? from + d === 24 : from - d === -1; if (exact) return 'off';
        for (var i = 0; i < 24; i++) if (own(i, p) && (p ? i < from : i > from)) return null; return 'off'; }
      if (p ? b[t] > 1 : b[t] < -1) return null; return t; }
    function opts(p, from) { if (bar[p] && from !== 'bar') return []; var o = []; dice.forEach(function (d, k) { var t = dest(p, from, d); if (t != null && !o.some(function (x) { return x.t === t; })) o.push({ t: t, k: k }); }); return o; }
    function anyMove(p) { if (bar[p]) return opts(p, 'bar').length > 0; for (var i = 0; i < 24; i++) if (own(i, p) && opts(p, i).length) return true; return false; }
    function apply(p, from, o) { var s = p ? -1 : 1; if (from === 'bar') bar[p]--; else b[from] -= s;
      if (o.t === 'off') off[p]++; else { if (b[o.t] === -s) { b[o.t] = 0; bar[p ^ 1]++; } b[o.t] += s; } dice.splice(o.k, 1); }
    function stack(i, top) { var n = cnt(i), p = b[i] < 0 ? 1 : 0, h = ''; for (var k = 0; k < Math.min(n, 5); k++) h += X.pc(p); if (n > 5) h += '<b>' + n + '</b>'; return h; }
    function draw() { var tg = sel != null ? opts(turn, sel) : [];
      var h = '<div class="tw2">', top = [], bot = []; for (var i = 12; i <= 23; i++) top.push(i); for (i = 11; i >= 0; i--) bot.push(i);
      function cell(i, isTop) { return '<div class="pt' + (isTop ? '' : ' bot') + (sel === i ? ' hl' : '') + (tg.some(function (o) { return o.t === i; }) ? ' tg' : '') + '" data-i="' + i + '">' + stack(i) + '<small style="opacity:.55">' + (i + 1) + '</small></div>'; }
      top.forEach(function (i, k) { if (k === 6) h += '<div class="pt bar" data-i="bar">' + T('BAR', 'البار') + '<br>' + (bar[1] ? X.pc(1) + bar[1] : '') + '</div>'; h += cell(i, true); });
      bot.forEach(function (i, k) { if (k === 6) h += '<div class="pt bar bot' + (sel === 'bar' ? ' hl' : '') + '" data-i="bar">' + (bar[0] ? X.pc(0) + bar[0] : '') + '</div>'; h += cell(i, false); });
      var B = X.custom(h + '</div>'); B.querySelectorAll('.pt').forEach(function (e) { e.onclick = function () { tap(e.dataset.i === 'bar' ? 'bar' : +e.dataset.i); }; });
      var canOff = tg.some(function (o) { return o.t === 'off'; });
      X.btns(X.isBot(turn) ? [] : !dice.length ? [[T('🎲 Roll', '🎲 ارمي'), roll, 'go']] : [canOff ? [T('⬆ Bear off', '⬆ شيل القطعة'), function () { var o = tg.find(function (o) { return o.t === 'off'; }); move(sel, o); }, 'go'] : null, [T('Skip rest of dice', 'سيب باقي الزهر'), endTurn]]);
      if (!X.done) X.say(X.turnText(turn) + (dice.length ? ' · ' + diceHtml(dice) : '') + ' · ' + T('off', 'اتشالوا') + ' ' + off[0] + ' : ' + off[1]); }
    function roll() { var a = X.die(), c = X.die(); dice = a === c ? [a, a, a, a] : [a, c]; turn6 = a === 6 && c === 6; sel = bar[turn] ? 'bar' : null; if (!anyMove(turn)) { draw(); X.later(endTurn, 900); return; } draw(); if (X.isBot(turn)) X.later(bot, 600); }
    var turn6 = false;
    function endTurn() { dice = []; sel = null; if (!turn6) turn ^= 1; turn6 = false; draw(); if (X.isBot(turn)) X.later(roll, 600); }
    function move(from, o) { apply(turn, from, o); sel = bar[turn] ? 'bar' : null; if (off[turn] === 15) { draw(); return X.end(turn); } if (!dice.length || !anyMove(turn)) { draw(); return X.later(endTurn, X.isBot(turn) ? 500 : 700); } draw(); if (X.isBot(turn)) X.later(bot, 500); }
    function tap(i) { if (X.done || X.isBot(turn) || !dice.length) return;
      if (sel != null) { var o = opts(turn, sel).find(function (o) { return o.t === i; }); if (o) return move(sel, o); }
      if (i === 'bar' ? bar[turn] : (own(i, turn) && !bar[turn])) { sel = i; draw(); } }
    function bot() { var best = -1e9, pick = null, from = bar[1] ? ['bar'] : []; if (!bar[1]) for (var i = 0; i < 24; i++) if (own(i, 1)) from.push(i);
      from.forEach(function (f) { opts(1, f).forEach(function (o) { var s = Math.random() * 2; if (o.t === 'off') s += 40; else { if (b[o.t] === 1) s += 25; if (b[o.t] === -1) s += 15; if (b[o.t] === 0) s -= 6; s += o.t * 0.3; } if (f !== 'bar' && b[f] === -2) s -= 8; if (s > best) { best = s; pick = [f, o]; } }); });
      if (pick) move(pick[0], pick[1]); else endTurn(); }
    draw();
  } });

/* ---------- Nine Men's Morris (7 men) ---------- */
reg({ id: 'mill', icon: '⬜', col: '#0f766e', cat: 'strategy', en: 'Mill (Morris)', ar: 'الطاب والمربعات', tags: 'mill morris nine mens morris الطاب مربعات تسعه ميل',
  de: ['Make lines of 3 to take pieces.', 'اعمل 3 على خط عشان تشيل قطع.'],
  tw: ['Only 7 pieces each (not 9), and you may take a piece even out of a mill.', '7 قطع بس لكل واحد (مش 9)، وتقدر تشيل أي قطعة حتى لو جوه خط.'],
  ru: ['First place your 7 pieces on the dots. Then move a piece along a line to a free dot next to it. Every time you make 3 in a line (a mill), tap an enemy piece to remove it. With only 3 pieces left you can fly anywhere. Less than 3 pieces or no move = you lose.', 'الأول حط الـ 7 قطع على النقط. بعدين حرّك قطعة على الخط لنقطة فاضية جنبها. كل ما تعمل 3 على خط واحد (ميل) دوس على قطعة للعدو تشيلها. لما يفضل معاك 3 بس تقدر تطير لأي مكان. أقل من 3 أو مفيش حركة = خسرت.'],
  start: function (X) {
    var RC = [[0, 0], [0, 3], [0, 6], [3, 6], [6, 6], [6, 3], [6, 0], [3, 0], [1, 1], [1, 3], [1, 5], [3, 5], [5, 5], [5, 3], [5, 1], [3, 1], [2, 2], [2, 3], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [3, 2]];
    var ADJ = RC.map(function (_, i) { var k = Math.floor(i / 8), j = i % 8, a = [k * 8 + (j + 1) % 8, k * 8 + (j + 7) % 8]; if (j % 2) { if (k > 0) a.push(i - 8); if (k < 2) a.push(i + 8); } return a; });
    var MILLS = []; for (var k = 0; k < 3; k++) for (var j = 0; j < 8; j += 2) MILLS.push([k * 8 + j, k * 8 + j + 1, k * 8 + (j + 2) % 8]); for (j = 1; j < 8; j += 2) MILLS.push([j, 8 + j, 16 + j]);
    var at = {}; RC.forEach(function (q, i) { at[q[0] + ',' + q[1]] = i; });
    var LINE = {}; for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) { if (at[r + ',' + c] != null) continue; MILLS.forEach(function (m) { var a = RC[m[0]], b = RC[m[2]]; if (a[0] === b[0] && a[0] === r && c > Math.min(a[1], b[1]) && c < Math.max(a[1], b[1])) LINE[r + ',' + c] = 'h'; if (a[1] === b[1] && a[1] === c && r > Math.min(a[0], b[0]) && r < Math.max(a[0], b[0])) LINE[r + ',' + c] = 'v'; }); }
    var g = Array(24).fill(-1), hand = [7, 7], turn = 0, sel = null, removing = false;
    function onBoard(p) { return g.filter(function (v) { return v === p; }).length; }
    function inMill(i, G) { G = G || g; return MILLS.some(function (m) { return m.indexOf(i) >= 0 && m.every(function (x) { return G[x] === G[i] && G[i] >= 0; }); }); }
    function movesOf(p) { var o = []; if (hand[p]) { g.forEach(function (v, i) { if (v < 0) o.push([-1, i]); }); return o; } var fly = onBoard(p) === 3; g.forEach(function (v, i) { if (v !== p) return; (fly ? g.map(function (_, j) { return j; }) : ADJ[i]).forEach(function (j) { if (g[j] < 0) o.push([i, j]); }); }); return o; }
    function draw() { var tg = sel != null ? movesOf(turn).filter(function (m) { return m[0] === sel; }).map(function (m) { return m[1]; }) : [];
      X.grid(7, 7, function (r, c) { var i = at[r + ',' + c]; if (i == null) { var L = LINE[r + ',' + c]; return { c: 'void', s: 'background:' + (L === 'h' ? 'linear-gradient(transparent 46%,#e9d5a9 46%,#e9d5a9 54%,transparent 54%)' : L === 'v' ? 'linear-gradient(90deg,transparent 46%,#e9d5a9 46%,#e9d5a9 54%,transparent 54%)' : 'transparent') }; }
        var v = g[i]; return { t: v >= 0 ? X.pc(v) : '<i class="pc sm" style="background:#e9d5a9;width:30%;height:30%"></i>', c: 'void' + (sel === i ? ' hl' : '') + (tg.indexOf(i) >= 0 ? ' tg' : '') + (removing && v === (turn ^ 1) ? ' hl' : ''), s: 'background:transparent;cursor:pointer' }; });
      $('board').style.background = '#0f766e';
      if (!X.done) X.say(X.turnText(turn, removing ? T('MILL! tap an enemy piece', 'ميل! دوس على قطعة للعدو') : hand[turn] ? T('place a piece', 'حط قطعة') + ' (' + hand[turn] + ')' : T('move a piece', 'حرّك قطعة'))); }
    function check() { var o = turn ^ 1; if (!hand[o] && onBoard(o) < 3) { draw(); return X.end(turn); } turn ^= 1; if (!movesOf(turn).length) { draw(); return X.end(turn ^ 1); } draw(); if (X.isBot(turn)) X.later(bot, 500); }
    function doMove(m) { if (m[0] < 0) { g[m[1]] = turn; hand[turn]--; } else { g[m[1]] = turn; g[m[0]] = -1; } sel = null; if (inMill(m[1])) { removing = true; draw(); if (X.isBot(turn)) X.later(botRemove, 500); return; } check(); }
    function remove(i) { if (g[i] !== (turn ^ 1)) return; g[i] = -1; removing = false; check(); }
    function bot() { var ms = movesOf(1), best = -1e9, pick = ms[0]; ms.forEach(function (m) { var G = g.slice(); if (m[0] >= 0) G[m[0]] = -1; G[m[1]] = 1; var s = Math.random(); if (inMill(m[1], G)) s += 50; var H = g.slice(); if (m[0] >= 0) H[m[0]] = -1; H[m[1]] = 0; if (inMill(m[1], H)) s += 30; if (s > best) { best = s; pick = m; } }); doMove(pick); }
    function botRemove() { var e = []; g.forEach(function (v, i) { if (v === 0) e.push(i); }); var notMill = e.filter(function (i) { return !inMill(i); }); remove(X.pick(notMill.length ? notMill : e)); }
    X.click = function (r, c) { if (X.isBot(turn)) return; var i = at[r + ',' + c]; if (i == null) return; if (removing) return remove(i);
      if (hand[turn]) { if (g[i] < 0) doMove([-1, i]); return; } if (g[i] === turn) { sel = i; return draw(); } if (sel != null && movesOf(turn).some(function (m) { return m[0] === sel && m[1] === i; })) doMove([sel, i]); };
    draw();
  } });

/* ---------- Hex ---------- */
reg({ id: 'hex', icon: '⬡', col: '#be123c', cat: 'strategy', en: 'Hex', ar: 'هكس', tags: 'hex هكس سداسي',
  de: ['Connect your two sides.', 'وصّل الناحيتين بتوعك.'],
  tw: ['The very middle cell is a rock, so going first is not so strong.', 'الخانة اللي في النص بالظبط صخرة، فاللي يبدأ الأول مش هيبقى أقوى بكتير.'],
  ru: ['Red joins TOP and BOTTOM, dark joins LEFT and RIGHT. Take turns filling cells. Each cell touches 6 others. The first unbroken chain between your sides wins — there are never draws.', 'الأحمر بيوصّل فوق بتحت، والغامق بيوصّل شمال بيمين. كل واحد يملا خانة بالدور. كل خانة لازقة في 6 خانات. أول سلسلة متصلة بين ناحيتيك تكسب — مفيش تعادل أبدًا.'],
  start: function (X) {
    var N = 9, g = [], turn = 0, last = null; for (var r = 0; r < N; r++) g.push(Array(N).fill(-1)); g[4][4] = 9;
    var NB = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
    function dist(G, p) { var INF = 999, d = []; for (var r = 0; r < N; r++) d.push(Array(N).fill(INF)); var q = [];
      function cost(r, c) { return G[r][c] === p ? 0 : G[r][c] === -1 ? 1 : INF; }
      for (var i = 0; i < N; i++) { var r0 = p ? i : 0, c0 = p ? 0 : i, k = cost(r0, c0); if (k < INF) { d[r0][c0] = k; q.push([r0, c0]); } }
      while (q.length) { q.sort(function (a, b) { return d[a[0]][a[1]] - d[b[0]][b[1]]; }); var x = q.shift(); NB.forEach(function (n) { var rr = x[0] + n[0], cc = x[1] + n[1]; if (rr < 0 || rr >= N || cc < 0 || cc >= N) return; var k = cost(rr, cc); if (k >= INF) return; if (d[x[0]][x[1]] + k < d[rr][cc]) { d[rr][cc] = d[x[0]][x[1]] + k; q.push([rr, cc]); } }); }
      var best = INF; for (i = 0; i < N; i++) best = Math.min(best, p ? d[i][N - 1] : d[N - 1][i]); return best; }
    function draw() { var h = '<div style="padding:6px;border-top:6px solid var(--p0);border-bottom:6px solid var(--p0);border-left:6px solid #64748b;border-right:6px solid #64748b;border-radius:12px;background:#3b2f70">';
      for (var r = 0; r < N; r++) { h += '<div class="hexrow" style="margin-inline-start:' + (r * 3.6) + '%;direction:ltr">'; for (var c = 0; c < N; c++) { var v = g[r][c]; h += '<div class="hx" data-r="' + r + '" data-c="' + c + '" style="' + (last && last[0] === r && last[1] === c ? 'box-shadow:0 0 0 3px #38bdf8' : '') + '">' + (v === 9 ? '<i class="rock"></i>' : v >= 0 ? X.pc(v) : '') + '</div>'; } h += '</div>'; }
      var B = X.custom(h + '</div>'); B.style.direction = 'ltr'; B.querySelectorAll('.hx').forEach(function (e) { e.onclick = function () { X.tap(+e.dataset.r, +e.dataset.c); }; });
      if (!X.done) X.say(X.turnText(turn, turn ? T('left ↔ right', 'شمال ↔ يمين') : T('top ↕ bottom', 'فوق ↕ تحت'))); }
    function place(r, c) { if (g[r][c] !== -1) return; g[r][c] = turn; last = [r, c]; if (dist(g, turn) === 0) { draw(); return X.end(turn); } turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 300); }
    function bot() { var best = 1e9, pick = null; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { if (g[r][c] !== -1) continue; g[r][c] = 1; var s = dist(g, 1) * 1.1 - dist(g, 0) + Math.random() * 0.3; g[r][c] = -1; if (s < best) { best = s; pick = [r, c]; } } place(pick[0], pick[1]); }
    X.click = function (r, c) { if (!X.isBot(turn)) place(r, c); }; draw();
  } });

/* ---------- Battleship ---------- */
reg({ id: 'ship', icon: '🚢', col: '#0369a1', cat: 'quick', solo: true, en: 'Battleship', ar: 'حرب السفن', tags: 'battleship ships حرب السفن سفن بحريه',
  de: ['Find and sink the hidden fleet.', 'دوّر على الأسطول المستخبي وغرّقه.'],
  tw: ['Every hit gives you another shot right away.', 'كل ضربة صح بتديك ضربة كمان على طول.'],
  ru: ['You and the bot each hide 5 ships (sizes 4,3,3,2,2) on an 8×8 sea. Tap the enemy sea to shoot. 💥 = hit, • = miss. A hit lets you shoot again. Sink all enemy ships to win. (Always vs the bot.)', 'إنت والبوت كل واحد مخبي 5 سفن (4،3،3،2،2) في بحر 8×8. دوس على بحر العدو عشان تضرب. 💥 = صابت، • = طاشت. الضربة الصح بتديك ضربة تاني. غرّق كل سفن العدو تكسب. (دايمًا ضد البوت.)'],
  start: function (X) {
    var N = 8, SZ = [4, 3, 3, 2, 2];
    function fleet() { var g = []; for (var r = 0; r < N; r++) g.push(Array(N).fill(0)); var id = 1; SZ.forEach(function (s) { for (;;) { var h = Math.random() < 0.5, r = Math.floor(Math.random() * (h ? N : N - s + 1)), c = Math.floor(Math.random() * (h ? N - s + 1 : N)), ok = true; for (var k = 0; k < s; k++) if (g[r + (h ? 0 : k)][c + (h ? k : 0)]) ok = false; if (!ok) continue; for (k = 0; k < s; k++) g[r + (h ? 0 : k)][c + (h ? k : 0)] = id; id++; break; } }); return g; }
    var mine = fleet(), foe = fleet(), shotM = {}, shotF = {}, turn = 0, hunt = [];
    var left = function (g, sh) { var n = 0; g.forEach(function (x, r) { x.forEach(function (v, c) { if (v && !sh[r + ',' + c]) n++; }); }); return n; };
    function sea(g, sh, show, click) { var h = '<div style="display:grid;grid-template-columns:repeat(' + N + ',1fr);gap:2px;background:#0b0b12;border:3px solid #0b0b12;border-radius:10px;overflow:hidden">';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var k = r + ',' + c, s = sh[k], v = g[r][c]; h += '<div class="cell" ' + (click ? 'data-k="' + k + '"' : '') + ' style="background:' + (s ? (v ? '#7f1d1d' : '#1e3a8a') : (show && v ? '#64748b' : '#1d4ed8')) + ';color:#fff;font-size:18px">' + (s ? (v ? '💥' : '•') : '') + '</div>'; }
      return h + '</div>'; }
    function draw() { var B = X.custom('<p style="margin:4px 0;font-weight:900">' + T('Enemy sea — tap to shoot', 'بحر العدو — دوس تضرب') + '</p>' + sea(foe, shotF, X.done, true) + '<p style="margin:10px 0 4px;font-weight:900">' + T('Your ships', 'سفنك') + '</p><div style="width:60%">' + sea(mine, shotM, true, false) + '</div>');
      B.querySelectorAll('[data-k]').forEach(function (e) { e.onclick = function () { var k = e.dataset.k.split(','); shoot(+k[0], +k[1]); }; });
      if (!X.done) X.say(X.turnText(turn) + ' · ' + T('ship parts left', 'أجزاء سفن فاضلة') + ' ' + left(mine, shotM) + ' : ' + left(foe, shotF)); }
    function shoot(r, c) { if (X.done || turn) return; var k = r + ',' + c; if (shotF[k]) return; shotF[k] = 1; if (!left(foe, shotF)) { draw(); return X.end(0); } if (!foe[r][c]) { turn = 1; draw(); X.later(bot, 600); } else draw(); }
    function bot() { var k, r, c; while (hunt.length) { k = hunt.pop(); if (!shotM[k[0] + ',' + k[1]]) break; k = null; }
      if (!k) { var free = []; for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (!shotM[r + ',' + c] && (r + c) % 2 === 0) free.push([r, c]); if (!free.length) for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (!shotM[r + ',' + c]) free.push([r, c]); k = X.pick(free); }
      r = k[0]; c = k[1]; shotM[r + ',' + c] = 1;
      if (mine[r][c]) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && rr < N && cc >= 0 && cc < N && !shotM[rr + ',' + cc]) hunt.push([rr, cc]); }); if (!left(mine, shotM)) { draw(); return X.end(1); } draw(); X.later(bot, 600); return; }
      turn = 0; draw(); }
    draw();
  } });

/* ---------- Memory (golden pair) ---------- */
reg({ id: 'memory', icon: '🃏', col: '#9333ea', cat: 'quick cards', en: 'Memory Match', ar: 'لعبة الذاكرة', tags: 'memory match pairs concentration ذاكره الذاكرة صور',
  de: ['Flip two cards, find pairs.', 'اقلب كارتين ولاقي الأزواج.'],
  tw: ['One golden pair is worth 3 points, and a pair gives you another turn.', 'فيه زوج دهبي بـ 3 نقط، والزوج الصح بيديك دور كمان.'],
  ru: ['Tap two cards. If they match you keep them and play again. If not they turn back and it is the next player\'s turn. Most points when all are found wins.', 'دوس على كارتين. لو زي بعض تاخدهم وتلعب تاني. لو لأ بيتقلبوا والدور على اللي بعدك. اللي نقطه أكتر لما كله يخلص يكسب.'],
  start: function (X) {
    var F = ['🦖', '🍉', '🚗', '⚽', '🌙', '🐪', '🎈', '🍦', '🐟', '⭐'], cards = X.shuffle(F.concat(F).map(function (f, i) { return { f: f, gold: f === '⭐' }; })), open = [], got = {}, pts = [0, 0], turn = 0, seen = {}, lock = false;
    function draw() { X.grid(4, 5, function (r, c) { var i = r * 5 + c, k = cards[i], up = got[i] != null || open.indexOf(i) >= 0; return { t: up ? '<span style="font-size:clamp(26px,9vw,52px)">' + k.f + '</span>' : '❔', c: '', s: 'border-radius:10px;background:' + (got[i] != null ? (got[i] ? '#475569' : '#fca5a5') : up ? '#fff' : (k.gold && false ? '#fde68a' : '#7c3aed')) + ';aspect-ratio:3/4' }; }, { cls: 'mem' });
      $('board').style.gap = '6px'; $('board').style.background = 'transparent'; $('board').style.border = '0';
      if (!X.done) X.say(X.turnText(turn) + ' · ' + pts[0] + ' : ' + pts[1]); }
    function flip(i) { if (lock || got[i] != null || open.indexOf(i) >= 0) return; open.push(i); seen[i] = cards[i].f; draw();
      if (open.length < 2) { if (X.isBot(turn)) X.later(botSecond, 550); return; }
      lock = true; var a = open[0], b = open[1];
      X.later(function () { lock = false; if (cards[a].f === cards[b].f) { got[a] = got[b] = turn; pts[turn] += cards[a].gold ? 3 : 1; open = []; if (Object.keys(got).length === 20) { draw(); return X.end(pts[0] > pts[1] ? 0 : pts[1] > pts[0] ? 1 : -1, pts[0] + ' : ' + pts[1]); } }
        else { open = []; turn ^= 1; } draw(); if (X.isBot(turn)) X.later(botFirst, 600); }, 900); }
    function known() { var by = {}; for (var i in seen) if (got[i] == null && Math.random() < 0.8) (by[seen[i]] = by[seen[i]] || []).push(+i); return by; }
    function botFirst() { var by = known(); for (var f in by) if (by[f].length >= 2) return flip(by[f][0]); var hidden = cards.map(function (_, i) { return i; }).filter(function (i) { return got[i] == null && seen[i] == null; }); flip(X.pick(hidden.length ? hidden : cards.map(function (_, i) { return i; }).filter(function (i) { return got[i] == null; }))); }
    function botSecond() { var a = open[0], m = null; if (Math.random() < 0.8) for (var i in seen) if (+i !== a && got[i] == null && seen[i] === cards[a].f) m = +i;
      if (m == null) { var h = cards.map(function (_, i) { return i; }).filter(function (i) { return i !== a && got[i] == null && seen[i] == null; }); if (!h.length) h = cards.map(function (_, i) { return i; }).filter(function (i) { return i !== a && got[i] == null; }); m = X.pick(h); } flip(m); }
    X.click = function (r, c) { if (!X.isBot(turn)) flip(r * 5 + c); }; draw();
  } });
