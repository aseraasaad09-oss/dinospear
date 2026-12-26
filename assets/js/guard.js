/* DINOSPEAR guard V01 (+ V2.31.2 device fix at the top) — © Aser Asaad. All rights reserved.
   If someone copies the files and puts them on their own site, this page stops there and sends people to the real DINOSPEAR.
   (A static site can never be 100% copy-proof — this makes a stolen copy useless and shows who made it.) */
// V2.31.2 device fix: iPads say they are a Mac (iPadOS «desktop» mode) and a keyboard/trackpad makes the browser report a «fine» pointer,
// so pages thought an iPad was a computer and hid the touch buttons. Here, before any other script: an iPad or phone is ALWAYS a touch
// device — navigator.userAgent gets «iPad» added, and matchMedia answers pointer:coarse / hover:none for it. <html> gets data-device
// (phone | tablet | desktop) and the class dsTouch. ⚙ «نوع الجهاز» (ds_dev) still wins when someone picks it by hand.
(function () {
  try {
    var ua = navigator.userAgent || '', mtp = navigator.maxTouchPoints || 0;
    var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && mtp > 1);
    var sm = Math.min(screen.width || 9999, screen.height || 9999);
    var phone = /iPhone|iPod|Android.+Mobile|Mobile.+Firefox/i.test(ua) || (mtp > 0 && sm < 600 && !ipad);
    var tablet = !phone && (ipad || /Android/i.test(ua) || /Tablet|Silk|Kindle/i.test(ua));
    var pick = ''; try { pick = localStorage.getItem('ds_dev') || ''; } catch (e) {}
    if (/^(phone|tablet|desktop)$/.test(pick)) { phone = pick === 'phone'; tablet = pick === 'tablet'; }
    var touch = phone || tablet;
    window.DS_DEVICE = { phone: phone, tablet: tablet, ipad: ipad, touch: touch, kind: phone ? 'phone' : tablet ? 'tablet' : 'desktop' };
    var de = document.documentElement; de.setAttribute('data-device', window.DS_DEVICE.kind); if (touch) de.classList.add('dsTouch'); if (phone) de.classList.add('dsPhone');
    if (ipad && !/iPad/.test(ua)) { try { Object.defineProperty(navigator, 'userAgent', { get: function () { return ua + ' iPad'; }, configurable: true }); } catch (e) {} }
    if (touch && window.matchMedia && !window.matchMedia.__ds) {
      var real = window.matchMedia.bind(window);
      var fake = function (q) {
        var r = real(q), s = String(q).replace(/\s+/g, ''), v = null;
        if (/\((any-)?pointer:coarse\)/.test(s) || /\((any-)?hover:none\)/.test(s)) v = true;
        else if (/\(pointer:fine\)/.test(s) || /\(hover:hover\)/.test(s) || /\(any-pointer:fine\)/.test(s)) v = false;
        if (v === null || /,|\band\b|not/.test(s)) return r;
        var o = { matches: v, media: r.media, onchange: null };
        ['addEventListener', 'removeEventListener', 'addListener', 'removeListener', 'dispatchEvent'].forEach(function (k) { o[k] = function () { try { return r[k].apply(r, arguments); } catch (e) {} }; });
        return o;
      };
      fake.__ds = 1; window.matchMedia = fake;
    }
  } catch (e) {}
})();
(function () {
  var OK = /^(aseraasaad09-oss\.github\.io|localhost|127\.0\.0\.1|\[::1\])$/i;
  var h = location.hostname;
  // V2.22.0 loop breaker: if pages keep opening and closing again and again (8 loads in 12 s in one tab), the tab switches to
  // SAFE mode: the extras (fun layer, button feel, helper, button editor, auto-nearby) stay off, the service worker is reset once,
  // and a small bar says so. Players can still play. ?safe=1 turns it on by hand, ?safe=0 (or the bar's button) turns it off.
  var SAFE = false;
  try {
    var now = Date.now(), ld = JSON.parse(sessionStorage.getItem('ds_loads') || '[]').filter(function (t) { return now - t < 12000; });
    ld.push(now); sessionStorage.setItem('ds_loads', JSON.stringify(ld));
    if (/[?&]safe=0\b/.test(location.search)) { sessionStorage.removeItem('ds_safe'); sessionStorage.setItem('ds_loads', '[]'); }
    else if (ld.length >= 8 || /[?&]safe=1\b/.test(location.search)) {
      if (sessionStorage.getItem('ds_safe') !== '1') {
        sessionStorage.setItem('ds_safe', '1');
        try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { if (!/\/versions\//.test(r.scope)) r.unregister(); }); }); } catch (e) {}
      }
    }
    SAFE = sessionStorage.getItem('ds_safe') === '1'; window.__dsSafe = SAFE;
    if (SAFE) addEventListener('DOMContentLoaded', function () {
      var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
      var d = document.createElement('div'); d.id = 'dsSafeBar';
      d.setAttribute('style', 'position:fixed;left:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:2147483640;background:#0f172a;color:#fde68a;border:1px solid #f59e0b;border-radius:12px;padding:6px 10px;font:700 12px Cairo,system-ui,sans-serif;display:flex;gap:8px;align-items:center;opacity:.92');
      d.innerHTML = (en ? '🛟 Safe mode (the page kept reloading)' : '🛟 وضع الأمان (الصفحة كانت بتقفل وتفتح)') + ' <button type="button" style="border:0;border-radius:8px;background:#f59e0b;color:#111;font:800 12px Cairo,system-ui;padding:3px 8px;cursor:pointer">' + (en ? 'Normal' : 'رجّع العادي') + '</button>';
      d.querySelector('button').onclick = function () { try { sessionStorage.removeItem('ds_safe'); sessionStorage.setItem('ds_loads', '[]'); } catch (e) {} location.reload(); };
      document.body.appendChild(d);
    });
  } catch (e) {}
  // V04 shield (Dec 2026): a safety rule for every page — scripts and data may only come from DINOSPEAR and the few services it really uses,
  // so injected code can't load an outside script or send a signed-in player's session to a stranger's server.
  try {
    if (location.protocol !== 'file:' && !document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
      var SB = 'https://djpgranztcqxyfehynux.supabase.co wss://djpgranztcqxyfehynux.supabase.co';
      var csp = "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://w.soundcloud.com https://www.youtube.com https://s.ytimg.com https://open.spotify.com https://*.spotifycdn.com; " +
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; " +
        "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; " +
        "img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; " +
        "connect-src 'self' data: blob: " + SB + " https://cdn.jsdelivr.net https://api.mymemory.translated.net https://translate.googleapis.com https://fonts.googleapis.com https://fonts.gstatic.com https://api4.ipify.org https://*.spotify.com https://*.spotifycdn.com; " +
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://w.soundcloud.com https://open.spotify.com; " +
        "worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
      var m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy'; m.content = csp;
      (document.head || document.documentElement).appendChild(m);
      document.addEventListener('securitypolicyviolation', function (e) { try { console.warn('[DINOSPEAR shield] blocked:', e.violatedDirective, e.blockedURI); } catch (x) {} });
    }
  } catch (e) {}
  // V04 shield: another site may not show DINOSPEAR inside a hidden frame (a trick to make people click "delete" or type their password there)
  try {
    if (window.top !== window) {
      var sameTop = false; try { sameTop = top.location.host === location.host; } catch (e) {}
      var anc = location.ancestorOrigins, bad = false;
      if (!sameTop && anc) for (var ai = 0; ai < anc.length; ai++) if (anc[ai] !== location.origin && !/^https:\/\/[a-z0-9-]+\.framer\.(website|app)$/i.test(anc[ai])) bad = true;
      if (bad) document.addEventListener('DOMContentLoaded', function () {
        document.body.innerHTML = '<a href="' + location.href.replace(/"/g, '') + '" target="_top" style="display:grid;place-items:center;min-height:100vh;font:800 20px Cairo,system-ui,sans-serif;color:#fff;background:#0b1020;text-decoration:none">🦖 DINOSPEAR ↗</a>';
      });
    }
  } catch (e) {}
  // V04: password helpers, "install as an app", and the motion zones for every page (loaded quietly, after the page)
  // V05: + ds_guest.js (👤 visitor rules) and ds_sync.js (🔄 the same account on every device)
  try {
    if (!/[?&]embed/.test(location.search)) {
      var gs = document.currentScript, base = gs && gs.src ? gs.src.replace(/guard\.js.*$/, '') : 'assets/js/';
      ['ds_shield.js?v=V01', 'ds_zone.js?v=V01', 'ds_guest.js?v=V02', 'ds_sync.js?v=V02', 'ds_wallet.js?v=V03', 'ds_perks.js?v=V01'].forEach(function (f) { var s = document.createElement('script'); s.src = base + f; s.defer = true; s.async = true; document.head.appendChild(s); });
    }
  } catch (e) {}
  // V2.18.2: every game page gets the ⚙ «move any button anywhere» editor (touch_layout.js), also games without rotate.js
  try {
    var gt = document.currentScript && document.currentScript.src;
    if (gt && /\/games\//.test(location.pathname) && !SAFE && !/[?&]embed/.test(location.search)) addEventListener('load', function () { if (window.DS_TL) return; var st = document.createElement('script'); st.src = gt.replace(/guard\.js(\?.*)?$/, 'touch_layout.js?v=V67'); (document.head || document.documentElement).appendChild(st); });
  } catch (e) {}
  // V2.19.0: 🤖 DINO helper on every page (ds_ai.js) — knows the whole program + the page; optional real AI in the browser
  try {
    var ga = document.currentScript && document.currentScript.src;
    if (ga && !SAFE && !/[?&]embed/.test(location.search)) addEventListener('load', function () { if (window.DS_AI) return; var sa = document.createElement('script'); sa.src = ga.replace(/guard\.js(\?.*)?$/, 'ds_ai.js?v=V03'); (document.head || document.documentElement).appendChild(sa); });
  } catch (e) {}
  // V2.22.0: 💬 global chat on every page (ds_chat.js) — what you write is seen live by everyone who has the program open
  try {
    var gc = document.currentScript && document.currentScript.src;
    if (gc && !/[?&]embed/.test(location.search) && !/offline\.html/.test(location.pathname)) addEventListener('load', function () { if (window.DSChat) return; var sc = document.createElement('script'); sc.src = gc.replace(/guard\.js(\?.*)?$/, 'ds_chat.js?v=V02'); (document.head || document.documentElement).appendChild(sc); });
  } catch (e) {}
  // V2.21.0: 🎬 the way back to the Studio zone for tools opened from it (ds_studio.js)
  try {
    var gs2 = document.currentScript && document.currentScript.src;
    if (gs2 && !/[?&]embed/.test(location.search)) { var sd = document.createElement('script'); sd.src = gs2.replace(/guard\.js(\?.*)?$/, 'ds_studio.js?v=V01'); sd.defer = true; (document.head || document.documentElement).appendChild(sd); }
  } catch (e) {}
  // V2.24.0: the «⚙ Settings center» look + healthy-play settings on every page (ds_look.js)
  try {
    var gl = document.currentScript && document.currentScript.src;
    if (gl && !window.DS_LOOK && !/[?&]embed/.test(location.search)) { var sl = document.createElement('script'); sl.src = gl.replace(/guard\.js(\?.*)?$/, 'ds_look.js?v=V11'); (document.head || document.documentElement).appendChild(sl); }
  } catch (e) {}
  // V2.17 (14/12): button feel + game-controller support on every page (ds_feel.js)
  try {
    var gf = document.currentScript && document.currentScript.src;
    if (gf && !SAFE && !/[?&]embed/.test(location.search)) { var sf = document.createElement('script'); sf.src = gf.replace(/guard\.js(\?.*)?$/, 'ds_feel.js?v=V01'); sf.async = true; (document.head || document.documentElement).appendChild(sf); }
  } catch (e) {}
  // Stage 11: every game is online — a game page with no 🌐 yet (no rotate.js / ds_net.js) gets the online race button
  try {
    var gb = document.currentScript && document.currentScript.src;
    if (gb && !/[?&]embed/.test(location.search) && /\/(games|town|demo3d|forgotten)\//.test(location.pathname) && !/\/index\.html?$|\/$/.test(location.pathname)) {
      addEventListener('load', function () { setTimeout(function () {
        if (window.DSNet || document.querySelector('script[src*="ds_net.js"]') || window.DS_NO_RACE) return;   // games with their own online (hide, mm, killer, duel, the 3D town) skip it
        var pg = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''); if (/^(hide|mm|killer|duel)$/.test(pg) || /\/town\//.test(location.pathname)) return;
        var dn = document.createElement('script'); dn.src = gb.replace(/guard\.js.*$/, 'ds_net.js?v=V13');
        dn.onload = function () { if (window.DSNet && !window.DS_NO_RACE) DSNet.race({ game: 'g-' + pg, title: document.title, autoTime: true }); };
        document.head.appendChild(dn);
      }, 1500); });
    }
  } catch (e) {}
  // 9/12: the update sits on the main site from 8 Dec 00:00 Cairo, locked behind a countdown on EVERY page until 9 Dec 00:00
  if (/\/dinospear\//.test(location.pathname) && Date.now() < Date.parse('2026-12-09T00:00:00+02:00')) {
    try { var me = document.currentScript, s = document.createElement('script'); s.src = me.src.replace(/guard\.js.*$/, 'lock912.js?v=V02'); document.head.appendChild(s); } catch (e) {}
  }
  // 9/12 nearby: a page opened from a 📡 invite (#near=CODE) presses its own online button so the two phones meet in the same room
  // V06 10/12: the same for the portal links (#join=CODE, #host=1, ⚡ #quick=1) — no more «tap the Online button» step
  if (/[#&](near=[A-Z]{4}|nl=1|join=[A-Z]{4}|hub=[A-Z]{4}|host=1|quick=1)/.test(location.hash || '')) addEventListener('load', function () { var n = 0; (function f() { if (window.__dsLobbyCalled) return; var b = document.querySelector('#dsnFab,[data-online],#near'); if (b) b.click(); else if (++n < 15) setTimeout(f, 600); })(); });
  // V05: an invite that lands on the page you are already on (only the #hash changes) → reload so the online button is pressed
  addEventListener('hashchange', function () { if (/[#&]near=[A-Z]{4}/.test(location.hash || '')) location.reload(); });
  // 9/12 nearby: if you chose "visible to people near me", every page quietly keeps you on the nearby radar
  try { if (localStorage.getItem('ds_near_vis') === '1' && !SAFE && !/[?&]embed/.test(location.search)) addEventListener('load', function () { setTimeout(function () { if (window.DSNear) return DSNear.listen(); var me = document.currentScript || document.querySelector('script[src*="guard.js"]'), s = document.createElement('script'); s.src = me.src.replace(/guard\.js.*$/, 'ds_nearby.js?v=V04'); s.onload = function () { if (window.DSNear) DSNear.listen(); }; document.head.appendChild(s); }, 3000); }); } catch (e) {}
  // V2.12.0: the fun layer (motion, gift chests, levels, badges, weekly top players) on every page that has this guard
  try {
    if (!SAFE && !/\/versions\//.test(location.pathname) && !document.getElementById('dsFunJs')) {
      var fs = document.currentScript, fsrc = fs && fs.src ? fs.src.replace(/guard\.js(\?.*)?$/, 'ds_fun.js?v=V10') : null;
      if (fsrc) { var f = document.createElement('script'); f.id = 'dsFunJs'; f.src = fsrc; f.async = true; (document.head || document.documentElement).appendChild(f); }
    }
  } catch (e) {}
  if (location.protocol === 'file:' || OK.test(h)) return;
  if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return; // a phone testing on the home Wi-Fi
  var REAL = 'https://aseraasaad09-oss.github.io/dinospear/';
  function block() {
    var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DINOSPEAR</title></head>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#fff;font-family:Cairo,system-ui,sans-serif;text-align:center;padding:20px">' +
      '<div><div style="font-size:64px">🦖🔒</div><h1 style="margin:8px 0">' + (en ? 'This is a copied version of DINOSPEAR' : 'دي نسخة منقولة من DINOSPEAR') + '</h1>' +
      '<p style="opacity:.8;line-height:1.7">' + (en ? 'DINOSPEAR is made by Aser Asaad. The real app is here:' : 'DINOSPEAR من عمل آسر أسعد. التطبيق الحقيقي هنا:') + '</p>' +
      '<a href="' + REAL + '" style="display:inline-block;margin-top:10px;background:#22c55e;color:#052e16;font-weight:900;padding:12px 22px;border-radius:14px;text-decoration:none">▶ DINOSPEAR</a></div></body>';
  }
  if (document.documentElement) block();
  document.addEventListener('DOMContentLoaded', block);
  setTimeout(function () { location.replace(REAL); }, 8000);
})();

// V2.39.0 (plan 1.4.1): the language is known before the first paint. An English player used to see the Arabic text for a
// moment before each page switched it. Now <html> gets lang="en" at once and the page stays hidden (only for English, at most
// 0.8 s) until its own scripts have put the English words in, so the words don't jump between the two languages.
(function () {
  try {
    if (localStorage.getItem('aser_lang') !== 'en') return;
    var de = document.documentElement; de.lang = 'en'; de.classList.add('dsLangWait');
    var st = document.createElement('style'); st.id = 'dsLangWaitCss'; st.textContent = 'html.dsLangWait body{visibility:hidden!important}';
    (document.head || de).appendChild(st);
    var done = function () { de.classList.remove('dsLangWait'); };
    var show = function () { requestAnimationFrame(function () { requestAnimationFrame(done); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
    setTimeout(done, 800);
  } catch (e) {}
})();

// V2.39.0 (plan 1.5.3): when something breaks inside a page, the player gets a short message in their language that says what
// happened and what to do, instead of a page that just stops. Once per page, never over a game's own screens, and resource or
// outside-script noise («Script error.») is ignored.
(function () {
  try {
    var shown = false, en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
    var T = function (a, b) { return en ? b : a; };
    var say = function (m) {
      m = String(m || '');
      if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return T('🌐 النت فصل أو ضعيف، فحاجة ماتحمّلتش. اتأكد من النت ودوس «إعادة تحميل».', '🌐 The internet dropped or is weak, so something did not load. Check the connection and tap «Reload».');
      if (/Quota|storage/i.test(m)) return T('💾 مساحة المتصفح اتملت. امسح شوية ألعاب أو صور قديمة من المتصفح وجرّب تاني.', '💾 The browser storage is full. Clear some old games or pictures from the browser and try again.');
      if (/WebGL|context lost|GPU/i.test(m)) return T('🎮 كارت الشاشة وقف. قلّل الجرافيك من الإعدادات ودوس «إعادة تحميل».', '🎮 The graphics stopped. Lower the graphics in Settings and tap «Reload».');
      return T('⚠️ حصلت مشكلة صغيرة في الصفحة دي. دوس «إعادة تحميل»، ولو فضلت ابعتها في لوحة الأفكار.', '⚠️ Something small went wrong on this page. Tap «Reload», and if it keeps happening send it on the ideas board.');
    };
    var show = function (msg) {
      if (shown || !document.body || window.DS_NO_ERRBAR) return; shown = true;
      var d = document.createElement('div'); d.id = 'dsErrBar'; d.setAttribute('role', 'alert'); d.dir = en ? 'ltr' : 'rtl';
      d.setAttribute('style', 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483641;max-width:min(520px,calc(100% - 20px));background:#1e1b2e;color:#fff;border:1px solid #f59e0b;border-radius:14px;padding:10px 12px;font:700 13px/1.6 Cairo,system-ui,sans-serif;display:flex;gap:8px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.45)');
      d.innerHTML = '<span style="flex:1"></span><button type="button" data-r style="border:0;border-radius:10px;background:#f59e0b;color:#111;font:800 13px Cairo,system-ui,sans-serif;padding:8px 10px;min-height:40px">' + T('إعادة تحميل', 'Reload') + '</button><button type="button" data-x aria-label="close" style="border:0;background:none;color:#fff;font-size:18px;min-width:36px;min-height:40px">✕</button>';
      d.firstChild.textContent = say(msg);
      d.querySelector('[data-r]').onclick = function () { location.reload(); };
      d.querySelector('[data-x]').onclick = function () { d.remove(); };
      document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.remove(); }, 12000);
    };
    addEventListener('error', function (e) {
      if (!e || e.target !== window && e.target && e.target !== document && e.target.tagName) return; // a missing picture or file
      var m = e.message || ''; if (!m || /^Script error\.?$/.test(m) || /ResizeObserver loop/.test(m)) return;
      if (e.filename && e.filename.indexOf(location.origin) !== 0) return; // an extension or outside script
      show(m);
    }, true);
    addEventListener('unhandledrejection', function (e) {
      var r = e && e.reason, m = r && (r.message || r) || '';
      if (/AbortError|NotAllowedError|play\(\)|The user aborted|cancel|ServiceWorker|insecure|Notification|permission/i.test(String(m))) return; // stopped sounds and cancelled loads
      show(m);
    });
  } catch (e) {}
})();

// V2.39.0 (plan 1.7.2): one graphics setting for every game. ⚙ «جودة الجرافيك» (ds_q: 0 high · 1 medium · 2 light) is applied here
// on game pages before the game starts: the screen sharpness that games read (devicePixelRatio) is capped at 2 / 1.5 / 1, and new
// 3D canvases ask for a power-saving, no-smoothing GPU on light. A game with its own quality menu still works on top of this.
(function () {
  try {
    var P = location.pathname;
    if (!/\/(games|forgotten|war|town|zone|world|planet|demo|play|portal|aserworld)\//.test(P) && !/\/app\/(city|stick|awham)\.html/.test(P)) return;
    var raw = localStorage.getItem('ds_q'), q = { high: 0, low: 2, '0': 0, '1': 1, '2': 2 }[raw];
    if (q == null) q = window.DS_DEVICE && window.DS_DEVICE.touch ? 1 : 0;
    window.DS_GFX_Q = q;
    var real = window.devicePixelRatio || 1, cap = [2, 1.5, 1][q];
    if (real > cap) { try { Object.defineProperty(window, 'devicePixelRatio', { get: function () { return cap; }, configurable: true }); } catch (e) {} }
    var gc = HTMLCanvasElement.prototype.getContext;
    if (gc && !gc.__dsQ) {
      var wrap = function (type, opt) {
        if (/^(webgl2?|experimental-webgl)$/.test(type)) {
          opt = Object.assign({}, opt || {});
          if (q === 2) { opt.antialias = false; if (!opt.powerPreference) opt.powerPreference = 'low-power'; }
          else if (q === 0 && !opt.powerPreference) opt.powerPreference = 'high-performance';
          return gc.call(this, type, opt);
        }
        return gc.apply(this, arguments);
      };
      wrap.__dsQ = true; HTMLCanvasElement.prototype.getContext = wrap;
    }
  } catch (e) {}
})();

// V05 (10/12): TV mode (remote control, big UI) on every page — only loaded on a TV or when switched on in Settings
(function () {
  try {
    var v = localStorage.getItem('ds_tv'), q = /[?&]tv=1/.test(location.search);
    if (!(v === 'on' || q || (v !== 'off' && /SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|HbbTV|BRAVIA|AFT[A-Z]|Android TV|GoogleTV|CrKey|Roku|VIDAA|Viera|AQUOS|PhilipsTV|DTV/i.test(navigator.userAgent)))) return;
    var me = document.currentScript, src = me && me.src ? me.src.replace(/guard\.js(\?.*)?$/, 'ds_tv.js?v=V01') : null; if (!src) return;
    var s = document.createElement('script'); s.src = src; s.async = true; (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

// V06 (23/12): the way to Sahra (the new app) from every page: a side tab, and a card at the end of the page
(function () {
  try {
    var me = document.currentScript, src = me && me.src ? me.src.replace(/guard\.js(\?.*)?$/, 'ds_sahra.js?v=V01') : null;
    if (!src || window.top !== window || /[?&]embed/.test(location.search)) return;
    var s = document.createElement('script'); s.src = src; s.async = true; (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

// V07 (26/12): ranks: the time you play in any game lifts your rank (visitor → emperor)
(function () {
  try {
    if (!/\/(games|forgotten|war|town|zone|world|planet|demo|play|portal|aserworld)\/|\/app\/(city|cityhall|stick|awham|ranks)\.html/.test(location.pathname) || window.top !== window) return;
    var me = document.currentScript, src = me && me.src ? me.src.replace(/guard\.js(\?.*)?$/, 'ds_rank.js?v=V01') : null; if (!src) return;
    var s = document.createElement('script'); s.src = src; s.async = true; (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
