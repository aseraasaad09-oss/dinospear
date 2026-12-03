// DINOSPEAR update cinematic V01 — after every app update: the hero raises his hand, lightning falls from the sky
// on the round virus and kills it, then "what's new" in this update. Canvas 2D, no libraries. window.DS_cine(info)
(function () {
  if (window.DS_cine) return;
  var EN = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
  var T = function (e, a) { return EN() ? e : a; };

  // ---------- sound (Web Audio synth, quiet; browsers may keep it muted until the first tap) ----------
  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
  function noise(dur, f0, f1, vol, type) {
    var c = ac(); if (!c) return;
    var n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    var s = c.createBufferSource(); s.buffer = buf;
    var fl = c.createBiquadFilter(); fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f0, c.currentTime); fl.frequency.exponentialRampToValueAtTime(f1, c.currentTime + dur);
    var g = c.createGain(); g.gain.value = vol;
    s.connect(fl); fl.connect(g); g.connect(c.destination); s.start();
  }
  function tone(f0, f1, dur, vol, type) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sawtooth';
    o.frequency.setValueAtTime(f0, c.currentTime); o.frequency.exponentialRampToValueAtTime(f1, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  var SFX = {
    rumble: function () { noise(2.2, 180, 60, 0.35); },
    charge: function () { tone(180, 1400, 0.9, 0.05, 'sawtooth'); },
    crack: function () { noise(0.25, 9000, 1500, 0.5, 'highpass'); noise(1.8, 900, 50, 0.6); },
    pop: function () { tone(500, 60, 0.5, 0.12, 'square'); noise(0.6, 3000, 200, 0.3); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, f, 0.25, 0.06, 'triangle'); }, i * 110); }); }
  };

  // ---------- lightning: jagged midpoint displacement + branches ----------
  function bolt(x1, y1, x2, y2, rough, depth, out) {
    var pts = [[x1, y1], [x2, y2]];
    for (var k = 0; k < 6; k++) {
      var np = [pts[0]];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        var off = (Math.random() - 0.5) * L * rough;
        np.push([(a[0] + b[0]) / 2 - dy / L * off, (a[1] + b[1]) / 2 + dx / L * off]); np.push(b);
      }
      pts = np;
    }
    out.push({ p: pts, w: depth ? 1.2 : 3.2 });
    if (depth < 2) for (var j = 0; j < 3; j++) {
      var s = pts[Math.floor(pts.length * (0.25 + Math.random() * 0.5))], ang = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - 0.5) * 1.6, len = Math.hypot(x2 - x1, y2 - y1) * (0.15 + Math.random() * 0.25);
      bolt(s[0], s[1], s[0] + Math.cos(ang) * len, s[1] + Math.sin(ang) * len, rough, depth + 1, out);
    }
    return out;
  }
  function drawBolt(g, segs, alpha, col) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    [[18, col, 0.25], [7, col, 0.55], [1, '#ffffff', 1]].forEach(function (L) {
      g.shadowColor = col; g.shadowBlur = L[0] * 2; g.strokeStyle = L[1]; g.globalAlpha = alpha * L[2];
      segs.forEach(function (s) { g.lineWidth = s.w * (L[0] === 1 ? 1 : L[0] / 4); g.beginPath(); g.moveTo(s.p[0][0], s.p[0][1]); for (var i = 1; i < s.p.length; i++) g.lineTo(s.p[i][0], s.p[i][1]); g.stroke(); });
    });
    g.restore();
  }

  function DS_cine(info) {
    info = info || {};
    if (document.getElementById('dsCine')) return;
    var reduce = document.documentElement.dataset.motion === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var ov = document.createElement('div'); ov.id = 'dsCine';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#050814;overflow:hidden;font-family:inherit;color:#fff;-webkit-user-select:none;user-select:none';
    var cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    ov.appendChild(cv);
    var skip = document.createElement('button'); skip.type = 'button'; skip.textContent = T('Skip ⏭', 'تخطّي ⏭');
    skip.style.cssText = 'position:absolute;top:max(12px,env(safe-area-inset-top));inset-inline-end:12px;z-index:3;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:8px 16px;font:800 14px inherit;cursor:pointer';
    ov.appendChild(skip);
    var cap = document.createElement('div');
    cap.style.cssText = 'position:absolute;left:0;right:0;top:12%;text-align:center;font-weight:900;font-size:clamp(20px,5vw,40px);text-shadow:0 4px 20px rgba(0,0,0,.8);opacity:0;transition:opacity .4s;padding:0 16px;pointer-events:none';
    ov.appendChild(cap);
    document.body.appendChild(ov);
    var g = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
    function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = ov.clientWidth; H = ov.clientHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); }
    size(); addEventListener('resize', size);
    ov.addEventListener('pointerdown', function () { ac(); });

    // scene
    var clouds = []; for (var i = 0; i < 14; i++) clouds.push({ x: Math.random(), y: Math.random() * 0.22, r: 0.08 + Math.random() * 0.12, s: 0.004 + Math.random() * 0.01 });
    var rain = []; for (i = 0; i < 120; i++) rain.push({ x: Math.random(), y: Math.random(), v: 0.9 + Math.random() * 0.6 });
    var parts = [], segs = null, segsUp = null, flash = 0, shake = 0, t0 = performance.now(), last = t0, done = false, played = {};
    function once(k, fn) { if (!played[k]) { played[k] = 1; fn(); } }
    function say(txt) { cap.textContent = txt; cap.style.opacity = txt ? 1 : 0; }

    function hero(x, y, s, arm, glow, t) {   // the hero: cape, body, head with a dino-horn helmet, arm going up
      g.save(); g.translate(x, y); g.scale(s, s);
      var sway = Math.sin(t * 3) * 4;
      g.fillStyle = '#7f1d1d'; g.beginPath(); g.moveTo(-14, -120); g.quadraticCurveTo(-60 - sway, -40, -48 - sway, 0); g.lineTo(10, 0); g.lineTo(10, -120); g.fill();   // cape
      g.fillStyle = '#1e293b'; g.fillRect(-16, -50, 13, 50); g.fillRect(4, -50, 13, 50);                                                                     // legs
      g.fillStyle = '#334155'; g.beginPath(); g.moveTo(-22, -128); g.lineTo(22, -128); g.lineTo(18, -48); g.lineTo(-18, -48); g.closePath(); g.fill();          // body
      g.fillStyle = '#facc15'; g.fillRect(-18, -62, 36, 7);                                                                                                       // belt
      g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(0, -148, 19, 0, 7); g.fill();                                                                                // head
      g.fillStyle = '#15803d'; g.beginPath(); g.arc(0, -152, 21, Math.PI, 0); g.fill();                                                                           // helmet
      g.beginPath(); g.moveTo(-6, -172); g.lineTo(0, -192); g.lineTo(6, -172); g.fill();                                                                        // dino horn
      g.fillStyle = '#0f172a'; g.fillRect(4, -150, 5, 5);                                                                                                         // eye (looks right)
      g.strokeStyle = '#334155'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-18, -118); g.lineTo(-30, -70); g.stroke();                                                                                       // back arm
      var a = 0.9 - arm * 2.45, ex = 18 + Math.cos(a) * 34, ey = -118 + Math.sin(a) * 34, hx = ex + Math.cos(a - 0.15 * arm) * 32, hy = ey + Math.sin(a - 0.15 * arm) * 32;
      g.beginPath(); g.moveTo(18, -118); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();                                                                       // raised arm
      g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(hx, hy, 8, 0, 7); g.fill();
      g.restore();
      var H2 = { x: x + hx * s, y: y + hy * s };
      if (glow > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        var r = (20 + glow * 40) * s, gr = g.createRadialGradient(H2.x, H2.y, 0, H2.x, H2.y, r);
        gr.addColorStop(0, 'rgba(255,255,255,' + glow + ')'); gr.addColorStop(0.3, 'rgba(125,211,252,' + glow * 0.8 + ')'); gr.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(H2.x, H2.y, r, 0, 7); g.fill(); g.restore();
      }
      return H2;
    }
    function virus(x, y, R, t, hurt, dead) {   // round virus: spiky ball with evil eyes
      if (dead >= 1) return;
      g.save(); g.translate(x, y); g.rotate(t * 0.6); var k = 1 - dead;
      g.scale(k * (1 + Math.sin(t * 5) * 0.04), k * (1 + Math.cos(t * 5) * 0.04));
      var col = hurt > 0 && Math.floor(t * 20) % 2 ? '#ffffff' : '#84cc16';
      g.strokeStyle = '#4d7c0f'; g.fillStyle = '#a3e635'; g.lineWidth = R * 0.08;
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283, w = Math.sin(t * 4 + i) * 0.12; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.lineTo(Math.cos(a + w) * R * 1.35, Math.sin(a + w) * R * 1.35); g.stroke(); g.beginPath(); g.arc(Math.cos(a + w) * R * 1.4, Math.sin(a + w) * R * 1.4, R * 0.12, 0, 7); g.fill(); }
      g.shadowColor = '#84cc16'; g.shadowBlur = 30; g.fillStyle = col; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = 'rgba(63,98,18,.5)'; [[-0.4, 0.4, 0.18], [0.45, 0.3, 0.13], [0.1, -0.5, 0.15]].forEach(function (d) { g.beginPath(); g.arc(d[0] * R, d[1] * R, d[2] * R, 0, 7); g.fill(); });
      g.rotate(-t * 0.6);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-R * 0.32, -R * 0.15, R * 0.2, R * 0.16, 0.3, 0, 7); g.ellipse(R * 0.32, -R * 0.15, R * 0.2, R * 0.16, -0.3, 0, 7); g.fill();
      g.fillStyle = '#7f1d1d'; g.beginPath(); g.arc(-R * 0.28, -R * 0.12, R * 0.08, 0, 7); g.arc(R * 0.28, -R * 0.12, R * 0.08, 0, 7); g.fill();
      g.strokeStyle = '#1a2e05'; g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(-R * 0.55, -R * 0.42); g.lineTo(-R * 0.15, -R * 0.28); g.moveTo(R * 0.55, -R * 0.42); g.lineTo(R * 0.15, -R * 0.28); g.stroke();   // angry brows
      g.beginPath(); g.arc(0, R * 0.38, R * 0.28, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.restore();
    }
    function burst(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 80 + Math.random() * 520; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.8 + Math.random() * 1.2, max: 2, r: 2 + Math.random() * 6, c: Math.random() < 0.6 ? '#a3e635' : (Math.random() < 0.5 ? '#fde047' : '#7dd3fc') }); } }

    function frame(now) {
      if (done) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000;
      if (reduce && t < 4.6) { t0 -= 4600; t = 4.6; }
      var s = Math.min(W, H) / 560, gy = H * 0.86, hx = W * (W > H ? 0.28 : 0.24), vx = W * (W > H ? 0.7 : 0.72), vy = H * (W > H ? 0.6 : 0.58), R = 52 * s;
      // timeline
      var arm = Math.min(1, Math.max(0, (t - 0.9) / 0.8)); arm = arm * arm * (3 - 2 * arm);
      var glow = t > 1.4 && t < 3.4 ? Math.min(1, (t - 1.4) / 0.8) : (t >= 3.4 ? Math.max(0, 1 - (t - 3.4) * 2) : 0);
      var dead = t > 3.5 ? Math.min(1, (t - 3.5) / 0.6) : 0;
      if (t > 0.2) once('a', function () { SFX.rumble(); say(T('A virus attacked the app! 🦠', 'فيروس هجم على البرنامج! 🦠')); });
      if (t > 1.3) once('b', function () { SFX.charge(); say(T('The hero calls the lightning…', 'البطل بينادي البرق…')); });
      if (t > 2.3) once('c', function () { segsUp = { s: null, t: 0 }; });
      if (t > 2.9) once('d', function () { SFX.crack(); flash = 1; shake = 1; say(''); });
      if (t > 3.5) once('e', function () { SFX.pop(); burst(vx, vy, 160); shake = Math.max(shake, 0.7); });
      if (t > 4.2) once('f', function () { say(T('Virus destroyed! ⚡', 'الفيروس اتقتل! ⚡')); SFX.win(); });
      if (t > 5.6) once('g', function () { say(''); panel(); });

      g.save();
      if (shake > 0) { g.translate((Math.random() - 0.5) * 22 * shake * s, (Math.random() - 0.5) * 22 * shake * s); shake = Math.max(0, shake - dt * 1.6); }
      // sky
      var dark = Math.min(1, t / 1.6), sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, 'rgb(' + Math.round(30 - 22 * dark) + ',' + Math.round(41 - 30 * dark) + ',' + Math.round(80 - 50 * dark) + ')'); sky.addColorStop(1, '#1e1b4b');
      g.fillStyle = sky; g.fillRect(-40, -40, W + 80, H + 80);
      // clouds
      clouds.forEach(function (c) { c.x = (c.x + c.s * dt) % 1.3; g.fillStyle = 'rgba(' + (flash > 0.1 ? '200,210,255' : '51,65,85') + ',' + (0.55 + dark * 0.3) + ')'; g.beginPath(); g.arc((c.x - 0.15) * W, c.y * H, c.r * Math.max(W, H) * 0.5, 0, 7); g.fill(); });
      // rain
      g.strokeStyle = 'rgba(148,163,184,.35)'; g.lineWidth = 1; g.beginPath();
      rain.forEach(function (r) { r.y += r.v * dt; if (r.y > 1) { r.y -= 1; r.x = Math.random(); } g.moveTo(r.x * W, r.y * H); g.lineTo(r.x * W - 4, r.y * H + 14); }); g.stroke();
      // ground
      g.fillStyle = '#0b1120'; g.beginPath(); g.moveTo(-40, gy); for (var x = -40; x <= W + 40; x += 40) g.lineTo(x, gy + Math.sin(x * 0.02) * 6); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.fill();
      // virus + hero
      virus(vx, vy + Math.sin(t * 2) * 10 * s, R, t, t > 2.9 && t < 3.5 ? 1 : 0, dead);
      var hand = hero(hx, gy, s * 1.15, arm, glow, t);
      // sparks pulled into the hand while charging
      if (glow > 0 && t < 2.9 && Math.random() < 0.8) { var a = Math.random() * 6.283, d = 60 * s + Math.random() * 60 * s; parts.push({ x: hand.x + Math.cos(a) * d, y: hand.y + Math.sin(a) * d, tx: hand.x, ty: hand.y, life: 0.35, max: 0.35, r: 2, c: '#7dd3fc', pull: 1 }); }
      // bolt from the hand up into the clouds
      if (segsUp && t < 3.0) { if (!segsUp.s || Math.random() < 0.35) segsUp.s = bolt(hand.x, hand.y, hand.x + (Math.random() - 0.5) * 60 * s, -20, 0.45, 1, []); drawBolt(g, segsUp.s, 0.9, '#7dd3fc'); }
      // the big bolt from the sky onto the virus
      if (t > 2.9 && t < 3.7) { if (!segs || Math.random() < 0.3) segs = bolt(vx + (Math.random() - 0.5) * 80 * s, -20, vx, vy, 0.5, 0, []); drawBolt(g, segs, 1 - Math.max(0, t - 3.4) / 0.3, '#93c5fd'); }
      // particles
      g.save(); g.globalCompositeOperation = 'lighter';
      parts = parts.filter(function (p) {
        p.life -= dt; if (p.life <= 0) return false;
        if (p.pull) { p.x += (p.tx - p.x) * dt * 10; p.y += (p.ty - p.y) * dt * 10; } else { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; }
        g.globalAlpha = Math.min(1, p.life / p.max * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * s, 0, 7); g.fill(); return true;
      });
      g.restore();
      g.restore();
      if (flash > 0) { g.fillStyle = 'rgba(235,245,255,' + flash + ')'; g.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.5); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // ---------- what's new ----------
    var pn = null;
    function panel() {
      if (pn) return;
      pn = document.createElement('div');
      pn.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-44%);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s;z-index:2;width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 80px);overflow:auto;background:rgba(15,23,42,.92);border:2px solid #38bdf8;border-radius:22px;padding:18px 18px 16px;box-shadow:0 0 60px rgba(56,189,248,.35);direction:' + (EN() ? 'ltr' : 'rtl');
      var h = document.createElement('div'); h.style.cssText = 'font-weight:900;font-size:22px;margin-bottom:4px'; h.textContent = T('Update ', 'تحديث ') + (info.v || '') + ' ⚡';
      var sub = document.createElement('div'); sub.style.cssText = 'opacity:.75;font-size:14px;margin-bottom:10px'; sub.textContent = T("The app is clean and new. Here's what's new:", 'البرنامج نضيف وجديد. ده اللي اتضاف:') + (info.date ? ' · ' + info.date : '');
      pn.appendChild(h); pn.appendChild(sub);
      var list = (EN() ? info.en : info.ar) || [];
      if (!list.length) list = [T('Fixes and speed improvements.', 'تصليحات وسرعة أحسن.')];
      var ul = document.createElement('ul'); ul.style.cssText = 'margin:0 0 14px;padding-inline-start:20px;line-height:1.75;font-size:15px';
      list.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
      pn.appendChild(ul);
      var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.style.cssText = 'width:100%;font-size:17px;padding:12px'; ok.textContent = T("Let's play! 🎮", 'يلا نلعب! 🎮');
      ok.onclick = close; pn.appendChild(ok);
      ov.appendChild(pn);
      requestAnimationFrame(function () { pn.style.opacity = 1; pn.style.transform = 'translate(-50%,-50%)'; });
      skip.textContent = T('Close ✕', 'اقفل ✕');
    }
    function close() { done = true; removeEventListener('resize', size); ov.style.transition = 'opacity .35s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); }, 380); }
    skip.onclick = function () { if (!pn) { 'abcdefg'.split('').forEach(function (k) { played[k] = 1; }); t0 -= 99000; flash = 0; shake = 0; say(''); panel(); } else close(); };
    window.DS_cineQA = { t: function () { return (performance.now() - t0) / 1000; }, panel: function () { return !!pn; }, close: close };
  }
  window.DS_cine = DS_cine;
})();
