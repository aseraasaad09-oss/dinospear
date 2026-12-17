/* SOMBIE V02 — works with no internet (three.js + models inside the game folder, everything saved on first visit), new motion: intro, wheel lights + confetti, hit sparks, heart shatter, low-health glow; new settings with sliders and switches.
   SOMBIE V01 — screens, the two wheels, controls, sound, the 2D view, online rooms and the game loop.
   Views: 2D | flat hero + 3D world | full 3D — read from the site-wide setting ds_gfx_mode, so changing it here changes it everywhere.
   Online: every game is a room. Alone = a room only you are in (others can jump in if you allow it), friends = a room code,
   anyone = join a room that is already playing (that button only shows up when someone is playing). The host runs the rules. */
(function () {
  'use strict';
  var D = window.SOMBIE_DATA, Sim = window.SombieSim, SPR = window.SOMBIE_SPR;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function g(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var EN = g('aser_lang', 'ar') === 'en';
  function T(k) { var w = D.W[k]; return w ? (EN ? w[1] : w[0]) : k; }
  function TT(a, b) { return EN ? b : a; }
  function nm(o) { return EN ? o.en : o.ar; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function abName(a) { var w = D.W.abNames[a]; return w ? (EN ? w[1] : w[0]) : a; }
  document.documentElement.lang = EN ? 'en' : 'ar'; document.documentElement.dir = EN ? 'ltr' : 'rtl';
  document.title = 'SOMBIE — ' + T('tag');
  var TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0 && matchMedia('(pointer:coarse)').matches);
  var ME = (function () { try { var v = sessionStorage.getItem('sb_id'); if (!v) { v = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('sb_id', v); } return v; } catch (e) { return Math.random().toString(36).slice(2, 10); } })();
  function myName() {
    try { var k = Object.keys(localStorage).find(function (x) { return /^sb-.*-auth-token$/.test(x); }), j = k && JSON.parse(localStorage.getItem(k)); var u = j && j.user && j.user.user_metadata && j.user.user_metadata.username; if (u) return String(u).slice(0, 14); } catch (e) {}
    return String(g('ds_name', '') || TT('لاعب ', 'Player ') + ME.slice(0, 3).toUpperCase()).slice(0, 14);
  }

  // ---------- progress ----------
  var SAVE = (function () { try { var s = JSON.parse(g('sombie_save', 'null')); if (s && s.own) return s; } catch (e) {} return { coins: 150, own: { hassan: 1, antar: 1 }, charms: {}, equip: [], wins: 0, losses: 0, games: 0 }; })();
  if (/[?&]rich=1/.test(location.search)) { SAVE.coins = 99999; }
  function save() { sset('sombie_save', JSON.stringify(SAVE)); }
  function owned() { return D.SAV.filter(function (s) { return SAVE.own[s.id]; }); }

  // ---------- settings ----------
  var PREF = {
    view: function () { var v = g('ds_gfx_mode', '3d'); return v === '2d' || v === 'mix' ? v : '3d'; },
    // what is drawn: 2D, or flat characters in the 3D world (the 3D button), or the Blender models (only if picked)
    rmode: function () { var v = PREF.view(); return v === '2d' ? '2d' : v === '3d' && g('sb_models', '0') === '1' ? '3d' : 'mix'; },
    fx: function () { return +g('ds_vol_fx', '1'); }, mu: function () { return +g('ds_vol_mu', '1'); },
    vib: function () { return g('ds_l_haptic', 'on') !== 'off'; }, big: function () { return +g('ds_big', '1') || 1; },
    lay: function () { return +g('sb_lay', '0') || 0; }, nums: function () { return g('sb_nums', '1') === '1'; },
    cam: function () { return +g('sb_cam', '1') || 1; }, open: function () { return g('sb_open', '1') === '1'; },
    q: function () { return g('ds_q', '0'); }
  };
  function applyLayout() {
    document.body.className = document.body.className.replace(/\b(lay\d|touch|desk)\b/g, '').replace(/\s+/g, ' ').trim() + ' lay' + PREF.lay() + (TOUCH ? ' touch' : ' desk');
    document.documentElement.style.setProperty('--big', PREF.big());
    document.documentElement.style.setProperty('--ts', +g('sb_ts', '1') || 1);
    document.body.classList.toggle('hc', g('sb_hc', '0') === '1');
  }
  function buzz(ms) { if (PREF.vib() && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

  // ---------- sound (made in code, no files to download) ----------
  var AC = null, master = null, muGain = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); muGain = AC.createGain(); muGain.connect(AC.destination); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, vol, slide, delay) {
    var a = ac(); if (!a || PREF.fx() <= 0) return;
    var t = a.currentTime + (delay || 0), o = a.createOscillator(), gn = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    gn.gain.setValueAtTime((vol || 0.15) * PREF.fx(), t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d, vol, hp) {
    var a = ac(); if (!a || PREF.fx() <= 0) return;
    var b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(); f.type = 'highpass'; f.frequency.value = hp || 800; gn.gain.value = (vol || 0.2) * PREF.fx();
    s.buffer = b; s.connect(f); f.connect(gn); gn.connect(master); s.start();
  }
  var SFX = {
    tick: function () { tone(1400, 0.03, 'square', 0.05); }, click: function () { tone(700, 0.05, 'triangle', 0.08); },
    swing: function () { noise(0.12, 0.12, 2000); }, hit: function () { tone(180, 0.12, 'square', 0.12, 0.5); noise(0.08, 0.1, 1200); },
    heart: function () { tone(520, 0.12, 'sawtooth', 0.15, 2); tone(880, 0.3, 'triangle', 0.15, 0.5, 0.1); buzz(60); },
    chit: function () { tone(300, 0.2, 'sawtooth', 0.14, 0.4); buzz(40); }, phit: function () { tone(140, 0.15, 'square', 0.1, 0.6); buzz(25); },
    ab: function () { tone(440, 0.25, 'triangle', 0.15, 2.2); }, mab: function () { tone(110, 0.5, 'sawtooth', 0.12, 0.6); },
    freeze: function () { tone(1800, 0.4, 'sine', 0.1, 0.5); }, zap: function () { noise(0.25, 0.25, 3000); tone(90, 0.2, 'square', 0.15); },
    heal: function () { tone(660, 0.15, 'sine', 0.12); tone(990, 0.2, 'sine', 0.12, 1, 0.1); }, snatch: function () { tone(900, 0.6, 'sawtooth', 0.15, 0.3); buzz([80, 40, 80]); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, 'triangle', 0.16, 1, i * 0.12); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.35, 'sawtooth', 0.12, 1, i * 0.16); }); },
    boom: function () { noise(0.3, 0.2, 200); }, shoot: function () { tone(900, 0.1, 'sine', 0.08, 1.8); }
  };
  // night music: a slow hijaz drone with a darbuka (doum-tak) — Egyptian night feeling
  var music = { on: false, timer: 0, step: 0 };
  var HIJAZ = [146.8, 155.6, 185, 196, 220, 233.1, 261.6, 293.7];
  function musicStart() {
    if (music.on || PREF.mu() <= 0) return; var a = ac(); if (!a) return; music.on = true; muGain.gain.value = 0.5 * PREF.mu();
    music.timer = setInterval(function () {
      if (!music.on) return; var a = AC, t = a.currentTime, st = music.step++;
      var pat = [1, 0, 0, 2, 0, 2, 1, 0]; var k = pat[st % 8];
      if (k) { var o = a.createOscillator(), gn = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(k === 1 ? 90 : 220, t); o.frequency.exponentialRampToValueAtTime(k === 1 ? 50 : 180, t + 0.12); gn.gain.setValueAtTime(k === 1 ? 0.35 : 0.12, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(gn); gn.connect(muGain); o.start(t); o.stop(t + 0.2); }
      if (st % 4 === 0) { var n = HIJAZ[[0, 1, 2, 3, 4, 3, 2, 1][(st / 4 | 0) % 8]], o2 = a.createOscillator(), g2 = a.createGain(); o2.type = 'triangle'; o2.frequency.value = n * 2; g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.06, t + 0.08); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o2.connect(g2); g2.connect(muGain); o2.start(t); o2.stop(t + 1); }
    }, 200);
  }
  function musicStop() { music.on = false; clearInterval(music.timer); }

  // ---------- online: Supabase Realtime (or a same-browser test channel with ?net=local) ----------
  var NET = (function () {
    var LOCAL = /[?&]net=local/.test(location.search), SB_URL = 'https://djpgranztcqxyfehynux.supabase.co', sb = null;
    function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
    function client() {
      if (sb) return Promise.resolve(sb);
      var p = Promise.resolve();
      if (!window.supabase) p = p.then(function () { return load('../../assets/vendor/supabase-2.45.4.js'); });
      if (!window.ASER_KEY) p = p.then(function () { return load('../../key.js'); });
      return p.then(function () { if (!window.supabase || !window.ASER_KEY) throw new Error('nokey'); sb = window.supabase.createClient(SB_URL, window.ASER_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 40 } } }); return sb; });
    }
    function online() { return LOCAL || (navigator.onLine && g('ds_play_mode', 'on') !== 'off'); }
    // ---- local test transport: BroadcastChannel + heartbeat presence ----
    function localChan(name, meta, h) {
      var bc = new BroadcastChannel('sb-' + name), peers = {}, alive = true, my = meta;
      function people() { var now = Date.now(), out = []; for (var k in peers) if (now - peers[k].t < 2600) out.push(peers[k].m); else delete peers[k]; if (my) out.push(my); return out; }
      bc.onmessage = function (e) { var m = e.data; if (!alive) return; if (m.k === 'p') { var had = !!peers[m.f]; peers[m.f] = { m: m.m, t: Date.now() }; if (!had) h.onPeople && h.onPeople(people()); } else if (m.k === 'x') { delete peers[m.f]; h.onPeople && h.onPeople(people()); } else if (m.k === 'b') h.onMsg && h.onMsg(m.e, m.d, m.f); };
      var hb = setInterval(function () { if (my) bc.postMessage({ k: 'p', f: ME, m: my }); h.onPeople && h.onPeople(people()); }, 700);
      if (my) bc.postMessage({ k: 'p', f: ME, m: my });
      return Promise.resolve({ send: function (e, d) { if (alive) bc.postMessage({ k: 'b', e: e, d: d, f: ME }); }, track: function (m) { my = m; if (m) bc.postMessage({ k: 'p', f: ME, m: m }); else bc.postMessage({ k: 'x', f: ME }); }, people: people,
        leave: function () { alive = false; clearInterval(hb); try { bc.postMessage({ k: 'x', f: ME }); bc.close(); } catch (e) {} } });
    }
    function supaChan(name, meta, h) {
      return client().then(function (sb) {
        return new Promise(function (ok, no) {
          var ch = sb.channel('sombie-' + name, { config: { broadcast: { self: false, ack: false }, presence: { key: ME } } }), my = meta, done = false;
          function people() { var st = ch.presenceState(), out = []; for (var k in st) if (st[k] && st[k][0]) out.push(st[k][0]); return out; }
          ch.on('broadcast', { event: 'm' }, function (msg) { var p = msg.payload || {}; h.onMsg && h.onMsg(p.e, p.d, p.f); });
          ch.on('presence', { event: 'sync' }, function () { h.onPeople && h.onPeople(people()); });
          var to = setTimeout(function () { if (!done) { done = true; try { sb.removeChannel(ch); } catch (e) {} no(new Error('timeout')); } }, 8000);
          ch.subscribe(function (st) {
            if (st === 'SUBSCRIBED' && !done) {
              done = true; clearTimeout(to); if (my) ch.track(my);
              ok({ send: function (e, d) { ch.send({ type: 'broadcast', event: 'm', payload: { e: e, d: d, f: ME } }); }, track: function (m) { my = m; if (m) ch.track(m); else ch.untrack(); }, people: people,
                leave: function () { try { ch.untrack(); sb.removeChannel(ch); } catch (e) {} } });
            } else if ((st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') && !done) { done = true; clearTimeout(to); try { sb.removeChannel(ch); } catch (e) {} no(new Error(st)); }
          });
        });
      });
    }
    function chan(name, meta, h) { return LOCAL ? localChan(name, meta, h) : supaChan(name, meta, h); }
    return { online: online, room: function (code, meta, h) { return chan('room-' + code, meta, h); }, lobby: function (meta, h) { return chan('lobby', meta, h); }, local: LOCAL };
  })();
  function code4() { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', s = ''; for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
  var AR_KEYS = { 'ض': 'Q', 'ص': 'W', 'ث': 'E', 'ق': 'R', 'ف': 'T', 'غ': 'Y', 'ع': 'U', 'ه': 'I', 'خ': 'O', 'ح': 'P', 'ش': 'A', 'س': 'S', 'ي': 'D', 'ب': 'F', 'ل': 'G', 'ا': 'H', 'أ': 'H', 'إ': 'H', 'ت': 'J', 'ن': 'K', 'م': 'L', 'ئ': 'Z', 'ء': 'X', 'ؤ': 'C', 'ر': 'V', 'ى': 'N', 'ة': 'M' };
  function fixCode(v) { var o = ''; v = String(v || ''); for (var i = 0; i < v.length; i++) o += AR_KEYS[v[i]] || v[i]; return o.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }

  // ---------- offline: save every file of the game the first time it opens with internet ----------
  var PACK_V = 'sombie-v4', MODELS = ['child'].concat(D.SAV.map(function (s) { return s.id; }), D.MON.map(function (m) { return m.id; }));
  var R3D_V = 'V03';
  var PACK = ['./', 'index.html', 'r3d.js?v=' + R3D_V, 'data.js', 'sim.js', 'sprites.js', 'game.js', 'r3d.js'].concat([].slice.call(document.scripts).map(function (s) { return s.getAttribute('src'); }).filter(function (u) { return u && !/^https?:/.test(u); })).concat([
    'lib/three.module.min.js', 'lib/addons/loaders/GLTFLoader.js', 'lib/addons/utils/SkeletonUtils.js', 'lib/addons/utils/BufferGeometryUtils.js', '../../assets/img/favicon-64.png'])
    .concat(MODELS.map(function (id) { return 'models/' + id + '.glb'; }));
  var OFF = { done: 0, ok: 0, total: PACK.length, ready: g('sb_off_ready', '') === PACK_V };
  function savePack() {
    if (!window.caches || !navigator.onLine || NET.local) { offBadge(); return; }
    OFF.done = 0; OFF.ok = 0;
    caches.open(PACK_V).then(function (c) {
      var i = 0;
      function next() {
        if (i >= PACK.length) return;
        var u = PACK[i++];
        c.match(u).then(function (hit) { return hit || c.add(u); }).then(function () { OFF.ok++; }, function () {}).then(function () {
          OFF.done++; if (OFF.done % 4 === 0) offBadge();
          if (OFF.done === PACK.length) { OFF.ready = OFF.ok === PACK.length; if (OFF.ready) sset('sb_off_ready', PACK_V); offBadge(); caches.keys().then(function (k) { k.forEach(function (x) { if (/^sombie-/.test(x) && x !== PACK_V) caches.delete(x); }); }); }
          else next();
        });
      }
      next(); next();
    }).catch(function () {});
  }
  function offBadge() {
    var b = document.getElementById('offl'); if (!b) return;
    if (OFF.ready) { b.className = 'offl'; b.textContent = '✅ ' + TT('تشتغل من غير نت', 'Works offline'); }
    else if (!navigator.onLine) { b.className = 'offl wait'; b.textContent = '📴 ' + TT('مفيش نت', 'Offline'); }
    else { b.className = 'offl wait'; b.textContent = '📥 ' + TT('بتتحفظ للعب من غير نت ', 'Saving for offline ') + Math.min(100, Math.round(OFF.done / OFF.total * 100)) + '%'; }
  }

  // ---------- screens ----------
  var UI = $('#ui'), HUD = $('#hud'), toastT = 0;
  function toast(msg, ms) { var t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, ms || 2200); }
  function screen(html, cls) { UI.innerHTML = '<div class="scr ' + (cls || '') + '">' + html + '</div>'; UI.hidden = false; UI.scrollTop = 0; }
  function hideUI() { UI.hidden = true; UI.innerHTML = ''; }
  var SPRU = {};
  function sprURL(id) { if (SPRU[id]) return SPRU[id]; try { return (SPRU[id] = SPR.get(id, 0).toDataURL()); } catch (e) { return ''; } }
  function coinsPill() { return '<span class="coins">🪙 ' + SAVE.coins + '</span>'; }
  function topbar(title, back) { return '<div class="tb"><button class="b ghost" data-act="' + (back || 'home') + '">' + (EN ? '←' : '→') + ' ' + T('back') + '</button><b>' + esc(title) + '</b>' + coinsPill() + '</div>'; }

  function pickShow(a) { return a[Math.floor(Math.random() * a.length)]; }
  function home() {
    stopGame(); musicStop(); demoBg(true);
    screen('<div class="home">' +
      '<div class="logo"><span class="blu">SOM</span><span class="red">BIE</span></div>' +
      '<div class="show"><img class="s" src="' + sprURL(pickShow(D.SAV).id) + '" alt=""><span class="vsx">VS</span><img class="n" src="' + sprURL(pickShow(D.MON).id) + '" alt=""></div>' +
      '<p class="tag"><span class="blu">' + esc(EN ? 'The blue picks your savior…' : 'الأزرق هيختار منقذك…') + '</span><br><span class="red">' + esc(EN ? '…the red picks your nightmare' : '…والأحمر هيختار كابوسك') + '</span></p>' +
      '<div class="menu">' +
      '<button class="b big play" data-act="mode">▶ ' + T('play') + '</button>' +
      '<div class="row2"><button class="b" data-act="shop">🛒 ' + T('shop') + '</button><button class="b" data-act="book">📖 ' + T('book') + '</button></div>' +
      '<div class="row2"><button class="b" data-act="how">🎬 ' + T('how') + '</button><button class="b" data-act="settings">⚙ ' + T('set') + '</button></div>' +
      '</div><div class="foot">' + coinsPill() + ' <span class="stat">🏆 ' + SAVE.wins + ' · 💀 ' + SAVE.losses + '</span> <a class="b ghost sm" href="../../m/index.html" data-site>🏠 DINOSPEAR</a></div><span class="offl wait" id="offl"></span></div>', 'center');
    offBadge();
    var a = $('[data-site]'); if (a && !TOUCH) a.href = '../../t/index.html';
  }

  // ---- play: alone / friends / anyone ----
  var lobbyCh = null, lobbyRooms = [];
  function openLobby() {
    if (lobbyCh || !NET.online()) return Promise.resolve();
    return NET.lobby(null, { onPeople: function (list) { lobbyRooms = list.filter(function (r) { return r && r.code && r.id !== ME && r.n < 8 && r.pub; }); if ($('#anyBox')) renderAny(); } })
      .then(function (ch) { lobbyCh = ch; }).catch(function () { lobbyCh = null; });
  }
  function renderAny() {
    var box = $('#anyBox'); if (!box) return;
    var n = lobbyRooms.reduce(function (a, r) { return a + (r.n || 1); }, 0);
    box.innerHTML = lobbyRooms.length ? '<button class="b big any" id="anyBtn" data-act="anyone">🌍 ' + T('anyone') + ' <small>' + esc(T('anyoneT')) + ' · ' + n + ' 👤</small></button>' : '';
  }
  function modeScreen() {
    screen(topbar(T('play')) + '<div class="modes">' +
      '<button class="b big" data-act="alone">🧍 ' + T('alone') + ' <small>' + esc(T('aloneT')) + '</small></button>' +
      (NET.online() ? '<button class="b big" data-act="friends">👥 ' + T('friends') + ' <small>' + esc(T('friendsT')) + '</small></button><div id="anyBox"></div>' : '') +
      '</div>', 'center');
    openLobby().then(renderAny); renderAny();
  }
  function friendsScreen(err) {
    screen(topbar(T('friends'), 'mode') + '<div class="modes">' +
      '<button class="b big" data-act="mkroom">➕ ' + T('make') + '</button>' +
      '<div class="joinrow"><input id="codeIn" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="' + esc(T('code')) + '" dir="ltr"><button class="b" data-act="joinroom">' + T('join') + '</button></div>' +
      (err ? '<p class="note bad">' + esc(err) + '</p>' : '') + '</div>', 'center');
    var i = $('#codeIn'); i.addEventListener('input', function () { i.value = fixCode(i.value); if (i.value.length === 4) joinRoom(i.value); });
  }

  // ---------- the game session ----------
  var G = { role: null, room: null, code: '', sim: null, members: {}, picks: {}, view: null, rend: null, phase: 'none', snapT: 0, lastSnap: null, netEv: [], pending: [], inp: { mx: 0, mz: 0, atk: 0, abl: 0, dash: 0 }, sentT: 0, pub: false, deadT: {}, hurtT: {}, nums: [], meta: null };
  function stopGame() {
    cancelAnimationFrame(G.raf); G.raf = 0;
    if (G.room) { try { if (G.role === 'client') G.room.send('bye', {}); G.room.leave(); } catch (e) {} }
    if (lobbyCh && G.role === 'host') lobbyCh.track(null);
    if (G.rend) { G.rend.destroy(); G.rend = null; }
    G.role = null; G.room = null; G.sim = null; G.members = {}; G.phase = 'none'; G.lastSnap = null; G.pending = [];
    HUD.hidden = true; $('#ov').getContext('2d').clearRect(0, 0, 9999, 9999);
  }
  function ownList() { return Object.keys(SAVE.own).map(function (k) { return [k, SAVE.own[k]]; }); }
  function advertise() {
    if (!lobbyCh || G.role !== 'host' || !G.pub) return;
    lobbyCh.track({ id: ME, code: G.code, n: Object.keys(G.members).length, pub: 1, ph: G.phase, name: myName() });
  }
  function hostStart(friends) {
    stopGame(); demoBg(false);
    G.role = 'host'; G.code = code4(); G.pub = !friends && PREF.open(); G.friends = !!friends;
    G.members = {}; G.members[ME] = { id: ME, name: myName(), own: ownList() };
    var go = function () { if (friends) roomScreen(); else spinAll(); };
    if (!NET.online() || (!friends && !G.pub)) { go(); return; }
    if (friends) screen('<div class="spin"><div class="loader"></div></div>', 'center');
    else go(); // playing alone never waits for the server: the room opens in the background so others can jump in
    var code = G.code;
    openLobby().then(function () {
      return NET.room(code, { id: ME, name: myName(), host: 1 }, { onMsg: hostMsg, onPeople: hostPeople });
    }).then(function (r) { if (G.role !== 'host' || G.code !== code) { r.leave(); return; } G.room = r; advertise(); if (friends) go(); })
      .catch(function () { if (friends && G.code === code) { stopGame(); friendsScreen(T('netErr')); } });
  }
  function hostPeople(list) {
    var ids = {}; list.forEach(function (p) { if (p && p.id) ids[p.id] = p; });
    Object.keys(G.members).forEach(function (id) { if (id !== ME && !ids[id]) { toast('👋 ' + G.members[id].name + ' ' + T('left')); delete G.members[id]; if (G.sim) G.sim.removePlayer(id); } });
    advertise(); if (G.phase === 'room') roomScreen();
  }
  function hostMsg(e, d, from) {
    if (e === 'hi') {
      if (Object.keys(G.members).length >= 8 && !G.members[from]) { G.room.send('full', { to: from }); return; }
      var isNew = !G.members[from];
      G.members[from] = { id: from, name: String(d.name || 'Player').slice(0, 14), own: Array.isArray(d.own) ? d.own.slice(0, 12) : [['hassan', 1]] };
      if (isNew) toast('🎉 ' + G.members[from].name + ' ' + T('joined'));
      G.room.send('room', { to: from, code: G.code, phase: G.phase, people: memList() });
      if (G.phase === 'play' && G.sim && !G.sim.players[from]) joinMidGame(from);
      advertise(); if (G.phase === 'room') roomScreen();
    } else if (e === 'in' && G.sim && G.sim.players[from]) {
      var p = G.sim.players[from], i = p.inp; i.mx = +d.mx || 0; i.mz = +d.mz || 0; i.atk = d.atk ? 1 : 0; if (d.abl) i.abl = 1; if (d.dash) i.dash = 1;
    } else if (e === 'bye') { if (G.members[from]) { toast('👋 ' + G.members[from].name + ' ' + T('left')); delete G.members[from]; } if (G.sim) G.sim.removePlayer(from); advertise(); if (G.phase === 'room') roomScreen(); }
  }
  function memList() { return Object.keys(G.members).map(function (k) { return { id: k, name: G.members[k].name }; }); }
  function pickSav(m, R) { var o = (m.own || [['hassan', 1]]).filter(function (x) { return D.SAV.some(function (s) { return s.id === x[0]; }); }); if (!o.length) o = [['hassan', 1]]; var p = o[Math.floor(R() * o.length)]; return { sav: p[0], lvl: Math.max(1, Math.min(10, p[1] | 0)) }; }
  function spinAll() {
    var seed = (Math.random() * 1e9) | 0, R = Sim.rng(seed ^ 0x5bd1e995), picks = {}, maxL = 1, strong = false;
    Object.keys(G.members).forEach(function (id) { var p = pickSav(G.members[id], R); picks[id] = p; maxL = Math.max(maxL, p.lvl); if (D.sav(p.sav).strong) strong = true; });
    var n = Object.keys(picks).length, lvl = maxL + Math.floor((n - 1) / 2);
    var pool = D.MON.filter(function (m) { return lvl >= 2 || !m.giant; });
    var mon = pool[Math.floor(R() * pool.length)].id;
    var allnight = (strong && R() < 0.04) || /[?&]allnight=1/.test(location.search);
    if (/[?&]mon=([a-z_]+)/.test(location.search)) mon = RegExp.$1;
    var spin = { seed: seed, picks: picks, mon: mon, lvl: lvl, allnight: allnight, names: memList() };
    G.phase = 'spin'; advertise();
    if (G.room) G.room.send('spin', spin);
    wheelScreen(spin, null, function () { hostBegin(spin); });
  }
  function hostBegin(spin) {
    var charms = SAVE.equip.filter(function (c) { return SAVE.charms[c]; });
    G.sim = new Sim({ seed: spin.seed, mon: spin.mon, lvl: spin.lvl, allnight: spin.allnight, charms: charms });
    Object.keys(spin.picks).forEach(function (id) { if (G.members[id]) G.sim.addPlayer(id, G.members[id].name, spin.picks[id].sav, spin.picks[id].lvl); });
    G.spin = spin; G.phase = 'play'; advertise();
    enterPlay(G.sim.obs, spin);
    // people who came in while the wheels and the reveal were running join now
    Object.keys(G.members).forEach(function (id) { if (id !== ME && !G.sim.players[id] && !spin.picks[id]) joinMidGame(id); });
  }
  function joinMidGame(id) {
    var R = Sim.rng((Math.random() * 1e9) | 0), p = pickSav(G.members[id], R);
    G.room.send('spin', { forId: id, seed: G.sim.seed, picks: (function () { var o = {}; o[id] = p; return o; })(), mon: G.spin.mon, lvl: G.sim.lvl, allnight: G.sim.allnight, names: memList(), charms: G.sim.charms });
    setTimeout(function () { if (G.sim && G.members[id] && !G.sim.players[id] && G.sim.phase === 'play') G.sim.addPlayer(id, G.members[id].name, p.sav, p.lvl); }, 3600);
  }
  function roomScreen() {
    G.phase = 'room';
    var link = location.href.split('#')[0].split('?')[0] + '#room=' + G.code;
    screen(topbar(T('friends'), 'leave') + '<div class="modes"><p class="note">' + esc(T('code')) + '</p><div class="code" dir="ltr">' + G.code + '</div>' +
      '<button class="b" data-act="copy" data-link="' + esc(link) + '">🔗 ' + T('copy') + '</button>' +
      '<h3>' + T('players') + ' (' + Object.keys(G.members).length + '/8)</h3><div class="ppl">' + memList().map(function (p) { return '<div class="pp">' + (p.id === ME ? '⭐ ' : '👤 ') + esc(p.name) + '</div>'; }).join('') + '</div>' +
      '<button class="b big play" data-act="hoststart">▶ ' + T('start') + '</button></div>', 'center');
  }
  function joinRoom(code, any) {
    code = fixCode(code); if (code.length !== 4) return;
    stopGame(); demoBg(false);
    G.role = 'client'; G.code = code; G.phase = 'joining'; G.sawHost = false;
    screen('<div class="spin"><div class="loader"></div><p>' + esc(T('waiting')) + '</p></div>', 'center');
    var gotRoom = false;
    NET.room(code, { id: ME, name: myName() }, { onMsg: clientMsg, onPeople: function (list) {
      if (G.role !== 'client') return;
      var host = list.some(function (p) { return p && p.host; });
      if (host) G.sawHost = true;
      if (!host && G.sawHost && G.phase !== 'joining') { toast('🚪 ' + TT('صاحب الأوضة خرج', 'The host left')); setTimeout(home, 600); }
    } }).then(function (r) {
      G.room = r;
      var hello = function () { if (!gotRoom && G.role === 'client') { r.send('hi', { name: myName(), own: ownList() }); } };
      hello(); var tries = 0, iv = setInterval(function () { if (gotRoom || G.role !== 'client' || ++tries > 6) { clearInterval(iv); if (!gotRoom && G.role === 'client') friendsScreen(T('noRoom')); return; } hello(); }, 1200);
      G.onRoom = function () { gotRoom = true; };
    }).catch(function () { friendsScreen(T('netErr')); });
  }
  function clientMsg(e, d, from) {
    if (G.role !== 'client') return;
    if (d && d.to && d.to !== ME) return;
    if (e === 'room') { G.onRoom && G.onRoom(); G.hostId = from; if (d.phase === 'room' || d.phase === 'end' || d.phase === 'spin') { G.phase = 'wait'; screen('<div class="spin"><div class="loader"></div><p>' + esc(T('waiting')) + '</p><div class="ppl">' + d.people.map(function (p) { return '<div class="pp">👤 ' + esc(p.name) + '</div>'; }).join('') + '</div><button class="b ghost" data-act="leave">' + T('quit') + '</button></div>', 'center'); } }
    else if (e === 'full') { friendsScreen(TT('الأوضة مليانة', 'The room is full')); stopGame(); }
    else if (e === 'spin') {
      if (d.forId && d.forId !== ME) return;
      G.phase = 'spin'; G.spin = d;
      wheelScreen(d, d.forId ? ME : null, function () { G.phase = 'play'; G.obs = Sim.makeArena(d.seed); enterPlay(G.obs, d); });
    } else if (e === 'snap') {
      if (G.phase !== 'play' && G.phase !== 'end') return;
      G.lastSnap = d; G.snapAt = performance.now();
      if (d.e) G.pending = G.pending.concat(d.e);
    }
  }

  // ---------- the wheels ----------
  function wheelScreen(spin, onlyMe, done) {
    musicStop(); hideHUD();
    var mine = spin.picks[ME] || spin.picks[Object.keys(spin.picks)[0]];
    var savList = owned().map(function (s) { return s.id; }); if (savList.indexOf(mine.sav) < 0) savList.push(mine.sav);
    if (savList.length < 2) savList = D.SAV.slice(0, 4).map(function (s) { return s.id; });
    var monList = spin.allnight ? D.MON.map(function (m) { return m.id; }) : D.MON.filter(function (m) { return spin.lvl >= 2 || !m.giant || m.id === spin.mon; }).map(function (m) { return m.id; });
    screen('<div class="wheels' + (onlyMe ? ' one' : '') + '">' +
      '<div class="wcol"><h2 class="blu">' + esc(EN ? 'THE BLUE WILL CHOOSE YOUR SAVIOR' : 'الأزرق هيختار منقذك') + '</h2><canvas id="wb" class="wheel"></canvas><div class="wres" id="rb"></div></div>' +
      (onlyMe ? '' : '<div class="vs">VS</div><div class="wcol"><h2 class="red">' + esc(EN ? 'THE RED WILL CHOOSE YOUR NIGHTMARE' : 'الأحمر هيختار كابوسك') + '</h2><canvas id="wr" class="wheel"></canvas><div class="wres" id="rr"></div></div>') +
      '</div>', 'wheelscr');
    var wb = new Wheel($('#wb'), savList.map(function (id) { var s = D.sav(id); return { id: id, label: nm(s), col: s.col[0] }; }), 'blue');
    var wr = onlyMe ? null : new Wheel($('#wr'), monList.map(function (id) { var m = D.mon(id); return { id: id, label: nm(m), col: m.col[0] }; }), 'red');
    var Rb = Sim.rng(spin.seed + 7);
    setTimeout(function () {
      wb.spin(savList.indexOf(mine.sav), 3.4 + Rb() * 0.4, function () {
        var s = D.sav(mine.sav); $('#rb').classList.add('on'); $('#rb').innerHTML = '<img src="' + sprURL(s.id) + '" alt=""><b>' + esc(nm(s)) + '</b><small>' + T('lvl') + ' ' + mine.lvl + ' · ' + esc(abName(s.ab)) + '</small>'; SFX.heart();
        if (onlyMe) setTimeout(done, 1100);
      });
      if (wr) wr.spin(Math.max(0, monList.indexOf(spin.mon)), 4.4 + Rb() * 0.4, function () {
        var m = D.mon(spin.mon); $('#rr').classList.add('on');
        if (spin.allnight) { $('#rr').innerHTML = '<b class="red allnight">🌑 ' + T('allnight') + '</b><small>' + esc(T('allnightT')) + '</small>'; SFX.snatch(); flash('#ff1030'); }
        else { $('#rr').innerHTML = '<img src="' + sprURL(m.id) + '" alt=""><b>' + esc(nm(m)) + '</b><small>' + T('lvl') + ' ' + spin.lvl + ' · ' + esc(abName(m.ab)) + '</small>'; SFX.mab(); }
        setTimeout(function () { reveal(mine.sav, spin, done); }, 700);
      });
    }, 350);
  }
  // ---------- motion: sparks, heart shards, confetti (screen particles on the #fx canvas) ----------
  var FX = (function () {
    var cv = document.getElementById('fx'), cx = cv && cv.getContext('2d'), P = [], on = false, last = 0;
    function size() { if (!cv) return; var d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    function less() { return g('ds_motion', 'full') === 'less' || PREF.q() === '2'; }
    function add(o) { if (P.length > 420) P.shift(); P.push(o); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }
    function tick(now) {
      var dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; cx.clearRect(0, 0, innerWidth, innerHeight);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; }
        p.vy += (p.g || 0) * dt; p.vx *= (1 - (p.drag || 0) * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr || 0) * dt;
        var k = 1 - p.t / p.life; cx.globalAlpha = Math.min(1, k * 1.6); cx.fillStyle = p.col;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        if (p.sh === 'shard') { cx.beginPath(); cx.moveTo(0, -p.s); cx.lineTo(p.s * 0.6, p.s * 0.5); cx.lineTo(-p.s * 0.5, p.s * 0.3); cx.closePath(); cx.fill(); }
        else if (p.sh === 'conf') cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (0.4 + Math.abs(Math.sin(p.t * 9))));
        else if (p.sh === 'ring') { cx.strokeStyle = p.col; cx.lineWidth = 3 * k; cx.beginPath(); cx.arc(0, 0, p.s * (1 - k) * 3 + 4, 0, 7); cx.stroke(); }
        else if (p.sh === 'txt') { cx.font = p.s + 'px system-ui'; cx.textAlign = 'center'; cx.fillText(p.txt, 0, 0); }
        else { cx.beginPath(); cx.arc(0, 0, p.s * (0.4 + k * 0.6), 0, 7); cx.fill(); }
        cx.restore();
      }
      cx.globalAlpha = 1;
      if (P.length) requestAnimationFrame(tick); else { on = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
    }
    function R(a, b) { return a + Math.random() * (b - a); }
    return {
      count: function () { return P.length; },
      burst: function (x, y, cols, n, pow) { if (!cx) return; n = less() ? Math.ceil(n / 4) : n; pow = pow || 1; for (var i = 0; i < n; i++) { var a = R(0, 6.283), sp = R(80, 320) * pow; add({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 380, drag: 1.5, s: R(2, 5), col: cols[i % cols.length], t: 0, life: R(0.45, 0.9), rot: 0 }); } },
      shards: function (x, y) { if (!cx) return; var n = less() ? 4 : 14; for (var i = 0; i < n; i++) { var a = R(0, 6.283), sp = R(120, 300); add({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: 700, drag: 0.6, s: R(5, 10), col: i % 3 ? '#ff2d55' : '#ff9db0', sh: 'shard', vr: R(-12, 12), t: 0, life: R(0.7, 1.1), rot: R(0, 6) }); } add({ x: x, y: y, vx: 0, vy: 0, s: 14, col: '#ff4a6a', sh: 'ring', t: 0, life: 0.5, rot: 0 }); },
      ring: function (x, y, col, s) { if (cx) add({ x: x, y: y, vx: 0, vy: 0, s: s || 12, col: col, sh: 'ring', t: 0, life: 0.55, rot: 0 }); },
      rise: function (x, y, txt, n) { if (!cx) return; n = less() ? 2 : (n || 6); for (var i = 0; i < n; i++) add({ x: x + R(-26, 26), y: y + R(-8, 8), vx: R(-10, 10), vy: R(-90, -50), s: R(14, 20), col: '#fff', sh: 'txt', txt: txt, t: 0, life: R(0.8, 1.3), rot: 0 }); },
      confetti: function (cols) { if (!cx) return; var n = less() ? 30 : 140; for (var i = 0; i < n; i++) add({ x: R(0, innerWidth), y: R(-80, -10), vx: R(-60, 60), vy: R(80, 260), g: 60, drag: 0.3, s: R(7, 12), col: cols[i % cols.length], sh: 'conf', vr: R(-8, 8), t: 0, life: R(2.2, 3.6), rot: R(0, 6) }); }
    };
  })();
  function fxAt(x, z, h) { if (!G.rend) return null; var q = G.rend.project(x, h == null ? 1.2 : h, z); return q && q.on !== false ? q : null; }
  // savior vs nightmare: a short cinematic before every fight (timers, so a hidden tab still moves on)
  function reveal(savId, spin, done) {
    var s = D.sav(savId), m = D.mon(spin.mon), an = spin.allnight, d = document.createElement('div'); d.id = 'reveal';
    d.innerHTML = '<div class="half hb"><img src="' + sprURL(s.id) + '" alt=""><b>' + esc(nm(s)) + '</b><small>✨ ' + esc(abName(s.ab)) + ' · ' + T('lvl') + ' ' + ((spin.picks[ME] || {}).lvl || 1) + '</small></div>' +
      '<div class="half hr">' + (an ? '<b style="font-size:clamp(40px,12vw,80px)">🌑</b><b>' + esc(T('allnight')) + '</b>' : '<img src="' + sprURL(m.id) + '" alt=""><b>' + esc(nm(m)) + '</b><small>⚠ ' + esc(abName(m.ab)) + ' · ' + T('lvl') + ' ' + spin.lvl + '</small>') + '</div><div class="rvs">VS</div>';
    document.body.appendChild(d); hideUI();
    tone(90, 0.5, 'sawtooth', 0.12, 0.4); setTimeout(function () { SFX.heart(); G.shake = 0; buzz(40); }, 550);
    setTimeout(function () { var r = d.querySelector('.rvs'); if (r) { var q = r.getBoundingClientRect(); FX.burst(q.left + q.width / 2, q.top + q.height / 2, ['#fff', '#a06bff', '#2b7bff', '#ff2d45'], 40, 1.6); } }, 700);
    setTimeout(function () { d.className = 'out'; }, 1900);
    setTimeout(function () { d.remove(); done(); }, 2250);
  }
  function flash(col) { var f = $('#flash'); f.style.background = col; f.className = 'flash on'; setTimeout(function () { f.className = 'flash'; }, 450); }
  function Wheel(cv, items, kind) {
    var dpr = Math.min(2, devicePixelRatio || 1), size = cv.clientWidth || 260; cv.width = cv.height = size * dpr;
    var ctx = cv.getContext('2d'), ang = 0, n = items.length, blink = false;
    function draw() {
      var r = cv.width / 2; ctx.clearRect(0, 0, cv.width, cv.height); ctx.save(); ctx.translate(r, r);
      for (var i = 0; i < n; i++) {
        var a0 = ang + i / n * Math.PI * 2 - Math.PI / 2 - Math.PI / n, a1 = a0 + Math.PI * 2 / n;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.96, a0, a1); ctx.closePath();
        ctx.fillStyle = kind === 'blue' ? (i % 2 ? '#1a4fd6' : '#2b7bff') : (i % 2 ? '#b3121e' : '#e8283a'); ctx.fill();
        ctx.lineWidth = 2 * dpr; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
        // names read from the rim inward and are never upside down
        var mid = (a0 + a1) / 2, norm = ((mid % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), flip = norm > Math.PI / 2 && norm < Math.PI * 1.5;
        ctx.save(); ctx.rotate(flip ? mid + Math.PI : mid); ctx.fillStyle = '#fff'; ctx.direction = 'ltr'; ctx.font = '800 ' + Math.max(9, Math.min(15, 150 / n)) * dpr + 'px Cairo, system-ui, sans-serif'; ctx.textAlign = flip ? 'left' : 'right'; ctx.textBaseline = 'middle';
        var lab = items[i].label; if (lab.length > 13) lab = lab.slice(0, 12) + '…'; ctx.fillText(lab, flip ? -r * 0.9 : r * 0.9, 0); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, 7); ctx.fillStyle = '#0b0b12'; ctx.fill(); ctx.lineWidth = 4 * dpr; ctx.strokeStyle = kind === 'blue' ? '#7fb4ff' : '#ff8a93'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, 7); ctx.lineWidth = 6 * dpr; ctx.strokeStyle = '#0b0b12'; ctx.stroke();
      // rim bulbs: they chase while the wheel spins and all blink together when it lands
      var NB = 18, ph = Math.floor(performance.now() / 90);
      for (var b = 0; b < NB; b++) {
        var ba = b / NB * Math.PI * 2, lit = blink ? (Math.floor(performance.now() / 180) % 2 === 0) : ((b + ph) % 3 === 0);
        ctx.beginPath(); ctx.arc(Math.cos(ba) * r * 0.96, Math.sin(ba) * r * 0.96, 3.2 * dpr, 0, 7);
        ctx.fillStyle = lit ? '#fff6c0' : (kind === 'blue' ? '#1b2d66' : '#5a1218'); ctx.shadowColor = lit ? '#ffe680' : 'transparent'; ctx.shadowBlur = lit ? 10 * dpr : 0; ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(r - 14 * dpr, 2 * dpr); ctx.lineTo(r + 14 * dpr, 2 * dpr); ctx.lineTo(r, 30 * dpr); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3 * dpr; ctx.strokeStyle = '#0b0b12'; ctx.stroke();
    }
    draw();
    this.spin = function (idx, secs, cb) {
      var start = ang, turns = 5 + Math.floor(secs), target = -(idx / n) * Math.PI * 2 - turns * Math.PI * 2, t0 = performance.now(), lastSlice = -1, fired = false;
      function fin() {
        if (fired) return; fired = true; ang = target; blink = true; draw(); cb && cb();
        var t1 = performance.now(); (function bl() { if (!cv.isConnected || performance.now() - t1 > 1600) { blink = false; if (cv.isConnected) draw(); return; } draw(); requestAnimationFrame(bl); })();
        var q = cv.getBoundingClientRect(); FX.burst(q.left + q.width / 2, q.top + q.height / 2, kind === 'blue' ? ['#7fb4ff', '#2b7bff', '#fff'] : ['#ff8a93', '#e8283a', '#fff'], 34, 1.4);
      }
      setTimeout(fin, secs * 1000 + 300); // a hidden tab pauses animation frames: the wheel still lands on time
      (function step() {
        if (fired) return;
        var k = Math.min(1, (performance.now() - t0) / (secs * 1000)), e = 1 - Math.pow(1 - k, 3.4);
        ang = start + (target - start) * e; draw();
        var sl = Math.floor(-ang / (Math.PI * 2 / n) + 0.5); if (sl !== lastSlice) { lastSlice = sl; SFX.tick(); }
        if (k < 1) requestAnimationFrame(step); else fin();
      })();
    };
  }

  // ---------- 2D view ----------
  function R2D(host, obs) {
    var cv = document.createElement('canvas'); cv.className = 'sb-2d'; host.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 1, H = 1, dpr = Math.min(2, devicePixelRatio || 1), cam = { x: 0, z: 0 }, sc = 30, fx = [], FADE = {}, FLIP = {};
    var sand = document.createElement('canvas'); sand.width = sand.height = 256; (function (g2) { g2.fillStyle = '#6b5236'; g2.fillRect(0, 0, 256, 256); for (var i = 0; i < 900; i++) { g2.fillStyle = 'rgba(' + (150 + Math.random() * 60 | 0) + ',' + (110 + Math.random() * 50 | 0) + ',' + (70 + Math.random() * 30 | 0) + ',' + Math.random() * 0.3 + ')'; g2.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 2 + Math.random() * 3); } })(sand.getContext('2d'));
    var pat = ctx.createPattern(sand, 'repeat');
    function resize() { W = host.clientWidth || innerWidth; H = host.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    resize();
    function P(x, z) { return { x: (x - cam.x) * sc + W / 2, y: (z - cam.z) * sc + H / 2 }; }
    function glow(x, y, r, col) { var gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    function draw(v, meId, dt, extra) {
      extra = extra || {};
      var me = v.p.filter(function (p) { return p.id === meId; })[0] || v.c, portrait = H > W;
      sc = Math.min(W, H) / (portrait ? 11 : 14) / (extra.camDist || 1);
      cam.x += (me.x - cam.x) * Math.min(1, dt * 6); cam.z += (me.z - cam.z) * Math.min(1, dt * 6);
      if (extra.shake) { cam.x += (Math.random() - 0.5) * extra.shake * 0.3; cam.z += (Math.random() - 0.5) * extra.shake * 0.3; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0c1030'; ctx.fillRect(0, 0, W, H);
      var o = P(0, 0);
      ctx.save(); ctx.translate(o.x, o.y); ctx.scale(sc / 30, sc / 30); ctx.fillStyle = pat; ctx.beginPath(); ctx.arc(0, 0, (Sim.ARENA + 3) * 30, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#9c7650'; ctx.lineWidth = sc * 0.6; ctx.beginPath(); ctx.arc(o.x, o.y, (Sim.ARENA + 0.6) * sc, 0, 7); ctx.stroke();
      // things on the ground first, tall things are drawn with the characters (sorted by depth)
      var draws = [], who = [v.c].concat(v.p.filter(function (p) { return !p.dead; }), v.m.filter(function (m) { return !(m.fl & 16); }));
      obs.forEach(function (ob) {
        var hideR = ob.k === 'palm' ? 1.9 : ob.k === 'house' ? ob.w / 2 + 0.4 : ob.k === 'pillar' ? 1 : 0, back = ob.k === 'palm' ? 4 : ob.k === 'house' ? ob.d / 2 + 2.6 : 2;
        var cover = hideR && who.some(function (w) { var dz = ob.z - w.z; return dz > 0.05 && dz < back && Math.abs(ob.x - w.x) < hideR; });
        var key = 'o' + ob.x + ',' + ob.z; FADE[key] = (FADE[key] == null ? 1 : FADE[key]) + ((cover ? 0.32 : 1) - (FADE[key] == null ? 1 : FADE[key])) * Math.min(1, dt * 8);
        draws.push({ z: ob.z + (ob.d ? ob.d / 2 : ob.r), f: function () { ctx.globalAlpha = FADE[key]; drawObs(ob); ctx.globalAlpha = 1; } });
      });
      var t = performance.now() / 1000;
      function addChar(key, id, e, isMon) {
        draws.push({ z: e.z, f: function () {
          var q = P(e.x, e.z), h = SPR.height(id) * sc * 1.12, w = h * SPR.W / SPR.H, f = e.anim === 'walk' ? Math.floor(t * 8 + e.x + e.z) % 4 : 0;
          var lift = isMon && (e.fl & 8) ? sc * 2.2 + Math.sin(t * 4) * 4 : 0;
          if (key === 'c' && v.c.carried) lift = sc * 2.4;
          var rr = (isMon && D.mon(id).giant ? 1.1 : id === 'child' ? 0.4 : 0.6) * sc;
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, rr, rr * 0.45, 0, 0, 7); ctx.fill();
          if (!lift) { ctx.strokeStyle = isMon ? 'rgba(255,48,48,.85)' : id === 'child' ? 'rgba(255,208,48,.9)' : 'rgba(59,155,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, rr * 1.05, rr * 0.5, 0, 0, 7); ctx.stroke(); }
          ctx.save(); ctx.translate(q.x, q.y - lift);
          var want = Math.sin(e.face) < -0.1 ? -1 : Math.sin(e.face) > 0.1 ? 1 : Math.sign(FLIP[key] || 1);
          FLIP[key] = FLIP[key] == null ? want : FLIP[key] + (want - FLIP[key]) * Math.min(1, dt * 12);
          ctx.scale(Math.sign(FLIP[key] || 1) * Math.max(0.06, Math.abs(FLIP[key])), 1);
          if (e.anim === 'walk') ctx.translate(0, -Math.abs(Math.sin(t * 9 + e.x)) * sc * 0.12);
          var sq = e.anim === 'attack' ? 1 + Math.sin(t * 30) * 0.07 : 1 + Math.sin(t * 3 + e.x) * 0.02;
          if (isMon && (e.fl & 16)) { ctx.rotate(Math.min(1.5, (e.deadT || 0) * 2)); ctx.globalAlpha = Math.max(0, 1 - (e.deadT || 0) / 1.6); }
          if (isMon && (e.fl & 4)) ctx.globalAlpha = 0.16;
          if (isMon && (e.fl & 1)) ctx.filter = 'hue-rotate(180deg) saturate(.5) brightness(1.4)';
          else if (!isMon && (e.fl & 2)) ctx.filter = 'grayscale(1)';
          else if (e.hurt > 0) ctx.filter = 'brightness(1.8) saturate(.4)';
          ctx.drawImage(SPR.get(id, f), -w / 2 * (2 - sq), -h * sq, w * (2 - sq), h * sq);
          ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1;
          if (key === 'c' && v.c.shield > 0) { ctx.strokeStyle = 'rgba(90,169,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(q.x, q.y - h / 2, h * 0.7, 0, 7); ctx.stroke(); }
          if (isMon && (e.fl & 1)) { ctx.strokeStyle = 'rgba(127,208,255,.9)'; ctx.lineWidth = 3; ctx.strokeRect(q.x - w * 0.6, q.y - h - 4, w * 1.2, h + 8); }
        } });
      }
      addChar('c', 'child', v.c, 0);
      v.p.forEach(function (p) { if (!p.dead) addChar('p' + p.id, p.sav, p, 0); });
      v.m.forEach(function (m) { if (!((m.fl & 16) && m.deadT > 1.6)) addChar('m' + m.uid, m.id, m, 1); });
      draws.sort(function (a, b) { return a.z - b.z; }).forEach(function (d) { d.f(); });
      v.s.forEach(function (s) { var q = P(s.x, s.z); glow(q.x, q.y - sc, sc * 0.6, s.k === 'fire' ? 'rgba(255,110,20,.95)' : 'rgba(90,176,255,.95)'); });
      // night: darken, then light around lanterns and the child
      ctx.fillStyle = 'rgba(6,8,34,.38)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      obs.forEach(function (ob) { if (ob.k === 'lamp' || ob.k === 'house') { var q = P(ob.x, ob.z); glow(q.x, q.y, sc * (ob.k === 'lamp' ? 3 : 2.2), 'rgba(255,150,40,.22)'); } });
      var qc = P(v.c.x, v.c.z); glow(qc.x, qc.y, sc * 4, 'rgba(255,170,60,.2)');
      var qm = P(me.x, me.z); glow(qm.x, qm.y - sc * 0.8, sc * 2.6, 'rgba(120,170,255,.12)');
      ctx.globalCompositeOperation = 'source-over';
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,10,.4)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      (extra.events || []).forEach(function (ev) {
        var k = ev[0], col = { heart: '#ff3050', freeze: '#7fd0ff', zap: '#fff070', ab: '#3b9bff', mab: '#ff3030', heal: '#40ff90', boom: '#ff8020' }[k];
        if (col) fx.push({ x: ev[1], z: ev[2], col: col, r1: k === 'ab' && ev[3] === 'smash' ? 5.5 : k === 'ab' && ev[3] === 'whirl' ? 3.4 : k === 'heart' ? 4 : 2.5, t: 0, life: 0.6 });
      });
      for (var i = fx.length - 1; i >= 0; i--) { var f = fx[i]; f.t += dt; var k2 = f.t / f.life, q = P(f.x, f.z); ctx.globalAlpha = 1 - k2; ctx.strokeStyle = f.col; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q.x, q.y, f.r1 * k2 * sc, f.r1 * k2 * sc * 0.5, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; if (k2 >= 1) fx.splice(i, 1); }
    }
    function drawObs(ob) {
      var q = P(ob.x, ob.z);
      if (ob.k === 'house') { var w = ob.w * sc, d = ob.d * sc, hh = 2.2 * sc; ctx.fillStyle = ['#b08a5e', '#c79b6a', '#9e7b55'][ob.v % 3]; ctx.fillRect(q.x - w / 2, q.y - d / 2 - hh, w, d + hh); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(q.x - w / 2, q.y + d / 2 - hh * 0.98, w, hh * 0.98); ctx.fillStyle = ['#c79b6a', '#9e7b55', '#b08a5e'][ob.v % 3]; ctx.fillRect(q.x - w / 2 - 3, q.y - d / 2 - hh - 3, w + 6, d + 6 - hh * 0.0); ctx.fillStyle = '#ffb347'; ctx.fillRect(q.x - w * 0.3, q.y + d / 2 - hh * 0.7, sc * 0.5, sc * 0.5); ctx.fillRect(q.x + w * 0.18, q.y + d / 2 - hh * 0.7, sc * 0.5, sc * 0.5); ctx.fillStyle = '#3a2414'; ctx.fillRect(q.x - sc * 0.35, q.y + d / 2 - sc * 1.3, sc * 0.7, sc * 1.3); ctx.strokeStyle = '#0b0b12'; ctx.lineWidth = 2; ctx.strokeRect(q.x - w / 2, q.y - d / 2 - hh, w, d + hh); }
      else if (ob.k === 'palm') { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = sc * 0.35; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + sc * 0.2, q.y - sc * 3.2); ctx.stroke(); ctx.fillStyle = '#2f6b2a'; for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(q.x + sc * 0.2 + Math.cos(a) * sc * 0.9, q.y - sc * 3.2 + Math.sin(a) * sc * 0.45, sc * 1.0, sc * 0.28, a, 0, 7); ctx.fill(); } }
      else if (ob.k === 'pillar') { var ph = 1.6 * sc, pw = ob.r * sc * 1.6; ctx.fillStyle = '#bfae8c'; ctx.fillRect(q.x - pw / 2, q.y - ph, pw, ph); ctx.fillStyle = '#d8c9a6'; ctx.fillRect(q.x - pw * 0.7, q.y - ph - sc * 0.3, pw * 1.4, sc * 0.3); ctx.strokeStyle = '#0b0b12'; ctx.lineWidth = 2; ctx.strokeRect(q.x - pw / 2, q.y - ph, pw, ph); }
      else if (ob.k === 'well') { ctx.fillStyle = '#bfae8c'; ctx.beginPath(); ctx.ellipse(q.x, q.y, ob.r * sc, ob.r * sc * 0.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1b3a5c'; ctx.beginPath(); ctx.ellipse(q.x, q.y, ob.r * sc * 0.75, ob.r * sc * 0.42, 0, 0, 7); ctx.fill(); }
      else if (ob.k === 'lamp') { ctx.strokeStyle = '#222'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y - sc * 2.2); ctx.stroke(); ctx.fillStyle = '#ffd080'; ctx.beginPath(); ctx.arc(q.x, q.y - sc * 2.3, sc * 0.25, 0, 7); ctx.fill(); }
    }
    function project(x, y, z) { var q = P(x, z); return { x: q.x, y: q.y - y * sc, on: true }; }
    return { draw: draw, resize: resize, project: project, destroy: function () { cv.remove(); }, mode: '2d' };
  }

  // ---------- making the view ----------
  var R3D = null, r3dTried = false;
  function loadR3D() {
    if (R3D || r3dTried) return Promise.resolve(R3D);
    r3dTried = true;
    try { var c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return Promise.resolve(null); } catch (e) { return Promise.resolve(null); }
    return import('./r3d.js?v=' + R3D_V).then(function (m) { R3D = m; return m; }).catch(function (e) { console.warn('[sombie] 3D off', e); return null; });
  }
  function makeRenderer(obs) {
    var host = $('#stage'), mode = PREF.rmode();
    if (G.rend) { G.rend.destroy(); G.rend = null; }
    if (mode === '2d') { G.rend = R2D(host, obs); return Promise.resolve(); }
    return loadR3D().then(function (m) {
      if (!m) { toast(TT('الجهاز مش بيدعم 3D — اشتغلت 2D', 'This device has no 3D — using 2D')); G.rend = R2D(host, obs); return; }
      try { G.rend = m.create(host, mode, { obs: obs }); } catch (e) { console.warn(e); G.rend = R2D(host, obs); }
    });
  }

  // ---------- playing ----------
  function hideHUD() { HUD.hidden = true; }
  function enterPlay(obs, spin) {
    hideUI(); G.obs = obs; G.deadT = {}; G.hurtT = {}; G.nums = []; G.view = null; G.shake = 0; G.ended = false;
    makeRenderer(obs).then(function () {
      buildHUD(spin); HUD.hidden = false; musicStart();
      G.last = performance.now(); cancelAnimationFrame(G.raf); G.raf = requestAnimationFrame(loop);
    });
  }
  function buildHUD(spin) {
    var mine = (spin.picks && spin.picks[ME]) || { sav: 'hassan' }, s = D.sav(mine.sav);
    G.lastSav = mine.sav; G.lastMon = spin.mon; G.lastAN = !!spin.allnight; G.combo = 0; G.comboAt = 0;
    $('#abIcon').textContent = { heal: '💚', cry: '📣', smoke: '💨', hook: '🪝', whirl: '🌀', spirit: '🦊', slash: '🌊', smash: '💥', shield: '🛡' }[s.ab] || '✨';
    $('#abBtn').title = abName(s.ab); $('#abLbl').textContent = abName(s.ab);
    $('#atkLbl').textContent = T('atk'); $('#dashLbl').textContent = T('dash');
    $('#childLbl').textContent = T('child');
    $('#keys').innerHTML = TOUCH ? '' : esc(TT('تحرك: WASD/الأسهم · اضرب: مسافة/J · القدرة: E/K · انط: Shift/L', 'Move: WASD/arrows · Hit: Space/J · Power: E/K · Dash: Shift/L'));
  }
  function snapToView(sn) {
    var v = { t: sn.t, ph: sn.ph, res: sn.res, dw: sn.dw, an: sn.an, lv: sn.lv, hb: sn.hb };
    var c = sn.c; v.c = { x: c[0], z: c[1], face: c[2], hp: c[3], anim: c[4], shield: c[5], carried: c[6], called: c[7] };
    v.p = sn.p.map(function (p) { return { id: p[0], name: p[1], sav: p[2], x: p[3], z: p[4], face: p[5], hp: p[6], max: p[7], anim: p[8], dead: p[9], cdA: p[10], cdB: p[11], cdD: p[12], fl: p[13], lvl: p[14] }; });
    v.m = sn.m.map(function (m) { return { uid: m[0], id: m[1], x: m[2], z: m[3], face: m[4], anim: m[5], hearts: m[6], fl: m[7] }; });
    v.s = sn.s.map(function (s) { return { x: s[0], z: s[1], k: s[2] }; });
    return v;
  }
  function lerpView(cur, tgt, k) {
    if (!cur) return tgt;
    function L(a, b) { if (!a) return b; var o = Object.assign({}, b); o.x = a.x + (b.x - a.x) * k; o.z = a.z + (b.z - a.z) * k; var d = b.face - a.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; o.face = a.face + d * k; if (Math.abs(b.x - a.x) + Math.abs(b.z - a.z) > 5) { o.x = b.x; o.z = b.z; } return o; }
    var out = Object.assign({}, tgt); out.c = L(cur.c, tgt.c);
    out.p = tgt.p.map(function (p) { return L(cur.p.filter(function (q) { return q.id === p.id; })[0], p); });
    out.m = tgt.m.map(function (m) { return L(cur.m.filter(function (q) { return q.uid === m.uid; })[0], m); });
    return out;
  }
  function readInput() {
    var i = G.inp, kx = 0, kz = 0;
    if (KEYS.left) kx -= 1; if (KEYS.right) kx += 1; if (KEYS.up) kz -= 1; if (KEYS.down) kz += 1;
    var mx = kx + JOY.x, mz = kz + JOY.y, L = Math.hypot(mx, mz); if (L > 1) { mx /= L; mz /= L; }
    i.mx = mx; i.mz = mz; i.atk = KEYS.atk || BTN.atk ? 1 : 0;
    if (KEYS.abl || BTN.abl) i.abl = 1; if (KEYS.dash || BTN.dash) i.dash = 1;
    KEYS.abl = KEYS.dash = BTN.abl = BTN.dash = 0;
    return i;
  }
  function loop(now) {
    G.raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    if (G.paused && G.role === 'host' && !G.room) { return; }
    var inp = readInput(), v, events = [];
    if (G.role === 'host' && G.sim) {
      var me = G.sim.players[ME]; if (me) { me.inp.mx = inp.mx; me.inp.mz = inp.mz; me.inp.atk = inp.atk; if (inp.abl) me.inp.abl = 1; if (inp.dash) me.inp.dash = 1; }
      inp.abl = inp.dash = 0;
      if (G.stopT > 0) { G.stopT -= dt; dt *= 0.12; }
      G.acc = (G.acc || 0) + dt; while (G.acc >= 1 / 60) { G.sim.step(1 / 60); G.acc -= 1 / 60; }
      var sn = G.sim.snap(); events = (G.hostEv || []).concat(sn.e); G.hostEv = []; G.netEv = G.netEv.concat(sn.e);
      if (G.room && now - G.snapT >= 95) { G.snapT = now; sn.e = G.netEv.splice(0); G.room.send('snap', sn); }
      v = snapToView(sn);
    } else if (G.role === 'client') {
      if (G.room && now - G.sentT > 100) { G.sentT = now; G.room.send('in', { mx: +inp.mx.toFixed(2), mz: +inp.mz.toFixed(2), atk: inp.atk, abl: inp.abl, dash: inp.dash }); inp.abl = inp.dash = 0; }
      if (!G.lastSnap) { if (G.rend) G.rend.draw(emptyView(), ME, dt, {}); return; }
      var tv = snapToView(G.lastSnap);
      // my savior moves right away on my screen, the host's answer pulls it back gently
      var myT = tv.p.filter(function (p) { return p.id === ME; })[0], myV = G.view && G.view.p.filter(function (p) { return p.id === ME; })[0];
      G.view = lerpView(G.view, tv, Math.min(1, dt * 10));
      if (myT && myV && !myT.dead && !(myT.fl & 3)) {
        var mine = G.view.p.filter(function (p) { return p.id === ME; })[0], s = D.sav(myT.sav), sp = s.spd * ((myT.fl & 16) ? 3.2 : 1);
        var px = myV.x + inp.mx * sp * dt, pz = myV.z + inp.mz * sp * dt, tmp = { x: px, z: pz }; Sim.collide(tmp, 0.45, G.obs);
        var k = Math.hypot(inp.mx, inp.mz) > 0.1 ? 0.04 : 0.18;
        mine.x = tmp.x + (myT.x - tmp.x) * k; mine.z = tmp.z + (myT.z - tmp.z) * k;
        if (Math.hypot(myT.x - mine.x, myT.z - mine.z) > 3) { mine.x = myT.x; mine.z = myT.z; }
        if (Math.hypot(inp.mx, inp.mz) > 0.1) { mine.face = Math.atan2(inp.mx, inp.mz); mine.anim = mine.anim === 'attack' ? 'attack' : 'walk'; }
      }
      v = G.view; events = G.pending.splice(0);
    } else return;
    G.view = v;
    // effects bookkeeping
    events.forEach(onEvent);
    v.m.forEach(function (m) { if (m.fl & 16) G.deadT[m.uid] = (G.deadT[m.uid] || 0) + dt; m.deadT = G.deadT[m.uid] || 0; m.hurt = G.hurtT['m' + m.uid] || 0; });
    v.p.forEach(function (p) { p.hurt = G.hurtT['p' + p.id] || 0; });
    for (var k2 in G.hurtT) G.hurtT[k2] = Math.max(0, G.hurtT[k2] - dt);
    G.shake = Math.max(0, G.shake - dt * 3);
    if (G.rend) G.rend.draw(v, ME, dt, { events: events, camDist: PREF.cam(), shake: G.shake });
    drawOverlay(v, dt);
    updateHUD(v);
    if (v.ph === 'end' && !G.ended) { G.ended = true; setTimeout(function () { showResult(v); }, 1300); }
  }
  function emptyView() { return { t: 0, c: { x: 0, z: 0, face: 0, hp: 100, anim: 'idle' }, p: [], m: [], s: [] }; }
  function onEvent(ev) {
    var k = ev[0];
    var q = (k === 'hit' || k === 'heart' || k === 'chit' || k === 'phit' || k === 'heal' || k === 'freeze' || k === 'zap' || k === 'block' || k === 'mdie' || k === 'ab') ? fxAt(ev[1], ev[2], k === 'heart' || k === 'mdie' ? 2.4 : 1.2) : null;
    if (q) {
      if (k === 'hit') FX.burst(q.x, q.y, ['#ffe14d', '#fff', '#ffa040'], 10, 0.7);
      else if (k === 'heart') FX.shards(q.x, q.y);
      else if (k === 'mdie') { FX.burst(q.x, q.y, ['#a06bff', '#ff2d55', '#000', '#fff'], 46, 1.5); FX.ring(q.x, q.y, '#ff2d55', 26); }
      else if (k === 'chit') FX.burst(q.x, q.y, ['#ff9d2e', '#ff3030'], 8, 0.6);
      else if (k === 'phit') FX.burst(q.x, q.y, ['#ff5a5a', '#fff'], 7, 0.6);
      else if (k === 'heal') FX.rise(q.x, q.y, '💚', 6);
      else if (k === 'freeze') { FX.burst(q.x, q.y, ['#bfeaff', '#7fd4ff', '#fff'], 24, 1); FX.ring(q.x, q.y, '#bfeaff', 18); }
      else if (k === 'zap') FX.burst(q.x, q.y, ['#fff7a0', '#7fd4ff'], 20, 1.3);
      else if (k === 'block') FX.ring(q.x, q.y, '#7fb4ff', 14);
      else if (k === 'ab') FX.ring(q.x, q.y, '#ffe680', ev[3] === 'smash' ? 30 : 18);
    }
    if (k === 'hit') { var nowC = performance.now(); G.combo = nowC - (G.comboAt || 0) < 1400 ? (G.combo || 0) + 1 : 1; G.comboAt = nowC; if (G.combo >= 3) { var ce = $('#combo'); ce.innerHTML = '×' + G.combo + '<small>' + TT('كومبو', 'combo') + '</small>'; ce.className = 'on'; void ce.offsetWidth; ce.className = 'on bump'; } }
    if (k === 'hit') { SFX.hit(); G.hurtT['m' + ev[4]] = 0.15; num(ev[1], ev[2], ev[3], '#ffe14d'); }
    else if (k === 'phit') { SFX.phit(); G.hurtT['p' + ev[4]] = 0.2; num(ev[1], ev[2], ev[3], '#ff5a5a'); if (ev[4] === ME) { G.shake = 0.6; buzz(30); } }
    else if (k === 'chit') { SFX.chit(); num(ev[1], ev[2], ev[3], '#ff9d2e'); G.shake = Math.max(G.shake, 0.3); }
    else if (k === 'heart') { if (!G.room && g('ds_motion', 'full') !== 'less') G.stopT = 0.14; SFX.heart(); G.shake = 1; flash('rgba(255,40,80,.35)'); }
    else if (k === 'swing') SFX.swing(); else if (k === 'shoot') SFX.shoot();
    else if (k === 'ab') { SFX.ab(); if (ev[3] === 'smash') G.shake = 1.2; }
    else if (k === 'mab') { SFX.mab(); var m = D.MON.filter(function (x) { return x.ab === ev[3]; })[0]; if (m) banner('⚠ ' + nm(m) + ': ' + abName(ev[3])); }
    else if (k === 'freeze') { SFX.freeze(); banner('🧿 ' + TT('الكابوس اتجمد!', 'The nightmare froze!')); }
    else if (k === 'zap') { SFX.zap(); banner('🖐 ' + TT('الكف ضرب برق!', 'The khamsa struck!')); }
    else if (k === 'heal') SFX.heal(); else if (k === 'boom') SFX.boom();
    else if (k === 'snatch') { SFX.snatch(); banner('🦅 ' + TT('خطف الطفل! اضربه بسرعة!', 'It grabbed the child! Hit it fast!'), 2500); flash('rgba(255,0,0,.35)'); }
    else if (k === 'drop') banner('👏 ' + TT('سابه!', 'It let go!'));
    else if (k === 'flip' && ev[3] === ME) banner('🔄 ' + TT('السعلوة قلّدت صوتك — التحكم معكوس', 'Your voice was copied — controls flipped'));
    else if (k === 'stone' && ev[3] === ME) banner('🗿 ' + TT('اتحجرت!', 'Turned to stone!'));
    else if (k === 'pdie' && ev[3] === ME) banner('💫 ' + TT('وقعت… هترجع بعد 5 ثواني جنب الطفل', 'You fell… back in 5 s next to the child'), 2500);
    else if (k === 'spawn' && G.view && G.view.an) SFX.mab();
  }
  var bannerT = 0;
  function banner(msg, ms) { var b = $('#banner'); b.textContent = msg; b.className = 'banner on'; clearTimeout(bannerT); bannerT = setTimeout(function () { b.className = 'banner'; }, ms || 1600); }
  function num(x, z, n, col) { if (!PREF.nums() || PREF.lay() === 4) return; G.nums.push({ x: x + (Math.random() - 0.5) * 0.6, z: z, n: n, col: col, t: 0 }); if (G.nums.length > 40) G.nums.shift(); }

  // ---------- names, bars, numbers and arrows on top of the view ----------
  var OV = $('#ov'), octx = OV.getContext('2d');
  function sizeOV() { var d = Math.min(2, devicePixelRatio || 1); OV.width = innerWidth * d; OV.height = innerHeight * d; OV.style.width = innerWidth + 'px'; OV.style.height = innerHeight + 'px'; octx.setTransform(d, 0, 0, d, 0, 0); }
  sizeOV();
  function bar(x, y, w, k, col) { octx.fillStyle = 'rgba(0,0,0,.6)'; octx.fillRect(x - w / 2 - 1, y - 1, w + 2, 7); octx.fillStyle = col; octx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, k)), 5); }
  function drawOverlay(v, dt) {
    var W = innerWidth, H = innerHeight; octx.clearRect(0, 0, W, H); if (!G.rend) return;
    var minimal = PREF.lay() === 4, small = W < 520;
    octx.textAlign = 'center'; octx.textBaseline = 'bottom';
    function head(x, z, h) { return G.rend.project(x, h, z); }
    // child
    var ch = head(v.c.x, v.c.z, 1.45 + (v.c.carried ? 2.4 : 0));
    bar(ch.x, ch.y - 4, 42, v.c.hp / 100, v.c.hp > 40 ? '#ffd030' : '#ff4040');
    // players
    v.p.forEach(function (p) {
      if (p.dead) return; var h = (p.sav === 'talos' ? 2.5 : p.sav === 'kitsune' ? 1.4 : 2.1), q = head(p.x, p.z, h);
      bar(q.x, q.y - 4, 40, p.hp / p.max, p.id === ME ? '#3bff8a' : '#3b9bff');
      if (!minimal && p.id !== ME) { octx.font = '700 ' + (small ? 10 : 12) + 'px Cairo, system-ui'; octx.fillStyle = '#fff'; octx.strokeStyle = 'rgba(0,0,0,.7)'; octx.lineWidth = 3; octx.strokeText(p.name, q.x, q.y - 8); octx.fillText(p.name, q.x, q.y - 8); }
      if (p.fl & 4) { octx.font = '16px system-ui'; octx.fillText('🔄', q.x, q.y - 22); }
    });
    // nightmares: a row of hearts, each with its own health
    v.m.forEach(function (m) {
      if ((m.fl & 16) || ((m.fl & 4) && !(m.fl & 1))) return;
      var md = D.mon(m.id), q = head(m.x, m.z, md.h + 0.5 + ((m.fl & 8) ? 2.3 : 0)), n = m.hearts.length, hw = small ? 13 : 16, x0 = q.x - (n * hw) / 2 + hw / 2;
      m.hearts.forEach(function (hh, i) {
        var x = x0 + i * hw, k = hh[0] / hh[1];
        octx.font = (small ? 12 : 14) + 'px system-ui'; octx.globalAlpha = k > 0 ? 1 : 0.25; octx.fillText(k > 0 ? '❤️' : '🖤', x, q.y - 6); octx.globalAlpha = 1;
        if (k > 0 && k < 1) bar(x, q.y - 4, hw - 3, k, '#ff3b5c');
      });
      if (m.fl & 32) { octx.font = '800 13px Cairo, system-ui'; octx.fillStyle = '#ff6060'; octx.fillText('⚠ ' + TT('اضربه!', 'HIT IT!'), q.x, q.y - 24); }
      if (m.fl & 1) { octx.font = '18px system-ui'; octx.fillText('🧊', q.x, q.y - 24); }
    });
    // floating numbers
    octx.font = '900 ' + (small ? 15 : 18) + 'px Cairo, system-ui';
    for (var i = G.nums.length - 1; i >= 0; i--) { var n = G.nums[i]; n.t += dt; var q = head(n.x, n.z, 2 + n.t * 2); octx.globalAlpha = Math.max(0, 1 - n.t / 0.9); octx.fillStyle = n.col; octx.strokeStyle = '#000'; octx.lineWidth = 3; octx.strokeText(n.n, q.x, q.y); octx.fillText(n.n, q.x, q.y); if (n.t > 0.9) G.nums.splice(i, 1); }
    octx.globalAlpha = 1;
    // arrows to the child and the nightmare when they are off the screen
    function arrow(x, z, col, icon) {
      var q = G.rend.project(x, 1, z), m = 34; if (q.on && q.x > m && q.x < W - m && q.y > 90 && q.y < H - 120) return;
      var cx = W / 2, cy = H / 2, dx = q.x - cx, dy = q.y - cy; if (!q.on) { dx = -dx; dy = -dy; }
      var s = Math.min((W / 2 - m) / Math.abs(dx || 1), (H / 2 - m - 50) / Math.abs(dy || 1)), ax = cx + dx * s, ay = cy + dy * s, a = Math.atan2(dy, dx);
      octx.save(); octx.translate(ax, ay); octx.rotate(a); octx.fillStyle = col; octx.beginPath(); octx.moveTo(16, 0); octx.lineTo(-8, -11); octx.lineTo(-8, 11); octx.closePath(); octx.fill(); octx.restore();
      octx.font = '16px system-ui'; octx.textBaseline = 'middle'; octx.fillText(icon, ax - Math.cos(a) * 20, ay - Math.sin(a) * 20); octx.textBaseline = 'bottom';
    }
    arrow(v.c.x, v.c.z, '#ffd030', '👶');
    v.m.forEach(function (m) { if (!(m.fl & 16) && !(m.fl & 4)) arrow(m.x, m.z, '#ff3030', '👹'); });
  }
  function updateHUD(v) {
    $('#childBar').style.width = Math.max(0, v.c.hp) + '%'; $('#childBar').className = 'fill' + (v.c.hp < 35 ? ' low' : '');
    $('#childHp').textContent = Math.max(0, Math.round(v.c.hp));
    HUD.classList.toggle('low', v.c.hp < 35 && v.c.hp > 0);
    if (G.combo && performance.now() - G.comboAt > 1400) { G.combo = 0; $('#combo').className = ''; }
    var left = Math.max(0, Math.ceil((v.dw || 150) - v.t)); $('#dawn').textContent = (left > 20 ? '🌙 ' : '🌅 ') + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    var alive = v.m.filter(function (m) { return !(m.fl & 16); });
    if (v.an) G.monH = null, $('#monName').textContent = '🌑 ' + T('allnight') + ' · ' + alive.length + '/' + D.MON.length;
    else if (v.m[0]) {
      var m = v.m[0], md = D.mon(m.id), hs = m.hearts.filter(function (h) { return h[0] > 0; }).length;
      var mh = '<img class="mon-face" src="' + sprURL(md.id) + '" alt=""> ' + esc(nm(md)) + ' <small>' + T('lvl') + ' ' + v.lv + '</small> <span class="hrow">' + m.hearts.map(function (h) { var k = h[0] / h[1]; return '<i class="' + (k <= 0 ? 'off' : '') + '" style="--k:' + k.toFixed(2) + '"></i>'; }).join('') + '</span>';
      if (G.monH !== mh) { G.monH = mh; $('#monName').innerHTML = mh; }
    }
    var me = v.p.filter(function (p) { return p.id === ME; })[0];
    if (me) {
      var s = D.sav(me.sav);
      $('#meHp').style.width = Math.max(0, me.hp / me.max * 100) + '%';
      $('#abBtn').style.setProperty('--cd', Math.min(1, (me.cdB || 0) / s.cd).toFixed(3)); $('#abBtn').classList.toggle('ready', !(me.cdB > 0));
      $('#dashBtn').style.setProperty('--cd', Math.min(1, (me.cdD || 0) / 2.2).toFixed(3));
      $('#atkBtn').style.setProperty('--cd', Math.min(1, (me.cdA || 0) / s.rate).toFixed(3));
      $('#meName').textContent = nm(s) + ' · ' + T('lvl') + ' ' + (me.lvl || 1);
      var mf = $('#meFace'); if (mf && mf.getAttribute('data-id') !== s.id) { mf.setAttribute('data-id', s.id); mf.src = sprURL(s.id); }
    }
  }
  function showResult(v) {
    var r = v.res || { win: false, why: 'hp', hearts: 0 }, coins = 0;
    if (G.role === 'host' && G.sim) coins = G.sim.coins();
    else coins = r.win ? (r.why === 'dawn' ? 40 : 90) + (v.hb || 0) * 8 : 10 + (v.hb || 0) * 5;
    SAVE.coins += coins; SAVE.games++; if (r.win) SAVE.wins++; else SAVE.losses++; save();
    musicStop(); HUD.hidden = true; r.win ? SFX.win() : SFX.lose(); HUD.classList.remove('low');
    setTimeout(function () { var e = $('#cUp'), n = 0, st = Math.max(1, Math.ceil(coins / 30)); if (!e) return; var iv = setInterval(function () { n = Math.min(coins, n + st); if (!e.isConnected) { clearInterval(iv); return; } e.textContent = n; if (n % (st * 3) === 0) SFX.tick(); if (n >= coins) clearInterval(iv); }, 30); }, 350);
    if (!v._again) setTimeout(function () { if (r.win) FX.confetti(['#ffd030', '#2b7bff', '#ff2d55', '#3bff8a', '#fff']); else FX.rise(innerWidth / 2, innerHeight * 0.3, '💀', 4); }, 250);
    if (G.role === 'host') { G.phase = 'end'; advertise(); }
    var why = r.win ? (r.why === 'dawn' ? T('winDawn') : '') : (r.why === 'taken' ? T('loseTaken') : T('loseHp'));
    screen('<div class="result ' + (r.win ? 'win' : 'lose') + '"><div class="trophy">' + (r.win ? '🏆' : '💀') + '</div><h1>' + (r.win ? T('win') : T('lose')) + '</h1>' + (why ? '<p>' + esc(why) + '</p>' : '') +
      (G.lastSav ? '<div class="who"><img class="s" src="' + sprURL(G.lastSav) + '" alt="">' + (G.lastAN ? '' : '<img class="n" src="' + sprURL(G.lastMon) + '" alt="">') + '</div>' : '') +
      '<p class="coins big">+<span id="cUp">0</span> 🪙</p><div class="rcards"><div class="rcard"><i>💔</i><b>' + (r.hearts || 0) + '</b><small>' + T('hearts') + '</small></div><div class="rcard"><i>⏱</i><b>' + (r.t || 0) + 's</b><small>' + TT('الوقت', 'Time') + '</small></div><div class="rcard"><i>🏆</i><b>' + SAVE.wins + '/' + SAVE.games + '</b><small>' + TT('فوز / لعب', 'Wins / games') + '</small></div></div>' +
      '<div class="menu">' + (G.role === 'client' ? '<p class="note">' + esc(T('waiting')) + '</p>' : '<button class="b big play" data-act="again">🔁 ' + T('again') + '</button>') +
      '<div class="row2"><button class="b" data-act="rest">😌 ' + T('rest') + '</button><button class="b" data-act="shop2">🛒 ' + T('shop') + '</button></div><button class="b ghost" data-act="leave">🏠 ' + T('home') + '</button></div></div>', 'center glass');
  }
  function restScreen(back) {
    var left = 60;
    screen('<div class="rest"><div class="breath"></div><h2>' + esc(T('restT')) + '</h2><p class="stat" id="restT">1:00</p><button class="b big play" data-act="' + back + '">' + T('restGo') + '</button></div>', 'center rest-bg');
    musicStop();
    var iv = setInterval(function () { var e = $('#restT'); if (!e) { clearInterval(iv); return; } left--; e.textContent = Math.floor(left / 60) + ':' + ('0' + Math.max(0, left % 60)).slice(-2); if (left <= 0) { clearInterval(iv); e.textContent = '✓'; } }, 1000);
  }

  // ---------- shop ----------
  var shopTab = 'sav', shopQ = '';
  function shop(back) {
    G.shopBack = back || 'home';
    var q = shopQ.trim().toLowerCase(), match = function (o) { return !q || [o.ar, o.en, o.oar || '', o.oen || ''].join(' ').toLowerCase().indexOf(q) >= 0; };
    var list = '';
    if (shopTab === 'sav') {
      list = D.SAV.filter(match).map(function (s) {
        var lv = SAVE.own[s.id], cost = lv ? 150 * lv : s.price;
        return '<div class="card"><img src="' + sprURL(s.id) + '" alt=""><div class="ci"><b>' + esc(nm(s)) + '</b><small>' + esc(EN ? s.oen : s.oar) + ' · ' + (s.rig === 32 ? T('rig32') : T('rig16')) + (s.strong ? ' · ⭐' : '') + '</small>' +
          '<small>❤ ' + s.hp + ' · ⚔ ' + s.dmg + ' · 👟 ' + s.spd + ' · ✨ ' + esc(abName(s.ab)) + '</small></div>' +
          (lv ? (lv < 10 ? '<button class="b sm" data-act="up" data-id="' + s.id + '"' + (SAVE.coins < cost ? ' disabled' : '') + '>⬆ ' + T('lvl') + ' ' + (lv + 1) + ' · ' + cost + '🪙</button>' : '<span class="own">' + T('lvl') + ' 10 ✓</span>')
            : '<button class="b sm buy" data-act="buy" data-id="' + s.id + '"' + (SAVE.coins < cost ? ' disabled' : '') + '>' + T('buy') + ' · ' + cost + '🪙</button>') + '</div>';
      }).join('');
    } else {
      list = D.CHARMS.filter(match).map(function (c) {
        var has = SAVE.charms[c.id], on = SAVE.equip.indexOf(c.id) >= 0;
        return '<div class="card"><span class="ico">' + c.icon + '</span><div class="ci"><b>' + esc(nm(c)) + '</b><small>' + esc(EN ? c.ten : c.tar) + '</small></div>' +
          (has ? '<button class="b sm' + (on ? ' on' : '') + '" data-act="equip" data-id="' + c.id + '">' + (on ? T('equipped') : T('equip')) + '</button>' : '<button class="b sm buy" data-act="buyc" data-id="' + c.id + '"' + (SAVE.coins < c.price ? ' disabled' : '') + '>' + T('buy') + ' · ' + c.price + '🪙</button>') + '</div>';
      }).join('');
    }
    screen(topbar(T('shop'), G.shopBack) + '<div class="tabs"><button class="tab' + (shopTab === 'sav' ? ' on' : '') + '" data-act="tab" data-t="sav">🦸 ' + T('saviors') + '</button><button class="tab' + (shopTab === 'ch' ? ' on' : '') + '" data-act="tab" data-t="ch">🧿 ' + T('charms') + ' (' + SAVE.equip.length + '/2)</button></div>' +
      '<input class="search" id="shopQ" type="search" placeholder="🔍 ' + esc(T('search')) + '" value="' + esc(shopQ) + '">' +
      '<div class="cards">' + (list || '<p class="note">' + esc(T('none')) + '</p>') + '</div>');
    var si = $('#shopQ'); si.addEventListener('input', function () { shopQ = si.value; var pos = si.selectionStart; shop(G.shopBack); var n = $('#shopQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
  }

  // ---------- legends book ----------
  var bookTab = 'mon', bookQ = '', prev = null;
  function book() {
    var q = bookQ.trim().toLowerCase(), match = function (o) { return !q || [o.ar, o.en, o.oar, o.oen, o.sar, o.sen].join(' ').toLowerCase().indexOf(q) >= 0; };
    var arr = bookTab === 'mon' ? D.MON : D.SAV;
    var list = arr.filter(match).map(function (o) {
      return '<div class="card tall"><img src="' + sprURL(o.id) + '" alt=""><div class="ci"><b>' + esc(nm(o)) + '</b><small>' + esc(EN ? o.oen : o.oar) + ' · ' + (o.rig === 32 ? T('rig32') : T('rig16')) + (o.gh ? ' · ' + esc(T('fromGh')) : '') + '</small><p>' + esc(EN ? o.sen : o.sar) + '</p><small>✨ ' + esc(abName(o.ab)) + (o.giant ? ' · 🗿 ' + TT('عملاق', 'Giant') : '') + (o.fly ? ' · 🪽 ' + TT('بيطير', 'Flies') : '') + '</small></div>' +
        '<button class="b sm" data-act="see3d" data-id="' + o.id + '">👁 3D</button></div>';
    }).join('');
    screen(topbar(T('book')) + '<div class="tabs"><button class="tab' + (bookTab === 'mon' ? ' on' : '') + '" data-act="btab" data-t="mon">👹 ' + T('nightmares') + '</button><button class="tab' + (bookTab === 'sav' ? ' on' : '') + '" data-act="btab" data-t="sav">🦸 ' + T('saviors') + '</button></div>' +
      '<input class="search" id="bookQ" type="search" placeholder="🔍 ' + esc(T('search')) + '" value="' + esc(bookQ) + '">' +
      '<div class="cards">' + (list || '<p class="note">' + esc(T('none')) + '</p>') + '</div>');
    var si = $('#bookQ'); si.addEventListener('input', function () { bookQ = si.value; var pos = si.selectionStart; book(); var n = $('#bookQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
  }
  function see3d(id) {
    var m = $('#modal'); m.hidden = false; m.innerHTML = '<div class="mbox"><div class="pv" id="pv"></div><button class="b" data-act="close3d">✕</button></div>';
    loadR3D().then(function (R) { if (!R) { $('#pv').innerHTML = '<img src="' + sprURL(id) + '" style="height:100%">'; return; } prev = R.preview($('#pv'), id); });
  }

  // ---------- settings: quick ones and all of them ----------
  var setTab = 'quick';
  function opt(key, val, label, cur) { return '<button class="ch' + (String(cur) === String(val) ? ' on' : '') + '" data-act="opt" data-k="' + key + '" data-v="' + val + '">' + esc(label) + '</button>'; }
  function tg(key, onV, offV, cur, label) { var on = String(cur) === String(onV); return '<div class="set row"><b>' + label + '</b><button class="tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(label.replace(/<[^>]+>/g, '')) + '" data-act="tg" data-k="' + key + '" data-v="' + (on ? offV : onV) + '"></button></div>'; }
  function rng(key, min, max, step, cur, label, fmt) { return '<div class="set"><b>' + label + '</b><div class="rng"><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + cur + '" data-k="' + key + '" data-f="' + fmt + '" aria-label="' + esc(label.replace(/<[^>]+>/g, '')) + '"><b>' + rfmt(fmt, cur) + '</b></div></div>'; }
  function rfmt(f, v) { v = +v; return f === 'pct' ? (v <= 0 ? T('off') : Math.round(v * 100) + '%') : f === 'x' ? '×' + v.toFixed(2) : String(v); }
  var setQ = '';
  function settings(back) {
    G.setBack = back || G.setBack || 'home';
    var vw = PREF.rmode(), qq = String(PREF.q()), mo = g('ds_motion', 'full');
    var cur = qq === '2' && mo === 'less' && vw === 'mix' ? 'smooth' : qq === '1' && mo === 'full' && vw === 'mix' ? 'bal' : qq === '0' && mo === 'full' && vw === '3d' ? 'pretty' : '';
    var quick = '<div class="set"><b>🎚 ' + TT('اختار بضغطة', 'One-tap setup') + '</b><div class="presets">' + [['smooth', '⚡', TT('ناعمة', 'Smooth'), TT('للموبايل البطيء', 'For slow phones')], ['bal', '⚖', TT('متوازنة', 'Balanced'), TT('لمعظم الأجهزة', 'Most devices')], ['pretty', '💎', TT('أجمل شكل', 'Beautiful'), TT('للأجهزة القوية', 'Strong devices')]].map(function (o) { return '<button class="preset' + (cur === o[0] ? ' on' : '') + '" data-act="preset" data-v="' + o[0] + '"><i>' + o[1] + '</i><b>' + esc(o[2]) + '</b><small>' + esc(o[3]) + '</small></button>'; }).join('') + '</div></div>';
    quick += '<div class="set"><b>🧊 ' + T('view') + '</b><div class="vcards">' + [['2d', '🖼', '2D', TT('من فوق', 'From above')], ['mix', '🧊', '3D', TT('شخصيات فلات في عالم 3D', 'Flat characters, 3D world')], ['3d', '🗿', TT('موديلات 3D', '3D models'), TT('للأجهزة القوية', 'Strong devices')]].map(function (o) { return '<button class="vcard' + (vw === o[0] ? ' on' : '') + '" data-act="view" data-v="' + o[0] + '"><i>' + o[1] + '</i>' + esc(o[2]) + '<small>' + esc(o[3]) + '</small></button>'; }).join('') + '</div><small>' + esc(T('viewNote')) + '</small></div>';
    quick += rng('ds_vol_fx', 0, 1, 0.05, PREF.fx(), '🔊 ' + T('sfx'), 'pct');
    quick += rng('ds_vol_mu', 0, 1, 0.05, PREF.mu(), '🎵 ' + T('music'), 'pct');
    quick += tg('ds_l_haptic', 'on', 'off', g('ds_l_haptic', 'on'), '📳 ' + T('vib'));
    quick += rng('ds_big', 0.8, 1.5, 0.05, PREF.big(), '🕹 ' + T('btn'), 'x');
    quick += '<div class="set"><b>📐 ' + T('layout') + '</b><div class="lays">' + D.W.lay.map(function (l, i) { return '<button class="lay l' + i + (PREF.lay() === i ? ' on' : '') + '" data-act="opt" data-k="sb_lay" data-v="' + i + '" aria-label="' + esc(EN ? l[1] : l[0]) + '"><span class="j"></span><span class="k"></span><em>' + esc(EN ? l[1] : l[0]) + '</em></button>'; }).join('') + '</div></div>';
    var ts = +g('sb_ts', '1') || 1;
    var full = '<div class="set"><b>🌐 ' + T('lang') + '</b><div class="chs">' + opt('aser_lang', 'ar', 'عربي', g('aser_lang', 'ar')) + opt('aser_lang', 'en', 'English', g('aser_lang', 'ar')) + '</div></div>';
    full += '<div class="set"><b>🔠 ' + TT('حجم الكلام', 'Text size') + '</b><div class="tsz">' + [0.9, 1, 1.15, 1.3].map(function (x, i) { return '<button class="' + (ts === x ? 'on' : '') + '" data-act="opt" data-k="sb_ts" data-v="' + x + '" style="font-size:' + (12 + i * 3) + 'px">' + TT('أ', 'A') + '</button>'; }).join('') + '</div></div>';
    full += tg('sb_hc', '1', '0', g('sb_hc', '0'), '🌗 ' + TT('ألوان واضحة جدًا', 'High contrast'));
    full += '<div class="set"><b>📊 ' + T('quality') + '</b><div class="chs">' + opt('ds_q', 0, T('high'), PREF.q()) + opt('ds_q', 1, T('mid'), PREF.q()) + opt('ds_q', 2, T('low'), PREF.q()) + '</div></div>';
    full += rng('sb_cam', 0.7, 1.4, 0.05, PREF.cam(), '🎥 ' + T('cam'), 'x');
    full += tg('sb_nums', '1', '0', g('sb_nums', '1'), '🔢 ' + T('nums'));
    full += tg('ds_motion', 'full', 'less', mo, '✨ ' + TT('حركة وتأثيرات كاملة', 'Full motion & effects'));
    if (NET.online()) full += tg('sb_open', '1', '0', g('sb_open', '1'), '🌍 ' + T('openGames'));
    full += '<div class="set row"><b>⚙ DINOSPEAR</b><a class="ch" href="../../app/settings.html">' + TT('مركز الإعدادات', 'Settings center') + ' ↗</a></div>';
    full += '<div class="set row"><b>↺ ' + TT('رجّع إعدادات سومبي', 'Default SOMBIE settings') + '</b><button class="ch" data-act="defaults">' + TT('رجّع', 'Reset') + '</button></div>';
    full += '<div class="set row"><b>🗑 ' + T('reset') + '</b><button class="ch bad" data-act="reset">' + T('reset') + '</button></div>';
    screen(topbar(T('set'), G.setBack) + '<input class="search setq" id="setQ" type="search" placeholder="🔍 ' + esc(TT('دوّر في الإعدادات', 'Search settings')) + '" value="' + esc(setQ) + '">' +
      '<div class="tabs"' + (setQ ? ' hidden' : '') + '><button class="tab' + (setTab === 'quick' ? ' on' : '') + '" data-act="stab" data-t="quick">⚡ ' + T('quick') + '</button><button class="tab' + (setTab === 'full' ? ' on' : '') + '" data-act="stab" data-t="full">🧰 ' + T('full') + '</button></div>' +
      '<div class="sets">' + (setQ ? quick + full : setTab === 'quick' ? quick : full) + '</div><p class="note" id="setNone" hidden>' + esc(T('none')) + '</p>');
    function filt() { var q = setQ.trim().toLowerCase(), n = 0; [].forEach.call(document.querySelectorAll('.sets .set'), function (el) { var hit = !q || el.textContent.toLowerCase().indexOf(q) >= 0 || (el.innerHTML.toLowerCase().indexOf(q) >= 0); el.classList.toggle('hide', !hit); if (hit) n++; }); $('#setNone').hidden = n > 0; }
    filt();
    var si = $('#setQ'); si.addEventListener('input', function () { var had = !!setQ; setQ = si.value; if (!!setQ !== had) { settings(); var n = $('#setQ'); n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (e) {} } else filt(); });
    [].forEach.call(document.querySelectorAll('.rng input'), function (inp) {
      inp.addEventListener('input', function () {
        var k = inp.getAttribute('data-k'); sset(k, inp.value); inp.nextElementSibling.textContent = rfmt(inp.getAttribute('data-f'), inp.value);
        if (k === 'ds_big') applyLayout();
        if (k === 'ds_vol_fx') SFX.tick();
      });
      inp.addEventListener('change', function () { if (inp.getAttribute('data-k') === 'ds_vol_mu') { musicStop(); if (+inp.value > 0 && G.role && G.setBack === 'ingame') musicStart(); } });
    });
  }

  // ---------- how-to video: the game plays itself with captions ----------
  var demo = null;
  function demoRun(host, withCaps) {
    var sim = new Sim({ seed: 4242, mon: 'ghoul', lvl: 1, charms: ['bead'] }); sim.addPlayer('bot', 'DINO', 'antar', 2);
    var r = R2D(host, sim.obs), last = performance.now(), t0 = last, step = -1, raf = 0, dead = false;
    function bot() { var p = sim.players.bot, m = sim.nearestMon(p, 99), c = sim.child; if (!m) { p.inp = { mx: c.x - p.x, mz: c.z - p.z }; return; } var dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); p.inp = { mx: d > 2 ? dx / d : 0, mz: d > 2 ? dz / d : 0, atk: d < 3.2 && Math.random() < 0.5, abl: Math.random() < 0.004, dash: 0 }; }
    (function f(now) {
      if (dead) return; raf = requestAnimationFrame(f); var dt = Math.min(0.05, (now - last) / 1000); last = now;
      bot(); sim.step(dt); if (sim.phase !== 'play') { sim = new Sim({ seed: (Math.random() * 1e9) | 0, mon: D.MON[Math.floor(Math.random() * 7)].id, lvl: 1, charms: ['bead'] }); sim.addPlayer('bot', 'DINO', D.SAV[Math.floor(Math.random() * 4)].id, 2); r.destroy(); r = R2D(host, sim.obs); }
      var sn = sim.snap(), v = snapToView(sn); v.m.forEach(function (m) { m.deadT = 0; }); r.draw(v, 'bot', dt, { events: sn.e, camDist: 1.1 });
      if (withCaps) {
        var el = Math.max(0, (now - t0) / 1000), n = D.W.howSteps.length, s = Math.floor(el / 6) % n;
        if (s !== step) { step = s; var cap = $('#cap'); if (cap) { cap.textContent = (s + 1) + '/' + n + ' · ' + (EN ? D.W.howSteps[s][1] : D.W.howSteps[s][0]); cap.className = 'cap on'; } }
        var pb = $('#capBar'); if (pb) pb.style.width = ((el % (6 * n)) / (6 * n) * 100) + '%';
      }
    })(last);
    return { stop: function () { dead = true; cancelAnimationFrame(raf); r.destroy(); }, resize: function () { r.resize(); } };
  }
  function demoBg(on) {
    if (on && !demo) demo = demoRun($('#bg'), false);
    else if (!on && demo) { demo.stop(); demo = null; }
  }
  var how = null;
  function howScreen() {
    demoBg(false);
    screen('<div class="how"><div class="howv" id="howv"></div><div class="cap" id="cap"></div><div class="pbar"><i id="capBar"></i></div><button class="b" data-act="howclose">✕ ' + T('back') + '</button></div>', 'howscr');
    how = demoRun($('#howv'), true);
  }

  // ---------- controls ----------
  var KEYS = {}, JOY = { x: 0, y: 0, id: null }, BTN = { atk: 0, abl: 0, dash: 0 };
  var KMAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'atk', KeyJ: 'atk', KeyE: 'abl', KeyK: 'abl', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash' };
  addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    var k = KMAP[e.code]; if (k && !HUD.hidden) { if (!KEYS[k] || k === 'up' || k === 'down' || k === 'left' || k === 'right' || k === 'atk') KEYS[k] = 1; e.preventDefault(); }
    if (e.code === 'Escape' && !HUD.hidden) pause();
  });
  addEventListener('keyup', function (e) { var k = KMAP[e.code]; if (k && k !== 'abl' && k !== 'dash') KEYS[k] = 0; });
  addEventListener('blur', function () { KEYS = {}; JOY.x = JOY.y = 0; BTN.atk = 0; });
  var joyEl = $('#joy'), knob = $('#knob'), zone = $('#joyZone');
  function joyMove(t) {
    var r = 56 * PREF.big(), dx = t.clientX - JOY.ox, dy = t.clientY - JOY.oy, L = Math.hypot(dx, dy);
    if (L > r) { dx *= r / L; dy *= r / L; }
    JOY.x = dx / r; JOY.y = dy / r; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }
  zone.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; JOY.id = t.identifier; JOY.ox = t.clientX; JOY.oy = t.clientY; joyEl.style.left = t.clientX + 'px'; joyEl.style.top = t.clientY + 'px'; joyEl.classList.add('on'); joyMove(t); e.preventDefault(); ac(); }, { passive: false });
  zone.addEventListener('touchmove', function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === JOY.id) joyMove(e.changedTouches[i]); e.preventDefault(); }, { passive: false });
  function joyEnd(e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === JOY.id) { JOY.id = null; JOY.x = JOY.y = 0; knob.style.transform = ''; joyEl.classList.remove('on'); } }
  zone.addEventListener('touchend', joyEnd); zone.addEventListener('touchcancel', joyEnd);
  function holdBtn(el, key, once) {
    var down = function (e) { e.preventDefault(); e.stopPropagation(); BTN[key] = 1; el.classList.add('down'); ac(); buzz(8); };
    var up = function (e) { e.preventDefault(); if (!once) BTN[key] = 0; el.classList.remove('down'); };
    el.addEventListener('touchstart', down, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    el.addEventListener('mousedown', down); el.addEventListener('mouseup', up); el.addEventListener('mouseleave', function () { if (!once) BTN[key] = 0; el.classList.remove('down'); });
  }
  holdBtn($('#atkBtn'), 'atk'); holdBtn($('#abBtn'), 'abl', true); holdBtn($('#dashBtn'), 'dash', true);
  function pause() {
    G.paused = true;
    var m = $('#modal'); m.hidden = false; var v = G.view, me = v && v.p.filter(function (p) { return p.id === ME; })[0], sv = D.sav((me && me.sav) || G.lastSav || 'hassan');
    var fxOn = PREF.fx() > 0, muOn = PREF.mu() > 0, vbOn = PREF.vib();
    m.innerHTML = '<div class="mbox menu"><h2>⏸ ' + T('pause') + '</h2>' +
      '<div class="pcard"><img src="' + sprURL(sv.id) + '" alt=""><div class="pi"><span>' + esc(nm(sv)) + '</span>' +
      '<span>👶 <span class="hpbar" style="display:inline-block;width:60%;vertical-align:middle"><span class="fill" style="display:block;width:' + Math.max(0, v ? v.c.hp : 100) + '%"></span></span></span>' +
      '<small>⏱ ' + Math.round(v ? v.t : 0) + 's · 💔 ' + (v && v.hb || 0) + '</small></div></div>' +
      (G.room ? '<p class="note">' + TT('اللعبة أونلاين — مكملة وانت واقف', 'Online game — it keeps going') + '</p>' : '') +
      '<div class="pquick"><button class="' + (fxOn ? 'on' : '') + '" data-act="pq" data-k="ds_vol_fx" data-v="' + (fxOn ? 0 : 1) + '">' + (fxOn ? '🔊' : '🔇') + ' ' + T('sfx') + '</button>' +
      '<button class="' + (muOn ? 'on' : '') + '" data-act="pq" data-k="ds_vol_mu" data-v="' + (muOn ? 0 : 1) + '">🎵 ' + T('music') + '</button>' +
      '<button class="' + (vbOn ? 'on' : '') + '" data-act="pq" data-k="ds_l_haptic" data-v="' + (vbOn ? 'off' : 'on') + '">📳 ' + T('vib') + '</button></div>' +
      '<button class="b big play" data-act="resume">▶ ' + T('resume') + '</button><button class="b" data-act="psettings">⚙ ' + T('set') + '</button><button class="b ghost" data-act="leave">🚪 ' + T('quit') + '</button></div>';
  }
  $('#pauseBtn').addEventListener('click', pause);

  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.b,.ch,.tab,.vcard,.preset,.pquick button,.lay'); if (!b || g('ds_motion', 'full') === 'less') return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), sp = document.createElement('span'); sp.className = 'rip';
    sp.style.width = sp.style.height = d + 'px'; sp.style.left = (e.clientX - r.left - d / 2) + 'px'; sp.style.top = (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(sp); setTimeout(function () { sp.remove(); }, 520);
  });
  // ---------- one click handler for every button ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.getAttribute('data-act'), id = b.getAttribute('data-id'); SFX.click(); ac();
    switch (a) {
      case 'home': home(); break;
      case 'mode': modeScreen(); break;
      case 'alone': hostStart(false); break;
      case 'friends': friendsScreen(); break;
      case 'mkroom': hostStart(true); break;
      case 'joinroom': joinRoom($('#codeIn').value); break;
      case 'anyone': var best = lobbyRooms.slice().sort(function (x, y) { return y.n - x.n; })[0]; if (best) joinRoom(best.code, true); break;
      case 'hoststart': spinAll(); break;
      case 'copy': var link = b.getAttribute('data-link'); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast(T('copied')); }, function () { prompt(T('copy'), link); }); if (navigator.share && TOUCH) navigator.share({ title: 'SOMBIE', text: T('code') + ': ' + G.code, url: link }).catch(function () {}); break;
      case 'leave': $('#modal').hidden = true; G.paused = false; home(); break;
      case 'again': if (G.role === 'host') { var keep = G.members; G.sim = null; spinAll(); } break;
      case 'rest': restScreen(G.role ? 'afterrest' : 'home'); break;
      case 'afterrest': if (G.role === 'host') spinAll(); else if (G.role === 'client') screen('<div class="spin"><div class="loader"></div><p>' + esc(T('waiting')) + '</p><button class="b ghost" data-act="leave">' + T('quit') + '</button></div>', 'center'); else home(); break;
      case 'shop': shop('home'); break;
      case 'shop2': shop('result'); break;
      case 'result': if (G.view) showResultAgain(); else home(); break;
      case 'book': book(); break;
      case 'how': howScreen(); break;
      case 'howclose': if (how) { how.stop(); how = null; } home(); break;
      case 'settings': settings('home'); break;
      case 'psettings': $('#modal').hidden = true; G.paused = true; HUD.hidden = true; settings('ingame'); break;
      case 'ingame': hideUI(); HUD.hidden = false; G.paused = false; if (G.rend && G.rend.mode !== PREF.rmode()) makeRenderer(G.obs); break;
      case 'pq': sset(b.getAttribute('data-k'), b.getAttribute('data-v')); if (b.getAttribute('data-k') === 'ds_vol_mu') { musicStop(); if (PREF.mu() > 0) musicStart(); } pause(); break;
      case 'view': var vv = b.getAttribute('data-v'); sset('ds_gfx_mode', vv === '2d' ? '2d' : '3d'); sset('sb_models', vv === '3d' ? '1' : '0'); settings(); break;
      case 'preset': var PR = { smooth: { ds_q: '2', ds_motion: 'less', ds_gfx_mode: '3d', sb_models: '0' }, bal: { ds_q: '1', ds_motion: 'full', ds_gfx_mode: '3d', sb_models: '0' }, pretty: { ds_q: '0', ds_motion: 'full', ds_gfx_mode: '3d', sb_models: '1' } }[b.getAttribute('data-v')]; Object.keys(PR).forEach(function (k) { sset(k, PR[k]); }); applyLayout(); toast('✓ ' + b.querySelector('b').textContent); settings(); break;
      case 'resume': $('#modal').hidden = true; G.paused = false; G.last = performance.now(); break;
      case 'tab': shopTab = b.getAttribute('data-t'); shop(G.shopBack); break;
      case 'btab': bookTab = b.getAttribute('data-t'); book(); break;
      case 'stab': setTab = b.getAttribute('data-t'); settings(); break;
      case 'buy': var s = D.sav(id); if (!SAVE.own[id] && SAVE.coins >= s.price) { SAVE.coins -= s.price; SAVE.own[id] = 1; save(); SFX.win(); toast('🎉 ' + nm(s)); } shop(G.shopBack); break;
      case 'up': var lv = SAVE.own[id], c = 150 * lv; if (lv && lv < 10 && SAVE.coins >= c) { SAVE.coins -= c; SAVE.own[id] = lv + 1; save(); SFX.heal(); } shop(G.shopBack); break;
      case 'buyc': var ch = D.charm(id); if (!SAVE.charms[id] && SAVE.coins >= ch.price) { SAVE.coins -= ch.price; SAVE.charms[id] = 1; if (SAVE.equip.length < 2) SAVE.equip.push(id); save(); SFX.win(); } shop(G.shopBack); break;
      case 'equip': var i = SAVE.equip.indexOf(id); if (i >= 0) SAVE.equip.splice(i, 1); else { if (SAVE.equip.length >= 2) SAVE.equip.shift(); SAVE.equip.push(id); } save(); shop(G.shopBack); break;
      case 'see3d': see3d(id); break;
      case 'close3d': if (prev) { prev.destroy(); prev = null; } $('#modal').hidden = true; break;
      case 'opt':
        var k = b.getAttribute('data-k'), val = b.getAttribute('data-v'); sset(k, val);
        if (k === 'aser_lang') { location.reload(); return; }
        if (k === 'ds_vol_mu') { musicStop(); if (+val > 0 && G.role && !HUD.hidden) musicStart(); }
        if (k === 'ds_gfx_mode' && G.rend && G.role && G.rend.mode !== val) { /* rebuilt when you go back to the game */ }
        applyLayout(); settings(); break;
      case 'tg': sset(b.getAttribute('data-k'), b.getAttribute('data-v')); applyLayout(); settings(); break;
      case 'defaults': ['sb_lay', 'sb_nums', 'sb_cam', 'sb_open', 'sb_ts', 'sb_hc', 'sb_models'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); applyLayout(); toast('↺ ' + TT('رجعت', 'Done')); settings(); break;
      case 'reset': if (confirm(T('resetQ'))) { localStorage.removeItem('sombie_save'); location.reload(); } break;
    }
  });
  function showResultAgain() { if (G.view && G.view.ph === 'end') showResult(Object.assign({}, G.view, { _again: 1 })); else home(); }
  // the result screen adds coins once; coming back from the shop must not add them again
  var _showResult = showResult; showResult = function (v) { if (v._again) { var c = SAVE.coins, w = SAVE.wins, l = SAVE.losses, gm = SAVE.games; _showResult(v); SAVE.coins = c; SAVE.wins = w; SAVE.losses = l; SAVE.games = gm; save(); var cp = document.querySelector('.result .coins.big'); if (cp) cp.remove(); } else _showResult(v); };

  // an online host whose tab is hidden still runs the rules and sends updates (animation frames stop in hidden tabs)
  setInterval(function () {
    if (G.role !== 'host' || !G.room || !G.sim || G.phase !== 'play') return;
    var now = performance.now(), sn;
    if (document.hidden) {
      var dt = Math.min(0.25, (now - (G.hidT || now)) / 1000); G.hidT = now;
      for (var i = 0; i < Math.round(dt * 60); i++) G.sim.step(1 / 60);
      sn = G.sim.snap(); G.netEv = G.netEv.concat(sn.e); sn.e = G.netEv.splice(0); G.room.send('snap', sn);
      return;
    }
    // a slow phone draws 3D at a few frames a second; the players in the room must still get 10 updates a second,
    // so when the drawing loop falls behind, this clock runs the rules and sends the update itself
    if (now - (G.snapT || 0) < 140) return;
    var d2 = Math.min(0.25, (now - G.last) / 1000); G.last = now;
    G.acc = (G.acc || 0) + d2; while (G.acc >= 1 / 60) { G.sim.step(1 / 60); G.acc -= 1 / 60; }
    sn = G.sim.snap(); G.hostEv = (G.hostEv || []).concat(sn.e); G.netEv = G.netEv.concat(sn.e);
    G.snapT = now; sn.e = G.netEv.splice(0); G.room.send('snap', sn);
  }, 50);
  document.addEventListener('visibilitychange', function () { G.hidT = performance.now(); G.last = performance.now(); });
  addEventListener('resize', function () { sizeOV(); if (G.rend) G.rend.resize(); if (demo) demo.resize(); if (how) how.resize(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && G.role === 'host' && !G.room && !HUD.hidden) pause(); });
  addEventListener('storage', function (e) { if ((e.key === 'ds_gfx_mode' || e.key === 'sb_models') && G.rend && G.role && G.rend.mode !== PREF.rmode()) makeRenderer(G.obs); });

  applyLayout();
  (function intro() {
    var seen = false; try { seen = sessionStorage.getItem('sb_intro') === '1'; sessionStorage.setItem('sb_intro', '1'); } catch (e) {}
    if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || g('ds_motion', 'full') === 'less') return;
    var d = document.createElement('div'); d.id = 'intro';
    d.innerHTML = '<div><div class="logo"><span class="blu">SOM</span><span class="red">BIE</span></div><p><span class="blu">' + esc(EN ? 'The blue picks your savior…' : 'الأزرق هيختار منقذك…') + '</span><br><span class="red">' + esc(EN ? '…the red picks your nightmare' : '…والأحمر هيختار كابوسك') + '</span></p></div><div class="crack"></div>';
    document.body.appendChild(d); d.addEventListener('click', function () { d.remove(); }); setTimeout(function () { d.remove(); }, 2700);
    setTimeout(function () { tone(110, 0.6, 'sawtooth', 0.12, 0.5); noise(0.4, 0.15, 300); }, 850);
  })();
  // the site's service worker answers from the saved files when there is no internet (also when SOMBIE is opened first)
  if ('serviceWorker' in navigator && !NET.local && /^https?:$/.test(location.protocol)) try { navigator.serviceWorker.register('../../sw.js', { scope: '../../', updateViaCache: 'none' }).catch(function () {}); } catch (e) {}
  setTimeout(savePack, 1500);
  addEventListener('online', function () { savePack(); }); addEventListener('offline', offBadge);
  var hm = /#room=([A-Z]{4})/i.exec(location.hash);
  if (hm) joinRoom(hm[1]); else home();
  window.SOMBIE = { G: G, SAVE: SAVE, NET: NET, ME: ME, start: hostStart, join: joinRoom, KEYS: KEYS, BTN: BTN };
})();
