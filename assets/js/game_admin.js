// DINOSPEAR game admin V02 — the admin (only an admin account, checked on the server with is_admin) gets an ADMIN button in
// EVERY game and on the main site, like in the 3D town. Each game can tell the panel what it can do:
//   window.DS_GAME = { name, cmds: [[id, en, ar], …], run(id) }
// V02: works on pages that don't load Supabase themselves — it loads it only when this phone has a signed-in session.
// Built-in for every page: POWERFUL (no damage, for games that read DS_ADM.powerful), Speed ×2 / slow ×0.5 (whole page clock),
// restart, and the site's admin page. Views/likes are NEVER editable from here (views are counted on the server, one at a time).
(function () {
  'use strict';
  if (window.__dsAdm) return; window.__dsAdm = 1;
  var URL0 = 'https://djpgranztcqxyfehynux.supabase.co', REF = 'djpgranztcqxyfehynux';
  var en = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var root = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/assets\/js\/game_admin\.js.*$/, '') : '/'; })();
  function hasSession() { try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('sb-' + REF + '-auth-token') === 0) return true; } } catch (e) {} return false; }
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }

  // ---- page clock: speed ×2 / ×0.5 for any game (requestAnimationFrame time, performance.now, Date.now) ----
  var scale = 1, pBase = 0, pFake = 0, dBase = 0, dFake = 0, hooked = false;
  var pNow = performance.now.bind(performance), dNow = Date.now, rAF = window.requestAnimationFrame && window.requestAnimationFrame.bind(window);
  function clock(s) {
    var p = pNow(), d = dNow();
    if (!hooked) { pFake = p; dFake = d; hooked = true;
      performance.now = function () { return pFake + (pNow() - pBase) * scale; };
      Date.now = function () { return Math.round(dFake + (dNow() - dBase) * scale); };
      if (rAF) window.requestAnimationFrame = function (cb) { return rAF(function () { cb(performance.now()); }); };
    } else { pFake = pFake + (p - pBase) * scale; dFake = dFake + (d - dBase) * scale; }
    pBase = p; dBase = d; scale = s;
  }
  window.DSAdmClock = clock;

  var COMMON = [
    ['powerful', 'POWERFUL mode (no damage)', 'وضع POWERFUL (مفيش ضرر)'],
    ['fast', 'Speed ×2', 'سرعة ×2'],
    ['slow', 'Slow motion ×0.5', 'تصوير بطيء ×0.5'],
    ['reload', 'Restart this page', 'ابدأ الصفحة من الأول'],
    ['site', 'Site admin page', 'صفحة الأدمن في الموقع']
  ];
  function toast(t) {
    var d = document.createElement('div'); d.textContent = t;
    d.style.cssText = 'position:fixed;z-index:2147483002;left:50%;top:14%;transform:translateX(-50%);background:#7c2d12;color:#fde047;padding:8px 14px;border-radius:12px;font:800 14px system-ui,sans-serif;pointer-events:none';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1600);
  }
  function build() {
    if (document.getElementById('dsAdm')) return;
    var b = document.createElement('button'); b.id = 'dsAdm'; b.type = 'button'; b.textContent = 'ADMIN';
    b.style.cssText = 'position:fixed;z-index:2147483000;bottom:calc(env(safe-area-inset-bottom) + 90px);inset-inline-start:10px;border:2px solid #fde047;background:#7c2d12;color:#fde047;font:900 12px system-ui,sans-serif;border-radius:12px;padding:8px 10px;letter-spacing:.06em;cursor:pointer;opacity:.85';
    var p = document.createElement('div');
    p.style.cssText = 'position:fixed;z-index:2147483001;bottom:calc(env(safe-area-inset-bottom) + 132px);inset-inline-start:10px;width:min(270px,88vw);max-height:60vh;overflow:auto;background:rgba(15,23,42,.97);border:2px solid #fde047;border-radius:16px;padding:10px;display:none;flex-direction:column;gap:6px';
    function fill() {
      p.innerHTML = '';
      var g = window.DS_GAME || {}, h = document.createElement('b'); h.textContent = 'ADMIN · ' + (g.name || document.title.split('—')[0]); h.style.color = '#fde047'; p.appendChild(h);
      (g.cmds || []).concat(COMMON).forEach(function (c) {
        var on = window.DS_ADM && window.DS_ADM[c[0]];
        var x = document.createElement('button'); x.type = 'button'; x.textContent = (en() ? c[1] : c[2]) + (on === true ? ' ✓' : '');
        x.style.cssText = 'text-align:start;border:0;border-radius:10px;padding:9px 10px;background:' + (on === true ? '#166534' : 'rgba(255,255,255,.1)') + ';color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer';
        x.onclick = function () {
          var A = window.DS_ADM = window.DS_ADM || {};
          if (c[0] === 'reload') return location.reload();
          if (c[0] === 'site') { location.href = root + 'index.html#admin'; return; }
          if (c[0] === 'powerful') A.powerful = !A.powerful;
          if (c[0] === 'fast' || c[0] === 'slow') { var other = c[0] === 'fast' ? 'slow' : 'fast'; A[c[0]] = !A[c[0]]; A[other] = false; clock(A.fast ? 2 : A.slow ? 0.5 : 1); }
          var r = null; try { r = g.run ? g.run(c[0]) : null; } catch (e) { r = String(e.message || e); }
          toast(r || (en() ? 'Done ✓' : 'تمام ✓'));
          fill();
        };
        p.appendChild(x);
      });
      var note = document.createElement('small'); note.style.cssText = 'color:#94a3b8;font:600 11px system-ui,sans-serif';
      note.textContent = en() ? 'Views and likes can\'t be changed by anyone — not even the admin.' : 'المشاهدات واللايكات محدش يقدر يغيّرها — ولا حتى الأدمن.';
      p.appendChild(note);
    }
    b.onclick = function (e) { e.stopPropagation(); var open = p.style.display !== 'flex'; p.style.display = open ? 'flex' : 'none'; if (open) fill(); };
    document.body.appendChild(b); document.body.appendChild(p);
  }
  window.DSAdmBuild = function () { if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') build(); };   // local test only
  function check() {
    var sb = window.__dsAdmSb || (window.__dsAdmSb = window.supabase.createClient(URL0, window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: false } }));
    sb.auth.getSession().then(function (s) { if (s.data && s.data.session) sb.rpc('is_admin').then(function (r) { if (r.data === true) build(); }); });
  }
  function start() {
    if (!hasSession() || !navigator.onLine) return;   // nobody signed in on this phone (or no internet): nothing to load
    var need = [];
    if (!window.supabase) need.push(load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'));
    if (!window.ASER_KEY) need.push(load(root + 'key.js'));
    Promise.all(need).then(function () { if (window.supabase && window.ASER_KEY) check(); }, function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
