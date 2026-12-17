/* ليالي قنديل · art V01 — every puppet and room is drawn in code (no images), so the game is small and plays offline.
   QA.puppet(ctx, id, x, y, s, o): x,y = feet point, s = scale (1 ≈ 300px tall), o = {glow, t, face, dark, alpha, noStrings} */
(function () {
  'use strict';
  var A = window.QA = {};
  var TAU = Math.PI * 2;

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  A.rr = rr;
  function ell(c, x, y, rx, ry, fill, stroke, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
  function poly(c, pts, fill, stroke, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
  function line(c, a, b, d, e, col, lw) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.strokeStyle = col; c.lineWidth = lw || 2; c.stroke(); }

  /* hollow eye sockets with a glowing pupil — the series' signature look */
  function eyes(c, x, y, gap, r, col, o) {
    var glow = o.glow == null ? 1 : o.glow, jit = o.t ? Math.sin(o.t * 7) * r * .12 : 0;
    for (var i = -1; i <= 1; i += 2) {
      ell(c, x + i * gap, y, r, r * 1.15, '#050306');
      if (glow > 0) {
        c.save(); c.shadowColor = col; c.shadowBlur = 18 * glow; ell(c, x + i * gap + jit, y + r * .1, r * .32, r * .32, col); c.restore();
      }
    }
  }
  function strings(c, pts, top, o) {
    if (o.noStrings) return;
    c.save(); c.globalAlpha *= .55; c.strokeStyle = '#d9d2c0'; c.lineWidth = 1.2;
    for (var i = 0; i < pts.length; i += 2) { c.beginPath(); c.moveTo(pts[i], pts[i + 1]); c.lineTo(pts[i] + (i - pts.length / 2) * 2, top); c.stroke(); }
    c.restore();
    /* the wooden control cross the strings hang from */
    { c.fillStyle = '#4a2f1b'; c.fillRect(pts[0] - 10, top - 6, (pts[pts.length - 2] - pts[0]) + 20, 8); }
  }
  function cracks(c, x, y, s, col) {
    c.save(); c.strokeStyle = col || 'rgba(40,20,20,.7)'; c.lineWidth = 1.5 * s;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10 * s, y + 14 * s); c.lineTo(x + 4 * s, y + 26 * s); c.lineTo(x + 14 * s, y + 38 * s);
    c.moveTo(x + 10 * s, y + 14 * s); c.lineTo(x + 22 * s, y + 18 * s); c.stroke(); c.restore();
  }

  var LOOK = {
    zahra: function (c, o, gold, glass) {
      var face = glass ? 'rgba(170,220,255,.55)' : '#efe6dc', dress = glass ? 'rgba(120,190,255,.5)' : '#d9708f';
      strings(c, [-60, -180, 0, -270, 60, -180], -330, o);
      line(c, -18, -40, -14, 0, '#c9b8a6', 6); line(c, 18, -40, 14, 0, '#c9b8a6', 6);
      poly(c, [-80, -40, 80, -40, 30, -120, -30, -120], dress, '#5a2333', 3);
      for (var i = -3; i <= 3; i++) line(c, i * 22, -42, i * 9, -118, 'rgba(255,255,255,.18)', 2);
      rr(c, -22, -190, 44, 75, 14); c.fillStyle = dress; c.fill();
      line(c, -22, -180, -60, -180, '#c9b8a6', 6); line(c, 22, -180, 60, -180, '#c9b8a6', 6);
      ell(c, 0, -240, 40, 50, face, glass ? '#bfe6ff' : '#9c8b7c', 3);
      ell(c, 0, -292, 22, 16, glass ? 'rgba(150,200,255,.6)' : '#3b2418');
      ell(c, -22, -222, 9, 6, 'rgba(220,90,110,.5)'); ell(c, 22, -222, 9, 6, 'rgba(220,90,110,.5)');
      eyes(c, 0, -248, 16, 10, glass ? '#9fe8ff' : '#ff4f6d', o);
      c.beginPath(); c.arc(0, -212, 10, .2, Math.PI - .2); c.strokeStyle = '#3a1a1a'; c.lineWidth = 3; c.stroke();
      cracks(c, 6, -288, 1, gold ? '#e8b923' : null);
      if (gold) { cracks(c, -30, -260, .8, '#e8b923'); cracks(c, -10, -180, .9, '#e8b923'); }
    },
    bahloul: function (c, o, stilts, charred) {
      var skin = charred ? '#2a201c' : '#e6c9a8', cloth = charred ? '#3a2a24' : '#d18a2b', drum = charred ? '#4a2a1c' : '#b5452a', ey = charred ? '#ff7a1a' : '#ffd23f';
      var lift = stilts ? 90 : 0;
      c.save(); c.translate(0, -lift);
      strings(c, [-70, -150, 0, -270, 70, -150], -330 + lift, o);
      if (stilts) { line(c, -20, -10, -26, lift, '#6b4a2b', 9); line(c, 20, -10, 26, lift, '#6b4a2b', 9); }
      else { line(c, -20, -40, -24, 0, cloth, 12); line(c, 20, -40, 24, 0, cloth, 12); }
      ell(c, 0, -100, 62, 62, drum, '#2a120a', 4);
      ell(c, 0, -100, 46, 46, charred ? '#5a3a2a' : '#f1dfc0', '#6b3a1a', 3);
      line(c, -44, -136, 44, -64, '#6b3a1a', 3); line(c, 44, -136, -44, -64, '#6b3a1a', 3);
      if (charred) { c.save(); c.shadowColor = '#ff7a1a'; c.shadowBlur = 12; cracks(c, -10, -140, 1.2, '#ff8a2a'); c.restore(); }
      line(c, -55, -140, -80, -150, cloth, 10); line(c, 55, -140, 80, -150, cloth, 10);
      ell(c, 0, -205, 42, 40, skin, '#5a3a20', 3);
      poly(c, [-44, -228, -70, -290, -10, -238], cloth, '#2a120a', 2); poly(c, [44, -228, 70, -290, 10, -238], cloth, '#2a120a', 2); poly(c, [-14, -240, 0, -300, 14, -240], charred ? '#2a1a14' : '#7a3fa0', '#2a120a', 2);
      ell(c, -70, -292, 7, 7, '#e8c547'); ell(c, 70, -292, 7, 7, '#e8c547'); ell(c, 0, -302, 7, 7, '#e8c547');
      eyes(c, 0, -210, 15, 10, ey, o);
      c.beginPath(); c.arc(0, -194, 18, .15, Math.PI - .15); c.strokeStyle = '#2a0a0a'; c.lineWidth = 4; c.stroke();
      c.restore();
    },
    mismar: function (c, o) {
      strings(c, [-55, -200, 0, -330, 55, -200], -390, o);
      poly(c, [-50, -20, 50, -20, 40, -220, -40, -220], '#1f6f6a', '#0c2b29', 3);
      for (var i = 0; i < 14; i++) { var nx = -34 + (i % 4) * 22 + ((i / 4 | 0) % 2) * 8, ny = -200 + (i / 4 | 0) * 44; ell(c, nx, ny, 3.5, 3.5, '#c9c9c9', '#555', 1); }
      line(c, -40, -210, -66, -120, '#1f6f6a', 10); line(c, 40, -210, 66, -120, '#1f6f6a', 10);
      rr(c, -30, -310, 60, 90, 8); c.fillStyle = '#cdbba1'; c.fill(); c.strokeStyle = '#6a5a44'; c.lineWidth = 3; c.stroke();
      c.save(); c.strokeStyle = '#9aa3a8'; c.lineWidth = 1.4; for (var k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(k * 5, -250); c.quadraticCurveTo(k * 7, -210, k * 4 + Math.sin(k) * 6, -160); c.stroke(); } c.restore();
      ell(c, 0, -322, 40, 22, '#e9e3d6', '#7a7266', 3); ell(c, 0, -338, 8, 8, '#1f6f6a');
      eyes(c, 0, -278, 13, 9, '#5effd2', o);
    },
    safeeha: function (c, o) {
      strings(c, [-40, -70, 40, -70], -170, o);
      ell(c, 0, -45, 55, 32, '#a9b1b8', '#4b5258', 3);
      for (var i = -2; i <= 2; i++) ell(c, i * 18, -55, 2.5, 2.5, '#5d646a');
      line(c, -30, -20, -34, 0, '#8d959c', 8); line(c, 30, -20, 34, 0, '#8d959c', 8);
      c.beginPath(); c.moveTo(52, -50); c.quadraticCurveTo(95, -80, 80, -120); c.strokeStyle = '#8d959c'; c.lineWidth = 7; c.stroke();
      rr(c, -6, -100, 12, 26, 3); c.fillStyle = '#c9a227'; c.fill(); ell(c, -14, -104, 10, 6, '#c9a227'); ell(c, 14, -104, 10, 6, '#c9a227');
      ell(c, -48, -78, 32, 28, '#b9c1c8', '#4b5258', 3);
      poly(c, [-74, -96, -70, -126, -54, -102], '#b9c1c8', '#4b5258', 2); poly(c, [-42, -104, -28, -128, -24, -98], '#b9c1c8', '#4b5258', 2);
      eyes(c, -48, -80, 11, 7, '#b6ff5a', o);
      line(c, -86, -70, -60, -72, '#6d757b', 1.5); line(c, -86, -64, -60, -68, '#6d757b', 1.5);
    },
    prompter: function (c, o) {
      rr(c, -90, -110, 180, 110, 10); c.fillStyle = '#3a2416'; c.fill(); c.strokeStyle = '#1a0f08'; c.lineWidth = 4; c.stroke();
      c.save(); c.beginPath(); c.rect(-80, -230, 160, 125); c.clip();
      ell(c, 0, -160, 52, 58, '#e8dcc2', '#6a5a44', 3);
      eyes(c, 0, -176, 18, 11, '#ffffff', o);
      for (var i = 0; i < 4; i++) { rr(c, -34 + i * 18, -140, 14, 40 + (i % 2) * 18, 3); c.fillStyle = '#f3ecd8'; c.fill(); c.strokeStyle = '#8a7a5c'; c.lineWidth = 1; c.stroke(); }
      ell(c, -24, -205, 12, 6, 'rgba(20,20,60,.5)'); ell(c, 30, -150, 8, 14, 'rgba(20,20,60,.4)');
      c.restore();
      rr(c, -100, -120, 200, 16, 6); c.fillStyle = '#5a3a22'; c.fill();
    },
    twins: function (c, o) {
      strings(c, [-50, -180, 0, -280, 50, -180], -340, o);
      poly(c, [-50, -20, 50, -20, 40, -190, -40, -190], '#2b2b4a', '#111', 3);
      line(c, 0, -190, 0, -20, '#111', 2);
      var f = o.face == null ? 0 : o.face;   /* 0 = sun facing, 1 = moon facing */
      c.save(); c.scale(f ? -1 : 1, 1);
      c.save(); c.beginPath(); c.rect(-60, -330, 60, 120); c.clip(); ell(c, 0, -250, 46, 54, '#f3c548', '#8a5a10', 3); c.restore();
      c.save(); c.beginPath(); c.rect(0, -330, 60, 120); c.clip(); ell(c, 0, -250, 46, 54, '#c7d3e6', '#55627a', 3); c.restore();
      for (var r = 0; r < 7; r++) { var a = Math.PI * .55 + r * .3; line(c, Math.cos(a) * 52, -250 + Math.sin(a) * -58, Math.cos(a) * 72, -250 + Math.sin(a) * -80, '#f3c548', 4); }
      c.restore();
      eyes(c, 0, -255, 17, 10, f ? '#a9c8ff' : '#ffb347', o);
      c.beginPath(); c.moveTo(-16, -224); c.lineTo(16, -224); c.strokeStyle = '#222'; c.lineWidth = 3; c.stroke();
    },
    tartour: function (c, o) {
      strings(c, [-60, -170, 0, -300, 60, -170], -360, o);
      line(c, -20, -40, -22, 0, '#1a1a1a', 11); line(c, 20, -40, 22, 0, '#1a1a1a', 11);
      poly(c, [-48, -40, 48, -40, 40, -190, -40, -190], '#8e1b1b', '#2a0606', 3);
      for (var i = 0; i < 4; i++) ell(c, 0, -170 + i * 32, 4, 4, '#e8c547');
      line(c, -40, -180, -62, -90, '#8e1b1b', 11); line(c, 40, -180, 62, -90, '#8e1b1b', 11);
      ell(c, 0, -230, 36, 42, '#dcd0bc', '#6a5a44', 3);
      rr(c, -34, -330, 68, 74, 4); c.fillStyle = '#141414'; c.fill(); rr(c, -46, -262, 92, 10, 3); c.fill(); c.fillStyle = '#8e1b1b'; c.fillRect(-34, -276, 68, 10);
      var g = o.glow == null ? 1 : o.glow;
      c.save(); c.shadowColor = '#fffbe0'; c.shadowBlur = 30 * g; ell(c, -15, -234, 11, 11, g > 0 ? '#fffbe0' : '#222'); ell(c, 15, -234, 11, 11, g > 0 ? '#fffbe0' : '#222'); c.restore();
      line(c, -14, -206, 14, -206, '#3a1a1a', 3);
    },
    diver: function (c, o) {
      line(c, -22, -40, -24, 0, '#5b4a2a', 14); line(c, 22, -40, 24, 0, '#5b4a2a', 14);
      rr(c, -52, -190, 104, 150, 22); c.fillStyle = '#6d5a34'; c.fill(); c.strokeStyle = '#2a2010'; c.lineWidth = 3; c.stroke();
      line(c, -52, -170, -76, -70, '#6d5a34', 15); line(c, 52, -170, 76, -70, '#6d5a34', 15);
      ell(c, 0, -250, 62, 62, '#b88a3a', '#4a3410', 4);
      for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; ell(c, Math.cos(a) * 54, -250 + Math.sin(a) * 54, 4, 4, '#e8c97a'); }
      ell(c, 0, -250, 36, 36, '#0e1e22', '#e8c97a', 5);
      line(c, -36, -250, 36, -250, '#e8c97a', 3); line(c, 0, -286, 0, -214, '#e8c97a', 3);
      eyes(c, 0, -252, 13, 8, '#6cf5ff', o);
      c.save(); c.globalAlpha *= .5; for (var b = 0; b < 4; b++) ell(c, 40 + b * 6, -310 - b * 22 - ((o.t || 0) * 40 % 30), 4 + b, 4 + b, null, '#9fe8ff', 1.5); c.restore();
    },
    hands: function (c, o) {
      for (var i = 0; i < 5; i++) {
        var hx = -70 + i * 35, hy = -30 - (i % 2) * 24, rot = (i - 2) * .25;
        c.save(); c.translate(hx, hy); c.rotate(rot);
        rr(c, -14, -30, 28, 34, 8); c.fillStyle = '#e3d7c3'; c.fill(); c.strokeStyle = '#7a6a54'; c.lineWidth = 2; c.stroke();
        for (var f = 0; f < 4; f++) { rr(c, -13 + f * 7, -56, 6, 28, 3); c.fill(); c.stroke(); }
        line(c, 0, 4, 0, 30, '#d9d2c0', 1);
        c.restore();
      }
      var g = o.glow == null ? 1 : o.glow; if (g) { c.save(); c.shadowColor = '#ff3b3b'; c.shadowBlur = 10; ell(c, 0, -40, 4, 4, '#ff3b3b'); c.restore(); }
    },
    bobbin: function (c, o) {
      for (var i = 0; i < 6; i++) { var a = Math.PI + (i + .5) / 6 * Math.PI; line(c, 0, -160, Math.cos(a) * -150, 0, '#3a3a40', 7); }
      ell(c, 0, -190, 110, 52, '#5a2a4a', '#1a0a14', 4);
      rr(c, -70, -330, 140, 140, 12); c.fillStyle = '#c9b48a'; c.fill(); c.strokeStyle = '#4a3a20'; c.lineWidth = 4; c.stroke();
      for (var k = 0; k < 8; k++) line(c, -70, -320 + k * 17, 70, -316 + k * 17, ['#c0392b', '#2980b9', '#27ae60', '#f1c40f'][k % 4], 5);
      ell(c, 0, -340, 80, 18, '#7a5a30', '#3a2a10', 3);
      eyes(c, 0, -262, 30, 15, '#ff2d6d', o);
      line(c, 0, -360, 0, -460, '#d0d0d0', 4);
    },
    rammad: function (c, o) {
      c.beginPath(); c.moveTo(-90, 0);
      for (var i = 0; i <= 12; i++) { var a = Math.PI + i / 12 * Math.PI, r = 120 + Math.sin(i * 2.3) * 26; c.lineTo(Math.cos(a) * -r * .9, -150 + Math.sin(a) * r * 1.25); }
      c.lineTo(90, 0); c.closePath(); c.fillStyle = '#26221f'; c.fill(); c.strokeStyle = '#0c0a09'; c.lineWidth = 4; c.stroke();
      c.save(); c.shadowColor = '#ff6a1a'; c.shadowBlur = 16; cracks(c, -40, -220, 1.4, '#ff7a2a'); cracks(c, 30, -140, 1.2, '#ff7a2a'); c.restore();
      var F = [[-38, -230, 1], [34, -205, .8], [-6, -140, .9]];
      F.forEach(function (f, j) { c.save(); c.translate(f[0], f[1]); c.scale(f[2], f[2]); ell(c, 0, 0, 30, 36, j === 1 ? '#bfa88f' : '#d8ccbc', '#555', 2); eyes(c, 0, -4, 11, 7, '#ff8a2a', o); c.restore(); });
    },
    qandil: function (c, o) {
      strings(c, [-60, -190, 0, -330, 60, -190], -390, o);
      line(c, -22, -40, -24, 0, '#7a5a1c', 13); line(c, 22, -40, 24, 0, '#7a5a1c', 13);
      poly(c, [-56, -40, 56, -40, 48, -220, -48, -220], '#a87f2c', '#3a2a0a', 3);
      ell(c, 0, -140, 26, 34, '#2a1a06', '#e8c97a', 3);
      c.save(); var g = o.glow == null ? 1 : o.glow; c.shadowColor = '#ffcf6a'; c.shadowBlur = 30 * g; ell(c, 0, -140, 13, 20, g ? '#ffd98a' : '#5a4a2a'); c.restore();
      line(c, -48, -210, -74, -110, '#a87f2c', 12); line(c, 48, -210, 74, -110, '#a87f2c', 12);
      ell(c, 0, -270, 40, 46, '#c99a3c', '#4a3410', 3);
      rr(c, -28, -346, 56, 40, 6); c.fillStyle = '#9b1c1c'; c.fill(); line(c, 0, -346, 18, -360, '#111', 3);
      c.beginPath(); c.moveTo(-26, -250); c.quadraticCurveTo(0, -236, 26, -250); c.strokeStyle = '#3a2a0a'; c.lineWidth = 6; c.stroke();
      eyes(c, 0, -278, 15, 9, '#ffcf6a', o);
    }
  };

  A.puppet = function (c, id, x, y, s, o) {
    o = o || {};
    c.save(); c.translate(x, y); c.scale(s, s);
    if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.dark) c.filter = 'brightness(' + o.dark + ')';
    var bob = o.t ? Math.sin(o.t * 1.7 + x) * 3 : 0; c.translate(0, bob);
    switch (id) {
      case 'zahra': LOOK.zahra(c, o); break;
      case 'zahra2': LOOK.zahra(c, o, true); break;
      case 'zahraG': LOOK.zahra(c, o, false, true); break;
      case 'bahloul': LOOK.bahloul(c, o); break;
      case 'bahloul2': LOOK.bahloul(c, o, true); break;
      case 'bahloulC': LOOK.bahloul(c, o, false, true); break;
      default: if (LOOK[id]) LOOK[id](c, o);
    }
    c.restore();
  };
  /* how tall each puppet stands (for framing), in puppet units */
  A.height = { zahra: 330, zahra2: 330, zahraG: 330, bahloul: 310, bahloul2: 400, bahloulC: 310, mismar: 390, safeeha: 130, prompter: 230, twins: 340, tartour: 360, diver: 320, hands: 90, bobbin: 460, rammad: 300, qandil: 390 };

  /* ---------------- rooms seen through the cameras ---------------- */
  var KIND = {
    stage: function (c, w, h) {
      c.fillStyle = '#3a1418'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#6b1d24'; for (var i = 0; i < 10; i++) { c.fillRect(i * w / 10, 0, w / 22, h * .7); }
      c.fillStyle = '#4a2a16'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#2a170b'; for (var k = 0; k < 8; k++) c.fillRect(0, h * .7 + k * h * .04, w, 2);
    },
    bench: function (c, w, h) {
      c.fillStyle = '#2a2018'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b3826'; c.fillRect(w * .1, h * .62, w * .8, h * .08); c.fillStyle = '#3a2a1a'; c.fillRect(w * .14, h * .7, 14, h * .3); c.fillRect(w * .84, h * .7, 14, h * .3);
      for (var i = 0; i < 6; i++) { c.fillStyle = '#7a6a54'; c.fillRect(w * .2 + i * 60, h * .2, 6, 40); }
      ell(c, w * .3, h * .6, 22, 14, '#d8ccbc'); ell(c, w * .55, h * .6, 18, 12, '#d8ccbc');
    },
    store: function (c, w, h) {
      c.fillStyle = '#1f1a16'; c.fillRect(0, 0, w, h);
      for (var r = 0; r < 3; r++) { c.fillStyle = '#3a2c1e'; c.fillRect(0, h * (.25 + r * .22), w, 10); for (var b = 0; b < 7; b++) { c.fillStyle = ['#5a4430', '#4a3a2a', '#6a4a2a'][b % 3]; c.fillRect(30 + b * (w / 7), h * (.25 + r * .22) - 34, w / 9, 34); } }
    },
    baskets: function (c, w, h) {
      c.fillStyle = '#201a24'; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 5; i++) { ell(c, w * (.15 + i * .18), h * .78, 50, 26, '#7a5a30', '#3a2a10', 3); for (var k = 0; k < 3; k++) ell(c, w * (.15 + i * .18) - 18 + k * 18, h * .72, 12, 10, ['#c0392b', '#2980b9', '#e8c547'][(i + k) % 3]); }
    },
    furnace: function (c, w, h) {
      c.fillStyle = '#1c1210'; c.fillRect(0, 0, w, h);
      rr(c, w * .3, h * .25, w * .4, h * .6, 20); c.fillStyle = '#3a2420'; c.fill();
      var g = c.createRadialGradient(w * .5, h * .62, 10, w * .5, h * .62, w * .2); g.addColorStop(0, '#ffb347'); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.fillRect(w * .32, h * .45, w * .36, h * .36);
    },
    hall: function (c, w, h) {
      c.fillStyle = '#16141a'; c.fillRect(0, 0, w, h);
      poly(c, [0, 0, w * .35, h * .3, w * .35, h * .75, 0, h], '#221e26'); poly(c, [w, 0, w * .65, h * .3, w * .65, h * .75, w, h], '#221e26');
      c.fillStyle = '#0c0a0e'; c.fillRect(w * .35, h * .3, w * .3, h * .45);
      c.fillStyle = 'rgba(255,230,160,.08)'; c.beginPath(); c.moveTo(w * .45, 0); c.lineTo(w * .55, 0); c.lineTo(w * .7, h); c.lineTo(w * .3, h); c.fill();
    },
    door: function (c, w, h) { KIND.hall(c, w, h); },
    rafters: function (c, w, h) {
      c.fillStyle = '#121016'; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 6; i++) { c.fillStyle = '#3a2a1a'; c.fillRect(0, h * (.12 + i * .15), w, 8); }
      for (var k = 0; k < 14; k++) line(c, w * k / 14, 0, w * k / 14 + 20, h, 'rgba(220,210,190,.25)', 1);
      for (var s = 0; s < 4; s++) { c.fillStyle = '#5a4430'; c.fillRect(w * (.15 + s * .22), h * .05, 20, h * .9); }
    },
    tstage: function (c, w, h) {
      KIND.stage(c, w, h);
      c.fillStyle = '#2b2b3a'; c.fillRect(w * .7, h * .2, w * .14, h * .5); poly(c, [w * .68, h * .2, w * .86, h * .2, w * .77, h * .08], '#3a3a4a');
      c.fillStyle = 'rgba(255,240,180,.15)'; c.beginPath(); c.arc(w * .77, h * .14, 18, 0, TAU); c.fill();
    },
    balcony: function (c, w, h) {
      c.fillStyle = '#1a1220'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a2a3a'; c.fillRect(0, h * .65, w, h * .35); c.fillStyle = '#c9a227'; c.fillRect(0, h * .65, w, 6);
      for (var i = 0; i < 12; i++) { c.fillStyle = '#7a1d2a'; rr(c, 10 + i * (w / 12), h * .55, w / 14, h * .14, 6); c.fill(); }
    },
    aisle: function (c, w, h) {
      c.fillStyle = '#140f14'; c.fillRect(0, 0, w, h);
      for (var r = 0; r < 6; r++) { var y = h * (.35 + r * .11), sc = .5 + r * .12; for (var i = 0; i < 4; i++) { c.fillStyle = '#5a1a24'; rr(c, w * .04 + i * 60 * sc, y, 50 * sc, 40 * sc, 6); c.fill(); rr(c, w * .96 - (i + 1) * 60 * sc, y, 50 * sc, 40 * sc, 6); c.fill(); } }
      c.fillStyle = '#3a1418'; c.fillRect(w * .4, h * .3, w * .2, h * .7);
    },
    dressing: function (c, w, h) {
      c.fillStyle = '#20181a'; c.fillRect(0, 0, w, h);
      rr(c, w * .1, h * .15, w * .3, h * .4, 8); c.fillStyle = '#3a3a44'; c.fill();
      for (var b = 0; b < 8; b++) { c.save(); c.shadowColor = '#ffe9a0'; c.shadowBlur = 8; ell(c, w * .1 + b * (w * .3 / 7), h * .13, 5, 5, '#ffe9a0'); c.restore(); }
      for (var k = 0; k < 5; k++) { poly(c, [w * (.5 + k * .09), h * .2, w * (.54 + k * .09), h * .2, w * (.56 + k * .09), h * .7, w * (.48 + k * .09), h * .7], ['#7a1d2a', '#2a4a7a', '#4a7a2a', '#7a5a1d', '#5a2a7a'][k]); }
    },
    lobby: function (c, w, h) {
      c.fillStyle = '#1a1612'; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 4; i++) { c.fillStyle = '#3a2e22'; c.fillRect(w * (.08 + i * .26), h * .1, 26, h * .8); }
      c.fillStyle = '#2a1a10'; c.fillRect(0, h * .8, w, h * .2); for (var k = 0; k < 10; k++) { c.fillStyle = k % 2 ? '#3a2a18' : '#24180c'; c.fillRect(k * w / 10, h * .8, w / 10, h * .2); }
      c.save(); c.shadowColor = '#ffd98a'; c.shadowBlur = 20; ell(c, w * .5, h * .12, 30, 10, '#ffd98a'); c.restore();
    }
  };
  A.room = function (c, kind, w, h) { (KIND[kind] || KIND.hall)(c, w, h); };

  /* camera noise + scan lines on top of a feed */
  A.noise = function (c, w, h, amt, t) {
    c.save();
    c.globalAlpha = amt;
    for (var i = 0; i < 160 * amt + 40; i++) { c.fillStyle = Math.random() < .5 ? '#fff' : '#000'; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1 + Math.random() * 2); }
    c.globalAlpha = .12; c.fillStyle = '#000'; for (var y = (t * 40) % 4; y < h; y += 4) c.fillRect(0, y, w, 1);
    c.restore();
  };
  A.vignette = function (c, w, h, a) {
    var g = c.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .85);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (a == null ? .85 : a) + ')');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  };
  A.ell = ell; A.poly = poly; A.line = line;
})();
