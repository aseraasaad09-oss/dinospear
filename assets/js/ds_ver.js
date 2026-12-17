// DINOSPEAR ds_ver V01 — the public version number + copyright line.
// Version scheme (the owner's rule, 13/12/2026): VMAJOR.MINOR.PATCH, picked by HOW BIG the update is, never by counting.
//   1st number MAJOR +1 = the update changes the whole program            (V2.16.3 → V3.0.0)
//   2nd number MINOR +1 = a big update that changes many things, not all (V2.15.2 → V2.16.0, the 3rd number goes back to 0)
//   3rd number PATCH +1 = a small update: glitch fixes, a small change in the chat, a small new feature (V2.16.0 → V2.16.1)
//   A number can pass 9 (V2.10.0, V2.16.12): it never rolls over into the next one.
// The old internal tag (APP_V = 'V72' in home.js) still drives the updater; this is what players see.
(function () {
  'use strict';
  var VER = 'V2.32.2', YEAR = 2026;
  window.DS_VER = VER;
  function ar() {
    return (document.documentElement.lang || 'ar').indexOf('ar') === 0;
  }
  function text() {
    return ar()
      ? '© ' + YEAR + ' Aser World. جميع الحقوق محفوظة. · الإصدار ' + VER
      : '© ' + YEAR + ' Aser World. All rights reserved. · Version ' + VER;
  }
  window.DS_copyText = text;
  function paint() {
    var f = document.querySelector('footer'); if (!f) return;
    var el = document.getElementById('dsCopy');
    if (!el) {
      el = document.createElement('div'); el.id = 'dsCopy';
      el.style.cssText = 'margin-top:8px;font-size:13px;opacity:.85;unicode-bidi:plaintext';
      (f.querySelector('.wrap') || f).appendChild(el);
    }
    el.textContent = text();
  }
  // daily streak (10/12): opening the site, the games or the 3D town on a day counts. Same key and format as the
  // games hub (ds_ideas.js), so ds_sync carries it to the account on every device.
  var st = null;
  function day(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function tick() {
    var s = {}; try { s = JSON.parse(localStorage.getItem('ds_streak') || '{}') || {}; } catch (e) {}
    var today = day(Date.now()), yest = day(Date.now() - 864e5), fresh = s.d !== today;
    if (fresh) { s.n = s.d === yest ? (s.n || 0) + 1 : 1; s.d = today; s.best = Math.max(s.best || 0, s.n); try { localStorage.setItem('ds_streak', JSON.stringify(s)); } catch (e) {} }
    st = s; return fresh;
  }
  window.DS_streak = function () { if (!st) tick(); return st; };
  function toast() {
    var t = document.createElement('div'), a = ar(), n = st.n;
    t.textContent = '🔥 ' + (a ? 'ستريك ' + n + ' يوم ورا بعض' + (n > 1 ? '!' : ' — ارجع بكرة تكمّلها') : n + '-day streak' + (n > 1 ? '!' : ' — come back tomorrow'));
    t.style.cssText = 'position:fixed;z-index:95;left:50%;top:calc(max(14px,env(safe-area-inset-top)) + 54px);transform:translateX(-50%);background:linear-gradient(90deg,#f97316,#ef4444);color:#fff;font:800 15px system-ui,sans-serif;padding:10px 18px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.3);pointer-events:none;transition:opacity .5s';
    document.body.appendChild(t); setTimeout(function () { t.style.opacity = '0'; }, 3200); setTimeout(function () { t.remove(); }, 3800);
  }
  var isNew = tick();
  function start() { paint(); if (isNew && document.body) toast(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // the language switch re-renders [data-i] — follow it
  new MutationObserver(function () { var el = document.getElementById('dsCopy'); if (el && el.textContent !== text()) el.textContent = text(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
})();
