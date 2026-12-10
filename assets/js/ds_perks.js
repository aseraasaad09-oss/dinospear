// DINOSPEAR ds_perks V01 — special perks the admin gives to people he picks (stage 19).
// The server list (sql/player_perks_v01.sql → my_perks) is the truth; ds_perks is only a cache, refreshed on every load.
//   💎 vip     VIP badge on your 🪙 wallet and 📇 Index
//   ⚡ x2      double SPEAR from every game, always
//   👕 skins5  5 skin slots in the 3D city
//   📅 cap     daily SPEAR cap 1000 instead of 400
//   🖼️ frame   golden frame on your Index
// window.DS_PERKS = ['vip', …]; event 'ds-perks'. DSPerks.has(p), DSPerks.rpc(fn, body) for signed-in calls.
(function () {
  'use strict';
  if (window.DSPerks) return;
  var URL0 = 'https://djpgranztcqxyfehynux.supabase.co', LS = window.localStorage;
  var LIST = ['vip', 'x2', 'skins5', 'cap', 'frame'];
  function session() {
    if (window.DS_GUEST) return null;
    try {
      var k = Object.keys(LS).filter(function (x) { return /^sb-.*-auth-token$/.test(x); })[0]; if (!k) return null;
      var s = JSON.parse(LS.getItem(k)); s = s && (s.currentSession || s);
      if (!s || !s.access_token || !s.user || (s.expires_at && s.expires_at * 1000 < Date.now() + 30000)) return null;
      return s;
    } catch (e) { return null; }
  }
  function rpc(fn, body) {
    var s = session(), a = window.ASER_KEY; if (!s || !a) return Promise.reject('nosession');
    return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: a, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw (j && j.message) || r.status; return j; }); });
  }
  function apply(p) {
    p = (Array.isArray(p) ? p : []).filter(function (x) { return LIST.indexOf(x) >= 0; });
    window.DS_PERKS = p;
    try {
      LS.setItem('ds_perks', JSON.stringify(p));
      if (p.indexOf('skins5') >= 0 && (+LS.getItem('ds_skin_slots') || 3) < 5) LS.setItem('ds_skin_slots', '5');
    } catch (e) {}
    try { dispatchEvent(new CustomEvent('ds-perks', { detail: p })); } catch (e) {}
  }
  var cached = []; try { cached = JSON.parse(LS.getItem('ds_perks') || '[]'); } catch (e) {}
  if (!session()) cached = [];   // signed out / visitor: no perks
  apply(cached);
  function load(n) {
    if (!window.ASER_KEY) { if ((n || 0) < 20) setTimeout(function () { load((n || 0) + 1); }, 300); return; }
    if (!session()) return;
    rpc('my_perks').then(apply).catch(function () {});
  }
  load(0);
  window.DSPerks = { has: function (p) { return (window.DS_PERKS || []).indexOf(p) >= 0; }, rpc: rpc, signedIn: function () { return !!session(); }, LIST: LIST, refresh: load };
})();
