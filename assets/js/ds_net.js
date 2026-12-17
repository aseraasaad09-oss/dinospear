/* DINOSPEAR ONLINE V01 — one shared online layer for every game. (V11 13/12: car-game style setup screen — PLAY online/nearby/no-net · ROOM auto/pick/private · one START button + live «playing now»; V09 10/12: ⚡ Play now = join the best public room or make one, #quick=1; V08 10/12: server directory for the portal + #host links; V07: clear steps, Arabic-keyboard codes, auto-join at 4 letters, find a room by a friend's name)
   Rooms with a 4-letter code + a list of public rooms, over Supabase Realtime (anon key only, never service_role).
   API:
     DSNet.lobby({ game, title, max, onJoin(room) })   -> shows the "Play online" panel
     room: { code, game, me, isHost, people[], send(ev, data), on(ev, fn), onPeople(fn), leave() }
     DSNet.race({ game, title, onGo(seed) })           -> 🌐 button + live score board for real-time games
     DSNet.score(n) / DSNet.status('play'|'dead'|'win') -> report your score to the room
   Offline (offline.html / ?offline=1 / no internet): nothing is shown. */
(function () {
  if (window.DSNet) return;
  // V12 (14/12): opened from the 🎮 games zone server (#hub=CODE&hn=N) → everyone in that server lands in the SAME room of this game
  // at once (no code to type, no questions) and the room starts by itself when they are all in (or after 12 s with 2+).
  var HUB = (function () { var m = /[#&]hub=([A-Z]{4})/.exec(location.hash || ''), n = /[#&]hn=(\d+)/.exec(location.hash || ''); return m ? { code: m[1], n: n ? +n[1] : 2 } : null; })();
  window.__dsHub = HUB;
  // V07: room codes typed on an Arabic keyboard become the English letter on the same key (ض→Q, ش→A …)
  var AR_KEYS = { 'ض': 'Q', 'ص': 'W', 'ث': 'E', 'ق': 'R', 'ف': 'T', 'غ': 'Y', 'ع': 'U', 'ه': 'I', 'خ': 'O', 'ح': 'P', 'ش': 'A', 'س': 'S', 'ي': 'D', 'ب': 'F', 'ل': 'G', 'ا': 'H', 'أ': 'H', 'إ': 'H', 'آ': 'H', 'ت': 'J', 'ن': 'K', 'م': 'L', 'ئ': 'Z', 'ء': 'X', 'ؤ': 'C', 'ر': 'V', 'ى': 'N', 'ة': 'M', 'لا': 'B' };
  function fixCode(v) { v = String(v || '').replace(/لا/g, 'B'); var o = ''; for (var i = 0; i < v.length; i++) o += AR_KEYS[v[i]] || v[i]; return o.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }
  var SB_URL = 'https://djpgranztcqxyfehynux.supabase.co';
  var me = document.currentScript, ROOT = '../';
  try { if (me && me.src) ROOT = me.src.replace(/assets\/js\/ds_net\.js.*$/, ''); } catch (e) {}
  var en = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var T = function (a, b) { return en() ? a : b; };
  function guest() { try { var r = JSON.parse(localStorage.getItem('ds_guest') || 'null'); if (!r || !(r.exp > Date.now())) return false; return !Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k); }); } catch (e) { return false; } }
  function offline() { try { return window.DS_OFFLINE === true || guest() || /[?&]offline=1/.test(location.search) || (sessionStorage.getItem('ds_offline') === '1' || localStorage.getItem('ds_play_mode') === 'off') || !navigator.onLine; } catch (e) { return !navigator.onLine; } }
  var myId = (function () { try { var v = sessionStorage.getItem('ds_net_id'); if (!v) { v = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('ds_net_id', v); } return v; } catch (e) { return Math.random().toString(36).slice(2, 10); } })();
  function myName() {
    try {
      var k = Object.keys(localStorage).find(function (x) { return /^sb-.*-auth-token$/.test(x); }), j = k && JSON.parse(localStorage.getItem(k));
      var u = j && j.user && j.user.user_metadata && j.user.user_metadata.username;
      return String(u || localStorage.getItem('ds_name') || T('Player ', 'لاعب ') + myId.slice(0, 2).toUpperCase()).slice(0, 14);
    } catch (e) { return 'Player'; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var sb = null;
  function client() {
    if (sb) return Promise.resolve(sb);
    var p = Promise.resolve();
    if (!window.supabase) p = p.then(function () { return load(ROOT + 'assets/vendor/supabase-2.45.4.js'); });
    if (!window.ASER_KEY) p = p.then(function () { return load(ROOT + 'key.js'); });
    return p.then(function () {
      if (!window.supabase || !window.ASER_KEY || /__ANON_KEY__/.test(window.ASER_KEY)) throw new Error('nokey');
      sb = window.supabase.createClient(SB_URL, window.ASER_KEY, { auth: { persistSession: false } }); return sb;
    });
  }
  function code4() { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', s = ''; for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }

  // ---------- style ----------
  function css() {
    if (document.getElementById('dsnet-css')) return;
    var s = document.createElement('style'); s.id = 'dsnet-css';
    s.textContent = '.dsn-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,"Segoe UI",Tahoma,sans-serif}' +
      '.dsn-box{background:#fff;color:#0f172a;border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.35);width:min(420px,100%);max-height:92vh;overflow:auto;padding:18px;border:4px solid #0b0b12}' +
      '.dsn-box h3{margin:0 0 6px;font-size:22px}.dsn-box small{color:#475569}.dsn-r{display:flex;gap:8px;align-items:center;margin:10px 0;flex-wrap:wrap}' +
      '.dsn-b{border:3px solid #0b0b12;border-radius:14px;padding:10px 14px;font-weight:800;font-size:16px;background:#22c55e;color:#fff;cursor:pointer;box-shadow:0 4px 0 #0b0b12}.dsn-b:active{transform:translateY(3px);box-shadow:0 1px 0 #0b0b12}' +
      '.dsn-b.sec{background:#3b82f6}.dsn-b.gray{background:#e2e8f0;color:#0f172a}.dsn-b[disabled]{opacity:.45;cursor:default}' +
      '.dsn-i{border:3px solid #0b0b12;border-radius:12px;padding:9px 10px;font-size:16px;font-weight:700;min-width:0;flex:1}' +
      '.dsn-steps{margin:6px 0 4px;padding-inline-start:20px;font-size:13px;line-height:1.55;opacity:.9}.dsn-steps li{margin:1px 0}.dsn-pub{display:flex;flex-direction:column;gap:6px;margin-top:6px}.dsn-pr{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#f1f5f9;border-radius:12px;padding:8px 10px}' +
      '.dsn-ppl{display:flex;flex-direction:column;gap:6px;margin:8px 0}.dsn-p{display:flex;align-items:center;gap:8px;background:#f1f5f9;border-radius:12px;padding:8px 10px;font-weight:700}' +
      '.dsn-dot{width:14px;height:14px;border-radius:50%;border:2px solid #0b0b12;flex:none}' +
      '.dsn-code{font-size:34px;font-weight:900;letter-spacing:6px;text-align:center;background:#fef3c7;border:3px dashed #0b0b12;border-radius:14px;padding:6px;margin:8px 0}' +
      '.dsn-fab{position:absolute;z-index:2147482000;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));border:1px solid rgba(255,255,255,.3);border-radius:999px;background:linear-gradient(180deg,#3b82f6,#1d4ed8);color:#fff;font-weight:900;font-size:13px;padding:7px 12px;box-shadow:0 4px 14px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.25);cursor:pointer;font-family:system-ui,sans-serif;touch-action:none}' +
      '.dsn-fab:active{transform:scale(.92)}' +
      '.dsn-board{position:absolute;z-index:2147482000;top:calc(52px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));max-width:46vw;background:rgba(255,255,255,.93);color:#0f172a;border:3px solid #0b0b12;border-radius:14px;padding:6px 10px;font:700 13px system-ui,sans-serif;min-width:170px;box-shadow:0 6px 16px rgba(0,0,0,.25);pointer-events:auto}' +
      '.dsn-board .row{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:2px 0}.dsn-board .row b{font-variant-numeric:tabular-nums}' +
      '.dsn-bg.tx{background:radial-gradient(120% 90% at 50% 0%,rgba(30,27,75,.88),rgba(2,6,23,.92))}.tx .dsn-box{background:rgba(15,23,42,.78);color:#f8fafc;border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 24px 70px rgba(0,0,0,.55);width:min(560px,100%);padding:20px}'+'.tx .dsn-box small,.tx .dsn-steps{color:#cbd5e1}.tx .dsn-i{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.22)}.tx .dsn-pr{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1)}.tx .dsn-pr.on{outline:2px solid #facc15}'+'.tx-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.tx-top h3{margin:0;font-size:22px;font-weight:900}.tx-live{display:inline-flex;align-items:center;gap:6px;font:800 12px system-ui,sans-serif;background:rgba(34,197,94,.15);color:#86efac;border:1px solid rgba(34,197,94,.35);border-radius:999px;padding:4px 10px}.tx-live i{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.7);animation:txp 1.6s infinite}@keyframes txp{70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}}'+'.tx-lab{display:block;margin:14px 0 6px;font:900 13px system-ui,sans-serif;color:#facc15;letter-spacing:.3px}.tx-me{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:6px 10px}.tx-me input{background:transparent;border:0;color:#fff;font:800 16px system-ui,sans-serif;flex:1;min-width:0;outline:none}'+'.tx-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media (max-width:440px){.tx-opt{padding:8px}.tx-opt span{font-size:14px}.tx-opt em{font-size:10.5px}.tx-opt b{font-size:10px}}.tx-opt{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14);transition:transform .15s,border-color .15s,background .15s}.tx-opt:hover{transform:translateY(-2px);border-color:rgba(250,204,21,.6)}.tx-opt b{font:900 12px system-ui,sans-serif;letter-spacing:1px;color:#94a3b8}.tx-opt span{font:900 16px system-ui,sans-serif;color:#fff}.tx-opt em{font:600 12px system-ui,sans-serif;font-style:normal;color:#94a3b8}'+'.tx-opt.on{background:linear-gradient(180deg,rgba(250,204,21,.22),rgba(250,204,21,.08));border-color:#facc15}.tx-opt.on b{color:#facc15}.tx-pane{margin-top:8px}.tx-pane[hidden]{display:none}'+'.tx-go{all:unset;box-sizing:border-box;display:block;width:100%;text-align:center;cursor:pointer;margin-top:16px;padding:15px;border-radius:16px;font:900 20px system-ui,sans-serif;color:#1c1917;background:repeating-linear-gradient(135deg,#facc15 0 18px,#fbbf24 18px 36px);box-shadow:0 6px 0 #a16207,0 12px 26px rgba(250,204,21,.3);letter-spacing:.5px}.tx-go:active{transform:translateY(4px);box-shadow:0 2px 0 #a16207}.tx-go[disabled]{opacity:.5}.tx-foot{display:flex;justify-content:space-between;align-items:center;margin-top:10px}.tx-x{all:unset;cursor:pointer;color:#94a3b8;font:800 14px system-ui,sans-serif;padding:6px 8px}'+'@media (prefers-reduced-motion:reduce){.tx-live i{animation:none}.tx-opt{transition:none}}'+'.dsn-toast{position:fixed;z-index:2147483001;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;border-radius:999px;padding:10px 18px;font:800 15px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)}';
    document.head.appendChild(s);
  }
  // V04: 📶 play next to a friend with no internet (assets/js/ds_local.js, direct phone-to-phone)
  function playMode() { try { return localStorage.getItem('ds_play_mode') || 'on'; } catch (e) { return 'on'; } }
  // V06: 📡 nearest device (assets/js/ds_nearby.js) — same network first, then a direct phone-to-phone link
  function loadNear(cb) { if (window.DSNear && window.DSNear.find) return cb(); load(ROOT + 'assets/js/ds_nearby.js?v=V04').then(cb).catch(function () { toast(T('Could not load nearest device', 'معرفتش أحمّل أقرب جهاز')); }); }
  function nearest(o) {
    loadNear(function () { loadLocal(function () {
      DSNear.find({ game: o.game, title: o.title, onClose: o.onClose,
        onCode: function (code) { DSLocal.pairCode(code, o, function () { lobby(Object.assign({}, o, { __near: code, __plain: 1 })); }); },
        onLocal: function () { DSLocal.open({ game: o.game, title: o.title, max: Math.min(o.max || 2, 4), onJoin: o.onJoin, onClose: o.onClose }); },
        onOnline: navigator.onLine ? function () { lobby(Object.assign({}, o, { __plain: 1 })); } : null });
    }); });
  }
  function loadLocal(cb) { if (window.DSLocal && window.DSLocal.pairCode) return cb(); load(ROOT + 'assets/js/ds_local.js?v=V03').then(cb).catch(function () { toast(T('Could not load nearby play', 'معرفتش أحمّل اللعب جنب بعض')); }); }
  function localBtn(o, close) {
    return '<div class="dsn-r"><button class="dsn-b sec" id="dsnLocal" type="button">📶 ' + esc(T('Nearby — no internet', 'جنب بعض — من غير نت')) + '</button></div>';
  }
  var COLS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
  function toast(msg, ms) { css(); var t = document.createElement('div'); t.className = 'dsn-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 1800); }
  function modal(html) { css(); var bg = document.createElement('div'); bg.className = 'dsn-bg'; bg.dir = en() ? 'ltr' : 'rtl'; bg.innerHTML = '<div class="dsn-box">' + html + '</div>'; document.body.appendChild(bg); return bg; }

  // V07 👥 friends: while I'm in a room, my friends see «ادخل معاه» (ds-friends presence, key = my 6-number player ID)
  function friendShare(game, code, title) {
    var me = null; try { me = localStorage.getItem('ds_my_code'); } catch (e) {}
    if (!me || !/^\d{6}$/.test(me) || window.DS_GUEST) return Promise.resolve(null);
    return client().then(function (c) {
      var f = c.channel('ds-friends', { config: { presence: { key: me } } });
      f.subscribe(function (st) { if (st === 'SUBSCRIBED') try { f.track({ g: game, r: code, t: String(title || '').slice(0, 40), u: location.pathname, at: Date.now() }); } catch (e) {} });
      return f;
    }).catch(function () { return null; });
  }

  // ---------- V08: server directory (the portal's server list) ----------
  // Every room's host announces it on one shared presence channel 'ds-servers': name, game, host, players, public/private,
  // and the page to open. It disappears by itself when the host leaves. Private rooms are listed with p:false, so the
  // portal only shows them to someone who types the exact code.
  function dirTrack(room) { try { room.dir.track({ c: room.code, g: room.game, t: String(room.cfg.title || '').slice(0, 40), nm: String(room.cfg.name || '').slice(0, 30), h: myName(), n: room.dirN || 1, m: room.cfg.max || 0, p: room.cfg.pub !== false, u: location.pathname, at: Date.now() }); } catch (e) {} }
  function dirPub(room, n) {
    room.dirN = n;
    if (room.dir) { if (room.dirOk) dirTrack(room); return; }
    client().then(function (c) {
      if (room.left || room.dir) return;
      room.dir = c.channel('ds-servers', { config: { presence: { key: room.game + '-' + room.code } } });
      room.dir.subscribe(function (st) { if (st === 'SUBSCRIBED') { room.dirOk = true; dirTrack(room); } });
    }).catch(function () {});
  }
  function servers(fn) {   // live list of every room: fn(list) on each change; returns a stop function
    var ch = null, stop = false;
    client().then(function (c) {
      if (stop) return;
      ch = c.channel('ds-servers', { config: { presence: { key: 'v-' + myId } } });
      ch.on('presence', { event: 'sync' }, function () {
        var st = ch.presenceState(), out = [];
        Object.keys(st).forEach(function (k) { var x = (st[k] || [])[0]; if (x && x.c) out.push(x); });
        out.sort(function (a, b) { return (b.n || 0) - (a.n || 0) || (b.at || 0) - (a.at || 0); });
        fn(out);
      }).subscribe(function (st) { if (st === 'SUBSCRIBED') try { ch.track({ v: 1 }); } catch (e) {} });   // like the lobby: a viewer must join presence to get the list
    }).catch(function () { fn(null); });
    return function () { stop = true; try { ch && ch.unsubscribe(); } catch (e) {} };
  }

  // ---------- rooms ----------
  function makeRoom(game, code, cfg) {
    return client().then(function (c) {
      var ch = c.channel('dsn-' + game + '-' + code, { config: { broadcast: { self: false }, presence: { key: myId } } });
      var hs = {}, ph = [], at = Date.now();
      var room = { code: code, game: game, me: myId, name: myName(), isHost: false, people: [], cfg: cfg || {}, ch: ch,
        send: function (ev, d) { try { ch.send({ type: 'broadcast', event: 'm', payload: { e: ev, d: d, f: myId } }); } catch (e) {} },
        on: function (ev, fn) { (hs[ev] = hs[ev] || []).push(fn); return room; },
        onPeople: function (fn) { ph.push(fn); fn(room.people); return room; },
        track: function (extra) { var o = { n: myName(), at: at, cfg: room.cfg }; for (var k in extra) o[k] = extra[k]; room.mine = o; try { ch.track(o); } catch (e) {} },
        leave: function () { try { ch.unsubscribe(); } catch (e) {} if (room.fr) room.fr.then(function (f) { try { f && f.unsubscribe(); } catch (e) {} }); if (room.lob) try { room.lob.unsubscribe(); } catch (e) {} if (room.dir) try { room.dir.unsubscribe(); } catch (e) {} if (DSNet.room === room) DSNet.room = null; room.left = true; }
      };
      ch.on('broadcast', { event: 'm' }, function (m) { var p = m.payload || {}; (hs[p.e] || []).forEach(function (fn) { try { fn(p.d, p.f); } catch (e) { console.error(e); } }); });
      ch.on('presence', { event: 'sync' }, function () {
        var st = ch.presenceState(), ppl = Object.keys(st).map(function (k) { var o = st[k][0] || {}; return { id: k, n: o.n || '?', at: o.at || 0, cfg: o.cfg, s: o.s, st: o.st }; }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
        ppl.forEach(function (p, i) { p.col = COLS[i % COLS.length]; });
        room.people = ppl; room.isHost = !!ppl.length && ppl[0].id === myId;
        if (!room.isHost && ppl[0] && ppl[0].cfg) room.cfg = ppl[0].cfg;
        if (room.isHost && room.lob && room.cfg.pub) try { room.lob.track({ code: code, host: myName(), n: ppl.length, max: room.cfg.max || 0, title: room.cfg.name || room.cfg.title || '' }); } catch (e) {}
        if (room.isHost && room.cfg && room.cfg.max != null) dirPub(room, ppl.length);
        ph.forEach(function (fn) { try { fn(ppl); } catch (e) { console.error(e); } });
      });
      return new Promise(function (ok, no) {
        var done = false;
        ch.subscribe(function (s) { if (s === 'SUBSCRIBED' && !done) { done = true; room.track({}); DSNet.room = room; ok(room); } else if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && !done) { done = true; no(new Error(s)); } });
        setTimeout(function () { if (!done) { done = true; no(new Error('timeout')); } }, 12000);
      });
    });
  }

  // lobby panel: make / join / public list, then a waiting room until onJoin is called
  function lobby(o) {
    window.__dsLobbyCalled = 1;
    var lo0 = /[#&]lo=([^&]+)/.exec(location.hash || '');
    if (lo0 && !window.__dsLoUsed) { window.__dsLoUsed = 1; var offer = decodeURIComponent(lo0[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} loadLocal(function () { DSLocal.open({ game: o.game, title: o.title, max: o.max || 2, offer: offer, onJoin: o.onJoin, onClose: o.onClose }); }); return; }
    // V06: opened from the 📶 small-network guide (#nl=1) → straight to the direct QR link
    if (/[#&]nl=1/.test(location.hash || '') && !window.__dsNlUsed) { window.__dsNlUsed = 1; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} loadLocal(function () { DSLocal.open({ game: o.game, title: o.title, max: Math.min(o.max || 2, 4), onJoin: o.onJoin, onClose: o.onClose }); }); return; }
    // V06: invited from 📡 (#near=CODE) → the two phones link DIRECTLY; a normal online room only if that fails
    var nh0 = /[#&]near=([A-Z]{4})/.exec(location.hash || '');
    if (nh0 && !window.__dsNearUsed && !o.__plain && window.RTCPeerConnection && !offline()) { window.__dsNearUsed = 1; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} var c0 = nh0[1]; loadLocal(function () { DSLocal.pairCode(c0, o, function () { lobby(Object.assign({}, o, { __near: c0, __plain: 1 })); }); }); return; }
    // V06: 📶 Nearby mode (⚙ settings) is the MAIN way: the nearest device opens first
    if (playMode() === 'near' && !o.__plain && !o.__near && !/[#&](join=[A-Z]{4}|host=1|quick=1)/.test(location.hash || '')) {
      if (offline()) { loadLocal(function () { DSLocal.open({ game: o.game, title: o.title, max: Math.min(o.max || 2, 4), onJoin: o.onJoin, onClose: o.onClose }); }); return; }
      return nearest(o);
    }
    if (offline()) {
      var bo = modal('<h3>📶 ' + esc(o.title || '') + '</h3><small>' + esc(T('No internet — you can still play with a friend who is next to you.', 'مفيش نت — لسه تقدر تلعب مع صاحبك اللي جنبك.')) + '</small>' + localBtn() + '<div class="dsn-r"><button class="dsn-b gray" id="dsnX0" type="button">' + esc(T('Close', 'اقفل')) + '</button></div>');
      bo.querySelector('#dsnX0').onclick = function () { bo.remove(); if (o.onClose) o.onClose(); };
      bo.querySelector('#dsnLocal').onclick = function () { bo.remove(); loadLocal(function () { DSLocal.open({ game: o.game, title: o.title, max: o.max || 2, onJoin: o.onJoin, onClose: o.onClose }); }); };
      return;
    }
    // V11 13/12: one setup screen like a car-game menu: PLAY (online / nearby) · ROOM (auto / pick / private) · one big START button.
    var game = o.game, max = o.max || 8, mode = 'auto', pick = '', bg = modal(
      '<div class="tx-top"><h3>🌐 ' + esc(o.title || T('Play online', 'العب أونلاين')) + '</h3><span class="tx-live"><i></i><span id="dsnLive">' + esc(T('Checking…', 'بنعدّ…')) + '</span></span></div>' +
      '<label class="tx-me">👤 <input id="dsnName" maxlength="14" placeholder="' + esc(T('Your name', 'اسمك')) + '"><small>' + esc(T('tap to change', 'دوس وغيّر')) + '</small></label>' +
      '<span class="tx-lab">' + esc(T('PLAY', 'العب')) + '</span><div class="tx-seg">' +
        '<button class="tx-opt on" type="button" id="dsnOn"><b>ONLINE</b><span>' + esc(T('Online', 'أونلاين')) + '</span><em>' + esc(T('with everyone, anywhere', 'مع الناس من أي مكان')) + '</em></button>' +
        '<button class="tx-opt" type="button" id="dsnNear"><b>NEARBY</b><span>📡 ' + esc(T('Next to me', 'جنب بعض')) + '</span><em>' + esc(T('the nearest phone', 'أقرب موبايل ليك')) + '</em></button>' +
        '<button class="tx-opt" type="button" id="dsnLocal"><b>NO NET</b><span>📶 ' + esc(T('No internet', 'من غير نت')) + '</span><em>' + esc(T('QR on the same Wi-Fi', 'QR على نفس الواي فاي')) + '</em></button></div>' +
      '<span class="tx-lab">' + esc(T('ROOM', 'الأوضة')) + '</span><div class="tx-seg">' +
        '<button class="tx-opt on" type="button" data-m="auto"><b>AUTO</b><span>' + esc(T('With people', 'مع الناس')) + '</span><em>' + esc(T('we put you with who is here', 'هنحطك مع اللي موجودين')) + '</em></button>' +
        '<button class="tx-opt" type="button" data-m="list"><b>ROOMS</b><span>' + esc(T('Pick a room', 'اختار أوضة')) + '</span><em>' + esc(T('see the open rooms', 'شوف الأوض المفتوحة')) + '</em></button>' +
        '<button class="tx-opt" type="button" data-m="priv"><b>PRIVATE</b><span>' + esc(T('Private room', 'أوضة خاصة')) + '</span><em>' + esc(T('a code for your friends', 'بكود لصحابك')) + '</em></button></div>' +
      '<div class="tx-pane" id="dsnPaneList" hidden><div class="dsn-r"><input class="dsn-i" id="dsnFind" placeholder="🔎 ' + esc(T('Friend\'s name or code', 'اسم صاحبك أو الكود')) + '" autocomplete="off"></div><div class="dsn-pub" id="dsnPubL"><small>' + esc(T('Looking…', 'بدوّر…')) + '</small></div></div>' +
      '<div class="tx-pane" id="dsnPanePriv" hidden><small>' + esc(T('Have a code? Write it. No code? Press START and send yours to your friends.', 'معاك كود؟ اكتبه. مفيش؟ دوس يلا بينا وابعت الكود بتاعك لصحابك.')) + '</small><div class="dsn-r">' +
        '<input class="dsn-i" id="dsnCode" maxlength="4" placeholder="' + esc(T('CODE', 'الكود')) + '" autocomplete="off" autocapitalize="characters" spellcheck="false" style="max-width:130px;text-transform:uppercase;letter-spacing:3px;text-align:center;font-weight:900">' +
        '<button class="dsn-b sec" id="dsnJoin" type="button">' + esc(T('Join', 'ادخل')) + '</button></div></div>' +
      '<input type="checkbox" id="dsnPub" checked hidden><button id="dsnMake" type="button" hidden></button><button id="dsnQuick" type="button" hidden></button>' +
      '<button class="tx-go" id="dsnGo" type="button">START · ' + esc(T('Let\'s go', 'يلا بينا')) + '</button>' +
      '<div class="tx-foot"><small id="dsnMsg"></small><button class="tx-x" id="dsnX" type="button">✕ ' + esc(T('Close', 'اقفل')) + '</button></div>');
    bg.classList.add('tx');
    var $ = function (id) { return bg.querySelector('#' + id); };
    $('dsnName').value = myName();
    $('dsnName').oninput = $('dsnName').onchange = function () { try { localStorage.setItem('ds_name', $('dsnName').value.trim().slice(0, 14)); } catch (e) {} };
    var lob = null, lastRooms = [], sname = '';
    function close() { if (lob && !(DSNet.room && DSNet.room.lob === lob)) try { lob.unsubscribe(); } catch (e) {} bg.remove(); if (o.onClose) o.onClose(); }
    $('dsnX').onclick = close;
    $('dsnNear').onclick = function () { close(); nearest(o); };
    $('dsnLocal').onclick = function () { close(); loadLocal(function () { DSLocal.open({ game: game, title: o.title, max: Math.min(max, 4), onJoin: o.onJoin, onClose: o.onClose }); }); };
    client().then(function (c) {
      lob = c.channel('dsn-lobby-' + game, { config: { presence: { key: myId } } });
      var sync;
      $('dsnFind').oninput = function () { sync && sync(); };
      lob.on('presence', { event: 'sync' }, sync = function () {
        var st = lob.presenceState(), L = $('dsnPubL'), rooms = []; if (!L) return;
        Object.keys(st).forEach(function (k) { (st[k] || []).forEach(function (x) { if (x.code) rooms.push(x); }); });
        L.innerHTML = rooms.length ? '' : '<small>' + esc(T('No public rooms right now — make one!', 'مفيش أوض عامة دلوقتي — اعمل واحدة!')) + '</small>';
        lastRooms = rooms; var f = ($('dsnFind') && $('dsnFind').value || '').trim().toLowerCase();
        if (f) rooms = rooms.filter(function (x) { return String(x.host || '').toLowerCase().indexOf(f) >= 0 || String(x.code || '').toLowerCase().indexOf(f) >= 0; });
        if (f && !rooms.length) L.innerHTML = '<small>' + esc(T('No public room with that name — ask your friend for the code.', 'مفيش أوضة عامة بالاسم ده — اطلب الكود من صاحبك.')) + '</small>';
        rooms.forEach(function (x) {
          var d = document.createElement('div'); d.className = 'dsn-pr' + (x.code === pick ? ' on' : ''); d.setAttribute('data-c', x.code);
          d.innerHTML = '<span>🏠 <b>' + esc(T('Room of ', 'أوضة ')) + esc(x.host) + '</b> · ' + esc(x.code) + (x.title ? ' · ' + esc(x.title) : '') + ' · ' + (x.n || 1) + (x.max ? '/' + x.max : '') + ' 👤</span>';
          var b = document.createElement('button'); b.type = 'button'; b.className = 'dsn-b'; b.textContent = T('Join', 'ادخل'); b.onclick = function () { go(x.code, false); };
          d.appendChild(b); L.appendChild(d);
        });
      }).subscribe(function (s) { if (s === 'SUBSCRIBED') lob.track({ v: 1 }); });
    }).catch(function () { var L = $('dsnPubL'); if (L) L.innerHTML = '<small>' + esc(T('Online is not available here (no key).', 'الأونلاين مش متاح هنا (مفيش مفتاح).')) + '</small>'; });
    function go(code, make) {
      code = fixCode(code); if (code.length !== 4) { $('dsnMsg').textContent = T('The code is 4 English letters — your friend sees it at the top of their room', 'الكود 4 حروف إنجليزي — صاحبك بيلاقيه فوق في الأوضة بتاعته'); return; }
      $('dsnMsg').textContent = T('Connecting…', 'بوصل…'); $('dsnMake').disabled = $('dsnJoin').disabled = $('dsnGo').disabled = true;
      makeRoom(game, code, make ? { pub: $('dsnPub').checked, max: max, title: o.title || '', name: sname } : null).then(function (room) {
        if (make && room.cfg.pub && lob) { room.lob = lob; lob.untrack().then(function () { room.track({}); }); }
        setTimeout(function () {
          if (!make && room.people.length > max) { room.leave(); $('dsnMsg').textContent = T('The room is full', 'الأوضة مليانة'); $('dsnMake').disabled = $('dsnJoin').disabled = $('dsnGo').disabled = false; return; }
          if (!make && room.people.length < 2) { room.leave(); $('dsnMsg').textContent = T('No room with this code', 'مفيش أوضة بالكود ده'); $('dsnMake').disabled = $('dsnJoin').disabled = $('dsnGo').disabled = false; return; }
          bg.remove(); if (lob && room.lob !== lob) try { lob.unsubscribe(); } catch (e) {}
          room.fr = friendShare(game, room.code, o.title); o.onJoin(room);
        }, make ? 50 : 1300);
      }).catch(function () { $('dsnMsg').textContent = T('Could not connect — try again', 'ما عرفتش أوصل — جرّب تاني'); $('dsnMake').disabled = $('dsnJoin').disabled = $('dsnGo').disabled = false; });
    }
    $('dsnMake').onclick = function () { go(code4(), true); };
    // V09 10/12: ⚡ one tap = you're playing. Joins the fullest open public room of this game (a friend's room first),
    // or makes a public room everyone sees in their list. No code, no portal, no server to make first.
    var friends = null;
    client().then(function () {   // this client keeps no login, so ask with the saved login of the site
      var k = Object.keys(localStorage).find(function (x) { return /^sb-.*-auth-token$/.test(x); }), j = k && JSON.parse(localStorage.getItem(k)), tok = j && j.access_token;
      if (!tok) return { data: [] };
      return fetch(SB_URL + '/rest/v1/rpc/my_friends', { method: 'POST', headers: { apikey: window.ASER_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.ok ? r.json().then(function (d) { return { data: d }; }) : { data: [] }; });
    }).then(function (r) { friends = ((r && r.data) || []).map(function (f) { return String(f.username || f.name || '').toLowerCase(); }).filter(Boolean); }).catch(function () { friends = []; });
    function quick() {
      $('dsnMsg').textContent = T('Finding a room…', 'بدوّر على أوضة…');
      setTimeout(function () {
        var fr = friends || [], open = lastRooms.filter(function (x) { return x.code && (!x.max || (x.n || 1) < x.max); });
        open.sort(function (a, b) { var fa = fr.indexOf(String(a.host || '').toLowerCase()) >= 0, fb = fr.indexOf(String(b.host || '').toLowerCase()) >= 0; return (fb - fa) || ((b.n || 1) - (a.n || 1)); });
        if (open.length) go(open[0].code, false); else { $('dsnPub').checked = true; go(code4(), true); }
      }, lastRooms.length ? 0 : 1500);   // the public list needs a moment the first time
    }
    $('dsnQuick').onclick = quick;
    function setMode(m) { mode = m; [].forEach.call(bg.querySelectorAll('[data-m]'), function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); $('dsnPaneList').hidden = m !== 'list'; $('dsnPanePriv').hidden = m !== 'priv'; $('dsnMsg').textContent = ''; }
    [].forEach.call(bg.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { setMode(b.getAttribute('data-m')); }; });
    $('dsnOn').onclick = function () {};
    $('dsnGo').onclick = function () {
      if (mode === 'auto') return quick();
      if (mode === 'list') { if (pick) return go(pick, false); return quick(); }
      var v = fixCode($('dsnCode').value); if (v.length === 4) return go(v, false); $('dsnPub').checked = false; go(code4(), true);
    };
    $('dsnPubL').addEventListener('click', function (e) { var r = e.target.closest && e.target.closest('.dsn-pr'); if (!r || e.target.tagName === 'BUTTON') return; pick = r.getAttribute('data-c') || ''; [].forEach.call($('dsnPubL').children, function (x) { x.classList.toggle('on', x === r); }); });
    var liveT = setInterval(function () { if (!document.body.contains(bg)) return clearInterval(liveT); var n = 0, v = 0; lastRooms.forEach(function (x) { n += x.n || 1; }); try { v = lob ? Object.keys(lob.presenceState()).length : 0; } catch (e) {} n = Math.max(1, n + v - lastRooms.length); var el = $('dsnLive'); if (el) el.textContent = n + ' ' + T('playing now', 'بيلعبوا دلوقتي'); }, 1000);
    if (/[#&]quick=1/.test(location.hash || '') && !window.__dsQuickUsed) { window.__dsQuickUsed = 1; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} quick(); }
    $('dsnJoin').onclick = function () { go($('dsnCode').value, false); };
    $('dsnCode').onkeydown = function (e) { if (e.key === 'Enter') go($('dsnCode').value, false); };
    // V07: small letters, the Arabic keyboard (same keys) and spaces all work; 4 letters = join right away
    $('dsnCode').oninput = function () { var v = fixCode($('dsnCode').value); if ($('dsnCode').value !== v) $('dsnCode').value = v; $('dsnMsg').textContent = ''; if (v.length === 4 && !$('dsnJoin').disabled) go(v, false); };
    // V03: invited from the 📡 nearby radar (page opened with #near=CODE) -> both phones go straight into the same private room
    var nh = o.__near ? [0, o.__near] : /[#&]near=([A-Z]{4})/.exec(location.hash || '');
    if (HUB && !window.__dsHubUsed) { window.__dsHubUsed = 1; try { $('dsnPub').checked = false; history.replaceState(null, '', location.pathname + location.search); } catch (e) {} max = Math.max(max, Math.min(HUB.n, 8)); setTimeout(function () { go(HUB.code, true); }, 200); }
    var jh = /[#&]join=([A-Z]{4})/.exec(location.hash || '');
    // V08: «Make a server» in the portal opens the game with #host=1&sn=NAME&pub=0|1 → the room is made right away
    var hh = /[#&]host=1/.test(location.hash || ''), snm = /[#&]sn=([^&]*)/.exec(location.hash || '');
    if (hh && !window.__dsHostUsed) { window.__dsHostUsed = 1; try { sname = decodeURIComponent(snm ? snm[1] : '').slice(0, 30); } catch (e) {} $('dsnPub').checked = !/[#&]pub=0/.test(location.hash); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} setTimeout(function () { go(code4(), true); }, 300); }
    if (jh && !window.__dsJoinUsed) { window.__dsJoinUsed = 1; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} setTimeout(function () { go(jh[1], false); }, 300); }
    if (nh && (o.__near || !window.__dsNearUsed)) { window.__dsNearUsed = 1; try { $('dsnPub').checked = false; } catch (e) {} max = Math.max(2, max); go(nh[1], true); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  }

  // a small "waiting room" card: shows the code + people; the host presses Start
  function waiting(room, o) {
    var bg = modal('<h3>🌐 ' + esc(o.title || T('Room', 'الأوضة')) + '</h3><small>' + esc(T('Send this code to your friends:', 'ابعت الكود ده لصحابك:')) + '</small>' +
      '<div class="dsn-code">' + esc(room.code) + '</div><div class="dsn-ppl" id="dsnP"></div><small id="dsnW"></small>' +
      '<div class="dsn-r"><button class="dsn-b" id="dsnGo" type="button">' + esc(o.startText || T('▶ Start', '▶ ابدأ')) + '</button><button class="dsn-b gray" id="dsnL" type="button">' + esc(T('Leave', 'اخرج')) + '</button></div>');
    var $ = function (id) { return bg.querySelector('#' + id); };
    room.onPeople(function (ppl) {
      if (!bg.isConnected) return;
      $('dsnP').innerHTML = ppl.map(function (p, i) { return '<div class="dsn-p"><span class="dsn-dot" style="background:' + p.col + '"></span>' + esc(p.n) + (i === 0 ? ' 👑' : '') + (p.id === myId ? ' (' + esc(T('you', 'إنت')) + ')' : '') + '</div>'; }).join('');
      var need = o.min || 2; $('dsnGo').hidden = !room.isHost; $('dsnGo').disabled = ppl.length < need;
      $('dsnW').textContent = ppl.length < need ? T('Waiting for players…', 'مستني لاعيبة…') : (room.isHost ? T('Ready! Press Start.', 'جاهزين! دوس ابدأ.') : T('Waiting for the host to start…', 'مستني صاحب الأوضة يبدأ…'));
    });
    $('dsnGo').onclick = function () { if (o.onStart) o.onStart(); };
    if (HUB) {   // games zone: start by itself
      var fired = false, t0 = Date.now(), tk = setInterval(function () {
        if (!bg.isConnected || fired) return clearInterval(tk);
        var n = room.people.length, need = o.min || 2;
        if (room.isHost && n >= need && (n >= Math.min(HUB.n, o.max || 8) || Date.now() - t0 > 12000)) { fired = true; clearInterval(tk); if (o.onStart) o.onStart(); }
      }, 500);
    }
    $('dsnL').onclick = function () { room.leave(); bg.remove(); if (o.onLeave) o.onLeave(); };
    return { close: function () { bg.remove(); } };
  }

  // ---------- race mode for real-time games: everybody plays the same game at the same time, live score board ----------
  var R = { score: 0, st: 'wait', last: 0, timer: 0 };
  function raceBoard() {
    var room = DSNet.room; if (!room || !R.on) return;
    var el = document.getElementById('dsnBoard'); if (!el) { el = document.createElement('div'); el.id = 'dsnBoard'; el.className = 'dsn-board'; document.body.appendChild(el); }
    el.dir = en() ? 'ltr' : 'rtl';
    var ppl = room.people.slice(), sc = R.scores;
    ppl.forEach(function (p) { var v = sc[p.id]; p.sc = v ? v.s : 0; p.st2 = v ? v.st : 'wait'; if (p.id === myId) { p.sc = R.score; p.st2 = R.st; } });
    ppl.sort(function (a, b) { return b.sc - a.sc; });
    var ic = { play: '🎮', dead: '💀', win: '🏆', wait: '⏳' };
    el.innerHTML = '<div class="row"><span>🌐 ' + esc(room.code) + '</span><span>' + ppl.length + ' 👤</span></div>' + ppl.map(function (p, i) {
      return '<div class="row"><span><span class="dsn-dot" style="display:inline-block;vertical-align:-2px;background:' + p.col + '"></span> ' + (i + 1) + '. ' + esc(p.n) + (p.id === myId ? ' ★' : '') + ' ' + (ic[p.st2] || '') + '</span><b>' + Math.floor(p.sc) + '</b></div>';
    }).join('') + (room.isHost ? '<div class="row"><button type="button" class="dsn-b" id="dsnRgo" style="padding:4px 10px;font-size:13px;margin-top:4px">' + esc(T('▶ Start together', '▶ ابدأوا مع بعض')) + '</button><button type="button" class="dsn-b gray" id="dsnRx" style="padding:4px 10px;font-size:13px;margin-top:4px">✕</button></div>'
      : '<div class="row"><small>' + esc(T('The host starts the race', 'صاحب الأوضة بيبدأ السباق')) + '</small><button type="button" class="dsn-b gray" id="dsnRx" style="padding:4px 10px;font-size:13px;margin-top:4px">✕</button></div>');
    var g = document.getElementById('dsnRgo'); if (g) g.onclick = function () { var seed = Math.floor(Math.random() * 1e9); room.send('go', { seed: seed }); goRace(seed); };
    document.getElementById('dsnRx').onclick = function () { room.leave(); R.on = false; el.remove(); var f = document.getElementById('dsnFab'); if (f) f.hidden = false; };
  }
  function goRace(seed) { R.score = 0; R.st = 'play'; R.scores = {}; R.t0 = Date.now(); toast(T('GO! Race your friends', 'يلا! سابق صحابك'), 1400); if (R.o.onGo) try { R.o.onGo(seed); } catch (e) { console.error(e); } push(true); raceBoard(); }
  function push(now) {
    var room = DSNet.room; if (!room || !R.on) return;
    var t = Date.now(); if (!now && t - R.last < 500) { if (!R.timer) R.timer = setTimeout(function () { R.timer = 0; push(true); }, 520); return; }
    R.last = t; room.send('sc', { s: Math.floor(R.score), st: R.st }); raceBoard();
  }
  function race(o) {
    window.__dsLobbyCalled = 1;
    if (R.o) return; R.o = o; R.scores = {};
    // games without points: the score is how many seconds you stayed alive / playing since GO
    if (o.autoTime) setInterval(function () { if (R.on && R.st === 'play' && R.t0) { R.score = Math.floor((Date.now() - R.t0) / 1000); push(false); } }, 1000);
    function boot() {
      css(); var b = document.createElement('button'); b.type = 'button'; b.id = 'dsnFab'; b.className = 'dsn-fab'; b.setAttribute('data-online', '1');
      var nearM = false; try { nearM = localStorage.getItem('ds_play_mode') === 'near'; } catch (e) {}
      b.textContent = offline() || nearM ? '📶 ' + T('Nearby', 'جنب بعض') : '🌐 ' + T('Online', 'أونلاين');   // 📶 Nearby chosen in ⚙ → say so
      b.onclick = function () {
        lobby({ game: o.game, title: o.title, max: o.max || 8, onJoin: function (room) {
          R.on = true; b.hidden = true; R.st = 'wait'; if (window.DS_dock) window.DS_dock();
          room.on('sc', function (d, f) { R.scores[f] = d; raceBoard(); });
          room.on('go', function (d) { goRace(d.seed); });
          room.on('hi', function () { push(true); });
          room.onPeople(function () { raceBoard(); }); room.send('hi', {});
          if (HUB) { var t1 = Date.now(), tk2 = setInterval(function () {   // games zone: GO by itself when everyone is in
            if (R.st !== 'wait') return clearInterval(tk2);
            if (room.isHost && room.people.length >= 2 && (room.people.length >= HUB.n || Date.now() - t1 > 12000)) { clearInterval(tk2); var seed = Math.floor(Math.random() * 1e9); room.send('go', { seed: seed }); goRace(seed); }
          }, 500); }
          if (room.isHost) toast(T('Room ', 'الأوضة ') + room.code + T(' — send the code to your friends', ' — ابعت الكود لصحابك'), 3500);
        } });
      };
      if (o.fabStyle) b.style.cssText += ';' + o.fabStyle;
      document.body.appendChild(b);
      if ((HUB || /[#&](lo|join|host)=/.test(location.hash || '')) && !window.__dsRemoteLo) setTimeout(function () { b.click(); }, 700);
      // V02: games with the corner arrow bar (rotate.js) show 🌐 inside the bar instead; elsewhere you can drag this button out of the way
      if (window.DS_dock) window.DS_dock();
      var dg = null;
      b.addEventListener('pointerdown', function (e) { dg = { x: e.clientX, y: e.clientY, l: b.offsetLeft, t: b.offsetTop, m: false }; });
      addEventListener('pointermove', function (e) { if (!dg) return; var dx = e.clientX - dg.x, dy = e.clientY - dg.y; if (!dg.m && Math.abs(dx) + Math.abs(dy) > 10) dg.m = true; if (dg.m) { b.style.right = 'auto'; b.style.transform = 'none'; b.style.left = Math.max(0, dg.l + dx) + 'px'; b.style.top = Math.max(0, dg.t + dy) + 'px'; } });
      addEventListener('pointerup', function () { if (dg && dg.m) { var cl = function (ev) { ev.stopPropagation(); ev.preventDefault(); b.removeEventListener('click', cl, true); }; b.addEventListener('click', cl, true); } dg = null; });
    }
    if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  }

  // seeded random so everyone in a room gets the same dice / the same level
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // V08: opened from the portal (#join / #host) in a game whose online button is in its own menu → say where to tap
  setTimeout(function () {
    var m = /[#&](join=([A-Z]{4})|host=1|quick=1)/.exec(location.hash || ''); if (!m || window.__dsLobbyCalled || !document.body) return;
    toast(m[2] ? T('🌐 Tap the game\'s Online button — the code ' + m[2] + ' is filled in by itself', '🌐 دوس زرار «أونلاين» في اللعبة — الكود ' + m[2] + ' هيتكتب لوحده') : T('🌐 Tap the game\'s Online button — your server is made by itself', '🌐 دوس زرار «أونلاين» في اللعبة — السيرفر بتاعك هيتعمل لوحده'), 6000);
  }, 2500);

  window.DSNet = {
    ver: 'V13', guest: guest, hub: HUB, id: myId, servers: servers, nearest: nearest, mode: playMode, room: null, offline: offline, name: myName, T: T, esc: esc, toast: toast, modal: modal, colors: COLS,
    lobby: lobby, waiting: waiting, join: makeRoom, race: race, rng: rng, client: client,
    score: function (n) { if (!R.on) return; R.score = n; push(false); },
    status: function (s) { if (!R.on) return; R.st = s; push(true); },
    racing: function () { return !!R.on; }
  };
})();
