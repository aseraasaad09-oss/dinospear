// DINOSPEAR ds_guest V02 (V2.30.0): fewer features for a visitor — lasts 3 days (was 5), 60 minutes of play a day, no online
//   play with strangers or friends' servers (only alone or with someone next to you), no chat, comments, friends, live, profile or city wars.
//   Everything the visitor misses is one tap away: «make a real account» (app/signup.html).
// V01 — 👤 visitor account: a name only, lasts 5 days, plays the games but gets no prizes.
// Saved in localStorage ds_guest = {n: name, at: start ms, exp: end ms}. Nothing is stored on the server.
// After 3 days (V01: 5) it deletes itself (and anything a visitor queued for prizes). Loaded by rotate.js, ds_prefs.js, the home page and the games list.
(function () {
  'use strict';
  if (window.DS_GUEST_API) return;
  var DAYS = 3, MINUTES = 60, KEY = 'ds_guest', NOPRIZE = /^(ds_medals|ds_medals_pending|ds_spear|ds_points|ds_index)$/;
  var raw = null; try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (raw && raw.at && raw.exp > raw.at + DAYS * 864e5) { raw.exp = raw.at + DAYS * 864e5; try { localStorage.setItem(KEY, JSON.stringify(raw)); } catch (e) {} }   // V02: old 5-day visitors end on day 3
  if (raw && !(raw.exp > Date.now())) { try { localStorage.removeItem(KEY); localStorage.removeItem('ds_medals_pending'); } catch (e) {} raw = null; try { sessionStorage.setItem('ds_guest_ended', '1'); } catch (e) {} }
  var signed = false; try { signed = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k); }); } catch (e) {}
  if (signed && raw) { try { localStorage.removeItem(KEY); } catch (e) {} raw = null; }   // a real account wins
  window.DS_GUEST = raw;
  // visitors don't collect prizes: saving medals / points is ignored while a visitor is playing
  if (raw) try {
    var ST = Storage.prototype, set = ST.setItem;
    ST.setItem = function (k, v) { if (this === window.localStorage && NOPRIZE.test(String(k)) && window.DS_GUEST) return; return set.call(this, k, v); };
  } catch (e) {}
  function start(name) {
    name = String(name || '').replace(/[<>]/g, '').trim().slice(0, 20);
    if (name.length < 2) return false;
    var g = { n: name, at: Date.now(), exp: Date.now() + DAYS * 864e5 };
    try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { return false; }
    window.DS_GUEST = g; return g;
  }
  function daysLeft() { return raw || window.DS_GUEST ? Math.max(1, Math.ceil(((window.DS_GUEST || raw).exp - Date.now()) / 864e5)) : 0; }
  function end() { try { localStorage.removeItem(KEY); } catch (e) {} window.DS_GUEST = null; }
  window.DS_GUEST_API = { start: start, end: end, daysLeft: daysLeft, DAYS: DAYS, MINUTES: MINUTES };
})();
