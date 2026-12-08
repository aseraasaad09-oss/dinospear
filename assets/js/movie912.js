/* DINOSPEAR 9/12 movie V01 — plays once when the birthday update opens (and any time from the admin 🎂 button).
   1) 71 pictures of the journey: assets/movie/photos.json if it exists (the Farmer pictures first), otherwise the
      8 first game pictures + every update V10 → V72 as a card. They come and go one after the other.
   2) A giant virus runs at the man, jumps on him and starts choking him.
   3) One star falls, then 2, 4, 8 … until the screen is full — and they all explode.
   4) The man turns into a giant and kills the virus.
   5) The biggest star of the whole game falls, then 100 stars fill the screen.
   6) "Thank you for coming with us this far" — said out loud — and how many things were made. */
(function () {
  if (window.DSMovie) return;
  var me = document.currentScript, ROOT = (me && me.src || '').replace(/assets\/js\/movie912\.js.*$/, '');
  var ar = function () { try { return (localStorage.getItem('aser_lang') || 'ar') !== 'en'; } catch (e) { return true; } };
  var T = function (en, a) { return ar() ? a : en; };
  var KEY = 'ds_movie912_seen';

  function loadList() {
    var shots = [];
    return fetch(ROOT + 'assets/movie/photos.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; })
      .then(function (ph) { (ph || []).forEach(function (u) { shots.push({ img: ROOT + 'assets/movie/' + u }); }); })
      .then(function () { return fetch(ROOT + 'changes.json').then(function (r) { return r.json(); }).catch(function () { return []; }); })
      .then(function (ch) {
        if (shots.length < 71) ['world', 'fruit', 'cars', 'races', 'heist', 'sea', 'caves', 'workshop'].forEach(function (n) { if (shots.length < 71) shots.push({ img: ROOT + 'assets/img/' + n + '.jpg', cap: T('Where it started', 'البداية') }); });
        var things = 0; (ch || []).forEach(function (c) { things += (c.ar || []).length; });
        (ch || []).slice().reverse().forEach(function (c) { if (shots.length < 71) shots.push({ v: c.v, date: c.date, cap: (ar() ? c.ar : c.en || c.ar || [])[0] || '' }); });
        var drops = window.DSDrop ? DSDrop.DROPS.length : 13;
        return { shots: shots.slice(0, 71), things: things + drops };
      });
  }

  // ---------- tiny sound kit ----------
  var ac = null;
  function tone(f, d, type, vol, slide) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }
  function boom(big) { tone(big ? 70 : 140, big ? 1.2 : 0.4, 'sawtooth', big ? 0.18 : 0.08, 30); tone(big ? 45 : 90, big ? 1.4 : 0.5, 'square', big ? 0.1 : 0.04, 25); }
  function say(text) { try { var u = new SpeechSynthesisUtterance(text); u.lang = ar() ? 'ar-EG' : 'en-US'; var v = speechSynthesis.getVoices().find(function (x) { return x.lang && x.lang.indexOf(ar() ? 'ar' : 'en') === 0; }); if (v) u.voice = v; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {} }

  function play(opt) {
    opt = opt || {}; if (document.getElementById('dsMovie')) return;
    var wrap = document.createElement('div'); wrap.id = 'dsMovie';
    wrap.setAttribute('style', 'position:fixed;inset:0;z-index:2147483646;background:#05030f;display:grid;place-items:center;font-family:system-ui,Tahoma,sans-serif;color:#fff');
    wrap.innerHTML = '<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
      '<button id="dsMvGo" style="position:relative;border:0;border-radius:20px;padding:18px 30px;font:900 22px inherit;font-family:inherit;background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff;box-shadow:0 18px 50px rgba(219,39,119,.5);cursor:pointer">🎂 ' + T('Start the birthday movie', 'شغّل فيلم عيد الميلاد') + '</button>' +
      '<button id="dsMvSkip" style="position:absolute;top:calc(12px + env(safe-area-inset-top));inset-inline-end:12px;border:0;border-radius:12px;padding:8px 14px;font:800 14px inherit;font-family:inherit;background:rgba(255,255,255,.14);color:#fff;cursor:pointer">' + T('Skip ⏭', 'تخطّي ⏭') + '</button>';
    document.body.appendChild(wrap);
    var cv = wrap.querySelector('canvas'), x = cv.getContext('2d'), W, H, dpr, raf = 0, done = false;
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    function end() { if (done) return; done = true; cancelAnimationFrame(raf); try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(KEY, '1'); } catch (e) {} wrap.remove(); removeEventListener('resize', size);
      // memory: let go of the 71 pictures and the sound engine when the movie ends
      if (data) data.shots.forEach(function (s) { if (s.im) { s.im.src = ''; s.im = null; } }); data = null; try { if (ac) { ac.close(); ac = null; } } catch (e) {} }
    wrap.querySelector('#dsMvSkip').onclick = end;
    var data = null; loadList().then(function (d) { data = d; d.shots.forEach(function (s) { if (s.img) { s.im = new Image(); s.im.src = s.img; } }); });
    if (opt.at != null) setTimeout(function () { var g = wrap.querySelector('#dsMvGo'); if (g) g.click(); }, 0);
    wrap.querySelector('#dsMvGo').onclick = function () { this.remove(); tone(660, 0.2); var wait = function () { if (data) start(); else setTimeout(wait, 100); }; wait(); };

    function start() {
      var t0 = performance.now() - (opt.at || 0) * 1000, PH = 0.48, A = data.shots.length * PH, said = {};
      var B = A + 8, C = B + 10, D = C + 7, E = D + 7, F = E + 14;
      var stars = [], parts = [], shake = 0, flash = 0;
      function star(cx, cy, r, rot, col, glow) {
        x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath();
        for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        x.closePath(); x.shadowColor = col; x.shadowBlur = glow || r * 0.8; x.fillStyle = col; x.fill(); x.restore();
      }
      function burst(px, py, col, n, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, s = (sp || 1) * (80 + Math.random() * 380); parts.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.6 + Math.random() * 0.8, c: col, r: 2 + Math.random() * 4 }); } }
      function man(px, py, s, tt, choke, gold) {
        x.save(); x.translate(px, py); x.scale(s, s);
        var sh = choke ? Math.sin(tt * 50) * 3 : 0; x.translate(sh, 0);
        if (gold) { x.shadowColor = '#facc15'; x.shadowBlur = 40; }
        var skin = '#f5c69a', shirt = gold ? '#facc15' : '#3b82f6';
        x.fillStyle = '#1e293b'; x.fillRect(-14, -10, 11, 46); x.fillRect(3, -10, 11, 46);            // legs
        x.fillStyle = shirt; x.beginPath(); x.roundRect ? x.roundRect(-22, -70, 44, 64, 14) : x.rect(-22, -70, 44, 64); x.fill();   // body
        x.strokeStyle = skin; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath();
        if (choke) { x.moveTo(-20, -60); x.lineTo(-12, -92); x.moveTo(20, -60); x.lineTo(12, -92); } else { x.moveTo(-20, -62); x.lineTo(-34, -24); x.moveTo(20, -62); x.lineTo(34, -24); }
        x.stroke();
        x.fillStyle = skin; x.beginPath(); x.arc(0, -92, 20, 0, 7); x.fill();                           // head
        x.fillStyle = '#111'; x.beginPath(); x.arc(-7, -94, 2.6, 0, 7); x.arc(7, -94, 2.6, 0, 7); x.fill();
        x.strokeStyle = '#111'; x.lineWidth = 2.5; x.beginPath(); if (choke) x.arc(0, -80, 5, Math.PI, 0); else x.arc(0, -86, 6, 0.2, Math.PI - 0.2); x.stroke();
        x.restore();
      }
      function virus(px, py, r, tt, hands, hx, hy) {
        x.save(); x.translate(px, py);
        for (var i = 0; i < 14; i++) { var a = i / 14 * 6.283 + tt * 0.6, w = r * (1.25 + Math.sin(tt * 4 + i) * 0.05); x.strokeStyle = '#4d7c0f'; x.lineWidth = r * 0.09; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); x.lineTo(Math.cos(a) * w, Math.sin(a) * w); x.stroke(); x.fillStyle = '#a3e635'; x.beginPath(); x.arc(Math.cos(a) * w, Math.sin(a) * w, r * 0.1, 0, 7); x.fill(); }
        var g = x.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#bef264'); g.addColorStop(1, '#3f6212');
        x.fillStyle = g; x.shadowColor = '#84cc16'; x.shadowBlur = 30; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.shadowBlur = 0;
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-r * 0.3, -r * 0.15, r * 0.18, r * 0.12, 0.3, 0, 7); x.ellipse(r * 0.3, -r * 0.15, r * 0.18, r * 0.12, -0.3, 0, 7); x.fill();
        x.fillStyle = '#b91c1c'; x.beginPath(); x.arc(-r * 0.27, -r * 0.13, r * 0.07, 0, 7); x.arc(r * 0.27, -r * 0.13, r * 0.07, 0, 7); x.fill();
        x.strokeStyle = '#1a2e05'; x.lineWidth = r * 0.06; x.beginPath(); x.moveTo(-r * 0.5, -r * 0.4); x.lineTo(-r * 0.1, -r * 0.27); x.moveTo(r * 0.5, -r * 0.4); x.lineTo(r * 0.1, -r * 0.27); x.stroke();
        x.fillStyle = '#1a2e05'; x.beginPath(); x.ellipse(0, r * 0.3, r * 0.35, r * 0.15, 0, 0, Math.PI); x.fill();
        if (hands) { x.strokeStyle = '#65a30d'; x.lineWidth = r * 0.14; x.lineCap = 'round'; [-1, 1].forEach(function (sd) { x.beginPath(); x.moveTo(sd * r * 0.7, r * 0.5); x.quadraticCurveTo(sd * r * 0.9, r * 1.1, hx - px + sd * 10, hy - py); x.stroke(); x.fillStyle = '#a3e635'; x.beginPath(); x.arc(hx - px + sd * 10, hy - py, r * 0.13, 0, 7); x.fill(); }); }
        x.restore();
      }
      function cover(im, a) { var s = Math.max(W / im.width, H / im.height) * (1.05 + a * 0.06); x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); }
      function text(t, y, sz, a) { x.save(); x.globalAlpha = a; x.font = '900 ' + sz + 'px system-ui,Tahoma,sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = '#db2777'; x.shadowBlur = 24; x.fillText(t, W / 2, y); x.restore(); }

      var last = t0;
      function frame(now) {
        if (done) return; raf = requestAnimationFrame(frame);
        var t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#05030f'; x.fillRect(0, 0, W, H);
        if (shake > 0) { x.translate((Math.random() - 0.5) * shake * 30, (Math.random() - 0.5) * shake * 30); shake = Math.max(0, shake - dt * 1.5); }
        var gy = H * 0.78, mx = W * 0.62, s0 = Math.min(W, H) / 420;

        if (t < A) {   // 1) the journey
          var k = Math.floor(t / PH), f = (t % PH) / PH, sh = data.shots[k], a = f < 0.2 ? f / 0.2 : f > 0.8 ? (1 - f) / 0.2 : 1;
          x.save(); x.globalAlpha = a;
          if (sh.im && sh.im.complete && sh.im.naturalWidth) cover(sh.im, f);
          else { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'hsl(' + (k * 23 % 360) + ',70%,30%)'); g.addColorStop(1, '#0b1020'); x.fillStyle = g; x.fillRect(0, 0, W, H); if (sh.v) text(sh.v, H * 0.42, Math.min(140, W / 4), 1); }
          x.restore();
          if (sh.date) text(sh.date, H * 0.52, 22, a * 0.8);
          if (sh.cap) { x.save(); x.globalAlpha = a; x.font = '800 ' + Math.max(15, Math.min(24, W / 32)) + 'px system-ui,Tahoma,sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = '#000'; x.shadowBlur = 8; x.fillText(sh.cap.slice(0, 70), W / 2, H * 0.88); x.restore(); }
          text((k + 1) + ' / ' + data.shots.length, 40, 16, 0.6);
        } else if (t < B) {   // 2) the virus attacks
          var u = (t - A) / (B - A), vx, vy, r = 70 * s0, choke = u > 0.55;
          if (u < 0.35) { vx = -r + (mx - 140 * s0 + r) * (u / 0.35); vy = gy - r; }
          else if (u < 0.55) { var j = (u - 0.35) / 0.2; vx = mx - 140 * s0 + 140 * s0 * j; vy = gy - r - Math.sin(j * Math.PI) * 220 * s0 - j * 150 * s0; }
          else { vx = mx; vy = gy - 150 * s0 - r * 0.9; }
          if (choke && !said.c) { said.c = 1; shake = 0.5; tone(120, 0.5, 'sawtooth', 0.08, 60); }
          if (choke) { x.fillStyle = 'rgba(220,38,38,' + (0.12 + Math.sin(t * 8) * 0.08) + ')'; x.fillRect(0, 0, W, H); }
          man(mx, gy, s0, t, choke);
          virus(vx, vy, r, t, choke, mx, gy - 92 * s0 + 10 * s0);
        } else if (t < C) {   // 3) stars: 1, 2, 4, 8 … then they all explode
          var u3 = t - B, wave = Math.floor(u3 / 1.1), want = Math.min(256, Math.pow(2, wave) - 1);
          while (stars.length < want && u3 < 8.6) stars.push({ x: Math.random() * W, y: -40 - Math.random() * 200, ty: Math.random() * H * 0.9, r: 10 + Math.random() * 16, rot: Math.random() * 6, c: ['#fde047', '#facc15', '#fff7ae', '#f9a8d4', '#93c5fd'][Math.floor(Math.random() * 5)] });
          stars.forEach(function (st) { st.y += (st.ty - st.y) * Math.min(1, dt * 3); star(st.x, st.y, st.r * (1 + Math.sin(t * 6 + st.rot) * 0.1), st.rot + t, st.c); });
          man(mx, gy, s0, t, true); virus(mx, gy - 150 * s0 - 63 * s0, 70 * s0, t, true, mx, gy - 82 * s0);
          if (u3 >= 8.6 && !said.e) { said.e = 1; stars.forEach(function (st) { burst(st.x, st.y, st.c, 6, 1.2); }); stars = []; flash = 1; shake = 1; boom(true); }
        } else if (t < D) {   // 4) the man becomes a giant and kills the virus
          var u4 = (t - C) / (D - C), GMAX = Math.min(s0 * 2.7, gy * 0.82 / 135), gs = s0 + (GMAX - s0) * Math.min(1, u4 / 0.45), hit = u4 > 0.55;
          if (!said.g) { said.g = 1; tone(220, 1.5, 'triangle', 0.08, 880); }
          if (hit && !said.k) { said.k = 1; burst(mx - 90 * GMAX, gy - 110 * GMAX, '#a3e635', 120, 2); flash = 1; shake = 1; boom(true); }
          x.save(); x.globalAlpha = 0.25 + Math.sin(t * 10) * 0.1; x.fillStyle = '#facc15'; x.beginPath(); x.arc(mx, gy - 100 * gs, 140 * gs, 0, 7); x.fill(); x.restore();
          man(mx, gy, gs, t, false, true);
          if (!hit) virus(mx - 90 * GMAX - u4 * 60 * s0, gy - 110 * GMAX, 70 * s0 * (1 - u4 * 0.3), t, false);
        } else if (t < E) {   // 5) the biggest star, then 100 stars fill the screen
          var u5 = t - D, by = Math.min(H * 0.42, -200 + u5 * H * 0.9), R = Math.min(W, H) * 0.26;
          if (by >= H * 0.42 && !said.b) { said.b = 1; shake = 1; flash = 0.8; boom(true); for (var q = 0; q < 100; q++) stars.push({ x: Math.random() * W, y: -40 - Math.random() * H, ty: Math.random() * H, r: 8 + Math.random() * 18, rot: Math.random() * 6, c: ['#fde047', '#fff7ae', '#f9a8d4', '#c4b5fd'][q % 4] }); }
          stars.forEach(function (st) { st.y += (st.ty - st.y) * Math.min(1, dt * 2.5); star(st.x, st.y, st.r, st.rot + t, st.c); });
          star(W * 0.3, by, R * (1 + Math.sin(t * 5) * 0.04), Math.sin(t) * 0.2, '#fde047', 90);
          man(W * 0.72, gy, Math.min(s0 * 2.7, gy * 0.82 / 135), t, false, true);
        } else if (t < F) {   // 6) thank you + how much was made
          var u6 = t - E;
          stars.forEach(function (st) { star(st.x, st.y + Math.sin(t + st.rot) * 4, st.r * 0.8, st.rot + t * 0.5, st.c, 10); });
          x.fillStyle = 'rgba(5,3,15,.55)'; x.fillRect(0, 0, W, H);
          var l1 = T('Thank you for coming with us this far 💜', 'شكراً إنكم وصلتوا معانا لحد دلوقتي 💜'), l2 = T('The creator of DINOSPEAR wishes you a happy ending', 'صاحب البرنامج بيتمنى لكم نهاية موفقة'), n = Math.min(data.things, Math.floor(data.things * Math.min(1, (u6 - 5) / 3)));
          if (!said.s) { said.s = 1; say(l1 + '. ' + l2 + '. ' + T('We made ' + data.things + ' things for you.', 'عملنا لكم ' + data.things + ' حاجة.')); }
          var fs = Math.max(20, Math.min(40, W / 22));
          text(l1, H * 0.2, fs, Math.min(1, u6 / 1));
          text(l2, H * 0.2 + fs * 1.5, fs * 0.8, Math.min(1, Math.max(0, (u6 - 2) / 1)));
          if (u6 > 5) { var big = Math.min(150, W / 4, H / 5); text((n > 0 ? n : 0) + '', H * 0.42 + big, big, 1); text(T('things were made for you', 'حاجة اتعملت عشانكم'), H * 0.42 + big + fs * 1.3, fs * 0.8, 1); }
          if (u6 > 9 && !said.end) { said.end = 1; var b = document.createElement('button'); b.textContent = T('Let\'s go! 🚀', 'يلا بينا! 🚀'); b.setAttribute('style', 'position:absolute;bottom:calc(40px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);border:0;border-radius:18px;padding:16px 30px;font:900 20px system-ui,Tahoma,sans-serif;background:#22c55e;color:#052e14;cursor:pointer'); b.onclick = end; wrap.appendChild(b); }
        }
        parts = parts.filter(function (p) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; x.globalAlpha = Math.max(0, Math.min(1, p.t)); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = 1; return p.t > 0; });
        if (flash > 0) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = 'rgba(255,255,255,' + flash + ')'; x.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2); }
      }
      raf = requestAnimationFrame(frame);
    }
  }

  window.DSMovie = { play: play };
  // plays by itself once, the first time the site is opened after the update goes live
  function auto() {
    var live = window.DSDrop ? DSDrop.DROPS[0].t : Date.parse('2026-12-09T00:00:00+02:00'), seen = false;
    try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!seen && Date.now() >= live) play();
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', auto); else auto();
  addEventListener('ds:dec9', function () { try { if (localStorage.getItem('ds_dec9_force') === '1') play(); } catch (e) {} });
})();
