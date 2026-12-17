/* ليالي قنديل · sound V01 — every sound is made live with Web Audio (no files), so it plays offline. */
(function () {
  'use strict';
  var S = window.QS = { vol: 0.8, on: true };
  var ac = null, master = null, amb = null, noiseBuf = null;
  try { var v = parseFloat(localStorage.getItem('qandil_vol')); if (!isNaN(v)) S.vol = v; } catch (e) {}

  S.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = S.vol; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  S.setVol = function (v) { S.vol = v; if (master) master.gain.value = v; try { localStorage.setItem('qandil_vol', v); } catch (e) {} };
  function out(pan) {
    if (pan && ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = pan; p.connect(master); return p; }
    return master;
  }
  S.tone = function (f, dur, type, vol, slide, pan, delay) {
    if (!ac) return; var t = ac.currentTime + (delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out(pan)); o.start(t); o.stop(t + dur + .05);
  };
  S.noise = function (dur, vol, freq, q, pan, delay, type) {
    if (!ac) return; var t = ac.currentTime + (delay || 0);
    var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    var f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1000; f.Q.value = q || 1;
    var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out(pan)); s.start(t, Math.random()); s.stop(t + dur + .05);
  };

  /* named sounds */
  var F = {
    click: function () { S.tone(900, .05, 'square', .06); },
    shutter: function (p) { S.noise(.35, .35, 400, 2, p); S.tone(120, .3, 'sawtooth', .12, 60, p); },
    lamp: function (p) { S.tone(60, .15, 'sawtooth', .05, 0, p); },
    cam: function () { S.noise(.12, .12, 3000, .5); },
    step: function (p) { S.noise(.12, .25, 160, 3, p); },
    heavy: function (p) { S.noise(.25, .5, 90, 4, p); S.tone(50, .25, 'sine', .3, 35, p); },
    drum: function (p) { [0, .22, .44].forEach(function (d) { S.tone(110, .25, 'sine', .45, 50, p, d); S.noise(.08, .2, 600, 1, p, d); }); },
    rustle: function (p) { S.noise(.5, .08, 5000, .7, p); },
    bang: function (p) { S.noise(.2, .6, 220, 1.5, p); S.tone(70, .2, 'square', .2, 40, p); },
    purr: function () { for (var i = 0; i < 8; i++) S.tone(38, .09, 'sawtooth', .15, 30, 0, i * .11); },
    meow: function () { S.tone(700, .45, 'triangle', .1, 380); },
    bell: function () { S.tone(1320, 1.2, 'sine', .2); S.tone(1980, .8, 'sine', .08); },
    chimeHi: function () { S.tone(1568, .6, 'triangle', .15); S.tone(2093, .6, 'sine', .08, 0, 0, .12); },
    chimeLo: function () { S.tone(262, .9, 'triangle', .2); S.tone(196, .9, 'sine', .1, 0, 0, .14); },
    hoist: function () { S.noise(.9, .2, 300, 1); S.tone(180, .9, 'sawtooth', .06, 360); },
    flash: function () { S.tone(2400, .08, 'square', .05); },
    bubbles: function (p) { for (var i = 0; i < 6; i++) S.tone(300 + Math.random() * 500, .08, 'sine', .14, 900, p, i * .09); },
    ping: function () { S.tone(1200, 1.4, 'sine', .25, 1100); },
    pump: function () { S.noise(.25, .12, 140, 2); },
    hatch: function (p) { S.noise(.4, .4, 250, 2, p); S.tone(90, .4, 'square', .1, 50, p); },
    cable: function () { S.noise(.08, .3, 4000, 2); S.tone(2000, .06, 'square', .05, 400); },
    needle: function () { S.tone(220, 1.2, 'sawtooth', .07, 880); },
    staticB: function () { S.noise(.3, .18, 2500, .3); },
    fire: function (p) { S.noise(.6, .1, 700, .5, p); },
    foam: function () { S.noise(.5, .25, 1800, .6); },
    creak: function () { S.tone(140, 1.1, 'sawtooth', .04, 95); },
    lure: function () { [523, 659, 784, 659].forEach(function (f, i) { S.tone(f, .3, 'triangle', .12, 0, 0, i * .2); }); },
    good: function () { S.tone(660, .12, 'triangle', .12); S.tone(990, .18, 'triangle', .1, 0, 0, .1); },
    bad: function () { S.tone(180, .35, 'sawtooth', .14, 90); },
    scare: function () {
      S.noise(1.4, .9, 1500, .4); S.tone(880, 1.3, 'sawtooth', .35, 220); S.tone(1240, 1.3, 'square', .18, 300); S.tone(60, 1.4, 'sawtooth', .4, 30);
    },
    sixam: function () {   /* an original six-note dawn tune */
      [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { S.tone(f, .5, 'triangle', .14, 0, 0, i * .32); S.tone(f / 2, .5, 'sine', .08, 0, 0, i * .32); });
    },
    off: function () { S.tone(400, 1.5, 'sawtooth', .2, 30); }
  };
  S.play = function (n, pan) { if (!ac || !S.on) return; try { F[n] && F[n](pan); } catch (e) {} };

  /* a slow uneasy drone under every night */
  S.ambient = function (on, root) {
    if (!ac) return;
    if (amb) { try { amb.forEach(function (n) { n.stop(); }); } catch (e) {} amb = null; }
    if (!on) return;
    amb = [];
    var g = ac.createGain(); g.gain.value = .05; g.connect(master);
    [root || 55, (root || 55) * 1.498, (root || 55) * 2.01].forEach(function (f, i) {
      var o = ac.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f;
      var l = ac.createOscillator(); l.frequency.value = .07 + i * .05; var lg = ac.createGain(); lg.gain.value = f * .01; l.connect(lg); lg.connect(o.frequency);
      o.connect(g); o.start(); l.start(); amb.push(o, l);
    });
    var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; var ng = ac.createGain(); ng.gain.value = .06;
    s.connect(f); f.connect(ng); ng.connect(master); s.start(); amb.push(s);
  };
  /* a held fan/static loop (radio, pump, flash) */
  var holds = {};
  S.hold = function (name, on, freq, vol) {
    if (!ac) return;
    if (on && !holds[name]) {
      var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = .8;
      var g = ac.createGain(); g.gain.value = vol || .06; s.connect(f); f.connect(g); g.connect(master); s.start(); holds[name] = { s: s, f: f, g: g };
    } else if (!on && holds[name]) { try { holds[name].s.stop(); } catch (e) {} delete holds[name]; }
    else if (on && holds[name] && freq) holds[name].f.frequency.value = freq;
  };
  S.stopAll = function () { S.ambient(false); for (var k in holds) S.hold(k, false); };
})();
