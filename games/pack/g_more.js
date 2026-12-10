/* PACK — 50 MORE games that work with no internet (10 kinds × 5 twists, each twist changes the rules, not just the colour) */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box, hit = PK.hit, rnd = PK.rnd, ri = PK.ri, T = PK.T;
  PK.cats.quick = ['⚡ سريعة وخفيفة', 'Quick & light'];
  PK.cats.brain = ['🧠 شغّل مخك', 'Brain'];
  PK.cats.sport = ['⚽ رياضة', 'Sports'];
  PK.cats.chill = ['🌙 هادية', 'Chill'];
  function fam(base, c, t, list, make) {
    list.forEach(function (v, i) { PK.add({ id: base + (i + 1), n: v.n, i: v.i, c: c, h: v.h, t: t, d: v.d, make: function (G) { return make(G, v); } }); });
  }
  function hearts(c, n, x) { for (var i = 0; i < n; i++) txt(c, '❤', (x || 30) + i * 28, 30, 22, '#ef4444'); }
  function timeBar(c, left, full) { box(c, 0, 0, 800 * Math.max(0, left / full), 6, left < full * .2 ? '#ef4444' : '#22c55e'); }
  function btns(n, y, h) { var w = n === 2 ? 260 : 210, gap = (800 - n * w) / (n + 1), o = []; for (var i = 0; i < n; i++) o.push({ x: gap + i * (w + gap), y: y, w: w, h: h || 100 }); return o; }
  function inB(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

  // 1) RAIN DODGE — move at the bottom, dodge what falls (some twists have coins to grab)
  fam('rain', 'quick', 'k', [
    { n: ['مطر النيازك', 'Meteor Rain'], i: '🌠', h: 2, d: ['يمين/شمال أو اسحب: اهرب من النيازك. 3 أرواح.', 'Left/right or drag: dodge the meteors. 3 lives.'], col: '#f97316', sp: 220, rate: .45, sky: ['#1e1b4b', '#4c1d95'] },
    { n: ['تلج وعملات', 'Hail & Coins'], i: '🌨️', h: 2, d: ['اهرب من التلج وامسك العملات الدهب (+10).', 'Dodge the hail, grab gold coins (+10).'], col: '#bae6fd', sp: 240, rate: .4, coin: .35, sky: ['#0c4a6e', '#38bdf8'] },
    { n: ['سهام الحصن', 'Arrow Storm'], i: '🏯', h: 3, d: ['السهام سريعة ورفيعة — ركّز!', 'Fast thin arrows — focus!'], col: '#a16207', sp: 420, rate: .3, thin: 1, sky: ['#78350f', '#fbbf24'] },
    { n: ['الحمض الأخضر', 'Acid Drops'], i: '🧪', h: 3, d: ['النقط بتعمل بُقع على الأرض بتفضل شوية — متدوسش عليها.', 'Drops leave puddles for a while — don\'t step in them.'], col: '#84cc16', sp: 260, rate: .5, puddle: 1, sky: ['#14532d', '#365314'] },
    { n: ['الجاذبية المجنونة', 'Wobbly Gravity'], i: '🪀', h: 4, d: ['الحاجات بتقع وبتتمايل يمين وشمال.', 'Things fall and sway left and right.'], col: '#e879f9', sp: 230, rate: .38, sway: 1, coin: .2, sky: ['#3b0764', '#831843'] }
  ], function (G, v) {
    var px = 400, items = [], nt = .5, lives = 3, inv = 0, pud = [], t = 0;
    return {
      ptr: function (ty, x) { if (ty !== 'up') px = x; },
      update: function (dt) {
        t += dt; if (G.k.left) px -= 420 * dt; if (G.k.right) px += 420 * dt; px = PK.clamp(px, 30, 770); inv -= dt;
        nt -= dt; if (nt <= 0) { nt = v.rate * (1 - Math.min(.5, t / 120)); var co = v.coin && Math.random() < v.coin; items.push({ x: rnd(20, 780), y: -20, coin: co, ph: rnd(0, 6), s: v.sp * rnd(.85, 1.25) * (1 + t / 90) }); }
        var p = { x: px - 26, y: 440, w: 52, h: 36 };
        items.forEach(function (o) {
          o.y += o.s * dt; if (v.sway) o.x += Math.sin(G.time * 3 + o.ph) * 120 * dt;
          var b = v.thin ? { x: o.x - 3, y: o.y - 18, w: 6, h: 36 } : { x: o.x - 12, y: o.y - 12, w: 24, h: 24 };
          if (!o.dead && hit(p, b)) { o.dead = 1; if (o.coin) { G.add(10); G.beep(990, .05); } else if (inv <= 0) { lives--; inv = 1; G.shake(.3); G.beep(140, .2, 'sawtooth'); if (lives <= 0) G.end(false); } }
          if (!o.dead && o.y > 470) { o.dead = 1; if (v.puddle && !o.coin) pud.push({ x: o.x, t: 3 }); }
        });
        pud.forEach(function (q) { q.t -= dt; if (inv <= 0 && Math.abs(q.x - px) < 40 && q.t > 0) { lives--; inv = 1; G.shake(.2); if (lives <= 0) G.end(false); } });
        pud = pud.filter(function (q) { return q.t > 0; }); items = items.filter(function (o) { return !o.dead && o.y < 520; });
        G.add(dt * 5);
      },
      draw: function (c) {
        bg(c, v.sky[0], v.sky[1]); box(c, 0, 476, 800, 24, '#0f172a');
        pud.forEach(function (q) { box(c, q.x - 34, 470, 68, 8, 'rgba(132,204,22,' + Math.min(1, q.t) + ')', 4); });
        items.forEach(function (o) { if (o.coin) { circ(c, o.x, o.y, 12, '#facc15'); circ(c, o.x, o.y, 6, '#fde68a'); } else if (v.thin) box(c, o.x - 3, o.y - 18, 6, 36, v.col, 3); else { circ(c, o.x, o.y, 13, v.col); circ(c, o.x - 4, o.y - 4, 4, 'rgba(255,255,255,.5)'); } });
        if (inv <= 0 || Math.floor(G.time * 12) % 2) { box(c, px - 26, 440, 52, 36, '#22d3ee', 10); circ(c, px - 9, 454, 4, '#0f172a'); circ(c, px + 9, 454, 4, '#0f172a'); }
        hearts(c, lives); txt(c, String(Math.floor(G.score)), 740, 30, 26, '#fff');
      }
    };
  });

  // 2) QUICK MATH — 45 seconds, tap the right answer (or ◀ ▲ ▶)
  fam('math', 'brain', 'p', [
    { n: ['جمع سريع', 'Fast Adding'], i: '➕', h: 1, d: ['اجمع بسرعة واختار الإجابة الصح. الغلط بياكل 3 ثواني.', 'Add fast, pick the right answer. A miss costs 3 s.'], k: 'add' },
    { n: ['جدول الضرب', 'Times Tables'], i: '✖️', h: 2, d: ['اضرب واختار الصح — 45 ثانية.', 'Multiply and pick — 45 seconds.'], k: 'mul' },
    { n: ['خلطبيطة', 'Mixed Ops'], i: '🧮', h: 3, d: ['جمع وطرح وضرب مع بعض.', 'Add, subtract and multiply mixed.'], k: 'mix' },
    { n: ['أكبر ولا أصغر', 'Bigger or Smaller'], i: '⚖️', h: 2, d: ['قارن الحسبتين: < أو = أو >.', 'Compare both sums: < or = or >.'], k: 'cmp' },
    { n: ['صح ولا غلط', 'True or False'], i: '✅', h: 2, d: ['المعادلة دي صح ولا غلط؟ بسرعة!', 'Is the equation right? Fast!'], k: 'tf' }
  ], function (G, v) {
    var left = 45, q, streak = 0, flash = 0, fc = '#22c55e';
    function make() {
      var a, b, ans, s, opts;
      if (v.k === 'add') { a = ri(2, 30 + G.score / 2); b = ri(2, 30 + G.score / 2); ans = a + b; s = a + ' + ' + b; }
      else if (v.k === 'mul') { a = ri(2, 12); b = ri(2, 12); ans = a * b; s = a + ' × ' + b; }
      else if (v.k === 'mix') { var op = ri(0, 2); a = ri(2, 20); b = ri(2, op === 2 ? 9 : 20); if (op === 1 && b > a) { var sw = a; a = b; b = sw; } ans = op === 0 ? a + b : op === 1 ? a - b : a * b; s = a + [' + ', ' − ', ' × '][op] + b; }
      if (v.k === 'cmp') { var x1 = ri(2, 15), x2 = ri(2, 15), y1 = ri(2, 15), y2 = x1 + x2 - y1 + (Math.random() < .3 ? 0 : ri(-3, 3)); if (y2 < 0) y2 = ri(1, 9); var l = x1 + x2, r = y1 + y2; s = x1 + '+' + x2 + '   ?   ' + y1 + '+' + y2; opts = ['<', '=', '>']; ans = l < r ? '<' : l === r ? '=' : '>'; return { s: s, opts: opts, ans: ans }; }
      if (v.k === 'tf') { a = ri(2, 12); b = ri(2, 12); var mulq = Math.random() < .5, real = mulq ? a * b : a + b, shown = Math.random() < .5 ? real : real + PK.shuffle([-2, -1, 1, 2, 10])[0]; s = a + (mulq ? ' × ' : ' + ') + b + ' = ' + shown; return { s: s, opts: ['✔', '✘'], ans: shown === real ? '✔' : '✘' }; }
      var set = [ans]; while (set.length < 3) { var w = ans + ri(-6, 6); if (set.indexOf(w) < 0) set.push(w); }
      return { s: s, opts: PK.shuffle(set), ans: ans };
    }
    q = make();
    function pick(i) { if (i >= q.opts.length) return; if (q.opts[i] === q.ans) { streak++; G.add(10 + Math.min(10, streak)); G.beep(880, .05); fc = '#22c55e'; } else { streak = 0; left -= 3; G.beep(160, .2, 'square'); G.shake(.2); fc = '#ef4444'; } flash = .25; q = make(); }
    return {
      key: function (k, d) { if (!d) return; var n = q.opts.length; if (k === 'left') pick(0); else if (k === 'right') pick(n - 1); else if ((k === 'up' || k === 'a') && n === 3) pick(1); },
      ptr: function (t, x, y) { if (t !== 'down') return; btns(q.opts.length, 320).forEach(function (b, i) { if (inB(b, x, y)) pick(i); }); },
      update: function (dt) { left -= dt; flash -= dt; if (left <= 0) G.end(G.score >= 150, T('خلص الوقت', 'Time up')); },
      draw: function (c) {
        bg(c, '#0f172a', '#1e293b'); timeBar(c, left, 45); if (flash > 0) box(c, 0, 0, 800, 500, fc === '#22c55e' ? 'rgba(34,197,94,.15)' : 'rgba(239,68,68,.18)');
        c.save(); c.direction = 'ltr'; txt(c, q.s, 400, 170, 64, '#fff');
        btns(q.opts.length, 320).forEach(function (b, i) { box(c, b.x, b.y, b.w, b.h, '#334155', 18); txt(c, String(q.opts[i]), b.x + b.w / 2, b.y + b.h / 2, 44, '#fde047'); }); c.restore();
        txt(c, Math.ceil(left) + 's', 60, 40, 24, '#94a3b8'); txt(c, String(Math.floor(G.score)), 740, 40, 26, '#fff'); if (streak > 2) txt(c, '🔥 ×' + streak, 400, 60, 22, '#fb923c');
      }
    };
  });

  // 3) PONG vs the computer — first to 7
  fam('pong', 'sport', 'k', [
    { n: ['بينج بونج كلاسيك', 'Classic Pong'], i: '🎾', h: 2, d: ['فوق/تحت أو اسحب: رجّع الكورة. أول واحد يجيب 7.', 'Up/down or drag: return the ball. First to 7.'], sp: 380, ai: .75, ph: 90, nb: 1 },
    { n: ['بونج سريع', 'Turbo Pong'], i: '🎱', h: 3, d: ['الكورة بتسرّع كل خبطة.', 'The ball speeds up every hit.'], sp: 440, ai: .82, ph: 90, nb: 1, acc: 1.08 },
    { n: ['المضرب الصغير', 'Tiny Paddle'], i: '🤏', h: 4, d: ['مضربك صغير ومضرب الكمبيوتر كبير.', 'Your paddle is tiny, the CPU\'s is big.'], sp: 380, ai: .7, ph: 50, cph: 120, nb: 1 },
    { n: ['كورتين', 'Two Balls'], i: '⚪', h: 4, d: ['كورتين في نفس الوقت!', 'Two balls at once!'], sp: 340, ai: .7, ph: 90, nb: 2 },
    { n: ['الكورة الملفوفة', 'Curve Ball'], i: '🌪️', h: 3, d: ['لو ضربت الكورة وانت بتتحرك بتلف.', 'Hit while moving to curve the ball.'], sp: 360, ai: .75, ph: 90, nb: 1, curve: 1 }
  ], function (G, v) {
    var py = 250, cy = 250, me = 0, cpu = 0, balls = [], pv = 0, cph = v.cph || v.ph;
    function serve(dir) { return { x: 400, y: rnd(150, 350), vx: v.sp * dir, vy: rnd(-200, 200), spin: 0 }; }
    for (var i = 0; i < v.nb; i++) balls.push(serve(i % 2 ? 1 : -1));
    return {
      ptr: function (t, x, y) { if (t !== 'up') py = y; },
      update: function (dt) {
        var oy = py; if (G.k.up) py -= 460 * dt; if (G.k.down) py += 460 * dt; py = PK.clamp(py, v.ph / 2, 500 - v.ph / 2); pv = (py - oy) / dt;
        var tgt = balls.reduce(function (a, b) { return b.vx > 0 && (!a || b.x > a.x) ? b : a; }, null);
        if (tgt) cy += PK.clamp(tgt.y - cy, -400 * v.ai * dt * 1.3, 400 * v.ai * dt * 1.3); cy = PK.clamp(cy, cph / 2, 500 - cph / 2);
        balls.forEach(function (b, i) {
          b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.spin * dt; if (b.y < 10 || b.y > 490) { b.vy = -b.vy; b.spin = -b.spin; b.y = PK.clamp(b.y, 10, 490); }
          if (b.vx < 0 && b.x < 44 && b.x > 20 && Math.abs(b.y - py) < v.ph / 2 + 10) { b.vx = -b.vx * (v.acc || 1.03); b.vy += (b.y - py) * 4; if (v.curve) b.spin = PK.clamp(pv * 1.2, -900, 900); G.beep(600, .04); }
          if (b.vx > 0 && b.x > 756 && b.x < 780 && Math.abs(b.y - cy) < cph / 2 + 10) { b.vx = -b.vx * (v.acc || 1.03); b.vy += (b.y - cy) * 4; b.spin = 0; G.beep(500, .04); }
          if (b.x < -20) { cpu++; G.beep(150, .2); balls[i] = serve(1); } if (b.x > 820) { me++; G.set(me * 10); G.beep(900, .1); balls[i] = serve(-1); }
        });
        if (me >= 7) G.end(true); if (cpu >= 7) G.end(false);
      },
      draw: function (c) {
        bg(c, '#022c22', '#064e3b'); for (var y = 0; y < 500; y += 30) box(c, 398, y, 4, 16, 'rgba(255,255,255,.3)');
        box(c, 24, py - v.ph / 2, 14, v.ph, '#22d3ee', 6); box(c, 762, cy - cph / 2, 14, cph, '#f472b6', 6);
        balls.forEach(function (b) { circ(c, b.x, b.y, 10, '#fff'); });
        txt(c, String(me), 330, 50, 48, '#22d3ee'); txt(c, String(cpu), 470, 50, 48, '#f472b6');
      }
    };
  });

  // 4) BUBBLE POP — tap only the bubbles in the target colour
  var BC = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];
  fam('bubble', 'chill', 'p', [
    { n: ['فقاقيع هادية', 'Calm Bubbles'], i: '🫙', h: 1, d: ['فقّع الفقاقيع اللي بلون الهدف بس. الغلط بياخد روح.', 'Pop only bubbles in the target colour. A wrong one costs a life.'], nc: 3, sp: 70, r: 38 },
    { n: ['ألوان كتير', 'Many Colours'], i: '🖍️', h: 2, d: ['6 ألوان — بص كويس.', '6 colours — look closely.'], nc: 6, sp: 80, r: 34 },
    { n: ['فقاقيع صغيرة', 'Tiny Bubbles'], i: '🔹', h: 3, d: ['فقاقيع صغيرة وسريعة.', 'Small fast bubbles.'], nc: 4, sp: 130, r: 22 },
    { n: ['القنبلة السودا', 'Black Bomb'], i: '🧨', h: 3, d: ['متلمسش الفقاقيع السودا أبداً!', 'Never touch the black bubbles!'], nc: 4, sp: 90, r: 32, bomb: 1 },
    { n: ['الهدف بيتغير', 'Shifting Target'], i: '🔁', h: 3, d: ['اللون المطلوب بيتغير كل 5 فقاقيع.', 'The target colour changes every 5 pops.'], nc: 4, sp: 90, r: 32, shift: 1 }
  ], function (G, v) {
    var bs = [], nt = 0, tg = ri(0, v.nc - 1), lives = 3, left = 60, pops = 0, fx = [];
    return {
      ptr: function (t, x, y) {
        if (t !== 'down') return;
        for (var i = bs.length - 1; i >= 0; i--) { var b = bs[i]; if (Math.hypot(b.x - x, b.y - y) < b.r + 6) { bs.splice(i, 1); fx.push({ x: b.x, y: b.y, t: .3, c: b.bomb ? '#000' : BC[b.c] });
          if (b.bomb) { G.shake(.4); G.beep(90, .4, 'sawtooth'); G.end(false, T('القنبلة!', 'The bomb!')); return; }
          if (b.c === tg) { pops++; G.add(10); G.beep(700 + pops * 5, .05); if (v.shift && pops % 5 === 0) tg = ri(0, v.nc - 1); }
          else { lives--; G.shake(.2); G.beep(160, .2, 'square'); if (lives <= 0) G.end(false); } return; } }
      },
      update: function (dt) {
        left -= dt; if (left <= 0) return G.end(true, T('خلص الوقت', 'Time up'));
        nt -= dt; if (nt <= 0) { nt = .45; var bomb = v.bomb && Math.random() < .15; bs.push({ x: rnd(50, 750), y: 540, r: v.r * rnd(.8, 1.2), c: Math.random() < .4 ? tg : ri(0, v.nc - 1), bomb: bomb, ph: rnd(0, 6), s: v.sp * rnd(.8, 1.4) }); }
        bs.forEach(function (b) { b.y -= b.s * dt; b.x += Math.sin(G.time * 2 + b.ph) * 30 * dt; }); bs = bs.filter(function (b) { return b.y > -60; });
        fx.forEach(function (f) { f.t -= dt; }); fx = fx.filter(function (f) { return f.t > 0; });
      },
      draw: function (c) {
        bg(c, '#0c4a6e', '#082f49'); timeBar(c, left, 60);
        bs.forEach(function (b) { circ(c, b.x, b.y, b.r, b.bomb ? '#111827' : BC[b.c]); circ(c, b.x - b.r * .35, b.y - b.r * .35, b.r * .25, 'rgba(255,255,255,.55)'); if (b.bomb) txt(c, '💣', b.x, b.y, b.r, '#fff'); });
        fx.forEach(function (f) { c.strokeStyle = f.c; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, 50 * (1 - f.t / .3) + 10, 0, 7); c.stroke(); });
        box(c, 330, 14, 140, 44, 'rgba(0,0,0,.4)', 14); circ(c, 360, 36, 14, BC[tg]); txt(c, T('الهدف', 'Target'), 420, 36, 18, '#fff');
        hearts(c, lives); txt(c, String(Math.floor(G.score)), 740, 36, 26, '#fff');
      }
    };
  });

  // 5) COLOUR GATES — change your colour to match the gate before it reaches you
  fam('gates', 'quick', 'k', [
    { n: ['بوابات الألوان', 'Colour Gates'], i: '🚪', h: 2, d: ['مسافة/لمس = غيّر لونك. لازم يبقى زي لون البوابة.', 'Space/tap = change colour. Match the gate.'], k: 2, sp: 220, gap: 1.6 },
    { n: ['3 ألوان', 'Three Colours'], i: '🔺', h: 3, d: ['3 ألوان بتلف بالترتيب.', 'Three colours in a loop.'], k: 3, sp: 230, gap: 1.5 },
    { n: ['4 ألوان', 'Four Colours'], i: '🟥', h: 4, d: ['4 ألوان — فكّر قبل ما تدوس.', 'Four colours — think before you tap.'], k: 4, sp: 240, gap: 1.6 },
    { n: ['البوابات المتلاحقة', 'Gate Rush'], i: '💨', h: 4, d: ['بوابات ورا بعض بسرعة.', 'Gates come fast, one after another.'], k: 2, sp: 330, gap: .9 },
    { n: ['ارجع لورا', 'Reverse Gear'], i: '↩️', h: 3, d: ['▲ = اللون اللي بعده · ▼ = اللي قبله.', '▲ = next colour · ▼ = previous colour.'], k: 4, sp: 220, gap: 1.5, back: 1 }
  ], function (G, v) {
    var me = 0, gates = [], nt = 1, passed = 0;
    function nx(d) { me = (me + d + v.k) % v.k; G.beep(500 + me * 120, .04); }
    return {
      key: function (k, d) { if (!d) return; if (v.back && k === 'down') nx(-1); else if (k === 'a' || k === 'up') nx(1); },
      ptr: function (t, x, y) { if (t === 'down') nx(v.back && y > 250 ? -1 : 1); },
      update: function (dt) {
        var sp = v.sp + passed * 4; nt -= dt; if (nt <= 0) { nt = v.gap * 220 / sp; gates.push({ x: 830, c: ri(0, v.k - 1) }); }
        gates.forEach(function (g) { g.x -= sp * dt; if (!g.done && g.x < 200) { g.done = 1; if (g.c === me) { passed++; G.set(passed); G.beep(880, .05); } else { G.shake(.4); G.beep(120, .3, 'sawtooth'); G.end(false); } } });
        gates = gates.filter(function (g) { return g.x > -40; });
      },
      draw: function (c) {
        bg(c, '#111827', '#1f2937');
        gates.forEach(function (g) { box(c, g.x - 10, 60, 20, 380, BC[g.c], 8); });
        circ(c, 200, 250, 30, BC[me]); circ(c, 190, 240, 8, 'rgba(255,255,255,.6)');
        for (var i = 0; i < v.k; i++) circ(c, 60 + i * 34, 470, i === me ? 13 : 9, BC[i]);
        txt(c, String(passed), 740, 40, 30, '#fff');
      }
    };
  });

  // 6) PENALTY KICKS — 10 shots, tap when the aim is where you want it
  fam('penalty', 'sport', 'p', [
    { n: ['ضربات جزاء', 'Penalty Kicks'], i: '🥅', h: 2, d: ['الهدف بيتحرك — المس عشان تشوط. 10 شوطات، جيب 6 تكسب.', 'The aim moves — tap to shoot. 10 shots, score 6 to win.'], gk: .45, gw: 1, as: 1 },
    { n: ['حارس محترف', 'Pro Keeper'], i: '🧤', h: 4, d: ['الحارس بيقرا الشوطة كويس.', 'The keeper reads your shot well.'], gk: .7, gw: 1, as: 1.1 },
    { n: ['الهوا', 'Windy Day'], i: '🌬️', h: 3, d: ['الهوا بيزق الكورة — حسبها.', 'The wind pushes the ball — allow for it.'], gk: .45, gw: 1, as: 1, wind: 1 },
    { n: ['المرمى الضيق', 'Narrow Goal'], i: '📏', h: 4, d: ['المرمى أضيق بكتير.', 'A much narrower goal.'], gk: .45, gw: .7, as: 1.2 },
    { n: ['الأهداف الدهب', 'Golden Targets'], i: '🥇', h: 3, d: ['شوط في الدواير الدهب في الزوايا = 3 جون.', 'Hit the golden corner rings = 3 goals.'], gk: .5, gw: 1, as: 1, gold: 1 }
  ], function (G, v) {
    var shots = 0, goals = 0, ax = 400, ay = 200, t = 0, ball = null, kx = 400, msg = '', mt = 0, wind = 0;
    var GL = 400 - 260 * v.gw, GR = 400 + 260 * v.gw, GT = 90, GB = 300;
    function newWind() { wind = v.wind ? rnd(-140, 140) : 0; }
    newWind();
    function shoot() {
      if (ball || G.over) return; shots++; var tx = ax, ty = ay;
      var guess = Math.random() < v.gk ? tx + rnd(-60, 60) : rnd(GL + 40, GR - 40);
      ball = { x: 400, y: 450, tx: tx + wind, ty: ty, t: 0, kg: guess }; G.beep(300, .06);
    }
    return {
      key: function (k, d) { if (d && k === 'a') shoot(); },
      ptr: function (t2) { if (t2 === 'down') shoot(); },
      update: function (dt) {
        t += dt * v.as; ax = 400 + Math.sin(t * 1.7) * (GR - GL) / 2 * 1.1; ay = (GT + GB) / 2 + Math.sin(t * 2.6) * (GB - GT) / 2 * 1.1; mt -= dt;
        if (ball) {
          ball.t += dt * 1.8; kx += PK.clamp(ball.kg - kx, -500 * dt, 500 * dt);
          ball.x = 400 + (ball.tx - 400) * ball.t; ball.y = 450 + (ball.ty - 450) * ball.t;
          if (ball.t >= 1) {
            var inGoal = ball.tx > GL && ball.tx < GR && ball.ty > GT && ball.ty < GB, saved = Math.abs(ball.tx - kx) < 70 && ball.ty > 150;
            var gold = v.gold && inGoal && !saved && (ball.ty < GT + 60) && (ball.tx < GL + 70 || ball.tx > GR - 70);
            if (inGoal && !saved) { goals += gold ? 3 : 1; G.set(goals * 10); msg = gold ? T('🌟 جون دهب! +3', '🌟 Golden goal! +3') : T('⚽ جوووون!', '⚽ GOAL!'); G.beep(900, .2); }
            else { msg = saved ? T('🧤 الحارس مسكها', '🧤 Saved') : T('❌ برّه', '❌ Missed'); G.beep(150, .2); }
            mt = 1; ball = null; kx = 400; newWind();
            if (shots >= 10) G.end(goals >= 6, goals + '/10');
          }
        }
      },
      draw: function (c) {
        bg(c, '#166534', '#15803d'); box(c, GL - 8, GT - 8, GR - GL + 16, 8, '#fff'); box(c, GL - 8, GT - 8, 8, GB - GT + 8, '#fff'); box(c, GR, GT - 8, 8, GB - GT + 8, '#fff');
        c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (var x = GL; x < GR; x += 20) { c.beginPath(); c.moveTo(x, GT); c.lineTo(x, GB); c.stroke(); }
        if (v.gold) { [[GL + 35, GT + 30], [GR - 35, GT + 30]].forEach(function (p) { c.strokeStyle = '#facc15'; c.lineWidth = 4; c.beginPath(); c.arc(p[0], p[1], 28, 0, 7); c.stroke(); }); }
        box(c, kx - 40, 200, 80, 100, '#f59e0b', 14); circ(c, kx, 190, 18, '#fde68a');
        if (!ball) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(ax, ay, 18, 0, 7); c.stroke(); circ(c, ax, ay, 4, '#fff'); }
        var b = ball || { x: 400, y: 450, t: 0 }; circ(c, b.x, b.y, 16 - b.t * 7, '#fff'); circ(c, b.x - 3, b.y - 3, 5 - b.t * 2, '#111');
        if (v.wind) txt(c, (wind < 0 ? '⬅ ' : '➡ ') + Math.abs(Math.round(wind / 10)) + ' 🌬️', 110, 40, 20, '#fff');
        txt(c, goals + ' / ' + shots, 700, 40, 26, '#fff'); if (mt > 0) txt(c, msg, 400, 380, 34, '#fde047');
      }
    };
  });

  // 7) PATTERN MEMORY — remember the lit squares, then tap them
  fam('pattern', 'brain', 'p', [
    { n: ['ذاكرة المربعات', 'Square Memory'], i: '🟩', h: 2, d: ['احفظ المربعات اللي نوّرت ودوس عليها. 3 أرواح.', 'Remember the lit squares and tap them. 3 lives.'], g: 3 },
    { n: ['شبكة 4×4', 'Grid 4×4'], i: '🔲', h: 3, d: ['شبكة أكبر، مربعات أكتر.', 'Bigger grid, more squares.'], g: 4 },
    { n: ['شبكة 5×5', 'Grid 5×5'], i: '🧩', h: 4, d: ['للأبطال بس.', 'For champions only.'], g: 5 },
    { n: ['بالترتيب', 'In Order'], i: '🔣', h: 4, d: ['المربعات بتنوّر واحد واحد — دوس بنفس الترتيب.', 'Squares light one by one — tap in the same order.'], g: 4, order: 1 },
    { n: ['لمحة سريعة', 'Quick Glance'], i: '👀', h: 4, d: ['بتنوّر لحظة واحدة بس.', 'They light for a blink only.'], g: 4, fast: 1 }
  ], function (G, v) {
    var N = v.g, lv = 1, cells, lit = [], phase = 'show', pt = 0, got = [], lives = 3, flash = 0, fc = '';
    var S = Math.min(80, 380 / N), OX = 400 - N * S / 2, OY = 250 - N * S / 2 + 10;
    function round() { var k = Math.min(N * N - 1, 2 + lv); lit = PK.shuffle(Array.apply(null, Array(N * N)).map(function (_, i) { return i; })).slice(0, k); got = []; phase = 'show'; pt = 0; }
    round();
    function showT() { return (v.fast ? .5 : 1.2) + (v.order ? lit.length * .45 : lit.length * .15); }
    return {
      ptr: function (t, x, y) {
        if (t !== 'down' || phase !== 'play') return;
        var cx = Math.floor((x - OX) / S), cy = Math.floor((y - OY) / S); if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
        var i = cy * N + cx; if (got.indexOf(i) >= 0) return;
        var ok = v.order ? lit[got.length] === i : lit.indexOf(i) >= 0;
        if (ok) { got.push(i); G.beep(600 + got.length * 60, .05); if (got.length === lit.length) { G.add(lit.length * 10); lv++; flash = .4; fc = 'g'; phase = 'wait'; pt = 0; } }
        else { lives--; G.shake(.3); G.beep(140, .3, 'square'); flash = .4; fc = 'r'; phase = 'wait'; pt = 0; if (lives <= 0) G.end(lv > 5, T('المستوى ', 'Level ') + lv); }
      },
      update: function (dt) { pt += dt; flash -= dt; if (phase === 'show' && pt > showT()) { phase = 'play'; } if (phase === 'wait' && pt > .7) round(); },
      draw: function (c) {
        bg(c, '#1e1b4b', '#312e81');
        for (var i = 0; i < N * N; i++) {
          var x = OX + (i % N) * S, y = OY + Math.floor(i / N) * S, on = false;
          if (phase === 'show') { var j = lit.indexOf(i); on = j >= 0 && (!v.order || (pt > j * .45 && pt < j * .45 + .45)); }
          if (got.indexOf(i) >= 0) on = true;
          box(c, x + 4, y + 4, S - 8, S - 8, on ? '#facc15' : flash > 0 && fc === 'r' && lit.indexOf(i) >= 0 ? '#ef4444' : '#4338ca', 10);
        }
        txt(c, phase === 'show' ? T('احفظ…', 'Remember…') : phase === 'play' ? T('دوس!', 'Tap!') : '', 400, 40, 26, '#fff');
        hearts(c, lives); txt(c, T('مستوى ', 'Level ') + lv, 720, 40, 22, '#c7d2fe');
      }
    };
  });

  // 8) ORBIT HOP — you circle a planet; tap to fly off and catch the next one
  fam('orbit', 'quick', 'k', [
    { n: ['نط الكواكب', 'Planet Hop'], i: '🪐', h: 2, d: ['مسافة/لمس = اطلع من المدار. لازم توصل للكوكب اللي فوق.', 'Space/tap = leave the orbit. Reach the next planet up.'], os: 2.4, gap: 150, pr: 36 },
    { n: ['مدار سريع', 'Fast Orbit'], i: '💫', h: 3, d: ['بتلف أسرع — التوقيت أصعب.', 'You spin faster — timing is harder.'], os: 3.6, gap: 150, pr: 36 },
    { n: ['كواكب بعيدة', 'Far Planets'], i: '🔭', h: 4, d: ['الكواكب بعيدة عن بعض.', 'Planets far apart.'], os: 2.4, gap: 205, pr: 34 },
    { n: ['كواكب بتتحرك', 'Drifting Planets'], i: '🌌', h: 4, d: ['الكواكب بتتحرك يمين وشمال.', 'Planets drift side to side.'], os: 2.6, gap: 160, pr: 36, move: 1 },
    { n: ['أقمار صغيرة', 'Tiny Moons'], i: '🌙', h: 5, d: ['أقمار صغيرة ومدار ضيق.', 'Tiny moons and tight orbits.'], os: 2.8, gap: 160, pr: 22 }
  ], function (G, v) {
    var pl = [], cam = 0, cur = 0, ang = 0, fly = null, score = 0, dir = 1;
    function add(y) { pl.push({ x: rnd(150, 650), y: y, r: v.pr * rnd(.85, 1.15), ph: rnd(0, 6), bx: 0 }); pl[pl.length - 1].bx = pl[pl.length - 1].x; }
    add(400); for (var i = 1; i < 8; i++) add(400 - i * v.gap);
    function orbitR(p) { return p.r + 26; }
    function go() { if (fly) return; var p = pl[cur], R = orbitR(p), x = p.x + Math.cos(ang) * R, y = p.y + Math.sin(ang) * R, sp = 420; fly = { x: x, y: y, vx: -Math.sin(ang) * sp * dir, vy: Math.cos(ang) * sp * dir }; G.beep(500, .05); }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'up')) go(); }, ptr: function (t) { if (t === 'down') go(); },
      update: function (dt) {
        if (v.move) pl.forEach(function (p) { p.x = p.bx + Math.sin(G.time * 1.2 + p.ph) * 90; });
        if (!fly) { ang += v.os * dt * dir; }
        else {
          fly.x += fly.vx * dt; fly.y += fly.vy * dt;
          for (var i = 0; i < pl.length; i++) { if (i === cur) continue; var p = pl[i], d = Math.hypot(fly.x - p.x, fly.y - p.y); if (d < orbitR(p) + 6) { if (i > cur) { score += i - cur; G.set(score); G.beep(880, .06); } cur = i; ang = Math.atan2(fly.y - p.y, fly.x - p.x); dir = Math.random() < .5 ? 1 : -1; fly = null; break; } }
          if (fly && (fly.x < -40 || fly.x > 840 || fly.y - cam > 560 || fly.y - cam < -400)) G.end(false);
        }
        var want = pl[cur].y - 380; cam += (want - cam) * Math.min(1, dt * 3);
        while (pl[pl.length - 1].y > cam - 300) add(pl[pl.length - 1].y - v.gap * rnd(.9, 1.1));
      },
      draw: function (c) {
        bg(c, '#020617', '#1e1b4b'); for (var i = 0; i < 40; i++) circ(c, (i * 197) % 800, ((i * 131 - cam * .3) % 500 + 500) % 500, 1.5, 'rgba(255,255,255,.6)');
        pl.forEach(function (p, i) { var y = p.y - cam; if (y < -80 || y > 580) return; c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, y, orbitR(p), 0, 7); c.stroke(); circ(c, p.x, y, p.r, ['#f97316', '#22d3ee', '#a3e635', '#f472b6', '#facc15'][i % 5]); });
        var sx, sy; if (fly) { sx = fly.x; sy = fly.y - cam; } else { var p = pl[cur], R = orbitR(p); sx = p.x + Math.cos(ang) * R; sy = p.y - cam + Math.sin(ang) * R; }
        circ(c, sx, sy, 9, '#fff'); txt(c, String(score), 740, 40, 30, '#fff');
      }
    };
  });

  // 9) FISHING — steer the hook, catch fish, keep away from junk
  fam('fish', 'chill', 'p', [
    { n: ['صيد هادي', 'Calm Fishing'], i: '🎣', h: 1, d: ['اسحب/يمين شمال: وجّه السنارة. اصطاد السمك وبعّد عن الزبالة. 60 ثانية.', 'Drag/left-right: steer the hook. Catch fish, avoid junk. 60 s.'], deep: 1 },
    { n: ['القرش', 'Shark Waters'], i: '🦈', h: 3, d: ['لو القرش لمس السنارة — خلصت.', 'If the shark touches the hook — game over.'], deep: 1, shark: 1 },
    { n: ['السمكة الدهب', 'Golden Fish'], i: '🐠', h: 2, d: ['السمكة الدهب نادرة وبـ 100.', 'The golden fish is rare and worth 100.'], deep: 1, gold: 1 },
    { n: ['المية العميقة', 'Deep Sea'], i: '🌊', h: 3, d: ['السمك الكبير تحت خالص.', 'Big fish live deep down.'], deep: 1.6 },
    { n: ['صيد بالليل', 'Night Fishing'], i: '🦉', h: 4, d: ['ضلمة — الكشاف بس اللي منوّر.', 'Dark — only your lamp lights the water.'], deep: 1, night: 1 }
  ], function (G, v) {
    var hx = 400, hy = 80, dirY = 1, fish = [], left = 60, carry = null, lives = 3, maxY = 470;
    function spawn() {
      var r = Math.random(), k = r < .15 ? 'junk' : v.shark && r < .25 ? 'shark' : v.gold && r < .3 ? 'gold' : 'fish';
      var y = rnd(140, maxY), big = y > 350, fromL = Math.random() < .5;
      fish.push({ k: k, x: fromL ? -40 : 840, y: y, vx: (fromL ? 1 : -1) * rnd(60, 140) * (k === 'shark' ? 1.6 : 1) * (k === 'gold' ? 1.8 : 1), val: k === 'gold' ? 100 : big ? 30 : 10, r: k === 'shark' ? 34 : big ? 22 : 15 });
    }
    for (var i = 0; i < 6; i++) { spawn(); fish[i].x = rnd(50, 750); }
    return {
      ptr: function (t, x) { if (t !== 'up') hx = x; },
      update: function (dt) {
        left -= dt; if (left <= 0) return G.end(G.score >= 150, T('خلص الوقت', 'Time up'));
        if (G.k.left) hx -= 300 * dt; if (G.k.right) hx += 300 * dt; hx = PK.clamp(hx, 20, 780);
        hy += dirY * (carry ? 260 : 150) * v.deep * dt; if (hy > maxY) dirY = -1; if (hy < 80) { hy = 80; dirY = 1; if (carry) { if (carry.k === 'junk') { lives--; G.shake(.2); G.beep(150, .2, 'square'); if (lives <= 0) G.end(false); } else { G.add(carry.val); G.beep(900, .1); } carry = null; } }
        if (Math.random() < dt * 1.6) spawn();
        fish.forEach(function (f) { f.x += f.vx * dt; if (!carry && f.k !== 'shark' && Math.hypot(f.x - hx, f.y - hy) < f.r + 8) { carry = f; f.got = 1; dirY = -1; G.beep(600, .05); } if (f.k === 'shark' && Math.hypot(f.x - hx, f.y - hy) < f.r + 6) { G.shake(.5); G.end(false, T('القرش!', 'Shark!')); } });
        fish = fish.filter(function (f) { return !f.got && f.x > -60 && f.x < 860; });
      },
      draw: function (c) {
        bg(c, '#0ea5e9', '#0c4a6e'); box(c, 0, 0, 800, 70, '#7dd3fc'); box(c, hx - 50, 40, 100, 24, '#92400e', 8); c.strokeStyle = '#e5e7eb'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, 50); c.lineTo(hx, hy); c.stroke();
        function fishD(f, x, y) { var col = f.k === 'gold' ? '#facc15' : f.k === 'shark' ? '#64748b' : f.k === 'junk' ? '#78716c' : f.r > 18 ? '#f97316' : '#fb7185'; if (f.k === 'junk') { box(c, x - 14, y - 12, 28, 24, col, 4); txt(c, '👢', x, y, 20); return; } c.fillStyle = col; c.beginPath(); c.ellipse(x, y, f.r * 1.4, f.r * .8, 0, 0, 7); c.fill(); var d = f.vx > 0 ? -1 : 1; c.beginPath(); c.moveTo(x + d * f.r * 1.3, y); c.lineTo(x + d * f.r * 2.1, y - f.r * .7); c.lineTo(x + d * f.r * 2.1, y + f.r * .7); c.fill(); circ(c, x - d * f.r * .8, y - 3, 3, '#111'); }
        fish.forEach(function (f) { fishD(f, f.x, f.y); });
        if (carry) fishD(carry, hx, hy + 10); c.strokeStyle = '#e5e7eb'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 7, 0, 3.4); c.stroke();
        if (v.night) { var g = c.createRadialGradient(hx, hy, 40, hx, hy, 170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,6,23,.96)'); c.fillStyle = g; c.fillRect(0, 70, 800, 430); }
        timeBar(c, left, 60); hearts(c, lives); txt(c, String(Math.floor(G.score)), 740, 30, 24, '#0c4a6e');
      }
    };
  });

  // 10) BASKET SHOT — drag back and let go to throw
  fam('hoops', 'sport', 'p', [
    { n: ['رمية السلة', 'Hoop Shot'], i: '🏀', h: 2, d: ['اسحب لورا وسيب عشان ترمي. 60 ثانية.', 'Drag back and let go to throw. 60 s.'], hx: 640, hy: 200 },
    { n: ['السلة المتحركة', 'Moving Hoop'], i: '↔️', h: 3, d: ['السلة بتتحرك لفوق وتحت.', 'The hoop moves up and down.'], hx: 640, hy: 200, move: 1 },
    { n: ['هوا في الملعب', 'Windy Court'], i: '🍃', h: 3, d: ['الهوا بيغيّر طريق الكورة.', 'Wind bends the ball\'s path.'], hx: 640, hy: 200, wind: 1 },
    { n: ['الرمية البعيدة', 'Long Shot'], i: '📐', h: 4, d: ['السلة بعيدة وعالية.', 'A far, high hoop.'], hx: 720, hy: 150 },
    { n: ['السلة الصغيرة', 'Tiny Hoop'], i: '💍', h: 4, d: ['الطوق صغير جداً.', 'A very small rim.'], hx: 640, hy: 220, small: 1 }
  ], function (G, v) {
    var ball = null, drag = null, left = 60, hx = v.hx, hy = v.hy, rim = v.small ? 30 : 46, wind = 0, made = 0, msg = '', mt = 0, streak = 0;
    function reset() { ball = { x: 130, y: 400, vx: 0, vy: 0, fly: 0, scored: 0 }; wind = v.wind ? rnd(-160, 160) : 0; }
    reset();
    return {
      ptr: function (t, x, y) {
        if (t === 'down' && !ball.fly) drag = { x: x, y: y, cx: x, cy: y };
        if (t === 'move' && drag) { drag.cx = x; drag.cy = y; }
        if (t === 'up' && drag) { var dx = drag.x - drag.cx, dy = drag.y - drag.cy; if (Math.hypot(dx, dy) > 20) { ball.vx = dx * 5.2; ball.vy = dy * 5.2; ball.fly = 1; G.beep(300, .05); } drag = null; }
      },
      update: function (dt) {
        left -= dt; mt -= dt; if (left <= 0) return G.end(made >= 8, made + T(' سلة', ' baskets'));
        if (v.move) hy = v.hy + Math.sin(G.time * 1.5) * 90;
        if (ball.fly) {
          var py = ball.y; ball.vy += 900 * dt; ball.vx += wind * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (!ball.scored && py < hy && ball.y >= hy && Math.abs(ball.x - hx) < rim - 10) { ball.scored = 1; made++; streak++; G.add(10 * Math.min(4, streak)); msg = streak > 1 ? '🔥 ×' + Math.min(4, streak) : '🏀 ' + T('سلة!', 'Swish!'); mt = .8; G.beep(880, .15); }
          [hx - rim, hx + rim].forEach(function (rx) { if (Math.hypot(ball.x - rx, ball.y - hy) < 18) { ball.vx = -ball.vx * .6; ball.vy = -Math.abs(ball.vy) * .4; } });
          if (ball.y > 520 || ball.x > 830 || ball.x < -30) { if (!ball.scored) streak = 0; reset(); }
        }
      },
      draw: function (c) {
        bg(c, '#7c2d12', '#c2410c'); box(c, 0, 440, 800, 60, '#92400e');
        box(c, hx + rim, hy - 110, 12, 130, '#e5e7eb', 3); box(c, hx + rim - 4, hy - 120, 16, 90, '#fff', 4);
        c.strokeStyle = '#ef4444'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx - rim, hy); c.lineTo(hx + rim, hy); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(hx + i * rim / 2.4, hy); c.lineTo(hx + i * rim / 4, hy + 40); c.stroke(); }
        if (drag) { var dx = drag.x - drag.cx, dy = drag.y - drag.cy, px = ball.x, py = ball.y, vx = dx * 5.2, vy = dy * 5.2; for (var k = 0; k < 14; k++) { vy += 900 * .05; vx += wind * .05; px += vx * .05; py += vy * .05; circ(c, px, py, 3, 'rgba(255,255,255,.6)'); } }
        circ(c, ball.x, ball.y, 16, '#f97316'); c.strokeStyle = '#7c2d12'; c.lineWidth = 2; c.beginPath(); c.moveTo(ball.x - 16, ball.y); c.lineTo(ball.x + 16, ball.y); c.stroke();
        if (v.wind) txt(c, (wind < 0 ? '⬅ ' : '➡ ') + Math.abs(Math.round(wind / 10)) + ' 🌬️', 110, 40, 20, '#fff');
        timeBar(c, left, 60); txt(c, made + ' 🏀', 720, 40, 26, '#fff'); if (mt > 0) txt(c, msg, 400, 120, 34, '#fde047');
      }
    };
  });
})();
