/* DINOSPEAR 9/12 "behind the scenes" V03 (plays the game → a glitch → fixes it on the other screen → plays again, for ever)
   was V02 — a looping little film of a dinosaur at its desk at night building the update:
   typing real lines of this update's code, a croissant baking on a hot plate beside it, the 3D city spinning on the second screen. Drawn on a canvas
   (no downloads). Draws only while on screen. Put <canvas data-coder912></canvas> anywhere. */
(function () {
  var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // real lines from this update (the boss queue, the heist, the city map, the opening film)
  var CODE = [
    "// 9/12: the giant virus boss",
    "const boss = DSBoss.live();",
    "if (boss && DSBoss.open(boss)) start(boss);",
    "function finish() {",
    "  if (done) return; done = true;",
    "  box.style.opacity = '0';",
    "}",
    "rpc('heist_finish', { p_id: H.id })",
    "  .then(loot => note('💰 ' + fmt(loot)));",
    "CityWorld.setCities(S.cities);",
    "for (const w of walkers) w.t += w.v * dt;",
    "power = Math.min(1, power + 0.05);",
    "if (t > 10.5) boom(); // ⭐⭐⭐",
    "await sb.rpc('boss_medal', { p_boss });",
    "renderer.toneMapping = ACESFilmic;",
    "launch('2026-12-09T00:00+02:00');"
  ];
  var KW = /^(const|let|var|function|if|for|of|return|await|new|true|false)$/;
  function tokens(line) {   // tiny highlighter: keywords, strings, comments, numbers, the rest
    if (/^\s*\/\//.test(line)) return [[line, '#64748b']];
    var out = [], re = /('[^']*'|"[^"]*"|\/\/.*$|\b\d+(\.\d+)?\b|\b[A-Za-z_$][\w$]*\b|\s+|.)/g, m;
    while ((m = re.exec(line))) { var w = m[0]; out.push([w, w[0] === "'" || w[0] === '"' ? '#86efac' : w.slice(0, 2) === '//' ? '#64748b' : /^\d/.test(w) ? '#fdba74' : KW.test(w) ? '#c084fc' : /^[A-Z]/.test(w) ? '#7dd3fc' : /^[\w$]+$/.test(w) ? '#e2e8f0' : '#f472b6']); }
    return out;
  }
  var CYC = 18;   // one loop: 0–7 play · 7–9 glitch · 9–16 fix · 16–18 fixed, back to the game
  function start(cv) {
    var g = cv.getContext('2d'), W, H, D = Math.min(2, devicePixelRatio || 1), t0 = performance.now(), vis = true, raf = 0;
    function fit() { W = cv.clientWidth || 320; H = cv.clientHeight || 200; cv.width = W * D; cv.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); g.direction = 'ltr'; }
    fit(); addEventListener('resize', fit);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(draw); }).observe(cv);
    function rr(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
    function screen(x, y, w, h, t, kind) {
      rr(x - 4, y - 4, w + 8, h + 8, 8, '#111827'); rr(x, y, w, h, 5, '#0b1020');
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      if (kind === 'code') {
        var lh = h / 9, typed = (t * 16) | 0, per = 34, scroll = Math.max(0, Math.floor(typed / per) - 7);
        g.font = '600 ' + Math.max(7, lh * 0.6) + 'px ui-monospace,Consolas,monospace'; g.textBaseline = 'top';
        for (var i = scroll; i < scroll + 9; i++) {
          var cx = x + 6, cy = y + 6 + (i - scroll) * lh, chars = typed - i * per; if (chars <= 0) break;
          g.fillStyle = '#475569'; g.fillText(String(i % CODE.length + 1).padStart(2, ' '), cx, cy); cx += g.measureText('00 ').width;
          var tk = tokens(CODE[i % CODE.length]);
          for (var k = 0; k < tk.length && chars > 0; k++) { var part = tk[k][0].slice(0, chars); chars -= tk[k][0].length; g.fillStyle = tk[k][1]; g.fillText(part, cx, cy); cx += g.measureText(part).width; }
          if (chars <= 0 && Math.sin(t * 8) > 0) { g.fillStyle = '#f8fafc'; g.fillRect(cx + 1, cy, 2, lh * 0.7); }
        }
      } else if (kind === 'idle') {   // the code screen while it plays: the saved file, a blinking cursor
        g.font = '700 ' + (h * 0.1) + 'px ui-monospace,Consolas,monospace'; g.textBaseline = 'top'; g.fillStyle = '#22c55e'; g.fillText('✓ saved · 0 errors', x + 8, y + 8);
        g.fillStyle = '#475569'; for (var q = 0; q < 6; q++) g.fillRect(x + 8, y + h * (0.28 + q * 0.1), w * (0.3 + ((q * 37) % 50) / 100), h * 0.035);
        if (Math.sin(t * 5) > 0) { g.fillStyle = '#f8fafc'; g.fillRect(x + 8, y + h * 0.9, 6, 2); }
      } else {   // the game it is testing: a little runner. kind: 'play' | 'glitch' | 'wait'
        var gy = y + h * 0.78, bad = kind === 'glitch', tt = kind === 'play' ? t : 3.3;
        g.fillStyle = '#1e3a8a'; g.fillRect(x, y, w, h); g.fillStyle = '#fde68a'; g.beginPath(); g.arc(x + w * 0.82, y + h * 0.22, h * 0.08, 0, 7); g.fill();
        g.fillStyle = '#4d7c0f'; g.fillRect(x, gy, w, h);
        for (var b = 0; b < 4; b++) { var ox = x + w - ((tt * w * 0.5 + b * w * 0.37) % (w * 1.3)); g.fillStyle = '#b91c1c'; g.fillRect(ox, gy - h * 0.12, w * 0.04, h * 0.12); }
        var jp = Math.max(0, Math.sin(tt * 4.2)) * h * 0.26;
        g.font = (h * 0.2) + 'px system-ui'; g.textBaseline = 'alphabetic'; g.save(); g.translate(x + w * 0.24, gy - jp); g.scale(-1, 1); g.textAlign = 'center'; g.fillText('🦖', 0, 0); g.restore();
        g.fillStyle = '#fff'; g.font = '800 ' + (h * 0.1) + 'px system-ui'; g.textBaseline = 'top'; g.fillText('⭐ ' + ((t * 7) | 0), x + 6, y + 5);
        if (bad) {   // the glitch: torn strips, a red flash, ERROR
          for (var z = 0; z < 7; z++) { var zy = y + ((z * 53 + ((t * 20) | 0) * 31) % 100) / 100 * h; g.fillStyle = ['rgba(255,0,80,.55)', 'rgba(0,255,220,.5)', 'rgba(255,255,255,.4)'][z % 3]; g.fillRect(x + ((z * 29) % 40) / 100 * w, zy, w * 0.6, h * 0.04); }
          g.fillStyle = 'rgba(127,29,29,' + (0.45 + 0.25 * Math.sin(t * 25)) + ')'; g.fillRect(x, y, w, h);
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 ' + (h * 0.2) + 'px ui-monospace,Consolas,monospace'; g.fillText('ERROR', x + w / 2, y + h * 0.34); g.font = '700 ' + (h * 0.09) + 'px ui-monospace,Consolas,monospace'; g.fillText('glitch · line ' + (40 + (((t / CYC) | 0) * 17) % 300), x + w / 2, y + h * 0.58); g.textAlign = 'start';
        } else if (kind === 'wait') { g.fillStyle = 'rgba(2,6,23,.72)'; g.fillRect(x, y, w, h); g.fillStyle = '#fde68a'; g.textAlign = 'center'; g.font = '800 ' + (h * 0.12) + 'px system-ui'; g.fillText('🔧 ' + '.'.repeat(1 + ((t * 3) | 0) % 3), x + w / 2, y + h * 0.42); g.textAlign = 'start'; }
        g.textBaseline = 'alphabetic';
      }
      g.restore();
      // screen glow on the desk
      var gl = g.createRadialGradient(x + w / 2, y + h, 4, x + w / 2, y + h, w * 0.8); gl.addColorStop(0, 'rgba(129,140,248,.18)'); gl.addColorStop(1, 'rgba(129,140,248,0)'); g.fillStyle = gl; g.fillRect(x - w * 0.4, y, w * 1.8, h * 1.6);
    }
    function draw(now) {
      raf = 0; if (!vis || !cv.isConnected) return;
      var t = (now - t0) / 1000; if (reduce) t = 6;
      // room
      var bgc = g.createLinearGradient(0, 0, 0, H); bgc.addColorStop(0, '#1e1b4b'); bgc.addColorStop(1, '#0f172a'); g.fillStyle = bgc; g.fillRect(0, 0, W, H);
      // window with the night and the moon
      rr(W * 0.04, H * 0.08, W * 0.2, H * 0.34, 6, '#0b1240'); g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(W * 0.1, H * 0.17, H * 0.04, 0, 7); g.fill();
      for (var s = 0; s < 6; s++) { g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * Math.abs(Math.sin(t + s))) + ')'; g.fillRect(W * (0.06 + s * 0.03), H * (0.12 + (s * 37 % 20) / 100), 1.5, 1.5); }
      g.strokeStyle = '#334155'; g.lineWidth = 3; g.strokeRect(W * 0.04, H * 0.08, W * 0.2, H * 0.34); g.beginPath(); g.moveTo(W * 0.14, H * 0.08); g.lineTo(W * 0.14, H * 0.42); g.stroke();
      // desk
      var dy = H * 0.72; rr(0, dy, W, H * 0.06, 0, '#7c4a2d'); g.fillStyle = '#5b3420'; g.fillRect(0, dy + H * 0.06, W, H);
      // two screens
      var sw = W * 0.34, sh = H * 0.36;
      var ct = reduce ? 3 : t % CYC, ph = ct < 7 ? 'play' : ct < 9 ? 'glitch' : ct < 16 ? 'fix' : 'done';
      var at = ph === 'fix' || ph === 'done' ? Math.min(1, (ct - 9) / 0.8) : ct < 0.8 ? 1 - ct / 0.8 : 0; at = at * at * (3 - 2 * at);   // 0 = at the game, 1 = at the code
      screen(W * 0.3, dy - sh - H * 0.1, sw, sh, ph === 'fix' ? ct - 9 : ph === 'done' ? 7 : t, ph === 'fix' || ph === 'done' ? 'code' : 'idle');
      if (ph === 'done') { g.fillStyle = '#22c55e'; g.font = '900 ' + (sh * 0.16) + 'px system-ui'; g.textAlign = 'center'; g.fillText('✅ FIXED', W * 0.3 + sw / 2, dy - H * 0.1 - sh * 0.1); g.textAlign = 'start'; }
      screen(W * 0.66, dy - sh * 0.85 - H * 0.1, sw * 0.8, sh * 0.85, t, ph === 'play' ? 'play' : ph === 'glitch' ? 'glitch' : 'wait');
      g.fillStyle = '#111827'; g.fillRect(W * 0.3 + sw / 2 - 4, dy - H * 0.1, 8, H * 0.1); g.fillRect(W * 0.66 + sw * 0.4 - 4, dy - H * 0.1, 8, H * 0.1);
      // the coder: a green dinosaur seen from behind, tail on the floor, spikes on its back, little arms typing
      var px = W * (0.79 - 0.32 * at), py = H * 0.99, bob = Math.sin(t * 2) * 1.5 + (ph === 'glitch' ? Math.sin(t * 40) * 2 : 0);
      g.fillStyle = '#16a34a'; g.beginPath(); g.moveTo(px + W * 0.05, py - H * 0.06); g.quadraticCurveTo(px + W * 0.2, py - H * 0.02 + Math.sin(t * 1.5) * 4, px + W * 0.26, py - H * 0.12 + Math.sin(t * 1.5) * 6); g.quadraticCurveTo(px + W * 0.17, py - H * 0.06, px + W * 0.04, py - H * 0.14); g.fill();   // tail
      g.fillStyle = '#22c55e'; g.beginPath(); g.ellipse(px, py - H * 0.2, W * 0.085, H * 0.21, 0, 0, 7); g.fill();                                     // body
      g.fillStyle = '#22c55e'; g.beginPath(); g.ellipse(px, py - H * 0.44 + bob, W * 0.06, H * 0.1, 0, 0, 7); g.fill();                                // head
      g.fillStyle = '#facc15'; for (var sp = 0; sp < 6; sp++) { var sy = py - H * (0.5 - sp * 0.07) + (sp < 2 ? bob : 0); g.beginPath(); g.moveTo(px - W * 0.014, sy); g.lineTo(px, sy - H * 0.05); g.lineTo(px + W * 0.014, sy); g.fill(); }   // spikes
      g.fillStyle = '#15803d'; [[-0.03, -0.36], [0.025, -0.3], [-0.02, -0.2], [0.03, -0.14]].forEach(function (d) { g.beginPath(); g.arc(px + W * d[0], py + H * d[1], H * 0.014, 0, 7); g.fill(); });
      g.fillStyle = '#e5e7eb'; g.beginPath(); g.arc(px - W * 0.058, py - H * 0.45 + bob, H * 0.022, 0, 7); g.arc(px + W * 0.058, py - H * 0.45 + bob, H * 0.022, 0, 7); g.fill();   // headphones
      g.strokeStyle = '#e5e7eb'; g.lineWidth = 3; g.beginPath(); g.ellipse(px, py - H * 0.47 + bob, W * 0.058, H * 0.08, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      if (ph === 'glitch') { g.font = '900 ' + (H * 0.13) + 'px system-ui'; g.fillStyle = '#f87171'; g.textAlign = 'center'; g.fillText('!?', px, py - H * 0.6); g.textAlign = 'start'; }
      rr(W * 0.35, dy - H * 0.03, W * 0.24, H * 0.03, 3, '#1f2937'); rr(W * 0.74, dy - H * 0.035, W * 0.1, H * 0.035, 6, '#4338ca');   // keyboard + gamepad
      if (0)                                                                                  // keyboard
      for (var h = -1; h <= 1; h += 2) { var tap = Math.max(0, Math.sin(t * (ph === 'fix' ? 18 : ph === 'play' ? 7 : 0) + h * 1.7)) * 3; g.fillStyle = '#22c55e'; g.beginPath(); g.ellipse(px + h * W * 0.045, dy - H * 0.035 - tap, W * 0.018, H * 0.016, 0, 0, 7); g.fill(); }
      // a croissant baking on a hot plate: the dough slowly turns golden, then a fresh one starts
      var mx = W * 0.19, my = dy, bake = (t % 12) / 12;
      rr(mx - W * 0.075, my - H * 0.025, W * 0.15, H * 0.025, 5, '#334155'); g.fillStyle = 'rgba(248,113,113,' + (0.4 + 0.3 * Math.sin(t * 4)) + ')'; g.fillRect(mx - W * 0.06, my - H * 0.006, W * 0.12, 2);   // hot plate
      g.fillStyle = '#f8fafc'; g.beginPath(); g.ellipse(mx, my - H * 0.03, W * 0.065, H * 0.014, 0, 0, 7); g.fill();                                     // plate
      var c1 = [Math.round(253 - bake * 40), Math.round(230 - bake * 95), Math.round(170 - bake * 140)];
      g.fillStyle = 'rgb(' + c1 + ')'; g.strokeStyle = 'rgba(120,53,15,' + (0.3 + bake * 0.5) + ')'; g.lineWidth = 1.5;
      for (var cr = -2; cr <= 2; cr++) { g.beginPath(); g.ellipse(mx + cr * W * 0.011, my - H * 0.05 - (2 - Math.abs(cr)) * H * 0.008, W * (0.014 + (2 - Math.abs(cr)) * 0.004), H * (0.016 + (2 - Math.abs(cr)) * 0.005), cr * 0.35, 0, 7); g.fill(); g.stroke(); }
      if (bake > 0.3) { g.strokeStyle = 'rgba(255,255,255,' + (0.15 + bake * 0.3) + ')'; g.lineWidth = 2; for (var k2 = 0; k2 < 2; k2++) { g.beginPath(); for (var j2 = 0; j2 < 10; j2++) { var sy2 = my - H * 0.08 - j2 * 3, sx2 = mx - 4 + k2 * 8 + Math.sin(t * 3 + j2 * 0.6 + k2) * 3; j2 ? g.lineTo(sx2, sy2) : g.moveTo(sx2, sy2); } g.stroke(); } }
      if (bake > 0.85) { g.font = (H * 0.06) + 'px system-ui'; g.fillText('✨', mx + W * 0.04, my - H * 0.09); }
      // a little dino figure on the desk
      g.font = (H * 0.09) + 'px system-ui'; g.fillText('🥐', W * 0.9, dy - 2);
      if (!reduce) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
  }
  function go() { document.querySelectorAll('canvas[data-coder912]').forEach(function (c) { if (!c.dsOn) { c.dsOn = 1; start(c); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
