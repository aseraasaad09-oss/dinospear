/* DINOSPEAR boss medals on the profile V01 (9/12): a row of medals under the profile numbers.
   💠 platinum = the first team that beat that boss, 🥇 gold = the second, 🟤 rusty = after that.
   Your own profile also shows medals still waiting to reach the server. Tap a medal to see which boss it was. */
(function () {
  'use strict';
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var g = function (k) { var P = window.DS_PROFILE; return P ? P[k] : undefined; };
  var css = document.createElement('style');
  css.textContent = '.dsMed{margin:10px auto 0;max-width:520px;text-align:center}.dsMed b{display:block;font-size:14px;margin-bottom:6px;opacity:.85}' +
    '.dsMed .r{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.dsMed button{border:0;border-radius:14px;padding:7px 11px;font:900 13px system-ui;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.25)}' +
    '.dsMed button.w{opacity:.55;outline:2px dashed rgba(255,255,255,.5)}';
  document.head.appendChild(css);
  var box = null, last = '';
  function mount() {
    if (box) return box; var st = document.querySelector('.head .stats'); if (!st) return null;
    box = document.createElement('div'); box.className = 'dsMed'; st.after(box); return box;
  }
  function paint(rows) {
    var b = mount(); if (!b) return; b.innerHTML = '';
    if (!rows.length) { b.hidden = true; return; } b.hidden = false;
    var h = document.createElement('b'); h.textContent = '🏅 ' + T('ميداليات البوس', 'Boss medals'); b.appendChild(h);
    var r = document.createElement('div'); r.className = 'r'; b.appendChild(r);
    var rank = { redgold: -1, platinum: 0, gold: 1, silver: 2, bronze: 3, rusty: 4 };
    // honour medal: every 25 gold = a quarter of a red-gold medal; 100 gold = one 🏵️ (as rare as platinum)
    var golds = rows.filter(function (m) { return m.t === 'gold'; }).length, rg = Math.floor(golds / 100), q = Math.floor((golds % 100) / 25);
    if (rg || q) { var hn = document.createElement('div'); hn.className = 'mute'; hn.style.cssText = 'font-weight:900;margin-bottom:6px'; hn.textContent = '🎖️ ' + T('وسام الشرف: ', 'Badge of honour: ') + (rg ? rg + ' 🏵️ ' : '') + (q ? q + '/4 ' + T('من ميدالية الذهب الأحمر', 'of a red-gold medal') : ''); b.insertBefore(hn, r); }
    rows.sort(function (x, y) { return (rank[x.t] == null ? 9 : rank[x.t]) - (rank[y.t] == null ? 9 : rank[y.t]) || x.at - y.at; }).forEach(function (m) {
      var M = window.DSBoss && DSBoss.MEDAL[m.t], bo = window.DSBoss && DSBoss.byId(m.b), btn = document.createElement('button');
      if (M) { btn.style.background = M.bg; btn.style.color = M.fg; } else btn.className = 'w';
      btn.textContent = (M ? M.ic : '⏳') + ' ' + (bo ? bo.ic + ' ' + bo.name[EN() ? 1 : 0] : m.b);
      btn.onclick = function () { var toast = g('toast') || alert; toast(M ? T('ميدالية ' + M.n[0] + ' — ', M.n[1] + ' medal — ') + (bo ? bo.name[EN() ? 1 : 0] : m.b) : T('مستنية السيرفر', 'Waiting for the server')); };
      r.appendChild(btn);
    });
  }
  function load() {
    var own = g('own'), sb = g('sb'), prof = g('prof'), me = g('me'), rows = [], seen = {};
    var name = own ? (me && me.username) : (prof && prof.username);
    var add = function (b, t, at) { if (seen[b]) return; seen[b] = 1; rows.push({ b: b, t: t, at: at || 0 }); };
    var local = function () {
      if (!own) return;
      try { var M = JSON.parse(localStorage.getItem('ds_medals') || '{}'); Object.keys(M).forEach(function (k) { add(k, M[k].t, M[k].at); }); } catch (e) {}
      try { JSON.parse(localStorage.getItem('ds_medals_pending') || '[]').forEach(function (x) { add(x.b, null, x.at); }); } catch (e) {}
    };
    if (sb && name && g('cloud')) {
      sb.rpc('boss_medals_of', { p_username: name }).then(function (r) { (r.data || []).forEach(function (x) { add(x.boss, x.tier, Date.parse(x.created_at)); }); local(); paint(rows); }, function () { local(); paint(rows); });
    } else { local(); paint(rows); }
  }
  function need(cb) { if (window.DSBoss) return cb(); var s = document.createElement('script'); s.src = '../assets/js/ds_bosses.js?v=V04'; s.onload = cb; document.head.appendChild(s); }
  window.DSMedals = { head: function () { var k = (g('own') ? 'me' : '') + '|' + ((g('prof') || {}).username || '') + '|' + g('cloud'); if (k === last) return; last = k; need(load); } };
})();
