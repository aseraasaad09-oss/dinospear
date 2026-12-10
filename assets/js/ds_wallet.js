// DINOSPEAR ds_wallet V01 — ONE coin for every game: سبير 🪙 SPEAR.
// Like the dollar next to the pound: every game keeps its own points, and they turn into SPEAR at a fixed rate.
//   1 🪙 SPEAR = 50 game points.  Win bonus +20 🪙.  A boss kill +100 🪙.  Max 400 🪙 a day from playing (stops farming).
// Saved in localStorage ds_spear (the balance) + ds_spear_log (last 40 moves) + ds_spear_day; ds_sync.js carries them to all
// your devices. Visitors (👤) don't collect it (ds_guest.js blocks ds_spear). Spending comes with the 📇 Index shop (stage 18).
//   DSWallet.get()  DSWallet.add(n, why)  DSWallet.spend(n, why) → true/false  DSWallet.fromPoints(points, why, win)  DSWallet.panel()
(function () {
  'use strict';
  if (window.DSWallet) return;
  var RATE = 50, DAY_MAX = 400, WIN = 20;
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.split('assets/js/')[0] : '/'; })();
  var en = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return en() ? e : a; };
  var num = function (k) { var v = 0; try { v = parseInt(localStorage.getItem(k), 10); } catch (e) {} return isNaN(v) ? 0 : v; };
  var J = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} };
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dayUsed() { var d = J('ds_spear_day', {}); return d.d === today() ? d.n || 0 : 0; }
  function log(n, why) { var L = J('ds_spear_log', []); L.unshift({ n: n, w: String(why || '').slice(0, 40), at: Date.now() }); put('ds_spear_log', L.slice(0, 40)); }
  function capNow() { var P = window.DS_PERKS || []; return P.indexOf('cap') >= 0 ? 1000 : ((+localStorage.getItem('ds_boost') || 0) > Date.now() || P.indexOf('x2') >= 0 ? DAY_MAX * 2 : DAY_MAX); }
  function get() { return num('ds_spear'); }
  function set(v) { put('ds_spear', String(Math.max(0, Math.floor(v)))); try { dispatchEvent(new CustomEvent('ds-spear')); } catch (e) {} return get(); }
  function chip(n) {
    if (!document.body) return;
    var t = document.createElement('div'); t.setAttribute('role', 'status');
    t.textContent = (n > 0 ? '+' : '') + n + ' 🪙 ' + T('سبير', 'SPEAR');
    t.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 64px);left:50%;transform:translate(-50%,10px);z-index:2147483646;background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#3b2300;border-radius:999px;padding:8px 16px;font:900 15px system-ui,Tahoma,sans-serif;box-shadow:0 8px 24px rgba(245,158,11,.45);pointer-events:none;opacity:0;transition:transform .35s cubic-bezier(.2,.9,.3,1.3),opacity .35s';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'translate(-50%,0)'; });
    setTimeout(function () { t.style.opacity = '0'; t.style.transform = 'translate(-50%,-14px)'; }, 1900); setTimeout(function () { t.remove(); }, 2400);
    paintAll();
  }
  // earn from playing (daily cap); returns what was really added
  function add(n, why, noCap) {
    n = Math.floor(n || 0); if (n <= 0) return 0;
    if (window.DS_GUEST) { return 0; }
    var P = window.DS_PERKS || [], boost = (+localStorage.getItem('ds_boost') || 0) > Date.now() || P.indexOf('x2') >= 0; if (boost && !noCap) n *= 2;   // ⚡ shop boost or ⭐ x2 perk
    var cap = capNow();
    if (!noCap) { var left = cap - dayUsed(); if (left <= 0) return 0; n = Math.min(n, left); put('ds_spear_day', { d: today(), n: dayUsed() + n }); }
    var before = get(); set(before + n); if (get() === before) return 0;   // storage blocked (visitor)
    log(n, why); chip(n); return n;
  }
  function spend(n, why) { n = Math.floor(n || 0); if (n <= 0 || get() < n || window.DS_GUEST) return false; set(get() - n); log(-n, why); paintAll(); return true; }
  function fromPoints(points, why, won) { var n = Math.floor(Math.max(0, points || 0) / RATE); if (points > 0 && n < 1) n = 1; n = Math.min(n, 60); if (won) n += WIN; return add(n, why); }
  // 🪙 chip for headers + the wallet sheet
  var chips = [];
  function paintAll() { var vip = (window.DS_PERKS || []).indexOf('vip') >= 0; chips.forEach(function (c) { c.querySelector('b').textContent = get().toLocaleString(en() ? 'en' : 'ar-EG'); c.querySelector('span').textContent = vip ? '💎' : '🪙'; c.style.outline = vip ? '2px solid #a78bfa' : ''; }); }
  function makeChip() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ds-spear-chip'; b.title = T('محفظة سبير', 'SPEAR wallet');
    b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:7px 12px;background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#3b2300;font:900 14px system-ui,Tahoma,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(245,158,11,.35)';
    b.innerHTML = '<span aria-hidden="true">🪙</span><b>0</b>'; b.onclick = panel; chips.push(b); paintAll(); return b;
  }
  function panel() {
    var bg = document.createElement('div'); bg.dir = en() ? 'ltr' : 'rtl';
    bg.style.cssText = 'position:fixed;inset:0;z-index:2147483645;background:rgba(2,6,23,.7);display:flex;align-items:flex-end;justify-content:center;padding:12px';
    var c = document.createElement('div');
    c.style.cssText = 'width:min(440px,100%);max-height:86vh;overflow:auto;background:#0f172a;color:#fff;border:1px solid #f59e0b;border-radius:24px;padding:20px;display:grid;gap:12px;font-family:system-ui,Tahoma,sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.4)';
    var L = J('ds_spear_log', []);
    c.innerHTML = '<div style="text-align:center"><div style="font-size:44px">🪙</div><div style="font-size:13px;opacity:.75"></div><div style="font-size:40px;font-weight:900;color:#fbbf24" id="wBal"></div></div>' +
      '<div style="background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.4);border-radius:16px;padding:12px;line-height:1.7;font-size:14px" id="wHow"></div>' +
      '<div style="font-weight:800" id="wLh"></div><div id="wLog" style="display:grid;gap:6px"></div><button type="button" id="wX" style="border:0;border-radius:14px;padding:12px;background:#334155;color:#fff;font:800 15px system-ui,Tahoma,sans-serif;cursor:pointer"></button>';
    c.children[0].children[1].textContent = T('سبير · العملة الموحّدة لكل الألعاب', 'SPEAR · one coin for every game');
    c.querySelector('#wBal').textContent = get().toLocaleString(en() ? 'en' : 'ar-EG');
    c.querySelector('#wHow').innerHTML = '';
    [T('💱 1 🪙 سبير = 50 نقطة في أي لعبة (زي الدولار قصاد الجنيه).', '💱 1 🪙 SPEAR = 50 points in any game (like a dollar next to the local money).'),
     T('🏆 كسبت؟ +20 🪙 زيادة. قتلت بوس؟ +100 🪙.', '🏆 Won? +20 🪙 extra. Beat a boss? +100 🪙.'),
     T('📅 لحد 400 🪙 في اليوم من اللعب. النهارده خدت: ', '📅 Up to 400 🪙 a day from playing. Today: ') + dayUsed() + ' / ' + capNow(),
     T('🛒 قريب: تشتري بيها سكنات وقدرات من محل الإندكس.', '🛒 Soon: buy skins and powers in the Index shop.'),
     T('🔄 بتتنقل مع حسابك لكل أجهزتك.', '🔄 Follows your account to all your devices.')].forEach(function (t) { var d = document.createElement('div'); d.textContent = t; c.querySelector('#wHow').appendChild(d); });
    if (window.DS_GUEST) { var g = document.createElement('div'); g.textContent = T('👤 انت زائر: مش بتجمع سبير. اعمل حساب.', '👤 Visitor: you don\'t collect SPEAR. Make an account.'); g.style.color = '#7dd3fc'; c.querySelector('#wHow').appendChild(g); }
    c.querySelector('#wLh').textContent = T('آخر الحركات', 'Latest');
    var lg = c.querySelector('#wLog');
    if (!L.length) { var e = document.createElement('div'); e.style.opacity = '.7'; e.textContent = T('لسه مفيش. العب أي لعبة وهتجمع سبير.', 'Nothing yet. Play any game to collect SPEAR.'); lg.appendChild(e); }
    L.slice(0, 12).forEach(function (x) { var r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:space-between;gap:8px;background:rgba(255,255,255,.05);border-radius:12px;padding:8px 12px;font-size:14px'; var a = document.createElement('span'); a.textContent = x.w || '🎮'; var b = document.createElement('b'); b.textContent = (x.n > 0 ? '+' : '') + x.n + ' 🪙'; b.style.color = x.n > 0 ? '#4ade80' : '#f87171'; r.append(a, b); lg.appendChild(r); });
    var ix = document.createElement('a'); ix.textContent = '📇 ' + T('الإندكس والمحل: اصرف سبير', 'Index & shop: spend SPEAR'); ix.style.cssText = 'display:block;text-align:center;text-decoration:none;border-radius:14px;padding:12px;background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#3b2300;font:900 15px system-ui,Tahoma,sans-serif';
    ix.href = BASE + 'app/collection.html'; c.insertBefore(ix, c.querySelector('#wLh'));
    var close = function () { bg.remove(); }; c.querySelector('#wX').textContent = T('اقفل', 'Close'); c.querySelector('#wX').onclick = close; bg.onclick = function (ev) { if (ev.target === bg) close(); };
    bg.appendChild(c); document.body.appendChild(bg);
  }
  addEventListener('storage', function (e) { if (e.key === 'ds_spear') paintAll(); });
  addEventListener('ds-sync', paintAll); addEventListener('ds-perks', paintAll);
  window.DSWallet = { get: get, add: add, spend: spend, fromPoints: fromPoints, chip: makeChip, panel: panel, RATE: RATE };
})();
