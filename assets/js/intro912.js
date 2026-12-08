/* DINOSPEAR 9/12 opening film V01 — plays first thing when the app opens on 9 Dec from 01:00 Cairo,
   before anything else shows. Once per visit (session). Skip button. Test any day: ?intro=1
   Story (~15 s): a crowd of people and kids runs away, the virus hunter with them → a kid falls → he looks back, a giant
   virus rises → he stands in front of the kid → the virus grabs him by the neck → one star falls, then
   another, faster and faster, filling his power bar → BOOM → he turns giant and smashes the virus → stars pour down until
   they fill the screen → everything clears and the app is there. All drawn here on a canvas (no downloads). */
(function () {
  'use strict';
  var q = location.search, force = /[?&]intro=1/.test(q);
  // only on 9 Dec, from 01:00 Cairo (not before — the update is already on phones from 8 Dec 21:00, but locked)
  var inUpdate = Date.now() >= Date.parse('2026-12-09T01:00:00+02:00') && Date.now() < Date.parse('2026-12-10T00:00:00+02:00');
  var seen = false; try { seen = sessionStorage.getItem('ds_intro912') === '1'; } catch (e) {}
  if (!force && (!inUpdate || seen)) return;
  if (/[?&]intro=0/.test(q)) return;
  try { sessionStorage.setItem('ds_intro912', '1'); } catch (e) {}
  var reduce = (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (function () { try { return localStorage.getItem('ds_motion') === 'less'; } catch (e) { return false; } })();
  try { if (localStorage.getItem('ds_bday') === 'off' && !force) return; } catch (e) {}
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();

  var box = document.createElement('div');
  box.id = 'dsIntro912';
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#050816;touch-action:none;transition:opacity .9s';
  var cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block';
  var skip = document.createElement('button');
  skip.textContent = EN ? 'Skip ⏭' : 'تخطي ⏭';
  skip.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top) + 12px);' + (EN ? 'right' : 'left') + ':12px;border:0;border-radius:999px;padding:9px 16px;font:800 14px system-ui,Tahoma,sans-serif;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;backdrop-filter:blur(6px)';
  box.appendChild(cv); box.appendChild(skip);
  (document.body || document.documentElement).appendChild(box);
  var htmlOv = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';

  var g = cv.getContext('2d'), W = 0, H = 0, S = 1, DPR = Math.min(2, window.devicePixelRatio || 1);
  function fit() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); S = Math.min(W, H * 0.8) / 420; }
  fit(); addEventListener('resize', fit);

  var done = false, t0 = performance.now(), last = t0, END = reduce ? 2.5 : 15.4;
  function finish() {
    if (done) return; done = true; box.style.opacity = '0';
    setTimeout(function () { box.remove(); document.documentElement.style.overflow = htmlOv; removeEventListener('resize', fit); }, 900);
  }
  skip.onclick = function (e) { e.stopPropagation(); finish(); };

  // ---------- helpers ----------
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var k01 = function (t, a, b) { return cl((t - a) / (b - a), 0, 1); };
  var ease = function (x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  var back = function (x) { var c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  function star(x, y, r, rot, col) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = col || '#ffd84a'; g.shadowColor = '#ffcf33'; g.shadowBlur = r * 0.9; g.fill(); g.restore();
  }

  // the hero: a small fighter with a white coat (virus hunter), a red scarf and a syringe-spear on his back
  function hero(x, y, s, face, run, look, choke, glow) {
    g.save(); g.translate(x, y); g.scale(s * face, s);
    if (glow > 0) { g.save(); g.globalAlpha = glow; var rg = g.createRadialGradient(0, -60, 10, 0, -60, 120); rg.addColorStop(0, 'rgba(255,224,102,.9)'); rg.addColorStop(1, 'rgba(255,224,102,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, -60, 120, 0, 7); g.fill(); g.restore(); }
    var sw = Math.sin(run) * 0.9, kick = choke ? Math.sin(run * 3) * 0.7 : 0;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // legs
    g.strokeStyle = '#1e293b'; g.lineWidth = 10;
    leg(-6, sw + kick); leg(6, -sw - kick);
    function leg(ox, a) { g.beginPath(); g.moveTo(ox, -40); var kx = ox + Math.sin(a) * 16, ky = -22 + Math.abs(Math.cos(a)) * 2; g.lineTo(kx, ky); g.lineTo(kx + Math.sin(a - 0.6) * 14, ky + 20); g.stroke(); }
    // spear on the back
    g.strokeStyle = '#94a3b8'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -30); g.lineTo(10, -96); g.stroke();
    g.fillStyle = '#38bdf8'; g.beginPath(); g.moveTo(10, -96); g.lineTo(4, -84); g.lineTo(16, -86); g.fill();
    // body (coat)
    g.fillStyle = '#f8fafc'; g.beginPath(); g.moveTo(-14, -78); g.quadraticCurveTo(-18, -50, -15, -36); g.lineTo(15, -36); g.quadraticCurveTo(18, -50, 14, -78); g.closePath(); g.fill();
    g.fillStyle = '#0ea5e9'; g.fillRect(-3, -76, 6, 38);
    // arms
    g.strokeStyle = '#f8fafc'; g.lineWidth = 9;
    if (choke) { arm(-10, -2.4 + Math.sin(run * 2) * 0.3); arm(10, -2.1 - Math.sin(run * 2) * 0.3); }
    else { arm(-10, 0.4 - sw * 0.8); arm(10, 0.4 + sw * 0.8); }
    function arm(ox, a) { g.beginPath(); g.moveTo(ox, -72); g.lineTo(ox + Math.sin(a) * 20, -72 + Math.cos(a) * 20); g.lineTo(ox + Math.sin(a) * 30, -72 + Math.cos(a) * 34); g.stroke(); g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(ox + Math.sin(a) * 30, -72 + Math.cos(a) * 34, 5, 0, 7); g.fill(); }
    // scarf
    g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(-12, -80); g.lineTo(12, -80); g.lineTo(10, -74); g.lineTo(-12, -74); g.fill();
    g.beginPath(); g.moveTo(-10, -78); g.quadraticCurveTo(-30, -82 + Math.sin(run * 1.3) * 6, -40, -70 + Math.sin(run * 1.3) * 8); g.lineTo(-34, -66); g.quadraticCurveTo(-24, -74, -10, -74); g.fill();
    // head (turns back when he looks)
    g.save(); g.translate(0, -94); if (look) g.scale(-1, 1);
    g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
    g.fillStyle = '#111827'; g.beginPath(); g.arc(0, -4, 14.5, Math.PI * 1.05, Math.PI * 2.05); g.fill();
    g.fillStyle = '#111827'; g.beginPath(); g.arc(6, 1, choke ? 2.6 : 2, 0, 7); g.fill();
    if (choke) { g.strokeStyle = '#7f1d1d'; g.lineWidth = 2; g.beginPath(); g.arc(7, 8, 3, 0, Math.PI); g.stroke(); }
    else { g.strokeStyle = '#7c2d12'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 7); g.lineTo(9, 7); g.stroke(); }
    g.restore();
    g.restore();
  }

  // the giant virus: green spiky ball, angry eyes, mouth, two arms
  function virus(x, y, r, t, grab, hurt) {
    g.save(); g.translate(x, y);
    var wob = Math.sin(t * 3) * 0.04;
    // spikes
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2 + t * 0.4, l = r * (1.22 + Math.sin(t * 4 + i) * 0.04);
      g.strokeStyle = '#3f6212'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke();
      g.fillStyle = '#ef4444'; g.beginPath(); g.arc(Math.cos(a) * l, Math.sin(a) * l, r * 0.07, 0, 7); g.fill();
    }
    var gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    gr.addColorStop(0, hurt ? '#fecaca' : '#bef264'); gr.addColorStop(0.6, hurt ? '#dc2626' : '#65a30d'); gr.addColorStop(1, hurt ? '#7f1d1d' : '#365314');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r * (1 + wob), r * (1 - wob), 0, 0, 7); g.fill();
    // spots
    g.fillStyle = 'rgba(54,83,20,.45)'; [[0.4, 0.35, 0.12], [-0.45, 0.4, 0.09], [0.15, -0.55, 0.08], [-0.6, -0.1, 0.07]].forEach(function (p) { g.beginPath(); g.arc(p[0] * r, p[1] * r, p[2] * r, 0, 7); g.fill(); });
    // angry eyes
    [-1, 1].forEach(function (sd) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sd * r * 0.33, -r * 0.15, r * 0.17, r * 0.14, 0, 0, 7); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.arc(sd * r * 0.3 - r * 0.04, -r * 0.12, r * 0.07, 0, 7); g.fill();
      g.strokeStyle = '#1a2e05'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(sd * r * 0.12, -r * 0.3); g.lineTo(sd * r * 0.52, -r * 0.4 + 0); g.stroke();
    });
    // mouth with teeth
    g.fillStyle = '#1a0505'; g.beginPath(); g.ellipse(0, r * 0.35, r * 0.38, r * (0.14 + Math.abs(Math.sin(t * 5)) * 0.06), 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; for (var k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * r * 0.1 - r * 0.04, r * 0.24); g.lineTo(k * r * 0.1 + r * 0.04, r * 0.24); g.lineTo(k * r * 0.1, r * 0.33); g.fill(); }
    g.restore();
  }
  function arms(vx, vy, r, hx, hy, k) {   // two thick green arms from the virus to the hero's neck
    g.save(); g.strokeStyle = '#4d7c0f'; g.lineCap = 'round'; g.lineWidth = r * 0.16;
    [-1, 1].forEach(function (sd) {
      var sx = vx - r * 0.8, sy = vy + sd * r * 0.25, ex = sx + (hx - sx) * k, ey = sy + (hy + sd * 6 - sy) * k;
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + ex) / 2, Math.min(sy, ey) - r * 0.4, ex, ey); g.stroke();
      g.fillStyle = '#65a30d'; g.beginPath(); g.arc(ex, ey, r * 0.12, 0, 7); g.fill();
    });
    g.restore();
  }

  // background: night city skyline + road that scrolls while he runs
  var B = []; for (var i = 0; i < 40; i++) B.push({ x: i * 60, w: 40 + Math.random() * 30, h: 60 + Math.random() * 160, win: Math.random() });
  var dust = []; for (i = 0; i < 70; i++) dust.push({ x: Math.random(), y: Math.random(), s: Math.random() });
  function bg(t, scroll, red) {
    var sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#0b1240'); sk.addColorStop(0.6, red > 0 ? 'rgb(' + (60 + red * 120 | 0) + ',20,40)' : '#3b1d5a'); sk.addColorStop(1, '#0a0f1f');
    g.fillStyle = sk; g.fillRect(0, 0, W, H);
    dust.forEach(function (p) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.7 * Math.abs(Math.sin(t * 2 + p.s * 9))) * 0.6 + ')'; g.fillRect(p.x * W, p.y * H * 0.55, 1.5, 1.5); });
    var gy = H * 0.74;
    g.fillStyle = '#0f172a';
    B.forEach(function (b) { var x = ((b.x + scroll * 0.35) % 2400 + 2400) % 2400 - 100; if (x > W + 60) return; g.fillRect(x, gy - b.h * S * 0.9, b.w * S, b.h * S * 0.9); g.fillStyle = 'rgba(253,230,138,.55)'; for (var r = 0; r < 6; r++) if ((r * 7 + b.x) % 3 < b.win * 3) g.fillRect(x + 6 * S, gy - b.h * S * 0.9 + 10 * S + r * 22 * S, 6 * S, 8 * S); g.fillStyle = '#0f172a'; });
    g.fillStyle = '#1e293b'; g.fillRect(0, gy, W, H - gy);
    g.fillStyle = '#facc15'; for (var k = 0; k < 14; k++) { var x = ((k * 120 + scroll) % 1680 + 1680) % 1680 - 120; g.fillRect(x, gy + (H - gy) * 0.45, 60, 6); }
    return gy;
  }

  // the crowd running away (adults and kids) and the kid who falls
  var SH = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#0ea5e9', '#ec4899', '#14b8a6', '#f43f5e'];
  var crowd = []; for (i = 0; i < 22; i++) crowd.push({ x0: 0.5 + Math.random() * 0.9, v: 0.32 + Math.random() * 0.22, kid: Math.random() < 0.35, c: SH[i % SH.length], ph: Math.random() * 6, hair: Math.random() < 0.5 ? '#111827' : '#7c2d12' });
  function person(x, y, s, col, run, kid, hair, fallen, cheer) {
    g.save(); g.translate(x, y); g.scale(-s, s);   // they run to the left
    if (fallen) { g.rotate(-0.9 * fallen); }
    var sw = Math.sin(run) * 0.9, h = kid ? 0.62 : 1;
    g.scale(h, h); g.lineCap = 'round'; g.strokeStyle = '#1f2937'; g.lineWidth = 8;
    [[-5, sw], [5, -sw]].forEach(function (L) { g.beginPath(); g.moveTo(L[0], -40); g.lineTo(L[0] + Math.sin(L[1]) * 16, -20); g.lineTo(L[0] + Math.sin(L[1] - 0.6) * 14 + Math.sin(L[1]) * 16, 0); g.stroke(); });
    g.fillStyle = col; g.beginPath(); g.roundRect(-12, -78, 24, 42, 8); g.fill();
    g.strokeStyle = col; g.lineWidth = 7;
    if (cheer) { g.beginPath(); g.moveTo(-9, -72); g.lineTo(-18, -104); g.moveTo(9, -72); g.lineTo(18, -104); g.stroke(); }
    else [[-9, -sw], [9, sw]].forEach(function (A) { g.beginPath(); g.moveTo(A[0], -72); g.lineTo(A[0] + Math.sin(A[1]) * 22, -72 + Math.cos(A[1]) * 26); g.stroke(); });
    g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(0, -92, 13, 0, 7); g.fill();
    g.fillStyle = hair; g.beginPath(); g.arc(0, -96, 13.5, Math.PI, 0); g.fill();
    g.restore();
  }

  // falling stars (hit the hero, fill his bar) and the final star rain
  var hits = [], nextStar = 7.0, gap = 0.75, power = 0, rain = [], parts = [], flash = 0;
  function frame(now) {
    if (done) return;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = (now - t0) / 1000;
    if (reduce) { g.fillStyle = '#050816'; g.fillRect(0, 0, W, H); star(W / 2, H / 2, 60 * S, t, '#ffd84a'); g.fillStyle = '#fff'; g.font = '900 ' + (44 * S | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText('9/12', W / 2, H / 2 + 120 * S); if (t > END) finish(); requestAnimationFrame(frame); return; }

    // ---- where things are ----
    var running = t < 2.2, scroll = running ? t * 420 : 2.2 * 420 + (t < 3 ? (1 - Math.pow(1 - k01(t, 2.2, 3), 2)) * 160 : 160);
    var red = t > 5 && t < 10.6 ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
    var gy = bg(t, scroll, red);
    var shakeA = (t > 3.2 && t < 5 ? 6 : 0) + (t > 10.5 && t < 11.2 ? 16 : 0) + (t > 12 && t < 12.5 ? 22 : 0);
    g.save(); if (shakeA) g.translate((Math.random() - 0.5) * shakeA, (Math.random() - 0.5) * shakeA);

    var vr = 130 * S, vx = W * 0.74, vy;
    var rise = ease(k01(t, 3.1, 4.8));
    vy = gy + vr * 1.3 - rise * vr * 2.4;
    var vScale = 0.3 + rise * 0.7, dead = t > 12.2;
    var grabK = ease(k01(t, 4.9, 5.7));
    var hs = 1.4 * S, hx = W * 0.36 + ease(k01(t, 3.0, 3.6)) * W * 0.08, hy = gy;   // steps in front of the kid
    var giant = ease(k01(t, 11, 11.9));
    if (t > 5.5 && t < 10.6) { var lift = ease(k01(t, 5.5, 6.4)); hx = W * 0.44 + lift * (W * 0.12); hy = gy - lift * vr * 0.6 + Math.sin(t * 20) * 2; }
    else if (t >= 10.6 && t < 11) { var fall = k01(t, 10.6, 11); hx = W * 0.54 - fall * W * 0.12; hy = gy - vr * 0.6 * (1 - fall * fall); }
    else if (t >= 11) { hx = W * 0.34; hy = gy; }
    var hsNow = hs * (1 + giant * Math.min(2.3, (H * 0.55) / (120 * hs) - 1));
    if (t > 11.9 && t < 12.3) hx += (W * 0.12) * ease(k01(t, 11.9, 12.2));   // the punch

    // ---- virus ----
    if (t > 3.1 && !dead) {
      var hurt = t > 12 ? 1 : 0, vxx = vx + (t > 12 ? (t - 12) * 300 : 0);
      if (grabK > 0 && t < 10.6) arms(vxx, vy, vr * vScale, hx + 8 * hs, hy - 80 * hs, grabK);
      virus(vxx, vy, vr * vScale, t, grabK, hurt);
    }
    if (t > 12.2 && !parts.done) { parts.done = 1; for (var i = 0; i < 90; i++) { var a = Math.random() * 6.3, sp = 200 + Math.random() * 600; parts.push({ x: vx + 40, y: vy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, r: 4 + Math.random() * 12, life: 1.4 }); } flash = 1; }
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt; g.globalAlpha = cl(p.life, 0, 1); g.fillStyle = p.r > 9 ? '#65a30d' : '#bef264'; g.beginPath(); g.arc(p.x, p.y, p.r * S, 0, 7); g.fill(); g.globalAlpha = 1; });

    // ---- the crowd: runs off to the left; one kid falls at 2 s and stays behind the hero ----
    crowd.forEach(function (p) { var x = p.x0 * W - (t + 0.6) * p.v * W; if (x < -60 || t > 9) return; person(x, gy, (p.kid ? 1.25 : 1.3) * S, p.c, t * 14 + p.ph, p.kid, p.hair, 0, 0); });
    var kx = t < 2 ? W * (0.62 - t * 0.19) : W * 0.24, kFall = t < 2 ? 0 : t < 2.3 ? (t - 2) / 0.3 : t < 11 ? 1 : Math.max(0, 1 - (t - 11) * 3);
    person(kx, gy, 1.25 * S, '#facc15', t < 2 ? t * 14 : 0, true, '#7c2d12', kFall, t > 11.6);
    if (t > 2.3 && t < 10.6) { g.font = (22 * S | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText(t < 5 ? '😢' : '😱', kx - 4 * S, gy - 70 * S); }
    if (t > 11.6 && t < 12.6) { g.font = (26 * S | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText('🥳', kx, gy - 95 * S); }

    // ---- hero ----
    var face = t < 3.4 ? -1 : 1, look = t > 2.4 && t < 3.4;   // runs to the left, looks back over his shoulder, then turns to face the virus
    hero(hx, hy, hsNow, face, t * (running ? 14 : t > 5.5 && t < 10.6 ? 6 : 0.5), look, t > 5.5 && t < 10.6, giant > 0 ? 0.6 + giant * 0.4 : (power > 0 ? power * 0.5 : 0));
    if (t > 2.3 && t < 3.1) { g.fillStyle = '#fde047'; g.font = '900 ' + (40 * S | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText('!', hx, hy - 150 * hs); }

    // ---- stars falling on him, faster and faster, filling the bar ----
    if (t >= nextStar && t < 10.5) { hits.push({ x: hx + (Math.random() - 0.5) * 60 * S, y: -40, tx: hx, ty: hy - 70 * hs, v: 900 + Math.random() * 300, r: (18 + Math.random() * 10) * S, rot: Math.random() * 6 }); nextStar = t + gap; gap = Math.max(0.045, gap * 0.8); }
    for (i = hits.length - 1; i >= 0; i--) {
      var s = hits[i], dx = s.tx - s.x, dy = s.ty - s.y, L = Math.hypot(dx, dy);
      if (L < 20) { hits.splice(i, 1); power = Math.min(1, power + 0.05); flash = Math.max(flash, 0.15); continue; }
      s.x += dx / L * s.v * dt; s.y += dy / L * s.v * dt; s.rot += dt * 6; star(s.x, s.y, s.r, s.rot);
    }
    if (t > 10.3) power = 1;
    g.restore();

    // ---- power bar (the شوط) ----
    if (t > 6.6 && t < 11.2) {
      var bw = Math.min(W * 0.7, 420), bx = (W - bw) / 2, by = H * 0.1;
      g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(bx - 4, by - 4, bw + 8, 26, 14); g.fill();
      var gr = g.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#facc15'); gr.addColorStop(1, '#f97316');
      g.fillStyle = gr; g.beginPath(); g.roundRect(bx, by, Math.max(18, bw * power), 18, 10); g.fill();
      g.fillStyle = '#fff'; g.font = '900 ' + (14 * Math.max(1, S) | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText('⭐ ' + Math.round(power * 100) + '%', W / 2, by + 44);
    }
    // ---- the boom ----
    if (t > 10.5 && t < 10.6 && !frame.boom) { frame.boom = 1; flash = 1; }
    if (t > 10.5 && t < 11.6) { var rk = k01(t, 10.5, 11.6); g.strokeStyle = 'rgba(255,240,180,' + (1 - rk) + ')'; g.lineWidth = 18 * (1 - rk) + 2; g.beginPath(); g.arc(W * 0.5, gy - vr * 0.6, rk * Math.max(W, H), 0, 7); g.stroke(); }

    // ---- star rain until the screen is full ----
    if (t > 12.6) { var want = Math.min(900, (t - 12.6) * (t - 12.6) * 260); while (rain.length < want) rain.push({ x: Math.random() * W, y: -40 - Math.random() * H * 0.3, v: 500 + Math.random() * 700, r: (8 + Math.random() * 26) * S, rot: Math.random() * 6, stop: H * (0.15 + Math.random() * 0.95) }); }
    rain.forEach(function (s) { if (s.y < s.stop) s.y += s.v * dt; s.rot += dt * 2; star(s.x, s.y, s.r, s.rot); });
    if (t > 13.4) { g.fillStyle = 'rgba(255,216,74,' + ease(k01(t, 13.4, 14.4)) * 0.95 + ')'; g.fillRect(0, 0, W, H); }
    if (t > 13.8) { g.fillStyle = '#3a2a00'; g.font = '900 ' + (72 * S | 0) + 'px system-ui'; g.textAlign = 'center'; g.globalAlpha = ease(k01(t, 13.8, 14.3)); g.fillText('9/12', W / 2, H / 2); g.font = '800 ' + (22 * S | 0) + 'px system-ui'; g.fillText(EN ? 'DINOSPEAR' : 'دينوسبير', W / 2, H / 2 + 44 * S); g.globalAlpha = 1; }

    if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + flash + ')'; g.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.2); }
    if (t > END - 0.9) finish();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // safety: never block the app more than 20 s even if frames stall
  setTimeout(finish, 20000);
})();
