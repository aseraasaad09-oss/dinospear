// DINOSPEAR graphics V02 for 2D canvas games — loaded by rotate.js (and a <script> line in games without rotate.js). Touches no game code.
// Finds the main 2D canvas and adds: colour grade · two-ring glow on bright things (¼ tight + ⅛ wide, blended "screen")
// · ambient light that takes the game's own colour (sampled from the canvas) · soft top light + vignette · film grain · light motes.
// Steps itself down when the page lags (wide glow → glow → motes/grain). Off: ?fx=0 or localStorage ds_fx = "0". Test: window.DS_FX2D.
(function () {
  if (window.DS_FX2D || !/\/games\//.test(location.pathname)) return;   // games only — not the hub / offline page
  var off = /[?&]fx=0/.test(location.search); try { off = off || localStorage.getItem('ds_fx') === '0'; } catch (e) {}
  var PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
  var FX = window.DS_FX2D = { ver: 'V02', on: !off, glow: true, wide: !PHONE, ambient: true, grain: true, motes: !PHONE, canvas: null, level: 0, fps: 0, tint: [0, 0, 0] };
  if (off) return;

  // film grain: one small noise tile made once, moved around a little every few frames (no per-pixel work)
  var nz = document.createElement('canvas'); nz.width = nz.height = 128;
  (function () { var x = nz.getContext('2d'), d = x.createImageData(128, 128); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); })();
  var nzURL = ''; try { nzURL = nz.toDataURL(); } catch (e) {}

  var st = document.createElement('style');
  st.textContent = '.dsfx-grade{filter:saturate(1.16) contrast(1.07) brightness(1.02)}' +
    '.dsfx-layer{position:fixed;pointer-events:none;left:0;top:0}' +
    '.dsfx-glow{mix-blend-mode:screen;opacity:.5;filter:brightness(.78) contrast(2.3) saturate(1.3) blur(5px)}' +
    '.dsfx-wide{mix-blend-mode:screen;opacity:.32;filter:brightness(.7) contrast(2.6) saturate(1.4) blur(14px)}' +
    '.dsfx-vig{background:radial-gradient(120% 90% at 50% 0%,rgba(255,244,214,.10),transparent 55%),radial-gradient(ellipse at center,transparent 58%,rgba(6,4,20,.38) 100%)}' +
    '.dsfx-amb{mix-blend-mode:soft-light;opacity:.55;transition:background 1.2s linear}' +
    '.dsfx-grain{mix-blend-mode:overlay;opacity:.06;background-size:128px 128px}' +
    '@media (prefers-reduced-motion:reduce){.dsfx-motes,.dsfx-grain{display:none}}';
  document.head.appendChild(st);

  var glow = document.createElement('canvas'), gx = glow.getContext('2d');
  var wide = document.createElement('canvas'), wx = wide.getContext('2d');
  var amb = document.createElement('div'), grain = document.createElement('div');
  var vig = document.createElement('div'), motes = document.createElement('canvas'), mx = motes.getContext('2d');
  var probe = document.createElement('canvas'); probe.width = probe.height = 4; var px = probe.getContext('2d', { willReadFrequently: true });
  glow.className = 'dsfx-layer dsfx-glow'; wide.className = 'dsfx-layer dsfx-wide'; amb.className = 'dsfx-layer dsfx-amb';
  grain.className = 'dsfx-layer dsfx-grain'; if (nzURL) grain.style.backgroundImage = 'url(' + nzURL + ')';
  vig.className = 'dsfx-layer dsfx-vig'; motes.className = 'dsfx-layer dsfx-motes';
  var LAYERS = [wide, glow, amb, motes, vig, grain];
  var cur = null, rect = null;

  function is2d(c) {
    if (c.hasAttribute('data-engine') || c.classList.contains('gl') || LAYERS.indexOf(c) >= 0 || c === probe) return false;   // three.js canvases have data-engine
    if (!c.width || !c.height) return false;
    try { return !!c.getContext('2d'); } catch (e) { return false; }
  }
  function pick() {
    var best = null, area = innerWidth * innerHeight * 0.45;
    var list = document.querySelectorAll('canvas');
    for (var i = 0; i < list.length; i++) {
      var c = list[i], r = c.getBoundingClientRect(), a = r.width * r.height;
      if (a < area || getComputedStyle(c).display === 'none' || getComputedStyle(c).visibility === 'hidden') continue;
      if (!is2d(c)) continue;
      area = a; best = c;
    }
    if (best !== cur) attach(best);
  }
  function attach(c) {
    if (cur) cur.classList.remove('dsfx-grade');
    LAYERS.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    cur = FX.canvas = c; if (!c) return;
    c.classList.add('dsfx-grade');
    var z = getComputedStyle(c).zIndex, after = c.nextSibling, p = c.parentNode;
    LAYERS.forEach(function (e) { e.style.zIndex = z === 'auto' ? '' : z; p.insertBefore(e, after); });
    place();
  }
  function place() {
    if (!cur) return;
    rect = cur.getBoundingClientRect();
    LAYERS.forEach(function (e) { e.style.transform = 'translate(' + rect.left + 'px,' + rect.top + 'px)'; e.style.width = rect.width + 'px'; e.style.height = rect.height + 'px'; });
    var w = Math.max(2, Math.round(rect.width / 4)), h = Math.max(2, Math.round(rect.height / 4));
    if (glow.width !== w || glow.height !== h) { glow.width = w; glow.height = h; }
    var w8 = Math.max(2, Math.round(rect.width / 8)), h8 = Math.max(2, Math.round(rect.height / 8));
    if (wide.width !== w8 || wide.height !== h8) { wide.width = w8; wide.height = h8; }
    var mw = Math.round(rect.width * Math.min(devicePixelRatio, 1.5)), mh = Math.round(rect.height * Math.min(devicePixelRatio, 1.5));
    if (motes.width !== mw || motes.height !== mh) { motes.width = mw; motes.height = mh; }
  }

  // ambient light: the average colour of the top and the bottom of the game picture, laid over it softly
  // → a red boss room bathes everything a little red, a night level goes cool, a grass level goes green
  function ambient() {
    if (!FX.ambient) { amb.style.background = 'none'; return; }
    try {
      var cw = cur.width, ch = cur.height;   // middle 70% only: black bars / HUD at the edges must not decide the colour
      px.clearRect(0, 0, 4, 4); px.drawImage(cur, cw * 0.15, ch * 0.15, cw * 0.7, ch * 0.7, 0, 0, 4, 4);
      var d = px.getImageData(0, 0, 4, 4).data, t = [0, 0, 0], b = [0, 0, 0];
      for (var i = 0; i < 16; i++) { var o = i * 4, k = i < 8 ? t : b; k[0] += d[o]; k[1] += d[o + 1]; k[2] += d[o + 2]; }
      var col = function (k, a) { var m = Math.max(k[0], k[1], k[2], 1), s = 255 / m;   // keep the hue, push it bright
        if (m < 8 * 28) return 'transparent';                                            // near black → no tint (it would only darken)
        return 'rgba(' + Math.min(255, k[0] * s | 0) + ',' + Math.min(255, k[1] * s | 0) + ',' + Math.min(255, k[2] * s | 0) + ',' + a + ')'; };
      FX.tint = [t[0] / 8 | 0, t[1] / 8 | 0, t[2] / 8 | 0];
      amb.style.background = 'linear-gradient(180deg,' + col(t, 0.32) + ',transparent 45%,transparent 60%,' + col(b, 0.24) + ')';
    } catch (e) { FX.ambient = false; amb.style.background = 'none'; }   // a canvas with outside pictures can't be read → skip
  }

  // floating light motes — slow, faint, never in the way; they take the room's colour
  var M = []; for (var i = 0; i < 26; i++) M.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.004 + Math.random() * 0.012, p: Math.random() * 6.28 });
  function drawMotes(t) {
    var w = motes.width, h = motes.height; mx.clearRect(0, 0, w, h);
    if (!FX.motes || FX.level > 0) return;
    var k = Math.min(devicePixelRatio, 1.5), tc = FX.tint, lr = 255, lg = 246, lb = 220;
    if (tc[0] + tc[1] + tc[2] > 30) { var m = Math.max(tc[0], tc[1], tc[2]); lr = 200 + 55 * tc[0] / m | 0; lg = 200 + 55 * tc[1] / m | 0; lb = 200 + 55 * tc[2] / m | 0; }
    for (var i = 0; i < M.length; i++) {
      var mo = M[i]; mo.y -= mo.s / 60; if (mo.y < -0.02) { mo.y = 1.02; mo.x = Math.random(); }
      var a = 0.10 + 0.10 * Math.sin(t / 900 + mo.p), x = (mo.x + Math.sin(t / 2600 + mo.p) * 0.015) * w, y = mo.y * h, r = mo.r * k * 2.2;
      var g = mx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(' + lr + ',' + lg + ',' + lb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + lr + ',' + lg + ',' + lb + ',0)');
      mx.fillStyle = g; mx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    }
  }

  var last = 0, acc = 0, n = 0, f = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!FX.on || !cur) { LAYERS.forEach(function (e) { e.style.display = 'none'; }); return; }
    vig.style.display = amb.style.display = '';
    var dt = t - last; last = t;
    if (dt > 0 && dt < 200 && !document.hidden) { acc += dt; n++; }
    if (acc > 3000) {   // lag guard: the wide glow goes first, then the glow, then motes + grain
      FX.fps = Math.round(1000 * n / acc); acc = n = 0;
      if (FX.fps < 40 && FX.level < 3) FX.level++;
    }
    f++;
    var showWide = FX.wide && FX.glow && FX.level < 1, showGlow = FX.glow && FX.level < 2;
    wide.style.display = showWide ? '' : 'none'; glow.style.display = showGlow ? '' : 'none';
    motes.style.display = FX.motes && FX.level === 0 ? '' : 'none';
    grain.style.display = FX.grain && FX.level < 3 && nzURL ? '' : 'none';
    if (showGlow && (!PHONE || (f & 1) === 0)) {
      try { gx.clearRect(0, 0, glow.width, glow.height); gx.drawImage(cur, 0, 0, glow.width, glow.height); } catch (e) { FX.glow = false; }
    }
    if (showWide && (f & 1) === 1) { try { wx.clearRect(0, 0, wide.width, wide.height); wx.drawImage(glow, 0, 0, wide.width, wide.height); } catch (e) { FX.wide = false; } }
    if (FX.grain && (f & 3) === 0) grain.style.backgroundPosition = (Math.random() * 128 | 0) + 'px ' + (Math.random() * 128 | 0) + 'px';
    if ((f & 1) === 0) drawMotes(t);
    if (f % 20 === 0) ambient();
    if (f % 30 === 0) place();
  }
  function start() {
    pick(); setInterval(pick, 2000); addEventListener('resize', function () { setTimeout(place, 50); });
    requestAnimationFrame(loop);
  }
  FX.set = function (on) { FX.on = on !== false; if (cur) cur.classList.toggle('dsfx-grade', FX.on); try { localStorage.setItem('ds_fx', FX.on ? '1' : '0'); } catch (e) {} };
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
