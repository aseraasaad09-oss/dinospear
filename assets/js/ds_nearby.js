/* DINOSPEAR NEARBY V02 (9/12) — V02: the 📡 radar (everyone near you, any page: their profile + invite to a game) and 'stay visible' mode.
   V01 — "play with the person next to you".
   A web page cannot use Bluetooth to find other phones, so this does the same job another way:
   1) you allow DINOSPEAR to see your area once (location permission, rounded to ~1 km — the exact spot is never sent);
   2) players in the same area who opened the same game show up in a list;
   3) tap one → they get "Play with <you>?" → yes → the two phones connect DIRECTLY (WebRTC, on the same Wi-Fi it stays local)
      and play as if online. Finding each other needs the internet for a moment; the game itself then runs phone-to-phone.
   API: DSNear.open({game,title,onMsg(obj),onStart()}), DSNear.send(obj), DSNear.live(), DSNear.peerName(), DSNear.close(),
        DSNear.radar() (the 📡 people-near-me panel), DSNear.listen() (quietly visible + can get invites on any page) */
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

  var S = { opt: null, ch: null, pc: null, dc: null, peer: null, peerName: '', panel: null, people: {}, relay: false };
  function cell(lat, lon) { return (Math.round(lat * 100) / 100).toFixed(2) + '_' + (Math.round(lon * 100) / 100).toFixed(2); }
  function where() {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) return no(new Error('nogeo'));
      navigator.geolocation.getCurrentPosition(function (p) { ok(cell(p.coords.latitude, p.coords.longitude)); }, no, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
    });
  }
  function paintPeople() {
    if (!S.panel) return;
    var L = Object.keys(S.people).map(function (k) { return S.people[k]; }).filter(function (p) { return p.id !== myId && (S.opt.game === '*' || p.game === S.opt.game); });
    var el = S.panel.querySelector('[data-ppl]');
    if (S.opt.game === '*') {
      el.innerHTML = L.length ? L.map(function (p) { return '<div class="dnr-p"><span>' + (p.av ? '<img src="' + esc(p.av) + '" style="width:30px;height:30px;border-radius:50%;vertical-align:middle;margin-inline-end:6px;object-fit:cover">' : '🦖 ') + esc(p.name) + '<br><small style="opacity:.65;font-weight:600">📍 ' + esc(p.page || '') + '</small></span><span style="white-space:nowrap">' +
        (p.user ? '<button class="dnr-b g" data-pf="' + esc(p.user) + '">👤</button>' : '') + '<button class="dnr-b" data-gi="' + esc(p.id) + '">🎮</button></span></div>'; }).join('')
        : '<p><span class="dnr-pulse"></span>' + T('بدوّر على حد جنبك… (لازم يكون فاتح DINOSPEAR وعامل «خليني ظاهر»)', 'Looking for people near you… (they need DINOSPEAR open with "stay visible" on)') + '</p>';
      el.querySelectorAll('[data-pf]').forEach(function (b) { b.onclick = function () { location.href = ROOT + 'app/profile.html?u=' + encodeURIComponent(b.getAttribute('data-pf')); }; });
      el.querySelectorAll('[data-gi]').forEach(function (b) { b.onclick = function () { pickGame(b.getAttribute('data-gi')); }; });
      return;
    }
    el.innerHTML = L.length ? L.map(function (p) { return '<div class="dnr-p"><span>🦖 ' + esc(p.name) + '</span><button class="dnr-b" data-inv="' + esc(p.id) + '">' + T('العب معاه', 'Play') + '</button></div>'; }).join('')
      : '<p><span class="dnr-pulse"></span>' + T('بدوّر على حد جنبك فاتح نفس اللعبة…', 'Looking for someone near you in the same game…') + '</p>';
    el.querySelectorAll('[data-inv]').forEach(function (b) { b.onclick = function () { invite(b.getAttribute('data-inv')); b.disabled = true; b.textContent = T('مستني رده…', 'Waiting…'); }; });
  }
  function bc(ev, data) { if (S.ch) S.ch.send({ type: 'broadcast', event: ev, payload: Object.assign({ from: myId, name: myName() }, data) }); }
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
  function goGame(url, c) { location.href = ROOT + url + '#near=' + c; }
  function onGameInvite(m) {
    if (m.to !== myId) return;
    var b = box('<h3>📡 ' + esc(m.name) + T(' عازمك تلعبوا', ' invites you to play') + '</h3><p style="font-size:18px;font-weight:800">' + esc(m.title) + '</p><p>' + T('هو جنبك دلوقتي.', 'They are near you right now.') + '</p><button class="dnr-b" data-y>' + T('يلا نلعب', "Let's play") + '</button><button class="dnr-b g" data-n>' + T('مش دلوقتي', 'Not now') + '</button>');
    try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {}
    b.querySelector('[data-n]').onclick = function () { bc('gno', { to: m.from }); b.remove(); };
    b.querySelector('[data-y]').onclick = function () { bc('gyes', { to: m.from, code: m.code }); b.remove(); setTimeout(function () { goGame(m.url, m.code); }, 400); };
  }
  function invite(id) { bc('inv', { to: id, game: S.opt.game }); }
  function onInvite(m) {
    if (m.to !== myId || S.peer) return;
    var b = box('<h3>📡 ' + T('تلعب مع ', 'Play with ') + esc(m.name) + '؟</h3><p>' + esc(S.opt.title || m.game) + '</p><button class="dnr-b" data-y>' + T('أيوه', 'Yes') + '</button><button class="dnr-b g" data-n>' + T('لأ', 'No') + '</button>');
    b.querySelector('[data-n]').onclick = function () { bc('no', { to: m.from }); b.remove(); };
    b.querySelector('[data-y]').onclick = function () { b.remove(); S.peer = m.from; S.peerName = m.name; bc('yes', { to: m.from }); rtc(false); };
  }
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
  function join(cellId) {
    return client().then(function (c) {
      var ch = S.ch = c.channel('near:' + cellId, { config: { presence: { key: myId }, broadcast: { self: false } } });
      ch.on('presence', { event: 'sync' }, function () { var st = ch.presenceState(); S.people = {}; Object.keys(st).forEach(function (k) { var p = st[k][0]; if (p) S.people[k] = p; }); paintPeople(); });
      ch.on('broadcast', { event: 'inv' }, function (e) { onInvite(e.payload); });
      ch.on('broadcast', { event: 'ginv' }, function (e) { onGameInvite(e.payload); });
      ch.on('broadcast', { event: 'gno' }, function (e) { if (e.payload.to !== myId || !S.wait) return; S.wait.querySelector('p:last-of-type').textContent = e.payload.name + T(' قال مش دلوقتي.', ' said not now.'); S.pend = null; });
      ch.on('broadcast', { event: 'gyes' }, function (e) { var m = e.payload; if (m.to !== myId || !S.pend || S.pend.code !== m.code) return; goGame(S.pend.url, S.pend.code); });
      ch.on('broadcast', { event: 'no' }, function (e) { if (e.payload.to === myId && S.panel) { S.panel.querySelector('[data-msg]').textContent = e.payload.name + T(' قال لأ.', ' said no.'); paintPeople(); } });
      ch.on('broadcast', { event: 'yes' }, function (e) { if (e.payload.to !== myId || S.peer) return; S.peer = e.payload.from; S.peerName = e.payload.name; rtc(true); });
      ch.on('broadcast', { event: 'sdp' }, function (e) {
        var m = e.payload; if (m.to !== myId || !S.pc) return;
        S.pc.setRemoteDescription(m.d).then(function () { if (m.d.type === 'offer') return S.pc.createAnswer().then(function (a) { return S.pc.setLocalDescription(a); }).then(function () { bc('sdp', { to: S.peer, d: S.pc.localDescription.toJSON() }); }); });
      });
      ch.on('broadcast', { event: 'ice' }, function (e) { if (e.payload.to === myId && S.pc) S.pc.addIceCandidate(e.payload.c).catch(function () {}); });
      ch.on('broadcast', { event: 'msg' }, function (e) { if (e.payload.to === myId && S.relay) { try { S.opt.onMsg && S.opt.onMsg(e.payload.m); } catch (x) {} } });
      ch.subscribe(function (s) { if (s === 'SUBSCRIBED') ch.track({ id: myId, name: myName(), game: S.opt.game, user: myUser(), page: here(), av: avSmall() }); });
    });
  }
  window.DSNear = {
    open: function (opt) {
      S.opt = opt || {};
      if (S.panel) return;
      S.panel = box('<h3>📡 ' + T('العب مع اللي جنبك', 'Play with someone nearby') + '</h3><p>' + T('هنحتاج إذن مكانك مرة واحدة (بيتقرّب لكيلو تقريباً، مكانك بالظبط مش بيتبعت). صاحبك يفتح نفس اللعبة ويدوس نفس الزرار.', 'We need your location once (rounded to about 1 km, your exact spot is never sent). Your friend opens the same game and taps the same button.') + '</p>' +
        '<div data-ppl></div><p data-msg style="color:#fca5a5"></p><button class="dnr-b g" data-x>' + T('قفل', 'Close') + '</button>');
      S.panel.querySelector('[data-x]').onclick = function () { S.panel.remove(); S.panel = null; };
      var msg = S.panel.querySelector('[data-msg]');
      paintPeople();
      if (!navigator.onLine) { msg.textContent = T('محتاج نت لحظة علشان تلاقوا بعض — بعدها اللعب بيبقى مباشر بينكم.', 'You need internet for a moment to find each other — then play goes phone to phone.'); return; }
      where().then(function (c) { try { localStorage.setItem('ds_near_ok', '1'); } catch (e) {} if (S.ch) { S.ch.track({ id: myId, name: myName(), game: S.opt.game, user: myUser(), page: here(), av: avSmall() }); return null; } return join(c); })
        .catch(function () { msg.textContent = T('ما اتديش إذن المكان — افتح الإذن من إعدادات المتصفح وجرّب تاني.', 'Location was not allowed — allow it in the browser settings and try again.'); });
    },
    radar: function () {
      S.opt = { game: '*' };
      if (S.panel) S.panel.remove();
      var vis = false; try { vis = localStorage.getItem('ds_near_vis') === '1'; } catch (e) {}
      S.panel = box('<h3>📡 ' + T('الناس اللي جنبك', 'People near you') + '</h3><p>' + T('زي البلوتوث: أي حد قريب منك (حوالي كيلو) وفاتح DINOSPEAR هيظهر هنا. 👤 تشوف بروفايله، 🎮 تعزمه على لعبة. مكانك بالظبط مش بيتبعت.', 'Like Bluetooth: anyone close to you (about 1 km) with DINOSPEAR open shows here. 👤 see their profile, 🎮 invite them to a game. Your exact spot is never sent.') + '</p>' +
        '<label style="display:flex;gap:8px;align-items:center;font-weight:800;margin:8px 0"><input type="checkbox" data-vis' + (vis ? ' checked' : '') + '> ' + T('خليني ظاهر للي جنبي (حتى وأنا في صفحة تانية)', 'Keep me visible to people near me (on every page)') + '</label>' +
        '<div data-ppl></div><p data-msg style="color:#fca5a5"></p><button class="dnr-b g" data-x>' + T('قفل', 'Close') + '</button>');
      S.panel.querySelector('[data-x]').onclick = function () { S.panel.remove(); S.panel = null; };
      S.panel.querySelector('[data-vis]').onchange = function (e) { try { localStorage.setItem('ds_near_vis', e.target.checked ? '1' : '0'); } catch (x) {} };
      var msg = S.panel.querySelector('[data-msg]');
      paintPeople();
      if (!navigator.onLine) { msg.textContent = T('محتاج نت لحظة علشان تلاقوا بعض.', 'You need internet for a moment to find each other.'); return; }
      if (S.ch) { try { S.ch.track({ id: myId, name: myName(), game: '*', user: myUser(), page: here(), av: avSmall() }); } catch (e) {} return; }
      where().then(function (c) { try { localStorage.setItem('ds_near_ok', '1'); } catch (e) {} return join(c); })
        .catch(function () { msg.textContent = T('ما اتديش إذن المكان — افتح الإذن من إعدادات المتصفح وجرّب تاني.', 'Location was not allowed — allow it in the browser settings and try again.'); });
    },
    listen: function () {
      if (S.ch || !navigator.onLine) return;
      try { if (localStorage.getItem('ds_near_ok') !== '1') return; } catch (e) { return; }
      S.opt = S.opt || { game: '*' };
      where().then(join).catch(function () {});
    },
    send: function (obj) {
      if (S.dc && S.dc.readyState === 'open') { try { S.dc.send(JSON.stringify(obj)); } catch (e) {} }
      else if (S.relay && S.peer) bc('msg', { to: S.peer, m: obj });
    },
    live: function () { return !!(S.peer && ((S.dc && S.dc.readyState === 'open') || S.relay)); },
    peerName: function () { return S.peerName; },
    close: function () { try { S.dc && S.dc.close(); S.pc && S.pc.close(); S.ch && S.ch.unsubscribe(); } catch (e) {} S.dc = S.pc = S.ch = S.peer = null; didStart = false; }
  };
})();
