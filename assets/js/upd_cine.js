// DINOSPEAR update cinematic V04 — after every app update, then "what's new". Canvas 2D, no libraries. window.DS_cine(info)
//  • V04: missed several updates (info.batch from home.js) → ONE scene: a virus per glitch update + a star per feature update;
//         each star kills one virus, extra stars slam the ground, leftover viruses get a lightning bolt each. Test: ?multi=3,5
//  • glitch-fix update  → the hero raises his hand, lightning falls on the round virus (virus size = number of glitches, V02)
//  • feature update     → V03: the hero opens his arms, raises both hands, a golden star forms between them and he slams it into the ground
//  version.json: "glitches": N → virus · "features": N (or "kind":"features", or no glitch words in the notes) → star. Test: ?star=1 / ?glitch=N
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
    rise: function () { tone(220, 880, 1.3, 0.05, 'triangle'); tone(330, 1320, 1.3, 0.03, 'sine'); },
    shimmer: function () { [1568, 2093, 1760, 2637, 2349].forEach(function (f, i) { setTimeout(function () { tone(f, f * 1.01, 0.4, 0.03, 'sine'); }, i * 90); }); },
    slam: function () { noise(0.2, 8000, 2000, 0.35, 'highpass'); noise(1.8, 1200, 40, 0.75); tone(130, 32, 0.9, 0.3, 'sine'); },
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

  var GLRE = /(جليتش|جلتش|صلّح|صلح|اتصلح|تصليح|غلط|خطأ|أخطاء|مشكل|باظ|bug|glitch|fix|crash)/i;
  function countGl(e) { var n = 0; ((e.ar && e.ar.length ? e.ar : e.en) || []).forEach(function (x) { var m = String(x).match(/(\d+)\s*(جليتش|glitch|bug|غلط|خطأ|أخطاء|مشكل)/i); n += m ? +m[1] : (GLRE.test(x) ? 1 : 0); }); return n; }
  function vlOf(n) { return n <= 2 ? { b: '#a3e635', d: '#4d7c0f', g: '#84cc16', s: 'rgba(63,98,18,.5)' } : n <= 6 ? { b: '#fb923c', d: '#9a3412', g: '#f97316', s: 'rgba(124,45,18,.45)' } : n <= 12 ? { b: '#c084fc', d: '#6b21a8', g: '#a855f7', s: 'rgba(59,7,100,.45)' } : { b: '#f87171', d: '#7f1d1d', g: '#ef4444', s: 'rgba(69,10,10,.5)' }; }

  function DS_cine(info) {
    info = info || {};
    if (document.getElementById('dsCine')) return;
    // V04: several missed updates → every one is a star (features) or a virus (glitches); the stars kill the viruses, lightning kills the rest. Test: ?multi=STARS,VIRUSES
    var B = (function () {
      var q = location.search.match(/[?&]multi=(\d+),(\d+)/), arr = null, i;
      if (q) { arr = []; for (i = 0; i < Math.min(60, +q[1]); i++) arr.push({ v: 'V' + (10 + i), kind: 'features', features: 2, ar: ['ميزة تجربة'], en: ['Test feature'] }); for (i = 0; i < Math.min(60, +q[2]); i++) arr.push({ v: 'V' + (80 + i), glitches: 1 + i * 3, ar: ['تصليح تجربة'], en: ['Test fix'] }); }
      else if (info.batch && info.batch.length > 1) arr = info.batch;
      if (!arr) return null;
      return arr.map(function (e) {
        var gl = typeof e.glitches === 'number' ? e.glitches | 0 : countGl(e);
        var st = e.kind ? e.kind === 'features' : typeof e.glitches === 'number' && e.glitches > 0 ? false : typeof e.features === 'number' ? true : gl === 0;
        return { v: e.v, star: st, n: Math.max(1, gl), e: e };
      });
    })();
    // how many glitches this update fixed → the virus grows with them (few glitches = small virus, many = huge)
    var GL0 = (function () {   // raw glitch count (0 = this update fixed nothing → it is a features update)
      var q = location.search.match(/[?&]glitch=(\d+)/); if (q) return +q[1];
      if (typeof info.glitches === 'number') return info.glitches | 0;
      var re = /(جليتش|جلتش|صلّح|صلح|اتصلح|تصليح|غلط|خطأ|أخطاء|مشكل|باظ|bug|glitch|fix|crash)/i, n = 0;
      (info.ar && info.ar.length ? info.ar : info.en || []).forEach(function (x) { var m = String(x).match(/(\d+)\s*(جليتش|glitch|bug|غلط|خطأ|أخطاء|مشكل)/i); n += m ? +m[1] : (re.test(x) ? 1 : 0); });
      return n;
    })();
    var GL = Math.max(1, Math.min(99, GL0 || 1));
    // V03: features update → star slam instead of the virus
    var ST = /[?&]star\b/.test(location.search) ? true : /[?&]glitch=/.test(location.search) ? false
      : info.kind ? info.kind === 'features'
      : typeof info.glitches === 'number' && info.glitches > 0 ? false
      : typeof info.features === 'number' ? true : GL0 === 0;
    var FT = Math.max(1, Math.min(99, typeof info.features === 'number' && info.features > 0 ? info.features | 0 : (((EN() ? info.en : info.ar) || []).length || 1)));
    var VK = Math.min(2.3, 0.3 + 0.3 * Math.sqrt(GL));   // size: 1 glitch→0.6, 4→0.9, 9→1.2, 16→1.5, 36+→2.1 (still fits the screen)
    var VL = vlOf(GL);
    var SPK = Math.min(22, 7 + GL);                                                                 // more glitches → more spikes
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

    function hero(x, y, s, arm, glow, t, pose) {   // the hero: cape, body, head with a dino-horn helmet, arm going up (pose {f,b} = both arm angles, V03)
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
      var BH = null;
      if (pose) {                                                                                                                                                 // back arm, posed
        var bx = -18 + Math.cos(pose.b) * 34, by = -118 + Math.sin(pose.b) * 34; BH = { x: bx + Math.cos(pose.b + 0.12) * 32, y: by + Math.sin(pose.b + 0.12) * 32 };
        g.beginPath(); g.moveTo(-18, -118); g.lineTo(bx, by); g.lineTo(BH.x, BH.y); g.stroke(); g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(BH.x, BH.y, 8, 0, 7); g.fill();
      } else { g.beginPath(); g.moveTo(-18, -118); g.lineTo(-30, -70); g.stroke(); }                                                                            // back arm
      var a = pose ? pose.f : 0.9 - arm * 2.45, ex = 18 + Math.cos(a) * 34, ey = -118 + Math.sin(a) * 34, hx = ex + Math.cos(a - 0.15 * arm) * 32, hy = ey + Math.sin(a - 0.15 * arm) * 32;
      g.beginPath(); g.moveTo(18, -118); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();                                                                       // raised arm
      g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(hx, hy, 8, 0, 7); g.fill();
      g.restore();
      var H2 = { x: x + hx * s, y: y + hy * s };
      if (BH) H2.b = { x: x + BH.x * s, y: y + BH.y * s };
      if (glow > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        var r = (20 + glow * 40) * s, gr = g.createRadialGradient(H2.x, H2.y, 0, H2.x, H2.y, r);
        gr.addColorStop(0, 'rgba(255,255,255,' + glow + ')'); gr.addColorStop(0.3, 'rgba(125,211,252,' + glow * 0.8 + ')'); gr.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(H2.x, H2.y, r, 0, 7); g.fill(); g.restore();
      }
      return H2;
    }
    function virus(x, y, R, t, hurt, dead, o) {   // round virus: spiky ball with evil eyes (o = {vl, spk, lb} for the V04 multi scene)
      if (dead >= 1) return;
      var VL = o ? o.vl : vlOf(GL), SPK = o ? o.spk : Math.min(22, 7 + GL), VK = o ? 1 : Math.min(2.3, 0.3 + 0.3 * Math.sqrt(GL));
      g.save(); g.translate(x, y); g.rotate(t * 0.6); var k = 1 - dead;
      g.scale(k * (1 + Math.sin(t * 5) * 0.04), k * (1 + Math.cos(t * 5) * 0.04));
      var col = hurt > 0 && Math.floor(t * 20) % 2 ? '#ffffff' : VL.g;
      g.strokeStyle = VL.d; g.fillStyle = VL.b; g.lineWidth = R * 0.08;
      for (var i = 0; i < SPK; i++) { var a = i / SPK * 6.283, w = Math.sin(t * 4 + i) * 0.12; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.lineTo(Math.cos(a + w) * R * 1.35, Math.sin(a + w) * R * 1.35); g.stroke(); g.beginPath(); g.arc(Math.cos(a + w) * R * 1.4, Math.sin(a + w) * R * 1.4, R * 0.12, 0, 7); g.fill(); }
      g.shadowColor = VL.g; g.shadowBlur = (o ? 14 : 30) * Math.min(2, VK); g.fillStyle = col; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowBlur = 0;
      g.fillStyle = VL.s; [[-0.4, 0.4, 0.18], [0.45, 0.3, 0.13], [0.1, -0.5, 0.15]].forEach(function (d) { g.beginPath(); g.arc(d[0] * R, d[1] * R, d[2] * R, 0, 7); g.fill(); });
      g.rotate(-t * 0.6);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-R * 0.32, -R * 0.15, R * 0.2, R * 0.16, 0.3, 0, 7); g.ellipse(R * 0.32, -R * 0.15, R * 0.2, R * 0.16, -0.3, 0, 7); g.fill();
      g.fillStyle = '#7f1d1d'; g.beginPath(); g.arc(-R * 0.28, -R * 0.12, R * 0.08, 0, 7); g.arc(R * 0.28, -R * 0.12, R * 0.08, 0, 7); g.fill();
      g.strokeStyle = '#1a2e05'; g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(-R * 0.55, -R * 0.42); g.lineTo(-R * 0.15, -R * 0.28); g.moveTo(R * 0.55, -R * 0.42); g.lineTo(R * 0.15, -R * 0.28); g.stroke();   // angry brows
      g.beginPath(); g.arc(0, R * 0.38, R * 0.28, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.restore();
      if (o && !o.lb) return;
      if (dead < 0.3) { g.save(); g.globalAlpha = 1 - dead / 0.3; g.font = '900 ' + Math.max(o ? 11 : 13, R * 0.32) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top';
        var lb = o ? o.lb : '🐛 ' + GL + ' ' + T(GL === 1 ? 'glitch' : 'glitches', GL === 1 ? 'جليتش' : 'جليتشات'), yy = Math.min(y + R * 1.6, H - Math.max(13, R * 0.32) - 18), tw = g.measureText(lb).width + 20, th = Math.max(13, R * 0.32) + 10;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.rect(x - tw / 2, yy - 5, tw, th); g.fill(); g.fillStyle = '#fff'; g.fillText(lb, x, yy); g.restore(); }
    }
    function burst(x, y, n, gold) { for (var i = 0; i < n; i++) { var a = gold ? -Math.PI * Math.random() : Math.random() * 6.283, v = 80 + Math.random() * 520; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.8 + Math.random() * 1.2, max: 2, r: 2 + Math.random() * 6, c: gold ? (Math.random() < 0.5 ? '#fde047' : Math.random() < 0.6 ? '#fbbf24' : '#ffffff') : Math.random() < 0.6 ? '#a3e635' : (Math.random() < 0.5 ? '#fde047' : '#7dd3fc') }); } }
    // ---------- V03: the golden star + ground slam ----------
    function star(x, y, R, rot, al) {
      if (R <= 0) return;
      g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al;
      g.shadowColor = '#fde047'; g.shadowBlur = R * 0.9;
      var gr = g.createRadialGradient(0, -R * 0.2, 0, 0, 0, R); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(0.45, '#fde047'); gr.addColorStop(1, '#f59e0b');
      g.fillStyle = gr; g.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? R * 0.46 : R, an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill();
      g.shadowBlur = 0; g.strokeStyle = '#b45309'; g.lineWidth = R * 0.06; g.lineJoin = 'round'; g.stroke();
      g.fillStyle = '#78350f'; g.beginPath(); g.arc(-R * 0.15, -R * 0.05, R * 0.065, 0, 7); g.arc(R * 0.15, -R * 0.05, R * 0.065, 0, 7); g.fill();   // happy face
      g.strokeStyle = '#78350f'; g.lineWidth = R * 0.05; g.lineCap = 'round'; g.beginPath(); g.arc(0, R * 0.06, R * 0.14, 0.25, Math.PI - 0.25); g.stroke();
      g.restore();
    }
    function rays(x, y, R, t, al) {   // rotating light beams from the star in the ground
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(t * 0.35);
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283, gr = g.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R); gr.addColorStop(0, 'rgba(253,224,71,' + 0.35 * al + ')'); gr.addColorStop(1, 'rgba(253,224,71,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.09) * R, Math.sin(a - 0.09) * R); g.lineTo(Math.cos(a + 0.09) * R, Math.sin(a + 0.09) * R); g.fill(); }
      g.restore();
    }
    var twk = []; for (var k = 0; k < 70; k++) twk.push({ x: Math.random(), y: Math.random() * 0.7, p: Math.random() * 6.283, r: 0.6 + Math.random() * 1.6 });
    var cracks = null, sx0 = 0, sy0 = 0;
    function ease(a, b, t0, t1, t) { var k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); k = k * k * (3 - 2 * k); return a + (b - a) * k; }

    // ---------- V04: many missed updates in ONE scene ----------
    var SKIP = false, MS = null;
    if (B) (function () {
      var SS = B.filter(function (x) { return x.star; }), VV = B.filter(function (x) { return !x.star; });
      var NS = SS.length, NV = VV.length, NM = Math.min(NS, NV), NR = NV - NM;
      var dS = NS ? Math.max(0.3, Math.min(1.0, 7 / NS)) : 0, gS = Math.min(0.5, dS * 0.55), fS = Math.min(0.35, dS * 0.4);
      var TS = 1.8, TL = NS ? TS + NS * dS + 0.6 : 1.8;            // stars start · lightning starts
      var dL = NR ? Math.max(0.15, Math.min(0.7, 4.5 / NR)) : 0, TB = TL + 1.1;   // one bolt every dL after charging
      var TE = (NR ? TB + (NR - 1) * dL + 0.5 : TL) + 0.2;
      VV.forEach(function (x, i) { x.i = i; x.die = i < NM ? TS + i * dS + gS + fS : TB + (i - NM) * dL; x.bolt = i >= NM; x.vl = vlOf(x.n); x.spk = Math.min(18, 7 + x.n); x.ph = Math.random() * 6.283; });
      SS.forEach(function (x, i) { x.born = TS + i * dS; x.rel = x.born + gS; x.hit = x.rel + fS; x.tg = i < NM ? VV[i] : null; x.gj = i - NM; });
      MS = { SS: SS, VV: VV, NS: NS, NV: NV, NM: NM, NR: NR, NX: NS - NM, TS: TS, TL: TL, TB: TB, TE: TE, dL: dL };
    })();
    var sT = {};
    function snd(k) { var n = performance.now(); if (sT[k] && n - sT[k] < 160) return; sT[k] = n; SFX[k](); }
    function plural(n, e1, en, a1, a2, an) { return T(n + ' ' + (n === 1 ? e1 : en), n === 1 ? a1 : n === 2 ? a2 : n + ' ' + (n <= 10 ? an[0] : an[1])); }
    function vPos(x, s, gy) {   // grid of viruses on the right side
      var x0 = W * (W > H ? 0.46 : 0.42), x1 = W - 14 * s, y0 = H * 0.2, y1 = gy - 40 * s, aw = x1 - x0, ah = y1 - y0;
      var cols = Math.max(1, Math.ceil(Math.sqrt(MS.NV * aw / ah))), rows = Math.ceil(MS.NV / cols), cw = aw / cols, ch = ah / rows;
      var c = x.i % cols, r = Math.floor(x.i / cols), R = Math.min(48 * s, Math.min(cw, ch) * 0.3);
      return { x: x0 + cw * (c + 0.5) + (r % 2 ? cw * 0.15 : 0), y: y0 + ch * (r + 0.5) + Math.sin(performance.now() / 500 + x.ph) * 6 * s, R: R };
    }
    function gX(j, s, hx) { var a = hx + 140 * s, b = W - 30 * s; return a + (b - a) * (j + 1) / (MS.NX + 1); }
    function frameMulti(now) {
      if (done) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000, M = MS;
      if (reduce && t < M.TE) { t0 -= (M.TE - t) * 1000; t = M.TE; SKIP = true; }
      var s = Math.min(W, H) / 560, gy = H * 0.86, hx = W * (W > H ? 0.2 : 0.16), RS = Math.min(H * 0.08, 34 * s), N = M.NS + M.NV;
      if (!SKIP) {
        if (t > 0.2) once('a', function () { if (M.NV) SFX.rumble(); else SFX.shimmer();
          say(T('You missed ' + N + ' updates!', 'فاتك ' + N + ' تحديثات!') + (M.NS ? '  ⭐×' + M.NS : '') + (M.NV ? '  🦠×' + M.NV : '')); });
        if (M.NS && t > M.TS - 0.5) once('b', function () { SFX.rise(); say(M.NM ? T('The stars will kill the viruses!', 'النجوم هتقتل الفيروسات!') : T('The hero gathers the stars…', 'البطل بيجمع النجوم…')); });
        M.SS.forEach(function (x, i) {
          if (t > x.born) once('sb' + i, function () { tone(1400 + (i % 5) * 160, 1800, 0.25, 0.025, 'sine'); });
          if (t > x.hit) once('sh' + i, function () {
            if (x.tg) { var p = vPos(x.tg, s, gy); snd('pop'); burst(p.x, p.y, M.NV > 12 ? 30 : 70, true); shake = Math.max(shake, 0.35); }
            else { var gx = gX(x.gj, s, hx); snd('slam'); burst(gx, gy, M.NS > 12 ? 40 : 90, true); flash = Math.max(flash, 0.35); shake = Math.max(shake, 0.6); }
          });
        });
        if (M.NR && t > M.TL) once('l', function () { SFX.charge(); say(T(M.NR + (M.NR === 1 ? ' virus left' : ' viruses left') + '… the hero calls the lightning ⚡', 'باقي ' + plural(M.NR, '', '', 'فيروس', 'فيروسين', ['فيروسات', 'فيروس']) + '… البطل بينادي البرق ⚡')); });
        M.VV.forEach(function (x, i) { if (x.bolt && t > x.die) once('vb' + i, function () { var p = vPos(x, s, gy); snd('crack'); burst(p.x, p.y, M.NR > 12 ? 30 : 60); flash = Math.max(flash, 0.5); shake = Math.max(shake, 0.5); }); });
        if (t > M.TE) once('e', function () { SFX.win();
          var a = [], e = [];
          if (M.NV) { a.push(plural(M.NV, '', '', 'فيروس', 'فيروسين', ['فيروسات', 'فيروس']) + ' اتقتل 🦠'); e.push(M.NV + (M.NV === 1 ? ' virus' : ' viruses') + ' destroyed 🦠'); }
          if (M.NS) { a.push(plural(M.NS, '', '', 'نجمة', 'نجمتين', ['نجوم', 'نجمة']) + ' جديدة ⭐'); e.push(M.NS + (M.NS === 1 ? ' new star' : ' new stars') + ' ⭐'); }
          say(T(e.join(' · '), a.join(' · ')) + '!'); });
        if (t > M.TE + 1.7) once('g', function () { say(''); panel(); });
      }
      g.save();
      if (shake > 0) { g.translate((Math.random() - 0.5) * 22 * shake * s, (Math.random() - 0.5) * 22 * shake * s); shake = Math.max(0, shake - dt * 1.6); }
      // sky: storm while viruses live, then it clears into a golden starry night
      var alive = M.VV.filter(function (x) { return t < x.die + 0.4; }).length, clr = M.NV ? 1 - alive / M.NV : 1, sk = g.createLinearGradient(0, 0, 0, H);
      sk.addColorStop(0, 'rgb(' + Math.round(8 + 3 * clr) + ',' + Math.round(11 + 5 * clr) + ',' + Math.round(30 + 18 * clr) + ')'); sk.addColorStop(1, '#1e1b4b');
      g.fillStyle = sk; g.fillRect(-40, -40, W + 80, H + 80);
      twk.forEach(function (w) { g.globalAlpha = clr * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + w.p))); g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(w.x * W, w.y * H, w.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
      if (clr < 1) {
        clouds.forEach(function (c) { c.x = (c.x + c.s * dt) % 1.3; g.fillStyle = 'rgba(' + (flash > 0.1 ? '200,210,255' : '51,65,85') + ',' + 0.8 * (1 - clr) + ')'; g.beginPath(); g.arc((c.x - 0.15) * W, c.y * H, c.r * Math.max(W, H) * 0.5, 0, 7); g.fill(); });
        g.strokeStyle = 'rgba(148,163,184,' + 0.35 * (1 - clr) + ')'; g.lineWidth = 1; g.beginPath();
        rain.forEach(function (r) { r.y += r.v * dt; if (r.y > 1) { r.y -= 1; r.x = Math.random(); } g.moveTo(r.x * W, r.y * H); g.lineTo(r.x * W - 4, r.y * H + 14); }); g.stroke();
      }
      if (t > M.TE) { var gl = Math.min(1, (t - M.TE) / 0.8), hg = g.createRadialGradient(W / 2, gy, 0, W / 2, gy, Math.max(W, H) * 0.7); hg.addColorStop(0, 'rgba(253,224,71,' + 0.3 * gl + ')'); hg.addColorStop(1, 'rgba(253,224,71,0)'); g.fillStyle = hg; g.fillRect(-40, -40, W + 80, H + 80); }
      g.fillStyle = '#0b1120'; g.beginPath(); g.moveTo(-40, gy); for (var x = -40; x <= W + 40; x += 40) g.lineTo(x, gy + Math.sin(x * 0.02) * 6); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.fill();
      // extra stars (more stars than viruses) stuck in the ground
      M.SS.forEach(function (x) { if (x.tg || t < x.hit) return; var gx = gX(x.gj, s, hx), k = Math.min(1, (t - x.hit) / 0.9);
        rays(gx, gy - RS * 0.25, RS * (1.5 + 2.5 * k), t, k * 0.6);
        g.save(); g.beginPath(); g.rect(-40, -40, W + 80, gy + 40 + 3 * s); g.clip(); star(gx, gy - RS * 0.25, RS * 0.8, 0.22, 1); g.restore(); });
      // viruses
      M.VV.forEach(function (x) { var p = vPos(x, s, gy), dd = t > x.die ? Math.min(1, (t - x.die) / 0.45) : 0;
        if (t < 0.15 + x.i * 0.06) return; var sp = Math.min(1, (t - 0.15 - x.i * 0.06) / 0.35);
        virus(p.x, p.y, p.R * sp, t + x.ph, t > x.die - 0.25 && t < x.die ? 1 : 0, dd, { vl: x.vl, spk: x.spk, lb: p.R >= 20 ? x.v : '' }); });
      // hero: both hands up while making stars, then one arm up for the lightning
      var up = M.NS && t > M.TS - 0.7 && t < M.TL - 0.1, pose = null, arm = 0, glow = 0;
      if (M.NS && t < M.TL) pose = { f: ease(0.9, -1.25, M.TS - 0.7, M.TS - 0.1, t) + (t > M.TL - 0.5 ? ease(0, 2.15, M.TL - 0.5, M.TL - 0.1, t) : 0), b: ease(1.9, 4.39, M.TS - 0.7, M.TS - 0.1, t) + (t > M.TL - 0.5 ? ease(0, 3.79, M.TL - 0.5, M.TL - 0.1, t) : 0) };
      if (M.NR && t >= M.TL) { arm = ease(0, 1, M.TL, M.TL + 0.6, t) - (t > M.TE ? ease(0, 1, M.TE, M.TE + 0.5, t) : 0); glow = t < M.TE ? Math.min(1, (t - M.TL) / 0.6) : Math.max(0, 1 - (t - M.TE) * 2); }
      var hand = hero(hx, gy, s * 1.15, arm, glow, t, pose);
      if (up && hand.b) {
        var mx = (hand.x + hand.b.x) / 2, my = (hand.y + hand.b.y) / 2 - 14 * s;
        M.SS.forEach(function (x) {
          if (t < x.born || t >= x.hit) return;
          if (t < x.rel) { var sr = ease(0, RS, x.born, x.rel, t); x.sx = mx; x.sy = my - sr * 0.6; star(x.sx, x.sy, sr, Math.sin(t * 2) * 0.2, 1);
            if (Math.random() < 0.6) { var pa = Math.random() * 6.283, pd = RS * 1.3 + Math.random() * 50 * s; parts.push({ x: x.sx + Math.cos(pa) * pd, y: x.sy + Math.sin(pa) * pd, tx: x.sx, ty: x.sy, life: 0.3, max: 0.3, r: 2, c: '#fde047', pull: 1 }); } }
          else { var k = (t - x.rel) / (x.hit - x.rel), tp = x.tg ? vPos(x.tg, s, gy) : { x: gX(x.gj, s, hx), y: gy - RS * 0.25 }; k = k * k;
            star(x.sx + (tp.x - x.sx) * k, x.sy + (tp.y - x.sy) * k, RS * (x.tg ? 0.8 : 0.9), k * 6, 1); }
        });
      }
      // lightning: a bolt from the sky for every leftover virus, one after another
      if (M.NR && t > M.TL + 0.4 && t < M.TE && glow > 0) { if (!segsUp || Math.random() < 0.35) segsUp = bolt(hand.x, hand.y, hand.x + (Math.random() - 0.5) * 60 * s, -20, 0.45, 1, []); drawBolt(g, segsUp, 0.8, '#7dd3fc'); }
      M.VV.forEach(function (x) { if (!x.bolt || t < x.die - 0.12 || t > x.die + 0.3) return; var p = vPos(x, s, gy);
        if (!x.sg || Math.random() < 0.3) x.sg = bolt(p.x + (Math.random() - 0.5) * 60 * s, -20, p.x, p.y, 0.5, M.NR > 10 ? 1 : 0, []); drawBolt(g, x.sg, 1 - Math.max(0, t - x.die) / 0.3, '#93c5fd'); });
      g.save(); g.globalCompositeOperation = 'lighter';
      parts = parts.filter(function (p) {
        p.life -= dt; if (p.life <= 0) return false;
        if (p.pull) { p.x += (p.tx - p.x) * dt * 10; p.y += (p.ty - p.y) * dt * 10; } else { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; }
        g.globalAlpha = Math.min(1, p.life / p.max * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * s, 0, 7); g.fill(); return true;
      });
      if (parts.length > 1500) parts.splice(0, parts.length - 1500);
      g.restore();
      g.restore();
      if (flash > 0) { g.fillStyle = 'rgba(235,245,255,' + flash + ')'; g.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.5); }
      requestAnimationFrame(frameMulti);
    }

    function frame(now) {
      if (done) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000;
      if (reduce && t < 4.6) { t0 -= 4600; t = 4.6; }
      var s = Math.min(W, H) / 560, gy = H * 0.86, hx = W * (W > H ? 0.28 : 0.24), vx = W * (W > H ? 0.7 : 0.72), vy = H * (W > H ? 0.6 : 0.58), R = Math.min(52 * s * VK, Math.min(W * 0.2, H * 0.24));
      // timeline
      var ix = Math.min(W - 70 * s, hx + 190 * s), RS = Math.min(H * 0.11, (30 + 5 * Math.min(8, FT)) * s), pose = null;
      if (ST) {   // V03 features update: open arms → both hands up → star forms → slam into the ground
        pose = { f: t < 1.3 ? ease(0.9, -0.15, 0.5, 1.1, t) : t < 2.6 ? ease(-0.15, -1.25, 1.3, 2.0, t) : ease(-1.25, 0.55, 2.6, 3.0, t),
                 b: t < 1.3 ? ease(1.9, 3.29, 0.5, 1.1, t) : t < 2.6 ? ease(3.29, 4.39, 1.3, 2.0, t) : ease(4.39, 6.98, 2.6, 3.0, t) };
        if (t > 0.2) once('a', function () { SFX.shimmer(); say(T('A new update with new stuff! ✨', 'تحديث جديد فيه حاجات جديدة! ✨')); });
        if (t > 1.3) once('b', function () { SFX.rise(); say(T('The hero gathers a star…', 'البطل بيجمع نجمة…')); });
        if (t > 2.6) once('c', function () { tone(900, 160, 0.4, 0.07, 'triangle'); say(''); });
        if (t > 3.0) once('d', function () {
          SFX.slam(); flash = 0.85; shake = 1.2; burst(ix, gy, 170, true); cracks = [];
          for (var c = 0; c < 8; c++) { var side = c % 2 ? 1 : -1, len = (90 + Math.random() * 170) * s; bolt(ix, gy, ix + side * len, gy + (4 + Math.random() * 26) * s, 0.3, 1, cracks); }
        });
        if (t > 3.9) once('e', function () { SFX.win(); say('⭐ ' + T(FT + (FT === 1 ? ' new feature added!' : ' new features added!'), FT + (FT === 1 ? ' ميزة جديدة اتضافت!' : ' ميزات جديدة اتضافت!'))); });
        if (t > 5.6) once('g', function () { say(''); panel(); });
      }
      var arm = Math.min(1, Math.max(0, (t - 0.9) / 0.8)); arm = arm * arm * (3 - 2 * arm);
      var glow = t > 1.4 && t < 3.4 ? Math.min(1, (t - 1.4) / 0.8) : (t >= 3.4 ? Math.max(0, 1 - (t - 3.4) * 2) : 0);
      var dead = t > 3.5 ? Math.min(1, (t - 3.5) / 0.6) : 0;
      if (!ST && t > 0.2) once('a', function () { SFX.rumble(); say(GL <= 2 ? T('A small virus attacked the app! 🦠', 'فيروس صغير هجم على البرنامج! 🦠') : GL <= 8 ? T('A virus with ' + GL + ' glitches attacked the app! 🦠', 'فيروس فيه ' + GL + ' جليتشات هجم على البرنامج! 🦠') : T('A GIANT virus with ' + GL + ' glitches! 🦠', 'فيروس عملاق فيه ' + GL + ' جليتش! 🦠')); });
      if (!ST && t > 1.3) once('b', function () { SFX.charge(); say(T('The hero calls the lightning…', 'البطل بينادي البرق…')); });
      if (!ST && t > 2.3) once('c', function () { segsUp = { s: null, t: 0 }; });
      if (!ST && t > 2.9) once('d', function () { SFX.crack(); flash = 1; shake = 1; say(''); });
      if (!ST && t > 3.5) once('e', function () { SFX.pop(); burst(vx, vy, Math.round(110 + 50 * VK)); shake = Math.max(shake, 0.45 + 0.25 * VK); });
      if (!ST && t > 4.2) once('f', function () { say(T('Virus destroyed! ' + GL + ' glitches fixed ⚡', 'الفيروس اتقتل! ' + GL + (GL === 1 ? ' جليتش اتصلّح ⚡' : ' جليتشات اتصلّحت ⚡'))); SFX.win(); });
      if (!ST && t > 5.6) once('g', function () { say(''); panel(); });

      g.save();
      if (shake > 0) { g.translate((Math.random() - 0.5) * 22 * shake * s, (Math.random() - 0.5) * 22 * shake * s); shake = Math.max(0, shake - dt * 1.6); }
      if (ST) {   // V03: clear starry night that turns golden after the slam
        var gl = t > 3.0 ? Math.min(1, (t - 3.0) / 0.8) : 0, sk = g.createLinearGradient(0, 0, 0, H);
        sk.addColorStop(0, '#0b1030'); sk.addColorStop(1, gl ? 'rgb(' + Math.round(30 + 60 * gl) + ',' + Math.round(27 + 30 * gl) + ',' + Math.round(75 - 20 * gl) + ')' : '#1e1b4b');
        g.fillStyle = sk; g.fillRect(-40, -40, W + 80, H + 80);
        twk.forEach(function (w) { g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + w.p)); g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(w.x * W, w.y * H, w.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
        if (gl) { var hg = g.createRadialGradient(ix, gy, 0, ix, gy, Math.max(W, H) * 0.7); hg.addColorStop(0, 'rgba(253,224,71,' + 0.45 * gl + ')'); hg.addColorStop(1, 'rgba(253,224,71,0)'); g.fillStyle = hg; g.fillRect(-40, -40, W + 80, H + 80); }
      } else {
        // sky
        var dark = Math.min(1, t / 1.6), sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, 'rgb(' + Math.round(30 - 22 * dark) + ',' + Math.round(41 - 30 * dark) + ',' + Math.round(80 - 50 * dark) + ')'); sky.addColorStop(1, '#1e1b4b');
        g.fillStyle = sky; g.fillRect(-40, -40, W + 80, H + 80);
        // clouds
        clouds.forEach(function (c) { c.x = (c.x + c.s * dt) % 1.3; g.fillStyle = 'rgba(' + (flash > 0.1 ? '200,210,255' : '51,65,85') + ',' + (0.55 + dark * 0.3) + ')'; g.beginPath(); g.arc((c.x - 0.15) * W, c.y * H, c.r * Math.max(W, H) * 0.5, 0, 7); g.fill(); });
        // rain
        g.strokeStyle = 'rgba(148,163,184,.35)'; g.lineWidth = 1; g.beginPath();
        rain.forEach(function (r) { r.y += r.v * dt; if (r.y > 1) { r.y -= 1; r.x = Math.random(); } g.moveTo(r.x * W, r.y * H); g.lineTo(r.x * W - 4, r.y * H + 14); }); g.stroke();
      }
      // ground
      g.fillStyle = '#0b1120'; g.beginPath(); g.moveTo(-40, gy); for (var x = -40; x <= W + 40; x += 40) g.lineTo(x, gy + Math.sin(x * 0.02) * 6); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.fill();
      if (ST) {
        var rs = Math.min(1, Math.max(0, (t - 3.0) / 0.9));
        if (t > 3.0) rays(ix, gy - RS * 0.25, RS * (2 + 5 * rs), t, rs * (0.8 + 0.2 * Math.sin(t * 4)));
        if (cracks) drawBolt(g, cracks, t < 3.6 ? 1 : 0.55 + 0.2 * Math.sin(t * 3), '#fbbf24');
        [0, 0.18].forEach(function (dl) { var tt = t - 3.0 - dl; if (tt > 0 && tt < 1.1) { var rx = tt * 700 * s; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(253,224,71,' + (1 - tt / 1.1) + ')'; g.lineWidth = 7 * s * (1 - tt / 1.1) + 1; g.beginPath(); g.ellipse(ix, gy, rx, rx * 0.16, 0, 0, 7); g.stroke(); g.restore(); } });
        var hand = hero(hx, gy, s * 1.15, 0, 0, t, pose), mx = (hand.x + hand.b.x) / 2, my = (hand.y + hand.b.y) / 2 - 14 * s;
        if (t > 1.4 && t < 2.6) {   // the star grows between his raised hands, sparks pulled in
          var sr = ease(0, RS, 1.4, 2.5, t) * (1 + Math.sin(t * 12) * 0.04); sx0 = mx; sy0 = my - sr * 0.6;
          star(sx0, sy0, sr, Math.sin(t * 2) * 0.2, 1);
          if (Math.random() < 0.85) { var pa = Math.random() * 6.283, pd = RS * 1.3 + Math.random() * 60 * s; parts.push({ x: sx0 + Math.cos(pa) * pd, y: sy0 + Math.sin(pa) * pd, tx: sx0, ty: sy0, life: 0.35, max: 0.35, r: 2, c: '#fde047', pull: 1 }); }
        } else if (t >= 2.6 && t < 3.0) {   // slam: the star flies down into the ground
          var k = (t - 2.6) / 0.4; k = k * k;
          star(sx0 + (ix - sx0) * k, sy0 + (gy - RS * 0.25 - sy0) * k, RS, k * 6, 1);
        } else if (t >= 3.0) {   // stuck in the ground, half buried, glowing
          g.save(); g.beginPath(); g.rect(-40, -40, W + 80, gy + 40 + 3 * s); g.clip(); star(ix, gy - RS * 0.25 + Math.max(0, 0.2 - (t - 3.0)) * 40 * s, RS, 0.22, 1); g.restore();
        }
      } else {
        // virus + hero
        virus(vx, vy + Math.sin(t * 2) * 10 * s, R, t, t > 2.9 && t < 3.5 ? 1 : 0, dead);
        var hand = hero(hx, gy, s * 1.15, arm, glow, t);
        // sparks pulled into the hand while charging
        if (glow > 0 && t < 2.9 && Math.random() < 0.8) { var a = Math.random() * 6.283, d = 60 * s + Math.random() * 60 * s; parts.push({ x: hand.x + Math.cos(a) * d, y: hand.y + Math.sin(a) * d, tx: hand.x, ty: hand.y, life: 0.35, max: 0.35, r: 2, c: '#7dd3fc', pull: 1 }); }
        // bolt from the hand up into the clouds
        if (segsUp && t < 3.0) { if (!segsUp.s || Math.random() < 0.35) segsUp.s = bolt(hand.x, hand.y, hand.x + (Math.random() - 0.5) * 60 * s, -20, 0.45, 1, []); drawBolt(g, segsUp.s, 0.9, '#7dd3fc'); }
        // the big bolt from the sky onto the virus
        if (t > 2.9 && t < 3.7) { if (!segs || Math.random() < 0.3) segs = bolt(vx + (Math.random() - 0.5) * 80 * s, -20, vx, vy, 0.5, 0, []); drawBolt(g, segs, 1 - Math.max(0, t - 3.4) / 0.3, '#93c5fd'); }
      }
      // particles
      g.save(); g.globalCompositeOperation = 'lighter';
      parts = parts.filter(function (p) {
        p.life -= dt; if (p.life <= 0) return false;
        if (p.pull) { p.x += (p.tx - p.x) * dt * 10; p.y += (p.ty - p.y) * dt * 10; } else { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; }
        g.globalAlpha = Math.min(1, p.life / p.max * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * s, 0, 7); g.fill(); return true;
      });
      g.restore();
      g.restore();
      if (flash > 0) { g.fillStyle = (ST ? 'rgba(255,248,200,' : 'rgba(235,245,255,') + flash + ')'; g.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.5); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(MS ? frameMulti : frame);

    // ---------- what's new ----------
    var pn = null;
    function panel() {
      if (pn) return;
      pn = document.createElement('div');
      pn.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-44%);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s;z-index:2;width:min(480px,calc(100vw - 32px));max-height:calc(100vh - 80px);overflow:auto;background:rgba(15,23,42,.92);border:2px solid #38bdf8;border-radius:22px;padding:18px 18px 16px;box-shadow:0 0 60px rgba(56,189,248,.35);direction:' + (EN() ? 'ltr' : 'rtl');
      var h = document.createElement('div'); h.style.cssText = 'font-weight:900;font-size:22px;margin-bottom:4px'; h.textContent = T('Update ', 'تحديث ') + (info.v || '') + (ST ? ' ⭐' : ' ⚡');
      var sub = document.createElement('div'); sub.style.cssText = 'opacity:.75;font-size:14px;margin-bottom:10px'; sub.textContent = T("The app is clean and new. Here's what's new:", 'البرنامج نضيف وجديد. ده اللي اتضاف:') + (info.date ? ' · ' + info.date : '');
      pn.appendChild(h); pn.appendChild(sub);
      if (MS) {   // V04: every missed update, newest first
        h.textContent = T('Updates ', 'تحديثات ') + B[0].v + ' → ' + B[B.length - 1].v + (MS.NS ? ' ⭐' : '') + (MS.NV ? ' ⚡' : '');
        B.slice().reverse().forEach(function (x) {
          var hv = document.createElement('div'); hv.style.cssText = 'font-weight:900;font-size:16px;margin:8px 0 2px;color:' + (x.star ? '#fde047' : '#a3e635');
          hv.textContent = (x.star ? '⭐ ' : '🦠 ') + x.v + (x.e.date ? ' · ' + x.e.date : ''); pn.appendChild(hv);
          var l2 = (EN() ? x.e.en : x.e.ar) || x.e.ar || [], u2 = document.createElement('ul'); u2.style.cssText = 'margin:0 0 6px;padding-inline-start:20px;line-height:1.7;font-size:14px';
          l2.forEach(function (y) { var li = document.createElement('li'); li.textContent = y; u2.appendChild(li); }); pn.appendChild(u2);
        });
        var ok2 = document.createElement('button'); ok2.type = 'button'; ok2.className = 'btn'; ok2.style.cssText = 'width:100%;font-size:17px;padding:12px;margin-top:8px'; ok2.textContent = T("Let's play! 🎮", 'يلا نلعب! 🎮');
        ok2.onclick = close; pn.appendChild(ok2); ov.appendChild(pn);
        requestAnimationFrame(function () { pn.style.opacity = 1; pn.style.transform = 'translate(-50%,-50%)'; });
        skip.textContent = T('Close ✕', 'اقفل ✕');
        return;
      }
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
    skip.onclick = function () { if (!pn) { SKIP = true; 'abcdefg'.split('').forEach(function (k) { played[k] = 1; }); t0 -= 99000; flash = 0; shake = 0; say(''); panel(); } else close(); };
    window.DS_cineQA = { t: function () { return (performance.now() - t0) / 1000; }, panel: function () { return !!pn; }, close: close };
  }
  window.DS_cine = DS_cine;
})();
