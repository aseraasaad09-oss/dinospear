// DINOSPEAR rotate V10 (corner arrow bar + settings tiles + only-the-game) — on phones, every game asks once: turn the screen sideways, or keep it as it is
// motion setting (⚙ → 🎞️): 'less' stops CSS animations and the falling particles for people whose screens struggle
(function () { try { if (localStorage.getItem('ds_motion') === 'less') { window.DS_LESS_MOTION = true; var st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}'; (document.head || document.documentElement).appendChild(st); } } catch (e) {} })();
(function () {
  var touch = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  var me = document.currentScript, noAsk = me && me.hasAttribute('data-noask'), inFrame = window.top !== window;
  try { if (me && me.src && !noAsk && !window.DS_GAME) window.DS_GAME = true; if (me && me.src && !window.DS_LOOK) { var lk = document.createElement('script'); lk.src = me.src.replace(/rotate\.js(\?.*)?$/, 'ds_look.js?v=V11'); (document.head || document.documentElement).appendChild(lk); } } catch (e) {}   // V2.24.0: ⚙ Settings center look
  // V04: every game also gets the ⚙ "move / resize controls" editor (touch_layout.js next to this file)
  try { if (me && me.src && !window.DS_TL) { var tl = document.createElement('script'); tl.src = me.src.replace(/rotate\.js(\?.*)?$/, 'touch_layout.js?v=V67'); tl.defer = true; document.head.appendChild(tl); } } catch (e) {}
  // V08: change any keyboard key in every game + ⚙ / F2 on computers (ds_keys.js next to this file)
  try { if (me && me.src && !window.DS_KEYS) { var dk = document.createElement('script'); dk.src = me.src.split('rotate.js')[0] + 'ds_keys.js?v=V02'; document.head.appendChild(dk); } } catch (e) {}
  // 👤 visitor account (ds_guest.js): no prizes while a visitor plays, ends after 3 days (V2.30.0)
  try { if (me && me.src && !window.DS_GUEST_API) { var gu = document.createElement('script'); gu.src = me.src.split('rotate.js')[0] + 'ds_guest.js?v=V02'; document.head.appendChild(gu); } } catch (e) {}
  // 🔄 same account on every device (ds_sync.js)
  try { if (me && me.src && !window.DS_SYNC) { var sy = document.createElement('script'); sy.src = me.src.split('rotate.js')[0] + 'ds_sync.js?v=V03'; document.head.appendChild(sy); } } catch (e) {}
  // V05: Back button + offline mode for every game (ds_mode.js next to this file)
  try { if (me && me.src && !window.DS_MODE) { var dm = document.createElement("script"); dm.src = me.src.split("rotate.js")[0] + "ds_mode.js?v=V01"; document.head.appendChild(dm); } } catch (e) {}
  // CLIPS V02: 🎬 photo / record button in every game → drafts in app/profile.html (clip_cap.js next to this file)
  try { if (me && me.src && !window.DS_CAP) { var cc = document.createElement("script"); cc.src = me.src.split("rotate.js")[0] + "clip_cap.js?v=V02"; cc.defer = true; document.head.appendChild(cc); } } catch (e) {}
  // graphics V03: WebGL glow + colour light spill + grade for 2D canvas games (ds_fx2d.js finds the 2D canvas itself, skips three.js)
  try { if (me && me.src && !window.DS_FX2D) { var fx = document.createElement("script"); fx.src = me.src.split("rotate.js")[0] + "ds_fx2d.js?v=V03"; fx.defer = true; document.head.appendChild(fx); } } catch (e) {}
  // V07: holiday themes everywhere (season.js next to this file): birthday 9/12, Christmas, Halloween, Ramadan, Eid
  try { if (me && me.src && !window.DS_EVENTS) { var se = document.createElement('script'); se.src = me.src.split('rotate.js')[0] + 'season.js?v=V04'; se.defer = true; document.head.appendChild(se); } } catch (e) {}
  // 9/12: random luck events inside every game (ds_luck.js next to this file; runs on the phone only, no server)
  try { if (me && me.src && !window.DS_LUCK_ON && !inFrame && !(/\/(index\.html)?$/.test(location.pathname) && !/\/games\//.test(location.pathname))) { var lk = document.createElement('script'); lk.src = me.src.split('rotate.js')[0] + 'ds_luck.js?v=V01'; lk.defer = true; document.head.appendChild(lk); } } catch (e) {}
  // V06: ONLINE for every game — race your friends in a room (ds_net.js next to this file). Games with their own online (hide, mm, killer, duel) skip it.
  try { var pg = (location.pathname.split("/").pop() || "").replace(/.html$/, ""); var home = me && me.src && location.href.split(/[?#]/)[0].replace(/[^\/]*$/, "") === me.src.split("assets/js/")[0];   // 9/12: the home page is not a game, so no floating 🌐 race button over the logo
  if (me && me.src && !home && !/^(hide|mm|killer|duel)$/.test(pg)) { var dn = document.createElement("script"); dn.src = me.src.split("rotate.js")[0] + "ds_net.js?v=V13"; dn.onload = function () { if (window.DSNet && !window.DS_NO_RACE) DSNet.race({ game: "g-" + pg, title: document.title, autoTime: true }); }; document.head.appendChild(dn); } } catch (e) {}
  window.DS_rotBtn = function () {};
  window.DS_KEYS_NOBTN = true;   // V09: the side dock has the ⚙ now — ds_keys.js does not add its own button
  var BASE = (me && me.src) ? me.src.split('assets/js/')[0] : '../';
  // V2.12.0: the fun layer (motion, gift chests, levels, badges, weekly top players) on every game page
  (function () { if (window.DSFun || document.getElementById('dsFunJs')) return; var f = document.createElement('script'); f.id = 'dsFunJs'; f.src = BASE + 'assets/js/ds_fun.js?v=V10'; f.defer = true; (document.head || document.documentElement).appendChild(f); })();
  (function () { if (window.DSIcons || document.getElementById('dsIconsJs')) return; var f = document.createElement('script'); f.id = 'dsIconsJs'; f.src = BASE + 'assets/js/ds_icons.js?v=V01'; f.defer = true; (document.head || document.documentElement).appendChild(f); })();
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
    try { if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("aserworld-") !== 0; }).map(function (k) { return caches.delete(k); })); })); } catch (e) {}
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
    tiles.push({ id: 'center', ic: '⚙', l: t('مركز الإعدادات', 'Settings center'), v: t('+50 إعداد: الشكل وراحة العين ووقت اللعب', '50+ settings: look, eyes, play time'), c: '#facc15', run: function () { goTop(BASE + 'app/settings.html'); } });   // V2.24.0
    // controls first
    if (window.DS_KEYS && kb) tiles.push({ id: 'keys', ic: '⌨', l: t('تحكم الكيبورد', 'Keyboard keys'), v: t('غيّر أي زرار', 'change any key'), c: '#38bdf8', run: function () { window.DS_KEYS.open(); } });
    if (window.DS_TL && window.DS_TL.open && (touch || location.search.indexOf('tl=1') >= 0)) tiles.push({ id: 'tl', ic: '✋', l: t('أماكن التحكم', 'Control layout'), v: t('حرّك وكبّر الزراير', 'move & resize buttons'), c: '#a78bfa', run: function () { window.DS_TL.open(); } });
    if (window.DS_DESIGN) tiles.push({ id: 'design', ic: '🎨', l: t('ديزاين اللعبة', 'Game design'), v: t('عدّل الشكل', 'edit the look'), c: '#f59e0b', run: function () { window.DS_DESIGN(); } });
    tiles.push({ id: 'focus', ic: '🎯', l: t('اللعبة بس', 'Only the game'), v: focusOn ? t('شغّال', 'on') : t('يخبّي الرئيسية', 'hides the home'), on: focusOn, run: function () { window.DS_focus(); } });
    tiles.push({ id: 'tm', ic: '⏳', l: t('تايمر الإيفنت', 'Event timer'), v: g('ds_timer_off', '0') === '1' ? t('متشال — كله مفتوح', 'off — all open') : t('شغّال · دوس تشيله', 'on · tap to remove'), on: g('ds_timer_off', '0') === '1', run: function () { if (window.DSTimer) return window.DSTimer.open(); var sc = document.createElement('script'); sc.src = BASE + 'assets/js/ds_timer.js?v=V01'; sc.onload = function () { window.DSTimer && window.DSTimer.open(); }; document.head.appendChild(sc); } });
    tiles.push({ id: 'near', ic: '📡', l: t('أقرب جهاز ليا', 'Nearest device'), v: t('نفس الشبكة أو شبكة صغيرة', 'same network or a small one'), c: '#22c55e', run: function () { function go() { window.DSNear.radar(); } if (window.DSNear && window.DSNear.find) return go(); var sc = document.createElement('script'); sc.src = BASE + 'assets/js/ds_nearby.js?v=V04'; sc.onload = go; document.head.appendChild(sc); } });
    tiles.push({ id: 'fxall', ic: '🧹', l: t('شيل كل المؤثرات', 'Remove all effects'), v: g('ds_fx', '1') === '0' && g('ds_events', 'on') === 'off' ? t('متشالة · دوس ترجّعها', 'removed · tap to bring back') : t('جرافيك + مناسبات + عيد ميلاد', 'graphics + holidays + birthday'), on: g('ds_fx', '1') === '0' && g('ds_events', 'on') === 'off', run: function () { var off = !(g('ds_fx', '1') === '0' && g('ds_events', 'on') === 'off'); st('ds_fx', off ? '0' : '1'); st('ds_events', off ? 'off' : 'on'); st('ds_bday', off ? 'off' : 'on'); location.reload(); } });
    tiles.push({ id: 'cal', ic: '📅', l: t('مواعيد الإيفنتات', 'Event dates'), v: t('إمتى الإيفنت الجاي', 'when is the next one'), c: '#f472b6', run: function () { window.DS_calendar(); } });
    tiles.push({ id: 'rg', ic: '↺', l: t('ريستارت اللعبة', 'Restart game'), v: t('من الأول', 'from the start'), run: function () { location.reload(); } });
    tiles.push({ id: 'rs', ic: '🔄', l: t('ريستارت الموقع', 'Restart site'), v: t('يمسح النسخة القديمة', 'clears the old copy'), run: restartSite });
    tiles.push({ id: 'fps', ic: '📊', l: t('عداد الفريمات', 'Frames counter'), v: g('ds_fps', 'off') === 'on' ? t('شغّال · اسحبه لأي مكان', 'on · drag it anywhere') : t('مقفول', 'off'), on: g('ds_fps', 'off') === 'on', run: function () { if (window.DSFun) window.DSFun.fps(); } });
    tiles.push({ id: 'fun', ic: '🎁', l: t('جوايزي ومستوايا', 'My rewards & level'), v: t('صناديق + إنجازات + الأوائل', 'chests + badges + top'), c: '#facc15', run: function () { if (window.DSFun) window.DSFun.open('me'); } });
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
      ['ds_fx', '✨', t('الجرافيك السينمائي (3D)', 'Cinema graphics (3D)'), [['1', t('شغّال', 'On')], ['0', t('مقفول (أسرع)', 'Off (faster)')]], '1'],
      ['ds_motion', '🎞️', t('الحركة والأنيميشن', 'Motion & animation'), [['full', t('كاملة', 'Full')], ['less', t('قليلة (أريح)', 'Less (calmer)')]], 'full', function () { location.reload(); }],
      ['ds_bday', '🎂', t('تأثيرات عيد الميلاد', 'Birthday effects'), [['on', t('شغّالة', 'On')], ['off', t('مقفولة', 'Off')]], 'on', function () { location.reload(); }],
      ['ds_vol_fx', '🔊', t('صوت المؤثرات', 'Sound effects'), [['1', t('عالي 100%', 'Loud 100%')], ['0.6', t('متوسط 60%', 'Medium 60%')], ['0.3', t('واطي 30%', 'Low 30%')], ['0.1', t('واطي جدًا 10%', 'Very low 10%')], ['0', t('مقفول', 'Off')]], '1'],
      ['ds_vol_mu', '🎵', t('صوت المزيكا والفيديو', 'Music & video sound'), [['1', t('عالي 100%', 'Loud 100%')], ['0.6', t('متوسط 60%', 'Medium 60%')], ['0.3', t('واطي 30%', 'Low 30%')], ['0.1', t('واطي جدًا 10%', 'Very low 10%')], ['0', t('مقفول', 'Off')]], '1'],
      ['ds_play_mode', '📶', t('طريقة اللعب مع الناس', 'Play with people'), [['on', t('🌐 أونلاين', '🌐 Online')], ['near', t('📶 قريب مني (زي البلوتوث)', '📶 Nearby (like Bluetooth)')], ['off', t('📴 أوفلاين', '📴 Offline')]], 'on', function () { try { if (localStorage.getItem('ds_play_mode') === 'off') sessionStorage.setItem('ds_offline', '1'); else sessionStorage.removeItem('ds_offline'); } catch (e) {} location.reload(); }],
      ['ds_big', '🔘', t('حجم التحكمات', 'Control size'), [['1', t('عادي', 'Normal')], ['1.2', t('كبير', 'Big')], ['1.4', t('كبير جدًا', 'Very big')]], touch ? '1.2' : '1'],
      ['ds_rot_btn', '📱', t('زرار لف الشاشة', 'Turn-screen button'), [['on', t('في الشريط', 'In the bar')], ['off', t('مخفي', 'Hidden')]], 'on'],
      ['ds_dock_side', '📐', t('تنسيق: مكان الشريط', 'Layout: bar side'), [['right', t('يمين', 'Right')], ['left', t('شمال', 'Left')]], 'right'],
      ['ds_keep_city', '🏙', t('المدينة 3D ورا اللعبة', '3D city behind games'), [['0', t('لأ (أسرع)', 'No (faster)')], ['1', t('أيوه', 'Yes')]], '0'],
      ['ds_events', '🎉', t('ثيمات المناسبات', 'Holiday themes'), [['on', t('شغّالة', 'On')], ['off', t('مقفولة', 'Off')]], 'on']
    ];
    cyc.forEach(function (r) {
      var cur = g(r[0], r[4]), i = Math.max(0, r[3].map(function (o) { return o[0]; }).indexOf(cur));
      tiles.push({ id: r[0], ic: r[1], l: r[2], v: r[3][i][1], keep: true, run: function (redraw) {
        var nx = r[3][(i + 1) % r[3].length][0]; st(r[0], nx);
        if (r[0] === 'ds_rot_btn' || r[0] === 'ds_dock_side') dockBuild();
        if (r[0] === 'ds_vol_fx' || r[0] === 'ds_vol_mu') { try { window.DS_SND.apply(); } catch (er) {} }
        if (r[0] === 'ds_big') { try { window.DS_TL && window.DS_TL.big && window.DS_TL.big(); } catch (er) {} }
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
      var h = '<style>' + css + '</style><div class="sb"><div class="hd" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;gap:8px"><b style="font-size:16px">⚙ ' + t('الإعدادات', 'Settings') + '</b><small style="opacity:.6;flex:1;text-align:center">' + t('F2 أو ⚙ من السهم اللي فوق', 'F2 or ⚙ from the arrow at the top') + '</small><button type="button" data-x style="border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:10px;width:34px;height:34px;font-size:16px;cursor:pointer">✕</button></div><div class="sg">';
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

  // V10: corner bar on every game — ONE arrow button "‹" at the top corner; tap it → "›" and the icons slide out:
  // turn screen / ⚙ settings / 🎮 controls / 🎯 only the game / 🌐 online. It sits on the page (scrolls with it), never stuck in the middle.
  var dock = null, dockOpen = false;
  var SV = function (p) { return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    ro: touch ? SV('<rect x="3" y="7.5" width="13" height="9" rx="2"/><path d="M19.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 15.5l1.6-.2M19.5 15.5l.3 1.6"/><path d="M7 4.5h5"/>') : SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    se: SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    ct: SV('<path d="M6 8h12a4 4 0 0 1 4 4.5l-.6 3.6a2.4 2.4 0 0 1-4.3 1L15.6 15H8.4l-1.5 2.1a2.4 2.4 0 0 1-4.3-1L2 12.5A4 4 0 0 1 6 8z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".6" fill="currentColor"/><circle cx="18" cy="13.5" r=".6" fill="currentColor"/>'),
    fo: SV('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
    on: SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>')
  };
  var CHEV = function (left) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (left ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; };
  function dockCss() {
    if (document.getElementById('dsDockCss')) return;
    var s = document.createElement('style'); s.id = 'dsDockCss';
    s.textContent = '#dsDock{position:absolute;z-index:99990;display:flex;align-items:center;gap:6px;padding:5px;border-radius:16px;background:linear-gradient(180deg,rgba(30,41,59,.92),rgba(15,23,42,.92));border:1px solid rgba(255,255,255,.2);box-shadow:0 8px 24px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.12);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);touch-action:none;transition:opacity .2s;font:900 16px system-ui,sans-serif;direction:ltr}' +
      '#dsDock.r{flex-direction:row-reverse}#dsDock:not(.op){opacity:.78}' +
      '#dsDock button{width:42px;height:42px;border-radius:13px;border:1px solid rgba(255,255,255,.16);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 0 rgba(0,0,0,.35);transition:transform .12s,background .15s,border-color .15s;-webkit-tap-highlight-color:transparent}' +
      '#dsDock button:hover{border-color:#facc15}#dsDock button:active{transform:scale(.9)}#dsDock button:focus-visible{outline:2px solid #facc15;outline-offset:2px}' +
      '#dsDock [data-d=tg]{width:36px;background:linear-gradient(180deg,#22c55e,#15803d);border-color:rgba(255,255,255,.35)}' +
      '#dsDock [data-d=ro]{background:linear-gradient(180deg,#38bdf8,#0369a1)}#dsDock [data-d=on]{background:linear-gradient(180deg,#3b82f6,#1d4ed8)}' +
      '#dsDock .x{display:none}#dsDock.op .x{display:flex;animation:dsDkIn .18s ease-out both}#dsDock button.lit{background:linear-gradient(180deg,#22c55e,#15803d)}' +
      '@keyframes dsDkIn{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}' +
      'html.ds-dock .dsn-fab{display:none!important}' +
      // the 🎬 clips button (clip_cap.js) lives under the bar: shown only while the bar is open (or while recording, so you can stop it)
      'html.ds-dock #dscap{position:absolute!important;transform:none!important;flex-direction:row!important;display:none!important}html.ds-dock #dscap.rec,html.ds-dock.ds-dkop #dscap{display:flex!important}html.ds-dock #dscap .more{flex-direction:row!important}html.ds-dock #dscap.l{flex-direction:row-reverse!important}' +
      '@media (max-height:420px){#dsDock button{width:36px;height:36px;border-radius:11px}#dsDock [data-d=tg]{width:30px}#dsDock{gap:4px;padding:4px}}';
    document.head.appendChild(s);
  }
  function dockPaint() {
    if (!dock) return;
    var right = g0('ds_dock_side', 'right') === 'right';
    var tg = dock.querySelector('[data-d=tg]'); tg.innerHTML = CHEV(dockOpen !== right);   // closed: arrow points inward ("‹" on the right) — open: it turns around
    tg.setAttribute('aria-expanded', dockOpen); tg.title = dockOpen ? t0('اقفل', 'Close') : t0('افتح الأيقونات', 'Open the icons');
    dock.classList.toggle('op', dockOpen); document.documentElement.classList.toggle('ds-dkop', dockOpen); dockSub();
    var fb = dock.querySelector('[data-d=fo]'); if (fb) fb.classList.toggle('lit', focusOn);
    var nb = dock.querySelector('[data-d=on]'); if (nb) nb.classList.toggle('lit', !!(window.DSNet && DSNet.racing && DSNet.racing()));
  }
  function dockSub() {   // keep the 🎬 row right under the bar, on the same side
    var c = document.getElementById('dscap'); if (!c || !dock) return;
    var right = g0('ds_dock_side', 'right') === 'right';
    c.style.top = (dock.offsetTop + dock.offsetHeight + 6) + 'px'; c.classList.toggle('l', !right);
    c.style.right = right ? dock.style.right : 'auto'; c.style.left = right ? 'auto' : dock.style.left;
  }
  function dockPlace() {
    if (!dock) return;
    var right = g0('ds_dock_side', 'right') === 'right', y = Math.max(0, +g0('ds_dock_top', '8') || 0);
    dock.style.top = 'calc(' + y + 'px + env(safe-area-inset-top))';
    dock.style.left = right ? 'auto' : 'calc(6px + env(safe-area-inset-left))'; dock.style.right = right ? 'calc(6px + env(safe-area-inset-right))' : 'auto';
  }
  function dockBuild() {
    var pth = location.pathname; if (window.DS_NO_DOCK || !document.body || /offline\.html$/.test(pth) || (/(\/|\/index\.html)$/.test(pth) && !/\/town\//.test(pth))) return;   // hub pages: no game bar
    dockCss(); if (dock) dock.remove();
    document.documentElement.classList.add('ds-dock');
    var right = g0('ds_dock_side', 'right') === 'right';
    dock = document.createElement('div'); dock.id = 'dsDock'; if (right) dock.className = 'r';
    var showRot = g0('ds_rot_btn', 'on') !== 'off', hasNet = !!document.getElementById('dsnFab');
    var bt = function (id, tip, ic) { return '<button type="button" class="x" data-d="' + id + '" title="' + tip + '" aria-label="' + tip + '">' + ic + '</button>'; };
    dock.innerHTML = '<button type="button" data-d="tg" aria-label="' + t0('الأيقونات', 'Icons') + '"></button>' +
      (showRot ? bt('ro', touch ? t0('اقلب الشاشة', 'Turn the screen') : t0('ملء الشاشة', 'Full screen'), IC.ro) : '') +
      bt('se', t0('الإعدادات (F2)', 'Settings (F2)'), IC.se) +
      bt('ct', t0('التحكمات', 'Controls'), IC.ct) +
      bt('fo', t0('اللعبة بس', 'Only the game'), IC.fo) +
      (hasNet ? bt('on', t0('أونلاين', 'Online'), IC.on) : '');
    document.body.appendChild(dock); dockPlace();
    // the arrow: tap = open/close · drag up/down = move the bar · hold = settings
    var tg = dock.querySelector('[data-d=tg]'), drag = null, lp = null;
    tg.addEventListener('pointerdown', function (e) { drag = { sy: e.clientY, y0: dock.offsetTop, moved: false }; try { tg.setPointerCapture(e.pointerId); } catch (er) {} clearTimeout(lp); lp = setTimeout(function () { if (drag && !drag.moved) { drag = null; window.DS_settings(); } }, 650); });
    tg.addEventListener('pointermove', function (e) { if (!drag) return; var dy = e.clientY - drag.sy; if (Math.abs(dy) > 8) drag.moved = true; if (drag.moved) { var ny = Math.max(0, Math.min(Math.max(document.documentElement.scrollHeight, innerHeight) - dock.offsetHeight - 4, drag.y0 + dy)); dock.style.top = ny + 'px'; dockSub(); } });
    tg.addEventListener('pointerup', function () { clearTimeout(lp); if (!drag) return; var m = drag.moved; drag = null; if (m) { s0('ds_dock_top', String(Math.round(dock.offsetTop))); return; } dockOpen = !dockOpen; dockPaint(); });
    dock.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]'); if (!b || b.dataset.d === 'tg') return;
      if (b.dataset.d === 'se') window.DS_settings();
      else if (b.dataset.d === 'fo') window.DS_focus();
      else if (b.dataset.d === 'ct') { if (touch && window.DS_TL && window.DS_TL.open) window.DS_TL.open(); else if (window.DS_KEYS) window.DS_KEYS.open(); else window.DS_settings(); }
      else if (b.dataset.d === 'ro') { if (touch && window.DS_rotTap) window.DS_rotTap(); else goFull(!fsEl()); }
      else if (b.dataset.d === 'on') { var bd = document.getElementById('dsnBoard'), f = document.getElementById('dsnFab'); if (bd) bd.hidden = !bd.hidden; else if (f) f.click(); }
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

// ---------- V912e: sound settings (effects / music) + event dates ----------
// Effects = everything made with WebAudio (every game makes its own AudioContext): each context gets one master gain
// in front of its speakers. Music & video = <audio>/<video> tags. Saved in ds_vol_fx / ds_vol_mu (1, 0.5, 0).
(function () {
  'use strict';
  var val = function (k) { var v = 1; try { v = parseFloat(localStorage.getItem(k)); } catch (e) {} return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); };
  var gains = [], BA = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
  try {
    var d = BA && Object.getOwnPropertyDescriptor(BA.prototype, 'destination');
    if (d && d.get && d.configurable) Object.defineProperty(BA.prototype, 'destination', { configurable: true, enumerable: true, get: function () {
      if (this.__dsM) return this.__dsM;
      var real = d.get.call(this);
      try { if (typeof OfflineAudioContext !== 'undefined' && this instanceof OfflineAudioContext) return real; var g = this.createGain(); g.gain.value = val('ds_vol_fx'); g.connect(real); g.maxChannelCount = real.maxChannelCount; this.__dsM = g; gains.push(g); return g; } catch (e) { return real; }
    } });
  } catch (e) {}
  function media() { var v = val('ds_vol_mu'); document.querySelectorAll('audio,video').forEach(function (m) { if (m.dataset.dsV0 == null) m.dataset.dsV0 = m.volume; try { m.volume = Math.max(0, Math.min(1, (+m.dataset.dsV0 || 0) * v)); } catch (e) {} }); }
  function apply() { var v = val('ds_vol_fx'); gains.forEach(function (g) { try { g.gain.value = v; } catch (e) {} }); media(); }
  window.DS_SND = { apply: apply, fx: function () { return val('ds_vol_fx'); }, music: function () { return val('ds_vol_mu'); } };
  if (val('ds_vol_mu') < 1) { document.addEventListener('play', media, true); setInterval(media, 3000); }
  else document.addEventListener('play', function () { if (val('ds_vol_mu') < 1) media(); }, true);

  // event dates: what is on now and how long until the next ones
  window.DS_calendar = function () {
    var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
    var T = function (a, e) { return EN ? e : a; }, now = new Date(), Y = now.getFullYear(), day = 864e5;
    var nextMD = function (m, dd) { var x = new Date(Y, m, dd); if (x < now - day) x = new Date(Y + 1, m, dd); return x; };
    var first = function (list) { for (var i = 0; i < list.length; i++) { var a = new Date(list[i][0] + 'T00:00:00'), b = new Date(list[i][1] + 'T23:59:59'); if (b >= now) return [a, b]; } return null; };
    var n4 = new Date(Y, now.getMonth(), 4); if (now > new Date(Y, now.getMonth(), 4, 23, 59)) n4 = new Date(Y, now.getMonth() + 1, 4);
    var bd = [new Date(Y, 11, 9), new Date(Y, 11, 12, 23, 59)]; if (now > bd[1]) bd = [new Date(Y + 1, 11, 9), new Date(Y + 1, 11, 12, 23, 59)];
    var xm = [new Date(Y, 11, 20), new Date(Y + 1, 0, 2, 23, 59)]; if (now.getMonth() === 0 && now.getDate() <= 2) xm = [new Date(Y - 1, 11, 20), new Date(Y, 0, 2, 23, 59)];
    var hw = [new Date(Y, 9, 24), new Date(Y, 10, 1, 23, 59)]; if (now > hw[1]) hw = [new Date(Y + 1, 9, 24), new Date(Y + 1, 10, 1, 23, 59)];
    var ram = first([['2026-02-18', '2026-03-19'], ['2027-02-08', '2027-03-09'], ['2028-01-28', '2028-02-25']]), fitr = first([['2026-03-20', '2026-03-22'], ['2027-03-10', '2027-03-12'], ['2028-02-26', '2028-02-28']]);
    var L = [['🎂', T('عيد ميلاد DINOSPEAR (البلاتينيوم)', 'DINOSPEAR birthday (platinum)'), bd], ['👾', T('يوم الزعيم (ميدالية دهب)', 'Boss day (gold medal)'), [n4, new Date(n4.getFullYear(), n4.getMonth(), 4, 23, 59)]], ['🎄', T('الكريسماس وراس السنة', 'Christmas & New Year'), xm], ['🎃', T('الهالوين', 'Halloween'), hw]];
    if (ram) L.push(['🌙', T('رمضان', 'Ramadan'), ram]); if (fitr) L.push(['🕌', T('عيد الفطر', 'Eid al-Fitr'), fitr]);
    L.sort(function (a, b) { return a[2][0] - b[2][0]; });
    var fmt = function (x) { return x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear(); };
    var left = function (r) { if (now >= r[0] && now <= r[1]) return '<b style="color:#4ade80">' + T('شغّال دلوقتي · فاضل ', 'On now · ') + Math.max(1, Math.ceil((r[1] - now) / day)) + T(' يوم', ' days left') + '</b>'; var n = Math.ceil((r[0] - now) / day); return n <= 1 ? T('بكرة', 'tomorrow') : T('بعد ', 'in ') + n + T(' يوم', ' days'); };
    var old = document.getElementById('dsCal'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'dsCal'; w.dir = EN ? 'ltr' : 'rtl';
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(2,6,23,.78);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Cairo,system-ui,sans-serif';
    w.innerHTML = '<div style="background:#0f172a;color:#fff;border-radius:20px;padding:16px;width:min(420px,100%);max-height:90vh;overflow:auto"><h3 style="margin:0 0 10px">📅 ' + T('مواعيد الإيفنتات', 'Event dates') + '</h3>' +
      L.map(function (x) { return '<div style="display:flex;gap:10px;align-items:center;background:#1e293b;border-radius:14px;padding:10px 12px;margin:6px 0"><span style="font-size:28px">' + x[0] + '</span><div style="flex:1"><b>' + x[1] + '</b><div style="font-size:12px;opacity:.75">' + fmt(x[2][0]) + (x[2][1] - x[2][0] > day ? ' → ' + fmt(x[2][1]) : '') + '</div></div><div style="font-size:13px;font-weight:800;text-align:end">' + left(x[2]) + '</div></div>'; }).join('') +
      '<button type="button" style="width:100%;margin-top:8px;border:0;border-radius:12px;padding:10px;font:800 15px inherit;background:#3b82f6;color:#fff;cursor:pointer">' + T('تمام', 'OK') + '</button></div>';
    w.onclick = function (e) { if (e.target === w || e.target.tagName === 'BUTTON') w.remove(); };
    document.body.appendChild(w);
  };
})();
