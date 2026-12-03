/* DINOSPEAR BOARD GAMES — ONLINE V01
   Play any of the 24 board games with a friend on another device (room code / public rooms, via ../../assets/js/ds_net.js).
   How it stays in sync ("lockstep"): both devices run the same game with the same random seed,
   and every tap of the player whose turn it is gets sent to the other device and replayed there.
   Solo games (Battleship, Code Breaker) become a race: same puzzle for both, first one to win wins. */
(function () {
  if (offline()) return;
  var s = document.createElement('script'); s.src = '../../assets/js/ds_net.js?v=V01'; document.head.appendChild(s);
  var R0 = Math.random, N = null, pend = 0, q = [];   // N = { room, me, gen, p0 }
  var mb = document.createElement('button'); mb.className = 'btn'; mb.type = 'button'; mb.id = 'mNet'; mb.setAttribute('data-online', '1');
  $('m2p').parentNode.insertBefore(mb, $('m2p').nextSibling);
  var chip = document.createElement('div'); chip.id = 'netChip'; chip.style.cssText = 'font-weight:800;margin:6px 0;color:var(--mute)'; $('m2p').parentNode.parentNode.insertBefore(chip, $('m2p').parentNode.nextSibling);
  var tag = document.createElement('div'); tag.id = 'netTag'; tag.style.cssText = 'text-align:center;font-weight:800;margin:4px 0;color:var(--mute)'; $('status').parentNode.insertBefore(tag, $('status'));

  function net() { return X.mode === 'net' && N && N.room && !N.room.left; }
  function opp() { var p = (N.room.people || []).find(function (x) { return x.id !== N.room.me; }); return p ? p.n : T('Friend', 'صاحبك'); }
  function seeded(on) { Math.random = on ? DSNet.rng(on) : R0; }

  // ---------- names / turns / results ----------
  var name0 = X.name, end0 = X.end, turn0 = X.turnText, later0 = X.later, bot0 = X.isBot;
  function soloNet() { return N && N.room && !N.room.left && X.g && X.g.solo && N.inGame; }
  X.isBot = function (p) { return soloNet() ? p === 1 : bot0(p); };
  X.name = function (p) { if (soloNet()) return p ? T('Bot', 'البوت') : T('You', 'إنت'); if (!net()) return name0(p); return p === N.me ? T('You', 'إنت') + ' (' + DSNet.name() + ')' : opp(); };
  X.turnText = function (p, extra) { X.cur = p; return turn0(p, extra); };
  X.later = function (fn, ms) { if (!net()) return later0(fn, ms); var g = X.gen; pend++; setTimeout(function () { pend--; if (g === X.gen && !X.done) fn(); flush(); }, ms || 450); };
  X.end = function (w, note) {
    if (X.done) return; var solo = soloNet();
    end0(w, note); if (!net() && !solo) return;
    if (solo) { N.room.send('fin', { gen: N.gen, w: w, t: Date.now() - N.t0 }); if (w === 0 && !N.lost) $('oT').textContent = T('You finished first! 🏆', 'إنت خلّصت الأول! 🏆'); else if (N.lost) $('oT').textContent = opp() + T(' finished first', ' خلّص قبلك'); return; }
    $('oT').textContent = w === -1 ? T('Draw!', 'تعادل!') : (w === N.me ? T('You win! 🎉', 'كسبت! 🎉') : opp() + T(' wins!', ' كسب!'));
  };

  // ---------- start a game together ----------
  var start0 = startGame, hall0 = showHall, render0 = render;
  function begin(d) {
    if (!N) return; N.gen = d.gen; N.p0 = d.p0; N.me = d.p0 === N.room.me ? 0 : 1; N.t0 = Date.now(); N.lost = false; q = []; pend = 0;
    var g = BG.find(function (x) { return x.id === d.id; }); if (!g) return;
    X.mode = 'net'; seeded(d.seed); start0(g);
    N.inGame = true;   // solo games keep the bot (race: same puzzle for both)
    tagText();
  }
  function tagText() {
    if (!net() || $('play').hidden) { tag.textContent = ''; return; }
    tag.innerHTML = '🌐 ' + DSNet.esc(N.room.code) + ' · ' + (X.g && X.g.solo ? T('Race: same puzzle, first to win wins', 'سباق: نفس اللغز، اللي يكسب الأول يكسب')
      : T('You are ', 'إنت ') + '<span class="pc sm p' + N.me + '" style="display:inline-block;width:16px;height:16px;vertical-align:-3px"></span> ' + T('vs ', 'ضد ') + DSNet.esc(opp()));
  }
  function ask(g, again) {
    if ((N.room.people || []).length < 2) { DSNet.toast(T('Wait for your friend to join (code ', 'استنى صاحبك يدخل (الكود ') + N.room.code + ')'); return; }
    var p0 = again && N.p0 ? (N.room.people.find(function (p) { return p.id !== N.p0; }) || {}).id || N.room.me : N.room.me;   // "again" swaps who starts
    var d = { id: g.id, seed: Math.floor(R0() * 1e9) + 1, p0: p0, gen: (N.gen || 0) + 1 + Math.floor(R0() * 1000) };
    N.room.send('start', d); begin(d);
  }
  startGame = function (g) { if (net()) return ask(g, false); seeded(0); start0(g); };
  showHall = function () { var keep = !!(N && N.room && !N.room.left); if (N) N.inGame = false; seeded(0); hall0(); if (keep) { X.mode = 'net'; render(); } tagText(); };
  render = function () {
    render0();
    mb.textContent = net() ? '🌐 ' + T('Online', 'أونلاين') + ' · ' + N.room.code : '🌐 ' + T('Online (2 devices)', 'أونلاين (جهازين)');
    mb.className = 'btn' + (net() ? ' on' : '');
    if (net()) { $('mBot').className = 'btn'; $('m2p').className = 'btn'; }
    chip.innerHTML = net() ? '🌐 ' + T('Room ', 'الأوضة ') + '<b>' + DSNet.esc(N.room.code) + '</b> · ' + ((N.room.people || []).length > 1 ? T('with ', 'مع ') + DSNet.esc(opp()) + ' — ' + T('pick a game, it opens for both of you', 'اختار لعبة، هتفتح عندكم انتو الاتنين') : T('waiting for your friend… send them the code', 'مستني صاحبك… ابعتله الكود'))
      + ' <button class="btn" type="button" id="netLeave">' + T('Leave room', 'اخرج من الأوضة') + '</button>' : '';
    var lv = $('netLeave'); if (lv) lv.onclick = leaveRoom;
  };
  function leaveRoom() { if (N && N.room) N.room.leave(); N = null; seeded(0); X.mode = store('bg_mode') === '2p' ? '2p' : 'bot'; render(); }
  $('mBot').addEventListener('click', function () { if (N) leaveRoom(); });
  $('m2p').addEventListener('click', function () { if (N) leaveRoom(); });
  $('pNew').onclick = function () { if (N && N.room && !N.room.left) return ask(X.g, true); startGame(X.g); };
  $('oAgain').onclick = $('pNew').onclick;

  mb.onclick = function () {
    if (net()) { X.mode = 'net'; render(); return; }
    if (!window.DSNet) { setTimeout(mb.onclick, 300); return; }
    DSNet.lobby({ game: 'boards', title: 'BOARD GAMES', max: 2, onJoin: function (room) {
      N = { room: room }; X.mode = 'net'; render();
      room.onPeople(function (ppl) {
        if (!N || N.room !== room) return; render(); tagText();
        if (N.had2 && ppl.length < 2) DSNet.toast(T('Your friend left the room', 'صاحبك خرج من الأوضة'), 2500);
        N.had2 = ppl.length > 1;
      });
      room.on('start', function (d) { begin(d); });
      room.on('c', function (d) { if (d.gen === N.gen) { q.push(d.p); flush(); } });
      room.on('fin', function (d) { if (d.gen !== N.gen) return; if (d.w === 0 && !X.done) { N.lost = true; DSNet.toast(opp() + T(' finished first!', ' خلّص قبلك!'), 2500); } });
      DSNet.toast(room.isHost ? T('Room ', 'الأوضة ') + room.code + T(' — send the code to your friend', ' — ابعت الكود لصاحبك') : T('You joined! Pick a game', 'دخلت! اختاروا لعبة'), 3000);
    } });
  };

  // ---------- send my taps, replay the friend's taps ----------
  var AREA = ['board', 'ctrl'];
  function areaOf(el) { for (var i = 0; i < AREA.length; i++) { var a = $(AREA[i]); if (a && a.contains(el)) return a; } return null; }
  function pathOf(el, a) { var p = []; while (el && el !== a) { p.unshift(Array.prototype.indexOf.call(el.parentNode.children, el)); el = el.parentNode; } return [a.id].concat(p); }
  function find(p) { var el = $(p[0]); for (var i = 1; el && i < p.length; i++) el = el.children[p[i]]; return el; }
  function flush() { while (net() && pend === 0 && q.length && !X.done) { var el = find(q.shift()); if (el) el.click(); } }
  // returns false when the tap must be blocked (not my turn / friend's move still playing)
  function mine(el) {
    if (!net() || $('play').hidden) return true;
    var a = areaOf(el); if (!a || X.g.solo || X.done) return true;
    if (X.cur !== N.me || pend > 0 || q.length) { DSNet.toast(T('Wait — it is ', 'استنى — ده دور ') + opp() + T('\'s turn', ''), 1200); return false; }
    N.room.send('c', { gen: N.gen, p: pathOf(el, a) }); return true;
  }
  document.addEventListener('click', function (e) { if (e.isTrusted && !mine(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  X.netTap = function (el) { if (mine(el)) el.click(); };   // same as a real tap (used by the QA bot test)
  X.me = function () { return net() ? N.me : null; };
  X.netInfo = function () { return N ? { me: N.me, gen: N.gen, code: N.room.code, pend: pend, q: q.length } : null; };
  render();
})();
