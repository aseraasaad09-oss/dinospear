// DINOSPEAR ds_devices V01 (V2.41.0) — one account, up to 5 devices, one player at a time.
// • Every page tells Supabase «this device is on the account» (rpc device_hello, every few minutes).
//   A 6th device gets a list of the 5 and can remove one with the account password (+ the email link when the account has a real email).
//   A device that was removed is signed out on its next page.
// • Game pages: opening a game takes the account (rpc play_claim). Every 20 s while the game is on screen it checks (rpc play_beat).
//   If someone else opened a game on the same account (another device, or another tab), this one stops with
//   «الحساب ده بيتلعب عليه دلوقتي من جهاز تاني» and a button to play here instead. Tabs on the same device are told at once (BroadcastChannel).
// • While a game is stopped like that, its saves are frozen (ds_sync.js) so it can't write old progress over the new one.
// Server side: sql/account_devices_v01.sql. Until it is in Supabase, this quietly does nothing.
(function () {
  'use strict';
  if (window.DS_DEVICES) return;
  if (/[?&]embed/.test(location.search) || window.top !== window) return;
  var URL0 = 'https://djpgranztcqxyfehynux.supabase.co', LS = window.localStorage, SS = window.sessionStorage;
  var me = document.currentScript, ROOT = me && me.src ? me.src.split('assets/js/')[0] : '../';
  var en = false; try { en = (LS.getItem('aser_lang') || 'ar') === 'en'; } catch (e) {}
  function t(a, b) { return en ? a : b; }
  var PATH = location.pathname;
  function isGame() { return /\/(games|forgotten|town|war|world|aserworld)\//.test(PATH) || (!!window.DS_GAME && !/\/(index\.html)?$/.test(PATH)); }
  var QUIET = /\/app\/(devices|signup)\.html$/.test(PATH);   // these pages show the list themselves

  // ---------------------------------------------------------------- this device, this tab
  function rid(n) { var a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', s = ''; var r = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(r); for (var i = 0; i < n; i++) s += a[r[i] % a.length]; return s; }
  var DEV = ''; try { DEV = LS.getItem('ds_devid') || ''; if (!/^[A-Za-z0-9_-]{8,64}$/.test(DEV)) { DEV = rid(20); LS.setItem('ds_devid', DEV); } } catch (e) { DEV = rid(20); }
  var TAB = rid(12);   // every page load is its own player
  function devName() {
    var ua = navigator.userAgent || '', os = 'Device', br = '';
    if (/iPhone/.test(ua)) os = 'iPhone'; else if (/iPad/.test(ua) || (window.DS_DEVICE && DS_DEVICE.ipad)) os = 'iPad';
    else if (/Android/.test(ua)) os = /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
    else if (/CrOS/.test(ua)) os = 'Chromebook'; else if (/Windows/.test(ua)) os = 'Windows PC'; else if (/Macintosh/.test(ua)) os = 'Mac'; else if (/Linux/.test(ua)) os = 'Linux PC';
    if (/Edg\//.test(ua)) br = 'Edge'; else if (/OPR\//.test(ua)) br = 'Opera'; else if (/SamsungBrowser/.test(ua)) br = 'Samsung'; else if (/FxiOS|Firefox/.test(ua)) br = 'Firefox';
    else if (/CriOS|Chrome/.test(ua)) br = 'Chrome'; else if (/Safari/.test(ua)) br = 'Safari';
    return os + (br ? ' · ' + br : '');
  }
  function devKind() { return window.DS_DEVICE ? DS_DEVICE.kind : (/Mobile|iPhone/.test(navigator.userAgent) ? 'phone' : 'desktop'); }

  // ---------------------------------------------------------------- Supabase
  function tokenKey() { try { return Object.keys(LS).filter(function (x) { return /^sb-.*-auth-token$/.test(x); })[0] || null; } catch (e) { return null; } }
  function session() {
    if (window.DS_GUEST) return null;
    try {
      var k = tokenKey(); if (!k) return null;
      var s = JSON.parse(LS.getItem(k)); s = s && (s.currentSession || s);
      if (!s || !s.access_token || !s.user) return null;
      if (s.expires_at && s.expires_at * 1000 < Date.now() + 20000) return null;
      return s;
    } catch (e) { return null; }
  }
  function rpc(fn, body, keep) {
    var s = session(), a = window.ASER_KEY; if (!s || !a) return Promise.reject('nosession');
    return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: !!keep, headers: { apikey: a, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.text().then(function (x) { var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) {} if (!r.ok) throw (j && j.message) || r.status; return j; }); });
  }
  function loadKey(cb) { if (window.ASER_KEY) return cb(); var s = document.createElement('script'); s.src = ROOT + 'key.js'; s.onload = cb; s.onerror = function () {}; document.head.appendChild(s); }

  // ---------------------------------------------------------------- look
  var CSS = '.dsdv-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Cairo,system-ui,Tahoma,sans-serif;backdrop-filter:blur(4px)}' +
    '.dsdv{background:#0f172a;color:#e2e8f0;border:1px solid #334155;width:100%;max-width:440px;max-height:90vh;overflow:auto;border-radius:20px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.5);text-align:start}' +
    '.dsdv h3{margin:0 0 6px;font-size:20px}.dsdv p{margin:6px 0;color:#94a3b8;line-height:1.6;font-size:14px}' +
    '.dsdv .row{display:flex;align-items:center;gap:8px;border:1px solid #1e293b;border-radius:14px;padding:10px;margin:8px 0}.dsdv .row b{display:block;font-size:15px}.dsdv .row small{color:#94a3b8}' +
    '.dsdv .row .g{flex:1;min-width:0}.dsdv .tag{background:#1d4ed8;color:#fff;border-radius:8px;padding:1px 7px;font-size:12px;margin-inline-start:6px}.dsdv .tag.p{background:#15803d}' +
    '.dsdv button{border:0;border-radius:12px;padding:11px 14px;font:800 15px Cairo,system-ui,sans-serif;cursor:pointer;background:#2563eb;color:#fff}' +
    '.dsdv button.s{background:#1e293b;color:#e2e8f0}.dsdv button.r{background:#b91c1c}.dsdv button.sm{padding:7px 11px;font-size:13px}.dsdv button:disabled{opacity:.55;cursor:default}' +
    '.dsdv .bts{display:flex;flex-direction:column;gap:8px;margin-top:12px}' +
    '.dsdv input{width:100%;box-sizing:border-box;border:1.5px solid #334155;border-radius:12px;padding:10px 12px;font:600 16px Cairo,system-ui,sans-serif;margin:6px 0;background:#1e293b;color:#f1f5f9}' +
    '.dsdv .msg{font-size:14px;line-height:1.6;min-height:1px;margin-top:6px}.dsdv .msg.err{color:#f87171}.dsdv .msg.ok{color:#4ade80}';
  function css() { if (document.getElementById('dsdv-css')) return; var s = document.createElement('style'); s.id = 'dsdv-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function el(tag, at, kids) { var e = document.createElement(tag); for (var k in at || {}) { if (k === 'text') e.textContent = at[k]; else if (k.slice(0, 2) === 'on') e[k] = at[k]; else e.setAttribute(k, at[k]); } (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  var ov = null;
  function overlay(id) {
    css(); closeOv();
    ov = el('div', { class: 'dsdv-ov', id: id, dir: en ? 'ltr' : 'rtl', role: 'dialog', 'aria-modal': 'true' });
    var box = el('div', { class: 'dsdv' }); ov.appendChild(box);
    var put = function () { (document.body || document.documentElement).appendChild(ov); };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    return box;
  }
  function closeOv() { if (ov) { ov.remove(); ov = null; } }
  function ago(ts) {
    var m = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000));
    if (m < 2) return t('now', 'دلوقتي'); if (m < 60) return t(m + ' min ago', 'من ' + m + ' دقيقة'); var h = Math.round(m / 60);
    if (h < 24) return t(h + ' h ago', 'من ' + h + ' ساعة'); var d = Math.round(h / 24); return t(d + ' days ago', 'من ' + d + ' يوم');
  }
  function signOutHere(go) {
    try { var k = tokenKey(); if (k) LS.removeItem(k); } catch (e) {}
    if (go !== false) location.href = ROOT + 'app/signup.html';
  }

  // ---------------------------------------------------------------- removing a device (password, then the email link)
  // used by the «too many devices» screen here and by app/devices.html
  function removeFlow(d, box, done) {
    var wrap = el('div', {}), msg = el('div', { class: 'msg', role: 'status', 'aria-live': 'polite' });
    var pw = el('input', { type: 'password', autocomplete: 'current-password', placeholder: t('Account password', 'باسورد الحساب') });
    var go = el('button', { class: 'r', type: 'button', text: t('Remove ', 'شيل ') + (d.name || t('this device', 'الجهاز ده')) });
    var say = function (x, c) { msg.textContent = x || ''; msg.className = 'msg' + (c ? ' ' + c : ''); };
    go.onclick = function () {
      if (!pw.value) { say(t('Type the account password.', 'اكتب باسورد الحساب.'), 'err'); return; }
      go.disabled = true; say(t('Checking…', 'بنتأكد…'));
      rpc('device_remove', { p_device: d.id, p_password: pw.value }).then(function (r) {
        pw.value = ''; go.disabled = false;
        if (!r || !r.ok) {
          var w = r && r.why;
          say(w === 'password' ? t('Wrong password.', 'الباسورد غلط.') : w === 'slow' ? t('Too many tries. Wait 15 minutes.', 'محاولات كتير. استنى ربع ساعة.') : w === 'gone' ? t('This device is not on the account any more.', 'الجهاز ده مش على الحساب خلاص.') : t('That did not work. Try again.', 'معرفناش. جرّب تاني.'), 'err');
          if (w === 'gone' && done) setTimeout(done, 1200);
          return;
        }
        if (r.removed) { say(t('Removed. It is signed out now.', 'اتشال، والجهاز ده اتعمله خروج.'), 'ok'); if (done) setTimeout(done, 900); return; }
        if (r.pending) emailStep(r, wrap, say);
      }, function (e) { go.disabled = false; say(e === 'nosession' ? t('Sign in again first.', 'سجّل دخول تاني الأول.') : t('No connection. Try again.', 'مفيش اتصال. جرّب تاني.'), 'err'); });
    };
    pw.onkeydown = function (e) { if (e.key === 'Enter') go.click(); };
    wrap.appendChild(el('p', { text: t('To remove it, type the password of this account.', 'عشان تشيله، اكتب باسورد الحساب.') }));
    wrap.appendChild(pw); wrap.appendChild(go); wrap.appendChild(msg);
    box.appendChild(wrap); setTimeout(function () { try { pw.focus(); } catch (e) {} }, 50);
    return wrap;
  }
  // accounts with a real email: Supabase Auth sends a sign-in link to it; the link opens app/devices.html?confirm=<request>, which finishes the removal
  function emailStep(r, wrap, say) {
    var s = session(), email = s && s.user && s.user.email;
    var url = new URL('app/devices.html?confirm=' + encodeURIComponent(r.req), new URL(ROOT, location.href)).href;
    say(t('Password OK. Sending a link to ', 'الباسورد صح. بنبعت لينك على ') + (r.email || '') + '…');
    if (!email) { say(t('Sign in again, then try once more.', 'سجّل دخول تاني وجرّب كمان مرة.'), 'err'); return; }
    fetch(URL0 + '/auth/v1/otp?redirect_to=' + encodeURIComponent(url), { method: 'POST', headers: { apikey: window.ASER_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, create_user: false }) })
      .then(function (x) {
        if (!x.ok) throw x.status;
        wrap.innerHTML = '';
        wrap.appendChild(el('p', { text: t('Last step: open the email we sent to ', 'آخر خطوة: افتح الإيميل اللي وصلك على ') + (r.email || '') + t(' and press its link within 30 minutes. The device is removed when you open it.', ' ودوس على اللينك اللي فيه خلال نص ساعة. الجهاز هيتشال أول ما تفتحه.') }));
        wrap.appendChild(el('p', { text: t('This keeps someone who only knows your password from removing you.', 'ده عشان لو حد عرف الباسورد بس، ميقدرش يطردك.') }));
      }, function (e) {
        say(e === 429 ? t('Too many emails right now. Wait a minute and try again.', 'اتبعت إيميلات كتير. استنى دقيقة وجرّب تاني.') : t('The email could not be sent yet. The site owner has to turn on email sending in Supabase.', 'الإيميل مقدرش يتبعت لسه. لازم صاحب الموقع يشغّل إرسال الإيميل في Supabase.'), 'err');
      });
  }

  // ---------------------------------------------------------------- 1) this device on the account
  var removedShown = false;
  function showRemoved() {
    if (removedShown) return; removedShown = true; frozen(true);
    var box = overlay('dsdvRemoved');
    box.appendChild(el('h3', { text: '🔒 ' + t('This device was removed from the account', 'الجهاز ده اتشال من الحساب') }));
    box.appendChild(el('p', { text: t('Someone with the account password removed it. To play here again, sign in with the password.', 'حد معاه باسورد الحساب شاله. عشان تلعب هنا تاني، سجّل دخول بالباسورد.') }));
    box.appendChild(el('div', { class: 'bts' }, [el('button', { type: 'button', text: t('Sign in again', 'سجّل دخول تاني'), onclick: function () { signOutHere(); } })]));
    signOutHere(false);
  }
  function showLimit(r) {
    frozen(true);
    var box = overlay('dsdvLimit');
    box.appendChild(el('h3', { text: '📱 ' + t('This account is on 5 devices already', 'الحساب ده عليه 5 أجهزة خلاص') }));
    box.appendChild(el('p', { text: t('One account can be on 5 devices at most. Remove one of them to use it here, or sign out here.', 'الحساب الواحد يتفتح على 5 أجهزة بالكتير. شيل جهاز منهم عشان تفتحه هنا، أو اخرج من الحساب على الجهاز ده.') }));
    var list = el('div', {}); box.appendChild(list);
    (r.devices || []).forEach(function (d) {
      var bt = el('button', { class: 's sm', type: 'button', text: t('Remove', 'شيل') });
      var row = el('div', { class: 'row' }, [el('div', { class: 'g' }, [el('b', { text: d.name || '?' }), el('small', { text: ago(d.last_seen) })]), bt]);
      list.appendChild(row);
      bt.onclick = function () { bt.remove(); var holder = el('div', {}); row.after(holder); removeFlow(d, holder, function () { closeOv(); frozen(false); hello(true); }); };
    });
    box.appendChild(el('div', { class: 'bts' }, [el('button', { class: 's', type: 'button', text: t('Sign out on this device', 'اخرج من الحساب على الجهاز ده'), onclick: function () { signOutHere(); } })]));
  }
  var helloBusy = false;
  function hello(force) {
    var s = session(); if (!s || helloBusy) return Promise.resolve(null);
    var hk = 'ds_dev_hello_' + s.user.id;
    if (!force) { try { if (Date.now() - (+SS.getItem(hk) || 0) < 300000) return Promise.resolve(null); } catch (e) {} }
    helloBusy = true;
    return rpc('device_hello', { p_device: DEV, p_name: devName(), p_kind: devKind() }).then(function (r) {
      helloBusy = false;
      if (r && r.ok) { try { SS.setItem(hk, String(Date.now())); } catch (e) {} }
      else if (r && r.why === 'removed') showRemoved();
      else if (r && r.why === 'limit' && !QUIET) showLimit(r);
      return r;
    }, function (e) { helloBusy = false; if (e === 'DEVICE_REMOVED') showRemoved(); return null; });
  }

  // ---------------------------------------------------------------- 2) one player at a time (game pages)
  var playing = false, kicked = false, beatT = null, bc = null;
  function frozen(on) { try { if (window.DS_SYNC && DS_SYNC.freeze) DS_SYNC.freeze(on); } catch (e) {} window.DS_FROZEN = !!on; }
  // a stopped game must really stop: hold its animation frames and pause its sounds until the page reloads
  var raf = window.requestAnimationFrame, held = [];
  try {   // sounds made from now on can be paused too (most games make theirs at the first tap)
    ['AudioContext', 'webkitAudioContext'].forEach(function (n) {
      var A = window[n]; if (!A || A.__ds) return;
      var W = function (o) { var c = new A(o); (window.__dsAudioCtx = window.__dsAudioCtx || []).push(c); return c; };
      W.prototype = A.prototype; W.__ds = 1; window[n] = W;
    });
  } catch (e) {}
  try { window.requestAnimationFrame = function (cb) { if (kicked) { held.push(cb); return 0; } return raf.call(window, cb); }; } catch (e) {}
  function stopGame() {
    try { document.querySelectorAll('audio,video').forEach(function (m) { try { m.pause(); } catch (e) {} }); } catch (e) {}
    try { (window.__dsAudioCtx || []).forEach(function (c) { try { c.suspend(); } catch (e) {} }); } catch (e) {}
    try { window.dispatchEvent(new Event('blur')); } catch (e) {}
  }
  function showKicked(info) {
    if (kicked) return; kicked = true; playing = false; clearInterval(beatT);
    try { if (window.DS_SYNC && DS_SYNC.push) DS_SYNC.push(true); } catch (e) {}   // what this device already saved still goes up
    setTimeout(function () { frozen(true); }, 50);
    stopGame();
    var same = info && info.same_device;
    var box = overlay('dsdvKicked');
    box.appendChild(el('h3', { text: '⛔ ' + t('This account is being played', 'الحساب ده بيتلعب عليه') }));
    box.appendChild(el('p', { text: same
      ? t('Someone opened a game on this account in another tab of this device. Only one can play at a time.', 'حد فتح لعبة على نفس الحساب في تاب تاني على نفس الجهاز. ينفع واحد بس يلعب في نفس الوقت.')
      : t('Someone opened a game on this account on another device', 'حد فتح لعبة على نفس الحساب من جهاز تاني') + (info && info.by && info.by !== '?' ? ' (' + info.by + ')' : '') + t('. Only one can play at a time, so this one stopped here.', '. ينفع واحد بس يلعب في نفس الوقت، فاللعب وقف هنا.') }));
    box.appendChild(el('p', { text: t('Your progress is saved. «Play here» stops the other one and brings the newest progress here.', 'تقدّمك محفوظ. «العب هنا» بيوقّف اللعب عند التاني وبيجيب آخر تقدّم هنا.') }));
    var here = el('button', { type: 'button', text: '▶ ' + t('Play here', 'العب هنا') });
    here.onclick = function () {
      here.disabled = true;
      rpc('play_claim', { p_device: DEV, p_tab: TAB, p_game: gameName() }).catch(function () {}).then(function () {
        try { if (bc) bc.postMessage({ t: 'claim', tab: TAB }); } catch (e) {}
        frozen(false);
        var p = window.DS_SYNC && DS_SYNC.pull ? DS_SYNC.pull() : Promise.resolve();
        Promise.race([p, new Promise(function (z) { setTimeout(z, 4000); })]).then(function () { location.reload(); });
      });
    };
    box.appendChild(el('div', { class: 'bts' }, [here, el('button', { class: 's', type: 'button', text: t('Back to the games', 'رجوع للألعاب'), onclick: function () { location.href = ROOT + 'index.html'; } })]));
  }
  function gameName() { return (document.title || PATH.split('/').pop() || '').slice(0, 40); }
  function beat() {
    if (!playing || kicked || document.hidden) return;
    rpc('play_beat', { p_device: DEV, p_tab: TAB }).then(function (r) {
      if (r && r.why === 'kicked') showKicked(r); else if (r && r.why === 'removed') showRemoved();
    }, function (e) { if (e === 'DEVICE_REMOVED') showRemoved(); });
  }
  function startBeats() { clearInterval(beatT); beatT = setInterval(beat, 20000); }
  function claim() {
    return rpc('play_claim', { p_device: DEV, p_tab: TAB, p_game: gameName() }).then(function (r) {
      if (!r) return;
      if (r.why === 'removed') return showRemoved();
      if (!r.ok) return;
      playing = true; startBeats();
      try { if (bc) bc.postMessage({ t: 'claim', tab: TAB }); } catch (e) {}
      // someone was playing a moment ago: their last saves may still be on the way — look once more, and reload if they changed things
      if (r.took_from && window.DS_SYNC && DS_SYNC.pull) setTimeout(function () {
        DS_SYNC.pull().then(function (n) { if (n && !kicked && performance.now() < 40000 && reloadOk()) location.reload(); });
      }, 6000);
    }, function (e) { if (e === 'DEVICE_REMOVED') showRemoved(); });
  }
  function reloadOk() { try { var last = +SS.getItem('ds_sync_rl') || 0; if (Date.now() - last < 60000) return false; SS.setItem('ds_sync_rl', String(Date.now())); return true; } catch (e) { return false; } }
  function startPlay() {
    if (!isGame() || !session()) return;
    try { bc = new BroadcastChannel('ds_play'); bc.onmessage = function (e) { var m = e.data || {}; if (m.t === 'claim' && m.tab !== TAB && playing && !kicked) showKicked({ same_device: true }); }; } catch (e) { bc = null; }
    claim();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && playing) beat(); });
    addEventListener('pagehide', function () { if (playing && !kicked) rpc('play_end', { p_device: DEV, p_tab: TAB }, true).catch(function () {}); });
  }

  // ---------------------------------------------------------------- start
  window.DS_DEVICES = {
    id: DEV, tab: TAB, name: devName, rpc: rpc, session: session, hello: hello, removeFlow: removeFlow, ago: ago, t: t, signOutHere: signOutHere,
    kicked: function () { return kicked; }, _kick: showKicked
  };
  loadKey(function () {
    hello().then(function (r) { if (!r || r.ok) startPlay(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) hello(); });
  });
})();
