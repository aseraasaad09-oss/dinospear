// DINOSPEAR ds_rank V01 — your rank rises the more you play, in every game and place of the program (30 ranks, visitor → emperor).
// Signed in: the server counts the minutes with its own clock (sql/planet_v01.sql → rank_beat), so all the devices of one account share one rank.
// Not signed in, or before the SQL is run: the minutes are kept on this device. Only time you really play counts: the page is open in front
// of you and you touched something in the last 2 minutes. Loaded by guard.js on game pages.
//   DSRank.rank (0 … 29) · DSRank.secs · DSRank.name(n) · DSRank.LIST · DSRank.need(n) seconds · event 'ds-rank'
(function () {
  'use strict';
  if (window.DSRank) return;
  var URL0 = 'https://djpgranztcqxyfehynux.supabase.co', LS = window.localStorage, me = document.currentScript, ROOT = me && me.src ? me.src.replace(/assets\/js\/ds_rank\.js.*$/, '') : '../';
  var EN = false; try { EN = LS.getItem('aser_lang') === 'en'; } catch (e) {}
  var MIN = [0, 10, 25, 45, 75, 120, 180, 260, 360, 480, 630, 810, 1020, 1260, 1560, 1920, 2340, 2820, 3360, 3960, 4680, 5520, 6480, 7560, 8760, 10200, 12000, 14400, 18000, 24000];   // same as rank_at in the SQL
  var LIST = [['زائر', 'Visitor', '🧳'], ['مواطن', 'Citizen', '🪪'], ['حارس', 'Guard', '🛡️'], ['شرطي', 'Officer', '👮'], ['عريف', 'Corporal', '🎖️'], ['رقيب', 'Sergeant', '🎖️'], ['مساعد', 'Warrant Officer', '🎖️'], ['ملازم', 'Lieutenant', '⭐'], ['ملازم أول', 'First Lieutenant', '⭐'], ['نقيب', 'Captain', '⭐'],
    ['رائد', 'Major', '🌟'], ['مقدم', 'Lieutenant Colonel', '🌟'], ['عقيد', 'Colonel', '🌟'], ['عميد', 'Brigadier', '🌟'], ['لواء', 'Major General', '⚔️'], ['فريق', 'General', '⚔️'], ['مشير', 'Field Marshal', '⚔️'], ['عمدة', 'Mayor', '🏘️'], ['محافظ', 'Governor', '🏙️'], ['نائب برلمان', 'Member of Parliament', '📜'],
    ['سفير', 'Ambassador', '🕊️'], ['وزير', 'Minister', '💼'], ['نائب رئيس الوزرا', 'Deputy Prime Minister', '💼'], ['رئيس الوزرا', 'Prime Minister', '🏛️'], ['نائب الرئيس', 'Vice President', '🏛️'], ['رئيس', 'President', '🦅'], ['أمير', 'Prince', '💎'], ['ملك', 'King', '👑'], ['سلطان', 'Sultan', '👑'], ['إمبراطور الكوكب', 'Emperor of the Planet', '🌍']];
  function at(s) { var r = 0; while (r < 29 && s >= MIN[r + 1] * 60) r++; return r; }
  function session() {
    if (window.DS_GUEST) return null;
    try { var k = Object.keys(LS).filter(function (x) { return /^sb-.*-auth-token$/.test(x); })[0]; if (!k) return null; var s = JSON.parse(LS.getItem(k)); s = s && (s.currentSession || s); return s && s.access_token && s.user && !(s.expires_at && s.expires_at * 1000 < Date.now() + 15000) ? s : null; } catch (e) { return null; }
  }
  function key() { return window.ASER_KEY ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = ROOT + 'key.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function rpc(fn, body) {
    if (window.DS_RPC) return window.DS_RPC(fn, body);
    var s = session(); return key().then(function () { return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: window.ASER_KEY, Authorization: 'Bearer ' + (s ? s.access_token : window.ASER_KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); })
      .then(function (r) { return r.text().then(function (t) { var j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && (j.message || j.code)) || r.status); return j; }); });
  }
  var uid = function () { var s = session(); return s ? s.user.id : ''; }, K = function () { return 'ds_rank_' + (uid() || 'guest'); };
  var A = window.DSRank = { rank: 0, secs: 0, LIST: LIST, rpc: rpc, session: session, at: at, need: function (n) { return MIN[n] * 60; }, name: function (n) { return LIST[n][EN ? 1 : 0]; }, icon: function (n) { return LIST[n][2]; } };
  try { A.secs = +LS.getItem(K()) || 0; } catch (e) {} A.rank = at(A.secs);
  function set(secs, up, gift) { var was = A.rank; A.secs = secs; A.rank = at(secs); try { LS.setItem(K(), String(secs)); } catch (e) {} if (up && A.rank > was) card(gift); try { dispatchEvent(new CustomEvent('ds-rank', { detail: A })); } catch (e) {} }
  function card(gift) {
    var d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('span'), s = document.createElement('small'); d.setAttribute('role', 'status'); d.dir = EN ? 'ltr' : 'rtl';
    d.style.cssText = 'position:fixed;z-index:2147482000;left:50%;top:calc(env(safe-area-inset-top) + 16px);transform:translate(-50%,-140%);transition:transform .45s cubic-bezier(.2,.9,.3,1.2);display:grid;grid-template-columns:auto 1fr;gap:0 12px;align-items:center;background:#0d1330;border:2px solid #fbbf24;border-radius:20px;padding:12px 20px;color:#f3f5ff;font:700 14px Cairo,system-ui,Tahoma,sans-serif;pointer-events:none;max-width:90vw';
    i.textContent = LIST[A.rank][2]; i.style.cssText = 'font-size:34px;grid-row:span 2'; b.textContent = (EN ? 'Promoted: ' : 'اترقّيت: ') + A.name(A.rank); b.style.cssText = 'font-size:18px;color:#fbbf24'; s.textContent = (gift ? (EN ? '+' + gift + ' coins. ' : '+' + gift + ' كوينز. ') : '') + (A.rank < 29 ? (EN ? 'Next: ' : 'اللي بعده: ') + A.name(A.rank + 1) : ''); d.append(i, b, s); document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.style.transform = 'translate(-50%,0)'; }); }); setTimeout(function () { d.style.transform = 'translate(-50%,-140%)'; setTimeout(function () { d.remove(); }, 500); }, 5000);
  }
  if (window.top !== window) return;                    // a game inside another page: the page outside counts
  var touched = Date.now(), last = Date.now(), T0 = 60000; ['pointerdown', 'keydown', 'touchstart', 'pointermove', 'wheel'].forEach(function (e) { addEventListener(e, function () { touched = Date.now(); }, { passive: true, capture: true }); });
  function local(add) { set(A.secs + add, true, 0); }
  function beat(first) {
    var now = Date.now(), gap = Math.round((now - last) / 1000); last = now;
    if (!first && (document.hidden || now - touched > 120000)) return;
    if (session() && navigator.onLine) rpc(first ? 'rank_me' : 'rank_beat').then(function (r) { set(r.secs, !first, r.gift); }).catch(function (e) { if (!first && /Could not find|PGRST202|does not exist/i.test(String(e.message))) local(Math.min(gap, 90)); });
    else if (!first) local(Math.min(gap, 90));
  }
  setTimeout(function () { beat(true); }, 1500); setInterval(function () { beat(false); }, T0);
})();
