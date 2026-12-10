/* DINOSPEAR NEARBY V04 (10/12: invite to the game you are already on now reloads it; one row per person) · V03 (Dec 2026) — "📡 nearest device to me", the site's Bluetooth-like mode.
   V03: 1) SAME NETWORK first: phones on one Wi-Fi / hotspot find each other with no permission (hashed public address, never sent);
        2) the ~1 km area only if location was allowed (or the person taps 📍);
        3) not on one network / no internet → "make a small network between us": a phone hotspot (no data needed, 2.4GHz ≈ 10 m+)
           and the direct QR link of ds_local.js. Inside a game lobby (DSNear.find) the two phones pair DIRECTLY (ds_local.js pairCode).
   V02: the 📡 radar (everyone near you, any page: their profile + invite to a game) and 'stay visible' mode.
   V01 — "play with the person next to you".
   A web page cannot use Bluetooth to reach another phone (Web Bluetooth only talks to gadgets), so this does the same job with Wi-Fi + WebRTC.
   API: DSNear.open({game,title,onMsg(obj),onStart()}), DSNear.send(obj), DSNear.live(), DSNear.peerName(), DSNear.close(),
        DSNear.radar(), DSNear.find({game,title,onCode(code),onLocal(),onOnline(),onClose()}), DSNear.smallNet(), DSNear.listen() */
(function () {
  if (window.DSNear) return;
  var SB_URL = 'https://djpgranztcqxyfehynux.supabase.co';
  var ROOT = '../';
  try { var cs = document.currentScript; if (cs && cs.src) ROOT = cs.src.replace(/assets\/js\/ds_nearby\.js.*$/, ''); } catch (e) {}
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var myId = Math.random().toString(36).slice(2, 10);
  function myName() {
    try {
      var k = Object.keys(localStorage).find(function (x) { return /^sb-.*-auth-token$/.test(x); }), j = k && JSON.parse(localStorage.getItem(k));
      var u = j && j.user && j.user.user_metadata && j.user.user_metadata.username;
      return String(u || localStorage.getItem('ds_name') || T('لاعب ', 'Player ') + myId.slice(0, 3).toUpperCase()).slice(0, 16);
    } catch (e) { return 'Player'; }
  }
  function myUser() { try { var k = Object.keys(localStorage).find(function (x) { return /^sb-.*-auth-token$/.test(x); }), j = k && JSON.parse(localStorage.getItem(k)); return (j && j.user && j.user.user_metadata && j.user.user_metadata.username) || ''; } catch (e) { return ''; } }
  function here() { var t = (document.title || '').split(/[|·—-]/)[0].trim(); return t.slice(0, 28) || 'DINOSPEAR'; }
  var GAMES = [['games/duel.html', '⚔️ BOSS DUEL'], ['games/duel3d.html', '⚔️ BOSS DUEL 3D'], ['games/duo.html', '📖 TWO PAGES'], ['games/killer.html', '🔪 THE KILLER WINNER'], ['games/rush3d.html', '🏃 DINO RUSH 3D']];
  function code4() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ', c = ''; for (var i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)]; return c; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var AV = null;
  function avSmall() {
    if (AV !== null) return AV; AV = '';
    try { var src = localStorage.getItem('ds_avatar'); if (src && /^data:image/.test(src)) { var im = new Image(); im.onload = function () { try { var c = document.createElement('canvas'); c.width = c.height = 40; c.getContext('2d').drawImage(im, 0, 0, 40, 40); AV = c.toDataURL('image/jpeg', .6); if (S.ch) S.ch.track({ id: myId, name: myName(), game: S.opt.game, user: myUser(), page: here(), av: AV }); } catch (e) {} }; im.src = src; } } catch (e) {}
    return AV;
  }
  var sb = null;
  function client() {
    if (sb) return Promise.resolve(sb);
    var p = Promise.resolve();
    if (!window.supabase) p = p.then(function () { return load(ROOT + 'assets/vendor/supabase-2.45.4.js'); });
    if (!window.ASER_KEY) p = p.then(function () { return load(ROOT + 'key.js'); });
    return p.then(function () { sb = window.supabase.createClient(SB_URL, window.ASER_KEY, { auth: { persistSession: false } }); return sb; });
  }
  var css = '.dnr-bg{position:fixed;inset:0;z-index:2147483300;background:rgba(2,6,23,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,system-ui,sans-serif}' +
    '.dnr-box{background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,.18);border-radius:22px;width:min(420px,100%);max-height:90vh;overflow:auto;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
    '.dnr-box h3{margin:0 0 6px;font-size:21px}.dnr-box p{opacity:.8;line-height:1.6;margin:6px 0;font-size:14px}' +
    '.dnr-b{border:0;border-radius:12px;padding:10px 14px;font:800 15px inherit;color:#fff;background:linear-gradient(135deg,#22c55e,#16a34a);cursor:pointer;margin:4px}.dnr-b.g{background:#334155}' +
    '.dnr-p{display:flex;justify-content:space-between;align-items:center;background:#1e293b;border-radius:12px;padding:8px 10px;margin:6px 0;font-weight:800}' +
    '.dnr-pulse{display:inline-block;width:10px;height:10px;border-radius:50%;background:#22c55e;margin-inline-end:6px;animation:dnrp 1.2s infinite}@keyframes dnrp{50%{opacity:.25}}';
  function style() { if (document.getElementById('dnr-css')) return; var s = document.createElement('style'); s.id = 'dnr-css'; s.textContent = css; document.head.appendChild(s); }
  function box(html) { style(); var b = document.createElement('div'); b.className = 'dnr-bg'; b.dir = EN() ? 'ltr' : 'rtl'; b.innerHTML = '<div class="dnr-box">' + html + '</div>'; document.body.appendChild(b); return b; }

  function cell(lat, lon) { return (Math.round(lat * 100) / 100).toFixed(2) + '_' + (Math.round(lon * 100) / 100).toFixed(2); }
  function where() {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) return no(new Error('nogeo'));
      navigator.geolocation.getCurrentPosition(function (p) { ok(cell(p.coords.latitude, p.coords.longitude)); }, no, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
    });
  }
  // ---------- V03: the same Wi-Fi = the nearest people ----------
  // Phones on one Wi-Fi / hotspot leave the internet through the same public address. We hash that address
  // (it is never sent or shown) and everybody with the same hash meets in one channel: no location permission needed.
  function netKey() {
    try { var c = sessionStorage.getItem('ds_lan'); if (c) return Promise.resolve(c); } catch (e) {}
    // the public address comes from a STUN answer (the same thing every video call does) — no extra website is asked
    function stun() {
      return new Promise(function (ok, no) {
        if (!window.RTCPeerConnection) return no(new Error('nortc'));
        var pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] }), v6 = null;
        var tm = setTimeout(function () { fin(); if (v6) ok({ ip: v6 }); else no(new Error('slow')); }, 4000);
        function fin() { clearTimeout(tm); try { pc.close(); } catch (e) {} }
        pc.onicecandidate = function (e) {
          if (!e.candidate) return; var c = e.candidate.candidate || '';
          var m4 = / (\d+\.\d+\.\d+\.\d+) \d+ typ srflx/.exec(c); if (m4) { fin(); ok({ ip: m4[1] }); return; }
          var m6 = / ([0-9a-f:]{6,}) \d+ typ srflx/i.exec(c); if (m6 && !v6) v6 = m6[1].split(':').slice(0, 4).join(':');   // IPv6: the network part only
        };
        try { pc.createDataChannel('x'); pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(function () { fin(); no(new Error('offer')); }); } catch (e) { fin(); no(e); }
      });
    }
    function get(u) { return Promise.race([fetch(u, { cache: 'no-store' }).then(function (r) { return r.json(); }), new Promise(function (_, no) { setTimeout(function () { no(new Error('slow')); }, 4500); })]); }
    return stun().catch(function () { return get('https://api4.ipify.org?format=json'); }).then(function (j) {
      if (!j || !j.ip || !window.crypto || !crypto.subtle) throw new Error('noip');
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('dinospear-lan|' + j.ip)).then(function (h) {
        var hex = Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        try { sessionStorage.setItem('ds_lan', hex); } catch (e) {} return hex;
      });
    });
  }
  var S = { opt: null, chs: {}, by: { geo: {}, lan: {} }, people: {}, pc: null, dc: null, peer: null, peerName: '', panel: null, relay: false, seen: {} };
  function me() { return { id: myId, name: myName(), game: S.opt.game, user: myUser(), page: here(), av: avSmall() }; }
  function trackMe() { var o = me(); Object.keys(S.chs).forEach(function (k) { try { S.chs[k].track(o); } catch (e) {} }); }
  function merge() {
    S.people = {};
    ['geo', 'lan'].forEach(function (v) { Object.keys(S.by[v]).forEach(function (k) { var p = {}; for (var x in S.by[v][k]) p[x] = S.by[v][k][x]; p.via = v; S.people[k] = p; }); });
    paintPeople();
  }
  function tag(p) { return p.via === 'lan' ? '<small style="color:#4ade80;font-weight:800">📶 ' + T('نفس الشبكة · جنبك', 'Same network · next to you') + '</small>' : '<small style="opacity:.65;font-weight:600">📍 ' + T('في منطقتك', 'In your area') + '</small>'; }
  function list() { var seen = {}; return Object.keys(S.people).map(function (k) { return S.people[k]; }).reverse().filter(function (p) { var k = (p.user || p.name || p.id) + '|' + (S.opt.game === '*' ? '' : p.game); if (seen[k]) return false; seen[k] = 1; return true; }).reverse().filter(function (p) { return p.id !== myId && (S.opt.game === '*' || p.game === S.opt.game); }).sort(function (a, b) { return (a.via === 'lan' ? 0 : 1) - (b.via === 'lan' ? 0 : 1); }); }
  function paintPeople() {
    if (!S.panel) return;
    var L = list(), el = S.panel.querySelector('[data-ppl]'); if (!el) return;
    var empty = '<p><span class="dnr-pulse"></span>' + (S.opt.game === '*'
      ? T('بدوّر على أقرب جهاز… (التاني لازم يكون فاتح DINOSPEAR ودايس «أقرب جهاز ليا» أو عامل «خليني ظاهر»)', 'Looking for the nearest device… (the other one needs DINOSPEAR open on “Nearest device” or with “stay visible” on)')
      : T('بدوّر على حد جنبك فاتح نفس اللعبة…', 'Looking for someone near you in the same game…')) + '</p>';
    if (S.opt.game === '*') {
      el.innerHTML = L.length ? L.map(function (p) { return '<div class="dnr-p"><span>' + (p.av ? '<img src="' + esc(p.av) + '" style="width:30px;height:30px;border-radius:50%;vertical-align:middle;margin-inline-end:6px;object-fit:cover">' : '🦖 ') + esc(p.name) + '<br>' + tag(p) + ' <small style="opacity:.6">· ' + esc(p.page || '') + '</small></span><span style="white-space:nowrap">' +
        (p.user ? '<button class="dnr-b g" data-pf="' + esc(p.user) + '">👤</button>' : '') + '<button class="dnr-b" data-gi="' + esc(p.id) + '">🎮</button></span></div>'; }).join('') : empty;
      el.querySelectorAll('[data-pf]').forEach(function (b) { b.onclick = function () { location.href = ROOT + 'app/profile.html?u=' + encodeURIComponent(b.getAttribute('data-pf')); }; });
      el.querySelectorAll('[data-gi]').forEach(function (b) { b.onclick = function () { pickGame(b.getAttribute('data-gi')); }; });
      return;
    }
    el.innerHTML = L.length ? L.map(function (p) { return '<div class="dnr-p"><span>🦖 ' + esc(p.name) + '<br>' + tag(p) + '</span><button class="dnr-b" data-inv="' + esc(p.id) + '">' + T('العب معاه', 'Play') + '</button></div>'; }).join('') : empty;
    el.querySelectorAll('[data-inv]').forEach(function (b) { b.onclick = function () { invite(b.getAttribute('data-inv')); b.disabled = true; b.textContent = T('مستني رده…', 'Waiting…'); }; });
  }
  // a message goes out on every channel we are in (same network + area); the other side keeps the first copy only
  function bc(ev, data) {
    var p = { from: myId, name: myName(), k: Math.random().toString(36).slice(2, 10) }; for (var x in data) p[x] = data[x];
    Object.keys(S.chs).forEach(function (v) { try { S.chs[v].send({ type: 'broadcast', event: ev, payload: p }); } catch (e) {} });
  }
  function pickGame(id) {
    var p = S.people[id] || {}, b = box('<h3>🎮 ' + T('تلعب إيه مع ', 'Play what with ') + esc(p.name || '?') + '؟</h3>' +
      GAMES.map(function (g, i) { return '<button class="dnr-b" style="display:block;width:100%;margin:6px 0" data-g="' + i + '">' + esc(g[1]) + '</button>'; }).join('') + '<button class="dnr-b g" data-x>' + T('رجوع', 'Back') + '</button>');
    b.querySelector('[data-x]').onclick = function () { b.remove(); };
    b.querySelectorAll('[data-g]').forEach(function (x) { x.onclick = function () {
      var g = GAMES[+x.getAttribute('data-g')], c = code4(); b.remove();
      S.pend = { to: id, url: g[0], code: c };
      bc('ginv', { to: id, url: g[0], title: g[1], code: c });
      var w = box('<h3>📡 ' + T('بعتنا العزومة لـ', 'Invite sent to ') + ' ' + esc(p.name || '?') + '</h3><p>' + esc(g[1]) + '</p><p><span class="dnr-pulse"></span>' + T('مستني رده…', 'Waiting for an answer…') + '</p><button class="dnr-b g" data-x>' + T('إلغاء', 'Cancel') + '</button>');
      S.wait = w; w.querySelector('[data-x]').onclick = function () { S.pend = null; w.remove(); S.wait = null; };
    }; });
  }
  // V04: if you are already on that game, only the #hash would change and nothing would happen → reload the page
  function goGame(url, c) {
    var to = new URL(ROOT + url, location.href);
    if (to.pathname === location.pathname) { try { history.replaceState(null, '', to.pathname + location.search + '#near=' + c); } catch (e) { location.hash = 'near=' + c; } location.reload(); return; }
    location.href = to.href + '#near=' + c;
  }
  function onGameInvite(m) {
    if (m.to !== myId) return;
    var b = box('<h3>📡 ' + esc(m.name) + T(' عازمك تلعبوا', ' invites you to play') + '</h3><p style="font-size:18px;font-weight:800">' + esc(m.title) + '</p><p>' + T('هو جنبك دلوقتي.', 'They are near you right now.') + '</p><button class="dnr-b" data-y>' + T('يلا نلعب', "Let's play") + '</button><button class="dnr-b g" data-n>' + T('مش دلوقتي', 'Not now') + '</button>');
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
    b.querySelector('[data-n]').onclick = function () { bc('gno', { to: m.from }); b.remove(); };
    b.querySelector('[data-y]').onclick = function () { bc('gyes', { to: m.from, code: m.code }); b.remove(); setTimeout(function () { goGame(m.url, m.code); }, 400); };
  }
  function invite(id) { S.code = code4(); bc('inv', { to: id, game: S.opt.game, code: S.code }); }
  function onInvite(m) {
    if (m.to !== myId || S.peer) return;
    var b = box('<h3>📡 ' + T('تلعب مع ', 'Play with ') + esc(m.name) + '؟</h3><p>' + esc(S.opt.title || m.game) + '</p><button class="dnr-b" data-y>' + T('أيوه', 'Yes') + '</button><button class="dnr-b g" data-n>' + T('لأ', 'No') + '</button>');
    b.querySelector('[data-n]').onclick = function () { bc('no', { to: m.from }); b.remove(); };
    b.querySelector('[data-y]').onclick = function () {
      b.remove(); S.peer = m.from; S.peerName = m.name; bc('yes', { to: m.from, code: m.code });
      if (S.opt.onCode && m.code) return paired(m.code); rtc(false);
    };
  }
  // V03: inside a game lobby (DSNet) both phones get the same private code and ds_local.js links them directly
  function paired(code) { if (S.panel) { S.panel.remove(); S.panel = null; } var f = S.opt.onCode; leaveChs(); if (f) f(code); }
  function rtc(host) {
    var pc = S.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pc.onicecandidate = function (e) { if (e.candidate) bc('ice', { to: S.peer, c: e.candidate.toJSON() }); };
    function wire(dc) {
      S.dc = dc;
      dc.onopen = started;
      dc.onmessage = function (e) { try { S.opt.onMsg && S.opt.onMsg(JSON.parse(e.data)); } catch (x) {} };
    }
    if (host) { wire(pc.createDataChannel('ds', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { bc('sdp', { to: S.peer, d: pc.localDescription.toJSON() }); }); }
    else pc.ondatachannel = function (e) { wire(e.channel); };
    // if a direct link cannot be made in 8 s (strict networks), keep playing through the relay
    setTimeout(function () { if (!S.dc || S.dc.readyState !== 'open') { S.relay = true; started(); } }, 8000);
  }
  var didStart = false;
  function started() {
    if (didStart) return; didStart = true;
    if (S.panel) { S.panel.remove(); S.panel = null; }
    var t = document.createElement('div'); t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483300;background:#16a34a;color:#fff;border-radius:999px;padding:10px 18px;font:800 15px Cairo,system-ui';
    t.textContent = '📡 ' + T('متوصّل مع ', 'Connected to ') + S.peerName + (S.relay ? '' : T(' (مباشر)', ' (direct)')); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3000);
    S.opt.onStart && S.opt.onStart();
  }
  function join(via, key) {
    if (S.chs[via]) { trackMe(); return Promise.resolve(); }
    return client().then(function (c) {
      var ch = S.chs[via] = c.channel((via === 'lan' ? 'lan:' : 'near:') + key, { config: { presence: { key: myId }, broadcast: { self: false } } });
      function hear(ev, fn) { ch.on('broadcast', { event: ev }, function (e) { var p = e.payload || {}; if (p.k) { if (S.seen[p.k]) return; S.seen[p.k] = 1; } fn(p); }); }
      ch.on('presence', { event: 'sync' }, function () { var st = ch.presenceState(); S.by[via] = {}; Object.keys(st).forEach(function (k) { var p = st[k][0]; if (p) S.by[via][k] = p; }); merge(); });
      hear('inv', onInvite);
      hear('ginv', onGameInvite);
      hear('gno', function (m) { if (m.to !== myId || !S.wait) return; S.wait.querySelector('p:last-of-type').textContent = m.name + T(' قال مش دلوقتي.', ' said not now.'); S.pend = null; });
      hear('gyes', function (m) { if (m.to !== myId || !S.pend || S.pend.code !== m.code) return; goGame(S.pend.url, S.pend.code); });
      hear('no', function (m) { if (m.to === myId && S.panel) { S.panel.querySelector('[data-msg]').textContent = m.name + T(' قال لأ.', ' said no.'); paintPeople(); } });
      hear('yes', function (m) { if (m.to !== myId || S.peer) return; S.peer = m.from; S.peerName = m.name; if (S.opt.onCode && m.code) return paired(m.code); rtc(true); });
      hear('sdp', function (m) {
        if (m.to !== myId || !S.pc) return;
        S.pc.setRemoteDescription(m.d).then(function () { if (m.d.type === 'offer') return S.pc.createAnswer().then(function (a) { return S.pc.setLocalDescription(a); }).then(function () { bc('sdp', { to: S.peer, d: S.pc.localDescription.toJSON() }); }); });
      });
      hear('ice', function (m) { if (m.to === myId && S.pc) S.pc.addIceCandidate(m.c).catch(function () {}); });
      hear('msg', function (m) { if (m.to === myId && S.relay) { try { S.opt.onMsg && S.opt.onMsg(m.m); } catch (x) {} } });
      ch.subscribe(function (s) { if (s === 'SUBSCRIBED') ch.track(me()); });
    });
  }
  function leaveChs() { Object.keys(S.chs).forEach(function (v) { try { S.chs[v].unsubscribe(); } catch (e) {} }); S.chs = {}; S.by = { geo: {}, lan: {} }; S.people = {}; }
  function geoOk() { try { return localStorage.getItem('ds_near_ok') === '1'; } catch (e) { return false; } }
  function joinGeo(ask) {
    if (!ask && !geoOk()) return Promise.resolve(false);
    return where().then(function (c) { try { localStorage.setItem('ds_near_ok', '1'); } catch (e) {} return join('geo', c).then(function () { return true; }); });
  }
  // look on the same network first (no permission); the ~1 km area joins in if it was allowed before (or when asked)
  function search(msg) {
    if (!navigator.onLine) { if (msg) msg.textContent = T('مفيش نت — اعملوا شبكة صغيرة بينكم من الزرار اللي تحت.', 'No internet — make a small network between you with the button below.'); return; }
    var geoP = joinGeo(false).catch(function () { return false; });
    netKey().then(function (k) { return join('lan', k); }).catch(function () {
      // the address could not be read (blocked) → fall back to the area, asking for location
      return geoP.then(function (had) { if (!had) return joinGeo(true); }).catch(function () { if (msg) msg.textContent = T('ما اتديش إذن المكان — افتح الإذن من إعدادات المتصفح وجرّب تاني.', 'Location was not allowed — allow it in the browser settings and try again.'); });
    });
  }
  function areaBtn() { return geoOk() ? '' : '<button class="dnr-b g" data-area>📍 ' + T('دوّر في المنطقة كمان (حوالي كيلو)', 'Also look in my area (~1 km)') + '</button>'; }
  function bindArea(msg) { var a = S.panel && S.panel.querySelector('[data-area]'); if (a) a.onclick = function () { a.disabled = true; joinGeo(true).then(function () { a.remove(); }).catch(function () { a.disabled = false; msg.textContent = T('ما اتديش إذن المكان.', 'Location was not allowed.'); }); }; }

  // ---------- V03: no shared network / no internet → a small network between the two phones ----------
  var LOCAL_GAMES = [['games/duel.html', '⚔️ BOSS DUEL'], ['games/duel3d.html', '⚔️ BOSS DUEL 3D'], ['games/colors.html', '🎨 HUE HERO']];
  function smallNet(onGo) {
    var b = box('<h3>📶 ' + T('اعمل شبكة صغيرة بينّا', 'Make a small network between us') + '</h3>' +
      '<p style="opacity:1">' + T('ده بيشتغل زي البلوتوث بس أبعد وأسرع، ومن غير نت ولا باقة:', 'Works like Bluetooth but further and faster, with no internet and no data plan:') + '</p>' +
      '<p>1️⃣ ' + T('واحد فيكم يفتح <b>نقطة الاتصال (Hotspot)</b> من إعدادات الموبايل — مش لازم يكون عليها نت.', 'One of you turns on the <b>Hotspot</b> in the phone settings — it does not need internet.') + '</p>' +
      '<p>2️⃣ ' + T('التاني يدخل على الهوتسبوت دي من الواي فاي.', 'The other one joins that hotspot from Wi-Fi.') + '</p>' +
      '<p>📏 ' + T('<b>المسافة:</b> اختار تردد <b>2.4GHz</b> في إعدادات الهوتسبوت — بيوصل حوالي 10 متر وأكتر حتى ورا حيطة. لو قاعدين جنب بعض وعايزين أسرع اختار <b>5GHz</b>.', '<b>Range:</b> pick the <b>2.4GHz</b> band in the hotspot settings — it reaches about 10 m or more, even through a wall. Sitting close and want it faster? Pick <b>5GHz</b>.') + '</p>' +
      '<p>3️⃣ ' + T('افتحوا نفس اللعبة — هتتوصلوا مباشر بالكاميرا (QR)، والموقع بيظبط كمية البيانات على قد قوة الشبكة.', 'Open the same game — you connect directly by camera (QR), and the site sizes the data to the signal.') + '</p>' +
      (onGo ? '<button class="dnr-b" data-go style="display:block;width:100%">▶ ' + T('يلا، وصّلنا', 'Go, connect us') + '</button>'
        : LOCAL_GAMES.map(function (g, i) { return '<button class="dnr-b" style="display:block;width:100%;margin:6px 0" data-lg="' + i + '">' + esc(g[1]) + '</button>'; }).join('')) +
      '<button class="dnr-b g" data-x>' + T('رجوع', 'Back') + '</button>');
    b.querySelector('[data-x]').onclick = function () { b.remove(); };
    if (onGo) b.querySelector('[data-go]').onclick = function () { b.remove(); onGo(); };
    b.querySelectorAll('[data-lg]').forEach(function (x) { x.onclick = function () { location.href = ROOT + LOCAL_GAMES[+x.getAttribute('data-lg')][0] + '#nl=1'; }; });
    return b;
  }

  window.DSNear = {
    ver: 'V03',
    open: function (opt) {
      S.opt = opt || {};
      if (S.panel) return;
      S.panel = box('<h3>📡 ' + T('العب مع اللي جنبك', 'Play with someone nearby') + '</h3><p>' + T('اللي على نفس الواي فاي بيظهروا على طول. صاحبك يفتح نفس اللعبة ويدوس نفس الزرار.', 'People on the same Wi-Fi show up right away. Your friend opens the same game and taps the same button.') + '</p>' +
        '<div data-ppl></div><p data-msg style="color:#fca5a5"></p>' + areaBtn() + '<button class="dnr-b g" data-x>' + T('قفل', 'Close') + '</button>');
      S.panel.querySelector('[data-x]').onclick = function () { S.panel.remove(); S.panel = null; };
      var msg = S.panel.querySelector('[data-msg]');
      paintPeople(); bindArea(msg); search(msg);
    },
    // V03: 📡 nearest device for a game lobby (ds_net.js): onCode(code) → both phones pair directly; onLocal() → the QR / hotspot way; onOnline() → normal rooms
    find: function (opt) {
      S.opt = opt || {}; S.peer = null;
      if (S.panel) S.panel.remove();
      S.panel = box('<h3>📡 ' + T('أقرب جهاز ليا', 'Nearest device') + (opt.title ? ' · ' + esc(opt.title) : '') + '</h3><p>' + T('اللي معاك على نفس الشبكة وفاتح نفس اللعبة بيظهر هنا. تدوس «العب معاه» → التليفونين بيتوصلوا ببعض مباشر.', 'Whoever is on your network in the same game shows here. Tap “Play” → the two phones link directly.') + '</p>' +
        '<div data-ppl></div><p data-msg style="color:#fca5a5"></p>' + areaBtn() +
        '<button class="dnr-b" data-sn style="background:linear-gradient(135deg,#0ea5e9,#6366f1)">📶 ' + T('مش على نفس الشبكة / مفيش نت', 'Not on the same network / no internet') + '</button>' +
        (opt.onOnline ? '<button class="dnr-b g" data-on>🌐 ' + T('أوض أونلاين', 'Online rooms') + '</button>' : '') +
        '<button class="dnr-b g" data-x>' + T('قفل', 'Close') + '</button>');
      var P = S.panel, msg = P.querySelector('[data-msg]');
      function shut() { leaveChs(); P.remove(); if (S.panel === P) S.panel = null; }
      P.querySelector('[data-x]').onclick = function () { shut(); if (opt.onClose) opt.onClose(); };
      P.querySelector('[data-sn]').onclick = function () { smallNet(function () { shut(); if (opt.onLocal) opt.onLocal(); }); };
      var on = P.querySelector('[data-on]'); if (on) on.onclick = function () { shut(); opt.onOnline(); };
      paintPeople(); bindArea(msg); search(msg);
      if (!navigator.onLine) P.querySelector('[data-sn]').click();
    },
    // 📡 the nearest-device panel on any page (home, profile, hub)
    radar: function () {
      S.opt = { game: '*' };
      if (S.panel) S.panel.remove();
      var vis = false; try { vis = localStorage.getItem('ds_near_vis') === '1'; } catch (e) {}
      S.panel = box('<h3>📡 ' + T('أقرب جهاز ليا', 'Nearest device to me') + '</h3><p>' + T('زي البلوتوث: أي حد معاك على <b>نفس الشبكة</b> (نفس الواي فاي أو الهوتسبوت) وفاتح DINOSPEAR بيظهر أول واحد. 👤 بروفايله، 🎮 تعزمه على لعبة وتتوصلوا مباشر.', 'Like Bluetooth: anyone on <b>your network</b> (same Wi-Fi or hotspot) with DINOSPEAR open shows first. 👤 their profile, 🎮 invite them and link directly.') + '</p>' +
        '<label style="display:flex;gap:8px;align-items:center;font-weight:800;margin:8px 0"><input type="checkbox" data-vis' + (vis ? ' checked' : '') + '> ' + T('خليني ظاهر للي جنبي (حتى وأنا في صفحة تانية)', 'Keep me visible to people near me (on every page)') + '</label>' +
        '<div data-ppl></div><p data-msg style="color:#fca5a5"></p>' + areaBtn() +
        '<button class="dnr-b" data-sn style="background:linear-gradient(135deg,#0ea5e9,#6366f1)">📶 ' + T('مش على نفس الشبكة / مفيش نت → شبكة صغيرة بينّا', 'Not on one network / no internet → a small network between us') + '</button>' +
        '<button class="dnr-b g" data-x>' + T('قفل', 'Close') + '</button>');
      S.panel.querySelector('[data-x]').onclick = function () { S.panel.remove(); S.panel = null; };
      S.panel.querySelector('[data-vis]').onchange = function (e) { try { localStorage.setItem('ds_near_vis', e.target.checked ? '1' : '0'); } catch (x) {} };
      S.panel.querySelector('[data-sn]').onclick = function () { smallNet(); };
      var msg = S.panel.querySelector('[data-msg]');
      paintPeople(); bindArea(msg);
      if (Object.keys(S.chs).length) { trackMe(); return; }
      search(msg);
    },
    smallNet: smallNet,
    listen: function () {
      if (Object.keys(S.chs).length || !navigator.onLine) return;
      S.opt = S.opt || { game: '*' };
      netKey().then(function (k) { return join('lan', k); }).catch(function () {});
      joinGeo(false).catch(function () {});
    },
    send: function (obj) {
      if (S.dc && S.dc.readyState === 'open') { try { S.dc.send(JSON.stringify(obj)); } catch (e) {} }
      else if (S.relay && S.peer) bc('msg', { to: S.peer, m: obj });
    },
    live: function () { return !!(S.peer && ((S.dc && S.dc.readyState === 'open') || S.relay)); },
    peerName: function () { return S.peerName; },
    close: function () { try { S.dc && S.dc.close(); S.pc && S.pc.close(); } catch (e) {} leaveChs(); S.dc = S.pc = S.peer = null; didStart = false; }
  };
})();
