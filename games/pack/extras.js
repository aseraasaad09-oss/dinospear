/* ARCADE extras (stage 37 ideas): 🔥 day streak · 📅 today's challenge · 📤 share as emoji · ⭐ rate the game · ⚔️ challenge a friend (same level).
   Loaded after core.js + the games. Only adds to the end card and the list header; the games themselves are untouched. */
(function () {
  var PK = window.PK; if (!PK || PK.extras) return; PK.extras = true;
  var T = PK.T, LS = window.localStorage;
  var get = function (k, d) { try { var v = LS.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  var put = function (k, v) { try { LS.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var DAY = function () { return Math.floor((Date.now() + 2 * 36e5) / 864e5); };   // Cairo day number
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // ---------- 🔥 streak ----------
  function streak() { var d = get('pk_days', []), t = DAY(), n = 0; if (d.indexOf(t) < 0 && d.indexOf(t - 1) < 0) return 0; for (var k = d.indexOf(t) >= 0 ? t : t - 1; d.indexOf(k) >= 0; k--) n++; return n; }
  function markToday() { var d = get('pk_days', []), t = DAY(); if (d.indexOf(t) >= 0) return false; d.push(t); put('pk_days', d.slice(-60)); return true; }
  PK.streak = streak;

  // ---------- 📅 today's challenge: the game of the day, same level for everyone today ----------
  PK.dailyGame = function () { return PK.games[(DAY() * 37) % PK.games.length]; };

  // ---------- seeded level (challenge links + daily) ----------
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var q = location.search, qs = function (k) { var m = q.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; };
  var gid = qs('g'), seed = qs('seed') | 0, vs = qs('vs'), from = qs('from'), daily = /[?&]daily=1/.test(q);
  if (!seed && daily) seed = DAY() * 7919;
  var R0 = Math.random, run0 = PK.run;
  PK.run = function (def, host) { if (seed && host && !host.bot) Math.random = rng(seed); else Math.random = R0; return run0.apply(this, arguments); };

  // ---------- 🪙 SPEAR for ARCADE games (wallet is shared with the whole site) ----------
  function wallet(cb) { if (window.DSWallet) return cb(window.DSWallet); var s = document.createElement('script'); s.src = '../../assets/js/ds_wallet.js?v=V03'; s.onload = function () { if (window.DSWallet) cb(window.DSWallet); }; document.head.appendChild(s); }

  // ---------- end card additions ----------
  var prevEnd = PK.onEnd;
  PK.onEnd = function (win, sc) {
    if (prevEnd) try { prevEnd.apply(this, arguments); } catch (e) {}
    var def = PK.get(gid); if (!def) return;
    var first = markToday(), st = streak(), isDaily = daily || (PK.dailyGame() && PK.dailyGame().id === def.id), dk = 'pk_daily_' + DAY();
    if (isDaily && sc > get(dk, -1)) put(dk, sc);
    wallet(function (W) { W.fromPoints(sc * 10, 'ARCADE ' + def.id, win); if (first && st >= 2) W.add(Math.min(st, 7) * 5, '🔥 streak ' + st); });
    setTimeout(function () { addToCard(def, win, sc, st, first, isDaily); }, 0);
  };

  function addToCard(def, win, sc, st, first, isDaily) {
    var card = document.getElementById('card'); if (!card || card.querySelector('.pkx')) return;
    var box = document.createElement('div'); box.className = 'pkx';
    var rate = get('pk_rate_' + def.id, 0), h = '';
    h += '<p style="margin:6px 0">🔥 ' + T('سلسلة: ', 'Streak: ') + '<b>' + st + '</b> ' + T('يوم', st === 1 ? 'day' : 'days') + (first && st >= 2 ? ' · +' + Math.min(st, 7) * 5 + ' 🪙' : '') + '</p>';
    if (isDaily) h += '<p style="margin:6px 0">📅 ' + T('تحدي النهارده — أحسن نتيجة: ', "Today's challenge — best: ") + '<b>' + get('pk_daily_' + DAY(), sc) + '</b></p>';
    if (vs != null) { var v = +vs || 0; h += '<p style="margin:6px 0">⚔️ ' + esc(from || T('صاحبك', 'Your friend')) + ': <b>' + v + '</b> · ' + (sc > v ? T('🏆 غلبته!', '🏆 You beat them!') : sc === v ? T('🤝 تعادل', '🤝 Draw') : T('😅 لسه، جرّب تاني', '😅 Not yet, try again')) + '</p>'; }
    h += '<div class="pkstars" style="font-size:28px;letter-spacing:4px;margin:4px 0" title="' + T('قيّم اللعبة', 'Rate the game') + '">';
    for (var i = 1; i <= 5; i++) h += '<span data-r="' + i + '" style="cursor:pointer;color:' + (i <= rate ? '#facc15' : '#475569') + '">★</span>';
    h += '</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0">' +
      '<button class="pkshare" style="background:#0ea5e9;font-size:15px">📤 ' + T('شارك النتيجة', 'Share score') + '</button>' +
      '<button class="pkvs" style="background:#9333ea;font-size:15px">⚔️ ' + T('تحدّى صاحبك', 'Challenge a friend') + '</button></div><small class="pkmsg" style="color:#93c5fd"></small>';
    box.innerHTML = h;
    var again = card.querySelector('#again'); card.insertBefore(box, again || null);
    box.querySelector('.pkstars').onclick = function (e) { var r = +(e.target.dataset && e.target.dataset.r); if (!r) return; put('pk_rate_' + def.id, r); [].forEach.call(this.children, function (s, i) { s.style.color = i < r ? '#facc15' : '#475569'; }); msg(T('شكراً! ', 'Thanks! ') + '★'.repeat(r)); };
    var name = PK.name(def), base = location.origin + location.pathname;
    function msg(t) { box.querySelector('.pkmsg').textContent = t; }
    function send(text, url) {
      if (navigator.share) return navigator.share({ title: 'DINOSPEAR', text: text, url: url }).catch(function () {});
      var all = text + '\n' + url; (navigator.clipboard ? navigator.clipboard.writeText(all) : Promise.reject()).then(function () { msg(T('اتنسخ ✔ — الزقه لصاحبك', 'Copied ✔ — paste it to a friend')); }, function () { prompt(T('انسخ ده:', 'Copy this:'), all); });
    }
    box.querySelector('.pkshare').onclick = function () {
      var lvl = Math.max(1, Math.min(10, Math.round(sc / Math.max(1, PK.best(def.id)) * 10))), bar = '🟩'.repeat(lvl) + '⬛'.repeat(10 - lvl);
      send(def.i + ' ' + name + '\n' + (win ? '🏆 ' : '💥 ') + sc + '  ' + bar + '\n🔥 ' + st + (isDaily ? '  📅' : '') + '\n#DINOSPEAR', base + '?g=' + def.id);
    };
    box.querySelector('.pkvs').onclick = function () {
      var s = seed || (Math.floor(R0() * 1e9) + 1), me = ''; try { me = (LS.getItem('ds_nick') || LS.getItem('aser_name') || '').slice(0, 20); } catch (e) {}
      send(T('⚔️ تقدر تغلبني؟ جبت ', '⚔️ Can you beat me? I got ') + sc + T(' في ', ' in ') + def.i + ' ' + name + T(' — نفس المرحلة بالظبط', ' — the exact same level'), base + '?g=' + def.id + '&seed=' + s + '&vs=' + sc + (me ? '&from=' + encodeURIComponent(me) : ''));
    };
  }

  // ---------- list page: streak + today's challenge chip ----------
  if (!gid) addEventListener('DOMContentLoaded', function () {
    var h = document.querySelector('h1') || document.body.firstElementChild; if (!h) return;
    var g = PK.dailyGame(), st = streak(), done = get('pk_daily_' + DAY(), -1), d = document.createElement('div');
    d.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';
    d.innerHTML = '<span class="chip" style="display:inline-block">🔥 ' + T('سلسلتك: ', 'Your streak: ') + st + '</span>' + (done >= 0 ? '<span class="chip" style="display:inline-block">📅 ' + T('تحدي النهارده ✔ ', "Today's challenge ✔ ") + done + '</span>' : '<span class="chip" style="display:inline-block">📅 ' + T('تحدي النهارده: العب «لعبة النهارده» ⭐', "Today's challenge: play the ⭐ game of the day") + '</span>');
    h.parentNode.insertBefore(d, h.nextSibling);
  });
})();
