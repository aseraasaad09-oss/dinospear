// DINOSPEAR play mode V01 — ONE setting for the whole site: 🌐 Online or 📴 Offline, without turning the internet off.
// Saved in localStorage ds_play_mode ('on' | 'off'). Every page that checks offline mode reads it
// (ds_mode.js, ds_net.js, hub_V04.js, demo hub, aserworld, boards, profile).
// Offline here only hides the online features (chat, friends, online matches) — the site still loads its sounds,
// pictures and updates from the internet, so the games keep their full sound.
// It puts the switch in: the ⚙️ settings sheet of the home page (#sheet) and a small bar at the top of the games hub (#hub).
(function () {
  if (window.DS_PLAYMODE) return;
  // what the switch shows = what the site is doing now (the saved setting, or this tab opened from the offline page / ?offline=1)
  var get = function () { try { return localStorage.getItem('ds_play_mode') === 'off' || sessionStorage.getItem('ds_offline') === '1' || /[?&]offline=1/.test(location.search) ? 'off' : 'on'; } catch (e) { return 'on'; } };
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
    ['on', 'off'].forEach(function (v) {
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
        b.textContent = b.dataset.v === 'on' ? '🌐 ' + T('Online', 'أونلاين') : '📴 ' + T('Offline', 'أوفلاين');
      });
    });
    [].forEach.call(document.querySelectorAll('.dspm-note'), function (n) {
      n.textContent = m === 'off'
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
    paint();
  }
  // keep the tab in step with the saved setting
  try { if (get() === 'off') sessionStorage.setItem('ds_offline', '1'); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // labels follow the language buttons
  new MutationObserver(function () { [].forEach.call(document.querySelectorAll('.dspm-h'), function (x) { x.textContent = '⚙️ ' + T('Play mode', 'طريقة اللعب'); }); [].forEach.call(document.querySelectorAll('#navGuide,#hubGuide'), function (x) { x.textContent = '📘 ' + T('How it works', 'شرح البرنامج'); }); paint(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
