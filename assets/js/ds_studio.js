/* ds_studio.js V01 (14/12, V2.21.0) — the way back to the 🎬 Studio zone.
   A tool opened from studio/index.html has ?from=studio. This file (loaded by guard.js on every page) then:
   • shows a small «🎬 الاستوديو» button at the top that goes straight back to the studio,
   • turns the tool's own back button (#back) and its links to the home/games pages into «back to the studio»,
   • keeps doing that while you move between tools (sessionStorage), and forgets it once you are back in the studio,
   • ?open=hero2d opens the 2D hero maker (ds_char2d.js) right away. */
(function () {
  'use strict';
  if (window.DS_STUDIO) return; window.DS_STUDIO = 1;
  var me = document.currentScript && document.currentScript.src, ROOT = me ? me.replace(/assets\/js\/ds_studio\.js.*$/, '') : '../';
  var STUDIO = ROOT + 'studio/index.html', q = location.search, on = /[?&]from=studio\b/.test(q);
  var inStudio = /\/studio\/(index\.html)?$/.test(location.pathname);
  try { if (inStudio) { sessionStorage.removeItem('ds_from'); return; } if (on) sessionStorage.setItem('ds_from', 'studio'); else on = sessionStorage.getItem('ds_from') === 'studio'; } catch (e) {}
  if (/[?&]open=hero2d\b/.test(q)) addEventListener('load', function () {
    window.DS_CHAR_NOBTN = 1;
    var go = function () { try { window.DSChar.open(); } catch (e) {} };
    if (window.DSChar) return setTimeout(go, 200);
    var s = document.createElement('script'); s.src = ROOT + 'assets/js/ds_char2d.js?v=V04'; s.onload = go; document.head.appendChild(s);
  });
  if (!on || window.top !== window) return;
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  function back() { location.href = STUDIO; }
  // the tool's own back / home links lead to the studio while you came from it
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('#back, a[href]'); if (!el) return;
    var h = el.getAttribute('href') || '';
    if (el.id === 'back' || /^(\.\.\/)+(index\.html|demo\/index\.html|demo\/|t\/|m\/)?(#.*)?$/.test(h)) { e.preventDefault(); e.stopImmediatePropagation(); back(); }
  }, true);
  function pill() {
    if (document.getElementById('dsStudioB')) return;
    var b = document.createElement('a'); b.id = 'dsStudioB'; b.href = STUDIO; b.textContent = EN ? '🎬 Studio' : '🎬 الاستوديو';
    b.setAttribute('style', 'position:fixed;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483600;background:linear-gradient(90deg,#f59e0b,#ec4899);color:#fff;font:900 14px Cairo,system-ui,sans-serif;padding:6px 14px;border-radius:999px;text-decoration:none;box-shadow:0 6px 16px rgba(0,0,0,.35);opacity:.92');
    b.onclick = function (e) { e.preventDefault(); back(); };
    document.body.appendChild(b);
  }
  if (document.body) pill(); else addEventListener('DOMContentLoaded', pill);
})();
