/* DINOSPEAR 9/12 launch lock V01 — the update is put on the main site on 8 Dec 00:00 Cairo (a full day early) so phones download it early
   (for anyone whose internet is bad on the 9th). Until 9 Dec 00:00 Cairo the main site shows only this countdown;
   then the page reloads into the update. The hidden test site (dino-9-12) is never locked. */
(function () {
  var OPEN = Date.parse('2026-12-09T00:00:00+02:00');
  if (Date.now() >= OPEN) return;
  if (!/\/dinospear\//.test(location.pathname)) return;   // only on the main site, after the early switch
  if (window.DS_LOCK912) return; window.DS_LOCK912 = 1;   // index.html loads it and guard.js loads it on every other page
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var b = document.createElement('div');
  b.id = 'dsLock912';
  b.dir = EN ? 'ltr' : 'rtl';
  b.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;color:#fff;font-family:Cairo,system-ui,Tahoma,sans-serif;background:radial-gradient(circle at 50% 30%,#4c1d95,#0b1020 70%)';
  b.innerHTML = '<div style="font-size:64px">🎂</div><div style="font:900 26px inherit"></div><div id="dsLockT" style="font:900 44px ui-monospace,Consolas,monospace;letter-spacing:2px;direction:ltr"></div><div style="opacity:.8;max-width:420px;line-height:1.7"></div>';
  b.children[1].textContent = EN ? '✅ The 9/12 update is on your phone' : '✅ تحديث 9/12 نزل على جهازك';
  b.children[3].textContent = EN ? 'It opens at 12 midnight (Cairo). Keep this page — it opens by itself.' : 'هيفتح الساعة 12 بالليل (بتوقيت القاهرة). سيب الصفحة مفتوحة — هتفتح لوحدها.';
  function add() { (document.body || document.documentElement).appendChild(b); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  document.documentElement.style.overflow = 'hidden';
  function tick() {
    var s = Math.max(0, Math.ceil((OPEN - Date.now()) / 1000));
    b.querySelector('#dsLockT').textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (n) { return String(n).padStart(2, '0'); }).join(':');
    if (s <= 0) { location.reload(); return; }
    setTimeout(tick, 1000 - Date.now() % 1000);
  }
  tick();
})();
