// DINOSPEAR ds_prefs V01 — the global ⚙ settings (sound effects volume, music volume, less motion) for pages that don't load rotate.js.
// Same keys as rotate.js: ds_vol_fx, ds_vol_mu (0–1), ds_motion ('less'), ds_fx ('0' = effects off). Load it early in <head>.
(function () {
  'use strict';
  try { var me = document.currentScript; if (me && me.src && !window.DS_GUEST_API) { var gu = document.createElement('script'); gu.src = me.src.split('ds_prefs.js')[0] + 'ds_guest.js?v=V01'; document.head.appendChild(gu); } } catch (e) {}   // 👤 visitor rules
  try { var me2 = document.currentScript; if (me2 && me2.src && !window.DS_SYNC) { var sy = document.createElement('script'); sy.src = me2.src.split('ds_prefs.js')[0] + 'ds_sync.js?v=V01'; document.head.appendChild(sy); } } catch (e) {}   // 🔄 same account on every device
  if (window.DS_SND) return;                                   // rotate.js already did it
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var val = function (k) { var v = parseFloat(get(k)); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); };
  if (get('ds_motion') === 'less') { window.DS_LESS_MOTION = true; var st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}'; (document.head || document.documentElement).appendChild(st); }
  window.DS_FX_OFF = get('ds_fx') === '0';
  // every WebAudio context gets one master gain in front of its speakers
  var gains = [], BA = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
  try {
    var d = BA && Object.getOwnPropertyDescriptor(BA.prototype, 'destination');
    if (d && d.get && d.configurable) Object.defineProperty(BA.prototype, 'destination', { configurable: true, enumerable: true, get: function () {
      if (this.__dsM) return this.__dsM;
      var real = d.get.call(this);
      try { if (typeof OfflineAudioContext !== 'undefined' && this instanceof OfflineAudioContext) return real; var g = this.createGain(); g.gain.value = val('ds_vol_fx'); g.connect(real); this.__dsM = g; gains.push(g); return g; } catch (e) { return real; }
    } });
  } catch (e) {}
  function media() { var v = val('ds_vol_mu'); document.querySelectorAll('audio,video').forEach(function (m) { if (m.dataset.dsV0 == null) m.dataset.dsV0 = m.volume; try { m.volume = Math.max(0, Math.min(1, (+m.dataset.dsV0 || 0) * v)); } catch (e) {} }); }
  function apply() { var v = val('ds_vol_fx'); gains.forEach(function (g) { try { g.gain.value = v; } catch (e) {} }); media(); }
  window.DS_SND = { apply: apply, fx: function () { return val('ds_vol_fx'); }, music: function () { return val('ds_vol_mu'); } };
  document.addEventListener('play', media, true);
  addEventListener('storage', function (e) { if (/^ds_vol_/.test(e.key || '')) apply(); });   // changed in another tab → follow it
})();
