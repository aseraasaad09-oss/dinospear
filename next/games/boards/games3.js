/* DINOSPEAR BOARD GAMES V01 — part 3: Seega, Senet, Dominoes, Bank (mini property game), Fox & Hounds, Breakthrough, Nim, Code Breaker */
/* ---------- Seega (Egyptian) ---------- */
reg({ id: 'seega', icon: '🪨', col: '#ca8a04', cat: 'strategy egypt', en: 'Seega', ar: 'السيجة', tags: 'seega sija السيجه السيجة سيجا مصري',
  de: ['The old Egyptian sand game.', 'لعبة الرمل المصري القديمة.'],
  tw: ['The stones are placed for you at random, and a stone standing in the middle square can never be eaten.', 'الحجارة بتتحط لوحدها عشوائي، والحجر اللي واقف في الخانة اللي في النص مستحيل يتاكل.'],
  ru: ['5×5 board, 12 stones each, the middle starts empty. Move a stone one step up, down, left or right. If your move closes an enemy stone between two of yours in a straight line, it is eaten (you can eat more than one in one move). Eat all, or have more stones after 80 moves, to win.', 'لوحة 5×5، و12 حجر لكل واحد، والنص فاضي في الأول. حرّك حجر خانة لفوق أو تحت أو يمين أو شمال. لو حركتك قفلت على حجر للعدو بين حجرين ليك على خط مستقيم يتاكل (ممكن تاكل أكتر من واحد). كُل الكل، أو يبقى معاك أكتر بعد 80 حركة، تكسب.'],
  start: function (X) {
    var N = 5, g = [], turn = 0, sel = null, moves = 0; var bag = X.shuffle([].concat(Array(12).fill(0), Array(12).fill(1)));
    for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(r === 2 && c === 2 ? -1 : bag.pop()); }
    var D = [[0, 1], [1, 0], [0, -1], [-1, 0]], In = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N; };
    function legal(p) { var o = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (g[r][c] === p) D.forEach(function (d) { if (In(r + d[0], c + d[1]) && g[r + d[0]][c + d[1]] === -1) o.push([r, c, r + d[0], c + d[1]]); }); return o; }
    function eats(G, r, c, p) { var o = []; D.forEach(function (d) { var a = r + d[0], b = c + d[1], e = r + 2 * d[0], f = c + 2 * d[1]; if (In(e, f) && G[a][b] === (p ^ 1) && G[e][f] === p && !(a === 2 && b === 2)) o.push([a, b]); }); return o; }
    function count(p) { var s = 0; g.forEach(function (x) { x.forEach(function (v) { if (v === p) s++; }); }); return s; }
    function draw() { var tg = sel ? legal(turn).filter(function (m) { return m[0] === sel[0] && m[1] === sel[1]; }) : [];
      X.grid(N, N, function (r, c) { return { t: g[r][c] >= 0 ? X.pc(g[r][c]) : '', c: 'wood' + (r === 2 && c === 2 ? ' last' : '') + (sel && sel[0] === r && sel[1] === c ? ' hl' : '') + (tg.some(function (m) { return m[2] === r && m[3] === c; }) ? ' tg' : '') }; });
      if (!X.done) X.say(X.turnText(turn) + ' · ' + count(0) + ' : ' + count(1) + ' · ' + T('move', 'حركة') + ' ' + moves + '/80'); }
    function finish() { var a = count(0), b = count(1); X.end(a > b ? 0 : b > a ? 1 : -1, a + ' : ' + b); }
    function doMove(m) { g[m[2]][m[3]] = g[m[0]][m[1]]; g[m[0]][m[1]] = -1; eats(g, m[2], m[3], turn).forEach(function (q) { g[q[0]][q[1]] = -1; }); sel = null; moves++;
      if (!count(turn ^ 1)) { draw(); return X.end(turn); } if (moves >= 80) { draw(); return finish(); }
      turn ^= 1; if (!legal(turn).length) { turn ^= 1; if (!legal(turn).length) { draw(); return finish(); } } draw(); if (X.isBot(turn)) X.later(bot, 450); }
    function bot() { var ms = legal(1), best = -1e9, pick = ms[0]; ms.forEach(function (m) { var G = g.map(function (x) { return x.slice(); }); G[m[2]][m[3]] = 1; G[m[0]][m[1]] = -1; var s = eats(G, m[2], m[3], 1).length * 10 + Math.random() * 2; if (m[2] === 2 && m[3] === 2) s += 3;
        D.forEach(function (d) { var a = m[2] + d[0], b = m[3] + d[1], e = m[2] - d[0], f = m[3] - d[1]; if (In(a, b) && In(e, f) && G[a][b] === -1 && G[e][f] === 0 && !(m[2] === 2 && m[3] === 2)) s -= 4; }); if (s > best) { best = s; pick = m; } }); doMove(pick); }
    X.click = function (r, c) { if (X.isBot(turn)) return; if (g[r][c] === turn) { sel = [r, c]; return draw(); } if (sel) { var m = legal(turn).find(function (m) { return m[0] === sel[0] && m[1] === sel[1] && m[2] === r && m[3] === c; }); if (m) doMove(m); } };
    if (!legal(0).length) turn = 1; draw(); if (X.isBot(turn)) X.later(bot, 600);
  } });

/* ---------- Senet (ancient Egypt) ---------- */
reg({ id: 'senet', icon: '𓋹', col: '#d97706', cat: 'dice egypt', en: 'Senet (Pharaohs)', ar: 'سنت الفرعونية', tags: 'senet pharaoh egypt سنت فرعوني الفراعنه فرعونيه',
  de: ['The board game of the Pharaohs.', 'لعبة الطاولة بتاعة الفراعنة.'],
  tw: ['Square 15 is the House of Rebirth: land on it and you throw again.', 'الخانة 15 هي «بيت البعث»: لو وقفت عليها ترمي تاني.'],
  ru: ['Throw the 4 sticks (1–5). Move one of your 5 pieces along the S-shaped path. Landing on a single enemy piece swaps you. Two pieces of the same colour next to each other are safe. Square 27 is water: back to 15. Throws of 1, 4 and 5 give another throw. Get all 5 pieces off the end first to win.', 'ارمي الـ 4 عصايات (1–5). حرّك قطعة من قطعك الـ 5 على المسار اللي شكله S. لو وقفت على قطعة لوحدها للعدو تبدّلوا. قطعتين من نفس اللون جنب بعض أمان. الخانة 27 مياه: ترجع 15. رمية 1 و4 و5 بتديك رمية تاني. أول واحد يطلّع الـ 5 من الآخر يكسب.'],
  start: function (X) {
    var b = Array(30).fill(-1), off = [0, 0], turn = 0, th = null; for (var i = 0; i < 10; i++) b[i] = i % 2;
    function sq(r, c) { return r === 0 ? c : r === 1 ? 19 - c : 20 + c; }
    function safe(t) { var p = b[t]; return (t > 0 && b[t - 1] === p) || (t < 29 && b[t + 1] === p); }
    function target(i) { var t = i + th; if (t >= 30) return 'off'; if (b[t] === turn) return null; if (b[t] === (turn ^ 1) && safe(t)) return null; return t; }
    function legal() { var o = []; for (var i = 0; i < 30; i++) if (b[i] === turn && target(i) != null) o.push(i); return o; }
    function draw() { var L = th ? legal() : [];
      X.grid(3, 10, function (r, c) { var s = sq(r, c), v = b[s], mk = s === 14 ? '☥' : s === 26 ? '≈' : s === 25 ? '✦' : s === 29 ? '𓂀' : '';
        return { t: '<span class="num">' + (s + 1) + '</span>' + (mk ? '<span class="mark">' + mk + '</span>' : '') + (v >= 0 ? X.pc(v, L.indexOf(s) >= 0 && !X.isBot(turn) ? 'k' : '') : ''), c: (r + c) % 2 ? 'lt' : 'wood', s: s === 26 ? 'background:#7dd3fc' : s === 14 ? 'background:#fde68a' : '' }; });
      X.btns([[T('🥢 Throw sticks', '🥢 ارمي العصايات'), function () { if (!X.isBot(turn) && !th) throwS(); }, 'go', X.isBot(turn) || !!th]]);
      if (!X.done) X.say(X.turnText(turn) + (th ? ' · ' + T('throw', 'الرمية') + ' <b>' + th + '</b>' : '') + ' · ' + T('off', 'خرجوا') + ' ' + off[0] + ' : ' + off[1]); }
    function throwS() { var w = 0; for (var k = 0; k < 4; k++) if (Math.random() < 0.5) w++; th = w || 5; draw(); var L = legal(); if (!L.length) return X.later(function () { next(false); }, 900); if (X.isBot(turn)) X.later(bot, 600); else if (L.length === 1) X.later(function () { move(L[0]); }, 400); }
    function next(again) { th = null; if (!again) turn ^= 1; draw(); if (X.isBot(turn)) X.later(throwS, 600); }
    function move(i) { var t = target(i); if (t == null) return; var again = th === 1 || th === 4 || th === 5;
      if (t === 'off') { b[i] = -1; off[turn]++; if (off[turn] === 5) { th = null; draw(); return X.end(turn); } }
      else { var o = b[t]; b[t] = turn; b[i] = o; if (t === 26) { b[26] = -1; var k = 14; while (b[k] >= 0 && k > 0) k--; b[k] = turn; } if (t === 14) again = true; }
      next(again); }
    function bot() { var L = legal(), best = -1e9, pick = L[0]; L.forEach(function (i) { var t = target(i), s = i + Math.random() * 3; if (t === 'off') s += 50; else { if (b[t] === 0) s += 20; if (t === 26) s -= 30; if (t === 14) s += 8; } if (s > best) { best = s; pick = i; } }); move(pick); }
    X.click = function (r, c) { if (X.isBot(turn) || !th) return; var s = sq(r, c); if (b[s] === turn) move(s); };
    draw();
  } });

/* ---------- Dominoes ---------- */
reg({ id: 'domino', icon: '🁫', col: '#334155', cat: 'cards quick egypt', en: 'Dominoes', ar: 'دومينو', tags: 'domino dominoes دومينو دومنه',
  de: ['Match the numbers, empty your hand.', 'طابق الأرقام وخلّص اللي في إيدك.'],
  tw: ['Playing a double (like 4|4) lets you play again right away.', 'لو لعبت دبل (زي 4|4) تلعب تاني على طول.'],
  ru: ['Each player gets 7 tiles. Play a tile whose number matches one end of the line. If you cannot play, draw from the pile; if the pile is empty you pass. First to empty their hand wins. If nobody can play, the lowest total of dots wins.', 'كل لاعب بياخد 7 قطع. العب قطعة رقمها زي طرف من طرفين الخط. لو مش عارف تلعب اسحب من الكومة؛ لو الكومة خلصت عدّي. أول واحد يخلّص اللي في إيده يكسب. لو محدش عارف يلعب، اللي مجموع نقطه أقل يكسب.'],
  start: function (X) {
    var all = []; for (var a = 0; a <= 6; a++) for (var b = a; b <= 6; b++) all.push([a, b]); X.shuffle(all);
    var hand = [all.splice(0, 7), all.splice(0, 7)], pile = all, line = [], turn = 0, passes = 0;
    function vw() { return X.isBot(turn) ? 0 : (X.me && X.me() != null ? X.me() : turn); }   // online: each device only sees its own tiles
    function ends() { return line.length ? [line[0][0], line[line.length - 1][1]] : null; }
    function fits(t) { var e = ends(); if (!e) return ['L']; var o = []; if (t[0] === e[0] || t[1] === e[0]) o.push('L'); if (t[0] === e[1] || t[1] === e[1]) o.push('R'); return o; }
    function tile(t, extra) { return '<span class="tile" ' + (extra || '') + '><span>' + t[0] + '</span><span>' + t[1] + '</span></span>'; }
    function sum(h) { return h.reduce(function (s, t) { return s + t[0] + t[1]; }, 0); }
    function draw() { var h = '<div class="panel"><b>' + T('Table', 'الترابيزة') + '</b><div class="row" style="margin-top:8px;direction:ltr">' + (line.length ? line.map(function (t) { return tile(t); }).join('') : '—') + '</div></div>';
      h += '<div class="panel"><b>' + (X.mode === 'bot' ? T('Bot has ', 'البوت معاه ') + hand[1].length + T(' tiles', ' قطع') : X.name(vw() ^ 1) + ': ' + hand[vw() ^ 1].length) + ' · ' + T('pile', 'الكومة') + ' ' + pile.length + '</b></div>';
      var me = vw(); h += '<div class="panel"><b>' + (X.mode === 'bot' ? T('Your tiles', 'قطعك') : X.name(me) + T(' — tiles', ' — القطع')) + '</b><div class="row" style="margin-top:8px;direction:ltr">';
      hand[me].forEach(function (t, i) { var f = !X.isBot(turn) && me === turn && fits(t).length; h += '<button type="button" class="tile' + (f ? ' can' : '') + '" data-i="' + i + '"><span>' + t[0] + '</span><span>' + t[1] + '</span></button>'; }); h += '</div></div><div class="row" id="side"></div>';
      var B = X.custom(h); B.querySelectorAll('button.tile').forEach(function (e) { e.onclick = function () { pickTile(+e.dataset.i); }; });
      var canAny = hand[turn].some(function (t) { return fits(t).length; });
      X.btns(X.isBot(turn) ? [] : [!canAny && pile.length ? [T('Draw a tile', 'اسحب قطعة'), function () { hand[turn].push(pile.pop()); draw(); }, 'go'] : null, !canAny && !pile.length ? [T('Pass', 'عدّي'), pass, 'go'] : null]);
      if (!X.done) X.say(X.turnText(turn)); }
    var chosen = null;
    function pickTile(i) { if (X.done || X.isBot(turn)) return; var f = fits(hand[turn][i]); if (!f.length) return; if (f.length === 1) return play(i, f[0]);
      var s = document.getElementById('side'); s.innerHTML = ''; [['L', T('← Left end', 'الطرف الشمال ←')], ['R', T('Right end →', '→ الطرف اليمين')]].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn go'; b.textContent = x[1]; b.onclick = function () { play(i, x[0]); }; s.appendChild(b); }); }
    function play(i, side) { var t = hand[turn].splice(i, 1)[0], e = ends(); passes = 0;
      if (!e) line.push(t); else if (side === 'L') line.unshift(t[1] === e[0] ? t : [t[1], t[0]]); else line.push(t[0] === e[1] ? t : [t[1], t[0]]);
      if (!hand[turn].length) { draw(); return X.end(turn); }
      if (t[0] !== t[1]) turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 700); }
    function pass() { passes++; if (passes >= 2) { var a = sum(hand[0]), b = sum(hand[1]); draw(); return X.end(a < b ? 0 : b < a ? 1 : -1, a + ' : ' + b); } turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 700); }
    function bot() { for (;;) { var ok = hand[1].map(function (t, i) { return [t, i]; }).filter(function (x) { return fits(x[0]).length; }); if (ok.length) { ok.sort(function (a, b) { return (b[0][0] === b[0][1] ? 20 : 0) + b[0][0] + b[0][1] - (a[0][0] === a[0][1] ? 20 : 0) - a[0][0] - a[0][1]; }); return play(ok[0][1], fits(ok[0][0])[0]); } if (!pile.length) return pass(); hand[1].push(pile.pop()); } }
    var start = [0, 1].map(function (p) { return Math.max.apply(null, hand[p].map(function (t) { return t[0] === t[1] ? t[0] : -1; })); }); turn = start[1] > start[0] ? 1 : 0;
    draw(); if (X.isBot(turn)) X.later(bot, 800);
  } });

/* ---------- Bank (mini property game) ---------- */
reg({ id: 'bank', icon: '🏦', col: '#15803d', cat: 'dice egypt', en: 'Bank of Luck', ar: 'بنك الحظ', tags: 'monopoly bank luck بنك الحظ مونوبولي فلوس عقارات',
  de: ['Buy Egyptian cities, collect rent.', 'اشتري مدن مصر وخد الإيجار.'],
  tw: ['Only 20 squares and 30 rounds; and owning both cities of one colour makes the rent 3×.', '20 خانة بس و30 لفة؛ ولو معاك المدينتين من نفس اللون الإيجار يبقى 3 أضعاف.'],
  ru: ['Roll and move. Land on a free city and you can buy it. Land on the other player\'s city and you pay rent. Passing START gives 200. CHANCE gives or takes money. JAIL makes you miss one turn. If you run out of money you lose; after 30 rounds the richer player (money + cities) wins.', 'ارمي واتحرك. لو وقفت على مدينة فاضية تقدر تشتريها. لو وقفت على مدينة اللاعب التاني تدفع إيجار. لما تعدّي البداية تاخد 200. «الحظ» بيديك أو بياخد منك فلوس. السجن بيفوّتك دور. لو فلوسك خلصت تخسر؛ وبعد 30 لفة الأغنى (فلوس + مدن) يكسب.'],
  start: function (X) {
    var CITY = [['Aswan', 'أسوان', 120, '#a16207'], ['Luxor', 'الأقصر', 140, '#a16207'], ['Suez', 'السويس', 160, '#0284c7'], ['Ismailia', 'الإسماعيلية', 180, '#0284c7'], ['Tanta', 'طنطا', 200, '#c026d3'], ['Mansoura', 'المنصورة', 220, '#c026d3'], ['Hurghada', 'الغردقة', 260, '#ea580c'], ['Sharm', 'شرم', 280, '#ea580c'], ['Alexandria', 'إسكندرية', 320, '#dc2626'], ['Giza', 'الجيزة', 340, '#dc2626'], ['New Cairo', 'القاهرة الجديدة', 380, '#16a34a'], ['Cairo', 'القاهرة', 400, '#16a34a']];
    var SQ = [], ci = 0; for (var i = 0; i < 20; i++) { if (i === 0) SQ.push({ k: 'start' }); else if (i === 5) SQ.push({ k: 'jail' }); else if (i === 10) SQ.push({ k: 'free' }); else if (i % 5 === 3 || i === 17) SQ.push({ k: 'chance' }); else if (i === 15) SQ.push({ k: 'tax' }); else if (ci < CITY.length) { var c = CITY[ci++]; SQ.push({ k: 'city', en: c[0], ar: c[1], price: c[2], col: c[3], own: -1 }); } else SQ.push({ k: 'chance' }); }
    var pos = [0, 0], cash = [1000, 1000], skip = [false, false], turn = 0, round = 1, rolled = null, offer = null, msg = '';
    var path = []; for (var k = 0; k < 6; k++) path.push([5, 5 - k]); for (k = 4; k >= 1; k--) path.push([k, 0]); for (k = 0; k < 6; k++) path.push([0, k]); for (k = 1; k <= 4; k++) path.push([k, 5]);
    var at = {}; path.forEach(function (q, i) { at[q[0] + ',' + q[1]] = i; });
    function money(v) { return v + ' ' + T('EGP', 'ج'); }
    function rent(s) { var both = SQ.filter(function (x) { return x.k === 'city' && x.col === s.col; }).every(function (x) { return x.own === s.own; }); return Math.round(s.price * 0.25) * (both ? 3 : 1); }
    function worth(p) { return cash[p] + SQ.reduce(function (a, s) { return a + (s.own === p ? s.price : 0); }, 0); }
    function draw() { X.grid(6, 6, function (r, c) { var i = at[r + ',' + c];
        if (i == null) { if (r === 2 && c === 1) return { t: '<div style="font-size:12px;line-height:1.5;text-align:center;padding:4px">' + T('Round', 'لفة') + ' ' + round + '/30<br>' + X.pc(0, 'sm') + ' ' + money(cash[0]) + '<br>' + X.pc(1, 'sm') + ' ' + money(cash[1]) + '</div>', c: 'void', s: 'grid-column:span 4;grid-row:span 2;aspect-ratio:auto;background:#1d1640;color:#fff' }; return { c: 'void', s: (r >= 2 && r <= 3 && c >= 1 && c <= 4) ? 'display:none' : 'background:#1d1640' }; }
        var s = SQ[i], here = pos.map(function (v, p) { return v === i ? X.pc(p, 'sm') : ''; }).join('');
        var lab = s.k === 'city' ? T(s.en, s.ar) : s.k === 'start' ? T('START', 'البداية') + ' ➜' : s.k === 'jail' ? T('JAIL', 'السجن') + ' 🔒' : s.k === 'free' ? T('REST', 'استراحة') + ' ☕' : s.k === 'tax' ? T('TAX 100', 'ضرايب 100') : T('CHANCE', 'الحظ') + ' ❓';
        return { t: '<div style="font-size:clamp(8px,2.2vw,12px);line-height:1.2;text-align:center;padding:2px">' + lab + (s.k === 'city' ? '<br>' + s.price : '') + '</div><div style="position:absolute;bottom:2px;display:flex;gap:2px;width:60%;height:34%;justify-content:center">' + here + '</div>', c: 'lt', s: s.k === 'city' ? 'border-top:6px solid ' + s.col + (s.own >= 0 ? ';box-shadow:inset 0 0 0 3px ' + (s.own ? '#1e293b' : '#ef4444') : '') : '' }; });
      var me = !X.isBot(turn);
      X.btns(!me ? [] : offer != null ? [[T('Buy for ', 'اشتري بـ ') + money(SQ[offer].price), function () { buy(true); }, 'go', cash[turn] < SQ[offer].price], [T('No thanks', 'لأ شكرًا'), function () { buy(false); }]] : [[T('🎲 Roll', '🎲 ارمي'), roll, 'go']]);
      if (!X.done) X.say(X.turnText(turn) + (rolled ? ' · ' + diceHtml(rolled) : '') + (msg ? '<br><small>' + msg + '</small>' : '')); }
    function pay(p, v, to) { cash[p] -= v; if (to != null) cash[to] += v; }
    function roll() { msg = ''; if (skip[turn]) { skip[turn] = false; msg = X.name(turn) + T(' is in jail — misses this turn', ' في السجن — فاته الدور'); return next(); }
      rolled = [X.die(), X.die()]; var n = pos[turn] + rolled[0] + rolled[1]; if (n >= 20) { cash[turn] += 200; msg = T('Passed START: +200', 'عدّيت البداية: +200') + ' '; } pos[turn] = n % 20; land(); }
    function land() { var s = SQ[pos[turn]];
      if (s.k === 'city') { if (s.own === -1) { if (cash[turn] >= s.price) { offer = pos[turn]; draw(); if (X.isBot(turn)) X.later(function () { buy(cash[1] - s.price > 150 || Math.random() < 0.3); }, 700); return; } }
        else if (s.own !== turn) { var r = rent(s); pay(turn, r, s.own); msg += T('Rent ', 'إيجار ') + money(r); } }
      else if (s.k === 'chance') { var v = X.pick([100, 150, 50, -50, -100, 200, -150]); cash[turn] += v; msg += T('Chance: ', 'الحظ: ') + (v > 0 ? '+' : '') + v; }
      else if (s.k === 'tax') { pay(turn, 100); msg += T('Tax −100', 'ضرايب −100'); }
      else if (s.k === 'jail') { skip[turn] = true; msg += T('Jail! You miss the next turn', 'السجن! هيفوتك الدور الجاي'); }
      next(); }
    function buy(yes) { var s = SQ[offer]; if (yes && cash[turn] >= s.price) { pay(turn, s.price); s.own = turn; msg += T('Bought ', 'اشتريت ') + T(s.en, s.ar); } offer = null; next(); }
    function next() { if (cash[turn] < 0) { draw(); return X.end(turn ^ 1, T('Out of money', 'الفلوس خلصت')); } if (turn === 1) round++;
      if (round > 30) { var a = worth(0), b = worth(1); draw(); return X.end(a > b ? 0 : b > a ? 1 : -1, money(a) + ' : ' + money(b)); }
      turn ^= 1; draw(); if (X.isBot(turn)) X.later(roll, 900); }
    draw();
  } });

/* ---------- Fox and Hounds ---------- */
reg({ id: 'fox', icon: '🦊', col: '#ea580c', cat: 'strategy quick', en: 'Fox and Hounds', ar: 'الثعلب والكلاب', tags: 'fox hounds geese الثعلب والكلاب تعلب',
  de: ['1 fox against 4 hounds.', 'ثعلب واحد ضد 4 كلاب.'],
  tw: ['The fox can eat ONE hound in the whole game by jumping over it.', 'الثعلب يقدر ياكل كلب واحد بس في الماتش كله لما ينط فوقه.'],
  ru: ['You are the fox (red). The fox moves one square diagonally in any direction. Hounds (dark) move one square diagonally forward only. The fox wins by reaching the top row; the hounds win if the fox cannot move.', 'إنت الثعلب (الأحمر). الثعلب بيتحرك خانة مايلة في أي اتجاه. الكلاب (الغامق) بتتحرك خانة مايلة لقدام بس. الثعلب يكسب لو وصل للصف اللي فوق؛ والكلاب تكسب لو الثعلب ملوش حركة.'],
  start: function (X) {
    var fox = [7, 0], hounds = [[0, 1], [0, 3], [0, 5], [0, 7]], turn = 0, sel = null, jump = 1;
    var In = function (r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }, H = function (r, c) { return hounds.findIndex(function (h) { return h[0] === r && h[1] === c; }); };
    function fm() { var o = []; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) { var r = fox[0] + d[0], c = fox[1] + d[1]; if (!In(r, c)) return; if (H(r, c) < 0) o.push([r, c]); else if (jump && In(r + d[0], c + d[1]) && H(r + d[0], c + d[1]) < 0) o.push([r + d[0], c + d[1], H(r, c)]); }); return o; }
    function hm(i) { var h = hounds[i], o = []; [[1, 1], [1, -1]].forEach(function (d) { var r = h[0] + d[0], c = h[1] + d[1]; if (In(r, c) && H(r, c) < 0 && !(fox[0] === r && fox[1] === c)) o.push([r, c]); }); return o; }
    function draw() { var tg = turn === 0 ? fm() : sel != null ? hm(sel) : [];
      X.grid(8, 8, function (r, c) { var h = H(r, c); return { t: fox[0] === r && fox[1] === c ? '<span style="font-size:clamp(22px,7vw,40px)">🦊</span>' : h >= 0 ? X.pc(1) : '', c: ((r + c) % 2 ? 'dk' : 'lt') + (!X.isBot(turn) && tg.some(function (t) { return t[0] === r && t[1] === c; }) ? ' tg' : '') + (sel === h && h >= 0 ? ' hl' : '') }; });
      if (!X.done) X.say(X.turnText(turn, turn ? T('hounds', 'الكلاب') : T('fox', 'الثعلب') + (jump ? ' · ' + T('1 jump left', 'فاضل نطة واحدة') : ''))); }
    function after() { if (fox[0] === 0) { draw(); return X.end(0); } turn ^= 1; if (turn === 0 && !fm().length) { draw(); return X.end(1); } if (turn === 1 && !hounds.some(function (_, i) { return hm(i).length; })) { draw(); return X.end(0); } sel = null; draw(); if (X.isBot(turn)) X.later(bot, 500); }
    function moveFox(t) { fox = [t[0], t[1]]; if (t[2] != null) { hounds.splice(t[2], 1); jump = 0; } after(); }
    function bot() { var best = -1e9, pick = null; hounds.forEach(function (h, i) { hm(i).forEach(function (t) { var old = hounds[i]; hounds[i] = t; var s = -fm().length * 10 - Math.abs(t[0] - fox[0] + 1) + Math.random(); var row = Math.min.apply(null, hounds.map(function (x) { return x[0]; })); s -= (Math.max.apply(null, hounds.map(function (x) { return x[0]; })) - row) * 3; hounds[i] = old; if (s > best) { best = s; pick = [i, t]; } }); }); if (pick) { hounds[pick[0]] = pick[1]; after(); } }
    X.click = function (r, c) { if (X.isBot(turn)) return; if (turn === 0) { var t = fm().find(function (t) { return t[0] === r && t[1] === c; }); if (t) moveFox(t); return; }
      var h = H(r, c); if (h >= 0) { sel = h; return draw(); } if (sel != null && hm(sel).some(function (t) { return t[0] === r && t[1] === c; })) { hounds[sel] = [r, c]; after(); } };
    draw();
  } });

/* ---------- Breakthrough ---------- */
reg({ id: 'break', icon: '⚔️', col: '#4338ca', cat: 'strategy quick', en: 'Breakthrough', ar: 'الاقتحام', tags: 'breakthrough الاقتحام اقتحام',
  de: ['Break through to the other side.', 'اقتحم لحد الناحية التانية.'],
  tw: ['Eating 6 enemy pieces also wins — not only reaching the last row.', 'لو أكلت 6 قطع للعدو تكسب كمان — مش بس لما توصل لآخر صف.'],
  ru: ['Each side has 2 rows of pieces. Move one square straight or diagonally forward. You can only eat diagonally forward. Reach the enemy\'s back row, or eat 6 pieces, to win.', 'كل ناحية عندها صفين قطع. اتحرك خانة لقدام دُغري أو مايل. الأكل مايل لقدام بس. وصّل لآخر صف عند العدو، أو كُل 6 قطع، تكسب.'],
  start: function (X) {
    var N = 7, g = [], turn = 0, sel = null, ate = [0, 0]; for (var r = 0; r < N; r++) g.push(Array(N).fill(r < 2 ? 1 : r > N - 3 ? 0 : -1));
    var In = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N; };
    function mv(r, c) { var p = g[r][c], f = p ? 1 : -1, o = []; [-1, 0, 1].forEach(function (d) { var rr = r + f, cc = c + d; if (!In(rr, cc)) return; if (d === 0 ? g[rr][cc] === -1 : g[rr][cc] !== p) o.push([rr, cc]); }); return o; }
    function all(p) { var o = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (g[r][c] === p) mv(r, c).forEach(function (t) { o.push([r, c, t[0], t[1]]); }); return o; }
    function draw() { var tg = sel ? mv(sel[0], sel[1]) : []; X.grid(N, N, function (r, c) { return { t: g[r][c] >= 0 ? X.pc(g[r][c]) : '', c: ((r + c) % 2 ? 'dk' : 'lt') + (sel && sel[0] === r && sel[1] === c ? ' hl' : '') + (tg.some(function (t) { return t[0] === r && t[1] === c; }) ? ' tg' : '') }; });
      if (!X.done) X.say(X.turnText(turn) + ' · ' + T('eaten', 'اتاكل') + ' ' + ate[0] + ' : ' + ate[1] + ' / 6'); }
    function doMove(m) { if (g[m[2]][m[3]] >= 0) ate[turn]++; g[m[2]][m[3]] = turn; g[m[0]][m[1]] = -1; sel = null;
      if (m[2] === (turn ? N - 1 : 0) || ate[turn] >= 6) { draw(); return X.end(turn); } turn ^= 1; if (!all(turn).length) { draw(); return X.end(turn ^ 1); } draw(); if (X.isBot(turn)) X.later(bot, 450); }
    function bot() { var ms = all(1), best = -1e9, pick = ms[0]; ms.forEach(function (m) { var s = m[2] * 2 + Math.random() * 2; if (m[2] === N - 1) s += 1000; if (g[m[2]][m[3]] === 0) s += 12; var danger = [-1, 1].some(function (d) { return In(m[2] + 1, m[3] + d) && g[m[2] + 1][m[3] + d] === 0; }); if (danger) s -= 9; if (s > best) { best = s; pick = m; } }); doMove(pick); }
    X.click = function (r, c) { if (X.isBot(turn)) return; if (g[r][c] === turn) { sel = [r, c]; return draw(); } if (sel && mv(sel[0], sel[1]).some(function (t) { return t[0] === r && t[1] === c; })) doMove([sel[0], sel[1], r, c]); };
    draw();
  } });

/* ---------- Nim (misère) ---------- */
reg({ id: 'nim', icon: '🥢', col: '#0d9488', cat: 'quick strategy', en: 'Nim', ar: 'نيم (العيدان)', tags: 'nim sticks matches نيم عيدان كبريت',
  de: ['Take sticks from the rows.', 'شيل عيدان من الصفوف.'],
  tw: ['Upside-down rule: whoever takes the LAST stick LOSES.', 'قانون بالمقلوب: اللي ياخد آخر عود يخسر.'],
  ru: ['Rows of 1, 3, 5 and 7 sticks. On your turn tap a stick: you take it and every stick to its right in that row. Whoever takes the very last stick loses.', 'صفوف فيها 1 و3 و5 و7 عيدان. في دورك دوس على عود: هتاخده هو وكل العيدان اللي على يمينه في نفس الصف. اللي ياخد آخر عود خالص يخسر.'],
  start: function (X) {
    var rows = [1, 3, 5, 7], turn = 0;
    function draw() { X.grid(4, 7, function (r, c) { var on = c < rows[r]; return { t: on ? '<span style="display:block;width:22%;height:80%;background:linear-gradient(#ef4444 0 18%,#fde68a 18%);border-radius:6px;box-shadow:0 2px 0 #0006"></span>' : '', c: '', s: 'background:' + (r % 2 ? '#1d1640' : '#241b4d') + ';cursor:' + (on ? 'pointer' : 'default') }; });
      if (!X.done) X.say(X.turnText(turn) + ' · ' + T('sticks left', 'عيدان فاضلة') + ' ' + rows.reduce(function (a, b) { return a + b; }, 0)); }
    function take(r, c) { if (c >= rows[r]) return; rows[r] = c; if (!rows.some(function (x) { return x; })) { draw(); return X.end(turn ^ 1, T('The last stick loses!', 'آخر عود بيخسّر!')); } turn ^= 1; draw(); if (X.isBot(turn)) X.later(bot, 650); }
    function bot() { var big = rows.filter(function (x) { return x > 1; }).length, x = rows.reduce(function (a, b) { return a ^ b; }, 0), pick = null;
      if (Math.random() < 0.85) { if (big <= 1) { var ones = rows.filter(function (v) { return v === 1; }).length, bi = rows.findIndex(function (v) { return v > 1; }); if (bi >= 0) pick = [bi, (ones % 2) ? 0 : 1]; }
        else if (x) for (var i = 0; i < 4; i++) { var t = rows[i] ^ x; if (t < rows[i]) { pick = [i, t]; break; } } }
      if (!pick) { var ne = rows.map(function (v, i) { return i; }).filter(function (i) { return rows[i]; }), r = X.pick(ne); pick = [r, Math.floor(Math.random() * rows[r])]; }
      take(pick[0], pick[1]); }
    X.click = function (r, c) { if (!X.isBot(turn)) take(r, c); }; draw();
  } });

/* ---------- Code Breaker (Mastermind) ---------- */
reg({ id: 'code', icon: '🔐', col: '#be185d', cat: 'quick', solo: true, en: 'Code Breaker', ar: 'كسر الشفرة', tags: 'mastermind code breaker bulls cows شفره كسر الشفرة العقل المدبر',
  de: ['Guess the secret colour code.', 'خمّن شفرة الألوان السرية.'],
  tw: ['You get 8 tries, colours can repeat, and you have one free hint that shows one correct colour.', 'معاك 8 محاولات، الألوان ممكن تتكرر، وعندك تلميح واحد ببلاش بيكشف لون صح.'],
  ru: ['The bot hides a code of 4 colours. Tap the colours to build a guess, then press Check. ● = right colour in the right place, ○ = right colour in the wrong place. Find the code within 8 tries.', 'البوت مخبي شفرة من 4 ألوان. دوس على الألوان عشان تكوّن تخمينة، وبعدين دوس «اتأكد». ● = لون صح في مكانه، ○ = لون صح في مكان غلط. لاقي الشفرة في 8 محاولات.'],
  start: function (X) {
    var C = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f8fafc'], code = [0, 1, 2, 3].map(function () { return Math.floor(Math.random() * 6); }), tries = [], cur = [], hint = null;
    function score(g) { var b = 0, w = 0, a = [], c = []; g.forEach(function (v, i) { if (v === code[i]) b++; else { a.push(v); c.push(code[i]); } }); a.forEach(function (v) { var k = c.indexOf(v); if (k >= 0) { w++; c.splice(k, 1); } }); return [b, w]; }
    function dot(v) { return '<span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:' + (v == null ? 'rgba(255,255,255,.12)' : C[v]) + ';box-shadow:inset 0 -3px 0 #0005"></span>'; }
    function draw() { var h = '<div class="panel" style="direction:ltr">'; for (var i = 0; i < 8; i++) { var t = tries[i]; h += '<div class="row" style="justify-content:flex-start;align-items:center;margin:4px 0"><b style="width:22px">' + (i + 1) + '</b>' + [0, 1, 2, 3].map(function (k) { return dot(t ? t.g[k] : i === tries.length ? cur[k] : null); }).join('') + (t ? '<b style="margin-inline-start:10px">' + '●'.repeat(t.s[0]) + '○'.repeat(t.s[1]) + '</b>' : '') + '</div>'; }
      h += '</div><div class="row">' + C.map(function (c, i) { return '<button type="button" class="btn" data-c="' + i + '" style="background:' + c + ';width:48px;height:48px;border-radius:50%"></button>'; }).join('') + '</div>' + (hint ? '<p style="text-align:center">' + T('Hint: place ', 'تلميح: الخانة ') + (hint[0] + 1) + ' = ' + dot(hint[1]) + '</p>' : '');
      var B = X.custom(h); B.querySelectorAll('[data-c]').forEach(function (e) { e.onclick = function () { if (!X.done && cur.length < 4) { cur.push(+e.dataset.c); draw(); } }; });
      X.btns([[T('✔ Check', '✔ اتأكد'), check, 'go', cur.length < 4], [T('⌫ Undo', '⌫ امسح'), function () { cur.pop(); draw(); }, '', !cur.length], [T('💡 Free hint', '💡 تلميح'), function () { var k = Math.floor(Math.random() * 4); hint = [k, code[k]]; draw(); }, '', !!hint]]);
      if (!X.done) X.say(T('Try ', 'محاولة ') + (tries.length + 1) + ' / 8'); }
    function check() { if (cur.length < 4) return; var s = score(cur); tries.push({ g: cur, s: s }); cur = []; if (s[0] === 4) { draw(); return X.end(0, T('Solved in ', 'اتحلّت في ') + tries.length); } if (tries.length >= 8) { draw(); X.say(T('The code was: ', 'الشفرة كانت: ') + code.map(dot).join(' ')); return X.end(1); } draw(); }
    draw();
  } });
