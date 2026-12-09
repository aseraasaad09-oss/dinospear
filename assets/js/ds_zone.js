/* DINOSPEAR zones V01 (Dec 2026) — loaded on every page by guard.js
   1) 📲 Install as an app: Android / computer = the real install button; iPhone / iPad = a moving 3-step guide
      (Share → Add to Home Screen → Add). It stays a website — the home-screen icon just opens it full screen like an app.
   2) Motion zones — each part of the site gets the motion it needs:
        cinema = show pages (home, studio, links, updates, Awham, article): big blur-in, staggered cards, scroll bar, light that follows the finger
        soft   = app pages (profile, people, ideas, guide, city hall, live…): quick fade + rise, smooth page change
        lite   = games, the 3D town and full-screen play: only a tiny press effect (all the power goes to the game)
      A page can choose for itself with <html data-mz="cinema|soft|lite">. Weak phones get one step less.
      Everything stops with ⚙️ reduce motion or the phone's own "reduce motion".
   3) Small polish everywhere: focus ring for the keyboard, press feedback, "no internet / back online" notice, safe areas in the installed app. */
(function () {
  'use strict';
  if (window.DSZone) return;
  var D = document, H = D.documentElement, W = window;
  var EN = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var T = function (ar, en) { return EN() ? en : ar; };
  var Z = W.DSZone = {};
  var framed = W.top !== W;
  var reduce = function () { return H.dataset.motion === 'off' || (W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var standalone = (W.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
  if (standalone) H.classList.add('ds-app');

  // ---------- which zone is this page? ----------
  function pickZone() {
    if (H.dataset.mz) return H.dataset.mz;
    var p = location.pathname.replace(/\/+$/, '/').toLowerCase();
    var z;
    if (/\/(studio|links|versions)\/|\/(update|versions|article|404)\.html$|\/app\/awham\.html$/.test(p) || /\/dinospear\/(index\.html)?$|^\/(index\.html)?$/.test(p) || /\/dinospear_git\/(index\.html)?$/.test(p)) z = 'cinema';
    else if (/\/app\/(city|stick|live)\.html$|\/town\/|\/demo\/|\/forgotten\/[^/]+\.html$|\/games\/(?!index\.html$)[^/]+\.html$|\/games\/[^/]+\/play\.html$|\/games\/(chess|boss|boards)\//.test(p) && !/\/games\/(arcade|pack)\/(index\.html)?$/.test(p)) z = 'lite';
    else z = 'soft';
    // weak phones: one step less
    try { var mem = navigator.deviceMemory || 8, cpu = navigator.hardwareConcurrency || 8; if ((mem <= 2 || cpu <= 4) && z === 'cinema') z = 'soft'; } catch (e) {}
    if (framed && z !== 'lite') z = 'lite';
    return z;
  }
  var zone = Z.zone = pickZone();
  H.dataset.mz = zone;

  // ---------- styles ----------
  var css = '' +
    // polish for every page (low priority :where so a page's own styles always win)
    ':where(a,button,[role=button],input,select,textarea,summary):focus-visible{outline:3px solid #7c3aed;outline-offset:2px;border-radius:10px}' +
    ':where(button,.btn,.bt,[role=button]):disabled{opacity:.55;cursor:not-allowed}' +
    'html{-webkit-tap-highlight-color:transparent}::selection{background:rgba(124,58,237,.28)}' +
    '@media (hover:hover) and (pointer:fine){html:not([data-mz=lite]) ::-webkit-scrollbar{width:10px;height:10px}html:not([data-mz=lite]) ::-webkit-scrollbar-thumb{background:rgba(124,58,237,.35);border-radius:10px;border:2px solid transparent;background-clip:padding-box}}' +
    // installed app: keep things clear of the notch and the home bar
    'html.ds-app body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}' +
    // press feedback (all zones)
    'html:not([data-motion=off]) :where(button,.btn,.bt,.tile,.card,[role=button]):active{transform:scale(.97);transition:transform .08s}' +
    // smooth page change between DINOSPEAR pages (browsers that support it)
    '@view-transition{navigation:auto}' +
    '::view-transition-old(root),::view-transition-new(root){animation-duration:.22s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}' +
    'html[data-mz=cinema]::view-transition-old(root){animation:dsz-out .28s cubic-bezier(.4,0,1,1) both}html[data-mz=cinema]::view-transition-new(root){animation:dsz-in .45s cubic-bezier(.2,.8,.2,1) both}' +
    'html[data-mz=lite]::view-transition-old(root),html[data-mz=lite]::view-transition-new(root){animation:none}' +
    '@keyframes dsz-out{to{opacity:0;transform:scale(.985);filter:blur(4px)}}@keyframes dsz-in{from{opacity:0;transform:scale(1.02);filter:blur(6px)}}' +
    // page enter
    'html[data-mz=soft] body.dsz-enter{animation:dsz-rise .32s cubic-bezier(.2,.8,.2,1) both}' +
    'html[data-mz=cinema] body.dsz-enter{animation:dsz-cine .7s cubic-bezier(.2,.8,.2,1) both}' +
    '@keyframes dsz-rise{from{opacity:0;transform:translateY(10px)}}@keyframes dsz-cine{from{opacity:0;transform:scale(1.025);filter:blur(10px)}}' +
    // scroll reveal
    '.dsz-r{opacity:0;transform:translateY(18px);transition:opacity .5s cubic-bezier(.2,.8,.2,1),transform .5s cubic-bezier(.2,.8,.2,1);transition-delay:var(--dz-d,0s)}' +
    'html[data-mz=cinema] .dsz-r{transform:translateY(34px) rotateX(10deg) scale(.97);transform-origin:50% 100%;transition-duration:.8s}' +
    '.dsz-r.dsz-on{opacity:1;transform:none}' +
    // cinema: reading bar + light that follows the finger on cards
    '#dszBar{position:fixed;top:0;left:0;right:0;height:3px;z-index:2147482000;pointer-events:none;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#7c3aed,#db2777,#f59e0b)}[dir=rtl] #dszBar{transform-origin:100% 50%}' +
    'html[data-mz=cinema] .dsz-glow{position:relative;isolation:isolate}html[data-mz=cinema] .dsz-glow::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(240px circle at var(--gx,50%) var(--gy,50%),rgba(167,139,250,.28),transparent 60%);z-index:1}html[data-mz=cinema] .dsz-glow:hover::after{opacity:1}' +
    'html[data-mz=cinema] .dsz-shine{background-image:linear-gradient(100deg,currentColor 40%,#fff8 50%,currentColor 60%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:dsz-shine 1.6s .5s cubic-bezier(.2,.8,.2,1) 1 both}' +
    '@keyframes dsz-shine{from{background-position:120% 0}to{background-position:-20% 0}}' +
    // everything off with reduce motion
    'html[data-motion=off] .dsz-r,html[data-motion=off] body.dsz-enter{opacity:1!important;transform:none!important;animation:none!important;filter:none!important}' +
    '@media (prefers-reduced-motion:reduce){.dsz-r{opacity:1!important;transform:none!important;transition:none!important}body.dsz-enter{animation:none!important}::view-transition-old(root),::view-transition-new(root){animation:none!important}.dsz-shine{animation:none!important}}' +
    // net notice
    '#dszNet{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom) + var(--tabh,0px));transform:translate(-50%,140%);z-index:2147482500;background:#111827;color:#fff;font:800 14px Cairo,system-ui,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:transform .35s cubic-bezier(.3,1.4,.4,1);pointer-events:none;white-space:nowrap}#dszNet.on{transform:translate(-50%,0)}#dszNet.ok{background:#15803d}' +
    // install pill + sheet
    '#dszPill{position:fixed;inset-inline-end:14px;bottom:calc(16px + env(safe-area-inset-bottom) + var(--tabh,0px));z-index:2147482400;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:11px 16px 11px 12px;background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;font:800 15px Cairo,system-ui,sans-serif;box-shadow:0 12px 30px -8px rgba(124,58,237,.7);cursor:pointer;animation:dsz-pop .5s cubic-bezier(.3,1.4,.4,1) both}' +
    '#dszPill .x{margin-inline-start:4px;opacity:.8;font-size:13px;padding:2px 6px;border-radius:50%}#dszPill .x:hover{background:rgba(255,255,255,.2)}' +
    'html[data-dev=phone] #dszPill,html[data-dev=phone-land] #dszPill{bottom:calc(84px + env(safe-area-inset-bottom))}' +
    '@keyframes dsz-pop{from{opacity:0;transform:translateY(20px) scale(.8)}}' +
    '#dszIns{position:fixed;inset:0;z-index:2147483100;background:rgba(10,8,30,.6);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;font-family:Cairo,system-ui,sans-serif}' +
    '#dszIns .sh{background:#fff;color:#160f33;width:100%;max-width:440px;border-radius:26px 26px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px rgba(0,0,0,.35);animation:dsz-up .4s cubic-bezier(.2,.8,.2,1) both}' +
    'html[data-theme=night] #dszIns .sh{background:#14112e;color:#f3f0ff}' +
    '@media (min-width:700px){#dszIns{align-items:center}#dszIns .sh{border-radius:26px}}' +
    '@keyframes dsz-up{from{transform:translateY(100%)}}' +
    '#dszIns h3{margin:0 0 4px;font-size:21px;display:flex;align-items:center;gap:10px}#dszIns h3 img{width:42px;height:42px;border-radius:11px}#dszIns .sub{margin:0 0 14px;opacity:.75;font-size:14px;line-height:1.7}' +
    '#dszIns ol{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:10px}' +
    '#dszIns li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:rgba(124,58,237,.07);border:2px solid transparent;transition:border-color .3s,background .3s,transform .3s}' +
    '#dszIns li.on{border-color:#7c3aed;background:rgba(124,58,237,.14);transform:scale(1.02)}' +
    '#dszIns li .n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#7c3aed;color:#fff;font-weight:900;font-size:14px}' +
    '#dszIns li .ic{flex:none;width:40px;height:40px;border-radius:11px;display:grid;place-items:center;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12)}html[data-theme=night] #dszIns li .ic{background:#2a2550}' +
    '#dszIns li .ic svg{width:24px;height:24px;color:#0a84ff}#dszIns li b{display:block;font-size:15px}#dszIns li small{opacity:.7;font-size:12.5px}' +
    '#dszIns .go{width:100%;border:0;border-radius:16px;padding:14px;font:800 16px Cairo,system-ui,sans-serif;background:#7c3aed;color:#fff;cursor:pointer}' +
    '#dszIns .later{width:100%;border:0;background:none;margin-top:6px;padding:10px;font:700 14px Cairo,system-ui,sans-serif;color:inherit;opacity:.7;cursor:pointer}' +
    '#dszArrow{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483200;font-size:40px;pointer-events:none;animation:dsz-bob 1s ease-in-out infinite;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}' +
    '#dszArrow.top{bottom:auto;top:calc(6px + env(safe-area-inset-top));left:auto;right:70px;transform:none;animation-name:dsz-bob2}' +
    '@keyframes dsz-bob{50%{transform:translate(-50%,10px)}}@keyframes dsz-bob2{50%{transform:translateY(-10px)}}';
  var st = D.createElement('style'); st.id = 'dsz-css'; st.textContent = css; (D.head || H).appendChild(st);

  // ---------- page enter + reveal ----------
  function motion() {
    if (reduce() || zone === 'lite') return;
    var b = D.body; b.classList.add('dsz-enter'); setTimeout(function () { b.classList.remove('dsz-enter'); }, 900);
    if (!('IntersectionObserver' in W)) return;
    var sel = '.card,.tile,.zone,.gcard,section>h2,main section>.wrap>*,.grid>*,.cards>*,ul.list>li,.post,.feed>*,.game';
    var els = Array.prototype.slice.call(D.querySelectorAll(sel)).filter(function (e) {
      if (e.closest('#dszIns,#dsToasts,#dsSplash,dialog,[data-no-motion],nav,header,.dsa-ov')) return false;
      var r = e.getBoundingClientRect(); return r.height > 0 && r.top > innerHeight * 0.92;   // only what is still below the screen
    }).slice(0, 120);
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (en) { if (!en.isIntersecting) return; var e = en.target; e.style.setProperty('--dz-d', Math.min(k++ * (zone === 'cinema' ? 0.07 : 0.04), 0.4) + 's'); e.classList.add('dsz-on'); io.unobserve(e); setTimeout(function () { e.classList.remove('dsz-r', 'dsz-on'); e.style.removeProperty('--dz-d'); }, 1400); });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { e.classList.add('dsz-r'); io.observe(e); });

    if (zone !== 'cinema') return;
    // reading bar
    var bar = D.createElement('div'); bar.id = 'dszBar'; b.appendChild(bar);
    var tick = false;
    addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var m = D.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, scrollY / m) : 0) + ')'; }); }, { passive: true });
    // the main title shines once
    var h1 = D.querySelector('main h1, .hero h1, h1'); if (h1 && !h1.querySelector('img,svg') && h1.textContent.length < 40) h1.classList.add('dsz-shine');
    // light that follows the mouse on cards (computers only)
    if (W.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
      D.querySelectorAll('.card,.tile,.zone,.gcard').forEach(function (c) { if (getComputedStyle(c).position === 'static') c.style.position = 'relative'; c.classList.add('dsz-glow'); });
      D.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.dsz-glow'); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty('--gx', (e.clientX - r.left) + 'px'); c.style.setProperty('--gy', (e.clientY - r.top) + 'px'); }, { passive: true });
    }
  }

  // ---------- no internet / back online ----------
  function net() {
    var n, t;
    function say(txt, ok) { if (!n) { n = D.createElement('div'); n.id = 'dszNet'; n.setAttribute('role', 'status'); D.body.appendChild(n); } n.textContent = txt; n.className = ok ? 'ok on' : 'on'; clearTimeout(t); t = setTimeout(function () { n.className = ok ? 'ok' : ''; }, ok ? 2200 : 4000); }
    addEventListener('offline', function () { say('📴 ' + T('النت فصل — اللي محفوظ لسه شغّال', 'You are offline — saved parts still work')); });
    addEventListener('online', function () { say('✅ ' + T('النت رجع', 'Back online'), true); });
  }

  // ---------- 📲 install as an app ----------
  var ua = navigator.userAgent || '';
  var iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var iPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|WhatsApp/i.test(ua);
  var deferred = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showPill(); });
  addEventListener('appinstalled', function () { hidePill(); deferred = null; try { localStorage.setItem('ds_installed', '1'); } catch (e) {} if (W.DSToast) DSToast(T('اتنزّل! هتلاقيه على الشاشة الرئيسية', 'Installed! It\'s on your home screen'), '📲'); });
  Z.canInstall = function () { return !standalone && !framed && (!!deferred || iOS); };
  function root() { var s = D.querySelector('script[src*="ds_zone.js"]'); return s ? s.src.replace(/assets\/js\/ds_zone\.js.*$/, '') : ''; }

  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var DONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  Z.install = function () {
    if (standalone) { if (W.DSToast) DSToast(T('إنت فاتحه كبرنامج بالفعل 👌', 'You already opened it as an app 👌'), '📲'); return; }
    if (deferred) { var d = deferred; deferred = null; d.prompt(); d.userChoice.then(function (c) { if (c && c.outcome === 'accepted') hidePill(); }); return; }
    sheet();
  };
  function sheet() {
    if (D.getElementById('dszIns')) return;
    var ov = D.createElement('div'); ov.id = 'dszIns'; ov.setAttribute('dir', EN() ? 'ltr' : 'rtl');
    var s = D.createElement('div'); s.className = 'sh'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    var icon = root() + 'assets/img/icon-192.png', steps, sub;
    if (inApp) {
      sub = T('إنت فاتح الموقع من جوّه تطبيق (إنستا / تيك توك / فيسبوك). افتحه في المتصفح الأول:', 'You opened the site inside another app (Instagram / TikTok / Facebook). Open it in the browser first:');
      steps = [['⋯', T('دوس على ⋯ أو ↗ فوق', 'Tap ⋯ or ↗ at the top'), T('في ركن الشاشة', 'in the corner of the screen')], ['🧭', T('اختار «افتح في المتصفح»', 'Choose "Open in browser"'), iOS ? 'Safari' : 'Chrome'], ['📲', T('وبعدين دوس «نزّله كبرنامج» تاني', 'Then tap "Install as app" again'), T('من نفس الزرار', 'from the same button')]];
    } else if (iOS) {
      sub = T('آبل مش بتحط زرار تثبيت، بس الموضوع 3 خطوات وهيبقى أيقونة على الشاشة ويفتح كبرنامج بالشاشة كلها:', 'Apple has no install button, but it\'s 3 steps — you get an icon that opens full screen like an app:');
      steps = [[SHARE, T('دوس على زرار المشاركة', 'Tap the Share button'), iPad ? T('فوق جنب العنوان', 'at the top, next to the address') : T('تحت في نص الشريط', 'at the bottom, in the middle of the bar')],
               [PLUS, T('اختار «إضافة إلى الشاشة الرئيسية»', 'Choose "Add to Home Screen"'), T('انزل في القايمة لو مش باينة', 'scroll down the list if you don\'t see it')],
               [DONE, T('دوس «إضافة» فوق', 'Tap "Add" at the top'), T('خلاص! افتح DINOSPEAR من الأيقونة', 'Done! Open DINOSPEAR from the icon')]];
    } else {
      sub = T('من قايمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»:', 'From the browser menu (⋮) choose "Install app" or "Add to Home screen":');
      steps = [['⋮', T('افتح قايمة المتصفح', 'Open the browser menu'), T('النقط التلاتة فوق', 'the three dots at the top')], [PLUS, T('«تثبيت التطبيق»', '"Install app"'), T('أو «إضافة إلى الشاشة الرئيسية»', 'or "Add to Home screen"')], [DONE, T('وافق', 'Confirm'), T('وهتلاقيه مع برامجك', 'and it sits with your apps')]];
    }
    var h = '<h3><img src="' + icon + '" alt="">' + T('نزّل DINOSPEAR كبرنامج', 'Install DINOSPEAR as an app') + '</h3><p class="sub"></p><ol>';
    steps.forEach(function (x, i) { h += '<li><span class="n">' + (i + 1) + '</span><span class="ic">' + (x[0].charAt(0) === '<' ? x[0] : '<span style="font-size:22px">' + x[0] + '</span>') + '</span><span><b></b><small></small></span></li>'; });
    h += '</ol><button class="go" type="button"></button><button class="later" type="button"></button>';
    s.innerHTML = h; s.querySelector('.sub').textContent = sub;
    var lis = s.querySelectorAll('li'); steps.forEach(function (x, i) { lis[i].querySelector('b').textContent = x[1]; lis[i].querySelector('small').textContent = x[2]; });
    s.querySelector('.go').textContent = T('تمام، فهمت 👍', 'Got it 👍'); s.querySelector('.later').textContent = T('بعدين', 'Later');
    ov.appendChild(s); D.body.appendChild(ov);
    // the steps light up one after another, and an arrow points to the Share button on iPhone
    var k = 0, arrow = null;
    if (iOS && !inApp) { arrow = D.createElement('div'); arrow.id = 'dszArrow'; arrow.textContent = iPad ? '⬆️' : '⬇️'; if (iPad) arrow.className = 'top'; D.body.appendChild(arrow); }
    function light() { lis.forEach(function (l, i) { l.classList.toggle('on', i === k); }); if (arrow) arrow.style.opacity = k === 0 ? '1' : '0'; k = (k + 1) % lis.length; }
    light(); var iv = setInterval(light, reduce() ? 4000 : 1800);
    function close() { clearInterval(iv); ov.remove(); if (arrow) arrow.remove(); }
    s.querySelector('.go').onclick = close;
    s.querySelector('.later').onclick = function () { snooze(); close(); hidePill(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    D.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); D.removeEventListener('keydown', esc); } });
    s.querySelector('.go').focus();
  }
  function snoozed() { try { return Date.now() < +(localStorage.getItem('ds_install_snooze') || 0) || localStorage.getItem('ds_installed') === '1'; } catch (e) { return false; } }
  function snooze() { try { localStorage.setItem('ds_install_snooze', String(Date.now() + 7 * 864e5)); } catch (e) {} }
  var pill;
  function onHome() { return /\/(dinospear|dinospear_git)?\/?(index\.html)?$/i.test(location.pathname) || location.pathname === '/'; }
  function showPill() {
    if (pill || standalone || framed || snoozed() || !onHome() || !D.body) return;
    if (D.getElementById('dsIntro912') || D.getElementById('dsSplash')) { setTimeout(showPill, 1500); return; }
    pill = D.createElement('button'); pill.id = 'dszPill'; pill.type = 'button';
    pill.innerHTML = '<span aria-hidden="true">📲</span><span class="t"></span><span class="x" role="button" aria-label="close">✕</span>';
    pill.querySelector('.t').textContent = T('نزّله كبرنامج', 'Install the app');
    pill.onclick = function (e) { if (e.target.classList.contains('x')) { snooze(); hidePill(); return; } Z.install(); };
    D.body.appendChild(pill);
  }
  function hidePill() { if (pill) { pill.remove(); pill = null; } }
  // any button on any page can open it: <button data-install>
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-install]'); if (b) { e.preventDefault(); Z.install(); } });

  // installed app: the home-screen icon on iPhone needs these tags (added here so every page has them)
  function appleTags() {
    var hd = D.head; if (!hd) return;
    [['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-title', 'DINOSPEAR'], ['apple-mobile-web-app-status-bar-style', 'default']].forEach(function (m) {
      if (hd.querySelector('meta[name="' + m[0] + '"]')) return; var x = D.createElement('meta'); x.name = m[0]; x.content = m[1]; hd.appendChild(x);
    });
    if (!hd.querySelector('link[rel="apple-touch-icon"]')) { var l = D.createElement('link'); l.rel = 'apple-touch-icon'; l.href = root() + 'assets/img/apple-touch-icon.png'; hd.appendChild(l); }
  }

  function start() {
    appleTags(); motion(); net();
    if (iOS && !standalone && !framed) setTimeout(showPill, 4000);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
