/* DINOSPEAR guard V01 — © Aser Asaad. All rights reserved.
   If someone copies the files and puts them on their own site, this page stops there and sends people to the real DINOSPEAR.
   (A static site can never be 100% copy-proof — this makes a stolen copy useless and shows who made it.) */
(function () {
  var OK = /^(aseraasaad09-oss\.github\.io|localhost|127\.0\.0\.1|\[::1\])$/i;
  var h = location.hostname;
  // 9/12: the update sits on the main site from 8 Dec 00:00 Cairo, locked behind a countdown on EVERY page until 9 Dec 00:00
  if (/\/dinospear\//.test(location.pathname) && Date.now() < Date.parse('2026-12-09T00:00:00+02:00')) {
    try { var me = document.currentScript, s = document.createElement('script'); s.src = me.src.replace(/guard\.js.*$/, 'lock912.js?v=V02'); document.head.appendChild(s); } catch (e) {}
  }
  // 9/12 nearby: a page opened from a 📡 invite (#near=CODE) presses its own online button so the two phones meet in the same room
  if (/[#&]near=[A-Z]{4}/.test(location.hash || '')) addEventListener('load', function () { var n = 0; (function f() { var b = document.querySelector('#dsnFab,[data-online],#near'); if (b) b.click(); else if (++n < 15) setTimeout(f, 600); })(); });
  // 9/12 nearby: if you chose "visible to people near me", every page quietly keeps you on the nearby radar
  try { if (localStorage.getItem('ds_near_vis') === '1' && !/[?&]embed/.test(location.search)) addEventListener('load', function () { setTimeout(function () { if (window.DSNear) return DSNear.listen(); var me = document.currentScript || document.querySelector('script[src*="guard.js"]'), s = document.createElement('script'); s.src = me.src.replace(/guard\.js.*$/, 'ds_nearby.js?v=V02'); s.onload = function () { if (window.DSNear) DSNear.listen(); }; document.head.appendChild(s); }, 3000); }); } catch (e) {}
  if (location.protocol === 'file:' || OK.test(h)) return;
  if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return; // a phone testing on the home Wi-Fi
  var REAL = 'https://aseraasaad09-oss.github.io/dinospear/';
  function block() {
    var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DINOSPEAR</title></head>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#fff;font-family:Cairo,system-ui,sans-serif;text-align:center;padding:20px">' +
      '<div><div style="font-size:64px">🦖🔒</div><h1 style="margin:8px 0">' + (en ? 'This is a copied version of DINOSPEAR' : 'دي نسخة منقولة من DINOSPEAR') + '</h1>' +
      '<p style="opacity:.8;line-height:1.7">' + (en ? 'DINOSPEAR is made by Aser Asaad. The real app is here:' : 'DINOSPEAR من عمل آسر أسعد. التطبيق الحقيقي هنا:') + '</p>' +
      '<a href="' + REAL + '" style="display:inline-block;margin-top:10px;background:#22c55e;color:#052e16;font-weight:900;padding:12px 22px;border-radius:14px;text-decoration:none">▶ DINOSPEAR</a></div></body>';
  }
  if (document.documentElement) block();
  document.addEventListener('DOMContentLoaded', block);
  setTimeout(function () { location.replace(REAL); }, 8000);
})();
