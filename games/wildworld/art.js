/* WILD WORLD ZOMBIE V01 — paper cut-out pictures, drawn in code (no image files).
   Every figure gets a white paper edge and a soft shadow, so it looks like a paper card standing in the 3D world.
   WWZ_ART.frame(id, f) -> canvas 128x192, feet at the bottom centre, facing right. f 0..3 walk, 4 attack. */
(function (G) {
  var D = G.WWZ_DATA, W = 128, H = 192, cache = {};
  function mk() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function paper(src) {
    var out = mk(), g = out.getContext('2d');
    var wht = mk(), w = wht.getContext('2d'); w.drawImage(src, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fbf7ec'; w.fillRect(0, 0, W, H);
    var sh = mk(), s = sh.getContext('2d'); s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(0,0,0,.35)'; s.fillRect(0, 0, W, H);
    for (var a = 0; a < 16; a++) g.drawImage(sh, Math.cos(a / 16 * 6.28) * 5 + 3, Math.sin(a / 16 * 6.28) * 5 + 3);
    for (var b = 0; b < 16; b++) g.drawImage(wht, Math.cos(b / 16 * 6.28) * 5, Math.sin(b / 16 * 6.28) * 5);
    g.drawImage(src, 0, 0);
    return out;
  }
  function ctx(c) { var g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; return g; }
  function limb(g, x1, y1, x2, y2, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function limb2(g, x1, y1, xm, ym, x2, y2, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(xm, ym); g.lineTo(x2, y2); g.stroke(); }
  function ell(g, x, y, rx, ry, col, rot) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.29); g.fill(); }
  function rr(g, x, y, w, h, r, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(v * k))); } return 'rgb(' + f(r) + ',' + f(gg) + ',' + f(b) + ')'; }

  // a person or a Green. o: skin, top, low, hat, hunch, big, thin, belly, arms ('side'|'fwd'), zombie, extra
  function human(f, o) {
    var c = mk(), g = ctx(c), cx = W / 2, base = H - 6, sw = Math.sin(f / 4 * 6.283), atk = f === 4;
    var sc = o.big ? 1.12 : 1, tall = o.thin ? 1.06 : 1;
    var hipY = base - 58 * sc * tall, shY = hipY - 46 * sc * tall, headY = shY - 22 * sc, tw = (o.thin ? 22 : o.big ? 38 : 28) * sc, hn = o.hunch || 0;
    var dk = shade(o.low, 0.7);
    // back leg, back arm
    var step = o.zombie ? sw * 9 : sw * 14;
    limb2(g, cx - 4, hipY, cx - 6 - step * 0.6, hipY + 30 * sc, cx - 4 - step, base - 3, 12 * sc, dk);
    ell(g, cx - 2 - step, base - 3, 9 * sc, 4.5, '#2a2018');
    var bx = cx + hn * 0.6 - tw * 0.3, by = shY + 8;
    if (o.arms === 'fwd') limb2(g, bx, by, bx + 18, by + 10 + sw * 3, bx + 36 + (atk ? 14 : 0), by + 6 + sw * 4, 9 * sc, shade(o.skin, 0.8));
    else limb2(g, bx, by, bx - 6 + sw * 8, by + 26, bx - 2 + sw * 12, by + 46, 9 * sc, shade(o.skin, 0.8));
    // front leg
    limb2(g, cx + 4, hipY, cx + 4 + step * 0.6, hipY + 30 * sc, cx + 6 + step, base - 3, 12 * sc, o.low);
    ell(g, cx + 8 + step, base - 3, 9 * sc, 4.5, '#2a2018');
    // body
    g.save(); g.translate(cx, hipY); g.rotate(hn * 0.012);
    if (o.robe) { g.fillStyle = o.top; g.beginPath(); g.moveTo(-tw / 2, shY - hipY); g.lineTo(tw / 2, shY - hipY); g.lineTo(tw / 2 + 8, 38); g.lineTo(-tw / 2 - 8, 38); g.closePath(); g.fill(); }
    else rr(g, -tw / 2, shY - hipY, tw, hipY - shY + 10, 10, o.top);
    if (o.belly) ell(g, 4, (shY - hipY) / 2 + 6, tw * 0.62, (hipY - shY) * 0.55, o.top);
    if (o.belt) { g.fillStyle = o.belt; g.fillRect(-tw / 2, -4, tw, 7); }
    if (o.strap) { g.strokeStyle = o.strap; g.lineWidth = 5; g.beginPath(); g.moveTo(-tw / 2 + 3, shY - hipY + 2); g.lineTo(tw / 2 - 2, -6); g.stroke(); }
    if (o.rags) { g.fillStyle = shade(o.top, 0.6); for (var i = 0; i < 4; i++) { g.beginPath(); var rx = -tw / 2 + i * tw / 4; g.moveTo(rx, 4); g.lineTo(rx + tw / 8, 14 + (i % 2) * 6); g.lineTo(rx + tw / 4, 4); g.fill(); } }
    if (o.spots) { for (var s = 0; s < 5; s++) ell(g, -tw / 3 + (s * 7 % tw * 0.7), shY - hipY + 10 + s * 7, 3.5, 2.5, o.spots); }
    g.restore();
    // quiver / bag on the back
    if (o.quiver) { g.save(); g.translate(cx - tw / 2 - 2, shY + 4); g.rotate(-0.35); rr(g, -5, 0, 10, 34, 4, '#6b4a2a'); g.strokeStyle = '#d8cfae'; g.lineWidth = 2; for (var q = 0; q < 3; q++) { g.beginPath(); g.moveTo(-3 + q * 3, 0); g.lineTo(-3 + q * 3, -10); g.stroke(); } g.restore(); }
    if (o.satchel) rr(g, cx - tw / 2 - 6, hipY - 22, 14, 16, 4, o.satchel);
    // head
    var hx = cx + hn + 2, hy = headY + (o.zombie ? sw * 1.5 : 0);
    ell(g, hx, hy, 17 * sc, 19 * sc, o.skin);
    if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.ellipse(hx - 3, hy - 6, 17 * sc, 13 * sc, -0.2, Math.PI, 6.29); g.fill(); }
    if (o.beard) { g.fillStyle = o.beard; g.beginPath(); g.ellipse(hx + 5, hy + 10, 11, 9, 0.2, 0, Math.PI); g.fill(); }
    // eye + mouth (facing right)
    if (o.zombie) {
      g.fillStyle = o.eye || '#f4f27a'; g.shadowColor = o.eye || '#f4f27a'; g.shadowBlur = 8; g.beginPath(); g.arc(hx + 8, hy - 2, 3.4, 0, 6.29); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#1b1410'; g.beginPath(); g.ellipse(hx + 9, hy + 9, o.mouth ? 6 : 4, o.mouth ? 6 : 2.5, 0, 0, 6.29); g.fill();
      if (o.scar) { g.strokeStyle = shade(o.skin, 0.55); g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 8, hy - 10); g.lineTo(hx + 2, hy + 4); g.stroke(); }
    } else {
      g.fillStyle = '#1b1410'; g.beginPath(); g.arc(hx + 8, hy - 2, 2.6, 0, 6.29); g.fill();
      g.strokeStyle = '#5a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + 6, hy + 9); g.lineTo(hx + 12, hy + 8); g.stroke();
    }
    if (o.hat === 'ranger') { ell(g, hx - 1, hy - 14, 26, 6, o.hatc); rr(g, hx - 13, hy - 30, 24, 18, 7, o.hatc); g.fillStyle = shade(o.hatc, 0.7); g.fillRect(hx - 13, hy - 17, 24, 4); }
    if (o.hat === 'hood') { g.fillStyle = o.hatc; g.beginPath(); g.ellipse(hx - 4, hy - 2, 21, 23, -0.1, 2.1, 6.9); g.fill(); }
    if (o.hat === 'scarf') { g.fillStyle = o.hatc; g.beginPath(); g.ellipse(hx - 2, hy - 8, 19, 14, 0, Math.PI, 6.29); g.fill(); g.fillRect(hx - 18, hy + 8, 30, 8); rr(g, hx - 24, hy + 8, 9, 26 + sw * 3, 4, o.hatc); }
    if (o.goggles) { g.fillStyle = '#2d2d36'; g.fillRect(hx - 14, hy - 10, 30, 5); ell(g, hx + 9, hy - 7, 6, 5, '#8fd3ff'); }
    if (o.band) { g.fillStyle = o.band; g.fillRect(hx - 16, hy - 13, 33, 6); }
    if (o.weed) { g.strokeStyle = '#2f5a3a'; g.lineWidth = 3; for (var wq = 0; wq < 4; wq++) { g.beginPath(); g.moveTo(hx - 10 + wq * 6, hy - 14); g.quadraticCurveTo(hx - 14 + wq * 6, hy + 6, hx - 10 + wq * 5, hy + 18 + wq * 3); g.stroke(); } }
    // front arm
    var fx = cx + hn * 0.6 + tw * 0.3, fy = shY + 8;
    if (o.arms === 'fwd') limb2(g, fx, fy, fx + 18, fy + 6 - sw * 3, fx + 34 + (atk ? 16 : 0), fy + 2 - sw * 4, 9 * sc, o.skin);
    else if (atk) limb2(g, fx, fy, fx + 22, fy - 4, fx + 40, fy - 14, 9 * sc, o.skin);
    else limb2(g, fx, fy, fx + 6 - sw * 8, fy + 26, fx + 2 - sw * 12, fy + 46, 9 * sc, o.skin);
    if (o.claws && o.arms === 'fwd') { g.strokeStyle = '#efe6c8'; g.lineWidth = 2; for (var k = 0; k < 3; k++) { g.beginPath(); g.moveTo(fx + 34 + (atk ? 16 : 0), fy + 2 - sw * 4); g.lineTo(fx + 42 + (atk ? 16 : 0), fy - 4 + k * 4 - sw * 4); g.stroke(); } }
    return c;
  }

  function quad(f, o) {
    var c = mk(), g = ctx(c), base = H - 8, sw = Math.sin(f / 4 * 6.283), cx = W / 2, s = o.s;
    var by = base - 46 * s, bl = 60 * s;
    var lc = shade(o.col, 0.75);
    [[-1, 1], [1, -1]].forEach(function (q, i) { var ox = q[0] * bl * 0.32, ph = sw * q[1]; limb2(g, cx + ox - 4, by + 6, cx + ox - 4 + ph * 8, by + 24 * s, cx + ox - 4 + ph * 12, base, 7 * s + 2, lc); });
    ell(g, cx, by, bl / 2, 19 * s, o.col);
    if (o.belly) ell(g, cx, by + 8 * s, bl / 2.6, 9 * s, o.belly);
    if (o.bristle) { g.fillStyle = shade(o.col, 0.6); for (var b = 0; b < 6; b++) { g.beginPath(); g.moveTo(cx - 18 + b * 7, by - 16 * s); g.lineTo(cx - 14 + b * 7, by - 26 * s); g.lineTo(cx - 10 + b * 7, by - 16 * s); g.fill(); } }
    [[1, 1], [-1, -1]].forEach(function (q) { var ox = q[0] * bl * 0.32, ph = sw * q[1]; limb2(g, cx + ox + 4, by + 6, cx + ox + 4 + ph * 8, by + 24 * s, cx + ox + 4 + ph * 12, base, 7 * s + 2, o.col); });
    // head
    var hx = cx + bl / 2 + 4 * s, hy = by - (o.neck || 0) * s;
    if (o.neck) limb(g, cx + bl / 2 - 6, by - 4, hx, hy, 12 * s, o.col);
    ell(g, hx + 6 * s, hy, 15 * s, 11 * s, o.col, 0.2);
    if (o.snout) ell(g, hx + 18 * s, hy + 3 * s, 8 * s, 6 * s, o.snout);
    if (o.tusk) { g.strokeStyle = '#f4ecd0'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx + 16 * s, hy + 6 * s); g.lineTo(hx + 20 * s, hy - 2 * s); g.stroke(); }
    g.fillStyle = '#120c08'; g.beginPath(); g.arc(hx + 9 * s, hy - 3 * s, 2.4, 0, 6.29); g.fill();
    if (o.ears) { ell(g, hx, hy - 16 * s, 4 * s, o.ears * s, o.col, -0.2); ell(g, hx + 6 * s, hy - 15 * s, 4 * s, o.ears * s, shade(o.col, 0.85), 0.15); }
    if (o.antler) { g.strokeStyle = '#d9c7a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx + 2, hy - 8 * s); g.lineTo(hx - 6, hy - 30 * s); g.moveTo(hx - 3, hy - 20 * s); g.lineTo(hx + 6, hy - 28 * s); g.moveTo(hx + 8, hy - 8 * s); g.lineTo(hx + 14, hy - 28 * s); g.stroke(); }
    if (o.tail) ell(g, cx - bl / 2, by - 6 * s, 6 * s, 5 * s, o.tail);
    return c;
  }

  function hawkPic(f) {
    var c = mk(), g = ctx(c), cx = W / 2, cy = H / 2, fl = Math.sin(f / 4 * 6.283) * 26;
    g.fillStyle = '#6b4523';
    [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + s * 30, cy - 20 - fl, cx + s * 58, cy - fl * 1.2); g.quadraticCurveTo(cx + s * 30, cy + 4, cx, cy + 10); g.fill(); });
    ell(g, cx, cy + 4, 12, 20, '#8a5a2c'); ell(g, cx, cy - 16, 9, 9, '#efe3c4');
    g.fillStyle = '#f0b429'; g.beginPath(); g.moveTo(cx - 3, cy - 13); g.lineTo(cx + 3, cy - 13); g.lineTo(cx, cy - 5); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(cx - 4, cy - 18, 1.8, 0, 6.29); g.arc(cx + 4, cy - 18, 1.8, 0, 6.29); g.fill();
    return c;
  }

  var LOOK = {
    salma: { skin: '#c98d5e', top: '#2f7d4f', low: '#5a4630', hat: 'ranger', hatc: '#8a6a3a', hair: '#2a1a10', quiver: 1, belt: '#3a2a18' },
    karam: { skin: '#a86a43', top: '#3d3d48', low: '#2e2a26', hair: '#151010', beard: '#151010', belt: '#8a3b26', big: 1, strap: '#8a3b26', band: '#8a3b26' },
    nouh: { skin: '#d6a77a', top: '#e8e2d0', low: '#6b6150', robe: 1, hat: 'hood', hatc: '#3a6fb0', satchel: '#7a5a34', hair: '#5a3a1f' },
    reem: { skin: '#e0b48c', top: '#6b3fa0', low: '#3a3340', hat: 'scarf', hatc: '#f0c040', goggles: 1, thin: 1, belt: '#2a2230' },
    walker: { zombie: 1, arms: 'fwd', skin: '#8faa6a', top: '#5b6a7a', low: '#3f4a3a', rags: 1, hair: '#2f2a1e', scar: 1, claws: 1, hunch: 6 },
    jumper: { zombie: 1, arms: 'fwd', skin: '#a9c75a', top: '#7a4a2a', low: '#4a3a2a', rags: 1, thin: 1, hunch: 14, claws: 1, eye: '#ff6a3a' },
    bloater: { zombie: 1, arms: 'fwd', skin: '#9fb05a', top: '#8a9a4a', low: '#4a5a2a', belly: 1, big: 1, spots: '#c9d65a', mouth: 1 },
    whistler: { zombie: 1, arms: 'side', skin: '#8fa59a', top: '#3a4a5a', low: '#2f3a30', thin: 1, mouth: 1, hair: '#e2e86a', eye: '#e2e86a' },
    brute: { zombie: 1, arms: 'fwd', skin: '#6f8a4a', top: '#2a3a20', low: '#2a2a20', big: 1, hunch: 8, claws: 1, rags: 1, scar: 1, eye: '#ff3a2a' },
    diver: { zombie: 1, arms: 'fwd', skin: '#5f9a8a', top: '#2f4a40', low: '#1f3a30', hunch: 10, weed: 1, eye: '#9fffe0', claws: 1 },
    deer: { quad: 1, col: '#a8743f', belly: '#e8d2a8', neck: 22, ears: 7, antler: 1, tail: '#f4ecd8', s: 1 },
    rabbit: { quad: 1, col: '#b8a48a', belly: '#efe6d6', ears: 14, tail: '#ffffff', s: 0.45 },
    boar: { quad: 1, col: '#5a4232', snout: '#c89a8a', tusk: 1, bristle: 1, ears: 5, s: 0.85 }
  };

  function frame(id, f) {
    var k = id + ':' + f; if (cache[k]) return cache[k];
    var o = LOOK[id] || LOOK.walker, src;
    if (id === 'hawk') src = hawkPic(f); else if (o.quad) src = quad(f % 4, o); else src = human(f, o);
    return (cache[k] = paper(src));
  }
  // a little portrait for menus (data URL)
  function portrait(id) { var c = frame(id, 0); return c.toDataURL(); }

  G.WWZ_ART = { frame: frame, portrait: portrait, W: W, H: H, LOOK: LOOK };
})(window);
