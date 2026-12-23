// DINOSPEAR ds_sahra V01: the way to SAHRA (the new app) from every page.
// Pages: a lantern tab on the side of the screen, and one card at the end of the page.
// Games: the tab only, and it leaves by itself after 14 seconds so it never sits on the controls.
// The small x hides it until tomorrow. Nothing here blocks a click outside the tab itself.
(function () {
  'use strict';
  if (window.DS_SAHRA || window.top !== window || /[?&]embed/.test(location.search)) return;
  window.DS_SAHRA = 1;
  var P = location.pathname, HOME = 'https://sahra-play.pages.dev/', game = /\/(games|forgotten|war|town|world|zone|demo|aserworld)\//.test(P) && !/\/games\/(arcade|solo|boards|indie|pack)\/(index\.html)?$/.test(P);
  var ar = (document.documentElement.lang || 'ar').indexOf('ar') === 0, T = function (a, e) { return ar ? a : e; };
  var day = new Date().toDateString(), off = ''; try { off = localStorage.getItem('ds_sahra_off') || ''; } catch (e) {}
  // the page of the same kind of game over there
  var to = [[/chess/, 'shatranj', 'شطرنج 3D في سهرة', '3D chess in Sahra'], [/zombie|killer|hide|qandil|forgotten|wildworld/, 'rohob', 'رعب بجد في سهرة', 'Real horror in Sahra'], [/aserworld/, 'aserworld', 'عالم آسر الجديد في سهرة', 'The new Aser World in Sahra'], [/moto|rush/, 'moto', 'موتوسيكلات في سهرة', 'Motorbikes in Sahra'], [/\/war\//, 'dinowar', 'حرب الديناصورات في سهرة', 'Dino War in Sahra'], [/town|world|city/, 'aserworld', 'مدن حقيقية في سهرة', 'Real cities in Sahra']].filter(function (r) { return r[0].test(P); })[0];
  var url = HOME + (to ? 'play/' + to[1] + '/' : ''), line = to ? T(to[2], to[3]) : T('البرنامج الجديد بألعاب 3D', 'The new app with 3D games');
  var LAMP = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3v5" stroke="#ffc06a" stroke-width="3" stroke-linecap="round"/><path d="M16 12h16l3 6H13z" fill="#ffc06a"/><path d="M14 18h20l-2 18H16z" fill="#ff9d3a"/><path d="M19 20h10l-1 14h-8z" fill="#ffe7b0"/><path d="M15 36h18l-3 6H18z" fill="#ffc06a"/></svg>';
  var CSS = '#dsSahra{position:fixed;z-index:60;right:0;top:34%;display:flex;align-items:center;direction:' + T('rtl', 'ltr') + ';font-family:inherit;transition:opacity .6s,transform .6s}#dsSahra.bye{opacity:0;transform:translateX(100%);pointer-events:none}#dsSahra a{display:flex;align-items:center;gap:8px;min-height:48px;padding:4px 8px;border-radius:16px 0 0 16px;background:linear-gradient(135deg,#2a160b,#7a3b16);color:#fff;text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.35)}#dsSahra svg{width:34px;height:34px;flex:none}#dsSahra span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .5s;font-size:14px;line-height:1.3}#dsSahra b{display:block;font-size:17px}#dsSahra.open span,#dsSahra a:hover span,#dsSahra a:focus-visible span{max-width:240px}#dsSahra button{position:absolute;left:-12px;top:-14px;width:28px;height:28px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:#2a160b;color:#fff;font:700 15px/28px system-ui,sans-serif;cursor:pointer}#dsSahra button::after{content:"";position:absolute;inset:-8px}' +
    '#dsSahraCard{display:flex;align-items:center;gap:14px;flex-wrap:wrap;box-sizing:border-box;width:calc(100% - 28px);max-width:760px;margin:28px auto;padding:16px 18px;border-radius:20px;background:linear-gradient(135deg,#2a160b,#4a2412 55%,#7a3b16);color:#fff;text-decoration:none;direction:' + T('rtl', 'ltr') + '}#dsSahraCard svg{width:52px;height:52px;flex:none}#dsSahraCard span{flex:1 1 180px;font-size:15px;line-height:1.6}#dsSahraCard b{display:block;font-size:22px}#dsSahraCard i{font-style:normal;font-weight:800;background:#ffc06a;color:#2a160b;padding:11px 18px;border-radius:14px}@media print{#dsSahra,#dsSahraCard{display:none}}@media (prefers-reduced-motion:reduce){#dsSahra,#dsSahra span{transition:none}}';
  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (off !== day) {
      var d = document.createElement('div'); d.id = 'dsSahra'; d.className = 'open';
      d.innerHTML = '<a target="_blank" rel="noopener" aria-label="' + T('افتح سهرة', 'Open Sahra') + '">' + LAMP + '<span><b>' + T('سهرة', 'Sahra') + '</b></span></a><button type="button" aria-label="' + T('إخفاء', 'Hide') + '">\u00d7</button>';
      d.querySelector('a').href = url; d.querySelector('span').appendChild(document.createTextNode(line));
      d.querySelector('button').onclick = function () { d.remove(); try { localStorage.setItem('ds_sahra_off', day); } catch (e) {} };
      ['pointerdown', 'touchstart', 'mousedown'].forEach(function (k) { d.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); });
      document.body.appendChild(d);
      setTimeout(function () { d.classList.remove('open'); }, 4000);
      if (game) setTimeout(function () { d.classList.add('bye'); setTimeout(function () { d.remove(); }, 700); }, 14000);
    }
    if (game || document.querySelector('a[href*="sahra-play"]:not(#dsSahra a)') || document.body.scrollHeight < innerHeight * 1.05) return;
    var c = document.createElement('a'), f = document.querySelector('body > footer, footer'), m = document.querySelector('main');
    c.id = 'dsSahraCard'; c.href = url; c.target = '_blank'; c.rel = 'noopener';
    c.innerHTML = LAMP + '<span><b>' + T('سهرة', 'Sahra') + '</b>' + T('ألعاب عربية 3D من المتصفح ومن غير تحميل، ومدن حقيقية تمشي فيها، وعم سهران بيرد عليك', 'Arabic 3D games in the browser, real cities to walk in, and a helper who answers you') + '</span><i>' + T('افتح سهرة', 'Open Sahra') + '</i>';
    if (f) f.parentNode.insertBefore(c, f); else (m || document.body).appendChild(c);
  }
  if (document.readyState === 'complete') setTimeout(start, 1200); else addEventListener('load', function () { setTimeout(start, 1200); });
})();
