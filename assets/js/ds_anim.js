/* DINOSPEAR PIXEL ANIMATOR V01 (9/12) — paint your hero in pixels and animate it, frame by frame.
   · an animation for every move: idle, walk, jump, attack, hurt + your own names
   · any number of frames, any speed (12 / 30 / 60 frames a second or the number you type)
   · tools: pen, eraser, fill, colour picker, SELECT → copy / cut / paste (also from one frame to another), mirror, flip, undo
   · frames: new, duplicate, delete, move, "make N frames", onion skin (see the frame before), live preview
   Saved on this phone: localStorage ds_px_anim = { n, anims: { idle: { fps, f: [png data URLs] } } }
   DSAnim.open({ onDone })  ·  DSAnim.has()  ·  DSAnim.frame(name, ms) -> canvas (or null)  — used by ds_char2d.js (the 🟦 hero). */
(function () {
  if (window.DSAnim) return;
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })(), T = function (a, e) { return EN ? e : a; };
  var BASE = [['idle', 'وقوف', 'Idle'], ['walk', 'مشي', 'Walk'], ['jump', 'نط', 'Jump'], ['attack', 'ضرب', 'Attack'], ['hurt', 'اتضرب', 'Hurt']];
  var PAL = ['#000000', '#ffffff', '#ef4444', '#f97316', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#a16207', '#f2c49b', '#64748b', '#1e293b'];
  var KEY = 'ds_px_anim', cache = null;
  function label(k) { for (var i = 0; i < BASE.length; i++) if (BASE[i][0] === k) return T(BASE[i][1], BASE[i][2]); return k; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  // ---------- playback (for the games) ----------
  function build() {
    cache = { n: 0, a: {} }; var d = read(); if (!d || !d.anims) return; cache.n = d.n;
    Object.keys(d.anims).forEach(function (k) { var A = d.anims[k]; if (!A.f || !A.f.length) return; cache.a[k] = { fps: A.fps || 8, f: A.f.map(function (src) { var c = document.createElement('canvas'); c.width = c.height = d.n; var im = new Image(); im.onload = function () { c.getContext('2d').drawImage(im, 0, 0); c.ok = 1; }; im.src = src; return c; }) }; });
  }
  function has() { if (!cache) build(); return Object.keys(cache.a).length > 0; }
  function frame(name, ms) {
    if (!cache) build(); var A = cache.a[name] || cache.a.idle || cache.a.walk || cache.a[Object.keys(cache.a)[0]]; if (!A) return null;
    var c = A.f[Math.floor((ms == null ? performance.now() : ms) / 1000 * A.fps) % A.f.length]; return c && c.ok ? c : (A.f[0].ok ? A.f[0] : null);
  }

  // ---------- the editor ----------
  var CSS = '#dsAn{position:fixed;inset:0;z-index:2147483350;background:#0b1020;color:#fff;font-family:Cairo,system-ui,sans-serif;display:flex;flex-direction:column;touch-action:none;user-select:none}' +
    '#dsAn button{border:2px solid transparent;border-radius:10px;background:#1e293b;color:#fff;font:800 13px inherit;padding:7px 9px;cursor:pointer;flex:none}#dsAn button.on{border-color:#22c55e;background:#14532d}#dsAn button.ok{background:#16a34a}#dsAn button:disabled{opacity:.35}' +
    '#dsAn .r{display:flex;gap:5px;align-items:center;padding:5px 8px;overflow-x:auto;flex:none}#dsAn .r b{font-size:15px;flex:1;white-space:nowrap}' +
    '#dsAn .mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:10px;margin:4px 8px;container-type:size}' +
    '#dsAn .cvw{position:relative;flex:none;width:min(100cqw - 106px,100cqh);height:min(100cqw - 106px,100cqh)}#dsAn .cvw canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;border-radius:8px}' +
    '#dsAn .bgc{background-image:linear-gradient(45deg,#334155 25%,transparent 25%,transparent 75%,#334155 75%),linear-gradient(45deg,#334155 25%,#1e293b 25%,#1e293b 75%,#334155 75%);background-size:16px 16px;background-position:0 0,8px 8px}' +
    '#dsAn .pv{width:96px;flex:none;text-align:center;font-size:11px;opacity:.9}#dsAn .pv canvas{width:96px;height:96px;image-rendering:pixelated;border-radius:8px;border:1px solid #334155;background:#0f172a}' +
    '#dsAn i.c{width:26px;height:26px;border-radius:7px;border:2px solid #334155;flex:none;cursor:pointer}#dsAn i.c.on{border-color:#fff;transform:scale(1.15)}' +
    '#dsAn .fr{border:2px solid #334155;border-radius:8px;background:#0f172a;flex:none;position:relative;cursor:pointer}#dsAn .fr.on{border-color:#facc15}#dsAn .fr canvas{width:46px;height:46px;image-rendering:pixelated;display:block}#dsAn .fr s{position:absolute;left:2px;top:0;font-size:10px;text-decoration:none;opacity:.8}' +
    '#dsAn input[type=number]{width:58px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;font:800 13px inherit;padding:6px;flex:none}#dsAn select{border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;font:800 13px inherit;padding:6px;flex:none}' +
    '@media (max-width:560px){#dsAn .mid{flex-direction:column;gap:4px}#dsAn .cvw{width:min(100cqw,100cqh - 70px);height:min(100cqw,100cqh - 70px)}#dsAn .pv{width:auto;display:flex;align-items:center;gap:8px}#dsAn .pv canvas{width:60px;height:60px}}';
  function open(o) {
    o = o || {}; if (document.getElementById('dsAn')) return;
    if (!document.getElementById('dsAnCss')) { var st = document.createElement('style'); st.id = 'dsAnCss'; st.textContent = CSS; document.head.appendChild(st); }
    var saved = read(), N = (saved && saved.n) || o.n || 32, A = {}, cur = 'idle', fi = 0, tool = 'pen', col = '#22c55e', mirror = false, onion = true, play = false;
    var sel = null, clip = null, paste = null, undo = [], down = null, pending = 0;
    function blank() { return new Uint8ClampedArray(N * N * 4); }
    function ensure(k) { if (!A[k]) A[k] = { fps: k === 'idle' ? 4 : 10, f: [blank()] }; return A[k]; }
    BASE.forEach(function (b) { ensure(b[0]); });
    function F() { return A[cur].f[fi]; }
    var box = document.createElement('div'); box.id = 'dsAn'; box.dir = EN ? 'ltr' : 'rtl';
    box.innerHTML = '<div class="r"><button data-x>✕</button><b>🟦 ' + T('أنيميشن شخصيتي', 'My hero animation') + '</b><select data-size title="size"><option>16</option><option>24</option><option>32</option><option>48</option><option>64</option></select><button data-play>▶</button><button class="ok" data-ok>✓ ' + T('حفظ', 'Save') + '</button></div>' +
      '<div class="r" data-anims></div>' +
      '<div class="r"><span>⏱</span><button data-fps="12">12</button><button data-fps="30">30</button><button data-fps="60">60</button><input type="number" min="1" max="60" data-fpsn title="fps"><span style="font-size:12px;opacity:.7">' + T('فريم/ثانية', 'fps') + '</span><span style="width:8px"></span><span>🎞</span><input type="number" min="1" max="120" data-nf title="frames"><button data-mk>' + T('اعمل الفريمات', 'Make frames') + '</button></div>' +
      '<div class="mid"><div class="cvw bgc"><canvas data-on style="opacity:.28"></canvas><canvas data-main></canvas><canvas data-ov style="pointer-events:none"></canvas></div><div class="pv"><canvas data-pv></canvas><div data-pvt></div></div></div>' +
      '<div class="r" data-frames></div>' +
      '<div class="r" data-tools></div><div class="r" data-cols></div>';
    document.body.appendChild(box);
    var q = function (s) { return box.querySelector(s); }, main = q('[data-main]'), g = main.getContext('2d'), ov = q('[data-ov]'), og = ov.getContext('2d'), on = q('[data-on]'), ong = on.getContext('2d'), pv = q('[data-pv]'), pg = pv.getContext('2d');
    function sizeAll() { [main, on, pv].forEach(function (c) { c.width = c.height = N; }); ov.width = ov.height = N * 8; q('[data-size]').value = String(N); }
    function putTo(ctx, buf) { ctx.putImageData(new ImageData(new Uint8ClampedArray(buf), N, N), 0, 0); }
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255]; }
    function setPx(b, x, y, c) { if (x < 0 || y < 0 || x >= N || y >= N) return; var i = (y * N + x) * 4; b[i] = c[0]; b[i + 1] = c[1]; b[i + 2] = c[2]; b[i + 3] = c[3]; }
    function getPx(b, x, y) { var i = (y * N + x) * 4; return [b[i], b[i + 1], b[i + 2], b[i + 3]]; }
    function snap() { undo.push({ k: cur, i: fi, d: new Uint8ClampedArray(F()) }); if (undo.length > 40) undo.shift(); }
    function line(b, a, c2, c) { var x0 = a.x, y0 = a.y, dx = Math.abs(c2.x - x0), dy = -Math.abs(c2.y - y0), sx = x0 < c2.x ? 1 : -1, sy = y0 < c2.y ? 1 : -1, e = dx + dy; for (;;) { setPx(b, x0, y0, c); if (mirror) setPx(b, N - 1 - x0, y0, c); if (x0 === c2.x && y0 === c2.y) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
    function flood(b, x, y, c) { var t = getPx(b, x, y); if (t.join() === c.join()) return; var st2 = [[x, y]]; while (st2.length) { var p = st2.pop(), px = p[0], py = p[1]; if (px < 0 || py < 0 || px >= N || py >= N || getPx(b, px, py).join() !== t.join()) continue; setPx(b, px, py, c); st2.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]); } }
    function draw() {
      putTo(g, F()); ong.clearRect(0, 0, N, N); if (onion && fi > 0 && !play) putTo(ong, A[cur].f[fi - 1]);
      var k = ov.width / N; og.clearRect(0, 0, ov.width, ov.height);
      if (N <= 32) { og.strokeStyle = 'rgba(255,255,255,.07)'; og.lineWidth = 1; og.beginPath(); for (var i = 1; i < N; i++) { og.moveTo(i * k, 0); og.lineTo(i * k, ov.height); og.moveTo(0, i * k); og.lineTo(ov.width, i * k); } og.stroke(); }
      if (mirror) { og.strokeStyle = 'rgba(250,204,21,.6)'; og.setLineDash([6, 6]); og.beginPath(); og.moveTo(ov.width / 2, 0); og.lineTo(ov.width / 2, ov.height); og.stroke(); og.setLineDash([]); }
      if (sel) { og.strokeStyle = '#fff'; og.lineWidth = 2; og.setLineDash([8, 6]); og.strokeRect(sel.x * k, sel.y * k, sel.w * k, sel.h * k); og.setLineDash([]); }
      if (paste) { var t = document.createElement('canvas'); t.width = clip.w; t.height = clip.h; t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(clip.d), clip.w, clip.h), 0, 0); og.imageSmoothingEnabled = false; og.globalAlpha = 0.8; og.drawImage(t, paste.x * k, paste.y * k, clip.w * k, clip.h * k); og.globalAlpha = 1; og.strokeStyle = '#22c55e'; og.lineWidth = 2; og.strokeRect(paste.x * k, paste.y * k, clip.w * k, clip.h * k); }
    }
    function thumbs() {
      var w = q('[data-frames]'); w.innerHTML = '';
      A[cur].f.forEach(function (b, i) { var d = document.createElement('div'); d.className = 'fr bgc' + (i === fi ? ' on' : ''); d.dataset.f = i; var c = document.createElement('canvas'); c.width = c.height = N; putTo(c.getContext('2d'), b); d.appendChild(c); var s = document.createElement('s'); s.textContent = i + 1; d.appendChild(s); w.appendChild(d); });
      [['add', '➕'], ['dup', '⧉ ' + T('كرّر', 'Copy')], ['left', '◀'], ['right', '▶'], ['del', '🗑']].forEach(function (b) { var e = document.createElement('button'); e.dataset.fa = b[0]; e.textContent = b[1]; w.appendChild(e); });
      q('[data-nf]').value = A[cur].f.length; q('[data-fpsn]').value = A[cur].fps;
      box.querySelectorAll('[data-fps]').forEach(function (b) { b.classList.toggle('on', +b.dataset.fps === A[cur].fps); });
      q('[data-pvt]').textContent = A[cur].f.length + ' 🎞 · ' + A[cur].fps + ' fps';
    }
    function anims() {
      q('[data-anims]').innerHTML = Object.keys(A).map(function (k) { var used = A[k].f.some(function (b) { for (var i = 3; i < b.length; i += 4) if (b[i]) return true; return false; }); return '<button data-an="' + k + '" class="' + (k === cur ? 'on' : '') + '">' + (used ? '● ' : '') + label(k) + '</button>'; }).join('') + '<button data-newan>➕ ' + T('حركة جديدة', 'New move') + '</button><button data-cpan title="copy">⧉ ' + T('انسخ من حركة', 'Copy from a move') + '</button>';
    }
    function tools() {
      var L = [['pen', '✏️'], ['erase', '🧽'], ['fill', '🪣'], ['pick', '💧'], ['sel', '⬚ ' + T('حدّد', 'Select')]];
      q('[data-tools]').innerHTML = L.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tool === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') +
        '<button data-a="copy"' + (sel ? '' : ' disabled') + '>📋 ' + T('انسخ', 'Copy') + '</button><button data-a="cut"' + (sel ? '' : ' disabled') + '>✂️</button><button data-a="paste"' + (clip ? '' : ' disabled') + ' class="' + (paste ? 'on' : '') + '">📌 ' + T('الصق', 'Paste') + '</button>' +
        '<button data-a="mir" class="' + (mirror ? 'on' : '') + '">🪞</button><button data-a="flip">↔️</button><button data-a="onion" class="' + (onion ? 'on' : '') + '">👻</button><button data-a="undo">↩️</button><button data-a="clr">🗑</button>';
      q('[data-cols]').innerHTML = PAL.map(function (c) { return '<i class="c' + (c === col ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '"></i>'; }).join('') + '<input type="color" value="' + col + '" data-pick style="width:34px;height:30px;border:0;background:none;flex:none">';
    }
    function all() { fi = Math.min(fi, A[cur].f.length - 1); anims(); thumbs(); tools(); draw(); }
    function load() {
      if (!saved || !saved.anims) return; var keys = Object.keys(saved.anims); pending = 0;
      keys.forEach(function (k) { var S = saved.anims[k]; A[k] = { fps: S.fps || 8, f: S.f.map(function () { return blank(); }) }; S.f.forEach(function (src, i) { pending++; var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d'); x.drawImage(im, 0, 0, N, N); A[k].f[i] = x.getImageData(0, 0, N, N).data; if (!--pending) all(); }; im.onerror = function () { if (!--pending) all(); }; im.src = src; }); });
    }
    function pos(e) { var r = main.getBoundingClientRect(); return { x: Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / r.width * N))), y: Math.max(0, Math.min(N - 1, Math.floor((e.clientY - r.top) / r.height * N))) }; }
    main.addEventListener('pointerdown', function (e) {
      if (play) return; try { main.setPointerCapture(e.pointerId); } catch (er) {} var p = pos(e);
      if (paste) { paste.x = p.x - (clip.w >> 1); paste.y = p.y - (clip.h >> 1); down = { p: p, paste: 1 }; draw(); return; }
      if (tool === 'pick') { var c = getPx(F(), p.x, p.y); if (c[3]) { col = '#' + [c[0], c[1], c[2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); tool = 'pen'; tools(); } return; }
      if (tool === 'sel') { down = { p: p }; sel = { x: p.x, y: p.y, w: 1, h: 1 }; draw(); return; }
      snap(); if (tool === 'fill') { flood(F(), p.x, p.y, hex(col)); if (mirror) flood(F(), N - 1 - p.x, p.y, hex(col)); draw(); thumbs(); return; }
      down = { p: p }; line(F(), p, p, tool === 'erase' ? [0, 0, 0, 0] : hex(col)); draw();
    });
    main.addEventListener('pointermove', function (e) {
      if (!down) return; var p = pos(e);
      if (down.paste) { paste.x = p.x - (clip.w >> 1); paste.y = p.y - (clip.h >> 1); draw(); return; }
      if (tool === 'sel') { sel = { x: Math.min(down.p.x, p.x), y: Math.min(down.p.y, p.y), w: Math.abs(p.x - down.p.x) + 1, h: Math.abs(p.y - down.p.y) + 1 }; draw(); return; }
      line(F(), down.p, p, tool === 'erase' ? [0, 0, 0, 0] : hex(col)); down.p = p; draw();
    });
    function up() { if (!down) return; var was = down; down = null; if (was.paste) { stamp(); return; } if (tool === 'sel') tools(); else thumbs(); anims(); }
    main.addEventListener('pointerup', up); main.addEventListener('pointercancel', up);
    function grab() { var d = new Uint8ClampedArray(sel.w * sel.h * 4), b = F(); for (var y = 0; y < sel.h; y++) for (var x = 0; x < sel.w; x++) { var c = getPx(b, sel.x + x, sel.y + y), i = (y * sel.w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3]; } clip = { w: sel.w, h: sel.h, d: d, x: sel.x, y: sel.y }; }
    function stamp() { snap(); var b = F(); for (var y = 0; y < clip.h; y++) for (var x = 0; x < clip.w; x++) { var i = (y * clip.w + x) * 4; if (clip.d[i + 3]) setPx(b, paste.x + x, paste.y + y, [clip.d[i], clip.d[i + 1], clip.d[i + 2], clip.d[i + 3]]); } draw(); thumbs(); anims(); }   // stays in paste mode: tap again to stamp again
    box.addEventListener('click', function (e) {
      var t = e.target, b;
      if ((b = t.closest('[data-t]'))) { tool = b.dataset.t; paste = null; if (tool !== 'sel') sel = null; tools(); draw(); }
      else if ((b = t.closest('[data-c]'))) { col = b.dataset.c; if (tool === 'erase' || tool === 'sel' || tool === 'pick') tool = 'pen'; paste = null; tools(); draw(); }
      else if ((b = t.closest('[data-a]'))) { var a = b.dataset.a;
        if (a === 'copy' && sel) { grab(); sel = null; }
        else if (a === 'cut' && sel) { grab(); snap(); for (var y = 0; y < sel.h; y++) for (var x = 0; x < sel.w; x++) setPx(F(), sel.x + x, sel.y + y, [0, 0, 0, 0]); sel = null; thumbs(); }
        else if (a === 'paste' && clip) { paste = paste ? null : { x: clip.x, y: clip.y }; sel = null; }
        else if (a === 'mir') mirror = !mirror; else if (a === 'onion') onion = !onion;
        else if (a === 'flip') { snap(); var s = new Uint8ClampedArray(F()), d = F(); for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++) { var i1 = (yy * N + xx) * 4, i2 = (yy * N + N - 1 - xx) * 4; d[i1] = s[i2]; d[i1 + 1] = s[i2 + 1]; d[i1 + 2] = s[i2 + 2]; d[i1 + 3] = s[i2 + 3]; } thumbs(); }
        else if (a === 'undo') { var u = undo.pop(); if (u && A[u.k] && A[u.k].f[u.i]) { cur = u.k; fi = u.i; A[u.k].f[u.i] = u.d; anims(); thumbs(); } }
        else if (a === 'clr') { snap(); A[cur].f[fi] = blank(); thumbs(); }
        tools(); draw(); }
      else if ((b = t.closest('[data-f]'))) { fi = +b.dataset.f; sel = null; thumbs(); draw(); }
      else if ((b = t.closest('[data-fa]'))) { var fa = b.dataset.fa, L = A[cur].f;
        if (fa === 'add') { L.splice(fi + 1, 0, blank()); fi++; } else if (fa === 'dup') { L.splice(fi + 1, 0, new Uint8ClampedArray(L[fi])); fi++; }
        else if (fa === 'del') { if (L.length > 1) { L.splice(fi, 1); fi = Math.max(0, fi - 1); } else L[0] = blank(); }
        else if (fa === 'left' && fi > 0) { L.splice(fi - 1, 0, L.splice(fi, 1)[0]); fi--; } else if (fa === 'right' && fi < L.length - 1) { L.splice(fi + 1, 0, L.splice(fi, 1)[0]); fi++; }
        undo = []; thumbs(); draw(); }
      else if ((b = t.closest('[data-an]'))) { cur = b.dataset.an; fi = 0; sel = null; undo = []; all(); }
      else if (t.closest('[data-newan]')) { var nm = (prompt(T('اسم الحركة (مثلاً: رقص، جري، سباحة)', 'Name of the move (dance, run, swim…)')) || '').trim().slice(0, 14); if (nm && !A[nm]) { ensure(nm); cur = nm; fi = 0; all(); } }
      else if (t.closest('[data-cpan]')) { var from = prompt(T('انسخ الفريمات من أنهي حركة؟ اكتب: ', 'Copy the frames from which move? Type: ') + Object.keys(A).filter(function (k) { return k !== cur; }).join(' / ')); if (from && A[from]) { A[cur].f = A[from].f.map(function (x) { return new Uint8ClampedArray(x); }); A[cur].fps = A[from].fps; fi = 0; all(); } }
      else if ((b = t.closest('[data-fps]'))) { A[cur].fps = +b.dataset.fps; thumbs(); }
      else if (t.closest('[data-mk]')) { var n = Math.max(1, Math.min(120, +q('[data-nf]').value || 1)), LL = A[cur].f; while (LL.length < n) LL.push(new Uint8ClampedArray(LL[LL.length - 1])); LL.length = n; fi = Math.min(fi, n - 1); thumbs(); draw(); }   // new frames start as copies of the last one: change only what moves
      else if (t.closest('[data-play]')) { play = !play; q('[data-play]').textContent = play ? '⏸' : '▶'; q('[data-play]').classList.toggle('on', play); draw(); }
      else if (t.closest('[data-ok]')) save(true);
      else if (t.closest('[data-x]')) { if (confirm(T('تخرج من غير حفظ؟', 'Leave without saving?'))) close(); }
    });
    box.addEventListener('input', function (e) {
      if (e.target.matches('[data-pick]')) { col = e.target.value; if (tool !== 'fill') tool = 'pen'; paste = null; }
      else if (e.target.matches('[data-fpsn]')) { A[cur].fps = Math.max(1, Math.min(60, +e.target.value || 1)); box.querySelectorAll('[data-fps]').forEach(function (b) { b.classList.toggle('on', +b.dataset.fps === A[cur].fps); }); q('[data-pvt]').textContent = A[cur].f.length + ' 🎞 · ' + A[cur].fps + ' fps'; }
    });
    q('[data-size]').addEventListener('change', function (e) {   // change the grid: the drawing is kept, scaled to the new size
      var n2 = +e.target.value, t = document.createElement('canvas'), s = document.createElement('canvas'); t.width = t.height = n2; s.width = s.height = N; var tx = t.getContext('2d'); tx.imageSmoothingEnabled = false;
      Object.keys(A).forEach(function (k) { A[k].f = A[k].f.map(function (b) { s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b), N, N), 0, 0); tx.clearRect(0, 0, n2, n2); tx.drawImage(s, 0, 0, n2, n2); return tx.getImageData(0, 0, n2, n2).data; }); });
      N = n2; sel = clip = paste = null; undo = []; sizeAll(); all();
    });
    var raf = 0; (function tick(now) { raf = requestAnimationFrame(tick); var L = A[cur].f, i = Math.min(L.length - 1, play ? Math.floor(Math.max(0, now) / 1000 * A[cur].fps) % L.length : fi); putTo(pg, L[i]); if (play) { putTo(g, L[i]); } })(performance.now());
    function save(done) {
      var out = { n: N, anims: {} }, c = document.createElement('canvas'); c.width = c.height = N; var x = c.getContext('2d');
      Object.keys(A).forEach(function (k) { var used = A[k].f.some(function (b) { for (var i = 3; i < b.length; i += 4) if (b[i]) return true; return false; }); if (!used) return; out.anims[k] = { fps: A[k].fps, f: A[k].f.map(function (b) { x.putImageData(new ImageData(new Uint8ClampedArray(b), N, N), 0, 0); return c.toDataURL('image/png'); }) }; });
      try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { alert(T('مفيش مساحة كفاية على الجهاز — قلّل الفريمات أو حجم الشبكة', 'Not enough space on this phone — use fewer frames or a smaller grid')); return; }
      cache = null; if (done) { close(); o.onDone && o.onDone(out); }
    }
    function close() { cancelAnimationFrame(raf); box.remove(); }
    sizeAll(); all(); load();
    return { state: function () { return { N: N, cur: cur, fi: fi, frames: A[cur].f.length, fps: A[cur].fps, anims: Object.keys(A), clip: !!clip, paste: !!paste }; } };
  }
  window.DSAnim = { open: open, has: has, frame: frame, hasMove: function (n) { if (!cache) build(); return !!cache.a[n]; }, reload: function () { cache = null; } };
})();
