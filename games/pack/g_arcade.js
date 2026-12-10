/* PACK 50 — group 1: run & reflex (12 games) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box, hit = PK.hit;

  PK.add({ id: 'dinorun', n: ['ركضة الديناصور', 'Dino Run'], i: '🦕', c: 'run', h: 2, t: 'k', d: ['فوق/مسافة = نطّة · تحت = انحناء (أو المس الشاشة للنط).', 'Up/Space = jump · Down = duck (or tap to jump).'], make: function (G) {
    var gy = 400, y = gy, vy = 0, sp = 320, obs = [], nt = 1, dist = 0, duck = false;
    function jump() { if (y >= gy) { vy = -760; G.beep(520, .08); } }
    return {
      key: function (k, d) { if (d && (k === 'up' || k === 'a')) jump(); },
      ptr: function (t) { if (t === 'down') jump(); },
      update: function (dt) {
        vy += 2100 * dt; y += vy * dt; if (y >= gy) { y = gy; vy = 0; } duck = !!G.k.down && y >= gy; sp += dt * 9; dist += sp * dt; G.set(dist / 10);
        nt -= dt; if (nt <= 0) { nt = PK.rnd(.8, 1.5) * 340 / sp + .35; if (dist > 1500 && Math.random() < .35) obs.push({ x: 850, y: gy - 74, w: 44, h: 26, bird: 1 }); else { var h = PK.ri(36, 78); obs.push({ x: 850, y: gy - h, w: PK.ri(22, 40), h: h }); } }
        var p = { x: 112, y: gy - (duck ? 30 : 60) - (gy - y), w: 36, h: duck ? 30 : 60 };
        obs.forEach(function (o) { o.x -= sp * dt; if (hit(p, { x: o.x + 4, y: o.y + 3, w: o.w - 8, h: o.h - 6 })) { G.shake(.3); G.beep(120, .3, 'sawtooth'); G.end(false); } }); obs = obs.filter(function (o) { return o.x > -60; });
      },
      draw: function (c) {
        bg(c, '#fde68a', '#fef3c7'); c.fillStyle = '#d6a45c'; c.fillRect(0, gy, 800, 100); c.fillStyle = '#c28f48'; for (var i = 0; i < 20; i++) c.fillRect(((i * 97 - dist * .6) % 840 + 840) % 840 - 20, gy + 18 + (i % 3) * 16, 30, 4);
        obs.forEach(function (o) { if (o.bird) { box(c, o.x, o.y, o.w, o.h, '#7c3aed', 8); box(c, o.x - 8, o.y + 4 + Math.sin(G.time * 18) * 8, 22, 6, '#a78bfa', 3); } else { box(c, o.x, o.y, o.w, o.h, '#15803d', 6); box(c, o.x - 8, o.y + o.h * .35, 10, 6, '#15803d', 3); } });
        var h = duck ? 30 : 60; box(c, 110, y - h, 40, h, '#16a34a', 10); circ(c, 140, y - h + 10, 3, '#fff'); box(c, 100, y - h + 14, 14, 10, '#15803d', 4);
        if (y >= gy) { var s = Math.sin(G.time * 22) * 6; box(c, 116, y - 4, 8, 6 + s, '#15803d', 2); }
        txt(c, Math.floor(dist / 10) + 'm', 740, 36, 26, '#78350f');
      }
    };
  } });

  PK.add({ id: 'flap', n: ['الصقر الطيّار', 'Flappy Falcon'], i: '🦅', c: 'run', h: 3, t: 'k', d: ['مسافة/فوق/لمس = رفرفة. عدّي من بين الأعمدة.', 'Space/Up/tap = flap. Pass between the pipes.'], make: function (G) {
    var y = 250, vy = 0, pipes = [], nt = 0, sc = 0;
    function flap() { vy = -430; G.beep(660, .06); }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'up')) flap(); }, ptr: function (t) { if (t === 'down') flap(); },
      update: function (dt) {
        vy += 1300 * dt; y += vy * dt; nt -= dt; if (nt <= 0) { nt = 1.55; pipes.push({ x: 850, gap: PK.rnd(150, 350), pass: 0 }); }
        pipes.forEach(function (p) { p.x -= 220 * dt; if (!p.pass && p.x < 100) { p.pass = 1; sc++; G.set(sc); G.beep(880, .05); } if (p.x < 140 && p.x > 60 && (y < p.gap - 70 || y > p.gap + 70)) { G.end(false); } }); pipes = pipes.filter(function (p) { return p.x > -80; });
        if (y > 480 || y < 0) G.end(false);
      },
      draw: function (c) {
        bg(c, '#7dd3fc', '#e0f2fe'); pipes.forEach(function (p) { box(c, p.x, 0, 60, p.gap - 70, '#16a34a', 6); box(c, p.x, p.gap + 70, 60, 500, '#16a34a', 6); box(c, p.x - 5, p.gap - 90, 70, 20, '#15803d', 6); box(c, p.x - 5, p.gap + 70, 70, 20, '#15803d', 6); });
        c.save(); c.translate(100, y); c.rotate(PK.clamp(vy / 700, -.5, .9)); circ(c, 0, 0, 18, '#f59e0b'); circ(c, 8, -5, 4, '#fff'); box(c, 10, 0, 16, 8, '#ea580c', 3); box(c, -14, -2 + Math.sin(G.time * 25) * 5, 18, 8, '#fbbf24', 4); c.restore();
        txt(c, String(sc), 400, 60, 54, '#0c4a6e');
      }
    };
  } });

  PK.add({ id: 'stack', n: ['برج الطوب', 'Tower Stack'], i: '🥞', c: 'run', h: 3, t: 'k', d: ['دوس مسافة/المس في اللحظة الصح عشان الطوبة تتسند على اللي تحتها.', 'Press Space/tap at the right moment to drop the block on the tower.'], make: function (G) {
    var layers = [{ x: 300, w: 200 }], cur = { x: 0, w: 200, dir: 1 }, sp = 260, cam = 0, h = 26;
    function drop() {
      var top = layers[layers.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), w = r - l;
      if (w <= 4) { G.end(false); return; }
      if (Math.abs(cur.x - top.x) < 8) { l = top.x; w = top.w; G.beep(990, .1); } else G.beep(520, .06);
      layers.push({ x: l, w: w }); G.set(layers.length - 1); cur = { x: dir0() ? -w : 800, w: w, dir: dir0() ? 1 : -1 }; sp = Math.min(560, sp + 12);
    }
    var flip = 0; function dir0() { flip ^= 1; return flip; }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'down' || k === 'up')) drop(); }, ptr: function (t) { if (t === 'down') drop(); },
      update: function (dt) { cur.x += cur.dir * sp * dt; if (cur.x + cur.w > 820) cur.dir = -1; if (cur.x < -20) cur.dir = 1; var want = Math.max(0, (layers.length - 8) * h); cam += (want - cam) * Math.min(1, dt * 4); },
      draw: function (c) {
        bg(c, '#312e81', '#1e1b4b'); var base = 470 + cam;
        layers.forEach(function (l, i) { box(c, l.x, base - (i + 1) * h, l.w, h - 2, 'hsl(' + (i * 28 % 360) + ',70%,55%)', 4); });
        box(c, cur.x, base - (layers.length + 1) * h - 20, cur.w, h - 2, 'hsl(' + (layers.length * 28 % 360) + ',80%,65%)', 4); txt(c, String(layers.length - 1), 400, 50, 48, '#fff');
      }
    };
  } });

  PK.add({ id: 'catch', n: ['سلة الفاكهة', 'Fruit Basket'], i: '🧺', c: 'run', h: 2, t: 'k', d: ['يمين/شمال أو اسحب بصباعك: امسك الفاكهة وبعّد عن القنابل 💣. ٣ أرواح.', 'Left/Right or drag: catch fruit, avoid bombs 💣. 3 lives.'], make: function (G) {
    var x = 400, items = [], nt = 0, lives = 3, F = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉'];
    return {
      ptr: function (t, px) { if (t === 'move' || t === 'down') x = px; },
      update: function (dt) {
        if (G.k.left) x -= 520 * dt; if (G.k.right) x += 520 * dt; x = PK.clamp(x, 50, 750); nt -= dt; if (nt <= 0) { nt = Math.max(.25, .8 - G.score / 400); var b = Math.random() < .2; items.push({ x: PK.rnd(30, 770), y: -20, v: PK.rnd(160, 260) + G.score * 1.2, e: b ? '💣' : F[PK.ri(0, 5)], b: b }); }
        items.forEach(function (o) { o.y += o.v * dt; if (o.y > 440 && o.y < 490 && Math.abs(o.x - x) < 55 && !o.done) { o.done = 1; if (o.b) { lives--; G.shake(.3); G.beep(110, .25, 'sawtooth'); if (lives <= 0) G.end(false); } else { G.add(10); G.beep(700, .05); } } if (o.y > 520 && !o.b && !o.done) { o.done = 1; lives--; if (lives <= 0) G.end(false); } }); items = items.filter(function (o) { return !o.done && o.y < 520; });
      },
      draw: function (c) { bg(c, '#fef9c3', '#bbf7d0'); items.forEach(function (o) { c.font = '38px serif'; c.textAlign = 'center'; c.fillText(o.e, o.x, o.y); }); box(c, x - 55, 450, 110, 36, '#a16207', 10); box(c, x - 62, 444, 124, 10, '#ca8a04', 5); txt(c, '❤️'.repeat(Math.max(0, lives)), 70, 30, 24); }
    };
  } });

  PK.add({ id: 'whack', n: ['اضرب الخلد', 'Whack-a-Mole'], i: '🔨', c: 'run', h: 1, t: 'p', d: ['المس/اضغط على الخلد اللي بيطلع. بسرعة! ٣٠ ثانية.', 'Tap the mole that pops up. Fast! 30 seconds.'], make: function (G) {
    var holes = [], tl = 30, ph = []; for (var i = 0; i < 9; i++) holes.push({ x: 200 + (i % 3) * 200, y: 150 + Math.floor(i / 3) * 130, t: 0, hit: 0 });
    return {
      ptr: function (t, x, y) { if (t !== 'down') return; holes.forEach(function (h) { if (h.t > 0 && !h.hit && PK.dist(x, y, h.x, h.y - 20) < 55) { h.hit = .3; G.add(10); G.beep(800, .06); } }); },
      update: function (dt) { tl -= dt; if (tl <= 0) G.end(true); if (Math.random() < dt * (1.2 + (30 - tl) / 20)) { var h = holes[PK.ri(0, 8)]; if (h.t <= 0) h.t = PK.rnd(.6, 1.1); } holes.forEach(function (h) { if (h.t > 0) h.t -= dt; if (h.hit > 0) h.hit -= dt; }); },
      draw: function (c) { bg(c, '#86efac', '#16a34a'); holes.forEach(function (h) { c.fillStyle = '#3f2a14'; c.beginPath(); c.ellipse(h.x, h.y, 60, 22, 0, 0, 7); c.fill(); if (h.t > 0) { var up = Math.min(1, h.t * 6, (h.hit > 0 ? 0 : 1)); circ(c, h.x, h.y - 30 * up, 36, h.hit > 0 ? '#ef4444' : '#92400e'); circ(c, h.x - 12, h.y - 38 * up, 5, '#fff'); circ(c, h.x + 12, h.y - 38 * up, 5, '#fff'); circ(c, h.x, h.y - 26 * up, 7, '#f472b6'); } }); txt(c, '⏱ ' + Math.ceil(tl), 700, 36, 28, '#fff'); }
    };
  } });

  PK.add({ id: 'slash', n: ['قطّع الفاكهة', 'Fruit Slash'], i: '🍉', c: 'run', h: 2, t: 'p', d: ['اسحب صباعك/الماوس على الفاكهة عشان تقطّعها. متقطعش القنابل!', 'Swipe over the fruit to slice it. Do not slice bombs!'], make: function (G) {
    var objs = [], trail = [], nt = 0, lives = 3, E = ['🍉', '🍊', '🍍', '🍎', '🥝'];
    return {
      ptr: function (t, x, y) { if (t === 'down') trail = []; if (t === 'move' && G.p.d || t === 'down') { trail.push({ x: x, y: y, t: .25 }); objs.forEach(function (o) { if (!o.cut && PK.dist(x, y, o.x, o.y) < 36) { o.cut = 1; if (o.b) { lives--; G.shake(.3); G.beep(100, .3, 'sawtooth'); if (lives <= 0) G.end(false); } else { G.add(10); G.beep(500 + Math.random() * 400, .06); } } }); } },
      update: function (dt) { nt -= dt; if (nt <= 0) { nt = Math.max(.35, 1 - G.score / 600); var b = Math.random() < .18; objs.push({ x: PK.rnd(120, 680), y: 520, vx: PK.rnd(-90, 90), vy: -PK.rnd(620, 760), e: b ? '💣' : E[PK.ri(0, 4)], b: b }); } objs.forEach(function (o) { o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > 540 && o.vy > 0 && !o.cut && !o.b && !o.gone) { o.gone = 1; lives--; if (lives <= 0) G.end(false); } }); objs = objs.filter(function (o) { return o.y < 560 && !(o.cut && o.y > 540); }); trail.forEach(function (t) { t.t -= dt; }); trail = trail.filter(function (t) { return t.t > 0; }); },
      draw: function (c) { bg(c, '#1e293b', '#0f172a'); objs.forEach(function (o) { c.font = o.cut ? '26px serif' : '48px serif'; c.textAlign = 'center'; c.fillText(o.cut ? (o.b ? '💥' : '✂️') : o.e, o.x, o.y); }); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); trail.forEach(function (t, i) { i ? c.lineTo(t.x, t.y) : c.moveTo(t.x, t.y); }); c.stroke(); txt(c, '❤️'.repeat(Math.max(0, lives)), 70, 30, 24); }
    };
  } });

  PK.add({ id: 'aim', n: ['مدرّب التصويب', 'Aim Trainer'], i: '🎳', c: 'run', h: 2, t: 'p', d: ['اضغط على الهدف قبل ما يختفي. بيصغّر ويسرّع!', 'Click the target before it vanishes. It shrinks and speeds up!'], make: function (G) {
    var tg = null, miss = 0, nt = 0, life = 1.4;
    function spawn() { tg = { x: PK.rnd(80, 720), y: PK.rnd(90, 430), r: Math.max(16, 44 - G.score / 12), t: life }; }
    spawn();
    return {
      ptr: function (t, x, y) { if (t !== 'down' || !tg) return; if (PK.dist(x, y, tg.x, tg.y) <= tg.r) { G.add(10); G.beep(900, .05); life = Math.max(.5, life - .03); spawn(); } else { miss++; G.beep(150, .1); if (miss >= 5) G.end(false); } },
      update: function (dt) { if (tg) { tg.t -= dt; if (tg.t <= 0) { miss++; G.beep(150, .1); if (miss >= 5) G.end(false); else spawn(); } } },
      draw: function (c) { bg(c, '#0f172a', '#1e293b'); if (tg) { var k = tg.t / life; circ(c, tg.x, tg.y, tg.r, '#ef4444'); circ(c, tg.x, tg.y, tg.r * .66, '#fff'); circ(c, tg.x, tg.y, tg.r * .33, '#ef4444'); c.strokeStyle = '#fbbf24'; c.lineWidth = 4; c.beginPath(); c.arc(tg.x, tg.y, tg.r + 8, 0, 6.28 * k); c.stroke(); } txt(c, '✖'.repeat(Math.min(5, miss)) + '·'.repeat(Math.max(0, 5 - miss)), 700, 30, 24, '#fca5a5'); }
    };
  } });

  PK.add({ id: 'jumper', n: ['نطّ للسما', 'Sky Hop'], i: '☁️', c: 'run', h: 3, t: 'k', d: ['يمين/شمال (أو مِيّل/اسحب) عشان تنط من سحابة لسحابة وتطلع لفوق.', 'Left/Right (or drag) to hop from cloud to cloud and climb.'], make: function (G) {
    var x = 400, y = 400, vy = -600, cam = 0, pl = [], top = 0;
    for (var i = 0; i < 9; i++) pl.push({ x: PK.rnd(40, 700), y: 480 - i * 75, w: 90 });
    pl[0].x = 350;
    return {
      ptr: function (t, px) { if (G.p.d) x = px; },
      update: function (dt) {
        if (G.k.left) x -= 420 * dt; if (G.k.right) x += 420 * dt; if (x < -10) x = 810; if (x > 810) x = -10; vy += 1500 * dt; y += vy * dt;
        if (vy > 0) pl.forEach(function (p) { if (y > p.y - 8 && y < p.y + 14 && x > p.x - 8 && x < p.x + p.w + 8 && y - vy * dt <= p.y + 4) { vy = -760; G.beep(600, .05); } });
        if (y < 250 + cam) { var d = 250 + cam - y; cam -= d; }   // camera follows up
        var hgt = Math.max(0, -cam); G.set(hgt / 10); while (pl[pl.length - 1].y > cam - 100) pl.push({ x: PK.rnd(20, 690), y: pl[pl.length - 1].y - PK.rnd(60, 70 + Math.min(40, hgt / 200)), w: Math.max(50, 90 - hgt / 150) });
        pl = pl.filter(function (p) { return p.y < cam + 560; }); if (y > cam + 520) G.end(false);
      },
      draw: function (c) { bg(c, '#38bdf8', '#e0f2fe'); c.save(); c.translate(0, -cam); pl.forEach(function (p) { box(c, p.x, p.y, p.w, 16, '#fff', 8); box(c, p.x + 6, p.y + 10, p.w - 12, 8, '#cbd5e1', 4); }); circ(c, x, y - 14, 16, '#f97316'); circ(c, x + 5, y - 18, 3, '#fff'); c.restore(); txt(c, Math.floor(G.score) + 'm', 730, 30, 24, '#0c4a6e'); }
    };
  } });

  PK.add({ id: 'lanes', n: ['زحمة الطريق', 'Traffic Dodge'], i: '🚗', c: 'run', h: 2, t: 'k', d: ['يمين/شمال (أو لمسة يمين/شمال) عشان تغيّر الحارة وتتفادى العربيات.', 'Left/Right (or tap sides) to change lane and dodge cars.'], make: function (G) {
    var lane = 1, tx = 400, x = 400, cars = [], nt = 0, sp = 360, off = 0; var LX = [270, 400, 530];
    function mv(d) { lane = PK.clamp(lane + d, 0, 2); G.beep(400, .04); }
    return {
      key: function (k, d) { if (d && k === 'left') mv(-1); if (d && k === 'right') mv(1); }, ptr: function (t, px) { if (t === 'down') mv(px < 400 ? -1 : 1); },
      update: function (dt) { x += (LX[lane] - x) * Math.min(1, dt * 14); sp += dt * 6; off = (off + sp * dt) % 80; G.add(dt * sp / 40); nt -= dt; if (nt <= 0) { nt = PK.rnd(.5, 1) * 380 / sp + .15; var l = PK.ri(0, 2); cars.push({ x: LX[l], y: -80, v: sp * PK.rnd(.45, .75), c: 'hsl(' + PK.ri(0, 360) + ',70%,55%)' }); } cars.forEach(function (o) { o.y += (sp - o.v) * dt; if (Math.abs(o.x - x) < 44 && Math.abs(o.y - 400) < 74) { G.shake(.4); G.beep(90, .4, 'sawtooth'); G.end(false); } }); cars = cars.filter(function (o) { return o.y < 600; }); },
      draw: function (c) { bg(c, '#166534', '#166534'); c.fillStyle = '#334155'; c.fillRect(200, 0, 400, 500); c.fillStyle = '#fbbf24'; for (var l = 0; l < 2; l++) for (var i = -1; i < 7; i++) c.fillRect(335 + l * 130, i * 80 + off, 6, 44); cars.forEach(function (o) { box(c, o.x - 25, o.y - 40, 50, 80, o.c, 10); box(c, o.x - 18, o.y - 22, 36, 22, '#bae6fd', 4); }); box(c, x - 25, 360, 50, 80, '#facc15', 10); box(c, x - 18, 378, 36, 22, '#bae6fd', 4); txt(c, Math.floor(G.score) + ' m', 700, 30, 24, '#fff'); }
    };
  } });

  PK.add({ id: 'gravity', n: ['عكس الجاذبية', 'Gravity Flip'], i: '🔄', c: 'run', h: 3, t: 'k', d: ['مسافة/لمس = اقلب الجاذبية (فوق ↔ تحت) وعدّي الأشواك.', 'Space/tap = flip gravity (up ↔ down) and pass the spikes.'], make: function (G) {
    var y = 400, g = 1, vy = 0, sp = 320, sps = [], nt = 1, dist = 0;
    function flip() { g = -g; vy = 0; G.beep(300, .06); }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'up' || k === 'down')) flip(); }, ptr: function (t) { if (t === 'down') flip(); },
      update: function (dt) { vy += g * 2400 * dt; y += vy * dt; if (y > 420) { y = 420; vy = 0; } if (y < 80) { y = 80; vy = 0; } sp += dt * 8; dist += sp * dt; G.set(dist / 10); nt -= dt; if (nt <= 0) { nt = PK.rnd(.6, 1.2) * 330 / sp + .25; var top = Math.random() < .5; sps.push({ x: 860, top: top, h: PK.ri(40, 90) }); } var p = { x: 100, y: y - 16, w: 32, h: 32 }; sps.forEach(function (s) { s.x -= sp * dt; var r = s.top ? { x: s.x + 6, y: 60, w: 28, h: s.h } : { x: s.x + 6, y: 440 - s.h, w: 28, h: s.h }; if (hit(p, r)) { G.shake(.3); G.end(false); } }); sps = sps.filter(function (s) { return s.x > -50; }); },
      draw: function (c) { bg(c, '#0f172a', '#1e1b4b'); c.fillStyle = '#6366f1'; c.fillRect(0, 440, 800, 60); c.fillRect(0, 0, 800, 60); sps.forEach(function (s) { c.fillStyle = '#f43f5e'; c.beginPath(); if (s.top) { c.moveTo(s.x, 60); c.lineTo(s.x + 40, 60); c.lineTo(s.x + 20, 60 + s.h); } else { c.moveTo(s.x, 440); c.lineTo(s.x + 40, 440); c.lineTo(s.x + 20, 440 - s.h); } c.fill(); }); box(c, 100, y - 16, 32, 32, '#22d3ee', 8); txt(c, Math.floor(dist / 10) + 'm', 730, 90, 24); }
    };
  } });

  PK.add({ id: 'tapspeed', n: ['سرعة الإيد', 'Tap Speed'], i: '⚡', c: 'run', h: 1, t: 'k', d: ['دوس مسافة (أو المس) بأسرع ما تقدر في ١٠ ثواني!', 'Hit Space (or tap) as fast as you can for 10 seconds!'], make: function (G) {
    var tl = 10, n = 0, on = false, pulse = 0;
    function tap() { if (!on) on = true; n++; G.set(n); pulse = 1; G.beep(300 + n * 4, .03); }
    return { key: function (k, d) { if (d && (k === 'a' || k === 'up' || k === 'down' || k === 'left' || k === 'right')) tap(); }, ptr: function (t) { if (t === 'down') tap(); },
      update: function (dt) { pulse = Math.max(0, pulse - dt * 6); if (on) { tl -= dt; if (tl <= 0) { G.score = n; G.end(true, (n / 10).toFixed(1) + ' /s'); } } },
      draw: function (c) { bg(c, '#fef08a', '#f59e0b'); circ(c, 400, 260, 120 + pulse * 20, '#ef4444'); circ(c, 400, 260, 90 + pulse * 15, '#fca5a5'); txt(c, String(n), 400, 260, 70, '#7f1d1d'); txt(c, on ? '⏱ ' + tl.toFixed(1) : PK.T('ابدأ بالدوس!', 'Start tapping!'), 400, 60, 34, '#78350f'); } };
  } });

  PK.add({ id: 'reflex', n: ['لون ولا كلمة؟', 'Colour or Word?'], i: '⏱️', c: 'run', h: 3, t: 'k', d: ['بصّ على لون الحبر مش على المكتوب: لو الحبر نفس اسم اللون اللي الكلمة بتقوله دوس يمين ✔، غير كده شمال ✘.', 'Look at the INK colour: if it equals the colour the word names, press Right ✔, otherwise Left ✘.'], make: function (G) {
    var N = [['أحمر', 'RED', '#ef4444'], ['أخضر', 'GREEN', '#22c55e'], ['أزرق', 'BLUE', '#3b82f6'], ['أصفر', 'YELLOW', '#eab308']], cur = null, tl = 1.6, flash = 0, lives = 3;
    function nxt() { var a = PK.ri(0, 3), b = Math.random() < .5 ? a : PK.ri(0, 3); cur = { name: a, ink: b, ok: a === b }; tl = Math.max(.7, 1.7 - G.score / 300); }
    function ans(y) { if (y === cur.ok) { G.add(10); G.beep(800, .05); flash = .15; } else { lives--; G.beep(140, .2, 'sawtooth'); flash = -.2; if (lives <= 0) { G.end(false); return; } } nxt(); }
    nxt();
    return { key: function (k, d) { if (!d) return; if (k === 'right') ans(true); if (k === 'left') ans(false); }, ptr: function (t, x) { if (t === 'down') ans(x > 400); },
      update: function (dt) { tl -= dt; if (flash > 0) flash -= dt; if (flash < 0) flash += dt; if (tl <= 0) { lives--; if (lives <= 0) G.end(false); else nxt(); } },
      draw: function (c) { bg(c, flash > 0 ? '#14532d' : flash < 0 ? '#7f1d1d' : '#0f172a', '#1e293b'); txt(c, PK.en ? N[cur.name][1] : N[cur.name][0], 400, 230, 110, N[cur.ink][2]); box(c, 80, 420, 260, 50, '#7f1d1d', 12); box(c, 460, 420, 260, 50, '#14532d', 12); txt(c, '✘ ' + PK.T('مش نفس اللون', 'No'), 210, 445, 22); txt(c, '✔ ' + PK.T('نفس اللون', 'Match'), 590, 445, 22); box(c, 100, 60, 600 * Math.max(0, tl / 1.7), 10, '#fbbf24', 5); txt(c, '❤️'.repeat(Math.max(0, lives)), 70, 30, 22); } };
  } });
})();
