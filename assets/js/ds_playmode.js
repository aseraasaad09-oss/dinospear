// DINOSPEAR play mode V02 (V02: 📶 Nearby as a main mode + effects / sound sliders in the home ⚙ sheet) — ONE setting for the whole site: 🌐 Online or 📴 Offline, without turning the internet off.
// Saved in localStorage ds_play_mode ('on' | 'off'). Every page that checks offline mode reads it
// (ds_mode.js, ds_net.js, hub_V04.js, demo hub, aserworld, boards, profile).
// Offline here only hides the online features (chat, friends, online matches) — the site still loads its sounds,
// pictures and updates from the internet, so the games keep their full sound.
// It puts the switch in: the ⚙️ settings sheet of the home page (#sheet) and a small bar at the top of the games hub (#hub).
(function () {
  if (window.DS_PLAYMODE) return;
  // what the switch shows = what the site is doing now (the saved setting, or this tab opened from the offline page / ?offline=1)
  // V02: a third mode, 📶 Nearby — the site's Bluetooth-like way is the MAIN one: every 🌐 button opens "📡 nearest device" first
  var get = function () { try { return localStorage.getItem('ds_play_mode') === 'off' || sessionStorage.getItem('ds_offline') === '1' || /[?&]offline=1/.test(location.search) ? 'off' : localStorage.getItem('ds_play_mode') === 'near' ? 'near' : 'on'; } catch (e) { return 'on'; } };
  function setMode(v) {
    try {
      localStorage.setItem('ds_play_mode', v);
      if (v === 'off') sessionStorage.setItem('ds_offline', '1'); else sessionStorage.removeItem('ds_offline');
    } catch (e) {}
    window.DS_OFFLINE = v === 'off' || !navigator.onLine;
    document.documentElement.classList.toggle('ds-off', window.DS_OFFLINE);
    paint();
  }
  window.DS_PLAYMODE = { get: get, set: setMode };
  var en = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
  var T = function (e, a) { return en() ? e : a; };
  var segs = [];
  function seg(cls) {
    var s = document.createElement('div'); s.className = cls; s.setAttribute('role', 'group');
    ['on', 'near', 'off'].forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.v = v;
      b.onclick = function (e) {
        e.preventDefault();
        if (v === 'on' && !navigator.onLine) { b.title = T('No internet right now', 'مفيش نت دلوقتي'); return; }
        setMode(v);
        if (document.getElementById('hub')) setTimeout(function () { location.href = location.pathname + (v === 'off' ? '?offline=1' : '?online=1') + location.hash; }, 150);   // the hub loads its online scripts once
      };
      s.appendChild(b);
    });
    segs.push(s); return s;
  }
  function paint() {
    var m = get();
    segs.forEach(function (s) {
      [].forEach.call(s.children, function (b) {
        b.classList.toggle('on', b.dataset.v === m);
        b.textContent = b.dataset.v === 'on' ? '🌐 ' + T('Online', 'أونلاين') : b.dataset.v === 'near' ? '📶 ' + T('Nearby', 'قريب مني') : '📴 ' + T('Offline', 'أوفلاين');
      });
    });
    [].forEach.call(document.querySelectorAll('.dspm-note'), function (n) {
      n.textContent = m === 'near'
        ? T('Nearby (like Bluetooth): every 🌐 button looks for the nearest device on your network first and links the two phones directly. No network? A small hotspot network between you.', 'قريب مني (زي البلوتوث): أي زرار 🌐 بيدوّر الأول على أقرب جهاز معاك على نفس الشبكة ويوصّل التليفونين ببعض مباشر. مفيش شبكة؟ شبكة صغيرة بينكم بالهوتسبوت.')
        : m === 'off'
        ? T('Offline: online features are hidden, the internet stays on (sounds and updates still load).', 'أوفلاين: حاجات الأونلاين بتستخبى، والنت فاضل شغال (الأصوات والتحديثات بتحمل عادي).')
        : T('Online: chat, friends and online matches are on.', 'أونلاين: الشات والأصحاب والماتشات الأونلاين شغالين.');
    });
  }
  function mount() {
    // 1) home page settings sheet
    var sheet = document.querySelector('#sheet .box');
    if (sheet && !sheet.querySelector('.dspm')) {
      var row = document.createElement('div'); row.className = 'opt dspm';
      var b = document.createElement('b'); b.className = 'dspm-h'; row.appendChild(b); row.appendChild(seg('seg'));
      var anchor = document.getElementById('segMotion'); anchor = anchor && anchor.closest('.opt');
      if (anchor && anchor.nextSibling) sheet.insertBefore(row, anchor.nextSibling); else sheet.appendChild(row);
      var note = document.createElement('p'); note.className = 'dspm-note'; note.style.cssText = 'margin:4px 0 0;font-size:12px;color:var(--muted);line-height:1.6';
      row.parentNode.insertBefore(note, row.nextSibling);
    }
    // 2) games hub: a small settings bar under the title
    var hub = document.getElementById('hub');
    if (hub && !hub.querySelector('.dspm')) {
      var st = document.createElement('style');
      st.textContent = '#hub .dspm{max-width:980px;margin:0 auto 12px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font-weight:800}' +
        '#hub .dspm .pmseg{display:inline-flex;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px}' +
        '#hub .dspm .pmseg button{border:0;background:transparent;color:inherit;font:inherit;padding:7px 14px;border-radius:999px;cursor:pointer}' +
        '#hub .dspm .pmseg button.on{background:#2563eb;color:#fff}#hub .dspm .dspm-note{width:100%;text-align:center;font-size:12px;opacity:.75;margin:0}';
      document.head.appendChild(st);
      var bar = document.createElement('div'); bar.className = 'dspm';
      var h = document.createElement('span'); h.className = 'dspm-h'; bar.appendChild(h); bar.appendChild(seg('pmseg'));
      var n2 = document.createElement('p'); n2.className = 'dspm-note'; bar.appendChild(n2);
      var games = hub.querySelector('.games'); hub.insertBefore(bar, games || null);
    }
    // 3) the public guide profile (app/guide.html): a link in the home menu and in the games hub
    var nav = document.getElementById('nav');
    if (nav && !document.getElementById('navGuide')) { var g = document.createElement('a'); g.id = 'navGuide'; g.href = 'app/guide.html'; nav.insertBefore(g, nav.children[1] || null); }
    if (hub && !document.getElementById('hubGuide')) { var g2 = document.createElement('a'); g2.id = 'hubGuide'; g2.href = '../app/guide.html'; g2.style.cssText = 'color:inherit;background:rgba(250,204,21,.18);border:1px solid rgba(250,204,21,.5);border-radius:999px;padding:7px 14px;text-decoration:none'; var bb = hub.querySelector('.dspm'); bb.insertBefore(g2, bb.querySelector('.dspm-note')); }
    [].forEach.call(document.querySelectorAll('#navGuide,#hubGuide'), function (x) { x.textContent = '📘 ' + T('How it works', 'شرح البرنامج'); });
    [].forEach.call(document.querySelectorAll('.dspm-h'), function (x) { x.textContent = '⚙️ ' + T('Play mode', 'طريقة اللعب'); });
    extras();
    paint();
  }
  // ---------- V02: home ⚙ sheet — effects on/off, sound sliders, 📡 nearest device (and a 📡 button on the home page) ----------
  function nearOpen() { function g() { window.DSNear.radar(); } if (window.DSNear && window.DSNear.find) return g(); var s = document.createElement('script'); s.src = 'assets/js/ds_nearby.js?v=V04'; s.onload = g; document.head.appendChild(s); }
  window.DS_nearOpen = nearOpen;
  function lsg(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function extras() {
    var sheet = document.querySelector('#sheet .box'), pm = sheet && sheet.querySelector('.dspm');
    if (sheet && pm && !sheet.querySelector('.dsset')) {
      var st = document.createElement('style');
      st.textContent = '#sheet .dsset input[type=range]{flex:1;min-width:120px;accent-color:#22c55e}#sheet .dsset .vv{min-width:42px;text-align:center;font-weight:800;font-variant-numeric:tabular-nums}#sheet .dsset-near{width:100%;margin-top:10px}';
      document.head.appendChild(st);
      var after = (pm.nextSibling && pm.nextSibling.classList && pm.nextSibling.classList.contains('dspm-note')) ? pm.nextSibling : pm;
      var wrap = document.createElement('div'); wrap.className = 'dsset';
      // ✨ effects: the cinema graphics + birthday + holiday effects together
      var fx = document.createElement('div'); fx.className = 'opt'; fx.innerHTML = '<b class="dsset-fxh"></b><div class="seg dsset-fx"><button type="button" data-v="1"></button><button type="button" data-v="0"></button></div>';
      fx.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var on = b.dataset.v === '1'; lss('ds_fx', on ? '1' : '0'); lss('ds_bday', on ? 'on' : 'off'); lss('ds_events', on ? 'on' : 'off'); try { window.DS_EVENTS && window.DS_EVENTS.apply(); } catch (e) {} paintX(); }; });
      wrap.appendChild(fx);
      // 🔊 / 🎵 sliders (0–100 %) → ds_vol_fx / ds_vol_mu, read by rotate.js for every game and video
      [['ds_vol_fx', 'dsset-sfx'], ['ds_vol_mu', 'dsset-mu']].forEach(function (r) {
        var row = document.createElement('div'); row.className = 'opt'; row.innerHTML = '<b class="' + r[1] + '"></b><span style="display:flex;align-items:center;gap:8px;flex:1;justify-content:flex-end"><input type="range" min="0" max="100" step="5" data-k="' + r[0] + '"><span class="vv"></span></span>';
        var inp = row.querySelector('input'); inp.value = Math.round(parseFloat(lsg(r[0], '1')) * 100) || 0; if (isNaN(parseFloat(lsg(r[0], '1')))) inp.value = 100;
        inp.oninput = function () { lss(r[0], String(inp.value / 100)); try { window.DS_SND && window.DS_SND.apply(); } catch (e) {} paintX(); };
        wrap.appendChild(row);
      });
      var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn dsset-near'; nb.onclick = function () { var sh = document.getElementById('sheet'); if (sh) sh.hidden = true; nearOpen(); };
      wrap.appendChild(nb);
      sheet.insertBefore(wrap, after.nextSibling);
    }
    var cta = document.querySelector('#home .cta');
    if (cta && !document.getElementById('nearHome')) { var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'btn ghost'; hb.id = 'nearHome'; hb.onclick = nearOpen; cta.appendChild(hb); }
    paintX();
  }
  function paintX() {
    var fxOn = lsg('ds_fx', '1') !== '0';
    [].forEach.call(document.querySelectorAll('.dsset-fx button'), function (b) { b.classList.toggle('on', (b.dataset.v === '1') === fxOn); b.textContent = b.dataset.v === '1' ? T('On', 'شغّالة') : T('Off (calmer, faster)', 'مقفولة (أهدى وأسرع)'); });
    [].forEach.call(document.querySelectorAll('.dsset-fxh'), function (x) { x.textContent = '✨ ' + T('Effects', 'المؤثرات'); });
    [].forEach.call(document.querySelectorAll('.dsset-sfx'), function (x) { x.textContent = '🔊 ' + T('Sound effects', 'صوت المؤثرات'); });
    [].forEach.call(document.querySelectorAll('.dsset-mu'), function (x) { x.textContent = '🎵 ' + T('Music & video', 'المزيكا والفيديو'); });
    [].forEach.call(document.querySelectorAll('.dsset input[type=range]'), function (i) { var v = +i.value; i.nextSibling.textContent = v ? v + '%' : '🔇'; });
    [].forEach.call(document.querySelectorAll('.dsset-near,#nearHome'), function (b) { b.textContent = '📡 ' + T('Nearest device to me', 'أقرب جهاز ليا'); });
  }
  // keep the tab in step with the saved setting
  try { if (get() === 'off') sessionStorage.setItem('ds_offline', '1'); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // labels follow the language buttons
  new MutationObserver(function () { [].forEach.call(document.querySelectorAll('.dspm-h'), function (x) { x.textContent = '⚙️ ' + T('Play mode', 'طريقة اللعب'); }); [].forEach.call(document.querySelectorAll('#navGuide,#hubGuide'), function (x) { x.textContent = '📘 ' + T('How it works', 'شرح البرنامج'); }); paint(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  new MutationObserver(function () { paintX(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
