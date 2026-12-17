/* DINOSPEAR FUN V01 (V2.12.0, 13/12) — the "keep playing" layer on every page (loaded by rotate.js and world/).
   - Motion: soft page enter/leave, press feedback, click ripples, celebration bursts. Off with ⚙ "less motion" (ds_motion=less)
     or the system's reduced-motion setting.
   - Play time: only time you really play counts (page visible + a touch/key in the last minute).
     Every 10 minutes = a gift chest (signed in: real coins from the server; signed out: ⭐ stars on this device).
   - Levels from total time, 12 achievements, and the weekly top-20 of the players who play the most (prizes for the top 10).
   - Settings: motion, sounds, the side button. Server part: sql/play_rewards_v01.sql. */
// V2.13: drawn Blender icons instead of emoji (ds_icons.js), on every page that has the fun layer
(function () { try { if (window.DSIcons || document.getElementById('dsIconsJs')) return; var me = document.currentScript, b = me && me.src ? me.src.split('assets/js/')[0] : '../'; var f = document.createElement('script'); f.id = 'dsIconsJs'; f.src = b + 'assets/js/ds_icons.js?v=V01'; f.defer = true; (document.head || document.documentElement).appendChild(f); } catch (e) { } })();

(function () {
  'use strict';
  if (window.DSFun || /\/versions\//.test(location.pathname)) return;
  var me = document.currentScript, BASE = (me && me.src) ? me.src.split('assets/js/')[0] : '../';
  var g = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  var st = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var gj = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var EN = g('aser_lang', 'ar') === 'en', T = function (a, e) { return EN ? e : a; };
  var LESS = g('ds_motion', '') === 'less' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SND = g('ds_fun_snd', 'on') !== 'off';
  var CHIP = g('ds_fun_chip', 'on') !== 'off';
  var day = function (t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  var fmt = function (n) { return Math.round(+n || 0).toLocaleString(EN ? 'en' : 'ar-EG'); };

  // ---------- styles (motion graphics) ----------
  var css = '' +
    '@keyframes dsfIn{from{opacity:0;transform:translateY(8px) scale(.995)}to{opacity:1;transform:none}}' +
    '@keyframes dsfPop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}' +
    '@keyframes dsfBob{0%,100%{transform:translateY(-50%) rotate(-6deg)}50%{transform:translateY(-58%) rotate(6deg)}}' +
    '@keyframes dsfunRip{to{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
    '@keyframes dsfShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg) scale(1.05)}40%{transform:rotate(12deg) scale(1.1)}60%{transform:rotate(-8deg) scale(1.15)}80%{transform:rotate(8deg) scale(1.2)}}' +
    '@keyframes dsfShine{from{background-position:-200% 0}to{background-position:200% 0}}' +
    '@keyframes dsfDrop{from{transform:translate(-50%,-120%)}to{transform:translate(-50%,0)}}' +
    (LESS ? '' : 'body.dsf-in{animation:dsfIn .38s cubic-bezier(.2,.8,.2,1) both}body.dsf-out{transition:opacity .16s,transform .16s;opacity:0;transform:scale(.99)}' +
      'button,.btn,.b,[role=button]{transition:transform .12s ease,filter .12s ease}button:active,.btn:active,.b:active,[role=button]:active{transform:scale(.96);filter:brightness(1.12)}') +
    '.dsfun-rip{position:fixed;width:120px;height:120px;border-radius:50%;pointer-events:none;z-index:2147483600;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(255,255,255,0) 70%);transform:translate(-50%,-50%) scale(.1);animation:dsfunRip .5s ease-out forwards}' +
    '#dsfChip{position:fixed;left:0;top:30%;transform:translateY(-50%);z-index:2147483000;width:40px;height:48px;border:0;border-radius:0 16px 16px 0;padding:0;cursor:pointer;display:grid;place-items:center;font:900 13px system-ui,sans-serif;color:#fff;background:linear-gradient(160deg,#7c3aed,#2563eb);box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:.86}' +
    '@media (max-height:480px){#dsfChip{top:20%;width:32px;height:36px}}' +
    '#dsfChip:hover{opacity:1}#dsfChip .r{position:absolute;inset:4px 6px 4px 4px;border-radius:50%;background:conic-gradient(#facc15 var(--p,0%),rgba(255,255,255,.18) 0)}#dsfChip .r:after{content:"";position:absolute;inset:4px;border-radius:50%;background:#1e1b4b}' +
    '#dsfChip b{position:relative;z-index:1}#dsfChip.ready{opacity:1;background:linear-gradient(160deg,#f59e0b,#ef4444);' + (LESS ? '' : 'animation:dsfBob 1.1s ease-in-out infinite') + '}#dsfChip.ready .r{display:none}#dsfChip.ready b{font-size:22px}' +
    '#dsfChip i{position:absolute;top:3px;right:4px;width:9px;height:9px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px #fff;display:none}#dsfChip.ready i{display:block}' +
    '.dsf-bg{position:fixed;inset:0;z-index:2147483100;background:rgba(2,6,23,.62);backdrop-filter:blur(6px);display:grid;place-items:center;padding:14px;font-family:system-ui,"Segoe UI",Tahoma,sans-serif}' +
    '.dsf-box{width:min(520px,100%);max-height:88vh;overflow:auto;border-radius:24px;background:linear-gradient(180deg,#1e1b4b,#0f172a);color:#f8fafc;padding:16px;box-shadow:0 30px 80px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.12);' + (LESS ? '' : 'animation:dsfPop .35s cubic-bezier(.2,.9,.3,1.3) both') + '}' +
    '.dsf-box h2{margin:0 0 4px;font-size:22px}.dsf-box .mu{opacity:.75;font-size:13px}.dsf-box .dsf-bar{height:12px;padding:0;display:block;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0}.dsf-box .dsf-bar i{display:block;height:12px;border-radius:9px;background:linear-gradient(90deg,#facc15,#f97316,#facc15);background-size:200% 100%;' + (LESS ? '' : 'animation:dsfShine 2.5s linear infinite') + '}' +
    '.dsf-tabs{display:flex;gap:6px;margin:10px 0}.dsf-tabs button{flex:1;border:0;border-radius:12px;padding:9px 4px;font:800 14px inherit;background:rgba(255,255,255,.08);color:#e2e8f0;cursor:pointer}.dsf-tabs button.on{background:#facc15;color:#1e1b4b}' +
    '.dsf-kv{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.dsf-kv div{background:rgba(255,255,255,.07);border-radius:14px;padding:8px;text-align:center}.dsf-kv b{display:block;font-size:20px}.dsf-kv small{opacity:.7;font-size:12px}' +
    '.dsf-go{width:100%;border:0;border-radius:16px;padding:13px;margin-top:10px;font:900 17px inherit;cursor:pointer;color:#1e1b4b;background:linear-gradient(90deg,#facc15,#fb923c)}.dsf-go[disabled]{opacity:.45;cursor:default}' +
    '.dsf-ach{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}.dsf-ach div{border-radius:14px;padding:8px;text-align:center;background:rgba(255,255,255,.06);font-size:12px}.dsf-ach div.on{background:linear-gradient(160deg,rgba(250,204,21,.28),rgba(249,115,22,.18));box-shadow:inset 0 0 0 1px rgba(250,204,21,.5)}.dsf-ach div:not(.on) span{filter:grayscale(1);opacity:.45}.dsf-ach span{display:block;font-size:28px}' +
    '.dsf-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;margin:4px 0;background:rgba(255,255,255,.05)}.dsf-row.me{background:rgba(250,204,21,.2)}.dsf-row .n{width:30px;font-weight:900;text-align:center}.dsf-row .x{flex:1;font-weight:800}' +
    '.dsf-set{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border-radius:12px;background:rgba(255,255,255,.05);margin:6px 0}.dsf-set button{border:0;border-radius:10px;padding:8px 12px;font:800 13px inherit;cursor:pointer;background:#334155;color:#fff}.dsf-set button.on{background:#22c55e}' +
    '.dsf-toast{position:fixed;left:50%;top:10px;z-index:2147483200;transform:translate(-50%,0);padding:10px 18px;border-radius:999px;font:900 15px system-ui,sans-serif;color:#1e1b4b;background:linear-gradient(90deg,#fde68a,#facc15,#fde68a);background-size:200% 100%;box-shadow:0 10px 30px rgba(0,0,0,.4);' + (LESS ? '' : 'animation:dsfDrop .45s cubic-bezier(.2,.9,.3,1.3) both,dsfShine 2s linear infinite') + '}' +
    '.dsf-chest{font-size:90px;text-align:center;margin:10px 0;' + (LESS ? '' : 'animation:dsfShake .8s ease-in-out') + '}';
  var sEl = document.createElement('style'); sEl.id = 'dsFunCss'; sEl.textContent = css; (document.head || document.documentElement).appendChild(sEl);

  // ---------- sound ----------
  var AC = null;
  function tone(notes, type) {
    if (!SND) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      notes.forEach(function (f, i) { var o = AC.createOscillator(), v = AC.createGain(), t0 = AC.currentTime + i * .09;
        o.type = type || 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(.12, t0 + .02); v.gain.exponentialRampToValueAtTime(.0001, t0 + .3);
        o.connect(v).connect(AC.destination); o.start(t0); o.stop(t0 + .32); }); } catch (e) {}
  }

  // ---------- celebration burst (canvas confetti + coins) ----------
  function burst(x, y, n, emoji) {
    if (LESS) return;
    var c = document.createElement('canvas'), W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1);
    c.width = W * d; c.height = H * d; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483300';
    document.body.appendChild(c); var k = c.getContext('2d'); k.scale(d, d);
    var cols = ['#facc15', '#f97316', '#22c55e', '#38bdf8', '#a855f7', '#f43f5e'], P = [];
    x = x == null ? W / 2 : x; y = y == null ? H / 2 : y;
    for (var i = 0; i < (n || 90); i++) { var a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, c: cols[i % cols.length], e: emoji && i % 5 === 0 ? emoji : null, w: 6 + Math.random() * 6 }); }
    var t0 = performance.now();
    (function fr(now) { var t = (now - t0) / 1000; k.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; k.save(); k.globalAlpha = Math.max(0, 1 - t / 1.8); k.translate(p.x, p.y); k.rotate(p.r);
        if (p.e) { k.font = '22px serif'; k.fillText(p.e, -11, 8); } else { k.fillStyle = p.c; k.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); } k.restore(); });
      if (t < 1.8) requestAnimationFrame(fr); else c.remove(); })(t0);
  }
  function toast(msg, ms) {
    var t = document.createElement('div'); t.className = 'dsf-toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, ms || 2600);
  }

  // ---------- page enter / leave + ripples ----------
  function ready(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }
  ready(function () {
    if (!LESS && !document.body.classList.contains('dsf-in')) { document.body.classList.add('dsf-in'); setTimeout(function () { document.body.classList.remove('dsf-in'); }, 450); }
  });
  addEventListener('pageshow', function (e) { if (e.persisted && document.body) document.body.classList.remove('dsf-out'); });
  document.addEventListener('pointerdown', function (e) {
    if (LESS) return; var b = e.target && e.target.closest && e.target.closest('button,.btn,a,[role=button]'); if (!b || b.closest('canvas')) return;
    var r = document.createElement('span'); r.className = 'dsfun-rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(function () { r.remove(); }, 520);
  }, { passive: true });
  document.addEventListener('click', function (e) {   // soft leave: only plain same-site links nobody else handled
    if (LESS || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || /^(javascript|mailto|tel):/.test(a.getAttribute('href'))) return;
    e.preventDefault(); document.body.classList.add('dsf-out'); setTimeout(function () { location.href = u.href; }, 150);
  });

  // ---------- play time ----------
  var P = gj('ds_fun', {}); P.total = P.total || 0; P.stars = P.stars || 0; P.ach = P.ach || {}; P.games = P.games || {}; P.chests = P.chests || 0;
  if (P.d !== day()) { P.d = day(); P.today = 0; P.opened = 0; }
  function save() { st('ds_fun', JSON.stringify(P)); }
  var lastIn = Date.now(), unsent = 0;
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { addEventListener(ev, function () { lastIn = Date.now(); }, { passive: true, capture: true }); });
  var mm = 0; addEventListener('mousemove', function () { var n = Date.now(); if (n - mm > 2000) { mm = n; lastIn = n; } }, { passive: true });
  var gm = location.pathname.match(/\/(games|town|world|app)\/([^\/]+)/); if (gm) { P.games[gm[2].replace(/\.html$/, '')] = 1; }
  var TWO = /versus|duo|duel|boards|colors/.test(location.pathname);
  function level(min) { return Math.floor(Math.sqrt((min + Object.keys(P.ach).length * 10) / 5)) + 1; }
  function lvlFloor(L) { return 5 * (L - 1) * (L - 1); }
  var lvl0 = level(P.total / 60);
  var ACH = [
    ['first', '🎮', ['أول 10 دقايق', 'First 10 minutes'], function () { return P.total >= 600; }],
    ['hour', '⏰', ['ساعة لعب', 'One hour'], function () { return P.total >= 3600; }],
    ['five', '🔥', ['5 ساعات', '5 hours'], function () { return P.total >= 18000; }],
    ['twenty', '💎', ['20 ساعة', '20 hours'], function () { return P.total >= 72000; }],
    ['chest1', '🎁', ['أول صندوق', 'First chest'], function () { return P.chests >= 1; }],
    ['chest25', '🏴‍☠️', ['25 صندوق', '25 chests'], function () { return P.chests >= 25; }],
    ['games5', '🧭', ['جرّبت 5 ألعاب', 'Tried 5 games'], function () { return Object.keys(P.games).length >= 5; }],
    ['games20', '🗺️', ['جرّبت 20 لعبة', 'Tried 20 games'], function () { return Object.keys(P.games).length >= 20; }],
    ['two', '🤝', ['لعبت مع صاحبك', 'Played with a friend'], function () { return !!P.two; }],
    ['streak3', '📅', ['3 أيام ورا بعض', '3 days in a row'], function () { var s = gj('ds_streak', {}); return (s.best || s.n || 0) >= 3; }],
    ['streak7', '🏅', ['أسبوع كامل', 'A full week'], function () { var s = gj('ds_streak', {}); return (s.best || s.n || 0) >= 7; }],
    ['night', '🌙', ['سهران بتلعب', 'Night owl'], function () { var h = new Date().getHours(); return P.today >= 300 && (h >= 23 || h < 4); }]
  ];
  function checkAch() {
    ACH.forEach(function (a) { if (!P.ach[a[0]] && a[3]()) { P.ach[a[0]] = Date.now(); toast(a[1] + ' ' + T('إنجاز جديد: ', 'New badge: ') + T(a[2][0], a[2][1]), 3200); tone([660, 880, 1320]); burst(innerWidth / 2, 60, 60, a[1]); } });
  }
  function chestsReady() { return Math.max(0, Math.min(12, Math.floor(P.today / 600)) - P.opened); }
  setInterval(function () {
    if (document.hidden || Date.now() - lastIn > 60000) return;
    P.total += 5; P.today += 5; unsent += 5; if (TWO) { P.twoSec = (P.twoSec || 0) + 5; if (P.twoSec >= 120) P.two = 1; }
    var L = level(P.total / 60); if (L > lvl0) { lvl0 = L; toast('⭐ ' + T('مستوى جديد! ', 'Level up! ') + L, 3200); tone([523, 659, 784, 1046]); burst(null, innerHeight / 3, 120); }
    if (P.today % 600 === 0) { tone([784, 988]); paintChip(true); }
    if (P.today % 60 === 0) checkAch();
    save(); paintChip();
  }, 5000);

  // ---------- server (signed in) ----------
  var SB = null, sbTry = null;
  function hasSession() { try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return true; } catch (e) {} return false; }
  function sb(anon) {
    if (SB) return Promise.resolve(SB); if (!anon && !hasSession()) return Promise.resolve(null); if (sbTry) return sbTry;
    function load(src) { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = s.onerror = ok; document.head.appendChild(s); }); }
    sbTry = (window.supabase ? Promise.resolve() : load(BASE + 'assets/vendor/supabase-2.45.4.js')).then(function () { return window.ASER_KEY ? 0 : load(BASE + 'key.js'); }).then(function () {
      if (!window.supabase || !window.ASER_KEY) return null;
      SB = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); return SB; });
    return sbTry;
  }
  function rpc(fn, a) { return sb(fn === 'play_top' || fn === 'play_pool').then(function (c) { if (!c) throw new Error('LOGIN'); return c.rpc(fn, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }); }
  setInterval(function () { if (unsent < 30 || !hasSession()) return; var s = Math.min(75, unsent); rpc('play_ping', { p_sec: s }).then(function () { unsent = Math.max(0, unsent - s); }, function () { unsent = Math.min(unsent, 600); }); }, 60000);

  // ---------- side button ----------
  var chip = null;
  function paintChip(pulse) {
    if (!CHIP || !document.body) return;
    if (!chip) { chip = document.createElement('button'); chip.id = 'dsfChip'; chip.type = 'button'; chip.setAttribute('aria-label', T('جوايزي', 'My rewards')); chip.innerHTML = '<span class="r"></span><b></b><i></i>'; chip.onclick = function () { open(); }; document.body.appendChild(chip); }
    var rd = chestsReady() > 0;
    chip.classList.toggle('ready', rd); chip.querySelector('b').textContent = rd ? '🎁' : level(P.total / 60);
    chip.style.setProperty('--p', Math.round((P.today % 600) / 6) + '%');
    chip.title = rd ? T('صندوق هدية جاهز!', 'A gift chest is ready!') : T('المستوى ', 'Level ') + level(P.total / 60);
  }
  ready(function () { paintChip(); checkAch(); });

  // ---------- panel ----------
  var tab = 'me';
  function open(t) {
    tab = t || tab; var old = document.querySelector('.dsf-bg'); if (old) old.remove();
    var bg = document.createElement('div'); bg.className = 'dsf-bg'; bg.onclick = function (e) { if (e.target === bg) bg.remove(); };
    var box = document.createElement('div'); box.className = 'dsf-box'; bg.appendChild(box); document.body.appendChild(bg);
    var L = level(P.total / 60), lo = lvlFloor(L), hi = lvlFloor(L + 1), xp = P.total / 60 + Object.keys(P.ach).length * 10, pct = Math.max(3, Math.min(100, (xp - lo) / (hi - lo) * 100));
    var h = '<h2>⭐ ' + T('المستوى ', 'Level ') + L + '</h2><div class="dsf-bar"><i style="width:' + pct + '%"></i></div><div class="mu">' + T('كل ما تلعب أكتر، مستواك بيعلى وبتفتح صناديق وإنجازات.', 'The more you play, the higher your level — and more chests and badges.') + '</div>' +
      '<div class="dsf-tabs">' + [['me', '🎁 ' + T('الهدايا', 'Gifts')], ['ach', '🏅 ' + T('الإنجازات', 'Badges')], ['top', '🏆 ' + T('الأوائل', 'Top')], ['set', '⚙ ' + T('إعدادات', 'Settings')]].map(function (x) { return '<button data-t="' + x[0] + '"' + (tab === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div><div id="dsfBody"></div>' +
      '<button class="dsf-go" style="background:rgba(255,255,255,.1);color:#fff" id="dsfX">' + T('رجوع للعب', 'Back to playing') + '</button>';
    box.innerHTML = h;
    box.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { open(b.getAttribute('data-t')); }; });
    box.querySelector('#dsfX').onclick = function () { bg.remove(); };
    var body = box.querySelector('#dsfBody');
    if (tab === 'me') {
      var rd = chestsReady(), next = 600 - (P.today % 600);
      body.innerHTML = '<div class="dsf-kv"><div><b>' + fmt(P.today / 60) + '</b><small>' + T('دقيقة النهارده', 'min today') + '</small></div><div><b>' + fmt(P.total / 60) + '</b><small>' + T('دقيقة كلهم', 'min in total') + '</small></div><div><b>' + fmt(P.stars) + ' ⭐</b><small>' + T('نجوم', 'stars') + '</small></div></div>' +
        '<div class="dsf-chest" id="dsfC">' + (rd ? '🎁' : '📦') + '</div>' +
        '<div class="mu" style="text-align:center">' + (rd ? T('عندك ' + rd + ' صندوق جاهز!', rd + ' chest(s) ready!') : P.opened >= 12 ? T('خلّصت صناديق النهارده — تعالى بكره 😉', 'All of today\'s chests are open — come back tomorrow 😉') : T('الصندوق الجاي بعد ' + Math.ceil(next / 60) + ' دقيقة لعب', 'Next chest in ' + Math.ceil(next / 60) + ' min of play')) + '</div>' +
        '<button class="dsf-go" id="dsfOpen"' + (rd ? '' : ' disabled') + '>🎁 ' + T('افتح الصندوق', 'Open the chest') + '</button>' +
        (hasSession() ? '' : '<div class="mu" style="margin-top:8px;text-align:center">' + T('من غير حساب الصندوق بيدّيك نجوم. سجّل دخول عشان يدّيك فلوس حقيقية 🪙', 'Without an account a chest gives stars. Sign in to get real coins 🪙') + '</div>');
      var ob = body.querySelector('#dsfOpen'); if (ob) ob.onclick = function () { openChest(ob); };
      if (hasSession()) rpc('play_state').then(function (s) { if (s && s.last_week && document.contains(body)) { var w = s.last_week; body.insertAdjacentHTML('afterbegin', '<div class="dsf-row me"><span class="n">🏆</span><span class="x">' + T('مبروك! كنت رقم ' + w.rank + ' الأسبوع اللي فات وكسبت ' + fmt(w.coins) + ' 🪙', 'You were #' + w.rank + ' last week and won ' + fmt(w.coins) + ' 🪙') + '</span></div>'); } }, function () {});
    } else if (tab === 'ach') {
      body.innerHTML = '<div class="dsf-ach">' + ACH.map(function (a) { return '<div class="' + (P.ach[a[0]] ? 'on' : '') + '"><span>' + a[1] + '</span>' + T(a[2][0], a[2][1]) + '</div>'; }).join('') + '</div><div class="mu" style="margin-top:8px">' + T('كل إنجاز بيزوّد مستواك.', 'Every badge raises your level.') + '</div>';
    } else if (tab === 'top') {
      body.innerHTML = '<div class="mu">' + T('أكتر ناس لعبوا الأسبوع ده. الجايزة بتكبر لوحدها مع كل لاعب جديد، وبتتوزع يوم الاتنين: الأول 40%، التاني 25%، التالت 15%، ومن الرابع للعاشر الباقي.', 'Who played the most this week. The prize grows by itself with every new player and is shared every Monday: 1st 40%, 2nd 25%, 3rd 15%, 4th–10th the rest.') + '</div><div class="dsf-kv" id="dsfPool" style="margin:8px 0"></div><div id="dsfTop"><div class="mu" style="padding:10px">…</div></div>';
      rpc('play_pool').then(function (p) { var el = body.querySelector('#dsfPool'); if (!el || !p) return; var P0 = +p.pool;
        el.innerHTML = '<div><b>' + fmt(P0) + ' 🪙</b><small>' + T('الجايزة دلوقتي', 'Prize now') + '</small></div><div><b>' + fmt(p.players) + '</b><small>' + T('لاعب الأسبوع ده', 'players this week') + '</small></div><div><b>🥇 ' + fmt(Math.floor(P0 * .4)) + '</b><small>' + T('للأول', 'for 1st') + '</small></div>'; }, function () {});
      var medal = ['🥇', '🥈', '🥉'];
      rpc('play_top', { p_week: 0 }).then(function (l) {
        var el = body.querySelector('#dsfTop'); if (!el) return;
        el.innerHTML = (l && l.length) ? l.map(function (r) { return '<div class="dsf-row' + (r.me ? ' me' : '') + '"><span class="n">' + (medal[r.rank - 1] || r.rank) + '</span><span class="x">' + String(r.name).replace(/[<>&]/g, '') + '</span><span>' + fmt(r.minutes) + ' ' + T('د', 'min') + '</span></div>'; }).join('') : '<div class="mu" style="padding:10px">' + T('لسه محدش — العب وخليك الأول!', 'Nobody yet — play and be first!') + '</div>';
      }, function () { var el = body.querySelector('#dsfTop'); if (el) el.innerHTML = '<div class="mu" style="padding:10px">' + T('الترتيب محتاج اتصال بالنت — جرّب تاني بعد شوية.', 'The ranking needs internet — try again soon.') + '</div>'; });
    } else {
      var rows = [['ds_motion', '🎞️', T('الحركة والمؤثرات', 'Motion & effects'), g('ds_motion', '') !== 'less', function (on) { st('ds_motion', on ? 'less' : ''); }],
        ['ds_fun_snd', '🔊', T('أصوات الهدايا', 'Reward sounds'), SND, function (on) { st('ds_fun_snd', on ? 'off' : 'on'); }],
        ['ds_fun_chip', '🎁', T('زرار الهدايا على الجنب', 'Side rewards button'), CHIP, function (on) { st('ds_fun_chip', on ? 'off' : 'on'); }],
        ['ds_fps', '📊', T('عداد الفريمات (اسحبه لأي مكان)', 'Frames counter (drag it anywhere)'), g('ds_fps', 'off') === 'on', function (on) { fps(!on); }]];
      body.innerHTML = rows.map(function (r, i) { return '<div class="dsf-set"><span>' + r[1] + ' ' + r[2] + '</span><button data-i="' + i + '" class="' + (r[3] ? 'on' : '') + '">' + (r[3] ? T('شغّال', 'On') : T('مقفول', 'Off')) + '</button></div>'; }).join('') +
        '<div class="mu">' + T('التغيير بيشتغل لما الصفحة تفتح تاني.', 'Changes apply when the page opens again.') + '</div>';
      body.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute('data-i')]; r[4](r[3]); r[3] = !r[3]; b.classList.toggle('on', r[3]); b.textContent = r[3] ? T('شغّال', 'On') : T('مقفول', 'Off'); }; });
    }
  }
  function openChest(btn) {
    if (chestsReady() <= 0) return; btn.disabled = true;
    var c = document.getElementById('dsfC'); if (c && !LESS) { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
    tone([392, 523, 659], 'square');
    function win(n, real, big) {
      P.opened++; P.chests++; if (!real) P.stars += n; save(); paintChip(); checkAch();
      setTimeout(function () { if (c) c.textContent = big ? '💰' : '✨';
        var r = c ? c.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
        burst(r.left + r.width / 2, r.top + r.height / 2, big ? 180 : 100, real ? '🪙' : '⭐'); tone(big ? [523, 659, 784, 1046, 1318] : [659, 880, 1175]);
        toast('+' + fmt(n) + (real ? ' 🪙' : ' ⭐') + (big ? T(' — جايزة كبيرة!', ' — jackpot!') : ''), 3000);
        setTimeout(function () { if (document.querySelector('.dsf-bg')) open('me'); }, 1400); }, LESS ? 0 : 750);
    }
    if (hasSession()) rpc('play_chest').then(function (d) { win(d.coins, true, d.big); }, function () { win(3 + Math.floor(Math.random() * 10), false, false); });
    else { var r = Math.random(); win(r < .05 ? 40 : 3 + Math.floor(Math.random() * 10), false, r < .05); }
  }

  // ---------- frames counter (FPS) you can drag anywhere — ⚙ → 📊 ----------
  var fpsEl = null, fpsOn = false;
  function fps(on) {
    fpsOn = on == null ? !fpsOn : !!on; st('ds_fps', fpsOn ? 'on' : 'off');
    if (!fpsOn) { if (fpsEl) fpsEl.remove(); fpsEl = null; return; }
    if (fpsEl) return;
    var pos = gj('ds_fps_pos', { x: 8, y: 70 });
    fpsEl = document.createElement('div'); fpsEl.id = 'dsFps'; fpsEl.title = T('اسحبه لأي مكان', 'Drag it anywhere');
    fpsEl.style.cssText = 'position:fixed;z-index:2147483400;left:' + pos.x + 'px;top:' + pos.y + 'px;padding:6px 10px;border-radius:12px;background:rgba(2,6,23,.78);color:#4ade80;font:800 13px ui-monospace,Consolas,monospace;cursor:grab;touch-action:none;user-select:none;box-shadow:0 4px 14px rgba(0,0,0,.4);min-width:88px;text-align:center;direction:ltr';
    document.body.appendChild(fpsEl);
    var n = 0, t0 = performance.now(), worst = 0, last = t0;
    (function fr(now) { if (!fpsEl) return; n++; worst = Math.max(worst, now - last); last = now;
      if (now - t0 >= 500) { var f = Math.round(n * 1000 / (now - t0)); fpsEl.textContent = f + ' FPS · ' + Math.round(worst) + 'ms';
        fpsEl.style.color = f >= 50 ? '#4ade80' : f >= 30 ? '#facc15' : '#f87171'; n = 0; t0 = now; worst = 0; }
      requestAnimationFrame(fr); })(t0);
    var dr = null;
    fpsEl.addEventListener('pointerdown', function (e) { dr = { dx: e.clientX - fpsEl.offsetLeft, dy: e.clientY - fpsEl.offsetTop }; fpsEl.setPointerCapture(e.pointerId); fpsEl.style.cursor = 'grabbing'; e.stopPropagation(); });
    fpsEl.addEventListener('pointermove', function (e) { if (!dr) return; var x = Math.max(0, Math.min(innerWidth - fpsEl.offsetWidth, e.clientX - dr.dx)), y = Math.max(0, Math.min(innerHeight - fpsEl.offsetHeight, e.clientY - dr.dy)); fpsEl.style.left = x + 'px'; fpsEl.style.top = y + 'px'; });
    fpsEl.addEventListener('pointerup', function () { if (!dr) return; dr = null; fpsEl.style.cursor = 'grab'; st('ds_fps_pos', JSON.stringify({ x: fpsEl.offsetLeft, y: fpsEl.offsetTop })); });
  }
  ready(function () { if (g('ds_fps', 'off') === 'on') fps(true); });

  // ---------- V2.13: admin gifts + the cheat watch (sql/coin_watch_v01.sql) ----------
  // gifts the admin sent me: a popup with confetti, once
  ready(function () {
    if (!hasSession()) return;
    setTimeout(function () {
      rpc('gift_inbox').then(function (list) {
        (list || []).forEach(function (gf, i) {
          setTimeout(function () {
            var bg = document.createElement('div'); bg.className = 'dsf-bg';
            bg.innerHTML = '<div class="dsf-box" style="text-align:center"><div style="font-size:54px">🎁</div><h3 style="margin:6px 0">' + T('هدية من الأدمن!', 'A gift from the admin!') + '</h3>' +
              '<p style="font-size:26px;font-weight:900;margin:6px 0">+' + (+gf.coins).toLocaleString() + ' 🪙</p>' + (gf.note ? '<p style="opacity:.85">' + String(gf.note).replace(/[<>&]/g, '') + '</p>' : '') +
              '<button class="dsf-go" type="button">' + T('تمام 💛', 'Thanks 💛') + '</button></div>';
            document.body.appendChild(bg); burst(null, null, 120, '🪙');
            bg.querySelector('button').onclick = function () { bg.remove(); };
          }, i * 1500);
        });
      }, function () {});
    }, 4000);
  });
  // the last ~30 seconds of the game screen, in 3-second clips, small (320 px, 10 fps), only for signed-in players in games.
  // When the server opened a "too many coins too fast" flag for me, the clip from that moment goes to the admin.
  (function clipWatch() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return;
    var clips = [], rec = null, small = null, sctx = null, src = null, drawT = 0;
    function bigCanvas() { var best = null, a = 0; [].forEach.call(document.querySelectorAll('canvas'), function (c) { var s = c.clientWidth * c.clientHeight; if (s > a && s > 200 * 150) { a = s; best = c; } }); return best; }
    function start() {
      src = bigCanvas(); if (!src) return false;
      small = document.createElement('canvas'); small.width = 320; small.height = Math.round(320 * (src.height / src.width || .56)); sctx = small.getContext('2d');
      drawT = setInterval(function () { if (!document.hidden) try { sctx.drawImage(src, 0, 0, small.width, small.height); } catch (e) {} }, 100);
      var stream = small.captureStream(10), type = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
      if (!type) return false;
      (function one() {
        if (document.hidden) { setTimeout(one, 1000); return; }
        var parts = [], t0 = Date.now(), r; try { r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 250000 }); } catch (e) { return; }
        r.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        r.onstop = function () { if (parts.length) { clips.push({ at: t0, blob: new Blob(parts, { type: type.split(';')[0] }) }); if (clips.length > 10) clips.shift(); } one(); };
        r.start(); setTimeout(function () { try { r.stop(); } catch (e) {} }, 3000);
      })();
      return true;
    }
    function send() {
      rpc('coin_clip_wanted').then(function (want) {
        if (!want || !clips.length) return;
        // the clip a few seconds before now (when the coins jumped), not the newest
        var c = clips[Math.max(0, clips.length - 3)], fr = new FileReader();
        fr.onload = function () { if (String(fr.result).length < 690000) rpc('coin_clip_send', { p_clip: fr.result }).catch(function () {}); };
        fr.readAsDataURL(c.blob);
      }, function () {});
    }
    ready(function () {
      if (!hasSession()) return;
      setTimeout(function () { if (start()) setInterval(function () { if (!document.hidden) send(); }, 20000); }, 6000);
    });
  })();

  window.DSFun = { fps: fps, open: open, burst: burst, toast: toast, state: function () { return P; }, level: function () { return level(P.total / 60); } };
})();
