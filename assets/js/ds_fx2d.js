// DINOSPEAR graphics V01 for 2D canvas games — loaded by rotate.js, touches no game code.
// Finds the main 2D canvas and adds: colour grade (richer colour, a little contrast) · glow on bright things
// (a ¼-size blurred copy blended with "screen") · soft light from the top + vignette · floating light motes.
// Steps itself down when the page lags (glow off first). Off: ?fx=0 or localStorage ds_fx = "0". Test: window.DS_FX2D.
(function () {
  if (window.DS_FX2D || !/\/games\//.test(location.pathname)) return;   // games only — not the hub / offline page
  var off = /[?&]fx=0/.test(location.search); try { off = off || localStorage.getItem('ds_fx') === '0'; } catch (e) {}
  var PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
  var FX = window.DS_FX2D = { on: !off, glow: true, motes: !PHONE, canvas: null, level: 0, fps: 0 };
  if (off) return;

  var st = document.createElement('style');
  st.textContent = '.dsfx-grade{filter:saturate(1.14) contrast(1.06) brightness(1.02)}' +
    '.dsfx-layer{position:fixed;pointer-events:none;left:0;top:0}' +
    '.dsfx-glow{mix-blend-mode:screen;opacity:.5;filter:brightness(.78) contrast(2.3) saturate(1.3) blur(5px)}' +
    '.dsfx-vig{background:radial-gradient(120% 90% at 50% 0%,rgba(255,244,214,.10),transparent 55%),radial-gradient(ellipse at center,transparent 58%,rgba(6,4,20,.38) 100%)}' +
    '@media (prefers-reduced-motion:reduce){.dsfx-motes{display:none}}';
  document.head.appendChild(st);

  var glow = document.createElement('canvas'), gx = glow.getContext('2d');
  var vig = document.createElement('div'), motes = document.createElement('canvas'), mx = motes.getContext('2d');
  glow.className = 'dsfx-layer dsfx-glow'; vig.className = 'dsfx-layer dsfx-vig'; motes.className = 'dsfx-layer dsfx-motes';
  var cur = null, rect = null;

  function is2d(c) {
    if (c.hasAttribute('data-engine') || c.classList.contains('gl') || c === glow || c === motes) return false;   // three.js canvases have data-engine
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
    [glow, vig, motes].forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    cur = FX.canvas = c; if (!c) return;
    c.classList.add('dsfx-grade');
    var z = getComputedStyle(c).zIndex, after = c.nextSibling, p = c.parentNode;
    [glow, motes, vig].forEach(function (e) { e.style.zIndex = z === 'auto' ? '' : z; p.insertBefore(e, after); });
    place();
  }
  function place() {
    if (!cur) return;
    rect = cur.getBoundingClientRect();
    [glow, vig, motes].forEach(function (e) { e.style.transform = 'translate(' + rect.left + 'px,' + rect.top + 'px)'; e.style.width = rect.width + 'px'; e.style.height = rect.height + 'px'; });
    var w = Math.max(2, Math.round(rect.width / 4)), h = Math.max(2, Math.round(rect.height / 4));
    if (glow.width !== w || glow.height !== h) { glow.width = w; glow.height = h; }
    var mw = Math.round(rect.width * Math.min(devicePixelRatio, 1.5)), mh = Math.round(rect.height * Math.min(devicePixelRatio, 1.5));
    if (motes.width !== mw || motes.height !== mh) { motes.width = mw; motes.height = mh; }
  }

  // floating light motes — slow, faint, never in the way
  var M = []; for (var i = 0; i < 26; i++) M.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.004 + Math.random() * 0.012, p: Math.random() * 6.28 });
  function drawMotes(t) {
    var w = motes.width, h = motes.height; mx.clearRect(0, 0, w, h);
    if (!FX.motes || FX.level > 0) return;
    var k = Math.min(devicePixelRatio, 1.5);
    for (var i = 0; i < M.length; i++) {
      var m = M[i]; m.y -= m.s / 60; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      var a = 0.10 + 0.10 * Math.sin(t / 900 + m.p), x = (m.x + Math.sin(t / 2600 + m.p) * 0.015) * w, y = m.y * h, r = m.r * k * 2.2;
      var g = mx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(255,246,220,' + a + ')'); g.addColorStop(1, 'rgba(255,246,220,0)');
      mx.fillStyle = g; mx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    }
  }

  var last = 0, acc = 0, n = 0, f = 0, slowFor = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (!FX.on || !cur) { glow.style.display = motes.style.display = vig.style.display = 'none'; return; }
    vig.style.display = ''; motes.style.display = FX.motes && FX.level === 0 ? '' : 'none';
    var dt = t - last; last = t;
    if (dt > 0 && dt < 200 && !document.hidden) { acc += dt; n++; }
    if (acc > 3000) {   // lag guard: glow costs the most, it goes first
      FX.fps = Math.round(1000 * n / acc); acc = n = 0;
      if (FX.fps < 40) { if (++slowFor >= 1 && FX.level < 2) FX.level++; } else slowFor = 0;
    }
    f++;
    var showGlow = FX.glow && FX.level < 2;
    glow.style.display = showGlow ? '' : 'none';
    if (showGlow && (!PHONE || (f & 1) === 0)) {
      try { gx.clearRect(0, 0, glow.width, glow.height); gx.drawImage(cur, 0, 0, glow.width, glow.height); } catch (e) { FX.glow = false; }
    }
    if ((f & 1) === 0) drawMotes(t);
    if (f % 30 === 0) place();
  }
  function start() {
    pick(); setInterval(pick, 2000); addEventListener('resize', function () { setTimeout(place, 50); });
    requestAnimationFrame(loop);
  }
  FX.set = function (on) { FX.on = on !== false; if (cur) cur.classList.toggle('dsfx-grade', FX.on); try { localStorage.setItem('ds_fx', FX.on ? '1' : '0'); } catch (e) {} };
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
