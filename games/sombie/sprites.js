/* SOMBIE V01 — flat character pictures, drawn in code from the same colours as the Blender models.
   Used by the 2D view (standing on a top-down floor) and by the «flat hero + 3D world» view (as billboards).
   SOMBIE_SPR.get(id, frame) -> canvas 160x256 (4 walk frames), feet at the bottom centre. */
(function (G) {
  var D = G.SOMBIE_DATA, cache = {};
  var W = 160, H = 256;
  function info(id) {
    if (id === 'child') return { col: ['#f7d433', '#3a74d9'], skin: '#efbd94', h: 1.05, kind: 'child' };
    var s = D.SAV.filter(function (x) { return x.id === id; })[0];
    if (s) return { col: s.col, skin: id === 'antar' || id === 'sayf' ? '#6b4329' : id === 'hassan' || id === 'hercules' ? '#e8b896' : '#b98057', h: id === 'talos' ? 2.3 : 1.85, kind: id };
    var m = D.mon(id);
    return { col: m.col, skin: m.col[0], h: m.h, kind: id, mon: 1 };
  }
  function draw(id, f) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), I = info(id), k = I.kind, sw = Math.sin(f / 4 * Math.PI * 2), body = I.col[0], trim = I.col[1], skin = I.skin;
    g.lineJoin = g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#0b0b12';
    function rr(x, y, w, h, r, fill) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); }
    function circ(x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.stroke(); }
    function limb(x1, y1, x2, y2, w, col) { g.lineWidth = w + 8; g.strokeStyle = '#0b0b12'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#0b0b12'; }
    function eyes(x, y, sp, r, col, glow) { if (glow) { g.shadowColor = col; g.shadowBlur = 14; } g.fillStyle = col; g.beginPath(); g.arc(x - sp, y, r, 0, 7); g.arc(x + sp, y, r, 0, 7); g.fill(); g.shadowBlur = 0; }
    var cx = W / 2, base = H - 8;
    if (k === 'kraken') {
      for (var i = 0; i < 8; i++) { var a = -0.3 + i / 7 * (Math.PI + 0.6), wv = Math.sin(f * 1.6 + i) * 10; limb(cx + Math.cos(a) * 30, 150, cx + Math.cos(a) * 70 + wv, base - 6 + Math.sin(a) * -10, 16, body); }
      g.beginPath(); g.ellipse(cx, 105, 58, 80, 0, 0, 7); g.fillStyle = body; g.fill(); g.stroke();
      eyes(cx, 128, 22, 11, trim, 1); g.fillStyle = '#1a0f0a'; g.beginPath(); g.moveTo(cx - 10, 150); g.lineTo(cx + 10, 150); g.lineTo(cx, 166); g.fill();
      return c;
    }
    if (k === 'hydra') {
      g.beginPath(); g.ellipse(cx, 190, 62, 40, 0, 0, 7); g.fillStyle = body; g.fill(); g.stroke();
      limb(cx - 40, 210, cx - 46 + sw * 6, base, 16, body); limb(cx + 40, 210, cx + 46 - sw * 6, base, 16, body);
      for (var h = -1; h <= 1; h++) { var hx = cx + h * 44 + Math.sin(f * 1.6 + h) * 6, hy = 50 + Math.abs(h) * 18; limb(cx + h * 16, 175, hx, hy + 18, 16, '#2f7a63'); rr(hx - 22, hy - 6, 44, 30, 10, body); eyes(hx, hy + 6, 9, 4.5, trim, 1); }
      return c;
    }
    if (k === 'rokh') {
      var fl = Math.sin(f / 4 * Math.PI * 2) * 30;
      g.fillStyle = '#5a3816'; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(cx + s * 20, 120); g.lineTo(cx + s * 78, 70 - fl); g.lineTo(cx + s * 72, 150 - fl * 0.4); g.closePath(); g.fill(); g.stroke(); });
      g.beginPath(); g.ellipse(cx, 140, 42, 56, 0, 0, 7); g.fillStyle = body; g.fill(); g.stroke();
      limb(cx - 14, 190, cx - 16, base, 8, '#f2bf26'); limb(cx + 14, 190, cx + 16, base, 8, '#f2bf26');
      circ(cx, 70, 26, body); g.fillStyle = trim; g.beginPath(); g.moveTo(cx - 8, 76); g.lineTo(cx + 8, 76); g.lineTo(cx, 104); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#d9261a'; g.beginPath(); g.moveTo(cx - 8, 46); g.lineTo(cx, 22); g.lineTo(cx + 8, 46); g.fill();
      eyes(cx, 66, 11, 4.5, '#ff2a10', 1); return c;
    }
    var big = I.mon && D.mon(id).giant, thin = k === 'wendigo', dress = k === 'naddaha' || k === 'banshee' || k === 'medusa';
    var headR = k === 'child' ? 30 : big ? 27 : 24, shY = k === 'child' ? 120 : 82, hipY = k === 'child' ? 178 : 152, tw = big ? 66 : thin ? 34 : k === 'child' ? 42 : 50;
    var hunch = { ghoul: 14, silat: 10, werewolf: 10, wendigo: 6 }[k] || 0;
    // wings and tails behind
    if (k === 'ifrit') { g.fillStyle = '#6b1206'; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(cx + s * 20, shY + 10); g.lineTo(cx + s * 78, shY - 40 - sw * 8); g.lineTo(cx + s * 70, shY + 50); g.closePath(); g.fill(); g.stroke(); }); }
    if (k === 'minotaur' || k === 'werewolf' || k === 'kitsune') { var tc = k === 'kitsune' ? 9 : 1; for (var t = 0; t < tc; t++) { var ta = (t - (tc - 1) / 2) * 0.22; limb(cx, hipY - 6, cx + Math.sin(ta + sw * 0.2) * 60, hipY - 30 - Math.cos(ta) * 30, k === 'kitsune' ? 14 : 8, k === 'kitsune' ? '#fff6e0' : body); } }
    // legs
    var legC = k === 'child' ? trim : I.mon ? body : '#3b2a1e';
    if (!dress) { limb(cx - tw * 0.25, hipY, cx - tw * 0.3 + sw * 14, base - 4, big ? 20 : 14, legC); limb(cx + tw * 0.25, hipY, cx + tw * 0.3 - sw * 14, base - 4, big ? 20 : 14, legC); }
    if (k === 'abu_rigl') limb(cx - tw * 0.25, hipY + 20, cx - tw * 0.3 + sw * 14, base - 20, 16, '#b3141a');
    // body
    if (dress) { g.beginPath(); g.moveTo(cx - tw * 0.4, shY); g.lineTo(cx + tw * 0.4, shY); g.lineTo(cx + tw * 0.9 + sw * 4, base - (k === 'banshee' ? 20 : 2)); g.lineTo(cx - tw * 0.9 + sw * 4, base - (k === 'banshee' ? 20 : 2)); g.closePath(); g.fillStyle = body; g.fill(); g.stroke(); }
    else rr(cx - tw / 2 + hunch * 0.4, shY + hunch * 0.3, tw, hipY - shY + 6, 14, body);
    if (k === 'antar' || k === 'zir' || k === 'sindbad' || k === 'hassan' || k === 'sayf') { g.fillStyle = trim; g.fillRect(cx - tw / 2 + 4, hipY - 18, tw - 8, 9); g.strokeRect(cx - tw / 2 + 4, hipY - 18, tw - 8, 9); }
    // arms
    var armC = I.mon ? (k === 'naddaha' || k === 'banshee' ? body : skin) : k === 'talos' ? body : skin, al = k === 'ghoul' || k === 'wendigo' || k === 'silat' ? 92 : 64;
    limb(cx - tw / 2 + 2, shY + 10, cx - tw / 2 - 10 - sw * 10, shY + al, big ? 16 : 11, armC);
    limb(cx + tw / 2 - 2, shY + 10, cx + tw / 2 + 10 + sw * 10, shY + al, big ? 16 : 11, armC);
    // weapons
    var hx2 = cx + tw / 2 + 10 + sw * 10, hy2 = shY + al;
    if (/antar|zir|sindbad|sayf|zaibaq/.test(k)) { limb(hx2, hy2, hx2 + 34, hy2 - 70, 6, k === 'sayf' ? '#4da6ff' : '#cfd6de'); limb(hx2 - 8, hy2 - 6, hx2 + 10, hy2 + 4, 6, '#e3a92b'); }
    if (k === 'hassan') { limb(hx2, hy2 + 30, hx2 + 6, hy2 - 90, 6, '#7a4f24'); g.shadowColor = '#4da6ff'; g.shadowBlur = 18; circ(hx2 + 6, hy2 - 94, 11, '#4da6ff'); g.shadowBlur = 0; }
    if (k === 'hercules') limb(hx2, hy2, hx2 + 22, hy2 - 66, 16, '#6b4420');
    if (k === 'minotaur') { limb(hx2, hy2 + 20, hx2 + 4, hy2 - 70, 6, '#6b4420'); g.fillStyle = '#cfd6de'; g.beginPath(); g.moveTo(hx2 + 4, hy2 - 70); g.quadraticCurveTo(hx2 + 44, hy2 - 60, hx2 + 4, hy2 - 30); g.fill(); g.stroke(); }
    // head
    var hy = shY - headR + 4 + hunch, hx = cx + hunch;
    if (k === 'naddaha' || k === 'silat' || k === 'banshee') { g.fillStyle = k === 'banshee' ? '#eaffff' : '#120d0c'; g.beginPath(); g.moveTo(hx - headR - 4, hy - 6); g.lineTo(hx + headR + 4, hy - 6); g.lineTo(hx + headR + 10, hy + 90); g.lineTo(hx - headR - 10, hy + 90); g.closePath(); g.fill(); g.stroke(); }
    if (k === 'werewolf' || k === 'kitsune') { g.fillStyle = k === 'kitsune' ? '#fff6e0' : body; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(hx + s * 8, hy - headR + 6); g.lineTo(hx + s * 22, hy - headR - 22); g.lineTo(hx + s * 26, hy - headR + 14); g.closePath(); g.fill(); g.stroke(); }); }
    circ(hx, hy, headR, k === 'talos' ? body : k === 'kitsune' ? '#fff6e0' : skin);
    if (k === 'werewolf' || k === 'kitsune' || k === 'minotaur') rr(hx - 14, hy + 2, 28, 24, 10, k === 'kitsune' ? '#fff6e0' : skin);
    // hats, hair, horns
    if (/antar|sindbad|zir|zaibaq|sayf/.test(k)) { var wc = { antar: '#e8dcc0', sindbad: '#f4f4f4', zir: '#2b2118', zaibaq: '#53565c', sayf: '#f0b429' }[k]; rr(hx - headR - 2, hy - headR - 10, headR * 2 + 4, 22, 9, wc); }
    if (k === 'hercules') { g.fillStyle = '#c7832e'; g.beginPath(); g.arc(hx, hy - 4, headR + 8, Math.PI, 0); g.fill(); g.stroke(); }
    if (k === 'child') { g.fillStyle = '#3a2214'; g.beginPath(); g.arc(hx, hy - 6, headR + 1, Math.PI * 1.05, -0.05); g.fill(); g.stroke(); }
    if (k === 'hassan') { g.fillStyle = '#2b1a10'; g.beginPath(); g.arc(hx, hy - 6, headR + 1, Math.PI * 1.05, -0.05); g.fill(); }
    if (k === 'ifrit' || k === 'minotaur') { g.fillStyle = k === 'ifrit' ? '#2a1a12' : '#efe6cc'; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(hx + s * 12, hy - headR + 8); g.quadraticCurveTo(hx + s * 40, hy - headR - 4, hx + s * 30, hy - headR - 30); g.lineTo(hx + s * 22, hy - headR + 2); g.closePath(); g.fill(); g.stroke(); }); }
    if (k === 'wendigo') { g.strokeStyle = '#e6dcc6'; g.lineWidth = 6; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(hx + s * 10, hy - headR + 4); g.lineTo(hx + s * 30, hy - headR - 40); g.moveTo(hx + s * 22, hy - headR - 22); g.lineTo(hx + s * 44, hy - headR - 30); g.stroke(); }); g.strokeStyle = '#0b0b12'; g.lineWidth = 5; }
    if (k === 'medusa') for (var sn = 0; sn < 8; sn++) { var sa = Math.PI + sn / 7 * Math.PI; limb(hx + Math.cos(sa) * headR * 0.8, hy + Math.sin(sa) * headR * 0.8, hx + Math.cos(sa) * (headR + 22) + Math.sin(f * 1.6 + sn) * 5, hy + Math.sin(sa) * (headR + 22), 6, '#2f8f2f'); }
    // faces
    if (I.mon) eyes(hx + (k === 'werewolf' || k === 'minotaur' ? 0 : 0), hy - 2, 10, 5, trim, 1);
    else { eyes(hx, hy, 9, 3.5, '#1a1a1a'); g.beginPath(); g.arc(hx, hy + 9, 7, 0.2, Math.PI - 0.2); g.stroke(); }
    if (k === 'talos') { g.fillStyle = '#5aa9ff'; g.shadowColor = '#5aa9ff'; g.shadowBlur = 12; g.fillRect(hx - 16, hy - 6, 32, 8); g.shadowBlur = 0; }
    if (k === 'ghoul' || k === 'werewolf' || k === 'abu_rigl') { g.fillStyle = '#fff'; for (var tt = -2; tt <= 2; tt++) { g.beginPath(); g.moveTo(hx + tt * 5 - 2, hy + 12); g.lineTo(hx + tt * 5 + 2, hy + 12); g.lineTo(hx + tt * 5, hy + 19); g.fill(); } }
    return c;
  }
  G.SOMBIE_SPR = {
    W: W, H: H,
    get: function (id, f) { var key = id + ':' + (f | 0); return cache[key] || (cache[key] = draw(id, f | 0)); },
    height: function (id) { var I = info(id); return I.h; }
  };
})(window);
