/* CHESS 500 — screens: menu, list of 500, the board, my chess (builder), piece maker (+ text "AI"), online rooms */
(function () {
  'use strict';
  var X = window.CHX, $ = X.$, T = X.T, esc = X.esc, store = X.store, P = X.PIECES;
  var S = { pl: store.get('chx_pl', 2), vs: store.get('chx_vs', 'ai'), order: store.get('chx_next', 0), done: store.get('chx_done', {}) };
  var HINT = null, G = null, CFG = null, seats = null, sel = -1, busy = false, NET = null, inOrder = false;

  // ---------------- text ----------------
  function txt(id, en, ar) { var e = $(id); if (e) e.textContent = T(en, ar); }
  function texts() {
    txt('tPl', 'Players', 'اللاعيبة'); txt('tVs', 'Against', 'ضد');
    var sv = $('segVs').children; sv[0].textContent = T('🤖 AI', '🤖 الكمبيوتر'); sv[1].textContent = T('👥 Same device', '👥 على نفس الجهاز');
    txt('tPlNote', '3 or 4 players play on a big cross board. In "AI" you are White and the others are the computer.', '3 أو 4 لاعيبة بيلعبوا على بورد كبيرة على شكل صليب. في "الكمبيوتر" إنت الأبيض والباقي الكمبيوتر.');
    txt('tNormal', '♟️ Normal chess', '♟️ الشطرنج العادي'); txt('tNormalS', 'The one you know', 'اللي انت عارفه');
    txt('tFloors', '🏢 Two floors', '🏢 شطرنج الدورين'); txt('tFloorsS', 'Two boards on top of each other: jump up, then come back down', 'بوردتين فوق بعض: نط لفوق وبعدين انزل تاني');
    txt('tRand', '🎲 Random kind', '🎲 نوع عشوائي'); txt('tRandS', 'Any of the 500', 'أي واحد من الـ 500');
    txt('tList', '📜 All 500 kinds', '📜 كل الـ 500 نوع'); txt('tListS', 'Zombie, atomic, fog, portals…', 'زومبي، ذري، ضباب، بوابات…');
    txt('tBuild', '🛠️ My chess', '🛠️ شطرنجي'); txt('tBuildS', 'Your board size, your rules, your pieces', 'مقاس البورد بتاعك، قوانينك، قطعك');
    txt('tMaker', '🎨 Make a piece', '🎨 اعمل قطعة'); txt('tMakerS', 'Draw it or upload a picture, choose its moves', 'ارسمها أو حط صورة، واختار حركاتها');
    txt('tNet', '🌐 Online room', '🌐 أوضة أونلاين'); txt('tNetS', '2, 3 or 4 players', '2 أو 3 أو 4 لاعيبة');
    txt('tCredit', 'Ideas from the "cloud" TikTok collection (zombie-mutant chess, massive board), made as our own game.', 'أفكار من مجموعة "cloud" على تيك توك (شطرنج الزومبي المتحوّل، البورد العملاقة)، اتعملت لعبة بتاعتنا.');
    txt('tListH', '📜 500 kinds', '📜 500 نوع'); $('vq').placeholder = T('Search…', 'دوّر…');
    txt('tBuildH', '🛠️ My chess', '🛠️ شطرنجي'); $('bName').placeholder = T('Name your chess', 'سمّي الشطرنج بتاعك');
    txt('bSave', '💾 Save', '💾 احفظ'); txt('tW', 'Width', 'العرض'); txt('tH', 'Height', 'الطول'); txt('tPl2', 'Players', 'اللاعيبة');
    txt('tTool', 'Tool', 'الأداة'); var bt = $('bTool').children; bt[0].textContent = T('➕ Put', '➕ حط'); bt[1].textContent = T('🧽 Remove', '🧽 شيل'); bt[2].textContent = T('🕳️ Hole', '🕳️ حفرة');
    txt('tOwner', 'Side', 'الصف'); txt('bFill', '♟️ Put the armies', '♟️ حط الجيوش'); txt('bClear', '🗑️ Empty', '🗑️ فضّي');
    txt('bPlay', '▶ Play', '▶ العب'); txt('bOnline', '🌐 Online', '🌐 أونلاين'); txt('tMine', '💾 My saved chess', '💾 الشطرنج اللي حفظته');
    txt('tMakerH', '🎨 Make a piece', '🎨 اعمل قطعة'); txt('tAi', '✨ Write what you want and the piece gets made', '✨ اكتب انت عايز إيه والقطعة تتعمل');
    $('aiP').placeholder = T('e.g. moves like a knight and a rook, swallows the piece next to it without moving and it does not count as a move', 'مثال: بتتحرك زي الحصان والطابية، ولما يكون جنبها قطعة تبلعها من غير ما تتحرك وما تحسبش حركة');
    txt('aiGo', '✨ Make it', '✨ اعملها'); $('mName').placeholder = T('Piece name', 'اسم القطعة'); $('mEmoji').placeholder = '😀';
    txt('tUp', '🖼️ Upload a picture', '🖼️ حط صورة'); txt('tMoves', '🧭 Where it can go', '🧭 تقدر تروح فين');
    var mm = $('mMode').children; mm[0].textContent = T('● Jump', '● نطّة'); mm[1].textContent = T('➤ Slide', '➤ تمشي لآخر الخط');
    var mk = $('mKind').children; mk[0].textContent = T('Move + eat', 'تمشي وتاكل'); mk[1].textContent = T('Move only', 'تمشي بس'); mk[2].textContent = T('Eat only', 'تاكل بس');
    txt('tMirror', 'Same on every side', 'نفس الحاجة في كل الاتجاهات'); txt('mReset', '↺', '↺');
    txt('tMovesHelp', 'The yellow square is your piece; up = forward. Tap a square: green = it jumps there, blue = it keeps going that way until something stops it. Tap again to remove.', 'المربع الأصفر هو قطعتك، ولفوق = قدام. دوس على مربع: أخضر = بتنط عليه، أزرق = بتكمّل في الاتجاه ده لحد ما حاجة توقفها. دوس تاني يتشال.');
    txt('mSave', '💾 Save the piece', '💾 احفظ القطعة'); txt('tMyPieces', '🧩 My pieces', '🧩 قطعي');
    txt('tRoom', '🌐 Online room', '🌐 أوضة أونلاين'); txt('tBots', 'Fill empty seats with AI', 'كمّل الأماكن الفاضية بالكمبيوتر'); txt('rStart', '▶ Start', '▶ ابدأ');
    txt('eAgain', '🔁 Again', '🔁 تاني'); txt('eMenu', '🏠 Menu', '🏠 القائمة'); txt('eNext', '▶ Next kind', '▶ النوع اللي بعده');
  }

  // ---------------- screens ----------------
  var SCR = ['menu', 'list', 'game', 'build', 'maker', 'room'];
  function show(id) { SCR.forEach(function (s) { $(s).hidden = s !== id; }); scrollTo(0, 0); if (id === 'menu') menu(); }
  document.querySelectorAll('[data-back]').forEach(function (b) { b.onclick = function () { show('menu'); }; });

  function seg(el, attr, cur, fn) { Array.prototype.forEach.call(el.children, function (b) { b.classList.toggle('on', String(b.getAttribute(attr)) === String(cur)); b.onclick = function () { fn(b.getAttribute(attr)); }; }); }
  function menu() {
    seg($('segPl'), 'data-n', S.pl, function (v) { S.pl = +v; store.set('chx_pl', S.pl); menu(); });
    seg($('segVs'), 'data-m', S.vs, function (v) { S.vs = v; store.set('chx_vs', v); menu(); });
    txt('tNext', '▶ Next in order', '▶ اللي عليه الدور بالترتيب');
    $('tNextS').textContent = X.variant(S.order % X.TOTAL).name + ' · ' + Object.keys(S.done).length + '/500 ✓';
  }

  // ---------------- list ----------------
  function fillSel() {
    $('vRule').innerHTML = '<option value="">' + esc(T('All rules', 'كل القوانين')) + '</option>' + X.RULES.map(function (r) { return '<option value="' + r.id + '">' + esc(T(r.n[0], r.n[1])) + '</option>'; }).join('');
    $('vArmy').innerHTML = '<option value="">' + esc(T('All armies', 'كل الجيوش')) + '</option>' + X.ARMIES.map(function (a) { return '<option value="' + a.id + '">' + esc(T(a.n[0], a.n[1])) + '</option>'; }).join('');
  }
  function list() {
    var q = $('vq').value.trim().toLowerCase(), r = $('vRule').value, a = $('vArmy').value, h = '';
    for (var i = 0; i < X.TOTAL; i++) {
      var v = X.variant(i); if (r && v.r.id !== r) continue; if (a && v.a.id !== a) continue; if (q && v.name.toLowerCase().indexOf(q) < 0) continue;
      h += '<button data-i="' + i + '" class="' + (S.done[i] ? 'done' : '') + '">' + esc(v.name) + '<small>' + esc(T(v.r.d[0], v.r.d[1])) + '</small></button>';
    }
    $('vlist').innerHTML = h || '<p class="mute">' + esc(T('Nothing found', 'مفيش حاجة')) + '</p>';
  }
  $('vlist').onclick = function (e) { var b = e.target.closest('button'); if (b) startVar(+b.getAttribute('data-i'), false); };
  ['vq', 'vRule', 'vArmy'].forEach(function (id) { $(id).oninput = $(id).onchange = list; });

  // ---------------- start a game ----------------
  function localSeats(n) { var s = []; for (var i = 0; i < n; i++) s.push(S.vs === 'ai' && i > 0 ? 'ai' : 'me'); return s; }
  function startVar(i, order) { inOrder = !!order; begin({ kind: 'var', i: i, players: S.pl, seed: (Math.random() * 1e9) | 0 }, localSeats(S.pl)); }
  $('goFloors').onclick = function () { inOrder = false; begin({ kind: 'normal', floors: true, players: 2, seed: (Math.random() * 1e9) | 0 }, localSeats(2)); };
  $('goNormal').onclick = function () { inOrder = false; begin({ kind: 'normal', players: S.pl, seed: (Math.random() * 1e9) | 0 }, localSeats(S.pl)); };
  $('goNext').onclick = function () { startVar(S.order % X.TOTAL, true); };
  $('goRand').onclick = function () { startVar(Math.floor(Math.random() * X.TOTAL), false); };
  $('goList').onclick = function () { show('list'); list(); };
  $('goBuild').onclick = function () { show('build'); build(); };
  $('goMaker').onclick = function () { show('maker'); maker(); };
  $('goNet').onclick = function () { online({ kind: 'normal' }); };
  // 9/12 chess zone: index.html#maker, #maker=<id> (edit), #build, #list, #play  (+ "&studio" = go back to the studio after saving)
  setTimeout(function deep() {
    var h = decodeURIComponent(location.hash.slice(1)).split('&')[0], k = h.split('=')[0], id = h.split('=')[1];
    if (k === 'maker') { show('maker'); maker(); if (id) { var b = document.querySelector('#mList [data-e="' + id.replace(/[^a-z0-9]/gi, '') + '"]'); if (b) b.click(); } }
    else if (k === 'build') { show('build'); build(); }
    else if (k === 'list') { show('list'); list(); }
    else if (k === 'play') $('goNormal').click();
  }, 0);

  function begin(cfg, st) {
    CFG = cfg; seats = st; G = X.newGame(cfg); sel = -1; busy = false; tally = {}; $('end').hidden = true;
    HINT = null; show('game'); $('gname').textContent = G.name; draw(); loop(); learn(false);
  }
  function mySeat() { if (NET) return seats.indexOf(NET.room.me); return -1; }
  function isMine(p) { if (NET) return seats[p] === NET.room.me; return seats[p] === 'me'; }
  function viewer() {   // whose eyes the board uses (fog + rotation)
    if (NET) return Math.max(0, mySeat());
    if (isMine(G.turn)) return G.turn;
    for (var i = 0; i < seats.length; i++) if (seats[i] === 'me') return i; return 0;
  }

  // ---------------- board drawing ----------------
  function cellPx(W, H, el) { var w = Math.min(innerWidth - 24, 900), h = innerHeight - 190; return Math.max(18, Math.floor(Math.min(w / W, h / H))); }
  function pieceHTML(c, px) {
    var p = P[c.t] || {}, col = X.COLS[c.o] || X.COLS[0], g = safeImg(p.img) ? '<img src="' + p.img + '" alt="">' : esc(p.g || '?');
    var fs = Math.round(px * (p.img ? 1 : (/^[♚♛♜♝♞♟]$/.test(p.g) ? 0.62 : 0.5)));
    return '<div class="pc" style="background:' + col.bg + ';color:' + col.fg + ';--fs:' + fs + 'px;border:2px solid ' + (c.o === 1 ? '#475569' : 'rgba(0,0,0,.35)') + '">' + g + '</div>';
  }
  var ANG = { bottom: 0, top: 180, left: -90, right: 90 };
  function draw(fx) {
    var W = G.W, H = G.H, px = cellPx(W, H), bd = $('bd'), me = viewer(), fog = G.r.fog ? X.visible(G, me) : null;
    var mv = {}, sw = {}; if (sel >= 0) { X.gen(G, sel).forEach(function (j) { mv[j] = 1; }); X.genAbsorb(G, sel).forEach(function (j) { sw[j] = 1; }); }
    bd.style.gridTemplateColumns = 'repeat(' + W + ',' + px + 'px)'; bd.style.gridAutoRows = px + 'px';
    var ang = NET || S.vs === 'local' ? ANG[G.sides[me]] || 0 : 0; bd.style.transform = 'rotate(' + ang + 'deg)'; if (window.CHXUI) window.CHXUI.ang = ang; if (S.shape) bd.setAttribute('data-shape', S.shape); else bd.removeAttribute('data-shape');
    var h = '';
    for (var i = 0; i < W * H; i++) {
      var x = i % W, y = Math.floor(i / W), c = G.c[i], cls = 'sq ' + ((x + y) % 2 ? 'd' : 'l') + (S.shape === 'tri' && (x + y) % 2 ? ' dn' : '');
      if (G.h[i]) { h += '<div class="sq hole" data-i="' + i + '"></div>'; continue; }
      if (fog && !fog[i]) cls += ' fog';
      if (i === sel) cls += ' sel'; if (HINT && i === HINT[1] && sel === HINT[0]) cls += ' hint'; if (G.last && (G.last[0] === i || G.last[1] === i)) cls += ' last';
      if (sw[i]) cls += ' sw'; else if (mv[i]) cls += c ? ' cap' : ' mv';
      if (fx && fx[i]) cls += ' boom';
      h += '<div class="' + cls + '" data-i="' + i + '">' + (c ? '<div style="transform:rotate(' + (-ang) + 'deg);width:100%;height:100%;display:grid;place-items:center">' + pieceHTML(c, px) + '</div>' : '') + '</div>';
    }
    bd.innerHTML = h;
    if (S.v3 && window.CHX3D) CHX3D.draw(G, sel, mv, sw, P, G.last, fog); else if (window.CHX3D) CHX3D.hide();
    $('g3d').classList.toggle('on', !!S.v3);
    var cur = X.COLS[G.turn]; $('tdot').style.background = cur.bg;
    $('ttxt').textContent = G.over ? T('Game over', 'خلصت') : nameOf(G.turn) + (G.r.double ? ' (' + G.left + ')' : '');
    $('plist').innerHTML = G.pl.map(function (p, i) { return '<span class="' + (p.alive ? '' : 'out') + (i === G.turn && !G.over ? ' now' : '') + '"><i class="dot" style="background:' + X.COLS[i].bg + '"></i>' + esc(nameOf(i)) + '</span>'; }).join('');
  }
  function nameOf(i) {
    var c = T(X.COLS[i].n[0], X.COLS[i].n[1]);
    if (NET) { var id = seats[i], p = (NET.room.people || []).find(function (q) { return q.id === id; }); return id === 'ai' ? '🤖 ' + c : (p ? p.n : c) + (id === NET.room.me ? T(' (you)', ' (إنت)') : ''); }
    return (seats[i] === 'ai' ? '🤖 ' : '') + c;
  }

  // ---------------- playing ----------------
  $('bd').onclick = function (e) { var d = e.target.closest('.sq'); if (d) clickSq(+d.getAttribute('data-i')); };
  window.CHXUI = { click: function (i) { clickSq(i); } };
  S.v3 = store.get('chx_3d', false);
  $('g3d').onclick = function () { S.v3 = !S.v3; store.set('chx_3d', S.v3); if (S.v3 && !window.CHX3D) info(T('3D needs internet the first time', 'الـ 3D محتاج نت أول مرة')); draw(); };
  function clickSq(i) {
    if (!G || G.over || busy) return;
    var c = G.c[i];
    if (!isMine(G.turn)) { info(T('Not your turn', 'مش دورك')); return; }
    if (sel >= 0) {
      var sw = X.genAbsorb(G, sel).indexOf(i) >= 0;
      if (sw || X.gen(G, sel).indexOf(i) >= 0) { var f = sel; sel = -1; play(f, i, sw ? 1 : 0, true); return; }
    }
    if (c && c.o === G.turn) { sel = i; info(X.pname(c.t) + abText(c.t)); } else { sel = -1; info(c ? X.pname(c.t) : ''); }
    explain(c ? c.t : null);
    draw();
  };

  // ---- piece explainer: map of where it can go + a sentence ----
  S.shape = store.get('chx_shape', '');
  function shapeSeg() { $('shapeSeg').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-s') === (S.shape || '')); }); }
  $('shapeSeg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; S.shape = b.getAttribute('data-s') || ''; store.set('chx_shape', S.shape); shapeSeg(); if (G) draw(); };
  shapeSeg();
  function explain(t) {
    var box = $('pinfo'), p = t && P[t]; if (!p) { box.hidden = true; return; }
    var R = 4, cells = {}, words = [];
    (p.m || []).forEach(function (m) {
      var a = m[0], b = m[1], r = m[2], k = m[3] || 'b', pts = [];
      if (p.fwd) { pts.push([a, b]); if (p.mir !== 0) pts.push([-a, b]); } else { [[a, b], [b, a]].forEach(function (q) { [1, -1].forEach(function (sx) { [1, -1].forEach(function (sy) { pts.push([q[0] * sx, q[1] * sy]); }); }); }); }
      pts.forEach(function (q) { var n = r || R; for (var s = 1; s <= n; s++) { var x = q[0] * s, y = q[1] * s; if (Math.abs(x) > R || Math.abs(y) > R) break; cells[x + ',' + y] = k === 'm' ? 'mo' : k === 'c' ? 'x' : (r === 1 ? 'j' : 's'); } });
      var line = (r === 1 ? T('jumps to', 'بتنط على') : r ? T('moves up to ' + r + ' squares', 'بتمشي لحد ' + r + ' خانات') : T('slides as far as it can', 'بتنزلق لآخر الخط'));
      var dir = (a === 0 || b === 0) ? T('straight', 'مستقيم') : a === b ? T('diagonally', 'مايل') : T('in an L (' + a + '+' + b + ')', 'على شكل L (' + a + '+' + b + ')');
      if (r === 1) line = (a === 0 || b === 0 ? T('jumps ' + Math.max(a, b) + ' square(s) straight', 'بتنط ' + Math.max(a, b) + ' خانة مستقيم') : a === b ? T('jumps ' + a + ' square(s) diagonally', 'بتنط ' + a + ' خانة مايل') : T('jumps in an L: ' + a + ' + ' + b, 'بتنط على شكل L: ' + a + ' + ' + b)); else line += ' ' + dir;
      if (k === 'm') line += T(' — only to empty squares', ' — لخانات فاضية بس'); if (k === 'c') line += T(' — only to eat', ' — علشان تاكل بس'); if (k === 'h') line += T(' — eats by hopping over one piece', ' — بتاكل بالنط فوق قطعة');
      if (words.indexOf(line) < 0 && words.length < 4) words.push(line);
    });
    var g = '';
    for (var y = R; y >= -R; y--) for (var x = -R; x <= R; x++) g += (x || y) ? '<i class="' + (cells[x + ',' + y] || '') + '"></i>' : '<i class="me"></i>';
    var ab = abText(t).replace(/^ · /, '');
    box.innerHTML = '<div class="pm">' + g + '</div><div><b>' + esc(p.g || '') + ' ' + esc(X.pname(t)) + '</b><p>' + esc(words.join(' • ') || T('moves like a special piece', 'حركتها خاصة')) + (ab ? '<br>' + esc(ab) : '') + (p.fwd ? '<br>' + esc(T('Forward = towards the other side.', 'قدّام = ناحية الخصم.')) : '') + '</p></div>';
    box.hidden = false;
  }
  function abText(t) { var a = P[t] && P[t].ab; if (!a) return ''; var s = []; if (a.absorb) s.push(T('swallows next to it', 'بتبلع اللي جنبها')); if (a.free) s.push(T('free swallow', 'البلع ببلاش')); if (a.ghost) s.push(T('passes through', 'بتعدّي من فوق')); if (a.immune) s.push(T('can\'t be eaten', 'ما بتتاكلش')); if (a.convert) s.push(T('turns what it eats', 'بتحوّل اللي تاكله')); if (a.bomb) s.push(T('explodes', 'بتنفجر')); if (a.royal) s.push(T('royal', 'ملكية')); return s.length ? ' · ' + s.join(' · ') : ''; }
  function info(s) { $('info').textContent = s || ''; }
  var RATE = {
    brill: ['💎', 'Brilliant!!', 'عبقرية!!', '#22d3ee'], best: ['⭐', 'Best move', 'أحسن نقلة', '#22c55e'], great: ['👍', 'Great', 'ممتازة', '#4ade80'],
    good: ['✅', 'Good', 'كويسة', '#a3e635'], inacc: ['⚠️', 'Inaccuracy', 'مش دقيقة', '#facc15'], mistake: ['❓', 'Mistake', 'غلطة', '#fb923c'],
    blunder: ['⛔', 'Blunder', 'بلندر — غلطة فادحة', '#ef4444'], miss: ['🎯', 'Missed win', 'ضيّعت فرصة', '#f472b6']
  };
  var tally = {};
  function sqRect(i) {
    var v = $('v3d'); if (S.v3 && v && !v.hidden) { var r = v.getBoundingClientRect(), w = Math.min(r.width, r.height) / 8; return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height * 0.35, width: w, height: w }; }
    var e = $('bd').querySelector('[data-i="' + i + '"]'); return e && e.getBoundingClientRect();
  }
  function badge(i, r) {
    var R = sqRect(i), d = RATE[r]; if (!R || !d) return;
    var b = document.createElement('div');
    b.setAttribute('style', 'position:fixed;z-index:40;left:' + (R.left + R.width / 2) + 'px;top:' + (R.top - 6) + 'px;transform:translate(-50%,-100%);background:' + d[3] + ';color:#0b1020;font-weight:900;font-size:13px;padding:4px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.4);pointer-events:none;transition:opacity .4s,transform .4s');
    b.textContent = d[0] + ' ' + T(d[1], d[2]); document.body.appendChild(b);
    setTimeout(function () { b.style.opacity = '0'; b.style.transform = 'translate(-50%,-160%)'; }, 1600); setTimeout(function () { b.remove(); }, 2100);
  }
  // the king breaks in two halves when it is eaten
  function breakKing(i, c) {
    var R = sqRect(i); if (!R) return; var px = R.width, html = pieceHTML(c, px);
    [0, 1].forEach(function (h) {
      var d = document.createElement('div');
      d.setAttribute('style', 'position:fixed;z-index:41;left:' + R.left + 'px;top:' + R.top + 'px;width:' + px + 'px;height:' + px + 'px;display:grid;place-items:center;pointer-events:none;clip-path:' + (h ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)') + ';transition:transform 1.3s cubic-bezier(.2,.7,.3,1),opacity 1.3s');
      d.innerHTML = html; document.body.appendChild(d);
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.style.transform = 'translate(' + (h ? 1 : -1) * px * 0.7 + 'px,' + px * 0.9 + 'px) rotate(' + (h ? 28 : -28) + 'deg)'; d.style.opacity = '0'; }); });
      setTimeout(function () { d.remove(); }, 1400);
    });
    var crack = document.createElement('div');
    crack.setAttribute('style', 'position:fixed;z-index:42;left:' + (R.left + px / 2 - 2) + 'px;top:' + R.top + 'px;width:4px;height:' + px + 'px;background:linear-gradient(#fff,#facc15);box-shadow:0 0 14px #facc15;pointer-events:none;transition:opacity .5s');
    document.body.appendChild(crack); setTimeout(function () { crack.style.opacity = '0'; }, 250); setTimeout(function () { crack.remove(); }, 800);
  }
  function play(f, t, k, mine) {
    var who = G.turn, rate = X.rate(G, who, f, t, k), human = seats[who] !== 'ai';
    var ev = X.apply(G, f, t, k), fx = {};
    if (rate && human) { tally[who] = tally[who] || {}; tally[who][rate] = (tally[who][rate] || 0) + 1; }
    ev.forEach(function (e) { if (e.boom != null) { fx[e.boom] = 1; } if (e.out != null) info('💥 ' + nameOf(e.out) + T(' is out!', ' خرج!')); if (e.swallow != null) info('😋 ' + T('Swallowed!', 'اتبلعت!')); });
    ev.forEach(function (e) { if (e.check != null) info('⚠️ ' + T('Check! ', 'كش! ') + nameOf(e.check)); if (e.stale != null) info('🤝 ' + nameOf(e.stale) + T(' has no move: draw', ' ملوش حركة: تعادل')); if (e.mate != null) { G.mated = 1; info('♚ ' + T('Checkmate! ', 'كش مات! ') + nameOf(e.mate) + T(' is out', ' خرج')); } });
    if (mine && NET) NET.room.send('mv', { n: G.n - 1, f: f, t: t, k: k });
    draw(fx);
    ev.forEach(function (e) { if (e.dead != null && P[e.t] && P[e.t].royal) breakKing(e.dead, { t: e.t, o: e.o }); });
    if (rate && (human || rate === 'brill' || rate === 'blunder')) badge(k ? f : t, rate);
    if (G.over) return finish(); loop();
  }
  function loop() {
    if (!G || G.over) return;
    var p = G.turn, ai = seats[p] === 'ai', host = !NET || NET.room.isHost;
    if (ai && host) {
      busy = true; var g0 = G;
      setTimeout(function () { if (G !== g0 || G.over) return; busy = false; var m = X.aiMove(G, p); if (m) play(m[0], m[1], m[2], true); else { G.over = true; finish(); } }, 380);
    } else busy = false;
  }
  function finish() {
    var w = G.win, me = viewer(), won = w >= 0 && isMine(w);
    $('eT').textContent = (G.mated && w >= 0 ? T('Checkmate! ', 'كش مات! ') : '') + (w < 0 ? T('Draw!', 'تعادل!') : (won && (NET || S.vs === 'ai') ? T('You win! 🏆', 'كسبت! 🏆') : nameOf(w) + T(' wins!', ' كسب!')));
    var tl = seats.map(function (s, i) { return tally[i] && s !== 'ai' ? '<div><i class="dot" style="background:' + X.COLS[i].bg + '"></i> ' + Object.keys(RATE).filter(function (r) { return tally[i][r]; }).map(function (r) { return RATE[r][0] + ' ' + tally[i][r]; }).join('  ') + '</div>' : ''; }).join('');
    $('eS').innerHTML = esc(G.name) + (tl ? '<div style="margin-top:8px;line-height:2">' + tl + '</div>' : '');
    if (G.vi != null && G.vi >= 0 && (won || S.vs === 'local')) { S.done[G.vi] = 1; store.set('chx_done', S.done); }
    if (inOrder && G.vi === S.order % X.TOTAL) { S.order = (S.order + 1) % X.TOTAL; store.set('chx_next', S.order); }
    $('eNext').hidden = !inOrder || !!NET; $('eAgain').hidden = !!NET && !NET.room.isHost;
    setTimeout(function () { $('end').hidden = false; }, 600);
  }
  $('eNext').onclick = function () { startVar(S.order % X.TOTAL, true); };
  $('eAgain').onclick = function () { if (NET) return hostStart(); CFG.seed = (Math.random() * 1e9) | 0; begin(CFG, seats); };
  $('eMenu').onclick = function () { $('end').hidden = true; leaveNet(); show('menu'); };
  $('gBack').onclick = function () { if (!G || G.over || confirm(T('Leave this game?', 'تخرج من الدور ده؟'))) { leaveNet(); show('menu'); } };
  $('gHelp').onclick = function () {
    $('hT').textContent = G.name;
    var rules = Object.keys(G.r).map(function (k) { var r = X.RULES.find(function (q) { return q.id === k; }); return r ? '<p><b>' + esc(T(r.n[0], r.n[1])) + ':</b> ' + esc(T(r.d[0], r.d[1])) + '</p>' : ''; }).join('');
    if (G.rule === 'holes' || G.h.some(Boolean)) rules += '<p>🕳️ ' + esc(T('Holes: nobody stands on them or passes through.', 'الحفر: محدش يقف عليها ولا يعدّي منها.')) + '</p>';
    if (!rules) rules = '<p>' + esc(T(X.RULES[0].d[0], X.RULES[0].d[1])) + '</p>';
    var types = {}; G.c.forEach(function (c) { if (c) types[c.t] = 1; });
    rules += '<h3>' + esc(T('Pieces here', 'القطع اللي هنا')) + '</h3>' + Object.keys(types).map(function (t) { return '<p>' + (P[t].img ? '🖼️' : esc(P[t].g)) + ' <b>' + esc(X.pname(t)) + '</b>' + esc(abText(t)) + '</p>'; }).join('');
    rules += '<p>' + esc(T('Tap a piece to see where it can go. Green dot = move, red ring = eat, 😋 = swallow without moving.', 'دوس على قطعة تشوف تروح فين. نقطة خضرا = تتحرك، دايرة حمرا = تاكل، 😋 = تبلع من غير ما تتحرك.')) + '</p>';
    rules += '<p><button class="b s" onclick="document.getElementById(\'help\').hidden=true;CHX_LEARN(true)">♟️ ' + esc(T('Learn chess in 1 minute', 'اتعلم الشطرنج في دقيقة')) + '</button></p>';
    $('hB').innerHTML = rules; $('help').hidden = false;
  };
  $('hX').onclick = function () { $('help').hidden = true; };
  // V2.11.0: chess made easy — 💡 shows a good move (the piece + the square, glowing green), and a 1-minute lesson the first time
  $('gHint').onclick = function () {
    if (!G || G.over || busy || !isMine(G.turn)) return info(T('Wait for your turn', 'استنى دورك'));
    var m = X.aiMove(G, G.turn); if (!m) return;
    HINT = m; sel = m[0]; draw();
    var c = G.c[m[0]], eat = G.c[m[1]];
    info('💡 ' + T('Move your ' + X.pname(c.t) + ' to the glowing green square' + (eat ? ' and eat the ' + X.pname(eat.t) : ''), 'حرّك ' + X.pname(c.t) + ' للمربع الأخضر اللي بينوّر' + (eat ? ' وكُل ' + X.pname(eat.t) : '')));
  };
  var LEARN = [
    ['♚', ['The goal', 'الهدف'], ['Catch the other king so he can\'t run. That\'s it — that\'s the whole game.', 'امسك ملك التاني بحيث ميعرفش يهرب. بس كده — دي اللعبة كلها.']],
    ['♙', ['Pawn (soldier)', 'العسكري'], ['Walks 1 step forward. Eats 1 step diagonally. Reach the end and he becomes a queen!', 'بيمشي خطوة لقدّام. بياكل خطوة بالورب. لو وصل للآخر بيبقى وزير!']],
    ['♜', ['Rook (castle)', 'الطابية'], ['Straight lines: forward, back, left, right — as far as it wants.', 'بتمشي على خط مستقيم: قدّام وورا ويمين وشمال — لأي مسافة.']],
    ['♝', ['Bishop', 'الفيل'], ['Only diagonal lines, as far as it wants.', 'بالورب بس، لأي مسافة.']],
    ['♞', ['Knight (horse)', 'الحصان'], ['Jumps in an L: 2 squares then 1 to the side. It can jump over anything.', 'بينط على شكل حرف L: خطوتين وبعدين واحدة على الجنب. وبينط فوق أي حاجة.']],
    ['♛', ['Queen', 'الوزير'], ['The strongest: rook + bishop together, any direction, any distance.', 'أقوى قطعة: طابية + فيل مع بعض، أي اتجاه، أي مسافة.']],
    ['💡', ['Stuck? Press 💡', 'مش عارف تلعب إيه؟ دوس 💡'], ['Tap any piece to see green dots where it can go. Or press 💡 and the game shows you a good move.', 'دوس على أي قطعة تشوف النقط الخضرا فين تقدر تروح. أو دوس 💡 واللعبة توريك حركة حلوة.']]
  ];
  function learn(force) {
    if (!force && store.get('chx_learn', 0)) return;
    var i = 0;
    function paint() { var l = LEARN[i];
      $('lP').textContent = l[0]; $('lT').textContent = T(l[1][0], l[1][1]); $('lB').textContent = T(l[2][0], l[2][1]);
      $('lD').innerHTML = LEARN.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('');
      $('lN').textContent = i < LEARN.length - 1 ? T('Next', 'التالي') : T('Let\'s play', 'يلا نلعب'); $('lS').textContent = T('Skip', 'تخطّي'); }
    function end() { $('learn').hidden = true; store.set('chx_learn', 1); }
    $('lN').onclick = function () { if (++i >= LEARN.length) end(); else paint(); };
    $('lS').onclick = end; paint(); $('learn').hidden = false;
  }
  window.CHX_LEARN = learn;
  addEventListener('resize', function () { if (G && !$('game').hidden) draw(); if (!$('build').hidden) bdraw(); });

  // ---------------- my chess (builder) ----------------
  // bigger board → more players allowed: up to 63 squares = 2, 64–143 = 3, 144+ = 4
  function maxPl(W, H) { var a = W * H; return a >= 144 ? 4 : a >= 64 ? 3 : 2; }
  var B = store.get('chx_draft', null) || { name: '', W: 8, H: 8, players: 2, rules: [], cells: [], holes: [] }, tool = 'put', owner = 0, brush = 'Q';
  function bsave() { store.set('chx_draft', B); }
  function build() {
    $('bName').value = B.name || ''; $('bW').value = B.W; $('bH').value = B.H; $('bWv').textContent = B.W; $('bHv').textContent = B.H;
    var mp = maxPl(B.W, B.H); if (B.players > mp) B.players = mp;
    $('bPl').innerHTML = [2, 3, 4].map(function (n) { return '<button data-n="' + n + '"' + (n > mp ? ' disabled style="opacity:.3"' : '') + '>' + n + '</button>'; }).join('');
    seg($('bPl'), 'data-n', B.players, function (v) { if (+v > maxPl(B.W, B.H)) return; B.players = +v; if (owner >= B.players) owner = 0; bsave(); build(); });
    $('bPlNote').textContent = T('Bigger board = more players (8×8 → 3, 12×12 → 4)', 'كل ما البورد تكبر يلعب لاعيبة أكتر (8×8 → 3، 12×12 → 4)');
    $('bRules').innerHTML = X.RULES.filter(function (r) { return ['normal', 'holes', 'shuffle'].indexOf(r.id) < 0; }).map(function (r) { return '<label title="' + esc(T(r.d[0], r.d[1])) + '"><input type="checkbox" value="' + r.id + '"' + (B.rules.indexOf(r.id) >= 0 ? ' checked' : '') + '>' + esc(T(r.n[0], r.n[1])) + '</label>'; }).join('');
    if (!$('bTool').querySelector('[data-t=rand]')) { var rb = document.createElement('button'); rb.setAttribute('data-t', 'rand'); rb.style.cssText = 'background:#fff;color:#0b1020'; rb.textContent = T('⬜ Random area', '⬜ منطقة عشوائية'); $('bTool').appendChild(rb); }
    seg($('bTool'), 'data-t', tool, function (v) { tool = v; randA = -1; build(); });
    $('bTip') && ($('bTip').textContent = tool === 'rand' ? T('Tap one corner, then the opposite corner: the area fills with random pieces of the colour you picked.', 'دوس على ركن وبعدين الركن اللي قصاده: المنطقة هتتملي قطع عشوائية باللون اللي اخترته.') : '');
    $('bOwn').innerHTML = X.COLS.slice(0, B.players).map(function (c, i) { return '<button data-o="' + i + '"><i class="dot" style="background:' + c.bg + '"></i></button>'; }).join('');
    seg($('bOwn'), 'data-o', owner, function (v) { owner = +v; build(); });
    $('pal').innerHTML = Object.keys(P).map(function (t) { var p = P[t]; return '<button data-t="' + t + '" title="' + esc(X.pname(t)) + '" class="' + (t === brush ? 'on' : '') + '">' + (safeImg(p.img) ? '<img src="' + p.img + '">' : esc(p.g)) + '</button>'; }).join('');
    $('pal').insertAdjacentHTML('beforeend', '<button id="palNew" type="button" title="' + T('Make a new piece', 'اعمل قطعة جديدة') + '" style="background:#fde68a;color:#0b1020;font-weight:900">➕</button>');
    bdraw(); blist();
  }
  $('pal').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'palNew') { window.__fromBuild = 1; show('maker'); maker(); return; } brush = b.getAttribute('data-t'); tool = 'put'; build(); };
  $('bName').oninput = function () { B.name = $('bName').value; bsave(); };
  $('bRules').onchange = function () { B.rules = Array.prototype.filter.call($('bRules').querySelectorAll('input'), function (i) { return i.checked; }).map(function (i) { return i.value; }); bsave(); };
  function resize(W, H) {
    var cells = [], holes = [];
    B.cells.forEach(function (c) { var x = c[0] % B.W, y = Math.floor(c[0] / B.W); if (x < W && y < H) cells.push([y * W + x, c[1], c[2]]); });
    B.holes.forEach(function (h) { var x = h % B.W, y = Math.floor(h / B.W); if (x < W && y < H) holes.push(y * W + x); });
    B.W = W; B.H = H; B.cells = cells; B.holes = holes; bsave(); build();
  }
  $('bW').oninput = function () { resize(+$('bW').value, B.H); };
  $('bH').oninput = function () { resize(B.W, +$('bH').value); };
  function bdraw() {
    var W = B.W, H = B.H, px = Math.max(16, Math.floor(Math.min(innerWidth - 40, 760) / Math.max(W, H))), at = {}, holes = {};
    B.cells.forEach(function (c) { at[c[0]] = c; }); B.holes.forEach(function (h) { holes[h] = 1; });
    var bd = $('bbd'); bd.style.gridTemplateColumns = 'repeat(' + W + ',' + px + 'px)'; bd.style.gridAutoRows = px + 'px';
    var h = ''; for (var i = 0; i < W * H; i++) { var x = i % W, y = Math.floor(i / W), c = at[i]; h += '<div class="sq ' + (holes[i] ? 'hole' : (x + y) % 2 ? 'd' : 'l') + '" data-i="' + i + '"' + (i === randA ? ' style="outline:4px solid #fff;outline-offset:-4px"' : '') + '>' + (c && P[c[1]] ? pieceHTML({ t: c[1], o: c[2] }, px) : '') + '</div>'; }
    bd.innerHTML = h;
  }
  $('bbd').onclick = function (e) {
    var d = e.target.closest('.sq'); if (!d) return; var i = +d.getAttribute('data-i');
    if (tool === 'rand') {   // V2.22.0 ⬜ white button: tap 2 corners → that area fills with random pieces
      if (randA < 0) { randA = i; bdraw(); return; }
      var W = B.W, x0 = Math.min(randA % W, i % W), x1 = Math.max(randA % W, i % W), y0 = Math.min(Math.floor(randA / W), Math.floor(i / W)), y1 = Math.max(Math.floor(randA / W), Math.floor(i / W));
      var kinds = Object.keys(P).filter(function (t) { return !P[t].royal; }); randA = -1;
      for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
        var j = yy * W + xx; if (B.holes.indexOf(j) >= 0) continue;
        B.cells = B.cells.filter(function (cc) { return cc[0] !== j || (P[cc[1]] && P[cc[1]].royal); });
        if (Math.random() < 0.6 && !B.cells.some(function (cc) { return cc[0] === j; })) B.cells.push([j, kinds[Math.floor(Math.random() * kinds.length)], owner]);
      }
      bsave(); bdraw(); return;
    }
    B.cells = B.cells.filter(function (c) { return c[0] !== i; });
    var hi = B.holes.indexOf(i);
    if (tool === 'hole') { if (hi >= 0) B.holes.splice(hi, 1); else B.holes.push(i); }
    else { if (hi >= 0) B.holes.splice(hi, 1); if (tool === 'put') B.cells.push([i, brush, owner]); }
    bsave(); bdraw();
  };
  var randA = -1;
  $('bClear').onclick = function () { B.cells = []; B.holes = []; bsave(); bdraw(); };
  $('bFill').onclick = function () {
    var cells = new Array(B.W * B.H).fill(null), sides = X.seatsFor(B.players), aw = function (sd) { return sd === 'left' || sd === 'right' ? B.H : B.W; };
    sides.forEach(function (sd, o) { var w = Math.max(6, Math.min(16, aw(sd) - (B.players > 2 ? 4 : 0))); X.place(cells, B.W, B.H, sd, X.armyRow(X.ARMIES[0], w, X.rng(7)), 'P', o); });
    B.cells = []; cells.forEach(function (c, i) { if (c && B.holes.indexOf(i) < 0) B.cells.push([i, c.t, c.o]); }); bsave(); bdraw();
  };
  function setupCfg() { return { kind: 'custom', players: B.players, seed: 1, s: { name: B.name || T('My chess', 'شطرنجي'), W: B.W, H: B.H, cells: B.cells, holes: B.holes, rules: B.rules } }; }
  function hasKings() { var k = {}; B.cells.forEach(function (c) { if (c[2] < B.players && P[c[1]] && P[c[1]].royal) k[c[2]] = 1; }); return Object.keys(k).length >= B.players; }
  $('bPlay').onclick = function () { if (!hasKings()) return alert(T('Every side needs a king (or a royal piece).', 'كل صف لازم يكون عنده ملك (أو قطعة ملكية).')); inOrder = false; begin(setupCfg(), localSeats(B.players)); };
  $('bOnline').onclick = function () { if (!hasKings()) return alert(T('Every side needs a king (or a royal piece).', 'كل صف لازم يكون عنده ملك (أو قطعة ملكية).')); online(setupCfg()); };
  $('bSave').onclick = function () { if (!B.name) { B.name = prompt(T('Name your chess', 'سمّي الشطرنج بتاعك')) || ''; if (!B.name) return; $('bName').value = B.name; } var L = store.get('chx_setups', []); L = L.filter(function (s) { return s.name !== B.name; }); L.unshift(JSON.parse(JSON.stringify(B))); store.set('chx_setups', L.slice(0, 40)); blist(); };
  function blist() {
    var L = store.get('chx_setups', []);
    $('bList').innerHTML = L.length ? L.map(function (s, i) { return '<div class="row"><b>' + esc(s.name) + '</b><span class="mute">' + s.W + '×' + s.H + ' · ' + s.players + ' 👤</span><span><button class="b s" data-o="' + i + '">' + esc(T('Open', 'افتح')) + '</button> <button class="b r" data-x="' + i + '">✕</button></span></div>'; }).join('') : '<p class="mute">' + esc(T('Nothing saved yet', 'لسه ما حفظتش حاجة')) + '</p>';
  }
  $('bList').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; var L = store.get('chx_setups', []);
    if (b.hasAttribute('data-o')) { B = JSON.parse(JSON.stringify(L[+b.getAttribute('data-o')])); bsave(); build(); }
    else if (confirm(T('Delete it?', 'تمسحه؟'))) { L.splice(+b.getAttribute('data-x'), 1); store.set('chx_setups', L); blist(); }
  };

  // ---------------- piece maker ----------------
  var M = { moves: [], ab: {}, mode: 'j', kind: 'b' }, R7 = 7;
  var ABS = [['absorb', 'Swallows the enemy next to it without moving', 'بتبلع العدو اللي جنبها من غير ما تتحرك'], ['free', 'Swallowing does not use your move', 'البلع ما بيحسبش حركة'], ['ghost', 'Passes through pieces', 'بتعدّي من فوق القطع'], ['immune', 'Can\'t be eaten', 'ما بتتاكلش'], ['convert', 'What it eats joins your side', 'اللي تاكله بيبقى في صفّك'], ['bomb', 'Explodes when it eats or is eaten', 'بتنفجر لما تاكل أو تتاكل'], ['royal', 'Royal: if it dies you lose', 'ملكية: لو ماتت تخسر']];
  function maker() {
    seg($('mMode'), 'data-k', M.mode, function (v) { M.mode = v; maker(); });
    seg($('mKind'), 'data-k', M.kind, function (v) { M.kind = v; maker(); });
    $('mAb').innerHTML = ABS.map(function (a) { return '<label><input type="checkbox" value="' + a[0] + '"' + (M.ab[a[0]] ? ' checked' : '') + '>' + esc(T(a[1], a[2])) + '</label>'; }).join('');
    mgrid(); mlist();
  }
  $('mAb').onchange = function () { M.ab = {}; $('mAb').querySelectorAll('input').forEach(function (i) { if (i.checked) M.ab[i.value] = 1; }); };
  function reach() {   // squares each move reaches on an empty board (for the picture)
    var r = {};
    M.moves.forEach(function (m) { var n = m[2] || R7; for (var k = 1; k <= n; k++) { var x = m[0] * k, y = m[1] * k; if (Math.abs(x) > R7 || Math.abs(y) > R7) break; var key = x + ',' + y; if (k === 1) r[key] = { j: m[2] === 1 ? 'j' : 's', k: m[3] }; else if (!r[key]) r[key] = { j: 'r', k: m[3] }; } });
    return r;
  }
  function mgrid() {
    var r = reach(), h = '';
    for (var gy = R7; gy >= -R7; gy--) for (var gx = -R7; gx <= R7; gx++) {
      if (!gx && !gy) { h += '<div class="c">' + (M.img ? '🖼️' : esc($('mEmoji').value || '★')) + '</div>'; continue; }
      var q = r[gx + ',' + gy]; h += '<div data-x="' + gx + '" data-y="' + gy + '" class="' + (q ? q.j + (q.k === 'm' ? ' m' : q.k === 'c' ? ' x' : '') : '') + '"></div>';
    }
    $('mgrid').innerHTML = h;
  }
  function symm(x, y) { var o = [], s = {}; [[x, y], [y, x]].forEach(function (q) { [1, -1].forEach(function (a) { [1, -1].forEach(function (b) { var k = q[0] * a + ',' + q[1] * b; if (!s[k]) { s[k] = 1; o.push([q[0] * a, q[1] * b]); } }); }); }); return o; }
  $('mgrid').onclick = function (e) {
    var d = e.target.closest('[data-x]'); if (!d) return; var x = +d.getAttribute('data-x'), y = +d.getAttribute('data-y');
    var pts = $('mMirror').checked ? symm(x, y) : [[x, y]], has = M.moves.some(function (m) { return m[0] === x && m[1] === y; });
    pts.forEach(function (p) { M.moves = M.moves.filter(function (m) { return !(m[0] === p[0] && m[1] === p[1]); }); if (!has) M.moves.push([p[0], p[1], M.mode === 's' ? 0 : 1, M.kind]); });
    mgrid();
  };
  $('mReset').onclick = function () { M.moves = []; mgrid(); };
  $('mEmoji').oninput = mgrid;
  // drawing
  var cv = $('cv'), cx = cv.getContext('2d'), drawing = false, erase = false;
  function clearCv() { cx.clearRect(0, 0, 160, 160); M.img = ''; }
  $('mClear').onclick = function () { clearCv(); mgrid(); };
  $('mErase').onclick = function () { erase = !erase; $('mErase').classList.toggle('on', erase); };
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 160 / r.width, (e.clientY - r.top) * 160 / r.height]; }
  cv.addEventListener('pointerdown', function (e) { drawing = true; cv.setPointerCapture(e.pointerId); var p = pt(e); cx.beginPath(); cx.moveTo(p[0], p[1]); M.drawn = true; });
  cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pt(e); cx.globalCompositeOperation = erase ? 'destination-out' : 'source-over'; cx.strokeStyle = $('mCol').value; cx.lineWidth = +$('mSize').value; cx.lineCap = cx.lineJoin = 'round'; cx.lineTo(p[0], p[1]); cx.stroke(); });
  addEventListener('pointerup', function () { drawing = false; });
  $('mFile').onchange = function () {
    var f = $('mFile').files[0]; if (!f) return; var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () { clearCv(); var s = Math.min(img.width, img.height); cx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(url); M.drawn = true; mgrid(); };
    img.src = url;
  };
  $('mSave').onclick = function () {
    var name = $('mName').value.trim(); if (!name) return alert(T('Give it a name', 'سمّيها'));
    if (!M.moves.length && !M.ab.absorb) return alert(T('Choose at least one square it can go to', 'اختار مربع واحد على الأقل تروح له'));
    var img = M.drawn ? cv.toDataURL('image/webp', 0.8) : '';
    var v = Math.min(14, Math.round(M.moves.reduce(function (s, m) { return s + (m[2] === 0 ? 2.2 : 0.45); }, 0) + (M.ab.absorb ? 2 : 0) + (M.ab.free ? 2 : 0) + (M.ab.immune ? 4 : 0) + (M.ab.ghost ? 2 : 0)));
    var L = store.get('chx_custom', []), id = M.edit || ('c' + Date.now().toString(36));
    if (!M.edit && L.filter(function (c) { return !c.by; }).length >= 50) return alert(T('You already have 50 pieces (the most). Delete one first.', 'عندك 50 قطعة (ده الأقصى). امسح واحدة الأول.'));
    var old = L.find(function (c) { return c.id === id; }) || {};
    L = L.filter(function (c) { return c.id !== id; }); L.push({ id: id, name: name, emoji: $('mEmoji').value.trim(), img: img, m: M.moves, ab: M.ab, v: Math.max(1, v), about: ($('mAbout') ? $('mAbout').value.trim().slice(0, 200) : old.about || ''), t: Date.now() });
    store.set('chx_custom', L); X.loadCustom(); X.vcache(); alert(T('Saved! It is now in "My chess".', 'اتحفظت! هتلاقيها في "شطرنجي".'));
    M = { moves: [], ab: {}, mode: 'j', kind: 'b' }; $('mName').value = ''; $('mEmoji').value = ''; clearCv(); maker(); if ($('mAbout')) $('mAbout').value = ''; if (/studio/.test(location.hash)) location.href = 'studio.html';
    if (window.__fromBuild) { window.__fromBuild = 0; brush = id; tool = 'put'; X.vcache(); show('build'); build(); }
  };
  function mlist() {
    var L = store.get('chx_custom', []);
    $('mList').innerHTML = L.length ? L.map(function (c) { return '<div class="row" style="justify-content:space-between;margin:4px 0"><span>' + (safeImg(c.img) ? '<img src="' + c.img + '" style="width:32px;height:32px;border-radius:50%;vertical-align:middle">' : esc(c.emoji || '★')) + ' <b>' + esc(c.name) + '</b></span><span><button class="b s" data-e="' + c.id + '">✏️</button> <button class="b r" data-x="' + c.id + '">✕</button></span></div>'; }).join('') : '<p class="mute">' + esc(T('No pieces yet', 'لسه مفيش')) + '</p>';
  }
  $('mList').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; var L = store.get('chx_custom', []);
    if (b.hasAttribute('data-e')) {
      var c = L.find(function (q) { return q.id === b.getAttribute('data-e'); }); if (!c) return;
      M = { moves: JSON.parse(JSON.stringify(c.m)), ab: JSON.parse(JSON.stringify(c.ab || {})), mode: 'j', kind: 'b', edit: c.id };
      $('mName').value = c.name; $('mEmoji').value = c.emoji || ''; clearCv(); if ($('mAbout')) $('mAbout').value = c.about || '';
      if (c.img) { var im = new Image(); im.onload = function () { cx.drawImage(im, 0, 0, 160, 160); M.drawn = true; }; im.src = c.img; }
      maker(); scrollTo(0, 0);
    } else if (confirm(T('Delete this piece?', 'تمسح القطعة دي؟'))) { L = L.filter(function (q) { return q.id !== b.getAttribute('data-x'); }); store.set('chx_custom', L); delete P[b.getAttribute('data-x')]; mlist(); }
  };

  // ---------------- the text "AI": words → piece ----------------
  // Runs on the phone, no internet: it reads what you wrote and turns it into moves + powers.
  var LIKE = [[/(ملك|king)/i, 'K'], [/(وزير|ملكة|queen)/i, 'Q'], [/(طابي|طابية|قلعة|rook|castle)/i, 'R'], [/(فيل|bishop)/i, 'B'], [/(حصان|knight|horse)/i, 'N'], [/(عسكري|جندي|pawn)/i, 'P'], [/(جمل|camel)/i, 'L'], [/(زراف|giraffe)/i, 'G'], [/(حمار وحشي|زيبرا|zebra)/i, 'Z'], [/(تنين|dragon)/i, 'Y'], [/(مدفع|cannon)/i, 'X'], [/(زومبي|zombie)/i, 'J']];
  function toMoves(t) {   // built-in piece moves → explicit editor moves (forward = up)
    var p = P[t], out = []; if (!p) return out;
    p.m.forEach(function (m) { var list = p.fwd ? [[m[0], m[1]], [-m[0], m[1]]] : symm(m[0], m[1]); list.forEach(function (q) { out.push([q[0], q[1], m[2], m[3] || 'b']); }); });
    if (p.pawn) out.push([0, 2, 1, 'm']);
    return out;
  }
  function num(s) { var ar = '٠١٢٣٤٥٦٧٨٩'; s = s.replace(/[٠-٩]/g, function (d) { return ar.indexOf(d); }); var w = { 'واحد': 1, 'واحدة': 1, 'one': 1, 'اتنين': 2, 'خانتين': 2, 'two': 2, 'تلات': 3, 'تلاتة': 3, 'three': 3, 'اربع': 4, 'أربع': 4, 'four': 4, 'خمس': 5, 'five': 5 }; var m = s.match(/(\d+)/); if (m) return Math.min(7, +m[1]); for (var k in w) if (s.indexOf(k) >= 0) return w[k]; return 0; }
  function ai(text) {
    var s = text.toLowerCase(), moves = [], ab = {}, said = [];
    LIKE.forEach(function (l) { if (l[0].test(s)) { moves = moves.concat(toMoves(l[1])); said.push(T('moves like the ', 'بتتحرك زي ') + X.pname(l[1])); } });
    var n = num(s), range = /(لآخر|لاخر|لحد الآخر|مالانهاية|any distance|unlimited|as far|زي ما هي عايزة|بعيد)/i.test(s) ? 0 : (n || 1);
    var fwdOnly = /(قدام بس|لقدام بس|forward only|only forward)/i.test(s), dirs = [];
    if (/(مستقيم|مستقيمة|خط مستقيم|straight|orthogonal|\+)/i.test(s)) dirs.push([1, 0]);
    if (/(مايل|مايلة|قطري|diagonal|x)/i.test(s) && !/(fix|exp)/.test(s)) dirs.push([1, 1]);
    if (/(كل الاتجاهات|كل اتجاه|any direction|all directions|every direction)/i.test(s)) dirs = [[1, 0], [1, 1]];
    if (/(تنط|نطّة|نطة|بتنط|jump|leap)/i.test(s) && n) { symm(n, 0).concat(symm(n, n)).forEach(function (q) { moves.push([q[0], q[1], 1, 'b']); }); said.push(T('jumps ', 'بتنط ') + n); }
    else if (dirs.length) { dirs.forEach(function (d) { symm(d[0], d[1]).forEach(function (q) { moves.push([q[0], q[1], range, 'b']); }); }); said.push((range ? range + T(' squares ', ' خانات ') : T('any distance ', 'لآخر الخط ')) + (dirs.length > 1 ? T('every way', 'في كل الاتجاهات') : dirs[0][1] ? T('diagonally', 'مايل') : T('straight', 'مستقيم'))); }
    else if (fwdOnly) { moves.push([0, 1, range, 'b']); said.push(T('goes forward ', 'بتمشي لقدام ') + (range || T('any distance', 'لآخر الخط'))); }
    if (fwdOnly) moves = moves.filter(function (m) { return m[1] > 0; });
    if (/(يبلع|تبلع|بتبلع|بيبلع|بلع|يلتهم|تلتهم|تاكل اللي جنب|ياكل اللي جنب|اللي جنبها|اللي جنبه|من غير ما تتحرك|من غير ما يتحرك|swallow|absorb|devour|without moving)/i.test(s)) { ab.absorb = 1; said.push(T('swallows the enemy next to it without moving', 'بتبلع العدو اللي جنبها من غير ما تتحرك')); }
    if (/(ما تحسبش|ماتحسبش|ما يحسبش|مش بتحسب|مش بيتحسب|ما تتحسبش|ببلاش|doesn'?t count|does not count|free move|free)/i.test(s)) { ab.free = 1; ab.absorb = 1; said.push(T('and it does not use your move', 'ومش بتحسب حركة')); }
    if (/(تعدي|يعدي|بتعدي|من فوق|تطير|يطير|بتطير|شبح|through|fly|ghost)/i.test(s)) { ab.ghost = 1; said.push(T('passes over pieces', 'بتعدّي من فوق القطع')); }
    if (/(ما تتاكلش|ماتتاكلش|محدش ياكلها|محدش يقدر ياكلها|مش بتتاكل|immune|invincible|can'?t be eaten|cannot be eaten)/i.test(s)) { ab.immune = 1; said.push(T('can\'t be eaten', 'ما بتتاكلش')); }
    if (/(تنفجر|ينفجر|بتنفجر|انفجار|تفجر|explode|bomb|قنبلة)/i.test(s)) { ab.bomb = 1; said.push(T('explodes', 'بتنفجر')); }
    if (/(تحول|يحول|بتحول|تخلي اللي تاكله|في صفها|في صفه|convert|turns? (it|them))/i.test(s)) { ab.convert = 1; said.push(T('what it eats joins your side', 'اللي تاكله يبقى في صفّك')); }
    if (/(لو ماتت|لو مات|لو اتاكلت|تخسر|royal|if it dies)/i.test(s)) { ab.royal = 1; said.push(T('royal: if it dies you lose', 'ملكية: لو ماتت تخسر')); }
    if (/(تاكل بس|ياكل بس|eat only|capture only)/i.test(s)) moves.forEach(function (m) { m[3] = 'c'; });
    if (/(تمشي بس|ما تاكلش|move only)/i.test(s)) moves.forEach(function (m) { m[3] = 'm'; });
    if (!moves.length && !ab.absorb) { moves = toMoves('K'); said.push(T('I did not catch the moves, so it steps 1 square every way — change them below', 'ما فهمتش الحركة، فخليتها خانة واحدة في كل اتجاه — غيّرها تحت')); }
    var seen = {}; moves = moves.filter(function (m) { var k = m.join(','); if (seen[k]) return false; seen[k] = 1; return Math.abs(m[0]) <= R7 && Math.abs(m[1]) <= R7; });
    var em = text.match(/\p{Extended_Pictographic}/u);
    return { moves: moves, ab: ab, said: said, emoji: em ? em[0] : '' };
  }
  $('aiGo').onclick = function () {
    var t = $('aiP').value.trim(); if (!t) return;
    var r = ai(t); M.moves = r.moves; M.ab = r.ab; if (r.emoji && !$('mEmoji').value) $('mEmoji').value = r.emoji;
    if (!$('mName').value) { var w = t.match(/(?:اسمها|اسمه|named|called)\s+(\S+)/i); if (w) $('mName').value = w[1].slice(0, 16); }
    $('aiSay').hidden = false; $('aiSay').innerHTML = '🤖 ' + esc(T('I understood: ', 'فهمت: ')) + esc(r.said.join(' · ')) + '<br>' + esc(T('Check the squares below, then save.', 'بص على المربعات تحت، وبعدين احفظ.'));
    maker();
  };

  // ---------------- safety: everything that comes from another player is checked first ----------------
  var IMG_OK = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/;
  function safeImg(s) { return typeof s === 'string' && s.length < 400000 && IMG_OK.test(s) ? s : ''; }
  function num(v, lo, hi, d) { v = Math.round(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }
  function str(v, n) { return String(v == null ? '' : v).slice(0, n); }
  function cleanPiece(p) {
    if (!p || typeof p !== 'object') return null;
    var ab = {}; ['absorb', 'free', 'ghost', 'immune', 'convert', 'bomb', 'royal'].forEach(function (k) { if (p.ab && p.ab[k]) ab[k] = 1; });
    var m = (Array.isArray(p.m) ? p.m : []).slice(0, 300).map(function (q) { return [num(q[0], -20, 20, 0), num(q[1], -20, 20, 0), num(q[2], 0, 20, 1), ['b', 'm', 'c', 'h'].indexOf(q[3]) >= 0 ? q[3] : 'b']; });
    var n = Array.isArray(p.n) ? p.n : [p.n, p.n];
    return { g: str(p.g, 8), img: safeImg(p.img), n: [str(n[0], 30), str(n[1], 30)], v: num(p.v, 0, 50, 3), fwd: 1, mir: 0, m: m, custom: 1, ab: ab, royal: ab.royal ? 1 : 0, bomb: ab.bomb ? 1 : 0 };
  }
  function cleanCfg(c) {
    if (!c || typeof c !== 'object') return null;
    var o = { kind: ['var', 'normal', 'custom'].indexOf(c.kind) >= 0 ? c.kind : 'normal', players: num(c.players, 2, 4, 2), seed: num(c.seed, 0, 2e9, 1) };
    if (c.i != null) o.i = num(c.i, 0, 499, 0);
    if (c.floors) o.floors = 1;
    if (o.kind === 'custom') {
      var s = c.s || {}, W = num(s.W, 4, 20, 8), H = num(s.H, 4, 20, 8), ok = function (i) { i = num(i, -1, W * H - 1, -1); return i; };
      o.s = { name: str(s.name, 40), W: W, H: H,
        cells: (Array.isArray(s.cells) ? s.cells : []).slice(0, W * H).map(function (q) { return [ok(q[0]), /^[A-Za-z0-9]{1,16}$/.test(q[1]) ? q[1] : 'P', num(q[2], 0, 3, 0)]; }).filter(function (q) { return q[0] >= 0; }),
        holes: (Array.isArray(s.holes) ? s.holes : []).slice(0, W * H).map(ok).filter(function (i) { return i >= 0; }),
        rules: (Array.isArray(s.rules) ? s.rules : []).filter(function (r) { return X.RULES.some(function (q) { return q.id === r; }); }) };
    }
    return o;
  }
  // ---------------- online rooms (2–4) ----------------
  function online(cfg) {
    var go = function () {
      if (!window.DSNet) return alert(T('Online needs internet', 'الأونلاين محتاج نت'));
      DSNet.lobby({ game: 'chess500', title: 'CHESS 500', max: 4, onJoin: function (room) { NET = { room: room, cfg: cfg }; roomScreen(); } });
    };
    if (window.DSNet) return go();
    var s = document.createElement('script'); s.src = '../../assets/js/ds_net.js?v=V13'; s.onload = go; s.onerror = function () { alert(T('Online needs internet', 'الأونلاين محتاج نت')); }; document.head.appendChild(s);
  }
  function what(cfg) { return cfg.kind === 'custom' ? cfg.s.name : cfg.kind === 'var' ? X.variant(cfg.i).name : T('Normal chess', 'الشطرنج العادي'); }
  function roomScreen() {
    var room = NET.room; NET.t0 = Date.now(); show('room');
    if (window.__dsHub) setTimeout(function () { if (!NET || NET.hubGo || !room.isHost || room.people.length < 2 || !$('room') || $('room').hidden) return; NET.hubGo = 1; hostStart(); }, 12500); $('rCode').textContent = room.code; $('rWhat').textContent = what(NET.cfg);
    room.onPeople(function (ppl) {
      if ($('room').hidden && G && !G.over && seats) {   // someone left mid-game → the computer plays for them
        seats = seats.map(function (id) { return id === 'ai' || ppl.some(function (p) { return p.id === id; }) ? id : 'ai'; }); draw(); loop();
      }
      $('rPpl').innerHTML = ppl.map(function (p, i) { return '<div class="row" style="margin:4px 0"><i class="dot" style="background:' + (X.COLS[i] || X.COLS[0]).bg + '"></i><b>' + esc(p.n) + '</b>' + (i === 0 ? ' 👑' : '') + '</div>'; }).join('');
      if (window.__dsHub && room.isHost && !NET.hubGo && ppl.length >= 2 && (ppl.length >= Math.min(4, window.__dsHub.n) || (NET.t0 && Date.now() - NET.t0 > 12000))) { NET.hubGo = 1; setTimeout(hostStart, 600); }   // games zone: start by itself
      $('rHost').hidden = !room.isHost; $('rWait').textContent = room.isHost ? T('2 to 4 players. Send the code to your friends.', 'من 2 لـ 4. ابعت الكود لصحابك.') : T('Waiting for the host to start…', 'مستني صاحب الأوضة يبدأ…');
    });
    room.on('go', function (d) {
      var cfg = cleanCfg(d && d.cfg); if (!cfg || !Array.isArray(d.seats)) return;
      var st = d.seats.slice(0, 4).map(function (x) { return str(x, 64); }); while (st.length < cfg.players) st.push('ai'); st.length = cfg.players;
      (Array.isArray(d.custom) ? d.custom.slice(0, 40) : []).forEach(function (c) { if (c && /^c[a-z0-9]{1,16}$/.test(c.id) && !P[c.id]) { var q = cleanPiece(c.p); if (q) P[c.id] = q; } });
      NET.cfg = cfg; X.vcache(); inOrder = false; begin(cfg, st);
    });
    room.on('mv', function (d) { if (!d || !G || G.over || d.n !== G.n) return; var k = d.k ? 1 : 0, ok = X.allMoves(G, G.turn).some(function (m) { return m[0] === d.f && m[1] === d.t && m[2] === k; }); if (ok) play(d.f, d.t, k, false); });   // only legal moves from the other side
  }
  function hostStart() {
    var room = NET.room, ppl = room.people.slice(0, 4), cfg = JSON.parse(JSON.stringify(NET.cfg));
    var n = $('rBots').checked ? 4 : Math.max(2, ppl.length); if (cfg.kind === 'custom') n = Math.min(cfg.players, Math.max(2, n));
    var st = []; for (var i = 0; i < n; i++) st.push(ppl[i] ? ppl[i].id : 'ai');
    if (st.filter(function (x) { return x !== 'ai'; }).length < 2 && !$('rBots').checked) return alert(T('Wait for a friend, or fill with AI', 'استنى صاحبك، أو كمّل بالكمبيوتر'));
    cfg.players = n; cfg.seed = (Math.random() * 1e9) | 0;
    var custom = []; if (cfg.kind === 'custom') cfg.s.cells.forEach(function (c) { if (P[c[1]] && P[c[1]].custom && !custom.some(function (q) { return q.id === c[1]; })) custom.push({ id: c[1], p: P[c[1]] }); });
    var d = { cfg: cfg, seats: st, custom: custom }; room.send('go', d); NET.cfg = cfg; inOrder = false; begin(cfg, st);
  }
  $('rStart').onclick = hostStart;
  function leaveNet() { if (NET) { try { NET.room.leave(); } catch (e) {} NET = null; } }
  $('rLeave').onclick = function () { leaveNet(); show('menu'); };

  texts(); fillSel(); show('menu');
})();
