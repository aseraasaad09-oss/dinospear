/* DINOSPEAR 3D HERO ANIMATOR V01 (9/12) — pose your drawn 3D hero frame by frame (no drawing needed: you move the body).
   · a move for standing, walking and jumping · any number of frames · 12 / 30 / 60 frames a second or the number you type
   · set 2 or 3 key poses, then "smooth to N frames" fills everything in between · copy a pose and paste it on another frame or move
   Saved on this phone: localStorage ds_hero3d_anim = { idle: { fps, f: [{ l, r, lean, tilt, sq, hop, turn }] }, walk, jump }
   Played by games/tt_hero3d.js (the drawn hero in the 3D worlds). DSAnim3D.open() · DSAnim3D.get() */
(function () {
  if (window.DSAnim3D) return;
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })(), T = function (a, e) { return EN ? e : a; };
  var KEY = 'ds_hero3d_anim', MOVES = [['idle', 'وقوف', 'Idle'], ['walk', 'مشي', 'Walk'], ['jump', 'نط', 'Jump'], ['attack', 'ضرب', 'Attack'], ['hurt', 'اتضرب', 'Hurt']];
  var PARTS = [['l', 'الرجل الشمال', 'Left leg', -90, 90, 0], ['r', 'الرجل اليمين', 'Right leg', -90, 90, 0], ['lean', 'ميل لقدّام', 'Lean forward', -40, 40, 0], ['tilt', 'ميل على الجنب', 'Lean sideways', -30, 30, 0],
    ['turn', 'لفّة الجسم', 'Body turn', -60, 60, 0], ['sq', 'مطّ / ضغط', 'Stretch / squash', 60, 140, 100], ['hop', 'ارتفاع عن الأرض', 'Height off the ground', 0, 100, 0]];
  function zero() { var o = {}; PARTS.forEach(function (p) { o[p[0]] = p[5]; }); return o; }
  function get() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d && typeof d === 'object' ? d : null; } catch (e) { return null; } }
  var PRESET = {
    idle: { fps: 4, f: [{ sq: 100 }, { sq: 103 }] },
    walk: { fps: 10, f: [{ l: 35, r: -35 }, { l: 0, r: 0, hop: 4 }, { l: -35, r: 35 }, { l: 0, r: 0, hop: 4 }] },
    jump: { fps: 10, f: [{ sq: 82, l: 20, r: 20 }, { sq: 112, l: -45, r: -30, lean: 8 }, { sq: 104, l: 15, r: 22 }] },
    attack: { fps: 14, f: [{ lean: -12, turn: -35, sq: 96 }, { lean: 22, turn: 40, sq: 106, l: 25, r: -20 }, { lean: 10, turn: 15 }] },
    hurt: { fps: 12, f: [{ lean: -22, sq: 88, tilt: 12, hop: 6 }, { lean: -12, sq: 108, tilt: -10 }, { lean: -4, sq: 98 }] }
  };
  function fill(A) { A.f = A.f.map(function (f) { var z = zero(); for (var k in f) z[k] = f[k]; return z; }); return A; }
  var CSS = '#dsA3{position:fixed;inset:0;z-index:2147483350;background:#0b1020;color:#fff;font-family:Cairo,system-ui,sans-serif;display:flex;flex-direction:column;user-select:none}' +
    '#dsA3 button{border:2px solid transparent;border-radius:10px;background:#1e293b;color:#fff;font:800 13px inherit;padding:7px 9px;cursor:pointer;flex:none}#dsA3 button.on{border-color:#22c55e;background:#14532d}#dsA3 button.ok{background:#16a34a}#dsA3 button:disabled{opacity:.35}' +
    '#dsA3 .r{display:flex;gap:5px;align-items:center;padding:5px 8px;overflow-x:auto;flex:none}#dsA3 .r b{font-size:15px;flex:1;white-space:nowrap}' +
    '#dsA3 .mid{flex:1;min-height:0;display:flex;gap:8px;padding:4px 8px}#dsA3 canvas{flex:1;min-width:0;min-height:0;width:50%;height:100%;border-radius:12px;background:#111a33}' +
    '#dsA3 .sl{flex:1;min-width:0;overflow:auto;display:flex;flex-direction:column;gap:2px}#dsA3 .sl label{font:800 12px inherit;display:flex;flex-direction:column}#dsA3 .sl input{width:100%;margin:0}' +
    '#dsA3 .fr{border:2px solid #334155;border-radius:8px;background:#0f172a;min-width:34px;text-align:center;padding:8px 4px;font:800 13px inherit;cursor:pointer;flex:none}#dsA3 .fr.on{border-color:#facc15;background:#713f12}' +
    '#dsA3 input[type=number]{width:58px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;font:800 13px inherit;padding:6px;flex:none}' +
    '@media (max-width:560px){#dsA3 .mid{flex-direction:column}#dsA3 canvas{width:100%;height:auto;flex:1.1}}';
  function open(o) {
    o = o || {}; if (document.getElementById('dsA3')) return;
    if (!document.getElementById('dsA3Css')) { var st = document.createElement('style'); st.id = 'dsA3Css'; st.textContent = CSS; document.head.appendChild(st); }
    var saved = get() || {}, A = {}, cur = 'walk', fi = 0, play = true, clip = null;
    MOVES.forEach(function (m) { A[m[0]] = fill(JSON.parse(JSON.stringify(saved[m[0]] && saved[m[0]].f && saved[m[0]].f.length ? saved[m[0]] : PRESET[m[0]]))); });
    var box = document.createElement('div'); box.id = 'dsA3'; box.dir = EN ? 'ltr' : 'rtl';
    box.innerHTML = '<div class="r"><button data-x>✕</button><b>🧊 ' + T('أنيميشن بطلي الـ3D', 'My 3D hero animation') + '</b><button data-play class="on">⏸</button><button data-reset>↺</button><button class="ok" data-ok>✓ ' + T('حفظ', 'Save') + '</button></div>' +
      '<div class="r" data-moves></div>' +
      '<div class="r"><span>⏱</span><button data-fps="12">12</button><button data-fps="30">30</button><button data-fps="60">60</button><input type="number" min="1" max="60" data-fpsn><span style="font-size:12px;opacity:.7">' + T('فريم/ثانية', 'fps') + '</span><span style="width:8px"></span><span>🎞</span><input type="number" min="1" max="200" data-nf><button data-smooth>🪄 ' + T('نعّم لعدد الفريمات ده', 'Smooth to this many frames') + '</button></div>' +
      '<div class="mid"><canvas data-pv></canvas><div class="sl" data-sl></div></div>' +
      '<div class="r" data-frames></div>';
    document.body.appendChild(box);
    var q = function (s) { return box.querySelector(s); }, cv = q('[data-pv]'), g = cv.getContext('2d');
    function F() { return A[cur].f[fi]; }
    function sliders() {
      q('[data-sl]').innerHTML = PARTS.map(function (p) { return '<label>' + T(p[1], p[2]) + ' <input type="range" min="' + p[3] + '" max="' + p[4] + '" value="' + F()[p[0]] + '" data-p="' + p[0] + '"></label>'; }).join('');
    }
    function strip() {
      q('[data-moves]').innerHTML = MOVES.map(function (m) { return '<button data-mv="' + m[0] + '" class="' + (m[0] === cur ? 'on' : '') + '">' + T(m[1], m[2]) + '</button>'; }).join('');
      var h = A[cur].f.map(function (f, i) { return '<div class="fr' + (i === fi ? ' on' : '') + '" data-f="' + i + '">' + (i + 1) + '</div>'; }).join('');
      h += '<button data-fa="add">➕</button><button data-fa="dup">⧉ ' + T('كرّر', 'Copy') + '</button><button data-fa="copy">📋 ' + T('انسخ الوضع', 'Copy pose') + '</button><button data-fa="paste"' + (clip ? '' : ' disabled') + '>📌 ' + T('الصق', 'Paste') + '</button><button data-fa="flip">↔️</button><button data-fa="del">🗑</button>';
      q('[data-frames]').innerHTML = h; q('[data-nf]').value = A[cur].f.length; q('[data-fpsn]').value = A[cur].fps;
      box.querySelectorAll('[data-fps]').forEach(function (b) { b.classList.toggle('on', +b.dataset.fps === A[cur].fps); });
    }
    function all() { fi = Math.min(fi, A[cur].f.length - 1); strip(); sliders(); }
    // the puppet, from the front (left) and from the side (right)
    function puppet(f, cx, gy, s, side) {
      var D = Math.PI / 180, hop = f.hop / 100 * s * 0.9, sq = f.sq / 100, legL = s * 0.42, bodyH = s * 0.62 * sq, hip = gy - legL - hop;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(cx, gy, s * 0.3 * (1 - f.hop / 250), s * 0.05, 0, 0, 7); g.fill();
      function leg(a, dx, c) { g.save(); g.translate(cx + dx, hip); g.rotate(side ? -a * D : 0); var len = side ? legL : legL * Math.max(0.35, Math.cos(a * D)); g.fillStyle = c; g.beginPath(); g.roundRect(-s * 0.07, 0, s * 0.14, len, s * 0.05); g.fill(); g.restore(); }
      var tw = Math.cos(f.turn * D);
      leg(f.l, side ? 0 : -s * 0.11 * tw, '#1d4ed8'); leg(f.r, side ? 0 : s * 0.11 * tw, '#2563eb');
      g.save(); g.translate(cx, hip); g.rotate(side ? f.lean * D : f.tilt * D);
      var bw = side ? s * 0.2 + s * 0.14 * Math.abs(Math.sin(f.turn * D)) : s * 0.2 + s * 0.14 * Math.abs(tw);
      g.fillStyle = '#22c55e'; g.beginPath(); g.roundRect(-bw, -bodyH, bw * 2, bodyH, s * 0.08); g.fill();
      g.fillStyle = '#f2c49b'; g.beginPath(); g.arc(0, -bodyH - s * 0.17, s * 0.19, 0, 7); g.fill();
      g.fillStyle = '#0f172a'; if (side) { g.beginPath(); g.arc(s * 0.1, -bodyH - s * 0.2, s * 0.03, 0, 7); g.fill(); } else { var ex = Math.sin(f.turn * D) * s * 0.1; g.beginPath(); g.arc(ex - s * 0.07, -bodyH - s * 0.2, s * 0.028, 0, 7); g.arc(ex + s * 0.07, -bodyH - s * 0.2, s * 0.028, 0, 7); g.fill(); }
      g.restore();
    }
    var raf = 0, t0 = performance.now();
    (function tick(now) {
      raf = requestAnimationFrame(tick); var W = cv.clientWidth, H = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (!W || !H) return;
      if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      var L = A[cur].f, i = Math.min(L.length - 1, play ? Math.floor(Math.max(0, now - t0) / 1000 * A[cur].fps) % L.length : fi), s = Math.min(W * 0.42, H * 0.62), gy = H * 0.9;
      g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke();
      puppet(L[i], W * 0.27, gy, s, false); puppet(L[i], W * 0.73, gy, s, true);
      g.fillStyle = '#94a3b8'; g.font = '800 12px system-ui'; g.textAlign = 'center'; g.fillText(T('من قدّام', 'front'), W * 0.27, 16); g.fillText(T('من الجنب', 'side'), W * 0.73, 16); g.fillText((i + 1) + ' / ' + L.length + ' · ' + A[cur].fps + ' fps', W / 2, H - 4);
    })(t0);
    function lerp(a, b, k) { var o = {}; PARTS.forEach(function (p) { o[p[0]] = Math.round(a[p[0]] + (b[p[0]] - a[p[0]]) * k); }); return o; }
    box.addEventListener('input', function (e) {
      var t = e.target; if (t.dataset.p) { F()[t.dataset.p] = +t.value; if (play) { play = false; q('[data-play]').textContent = '▶'; q('[data-play]').classList.remove('on'); } }
      else if (t.matches('[data-fpsn]')) { A[cur].fps = Math.max(1, Math.min(60, +t.value || 1)); box.querySelectorAll('[data-fps]').forEach(function (b) { b.classList.toggle('on', +b.dataset.fps === A[cur].fps); }); }
    });
    box.addEventListener('click', function (e) {
      var t = e.target, b;
      if ((b = t.closest('[data-mv]'))) { cur = b.dataset.mv; fi = 0; all(); }
      else if ((b = t.closest('[data-f]'))) { fi = +b.dataset.f; play = false; q('[data-play]').textContent = '▶'; q('[data-play]').classList.remove('on'); all(); }
      else if ((b = t.closest('[data-fa]'))) { var a = b.dataset.fa, L = A[cur].f;
        if (a === 'add') { L.splice(fi + 1, 0, zero()); fi++; } else if (a === 'dup') { L.splice(fi + 1, 0, JSON.parse(JSON.stringify(L[fi]))); fi++; }
        else if (a === 'copy') clip = JSON.parse(JSON.stringify(L[fi])); else if (a === 'paste' && clip) L[fi] = JSON.parse(JSON.stringify(clip));
        else if (a === 'flip') { var f = L[fi], x = f.l; f.l = f.r; f.r = x; f.tilt = -f.tilt; f.turn = -f.turn; }
        else if (a === 'del') { if (L.length > 1) { L.splice(fi, 1); fi = Math.max(0, fi - 1); } else L[0] = zero(); }
        all(); }
      else if ((b = t.closest('[data-fps]'))) { A[cur].fps = +b.dataset.fps; strip(); }
      else if (t.closest('[data-smooth]')) {   // your key poses stay; the frames between them are worked out (a loop: the last one flows back into the first)
        var n = Math.max(1, Math.min(200, +q('[data-nf]').value || 1)), K = A[cur].f, out = [];
        for (var i = 0; i < n; i++) { var p = i / n * K.length, i0 = Math.floor(p) % K.length, i1 = cur === 'jump' ? Math.min(K.length - 1, i0 + 1) : (i0 + 1) % K.length; out.push(lerp(K[i0], K[i1], p - Math.floor(p))); }
        A[cur].f = out; fi = 0; all(); }
      else if (t.closest('[data-play]')) { play = !play; t0 = performance.now(); q('[data-play]').textContent = play ? '⏸' : '▶'; q('[data-play]').classList.toggle('on', play); }
      else if (t.closest('[data-reset]')) { if (confirm(T('ترجّع الحركة دي للأصلية؟', 'Put this move back to the original?'))) { A[cur] = fill(JSON.parse(JSON.stringify(PRESET[cur]))); fi = 0; all(); } }
      else if (t.closest('[data-ok]')) { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (er) { return alert(T('مفيش مساحة على الجهاز', 'No space on this phone')); } close(); o.onDone && o.onDone(A); }
      else if (t.closest('[data-x]')) { if (confirm(T('تخرج من غير حفظ؟', 'Leave without saving?'))) close(); }
    });
    function close() { cancelAnimationFrame(raf); box.remove(); }
    all();
    return { state: function () { return { cur: cur, fi: fi, frames: A[cur].f.length, fps: A[cur].fps, clip: !!clip }; } };
  }
  window.DSAnim3D = { open: open, get: get, clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };
})();
