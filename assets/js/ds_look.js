/* DINOSPEAR ds_look V10 (V2.36.0: weak / no internet note) · V09 (V2.35.0: ranked search, Arabic letters match, settings + solo games, 🔍 in V3 top bars) · V08 (V2.34.1: daily-time counter fixed) · V07 (V2.34.0: a break screen after every game, with the round's summary and today's offer) · V06 (V2.31.2: tiny buttons get finger-sized on phones and tablets) · V05 (V2.30.0: html.dsLess for less motion) · V04 (V2.28.0: the installed app downloads the whole program for offline, friends → server) · V03 (V2.26.0: floating bubbles in one corner button on phones, quick/all settings) · V02 (V2.24.1: update by itself, full screen in games, read aloud, pinch zoom, hide AI bubble, select text, 12-hour clock) · V01 (V2.24.0) — the «⚙ Settings center» settings, applied on every page of the site.
   Saved on this device (and synced with the account by ds_sync), keys start with ds_l_. The page app/settings.html changes them.
   • Look: text size, font, letter spacing, underline links, strong focus ring, contrast, colours (vivid/soft), colour-blind filters,
     grey mode, screen dimmer, eye comfort (warm screen, also by night), accent colour, plain background, no glass blur, big mouse cursor, scrollbars
   • Feel: vibration off, click sound, keep the screen awake in games, ask before leaving a game, battery saver, small clock
   • Healthy play: play-time counter (per day), break reminder, daily time limit (+5 min button), quiet hours (no notifications, warm screen)
   • Quick search: Ctrl+K or / opens a box to jump to any place in the site or run a quick command
   Loaded by guard.js (almost every page), ds_hub.js (phone + iPad/laptop versions) and rotate.js. Games never get the text zoom or font change. */
(function () {
  'use strict';
  if (window.DS_LOOK) return;
  var LS = null; try { LS = window.localStorage; } catch (e) {}
  var g = function (k, d) { try { var v = LS.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  var s = function (k, v) { try { LS.setItem(k, v); } catch (e) {} };
  var gj = function (k, d) { try { var v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var me = document.currentScript, SRC = (me && me.src) || '';
  var ROOT = SRC.indexOf('assets/js/') > 0 ? SRC.split('assets/js/')[0] : '/dinospear/';
  var EN = g('aser_lang', 'ar') === 'en', T = function (a, e) { return EN ? e : a; };
  var inFrame = false; try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
  var P = location.pathname;
  var GAME = window.DS_GAME === true || /\/(games|forgotten|war|town|zone|world|demo|play|promo|portal|discord)\//.test(P) || /\/app\/(city|cityhall|stick|awham|live)\.html/.test(P);
  var HUB = /\/(m|t)\/(index\.html)?$/.test(P);
  var ACC = { def: '', gold: '#facc15', blue: '#3b82f6', green: '#22c55e', pink: '#ec4899', red: '#ef4444', purple: '#a78bfa', cyan: '#06b6d4', orange: '#f97316' };
  var FONTS = { system: 'system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif', tajawal: '"Tajawal",system-ui,sans-serif', kufi: '"Noto Kufi Arabic",system-ui,sans-serif', naskh: '"Noto Naskh Arabic",serif', cairo: '"Cairo",system-ui,sans-serif' };
  var FONT_URL = { tajawal: 'Tajawal:wght@400;700;800', kufi: 'Noto+Kufi+Arabic:wght@400;700;800', naskh: 'Noto+Naskh+Arabic:wght@400;700', cairo: 'Cairo:wght@400;700;800' };
  var CB = { protan: '1 0 0 0 0 -0.255 1.255 0 0 0 0.303 -0.545 1.242 0 0 0 0 0 1 0', deutan: '1 0 0 0 0 -0.438 1.438 0 0 0 0.262 -0.562 1.3 0 0 0 0 0 1 0', tritan: '1 0 0 0 0 0.035 1.532 -0.567 0 0 0.035 -0.51 1.475 0 0 0 0 0 1 0' };

  function day(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function mins(hm) { var m = /^(\d{1,2}):(\d{2})$/.exec(hm || ''); return m ? (+m[1]) * 60 + (+m[2]) : -1; }
  function isQuiet() {
    if (g('ds_l_qh', 'off') !== 'on') return false;
    var a = mins(g('ds_l_qh_from', '22:00')), b = mins(g('ds_l_qh_to', '07:00')); if (a < 0 || b < 0 || a === b) return false;
    var n = new Date(), x = n.getHours() * 60 + n.getMinutes();
    return a < b ? (x >= a && x < b) : (x >= a || x < b);
  }
  function eyeLevel() {
    var e = g('ds_l_eye', 'off'), h = new Date().getHours();
    if (e === 'low') return 0.16; if (e === 'high') return 0.3;
    if (e === 'auto' && (h >= 20 || h < 6)) return 0.2;
    if (isQuiet()) return 0.22;
    return 0;
  }

  // ---------- look ----------
  function css() {
    var c = [], f = [], acc = ACC[g('ds_l_acc', 'def')] || '';
    var tz = parseFloat(g('ds_l_text', '1')); if (!GAME && tz && tz !== 1) c.push('html{zoom:' + tz + '}');
    var fo = g('ds_l_font', 'def'); if (!GAME && FONTS[fo]) c.push('body,body :not(svg):not(svg *):not(i){font-family:' + FONTS[fo] + '!important}');
    if (!GAME && g('ds_l_space', 'off') === 'on') c.push('p,li,small,label,td,dd,span,a{letter-spacing:.03em!important;word-spacing:.14em!important}p,li,dd{line-height:1.85!important}');
    if (!GAME && g('ds_l_uline', 'off') === 'on') c.push('a[href]{text-decoration:underline!important;text-underline-offset:3px}');
    if (g('ds_l_focus', 'off') === 'on') c.push(':focus-visible{outline:3px solid ' + (acc || '#facc15') + '!important;outline-offset:2px!important;border-radius:6px}');
    if (g('ds_l_blur', 'on') === 'off') c.push('*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}');
    if (g('ds_l_cursor', 'def') === 'big') c.push('@media (pointer:fine){html,body,body *{cursor:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M4 2l15 11-7 1 4 8-3 1-4-8-5 5z%27 fill=%27%23fff%27 stroke=%27%23000%27 stroke-width=%271.4%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") 6 3,auto!important}}');
    var sb = g('ds_l_scroll', 'def');
    if (sb === 'thin') c.push('*{scrollbar-width:thin}*::-webkit-scrollbar{width:6px;height:6px}*::-webkit-scrollbar-thumb{background:rgba(160,170,210,.45);border-radius:6px}');
    if (sb === 'hide') c.push('*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}');
    if (acc) c.push(':root{--gold:' + acc + '!important;--acc:' + acc + '!important;--accent:' + acc + '!important}');
    if (HUB && g('ds_l_bg', 'fancy') === 'plain') c.push('body{background:var(--bg,#0b0f24)!important}');
    if (g('ds_l_chat', 'show') === 'hide') c.push('#dsChatB{display:none!important}');
    if (g('ds_l_ai', 'show') === 'hide') c.push('#dsAiB{display:none!important}');
    if (!GAME && g('ds_l_sel', 'off') === 'on') c.push('body,body *{-webkit-user-select:text!important;user-select:text!important}');
    if (g('ds_l_tap', 'def') === 'big' && !GAME) c.push('button,a[href],[role=button],input,select{min-height:44px}');
    // filters on the whole page
    if (g('ds_l_contrast', 'off') === 'on') f.push('contrast(1.3)');
    var sat = g('ds_l_sat', 'def'); if (sat === 'vivid') f.push('saturate(1.35)'); if (sat === 'soft') f.push('saturate(.65)');
    var dim = parseFloat(g('ds_l_dim', '1')); if (dim && dim < 1) f.push('brightness(' + dim + ')');
    var cb = g('ds_l_cb', 'none'); if (cb === 'gray') f.push('grayscale(1)'); if (CB[cb]) { svg(cb); f.push('url(#dsCBf)'); }
    if (f.length) c.push('html{filter:' + f.join(' ') + '!important}');
    return c.join('\n');
  }
  function svg(cb) {
    var el = document.getElementById('dsCBs');
    if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.id = 'dsCBs'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; el.innerHTML = '<filter id="dsCBf" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values=""/></filter>'; (document.body || document.documentElement).appendChild(el); }
    el.querySelector('feColorMatrix').setAttribute('values', CB[cb]);
  }
  function font() {
    var fo = g('ds_l_font', 'def'); if (GAME || !FONT_URL[fo] || document.getElementById('dsLookF' + fo)) return;
    var l = document.createElement('link'); l.id = 'dsLookF' + fo; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + FONT_URL[fo] + '&display=swap'; (document.head || document.documentElement).appendChild(l);
  }
  function eye() {
    var a = eyeLevel(), el = document.getElementById('dsEye');
    if (!a) { if (el) el.remove(); return; }
    if (!document.body) return;
    if (!el) { el = document.createElement('div'); el.id = 'dsEye'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483600;pointer-events:none;mix-blend-mode:multiply;background:rgba(255,140,40,' + a + ')';
  }
  try { document.documentElement.setAttribute('translate', 'no'); if (!document.querySelector('meta[name=google]')) { var mt = document.createElement('meta'); mt.name = 'google'; mt.content = 'notranslate'; (document.head || document.documentElement).appendChild(mt); } } catch (e) {}   // V03: Chrome's auto-translate was flipping Arabic ↔ English and changing words
  function apply() {
    try { document.documentElement.classList.toggle('dsLess', g('ds_motion', 'full') === 'less'); } catch (e) {}   // V05: pages (ds_v3.css) turn their motion off
    if (inFrame) return;
    var st = document.getElementById('dsLook');
    if (!st) { st = document.createElement('style'); st.id = 'dsLook'; (document.head || document.documentElement).appendChild(st); }
    if (g('ds_l_cb', 'none') in CB && !document.body) document.addEventListener('DOMContentLoaded', apply, { once: true });
    if (HUB) document.documentElement.setAttribute('data-lay', g('ds_l_layout', 'cards'));
    st.textContent = css(); font(); eye(); clock(); pinch(); tray();
  }
  function pinch() {   // V02: allow two-finger zoom on site pages (some pages turn it off)
    if (GAME || g('ds_l_pinch', 'off') !== 'on') return;
    var m = document.querySelector('meta[name=viewport]'); if (m && /user-scalable=no|maximum-scale=1(?!\d)/.test(m.content)) m.content = m.content.replace(/,?\s*user-scalable=no/, '').replace(/,?\s*maximum-scale=[\d.]+/, '') + ',user-scalable=yes,maximum-scale=5';
  }

  // ---------- feel ----------
  if (g('ds_l_haptic', 'on') === 'off') { try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: function () { return true; } }); } catch (e) { try { navigator.vibrate = function () { return true; }; } catch (er) {} } }
  var ac = null;
  function tick() {
    if (g('ds_l_click', 'off') !== 'on') return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var o = ac.createOscillator(), v = ac.createGain(), t0 = ac.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(1300, t0); o.frequency.exponentialRampToValueAtTime(600, t0 + 0.05);
      v.gain.setValueAtTime(0.08, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06); o.connect(v); v.connect(ac.destination); o.start(t0); o.stop(t0 + 0.07);
    } catch (e) {}
  }
  document.addEventListener('pointerdown', function (e) { if (e.target && e.target.closest && e.target.closest('button,a[href],[role=button],summary,label')) tick(); }, true);
  var wl = null;
  function wake() {
    if (!GAME || inFrame || g('ds_l_wake', 'off') !== 'on' || !navigator.wakeLock || document.visibilityState !== 'visible' || wl) return;
    navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }).catch(function () {});
  }
  var touched = false;
  addEventListener('pointerdown', function () { touched = true; wake(); }, true);
  addEventListener('beforeunload', function (e) { if (GAME && !inFrame && touched && g('ds_l_leave', 'off') === 'on' && !window.__dsLeaveOk) { e.preventDefault(); e.returnValue = ''; return ''; } });

  // ---------- small things on screen ----------
  function toast(msg, btns, ms) {
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { toast(msg, btns, ms); }, { once: true }); return; }
    var w = document.createElement('div'); w.className = 'dsLookToast'; w.dir = EN ? 'ltr' : 'rtl';
    w.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));z-index:2147483645;background:#0f172a;color:#fff;border:1px solid rgba(250,204,21,.6);border-radius:16px;padding:10px 14px;font:700 14px Cairo,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.5);display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:min(560px,94vw);text-align:center';
    var sp = document.createElement('span'); sp.textContent = msg; w.appendChild(sp);
    (btns || []).forEach(function (b) { var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.style.cssText = 'border:0;border-radius:10px;padding:6px 12px;font:800 13px Cairo,system-ui,sans-serif;cursor:pointer;background:' + (b[2] || '#facc15') + ';color:#111'; x.onclick = function () { w.remove(); if (b[1]) b[1](); }; w.appendChild(x); });
    document.body.appendChild(w); if (ms !== 0) setTimeout(function () { w.remove(); }, ms || 6000);
    return w;
  }
  function clock() {
    var el = document.getElementById('dsClock');
    if (inFrame || g('ds_l_clock', 'off') !== 'on') { if (el) el.remove(); return; }
    if (!document.body) return;
    if (!el) { el = document.createElement('div'); el.id = 'dsClock'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;bottom:max(4px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147483590;pointer-events:none;background:rgba(15,23,42,.6);color:#fff;border-radius:99px;padding:1px 9px;font:800 11px system-ui,sans-serif;direction:ltr;white-space:nowrap;opacity:.85'; document.body.appendChild(el); }
    var n = new Date(), m = Math.floor(today() / 60);
    var hh = n.getHours(); if (g('ds_l_h12', 'off') === 'on') hh = hh % 12 || 12;
    el.textContent = ('0' + hh).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2) + '  ·  🎮 ' + m + T(' د', ' min');
  }

  // ---------- healthy play ----------
  function useAll() { return gj('ds_l_use', {}); }
  function today() { return useAll()[day()] || 0; }
  function extra() { var x = gj('ds_l_extra', {}); return x[day()] || 0; }
  function count() {
    if (inFrame || document.visibilityState !== 'visible') return;
    var now = Date.now(), last = +g('ds_l_tick', '0');
    if (now - last < 14000) return;                                  // another tab counted already
    s('ds_l_tick', String(now));
    var u = useAll(), k = day(); u[k] = (u[k] || 0) + 15;
    var keep = {}, cut = day(new Date(now - 13 * 864e5)); Object.keys(u).forEach(function (d) { if (d >= cut) keep[d] = u[d]; }); s('ds_l_use', JSON.stringify(keep));
    var run = gj('ds_l_run', null); if (!run || now - run.last > 5 * 60000) run = { start: now, last: now }; run.last = now; s('ds_l_run', JSON.stringify(run));
    var br = +g('ds_l_break', '0');
    if (br > 0 && now - run.start >= br * 60000 && !document.querySelector('.dsLookToast')) {
      run.start = now; s('ds_l_run', JSON.stringify(run));
      toast(T('👀 بقالك ' + br + ' دقيقة بتلعب — بص بعيد شوية، اشرب مية، وحرّك جسمك', '👀 You have played ' + br + ' minutes — look away, drink water, stretch'), [[T('تمام', 'OK')], [T('⚙ غيّر الوقت', '⚙ Change'), function () { location.href = ROOT + 'app/settings.html#health'; }, '#334155']], 15000);
    }
    limit(); clock();
    if (isQuiet() && g('ds_l_qh_said', '') !== k) { s('ds_l_qh_said', k); toast(T('🌙 وقت الهدوء بدأ: الإشعارات ساكتة والشاشة أدفى', '🌙 Quiet hours: notifications are silent and the screen is warmer'), null, 7000); eye(); }
  }
  function limit() {
    var lim = +g('ds_l_limit', '0'), ov = document.getElementById('dsLimit'), gst = guest();
    if (gst) lim = lim ? Math.min(lim, 60) : 60;   // V05: a visitor plays 60 minutes a day at most
    if (!lim || today() < (lim + (gst ? 0 : extra())) * 60 || /\/app\/settings\.html/.test(P)) { if (ov) ov.remove(); return; }
    if (ov || !document.body) return;
    ov = document.createElement('div'); ov.id = 'dsLimit'; ov.dir = EN ? 'ltr' : 'rtl';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(5,8,20,.92);display:grid;place-items:center;padding:18px;color:#fff;font:700 15px Cairo,system-ui,sans-serif;text-align:center';
    ov.innerHTML = '<div style="max-width:420px;background:#0f172a;border:1px solid rgba(255,255,255,.16);border-radius:24px;padding:24px;display:grid;gap:12px"><div style="font-size:54px">⏰</div><b style="font-size:21px">' + T('خلص وقت اللعب النهارده', 'Play time is over for today') + '</b><p style="margin:0;opacity:.8;line-height:1.7">' + T('حطيت حد ' + lim + ' دقيقة في اليوم. كمّل بكرة، أو زوّد 5 دقايق بس.', 'You set ' + lim + ' minutes a day. Come back tomorrow, or add just 5 minutes.') + '</p><button type="button" data-a="5" style="border:0;border-radius:14px;padding:12px;font:800 15px Cairo,system-ui,sans-serif;background:#facc15;color:#111;cursor:pointer">' + T('➕ 5 دقايق كمان', '➕ 5 more minutes') + '</button><button type="button" data-a="set" style="border:0;border-radius:14px;padding:10px;font:800 14px Cairo,system-ui,sans-serif;background:#334155;color:#fff;cursor:pointer">' + T('⚙ الإعدادات', '⚙ Settings') + '</button></div>';
    if (gst) ov.innerHTML = '<div style="max-width:420px;background:#0f172a;border:1px solid rgba(255,255,255,.16);border-radius:24px;padding:24px;display:grid;gap:12px"><div style="font-size:54px">⏰</div><b style="font-size:21px">' + T('خلصت الـ 60 دقيقة بتوع الزائر النهارده', 'Your 60 visitor minutes are over for today') + '</b><p style="margin:0;opacity:.8;line-height:1.7">' + T('اعمل حساب حقيقي ببلاش والعب براحتك، ومعاه الجوايز والأونلاين والشات.', 'Make a free real account to play as much as you like, with prizes, online play and chat.') + '</p><button type="button" data-a="su" style="border:0;border-radius:14px;padding:12px;font:800 15px Cairo,system-ui,sans-serif;background:linear-gradient(135deg,#8b5cf6,#22d3ee);color:#fff;cursor:pointer">' + T('🆕 اعمل حساب', '🆕 Make an account') + '</button></div>';
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'su') { window.__dsLeaveOk = true; location.href = ROOT + 'app/signup.html'; return; }
      if (b.dataset.a === '5') { var x = gj('ds_l_extra', {}), k = day(), o = {}; o[k] = (x[k] || 0) + 5; s('ds_l_extra', JSON.stringify(o)); ov.remove(); }
      else { window.__dsLeaveOk = true; location.href = ROOT + 'app/settings.html#health'; }
    });
    document.body.appendChild(ov);
  }
  if (g('ds_l_qh', 'off') === 'on' && window.Notification && !inFrame) {
    try {
      var N0 = window.Notification, W = function (t, o) { if (isQuiet()) return { close: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; return new N0(t, o); };
      W.requestPermission = function () { return N0.requestPermission.apply(N0, arguments); };
      Object.defineProperty(W, 'permission', { get: function () { return N0.permission; } }); W.prototype = N0.prototype; window.Notification = W;
    } catch (e) {}
  }
  function battery() {
    if (g('ds_l_batt', 'off') !== 'on' || !navigator.getBattery || inFrame) return;
    navigator.getBattery().then(function (b) {
      function chk() {
        if (b.charging || b.level > 0.2 || window.__dsBattOn) return;
        window.__dsBattOn = true; window.DS_LESS_MOTION = true;
        var st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}'; document.head.appendChild(st);
        try { if (window.DS_QUALITY) { window.DS_QUALITY.level = 2; window.DS_QUALITY.apply && window.DS_QUALITY.apply(); } } catch (e) {}
        if (sessionStorage.getItem('ds_l_batt_said') !== '1') { sessionStorage.setItem('ds_l_batt_said', '1'); toast(T('🔋 البطارية قليلة: شغّلت توفير الطاقة (حركة أقل وجودة أخف)', '🔋 Low battery: saver is on (less motion, lighter quality)')); }
      }
      chk(); b.addEventListener('levelchange', chk); b.addEventListener('chargingchange', chk);
    }).catch(function () {});
  }

  // ---------- V02: full screen in games, read text aloud, update by itself ----------
  var fsTried = false;
  addEventListener('pointerdown', function () {
    var m = g('ds_l_full', 'off'); if (!GAME || inFrame || m === 'off' || fsTried || document.fullscreenElement) return; fsTried = true;
    var de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen; if (!rq) return;
    try { var pr = rq.call(de); if (pr && pr.then) pr.then(function () { if (m === 'land' && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {}); } catch (e) {}
  }, true);
  function say(txt) {
    if (!window.speechSynthesis || !txt) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(txt.slice(0, 3000)); u.lang = /[\u0600-\u06FF]/.test(txt) ? 'ar-EG' : 'en-US'; u.rate = parseFloat(g('ds_l_tts_rate', '1')) || 1;
    var v = speechSynthesis.getVoices().filter(function (x) { return x.lang && x.lang.indexOf(u.lang.slice(0, 2)) === 0; })[0]; if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  var ttsB = null, ttsT = null;
  document.addEventListener('selectionchange', function () {
    if (g('ds_l_tts', 'off') !== 'on' || inFrame || !window.speechSynthesis) return;
    clearTimeout(ttsT); ttsT = setTimeout(function () {
      var t = String(window.getSelection() || '').trim();
      if (t.length < 2) { if (ttsB) ttsB.style.display = 'none'; return; }
      if (!ttsB) { ttsB = document.createElement('button'); ttsB.type = 'button'; ttsB.id = 'dsTts'; ttsB.style.cssText = 'position:fixed;inset-inline-end:14px;bottom:calc(90px + env(safe-area-inset-bottom));z-index:2147483642;border:0;border-radius:99px;padding:10px 16px;background:#facc15;color:#111;font:900 14px Cairo,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);cursor:pointer'; ttsB.addEventListener('pointerdown', function (e) { e.preventDefault(); }); ttsB.onclick = function () { if (speechSynthesis.speaking) { speechSynthesis.cancel(); ttsB.textContent = T('🔊 اقرا', '🔊 Read'); return; } say(String(window.getSelection() || '')); ttsB.textContent = T('⏹ وقّف', '⏹ Stop'); }; document.body.appendChild(ttsB); }
      ttsB.textContent = T('🔊 اقرا', '🔊 Read'); ttsB.style.display = 'block';
    }, 250);
  });
  function wipe() {
    var p = [];
    try { if ('serviceWorker' in navigator) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) {}
    try { if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("aserworld-") !== 0; }).map(function (k) { return caches.delete(k); })); })); } catch (e) {}
    return Promise.all(p).catch(function () {});
  }
  function liveV() { return fetch(ROOT + 'version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }); }
  function autoUpd() {
    if (inFrame || g('ds_l_autoupd', 'off') !== 'on' || !navigator.onLine) return;
    var last = +g('ds_l_upd_chk', '0'); if (Date.now() - last < 10 * 60000) return; s('ds_l_upd_chk', String(Date.now()));
    liveV().then(function (v) {
      if (!v || !v.v) return; var seen = g('ds_l_seen_v', '');
      s('ds_l_seen_v', v.v); if (!seen || seen === v.v) return;
      toast(T('🔄 فيه تحديث جديد ' + (v.ver || v.v) + ' — بيتحمّل دلوقتي…', '🔄 New update ' + (v.ver || v.v) + ' — loading now…'), null, 0);
      window.__dsLeaveOk = true; wipe().then(function () { location.reload(); });
    }).catch(function () {});
  }
  function updateNow() { s('ds_l_upd_chk', '0'); return liveV().then(function (v) { if (v && v.v) s('ds_l_seen_v', v.v); return wipe(); }).catch(wipe).then(function () { window.__dsLeaveOk = true; location.reload(); }); }

  // ---------- V03: floating bubbles (helper 🤖, chat 💬, level chip) tucked into ONE small corner button on phones ----------
  function trayMode() { var m = g('ds_l_bubbles', 'auto'); if (m === 'auto') { var c = false; try { c = matchMedia('(pointer:coarse)').matches; } catch (e) {} return (innerWidth < 760 || c) ? 'tray' : 'show'; } return m; }
  function tray() {
    if (inFrame || !document.body) return;
    var m = trayMode(), st = document.getElementById('dsTrayCss'), b = document.getElementById('dsTray');
    if (m === 'show') { if (st) st.remove(); if (b) b.remove(); document.documentElement.classList.remove('dsTrayOpen'); return; }
    if (!st) { st = document.createElement('style'); st.id = 'dsTrayCss'; document.head.appendChild(st); }
    st.textContent = m === 'hide' ? '#dsChatB,#dsAiB,#dsfChip,#dsTray{display:none!important}' :
      'html:not(.dsTrayOpen) #dsChatB,html:not(.dsTrayOpen) #dsAiB,html:not(.dsTrayOpen) #dsfChip{display:none!important}' +
      'html.dsTrayOpen #dsAiB,html.dsTrayOpen #dsChatB,html.dsTrayOpen #dsfChip{top:auto!important;left:8px!important;right:auto!important;transform:none!important;width:42px!important;height:42px!important;border-radius:14px!important;opacity:1!important}' +
      'html.dsTrayOpen #dsAiB{bottom:calc(env(safe-area-inset-bottom) + 136px)!important}html.dsTrayOpen #dsChatB{bottom:calc(env(safe-area-inset-bottom) + 184px)!important}html.dsTrayOpen #dsfChip{bottom:calc(env(safe-area-inset-bottom) + 232px)!important}' +
      '#dsTray{position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:2147483001;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.78);color:#fff;font:900 18px system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
      '@media (max-height:480px){#dsTray{bottom:8px;width:32px;height:32px;font-size:15px}html.dsTrayOpen #dsAiB{bottom:46px!important}html.dsTrayOpen #dsChatB{bottom:92px!important}html.dsTrayOpen #dsfChip{bottom:138px!important}}';
    if (m === 'hide') return;
    if (!b) {
      b = document.createElement('button'); b.id = 'dsTray'; b.type = 'button'; b.setAttribute('aria-label', T('المساعد والشات', 'Helper and chat')); b.title = b.getAttribute('aria-label');
      b.onclick = function () { var o = document.documentElement.classList.toggle('dsTrayOpen'); b.textContent = o ? '✕' : '⋯'; };
      b.textContent = '⋯'; document.body.appendChild(b);
      document.addEventListener('click', function (e) { if (document.documentElement.classList.contains('dsTrayOpen') && !e.target.closest('#dsTray,#dsAiB,#dsChatB,#dsfChip,#dsAi,#dsChatP')) { document.documentElement.classList.remove('dsTrayOpen'); b.textContent = '⋯'; } }, true);
    }
  }

  // ---------- V03: «play with» menu before a game: alone / near me / anyone (only when someone is online) / friends ----------
  function sheet(html) {
    var w = document.createElement('div'); w.className = 'dsLookSheet'; w.dir = EN ? 'ltr' : 'rtl';
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483643;background:rgba(5,8,20,.72);display:flex;align-items:flex-end;justify-content:center;font:700 14px Cairo,system-ui,sans-serif;color:#fff';
    w.innerHTML = '<div style="width:min(520px,100%);background:#0f172a;border:1px solid rgba(255,255,255,.14);border-radius:24px 24px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));display:grid;gap:9px;box-shadow:0 -20px 60px rgba(0,0,0,.5)">' + html + '</div>';
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); });
    document.body.appendChild(w); return w;
  }
  var BTN = 'display:flex;align-items:center;gap:12px;width:100%;text-align:start;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;border-radius:16px;padding:12px 14px;font:800 15px Cairo,system-ui,sans-serif;cursor:pointer';
  function playWith(it, go) {
    var mem = g('ds_l_playwith', '');
    function pick(m) {
      try { if (m === 'solo') { s('ds_play_mode', 'off'); sessionStorage.setItem('ds_offline', '1'); } else { sessionStorage.removeItem('ds_offline'); s('ds_play_mode', m === 'near' ? 'near' : 'on'); } } catch (e) {}
      if (m === 'friends') { location.href = ROOT + 'zone/index.html#go=mk'; return; }
      go();
    }
    if (g('ds_l_ask_play', 'on') === 'off') return go();
    if (mem && mem !== 'friends') return pick(mem);
    var n = +(window.DS_ONLINE || 0);
    var opts = [['solo', '🎮', T('العب لوحدي', 'Play alone'), T('من غير نت ومن غير ناس', 'No internet, no people')], ['near', '📶', T('مع اللي جنبي', 'With people near me'), T('نفس الواي فاي أو قريبين منك', 'Same Wi-Fi or close to you')], ['friends', '👫', T('مع أصحابي', 'With my friends'), T('اعمل سيرفر وادخلوا سوا', 'Make a server and go in together')]];
    if (guest()) opts = opts.filter(function (o) { return o[0] === 'solo' || o[0] === 'near'; });   // V05: visitors play alone or with someone next to them
    if (n > 1 && !guest()) opts.splice(1, 0, ['any', '🌍', T('مع أي حد', 'With anyone'), T('فيه ' + (n - 1) + ' فاتحين دلوقتي — هتدخل معاهم على طول', (n - 1) + ' online now — you join them right away')]);
    var w = sheet('<b style="font-size:17px">' + esc(it.name) + '</b><small style="opacity:.7;margin-top:-4px">' + T('هتلعب مع مين؟', 'Who do you play with?') + '</small>' +
      opts.map(function (o) { return '<button type="button" data-m="' + o[0] + '" style="' + BTN + '"><span style="font-size:24px">' + o[1] + '</span><span><b style="display:block">' + o[2] + '</b><small style="opacity:.65;font-weight:700">' + o[3] + '</small></span></button>'; }).join('') +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px;opacity:.8;padding:2px 4px"><input type="checkbox" id="dsPwRem"> ' + T('افتكر اختياري (تغيّره من ⚙ الإعدادات)', 'Remember my choice (change it in ⚙ settings)') + '</label>');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; if (w.querySelector('#dsPwRem').checked) s('ds_l_playwith', b.dataset.m); w.remove(); pick(b.dataset.m); });
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- V03: rest corner between games (back on the home after a game) · V07 (V2.34.0, plan 1.10): after EVERY game —
  //   the last round's summary (points, won or lost), today's offer (a «game of the day» that pays +5 🪙 once a day), «Continue» to skip.
  //   The 20-second eye break shows only after 8+ minutes in a row. It only ever opens on the home, never inside a game.
  var DAILY = [['archer','WIND ARCHER','رامي الهوا'],['balance','TEA BALANCE','ميزان الشاي'],['chute','SKY DIVE','القفزة الحرة'],['colors','COLOR SHIFT','ألوان الهروب'],['cure','FIGHT THE PLAGUE','مواجهة الطاعون'],['kite','ROOFTOP KITE','طيارة الورق'],['lantern','LAST LANTERN','آخر فانوس'],['laser','LASER TEMPLE','معبد الليزر'],['lava','FLOOR IS LAVA','الأرض نار'],['magnet','MAGNET','المغناطيس'],['memory','ECHO','الصدى'],['mirror','MIRROR RUN','الانعكاس'],['orbit','ORBIT','المدار'],['plague','THE PLAGUE','الطاعون'],['pottery','THE POTTER','الفخراني'],['shift','SHAPESHIFTER','المتحوّل'],['slope','SAND SLIDE','التزحلق على الرمل'],['snake','NILE SNAKE','ثعبان النيل'],['sneak','SNEAK & ESCAPE','التخفّي والهروب'],['surf','DEEP DIVE','الغطّاس'],['swarm','BEE SWARM','سرب النحل'],['time','TIME FLIP','الماضي والمستقبل'],['wizard','WIZARD DUEL','مبارزة السحرة'],['zombies','LAST WALL','آخر سور']];
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function daily() { var d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return DAILY[((n * 7) % DAILY.length + DAILY.length) % DAILY.length]; }
  function markGame() { if (!GAME || inFrame) return; var run = gj('ds_l_run', null); s('ds_l_lastgame', JSON.stringify({ at: Date.now(), start: run ? run.start : Date.now(), path: P, name: String(document.title || '').split(/[—|·-]/)[0].trim().slice(0, 40) })); }
  if (GAME) {
    addEventListener('pagehide', markGame); setInterval(markGame, 30000);
    addEventListener('ds-round-end', function (e) {
      var d = (e && e.detail) || {}; s('ds_l_lastround', JSON.stringify({ at: Date.now(), path: P, score: d.score | 0, win: !!d.win }));
      var dg = daily(); if (new RegExp('/games/solo/' + dg[0] + '\\.html').test(P) && g('ds_l_daily', '') !== dayKey()) {
        s('ds_l_daily', dayKey()); try { window.DSWallet && DSWallet.add(5, '🎁 ' + T('لعبة النهارده', 'Game of the day')); } catch (x) {}
      }
      markGame();
    });
  }
  function rest() {
    if (!HUB || inFrame || g('ds_l_rest', 'on') === 'off') return;
    var lg = gj('ds_l_lastgame', null); if (!lg || Date.now() - lg.at > 3 * 60000) return;
    s('ds_l_lastgame', 'null');
    var lr = gj('ds_l_lastround', null); if (lr && (lr.path !== lg.path || lg.at - lr.at > 5 * 60000)) lr = null;
    var mins = Math.max(1, Math.round((lg.at - lg.start) / 60000)), long = lg.at - lg.start >= 8 * 60000, dg = daily(), got = g('ds_l_daily', '') === dayKey();
    var TIPS = [T('بص على حاجة بعيدة 20 ثانية', 'Look at something far away for 20 seconds'), T('اشرب كوباية مية', 'Drink a glass of water'), T('قوم اتمشى شوية وفرد ضهرك', 'Stand up, walk a little, stretch your back'), T('غمّض عينك وخد 5 أنفاس عميقة', 'Close your eyes and take 5 deep breaths')];
    var sum = '<div style="display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)"><span style="font-size:30px">' + (lr ? (lr.win ? '🏆' : '🎮') : '🎮') + '</span><span style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(lg.name || T('آخر لعبة', 'Last game')) + '</b><small style="opacity:.75;font-weight:700">' +
      (lr ? (lr.win ? T('كسبت', 'You won') : T('خسرت المرة دي', 'You lost this time')) + ' · ' + lr.score + ' ' + T('نقطة', 'points') + ' · ' : '') + mins + ' ' + T('دقيقة', 'min') + '</small></span></div>';
    var offer = '<a href="' + ROOT + 'games/solo/' + dg[0] + '.html" data-r="o" style="' + BTN + ';text-decoration:none;background:linear-gradient(135deg,rgba(139,92,246,.35),rgba(34,211,238,.25))"><span style="font-size:26px">🎁</span><span><b style="display:block">' + T('عرض النهارده: ', 'Today\'s offer: ') + (EN ? dg[1] : dg[2]) + '</b><small style="opacity:.75;font-weight:700">' + (got ? T('خدت الـ 5 🪙 بتوع النهارده ✓', 'You got today\'s 5 🪙 ✓') : T('العب جيم واحد وخد 5 🪙 زيادة', 'Play one round and get 5 extra 🪙')) + '</small></span></a>';
    var w = sheet('<div style="text-align:center;font-size:40px;line-height:1">' + (long ? '🧘' : '☕') + '</div><b style="font-size:18px;text-align:center">' + T('استراحة', 'Break time') + '</b>' + sum + offer +
      (long ? '<p style="margin:0;opacity:.85;line-height:1.7">' + T('لعبت ' + mins + ' دقيقة ورا بعض. ريّح شوية قبل اللعبة الجاية:', 'You played ' + mins + ' minutes in a row. Rest a bit before the next game:') + '</p><ul style="margin:0;padding-inline-start:22px;line-height:1.9;opacity:.92">' + TIPS.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<div id="dsRestT" style="text-align:center;font:900 40px system-ui;direction:ltr;color:#facc15">0:20</div><button type="button" data-r="go" style="' + BTN + ';justify-content:center;background:#facc15;color:#111">' + T('▶ ابدأ 20 ثانية راحة لعينك', '▶ Start a 20-second eye break') + '</button>' : '') +
      '<button type="button" data-r="x" style="' + BTN + ';justify-content:center">' + T('كمّل على طول ⏭', 'Continue now ⏭') + '</button>');
    w.setAttribute('data-rest', '1');
    var tm = null;
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      if (b.dataset.r === 'o') { clearInterval(tm); return; }
      if (b.dataset.r === 'x') { clearInterval(tm); w.remove(); return; }
      var n = 20, el = w.querySelector('#dsRestT'); b.disabled = true; b.style.opacity = '.5';
      tm = setInterval(function () { n--; el.textContent = '0:' + ('0' + Math.max(0, n)).slice(-2); if (n <= 0) { clearInterval(tm); el.textContent = '✓'; b.textContent = T('برافو! عينك ارتاحت 👀', 'Well done! Your eyes rested 👀'); try { navigator.vibrate && navigator.vibrate(80); } catch (er) {} } }, 1000);
    });
  }

  // ---------- quick search (Ctrl+K or /) ----------
  var CMDS = function () { return [
    ['⚙', T('مركز الإعدادات', 'Settings center'), function () { location.href = ROOT + 'app/settings.html'; }],
    ['🌙', T('راحة العين (شاشة دافية) شغّل/اقفل', 'Eye comfort on/off'), function () { s('ds_l_eye', g('ds_l_eye', 'off') === 'off' ? 'low' : 'off'); apply(); }],
    ['🔇', T('كتم كل الأصوات / رجّعها', 'Mute all sounds / unmute'), function () { mute(); }],
    ['🔍', T('كبّر الكلام', 'Bigger text'), function () { var v = Math.min(1.4, (parseFloat(g('ds_l_text', '1')) || 1) + 0.1); s('ds_l_text', v.toFixed(1)); apply(); }],
    ['🔎', T('صغّر الكلام', 'Smaller text'), function () { var v = Math.max(0.8, (parseFloat(g('ds_l_text', '1')) || 1) - 0.1); s('ds_l_text', v.toFixed(1)); apply(); }],
    ['🕒', T('الساعة الصغيرة فوق شغّل/اقفل', 'Small clock on/off'), function () { s('ds_l_clock', g('ds_l_clock', 'off') === 'on' ? 'off' : 'on'); apply(); }],
    ['📊', T('وقت لعبي النهارده', 'My play time today'), function () { toast(T('🎮 لعبت النهارده ' + Math.round(today() / 60) + ' دقيقة', '🎮 You played ' + Math.round(today() / 60) + ' minutes today')); }],
    ['🔄', T('حدّث الموقع دلوقتي (آخر نسخة)', 'Update the site now (newest version)'), function () { updateNow(); }],
    ['📖', T('اقرا الصفحة بصوت عالي', 'Read this page aloud'), function () { if (window.speechSynthesis && speechSynthesis.speaking) return speechSynthesis.cancel(); say((document.querySelector('main') || document.body).innerText); }],
    ['⛶', T('شاشة كاملة', 'Full screen'), function () { var de = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else (de.requestFullscreen || de.webkitRequestFullscreen || function () {}).call(de); }],
    ['🏠', T('الصفحة الرئيسية', 'Home'), function () { location.href = ROOT; }]
  ]; };
  function mute() {
    var fx = g('ds_vol_fx', '1'), mu = g('ds_vol_mu', '1');
    if (fx === '0' && mu === '0') { var p = gj('ds_l_mute_prev', { fx: '1', mu: '1' }); s('ds_vol_fx', p.fx); s('ds_vol_mu', p.mu); toast(T('🔊 الصوت رجع', '🔊 Sound is back'), null, 2500); }
    else { s('ds_l_mute_prev', JSON.stringify({ fx: fx, mu: mu })); s('ds_vol_fx', '0'); s('ds_vol_mu', '0'); toast(T('🔇 كل الأصوات اتكتمت', '🔇 All sounds muted'), null, 2500); }
    try { window.DS_SND && window.DS_SND.apply(); } catch (e) {}
  }
  // V09 (V2.35.0, plan 1.8): أ/إ/آ/ا, ة/ه, ى/ي, ؤ/و, ئ/ي, ـ and harakat count as the same letter; results are ranked (name start > word start > name > text)
  function norm(x) { return String(x || '').toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[ـً-ْٰ]/g, '').replace(/\s+/g, ' ').trim(); }
  function score(r, q) {
    if (!q) return 1;
    var n = norm(r.n), all = norm(r.n + ' ' + (r.k || '') + ' ' + r.t), toks = q.split(' '), sc = 0;
    for (var i = 0; i < toks.length; i++) { if (all.indexOf(toks[i]) < 0) return 0; }
    if (n === q) sc += 100; else if (n.indexOf(q) === 0) sc += 60; else if ((' ' + n).indexOf(' ' + q) >= 0) sc += 45; else if (n.indexOf(q) >= 0) sc += 30;
    else if ((' ' + norm(r.k || '')).indexOf(' ' + q) >= 0) sc += 25; else if (norm(r.k || '').indexOf(q) >= 0) sc += 18; else sc += 5;
    if (r.r) sc += 3; if (r.cmd) sc -= 2;
    return sc;
  }
  function rank(rows, q) { q = norm(q); var out = []; rows.forEach(function (r, i) { var v = score(r, q); if (v > 0) out.push([v, i, r]); }); out.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }); return out.map(function (x) { return x[2]; }); }
  // settings the box can jump to (opens ⚙ with the word filled in)
  var SETS = [['🔊', 'الصوت', 'Sound', 'صوت مزيكا اصوات volume music'], ['🌐', 'اللغة', 'Language', 'لغه عربي انجليزي english arabic'], ['✍️', 'الخط', 'Font', 'خط كتابه font cairo'], ['🔠', 'حجم الكلام', 'Text size', 'تكبير تصغير text size zoom'],
    ['🖌', 'لون الموقع', 'Accent colour', 'لون الوان color colour'], ['🌙', 'راحة العين', 'Eye comfort', 'عين ليل شاشه دافيه night eye'], ['🌀', 'حركة أقل', 'Less motion', 'حركه انيميشن motion animation'], ['▦', 'ترتيب الصفحة الرئيسية', 'Home layout', 'ترتيب layout شكل'],
    ['⏱', 'الحد اليومي', 'Daily limit', 'وقت حد limit time'], ['🔕', 'الساعات الهادية', 'Quiet hours', 'هادي اشعارات notifications quiet'], ['📳', 'الاهتزاز', 'Vibration', 'هزاز vibration'], ['🔋', 'توفير البطارية', 'Battery saver', 'بطاريه battery'],
    ['🎮', 'الجرافيك', 'Graphics', 'جرافيك جوده quality graphics 3d 2d'], ['🌐', 'أونلاين', 'Online', 'اونلاين نت online offline'], ['📱', 'نوع جهازك', 'Your device', 'جهاز موبايل ايباد device phone ipad'], ['🧘', 'ركن الراحة', 'Rest corner', 'استراحه راحه break rest']];
  function needHub(cb) {
    if (window.DSHub) return cb();
    var sc = document.createElement('script'); sc.src = ROOT + 'assets/js/ds_hub.js?v=V14'; sc.onload = cb; sc.onerror = cb; document.head.appendChild(sc);
  }
  function palette() {
    if (inFrame) return;
    var old = document.getElementById('dsPal'); if (old) { old.remove(); return; }
    needHub(function () {
      var H = window.DSHub, rows = [];
      CMDS().forEach(function (c) { rows.push({ ic: c[0], n: c[1], t: T('أمر سريع', 'Quick command'), run: c[2], cmd: 1 }); });
      SETS.forEach(function (c) { rows.push({ ic: c[0], n: T(c[1], c[2]), k: c[1] + ' ' + c[2] + ' ' + c[3] + ' اعدادات settings', t: T('⚙ إعداد', '⚙ Setting'), run: function () { location.href = ROOT + 'app/settings.html?q=' + encodeURIComponent(T(c[1], c[2])); } }); });
      DAILY.forEach(function (c) { rows.push({ ic: '🎭', n: EN ? c[1] : c[2], k: c[1] + ' ' + c[2] + ' لعبه game solo', t: T('لعبة لوحدك', 'Solo game'), run: function () { location.href = ROOT + 'games/solo/' + c[0] + '.html'; } }); });
      if (H) {
        var rec = H.recent().map(H.byId).filter(Boolean);
        rec.concat(H.items.filter(function (x) { return rec.indexOf(x) < 0; })).forEach(function (it) { rows.push({ img: ROOT + it.icon, n: it.name, t: it.text, run: function () { H.go(it, ROOT); }, r: rec.indexOf(it) >= 0 }); });
      }
      var w = document.createElement('div'); w.id = 'dsPal'; w.dir = EN ? 'ltr' : 'rtl';
      w.style.cssText = 'position:fixed;inset:0;z-index:2147483644;background:rgba(5,8,20,.7);display:flex;justify-content:center;align-items:flex-start;padding:max(8vh,20px) 12px 12px;font:700 14px Cairo,system-ui,sans-serif;color:#fff';
      w.innerHTML = '<div style="width:min(560px,100%);background:linear-gradient(160deg,rgba(22,29,66,.96),rgba(13,19,48,.97));border:1px solid rgba(255,255,255,.14);border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.6),0 0 0 1px rgba(139,92,246,.18);overflow:hidden;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)"><input id="dsPalI" autocomplete="off" placeholder="' + T('🔍 اكتب اسم لعبة أو مكان أو أمر…', '🔍 Type a game, a place or a command…') + '" style="width:100%;box-sizing:border-box;border:0;border-bottom:1px solid rgba(255,255,255,.12);background:transparent;color:#fff;font:700 17px Cairo,system-ui,sans-serif;padding:16px 18px;outline:none"><div id="dsPalL" style="max-height:min(60vh,460px);overflow:auto;padding:6px"></div><div style="padding:7px 14px;font-size:11.5px;opacity:.55;border-top:1px solid rgba(255,255,255,.08)">' + T('↑↓ اختار · Enter افتح · Esc اقفل · Ctrl+K أو / من أي صفحة', '↑↓ choose · Enter open · Esc close · Ctrl+K or / on any page') + '</div></div>';
      document.body.appendChild(w);
      var inp = w.querySelector('#dsPalI'), list = w.querySelector('#dsPalL'), sel = 0, shown = [];
      function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      function draw() {
        var q = norm(inp.value.trim());
        shown = q ? rank(rows, q).slice(0, 40) : rows.slice(0, 40);
        if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
        list.innerHTML = shown.length ? shown.map(function (r, i) { return '<button type="button" data-i="' + i + '" style="display:flex;width:100%;gap:10px;align-items:center;text-align:start;border:0;border-radius:12px;padding:8px 10px;color:#fff;cursor:pointer;font:inherit;background:' + (i === sel ? 'linear-gradient(135deg,rgba(139,92,246,.35),rgba(34,211,238,.22))' : 'transparent') + '">' + (r.img ? '<img src="' + esc(r.img) + '" alt="" style="width:34px;height:34px;flex:none">' : '<span style="width:34px;font-size:22px;text-align:center;flex:none">' + r.ic + '</span>') + '<span style="min-width:0;flex:1"><b style="display:block">' + esc(r.n) + (r.r ? ' <small style="color:#facc15">· ' + T('آخر حاجة فتحتها', 'recent') + '</small>' : '') + '</b><small style="display:block;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.t) + '</small></span></button>'; }).join('') : '<p style="opacity:.6;text-align:center;padding:16px;margin:0">' + T('مفيش حاجة بالاسم ده', 'Nothing with that name') + '</p>';
        var b = list.querySelector('[data-i="' + sel + '"]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
      }
      function run(i) { var r = shown[i]; if (!r) return; w.remove(); r.run(); }
      inp.addEventListener('input', function () { sel = 0; draw(); });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { sel = Math.min(shown.length - 1, sel + 1); draw(); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
        else if (e.key === 'Enter') { run(sel); e.preventDefault(); }
        else if (e.key === 'Escape') w.remove();
      });
      w.addEventListener('click', function (e) { if (e.target === w) return w.remove(); var b = e.target.closest('[data-i]'); if (b) run(+b.dataset.i); });
      draw(); setTimeout(function () { inp.focus(); }, 30);
    });
  }
  // V10 (V2.36.0, plan 1.9.4): a small clear note when the net is weak or gone, instead of an empty page
  var netAt = 0;
  function netNote(kind) {
    if (inFrame || !navigator.onLine) return; var now = Date.now(); if (now - netAt < 600000) return; netAt = now;
    toast(T('🐢 النت ضعيف — بنوريك الصور المحفوظة لحد ما يتحسن', '🐢 Weak internet — showing saved pictures until it gets better'), null, 4000);
  }
  // (no internet / back online is already said by ds_zone.js on every page)
  try { navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.ds === 'slownet') netNote('slow'); }); } catch (e) {}
  try { var cn = navigator.connection; if (cn && cn.addEventListener) cn.addEventListener('change', function () { if (/(^|-)2g$/.test(cn.effectiveType || '') || (cn.downlink && cn.downlink < 0.3)) netNote('slow'); }); } catch (e) {}

  // V09: the same 🔍 in every V3 top bar (pages built on ds_v3.css), so phones without a keyboard can search from anywhere
  function srchBtn() {
    if (inFrame || GAME || g('ds_l_search', 'on') === 'off') return;
    var bars = document.querySelectorAll('.v3-top'); for (var i = 0; i < bars.length; i++) {
      var bar = bars[i]; if (bar.querySelector('[data-srch]')) continue;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'v3-ic'; b.setAttribute('data-srch', '1'); b.setAttribute('aria-label', T('بحث', 'Search')); b.title = T('بحث في كل الموقع', 'Search the whole site'); b.textContent = '🔍';
      b.addEventListener('click', palette); bar.appendChild(b);
    }
  }
  addEventListener('keydown', function (e) {
    if (inFrame || g('ds_l_search', 'on') === 'off') return;
    var typing = e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); palette(); }
    else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !GAME) { e.preventDefault(); palette(); }
  });

  // ---------- start ----------
  window.DS_LOOK = { rank: rank, norm: norm, playWith: playWith, say: say, update: updateNow, live: liveV, apply: apply, palette: palette, toast: toast, mute: mute, isQuiet: isQuiet, today: today, use: useAll, day: day, ROOT: ROOT, GAME: function () { return GAME; } };
  apply();
  // ---------- V04: the whole program offline. Installed app (or the setting on) → download everything in the background, once a day at most,
  // only on Wi-Fi / no data saver, never during a game. Uses ds_offline.js (cache 'dsfull-pack', kept by sw.js across updates). ----------
  function offAuto() {
    var mode = g('ds_l_offline_auto', ''), app = false;
    try { app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
    if (mode === 'off' || (!app && mode !== 'on') || GAME || !navigator.onLine || !('caches' in window)) return;
    var c = navigator.connection || {}; if (c.saveData || c.type === 'cellular' || /2g/.test(c.effectiveType || '')) return;
    var d = new Date().toDateString(); if (g('ds_l_off_chk', '') === d) return;
    setTimeout(function () {
      if (document.visibilityState !== 'visible') return;
      s('ds_l_off_chk', d);
      var sc = document.createElement('script'); sc.src = ROOT + 'assets/js/ds_offline.js?v=V01';
      sc.onload = function () {
        if (!window.DSOff || DSOff.running()) return; var first = !DSOff.state();
        if (first) toast(T('📥 بنزّل البرنامج كله عشان يشتغل من غير نت… كمّل عادي', '📥 Saving the whole program for offline… carry on'), null, 5000);
        DSOff.start({ quiet: true, aw: true }).then(function (st) { if (st && st.ok && first) toast(T('✅ البرنامج كله اتنزل: يفتح من غير نت دلوقتي', '✅ The whole program is saved: it opens with no internet now'), null, 6000); }).catch(function () {});
      };
      document.head.appendChild(sc);
    }, 8000);
  }
  // ---------- V05: a visitor (guest account) gets fewer features: no chat, comments, friends, live, profile, city wars or online servers ----------
  function guest() {
    var r = gj('ds_guest', null); if (!r || !(r.exp > Date.now())) return false;
    try { return !Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k); }); } catch (e) { return true; }
  }
  var GUEST_NO = /\/(app\/(people|live|friend|cityhall|profile|stick|awham|city|souq)\.html|games\/chat\.html)/;
  function guestGate() {
    if (!guest() || inFrame) return;
    var st = document.getElementById('dsGuestCss'); if (!st) { st = document.createElement('style'); st.id = 'dsGuestCss'; st.textContent = '#dsChatB,#dsChatP{display:none!important}'; document.head.appendChild(st); }
    if (!GUEST_NO.test(P) || document.getElementById('dsGuestNo') || !document.body) return;
    var ov = document.createElement('div'); ov.id = 'dsGuestNo'; ov.dir = EN ? 'ltr' : 'rtl';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(5,8,20,.94);display:grid;place-items:center;padding:18px;color:#fff;font:700 15px Cairo,system-ui,sans-serif;text-align:center';
    ov.innerHTML = '<div style="max-width:420px;background:#0f172a;border:1px solid rgba(255,255,255,.16);border-radius:24px;padding:24px;display:grid;gap:12px"><div style="font-size:54px">🔒</div><b style="font-size:21px">' + T('المكان ده للحسابات الحقيقية بس', 'This place is for real accounts only') + '</b><p style="margin:0;opacity:.8;line-height:1.7">' + T('حساب الزائر بيلعب الألعاب بس (لوحده أو مع اللي جنبه). الشات والتعليقات والأصحاب والأونلاين والجوايز محتاجين حساب، وهو ببلاش.', 'A visitor account only plays the games (alone or with someone next to you). Chat, comments, friends, online and prizes need an account, and it is free.') + '</p>' +
      '<a href="' + ROOT + 'app/signup.html" style="text-decoration:none;border-radius:14px;padding:12px;font-weight:900;background:linear-gradient(135deg,#8b5cf6,#22d3ee);color:#fff">' + T('🆕 اعمل حساب', '🆕 Make an account') + '</a><a href="' + ROOT + 'index.html" style="text-decoration:none;border-radius:14px;padding:10px;font-weight:800;background:#334155;color:#fff">' + T('رجوع', 'Back') + '</a></div>';
    document.body.appendChild(ov);
  }
  // ---------- V06 (V2.31.2): on phones and tablets, buttons too small to tap get a finger-sized minimum (44 px) ----------
  // Only real buttons and button-like links that are smaller than 34 px; a page's own big buttons are left alone. ⚙ «حجم الزراير» off turns it off.
  function tapSize() {
    var D = window.DS_DEVICE; if (!D || !D.touch || g('ds_l_tapsize', 'auto') === 'off') return;
    var big = g('ds_l_tapsize', 'auto') === 'big' ? 52 : 44, busy = false;
    function pass() {
      busy = false;
      var els = document.querySelectorAll('button,[role="button"],a.btn,a.bt,a.tb,.chip[data-k],input[type=checkbox],input[type=radio],select');
      for (var i = 0; i < els.length && i < 600; i++) {
        var e = els[i]; if (e.__dsTap || e.closest('#dsLimit,#dsGuestNo,.dsLookSheet')) continue;
        var r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
        e.__dsTap = 1;
        if (r.height < 34 || r.width < 34) {
          if (e.type === 'checkbox' || e.type === 'radio') { e.style.width = e.style.height = '24px'; continue; }
          e.style.minHeight = big + 'px'; e.style.minWidth = big + 'px';
          if (parseFloat(getComputedStyle(e).fontSize) < 14) e.style.fontSize = '14px';
        }
      }
    }
    var later = function () { if (!busy) { busy = true; setTimeout(pass, 250); } };
    pass(); addEventListener('load', later);
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  function ready() {
    if (!GAME && document.querySelector('script[src*="rotate.js"]:not([data-noask])')) GAME = true;
    apply(); battery(); count(); limit(); autoUpd(); rest(); srchBtn(); offAuto(); guestGate(); if (!GAME || g('ds_l_tapsize', 'auto') !== 'off') tapSize();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();   // guard.js adds this file late, sometimes after the page is ready
  addEventListener('storage', function (e) { if (!e.key || /^(ds_l_|aser_lang)/.test(e.key)) apply(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { wake(); count(); eye(); } });
  setInterval(function () { count(); eye(); }, 15000);
})();
