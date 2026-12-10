/* PACK — 50 ONLINE race games (10 kinds × 5 twists). Everyone in a 🌐 room gets the SAME level (same seed) and a live
   score board; you can also play them alone. They are hidden in the no-internet menu. Every game has a fixed time so a race ends fair. */
(function () {
  var PK = window.PK, txt = PK.txt, bg = PK.bg, circ = PK.circ, box = PK.box, hit = PK.hit, rnd = PK.rnd, ri = PK.ri, T = PK.T;
  PK.cats.online = ['🌐 سباقات مع الناس', 'Race other players'];
  function fam(base, t, list, make) {
    list.forEach(function (v, i) { PK.add({ id: base + (i + 1), n: v.n, i: v.i, c: 'online', o: 1, h: v.h, t: t, d: v.d, make: function (G) { return make(G, v); } }); });
  }
  function bar(c, left, full) { box(c, 0, 0, 800 * Math.max(0, left / full), 6, left < full * .2 ? '#ef4444' : '#38bdf8'); txt(c, Math.ceil(Math.max(0, left)) + 's', 60, 36, 22, '#cbd5e1'); }
  function score(c, G) { txt(c, String(Math.floor(G.score)), 740, 36, 28, '#fff'); }
  function timer(G, sec, winAt) { var o = { left: sec, tick: function (dt) { o.left -= dt; if (o.left <= 0) G.end(G.score >= winAt, T('خلص الوقت', 'Time up')); } }; return o; }
  function inB(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  var EM = {
    fruit: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍒', '🍍'], veg: ['🥕', '🥦', '🌽', '🥒', '🍆', '🧅', '🥔', '🫑'],
    land: ['🐘', '🦁', '🐪', '🐄', '🐎', '🦒', '🐇', '🐐'], sea: ['🐬', '🐙', '🦈', '🐠', '🦀', '🐳', '🦑', '🐡'],
    face: ['😀', '😃', '😄', '😁', '😆', '😊', '🙂', '😉']
  };

  // 1) TAP RACE
  fam('tapr', 'p', [
    { n: ['سباق الضغط', 'Tap Race'], i: '👆', h: 1, d: ['اضغط الزرار الكبير أسرع ما تقدر — 10 ثواني.', 'Tap the big button as fast as you can — 10 s.'], sec: 10, m: 'one' },
    { n: ['يمين شمال', 'Left Right'], i: '👐', h: 2, d: ['بدّل: يمين وبعدين شمال. نفس الزرار مرتين مش بيتحسب.', 'Alternate left then right. The same side twice doesn\'t count.'], sec: 15, m: 'alt' },
    { n: ['الزرار الهربان', 'Runaway Button'], i: '🏃', h: 3, d: ['الزرار بينط في مكان جديد كل ضغطة.', 'The button jumps somewhere new after every tap.'], sec: 20, m: 'move' },
    { n: ['متدوسش الأحمر', 'Not the Red'], i: '🛑', h: 3, d: ['لما الزرار يحمر متدوسش (-5).', 'When it turns red, don\'t tap (-5).'], sec: 20, m: 'red' },
    { n: ['الماراثون', 'Marathon'], i: '🏅', h: 2, d: ['30 ثانية — نفَس طويل.', '30 seconds — pace yourself.'], sec: 30, m: 'one' }
  ], function (G, v) {
    var tm = timer(G, v.sec, v.sec * 5), last = -1, b = { x: 280, y: 150, w: 240, h: 240 }, red = 0, rt = 1.5, pulse = 0;
    function tap(side) {
      if (v.m === 'alt') { if (side === last) return; last = side; }
      if (v.m === 'red' && red) { G.add(-5); G.shake(.2); G.beep(140, .1, 'square'); return; }
      G.add(1); pulse = .1; G.beep(500 + (G.score % 10) * 30, .02);
      if (v.m === 'move') b = { x: rnd(20, 620), y: rnd(60, 340), w: 160, h: 140 };
    }
    return {
      key: function (k, d) { if (!d) return; if (v.m === 'alt') { if (k === 'left') tap(0); if (k === 'right') tap(1); } else if (k === 'a' || k === 'up') tap(0); },
      ptr: function (t, x, y) { if (t !== 'down') return; if (v.m === 'alt') tap(x < 400 ? 0 : 1); else if (inB(b, x, y)) tap(0); },
      update: function (dt) { tm.tick(dt); pulse -= dt; if (v.m === 'red') { rt -= dt; if (rt <= 0) { red = !red; rt = red ? rnd(.6, 1.2) : rnd(1, 2.2); } } },
      draw: function (c) {
        bg(c, '#0f172a', '#172554'); bar(c, tm.left, v.sec); score(c, G);
        if (v.m === 'alt') { box(c, 40, 120, 340, 300, last === 0 ? '#1e40af' : '#3b82f6', 30); box(c, 420, 120, 340, 300, last === 1 ? '#1e40af' : '#3b82f6', 30); txt(c, '◀', 210, 270, 90); txt(c, '▶', 590, 270, 90); }
        else { var s = pulse > 0 ? 8 : 0; box(c, b.x + s, b.y + s, b.w - 2 * s, b.h - 2 * s, red ? '#dc2626' : '#22c55e', 40); txt(c, red ? '✋' : '👆', b.x + b.w / 2, b.y + b.h / 2, 70); }
      }
    };
  });

  // 2) REACTION — wait for the signal, then tap
  fam('react', 'p', [
    { n: ['رد الفعل', 'Reaction'], i: '⏱️', h: 1, d: ['استنى الأخضر وبعدين المس بسرعة. لو لمست بدري = عقوبة. 5 جولات.', 'Wait for green, then tap fast. Too early = penalty. 5 rounds.'], k: 'green', n2: 5 },
    { n: ['الإشارة الكدابة', 'Fake Signal'], i: '🟡', h: 3, d: ['ساعات بييجي أصفر — ده فخ!', 'Sometimes yellow comes — it\'s a trap!'], k: 'fake', n2: 5 },
    { n: ['الدايرة بس', 'Circles Only'], i: '⚪', h: 3, d: ['المس لما تطلع دايرة، مش مربع.', 'Tap when a circle shows, not a square.'], k: 'shape', n2: 6 },
    { n: ['الرقم الزوجي', 'Even Number'], i: '🔢', h: 4, d: ['المس لو الرقم زوجي بس.', 'Tap only if the number is even.'], k: 'even', n2: 8 },
    { n: ['10 جولات', 'Ten Rounds'], i: '🔟', h: 2, d: ['10 جولات — الثبات هو اللي بيكسب.', '10 rounds — steady wins.'], k: 'green', n2: 10 }
  ], function (G, v) {
    var round = 0, st = 'wait', w = rnd(1, 2.5), t = 0, show = null, msg = '', ms = [];
    function next() { round++; if (round >= v.n2) { var avg = ms.length ? Math.round(ms.reduce(function (a, b) { return a + b; }, 0) / ms.length) : 0; G.end(avg && avg < 450, T('متوسط ', 'Average ') + avg + 'ms'); return; } st = 'wait'; w = rnd(1, 2.5); t = 0; show = null; }
    function target() {
      if (v.k === 'green') return { good: 1, col: '#22c55e' };
      if (v.k === 'fake') return Math.random() < .3 ? { good: 0, col: '#eab308' } : { good: 1, col: '#22c55e' };
      if (v.k === 'shape') return Math.random() < .4 ? { good: 0, sq: 1, col: '#38bdf8' } : { good: 1, ci: 1, col: '#38bdf8' };
      var n = ri(1, 99); return { good: n % 2 === 0, num: n, col: '#a855f7' };
    }
    function tap() {
      if (G.over) return;
      if (st === 'wait') { G.add(-50); msg = T('بدري! -50', 'Too early! -50'); G.beep(140, .2, 'square'); G.shake(.2); w = rnd(1, 2.5); t = 0; return; }
      if (st === 'go') { if (show.good) { var r = Math.round(t * 1000); ms.push(r); G.add(Math.max(0, 1000 - r)); msg = r + 'ms'; G.beep(900, .05); } else { G.add(-100); msg = T('فخ! -100', 'Trap! -100'); G.beep(140, .2, 'square'); } st = 'done'; t = 0; }
    }
    return {
      key: function (k, d) { if (d && (k === 'a' || k === 'up')) tap(); }, ptr: function (ty) { if (ty === 'down') tap(); },
      update: function (dt) {
        t += dt;
        if (st === 'wait' && t > w) { show = target(); st = 'go'; t = 0; }
        else if (st === 'go' && t > (show.good ? 1.5 : 1.1)) { if (show.good) { msg = T('بطيء!', 'Too slow!'); ms.push(1500); } else { G.add(150); msg = T('ممتاز — ما لمستش +150', 'Nice — you held +150'); } st = 'done'; t = 0; }
        else if (st === 'done' && t > .9) next();
      },
      draw: function (c) {
        bg(c, st === 'go' && show && !show.sq && !show.ci && show.num == null ? show.col : '#1e293b', '#0f172a');
        if (st === 'go' && show) { if (show.ci) circ(c, 400, 260, 110, show.col); if (show.sq) box(c, 290, 150, 220, 220, show.col, 10); if (show.num != null) txt(c, String(show.num), 400, 260, 150, '#fff'); }
        if (st === 'wait') txt(c, T('استنى…', 'Wait…'), 400, 260, 50, '#94a3b8');
        txt(c, msg, 400, 440, 30, '#fde047'); txt(c, (round + 1) + '/' + v.n2, 60, 36, 22, '#cbd5e1'); score(c, G);
      }
    };
  });

  // 3) SPEED SORT — left or right?
  fam('sort', 'k', [
    { n: ['فاكهة ولا خضار', 'Fruit or Veg'], i: '🥕', h: 1, d: ['◀ فاكهة · ▶ خضار (أو المس النص). 40 ثانية.', '◀ fruit · ▶ veg (or tap that half). 40 s.'], k: 'fv' },
    { n: ['فردي ولا زوجي', 'Odd or Even'], i: '🔢', h: 2, d: ['◀ فردي · ▶ زوجي.', '◀ odd · ▶ even.'], k: 'oe' },
    { n: ['بر ولا بحر', 'Land or Sea'], i: '🐬', h: 1, d: ['◀ حيوان بري · ▶ حيوان بحري.', '◀ land animal · ▶ sea animal.'], k: 'ls' },
    { n: ['أكبر من 50', 'Over 50'], i: '📈', h: 2, d: ['◀ أقل من 50 · ▶ أكبر من 50.', '◀ under 50 · ▶ over 50.'], k: 'gt' },
    { n: ['اللون ولا الكلمة', 'Ink or Word'], i: '🖍️', h: 4, d: ['◀ لو لون الحبر أحمر · ▶ لو أي لون تاني (متقراش الكلمة!).', '◀ if the INK is red · ▶ any other ink (don\'t read the word!).'], k: 'ink' }
  ], function (G, v) {
    var tm = timer(G, 40, 250), it, fl = 0, fc = '', streak = 0;
    var CN = [['أحمر', 'RED', '#ef4444'], ['أزرق', 'BLUE', '#3b82f6'], ['أخضر', 'GREEN', '#22c55e'], ['أصفر', 'YELLOW', '#eab308']];
    function make() {
      if (v.k === 'fv') { var f = Math.random() < .5; return { s: PK.shuffle((f ? EM.fruit : EM.veg).slice())[0], side: f ? 0 : 1 }; }
      if (v.k === 'ls') { var l = Math.random() < .5; return { s: PK.shuffle((l ? EM.land : EM.sea).slice())[0], side: l ? 0 : 1 }; }
      if (v.k === 'oe') { var n = ri(1, 99); return { s: String(n), side: n % 2 ? 0 : 1 }; }
      if (v.k === 'gt') { var m = ri(1, 99); if (m === 50) m = 51; return { s: String(m), side: m < 50 ? 0 : 1 }; }
      var w = CN[ri(0, 3)], ink = Math.random() < .45 ? CN[0] : CN[ri(1, 3)]; return { s: T(w[0], w[1]), ink: ink[2], side: ink === CN[0] ? 0 : 1 };
    }
    it = make();
    function pick(side) { if (side === it.side) { streak++; G.add(10 + Math.min(10, streak)); fc = 'g'; G.beep(800, .03); } else { streak = 0; G.add(-10); fc = 'r'; G.shake(.2); G.beep(150, .15, 'square'); } fl = .15; it = make(); }
    var LAB = { fv: [['فاكهة', 'Fruit'], ['خضار', 'Veg']], oe: [['فردي', 'Odd'], ['زوجي', 'Even']], ls: [['بر', 'Land'], ['بحر', 'Sea']], gt: [['< 50', '< 50'], ['> 50', '> 50']], ink: [['حبر أحمر', 'Red ink'], ['لون تاني', 'Other ink']] }[v.k];
    return {
      key: function (k, d) { if (d && k === 'left') pick(0); if (d && k === 'right') pick(1); },
      ptr: function (t, x) { if (t === 'down') pick(x < 400 ? 0 : 1); },
      update: function (dt) { tm.tick(dt); fl -= dt; },
      draw: function (c) {
        bg(c, '#111827', '#1f2937'); if (fl > 0) box(c, 0, 0, 800, 500, fc === 'g' ? 'rgba(34,197,94,.18)' : 'rgba(239,68,68,.2)');
        box(c, 20, 330, 360, 140, '#1e3a8a', 24); box(c, 420, 330, 360, 140, '#7c2d12', 24);
        txt(c, '◀ ' + T(LAB[0][0], LAB[0][1]), 200, 400, 34); txt(c, T(LAB[1][0], LAB[1][1]) + ' ▶', 600, 400, 34);
        txt(c, it.s, 400, 190, v.k === 'ink' ? 80 : 110, it.ink || '#fff'); bar(c, tm.left, 40); score(c, G); if (streak > 2) txt(c, '🔥' + streak, 400, 50, 22, '#fb923c');
      }
    };
  });

  // 4) COIN LANES — switch lanes, grab coins, miss the blocks
  fam('coins', 'k', [
    { n: ['حارات العملات', 'Coin Lanes'], i: '🪙', h: 1, d: ['◀ ▶ أو المس يمين/شمال: غيّر الحارة. العملة +10، الحاجز بيوقفك ثانية. 45 ثانية.', '◀ ▶ or tap a side: change lane. Coin +10, a block stuns you 1 s. 45 s.'], ln: 3, sp: 300 },
    { n: ['5 حارات', 'Five Lanes'], i: '🛣️', h: 2, d: ['5 حارات وعملات أكتر.', 'Five lanes, more coins.'], ln: 5, sp: 300 },
    { n: ['السرعة القصوى', 'Top Speed'], i: '🏎️', h: 3, d: ['كل حاجة أسرع بكتير.', 'Everything is much faster.'], ln: 3, sp: 480 },
    { n: ['المغناطيس', 'Magnet'], i: '🧲', h: 2, d: ['المغناطيس بيشد العملات من الحارة اللي جنبك 5 ثواني.', 'Magnets pull coins from the next lanes for 5 s.'], ln: 4, sp: 330, mag: 1 },
    { n: ['العملة الحمرا', 'Red Coins'], i: '🔴', h: 3, d: ['العملة الحمرا بتشيل 20 — ابعد عنها.', 'Red coins take 20 away — avoid them.'], ln: 4, sp: 340, red: 1 }
  ], function (G, v) {
    var tm = timer(G, 45, 300), lane = Math.floor(v.ln / 2), obs = [], nt = 0, stun = 0, mag = 0, W = 800 / v.ln;
    function lx(l) { return W * l + W / 2; }
    return {
      key: function (k, d) { if (!d || stun > 0) return; if (k === 'left') lane = Math.max(0, lane - 1); if (k === 'right') lane = Math.min(v.ln - 1, lane + 1); },
      ptr: function (t, x) { if (t !== 'down' || stun > 0) return; if (x < 400) lane = Math.max(0, lane - 1); else lane = Math.min(v.ln - 1, lane + 1); },
      update: function (dt) {
        tm.tick(dt); stun -= dt; mag -= dt; nt -= dt;
        if (nt <= 0) { nt = .35; var r = Math.random(), k = r < .55 ? 'c' : r < .8 ? 'b' : v.mag && r < .85 ? 'm' : v.red && r < .95 ? 'r' : 'c'; obs.push({ l: ri(0, v.ln - 1), y: -30, k: k }); }
        obs.forEach(function (o) {
          o.y += v.sp * dt;
          if (mag > 0 && o.k === 'c' && Math.abs(o.l - lane) === 1 && o.y > 300) o.l = lane;
          if (!o.dead && o.l === lane && o.y > 410 && o.y < 470) { o.dead = 1;
            if (o.k === 'c') { G.add(10); G.beep(1000, .03); } else if (o.k === 'r') { G.add(-20); G.shake(.2); G.beep(160, .1, 'square'); }
            else if (o.k === 'm') { mag = 5; G.beep(700, .1); } else { stun = 1; G.shake(.3); G.beep(120, .2, 'sawtooth'); } }
        });
        obs = obs.filter(function (o) { return !o.dead && o.y < 540; });
      },
      draw: function (c) {
        bg(c, '#334155', '#1e293b'); for (var i = 1; i < v.ln; i++) for (var y = (G.time * v.sp) % 60 - 60; y < 500; y += 60) box(c, W * i - 2, y, 4, 30, 'rgba(255,255,255,.3)');
        obs.forEach(function (o) { var x = lx(o.l); if (o.k === 'c') { circ(c, x, o.y, 15, '#facc15'); circ(c, x, o.y, 7, '#fde68a'); } else if (o.k === 'r') { circ(c, x, o.y, 15, '#dc2626'); } else if (o.k === 'm') txt(c, '🧲', x, o.y, 30); else box(c, x - W * .35, o.y - 18, W * .7, 36, '#64748b', 8); });
        var px = lx(lane); box(c, px - 24, 420, 48, 52, stun > 0 ? '#94a3b8' : '#22d3ee', 12); if (mag > 0) txt(c, '🧲', px, 400, 22);
        bar(c, tm.left, 45); score(c, G);
      }
    };
  });

  // 5) ODD ONE OUT — find the different one
  fam('odd', 'p', [
    { n: ['المختلف فين؟', 'Odd One Out'], i: '🔍', h: 2, d: ['لاقي الوش المختلف — الشبكة بتكبر كل مرة. 40 ثانية.', 'Find the different face — the grid grows. 40 s.'], k: 'face' },
    { n: ['اللون المختلف', 'Odd Colour'], i: '🎨', h: 3, d: ['مربع لونه أفتح شوية — لاقيه.', 'One square is a tiny bit lighter — find it.'], k: 'col' },
    { n: ['6 ولا 9', '6 or 9'], i: '6️⃣', h: 3, d: ['كلهم 6 إلا واحد 9.', 'All 6s except one 9.'], k: 'num' },
    { n: ['الحرف المختلف', 'Odd Letter'], i: '🔤', h: 3, d: ['O وسطهم Q واحدة.', 'One Q among the Os.'], k: 'let' },
    { n: ['الحيوان الغريب', 'Odd Animal'], i: '🐾', h: 2, d: ['حيوان بحري واحد وسط البري.', 'One sea animal among the land ones.'], k: 'ani' }
  ], function (G, v) {
    var tm = timer(G, 40, 150), lv = 0, N, odd, base, oddS, hue = 0, fl = 0;
    function make() {
      N = Math.min(8, 2 + Math.floor(lv / 2)); odd = ri(0, N * N - 1);
      if (v.k === 'face') { var f = PK.shuffle(EM.face.slice()); base = f[0]; oddS = f[1]; }
      if (v.k === 'num') { base = '6'; oddS = '9'; } if (v.k === 'let') { base = 'O'; oddS = 'Q'; }
      if (v.k === 'ani') { base = EM.land[ri(0, 7)]; oddS = EM.sea[ri(0, 7)]; }
      if (v.k === 'col') hue = ri(0, 359);
    }
    make();
    function geo() { var S = Math.min(420 / N, 90); return { S: S, ox: 400 - N * S / 2, oy: 270 - N * S / 2 }; }
    return {
      ptr: function (t, x, y) {
        if (t !== 'down') return; var g = geo(), cx = Math.floor((x - g.ox) / g.S), cy = Math.floor((y - g.oy) / g.S); if (cx < 0 || cy < 0 || cx >= N || cy >= N) return;
        if (cy * N + cx === odd) { lv++; G.add(10 + lv); G.beep(900, .04); make(); } else { tm.left -= 2; fl = .2; G.shake(.2); G.beep(150, .15, 'square'); }
      },
      update: function (dt) { tm.tick(dt); fl -= dt; },
      draw: function (c) {
        bg(c, '#0f172a', '#1e1b4b'); if (fl > 0) box(c, 0, 0, 800, 500, 'rgba(239,68,68,.2)');
        var g = geo(), d = Math.max(5, 22 - lv);
        for (var i = 0; i < N * N; i++) {
          var x = g.ox + (i % N) * g.S + g.S / 2, y = g.oy + Math.floor(i / N) * g.S + g.S / 2;
          if (v.k === 'col') box(c, x - g.S / 2 + 3, y - g.S / 2 + 3, g.S - 6, g.S - 6, 'hsl(' + hue + ',70%,' + (i === odd ? 50 + d * .6 : 50) + '%)', 8);
          else { c.save(); c.direction = 'ltr'; txt(c, i === odd ? oddS : base, x, y, g.S * .62, '#fff'); c.restore(); }
        }
        bar(c, tm.left, 40); score(c, G);
      }
    };
  });

  // 6) COUNT FAST — how many?
  fam('count', 'p', [
    { n: ['عدّ بسرعة', 'Count Fast'], i: '🧮', h: 2, d: ['عد الحاجات واختار الرقم الصح. 40 ثانية.', 'Count and pick the right number. 40 s.'], k: 'one' },
    { n: ['عدّ التفاح بس', 'Apples Only'], i: '🍎', h: 3, d: ['في حاجات كتير — عد التفاح بس.', 'Lots of things — count only the apples.'], k: 'mix' },
    { n: ['بيتحركوا', 'On the Move'], i: '🐟', h: 3, d: ['السمك بيعوم — عدّه.', 'The fish swim around — count them.'], k: 'move' },
    { n: ['لمحة', 'Flash Count'], i: '📸', h: 4, d: ['بيظهروا ثانية ونص وبيختفوا.', 'They show for 1.5 s then vanish.'], k: 'flash' },
    { n: ['أعداد كبيرة', 'Big Numbers'], i: '💯', h: 4, d: ['من 15 لـ 30 حاجة.', 'From 15 to 30 things.'], k: 'big' }
  ], function (G, v) {
    var tm = timer(G, 40, 100), items, ans, opts, t = 0, fl = 0;
    function make() {
      var n = v.k === 'big' ? ri(15, 30) : ri(4, 14); items = []; t = 0;
      for (var i = 0; i < n; i++) items.push({ x: rnd(60, 740), y: rnd(70, 290), e: v.k === 'move' ? '🐟' : '🍎', vx: rnd(-80, 80), vy: rnd(-50, 50) });
      ans = n;
      if (v.k === 'mix') { var extra = ri(5, 12); for (var j = 0; j < extra; j++) items.push({ x: rnd(60, 740), y: rnd(70, 290), e: ['🍐', '🍅', '🍒', '🍑'][ri(0, 3)] }); PK.shuffle(items); }
      var set = [ans]; while (set.length < 3) { var w = ans + ri(-3, 3); if (w > 0 && set.indexOf(w) < 0) set.push(w); } opts = PK.shuffle(set);
    }
    make();
    function B(i) { return { x: 90 + i * 220, y: 360, w: 180, h: 100 }; }
    function pick(i) { if (opts[i] === ans) { G.add(10); G.beep(900, .05); } else { tm.left -= 3; fl = .25; G.shake(.2); G.beep(150, .2, 'square'); } make(); }
    return {
      key: function (k, d) { if (!d) return; if (k === 'left') pick(0); if (k === 'up' || k === 'a') pick(1); if (k === 'right') pick(2); },
      ptr: function (ty, x, y) { if (ty !== 'down') return; for (var i = 0; i < 3; i++) if (inB(B(i), x, y)) pick(i); },
      update: function (dt) { tm.tick(dt); t += dt; fl -= dt; if (v.k === 'move') items.forEach(function (o) { o.x += o.vx * dt; o.y += o.vy * dt; if (o.x < 40 || o.x > 760) o.vx = -o.vx; if (o.y < 60 || o.y > 300) o.vy = -o.vy; }); },
      draw: function (c) {
        bg(c, '#164e63', '#083344'); if (fl > 0) box(c, 0, 0, 800, 500, 'rgba(239,68,68,.2)');
        if (!(v.k === 'flash' && t > 1.5)) items.forEach(function (o) { txt(c, o.e, o.x, o.y, 34); }); else txt(c, '❓', 400, 180, 80);
        if (v.k === 'mix') txt(c, T('كام 🍎؟', 'How many 🍎?'), 400, 40, 24, '#fde047');
        for (var i = 0; i < 3; i++) { var b = B(i); box(c, b.x, b.y, b.w, b.h, '#0e7490', 20); txt(c, String(opts[i]), b.x + b.w / 2, b.y + b.h / 2, 46, '#fff'); }
        bar(c, tm.left, 40); score(c, G);
      }
    };
  });

  // 7) GAP RUNNER — slide under the gap in each falling wall
  fam('gap', 'k', [
    { n: ['عدّي من الفتحة', 'Through the Gap'], i: '🧱', h: 2, d: ['◀ ▶ أو اسحب: عدّي من الفتحة في كل حيطة. 60 ثانية — لو خبطت خلصت.', '◀ ▶ or drag: pass the gap in each wall. 60 s — a hit ends it.'], sp: 170, gw: 150 },
    { n: ['فتحة ضيقة', 'Narrow Gap'], i: '🪡', h: 4, d: ['الفتحة أضيق.', 'A narrower gap.'], sp: 170, gw: 100 },
    { n: ['فتحتين', 'Two Gaps'], i: '✌️', h: 2, d: ['فتحتين — واحدة منهم بس آمنة (الخضرا).', 'Two gaps — only the green one is safe.'], sp: 180, gw: 130, two: 1 },
    { n: ['الفتحة الهربانة', 'Sliding Gap'], i: '↔️', h: 4, d: ['الفتحة بتتحرك وهي نازلة.', 'The gap slides as the wall falls.'], sp: 160, gw: 140, slide: 1 },
    { n: ['ضباب', 'Fog'], i: '🌫️', h: 4, d: ['مش هتشوف الحيطة غير وهي قريبة.', 'You only see the wall when it\'s close.'], sp: 170, gw: 150, fog: 1 }
  ], function (G, v) {
    var tm = timer(G, 60, 15), px = 400, walls = [], nt = 0, passed = 0;
    return {
      ptr: function (t, x) { if (t !== 'up') px = x; },
      update: function (dt) {
        tm.tick(dt); if (G.k.left) px -= 440 * dt; if (G.k.right) px += 440 * dt; px = PK.clamp(px, 20, 780);
        var sp = v.sp + passed * 5; nt -= dt; if (nt <= 0) { nt = 1.5 * 170 / sp; var g = rnd(80, 720); walls.push({ y: -20, g: g, g0: g, bad: v.two ? rnd(80, 720) : null, ph: rnd(0, 6) }); }
        walls.forEach(function (w) {
          w.y += sp * dt; if (v.slide) w.g = PK.clamp(w.g0 + Math.sin(G.time * 1.4 + w.ph) * 160, 80, 720);
          if (v.two && Math.abs(w.bad - w.g) < v.gw) w.bad = w.g > 400 ? w.g - v.gw * 1.6 : w.g + v.gw * 1.6;
          if (!w.done && w.y > 430) { w.done = 1; if (Math.abs(px - w.g) < v.gw / 2 - 18) { passed++; G.set(passed * 10); G.beep(800, .04); } else { G.shake(.5); G.beep(120, .3, 'sawtooth'); G.end(false); } }
        });
        walls = walls.filter(function (w) { return w.y < 540; });
      },
      draw: function (c) {
        bg(c, '#1c1917', '#292524');
        walls.forEach(function (w) {
          if (v.fog && w.y < 260) return; box(c, 0, w.y - 14, w.g - v.gw / 2, 28, '#a8a29e', 4); box(c, w.g + v.gw / 2, w.y - 14, 800, 28, '#a8a29e', 4); box(c, w.g - v.gw / 2, w.y - 4, v.gw, 8, 'rgba(34,197,94,.5)');
          if (v.two) box(c, w.bad - v.gw / 2, w.y - 14, v.gw, 28, '#7f1d1d', 4);
        });
        if (v.fog) box(c, 0, 0, 800, 260, 'rgba(120,113,108,.85)');
        box(c, px - 18, 420, 36, 36, '#f472b6', 10); bar(c, tm.left, 60); score(c, G);
      }
    };
  });

  // 8) ARROWS — press the arrow you see (or follow the rule)
  fam('arrow', 'k', [
    { n: ['الأسهم', 'Arrows'], i: '⬆️', h: 1, d: ['دوس السهم اللي ظاهر (أو اسحب/المس ناحيته). 40 ثانية.', 'Press the arrow shown (or swipe/tap that way). 40 s.'], k: 'same' },
    { n: ['العكس', 'Opposite'], i: '🔄', h: 3, d: ['دوس عكس السهم!', 'Press the OPPOSITE arrow!'], k: 'rev' },
    { n: ['أخضر وأحمر', 'Green & Red'], i: '🚦', h: 4, d: ['أخضر = نفس الاتجاه · أحمر = العكس.', 'Green = same way · red = opposite.'], k: 'col' },
    { n: ['سلسلة 3', 'Chain of 3'], i: '🔗', h: 3, d: ['3 أسهم ورا بعض — بالترتيب.', 'Three arrows in a row — in order.'], k: 'chain' },
    { n: ['ثانية واحدة', 'One Second'], i: '⏲️', h: 4, d: ['كل سهم ليه ثانية واحدة بس.', 'Each arrow has only one second.'], k: 'fast' }
  ], function (G, v) {
    var D = ['up', 'right', 'down', 'left'], R = { up: 0, right: 90, down: 180, left: 270 }, tm = timer(G, 40, 200), q, idx = 0, each = 0, fl = 0, fc = '';
    function make() { var n = v.k === 'chain' ? 3 : 1, a = []; for (var i = 0; i < n; i++) a.push(D[ri(0, 3)]); idx = 0; each = 0; return { a: a, red: v.k === 'col' && Math.random() < .5 }; }
    q = make();
    function opp(d) { return D[(D.indexOf(d) + 2) % 4]; }
    function press(d) {
      var want = q.a[idx]; if (v.k === 'rev' || (v.k === 'col' && q.red)) want = opp(want);
      if (d === want) { idx++; G.beep(700 + idx * 80, .03); if (idx >= q.a.length) { G.add(10 * q.a.length); fc = 'g'; fl = .12; q = make(); } }
      else { G.add(-5); fc = 'r'; fl = .2; G.shake(.2); G.beep(150, .15, 'square'); q = make(); }
    }
    var sw = null;
    return {
      key: function (k, d) { if (d && D.indexOf(k) >= 0) press(k); },
      ptr: function (t, x, y) {
        if (t === 'down') sw = { x: x, y: y };
        if (t === 'up' && sw) { var dx = x - sw.x, dy = y - sw.y; if (Math.hypot(dx, dy) < 25) { dx = x - 400; dy = y - 250; } press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); sw = null; }
      },
      update: function (dt) { tm.tick(dt); fl -= dt; each += dt; if (v.k === 'fast' && each > 1) { G.add(-5); fc = 'r'; fl = .2; q = make(); } },
      draw: function (c) {
        bg(c, '#18181b', '#27272a'); if (fl > 0) box(c, 0, 0, 800, 500, fc === 'g' ? 'rgba(34,197,94,.18)' : 'rgba(239,68,68,.2)');
        q.a.forEach(function (d, i) { var x = 400 + (i - (q.a.length - 1) / 2) * 180; c.save(); c.translate(x, 250); c.rotate(R[d] * Math.PI / 180); c.globalAlpha = i < idx ? .25 : 1; c.fillStyle = v.k === 'col' ? (q.red ? '#ef4444' : '#22c55e') : v.k === 'rev' ? '#f59e0b' : '#38bdf8'; c.beginPath(); c.moveTo(0, -80); c.lineTo(60, 0); c.lineTo(22, 0); c.lineTo(22, 70); c.lineTo(-22, 70); c.lineTo(-22, 0); c.lineTo(-60, 0); c.closePath(); c.fill(); c.restore(); });
        if (v.k === 'fast') box(c, 250, 400, 300 * Math.max(0, 1 - each), 10, '#f43f5e', 5);
        bar(c, tm.left, 40); score(c, G);
      }
    };
  });

  // 9) BALLOON PUMP — hold to pump, let go to bank it before it pops
  fam('pump', 'k', [
    { n: ['نفخ البلالين', 'Balloon Pump'], i: '🎈', h: 2, d: ['اضغط مطوّل (مسافة/لمس) عشان تنفخ، وسيب عشان تحوّش. لو فرقعت = صفر. 10 بلالين.', 'Hold (space/touch) to pump, release to bank. Pop = zero. 10 balloons.'], sp: 1, rng: [.5, 1] },
    { n: ['بلالين خطيرة', 'Risky Balloons'], i: '💥', h: 3, d: ['بتفرقع بدري أكتر.', 'They pop sooner.'], sp: 1, rng: [.3, 1] },
    { n: ['نفخ سريع', 'Fast Pump'], i: '💨', h: 3, d: ['بتكبر بسرعة.', 'They grow fast.'], sp: 1.8, rng: [.5, 1] },
    { n: ['البلونة الدهب', 'Golden Balloon'], i: '🌟', h: 2, d: ['البلونة الدهب نقطها ×3.', 'Golden balloons are worth ×3.'], sp: 1, rng: [.45, 1], gold: 1 },
    { n: ['الهوا بيطلع', 'Leaky Balloons'], i: '🕳️', h: 3, d: ['لو وقفت نفخ البلونة بتفش — سيب في الوقت الصح.', 'Stop pumping and it shrinks — let go at the right time.'], sp: 1.2, rng: [.5, 1], leak: 1 }
  ], function (G, v) {
    var n = 0, size = 0, pop, held = false, gold = false, msg = '', mt = 0, boom = 0, hold0 = 0;
    function next() { n++; if (n > 10) { G.end(G.score >= 300, ''); return; } size = 0; pop = rnd(v.rng[0], v.rng[1]); gold = v.gold && Math.random() < .25; hold0 = 0; }
    next();
    function bank() { if (size < .05 || boom > 0) return; var pts = Math.round(size * 100) * (gold ? 3 : 1); G.add(pts); msg = '+' + pts; mt = .8; G.beep(900, .08); next(); }
    function hold(d) { if (d) { held = true; hold0 = 1; } else { if (held && !v.leak) bank(); held = false; } }
    return {
      key: function (k, d) { if (k === 'a' || k === 'up') hold(d); if (v.leak && d && k === 'down') bank(); },
      ptr: function (t, x, y) { if (t === 'down') { if (v.leak && y > 400) bank(); else hold(true); } if (t === 'up') hold(false); },
      update: function (dt) {
        mt -= dt; if (boom > 0) { boom -= dt; if (boom <= 0) next(); return; }
        if (held) { size += .32 * v.sp * dt; if (size >= pop) { boom = .7; msg = T('💥 فرقعت!', '💥 Pop!'); mt = .8; G.shake(.4); G.beep(100, .3, 'sawtooth'); held = false; } }
        else if (v.leak && hold0) size = Math.max(0, size - .12 * dt);
      },
      draw: function (c) {
        bg(c, '#e0f2fe', '#bae6fd'); var r = 30 + size * 170;
        if (boom > 0) { for (var i = 0; i < 12; i++) { var a = i / 12 * 6.28; circ(c, 400 + Math.cos(a) * (1 - boom) * 200, 230 + Math.sin(a) * (1 - boom) * 200, 10, gold ? '#facc15' : '#ef4444'); } }
        else { c.strokeStyle = '#64748b'; c.lineWidth = 2; c.beginPath(); c.moveTo(400, 230 + r); c.lineTo(400, 470); c.stroke(); c.fillStyle = gold ? '#facc15' : '#ef4444'; c.beginPath(); c.ellipse(400, 230, r * .85, r, 0, 0, 7); c.fill(); circ(c, 400 - r * .35, 230 - r * .4, r * .15, 'rgba(255,255,255,.6)'); }
        if (v.leak) { box(c, 300, 430, 200, 56, '#16a34a', 16); txt(c, T('✋ حوّش', '✋ Bank'), 400, 458, 24); }
        txt(c, Math.min(10, n) + '/10', 60, 36, 22, '#0f172a'); txt(c, String(Math.floor(G.score)), 740, 36, 28, '#0f172a'); if (mt > 0) txt(c, msg, 400, 60, 34, '#be123c');
      }
    };
  });

  // 10) PAPER PLANE — hold to climb, let go to dive; fly through the rings
  fam('plane', 'k', [
    { n: ['الطيارة الورق', 'Paper Plane'], i: '✈️', h: 2, d: ['اضغط مطوّل = اطلع · سيب = انزل. عدّي من الدواير، متخبطش. 45 ثانية.', 'Hold = climb · release = dive. Fly through rings, don\'t crash. 45 s.'], sp: 220, cave: 0 },
    { n: ['الكهف', 'The Cave'], i: '🕳️', h: 4, d: ['السقف والأرض بيضيقوا عليك.', 'The roof and floor close in.'], sp: 220, cave: 1 },
    { n: ['الطيور', 'Birds'], i: '🐦', h: 3, d: ['طيور جاية في وشك — اتفاداها.', 'Birds fly at you — dodge them.'], sp: 230, birds: 1 },
    { n: ['طيران سريع', 'Fast Flight'], i: '🚀', h: 4, d: ['كل حاجة أسرع.', 'Everything is faster.'], sp: 340, cave: 0 },
    { n: ['طيران بالليل', 'Night Flight'], i: '🌌', h: 4, d: ['ليل — الدواير بس اللي منوّرة.', 'Night — only the rings glow.'], sp: 230, night: 1, birds: 1 }
  ], function (G, v) {
    var tm = timer(G, 45, 150), y = 250, vy = 0, held = false, rings = [], birds = [], nt = 0, bt = 1, x0 = 0;
    function top(x) { return v.cave ? 30 + (Math.sin((x + x0) / 180) + 1) * 40 + Math.min(80, G.time * 2) : 0; }
    function bot(x) { return v.cave ? 470 - (Math.cos((x + x0) / 210) + 1) * 40 - Math.min(80, G.time * 2) : 500; }
    return {
      key: function (k, d) { if (k === 'a' || k === 'up') held = d; }, ptr: function (t) { if (t === 'down') held = true; if (t === 'up') held = false; },
      update: function (dt) {
        tm.tick(dt); x0 += v.sp * dt; vy += (held ? -900 : 700) * dt; vy = PK.clamp(vy, -320, 320); y += vy * dt;
        if (y < top(160) + 10 || y > bot(160) - 10) { G.shake(.5); G.beep(120, .3, 'sawtooth'); G.end(false); }
        nt -= dt; if (nt <= 0) { nt = 1.1; rings.push({ x: 840, y: rnd(top(840) + 70, bot(840) - 70) }); }
        if (v.birds) { bt -= dt; if (bt <= 0) { bt = rnd(.8, 1.6); birds.push({ x: 840, y: rnd(60, 440), ph: rnd(0, 6) }); } }
        rings.forEach(function (r) { r.x -= v.sp * dt; if (!r.done && Math.abs(r.x - 160) < 14) { r.done = 1; if (Math.abs(r.y - y) < 42) { G.add(10); r.ok = 1; G.beep(900, .05); } } });
        birds.forEach(function (b) { b.x -= (v.sp + 120) * dt; b.y += Math.sin(G.time * 4 + b.ph) * 60 * dt; if (Math.hypot(b.x - 160, b.y - y) < 26) { G.shake(.5); G.end(false, T('طير!', 'A bird!')); } });
        rings = rings.filter(function (r) { return r.x > -40; }); birds = birds.filter(function (b) { return b.x > -40; });
      },
      draw: function (c) {
        bg(c, v.night ? '#020617' : '#7dd3fc', v.night ? '#1e1b4b' : '#e0f2fe');
        if (v.cave) { c.fillStyle = '#57534e'; c.beginPath(); c.moveTo(0, 0); for (var x = 0; x <= 800; x += 20) c.lineTo(x, top(x)); c.lineTo(800, 0); c.fill(); c.beginPath(); c.moveTo(0, 500); for (x = 0; x <= 800; x += 20) c.lineTo(x, bot(x)); c.lineTo(800, 500); c.fill(); }
        rings.forEach(function (r) { c.strokeStyle = r.ok ? '#22c55e' : '#f59e0b'; c.lineWidth = 7; c.beginPath(); c.ellipse(r.x, r.y, 14, 44, 0, 0, 7); c.stroke(); });
        birds.forEach(function (b) { if (!v.night || Math.abs(b.x - 160) < 220) txt(c, '🐦', b.x, b.y, 30); });
        c.save(); c.translate(160, y); c.rotate(vy / 900); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(26, 0); c.lineTo(-20, -14); c.lineTo(-10, 0); c.lineTo(-20, 14); c.closePath(); c.fill(); c.restore();
        bar(c, tm.left, 45); score(c, G);
      }
    };
  });
})();
