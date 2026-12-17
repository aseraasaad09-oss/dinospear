// DINOSPEAR ds_sync V01 — the same account on every device: game progress, coins, medals, settings and drafts follow you.
// How: every save on this device gets a time (ds_sync_meta). Changes go up to Supabase (rpc sync_push) a few seconds later,
// and when a page opens / comes back to the front / every 90 s, the newer saves from your other devices come down (rpc sync_pull).
// The newer save always wins. No realtime connection is used (the free plan's 200-connection limit stays for the games).
// Needs sql/player_sync_v01.sql in Supabase; until then it quietly does nothing. Visitors (👤) and signed-out players are not synced.
(function () {
  'use strict';
  if (window.DS_SYNC) return;
  var URL0 = 'https://djpgranztcqxyfehynux.supabase.co', LS = window.localStorage, ST = Storage.prototype;
  var rawSet = ST.setItem, rawDel = ST.removeItem;
  // things that belong to this device only (or are too big / secret) are never synced
  var SKIP = /^(aser_lang$|ds_lang$|sb-|supabase|ds_sync|ds_dev$|ds_ui|ds_q$|ds_gfx_lvl|ds_net_id|ds_pin|ds_guest|ds_add_friend|ds_offline|ds_play_mode|ds_installed|ds_install_snooze|ds_last_v|ds_upd_ok|ds_auto_upd|ds_rot_|ds_navtab_x|ds_ideas_tab|ds_pb_tab|ds_view_chunks|ds_local_answer|ds_near_|ds_autofull|ds_cam$|ds_boss_force|ds_dec9_force|ds_timer_off|tt_games_backup|dsver|workbox|debug|_)/;
  var MAX = 200000;   // one value bigger than ~200 KB (pictures) stays on the device
  function ok(k) { return typeof k === 'string' && k.length <= 80 && !SKIP.test(k); }
  function getJ(k, d) { try { return JSON.parse(LS.getItem(k) || '') || d; } catch (e) { return d; } }
  function putJ(k, v) { try { rawSet.call(LS, k, JSON.stringify(v)); } catch (e) {} }
  // the game page and the hub around it (iframe) both run this: merge the times instead of overwriting each other
  function putMeta() { var cur = getJ('ds_sync_meta', {}); Object.keys(meta).forEach(function (k) { if (!(cur[k] >= meta[k])) cur[k] = meta[k]; }); meta = cur; putJ('ds_sync_meta', meta); }
  var meta = getJ('ds_sync_meta', {}), dirty = {}, timer = null, busy = false;
  function session() {
    if (window.DS_GUEST) return null;
    try {
      var k = Object.keys(LS).filter(function (x) { return /^sb-.*-auth-token$/.test(x); })[0]; if (!k) return null;
      var s = JSON.parse(LS.getItem(k)); s = s && (s.currentSession || s);
      if (!s || !s.access_token || !s.user) return null;
      if (s.expires_at && s.expires_at * 1000 < Date.now() + 30000) return null;   // expired: the signed-in pages refresh it, we try again later
      return s;
    } catch (e) { return null; }
  }
  function key() { return window.ASER_KEY || null; }
  function rpc(fn, body, keep) {
    var s = session(), a = key(); if (!s || !a) return Promise.reject('nosession');
    return fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: !!keep, headers: { apikey: a, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  // remember when each thing changed on this device
  var mt = null; function saveMeta() { if (mt) return; mt = setTimeout(function () { mt = null; putMeta(); }, 1000); }   // games that save every frame don't rewrite this every frame
  function mark(k) { if (!ok(k)) return; meta[k] = Date.now(); dirty[k] = 1; saveMeta(); schedule(); }
  try {
    ST.setItem = function (k, v) { var r = rawSet.call(this, k, v); if (this === LS) mark(String(k)); return r; };
    ST.removeItem = function (k) { var r = rawDel.call(this, k); if (this === LS) mark(String(k)); return r; };
  } catch (e) {}
  // a save made inside a game frame (?embed) or another tab also counts
  addEventListener('storage', function (e) { if (e.storageArea === LS && e.key && e.key !== 'ds_sync_meta' && ok(e.key)) mark(e.key); });
  function schedule() { clearTimeout(timer); timer = setTimeout(push, 4000); }
  function pack(keys) {
    var out = {}, size = 0;
    keys.forEach(function (k) {
      if (!ok(k)) return; var v = LS.getItem(k);
      if (v != null && v.length > MAX) return;
      size += (v ? v.length : 0) + k.length + 30; if (size > 900000) return;
      out[k] = { v: v, t: meta[k] || 1 };
    });
    return out;
  }
  function push(keep) {
    var s = session(); if (!s) return;
    var ks = Object.keys(dirty); if (!ks.length) return;
    var body = pack(ks); dirty = {};
    if (!Object.keys(body).length) return;
    rpc('sync_push', { p_data: body }, keep).catch(function (e) { if (e !== 'nosession' && e !== 404) ks.forEach(function (k) { dirty[k] = 1; }); });
  }
  function apply(cloud) {
    var n = 0;
    Object.keys(cloud || {}).forEach(function (k) {
      var e = cloud[k]; if (!ok(k) || !e || typeof e.t !== 'number') return;
      if (e.t <= (meta[k] || 0)) return;
      try { if (e.v == null) rawDel.call(LS, k); else rawSet.call(LS, k, String(e.v)); } catch (er) { return; }
      meta[k] = e.t; delete dirty[k]; n++;
    });
    if (n) { putMeta(); try { window.dispatchEvent(new CustomEvent('ds-sync', { detail: { changed: n } })); } catch (e) {} }
    return n;
  }
  function toast(n) {
    if (!n || document.hidden) return;
    var en = (LS.getItem('aser_lang') || 'ar') === 'en';
    var t = document.createElement('div'); t.setAttribute('role', 'status');
    t.textContent = '🔄 ' + (en ? 'Updated from your other device' : 'اتحدّث من جهازك التاني') + ' (' + n + ')';
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 90px);transform:translateX(-50%);z-index:2147483646;background:rgba(15,23,42,.94);color:#fff;border:1px solid #22c55e;border-radius:999px;padding:9px 16px;font:700 13px system-ui,Tahoma,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;transition:opacity .4s';
    document.body && document.body.appendChild(t); setTimeout(function () { t.style.opacity = '0'; }, 2600); setTimeout(function () { t.remove(); }, 3200);
  }
  function pull() {
    var s = session(); if (!s || busy) return Promise.resolve(0); busy = true;
    // a different account on this device: don't send the old account's saves to the new one
    var uid = LS.getItem('ds_sync_uid');
    if (uid !== s.user.id) {
      if (uid) { meta = {}; dirty = {}; }
      else Object.keys(LS).forEach(function (k) { if (ok(k)) dirty[k] = 1; });   // first sync on this device: send what is here (older times lose to the cloud)
      try { rawSet.call(LS, 'ds_sync_uid', s.user.id); } catch (e) {}
      putJ('ds_sync_meta', meta);
    }
    return rpc('sync_pull').then(function (cloud) { var n = apply(cloud); busy = false; push(); return n; }, function () { busy = false; return 0; });
  }
  function loadKey(cb) { if (key()) return cb(); var me = document.currentScript, b = me && me.src ? me.src.split('assets/js/')[0] : '../'; var s = document.createElement('script'); s.src = b + 'key.js'; s.onload = cb; document.head.appendChild(s); }
  var first = true;
  function tick() { if (document.hidden) return; pull().then(function (n) { if (!first) toast(n); else if (n && /\/(index\.html)?$|demo\//.test(location.pathname)) toast(n); first = false; }); }
  loadKey(function () {
    tick();
    setInterval(tick, 90000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) push(true); else tick(); });
    addEventListener('pagehide', function () { putMeta(); push(true); });
  });
  window.DS_SYNC = { pull: pull, push: push, now: function () { Object.keys(LS).forEach(function (k) { if (ok(k)) dirty[k] = 1; }); push(); } };
})();
