/* DINOSPEAR REMOTE V01 — games made for TWO players on ONE device, played from TWO phones.
   The host keeps the game on his screen and plays player 1 with his normal controls.
   The friend's phone shows the host's game (live picture of the game canvas) and sends its keys/touch pad as PLAYER 2.
   It works through a normal room: online (🌐 room code) or next to each other with no internet (📶 pairing code),
   both come from DSNet.lobby. The picture and the keys travel straight between the two phones (WebRTC).
   Works with every game that reads keyboard events (versus, versus2, versus3d, dash...): the friend's keys arrive as normal
   keydown/keyup events with the player-2 keys (arrows + Enter, Numpad0 / Period / Slash).
   Honest limits: only canvas games can be shown (the game must draw on a <canvas>); the picture is the biggest canvas (3D games with a
   second canvas for the HUD show the 3D part only); online across the internet uses a public STUN server and may fail on strict mobile
   networks; Bluetooth is not available to web pages, so "nearby" means the same Wi-Fi / hotspot.
   Use:  <script src="../assets/js/ds_remote.js" defer></script>   (adds the 📲 button)   or   DSRemote.start() */
(function () {
  if (window.DSRemote) return;
  var me = document.currentScript, ROOT = '../';
  try { if (me && me.src) ROOT = me.src.replace(/assets\/js\/ds_remote\.js.*$/, ''); } catch (e) {}
  var en = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var T = function (a, b) { return en() ? a : b; };
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  if (/[#&]lo=/.test(location.hash || '')) window.__dsRemoteLo = 1;   // opened from a pairing QR: this script handles it, not the race button
  var PAD = [['◀', 'ArrowLeft'], ['▶', 'ArrowRight'], ['▲', 'ArrowUp'], ['▼', 'ArrowDown'], ['A', 'Enter'], ['B', 'Numpad0']];
  var OK = /^(Arrow(Left|Right|Up|Down)|Enter|NumpadEnter|Numpad[0-9]|Period|Slash|Space|ShiftRight|Comma|Quote|Semicolon)$/;

  function pickCanvas() { var best = null, ba = 0; [].forEach.call(document.querySelectorAll('canvas'), function (c) { var a = c.width * c.height; if (a > ba && c.getBoundingClientRect().width > 50) { ba = a; best = c; } }); return best; }
  function fakeKey(code, down) { try { var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code, bubbles: true, cancelable: true }); window.dispatchEvent(ev); } catch (e) {} }

  // one RTCPeerConnection per room; signaling goes through room.send('rtc', ...)
  function link(room, onReady) {
    var local = !!room.local, pc = new RTCPeerConnection({ iceServers: local ? [] : [{ urls: 'stun:stun.l.google.com:19302' }] });
    var host = room.isHost, dc = null, queue = [], haveRemote = false, st = { pc: pc, dc: null, close: function () { try { pc.close(); } catch (e) {} } };
    function sig(o) { room.send('rtc', o); }
    pc.onicecandidate = function (e) { if (e.candidate) sig({ c: e.candidate.toJSON() }); };
    function flush() { queue.splice(0).forEach(function (c) { pc.addIceCandidate(c).catch(function () {}); }); }
    room.on('rtc', function (m, from) {
      if (from === room.me) return;
      if (m.hello && host) { startOffer(); return; }
      if (m.s) {
        pc.setRemoteDescription(m.s).then(function () { haveRemote = true; flush(); if (m.s.type === 'offer') return pc.createAnswer().then(function (a) { return pc.setLocalDescription(a); }).then(function () { sig({ s: pc.localDescription }); }); }).catch(function (e) { console.error(e); });
      } else if (m.c) { if (haveRemote) pc.addIceCandidate(m.c).catch(function () {}); else queue.push(m.c); }
    });
    function startOffer() { pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { sig({ s: pc.localDescription }); }); }
    st.hostSetup = function (stream) {
      dc = pc.createDataChannel('k'); st.dc = dc; onReady && (dc.onopen = function () { onReady(st); });
      stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
      dc.onmessage = function (e) { try { var m = JSON.parse(e.data); if (OK.test(m.c)) fakeKey(m.c, !!m.d); } catch (x) {} };
    };
    st.guestSetup = function (onTrack) {
      pc.ondatachannel = function (e) { dc = e.channel; st.dc = dc; };
      pc.ontrack = function (e) { onTrack(e.streams[0] || new MediaStream([e.track])); };
      sig({ hello: 1 }); var again = setInterval(function () { if (pc.connectionState === 'connected' || pc.connectionState === 'closed') clearInterval(again); else sig({ hello: 1 }); }, 2500);
    };
    st.sendKey = function (code, down) { try { if (dc && dc.readyState === 'open') dc.send(JSON.stringify({ c: code, d: down ? 1 : 0 })); } catch (e) {} };
    return st;
  }

  function overlay() {
    var box = document.createElement('div'); box.id = 'dsRemoteBox'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483200;background:#000;display:flex;align-items:center;justify-content:center;touch-action:none';
    var v = document.createElement('video'); v.autoplay = true; v.muted = true; v.setAttribute('playsinline', ''); v.style.cssText = 'width:100%;height:100%;object-fit:contain';
    var note = document.createElement('div'); note.style.cssText = 'position:absolute;top:40%;left:0;right:0;text-align:center;color:#fff;font:800 18px system-ui;padding:20px'; note.textContent = T('Waiting for the game picture…', 'مستني صورة اللعبة…');
    box.appendChild(v); box.appendChild(note); document.body.appendChild(box);
    return { box: box, v: v, note: note };
  }

  function attach(room) {
    var cleanup = [];
    if (room.isHost) {
      var cv = pickCanvas();
      if (!cv || !cv.captureStream) { if (window.DSNet) DSNet.toast(T('This game cannot be shown on the other phone (no canvas).', 'اللعبة دي مينفعش تتعرض على التليفون التاني (مفيهاش كانفاس).')); return null; }
      var stream = cv.captureStream(30), L = link(room, function () { if (window.DSNet) DSNet.toast(T('Your friend is player 2 🎮', 'صاحبك اللاعب 2 🎮'), 2500); });
      L.hostSetup(stream);
      room.on('left', function () { if (window.DSNet) DSNet.toast(T('Your friend left', 'صاحبك خرج')); });
      return L;
    }
    var o = overlay(), L2 = link(room), down = {};
    function key(code, d) { if (!!down[code] === d) return; down[code] = d; L2.sendKey(code, d); }
    L2.guestSetup(function (s) { o.v.srcObject = s; o.note.remove(); o.v.play().catch(function () {}); });
    // keyboard (a friend on a laptop)
    function kd(e) { if (OK.test(e.code)) { key(e.code, true); e.preventDefault(); } } function ku(e) { if (OK.test(e.code)) { key(e.code, false); e.preventDefault(); } }
    addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
    // touch pad (a friend on a phone)
    var pad = document.createElement('div'); pad.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(10px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;padding:0 12px;pointer-events:none;direction:ltr';
    var dp = document.createElement('div'), ac = document.createElement('div'); dp.style.cssText = ac.style.cssText = 'display:grid;gap:8px;pointer-events:auto';
    dp.style.gridTemplateColumns = 'repeat(3,58px)'; ac.style.gridTemplateColumns = 'repeat(2,64px)'; ac.style.alignContent = 'end';
    function btn(lab, code) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.style.cssText = 'height:58px;border-radius:16px;border:2px solid rgba(255,255,255,.5);background:rgba(15,23,42,.55);color:#fff;font:900 22px system-ui;touch-action:none;user-select:none';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); key(code, true); b.style.background = 'rgba(34,197,94,.7)'; });
      var up = function () { key(code, false); b.style.background = 'rgba(15,23,42,.55)'; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
      return b;
    }
    var sp = function () { var d = document.createElement('div'); return d; };
    dp.appendChild(sp()); dp.appendChild(btn('▲', 'ArrowUp')); dp.appendChild(sp()); dp.appendChild(btn('◀', 'ArrowLeft')); dp.appendChild(btn('▼', 'ArrowDown')); dp.appendChild(btn('▶', 'ArrowRight'));
    ac.appendChild(btn('B', 'Numpad0')); ac.appendChild(btn('A', 'Enter'));
    pad.appendChild(dp); pad.appendChild(ac); o.box.appendChild(pad);
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.style.cssText = 'position:absolute;top:calc(8px + env(safe-area-inset-top));right:10px;width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.5);color:#fff;font:900 18px system-ui';
    x.onclick = function () { removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); L2.close(); try { room.leave(); } catch (e) {} o.box.remove(); }; o.box.appendChild(x);
    return L2;
  }

  // the 📲 button → DSNet.lobby (online code, or nearby with no internet) → attach
  function start() {
    function go() {
      DSNet.lobby({ game: 'remote-' + (location.pathname.split('/').pop() || 'g').replace(/\W+/g, ''), title: T('Player 2 from another phone', 'اللاعب التاني من تليفون تاني'), max: 2, onJoin: function (room) {
        if (room.isHost) {
          var w = DSNet.waiting(room, { title: T('Player 2 from another phone', 'اللاعب التاني من تليفون تاني'), startText: T('▶ Show the game on my friend’s phone', '▶ اعرض اللعبة على تليفون صاحبي'), onStart: function () { w.close(); attach(room); DSNet.toast(T('Choose “2 players” in the game menu', 'اختار «لاعبين 2» من قايمة اللعبة'), 4000); }, onLeave: function () {} });
        } else attach(room);
      } });
    }
    if (window.DSNet) go(); else load(ROOT + 'assets/js/ds_net.js?v=V09').then(go).catch(function () { alert(T('Could not load', 'معرفتش أحمّل')); });
  }
  function button() {
    if (document.getElementById('dsRemoteBtn') || /[?&]embed=1/.test(location.search)) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'dsRemoteBtn'; b.textContent = '📲 ' + T('Friend on another phone', 'صاحبي على تليفونه');
    b.style.cssText = 'position:fixed;z-index:2147482000;left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));border:1px solid rgba(255,255,255,.35);border-radius:999px;min-height:40px;min-width:40px;padding:8px 14px;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;font:800 13px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3);opacity:.92;transition:opacity .2s';
    b.onclick = start; document.body.appendChild(b);
    var full = b.textContent; b.title = full.slice(3); b.setAttribute('aria-label', full.slice(3));
    var mini = function () { b.textContent = '📲'; b.style.padding = '8px'; b.style.opacity = '.75'; }, big = function () { b.textContent = full; b.style.padding = '8px 14px'; b.style.opacity = '.92'; };
    setTimeout(mini, 6000); b.addEventListener('mouseenter', big); b.addEventListener('focus', big); b.addEventListener('mouseleave', mini); b.addEventListener('blur', mini);
    if (/[#&]lo=/.test(location.hash || '')) setTimeout(start, 700);   // opened from a pairing QR
  }
  window.DSRemote = { ver: 'V02', start: start, attach: attach, button: button };
  if (document.currentScript && !/[?&]nobtn=1/.test(document.currentScript.src)) { if (document.body) button(); else document.addEventListener('DOMContentLoaded', button); }
})();
