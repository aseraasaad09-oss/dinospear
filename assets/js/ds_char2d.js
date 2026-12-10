/* DINOSPEAR CHARACTERS V01 (9/12) — one hero for every 2D game.
   Pick: the game's own hero · 🦖 Dino · 🐱 Cat · 🦡 Honey badger · 🦁 Lion (each with skins) · ✏️ your own drawing.
   Saved on this phone: localStorage ds_char2d ({k, s:{dino:0,..}}) + ds_char2d_img (your drawing, PNG data URL).
   Games call:  if (window.DSChar && DSChar.draw(cx, x, feetY, height, { face: 1|-1, walk: phase, air: bool })) return;   // false = draw the game's own hero
   DSChar.open() = the picker. The game bar (rotate.js) gets a 🎭 button by itself; pages without the bar get a small corner button. */
(function () {
  if (window.DSChar) return;
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var T = function (a, e) { return EN ? e : a; };
  var INK = '#0b0b12';
  var KINDS = [
    { k: 'game', ic: '🎮', n: ['شخصية اللعبة', "The game's hero"] },
    { k: 'dino', ic: '🦖', n: ['داينو', 'Dino'], skins: [
      { n: ['أخضر', 'Green'], a: '#22c55e', b: '#bbf7d0', c: '#15803d' }, { n: ['نار', 'Fire'], a: '#ef4444', b: '#fed7aa', c: '#f59e0b' },
      { n: ['تلج', 'Ice'], a: '#38bdf8', b: '#e0f2fe', c: '#0369a1' }, { n: ['بنفسجي', 'Purple'], a: '#8b5cf6', b: '#ede9fe', c: '#facc15' },
      { n: ['دهب', 'Gold'], a: '#facc15', b: '#fef9c3', c: '#b45309', x: 'crown' }, { n: ['ضل', 'Shadow'], a: '#1e293b', b: '#475569', c: '#a855f7', x: 'shades' },
      { n: ['نيلي', 'Nile'], a: '#0d9488', b: '#ccfbf1', c: '#0f766e' }, { n: ['فرعوني', 'Pharaoh'], a: '#ca8a04', b: '#fef08a', c: '#1e3a8a', x: 'crown' },
      { n: ['زومبي', 'Zombie'], a: '#65a30d', b: '#d9f99d', c: '#7f1d1d', x: 'band' }, { n: ['حلاوة', 'Candy'], a: '#f472b6', b: '#fdf2f8', c: '#22d3ee' },
      { n: ['صحرا', 'Desert'], a: '#d6a35c', b: '#fef3c7', c: '#92400e', x: 'scarf' }, { n: ['روبوت', 'Robot'], a: '#94a3b8', b: '#e2e8f0', c: '#0ea5e9', x: 'shades' },
      { n: ['حمم', 'Lava'], a: '#7f1d1d', b: '#fb923c', c: '#facc15' }] },
    { k: 'cat', ic: '🐱', n: ['القطة', 'Cat'], skins: [
      { n: ['برتقاني', 'Ginger'], a: '#fb923c', b: '#ffedd5', c: '#c2410c' }, { n: ['سودة', 'Black'], a: '#1f2937', b: '#4b5563', c: '#facc15' },
      { n: ['بيضة', 'White'], a: '#f8fafc', b: '#ffffff', c: '#94a3b8' }, { n: ['رمادي', 'Grey'], a: '#94a3b8', b: '#e2e8f0', c: '#475569', x: 'scarf' },
      { n: ['بمبي', 'Pink'], a: '#f9a8d4', b: '#fce7f3', c: '#db2777' }, { n: ['نينجا', 'Ninja'], a: '#312e81', b: '#6366f1', c: '#ef4444', x: 'band' },
      { n: ['شيرازي', 'Persian'], a: '#e7e5e4', b: '#fafaf9', c: '#a8a29e', x: 'scarf' }, { n: ['مصري', 'Mau'], a: '#a3a3a3', b: '#f5f5f4', c: '#166534' },
      { n: ['فضاء', 'Space'], a: '#1e1b4b', b: '#818cf8', c: '#f0abfc', x: 'shades' }, { n: ['ملكة', 'Queen'], a: '#fde68a', b: '#fffbeb', c: '#be123c', x: 'crown' },
      { n: ['نمر', 'Tiger'], a: '#ea580c', b: '#fed7aa', c: '#1c1917' }, { n: ['نعناع', 'Mint'], a: '#86efac', b: '#f0fdf4', c: '#15803d' },
      { n: ['شبح', 'Ghost'], a: '#cbd5e1', b: '#f8fafc', c: '#6366f1', x: 'band' }] },
    { k: 'badger', ic: '🦡', n: ['غرير العسل', 'Honey badger'], skins: [
      { n: ['الأصلي', 'Classic'], a: '#1f2937', b: '#e5e7eb', c: '#111827' }, { n: ['عسل', 'Honey'], a: '#78350f', b: '#fde68a', c: '#f59e0b' },
      { n: ['تلج', 'Snow'], a: '#64748b', b: '#ffffff', c: '#38bdf8' }, { n: ['غضبان', 'Angry'], a: '#450a0a', b: '#fecaca', c: '#ef4444', x: 'band' },
      { n: ['ملك', 'King'], a: '#1e1b4b', b: '#fef3c7', c: '#facc15', x: 'crown' },
      { n: ['نينجا', 'Ninja'], a: '#0f172a', b: '#334155', c: '#ef4444', x: 'band' }, { n: ['صحراوي', 'Sand'], a: '#a16207', b: '#fde68a', c: '#713f12', x: 'scarf' },
      { n: ['نيون', 'Neon'], a: '#0f172a', b: '#22d3ee', c: '#a3e635', x: 'shades' }, { n: ['غابة', 'Forest'], a: '#14532d', b: '#bbf7d0', c: '#365314' },
      { n: ['بحر', 'Ocean'], a: '#1e3a8a', b: '#bae6fd', c: '#0ea5e9' }, { n: ['ورد', 'Rose'], a: '#831843', b: '#fbcfe8', c: '#f43f5e' }] },
    { k: 'lion', ic: '🦁', n: ['الأسد', 'Lion'], skins: [
      { n: ['الأصلي', 'Classic'], a: '#fbbf24', b: '#fef3c7', c: '#b45309' }, { n: ['أبيض', 'White'], a: '#f1f5f9', b: '#ffffff', c: '#cbd5e1' },
      { n: ['أسود', 'Black'], a: '#374151', b: '#6b7280', c: '#111827' }, { n: ['نار', 'Fire'], a: '#f97316', b: '#fde68a', c: '#dc2626' },
      { n: ['ملك الغابة', 'Jungle king'], a: '#eab308', b: '#fef9c3', c: '#7c2d12', x: 'crown' }, { n: ['مجرّة', 'Galaxy'], a: '#6366f1', b: '#c7d2fe', c: '#ec4899', x: 'shades' },
      { n: ['أبو الهول', 'Sphinx'], a: '#d4a373', b: '#faedcd', c: '#1e3a8a', x: 'crown' }, { n: ['تلج', 'Snow'], a: '#e0f2fe', b: '#ffffff', c: '#38bdf8', x: 'scarf' },
      { n: ['ليلي', 'Night'], a: '#312e81', b: '#a5b4fc', c: '#fde047' }, { n: ['زمرد', 'Emerald'], a: '#059669', b: '#d1fae5', c: '#064e3b' },
      { n: ['محارب', 'Warrior'], a: '#9a3412', b: '#fdba74', c: '#1c1917', x: 'band' }, { n: ['بركان', 'Volcano'], a: '#292524', b: '#f97316', c: '#facc15' },
      { n: ['قطني', 'Cotton'], a: '#fae8ff', b: '#ffffff', c: '#c026d3' }] },
    { k: 'mine', ic: '✏️', n: ['رسمتي', 'My drawing'] },
    { k: 'pixel', ic: '🟦', n: ['بكسلات متحركة', 'Pixel animation'] }];
  function kind(k) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i].k === k) return KINDS[i]; return KINDS[0]; }
  function get() { var o = {}; try { o = JSON.parse(localStorage.getItem('ds_char2d') || '{}') || {}; } catch (e) {} if (!o.k) o.k = 'game'; if (!o.s) o.s = {}; return o; }
  var ST = get(), IMG = null;
  function loadImg() { IMG = null; try { var d = localStorage.getItem('ds_char2d_img'); if (d) { IMG = new Image(); IMG.src = d; } } catch (e) {} }
  loadImg();
  function needAnim(cb) { if (window.DSAnim) return cb && cb(); var me = document.querySelector('script[src*="ds_char2d.js"]'), s = document.createElement('script'); s.src = (me ? me.src.replace(/ds_char2d\.js.*$/, '') : '../assets/js/') + 'ds_anim.js?v=V03'; s.onload = function () { cb && cb(); }; document.head.appendChild(s); }
  try { if (localStorage.getItem('ds_px_anim')) needAnim(); } catch (e) {}
  function pxOk() { return !!(window.DSAnim && DSAnim.has()); }
  function put() { try { localStorage.setItem('ds_char2d', JSON.stringify(ST)); } catch (e) {} }
  function skinOf(K) { return K.skins[Math.min(K.skins.length - 1, ST.s[K.k] || 0)]; }

  // ---------- drawing helpers: cartoon fill + dark outline (unit space: feet at 0,0 · about 100 tall · looking right) ----------
  function ink(c, w) { c.lineWidth = w || 3.5; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  function blob(c, x, y, rx, ry, f, w, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.283); c.fillStyle = f; c.fill(); if (w !== 0) ink(c, w); }
  function poly(c, pts, f, w) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = f; c.fill(); if (w !== 0) ink(c, w); }
  function leg(c, x, y, len, sw, f, w) { c.save(); c.translate(x, y); c.rotate(sw); c.beginPath(); if (c.roundRect) c.roundRect(-5, 0, 10, len, 5); else c.rect(-5, 0, 10, len); c.fillStyle = f; c.fill(); ink(c, w || 3); c.restore(); }
  function eye(c, x, y, r) { blob(c, x, y, r, r, '#fff', 2); c.beginPath(); c.arc(x + r * 0.3, y, r * 0.5, 0, 6.283); c.fillStyle = INK; c.fill(); }
  function extra(c, S, hx, hy, hr) {   // skin extras on the head: crown, sunglasses, headband, scarf
    if (S.x === 'crown') poly(c, [hx - hr * 0.7, hy - hr * 0.8, hx - hr * 0.8, hy - hr * 1.6, hx - hr * 0.3, hy - hr * 1.15, hx, hy - hr * 1.75, hx + hr * 0.3, hy - hr * 1.15, hx + hr * 0.8, hy - hr * 1.6, hx + hr * 0.7, hy - hr * 0.8], '#facc15', 2.5);
    if (S.x === 'shades') { c.beginPath(); if (c.roundRect) c.roundRect(hx - hr * 0.2, hy - hr * 0.45, hr * 1.25, hr * 0.5, 3); else c.rect(hx - hr * 0.2, hy - hr * 0.45, hr * 1.25, hr * 0.5); c.fillStyle = '#0b0b12'; c.fill(); }
    if (S.x === 'band') { c.beginPath(); c.moveTo(hx - hr, hy - hr * 0.45); c.lineTo(hx + hr, hy - hr * 0.6); c.lineWidth = 5; c.strokeStyle = S.c; c.stroke(); c.beginPath(); c.moveTo(hx - hr, hy - hr * 0.45); c.lineTo(hx - hr * 1.7, hy - hr * 0.1); c.lineWidth = 4; c.stroke(); }
    if (S.x === 'scarf') { c.beginPath(); c.moveTo(hx - hr * 0.8, hy + hr * 0.75); c.lineTo(hx + hr * 0.7, hy + hr * 0.85); c.lineWidth = 7; c.strokeStyle = '#ef4444'; c.lineCap = 'round'; c.stroke(); }
  }
  var ART = {
    dino: function (c, S, w, air) {
      var s = air ? 0.5 : Math.sin(w) * 0.55, tw = Math.sin(w * 0.5) * 4;
      c.beginPath(); c.moveTo(-10, -44); c.quadraticCurveTo(-46, -40 + tw, -58, -16 + tw); c.quadraticCurveTo(-36, -22, -8, -20); c.closePath(); c.fillStyle = S.a; c.fill(); ink(c);   // tail
      leg(c, -8, -24, 24, s, S.c); leg(c, 8, -24, 24, -s, S.a);
      blob(c, 0, -42, 21, 24, S.a); blob(c, 5, -36, 11, 15, S.b, 0);
      for (var i = 0; i < 4; i++) poly(c, [-16 - i * 1.5, -60 + i * 9, -27 - i * 1.5, -62 + i * 9, -18 - i * 1.5, -51 + i * 9], S.c, 2.2);   // back plates
      leg(c, 14, -50, 13, -0.9 + s * 0.3, S.a, 2.5);   // little arm
      blob(c, 10, -78, 19, 16, S.a); blob(c, 26, -72, 13, 10, S.a);   // head + snout
      c.beginPath(); c.moveTo(18, -67); c.lineTo(36, -68); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(34, -76, 1.4, 0, 6.283); c.fillStyle = INK; c.fill();
      eye(c, 12, -82, 5.5); extra(c, S, 10, -78, 17);
    },
    cat: function (c, S, w, air) {
      var s = air ? 0.5 : Math.sin(w) * 0.5, tw = Math.sin(w * 0.6) * 5;
      c.beginPath(); c.moveTo(-14, -26); c.quadraticCurveTo(-44, -30, -38 + tw, -66); c.lineWidth = 9; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.strokeStyle = S.a; c.stroke();   // tail
      leg(c, -8, -24, 24, s, S.c); leg(c, 8, -24, 24, -s, S.a);
      blob(c, 0, -40, 17, 22, S.a); blob(c, 4, -36, 9, 14, S.b, 0);
      leg(c, 10, -50, 16, -0.7 + s * 0.4, S.a, 2.5);
      poly(c, [-8, -86, -12, -106, 4, -92], S.a, 3); poly(c, [14, -90, 24, -106, 26, -86], S.a, 3); poly(c, [16, -92, 22, -101, 23, -90], '#fda4af', 0);   // ears
      blob(c, 8, -74, 21, 18, S.a); blob(c, 18, -68, 9, 7, S.b, 0);
      eye(c, 6, -78, 5); eye(c, 20, -78, 4.5);
      poly(c, [22, -71, 27, -71, 24.5, -67], '#f472b6', 1.5);
      c.lineWidth = 1.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(24, -67); c.lineTo(40, -70); c.moveTo(24, -66); c.lineTo(40, -63); c.moveTo(12, -66); c.lineTo(-2, -64); c.stroke();
      extra(c, S, 8, -74, 19);
    },
    badger: function (c, S, w, air) {   // low and long, a white cape from the head to the tail
      var s = air ? 0.5 : Math.sin(w) * 0.6;
      [-22, -10, 12, 24].forEach(function (x, i) { leg(c, x, -20, 20, (i % 2 ? s : -s), S.c); });
      poly(c, [-34, -34, -52, -30, -36, -22], S.b, 3);   // tail
      blob(c, 0, -34, 36, 19, S.a);
      c.save(); c.beginPath(); c.ellipse(0, -34, 36, 19, 0, 0, 6.283); c.clip(); c.fillStyle = S.b; c.fillRect(-40, -56, 80, 17); c.restore();
      c.beginPath(); c.ellipse(0, -34, 36, 19, 0, 0, 6.283); ink(c);
      blob(c, 34, -42, 17, 14, S.a);
      c.save(); c.beginPath(); c.ellipse(34, -42, 17, 14, 0, 0, 6.283); c.clip(); c.fillStyle = S.b; c.fillRect(14, -58, 40, 12); c.restore();
      c.beginPath(); c.ellipse(34, -42, 17, 14, 0, 0, 6.283); ink(c);
      blob(c, 26, -54, 4, 4, S.a, 2); blob(c, 49, -38, 3.2, 3, INK, 0);
      eye(c, 38, -44, 4); c.beginPath(); c.moveTo(32, -50); c.lineTo(42, -47); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();   // angry brow
      poly(c, [40, -33, 43, -28, 46, -33], '#fff', 1.2);
      extra(c, S, 34, -42, 15);
    },
    lion: function (c, S, w, air) {
      var s = air ? 0.5 : Math.sin(w) * 0.6, tw = Math.sin(w * 0.6) * 5;
      c.beginPath(); c.moveTo(-30, -44); c.quadraticCurveTo(-54, -50, -50 + tw, -70); c.lineWidth = 7; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = S.a; c.stroke();
      blob(c, -50 + tw, -72, 6, 7, S.c, 2.5);
      [-22, -10, 10, 22].forEach(function (x, i) { leg(c, x, -28, 28, (i % 2 ? s : -s), i < 2 ? S.a : S.a); });
      blob(c, -2, -44, 32, 19, S.a); blob(c, 0, -38, 18, 9, S.b, 0);
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283 + Math.sin(w * 0.5 + i) * 0.04; blob(c, 28 + Math.cos(a) * 19, -64 + Math.sin(a) * 19, 9, 9, S.c, 2.2); }   // mane
      blob(c, 28, -64, 18, 17, S.a); blob(c, 36, -57, 9, 7, S.b, 0);
      blob(c, 18, -82, 5, 5, S.a, 2.5); blob(c, 36, -83, 5, 5, S.a, 2.5);
      eye(c, 24, -68, 4.2); eye(c, 36, -68, 4);
      poly(c, [37, -60, 43, -60, 40, -56], '#7c2d12', 1.5);
      c.beginPath(); c.moveTo(40, -56); c.quadraticCurveTo(38, -51, 33, -52); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
      extra(c, S, 28, -66, 17);
    }
  };
  // returns false when the game should draw its own hero
  function draw(cx, x, y, h, o) {
    o = o || {}; var k = o.kind || ST.k; if (k === 'game') return false;
    var face = o.face < 0 ? -1 : 1, w = o.walk || 0, air = !!o.air;
    if (k === 'mine') {
      if (!IMG || !IMG.complete || !IMG.naturalWidth) return false;
      var hs = h * 1.12, bob = air ? 0 : Math.abs(Math.sin(w)) * h * 0.03;
      cx.save(); cx.translate(x, y - bob); cx.scale(face, 1); if (!air && w) cx.rotate(Math.sin(w) * 0.05); cx.drawImage(IMG, -hs / 2, -hs * 0.97, hs, hs); cx.restore(); return true;
    }
    if (k === 'pixel') {   // your own frames: jump in the air, walk when moving, idle when standing (o.anim picks any other move)
      if (!pxOk()) return false; var mv = o.anim && DSAnim.hasMove && DSAnim.hasMove(o.anim) ? o.anim : null, fr = DSAnim.frame(mv || (air ? 'jump' : w ? 'walk' : 'idle')); if (!fr) return false;
      var ps = h * 1.12, sm = cx.imageSmoothingEnabled; cx.save(); cx.translate(x, y); cx.scale(face, 1); cx.imageSmoothingEnabled = false; cx.drawImage(fr, -ps / 2, -ps, ps, ps); cx.restore(); cx.imageSmoothingEnabled = sm; return true;
    }
    var K = kind(k); if (!ART[k]) return false;
    var S = o.skin != null ? K.skins[o.skin] : skinOf(K), sc = h / 100;
    cx.save(); cx.translate(x, y); cx.scale(sc * face, sc);
    if (o.shadow !== false) { cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 1, 26, 5, 0, 0, 6.283); cx.fill(); }
    if (!air && w) cx.translate(0, -Math.abs(Math.sin(w)) * 2.5);
    ART[k](cx, S, w, air); cx.restore(); return true;
  }

  // ---------- the picker ----------
  var box = null, raf = 0;
  function css() {
    if (document.getElementById('dsCharCss')) return; var s = document.createElement('style'); s.id = 'dsCharCss';
    s.textContent = '#dsChar{position:fixed;inset:0;z-index:2147483300;background:rgba(5,8,20,.92);display:flex;align-items:center;justify-content:center;font-family:Cairo,system-ui,sans-serif;color:#fff;padding:10px}' +
      '#dsChar .card{background:#0f172a;border:1px solid #334155;border-radius:18px;max-width:560px;width:100%;max-height:96vh;overflow:auto;padding:14px}' +
      '#dsChar h3{margin:0 0 4px;font-size:19px}#dsChar p{margin:0 0 10px;opacity:.75;font-size:13px}' +
      '#dsChar .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#dsChar .it{background:#1e293b;border:2px solid transparent;border-radius:14px;padding:6px 4px;text-align:center;cursor:pointer;color:#fff;font:800 13px inherit}' +
      '#dsChar .it.on{border-color:#22c55e;background:#14532d}#dsChar .it canvas{width:100%;max-width:110px;aspect-ratio:1;display:block;margin:0 auto}' +
      '#dsChar .sk{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#dsChar .sk button{border:2px solid #334155;background:#1e293b;color:#fff;border-radius:999px;padding:6px 12px;font:800 13px inherit;cursor:pointer}#dsChar .sk button.on{border-color:#facc15;background:#713f12}' +
      '#dsChar .row{display:flex;gap:8px;margin-top:10px}#dsChar .row button{flex:1;border:0;border-radius:12px;padding:11px;font:900 15px inherit;color:#fff;background:#334155;cursor:pointer}#dsChar .row .ok{background:#16a34a}' +
      '#dsCharFab{position:fixed;z-index:2147483000;left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(15,23,42,.8);font-size:20px;cursor:pointer}';
    document.head.appendChild(s);
  }
  function needDraw(cb) { if (window.DSDraw) return cb(); var me = document.querySelector('script[src*="ds_char2d.js"]'), s = document.createElement('script'); s.src = (me ? me.src.replace(/ds_char2d\.js.*$/, '') : '../assets/js/') + 'ds_draw.js?v=V02'; s.onload = cb; document.head.appendChild(s); }
  function drawMine() {
    needDraw(function () {
      window.DSDraw.open({ w: 480, h: 480, bg: null, start: IMG && IMG.naturalWidth ? IMG : null, title: T('ارسم شخصيتك — باصّة يمين', 'Draw your hero — looking right'),
        lines: [[0.05, T('أعلى الراس', 'top of the head')], [0.97, T('الرجلين', 'feet')]],
        onDone: function (cv) { try { localStorage.setItem('ds_char2d_img', cv.toDataURL('image/png')); } catch (e) { alert(T('مفيش مساحة على الجهاز للرسمة', 'No space on this phone for the drawing')); return; } loadImg(); ST.k = 'mine'; put(); if (box) paint(); fire(); } });
    });
  }
  function editAnim() { needAnim(function () { DSAnim.open({ onDone: function () { ST.k = 'pixel'; put(); if (box) paint(); fire(); } }); }); }
  function fire() { try { window.dispatchEvent(new CustomEvent('ds-char', { detail: ST })); } catch (e) {} }
  function paint() {
    var K = kind(ST.k);
    box.querySelector('.grid').innerHTML = KINDS.map(function (q) { return '<button type="button" class="it' + (q.k === ST.k ? ' on' : '') + '" data-k="' + q.k + '"><canvas width="160" height="160" data-k="' + q.k + '"></canvas>' + q.ic + ' ' + T(q.n[0], q.n[1]) + '</button>'; }).join('');
    box.querySelector('.sk').innerHTML = K.skins ? K.skins.map(function (s, i) { return '<button type="button" data-s="' + i + '" class="' + ((ST.s[K.k] || 0) === i ? 'on' : '') + '"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:' + s.a + ';border:2px solid ' + s.c + ';vertical-align:-1px"></span> ' + T(s.n[0], s.n[1]) + '</button>'; }).join('')
      : ST.k === 'mine' ? '<button type="button" data-draw="1">✏️ ' + (IMG ? T('عدّل الرسمة', 'Edit the drawing') : T('ارسم دلوقتي', 'Draw now')) + '</button>'
      : ST.k === 'pixel' ? '<button type="button" data-anim="1">🎞 ' + (pxOk() ? T('عدّل الأنيميشن', 'Edit the animation') : T('اعمل الأنيميشن', 'Make the animation')) + '</button>' : '';
  }
  function tick() {
    if (!box) return; raf = requestAnimationFrame(tick); var w = performance.now() / 110;
    box.querySelectorAll('canvas[data-k]').forEach(function (cv) {
      var c = cv.getContext('2d'), k = cv.dataset.k; c.clearRect(0, 0, 160, 160);
      if (k === 'game') { c.font = '70px system-ui'; c.textAlign = 'center'; c.fillText('🎮', 80, 105); return; }
      if (!draw(c, 80, 140, k === 'badger' ? 150 : 118, { kind: k, walk: w, face: 1 })) { c.font = '64px system-ui'; c.textAlign = 'center'; c.fillText(k === 'pixel' ? '🟦' : '✏️', 80, 100); }
    });
  }
  function open() {
    if (box) return; css(); ST = get();
    box = document.createElement('div'); box.id = 'dsChar'; box.dir = EN ? 'ltr' : 'rtl';
    box.innerHTML = '<div class="card"><h3>🎭 ' + T('شخصيتي في الألعاب 2D', 'My hero in the 2D games') + '</h3><p>' + T('اختار شخصية جاهزة وسكن ليها، أو ارسم شخصيتك بإيدك. بتتحفظ وبتظهر في كل لعبة 2D.', 'Pick a ready hero and a skin, or draw your own. It is saved and shows in every 2D game.') + '</p><div class="grid"></div><div class="sk"></div><div class="row"><button type="button" class="ok" data-x="1">✅ ' + T('تمام', 'Done') + '</button></div></div>';
    document.body.appendChild(box); paint(); tick();
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-k],[data-s],[data-draw],[data-anim],[data-x]'); if (e.target === box || (t && t.dataset.x)) return close();
      if (!t) return;
      if (t.dataset.draw) return drawMine();
      if (t.dataset.anim) return editAnim();
      if (t.dataset.s != null) { ST.s[ST.k] = +t.dataset.s; put(); paint(); fire(); return; }
      if (t.dataset.k) { if (t.dataset.k === 'pixel' && !pxOk()) { ST.k = 'pixel'; paint(); return editAnim(); } if (t.dataset.k === 'mine' && !IMG) { ST.k = 'mine'; paint(); return drawMine(); } ST.k = t.dataset.k; put(); paint(); fire(); }
    });
  }
  function close() { if (!box) return; cancelAnimationFrame(raf); box.remove(); box = null; if ((ST.k === 'mine' && !IMG) || (ST.k === 'pixel' && !pxOk())) { ST.k = 'game'; put(); } }

  // ---------- a way in from every game: a 🎭 button in the game bar, or a small corner button ----------
  function hook() {
    if (window.DS_CHAR_NOBTN) return;
    var n = 0; function f() {   // the bar is rebuilt now and then (language, side) — keep the button in it
      var d = document.getElementById('dsDock'), fb = document.getElementById('dsCharFab');
      if (d) { if (fb) fb.remove(); if (d.querySelector('[data-d=ch]')) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'x'; b.dataset.d = 'ch'; b.title = T('شخصيتي', 'My hero'); b.setAttribute('aria-label', b.title); b.textContent = '🎭'; b.style.fontSize = '20px'; b.addEventListener('click', function (e) { e.stopPropagation(); open(); }); d.appendChild(b); return; }
      if (++n < 4 || fb || !document.body) return;
      css(); fb = document.createElement('button'); fb.id = 'dsCharFab'; fb.type = 'button'; fb.title = T('شخصيتي', 'My hero'); fb.textContent = '🎭'; fb.onclick = open; document.body.appendChild(fb);
    }
    f(); setInterval(f, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  window.DSChar = { draw: draw, open: open, close: close, kinds: KINDS, state: function () { return ST; }, active: function () { return ST.k !== 'game' && (ST.k !== 'mine' || !!(IMG && IMG.naturalWidth)) && (ST.k !== 'pixel' || pxOk()); } };
})();
