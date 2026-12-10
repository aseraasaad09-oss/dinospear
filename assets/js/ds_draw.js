/* DINOSPEAR DRAW V03 (stage 27): 〰️ smooth lines (steady hand, saved in ds_draw_smooth), pen pressure, every in-between point on fast strokes.
   DINOSPEAR DRAW V02 (9/12): + mirror (symmetry), spray, rainbow, glow brushes, opacity, redo, guide layer (o.guide image + o.lines heights).
   DINOSPEAR DRAW V01 (9/12) — one drawing tool for the whole app.
   DSDraw.open({ w, h, bg, under, title, onDone(canvas) })
     w,h   : size of the drawing (default 720x720)
     bg    : background colour, or null for transparent (a layer on top of a video)
     under : an image/canvas/video frame shown under the drawing (not saved unless bake:true)
   Tools: pen, line, ARROW, rectangle, circle, BARREL, star, heart, speech bubble, text, eraser, fill; colours, size, undo, clear. */
(function () {
  if (window.DSDraw) return;
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var TOOLS = [['pen', '✏️'], ['spray', '🌫️'], ['rainbow', '🌈'], ['glow', '✨'], ['line', '📏'], ['arrow', '➡️'], ['rect', '⬜'], ['circle', '⭕'], ['barrel', '🛢️'], ['star', '⭐'], ['heart', '❤️'], ['bubble', '💬'], ['text', '🔤'], ['erase', '🧽'], ['fill', '🪣']];
  var COLS = ['#111827', '#ffffff', '#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#a16207', '#64748b'];
  var css = '#dsDraw{position:fixed;inset:0;z-index:2147483400;background:#0b1020;display:flex;flex-direction:column;font-family:Cairo,system-ui,sans-serif;color:#fff;touch-action:none}' +
    '#dsDraw .top{display:flex;gap:6px;align-items:center;padding:8px;padding-top:max(8px,env(safe-area-inset-top))}#dsDraw .top b{flex:1;font-size:16px}' +
    '#dsDraw button{border:0;border-radius:10px;background:#1e293b;color:#fff;font:800 14px inherit;padding:8px 10px;cursor:pointer;min-width:40px}#dsDraw button.on{background:#7c3aed}#dsDraw button.ok{background:#16a34a}' +
    '#dsDraw .top,#dsDraw .bar{flex:none;position:static;inset:auto;transform:none}#dsDraw .stage{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;padding:6px}#dsDraw .wrap{position:relative;max-width:100%;max-height:100%}' +
    '#dsDraw canvas{display:block;max-width:100%;max-height:calc(100vh - 260px);border-radius:12px;background-image:linear-gradient(45deg,#1e293b 25%,transparent 25%),linear-gradient(-45deg,#1e293b 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#1e293b 75%),linear-gradient(-45deg,transparent 75%,#1e293b 75%);background-size:20px 20px;background-color:#334155}' +
    '#dsDraw .wrap canvas+canvas{position:absolute;inset:0;width:100%;height:100%;background:none}' +
    '#dsDraw .bar{display:flex;gap:5px;overflow-x:auto;padding:6px 8px}#dsDraw .cols i{flex:none;width:30px;height:30px;border-radius:50%;border:3px solid #0b1020;cursor:pointer}#dsDraw .cols i.on{border-color:#fff}' +
    '#dsDraw input[type=range]{flex:1;min-width:100px}';
  function open(o) {
    o = o || {};
    if (!document.getElementById('dsDrawCss')) { var s = document.createElement('style'); s.id = 'dsDrawCss'; s.textContent = css; document.head.appendChild(s); }
    var W = o.w || 720, H = o.h || 720, tool = 'pen', col = o.col || '#ef4444', size = 8, hist = [], redo = [], mirror = !!o.mirror, alpha = 1, hue = 0, smooth = (function () { try { return localStorage.getItem('ds_draw_smooth') !== '0'; } catch (e) { return true; } })(), pr = 1;
    var box = document.createElement('div'); box.id = 'dsDraw'; box.dir = EN() ? 'ltr' : 'rtl';
    box.innerHTML = '<div class="top"><button data-x>✕</button><b>🎨 ' + (o.title || T('ارسم', 'Draw')) + '</b><button data-sm title="smooth"' + (smooth ? ' class="on"' : '') + '>〰️</button><button data-m title="mirror"' + (mirror ? ' class="on"' : '') + '>🪞</button><button data-u>↩️</button><button data-r>↪️</button><button data-c>🗑</button><button class="ok" data-ok>✓ ' + T('تمام', 'Done') + '</button></div>' +
      '<div class="stage"><div class="wrap"><canvas width="' + W + '" height="' + H + '"></canvas><canvas width="' + W + '" height="' + H + '"></canvas><canvas class="gd" width="' + W + '" height="' + H + '" style="pointer-events:none;opacity:.32"></canvas></div></div>' +
      '<div class="bar tools">' + TOOLS.map(function (t) { return '<button data-t="' + t[0] + '"' + (t[0] === tool ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="bar cols">' + COLS.map(function (c) { return '<i data-col="' + c + '" style="background:' + c + '"' + (c === col ? ' class="on"' : '') + '></i>'; }).join('') + '<input type="color" value="#ef4444" data-pick style="width:34px;height:30px;border:0;background:none"></div>' +
      '<div class="bar"><span>✒️</span><input type="range" min="2" max="60" value="8" data-sz><span data-szv>8</span><span>💧</span><input type="range" min="10" max="100" value="100" data-al></div>';
    document.body.appendChild(box);
    var cv = box.querySelectorAll('canvas'), g = cv[0].getContext('2d'), prev = cv[1], pg = prev.getContext('2d');
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
    var gd = box.querySelector('.gd'); if (o.guide || o.lines) { var gg = gd.getContext('2d'); if (o.guide) try { gg.save(); if (o.guideFlip) { gg.translate(W, 0); gg.scale(-1, 1); } gg.drawImage(o.guide, 0, 0, W, H); gg.restore(); } catch (e) {}
      (o.lines || []).forEach(function (l) { gg.strokeStyle = '#facc15'; gg.lineWidth = 3; gg.setLineDash([12, 10]); gg.beginPath(); gg.moveTo(0, l[0] * H); gg.lineTo(W, l[0] * H); gg.stroke(); gg.setLineDash([]); gg.fillStyle = '#facc15'; gg.font = '800 ' + Math.round(H / 26) + 'px Cairo,system-ui'; gg.fillText(l[1] || '', 8, l[0] * H - 6); }); }
    if (o.under) { try { cv[0].style.backgroundImage = 'none'; cv[0].style.background = '#000'; prev.style.background = 'none'; var u = document.createElement('canvas'); u.width = W; u.height = H; u.getContext('2d').drawImage(o.under, 0, 0, W, H); cv[0].style.backgroundImage = 'url(' + u.toDataURL('image/jpeg', .8) + ')'; cv[0].style.backgroundSize = '100% 100%'; } catch (e) {} }
    if (o.start) { try { g.drawImage(o.start, 0, 0, W, H); } catch (e) {} }
    function snap() { hist.push(g.getImageData(0, 0, W, H)); if (hist.length > 30) hist.shift(); redo = []; }
    function pos(e) { var r = prev.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
    function style(c) { c.strokeStyle = c.fillStyle = col; c.lineWidth = size; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = alpha; }
    function shape(c, a, b) {
      style(c); var x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
      c.beginPath();
      if (tool === 'line') { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      else if (tool === 'arrow') {
        var ang = Math.atan2(b.y - a.y, b.x - a.x), hl = Math.max(18, size * 3.2);
        c.moveTo(a.x, a.y); c.lineTo(b.x - Math.cos(ang) * hl * .6, b.y - Math.sin(ang) * hl * .6); c.stroke();
        c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - hl * Math.cos(ang - .45), b.y - hl * Math.sin(ang - .45)); c.lineTo(b.x - hl * Math.cos(ang + .45), b.y - hl * Math.sin(ang + .45)); c.closePath(); c.fill();
      }
      else if (tool === 'rect') { c.strokeRect(x, y, w, h); }
      else if (tool === 'circle') { c.ellipse(x + w / 2, y + h / 2, w / 2 + .1, h / 2 + .1, 0, 0, Math.PI * 2); c.stroke(); }
      else if (tool === 'barrel') {   // a barrel: body, top/bottom ellipses and two hoops
        var ry = Math.max(6, h * .1); c.save(); c.lineWidth = Math.max(2, size / 2);
        c.fillStyle = col; c.globalAlpha = .35; c.beginPath(); c.moveTo(x, y + ry); c.bezierCurveTo(x - w * .08, y + h / 2, x - w * .08, y + h / 2, x, y + h - ry); c.lineTo(x + w, y + h - ry); c.bezierCurveTo(x + w * 1.08, y + h / 2, x + w * 1.08, y + h / 2, x + w, y + ry); c.closePath(); c.fill(); c.globalAlpha = 1; c.stroke();
        c.beginPath(); c.ellipse(x + w / 2, y + ry, w / 2, ry, 0, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.ellipse(x + w / 2, y + h - ry, w / 2, ry, 0, 0, Math.PI); c.stroke();
        [.33, .66].forEach(function (k) { c.beginPath(); c.ellipse(x + w / 2, y + h * k, w / 2 * 1.06, ry, 0, 0, Math.PI); c.stroke(); });
        c.restore();
      }
      else if (tool === 'star') { var cx = x + w / 2, cy = y + h / 2, R = Math.max(w, h) / 2; for (var i = 0; i < 10; i++) { var rr = i % 2 ? R * .45 : R, an = -Math.PI / 2 + i * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](cx + rr * Math.cos(an), cy + rr * Math.sin(an)); } c.closePath(); c.fill(); }
      else if (tool === 'heart') { c.moveTo(x + w / 2, y + h); c.bezierCurveTo(x - w * .1, y + h * .55, x, y, x + w / 2, y + h * .28); c.bezierCurveTo(x + w, y, x + w * 1.1, y + h * .55, x + w / 2, y + h); c.fill(); }
      else if (tool === 'bubble') { var r = Math.min(24, w / 4, h / 4); c.save(); c.fillStyle = '#fff'; c.strokeStyle = col; c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h * .8, x, y + h * .8, r); c.lineTo(x + w * .35, y + h * .8); c.lineTo(x + w * .2, y + h); c.lineTo(x + w * .22, y + h * .8); c.arcTo(x, y + h * .8, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    }
    function flood(p) {
      var d = g.getImageData(0, 0, W, H), a = d.data, x0 = Math.floor(p.x), y0 = Math.floor(p.y), i0 = (y0 * W + x0) * 4, t = [a[i0], a[i0 + 1], a[i0 + 2], a[i0 + 3]];
      var c = col.match(/\w\w/g).map(function (h) { return parseInt(h, 16); }); c.push(255);
      if (t.every(function (v, k) { return Math.abs(v - c[k]) < 4; })) return;
      var st = [[x0, y0]], seen = new Uint8Array(W * H), same = function (i) { return Math.abs(a[i] - t[0]) < 40 && Math.abs(a[i + 1] - t[1]) < 40 && Math.abs(a[i + 2] - t[2]) < 40 && Math.abs(a[i + 3] - t[3]) < 40; };
      while (st.length) { var q = st.pop(), x = q[0], y = q[1]; if (x < 0 || y < 0 || x >= W || y >= H) continue; var j = y * W + x; if (seen[j]) continue; seen[j] = 1; var i = j * 4; if (!same(i)) continue; a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; a[i + 3] = 255; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      g.putImageData(d, 0, 0);
    }
    function stroke(a, b) {   // V02 brushes
      style(g); g.globalCompositeOperation = tool === 'erase' ? 'destination-out' : 'source-over';
      if (tool === 'spray') { var n = Math.round(size * 1.6); for (var k = 0; k < n; k++) { var an = Math.random() * 6.283, r = Math.random() * size * 1.4, f = Math.random(); g.fillRect(a.x + (b.x - a.x) * f + Math.cos(an) * r, a.y + (b.y - a.y) * f + Math.sin(an) * r, 1.6, 1.6); } }
      else { if (tool === 'rainbow') { hue = (hue + 6) % 360; g.strokeStyle = 'hsl(' + hue + ',95%,55%)'; } if (tool === 'glow') { g.shadowColor = col; g.shadowBlur = size * 1.6; g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, size * 0.45); }
        if (tool !== 'glow' && pr !== 1) g.lineWidth = Math.max(1, g.lineWidth * pr);
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.shadowBlur = 0; }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    var down = null, last = null;
    prev.addEventListener('pointerdown', function (e) {
      prev.setPointerCapture(e.pointerId); var p = pos(e);
      if (tool === 'fill') { snap(); flood(p); if (mirror) flood({ x: W - 1 - p.x, y: p.y }); return; }
      if (tool === 'text') { var tx = prompt(T('اكتب الكلام', 'Type the text')); if (!tx) return; snap(); style(g); g.font = '900 ' + Math.max(18, size * 4) + 'px Cairo,system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = Math.max(3, size / 2); g.strokeStyle = col === '#ffffff' ? '#111' : '#fff'; g.strokeText(tx, p.x, p.y); g.fillText(tx, p.x, p.y); return; }
      snap(); down = p; last = p;
    });
    prev.addEventListener('pointermove', function (e) {
      if (!down) return; var p = pos(e);
      if (tool === 'pen' || tool === 'erase' || tool === 'spray' || tool === 'rainbow' || tool === 'glow') {
        // V03: every in-between point (fast strokes on phones stay round), pen pressure, and 〰️ smoothing (a steady hand)
        var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs = [e];
        evs.forEach(function (ev) { var q = pos(ev); pr = ev.pointerType === 'pen' && ev.pressure > 0 ? 0.35 + ev.pressure * 1.3 : 1;
          if (smooth) q = { x: last.x + (q.x - last.x) * 0.4, y: last.y + (q.y - last.y) * 0.4 };
          stroke(last, q); if (mirror) stroke({ x: W - last.x, y: last.y }, { x: W - q.x, y: q.y }); last = q; }); }
      else { pg.clearRect(0, 0, W, H); shape(pg, down, p); }
    });
    function up(e) { if (!down) return; var p = pos(e); pg.clearRect(0, 0, W, H); if (smooth && last && /^(pen|erase|rainbow)$/.test(tool)) { stroke(last, p); if (mirror) stroke({ x: W - last.x, y: last.y }, { x: W - p.x, y: p.y }); } pr = 1; if (!/^(pen|erase|spray|rainbow|glow)$/.test(tool)) { shape(g, down, p); if (mirror) shape(g, { x: W - down.x, y: down.y }, { x: W - p.x, y: p.y }); } g.globalAlpha = 1; down = null; }
    prev.addEventListener('pointerup', up); prev.addEventListener('pointercancel', up);
    box.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tool = b.getAttribute('data-t'); box.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    box.querySelectorAll('[data-col]').forEach(function (b) { b.onclick = function () { col = b.getAttribute('data-col'); box.querySelectorAll('[data-col]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    box.querySelector('[data-pick]').oninput = function () { col = this.value; };
    box.querySelector('[data-sz]').oninput = function () { size = +this.value; box.querySelector('[data-szv]').textContent = size; };
    box.querySelector('[data-u]').onclick = function () { var h = hist.pop(); if (h) { redo.push(g.getImageData(0, 0, W, H)); g.putImageData(h, 0, 0); } };
    box.querySelector('[data-r]').onclick = function () { var h = redo.pop(); if (h) { hist.push(g.getImageData(0, 0, W, H)); g.putImageData(h, 0, 0); } };
    box.querySelector('[data-sm]').onclick = function () { smooth = !smooth; this.classList.toggle('on', smooth); try { localStorage.setItem('ds_draw_smooth', smooth ? '1' : '0'); } catch (e) {} };
    box.querySelector('[data-m]').onclick = function () { mirror = !mirror; this.classList.toggle('on', mirror); };
    box.querySelector('[data-al]').oninput = function () { alpha = +this.value / 100; };
    box.querySelector('[data-c]').onclick = function () { snap(); g.clearRect(0, 0, W, H); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } };
    box.querySelector('[data-x]').onclick = function () { box.remove(); o.onCancel && o.onCancel(); };
    box.querySelector('[data-ok]').onclick = function () { box.remove(); o.onDone && o.onDone(cv[0]); };
    return { canvas: cv[0], close: function () { box.remove(); } };
  }
  window.DSDraw = { open: open };
})();
