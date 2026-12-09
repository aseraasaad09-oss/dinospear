/* DINOSPEAR LOCAL V02 — play with a friend who sits next to you, with NO internet. V02: pairCode() = direct link after 📡 nearest device, signal meter (📶 bars + ms), data that fits the signal (busy link → only the newest message of each kind waits).
   Two phones on the same Wi-Fi or hotspot (the hotspot does not need internet) talk straight to each other
   (WebRTC data channel, no server). The "pairing code" travels by camera: one phone shows a QR, the other scans it.
   Fallbacks: the phone's normal camera app (the QR is a link to local.html) or copy/paste of the code.
   It gives the same room object as DSNet (code, me, isHost, people, send, on, onPeople, leave), so every game that
   already supports DSNet rooms works with it with no change.
   API:  DSLocal.open({ game, title, max, onJoin(room), onClose })   -> pairing panel
         DSLocal.hashOffer()                                         -> offer from #lo=... if the page was opened from a QR
         DSLocal.QR.make(text) / DSLocal.QR.draw(canvas, text, px)   -> the QR encoder (byte mode, level L, versions 1-16)
   Honest limits: needs both phones on one network (Wi-Fi/hotspot). Bluetooth is not available to web pages.
   Phones that hide their address behind an mDNS name (".local") need mDNS to work on that network (normal Wi-Fi does). */
(function () {
  if (window.DSLocal) return;
  var me = document.currentScript, ROOT = '../';
  try { if (me && me.src) ROOT = me.src.replace(/assets\/js\/ds_local\.js.*$/, ''); } catch (e) {}
  var en = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var T = function (a, b) { return en() ? a : b; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ================= QR encoder (byte mode, error level L, versions 1..16) ================= */
  var QR = (function () {
    // [ecPerBlock, blocksG1, dataG1, blocksG2, dataG2] for level L
    var TAB = [null, [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0], [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69], [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88], [24, 5, 98, 1, 99]];
    var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74]];
    function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
    function gen(deg) { var r = []; for (var i = 0; i < deg; i++) r.push(0); r[deg - 1] = 1; var root = 1; for (i = 0; i < deg; i++) { for (var j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
    function rem(data, g) { var r = g.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); g.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
    function bit(x, i) { return ((x >>> i) & 1) !== 0; }
    function capacity(v) { var t = TAB[v]; return t[1] * t[2] + t[3] * t[4]; }
    function codewords(bytes) {
      var v, len = bytes.length;
      for (v = 1; v <= 16; v++) { var cc = v < 10 ? 8 : 16; if (4 + cc + 8 * len <= capacity(v) * 8) break; }
      if (v > 16) throw new Error('too long');
      var cc2 = v < 10 ? 8 : 16, bits = [];
      function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
      put(4, 4); put(len, cc2); bytes.forEach(function (b) { put(b, 8); });
      var cap = capacity(v) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
      for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
      var data = []; for (var i = 0; i < bits.length; i += 8) { var x = 0; for (var k = 0; k < 8; k++) x = (x << 1) | bits[i + k]; data.push(x); }
      var t = TAB[v], blocks = [], p = 0, g = gen(t[0]);
      for (i = 0; i < t[1] + t[3]; i++) { var n = i < t[1] ? t[2] : t[4], d = data.slice(p, p + n); p += n; blocks.push({ d: d, e: rem(d, g) }); }
      var out = [], maxD = Math.max(t[2], t[4]);
      for (i = 0; i < maxD; i++) blocks.forEach(function (b) { if (i < b.d.length) out.push(b.d[i]); });
      for (i = 0; i < t[0]; i++) blocks.forEach(function (b) { out.push(b.e[i]); });
      return { v: v, cw: out, blocks: blocks, gen: g };
    }
    function make(text) {
      var bytes = []; var u = unescape(encodeURIComponent(String(text))); for (var i = 0; i < u.length; i++) bytes.push(u.charCodeAt(i));
      var c = codewords(bytes), v = c.v, size = 17 + 4 * v, m = [], fn = [];
      for (var y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
      function setFn(x, y, d) { if (x < 0 || y < 0 || x >= size || y >= size) return; m[y][x] = d; fn[y][x] = true; }
      function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var dist = Math.max(Math.abs(dx), Math.abs(dy)); setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4); } }
      function align(cx, cy) { for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
      for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      var ap = ALIGN[v], na = ap.length;
      for (i = 0; i < na; i++) for (var j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue; align(ap[i], ap[j]); }
      function format(mask) {
        var data = (1 << 3) | mask, r = data; for (var k = 0; k < 10; k++) r = (r << 1) ^ ((r >>> 9) * 0x537);
        var bits = ((data << 10) | r) ^ 0x5412;
        for (k = 0; k <= 5; k++) setFn(8, k, bit(bits, k));
        setFn(8, 7, bit(bits, 6)); setFn(8, 8, bit(bits, 7)); setFn(7, 8, bit(bits, 8));
        for (k = 9; k < 15; k++) setFn(14 - k, 8, bit(bits, k));
        for (k = 0; k < 8; k++) setFn(size - 1 - k, 8, bit(bits, k));
        for (k = 8; k < 15; k++) setFn(8, size - 15 + k, bit(bits, k));
        setFn(8, size - 8, true);
      }
      format(0);
      if (v >= 7) { var r2 = v; for (i = 0; i < 12; i++) r2 = (r2 << 1) ^ ((r2 >>> 11) * 0x1F25); var vb = (v << 12) | r2; for (i = 0; i < 18; i++) { var bb = bit(vb, i), a = size - 11 + i % 3, b2 = Math.floor(i / 3); setFn(a, b2, bb); setFn(b2, a, bb); } }
      // data placement
      var idx = 0, total = c.cw.length * 8;
      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
          var x = right - j, up = ((right + 1) & 2) === 0, yy = up ? size - 1 - vert : vert;
          if (!fn[yy][x] && idx < total) { m[yy][x] = bit(c.cw[idx >>> 3], 7 - (idx & 7)); idx++; }
        }
      }
      function mask(k) {
        for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
          if (fn[y][x]) continue; var inv;
          switch (k) { case 0: inv = (x + y) % 2 === 0; break; case 1: inv = y % 2 === 0; break; case 2: inv = x % 3 === 0; break; case 3: inv = (x + y) % 3 === 0; break;
            case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break; case 5: inv = x * y % 2 + x * y % 3 === 0; break; case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break; default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0; }
          if (inv) m[y][x] = !m[y][x];
        }
      }
      function penalty() {
        var s = 0, dark = 0, y, x, k;
        for (y = 0; y < size; y++) { var rs = '', cs = ''; for (x = 0; x < size; x++) { rs += m[y][x] ? '1' : '0'; cs += m[x][y] ? '1' : '0'; if (m[y][x]) dark++; }
          [rs, cs].forEach(function (str) { var run = 1; for (var q = 1; q <= str.length; q++) { if (q < str.length && str[q] === str[q - 1]) run++; else { if (run >= 5) s += 3 + (run - 5); run = 1; } }
            s += 40 * ((str.match(/10111010000/g) || []).length + (str.match(/00001011101/g) || []).length); }); }
        for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c0 = m[y][x]; if (c0 === m[y][x + 1] && c0 === m[y + 1][x] && c0 === m[y + 1][x + 1]) s += 3; }
        k = Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1; s += Math.max(0, k) * 10;
        return s;
      }
      var best = 0, bp = 1e9;
      for (var mk = 0; mk < 8; mk++) { mask(mk); format(mk); var pn = penalty(); if (pn < bp) { bp = pn; best = mk; } mask(mk); }
      mask(best); format(best);
      return { size: size, version: v, mask: best, modules: m };
    }
    function draw(canvas, text, px) {
      var q = make(text), s = q.size, z = px || 4, quiet = 4, W = (s + quiet * 2) * z;
      canvas.width = canvas.height = W; var g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); g.fillStyle = '#000';
      for (var y = 0; y < s; y++) for (var x = 0; x < s; x++) if (q.modules[y][x]) g.fillRect((x + quiet) * z, (y + quiet) * z, z, z);
      return q;
    }
    // self test used by the page tests: Reed-Solomon blocks must divide cleanly, format bits must match known values
    function selfTest() {
      var c = codewords([72, 101, 108, 108, 111]), ok = true;
      c.blocks.forEach(function (b) { var r = rem(b.d.concat(b.e), c.gen); if (r.some(function (x) { return x !== 0; })) ok = false; });
      var data = 1 << 3, r2 = data; for (var k = 0; k < 10; k++) r2 = (r2 << 1) ^ ((r2 >>> 9) * 0x537);
      var fmt0 = (((1 << 3) << 10) | (function () { var d = 1 << 3, r = d; for (var k = 0; k < 10; k++) r = (r << 1) ^ ((r >>> 9) * 0x537); return r; })()) ^ 0x5412;
      return { rs: ok, format_L_mask0: fmt0 === 0x77C4, version: c.v };
    }
    return { make: make, draw: draw, selfTest: selfTest };
  })();

  /* ================= pairing code <-> SDP ================= */
  function b64u(hex) { var b = hex.split(':').map(function (h) { return String.fromCharCode(parseInt(h, 16)); }).join(''); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return atob(s).split('').map(function (c) { return ('0' + c.charCodeAt(0).toString(16)).slice(-2).toUpperCase(); }).join(':'); }
  function pack(sdp) {
    var uf = /a=ice-ufrag:(\S+)/.exec(sdp), pw = /a=ice-pwd:(\S+)/.exec(sdp), fp = /a=fingerprint:sha-256 (\S+)/.exec(sdp);
    if (!uf || !pw || !fp) throw new Error('bad sdp');
    var c = [];
    sdp.split(/\r?\n/).forEach(function (l) { var m = /^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/.exec(l); if (m && m[1].indexOf(':') < 0) { var s = m[1] + '/' + m[2]; if (c.indexOf(s) < 0) c.push(s); } });
    if (!c.length) throw new Error('no candidate');
    return '1~' + uf[1] + '~' + pw[1] + '~' + b64u(fp[1]) + '~' + c.slice(0, 3).join(',');
  }
  function unpack(p, role) {
    var a = String(p).trim().split('~'); if (a[0] !== '1' || a.length < 5) throw new Error('bad code');
    var L = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
      'a=ice-ufrag:' + a[1], 'a=ice-pwd:' + a[2], 'a=fingerprint:sha-256 ' + unb64u(a[3]), 'a=setup:' + (role === 'offer' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144'];
    a[4].split(',').forEach(function (s, i) { var q = s.split('/'); L.push('a=candidate:' + (i + 1) + ' 1 udp ' + (2113937151 - i) + ' ' + q[0] + ' ' + q[1] + ' typ host'); });
    L.push('a=end-of-candidates'); return L.join('\r\n') + '\r\n';
  }
  function waitIce(pc) { return new Promise(function (ok) { if (pc.iceGatheringState === 'complete') return ok(); var t = setTimeout(done, 3000); function done() { clearTimeout(t); pc.removeEventListener('icegatheringstatechange', ch); ok(); } function ch() { if (pc.iceGatheringState === 'complete') done(); } pc.addEventListener('icegatheringstatechange', ch); }); }
  function pcNew() { return new RTCPeerConnection({ iceServers: [] }); }
  function payloadFromInput(s) { s = String(s || '').trim(); var m = /[#&](?:o|a)=([^&\s]+)/.exec(s); if (m) return decodeURIComponent(m[1]); return s; }
  function urlFor(kind, payload, game) { return ROOT + 'local.html#' + kind + '=' + encodeURIComponent(payload) + (game ? '&g=' + encodeURIComponent(game) : ''); }

  /* ================= the room (star: host in the middle) ================= */
  var COLS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
  function makeRoom(game, cfg, isHost) {
    var N = window.DSNet || {}, myId = N.id || Math.random().toString(36).slice(2, 10), myName = (N.name && N.name()) || 'Player';
    var hs = {}, ph = [], links = {}, order = [{ id: myId, n: myName }], hostLink = null, at = Date.now();
    var room = { code: '📶', game: game, me: myId, name: myName, isHost: !!isHost, people: [], cfg: cfg || {}, local: true,
      send: function (ev, d) { var m = JSON.stringify({ t: 'm', e: ev, d: d, f: myId }); if (room.isHost) each(function (l) { tx(l, m, ev); }); else tx(hostLink, m, ev); },
      on: function (ev, fn) { (hs[ev] = hs[ev] || []).push(fn); return room; },
      onPeople: function (fn) { ph.push(fn); fn(room.people); return room; },
      track: function () {}, leave: function () { room.left = true; clearInterval(pingT); badge(null); each(function (l) { try { l.pc.close(); } catch (e) {} }); if (hostLink) try { hostLink.pc.close(); } catch (e) {} if (N.room === room) N.room = null; } };
    // V02 data that fits the signal: when the link is busy (a weak signal or far away) game messages are not piled up —
    // only the newest one of each kind waits and goes out as soon as the link has room again. Control messages always go.
    var HI = 256 * 1024, LO = 64 * 1024;
    function tx(l, s, ev) {
      try {
        if (!l || !l.dc || l.dc.readyState !== 'open') return; var dc = l.dc;
        if (ev && dc.bufferedAmount > HI) {
          l.q = l.q || {}; l.q[ev] = s; l.drop = (l.drop || 0) + 1;
          if (!l.qw) { l.qw = 1; dc.bufferedAmountLowThreshold = LO; dc.onbufferedamountlow = function () { var q = l.q || {}; l.q = {}; l.qw = 0; Object.keys(q).forEach(function (k) { try { dc.send(q[k]); } catch (e) {} }); }; }
          return;
        }
        dc.send(s);
      } catch (e) {}
    }
    // signal meter: a ping every 2 s → round trip time → 1–4 bars and a suggested send interval for games (room.quality().every)
    var pingT = setInterval(function () { var m = JSON.stringify({ t: 'pi', ts: performance.now() }); if (room.isHost) each(function (l) { tx(l, m); }); else tx(hostLink, m); }, 2000);
    function allLinks() { var a = []; each(function (l) { a.push(l); }); if (hostLink) a.push(hostLink); return a; }
    room.quality = function () {
      var r = 0, n = 0, d = 0; allLinks().forEach(function (l) { if (l.rtt != null) { r = Math.max(r, l.rtt); n++; } d += l.drop || 0; });
      var bars = !n ? 0 : r < 25 ? 4 : r < 60 ? 3 : r < 150 ? 2 : 1;
      return { rtt: n ? Math.round(r) : null, bars: bars, every: [100, 100, 66, 40, 33][bars], dropped: d };
    };
    function each(fn) { Object.keys(links).forEach(function (k) { fn(links[k], k); }); }
    function fire(e, d, f) { (hs[e] || []).forEach(function (fn) { try { fn(d, f); } catch (x) { console.error(x); } }); }
    function setPeople(list) { room.people = list.map(function (p, i) { return { id: p.id, n: p.n, at: at + i, col: COLS[i % COLS.length] }; }); ph.forEach(function (fn) { try { fn(room.people); } catch (e) { console.error(e); } }); }
    function pushPeople() { setPeople(order); var m = JSON.stringify({ t: 'p', l: order }); each(function (l) { tx(l, m); }); }
    function onMsg(l, raw) {
      var m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m.t === 'pi') { tx(l, JSON.stringify({ t: 'po', ts: m.ts })); return; }
      if (m.t === 'po') { var r = performance.now() - m.ts; l.rtt = l.rtt == null ? r : l.rtt * 0.7 + r * 0.3; badge(room); return; }
      if (m.t === 'hi' && room.isHost) { l.id = m.id; order = order.filter(function (p) { return p.id !== m.id; }); order.push({ id: m.id, n: String(m.n || '?').slice(0, 14) }); pushPeople(); }
      else if (m.t === 'p' && !room.isHost) setPeople(m.l || []);
      else if (m.t === 'm') { fire(m.e, m.d, m.f); if (room.isHost) { var s = JSON.stringify(m); each(function (o) { if (o !== l) tx(o, s, m.e); }); } }
    }
    function wire(l) {
      l.dc.onmessage = function (e) { onMsg(l, e.data); };
      l.dc.onclose = function () { if (room.left) return; if (room.isHost) { var k = Object.keys(links).filter(function (x) { return links[x] === l; })[0]; if (k) delete links[k]; order = order.filter(function (p) { return p.id !== l.id; }); pushPeople(); fire('left', { id: l.id }, l.id); } else { setPeople([]); fire('lost', {}, ''); if (N.toast) N.toast(T('Connection to the host was lost', 'الاتصال بصاحب الأوضة انقطع')); } };
    }
    room.addLink = function (l) { l.k = Math.random().toString(36).slice(2); links[l.k] = l; wire(l); };       // host side: a friend connected
    room.setHostLink = function (l) { hostLink = l; wire(l); tx(l, JSON.stringify({ t: 'hi', id: myId, n: myName })); };   // guest side
    room.refreshHost = pushPeople; setPeople(order);
    return room;
  }

  /* ================= V02 signal badge: 📶 bars + ms in a corner while a direct link is live ================= */
  var bEl = null;
  function badge(room) {
    if (!room) { if (bEl) { bEl.remove(); bEl = null; } return; }
    if (room.left) return;
    if (!bEl) {
      bEl = document.createElement('div'); bEl.id = 'dslBadge'; bEl.title = T('Direct link signal — tap to hide', 'قوة الشبكة المباشرة — دوس تخبيها');
      bEl.style.cssText = 'position:fixed;z-index:2147482500;bottom:calc(8px + env(safe-area-inset-bottom));left:calc(8px + env(safe-area-inset-left));background:rgba(15,23,42,.82);color:#fff;border-radius:999px;padding:4px 10px;font:800 12px system-ui,sans-serif;cursor:pointer;direction:ltr';
      bEl.onclick = function () { bEl.style.display = 'none'; };
      document.body.appendChild(bEl);
    }
    var q = room.quality(), bars = '▮▮▮▮'.slice(0, q.bars) + '▯▯▯▯'.slice(0, 4 - q.bars);
    bEl.style.color = q.bars >= 3 ? '#4ade80' : q.bars === 2 ? '#facc15' : '#f87171';
    bEl.textContent = '📶 ' + bars + (q.rtt != null ? ' ' + q.rtt + 'ms' : '');
  }

  /* ================= V02 pair by code: two phones that agreed on a 4-letter code (📡 nearest device) link DIRECTLY =================
     The internet is used only for the few hello messages; on the same Wi-Fi / hotspot the game data then never leaves the room.
     If no direct link is made in 15 s, fallback() runs (ds_net.js then uses a normal online room). */
  function pairCode(code, o, fallback) {
    var N = window.DSNet;
    if (!N || !N.client || !window.RTCPeerConnection) { if (fallback) fallback(); return; }
    var wait = N.modal('<h3>📡 ' + esc(T('Linking the two phones…', 'بوصّل التليفونين ببعض…')) + '</h3><small>' + esc(T('Direct link, phone to phone. On the same Wi-Fi the game data stays between you.', 'وصلة مباشرة من تليفون لتليفون. على نفس الواي فاي بيانات اللعب بتفضل بينكم.')) + '</small><div class="dsn-r"><button class="dsn-b gray" id="dpX" type="button">' + esc(T('Cancel', 'إلغاء')) + '</button></div>');
    var done = false, ch = null, pc = null, link = null, host = null, sdpQ = [], iceQ = [], at = Date.now();
    function end(ok) { if (done) return; done = true; clearTimeout(tm); wait.remove(); setTimeout(function () { try { ch && ch.unsubscribe(); } catch (e) {} }, ok ? 3000 : 0); if (!ok) { try { pc && pc.close(); } catch (e) {} } }
    var tm = setTimeout(function () { end(false); if (fallback) fallback(); }, 15000);
    wait.querySelector('#dpX').onclick = function () { end(false); if (o.onClose) o.onClose(); };
    function send(ev, d) { d.f = N.id; try { ch.send({ type: 'broadcast', event: ev, payload: d }); } catch (e) {} }
    function ready() {
      if (done) return; end(true);
      var room = makeRoom(o.game, { max: 2, title: o.title || '' }, host); N.room = room;
      if (host) { room.addLink(link); room.refreshHost(); } else room.setHostLink(link);
      if (N.toast) N.toast('📶 ' + T('Linked directly!', 'اتوصلتوا مباشر!'));
      setTimeout(function () { o.onJoin(room); }, host ? 300 : 500);
    }
    function onSdp(m) {
      pc.setRemoteDescription(m.d).then(function () {
        iceQ.splice(0).forEach(function (c) { pc.addIceCandidate(c).catch(function () {}); });
        if (m.d.type === 'offer') return pc.createAnswer().then(function (a) { return pc.setLocalDescription(a); }).then(function () { send('sdp', { d: pc.localDescription.toJSON() }); });
      }).catch(function () {});
    }
    function start() {
      pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); link = { pc: pc, dc: null };
      pc.onicecandidate = function (e) { if (e.candidate) send('ice', { c: e.candidate.toJSON() }); };
      if (host) {
        link.dc = pc.createDataChannel('d'); link.dc.onopen = ready;
        pc.createOffer().then(function (d) { return pc.setLocalDescription(d); }).then(function () { send('sdp', { d: pc.localDescription.toJSON() }); });
      } else { pc.ondatachannel = function (e) { link.dc = e.channel; e.channel.onopen = ready; }; sdpQ.splice(0).forEach(onSdp); }
    }
    N.client().then(function (c) {
      ch = c.channel('dsl-pair-' + code, { config: { presence: { key: N.id }, broadcast: { self: false } } });
      ch.on('presence', { event: 'sync' }, function () {
        if (pc || done) return;
        var st = ch.presenceState(), ids = Object.keys(st).map(function (k) { return { id: k, at: (st[k][0] || {}).at || 0 }; }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
        if (ids.length < 2) return;
        host = ids[0].id === N.id; start();
      });
      ch.on('broadcast', { event: 'sdp' }, function (e) { var m = e.payload || {}; if (m.f === N.id) return; if (!pc) sdpQ.push(m); else onSdp(m); });
      ch.on('broadcast', { event: 'ice' }, function (e) { var m = e.payload || {}; if (m.f === N.id) return; if (!pc || !pc.remoteDescription) iceQ.push(m.c); else pc.addIceCandidate(m.c).catch(function () {}); });
      ch.subscribe(function (s) { if (s === 'SUBSCRIBED') ch.track({ at: at }); });
    }).catch(function () { end(false); if (fallback) fallback(); });
  }

  /* ================= camera scanner ================= */
  function scan(done, onFail) {
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { onFail(T('This browser has no built-in scanner. Use your phone camera app to scan the QR, or paste the code.', 'المتصفح ده مفيهوش سكانر. استخدم كاميرا الموبايل العادية وامسح الكود، أو الصق الكود.')); return null; }
    var box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px';
    var v = document.createElement('video'); v.setAttribute('playsinline', ''); v.muted = true; v.style.cssText = 'max-width:96vw;max-height:70vh;border-radius:16px';
    var x = document.createElement('button'); x.type = 'button'; x.textContent = T('Close', 'اقفل'); x.className = 'dsn-b gray'; box.appendChild(v); box.appendChild(x); document.body.appendChild(box);
    var stream = null, stop = false, det = new BarcodeDetector({ formats: ['qr_code'] });
    function end() { stop = true; try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} box.remove(); }
    x.onclick = end;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) { stream = s; v.srcObject = s; return v.play(); }).then(function () {
      (function loop() { if (stop) return; det.detect(v).then(function (r) { if (r && r[0] && r[0].rawValue) { var val = r[0].rawValue; end(); done(val); } else setTimeout(loop, 160); }).catch(function () { setTimeout(loop, 250); }); })();
    }).catch(function () { end(); onFail(T('Camera is blocked. Allow the camera, or paste the code.', 'الكاميرا مقفولة. اسمح بالكاميرا أو الصق الكود.')); });
    return end;
  }

  /* ================= the panel ================= */
  function hashOffer() { var m = /[#&]lo=([^&]+)/.exec(location.hash || ''); return m ? decodeURIComponent(m[1]) : null; }

  function open(o) {
    var N = window.DSNet; if (!N || !window.RTCPeerConnection) { alert(T('This browser cannot do direct play.', 'المتصفح ده مينفعش للعب المباشر.')); return; }
    var game = o.game, max = Math.max(2, o.max || 2), room = null, pending = null, bc = null;
    var bg = N.modal('<h3>📶 ' + esc(T('Play next to your friend — no internet', 'العب جنب صاحبك — من غير نت')) + (o.title ? ' · ' + esc(o.title) : '') + '</h3><div id="dlBody"></div>');
    var $ = function (id) { return bg.querySelector('#' + id); }, body = $('dlBody');
    try { bc = new BroadcastChannel('ds_local'); } catch (e) {}
    function close() { try { bc && bc.close(); } catch (e) {} bg.remove(); if (o.onClose) o.onClose(); }
    function status(s) { var e = $('dlMsg'); if (e) e.textContent = s || ''; }
    function qrBlock(text, label) {
      return '<small>' + esc(label) + '</small><div style="text-align:center;margin:8px 0"><canvas id="dlQR" style="width:min(300px,86vw,62vh);height:auto;image-rendering:pixelated;border:3px solid #0b0b12;border-radius:10px"></canvas></div>' +
        '<div class="dsn-r"><button class="dsn-b gray" id="dlCopy" type="button">📋 ' + esc(T('Copy code', 'انسخ الكود')) + '</button></div>';
    }
    function drawQR(text) { var c = $('dlQR'); if (!c) return; try { var q = QR.draw(c, text, 5); } catch (e) { c.replaceWith(document.createTextNode(T('Code too long for a QR — use copy/paste.', 'الكود طويل على الـQR — استخدم النسخ واللصق.'))); } var b = $('dlCopy'); if (b) b.onclick = function () { try { navigator.clipboard.writeText(text); } catch (e) {} b.textContent = '✅ ' + T('Copied', 'اتنسخ'); }; }
    function input(label, onGo) {
      return '<small>' + esc(label) + '</small><div class="dsn-r"><button class="dsn-b sec" id="dlScan" type="button">📷 ' + esc(T('Scan', 'امسح')) + '</button></div>' +
        '<div class="dsn-r"><input class="dsn-i" id="dlPaste" placeholder="' + esc(T('…or paste the code here', '…أو الصق الكود هنا')) + '"><button class="dsn-b" id="dlGo" type="button">' + esc(T('Connect', 'وصّل')) + '</button></div>';
    }
    function bindInput(onCode) {
      var go = function (v) { var p = payloadFromInput(v); if (!p) return; onCode(p); };
      $('dlScan').onclick = function () { scan(go, status); };
      $('dlGo').onclick = function () { go($('dlPaste').value); };
      $('dlPaste').onkeydown = function (e) { if (e.key === 'Enter') go($('dlPaste').value); };
    }
    function home() {
      body.innerHTML = '<small>' + esc(T('Both phones on the same Wi-Fi or hotspot (the hotspot does not need internet). The code goes by camera.', 'التليفونين على نفس الواي فاي أو الهوتسبوت (الهوتسبوت مش لازم يكون عليه نت). والكود بيتنقل بالكاميرا.')) + '</small>' +
        '<div style="background:#eff6ff;border:2px solid #93c5fd;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px;line-height:1.6">📏 ' + esc(T('No Wi-Fi? One phone turns on its Hotspot (no data needed). Pick 2.4GHz for range (about 10 m, even through a wall), 5GHz for speed when close.', 'مفيش واي فاي؟ تليفون واحد يشغّل الهوتسبوت (من غير باقة). اختار 2.4GHz للمسافة (حوالي 10 متر حتى ورا حيطة)، و5GHz للسرعة لو قريبين.')) + '</div>' +
        '<div class="dsn-r"><button class="dsn-b" id="dlHost" type="button">🎮 ' + esc(T('I make the room', 'أنا اللي أعمل الأوضة')) + '</button><button class="dsn-b sec" id="dlJoin" type="button">🔗 ' + esc(T("I join my friend's", 'أدخل أوضة صاحبي')) + '</button></div>' +
        '<div class="dsn-r"><small id="dlMsg"></small></div><div class="dsn-r"><button class="dsn-b gray" id="dlX" type="button">' + esc(T('Close', 'اقفل')) + '</button></div>';
      $('dlX').onclick = close; $('dlHost').onclick = hostStep; $('dlJoin').onclick = guestStep;
    }

    // ---- host: offer -> friend's answer, repeat for more friends ----
    function hostStep() {
      if (!room) { room = makeRoom(game, { max: max, title: o.title || '' }, true); N.room = room; }
      body.innerHTML = '<small>' + esc(T('Making the code…', 'بعمل الكود…')) + '</small><div class="dsn-r"><small id="dlMsg"></small></div>';
      var pc = pcNew(), dc = pc.createDataChannel('d'), link = { pc: pc, dc: dc }; pending = link;
      pc.createOffer().then(function (d) { return pc.setLocalDescription(d); }).then(function () { return waitIce(pc); }).then(function () {
        var p = pack(pc.localDescription.sdp);
        var gpath = (function () { var rp = ROOT.replace(/^https?:\/\/[^\/]+/, ''); var pn = location.pathname; return pn.indexOf(rp) === 0 ? pn.slice(rp.length) : pn.replace(/^\//, ''); })();
        var url = urlFor('o', p, gpath);
        body.innerHTML = '<b>1)</b> ' + qrBlock(url, T('Your friend scans this (inside the game, or with the phone camera):', 'صاحبك يمسح الكود ده (من جوّه اللعبة أو بكاميرا الموبايل):')) +
          '<b>2)</b> ' + input(T('Then your friend shows you a second code — scan it here:', 'بعدين هيظهرله كود تاني — امسحه هنا:')) +
          '<div class="dsn-r"><small id="dlMsg"></small></div><div class="dsn-r"><button class="dsn-b gray" id="dlBack" type="button">' + esc(T('Back', 'رجوع')) + '</button></div>';
        drawQR(url); $('dlBack').onclick = function () { try { pc.close(); } catch (e) {} home(); };
        function gotAnswer(a) {
          if (link.used) return; link.used = true; status(T('Connecting…', 'بوصل…'));
          pc.setRemoteDescription({ type: 'answer', sdp: unpack(a, 'answer') }).catch(function () { link.used = false; status(T('That code does not fit', 'الكود ده مش مظبوط')); });
        }
        bindInput(function (p2) { try { gotAnswer(p2); } catch (e) { status(T('That code does not fit', 'الكود ده مش مظبوط')); } });
        if (bc) bc.onmessage = function (m) { if (m.data && m.data.a) { try { gotAnswer(m.data.a); } catch (e) {} } };
        window.addEventListener('storage', function st(e) { if (e.key === 'ds_local_answer' && e.newValue && !link.used) { try { gotAnswer(JSON.parse(e.newValue).a); } catch (x) {} } });
      }).catch(function (e) { status(T('Could not make a code on this network: ', 'معرفتش أعمل كود على الشبكة دي: ') + (e && e.message || '')); });
      dc.onopen = function () { room.addLink(link); room.refreshHost(); connected(); };
      pc.onconnectionstatechange = function () { if (pc.connectionState === 'failed') status(T('Could not connect. Make sure both phones are on the same Wi-Fi.', 'ما عرفتش أوصل. اتأكد إن الاتنين على نفس الواي فاي.')); };
    }
    function connected() { badge(room);
      body.innerHTML = '<div class="dsn-ppl" id="dlPpl"></div><div class="dsn-r"><button class="dsn-b" id="dlOk" type="button">▶ ' + esc(T('Continue', 'كمّل')) + '</button><button class="dsn-b sec" id="dlMore" type="button">➕ ' + esc(T('Add another friend', 'ضيف صاحب تاني')) + '</button></div>' +
        '<div class="dsn-r"><small id="dlMsg">✅ ' + esc(T('Connected! No internet used.', 'اتوصلنا! من غير نت.')) + '</small></div>';
      var seen = false;
      room.onPeople(function (ppl) {
        if (!bg.isConnected || !$('dlPpl')) return;
        $('dlPpl').innerHTML = ppl.map(function (p, i) { return '<div class="dsn-p"><span class="dsn-dot" style="background:' + p.col + '"></span>' + esc(p.n) + (i === 0 ? ' 👑' : '') + '</div>'; }).join('');
        $('dlMore').hidden = ppl.length >= max; $('dlOk').disabled = ppl.length < 2;
      });
      $('dlOk').onclick = function () { try { bc && bc.close(); } catch (e) {} bg.remove(); o.onJoin(room); };
      $('dlMore').onclick = hostStep;
    }

    // ---- guest: friend's offer -> my answer ----
    function guestStep(offerCode) {
      body.innerHTML = (offerCode ? '<small>' + esc(T('Got your friend’s code…', 'وصلني كود صاحبك…')) + '</small>' : input(T("Scan your friend's code (or paste it):", 'امسح كود صاحبك (أو الصقه):'))) +
        '<div class="dsn-r"><small id="dlMsg"></small></div><div class="dsn-r"><button class="dsn-b gray" id="dlBack" type="button">' + esc(T('Back', 'رجوع')) + '</button></div>';
      $('dlBack').onclick = home;
      function use(code) {
        status(T('Making my code…', 'بعمل الكود بتاعي…'));
        var pc = pcNew(), link = { pc: pc, dc: null };
        pc.ondatachannel = function (e) {
          link.dc = e.channel;
          e.channel.onopen = function () {
            room = makeRoom(game, { max: max, title: o.title || '' }, false); N.room = room; room.setHostLink(link); badge(room);
            body.innerHTML = '<div class="dsn-r"><small id="dlMsg">✅ ' + esc(T('Connected! Waiting for the host…', 'اتوصلنا! مستني صاحب الأوضة…')) + '</small></div>';
            setTimeout(function () { try { bc && bc.close(); } catch (e) {} bg.remove(); o.onJoin(room); }, 400);
          };
        };
        pc.setRemoteDescription({ type: 'offer', sdp: unpack(code, 'offer') }).then(function () { return pc.createAnswer(); }).then(function (d) { return pc.setLocalDescription(d); }).then(function () { return waitIce(pc); }).then(function () {
          var p = pack(pc.localDescription.sdp), url = urlFor('a', p);
          body.innerHTML = qrBlock(url, T('Show this to your friend so they scan it:', 'وري الكود ده لصاحبك يمسحه:')) +
            '<div class="dsn-r"><small id="dlMsg">' + esc(T('Waiting for your friend to scan…', 'مستني صاحبك يمسح…')) + '</small></div><div class="dsn-r"><button class="dsn-b gray" id="dlBack" type="button">' + esc(T('Back', 'رجوع')) + '</button></div>';
          drawQR(url); $('dlBack').onclick = function () { try { pc.close(); } catch (e) {} home(); };
        }).catch(function (e) { status(T('That code does not fit', 'الكود ده مش مظبوط')); });
        pc.onconnectionstatechange = function () { if (pc.connectionState === 'failed') status(T('Could not connect. Make sure both phones are on the same Wi-Fi.', 'ما عرفتش أوصل. اتأكد إن الاتنين على نفس الواي فاي.')); };
      }
      if (offerCode) use(offerCode); else bindInput(function (p) { try { use(p); } catch (e) { status(T('That code does not fit', 'الكود ده مش مظبوط')); } });
    }
    if (typeof o.offer === 'string' && o.offer) guestStep(o.offer); else home();
    return { close: close };
  }

  window.DSLocal = { ver: 'V02', open: open, pairCode: pairCode, hashOffer: hashOffer, QR: QR, pack: pack, unpack: unpack, makeRoom: makeRoom, _pcNew: pcNew, _waitIce: waitIce };
})();
