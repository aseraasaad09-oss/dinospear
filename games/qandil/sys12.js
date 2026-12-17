/* ليالي قنديل · systems for part 1 (the workshop) and part 2 (the grand stage) V01 */
(function () {
  'use strict';
  var E = window.QE, A = window.QA, S = window.QS, D = window.QD;
  var W = E.W, H = E.H, T = E.T, rnd = E.rnd, ri = E.ri;
  var once = {};
  function hint(id, ar, en) { if (once[id]) return; once[id] = 1; E.toast(T([ar, en]), 4); }
  E.resetHints = function () { once = {}; };

  /* ===== cameras (part 1, 2, 5) ===== */
  E.sys.cams = {
    name: 'cams',
    init: function (G) { this.hoistCd = 0; },
    usage: function (G) { return G.view === 'cams' ? .07 : 0; },
    update: function (G, dt) { if (this.hoistCd > 0) this.hoistCd -= dt; },
    drawTop: function (G) {
      if (G.view === 'office' && !G.out && !G.overlay) E.addBtn({ id: 'cams', x: W / 2 - 170, y: H - 70, w: 340, h: 60, label: T(['▲ الكاميرات', '▲ Cameras']), sub: 'Space' });
    },
    drawFeed: function (G, c, room) {
      var o = this.opt;
      if (o.hoist && o.hoist.indexOf(room) >= 0) {
        var cd = this.hoistCd;
        E.addBtn({ id: 'hoist', x: 30, y: H - 160, w: 300, h: 80, label: T(['⇧ ارفع للسقف', '⇧ Hoist to rafters']), sub: cd > 0 ? T(['الحبال بتبرد ', 'Ropes cooling ']) + Math.ceil(cd) + 's' : T(['بيسحب 2% كهربا · H', 'Costs 2% power · H']), dis: cd > 0, prog: cd > 0 ? 1 - cd / 9 : null, col: '#2a3a4a', col2: '#101a24', edge: '#5a8ab0' });
      }
    },
    press: function (G, id) {
      if (id !== 'hoist' || this.hoistCd > 0 || G.view !== 'cams') return;
      var o = this.opt, room = G.camRoom, moved = 0;
      if (!o.hoist || o.hoist.indexOf(room) < 0) return;
      E.charAt(room).forEach(function (ch) { if (ch.hoist && ch.hoist.indexOf(room) >= 0) { E.retreat(ch, 0); moved++; } });
      this.hoistCd = 9; G.power = Math.max(0, G.power - 2); S.play('hoist'); G.camGlitch = .6;
      E.toast(moved ? T(['اترفعت للسقف!', 'Hoisted to the rafters!']) : T(['مفيش حد على الحبال هنا', 'Nobody on the ropes here']), 1.6);
    },
    key: function (G, k, down) { if (down && k === 'h') this.press(G, 'hoist'); }
  };

  /* ===== part 1: two shutters + two lamps ===== */
  E.sys.doors = {
    name: 'doors',
    init: function (G) { this.L = false; this.R = false; this.lL = false; this.lR = false; this.aL = 0; this.aR = 0; },
    usage: function (G) { return (this.L ? .12 : 0) + (this.R ? .12 : 0) + (this.lL ? .06 : 0) + (this.lR ? .06 : 0); },
    defends: function (G, entry) { return (entry === 'L' && this.L) || (entry === 'R' && this.R); },
    onOut: function () { this.L = this.R = this.lL = this.lR = false; },
    press: function (G, id) {
      if (id === 'shL') { this.L = !this.L; S.play('shutter', -.8); E.act('shutter'); }
      else if (id === 'shR') { this.R = !this.R; S.play('shutter', .8); E.act('shutter'); }
      else if (id === 'lpL') { this.lL = !this.lL; this.lR = false; S.play('lamp', -.8); E.act('lamp'); if (this.lL) this.peek(G, 'L'); }
      else if (id === 'lpR') { this.lR = !this.lR; this.lL = false; S.play('lamp', .8); E.act('lamp'); if (this.lR) this.peek(G, 'R'); }
    },
    peek: function (G, side) { var who = this.at(G, side); if (who.length) { S.play('rustle', side === 'L' ? -.8 : .8); hint('door', 'فيه حد واقف على الباب! اقفل الشيش', 'Someone is at the door! Lower the shutter'); } },
    key: function (G, k, down) { if (!down) return; var m = { a: 'shL', d: 'shR', q: 'lpL', e: 'lpR' }; if (m[k]) E.press(m[k]); },
    at: function (G, side) { return G.chars.filter(function (ch) { return ch.atDoor && ch.entry === side && ch.lvl > 0; }); },
    update: function (G, dt) {
      this.aL += ((this.L ? 1 : 0) - this.aL) * Math.min(1, dt * 12);
      this.aR += ((this.R ? 1 : 0) - this.aR) * Math.min(1, dt * 12);
    },
    drawOffice: function (G, c) {
      var t = G.t, self = this;
      /* wall */
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c130d'); g.addColorStop(1, '#2c1d12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.12)' : 'rgba(255,220,160,.025)'; c.fillRect(i * 50, 0, 50, H); }
      /* poster + tools */
      c.save(); c.translate(W / 2 - 110, 120); c.rotate(-.03); c.fillStyle = '#c9b48a'; c.fillRect(0, 0, 220, 150); c.fillStyle = '#6b1d24'; c.fillRect(10, 10, 200, 40);
      E.txt(T(['مسرح قنديل', 'QANDIL THEATRE']), 110, 30, 18, '#f3e3c3', 'center', 900); E.txt(T(['قريبًا', 'Opening soon']), 110, 75, 20, '#3a2414', 'center', 900);
      A.puppet(c, 'zahra', 60, 145, .18, { noStrings: true, glow: 0 }); A.puppet(c, 'bahloul', 160, 145, .18, { noStrings: true, glow: 0 }); c.restore();
      for (var k = 0; k < 5; k++) { c.fillStyle = '#6a6460'; c.fillRect(380 + k * 24, 90, 5, 46); c.fillStyle = '#3a2a1a'; c.fillRect(376 + k * 24, 132, 13, 22); }
      /* doorways */
      [['L', 60], ['R', 950]].forEach(function (d) {
        var side = d[0], x = d[1], y = 130, w = 270, h = 490, lamp = side === 'L' ? self.lL : self.lR, a = side === 'L' ? self.aL : self.aR;
        c.fillStyle = '#3a2618'; c.fillRect(x - 16, y - 16, w + 32, h + 16);
        c.fillStyle = '#050304'; c.fillRect(x, y, w, h);
        if (lamp && !G.out) {
          var flick = .85 + Math.random() * .15;
          var lg = c.createRadialGradient(x + w / 2, y + 40, 10, x + w / 2, y + h * .6, h * .8); lg.addColorStop(0, 'rgba(255,214,140,' + .55 * flick + ')'); lg.addColorStop(1, 'rgba(60,30,10,.2)');
          c.fillStyle = lg; c.fillRect(x, y, w, h);
          self.at(G, side).forEach(function (ch) { var hg = A.height[ch.id] || 320; A.puppet(c, ch.id, x + w / 2, y + h - 6, Math.min(1.45, (h - 20) / hg), { t: t, glow: 1.3, noStrings: true }); });
        }
        /* shutter slats */
        if (a > .01) {
          var sh = h * a; c.fillStyle = '#6d6a66'; c.fillRect(x, y, w, sh);
          for (var s = 0; s < sh; s += 22) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + s, w, 3); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x, y + s + 3, w, 2); }
          c.fillStyle = '#3a3836'; c.fillRect(x, y + sh - 10, w, 10);
        }
      });
      /* desk */
      A.poly(c, [300, 540, 980, 540, 1080, 720, 200, 720], '#4a2e1a', '#22140a', 4);
      c.fillStyle = '#2a190d'; c.fillRect(540, 600, 200, 120);
      /* lantern + clock + note */
      var lx = 820, ly = 520;
      c.save(); c.shadowColor = '#ffb85a'; c.shadowBlur = G.out ? 0 : 40; A.rr(c, lx - 26, ly - 70, 52, 70, 10); c.fillStyle = G.out ? '#3a2a1a' : '#ffcf7a'; c.fill(); c.restore();
      c.strokeStyle = '#2a1a0a'; c.lineWidth = 4; c.strokeRect(lx - 26, ly - 70, 52, 70); A.rr(c, lx - 14, ly - 90, 28, 22, 6); c.stroke();
      A.ell(c, 460, 505, 34, 34, '#c9a227', '#5a3a0a', 4); A.ell(c, 460, 505, 26, 26, '#f3ead6');
      var ha = (G.t / G.hourLen) / 12 * Math.PI * 2 - Math.PI / 2; A.line(c, 460, 505, 460 + Math.cos(ha) * 15, 505 + Math.sin(ha) * 15, '#222', 3); A.line(c, 460, 505, 460 + Math.cos(G.t) * 22, 505 + Math.sin(G.t) * 22, '#a00', 1.5);
      c.save(); c.translate(610, 556); c.rotate(.05); c.fillStyle = '#efe2c4'; c.fillRect(-60, -24, 120, 46); E.txt(T(['متسيبهمش يزهقوا', "Don't let them get bored"]), 0, -2, 12, '#3a2414', 'center', 700, 110); c.restore();
      /* wall buttons */
      if (!G.out) {
        E.addBtn({ id: 'shL', x: 344, y: 260, w: 150, h: 78, label: T(['شيش', 'Shutter']), sub: 'A', on: self.L, col: '#3a3a3a', col2: '#1a1a1a' });
        E.addBtn({ id: 'lpL', x: 344, y: 350, w: 150, h: 78, label: T(['كشاف', 'Lamp']), sub: 'Q', on: self.lL });
        E.addBtn({ id: 'shR', x: 786, y: 260, w: 150, h: 78, label: T(['شيش', 'Shutter']), sub: 'D', on: self.R, col: '#3a3a3a', col2: '#1a1a1a' });
        E.addBtn({ id: 'lpR', x: 786, y: 350, w: 150, h: 78, label: T(['كشاف', 'Lamp']), sub: 'E', on: self.lR });
      }
      A.vignette(c, W, H, .75);
    }
  };

  /* ===== part 1: Safeeha the tin cat (stay still) ===== */
  E.sys.still = {
    name: 'still',
    init: function (G) { this.lvl = this.opt.lvl || 0; this.i = 0; this.tick = 6; this.underT = 0; this.stillT = 0; this.strikes = 0; this.purr = 0; this.ch = E.addChar({ id: 'safeeha', custom: true, path: ['baskets', 'whall', 'desk'], lvl: this.lvl }); },
    onAct: function (G, kind) {
      var add = { shutter: 14, lamp: 5, cams: 4, camswitch: 2, hoist: 8 }[kind] || 3; G.noise = Math.min(100, G.noise + add);
      if (this.i === 2) { this.stillT = 0; this.strikes++; S.play('meow'); G.shake = 6; }
    },
    update: function (G, dt) {
      if (this.lvl <= 0) return;
      this.ch.i = this.i;
      if (this.i < 2) {
        this.tick -= dt;
        if (this.tick <= 0) {
          this.tick = rnd(4, 5.5);
          if (G.noise > 52 - this.lvl * 1.6 && ri(1, 20) <= this.lvl) { this.i++; if (this.i === 1) S.play('step', -.4); if (this.i === 2) { this.underT = 0; this.stillT = 0; this.strikes = 0; S.play('purr'); hint('cat', 'صفيحة تحت المكتب… متلمسش أي حاجة لحد ما تمشي!', 'Safeeha is under the desk… touch nothing until she leaves!'); if (G.view === 'cams') E.toggleCams(); } }
          else if (G.noise < 10 && this.i > 0 && Math.random() < .3) this.i--;
        }
      } else {
        this.underT += dt; this.stillT += dt; this.purr -= dt;
        if (this.purr <= 0) { this.purr = 1.6; S.play('purr'); }
        if (this.stillT >= 4) { this.i = 0; this.tick = rnd(8, 12); S.play('meow'); G.noise = 0; E.toast(T(['صفيحة زهقت ومشيت', 'Safeeha got bored and left']), 2); }
        else if (this.underT > 14 || this.strikes >= 3) E.attack('safeeha');
      }
    },
    drawOffice: function (G, c) {
      if (this.i !== 2 || this.lvl <= 0) return;
      var a = .5 + Math.sin(G.t * 3) * .3;
      c.save(); c.globalAlpha = a; c.shadowColor = '#b6ff5a'; c.shadowBlur = 16;
      A.ell(c, 618, 668, 9, 7, '#b6ff5a'); A.ell(c, 660, 668, 9, 7, '#b6ff5a'); c.restore();
      var p = Math.min(1, this.stillT / 4);
      c.fillStyle = 'rgba(0,0,0,.5)'; A.rr(c, 540, 612, 200, 14, 7); c.fill(); c.fillStyle = '#b6ff5a'; A.rr(c, 540, 612, 200 * p, 14, 7); c.fill();
    },
    drawFeed: function (G, c, room) {
      if (this.lvl <= 0 || this.i >= 2) return;
      if (this.ch.path[this.i] === room) A.puppet(c, 'safeeha', W * .72, H * .95, 1.6, { t: G.t, dark: .75 });
    }
  };

  /* ===== part 2: the light booth (lantern, booth light, hallway window) ===== */
  E.sys.booth = {
    name: 'booth',
    init: function (G) { this.light = true; this.flash = false; },
    usage: function (G) { return (this.light ? .04 : 0) + (this.flash ? .16 : 0); },
    onOut: function () { this.light = false; this.flash = false; S.hold('flash', false); },
    press: function (G, id, hold) {
      if (id === 'flash') { this.flash = true; S.play('flash'); S.hold('flash', true, 3200, .015); E.act('flash'); }
      if (id === 'light') { this.light = !this.light; S.play('lamp'); E.act('light'); }
    },
    release: function (G, id) { if (id === 'flash') { this.flash = false; S.hold('flash', false); } },
    key: function (G, k, down) { if (k === 'f') { if (down) { G.holds.flash = true; this.press(G, 'flash'); } else { G.holds.flash = false; this.release(G, 'flash'); } } if (k === 'l' && down) this.press(G, 'light'); },
    hall: function (G) { return G.chars.filter(function (ch) { return ch.atDoor && ch.entry === 'win' && ch.lvl > 0; }); },
    update: function (G, dt) {
      if (G.view === 'cams' && this.flash) { this.flash = false; S.hold('flash', false); }
      var self = this;
      this.hall(G).forEach(function (ch) {
        if (self.flash) { ch.fl += dt; if (ch.fl >= 1.3) { E.retreat(ch); S.play('step', 0); E.toast(T(['رجع لورا!', 'It backed off!']), 1.4); } }
      });
    },
    drawOffice: function (G, c) {
      var self = this, t = G.t;
      c.fillStyle = '#0f0c10'; c.fillRect(0, 0, W, H);
      /* window to the hallway */
      var wx = 330, wy = 110, ww = 620, wh = 380;
      c.fillStyle = '#020203'; c.fillRect(wx, wy, ww, wh);
      if (this.flash) {
        c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
        var lg = c.createRadialGradient(W / 2, wy + wh * .7, 20, W / 2, wy + wh * .6, ww * .6); lg.addColorStop(0, 'rgba(255,240,190,.75)'); lg.addColorStop(1, 'rgba(40,30,20,.25)'); c.fillStyle = lg; c.fillRect(wx, wy, ww, wh);
        A.poly(c, [wx, wy + wh, wx + ww * .3, wy + wh * .45, wx + ww * .7, wy + wh * .45, wx + ww, wy + wh], 'rgba(60,40,30,.35)');
        c.restore();
      }
      var hall = this.hall(G);
      c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
      hall.forEach(function (ch, k) { var hg = A.height[ch.id] || 330; A.puppet(c, ch.id, W / 2 + (k - (hall.length - 1) / 2) * 180, wy + wh + 60, Math.min(1.3, (wh + 40) / hg), { t: t, noStrings: false, glow: self.flash ? 1.3 : .55, dark: self.flash ? 1 : .08 }); });
      c.restore();
      c.strokeStyle = '#3a2c22'; c.lineWidth = 18; c.strokeRect(wx, wy, ww, wh); A.line(c, W / 2, wy, W / 2, wy + wh, '#3a2c22', 8);
      /* booth room */
      c.fillStyle = '#1e1714'; c.fillRect(0, 0, wx - 9, H); c.fillRect(wx + ww + 9, 0, W, H);
      /* console */
      A.poly(c, [120, 520, 1160, 520, 1240, 720, 40, 720], '#2a2420', '#0c0a08', 4);
      for (var i = 0; i < 16; i++) { var sx = 300 + i * 44; c.fillStyle = '#0c0a08'; c.fillRect(sx, 560, 8, 110); c.fillStyle = ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c'][i % 4]; c.fillRect(sx - 8, 590 + Math.sin(i * 1.3) * 30, 24, 14); }
      for (var k = 0; k < 10; k++) { A.ell(c, 330 + k * 66, 540, 6, 6, (k + Math.floor(t * 2)) % 4 ? '#3a2a1a' : '#ffcf6a'); }
      /* bulb */
      c.save(); c.shadowColor = '#ffe7a8'; c.shadowBlur = this.light ? 50 : 0; A.ell(c, 160, 80, 26, 30, this.light ? '#ffe7a8' : '#2a2420', '#0c0a08', 3); c.restore();
      A.line(c, 160, 0, 160, 50, '#555', 3);
      if (!this.light) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H); }
      if (!G.out) {
        E.addBtn({ id: 'flash', hold: true, x: 70, y: 560, w: 230, h: 100, label: T(['🔦 الفانوس', '🔦 Lantern']), sub: T(['امسك · F', 'Hold · F']), on: this.flash });
        E.addBtn({ id: 'light', x: 980, y: 560, w: 230, h: 100, label: T(['💡 نور الكابينة', '💡 Booth light']), sub: (this.light ? T(['والع', 'On']) : T(['مطفي', 'Off'])) + ' · L', on: this.light });
      }
      A.vignette(c, W, H, .7);
      if (hall.length) hint('hall', 'فيه حد في الطرقة! امسك الفانوس عليه', 'Someone is in the hallway! Hold the lantern on it');
    }
  };

  /* ===== part 2: the Prompter's lines ===== */
  E.sys.prompter = {
    name: 'prompter',
    init: function (G) { this.lvl = this.opt.lvl || 0; this.next = rnd(22, 34); this.rage = 0; },
    update: function (G, dt) {
      if (this.lvl <= 0) return;
      var ov = G.overlay;
      if (ov && ov.kind === 'prompt') { ov.t -= dt; if (ov.t <= 0) this.answer(G, -1); return; }
      if (ov) return;
      this.next -= dt;
      if (this.next <= 0) this.open(G);
    },
    open: function (G) {
      var self = this, n = D.play.length, i = ri(0, n - 2), right = i + 1, opts = [right];
      while (opts.length < 3) { var j = ri(0, n - 1); if (opts.indexOf(j) < 0 && j !== i) opts.push(j); }
      opts.sort(function () { return Math.random() - .5; });
      var lim = Math.max(5, 9 - this.lvl * .18);
      S.play('bell'); if (G.view === 'cams') E.toggleCams();
      G.overlay = {
        kind: 'prompt', t: lim, lim: lim, line: i, opts: opts, right: right,
        draw: function (G, c) {
          c.fillStyle = 'rgba(8,4,2,.88)'; A.rr(c, W / 2 - 400, 96, 800, 400, 20); c.fill(); c.strokeStyle = '#c9a227'; c.lineWidth = 3; c.stroke();
          A.puppet(c, 'prompter', W / 2 - 330, 230, .42, { t: G.t, noStrings: true });
          E.txt(T(['🔔 الملقّن بيسأل: إيه الجملة الجاية؟', '🔔 The Prompter asks: what is the next line?']), W / 2 + 40, 130, 22, '#ffd98a', 'center', 900, 640);
          E.txt('«' + T(D.play[this.line]) + '»', W / 2 + 40, 182, 24, '#fff', 'center', 800, 640);
          var p = this.t / this.lim; c.fillStyle = 'rgba(255,255,255,.12)'; A.rr(c, W / 2 - 300, 215, 640, 10, 5); c.fill(); c.fillStyle = p < .35 ? '#ff6b5b' : '#c9a227'; A.rr(c, W / 2 - 300, 215, 640 * p, 10, 5); c.fill();
          var me = this;
          this.opts.forEach(function (o, k) { E.addBtn({ id: 'pr' + k, x: W / 2 - 300, y: 245 + k * 80, w: 680, h: 66, label: (k + 1) + '. ' + T(D.play[o]), fs: 19, col: '#3a2a16', col2: '#1a1008', edge: '#c9a227' }); });
          if (self.rage) E.txt(T(['غضب الملقّن: ', "Prompter's anger: "]) + '●'.repeat(self.rage) + '○'.repeat(3 - self.rage), W / 2 + 40, 478, 16, '#ff8a7a', 'center', 800);
        },
        btn: function (G, id) { if (id.indexOf('pr') !== 0) return false; self.answer(G, +id.slice(2)); return true; },
        key: function (G, k) { if (k === '1' || k === '2' || k === '3') { self.answer(G, +k - 1); return true; } return false; }
      };
    },
    answer: function (G, k) {
      var ov = G.overlay; if (!ov || ov.kind !== 'prompt') return;
      G.overlay = null; this.next = Math.max(14, rnd(30, 42) - this.lvl * .9);
      if (k >= 0 && ov.opts[k] === ov.right) { S.play('good'); E.toast(T(['صح، الملقّن رجع ينام', 'Right, the Prompter settles down']), 1.6); return; }
      this.rage++; S.play('bad'); G.shake = 10;
      if (this.rage >= 3) { E.attack('prompter'); return; }
      E.toast(T(['غلط! الملقّن طلع شوية من الكشك', 'Wrong! The Prompter climbs out a little']), 2);
    },
    drawFeed: function (G, c, room) {
      if (room !== 'stage' || this.lvl <= 0) return;
      c.save(); c.translate(W * .5, H * .99); A.puppet(c, 'prompter', 0, 0, .55 + this.rage * .12, { t: G.t, dark: .8 }); c.restore();
    }
  };

  /* ===== part 2: Shams & Qamar on the balcony ===== */
  E.sys.twins = {
    name: 'twins',
    init: function (G) { this.lvl = this.opt.lvl || 0; this.face = 0; this.next = rnd(16, 22); this.warned = false; this.strikes = 0; },
    update: function (G, dt) {
      if (this.lvl <= 0) return;
      this.next -= dt;
      if (!this.warned && this.next <= 3.5) { this.warned = true; S.play(this.face ? 'chimeLo' : 'chimeHi'); }
      if (this.next > 0) return;
      var b = E.getSys('booth'), ok = b ? (b.light === (this.face === 0)) : true;
      if (!ok) {
        this.strikes++; S.play('bad'); G.shake = 8;
        if (this.strikes >= 3) { E.attack('twins'); return; }
        E.toast(this.face ? T(['قمر بيكره النور! كان لازم تطفي', 'Qamar hates the light! It should have been off']) : T(['شمس بتكره الضلمة! كان لازم تنوّر', 'Shams hates the dark! It should have been on']), 2.5);
      }
      this.face = Math.random() < .5 ? 0 : 1; this.warned = false;
      this.next = Math.max(9, rnd(16, 24) - this.lvl * .4);
      S.play(this.face ? 'chimeLo' : 'chimeHi');
    },
    drawFeed: function (G, c, room) {
      if (room !== 'balcony' || this.lvl <= 0) return;
      var s = .8 + this.strikes * .25;
      A.puppet(c, 'twins', W * .5, H * .7 + this.strikes * 90, s, { t: G.t, face: this.face, dark: .85 });
      E.txt(this.face ? T(['☾ قمر باصص عليك', '☾ Qamar faces you']) : T(['☀ شمس باصة عليك', '☀ Shams faces you']), W * .5, 160, 26, this.face ? '#bcd3ff' : '#ffd36a', 'center', 900);
    }
  };
})();
