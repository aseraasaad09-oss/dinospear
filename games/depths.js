// DINO DEPTHS V01 (13/12, V2.17) — the game for games/depths.html.
// An original dark-cave platformer: tiles from depths_map.js, real light (a dark layer with holes cut around the hero, lanterns,
// mushrooms and orbs), checkpoints, two powers that open new paths, secret rooms, and other online players drawn as ghosts.
// Save: localStorage ds_depths_v1. Online: DSNet.lobby (ds_net.js V11 car-game style screen) → room 'p' (position) / 'fin' / 'emo'.
(function () {
  'use strict';
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return EN ? b : a; }, $ = function (i) { return document.getElementById(i); };
  if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  var MAP = window.DEPTHS_MAP, W = MAP[0].length, H = MAP.length, TS = 32;
  var cv = $('cv'), cx = cv.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1);
  var dark = document.createElement('canvas'), dx = dark.getContext('2d');
  var KEY = 'ds_depths_v1';

  // ---------- level ----------
  var grid = [], things = [], start = null, lanterns = [], exitP = null, mush = [];
  for (var y = 0; y < H; y++) {
    grid.push([]);
    for (var x = 0; x < W; x++) {
      var c = MAP[y][x], t = c;
      if ('PLEMoRFDcb'.indexOf(c) >= 0) {
        t = '.';
        if (c === 'P') start = { x: x + .5, y: y + 1 };
        else if (c === 'L') lanterns.push({ x: x + .5, y: y + 1, id: x + ',' + y });
        else if (c === 'E') exitP = { x: x + .5, y: y + 1 };
        else if (c === 'M') mush.push({ x: x + .5, y: y + 1, h: (x * 37 + y * 11) % 360 });
        else things.push({ k: c, x: x + .5, y: y + .5, id: c + x + ',' + y, x0: x + .5, y0: y + .5 });
      }
      grid[y].push(t);
    }
  }
  var tile = function (x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return '#'; return grid[y][x]; };
  var ORBS = things.filter(function (t) { return t.k === 'o'; }).length, RELICS = things.filter(function (t) { return t.k === 'R'; }).length;

  // ---------- save ----------
  var S;
  function fresh() { return { dj: 0, dash: 0, got: {}, cp: null, broken: {}, time: 0, deaths: 0, done: 0, best: 0, seen: {} }; }
  function load() { try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  load();
  function applyBroken() { for (var k in S.broken) { var p = k.split(','); grid[+p[1]][+p[0]] = '.'; } }
  applyBroken();

  // ---------- sound ----------
  var AC = null;
  function snd(f, d, type, v, slide) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, n);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, n + d);
      g.gain.setValueAtTime(v || .08, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + d + .02);
    } catch (e) {}
  }

  // ---------- the cave picture (drawn once) ----------
  var cave = document.createElement('canvas'); cave.width = W * TS; cave.height = H * TS;
  function rnd(i) { var s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); }
  function paintCave() {
    var g = cave.getContext('2d'); g.clearRect(0, 0, cave.width, cave.height);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var t = grid[y][x], px = x * TS, py = y * TS, r = rnd(x * 131 + y * 17);
      var depth = y / H;
      if (t === '#' || t === 'X') {
        g.fillStyle = 'hsl(' + (230 + depth * 20) + ',22%,' + (9 + r * 4) + '%)'; g.fillRect(px, py, TS, TS);
        g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(px + r * 20, py + rnd(x + y * 7) * 20, 6 + r * 8, 4);
        var up = tile(x, y - 1), dn = tile(x, y + 1);
        var open = function (c) { return c !== '#' && c !== 'X' && c !== '|'; };
        if (open(up)) { // moss on top
          g.fillStyle = 'hsl(' + (150 + depth * 40) + ',60%,32%)'; g.fillRect(px, py, TS, 5);
          g.fillStyle = 'hsl(' + (150 + depth * 40) + ',70%,45%)'; for (var k = 0; k < 4; k++) g.fillRect(px + k * 8 + r * 4, py - 2 - rnd(x * 9 + k) * 4, 2, 5);
        }
        if (open(dn) && r > .5) { g.fillStyle = 'hsl(' + (230 + depth * 20) + ',20%,12%)'; g.beginPath(); g.moveTo(px + 8, py + TS); g.lineTo(px + 14, py + TS + 8 + r * 10); g.lineTo(px + 20, py + TS); g.fill(); }
      } else if (t === '|') {
        g.fillStyle = '#3b3346'; g.fillRect(px + 4, py, TS - 8, TS);
        g.strokeStyle = '#a78bfa'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 10, py + 2); g.lineTo(px + 18, py + 14); g.lineTo(px + 12, py + 22); g.lineTo(px + 20, py + 31); g.stroke();
      } else if (t === '=') {
        g.fillStyle = '#5b4636'; g.fillRect(px, py, TS, 7); g.fillStyle = '#8b6b4f'; g.fillRect(px, py, TS, 2);
        g.fillStyle = '#3b2c22'; g.fillRect(px + 4, py + 7, 3, 6); g.fillRect(px + TS - 7, py + 7, 3, 6);
      } else if (t === '^') {
        g.fillStyle = '#1f1720'; g.fillRect(px, py + TS - 8, TS, 8);
        g.fillStyle = '#e5e7eb'; for (var s = 0; s < 4; s++) { g.beginPath(); g.moveTo(px + s * 8, py + TS - 6); g.lineTo(px + s * 8 + 4, py + 8); g.lineTo(px + s * 8 + 8, py + TS - 6); g.fill(); }
      } else if (t === '~') {
        g.fillStyle = 'rgba(56,189,248,.25)'; g.fillRect(px, py + 6, TS, TS - 6);
      }
    }
  }
  paintCave();

  // background: far cave layers made once
  var bg = document.createElement('canvas'); bg.width = 1024; bg.height = 512;
  (function () {
    var g = bg.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#05060d'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (var l = 0; l < 2; l++) { g.fillStyle = l ? 'rgba(20,26,56,.9)' : 'rgba(14,18,40,.9)'; g.beginPath(); g.moveTo(0, 512); for (var x = 0; x <= 1024; x += 32) g.lineTo(x, 300 + l * 60 + Math.sin(x * .013 + l * 2) * 40 + rnd(x + l) * 50); g.lineTo(1024, 512); g.fill(); }
    for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(14,18,40,.95)'; var x0 = rnd(i * 3) * 1024; g.beginPath(); g.moveTo(x0 - 20, 0); g.lineTo(x0, 80 + rnd(i) * 160); g.lineTo(x0 + 20, 0); g.fill(); }
  })();

  // ---------- hero ----------
  var P = { x: 0, y: 0, vx: 0, vy: 0, w: .7, h: 1.3, f: 1, ground: false, jumps: 0, coyote: 0, buf: 0, dashT: 0, dashCd: 0, atk: 0, hp: 5, inv: 0, water: false, trail: [] };
  function spawn() {
    var c = S.cp ? lanterns.filter(function (l) { return l.id === S.cp; })[0] : null, p = c || start;
    P.x = p.x; P.y = p.y; P.vx = P.vy = 0; P.hp = 5; P.inv = 1; P.dashT = 0;
    things.forEach(function (t) { if (t.k === 'c' || t.k === 'b') { t.dead = false; t.x = t.x0; t.y = t.y0; t.vx = t.k === 'c' ? 1.6 : 0; } });
  }
  var owl = { x: 0, y: 0, say: 0 };
  var parts = [], fire = [];
  for (var i = 0; i < 70; i++) fire.push({ x: Math.random() * W, y: Math.random() * H, p: Math.random() * 6 });
  function burst(x, y, col, n, sp) { for (var i = 0; i < (n || 14); i++) { var a = Math.random() * 6.28, v = (sp || 4) * (.4 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: .5 + Math.random() * .5, c: col }); } }

  // ---------- input ----------
  var K = {}, pressed = {};
  var MAPK = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'J', w: 'J', W: 'J', ' ': 'J', z: 'J', Z: 'J', x: 'A', X: 'A', j: 'A', J: 'A', Shift: 'D', k: 'D', K: 'D', c: 'D', C: 'D' };
  addEventListener('keydown', function (e) { var k = MAPK[e.key]; if (k) { if (!K[k]) pressed[k] = 1; K[k] = 1; e.preventDefault(); } if (e.key === 'm' || e.key === 'M') toggleMap(); if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pause(); });
  addEventListener('keyup', function (e) { var k = MAPK[e.key]; if (k) K[k] = 0; });
  [['kL', 'L'], ['kR', 'R'], ['kJ', 'J'], ['kA', 'A'], ['kD', 'D']].forEach(function (b) {
    var el = $(b[0]);
    el.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!K[b[1]]) pressed[b[1]] = 1; K[b[1]] = 1; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    var up = function () { K[b[1]] = 0; el.classList.remove('on'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  });

  // ---------- physics ----------
  var G = 40, JV = 16.7, JV2 = 14.5, SPD = 7, DASH = 22;
  function solidAt(x, y, falling, prevFeet) {
    var t = tile(x, y);
    if (t === '#' || t === '|') return true;
    if (t === '=' && falling && prevFeet <= Math.floor(y) + .01) return true;
    return false;
  }
  function hitBox(nx, ny, falling, prevFeet) {
    var x0 = nx - P.w / 2 + .02, x1 = nx + P.w / 2 - .02, y0 = ny - P.h + .02, y1 = ny - .001;
    for (var yy = Math.floor(y0); yy <= Math.floor(y1); yy++) for (var xx = Math.floor(x0); xx <= Math.floor(x1); xx++) {
      var t = tile(xx, yy);
      if (t === '#' || t === '|') return { x: xx, y: yy, t: t };
      if (t === '=' && falling && yy === Math.floor(y1) && prevFeet <= yy + .01) return { x: xx, y: yy, t: t };
    }
    return null;
  }
  function hurt(n, from) {
    if (P.inv > 0 || state !== 'play') return;
    P.hp -= n; P.inv = 1.2; P.vy = -9; P.vx = (P.x < from ? -1 : 1) * 8; snd(160, .25, 'sawtooth', .07, 60); shake = .3; burst(P.x, P.y - .6, '#f87171', 16);
    if (P.hp <= 0) { S.deaths++; save(); burst(P.x, P.y - .6, '#fde68a', 40, 6); toast(T('💀 وقعت… رجعت لآخر فانوس', '💀 You fell… back to the last lantern')); spawn(); }
  }
  var shake = 0;
  function step(dt) {
    var wasGround = P.ground, prevFeet = P.y;
    P.water = tile(P.x, P.y - .2) === '~';
    // move
    var want = (K.R ? 1 : 0) - (K.L ? 1 : 0);
    if (want) P.f = want;
    if (P.dashT > 0) { P.dashT -= dt; P.vx = P.f * DASH; P.vy = 0; P.trail.push({ x: P.x, y: P.y, l: .25 }); }
    else { var acc = P.ground ? 60 : 38, tgt = want * SPD * (P.water ? .6 : 1); P.vx += Math.max(-acc * dt, Math.min(acc * dt, tgt - P.vx)); }
    if (P.dashCd > 0) P.dashCd -= dt;
    if (pressed.D && S.dash && P.dashCd <= 0) { P.dashT = .2; P.dashCd = .7; snd(300, .18, 'triangle', .07, 900); burst(P.x, P.y - .6, '#a78bfa', 10, 3); }
    // jump (coyote time + jump buffer)
    if (pressed.J) P.buf = .12; else P.buf -= dt;
    P.coyote = P.ground ? .1 : P.coyote - dt;
    if (P.buf > 0) {
      if (P.coyote > 0 || P.water) { P.vy = -JV * (P.water ? .7 : 1); P.coyote = 0; P.buf = 0; P.jumps = 1; snd(420, .12, 'square', .04, 700); }
      else if (S.dj && P.jumps < 2) { P.vy = -JV2; P.jumps = 2; P.buf = 0; snd(620, .14, 'triangle', .05, 1100); burst(P.x, P.y, '#e0f2fe', 12, 3); }
    }
    if (!K.J && P.vy < -6 && P.dashT <= 0) P.vy += G * dt * 1.4; // let go early = lower jump
    if (P.dashT <= 0) P.vy = Math.min(P.vy + G * (P.water ? .45 : 1) * dt, P.water ? 5 : 22);
    // attack
    if (pressed.A && P.atk <= 0) { P.atk = .28; snd(700, .08, 'square', .04, 300); }
    if (P.atk > 0) P.atk -= dt;
    // move x then y
    var nx = P.x + P.vx * dt, h = hitBox(nx, P.y, false, prevFeet);
    if (h) {
      if (h.t === '|' && P.dashT > 0) { breakWall(h.x, h.y); }
      else { nx = P.vx > 0 ? h.x - P.w / 2 : h.x + 1 + P.w / 2; P.vx = 0; }
    }
    P.x = nx;
    var ny = P.y + P.vy * dt; P.ground = false;
    h = hitBox(P.x, ny, P.vy > 0, prevFeet);
    if (h) { if (P.vy > 0) { ny = h.y; P.ground = true; P.jumps = 0; if (!wasGround && P.vy > 12) { burst(P.x, ny, '#94a3b8', 8, 2); snd(90, .08, 'sine', .05); } } else ny = h.y + 1 + P.h; P.vy = 0; }
    P.y = ny;
    if (tile(P.x, P.y - .05) === '^' || tile(P.x, P.y + .05) === '^' && P.ground) hurt(1, P.x - P.f);
    if (P.y > H + 2) hurt(5, P.x);
    if (P.inv > 0) P.inv -= dt;
    // mark seen (for the map)
    for (var yy = Math.floor(P.y) - 5; yy <= P.y + 3; yy++) for (var xx = Math.floor(P.x) - 7; xx <= P.x + 7; xx++) S.seen[xx + ',' + yy] = 1;
    pressed = {};
  }
  function breakWall(x, y) {
    for (var yy = 0; yy < H; yy++) if (grid[yy][x] === '|') { grid[yy][x] = '.'; S.broken[x + ',' + yy] = 1; burst(x + .5, yy + .5, '#a78bfa', 10, 5); }
    snd(120, .4, 'sawtooth', .09, 40); shake = .5; save(); paintCave(); toast(T('💥 كسرت الحيطة!', '💥 You broke the wall!'));
  }

  // ---------- things ----------
  var NAMES = { F: T('🪶 ريشة الطيران: تقدر تنط مرتين في الهوا!', '🪶 Wing feather: you can jump twice!'), D: T('💎 كريستالة الاندفاع: دوس 💨 (Shift) واندفع، وبتكسر الحيطان المشروخة!', '💎 Dash crystal: press 💨 (Shift) to dash; it breaks cracked walls!') };
  function updThings(dt, time) {
    things.forEach(function (t) {
      if (t.dead) return;
      if (t.k === 'c') { // crawler: walks and turns at edges and walls
        var nx = t.x + t.vx * dt, ahead = nx + Math.sign(t.vx) * .45;
        if (tile(ahead, t.y) === '#' || tile(ahead, t.y) === '|' || !(tile(ahead, t.y + .7) === '#' || tile(ahead, t.y + .7) === '=')) t.vx = -t.vx; else t.x = nx;
      } else if (t.k === 'b') { // bat: hangs, then flies to you when you come near
        var dx2 = P.x - t.x, dy2 = (P.y - .8) - t.y, d = Math.hypot(dx2, dy2);
        if (d < 7) { t.x += dx2 / d * 2.6 * dt; t.y += dy2 / d * 2.6 * dt + Math.sin(time * 6 + t.x0) * .02; } else { t.x += (t.x0 - t.x) * dt; t.y += (t.y0 - t.y) * dt; }
      }
      var near = Math.abs(t.x - P.x) < .8 && Math.abs(t.y - (P.y - .65)) < 1;
      if ((t.k === 'c' || t.k === 'b')) {
        if (P.atk > .12 && Math.abs(t.x - (P.x + P.f * .9)) < 1 && Math.abs(t.y - (P.y - .7)) < 1.1) { t.dead = true; burst(t.x, t.y, t.k === 'c' ? '#f472b6' : '#c084fc', 22, 5); snd(240, .2, 'square', .06, 80); P.vy = Math.min(P.vy, -4); return; }
        if (near) hurt(1, t.x);
        return;
      }
      if (S.got[t.id]) return;
      if (Math.abs(t.x - P.x) < .75 && Math.abs(t.y - (P.y - .6)) < 1) {
        S.got[t.id] = 1;
        if (t.k === 'o') { snd(880, .15, 'sine', .06, 1320); burst(t.x, t.y, '#7dd3fc', 12, 3); }
        if (t.k === 'R') { snd(520, .5, 'triangle', .07, 1040); burst(t.x, t.y, '#fbbf24', 40, 5); toast(T('🏺 لقيت كنز سري! ', '🏺 Secret relic found! ') + count('R') + '/' + RELICS); }
        if (t.k === 'F') { S.dj = 1; snd(660, .6, 'triangle', .08, 1320); burst(t.x, t.y, '#e0f2fe', 50, 6); big(NAMES.F); }
        if (t.k === 'D') { S.dash = 1; snd(330, .6, 'sawtooth', .06, 990); burst(t.x, t.y, '#a78bfa', 50, 6); big(NAMES.D); }
        save(); hud();
      }
    });
    lanterns.forEach(function (l) {
      if (Math.abs(l.x - P.x) < 1 && Math.abs(l.y - P.y) < 1.5 && S.cp !== l.id) { S.cp = l.id; S.lit = S.lit || {}; S.lit[l.id] = 1; P.hp = 5; save(); hud(); snd(392, .4, 'triangle', .07, 784); burst(l.x, l.y - 1, '#fde68a', 30, 4); toast(T('🏮 الفانوس نوّر — اتحفظت هنا', '🏮 Lantern lit — progress saved')); }
    });
    if (exitP && Math.abs(exitP.x - P.x) < 1 && Math.abs(exitP.y - P.y) < 1.5 && state === 'play') win();
  }
  function count(k) { var n = 0; things.forEach(function (t) { if (t.k === k && S.got[t.id]) n++; }); return n; }

  // ---------- drawing ----------
  var cam = { x: 0, y: 0 }, Z = 1, VW = 0, VH = 0;
  function size() { VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; dark.width = Math.ceil(VW / 2); dark.height = Math.ceil(VH / 2); Z = Math.max(26, Math.min(46, Math.min(VW / 20, VH / 11))); }
  addEventListener('resize', size); size();
  function sx(x) { return (x - cam.x) * Z + VW / 2; } function sy(y) { return (y - cam.y) * Z + VH / 2; }
  function hole(x, y, r, a) { var px = sx(x) / 2, py = sy(y) / 2, rr = r * Z / 2, g = dx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); dx.fillStyle = g; dx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  function glow(x, y, r, col) { var px = sx(x), py = sy(y), rr = r * Z, g = cx.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  function drawHero(x, y, f, a, alpha, col, name) {
    var px = sx(x), py = sy(y), s = Z / 32;
    cx.save(); cx.globalAlpha = alpha; cx.translate(px, py); cx.scale(f * s, s);
    var bob = Math.sin(time * 12) * (Math.abs(P.vx) > 1 && alpha === 1 ? 1.5 : 0);
    cx.fillStyle = col || '#22c55e'; cx.beginPath(); cx.ellipse(0, -18 + bob, 11, 14, 0, 0, 6.28); cx.fill();            // body
    cx.beginPath(); cx.ellipse(8, -34 + bob, 9, 8, 0, 0, 6.28); cx.fill();                                                  // head
    cx.beginPath(); cx.moveTo(-9, -12); cx.lineTo(-22, -6); cx.lineTo(-9, -4); cx.fill();                                    // tail
    cx.fillStyle = '#fef9c3'; cx.beginPath(); cx.ellipse(1, -14 + bob, 6, 8, 0, 0, 6.28); cx.fill();                        // belly
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(11, -36 + bob, 3.2, 0, 6.28); cx.fill(); cx.fillStyle = '#0f172a'; cx.beginPath(); cx.arc(12, -36 + bob, 1.6, 0, 6.28); cx.fill();
    cx.fillStyle = col ? 'rgba(0,0,0,.25)' : '#15803d'; cx.fillRect(-7, -6, 5, 6); cx.fillRect(3, -6, 5, 6);              // legs
    var sp = a > 0 ? 1 - a / .28 : 0;                                                                                       // spear thrust
    cx.strokeStyle = '#a16207'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-2 + sp * 14, -22); cx.lineTo(22 + sp * 18, -26); cx.stroke();
    cx.fillStyle = '#e5e7eb'; cx.beginPath(); cx.moveTo(22 + sp * 18, -30); cx.lineTo(32 + sp * 18, -26.5); cx.lineTo(22 + sp * 18, -22); cx.fill();
    cx.restore();
    if (name) { cx.font = '800 12px Cairo'; cx.textAlign = 'center'; cx.direction = 'rtl'; cx.fillStyle = 'rgba(255,255,255,.85)'; cx.fillText(name, px, py - 52 * s); }
  }
  var time = 0;
  function draw() {
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // camera
    var tx = P.x + P.f * 1.5, ty = P.y - 2; cam.x += (tx - cam.x) * .12; cam.y += (ty - cam.y) * .12;
    var hw = VW / 2 / Z, hh = VH / 2 / Z; cam.x = Math.max(hw, Math.min(W - hw, cam.x)); cam.y = Math.max(hh, Math.min(H - hh, cam.y));
    var shx = shake > 0 ? (Math.random() - .5) * shake * 14 : 0, shy = shake > 0 ? (Math.random() - .5) * shake * 14 : 0;
    // far layers (parallax)
    var bw = Math.max(VW, VH * 2), px0 = -((cam.x * Z * .15) % bw);
    cx.drawImage(bg, px0, -cam.y * Z * .05 - 40, bw, bw / 2); cx.drawImage(bg, px0 + bw, -cam.y * Z * .05 - 40, bw, bw / 2);
    cx.save(); cx.translate(shx, shy);
    // cave
    var sx0 = (cam.x - VW / 2 / Z) * TS, sy0 = (cam.y - VH / 2 / Z) * TS;
    cx.drawImage(cave, sx0, sy0, VW / Z * TS, VH / Z * TS, 0, 0, VW, VH);
    // water shimmer
    cx.fillStyle = 'rgba(125,211,252,.25)';
    for (var y = Math.floor(cam.y - hh); y < cam.y + hh; y++) for (var x = Math.floor(cam.x - hw); x < cam.x + hw; x++) if (tile(x, y) === '~') cx.fillRect(sx(x), sy(y + .2 + Math.sin(time * 2 + x) * .04), Z, 2);
    // secret walls sparkle when the owl is close
    var owlNear = false;
    for (y = Math.floor(owl.y - 4); y < owl.y + 4; y++) for (x = Math.floor(owl.x - 4); x < owl.x + 4; x++) if (tile(x, y) === 'X') { owlNear = true; cx.fillStyle = 'rgba(253,230,138,' + (.08 + .08 * Math.sin(time * 5 + x + y)) + ')'; cx.fillRect(sx(x), sy(y), Z, Z); }
    if (owlNear && owl.say <= 0) owl.say = 3;
    // mushrooms
    mush.forEach(function (m) { if (Math.abs(m.x - cam.x) > hw + 2) return; var c = 'hsl(' + m.h + ',90%,65%)'; cx.fillStyle = '#e2e8f0'; cx.fillRect(sx(m.x) - Z * .06, sy(m.y) - Z * .45, Z * .12, Z * .45); cx.fillStyle = c; cx.beginPath(); cx.ellipse(sx(m.x), sy(m.y - .45), Z * .28, Z * .16, 0, Math.PI, 0); cx.fill(); });
    // lanterns
    lanterns.forEach(function (l) { var on = S.lit && S.lit[l.id]; cx.fillStyle = '#334155'; cx.fillRect(sx(l.x) - Z * .05, sy(l.y) - Z * 1.6, Z * .1, Z * 1.6); cx.fillStyle = on ? '#fde68a' : '#475569'; cx.fillRect(sx(l.x) - Z * .2, sy(l.y) - Z * 1.95, Z * .4, Z * .45); });
    // exit light beam
    if (exitP) { var g = cx.createLinearGradient(0, sy(exitP.y - 4), 0, sy(exitP.y)); g.addColorStop(0, 'rgba(255,247,200,.0)'); g.addColorStop(1, 'rgba(255,247,200,.35)'); cx.fillStyle = g; cx.fillRect(sx(exitP.x - 1), sy(exitP.y - 4), Z * 2, Z * 4); cx.font = (Z * .9) + 'px serif'; cx.textAlign = 'center'; cx.fillText('☀️', sx(exitP.x), sy(exitP.y - .3 + Math.sin(time * 2) * .1)); }
    // things
    things.forEach(function (t) {
      if (t.dead || (S.got[t.id] && 'oRFD'.indexOf(t.k) >= 0)) return; if (Math.abs(t.x - cam.x) > hw + 2 || Math.abs(t.y - cam.y) > hh + 2) return;
      var X = sx(t.x), Y = sy(t.y + Math.sin(time * 3 + t.x0) * .08);
      if (t.k === 'o') { cx.fillStyle = '#7dd3fc'; cx.beginPath(); cx.arc(X, Y, Z * .16, 0, 6.28); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X - Z * .04, Y - Z * .04, Z * .05, 0, 6.28); cx.fill(); }
      else if (t.k === 'R') { cx.font = (Z * .75) + 'px serif'; cx.textAlign = 'center'; cx.fillText('🏺', X, Y + Z * .25); }
      else if (t.k === 'F') { cx.font = (Z * .9) + 'px serif'; cx.textAlign = 'center'; cx.fillText('🪶', X, Y + Z * .3); }
      else if (t.k === 'D') { cx.font = (Z * .9) + 'px serif'; cx.textAlign = 'center'; cx.fillText('💎', X, Y + Z * .3); }
      else if (t.k === 'c') { var Yc = sy(t.y + .25); cx.fillStyle = '#9d174d'; cx.beginPath(); cx.ellipse(X, Yc, Z * .42, Z * .26, 0, Math.PI, 0); cx.fill(); cx.fillStyle = '#f472b6'; for (var k = -1; k <= 1; k++) { cx.beginPath(); cx.arc(X + k * Z * .2, Yc - Z * .24, Z * .07, 0, 6.28); cx.fill(); } cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X + Math.sign(t.vx) * Z * .25, Yc - Z * .1, Z * .06, 0, 6.28); cx.fill(); }
      else if (t.k === 'b') { var fl = Math.sin(time * 18 + t.x0) * .5 + .5; cx.fillStyle = '#4c1d95'; cx.beginPath(); cx.moveTo(X - Z * .5, Y - Z * .2 * fl); cx.lineTo(X, Y); cx.lineTo(X + Z * .5, Y - Z * .2 * fl); cx.lineTo(X, Y - Z * .15); cx.fill(); cx.beginPath(); cx.arc(X, Y, Z * .16, 0, 6.28); cx.fill(); cx.fillStyle = '#fca5a5'; cx.fillRect(X - Z * .08, Y - Z * .05, Z * .05, Z * .05); cx.fillRect(X + Z * .03, Y - Z * .05, Z * .05, Z * .05); }
    });
    // other players (online ghosts)
    for (var id in ghosts) { var o = ghosts[id]; if (Date.now() - o.t > 6000) { delete ghosts[id]; continue; } o.dx += (o.x - o.dx) * .25; o.dy += (o.y - o.dy) * .25; drawHero(o.dx, o.dy, o.f, o.a, .55, o.col, o.n); }
    // dash trail + hero
    P.trail.forEach(function (tr) { cx.globalAlpha = tr.l * 2; cx.fillStyle = '#a78bfa'; cx.beginPath(); cx.ellipse(sx(tr.x), sy(tr.y - .6), Z * .35, Z * .55, 0, 0, 6.28); cx.fill(); }); cx.globalAlpha = 1;
    if (!(P.inv > 0 && Math.floor(time * 20) % 2)) drawHero(P.x, P.y, P.f, P.atk, 1);
    // owl friend
    cx.font = (Z * .7) + 'px serif'; cx.textAlign = 'center'; cx.fillText('🦉', sx(owl.x), sy(owl.y));
    if (owl.say > 0) { cx.font = '800 13px Cairo'; cx.direction = EN ? 'ltr' : 'rtl'; cx.fillStyle = '#fde68a'; cx.fillText(T('في حاجة مستخبية هنا! 👀', 'Something is hidden here! 👀'), sx(owl.x), sy(owl.y - .8)); }
    // particles
    parts.forEach(function (p) { cx.globalAlpha = Math.max(0, p.l * 1.6); cx.fillStyle = p.c; cx.fillRect(sx(p.x) - 2, sy(p.y) - 2, 4, 4); }); cx.globalAlpha = 1;
    // darkness with light holes
    dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, dark.width, dark.height);
    var depthDark = Math.min(.93, .55 + (cam.y / H) * .45);
    dx.fillStyle = 'rgba(2,3,10,' + depthDark + ')'; dx.fillRect(0, 0, dark.width, dark.height);
    dx.globalCompositeOperation = 'destination-out';
    hole(P.x, P.y - .7, 6.5, 1); hole(owl.x, owl.y, 2.5, .6);
    lanterns.forEach(function (l) { if (S.lit && S.lit[l.id]) hole(l.x, l.y - 1.7, 6, 1); });
    mush.forEach(function (m) { hole(m.x, m.y - .4, 3, .8); });
    things.forEach(function (t) { if (!t.dead && !S.got[t.id] && 'oRFD'.indexOf(t.k) >= 0) hole(t.x, t.y, t.k === 'o' ? 1.6 : 3, .8); });
    if (exitP) hole(exitP.x, exitP.y - 2, 9, 1);
    for (var gid in ghosts) hole(ghosts[gid].dx, ghosts[gid].dy - .7, 3, .7);
    cx.drawImage(dark, 0, 0, VW, VH);
    // colored glows on top
    cx.globalCompositeOperation = 'lighter';
    mush.forEach(function (m) { if (Math.abs(m.x - cam.x) < hw + 3) glow(m.x, m.y - .45, 1.6, 'hsla(' + m.h + ',90%,60%,.35)'); });
    lanterns.forEach(function (l) { if (S.lit && S.lit[l.id]) glow(l.x, l.y - 1.75, 2.4, 'rgba(253,224,138,.35)'); });
    things.forEach(function (t) { if (!t.dead && !S.got[t.id] && 'oRFD'.indexOf(t.k) >= 0 && Math.abs(t.x - cam.x) < hw + 2) glow(t.x, t.y, t.k === 'o' ? .8 : 1.6, t.k === 'o' ? 'rgba(125,211,252,.45)' : t.k === 'D' ? 'rgba(167,139,250,.5)' : 'rgba(253,230,138,.5)'); });
    fire.forEach(function (f) { var fx = f.x + Math.sin(time * .7 + f.p) * 1.2, fy = f.y + Math.cos(time * .5 + f.p) * .8; if (Math.abs(fx - cam.x) < hw && Math.abs(fy - cam.y) < hh) glow(fx, fy, .25, 'rgba(190,242,100,' + (.35 + .3 * Math.sin(time * 3 + f.p)) + ')'); });
    cx.globalCompositeOperation = 'source-over';
    cx.restore();
  }

  // ---------- HUD, screens ----------
  function hud() {
    $('hHp').textContent = '❤️'.repeat(Math.max(0, P.hp)) + '🖤'.repeat(Math.max(0, 5 - P.hp));
    $('hOrb').textContent = '🔵 ' + count('o') + '/' + ORBS; $('hRel').textContent = '🏺 ' + count('R') + '/' + RELICS;
    $('hAb').textContent = ((S.dj ? '🪶' : '') + (S.dash ? '💎' : '')) || '🔒';
    $('kD').classList.toggle('off', !S.dash);
  }
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var tt = 0;
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function card(html) { $('card').innerHTML = html; $('ov').hidden = false; }
  function big(m) { state = 'pause'; card('<h1 style="font-size:34px">✨</h1><p style="font-size:17px">' + m + '</p><button class="b go" id="ok">' + T('تمام!', 'Got it!') + '</button>'); $('ok').onclick = resume; }
  var state = 'menu';
  function menu() {
    state = 'menu'; var has = S.cp || Object.keys(S.got).length;
    card('<h1>DINO DEPTHS</h1><p>' + T('دينو وقع في بير قديم ضلمة. نوّر الفوانيس، لِم كور النور، ودوّر على الأوضة السرية، واطلع للنور ☀️.', 'Dino fell down a dark old well. Light the lanterns, collect light orbs, find the secret rooms and climb back to the sun ☀️.') + '</p>' +
      '<button class="b go" id="bPlay">' + (has ? T('▶ كمّل', '▶ Continue') : T('▶ العب', '▶ Play')) + '</button>' +
      '<button class="b net" id="bNetGo">🌐 ' + T('العب أونلاين مع الناس', 'Play online with others') + '</button>' +
      (has ? '<button class="b" id="bNew">⟲ ' + T('ابدأ من الأول', 'Start over') + '</button>' : '') +
      (S.best ? '<small>🏆 ' + T('أحسن وقت: ', 'Best time: ') + clock(S.best) + '</small>' : '') +
      '<div class="keys">' + T('كيبورد: ← → امشي · Space نط · X رمح · Shift اندفاع · M الخريطة', 'Keys: ← → move · Space jump · X spear · Shift dash · M map') + '</div>');
    $('bPlay').onclick = function () { $('ov').hidden = true; state = 'play'; spawn(); hud(); };
    $('bNetGo').onclick = online;
    if ($('bNew')) $('bNew').onclick = function () { if (!confirm(T('هتمسح كل اللي عملته في اللعبة دي؟', 'Erase your progress in this game?'))) return; var b = S.best; localStorage.removeItem(KEY); load(); S.best = b; save(); location.reload(); };
  }
  function pause() { if (state === 'play') { state = 'pause'; card('<h1 style="font-size:34px">⏸</h1><p>' + T('اللعبة واقفة', 'Paused') + ' · ⏱ ' + clock(S.time) + '</p><button class="b go" id="ok">' + T('كمّل', 'Resume') + '</button><button class="b" id="bMenu">' + T('القايمة', 'Menu') + '</button><a class="b" href="../" style="text-decoration:none">🏠</a>'); $('ok').onclick = resume; $('bMenu').onclick = menu; } }
  function resume() { $('ov').hidden = true; state = 'play'; last = performance.now(); }
  function win() {
    state = 'win'; S.done++; if (!S.best || S.time < S.best) S.best = S.time; save();
    if (room) room.send('fin', { t: S.time, o: count('o'), r: count('R') });
    try { window.DSWallet && DSWallet.fromPoints(count('o') * 20 + count('R') * 200, '🕳️ DINO DEPTHS', true); } catch (e) {}
    for (var i = 0; i < 6; i++) setTimeout(function () { burst(P.x + (Math.random() - .5) * 6, P.y - 3 - Math.random() * 3, ['#fde68a', '#7dd3fc', '#f472b6'][Math.floor(Math.random() * 3)], 40, 7); snd(500 + Math.random() * 500, .3, 'triangle', .05); }, i * 220);
    setTimeout(function () {
      card('<h1>☀️ ' + T('طلعت للنور!', 'You made it out!') + '</h1><p>⏱ ' + clock(S.time) + ' · 🔵 ' + count('o') + '/' + ORBS + ' · 🏺 ' + count('R') + '/' + RELICS + ' · 💀 ' + S.deaths + '</p>' +
        (count('R') < RELICS ? '<p>' + T('لسه فيه ' + (RELICS - count('R')) + ' أوضة سرية… البومة 🦉 بتقولك على الحيطان اللي تتعدّي.', (RELICS - count('R')) + ' secret rooms left… the owl 🦉 shows walls you can walk through.') + '</p>' : '<p>' + T('لقيت كل الأسرار! 👑', 'You found every secret! 👑') + '</p>') +
        '<button class="b go" id="ok">' + T('كمّل استكشاف', 'Keep exploring') + '</button><button class="b" id="bMenu">' + T('القايمة', 'Menu') + '</button>');
      $('ok').onclick = function () { $('ov').hidden = true; state = 'play'; P.x -= 2; last = performance.now(); }; $('bMenu').onclick = menu;
    }, 1500);
  }
  // map
  function toggleMap() {
    var m = $('map'); if (!m.hidden) { m.hidden = true; if (state === 'map') { state = 'play'; last = performance.now(); } return; }
    if (state === 'play') state = 'map'; m.hidden = false;
    var c = $('mc'), s = 8; c.width = W * s; c.height = H * s; var g = c.getContext('2d'); g.fillStyle = '#05060d'; g.fillRect(0, 0, c.width, c.height);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { if (!S.seen[x + ',' + y]) continue; var t = grid[y][x]; g.fillStyle = t === '#' || t === 'X' ? '#1e293b' : t === '|' ? '#7c3aed' : t === '^' ? '#ef4444' : t === '~' ? '#0369a1' : t === '=' ? '#a16207' : '#0f172a'; g.fillRect(x * s, y * s, s, s); }
    lanterns.forEach(function (l) { if (S.lit && S.lit[l.id]) { g.fillStyle = '#fde68a'; g.fillRect(l.x * s - 3, (l.y - 1) * s - 3, 6, 6); } });
    g.fillStyle = '#22c55e'; g.beginPath(); g.arc(P.x * s, (P.y - .6) * s, 5, 0, 6.28); g.fill();
    if (exitP && S.seen[Math.floor(exitP.x) + ',' + Math.floor(exitP.y - 1)]) { g.fillStyle = '#fff7c8'; g.fillRect(exitP.x * s - 4, (exitP.y - 1) * s - 4, 8, 8); }
  }
  $('map').onclick = toggleMap; $('bMap').onclick = toggleMap; $('bPause').onclick = pause;
  addEventListener('blur', pause); document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });

  // ---------- online (others are ghosts in your cave) ----------
  var room = null, ghosts = {}, sendT = 0;
  function online() {
    if (!window.DSNet) { toast(T('الأونلاين مش شغال دلوقتي', 'Online is not available now')); return; }
    $('ov').hidden = true;
    DSNet.lobby({ game: 'depths', title: 'DINO DEPTHS', max: 6, onJoin: function (r) {
      room = r; state = 'play'; spawn(); hud();
      r.on('p', function (d, from) { var g = ghosts[from] || (ghosts[from] = { dx: d.x, dy: d.y }); g.x = d.x; g.y = d.y; g.f = d.f; g.a = d.a; g.t = Date.now(); var pp = r.people.filter(function (q) { return q.id === from; })[0]; g.n = pp ? pp.n : '?'; g.col = pp ? pp.col : '#60a5fa'; });
      r.on('fin', function (d, from) { var pp = r.people.filter(function (q) { return q.id === from; })[0]; toast('☀️ ' + (pp ? pp.n : '?') + T(' طلع للنور في ', ' made it out in ') + clock(d.t)); });
      r.onPeople(function (ppl) { $('hNet').hidden = false; $('hNet').textContent = '🌐 ' + ppl.length + ' · ' + r.code; for (var id in ghosts) if (!ppl.some(function (q) { return q.id === id; })) delete ghosts[id]; });
      toast(T('🌐 دخلت الأونلاين! هتشوف الناس التانية زي أشباح نورانية', '🌐 You are online! Other players show up as glowing ghosts'));
    }, onClose: function () { if (state !== 'play') menu(); } });
    setTimeout(function () { if (!room && $('ov').hidden && state === 'menu' && !document.querySelector('[class*="dsn"]')) menu(); }, 1500);
  }

  // ---------- loop ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(.033, (now - last) / 1000); last = now; time += dt;
    if (state === 'play') {
      step(dt); updThings(dt, time); S.time += dt;
      if (Math.floor(S.time) !== Math.floor(S.time - dt)) { $('hTime').textContent = '⏱ ' + clock(S.time); if (Math.floor(S.time) % 5 === 0) save(); }
      if (room) { sendT -= dt; if (sendT <= 0) { sendT = .15; room.send('p', { x: +P.x.toFixed(2), y: +P.y.toFixed(2), f: P.f, a: +(P.atk > 0 ? P.atk : 0).toFixed(2) }); } }
    }
    // owl follows behind the hero
    var ox = P.x - P.f * 1.4, oy = P.y - 2.3 + Math.sin(time * 2) * .25; owl.x += (ox - owl.x) * Math.min(1, dt * 3); owl.y += (oy - owl.y) * Math.min(1, dt * 3); if (owl.say > 0) owl.say -= dt;
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt; p.l -= dt; }); parts = parts.filter(function (p) { return p.l > 0; });
    P.trail.forEach(function (t) { t.l -= dt; }); P.trail = P.trail.filter(function (t) { return t.l > 0; });
    if (shake > 0) shake -= dt;
    draw();
    requestAnimationFrame(frame);
  }
  spawn(); cam.x = P.x; cam.y = P.y - 2; owl.x = P.x; owl.y = P.y - 2; hud(); $('hTime').textContent = '⏱ ' + clock(S.time);
  menu(); requestAnimationFrame(frame);
  window.DS_GAME = { name: 'DINO DEPTHS', cmds: [['powers', 'Give double jump + dash', 'اديني النطة المزدوجة والاندفاع'], ['heal', 'Full hearts', 'قلوب كاملة'], ['exit', 'Go to the way out', 'روح للمخرج']],
    run: function (c) { if (c === 'powers') { S.dj = S.dash = 1; save(); hud(); } if (c === 'heal') { P.hp = 5; hud(); } if (c === 'exit' && exitP) { P.x = exitP.x - 3; P.y = exitP.y; } } };
  window.Depths = { P: P, S: S, tp: function (x, y) { P.x = x; P.y = y; P.vx = P.vy = 0; }, state: function () { return state; }, grid: grid, count: count };
})();
