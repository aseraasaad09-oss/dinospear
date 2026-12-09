/* PACK 50 — group 6: SOULS-LIKE boss duels (6 bosses + boss rush). One engine: stamina, dodge-roll with i-frames, estus flask, telegraphed attacks, punish windows, 2 phases.
   Keys: arrows = move · A/Space = attack · B/Shift = roll · C/H = flask (touch: 3 buttons) */
(function () {
  var PK = window.PK, txt = PK.txt, circ = PK.circ, box = PK.box, T = PK.T;
  function angd(a, b) { var d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; }
  var AX = 400, AY = 262, AR = 222;

  function souls(list, rush) {
    return function (G) {
      var P = { x: 400, y: 410, fx: 0, fy: -1, hp: 100, st: 100, stT: 0, roll: 0, rdx: 0, rdy: 0, atk: 0, hit: 0, flask: 3, drink: 0, inv: 0, stun: 0, dead: 0, swing: 0 };
      var bi = 0, B = null, atks = [], later = [], msg = '', msgT = 0, finished = false, tt = 0, endT = 0;
      function mkB() { var c = list[bi]; B = { c: c, x: 400, y: 150, hp: c.hp * (rush ? .75 : 1), max: c.hp * (rush ? .75 : 1), st: 'idle', timer: 1.4, ph: 1, face: Math.PI / 2, flash: 0, lock: 0, dash: null, vis: 1 }; msg = c.name[PK.en ? 1 : 0]; msgT = 2.4; atks = []; later = []; }
      mkB();
      var A = {
        P: P, G: G,
        get B() { return B; },
        ang: function () { return Math.atan2(P.y - B.y, P.x - B.x); },
        dist: function () { return Math.hypot(P.x - B.x, P.y - B.y); },
        later: function (t, f) { later.push({ t: t, f: f }); },
        cone: function (x, y, a, len, arc, w, act, d, tick) { atks.push({ k: 'cone', x: x, y: y, a: a, len: len, arc: arc, w: w, act: act, d: d, t: 0, tick: tick || 0, hit: 0 }); },
        circ: function (x, y, r, w, act, d) { atks.push({ k: 'circ', x: x, y: y, r: r, w: w, act: act || .12, d: d, t: 0, hit: 0 }); },
        line: function (x, y, a, len, wid, w, act, d) { atks.push({ k: 'line', x: x, y: y, a: a, len: len, wid: wid, w: w, act: act || .12, d: d, t: 0, hit: 0 }); },
        ring: function (x, y, sp, th, d, delay) { atks.push({ k: 'ring', x: x, y: y, r: 10, sp: sp, th: th, d: d, t: -(delay || 0), hit: 0 }); },
        proj: function (x, y, a, sp, r, d, life, homing) { atks.push({ k: 'proj', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: r, d: d, t: 0, life: life || 4, hom: homing || 0, sp: sp, hit: 0 }); },
        dash: function (a, sp, dur) { B.dash = { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: dur }; },
        tele: function (x, y) { B.x = x; B.y = y; },
        rnd: PK.rnd
      };
      function hurt(d) { if (P.dead || P.inv > 0 || P.roll > .12) return; P.hp -= d; P.stun = .28; P.drink = 0; P.atk = 0; P.inv = .5; G.shake(.25); G.beep(110, .22, 'sawtooth'); if (P.hp <= 0) { P.hp = 0; P.dead = 1; msg = T('مِتّ', 'YOU DIED'); msgT = 99; endT = 1.7; G.beep(70, .8, 'sawtooth'); } }
      function inShape(a) {
        var dx = P.x - a.x, dy = P.y - a.y, d = Math.hypot(dx, dy);
        if (a.k === 'cone') return d < a.len + 12 && Math.abs(angd(Math.atan2(dy, dx), a.a)) < a.arc / 2 + .08;
        if (a.k === 'circ') return d < a.r + 12;
        if (a.k === 'line') { var c = Math.cos(a.a), s = Math.sin(a.a), al = dx * c + dy * s, pe = Math.abs(-dx * s + dy * c); return al > -10 && al < a.len && pe < a.wid / 2 + 12; }
        if (a.k === 'ring') return Math.abs(d - a.r) < a.th / 2 + 8;
        if (a.k === 'proj') return d < a.r + 11;
        return false;
      }
      function choose() {
        var c = B.c, d = A.dist(), pool = c.attacks.filter(function (a) { return d >= (a.min || 0) && d <= (a.max || 9999) && (a.ph || 1) <= B.ph; });
        if (!pool.length) pool = c.attacks.filter(function (a) { return (a.ph || 1) <= B.ph; }); var tot = 0; pool.forEach(function (a) { tot += a.w || 1; }); var r = Math.random() * tot, pick = pool[0]; for (var i = 0; i < pool.length; i++) { r -= pool[i].w || 1; if (r <= 0) { pick = pool[i]; break; } }
        B.face = A.ang(); B.lock = pick.f(A) / (B.ph === 2 ? c.hurry || 1.15 : 1); B.st = 'atk';
      }
      function bossDie() {
        G.add(500 + Math.floor(P.hp) * 3 + P.flask * 25); G.beep(300, .6, 'triangle'); G.shake(.5); atks = []; later = [];
        if (bi + 1 >= list.length) { msg = T('انتصرت!', 'VICTORY'); msgT = 99; finished = true; endT = 1.8; }
        else { bi++; P.flask = Math.min(5, P.flask + 1); P.hp = Math.min(100, P.hp + 30); msg = T('الزعيم الجاي…', 'Next boss…'); msgT = 1.6; later.push({ t: 1.8, f: mkB }); }
        B.st = 'dead'; B.dead = 1;
      }
      return {
        dbg: function () { return { B: B, P: P, bi: bi }; },
        key: function (k, d) {
          if (!d || P.dead || finished) return;
          if (k === 'a' && P.atk <= 0 && P.roll <= 0 && P.stun <= 0 && P.drink <= 0 && P.st >= 16) { P.atk = .34; P.hit = 0; P.st -= 16; P.stT = .7; var a = A.B && B.st !== 'dead' ? Math.atan2(B.y - P.y, B.x - P.x) : Math.atan2(P.fy, P.fx); if (!(G.k.left || G.k.right || G.k.up || G.k.down) && Math.hypot(B.x - P.x, B.y - P.y) < 200) { P.fx = Math.cos(a); P.fy = Math.sin(a); } G.beep(380, .06, 'sawtooth', .03); }
          if (k === 'b' && P.roll <= 0 && P.stun <= 0 && P.st >= 20) { var dx = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0), dy = (G.k.down ? 1 : 0) - (G.k.up ? 1 : 0); if (!dx && !dy) { dx = P.fx; dy = P.fy; } var m = Math.hypot(dx, dy) || 1; P.rdx = dx / m; P.rdy = dy / m; P.roll = .44; P.st -= 20; P.stT = .6; P.atk = 0; P.drink = 0; G.beep(220, .08, 'sine', .04); }
          if (k === 'c' && P.flask > 0 && P.drink <= 0 && P.roll <= 0 && P.stun <= 0 && P.hp < 100) { P.drink = .9; P.flask--; G.beep(500, .15, 'sine', .05); }
        },
        update: function (dt) {
          tt += dt; if (msgT > 0 && msgT < 90) msgT -= dt; if (endT > 0) { endT -= dt; if (endT <= 0) G.end(finished); }
          for (var i = later.length - 1; i >= 0; i--) { later[i].t -= dt; if (later[i].t <= 0) { var f = later[i].f; later.splice(i, 1); try { f(); } catch (e) { throw e; } } }
          if (P.dead) return;
          // ---- player
          P.stT -= dt; if (P.stT <= 0) P.st = Math.min(100, P.st + 38 * dt); P.inv -= dt; P.stun -= dt;
          if (P.roll > 0) { P.roll -= dt; P.x += P.rdx * 470 * dt; P.y += P.rdy * 470 * dt; }
          else if (P.stun <= 0) {
            var dx = (G.k.right ? 1 : 0) - (G.k.left ? 1 : 0), dy = (G.k.down ? 1 : 0) - (G.k.up ? 1 : 0), sp = P.drink > 0 ? 80 : P.atk > 0 ? 110 : 205;
            if (dx || dy) { var m = Math.hypot(dx, dy); P.x += dx / m * sp * dt; P.y += dy / m * sp * dt; if (P.atk <= 0) { P.fx = dx / m; P.fy = dy / m; } }
            if (P.atk > 0) { P.atk -= dt; var el = .34 - P.atk; if (!P.hit && el > .07 && el < .22 && B.st !== 'dead') { var ang = Math.atan2(P.fy, P.fx), bd = Math.hypot(B.x - P.x, B.y - P.y); if (bd < 78 + B.c.size && Math.abs(angd(Math.atan2(B.y - P.y, B.x - P.x), ang)) < 1.15) { P.hit = 1; var dm = 17 * (B.st === 'rec' ? 1.7 : 1); B.hp -= dm; B.flash = .12; G.shake(.08); G.beep(160, .08, 'square', .05); P.stT = Math.max(P.stT, .35); if (B.hp <= 0 && !B.dead) { B.hp = 0; bossDie(); } else if (B.hp < B.max * .5 && B.ph === 1) { B.ph = 2; msg = T('الطور الثاني!', 'PHASE 2!'); msgT = 1.6; G.shake(.4); G.beep(100, .5, 'sawtooth'); } } } }
            if (P.drink > 0) { P.drink -= dt; if (P.drink <= 0) { P.hp = Math.min(100, P.hp + 50); G.beep(700, .15, 'sine', .05); } }
          }
          var pd = Math.hypot(P.x - AX, P.y - AY); if (pd > AR - 14) { P.x = AX + (P.x - AX) / pd * (AR - 14); P.y = AY + (P.y - AY) / pd * (AR - 14); }
          // ---- boss
          if (B.st !== 'dead') {
            if (B.flash > 0) B.flash -= dt; var c = B.c;
            if (B.dash) { B.x += B.dash.vx * dt; B.y += B.dash.vy * dt; B.dash.t -= dt; if (B.dash.t <= 0) B.dash = null; }
            var bd2 = Math.hypot(B.x - AX, B.y - AY); if (bd2 > AR - c.size * .6) { B.x = AX + (B.x - AX) / bd2 * (AR - c.size * .6); B.y = AY + (B.y - AY) / bd2 * (AR - c.size * .6); }
            if (B.st === 'idle') {
              var a = A.ang(); B.face = a; var d = A.dist(), want = c.keep || 80, dir = d > want ? 1 : d < want * .7 ? -1 : 0; B.x += Math.cos(a) * c.sp * dir * dt * (B.ph === 2 ? 1.2 : 1); B.y += Math.sin(a) * c.sp * dir * dt * (B.ph === 2 ? 1.2 : 1);
              B.timer -= dt; if (B.timer <= 0) choose();
            } else if (B.st === 'atk') { B.lock -= dt; if (B.lock <= 0) { B.st = 'rec'; B.timer = c.rec || .8; } }
            else if (B.st === 'rec') { B.timer -= dt; if (B.timer <= 0) { B.st = 'idle'; B.timer = (c.think || .7) / (B.ph === 2 ? 1.3 : 1) * PK.rnd(.7, 1.2); } }
            if (B.st !== 'dead' && Math.hypot(B.x - P.x, B.y - P.y) < c.size + 12 && B.st === 'idle') { hurt(8); }
          }
          // ---- attacks
          for (var j = atks.length - 1; j >= 0; j--) {
            var at = atks[j]; at.t += dt;
            if (at.k === 'proj') { if (at.hom) { var ta = Math.atan2(P.y - at.y, P.x - at.x), ca = Math.atan2(at.vy, at.vx), na = ca + PK.clamp(angd(ta, ca), -at.hom * dt, at.hom * dt); at.vx = Math.cos(na) * at.sp; at.vy = Math.sin(na) * at.sp; } at.x += at.vx * dt; at.y += at.vy * dt; if (at.t > at.life || Math.hypot(at.x - AX, at.y - AY) > AR + 80) atks.splice(j, 1); else if (!at.hit && inShape(at)) { at.hit = 1; hurt(at.d); atks.splice(j, 1); } continue; }
            if (at.k === 'ring') { if (at.t > 0) { at.r += at.sp * dt; if (!at.hit && inShape(at)) { at.hit = 1; hurt(at.d); } if (at.r > AR + 60) atks.splice(j, 1); } continue; }
            if (at.t >= at.w && at.t < at.w + at.act) { if (!at.hit && inShape(at)) { at.hit = 1; hurt(at.d); if (at.tick) at.hitT = at.t; } else if (at.tick && at.hit && at.t - at.hitT > at.tick) at.hit = 0; }
            if (at.t >= at.w + at.act + .15) atks.splice(j, 1);
          }
        },
        draw: function (c) {
          c.fillStyle = '#0a0a12'; c.fillRect(0, 0, 800, 500); var g = c.createRadialGradient(AX, AY, 40, AX, AY, AR); g.addColorStop(0, '#2a2a3a'); g.addColorStop(1, '#14141f'); c.fillStyle = g; c.beginPath(); c.arc(AX, AY, AR, 0, 7); c.fill(); c.strokeStyle = '#4b4b66'; c.lineWidth = 6; c.beginPath(); c.arc(AX, AY, AR, 0, 7); c.stroke(); c.strokeStyle = 'rgba(148,163,184,.12)'; c.lineWidth = 2; for (var q = 1; q < 4; q++) { c.beginPath(); c.arc(AX, AY, AR * q / 4, 0, 7); c.stroke(); }
          // telegraphs (clipped to the arena, projectiles drawn after)
          c.save(); c.beginPath(); c.arc(AX, AY, AR, 0, 7); c.clip();
          atks.forEach(function (a) {
            var act = a.k !== 'proj' && a.k !== 'ring' && a.t >= a.w, p = a.k === 'proj' || a.k === 'ring' ? 1 : Math.min(1, a.t / a.w), col = act ? 'rgba(255,255,255,.75)' : 'rgba(239,68,68,' + (.14 + .42 * p) + ')';
            if (a.k === 'cone') { c.fillStyle = col; c.beginPath(); c.moveTo(a.x, a.y); c.arc(a.x, a.y, a.len, a.a - a.arc / 2, a.a + a.arc / 2); c.closePath(); c.fill(); c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.stroke(); }
            else if (a.k === 'circ') { c.fillStyle = col; c.beginPath(); c.arc(a.x, a.y, a.r, 0, 7); c.fill(); c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.stroke(); if (!act) { c.strokeStyle = 'rgba(255,200,200,.7)'; c.beginPath(); c.arc(a.x, a.y, a.r * p, 0, 7); c.stroke(); } }
            else if (a.k === 'line') { c.save(); c.translate(a.x, a.y); c.rotate(a.a); c.fillStyle = col; c.fillRect(0, -a.wid / 2, a.len, a.wid); c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.strokeRect(0, -a.wid / 2, a.len, a.wid); c.restore(); }
            else if (a.k === 'ring' && a.t > 0) { c.strokeStyle = '#fb923c'; c.lineWidth = a.th; c.globalAlpha = .75; c.beginPath(); c.arc(a.x, a.y, a.r, 0, 7); c.stroke(); c.globalAlpha = 1; }
            else if (a.k === 'proj') { circ(c, a.x, a.y, a.r + 3, 'rgba(251,146,60,.35)'); circ(c, a.x, a.y, a.r, '#fb923c'); circ(c, a.x, a.y, a.r * .5, '#fef3c7'); }
          });
          c.restore();
          // boss
          if (B.st !== 'dead') {
            var bc = B.c, vul = B.st === 'rec'; c.save(); c.translate(B.x, B.y); c.globalAlpha = B.vis; circ(c, 0, 0, bc.size + 6, 'rgba(0,0,0,.35)'); circ(c, 0, 0, bc.size, B.flash > 0 ? '#fff' : bc.col); circ(c, 0, 0, bc.size * .72, bc.col2 || 'rgba(0,0,0,.25)'); c.rotate(B.face); box(c, bc.size * .35, -5, bc.size * .9, 10, bc.weapon || '#cbd5e1', 4); circ(c, bc.size * .45, -bc.size * .28, 5, '#fde047'); circ(c, bc.size * .45, bc.size * .28, 5, '#fde047'); c.restore();
            if (vul) txt(c, '!', B.x, B.y - bc.size - 14, 26, '#fde047');
          }
          // player
          if (!P.dead || Math.floor(tt * 6) % 2) { c.save(); c.translate(P.x, P.y); c.globalAlpha = P.roll > 0 ? .5 : (P.inv > 0 && Math.floor(tt * 24) % 2 ? .45 : 1); circ(c, 0, 0, 15, 'rgba(0,0,0,.3)'); circ(c, 0, 0, 13, P.drink > 0 ? '#86efac' : '#e2e8f0'); circ(c, 0, 0, 8, '#64748b'); c.rotate(Math.atan2(P.fy, P.fx)); if (P.atk > 0) { var el = .34 - P.atk; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 54, -1 + el * 5, -1 + el * 5 + .9); c.stroke(); } box(c, 8, -3, 30, 6, '#cbd5e1', 2); c.restore(); }
          // HUD
          if (B.st !== 'dead') { box(c, 150, 18, 500, 16, '#1f1f2b', 8); box(c, 152, 20, 496 * Math.max(0, B.hp / B.max), 12, '#b91c1c', 6); txt(c, B.c.name[PK.en ? 1 : 0] + (B.ph === 2 ? ' ☠' : ''), 400, 50, 18, '#e5e7eb'); }
          box(c, 14, 458, 220, 14, '#1f1f2b', 7); box(c, 16, 460, 216 * Math.max(0, P.hp / 100), 10, '#dc2626', 5); box(c, 14, 476, 170, 10, '#1f1f2b', 5); box(c, 16, 478, 166 * Math.max(0, P.st / 100), 6, '#16a34a', 3); txt(c, '🧪×' + P.flask, 266, 466, 18, '#fde68a');
          if (msgT > 0) { c.globalAlpha = Math.min(1, msgT); txt(c, msg, 400, 250, msg === T('مِتّ', 'YOU DIED') ? 64 : 34, msg === T('مِتّ', 'YOU DIED') ? '#b91c1c' : '#fde68a'); c.globalAlpha = 1; }
        }
      };
    };
  }

  // ---------------------------------------------------------------- bosses
  var K = {};
  K.knight = { name: ['الفارس الرمادي', 'Ashen Knight'], hp: 520, size: 32, sp: 125, keep: 75, rec: .9, col: '#6b7280', col2: '#9ca3af', weapon: '#f97316', attacks: [
    { w: 3, max: 150, f: function (A) { for (var i = 0; i < 3; i++) (function (i2) { A.later(i2 * .8, function () { var a = A.ang(); A.B.face = a; A.cone(A.B.x, A.B.y, a, 115, 1.5, .5, .12, 22); A.later(.45, function () { A.dash(a, 160, .15); }); }); })(i); return 2.5; } },
    { w: 2, min: 110, max: 420, f: function (A) { var a = A.ang(); A.line(A.B.x, A.B.y, a, 300, 56, .75, .15, 26); A.later(.75, function () { A.dash(a, 560, .26); }); return 1.7; } },
    { w: 2, max: 140, f: function (A) { var a = A.ang(); A.cone(A.B.x, A.B.y, a, 135, .9, .95, .12, 34); A.later(.95, function () { A.circ(A.B.x, A.B.y, 95, .01, .15, 20); }); return 1.9; } },
    { w: 3, ph: 2, f: function (A) { A.ring(A.B.x, A.B.y, 280, 36, 20, .6); A.ring(A.B.x, A.B.y, 280, 36, 20, 1.1); A.circ(A.B.x, A.B.y, 70, .6, .15, 24); return 2; } }
  ] };
  K.king = { name: ['الملك الأجوف', 'Hollow King'], hp: 700, size: 46, sp: 75, keep: 90, rec: 1, col: '#78716c', col2: '#44403c', weapon: '#a16207', attacks: [
    { w: 3, max: 220, f: function (A) { A.circ(A.B.x, A.B.y, 150, 1, .15, 38); A.ring(A.B.x, A.B.y, 300, 30, 22, 1.15); if (A.B.ph === 2) { A.circ(A.B.x, A.B.y, 150, 2.1, .15, 38); A.ring(A.B.x, A.B.y, 300, 30, 22, 2.25); return 3.5; } return 2.5; } },
    { w: 3, max: 230, f: function (A) { var a = A.ang(); A.cone(A.B.x, A.B.y, a, 200, 3.1, .95, .14, 34); if (A.B.ph === 2) A.later(1.3, function () { var b = A.ang(); A.cone(A.B.x, A.B.y, b, 200, 3.1, .8, .14, 34); }); return A.B.ph === 2 ? 3 : 2; } },
    { w: 2, f: function (A) { for (var i = 0; i < 5; i++) (function (i2) { A.later(i2 * .28, function () { var x = A.P.x + A.rnd(-30, 30) + (i2 === 4 ? 0 : A.rnd(-90, 90)), y = A.P.y + A.rnd(-30, 30) + (i2 === 4 ? 0 : A.rnd(-90, 90)); A.circ(x, y, 58, .95, .14, 24); }); })(i); return 2.4; } }
  ] };
  K.watcher = { name: ['حارس الهاوية', 'Abyss Watcher'], hp: 640, size: 28, sp: 165, keep: 120, rec: .7, think: .5, col: '#4c1d95', col2: '#7c3aed', weapon: '#e879f9', hurry: 1.2, attacks: [
    { w: 3, f: function (A) { A.B.vis = .2; A.later(.5, function () { var a = A.rnd(0, 6.28); A.tele(A.P.x + Math.cos(a) * 120, A.P.y + Math.sin(a) * 120); A.B.vis = 1; var b = A.ang(); A.B.face = b; A.cone(A.B.x, A.B.y, b, 130, 1.3, .55, .12, 26); if (A.B.ph === 2) A.later(.7, function () { var b2 = A.ang(); A.cone(A.B.x, A.B.y, b2, 130, 1.3, .45, .12, 26); }); }); return A.B.ph === 2 ? 2.2 : 1.6; } },
    { w: 2, min: 100, f: function (A) { for (var i = 0; i < 22; i++) (function (i2) { A.later(i2 * .075, function () { A.proj(A.B.x, A.B.y, i2 * .55 + A.B.face, 215, 9, 12, 4); }); })(i); return 2.2; } },
    { w: 2, f: function (A) { var base = A.rnd(0, 6.28); for (var i = 0; i < 3; i++) (function (i2) { var a = base + i2 * 2.09, x = A.P.x + Math.cos(a) * 200, y = A.P.y + Math.sin(a) * 200, t = Math.atan2(A.P.y - y, A.P.x - x); A.later(i2 * .3, function () { A.line(x, y, t, 460, 44, .85, .12, 28); }); })(i); return 2.2; } },
    { w: 3, ph: 2, f: function (A) { for (var i = 0; i < 4; i++) (function (i2) { A.later(i2 * .5, function () { A.circ(A.P.x, A.P.y, 70, .55, .12, 22); }); })(i); return 2.4; } }
  ] };
  K.dragon = { name: ['تنين الجمر', 'Ember Drake'], hp: 820, size: 50, sp: 95, keep: 180, rec: 1, think: .6, col: '#b91c1c', col2: '#7f1d1d', weapon: '#fbbf24', attacks: [
    { w: 3, f: function (A) { var a = A.ang(); A.cone(A.B.x, A.B.y, a, 340, .95, .85, .8, 14, .3); return 2.2; } },
    { w: 3, min: 80, f: function (A) { var a = A.ang(); for (var i = -2; i <= 2; i++) (function (i2) { A.later(.5, function () { A.proj(A.B.x, A.B.y, a + i2 * .21, 255, 14, 18, 4); }); })(i); return 1.8; } },
    { w: 2, max: 170, f: function (A) { A.ring(A.B.x, A.B.y, 380, 42, 28, .75); A.circ(A.B.x, A.B.y, 105, .75, .15, 26); return 1.7; } },
    { w: 3, ph: 2, f: function (A) { for (var i = 0; i < 6; i++) (function (i2) { A.later(i2 * .2, function () { var a = A.rnd(0, 6.28), r = A.rnd(0, 170); A.circ(i2 === 0 ? A.P.x : 400 + Math.cos(a) * r, i2 === 0 ? A.P.y : 262 + Math.sin(a) * r, 52, .9, .14, 28); }); })(i); return 2.2; } }
  ] };
  K.witch = { name: ['ساحرة القمر', 'Moon Witch'], hp: 600, size: 26, sp: 105, keep: 240, rec: .8, think: .5, col: '#1e3a8a', col2: '#60a5fa', weapon: '#bfdbfe', hurry: 1.25, attacks: [
    { w: 3, f: function (A) { var o = A.rnd(0, 6.28); for (var k = 0; k < 2; k++) (function (k2) { A.later(k2 * .6, function () { for (var i = 0; i < 14; i++) A.proj(A.B.x, A.B.y, o + i * .449 + k2 * .22, 190, 9, 12, 5); }); })(k); return 1.9; } },
    { w: 3, f: function (A) { for (var v = 0; v < 3; v++) (function (v2) { A.later(v2 * .55, function () { var a = A.ang(); for (var i = -1; i <= 1; i++) A.proj(A.B.x, A.B.y, a + i * .15, 330, 9, 14, 4); }); })(v); return 2; } },
    { w: 2, f: function (A) { var a = A.ang(); A.line(A.B.x, A.B.y, a, 620, 48, 1, .14, 32); if (A.B.ph === 2) A.line(A.B.x, A.B.y, a + 1.1, 620, 40, 1.3, .14, 30); return 2; } },
    { w: 1, f: function (A) { A.B.vis = .1; A.later(.4, function () { var a = A.ang() + Math.PI + A.rnd(-.8, .8); A.tele(400 + Math.cos(a) * 160, 262 + Math.sin(a) * 160); A.B.vis = 1; }); return .8; } },
    { w: 3, ph: 2, f: function (A) { for (var i = 0; i < 3; i++) A.proj(A.B.x, A.B.y, A.ang() + (i - 1) * 1.1, 135, 16, 20, 5.5, 1.1); return 2.4; } }
  ] };
  K.titan = { name: ['العملاق الحجري', 'Stone Titan'], hp: 1100, size: 70, sp: 42, keep: 110, rec: 1.3, think: .8, col: '#57534e', col2: '#78716c', weapon: '#a8a29e', attacks: [
    { w: 3, max: 230, f: function (A) { var a = A.ang(); A.cone(A.B.x, A.B.y, a, 190, 1.05, 1.15, .14, 45); return 2.2; } },
    { w: 2, max: 260, f: function (A) { A.circ(A.B.x, A.B.y, 205, 1.25, .15, 45); A.ring(A.B.x, A.B.y, 230, 34, 24, 1.4); return 2.6; } },
    { w: 2, f: function (A) { for (var i = 0; i < 7; i++) (function (i2) { A.later(i2 * .3, function () { A.circ(i2 % 2 ? A.P.x + A.rnd(-70, 70) : 400 + A.rnd(-190, 190), i2 % 2 ? A.P.y + A.rnd(-70, 70) : 262 + A.rnd(-150, 150), 62, 1, .14, 30); }); })(i); return 3; } },
    { w: 2, min: 150, f: function (A) { var a = A.ang(); A.line(A.B.x, A.B.y, a, 620, 130, 1.25, .2, 40); A.later(1.25, function () { A.dash(a, 420, .5); }); return 2.4; } },
    { w: 3, ph: 2, f: function (A) { var a = A.ang(); for (var i = 0; i < 4; i++) A.line(A.B.x, A.B.y, a + i * 1.57 + .4, 440, 56, 1, .14, 34); return 2.3; } }
  ] };

  function reg(id, n, ic, h, d, list, rush) { PK.add({ id: id, n: n, i: ic, c: 'souls', h: h, t: 'k', d: d, s: SHORT[id], make: souls(list, rush) }); }
  var SHORT = {
    s_knight: ['فارس بسيف طويل وضربات ورا بعض. أحسن بداية تتعلم فيها التدحرج.', 'A longsword knight with combo swings. The best place to learn rolling.'],
    s_king: ['ملك تقيل بضربات بطيئة بس بتهد الأرض. اصبر واستنى فرصتك.', 'A heavy king with slow, ground-shaking slams. Be patient.'],
    s_watcher: ['سريع جدًا وبينطّ عليك. لو وقفت مكانك هتموت.', 'Very fast and leaps at you. Stand still and you die.'],
    s_dragon: ['تنين بينفخ نار في شكل مروحة وبيرمي كور لهب.', 'A drake that breathes fire cones and spits fireballs.'],
    s_witch: ['ساحرة بعيدة بترمي حلقات وصواريخ بتطاردك. قرّب منها.', 'A distant witch with rings and homing bolts. Close the gap.'],
    s_titan: ['عملاق حجري صحته كبيرة وضرباته بتمسح نص الساحة.', 'A stone giant with huge health and arena-wide slams.'],
    s_rush: ['٦ زعماء ورا بعض. التحدي الأخير ☠☠', 'Six bosses back to back. The final trial ☠☠']
  };
  var HOW = ['الأسهم = حركة · A/مسافة = ضربة · B/Shift = تدحرج (بيحميك لحظة) · C/H = قارورة علاج 🧪. الشريط الأخضر = الجَلَد: مفيش جلد مفيش ضربة ولا تدحرج! الأحمر المنوّر = هجوم جاي، اتفاداه. لما الزعيم يقف ويظهر ❗ دا وقت ضربك (ضرر مضاعف).', 'Arrows = move · A/Space = attack · B/Shift = dodge-roll (brief invulnerability) · C/H = flask 🧪. Green bar = stamina: none left, no attack/roll! Red glow = incoming hit. When the boss pauses with ❗ it is your punish window (extra damage).'];
  reg('s_knight', ['الفارس الرمادي ☠', 'Ashen Knight ☠'], '🗡️', 3, HOW, [K.knight]);
  reg('s_king', ['الملك الأجوف ☠', 'Hollow King ☠'], '👑', 4, HOW, [K.king]);
  reg('s_watcher', ['حارس الهاوية ☠', 'Abyss Watcher ☠'], '🌑', 4, HOW, [K.watcher]);
  reg('s_dragon', ['تنين الجمر ☠', 'Ember Drake ☠'], '🐲', 4, HOW, [K.dragon]);
  reg('s_witch', ['ساحرة القمر ☠', 'Moon Witch ☠'], '🌙', 5, HOW, [K.witch]);
  reg('s_titan', ['العملاق الحجري ☠', 'Stone Titan ☠'], '🗿', 5, HOW, [K.titan]);
  reg('s_rush', ['سلسلة الزعماء ☠☠', 'Boss Rush ☠☠'], '💀', 5, [HOW[0].slice(0, 120) + '… ٦ زعماء ورا بعض (٧٥٪ صحة) — قارورة زيادة بين كل زعيم.', 'Six bosses back to back (75% health), +1 flask between bosses. ' + HOW[1].slice(0, 90) + '…'], [K.knight, K.watcher, K.king, K.dragon, K.witch, K.titan], true);
})();
