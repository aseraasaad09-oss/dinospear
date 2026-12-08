/* DINOSPEAR LUCK EVENTS V01 (9/12) — random events inside every game.
   While you play, now and then something happens: a lucky wheel (win 1-2 of the game's item, or lose one), a mystery box,
   lucky rain, a thief you have to catch, double-or-nothing.
   "Smart" timing so nothing hits everyone at once: every phone picks its own random time (first event after 1.5-4 min of play,
   then every 4-8 min), only counts time while the game is on screen, max 6 events a day per game, and it all runs on the phone —
   no server is called, so a crowd of players never loads the servers.
   Two-player rooms (DSNet): the host rolls the event and sends it to the room, so both players get the same one.
   A game can plug its real items in:  window.DS_LUCK = { item:['شبشب','slipper','👡'], give:function(n){}, take:function(n){return true} }
   Otherwise the win goes into the luck bag (localStorage ds_luck_bag), shown in every event card. */
(function () {
  if (window.DS_LUCK_ON) return; window.DS_LUCK_ON = true;
  var g = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  var s = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  if (g('ds_luck', 'on') === 'off') return;
  var EN = g('aser_lang', 'ar') === 'en', T = function (a, e) { return EN ? e : a; };
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  // the item each game plays with (games can override with window.DS_LUCK.item)
  var ITEMS = [
    [/slipper/, 'شبشب', 'slipper', '👡'], [/zombie/, 'طلقة', 'bullet', '🔫'], [/moto|bike|tuktuk/, 'بنزين', 'fuel', '⛽'], [/chess|boards/, 'نجمة', 'star', '⭐'],
    [/text|duo|tt_/, 'صفحة سحرية', 'magic page', '📜'], [/killer|hide|mm/, 'درع', 'shield', '🛡️'], [/dash|rush/, 'جوهرة', 'gem', '💎'], [/aserworld|town|city/, 'عملة', 'coin', '🪙'],
    [/koshary|falafel|tea/, 'طبق', 'dish', '🍲'], [/balloon|rocket|meteor/, 'نجمة', 'star', '⭐'], [/./, 'عملة حظ', 'lucky coin', '🍀']
  ];
  function item() {
    var h = window.DS_LUCK && window.DS_LUCK.item; if (h) return { ar: h[0], en: h[1], ic: h[2] || '🎁' };
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][0].test(page)) return { ar: ITEMS[i][1], en: ITEMS[i][2], ic: ITEMS[i][3] };
  }
  function bag() { try { return JSON.parse(g('ds_luck_bag', '{}')) || {}; } catch (e) { return {}; } }
  function bagN() { return bag()[page] || 0; }
  function addBag(n) { var b = bag(); b[page] = Math.max(0, (b[page] || 0) + n); s('ds_luck_bag', JSON.stringify(b)); }
  function give(n) { var h = window.DS_LUCK; if (h && h.give) { try { h.give(n); return; } catch (e) {} } addBag(n); }
  function take(n) { var h = window.DS_LUCK; if (h && h.take) { try { return h.take(n) !== false; } catch (e) {} } if (bagN() < n) return false; addBag(-n); return true; }

  // ---- once-a-day cap per game ----
  var day = new Date().toISOString().slice(0, 10), capK = 'ds_luck_day';
  function used() { try { var o = JSON.parse(g(capK, '{}')); return o.d === day ? (o[page] || 0) : 0; } catch (e) { return 0; } }
  function use() { var o; try { o = JSON.parse(g(capK, '{}')); } catch (e) { o = {}; } if (o.d !== day) o = { d: day }; o[page] = (o[page] || 0) + 1; s(capK, JSON.stringify(o)); }

  // ---- UI ----
  function css() {
    if (document.getElementById('dsl-css')) return;
    var st = document.createElement('style'); st.id = 'dsl-css';
    st.textContent = '.dsl-ban{position:fixed;z-index:2147483200;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff;border:0;border-radius:999px;padding:11px 20px;font:900 16px Cairo,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer;animation:dslb .9s ease-in-out infinite alternate}' +
      '@keyframes dslb{to{transform:translateX(-50%) scale(1.07)}}' +
      '.dsl-bg{position:fixed;inset:0;z-index:2147483300;background:rgba(2,6,23,.62);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,system-ui,sans-serif}' +
      '.dsl-box{background:#0f172a;color:#f8fafc;border:2px solid #f59e0b;border-radius:22px;width:min(380px,100%);padding:18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
      '.dsl-box h3{margin:0 0 6px;font-size:22px}.dsl-box p{margin:6px 0;opacity:.85}' +
      '.dsl-b{border:0;border-radius:14px;padding:10px 16px;font:900 16px Cairo,system-ui;color:#fff;background:linear-gradient(135deg,#22c55e,#16a34a);cursor:pointer;margin:4px}.dsl-b.g{background:#334155}' +
      '.dsl-wh{width:220px;height:220px;margin:8px auto;position:relative}.dsl-wh canvas{width:100%;height:100%;transition:transform 3.2s cubic-bezier(.12,.7,.15,1)}' +
      '.dsl-wh:after{content:"▼";position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:26px;color:#f59e0b}' +
      '.dsl-boxes{display:flex;gap:10px;justify-content:center;margin:10px 0}.dsl-boxes button{font-size:44px;background:#1e293b;border:2px solid #475569;border-radius:16px;padding:8px 14px;cursor:pointer}';
    document.head.appendChild(st);
  }
  function modal(html) { css(); var b = document.createElement('div'); b.className = 'dsl-bg'; b.dir = EN ? 'ltr' : 'rtl'; b.innerHTML = '<div class="dsl-box">' + html + '</div>'; document.body.appendChild(b); return b; }
  function it() { var x = item(); return x.ic + ' ' + (EN ? x.en : x.ar); }
  function foot() { if (window.DS_LUCK && window.DS_LUCK.give) return ''; return '<p style="font-size:13px;opacity:.6">' + T('في شنطة الحظ: ', 'Luck bag: ') + bagN() + ' ' + item().ic + '</p>'; }
  function result(b, n) {
    var box = b.querySelector('.dsl-box');
    var msg = n > 0 ? '🎉 ' + T('كسبت ', 'You won ') + n + ' ' + it() : n < 0 ? (take(-n) ? '😱 ' + T('خسرت ', 'You lost ') + (-n) + ' ' + it() : '😅 ' + T('كان المفروض تخسر، بس ماكانش معاك حاجة!', 'You were meant to lose one, but you had nothing!')) : '😐 ' + T('ولا حاجة المرة دي', 'Nothing this time');
    if (n > 0) give(n);
    try { navigator.vibrate && navigator.vibrate(n > 0 ? [60, 40, 60] : 200); } catch (e) {}
    box.innerHTML = '<h3>' + msg + '</h3>' + foot() + '<button class="dsl-b" data-x>' + T('كمّل لعب', 'Keep playing') + '</button><button class="dsl-b g" data-v>🗳️ ' + T('صوّت على إيفنت بكرة', "Vote for tomorrow's event") + '</button>';
    box.querySelector('[data-x]').onclick = function () { b.remove(); };
    box.querySelector('[data-v]').onclick = function () { b.remove(); vote(); };
    var auto = setTimeout(function () { if (b.isConnected) b.remove(); }, 7000);
    box.onpointerdown = function () { clearTimeout(auto); };
  }

  // seeded random, so in a 2-player room both phones see the same spin
  function rng(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var KINDS = {
    wheel: function (r) {
      var seg = [1, 0, 2, -1, 1, 0, 1, -1], col = ['#22c55e', '#64748b', '#f59e0b', '#ef4444', '#22c55e', '#64748b', '#3b82f6', '#ef4444'];
      var b = modal('<h3>🎡 ' + T('لفة عشوائية!', 'Lucky wheel!') + '</h3><p>' + T('ممكن تكسب ', 'You may win ') + it() + T(' أو تخسر واحد', ' or lose one') + '</p><div class="dsl-wh"><canvas width="220" height="220"></canvas></div><button class="dsl-b" data-go>' + T('لفّ!', 'Spin!') + '</button>' + foot());
      var cv = b.querySelector('canvas'), c = cv.getContext('2d'), n = seg.length, a = Math.PI * 2 / n;
      for (var i = 0; i < n; i++) { c.beginPath(); c.moveTo(110, 110); c.arc(110, 110, 106, i * a - Math.PI / 2, (i + 1) * a - Math.PI / 2); c.fillStyle = col[i]; c.fill(); c.save(); c.translate(110, 110); c.rotate(i * a + a / 2 - Math.PI / 2); c.fillStyle = '#fff'; c.font = '900 20px system-ui'; c.textAlign = 'center'; c.fillText(seg[i] > 0 ? '+' + seg[i] : seg[i] < 0 ? '-1' : '0', 70, 7); c.restore(); }
      b.querySelector('[data-go]').onclick = function () {
        this.disabled = true; var k = Math.floor(r() * n);
        cv.style.transform = 'rotate(' + (360 * 5 - (k * 360 / n + 180 / n)) + 'deg)';
        setTimeout(function () { result(b, seg[k]); }, 3300);
      };
    },
    box: function (r) {
      var prizes = [2, 1, -1].sort(function () { return r() - .5; });
      var b = modal('<h3>🎁 ' + T('صندوق غامض', 'Mystery box') + '</h3><p>' + T('اختار صندوق واحد', 'Pick one box') + '</p><div class="dsl-boxes"><button data-i=0>🎁</button><button data-i=1>🎁</button><button data-i=2>🎁</button></div>' + foot());
      b.querySelectorAll('[data-i]').forEach(function (x) { x.onclick = function () { result(b, prizes[+x.getAttribute('data-i')]); }; });
    },
    rain: function () {
      var b = modal('<h3>🌧️ ' + T('مطر حظ!', 'Lucky rain!') + '</h3><p>' + T('السما بتمطر ', 'It is raining ') + it() + '</p>');
      setTimeout(function () { result(b, 1); }, 1200);
    },
    thief: function () {
      var need = 6, got = 0, b = modal('<h3>🦹 ' + T('حرامي!', 'A thief!') + '</h3><p>' + T('حرامي عايز يخطف ', 'A thief wants to grab ') + it() + T(' — دوس عليه 6 مرات في 3 ثواني!', ' — tap him 6 times in 3 seconds!') + '</p><button class="dsl-b" data-t style="font-size:40px;padding:6px 26px">🦹</button><p data-c>0 / 6</p>');
      var t0 = Date.now(), done = false;
      b.querySelector('[data-t]').onclick = function () { if (done) return; got++; b.querySelector('[data-c]').textContent = got + ' / 6'; this.style.transform = 'translate(' + (Math.random() * 40 - 20) + 'px,' + (Math.random() * 20 - 10) + 'px)'; if (got >= need) { done = true; result(b, 1); } };
      setTimeout(function () { if (!done) { done = true; result(b, -1); } }, 3000);
    },
    double: function (r) {
      var b = modal('<h3>🎲 ' + T('دبل ولا لأ؟', 'Double or nothing?') + '</h3><p>' + T('خد 1 ', 'Take 1 ') + it() + T(' مضمون، ولا جرّب حظك: 2 أو ولا حاجة', ' for sure, or risk it: 2 or nothing') + '</p><button class="dsl-b" data-s>' + T('خد 1', 'Take 1') + '</button><button class="dsl-b g" data-r>' + T('جرّب حظك', 'Risk it') + '</button>' + foot());
      b.querySelector('[data-s]').onclick = function () { result(b, 1); };
      b.querySelector('[data-r]').onclick = function () { result(b, r() < .5 ? 2 : 0); };
    }
  };
  var ORDER = ['wheel', 'box', 'wheel', 'rain', 'thief', 'double', 'box', 'wheel'];
  var NAMES = { wheel: ['🎡 العجلة', '🎡 Wheel'], box: ['🎁 الصندوق الغامض', '🎁 Mystery box'], rain: ['🌧️ مطر الحظ', '🌧️ Lucky rain'], thief: ['🦹 الحرامي', '🦹 The thief'], double: ['🎲 دبل ولا لأ', '🎲 Double or nothing'] };
  // ---- votes: players vote today, and tomorrow every game runs the winner most of the time (one small server read a day) ----
  var ROOT = (function () { try { var cs = document.querySelector('script[src*="ds_luck.js"]'); return cs.src.replace(/assets\/js\/ds_luck\.js.*$/, ''); } catch (e) { return '../'; } })();
  var sbc = null;
  function load(src) { return new Promise(function (ok, no) { var x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); }
  function client() {
    if (sbc) return Promise.resolve(sbc);
    var p = Promise.resolve();
    if (!window.supabase) p = p.then(function () { return load(ROOT + 'assets/vendor/supabase-2.45.4.js'); });
    if (!window.ASER_KEY) p = p.then(function () { return load(ROOT + 'key.js'); });
    return p.then(function () { sbc = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: false } }); return sbc; });
  }
  function votes() { return client().then(function (c) { return c.rpc('luck_votes'); }).then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  var WIN = null;
  (function () {
    var today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);   // Cairo day
    try { var w = JSON.parse(g('ds_luck_win', 'null')); if (w && w.d === today) { WIN = w.k; return; } } catch (e) {}
    if (!navigator.onLine || g('ds_play_mode', '') === 'off') return;
    // spread the daily read over the first minutes of play so a crowd never hits the server at the same second
    setTimeout(function () {
      votes().then(function (L) {
        var best = null; L.forEach(function (v) { if (v.yesterday > 0 && (!best || v.yesterday > best.yesterday)) best = v; });
        WIN = best ? best.kind : ''; s('ds_luck_win', JSON.stringify({ d: today, k: WIN }));
      }).catch(function () {});
    }, 5000 + Math.random() * 60000);
  })();
  function vote() {
    var b = modal('<h3>🗳️ ' + T('صوّت على إيفنت بكرة', "Vote for tomorrow's event") + '</h3><p>' + T('الإيفنت اللي ياخد أكتر أصوات النهارده هو اللي هيطلعلك أكتر بكرة في كل الألعاب.', 'The event with the most votes today shows up the most tomorrow in every game.') + '</p><div data-l><p>…</p></div><button class="dsl-b g" data-x>' + T('قفل', 'Close') + '</button>');
    b.querySelector('[data-x]').onclick = function () { b.remove(); };
    function paintV(L) {
      var my = (L[0] || {}).my, tot = L.reduce(function (a, v) { return a + v.today; }, 0) || 1;
      b.querySelector('[data-l]').innerHTML = (WIN ? '<p>🏆 ' + T('النهارده شغال: ', 'Today: ') + (EN ? NAMES[WIN][1] : NAMES[WIN][0]) + '</p>' : '') + L.map(function (v) {
        return '<button class="dsl-b' + (v.kind === my ? '' : ' g') + '" data-k="' + v.kind + '" style="display:flex;justify-content:space-between;width:100%;margin:5px 0"><span>' + (EN ? NAMES[v.kind][1] : NAMES[v.kind][0]) + (v.kind === my ? ' ✓' : '') + '</span><span>' + v.today + ' ' + T('صوت', 'votes') + ' · ' + Math.round(v.today * 100 / tot) + '%</span></button>';
      }).join('');
      b.querySelectorAll('[data-k]').forEach(function (x) { x.onclick = function () {
        client().then(function (c) { return c.rpc('luck_vote_do', { p_kind: x.getAttribute('data-k') }); }).then(function (r) {
          if (r.error) throw r.error; return votes().then(paintV);
        }).catch(function (e) { b.querySelector('[data-l]').insertAdjacentHTML('beforeend', '<p style="color:#fca5a5">' + (/LOGIN/.test(String(e && e.message)) ? T('سجّل دخول الأول علشان تصوّت', 'Sign in to vote') : T('ما عرفناش نسجّل صوتك — جرّب تاني', 'Could not save your vote — try again')) + '</p>'); });
      }; });
    }
    votes().then(paintV).catch(function () { b.querySelector('[data-l]').innerHTML = '<p>' + T('التصويت محتاج نت.', 'Voting needs the internet.') + '</p>'; });
  }

  function run(kind, seed) {
    if (document.querySelector('.dsl-bg,.dsl-ban')) return;
    use(); css();
    var ban = document.createElement('button'); ban.className = 'dsl-ban'; ban.type = 'button';
    ban.textContent = { wheel: '🎡 ', box: '🎁 ', rain: '🌧️ ', thief: '🦹 ', double: '🎲 ' }[kind] + T('إيفنت! دوس هنا', 'Event! Tap here');
    document.body.appendChild(ban);
    var gone = setTimeout(function () { ban.remove(); }, 9000);
    ban.onclick = function () { clearTimeout(gone); ban.remove(); KINDS[kind](rng(seed)); };
  }
  function roll() {
    if (used() >= 6) return;
    var seed = Math.floor(Math.random() * 1e9), kind = WIN && KINDS[WIN] && Math.random() < .6 ? WIN : ORDER[seed % ORDER.length];
    var room = window.DSNet && DSNet.room;
    if (room && !room.left) { if (!room.isHost) return; try { room.send('luck', { k: kind, s: seed }); } catch (e) {} }
    run(kind, seed);
  }
  // listen for the host's events in a 2-player room
  var hooked = null;
  setInterval(function () { var room = window.DSNet && DSNet.room; if (room && room !== hooked) { hooked = room; room.on('luck', function (d) { if (d && KINDS[d.k]) run(d.k, d.s); }); } }, 2000);

  // play-time clock: only while the page is on screen; each phone has its own random gaps
  var left = 90 + Math.random() * 150, last = Date.now();
  setInterval(function () {
    var now = Date.now(), dt = Math.min(5, (now - last) / 1000); last = now;
    if (document.hidden) return;
    left -= dt;
    if (left <= 0) { left = 240 + Math.random() * 240; roll(); }
  }, 1000);
  window.DSLuck = { vote: function () { vote(); }, now: function (k) { run(k || ORDER[Math.floor(Math.random() * ORDER.length)], Math.floor(Math.random() * 1e9)); }, bag: bag };
})();
