/* DINOSPEAR global chat V01 (14/12, V2.22.0): a 💬 button on every page (loaded by guard.js).
   Whatever you write is seen live by EVERYONE who has the program open — in a game or not — over one Supabase Realtime
   channel 'ds-global-chat' (broadcast + presence, anon key only). Nothing is stored on a server: a newcomer asks the
   people already online for the last messages, and your own copy of the last 60 stays in localStorage (ds_chat_log).
   Limits: 200 letters, one message every 2 s, HTML escaped, a few bad words hidden. Offline / ?embed pages: no button. */
(function () {
  if (window.DSChat || /[?&]embed/.test(location.search) || window.top !== window) return;
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, e) { return EN ? e : a; };
  var me = document.currentScript, ROOT = '../';
  try { if (me && me.src) ROOT = me.src.replace(/assets\/js\/ds_chat\.js.*$/, ''); } catch (e) {}
  var LOG = [], ch = null, online = 0, unread = 0, open = false, lastSend = 0, myId = 'c' + Math.random().toString(36).slice(2, 10), asked = false;
  try { LOG = JSON.parse(localStorage.getItem('ds_chat_log') || '[]').slice(-60); } catch (e) {}
  var BAD = /(كس|شرموط|متناك|خول|fuck|shit|bitch)/gi;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 200).replace(BAD, '***'); }
  function myName() { try { return (window.DSNet && DSNet.name && DSNet.name()) || localStorage.getItem('ds_name') || T('ضيف', 'Guest'); } catch (e) { return T('ضيف', 'Guest'); } }
  function save() { try { localStorage.setItem('ds_chat_log', JSON.stringify(LOG.slice(-60))); } catch (e) {} }
  function add(m, fromHist) {
    if (!m || !m.id || LOG.some(function (x) { return x.id === m.id; })) return;
    m = { id: String(m.id).slice(0, 24), n: clean(m.n).slice(0, 20) || '?', t: clean(m.t), at: +m.at || Date.now(), p: String(m.p || '').slice(0, 40) };
    if (!m.t) return;
    LOG.push(m); LOG.sort(function (a, b) { return a.at - b.at; }); LOG = LOG.slice(-60); save();
    if (!open && !fromHist && m.by !== myId) { unread++; badge(); }
    paint();
  }
  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = '#dsChatB{position:fixed;z-index:2147482999;left:10px;top:calc(46% + 56px);width:46px;height:46px;border-radius:16px;border:0;cursor:pointer;font-size:22px;background:linear-gradient(135deg,#0ea5e9,#22c55e);color:#fff;box-shadow:0 6px 18px #0006}' +
    '@media (max-height:480px){#dsChatB{width:32px;height:32px;top:calc(28% + 36px);left:6px;font-size:16px;border-radius:11px;opacity:.75}}' +
    '#dsChatB i{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;border-radius:10px;background:#ef4444;color:#fff;font:700 12px/20px system-ui;font-style:normal;padding:0 5px}' +
    '#dsChatP{position:fixed;z-index:2147483645;left:10px;bottom:10px;width:min(360px,calc(100vw - 20px));height:min(520px,calc(100vh - 20px));display:none;flex-direction:column;background:#0f172af2;border:1px solid #ffffff26;border-radius:18px;color:#e2e8f0;font:14px system-ui,Tahoma,sans-serif;box-shadow:0 20px 60px #000a;overflow:hidden}' +
    '#dsChatP header{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1e293b;font-weight:800}#dsChatP header small{font-weight:500;color:#94a3b8;flex:1}' +
    '#dsChatP header button{border:0;background:#334155;color:#fff;border-radius:10px;width:32px;height:32px;cursor:pointer}' +
    '#dsChatL{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:6px}.dsc-m{background:#ffffff0f;border-radius:12px;padding:6px 10px;max-width:88%;align-self:flex-start;word-wrap:break-word}' +
    '.dsc-m.me{align-self:flex-end;background:#0ea5e933}.dsc-m b{color:#fde68a;font-size:12px;display:block}.dsc-m s{text-decoration:none;color:#64748b;font-size:11px;margin-inline-start:6px}' +
    '#dsChatF{display:flex;gap:6px;padding:8px;border-top:1px solid #ffffff1a}#dsChatI{flex:1;min-width:0;border:1px solid #ffffff2a;background:#0b1020;color:#fff;border-radius:12px;padding:9px 10px;font:inherit}' +
    '#dsChatF button{border:0;border-radius:12px;padding:0 14px;background:#22c55e;color:#0b1020;font-weight:800;cursor:pointer}#dsChatE{color:#94a3b8;text-align:center;margin:auto;padding:20px}';
  var B, P;
  function ui() {
    if (B) return;
    document.head.appendChild(css);
    B = document.createElement('button'); B.id = 'dsChatB'; B.type = 'button'; B.title = T('الشات العام', 'Global chat'); B.innerHTML = '💬';
    B.onclick = function () { toggle(true); };
    P = document.createElement('div'); P.id = 'dsChatP'; P.dir = EN ? 'ltr' : 'rtl';
    P.innerHTML = '<header>💬 ' + T('الشات العام', 'Global chat') + ' <small id="dsChatO"></small><button type="button" id="dsChatX" aria-label="close">✕</button></header>' +
      '<div id="dsChatL"></div><form id="dsChatF"><input id="dsChatI" maxlength="200" autocomplete="off" placeholder="' + T('اكتب لكل اللي فاتحين البرنامج…', 'Write to everyone online…') + '"><button type="submit">' + T('ابعت', 'Send') + '</button></form>';
    document.body.appendChild(B); document.body.appendChild(P);
    P.querySelector('#dsChatX').onclick = function () { toggle(false); };
    P.querySelector('#dsChatF').onsubmit = function (e) { e.preventDefault(); send(); };
    P.addEventListener('keydown', function (e) { e.stopPropagation(); });   // typing doesn't move the game
    badge(); paint();
  }
  function toggle(v) { open = v; P.style.display = v ? 'flex' : 'none'; B.style.display = v ? 'none' : ''; if (v) { unread = 0; badge(); connect(); paint(); setTimeout(function () { try { P.querySelector('#dsChatI').focus(); } catch (e) {} }, 50); } }
  function badge() { if (!B) return; B.innerHTML = '💬' + (unread ? '<i>' + (unread > 9 ? '9+' : unread) + '</i>' : ''); }
  function ago(t) { var s = Math.max(0, (Date.now() - t) / 1000 | 0); return s < 60 ? T('دلوقتي', 'now') : s < 3600 ? (s / 60 | 0) + T(' د', 'm') : (s / 3600 | 0) + T(' س', 'h'); }
  function paint() {
    if (!P || !open) return;
    var L = P.querySelector('#dsChatL');
    L.innerHTML = LOG.length ? LOG.map(function (m) { return '<div class="dsc-m' + (m.mine ? ' me' : '') + '"><b>' + esc(m.n) + '<s>' + ago(m.at) + (m.p ? ' · ' + esc(m.p) : '') + '</s></b>' + esc(m.t) + '</div>'; }).join('')
      : '<div id="dsChatE">' + T('لسه مفيش رسايل. اكتب أول رسالة — هيشوفها كل اللي فاتحين البرنامج دلوقتي.', 'No messages yet. Say hi — everyone online sees it.') + '</div>';
    L.scrollTop = L.scrollHeight;
    var o = P.querySelector('#dsChatO'); o.textContent = ch ? '🟢 ' + Math.max(1, online) + T(' فاتحين دلوقتي', ' online') : (navigator.onLine ? T('بوصل…', 'connecting…') : T('مفيش نت', 'offline'));
  }
  function place() { var t = (document.title || '').split(/[—|-]/)[0].trim(); return t.slice(0, 40); }
  function send() {
    var I = P.querySelector('#dsChatI'), t = clean(I.value); if (!t) return;
    if (Date.now() - lastSend < 2000) return; lastSend = Date.now();
    var m = { id: myId + Date.now().toString(36), n: myName(), t: t, at: Date.now(), p: place(), by: myId };
    I.value = ''; add(m, true); LOG[LOG.length - 1].mine = true; save(); paint();
    if (ch) try { ch.send({ type: 'broadcast', event: 'm', payload: m }); } catch (e) {}
  }
  // ---------- network ----------
  function netReady(cb) {
    if (window.DSNet && DSNet.client) return cb();
    var s = document.createElement('script'); s.src = ROOT + 'assets/js/ds_net.js?v=V13'; s.onload = function () { if (window.DSNet) cb(); }; document.head.appendChild(s);
  }
  var connecting = false;
  function connect() {
    if (ch || connecting || !navigator.onLine) return; connecting = true;
    netReady(function () {
      if (DSNet.offline && DSNet.offline()) { connecting = false; return; }
      DSNet.client().then(function (c) {
        var x = c.channel('ds-global-chat', { config: { broadcast: { self: false }, presence: { key: myId } } });
        x.on('broadcast', { event: 'm' }, function (r) { add(r.payload || {}); });
        x.on('broadcast', { event: 'h?' }, function (r) {   // a newcomer asks: the longest-online person answers with the last 30
          var st = x.presenceState(), ids = Object.keys(st).sort(function (a, b) { return ((st[a][0] || {}).at || 0) - ((st[b][0] || {}).at || 0); });
          if (ids[0] === myId && LOG.length) try { x.send({ type: 'broadcast', event: 'h', payload: { to: (r.payload || {}).f, l: LOG.slice(-30).map(function (m) { return { id: m.id, n: m.n, t: m.t, at: m.at, p: m.p }; }) } }); } catch (e) {}
        });
        x.on('broadcast', { event: 'h' }, function (r) { var d = r.payload || {}; if (d.to !== myId || !Array.isArray(d.l)) return; d.l.slice(0, 30).forEach(function (m) { add(m, true); }); });
        x.on('presence', { event: 'sync' }, function () { online = Object.keys(x.presenceState()).length; window.DS_ONLINE = online; paint(); });
        x.subscribe(function (s) {
          if (s === 'SUBSCRIBED') { ch = x; connecting = false; try { x.track({ at: Date.now() }); } catch (e) {} if (!asked) { asked = true; setTimeout(function () { try { x.send({ type: 'broadcast', event: 'h?', payload: { f: myId } }); } catch (e) {} }, 800); } paint(); }
          else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') { connecting = false; }
        });
      }).catch(function () { connecting = false; });
    });
  }
  function boot() { ui(); setTimeout(connect, 4000); }   // join a few seconds after the page is up, so games load first
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.DSChat = { open: function () { toggle(true); }, log: function () { return LOG.slice(); } };
})();
