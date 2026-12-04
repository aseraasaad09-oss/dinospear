// DINOSPEAR rotate V09 (side bar + settings tiles + only-the-game) — on phones, every game asks once: turn the screen sideways, or keep it as it is
(function () {
  var touch = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  var me = document.currentScript, noAsk = me && me.hasAttribute('data-noask'), inFrame = window.top !== window;
  // V04: every game also gets the ⚙ "move / resize controls" editor (touch_layout.js next to this file)
  try { if (me && me.src && !window.DS_TL) { var tl = document.createElement('script'); tl.src = me.src.replace(/rotate\.js(\?.*)?$/, 'touch_layout.js?v=V02'); tl.defer = true; document.head.appendChild(tl); } } catch (e) {}
  // V08: change any keyboard key in every game + ⚙ / F2 on computers (ds_keys.js next to this file)
  try { if (me && me.src && !window.DS_KEYS) { var dk = document.createElement('script'); dk.src = me.src.split('rotate.js')[0] + 'ds_keys.js?v=V02'; document.head.appendChild(dk); } } catch (e) {}
  // V05: Back button + offline mode for every game (ds_mode.js next to this file)
  try { if (me && me.src && !window.DS_MODE) { var dm = document.createElement("script"); dm.src = me.src.split("rotate.js")[0] + "ds_mode.js?v=V01"; document.head.appendChild(dm); } } catch (e) {}
  // CLIPS V02: 🎬 photo / record button in every game → drafts in app/profile.html (clip_cap.js next to this file)
  try { if (me && me.src && !window.DS_CAP) { var cc = document.createElement("script"); cc.src = me.src.split("rotate.js")[0] + "clip_cap.js?v=V02"; cc.defer = true; document.head.appendChild(cc); } } catch (e) {}
  // graphics V03: WebGL glow + colour light spill + grade for 2D canvas games (ds_fx2d.js finds the 2D canvas itself, skips three.js)
  try { if (me && me.src && !window.DS_FX2D) { var fx = document.createElement("script"); fx.src = me.src.split("rotate.js")[0] + "ds_fx2d.js?v=V03"; fx.defer = true; document.head.appendChild(fx); } } catch (e) {}
  // V07: holiday themes everywhere (season.js next to this file): birthday 9/12, Christmas, Halloween, Ramadan, Eid
  try { if (me && me.src && !window.DS_EVENTS) { var se = document.createElement('script'); se.src = me.src.split('rotate.js')[0] + 'season.js?v=V02'; se.defer = true; document.head.appendChild(se); } } catch (e) {}
  // V06: ONLINE for every game — race your friends in a room (ds_net.js next to this file). Games with their own online (hide, mm, killer, duel) skip it.
  try { var pg = (location.pathname.split("/").pop() || "").replace(/.html$/, ""); if (me && me.src && !/^(hide|mm|killer|duel)$/.test(pg)) { var dn = document.createElement("script"); dn.src = me.src.split("rotate.js")[0] + "ds_net.js?v=V01"; dn.onload = function () { if (window.DSNet && !window.DS_NO_RACE) DSNet.race({ game: "g-" + pg, title: document.title, autoTime: true }); }; document.head.appendChild(dn); } } catch (e) {}
  window.DS_rotBtn = function () {};
  window.DS_KEYS_NOBTN = true;   // V09: the side dock has the ⚙ now — ds_keys.js does not add its own button
  var BASE = (me && me.src) ? me.src.split('assets/js/')[0] : '../';
  var g0 = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, s0 = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var en0 = g0('aser_lang', 'ar') === 'en', t0 = function (a, e) { return en0 ? e : a; };

  // V09: "only the game" — hides the app around the game (home bar, lists you scroll) and goes full screen
  var focusOn = false;
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function goFull(on) {
    var el = document.documentElement;
    try {
      if (on && !fsEl()) { var f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) { var r = f.call(el); if (r && r.catch) r.catch(function () {}); } }
      if (!on && fsEl()) { var x = document.exitFullscreen || document.webkitExitFullscreen; if (x) { var r2 = x.call(document); if (r2 && r2.catch) r2.catch(function () {}); } }
    } catch (e) {}
  }
  window.DS_focus = function (on) {
    focusOn = on == null ? !focusOn : !!on;
    document.documentElement.classList.toggle('ds-focus', focusOn);
    if (inFrame) {
      var answered = false, h = function (e) { if (e.data && e.data.ds === 'focusDone') { answered = true; removeEventListener('message', h); } };
      addEventListener('message', h);
      try { parent.postMessage({ ds: 'focus', on: focusOn }, '*'); } catch (e) {}
      setTimeout(function () { removeEventListener('message', h); if (!answered) goFull(focusOn); }, 350);   // no app around us that knows "focus" → plain full screen
    } else goFull(focusOn);
    dockPaint();
  };
  addEventListener('message', function (e) { if (e.data && e.data.ds === 'focusOff' && focusOn) { focusOn = false; document.documentElement.classList.remove('ds-focus'); dockPaint(); } });
  document.addEventListener('fullscreenchange', function () { if (!inFrame && !fsEl() && focusOn) { focusOn = false; document.documentElement.classList.remove('ds-focus'); dockPaint(); } });

  // V09: restart the whole site (clears the saved copy, like a fresh install) / restart only this game
  function restartSite() {
    var p = [];
    try { if ('serviceWorker' in navigator) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) {}
    try { if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) {}
    Promise.all(p).catch(function () {}).then(function () { var w = window; try { if (inFrame && window.top.location.href) w = window.top; } catch (e) {} w.location.reload(); });
  }
  function goTop(url) { try { if (inFrame && window.top.location.href) { window.top.location.href = url; return; } } catch (e) {} location.href = url; }

  // V09: ONE settings sheet for every game — everything shows at once (tiles, no scrolling)
  window.DS_settings = function () {
    var old = document.getElementById('dsSet'); if (old) { old.remove(); return; }
    var g = g0, st = s0, t = t0;
    var kb = matchMedia('(pointer:fine)').matches || !touch;
    var nperm = ('Notification' in window) ? Notification.permission : 'none';
    var tiles = [];
    // controls first
    if (window.DS_KEYS && kb) tiles.push({ id: 'keys', ic: '⌨', l: t('تحكم الكيبورد', 'Keyboard keys'), v: t('غيّر أي زرار', 'change any key'), c: '#38bdf8', run: function () { window.DS_KEYS.open(); } });
    if (window.DS_TL && window.DS_TL.open && (touch || location.search.indexOf('tl=1') >= 0)) tiles.push({ id: 'tl', ic: '✋', l: t('أماكن التحكم', 'Control layout'), v: t('حرّك وكبّر الزراير', 'move & resize buttons'), c: '#a78bfa', run: function () { window.DS_TL.open(); } });
    if (window.DS_DESIGN) tiles.push({ id: 'design', ic: '🎨', l: t('ديزاين اللعبة', 'Game design'), v: t('عدّل الشكل', 'edit the look'), c: '#f59e0b', run: function () { window.DS_DESIGN(); } });
    tiles.push({ id: 'focus', ic: '🎯', l: t('اللعبة بس', 'Only the game'), v: focusOn ? t('شغّال', 'on') : t('يخبّي الرئيسية', 'hides the home'), on: focusOn, run: function () { window.DS_focus(); } });
    tiles.push({ id: 'rg', ic: '↺', l: t('ريستارت اللعبة', 'Restart game'), v: t('من الأول', 'from the start'), run: function () { location.reload(); } });
    tiles.push({ id: 'rs', ic: '🔄', l: t('ريستارت الموقع', 'Restart site'), v: t('يمسح النسخة القديمة', 'clears the old copy'), run: restartSite });
    tiles.push({ id: 'prof', ic: '👤', l: t('البروفايل', 'Profile'), v: t('صفحتك', 'your page'), run: function () { goTop(BASE + 'app/profile.html'); } });
    tiles.push({ id: 'notif', ic: '🔔', l: t('الإشعارات', 'Notifications'),
      v: nperm === 'none' ? t('مش مدعومة هنا', 'not supported') : nperm === 'denied' ? t('مقفولة من المتصفح', 'blocked by browser') : nperm === 'default' ? t('دوس علشان تشغّلها', 'tap to turn on') : (g('ds_notif', 'on') === 'on' ? t('شغّالة', 'on') : t('مقفولة', 'off')),
      on: nperm === 'granted' && g('ds_notif', 'on') === 'on', keep: true,
      run: function (redraw) {
        if (nperm === 'default') Notification.requestPermission().then(function (p) { if (p === 'granted') { st('ds_notif', 'on'); try { new Notification('DINOSPEAR', { body: t('الإشعارات اتشغّلت ✓', 'Notifications are on ✓'), tag: 'ds-test' }); } catch (e) {} } redraw(); });
        else if (nperm === 'granted') { st('ds_notif', g('ds_notif', 'on') === 'on' ? 'off' : 'on'); redraw(); }
      } });
    // choices (tap = next option)
    var cyc = [
      ['aser_lang', '🌐', t('اللغة', 'Language'), [['ar', 'عربي'], ['en', 'English']], 'ar', function () { try { if (inFrame) window.top.location.reload(); else location.reload(); } catch (e) { location.reload(); } }],
      ['ds_q', '📊', t('الجودة', 'Quality'), [['0', t('عالية', 'High')], ['1', t('متوسطة', 'Medium')], ['2', t('خفيفة (أسرع)', 'Light (faster)')]], touch ? '1' : '0'],
      ['ds_fx', '✨', t('الإفكتات', 'Effects'), [['1', t('شغّالة', 'On')], ['0', t('مقفولة', 'Off')]], '1'],
      ['ds_rot_btn', '📱', t('زرار لف الشاشة', 'Turn-screen button'), [['on', t('في الشريط', 'In the bar')], ['off', t('مخفي', 'Hidden')]], 'on'],
      ['ds_dock_side', '📐', t('تنسيق: مكان الشريط', 'Layout: bar side'), [['left', t('شمال', 'Left')], ['right', t('يمين', 'Right')]], 'left'],
      ['ds_keep_city', '🏙', t('المدينة 3D ورا اللعبة', '3D city behind games'), [['0', t('لأ (أسرع)', 'No (faster)')], ['1', t('أيوه', 'Yes')]], '0'],
      ['ds_events', '🎉', t('ثيمات المناسبات', 'Holiday themes'), [['on', t('شغّالة', 'On')], ['off', t('مقفولة', 'Off')]], 'on']
    ];
    cyc.forEach(function (r) {
      var cur = g(r[0], r[4]), i = Math.max(0, r[3].map(function (o) { return o[0]; }).indexOf(cur));
      tiles.push({ id: r[0], ic: r[1], l: r[2], v: r[3][i][1], keep: true, run: function (redraw) {
        var nx = r[3][(i + 1) % r[3].length][0]; st(r[0], nx);
        if (r[0] === 'ds_rot_btn' || r[0] === 'ds_dock_side') dockBuild();
        if (r[0] === 'ds_events') { try { window.DS_EVENTS && window.DS_EVENTS.apply(); } catch (er) {} }
        if (r[0] === 'ds_q' && window.DS_QUALITY) { try { window.DS_QUALITY.level = +nx; window.DS_QUALITY.apply && window.DS_QUALITY.apply(); } catch (er) {} }
        if (r[5]) { r[5](); return; }
        redraw();
      } });
    });
    var w = document.createElement('div'); w.id = 'dsSet'; w.dir = en0 ? 'ltr' : 'rtl';
    w.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(5,8,20,.74);display:flex;align-items:center;justify-content:center;padding:10px;font:700 13px system-ui,sans-serif;color:#fff';
    var css = '#dsSet .sb{background:#0f172a;border:1px solid rgba(255,255,255,.18);border-radius:20px;padding:12px;width:min(860px,100%);max-height:calc(100vh - 20px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.6)}' +
      '#dsSet .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:7px}' +
      '#dsSet .tl{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#fff;border-radius:14px;padding:8px 9px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:7px;align-items:center;text-align:start;cursor:pointer;font:inherit;min-height:52px}' +
      '#dsSet .tl:hover{border-color:#facc15}#dsSet .tl i{font-style:normal;font-size:20px;grid-row:span 2}#dsSet .tl b{font-size:12.5px;line-height:1.25}#dsSet .tl small{font-size:11px;opacity:.72;font-weight:600;line-height:1.2}' +
      '#dsSet .tl.on{border-color:#22c55e;background:rgba(34,197,94,.18)}' +
      '@media (max-height:420px){#dsSet .sg{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:5px}#dsSet .tl{min-height:44px;padding:5px 7px}#dsSet .tl i{font-size:17px}#dsSet .hd{margin-bottom:5px!important}}';
    function draw() {
      var h = '<style>' + css + '</style><div class="sb"><div class="hd" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;gap:8px"><b style="font-size:16px">⚙ ' + t('الإعدادات', 'Settings') + '</b><small style="opacity:.6;flex:1;text-align:center">' + t('F2 أو ⚙ في الشريط الجانبي', 'F2 or ⚙ in the side bar') + '</small><button type="button" data-x style="border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;width:34px;height:34px;font-size:16px;cursor:pointer">✕</button></div><div class="sg">';
      tiles.forEach(function (x, i) { h += '<button type="button" class="tl' + (x.on ? ' on' : '') + '" data-i="' + i + '"' + (x.c ? ' style="border-color:' + x.c + ';background:' + x.c + '22"' : '') + '><i>' + x.ic + '</i><b>' + x.l + '</b><small>' + x.v + '</small></button>'; });
      w.innerHTML = h + '</div></div>';
    }
    draw(); document.body.appendChild(w);
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (e.target === w || (b && b.hasAttribute('data-x'))) { w.remove(); return; } if (!b || b.dataset.i == null) return;
      var x = tiles[+b.dataset.i];
      if (x.keep) x.run(function () { w.remove(); window.DS_settings(); });
      else { w.remove(); x.run(); }
    });
  };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('dsSet')) document.getElementById('dsSet').remove(); });

  // V09: side bar on every game — one small tab "›"; tap it → "‹" + 3 buttons: turn screen / ⚙ settings / 🎯 only the game
  var dock = null, dockOpen = false;
  function dockPaint() {
    if (!dock) return;
    var right = g0('ds_dock_side', 'left') === 'right';
    var tg = dock.querySelector('[data-d=tg]'); tg.textContent = (dockOpen !== right) ? '‹' : '›';
    tg.setAttribute('aria-expanded', dockOpen);
    [].forEach.call(dock.querySelectorAll('[data-d]:not([data-d=tg])'), function (b) { b.style.display = dockOpen ? 'flex' : 'none'; });
    dock.style.opacity = dockOpen ? '1' : '.6';
    var fb = dock.querySelector('[data-d=fo]'); if (fb) fb.style.background = focusOn ? '#22c55e' : 'rgba(255,255,255,.12)';
  }
  function dockBuild() {
    var pth = location.pathname; if (window.DS_NO_DOCK || !document.body || /offline\.html$/.test(pth) || (/(\/|\/index\.html)$/.test(pth) && !/\/town\//.test(pth))) return;   // hub pages: no game bar
    if (dock) dock.remove();
    var right = g0('ds_dock_side', 'left') === 'right', y = +g0('ds_dock_y', '0.36') || 0.36;
    dock = document.createElement('div'); dock.id = 'dsDock';
    dock.style.cssText = 'position:fixed;z-index:99990;' + (right ? 'right:0;border-radius:14px 0 0 14px;' : 'left:0;border-radius:0 14px 14px 0;') + 'top:' + (y * 100) + '%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 5px;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.22);' + (right ? 'border-right:0;' : 'border-left:0;') + 'box-shadow:0 8px 22px rgba(0,0,0,.35);transition:opacity .2s;touch-action:none;font:900 16px system-ui,sans-serif';
    var B = 'width:40px;height:40px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;align-items:center;justify-content:center;padding:0;font:inherit';
    var showRot = g0('ds_rot_btn', 'on') !== 'off';
    var rotIc = touch ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M8 4h3l-1.5-1.5M8 4l1.5 1.5M16 20h-3l1.5 1.5M16 20l-1.5-1.5"/></svg>' : '⛶';
    dock.innerHTML = '<button type="button" data-d="tg" aria-label="' + t0('الشريط', 'Bar') + '" style="width:26px;height:44px;border:0;background:transparent;color:#fff;font:900 26px system-ui;cursor:pointer;padding:0;line-height:1"></button>' +
      (showRot ? '<button type="button" data-d="ro" title="' + (touch ? t0('اقلب الشاشة', 'Turn the screen') : t0('ملء الشاشة', 'Full screen')) + '" style="' + B + ';background:rgba(34,197,94,.85)">' + rotIc + '</button>' : '') +
      '<button type="button" data-d="se" title="' + t0('الإعدادات (F2)', 'Settings (F2)') + '" style="' + B + '">⚙</button>' +
      '<button type="button" data-d="ct" title="' + t0('التحكمات', 'Controls') + '" style="' + B + '">🎮</button>' +
      '<button type="button" data-d="fo" title="' + t0('اللعبة بس', 'Only the game') + '" style="' + B + '">🎯</button>';
    document.body.appendChild(dock);
    var tg = dock.querySelector('[data-d=tg]'), drag = null, lp = null;
    tg.addEventListener('pointerdown', function (e) { drag = { sy: e.clientY, y0: dock.getBoundingClientRect().top, moved: false }; try { tg.setPointerCapture(e.pointerId); } catch (er) {} clearTimeout(lp); lp = setTimeout(function () { if (drag && !drag.moved) { drag = null; window.DS_settings(); } }, 650); });
    tg.addEventListener('pointermove', function (e) { if (!drag) return; var dy = e.clientY - drag.sy; if (Math.abs(dy) > 8) drag.moved = true; if (drag.moved) { var ny = Math.max(4, Math.min(innerHeight - dock.offsetHeight - 4, drag.y0 + dy)); dock.style.top = ny + 'px'; } });
    tg.addEventListener('pointerup', function () { clearTimeout(lp); if (!drag) return; var m = drag.moved; drag = null; if (m) { s0('ds_dock_y', String(Math.max(0, Math.min(0.9, dock.getBoundingClientRect().top / innerHeight)))); return; } dockOpen = !dockOpen; dockPaint(); });
    dock.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]'); if (!b || b.dataset.d === 'tg') return;
      if (b.dataset.d === 'se') window.DS_settings();
      else if (b.dataset.d === 'fo') window.DS_focus();
      else if (b.dataset.d === 'ct') { if (touch && window.DS_TL && window.DS_TL.open) window.DS_TL.open(); else if (window.DS_KEYS) window.DS_KEYS.open(); else window.DS_settings(); }
      else if (b.dataset.d === 'ro') { if (touch && window.DS_rotTap) window.DS_rotTap(); else goFull(!fsEl()); }
    });
    dockPaint();
  }
  window.DS_dock = dockBuild;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dockBuild); else dockBuild();
  if (!touch) return;
  var KEY = 'ds_rotate_choice'; // 'land' | 'keep' — remembered for this visit only
  var en = (document.documentElement.lang || 'ar').indexOf('en') === 0;
  try { en = (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang') || (en ? 'en' : 'ar')) === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var dW = Object.getOwnPropertyDescriptor(window, 'innerWidth') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerWidth');
  var dH = Object.getOwnPropertyDescriptor(window, 'innerHeight') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight');
  var RW = function () { return dW && dW.get ? dW.get.call(window) : document.documentElement.clientWidth; };
  var RH = function () { return dH && dH.get ? dH.get.call(window) : document.documentElement.clientHeight; };
  var portrait = function () { return RH() > RW(); };
  var get = function () { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } };
  var set = function (v) { try { sessionStorage.setItem(KEY, v); } catch (e) {} };

  function lockLand() {
    // V02: inside the app (an iframe) the page around us must go full screen and turn, or the phone ignores it
    if (inFrame) return new Promise(function (res) {
      var done = false, on = function (e) { if (e.data && e.data.ds === 'rotDone') { done = true; removeEventListener('message', on); res(!!e.data.ok); } };
      addEventListener('message', on); try { parent.postMessage({ ds: 'rot' }, '*'); } catch (e) { res(false); }
      setTimeout(function () { if (!done) { removeEventListener('message', on); res(false); } }, 1500);
    });
    var el = document.documentElement, fs = el.requestFullscreen || el.webkitRequestFullscreen;
    var p = fs ? Promise.resolve(fs.call(el)).catch(function () {}) : Promise.resolve();
    return p.then(function () {
      if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape').then(function () { return true; }).catch(function () { return false; });
      return false;
    });
  }

  // V03: when the phone will not turn by itself (iPhone, auto-rotate off, inside the app) we turn the PAGE sideways:
  // the whole game is drawn rotated, and touches/sizes are translated so joysticks, buttons and the camera still work.
  var softOn = false, patched = false;
  function patchOnce() {
    if (patched) return; patched = true;
    var on = function () { return softOn && portrait(); };
    try {
      Object.defineProperty(window, 'innerWidth', { configurable: true, get: function () { return on() ? RH() : RW(); } });
      Object.defineProperty(window, 'innerHeight', { configurable: true, get: function () { return on() ? RW() : RH(); } });
    } catch (e) {}
    [[window.MouseEvent, 'clientX', 'clientY'], [window.Touch, 'clientX', 'clientY'], [window.MouseEvent, 'pageX', 'pageY'], [window.Touch, 'pageX', 'pageY']].forEach(function (a) {
      var P = a[0] && a[0].prototype; if (!P) return;
      var gx = Object.getOwnPropertyDescriptor(P, a[1]), gy = Object.getOwnPropertyDescriptor(P, a[2]); if (!gx || !gy || !gx.get) return;
      Object.defineProperty(P, a[1], { configurable: true, get: function () { return on() ? gy.get.call(this) : gx.get.call(this); } });
      Object.defineProperty(P, a[2], { configurable: true, get: function () { return on() ? RW() - gx.get.call(this) : gy.get.call(this); } });
    });
    var mx = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'movementX'), my = Object.getOwnPropertyDescriptor(MouseEvent.prototype, 'movementY');
    if (mx && my && mx.get) {
      Object.defineProperty(MouseEvent.prototype, 'movementX', { configurable: true, get: function () { return on() ? my.get.call(this) : mx.get.call(this); } });
      Object.defineProperty(MouseEvent.prototype, 'movementY', { configurable: true, get: function () { return on() ? -mx.get.call(this) : my.get.call(this); } });
    }
    var gb = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      var r = gb.call(this); if (!on()) return r;
      var W = RW(), L = r.top, T = W - r.right, w = r.height, h = r.width;
      return { left: L, top: T, right: L + w, bottom: T + h, width: w, height: h, x: L, y: T, toJSON: function () { return this; } };
    };
  }
  function softApply() {
    var b = document.body; if (!b) return;
    var want = softOn && portrait();
    if (want) {
      var W = RW(), H = RH();
      b.style.cssText += ';position:fixed!important;top:0!important;left:0!important;margin:0!important;width:' + H + 'px!important;height:' + W + 'px!important;transform-origin:0 0!important;transform:translateX(' + W + 'px) rotate(90deg)!important;overflow:hidden!important';
      document.documentElement.style.overflow = 'hidden';
    } else { ['position', 'top', 'left', 'margin', 'width', 'height', 'transform-origin', 'transform', 'overflow'].forEach(function (k) { b.style.removeProperty(k); }); }
    dispatchEvent(new Event('resize'));
  }
  function soft(v) {
    if (!inFrame && window.DS_frameLand && window.DS_frameLand(v !== false)) { softOn = v !== false; return; }   // the app: turn only the open game/town
    patchOnce(); softOn = v !== false; softApply();
    try { sessionStorage.setItem('ds_soft' + location.pathname, softOn ? '1' : ''); } catch (e) {}
  }
  addEventListener('orientationchange', function () { setTimeout(function () { if (softOn) softApply(); }, 300); });
  var lastP = null; addEventListener('resize', function () { var p = portrait(); if (softOn && p !== lastP) { lastP = p; softApply(); } });
  window.DS_softLand = soft;
  function hint() { soft(true); }
  function hintOld() {
    var h = document.getElementById('dsTurn');
    if (!h) {
      h = document.createElement('div'); h.id = 'dsTurn';
      h.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(11,16,32,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;font:800 18px system-ui,sans-serif';
      h.innerHTML = '<svg width="86" height="86" viewBox="0 0 24 24" fill="none" stroke="#86efac" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="2" width="10" height="20" rx="2" transform="rotate(-90 12 12)"/><path d="M4 7a8 8 0 0 1 6-4M20 17a8 8 0 0 1-6 4"/></svg>';
      var t = document.createElement('div'); t.textContent = T('لف الموبايل بالعرض', 'Turn your phone sideways'); h.appendChild(t);
      var s = document.createElement('div'); s.style.cssText = 'font-weight:500;font-size:14px;opacity:.8;max-width:320px;line-height:1.6';
      s.textContent = ios ? T('لو الشاشة مش بتلف: افتح مركز التحكم وقفّل «قفل الاتجاه» 🔒', 'If it does not turn: open Control Center and switch off “Orientation Lock” 🔒') : T('لو مش بتلف: شغّل «التدوير التلقائي» من فوق', 'If it does not turn: switch on “Auto-rotate” at the top');
      h.appendChild(s);
      var k = document.createElement('button'); k.type = 'button'; k.textContent = T('خليها عمودي', 'Keep it upright');
      k.style.cssText = 'margin-top:6px;padding:12px 20px;border-radius:14px;border:0;background:rgba(255,255,255,.15);color:#fff;font:800 15px system-ui,sans-serif';
      k.onclick = function () { set('keep'); h.remove(); };
      h.appendChild(k); document.body.appendChild(h);
    }
    var chk = function () { if (!portrait() && h.parentNode) h.remove(); };
    addEventListener('resize', chk); addEventListener('orientationchange', function () { setTimeout(chk, 300); });
  }
  function ask() {
    if (!portrait() || document.getElementById('dsRot')) return;
    var c = get(); if (c === 'keep') return;
    if (c === 'land') { lockLand().then(function (ok) { if (!ok && portrait()) hint(); }); return; }
    var w = document.createElement('div'); w.id = 'dsRot';
    w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(11,16,32,.88);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif';
    var box = document.createElement('div');
    box.style.cssText = 'background:#0f172a;border:2px solid #22c55e;border-radius:22px;padding:20px;max-width:340px;width:100%;color:#fff;text-align:center';
    box.innerHTML = '<svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#86efac" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 12h1M16 12h1M12 3v2M12 19v2"/></svg>';
    var h = document.createElement('div'); h.style.cssText = 'font-weight:900;font-size:19px;margin:6px 0'; h.textContent = T('تلعب والشاشة بالعرض؟', 'Play with the screen sideways?'); box.appendChild(h);
    var p = document.createElement('div'); p.style.cssText = 'opacity:.85;font-size:14.5px;line-height:1.6;margin-bottom:14px'; p.textContent = T('اللعب بالعرض أسهل بكتير: الجويستيك في إيد والزراير في الإيد التانية.', 'Sideways is much easier: joystick in one hand, buttons in the other.'); box.appendChild(p);
    var b1 = document.createElement('button'); b1.type = 'button'; b1.textContent = T('اقلب الشاشة', 'Turn the screen');
    b1.style.cssText = 'display:block;width:100%;padding:14px;border-radius:14px;border:0;background:#22c55e;color:#06210f;font:900 16px system-ui,sans-serif;margin-bottom:8px';
    var b2 = document.createElement('button'); b2.type = 'button'; b2.textContent = T('سيبها كده', 'Keep it like this');
    b2.style.cssText = 'display:block;width:100%;padding:12px;border-radius:14px;border:0;background:rgba(255,255,255,.12);color:#fff;font:800 15px system-ui,sans-serif';
    b1.onclick = function () { set('land'); w.remove(); lockLand().then(function (ok) { if (!ok && portrait()) hint(); }); };
    b2.onclick = function () { set('keep'); w.remove(); };
    box.appendChild(b1); box.appendChild(b2); w.appendChild(box); document.body.appendChild(w);
  }
  window.DS_askRotate = ask;
  // V13: a round button you can drag anywhere; one tap turns the screen (turn it on in Settings)
  function unlock() {
    try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
    var ex = document.exitFullscreen || document.webkitExitFullscreen; if (document.fullscreenElement || document.webkitFullscreenElement) try { ex.call(document); } catch (e) {}
  }
  // V09: the turn-screen action now lives in the side bar (DS_dock above): one tap turns the screen, again turns it back
  window.DS_rotTap = function () {
    if (softOn) { soft(false); set('keep'); }
    else if (!portrait() || document.fullscreenElement || document.webkitFullscreenElement) { unlock(); set('keep'); }
    else { set('land'); lockLand().then(function (ok) { if (!ok && portrait()) hint(); }); }
  };
  window.DS_rotBtn = function () { if (window.DS_dock) window.DS_dock(); };
  function boot() { var sv = ''; try { sv = sessionStorage.getItem('ds_soft' + location.pathname); } catch (e) {} if (sv && portrait()) soft(true); }   // V04: never pops up a question — the side bar turns the screen any time
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
