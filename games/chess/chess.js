/* DINOSPEAR CHESS 500 — V01 (9 December update)
   • normal chess + 500 kinds: 10 armies × 10 rules × 5 boards (play them in order or at random)
   • 33 piece kinds + your own pieces (draw or upload a picture, tap the squares it can go to)
   • 2, 3 or 4 players: vs AI, on one device, or online rooms (ds_net.js)
   • my chess: any board size (4–20), any rules together, put every piece where you want
   Ideas from the TikTok collection "cloud" (zombie-mutant chess, massive board), built as our own game. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var lang = (function () { try { return localStorage.getItem('aser_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } })();
  var T = function (en, ar) { return lang === 'en' ? en : ar; };
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  var store = { get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { alert(T('Storage is full', 'المساحة اتملت')); } } };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // ---------------- pieces ----------------
  // move = [dx, dy, range, kind]  range: 1 = jump there, 0 = slide any distance, n = up to n
  // kind: b = move or eat, m = move only, c = eat only, h = eat by hopping over one piece (cannon)
  // sym: all 8 directions · fwd: dy is "forward" for its owner (mirrored left/right)
  var W1 = [1, 0, 1, 'b'], F1 = [1, 1, 1, 'b'], N1 = [1, 2, 1, 'b'], R0 = [1, 0, 0, 'b'], B0 = [1, 1, 0, 'b'];
  var PIECES = {
    K:  { g: '♚', n: ['King', 'الملك'], v: 0, m: [W1, F1], royal: 1 },
    Q:  { g: '♛', n: ['Queen', 'الوزير'], v: 9, m: [R0, B0] },
    R:  { g: '♜', n: ['Rook', 'الطابية'], v: 5, m: [R0] },
    B:  { g: '♝', n: ['Bishop', 'الفيل'], v: 3, m: [B0] },
    N:  { g: '♞', n: ['Knight', 'الحصان'], v: 3, m: [N1] },
    P:  { g: '♟', n: ['Pawn', 'العسكري'], v: 1, fwd: 1, pawn: 1, m: [[0, 1, 1, 'm'], [1, 1, 1, 'c']] },
    A:  { g: '🦄', n: ['Archbishop', 'المطران'], v: 7, m: [B0, N1] },
    C:  { g: '🏯', n: ['Chancellor', 'المستشار'], v: 8, m: [R0, N1] },
    M:  { g: '👸', n: ['Amazon', 'الأمازونية'], v: 12, m: [R0, B0, N1] },
    L:  { g: '🐫', n: ['Camel', 'الجمل'], v: 3, m: [[1, 3, 1, 'b']] },
    Z:  { g: '🦓', n: ['Zebra', 'الحمار الوحشي'], v: 3, m: [[2, 3, 1, 'b']] },
    G:  { g: '🦒', n: ['Giraffe', 'الزرافة'], v: 3, m: [[1, 4, 1, 'b']] },
    W:  { g: '🛡️', n: ['Guard', 'الحارس'], v: 2, m: [W1] },
    F:  { g: '🧚', n: ['Fairy', 'الجنية'], v: 2, m: [F1] },
    E:  { g: '🐘', n: ['Elephant', 'الفيل الكبير'], v: 3, m: [F1, [2, 2, 1, 'b']] },
    D:  { g: '⚔️', n: ['Champion', 'البطل'], v: 4, m: [W1, [2, 0, 1, 'b'], [2, 2, 1, 'b']] },
    H:  { g: '🌙', n: ['Nightrider', 'فارس الليل'], v: 6, m: [[1, 2, 0, 'b']] },
    X:  { g: '🎯', n: ['Cannon', 'المدفع'], v: 5, m: [[1, 0, 0, 'm'], [1, 0, 0, 'h']] },
    V:  { g: '🏹', n: ['Centaur', 'القنطور'], v: 6, m: [W1, F1, N1] },
    Y:  { g: '🐉', n: ['Dragon King', 'ملك التنانين'], v: 7, m: [R0, F1] },
    U:  { g: '🐲', n: ['Dragon Horse', 'حصان التنين'], v: 5, m: [B0, W1] },
    I:  { g: '🔱', n: ['Lance', 'الرمح'], v: 3, fwd: 1, m: [[0, 1, 0, 'b']] },
    S:  { g: '🥈', n: ['Silver', 'الفضي'], v: 3, fwd: 1, m: [[0, 1, 1, 'b'], [1, 1, 1, 'b'], [1, -1, 1, 'b']] },
    O:  { g: '🥇', n: ['Gold', 'الدهبي'], v: 4, fwd: 1, m: [[0, 1, 1, 'b'], [1, 1, 1, 'b'], [1, 0, 1, 'b'], [0, -1, 1, 'b']] },
    T:  { g: '🔮', n: ['Wizard', 'الساحر'], v: 4, m: [F1, [1, 3, 1, 'b']] },
    J:  { g: '🧟', n: ['Zombie', 'الزومبي'], v: 1.5, m: [W1] },
    Bm: { g: '💣', n: ['Bomb', 'القنبلة'], v: 3, m: [W1, F1], bomb: 1 },
    Gh: { g: '👻', n: ['Ghost', 'الشبح'], v: 4, m: [[2, 0, 1, 'b'], [2, 2, 1, 'b'], N1] },
    Ph: { g: '🔥', n: ['Phoenix', 'العنقاء'], v: 3, m: [W1, [2, 2, 1, 'b']] },
    Kr: { g: '🦌', n: ['Kirin', 'الكيرين'], v: 3, m: [F1, [2, 0, 1, 'b']] },
    Mn: { g: '👤', n: ['Man', 'الراجل'], v: 3, m: [W1, F1] },
    Sp: { g: '🗡️', n: ['Spearman', 'الرماح'], v: 4, fwd: 1, m: [[0, 1, 3, 'b'], [1, 1, 1, 'b'], [1, 0, 1, 'b']] },
    Dr: { g: '🦖', n: ['Dino', 'الداينو'], v: 8, m: [[1, 0, 3, 'b'], [1, 1, 3, 'b'], N1] }
  };
  var BASE_IDS = Object.keys(PIECES);
  function loadCustom() {
    (store.get('chx_custom', []) || []).forEach(function (c) { PIECES[c.id] = { g: c.emoji || '', img: c.img || '', n: [c.name, c.name], v: c.v || 3, fwd: 1, mir: 0, m: c.m || [], custom: 1, ab: c.ab || {}, royal: c.ab && c.ab.royal ? 1 : 0, bomb: c.ab && c.ab.bomb ? 1 : 0 }; });
  }
  loadCustom();
  function pname(t) { var p = PIECES[t]; return p ? (lang === 'en' ? p.n[0] : p.n[1]) : '?'; }

  var vcache = {};
  function vecs(t, f) {
    var key = t + '|' + f.x + ',' + f.y; if (vcache[key]) return vcache[key];
    var P = PIECES[t], out = [], seen = {};
    function add(dx, dy, r, k) { var s = dx + ',' + dy + ',' + r + ',' + k; if (seen[s]) return; seen[s] = 1; out.push({ dx: dx, dy: dy, r: r, k: k }); }
    var rx = -f.y, ry = f.x;   // the owner's "right"
    (P ? P.m : []).forEach(function (m) {
      var a = m[0], b = m[1], r = m[2], k = m[3] || 'b';
      if (P.fwd) {
        var list = P.mir === 0 ? [[a, b]] : [[a, b], [-a, b]];
        list.forEach(function (q) { add(q[0] * rx + q[1] * f.x, q[0] * ry + q[1] * f.y, r, k); });
      } else {
        [[a, b], [b, a]].forEach(function (q) { [1, -1].forEach(function (sx) { [1, -1].forEach(function (sy) { add(q[0] * sx, q[1] * sy, r, k); }); }); });
      }
    });
    return (vcache[key] = out);
  }

  // ---------------- armies, rules, boards → 500 kinds ----------------
  var ARMIES = [
    { id: 'classic', n: ['Classic', 'الكلاسيك'], row: 'R N B Q K B N R', ext: 'C A W F', pawn: 'P', promo: 'Q' },
    { id: 'fairy', n: ['Fairy', 'الخيال'], row: 'R A B Q K B C R', ext: 'M H L Z', pawn: 'P', promo: 'A' },
    { id: 'knights', n: ['Knights', 'الفرسان'], row: 'H N N Q K N N H', ext: 'Z L N G', pawn: 'P', promo: 'H' },
    { id: 'dragons', n: ['Dragons', 'التنانين'], row: 'Y U Ph Q K Ph U Y', ext: 'Kr Dr F W', pawn: 'P', promo: 'Y' },
    { id: 'generals', n: ['Generals', 'الجنرالات'], row: 'I S O Q K O S I', ext: 'N B R W', pawn: 'P', promo: 'O' },
    { id: 'leapers', n: ['Jumpers', 'النطّاطين'], row: 'L Z G Q K G Z L', ext: 'E D Kr Ph', pawn: 'P', promo: 'M' },
    { id: 'cannons', n: ['Cannons', 'المدافع'], row: 'X N E Q K E N X', ext: 'X R B W', pawn: 'P', promo: 'X' },
    { id: 'zombies', n: ['Zombies', 'الزومبي'], row: 'Gh J Bm Q K Bm J Gh', ext: 'J Gh J Bm', pawn: 'J', promo: 'Q' },
    { id: 'dino', n: ['DINOSPEAR', 'داينوسبير'], row: 'Sp Dr T Q K T Dr Sp', ext: 'Bm V D Mn', pawn: 'P', promo: 'Dr' },
    { id: 'chaos', n: ['Chaos', 'الفوضى'], row: '', ext: '', pawn: 'P', promo: 'Q', chaos: 1 }
  ];
  var RULES = [
    { id: 'normal', n: ['Normal', 'عادي'], d: ['Checkmate the king to knock a player out (no need to eat it). Last one standing wins.', 'كش مات للملك بيطلّع اللاعب على طول (مش لازم تاكل الملك). آخر واحد يفضل هو الكسبان.'] },
    { id: 'zombie', n: ['Zombie', 'زومبي'], d: ['Every piece you eat comes back on your side as a 🧟 zombie, on the square you came from.', 'كل قطعة تاكلها بترجع في صفّك 🧟 زومبي في المكان اللي جيت منه.'] },
    { id: 'mutant', n: ['Mutant', 'متحوّل'], d: ['The piece that eats turns into the piece it ate.', 'القطعة اللي بتاكل بتتحوّل للقطعة اللي كلتها.'] },
    { id: 'atomic', n: ['Atomic', 'ذري'], d: ['Eating blows up the square: both pieces and every non-pawn next to it die (kings too!).', 'الأكل بيفجّر المربع: القطعتين وكل اللي جنبهم يموتوا ماعدا العساكر (حتى الملوك!).'] },
    { id: 'fog', n: ['Fog', 'ضباب'], d: ['You only see the squares your pieces can reach or touch.', 'مش بتشوف غير المربعات اللي قطعك توصلها أو جنبها.'] },
    { id: 'koth', n: ['King of the hill', 'ملك التل'], d: ['Bring your king to one of the 4 middle squares and you win at once.', 'وصّل ملكك لواحد من الـ 4 مربعات اللي في النص وتكسب على طول.'] },
    { id: 'double', n: ['Double move', 'نقلتين'], d: ['Everyone plays 2 moves in a row.', 'كل واحد بيلعب نقلتين ورا بعض.'] },
    { id: 'portal', n: ['Portals', 'بوابات'], d: ['The left and right sides are joined: go out of one side and come in from the other.', 'الجنب الشمال واليمين متوصّلين: تخرج من ناحية تدخل من التانية.'] },
    { id: 'holes', n: ['Holes', 'حفر'], d: ['Some squares are holes: nobody can stand on them or pass through.', 'في مربعات حفر: محدش يقف عليها ولا يعدّي منها.'] },
    { id: 'shuffle', n: ['Shuffle', 'عشوائي'], d: ['The back row is shuffled (the same way for everyone).', 'الصف اللي ورا متلخبط (نفس اللخبطة للكل).'] }
  ];
  var BOARDS = [{ w: 8, h: 8 }, { w: 10, h: 10 }, { w: 6, h: 6 }, { w: 12, h: 10 }, { w: 16, h: 12 }];
  function variant(i) {
    var b = BOARDS[i % 5], a = ARMIES[Math.floor(i / 5) % 10], r = RULES[Math.floor(i / 50) % 10];
    return { i: i, b: b, a: a, r: r, name: '#' + (i + 1) + ' ' + T(a.n[0], a.n[1]) + ' · ' + T(r.n[0], r.n[1]) + ' · ' + b.w + '×' + b.h };
  }
  var TOTAL = 500;

  function armyRow(a, w, R) {
    var row, ext;
    if (a.chaos) {
      var pool = BASE_IDS.filter(function (t) { return t !== 'K' && t !== 'P' && !PIECES[t].royal; });
      var pick = function () { return pool[Math.floor(R() * pool.length)]; };
      row = [pick(), pick(), pick(), 'Q', 'K', 0, 0, 0]; row[5] = row[2]; row[6] = row[1]; row[7] = row[0];
      ext = [pick(), pick(), pick(), pick()];
    } else { row = a.row.split(' '); ext = a.ext.split(' '); }
    if (w <= 6) row = [row[0], row[1], row[3], row[4], row[6], row[7]];
    var k = Math.max(0, Math.min(4, Math.round((w - 8) / 2)));
    for (var j = 0; j < k; j++) { row.unshift(ext[j]); row.push(ext[j]); }
    return row;
  }

  // sides: where a player sits and which way is forward
  var SIDES = { bottom: { x: 0, y: -1 }, top: { x: 0, y: 1 }, left: { x: 1, y: 0 }, right: { x: -1, y: 0 } };
  function seatsFor(n) { return n === 2 ? ['bottom', 'top'] : n === 3 ? ['bottom', 'left', 'right'] : ['bottom', 'left', 'top', 'right']; }
  var COLS = [{ bg: '#f8fafc', fg: '#0f172a', n: ['White', 'الأبيض'] }, { bg: '#111827', fg: '#f8fafc', n: ['Black', 'الأسود'] }, { bg: '#ef4444', fg: '#fff', n: ['Red', 'الأحمر'] }, { bg: '#2563eb', fg: '#fff', n: ['Blue', 'الأزرق'] }];

  function place(cells, W, H, side, row, pawn, owner) {
    var aw = row.length, f = SIDES[side], put = function (x, y, t) { if (x >= 0 && y >= 0 && x < W && y < H && t) cells[y * W + x] = { t: t, o: owner, mv: 0 }; };
    for (var k = 0; k < aw; k++) {
      var x, y;
      if (side === 'bottom') { x = Math.floor((W - aw) / 2) + k; y = H - 1; }
      else if (side === 'top') { x = Math.floor((W - aw) / 2) + k; y = 0; }
      else if (side === 'left') { x = 0; y = Math.floor((H - aw) / 2) + k; }
      else { x = W - 1; y = Math.floor((H - aw) / 2) + k; }
      put(x, y, row[k]); put(x + f.x, y + f.y, pawn);
    }
  }

  // cfg: { kind:'var', i } | { kind:'normal' } | { kind:'custom', s:{W,H,cells,holes,rules,players} } ; players 2-4 ; seed
  function newGame(cfg) {
    var n = cfg.players || 2, seed = cfg.seed || 1, R = rng(seed), G;
    if (cfg.kind === 'custom') {
      var s = cfg.s, cells = new Array(s.W * s.H).fill(null), holes = new Array(s.W * s.H).fill(0);
      (s.cells || []).forEach(function (c) { if (PIECES[c[1]] && c[2] < n) cells[c[0]] = { t: c[1], o: c[2], mv: 0 }; });
      (s.holes || []).forEach(function (h) { holes[h] = 1; });
      var rules = {}; (s.rules || []).forEach(function (r) { rules[r] = 1; });
      G = { W: s.W, H: s.H, c: cells, h: holes, r: rules, name: s.name || T('My chess', 'شطرنجي'), promo: s.promo || 'Q', sides: seatsFor(n).slice(0, n) };
    } else {
      var v = cfg.kind === 'normal' ? variant(0) : variant(cfg.i), W = v.b.w, H = v.b.h, rule = v.r.id;
      var row = armyRow(v.a, n > 2 ? Math.min(W, 10) : W, rng(v.i * 7919 + 13));
      if (rule === 'shuffle') { var kk = row.indexOf('K'); var rest = row.filter(function (_, j) { return j !== kk; }); for (var q = rest.length - 1; q > 0; q--) { var j = Math.floor(R() * (q + 1)), tmp = rest[q]; rest[q] = rest[j]; rest[j] = tmp; } var at = Math.floor(R() * row.length); rest.splice(at, 0, 'K'); row = rest; }
      var holes2;
      if (n > 2) { var S = row.length + 6; W = H = S; }
      var cells2 = new Array(W * H).fill(null); holes2 = new Array(W * H).fill(0);
      if (n > 2) { for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if ((x < 3 || x >= W - 3) && (y < 3 || y >= H - 3)) holes2[y * W + x] = 1; }
      var sides = seatsFor(n);
      sides.forEach(function (sd, o) { place(cells2, W, H, sd, row, v.a.pawn, o); });
      if (rule === 'holes') {
        var want = Math.max(2, Math.round(W * H / 18)), tries = 0;
        while (want > 0 && tries++ < 500) {
          var hx = Math.floor(R() * W), hy = 2 + Math.floor(R() * Math.max(1, H - 4)), i1 = hy * W + hx, i2 = (H - 1 - hy) * W + (W - 1 - hx);
          if (cells2[i1] || cells2[i2] || holes2[i1]) continue;
          holes2[i1] = holes2[i2] = 1; want -= 2;
        }
      }
      var rr = {}; if (rule !== 'normal' && rule !== 'holes' && rule !== 'shuffle') rr[rule] = 1;
      G = { W: W, H: H, c: cells2, h: holes2, r: rr, name: cfg.kind === 'normal' ? T('Normal chess', 'الشطرنج العادي') : v.name, promo: v.a.promo, vi: cfg.kind === 'normal' ? -1 : v.i, sides: sides, rule: rule };
    }
    if (cfg.floors && n === 2 && cfg.kind !== 'custom') {   // two floors: floor 1 (bottom rows) has the armies, a gap row, floor 2 (top rows) starts empty
      var W2 = G.W, H1 = G.H, cells = new Array(W2 * (2 * H1 + 1)).fill(null), holes = new Array(W2 * (2 * H1 + 1)).fill(0);
      for (var xx = 0; xx < W2; xx++) holes[H1 * W2 + xx] = 1;
      for (var k2 = 0; k2 < W2 * H1; k2++) { cells[k2 + (H1 + 1) * W2] = G.c[k2]; if (G.h[k2]) holes[k2 + (H1 + 1) * W2] = 1; }
      G.c = cells; G.h = holes; G.H = 2 * H1 + 1; G.fl = H1; G.floors = 1; G.name = '🏢 ' + G.name + T(' · two floors', ' · دورين');
    }
    G.pl = []; for (var p = 0; p < n; p++) G.pl.push({ alive: true, f: SIDES[G.sides[p]], side: G.sides[p], col: COLS[p] });
    G.turn = 0; G.tid = 1; G.left = G.r.double ? 2 : 1; G.n = 0; G.over = false; G.win = -1; G.last = null; G.log = [];
    return G;
  }

  // ---------------- rules engine ----------------
  function step(G, x, y, dx, dy) { var nx = x + dx, ny = y + dy; if (G.r.portal) nx = ((nx % G.W) + G.W) % G.W; if (nx < 0 || ny < 0 || nx >= G.W || ny >= G.H) return -1; return ny * G.W + nx; }
  function gen(G, i) {
    var pc = G.c[i]; if (!pc) return [];
    var P = G.pl[pc.o], W = G.W, x = i % W, y = Math.floor(i / W), out = [], seen = {};
    function push(j) { if (!seen[j]) { seen[j] = 1; out.push(j); } }
    var ab = (PIECES[pc.t] && PIECES[pc.t].ab) || {};
    vecs(pc.t, P.f).forEach(function (v) {
      var cx = x, cy = y, steps = 0, max = v.r || (W + G.H), screen = false;
      while (steps < max) {
        var j = step(G, cx, cy, v.dx, v.dy); if (j < 0 || j === i || G.h[j]) break;
        cx = j % W; cy = Math.floor(j / W); steps++;
        var q = G.c[j];
        if (v.k === 'h') { if (!screen) { if (q) screen = true; continue; } if (q) { if (q.o !== pc.o && !immune(q)) push(j); break; } continue; }
        if (q) { if (q.o !== pc.o && v.k !== 'm' && !immune(q)) push(j); if (ab.ghost) continue; break; }
        if (v.k !== 'c') push(j);
      }
    });
    if (G.floors && !(PIECES[pc.t] && PIECES[pc.t].pawn) && y !== G.fl) {   // jump to the same square on the other floor
      var j2 = (y < G.fl ? y + G.fl + 1 : y - G.fl - 1) * W + x, q2 = G.c[j2];
      if (!G.h[j2] && (!q2 || (q2.o !== pc.o && !immune(q2)))) push(j2);
    }
    if (PIECES[pc.t] && PIECES[pc.t].pawn && !pc.mv) {
      var a = step(G, x, y, P.f.x, P.f.y);
      if (a >= 0 && !G.c[a] && !G.h[a]) { var b = step(G, a % W, Math.floor(a / W), P.f.x, P.f.y); if (b >= 0 && !G.c[b] && !G.h[b]) push(b); }
    }
    return out;
  }
  function immune(c) { return c && PIECES[c.t] && PIECES[c.t].ab && PIECES[c.t].ab.immune; }
  // swallow: eat an enemy next to you without moving (ab.absorb); ab.free = it does not use your move (once per piece per turn)
  function genAbsorb(G, i) {
    var pc = G.c[i], P = pc && PIECES[pc.t], ab = P && P.ab; if (!ab || !ab.absorb) return [];
    if (ab.free && pc.fu === G.tid) return [];
    var W = G.W, x = i % W, y = Math.floor(i / W), out = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; var nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= G.H) continue; var j = ny * W + nx, q = G.c[j]; if (q && q.o !== pc.o && !immune(q)) out.push(j); }
    return out;
  }
  function pseudo(G, p) { var out = []; for (var i = 0; i < G.c.length; i++) { var c = G.c[i]; if (c && c.o === p) { gen(G, i).forEach(function (j) { out.push([i, j, 0]); }); genAbsorb(G, i).forEach(function (j) { out.push([i, j, 1]); }); } } return out; }
  // V03 (14/12): real check + checkmate. A move that leaves your own king attacked is not allowed; no safe move + king attacked =
  // checkmate (that player is out at once, nobody has to eat the king); no safe move + not attacked = stalemate.
  // Atomic keeps the old 'eat the king' way (kings can blow up from far away).
  function chk(G) { return !G.r.atomic; }
  function inCheck(G, p) {
    var kings = {}, any = false; for (var i = 0; i < G.c.length; i++) { var c = G.c[i]; if (c && c.o === p && royal(c)) { kings[i] = 1; any = true; } }
    if (!any) return false;
    for (var k = 0; k < G.c.length; k++) { var d = G.c[k]; if (!d || d.o === p || !G.pl[d.o] || !G.pl[d.o].alive) continue;
      var L = gen(G, k); for (var a = 0; a < L.length; a++) if (kings[L[a]]) return true;
      var A = genAbsorb(G, k); for (var b2 = 0; b2 < A.length; b2++) if (kings[A[b2]]) return true; }
    return false;
  }
  function safe(G, p, f, t, kind) {
    var c0 = G.c, g = { W: G.W, H: G.H, h: G.h, r: G.r, pl: G.pl, fl: G.fl, floors: G.floors, tid: G.tid, c: c0.slice() };
    if (kind) g.c[t] = null; else { g.c[t] = c0[f]; g.c[f] = null; }
    return !inCheck(g, p);
  }
  function allMoves(G, p) { var L = pseudo(G, p); if (!chk(G)) return L; return L.filter(function (m) { return safe(G, p, m[0], m[1], m[2]); }); }
  function genL(G, i) { var L = gen(G, i), pc = G.c[i]; if (!pc || !chk(G)) return L; return L.filter(function (j) { return safe(G, pc.o, i, j, 0); }); }
  function absL(G, i) { var L = genAbsorb(G, i), pc = G.c[i]; if (!pc || !chk(G)) return L; return L.filter(function (j) { return safe(G, pc.o, i, j, 1); }); }
  function hasMove(G, p) { for (var i = 0; i < G.c.length; i++) { var c = G.c[i]; if (c && c.o === p && gen(G, i).length) return true; } return false; }
  function royal(c) { return c && PIECES[c.t] && PIECES[c.t].royal; }
  function out(G, o, ev) { if (!G.pl[o].alive) return; G.pl[o].alive = false; ev.push({ out: o }); for (var i = 0; i < G.c.length; i++) if (G.c[i] && G.c[i].o === o) G.c[i] = null; }
  function kill(G, j, ev) { var q = G.c[j]; if (!q) return; G.c[j] = null; ev.push({ dead: j, t: q.t, o: q.o }); if (royal(q)) out(G, q.o, ev); }
  function explode(G, at, ev) {
    var W = G.W, x = at % W, y = Math.floor(at / W); ev.push({ boom: at });
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; var nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= G.H) continue; var j = ny * W + nx, q = G.c[j]; if (q && !(PIECES[q.t] && PIECES[q.t].pawn)) kill(G, j, ev); }
  }
  function farEdge(G, o, j) { var f = G.pl[o].f, x = j % G.W, y = Math.floor(j / G.W); if (G.floors && f.y) { var ny = y + f.y; return ny < 0 || ny >= G.H || ny === G.fl; } return (f.y < 0 && y === 0) || (f.y > 0 && y === G.H - 1) || (f.x > 0 && x === G.W - 1) || (f.x < 0 && x === 0); }
  function alive(G) { return G.pl.map(function (p, i) { return p.alive ? i : -1; }).filter(function (i) { return i >= 0; }); }

  function apply(G, from, to, kind) {
    var pc = G.c[from], q = G.c[to], ev = [], mover = pc && pc.o; if (!pc) return ev;
    G.last = [from, to]; G.n++; G.log.push([from, to, kind ? 1 : 0]);
    if (kind) {   // swallow without moving
      var ab = PIECES[pc.t].ab || {}; kill(G, to, ev); ev.push({ swallow: from });
      var al0 = alive(G); if (al0.length <= 1) { G.over = true; G.win = al0.length ? al0[0] : -1; return ev; }
      if (ab.free) { pc.fu = G.tid; if (!allMoves(G, mover).length) next(G, mover, ev); } else next(G, mover, ev);
      return ev;
    }
    pc.mv = 1;
    if (q) {
      if (G.r.atomic) { G.c[from] = null; kill(G, to, ev); ev.push({ dead: to, t: pc.t, o: pc.o }); if (royal(pc)) out(G, pc.o, ev); explode(G, to, ev); }
      else {
        var qbomb = PIECES[q.t] && PIECES[q.t].bomb;
        kill(G, to, ev); G.c[to] = pc; G.c[from] = null;
        var pab = PIECES[pc.t].ab || {};
        if (pab.convert && !royal(q)) G.c[from] = { t: q.t, o: mover, mv: 1 };
        else if (G.r.zombie && !royal(q)) G.c[from] = { t: 'J', o: mover, mv: 1 };
        if (G.r.mutant && !royal(q) && !royal(pc) && PIECES[q.t]) pc.t = q.t;
        if (qbomb || (PIECES[pc.t] && PIECES[pc.t].bomb && G.c[to] === pc)) { if (G.c[to] === pc) { G.c[to] = null; ev.push({ dead: to, t: pc.t, o: pc.o }); if (royal(pc)) out(G, pc.o, ev); } explode(G, to, ev); }
      }
    } else { G.c[to] = pc; G.c[from] = null; }
    if (G.c[to] === pc && PIECES[pc.t] && PIECES[pc.t].pawn && farEdge(G, pc.o, to)) { pc.t = G.promo || 'Q'; ev.push({ promo: to }); }
    if (G.r.koth && G.c[to] === pc && royal(pc)) {
      var cx = (G.W - 1) / 2, cy = (G.H - 1) / 2, x = to % G.W, y = Math.floor(to / G.W);
      if (Math.abs(x - cx) <= 0.5 + (G.W % 2 ? 0.5 : 0) && Math.abs(y - cy) <= 0.5 + (G.H % 2 ? 0.5 : 0)) { G.over = true; G.win = mover; ev.push({ hill: mover }); }
    }
    var al = alive(G);
    if (!G.over && al.length <= 1) { G.over = true; G.win = al.length ? al[0] : -1; }
    if (!G.over) next(G, mover, ev);
    if (!G.over && G.n > 600) { G.over = true; G.win = -1; }
    return ev;
  }
  function next(G, mover, ev) {
    ev = ev || [];
    if (G.r.double && G.left > 1 && G.pl[mover].alive && allMoves(G, mover).length) { G.left--; G.tid++; return; }
    var n = G.pl.length, p = G.turn;
    for (var k = 0; k < n; k++) {
      p = (p + 1) % n;
      if (!G.pl[p].alive) continue;
      if (allMoves(G, p).length) { G.turn = p; G.left = G.r.double ? 2 : 1; G.tid++; if (chk(G) && inCheck(G, p)) ev.push({ check: p }); return; }
      if (chk(G) && inCheck(G, p)) {   // checkmate: out now
        ev.push({ mate: p }); out(G, p, ev);
        var al = alive(G); if (al.length <= 1) { G.over = true; G.win = al.length ? al[0] : -1; return; }
      } else if (chk(G) && alive(G).length === 2) { ev.push({ stale: p }); G.over = true; G.win = -1; return; }   // stalemate = draw
    }
    G.over = true; G.win = -1;   // nobody can move: draw
  }
  function visible(G, p) {
    var v = {}, W = G.W;
    for (var i = 0; i < G.c.length; i++) {
      var c = G.c[i]; if (!c || c.o !== p) continue; v[i] = 1;
      var x = i % W, y = Math.floor(i / W);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < G.H) v[ny * W + nx] = 1; }
      gen(G, i).forEach(function (j) { v[j] = 1; });
    }
    return v;
  }

  // ---------------- AI ----------------
  function val(c) { return c ? (PIECES[c.t] ? (royal(c) ? 1000 : PIECES[c.t].v) : 3) : 0; }
  // V02 AI: real look-ahead (alpha-beta, iterative deepening, ~0.7s) for 2 players; 3-4 players keep the quick scorer
  function clone(G) {
    var g = {}; for (var k in G) g[k] = G[k];
    g.c = G.c.map(function (x) { return x ? { t: x.t, o: x.o, mv: x.mv, fu: x.fu } : null; });
    g.pl = G.pl.map(function (q) { var o = {}; for (var k2 in q) o[k2] = q[k2]; return o; });
    g.log = []; g.last = null; return g;
  }
  function evalFor(G, me) {
    if (G.over) return G.win === me ? 1e6 : (G.win === -1 ? 0 : -1e6);
    var s = 0, W = G.W, cx = (W - 1) / 2, cy = (G.H - 1) / 2;
    for (var i = 0; i < G.c.length; i++) {
      var c = G.c[i]; if (!c) continue;
      var v = royal(c) ? 0 : val(c) * 100, x = i % W, y = Math.floor(i / W);
      if (!royal(c)) v += 6 - (Math.abs(x - cx) + Math.abs(y - cy));   // a little centre
      if (PIECES[c.t] && PIECES[c.t].pawn) { var f = G.pl[c.o].f; v += 4 * ((f.y < 0 ? G.H - 1 - y : f.y > 0 ? y : f.x > 0 ? x : W - 1 - x)); }
      s += c.o === me ? v : -v;
    }
    return s;
  }
  function ordered(G, p) {
    var mv = allMoves(G, p);
    mv.forEach(function (m) { var q = G.c[m[1]]; m.o = q ? (royal(q) ? 1e5 : val(q) * 10 - val(G.c[m[0]])) : (m[2] ? 5 : 0); });
    mv.sort(function (a, b) { return b.o - a.o; });
    return mv;
  }
  function ab(G, depth, alpha, beta, me, t0, lim) {
    if (G.over || depth <= 0) return evalFor(G, me);
    if (Date.now() - t0 > lim) throw 'time';
    var p = G.turn, mv = ordered(G, p), maxer = p === me; if (!mv.length) return evalFor(G, me);
    var best = maxer ? -Infinity : Infinity;
    for (var i = 0; i < mv.length; i++) {
      var g = clone(G); apply(g, mv[i][0], mv[i][1], mv[i][2]);
      var v = ab(g, depth - 1, alpha, beta, me, t0, lim);
      if (g.over && g.win === me) v += depth;   // win sooner
      if (maxer) { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; }
      if (beta <= alpha) break;
    }
    return best;
  }
  function aiMove(G, p, level) {
    var alive2 = G.pl.filter(function (q) { return q.alive; }).length;
    if (alive2 > 2 || G.r.fog) { var L = scoreMoves(G, p, 0.6), b0 = null; L.forEach(function (m) { if (!b0 || m.s > b0.s) b0 = m; }); return b0 ? b0.m : null; }
    var root = ordered(G, p); if (!root.length) return null;
    var lim = level === 'easy' ? 120 : G.c.length > 100 ? 500 : 750, maxD = level === 'easy' ? 1 : 6, t0 = Date.now(), bestM = root[0];
    for (var d = 1; d <= maxD; d++) {
      try {
        var bv = -Infinity, bm = null, alpha = -Infinity;
        for (var i = 0; i < root.length; i++) {
          var g = clone(G); apply(g, root[i][0], root[i][1], root[i][2]);
          var v = ab(g, d - 1, alpha, Infinity, p, t0, lim) + Math.random() * 3;
          if (v > bv) { bv = v; bm = root[i]; } if (v > alpha) alpha = v;
        }
        bestM = bm; root.splice(root.indexOf(bm), 1); root.unshift(bm);   // search the best first next time
        if (bv > 5e5) break;
      } catch (e) { if (e !== 'time') throw e; break; }
      if (Date.now() - t0 > lim * 0.5) break;
    }
    return [bestM[0], bestM[1], bestM[2]];
  }
  function scoreMoves(G, p, noise) {
    var mv = allMoves(G, p), res = []; if (!mv.length) return res;
    var hit = {}; for (var i = 0; i < G.c.length; i++) { var c = G.c[i]; if (c && c.o !== p) gen(G, i).forEach(function (j) { hit[j] = 1; }); }
    var mine = {}; for (var k = 0; k < G.c.length; k++) { var d = G.c[k]; if (d && d.o === p) gen(G, k).forEach(function (j) { mine[j] = (mine[j] || 0) + 1; }); }
    mv.forEach(function (m) {
      var pc = G.c[m[0]], q = G.c[m[1]], s = Math.random() * noise;
      if (q) s += val(q) * 10;
      if (m[2]) { s += 4 + (PIECES[pc.t].ab.free ? 6 : 0) + (hit[m[0]] ? val(pc) * 2 : 0); res.push({ m: m, s: s, sac: false, king: royal(q) }); return; }
      if (hit[m[1]]) s -= (royal(pc) ? 5000 : val(pc) * (mine[m[1]] > 1 ? 4 : 8));
      if (hit[m[0]]) s += royal(pc) ? 4000 : val(pc) * 5;
      if (PIECES[pc.t].pawn && farEdge(G, p, m[1])) s += 60;
      if (G.r.atomic && q) { var W = G.W, x = m[1] % W, y = Math.floor(m[1] / W); for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= G.H) continue; var z = G.c[ny * W + nx]; if (z && royal(z)) s += z.o === p ? -8000 : 3000; else if (z && !PIECES[z.t].pawn) s += z.o === p ? -val(z) * 8 : val(z) * 8; } }
      if (G.r.koth && royal(pc)) { var cx = (G.W - 1) / 2, cy = (G.H - 1) / 2; s += (Math.hypot(m[0] % G.W - cx, Math.floor(m[0] / G.W) - cy) - Math.hypot(m[1] % G.W - cx, Math.floor(m[1] / G.W) - cy)) * 3; }
      if (!q && !royal(pc)) { var f = G.pl[p].f, fx = (m[1] % G.W - m[0] % G.W) * f.x + (Math.floor(m[1] / G.W) - Math.floor(m[0] / G.W)) * f.y; s += fx * 0.15; }
      res.push({ m: m, s: s, sac: !!hit[m[1]] && !royal(pc) && val(pc) >= 3 && val(q) < val(pc), king: royal(q) });
    });
    return res;
  }
  // how good was this move? compares it with every other move the player had
  function rate(G, p, from, to, kind) {
    var L = scoreMoves(G, p, 0); if (L.length < 2) return null;
    var best = L.reduce(function (a, b) { return b.s > a.s ? b : a; }), me = L.find(function (x) { return x.m[0] === from && x.m[1] === to && !!x.m[2] === !!kind; }); if (!me) return null;
    var d = best.s - me.s;
    if (me.king) return 'best';
    if (L.some(function (x) { return x.king; }) && !me.king) return 'miss';
    if (d < 1) return me.sac ? 'brill' : (me.king ? 'best' : 'best');
    if (d < 6) return 'great'; if (d < 14) return 'good'; if (d < 25) return 'inacc'; if (d < 45) return 'mistake'; return 'blunder';
  }

  window.CHX = { PIECES: PIECES, BASE_IDS: BASE_IDS, ARMIES: ARMIES, RULES: RULES, BOARDS: BOARDS, TOTAL: TOTAL, COLS: COLS, SIDES: SIDES,
    variant: variant, newGame: newGame, rate: rate, gen: genL, genAbsorb: absL, rawGen: gen, inCheck: inCheck, apply: apply, allMoves: allMoves, aiMove: aiMove, visible: visible, royal: royal, pname: pname,
    seatsFor: seatsFor, place: place, armyRow: armyRow, rng: rng, loadCustom: loadCustom, vcache: function () { vcache = {}; }, store: store, T: T, esc: esc, lang: lang, $: $ };
})();
