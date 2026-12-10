/* PACK 50 V01 — engine for the 50-game pack. A game = PK.add({id,n:[ar,en],i:emoji,c:cat,h:hardness 1-5,t:'k'|'p',d:[ar,en] how to play,make(G){return {update(dt),draw(c),key(k,down),ptr(type,x,y)}}})
   G: W,H (800x500 logical), cv, k (held keys: left right up down a b), score, best, T(ar,en), add(n), end(win,msg), beep(f,d,type), rnd(a,b), shake(n), hud(text) */
(function () {
  if (window.PK) return;
  var PK = window.PK = { games: [], ver: 'V01', cats: { run: ['🏃 جري وتحدي', 'Run & dodge'], shoot: ['🚀 تصويب', 'Shooters'], ball: ['🎾 كور وشبكات', 'Balls & grids'], puzzle: ['🧩 ألغاز', 'Puzzles'], souls: ['⚔️ بوسات صعبة (سولز)', 'Hard boss duels (souls-like)'], misc: ['🎲 متنوعة', 'Mixed'] } };
  var en = false; try { en = (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) {}
  PK.en = en; var T = PK.T = function (a, e) { return en ? e : a; };
  PK.add = function (g) { var r = window.PK_NAMES && window.PK_NAMES[g.id]; if (r) { g.old = g.n; g.n = r; } PK.games.push(g); };
  PK.get = function (id) { for (var i = 0; i < PK.games.length; i++) if (PK.games[i].id === id) return PK.games[i]; };
  PK.name = function (g) { return en ? g.n[1] : g.n[0]; };
  var rnd = PK.rnd = function (a, b) { return a + Math.random() * (b - a); };
  PK.ri = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  PK.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  PK.dist = function (a, b, c, d) { return Math.hypot(a - c, b - d); };
  var AC = null; PK.mute = false; try { PK.mute = localStorage.getItem('pk_mute') === '1'; } catch (e) {}
  PK.beep = function (f, d, type, vol) { if (PK.mute) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'square'; o.frequency.value = f; g.gain.value = (vol || .05); o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d || .1)); o.stop(AC.currentTime + (d || .1)); } catch (e) {} };
  PK.save = function (id, v) { try { var b = +localStorage.getItem('pk_best_' + id) || 0; if (v > b) localStorage.setItem('pk_best_' + id, String(v)); } catch (e) {} };
  PK.best = function (id) { try { return +localStorage.getItem('pk_best_' + id) || 0; } catch (e) { return 0; } };

  // run(game, host): host = {cv, onScore, onEnd, onHud}; returns controller
  PK.run = function (def, host) {
    var cv = host.cv, c = cv.getContext('2d'), W = cv.width = 800, H = cv.height = 500;
    var G = { W: W, H: H, cv: cv, c: c, k: { left: 0, right: 0, up: 0, down: 0, a: 0, b: 0, c: 0 }, score: 0, best: PK.best(def.id), T: T, rnd: rnd, ri: PK.ri, clamp: PK.clamp, dist: PK.dist, beep: PK.beep, time: 0, p: { x: W / 2, y: H / 2, d: 0 }, over: false, paused: false, shakeT: 0, def: def };
    G.add = function (n) { G.score += n; if (host.onScore) host.onScore(G.score); };
    G.set = function (n) { G.score = n; if (host.onScore) host.onScore(n); };
    G.hud = function (t) { if (host.onHud) host.onHud(t); };
    G.shake = function (n) { G.shakeT = Math.max(G.shakeT, n || .2); };
    G.end = function (win, msg) { if (G.over) return; G.over = true; if (!host.bot) PK.save(def.id, Math.floor(G.score)); if (host.onEnd) host.onEnd(!!win, msg || '', Math.floor(G.score)); };
    var _end = G.end; G.end = function (win, msg) { if (!win && window.DS_ADM && DS_ADM.powerful && !host.bot) return; _end(win, msg); };   // admin POWERFUL: you can't lose
    if (!host.bot) window.DS_GAME = { name: PK.name(def), cmds: [['win', 'Win this game now', 'اكسب اللعبة دي دلوقتي'], ['score', '+1000 score', '+1000 سكور']],
      run: function (c) { if (c === 'win') G.end(true, T('فوز الأدمن', 'Admin win')); if (c === 'score') G.add(1000); } };
    var inst = def.make(G) || {}, last = 0, raf = 0, dead = false;
    function frame(ts) {
      if (dead) return; raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; if (G.paused || G.over) { if (G.over) draw(); return; }
      step(dt); draw();
    }
    function step(dt) { G.time += dt; if (G.shakeT > 0) G.shakeT -= dt; try { inst.update && inst.update(dt); } catch (e) { fail(e); } }
    function draw() {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      if (G.shakeT > 0) c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 8);
      try { inst.draw && inst.draw(c); } catch (e) { fail(e); } c.restore();
    }
    function fail(e) { console.error('[' + def.id + ']', e); G.err = (G.err || 0) + 1; if (host.onError) host.onError(e); }
    var map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'a', KeyJ: 'a', KeyZ: 'a', Enter: 'a', KeyK: 'b', KeyX: 'b', ShiftLeft: 'b', ShiftRight: 'b', KeyH: 'c', KeyC: 'c', KeyE: 'c' };
    function key(k, d) { if (!!G.k[k] === d) return; G.k[k] = d ? 1 : 0; try { inst.key && inst.key(k, d); } catch (e) { fail(e); } }
    function ptrPos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    var kd = function (e) { var k = map[e.code]; if (!k || e.repeat && false) return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); key(k, true); };
    var ku = function (e) { var k = map[e.code]; if (k) key(k, false); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    function pd(e) { var p = ptrPos(e); G.p.x = p.x; G.p.y = p.y; G.p.d = 1; try { inst.ptr && inst.ptr('down', p.x, p.y); } catch (x) { fail(x); } try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
    function pm(e) { var p = ptrPos(e); G.p.x = p.x; G.p.y = p.y; try { inst.ptr && inst.ptr('move', p.x, p.y); } catch (x) { fail(x); } }
    function pu(e) { var p = ptrPos(e); G.p.d = 0; try { inst.ptr && inst.ptr('up', p.x, p.y); } catch (x) { fail(x); } }
    cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
    raf = requestAnimationFrame(frame);
    return {
      G: G, inst: inst, key: key, step: function (dt) { step(dt); draw(); },
      pause: function (p) { G.paused = p; }, stop: function () { dead = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); },
      ptr: function (t, x, y) { G.p.x = x; G.p.y = y; G.p.d = t === 'down' ? 1 : t === 'up' ? 0 : G.p.d; try { inst.ptr && inst.ptr(t, x, y); } catch (x2) { fail(x2); } }
    };
  };

  // headless bot: plays a game for N frames with random input; reports errors + whether pixels changed
  PK.bot = function (id, frames) {
    var def = PK.get(id), cv = document.createElement('canvas'), errs = [], ended = null;
    var h = PK.run(def, { cv: cv, bot: true, onEnd: function (w, m, s) { ended = { win: w, score: s }; }, onError: function (e) { errs.push(String(e && e.stack || e).slice(0, 200)); } });
    var G = h.G, KS = ['left', 'right', 'up', 'down', 'a', 'b', 'c'], held = {}, snaps = [], ctx = cv.getContext('2d');
    for (var f = 0; f < (frames || 1200); f++) {
      if (f % 12 === 0) { var k = KS[Math.floor(Math.random() * 7)]; var d = !held[k]; held[k] = d; h.key(k, d); }
      if (f % 20 === 0) { var x = Math.random() * 800, y = Math.random() * 500; h.ptr('down', x, y); h.ptr('move', x + 5, y + 5); h.ptr('up', x + 5, y + 5); }
      if (f % 90 === 0) h.ptr('down', Math.random() * 800, Math.random() * 500);
      h.step(1 / 60); if (G.over && f > 300) break;
      if (f % 200 === 100) { var im = ctx.getImageData(0, 0, 800, 500).data, s = 0; for (var i = 0; i < im.length; i += 4000) s += im[i] + im[i + 1] * 3 + im[i + 2] * 7; snaps.push(s); }
    }
    h.stop();
    var uniq = snaps.filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
    return { id: id, errors: errs.length, first: errs[0] || '', frames: f, over: !!G.over, score: Math.floor(G.score), visuals: uniq, drewSomething: snaps.some(function (v) { return v > 0; }) };
  };
})();
(function () {
  var PK = window.PK;
  PK.txt = function (c, s, x, y, sz, col, al) { c.fillStyle = col || '#fff'; c.font = '800 ' + (sz || 20) + 'px Cairo,system-ui,sans-serif'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  PK.bg = function (c, a, b) { var g = c.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, a); g.addColorStop(1, b || a); c.fillStyle = g; c.fillRect(0, 0, 800, 500); };
  PK.circ = function (c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
  PK.box = function (c, x, y, w, h, col, r) { c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r || 0); else c.rect(x, y, w, h); c.fill(); };
  PK.hit = function (a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; };
  PK.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
})();
