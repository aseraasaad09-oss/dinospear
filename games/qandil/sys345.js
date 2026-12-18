/* ليالي قنديل · systems for part 3 (the vault below) V01
   An original underground-facility night: no cameras. A sonar ping shows where things are,
   three hatches (left, top, right) keep the Diver and Mother Bobbin's needle out, water rises
   and must be pumped, the Hands climb the three cables (cut a cable to drop them, but you lose
   what that cable powers for a while), and the loom must be repaired before dawn. */
(function () {
  'use strict';
  var E = window.QE, A = window.QA, S = window.QS, D = window.QD;
  var W = E.W, H = E.H, T = E.T, rnd = E.rnd, ri = E.ri;
  var once = {};
  function hint(id, ar, en) { if (once[id]) return; once[id] = 1; E.toast(T([ar, en]), 4); }
  var resetOld = E.resetHints;
  E.resetHints = function () { once = {}; resetOld && resetOld(); };

  var SIDES = ['L', 'T', 'R'];
  var CABLE_JOB = [['السونار', 'sonar'], ['الطرمبة', 'pump'], ['الفتحات', 'hatches']];
  var SPOOLS = ['#e05a4a', '#e8c547', '#4fa3d9', '#6cc070'];

  /* a fixed pseudo-random layout per night, so each night's sonar map looks different */
  function layout(n) {
    var seed = n * 9301 + 49297, r = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var me = { x: .5, y: .86 }, hatch = { L: { x: .2, y: .74 }, T: { x: .5, y: .62 }, R: { x: .8, y: .74 } };
    var nodes = {};
    SIDES.forEach(function (s, k) {
      var bx = [.18, .5, .82][k];
      nodes[s] = [
        { x: .5 + (r() - .5) * .3, y: .08 + r() * .06 },
        { x: bx + (r() - .5) * .22, y: .26 + r() * .08 },
        { x: bx + (r() - .5) * .14, y: .46 + r() * .06 },
        hatch[s]
      ];
    });
    return { me: me, hatch: hatch, nodes: nodes };
  }

  E.sys.vault = {
    name: 'vault',
    init: function (G) {
      var o = this.opt;
      this.n = o.n || 1; this.map = layout(this.n);
      this.h = { L: false, T: false, R: false }; this.ha = { L: 0, T: 0, R: 0 };
      this.water = 8; this.pumping = false; this.rate = o.water || .4;
      this.pingCd = 0; this.blipT = 0; this.blips = [];
      this.cut = [0, 0, 0];
      this.hands = { lvl: o.hands || 0, cable: ri(0, 2), pos: 0, tick: rnd(5, 8) };
      this.bob = { lvl: o.bobbin || 0, next: rnd(30, 45), warn: 0 };
      this.need = o.need || 2; this.fixed = 0;
      G.noiseDecay = 6;
    },
    usage: function (G) { return (this.h.L ? .09 : 0) + (this.h.T ? .09 : 0) + (this.h.R ? .09 : 0) + (this.pumping ? .22 : 0); },
    defends: function (G, entry) { return !!this.h[entry]; },
    onOut: function () { this.h = { L: false, T: false, R: false }; this.pumping = false; S.hold('pump', false); },
    canHatch: function () { return this.cut[2] <= 0; },
    toggle: function (G, s) {
      if (!this.canHatch()) { E.toast(T(['كابل الفتحات مقطوع! استنى يرجع', 'The hatch cable is cut! Wait for it']), 1.6); S.play('bad'); return; }
      this.h[s] = !this.h[s]; S.play('hatch', s === 'L' ? -.8 : s === 'R' ? .8 : 0); E.act('hatch');
    },
    ping: function (G) {
      if (this.cut[0] > 0) { E.toast(T(['كابل السونار مقطوع!', 'The sonar cable is cut!']), 1.4); S.play('bad'); return; }
      if (this.pingCd > 0) return;
      this.pingCd = 3; this.blipT = 4.5; G.power = Math.max(0, G.power - 1); S.play('ping'); E.act('ping');
      var self = this, b = [];
      G.chars.forEach(function (ch) {
        if (ch.id !== 'diver' || ch.lvl <= 0) return;
        var p = self.map.nodes[ch.entry][Math.min(ch.i, 3)];
        b.push({ x: p.x, y: p.y, k: 'diver' });
      });
      if (this.hands.lvl > 0) b.push({ cable: this.hands.cable, pos: this.hands.pos, k: 'hands' });
      this.blips = b;
    },
    cutCable: function (G, k) {
      if (this.cut[k] > 0) return;
      this.cut[k] = 10; S.play('cable'); G.shake = 6; E.act('cable');
      if (k === 1 && this.pumping) { this.pumping = false; S.hold('pump', false); }
      var hd = this.hands;
      if (hd.lvl > 0 && hd.cable === k) {
        hd.pos = 0; hd.cable = (k + ri(1, 2)) % 3; hd.tick = rnd(7, 10);
        E.toast(T(['الإيدين وقعت في الميه!', 'The Hands fell into the water!']), 1.8);
      } else E.toast(T(['قطعت كابل ', 'You cut the ']) + T(CABLE_JOB[k]) + T(['… ومكانش عليه حاجة', ' cable… and nothing was on it']), 2);
    },
    press: function (G, id, hold) {
      if (id === 'hL') this.toggle(G, 'L'); else if (id === 'hT') this.toggle(G, 'T'); else if (id === 'hR') this.toggle(G, 'R');
      else if (id === 'ping') this.ping(G);
      else if (id === 'pump') {
        if (this.cut[1] > 0) { E.toast(T(['كابل الطرمبة مقطوع!', 'The pump cable is cut!']), 1.4); S.play('bad'); return; }
        this.pumping = true; S.hold('pump', true, 70, .05); E.act('pump');
      }
      else if (id.indexOf('cut') === 0) this.cutCable(G, +id.slice(3));
      else if (id === 'loom') this.openLoom(G);
    },
    release: function (G, id) { if (id === 'pump') { this.pumping = false; S.hold('pump', false); } },
    key: function (G, k, down) {
      if (k === 'f') { if (down) { G.holds.pump = true; this.press(G, 'pump'); } else { G.holds.pump = false; this.release(G, 'pump'); } return; }
      if (!down) return;
      var m = { a: 'hL', w: 'hT', d: 'hR', s: 'ping', '1': 'cut0', '2': 'cut1', '3': 'cut2', r: 'loom' };
      if (m[k]) this.press(G, m[k]);
    },

    /* ---- the loom: repeat the spool pattern ---- */
    openLoom: function (G) {
      if (G.overlay) return;
      if (this.fixed >= this.need) { E.toast(T(['النول متصلّح خلاص', 'The loom is already repaired']), 1.4); return; }
      var self = this, len = 3 + Math.floor(this.n / 2), seq = [];
      for (var i = 0; i < len; i++) seq.push(ri(0, 3));
      S.play('click');
      G.overlay = {
        kind: 'loom', seq: seq, got: 0, show: 0, t: 0, flash: -1,
        draw: function (G, c) {
          c.fillStyle = 'rgba(4,10,14,.9)'; A.rr(c, W / 2 - 360, 110, 720, 430, 22); c.fill(); c.strokeStyle = '#3e8a9a'; c.lineWidth = 3; c.stroke();
          E.txt(T(['🧵 صلّح النول: كرر ترتيب البكر', '🧵 Repair the loom: repeat the spool order']), W / 2, 146, 24, '#bfe9f2', 'center', 900, 680);
          E.txt(T(['التصليح ', 'Repairs ']) + self.fixed + ' / ' + self.need, W / 2, 180, 18, '#7fc4d2', 'center', 800);
          var showing = this.show < this.seq.length;
          E.txt(showing ? T(['بص كويس…', 'Watch…']) : T(['دورك: ', 'Your turn: ']) + this.got + ' / ' + this.seq.length, W / 2, 214, 20, showing ? '#ffd98a' : '#fff', 'center', 800);
          var me = this;
          SPOOLS.forEach(function (col, k) {
            var lit = me.flash === k;
            E.addBtn({ id: 'sp' + k, x: W / 2 - 320 + k * 162, y: 250, w: 150, h: 150, label: ['①', '②', '③', '④'][k], fs: 34, col: lit ? '#ffffff' : col, col2: lit ? col : 'rgba(0,0,0,.55)', edge: col, dis: showing });
          });
          E.addBtn({ id: 'loomx', x: W / 2 - 110, y: 430, w: 220, h: 64, label: T(['✕ سيب النول', '✕ Leave the loom']), fs: 18, col: '#3a2020', col2: '#1a0a0a' });
        },
        btn: function (G, id) {
          if (id === 'loomx') { G.overlay = null; return true; }
          if (id.indexOf('sp') !== 0) return false;
          if (this.show < this.seq.length) return true;
          var k = +id.slice(2); this.flash = k; this.t = .25;
          S.play(k % 2 ? 'chimeLo' : 'chimeHi');
          if (k === this.seq[this.got]) {
            this.got++;
            if (this.got >= this.seq.length) {
              self.fixed++; G.overlay = null; S.play('good');
              E.toast(self.fixed >= self.need ? T(['النول اتصلّح! اصمد لحد الصبح', 'The loom is repaired! Hold out until dawn']) : T(['تصليح كمان واحد… لسه ', 'One more repair… ']) + (self.need - self.fixed), 2.4);
            }
          } else { S.play('bad'); G.shake = 6; this.got = 0; this.show = 0; this.t = .7; }
          return true;
        },
        key: function (G, k) {
          if (k >= '1' && k <= '4') return this.btn(G, 'sp' + (+k - 1));
          if (k === 'r' || k === 'x') { G.overlay = null; return true; }
          return false;
        },
        tick: function (dt) {
          this.t -= dt;
          if (this.t > 0) return;
          if (this.show < this.seq.length) {
            if (this.flash >= 0) { this.flash = -1; this.t = .18; return; }
            this.flash = this.seq[this.show]; S.play(this.flash % 2 ? 'chimeLo' : 'chimeHi'); this.show++; this.t = .55;
          } else this.flash = -1;
        }
      };
    },

    update: function (G, dt) {
      var self = this;
      SIDES.forEach(function (s) { self.ha[s] += ((self.h[s] ? 1 : 0) - self.ha[s]) * Math.min(1, dt * 10); });
      if (this.pingCd > 0) this.pingCd -= dt;
      if (this.blipT > 0) this.blipT -= dt;
      for (var k = 0; k < 3; k++) if (this.cut[k] > 0) { this.cut[k] -= dt; if (this.cut[k] <= 0) { this.cut[k] = 0; S.play('click'); } }
      if (G.overlay && G.overlay.kind === 'loom') G.overlay.tick(dt);
      if (G.out) return;
      /* water: rises faster while hatches are open, the pump pushes it down */
      var open = (this.h.L ? 0 : 1) + (this.h.T ? 0 : 1) + (this.h.R ? 0 : 1);
      this.water += dt * (this.rate + open * .04);
      if (this.pumping) { this.water -= dt * 2.4; this.pumpT = (this.pumpT || 0) - dt; if (this.pumpT <= 0) { this.pumpT = .5; S.play('pump'); } }
      this.water = Math.max(0, this.water);
      if (this.water > 70) hint('water', 'الميه بتعلى! امسك الطرمبة', 'The water is rising! Hold the pump');
      if (this.water >= 100) { E.attack('diver', 'water'); return; }
      /* the Hands climb a cable */
      var hd = this.hands;
      if (hd.lvl > 0) {
        hd.tick -= dt;
        if (hd.tick <= 0) {
          hd.tick = rnd(5, 7.5) - hd.lvl * .08;
          if (ri(1, 20) <= hd.lvl + (E.hour() >= 4 ? 2 : E.hour() >= 2 ? 1 : 0)) {
            hd.pos++; S.play('cable'); S.play('rustle', [-.8, 0, .8][hd.cable]);
            if (hd.pos === 3) hint('hands', 'فيه حاجة طالعة على كابل! ابعت سونار واقطعه', 'Something is climbing a cable! Ping the sonar and cut it');
            if (hd.pos >= 5) { E.attack('hands'); return; }
          }
        }
      }
      /* Mother Bobbin's needle through the top hatch */
      var bb = this.bob;
      if (bb.lvl > 0) {
        if (bb.warn > 0) {
          bb.warn -= dt;
          if (bb.warn <= 0) {
            if (this.h.T) { S.play('bang', 0); G.shake = 10; E.toast(T(['الإبرة خبطت في الغطا ورجعت', 'The needle struck the hatch and pulled back']), 2); }
            else { E.attack('bobbin', 'needle'); return; }
            bb.next = Math.max(16, rnd(34, 48) - bb.lvl * 1.1);
          }
        } else {
          bb.next -= dt;
          if (bb.next <= 0) { bb.warn = Math.max(3.2, 5 - bb.lvl * .06); S.play('needle'); hint('needle', 'صوت الإبرة! اقفل الفتحة اللي فوق', 'The needle! Close the top hatch'); }
        }
      }
      /* dawn needs the loom */
      if (G.t >= G.hourLen * 6 && this.fixed < this.need) E.attack('bobbin', 'loom');
    },

    drawOffice: function (G, c) {
      var self = this, t = G.t;
      /* riveted metal room */
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1518'); g.addColorStop(1, '#162226'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var y = 30; y < H; y += 90) for (var x = 20; x < W; x += 90) A.ell(c, x, y, 3, 3, 'rgba(160,190,190,.12)');
      /* hatches */
      var HP = { L: [70, 210, 220, 300], T: [W / 2 - 150, 20, 300, 130], R: [W - 290, 210, 220, 300] };
      SIDES.forEach(function (s) {
        var p = HP[s], a = self.ha[s];
        c.fillStyle = '#05090a'; c.fillRect(p[0], p[1], p[2], p[3]);
        if (s === 'T' && self.bob.warn > 0 && !self.h.T) {
          var k = Math.sin(t * 30) > 0 ? 1 : .6;
          c.fillStyle = 'rgba(200,30,30,' + .5 * k + ')'; c.fillRect(p[0], p[1], p[2], p[3]);
          A.line(c, p[0] + p[2] / 2, p[1], p[0] + p[2] / 2, p[1] + p[3] * (1 - self.bob.warn / 5) + 10, '#d8d8d8', 6);
        }
        if (s !== 'T') {
          var at = G.chars.filter(function (ch) { return ch.atDoor && ch.entry === s && ch.lvl > 0; });
          if (at.length && Math.sin(t * 2) > -.3) { c.save(); c.globalAlpha = .55; A.ell(c, p[0] + p[2] * .4, p[1] + p[3] * .45, 10, 10, '#9ff'); A.ell(c, p[0] + p[2] * .62, p[1] + p[3] * .45, 10, 10, '#9ff'); c.restore(); }
        }
        if (a > .01) {
          c.fillStyle = '#3d4c50';
          if (s === 'T') c.fillRect(p[0], p[1], p[2] * a, p[3]); else c.fillRect(p[0], p[1], p[2], p[3] * a);
          c.strokeStyle = '#1c2629'; c.lineWidth = 4;
          for (var i = 1; i < 5; i++) { if (s === 'T') { var xx = p[0] + p[2] * a * i / 5; A.line(c, xx, p[1], xx, p[1] + p[3], '#1c2629', 3); } else { var yy = p[1] + p[3] * a * i / 5; A.line(c, p[0], yy, p[0] + p[2], yy, '#1c2629', 3); } }
        }
        c.strokeStyle = '#56676b'; c.lineWidth = 10; c.strokeRect(p[0], p[1], p[2], p[3]);
      });
      /* three cables hanging down the back wall */
      [0, 1, 2].forEach(function (k) {
        var x = 430 + k * 210, cut = self.cut[k] > 0;
        c.strokeStyle = cut ? '#5a2a2a' : ['#b06a3a', '#3a7ab0', '#7aa03a'][k]; c.lineWidth = 7;
        c.beginPath(); c.moveTo(x, 150); c.quadraticCurveTo(x + 20, 210, x, cut ? 210 : 260); c.stroke();
        E.txt(['A', 'B', 'C'][k], x, 140, 16, '#9fb4b8', 'center', 900);
      });
      /* sonar screen */
      var sx = W / 2 - 170, sy = 165, sw = 340, sh = 230;
      c.fillStyle = '#021208'; A.rr(c, sx, sy, sw, sh, 14); c.fill(); c.strokeStyle = '#1f5a3a'; c.lineWidth = 4; c.stroke();
      if (this.cut[0] > 0 || G.out) { A.noise(c, sx, sy + sh, .4, t); }
      else {
        var cx = sx + this.map.me.x * sw, cy = sy + this.map.me.y * sh;
        c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip();
        var sweep = (4.5 - this.blipT) / 4.5;
        if (this.blipT > 0) { c.strokeStyle = 'rgba(80,255,140,' + (1 - sweep) * .6 + ')'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, sweep * sw, 0, Math.PI * 2); c.stroke(); }
        SIDES.forEach(function (s) {
          var nd = self.map.nodes[s];
          for (var i = 0; i < nd.length; i++) { A.ell(c, sx + nd[i].x * sw, sy + nd[i].y * sh, 4, 4, 'rgba(80,255,140,.35)'); if (i) A.line(c, sx + nd[i - 1].x * sw, sy + nd[i - 1].y * sh, sx + nd[i].x * sw, sy + nd[i].y * sh, 'rgba(80,255,140,.18)', 2); }
          E.txt(s === 'L' ? '◀' : s === 'R' ? '▶' : '▲', sx + self.map.hatch[s].x * sw, sy + self.map.hatch[s].y * sh + 16, 12, self.h[s] ? '#ff8a6a' : '#5fe39a', 'center', 900);
        });
        A.ell(c, cx, cy, 6, 6, '#bfffd6');
        if (this.blipT > 0) {
          var al = Math.min(1, this.blipT);
          this.blips.forEach(function (b) {
            if (b.k === 'diver') { c.save(); c.globalAlpha = al; c.shadowColor = '#5f5'; c.shadowBlur = 14; A.ell(c, sx + b.x * sw, sy + b.y * sh, 9, 9, '#7dff9a'); c.restore(); }
            else { var hx = sx + (.25 + b.cable * .25) * sw, hy = sy + sh * (.95 - b.pos * .16); c.save(); c.globalAlpha = al; A.ell(c, hx, hy, 7, 7, '#ffd36a'); c.restore(); E.txt(['A', 'B', 'C'][b.cable], hx + 14, hy, 12, '#ffd36a', 'left', 900); }
          });
        }
        c.restore();
      }
      E.txt(T(['سونار', 'Sonar']), sx + 12, sy + 18, 13, '#5fe39a', 'left', 800);
      /* water */
      var wy = H - (this.water / 100) * H * .55;
      c.save(); c.globalAlpha = .45; c.fillStyle = '#1f5f72';
      c.beginPath(); c.moveTo(0, H); for (var xw = 0; xw <= W; xw += 40) c.lineTo(xw, wy + Math.sin(xw * .02 + t * 2) * 6); c.lineTo(W, H); c.closePath(); c.fill(); c.restore();
      /* gauges */
      c.fillStyle = 'rgba(0,0,0,.5)'; A.rr(c, W - 230, 92, 220, 60, 12); c.fill();
      E.txt(T(['الميه ', 'Water ']) + Math.round(this.water) + '%', W - 120, 112, 18, this.water > 70 ? '#ff7b6b' : '#bfe9f2', 'center', 900);
      E.txt(T(['النول ', 'Loom ']) + this.fixed + ' / ' + this.need, W - 120, 138, 16, this.fixed >= this.need ? '#7bd389' : '#ffd98a', 'center', 800);
      /* panel */
      if (!G.out && !G.overlay) {
        var hc = !this.canHatch();
        E.addBtn({ id: 'hL', x: 20, y: 530, w: 150, h: 70, label: T(['فتحة ◀', 'Hatch ◀']), sub: 'A', on: this.h.L, dis: hc, col: '#2c3a3e', col2: '#121a1c' });
        E.addBtn({ id: 'hT', x: 180, y: 530, w: 150, h: 70, label: T(['فتحة ▲', 'Hatch ▲']), sub: 'W', on: this.h.T, dis: hc, col: '#2c3a3e', col2: '#121a1c' });
        E.addBtn({ id: 'hR', x: 340, y: 530, w: 150, h: 70, label: T(['فتحة ▶', 'Hatch ▶']), sub: 'D', on: this.h.R, dis: hc, col: '#2c3a3e', col2: '#121a1c' });
        E.addBtn({ id: 'ping', x: 20, y: 610, w: 230, h: 80, label: T(['📡 سونار', '📡 Sonar']), sub: this.pingCd > 0 ? Math.ceil(this.pingCd) + 's' : 'S', dis: this.cut[0] > 0 || this.pingCd > 0, prog: this.pingCd > 0 ? 1 - this.pingCd / 3 : null, col: '#1c3a2a', col2: '#0a1a10', edge: '#3f9a6a' });
        E.addBtn({ id: 'pump', hold: true, x: 260, y: 610, w: 230, h: 80, label: T(['💧 الطرمبة', '💧 Pump']), sub: T(['امسك · F', 'Hold · F']), on: this.pumping, dis: this.cut[1] > 0, col: '#1c2e3e', col2: '#0a121a', edge: '#4a8ab0' });
        for (var k2 = 0; k2 < 3; k2++) E.addBtn({ id: 'cut' + k2, x: 830 + k2 * 145, y: 530, w: 135, h: 70, label: T(['✂ ', '✂ ']) + ['A', 'B', 'C'][k2], sub: this.cut[k2] > 0 ? Math.ceil(this.cut[k2]) + 's' : T(CABLE_JOB[k2]), dis: this.cut[k2] > 0, fs: 18, col: '#3a2a1a', col2: '#1a1008' });
        E.addBtn({ id: 'loom', x: 830, y: 610, w: 425, h: 80, label: T(['🧵 صلّح النول', '🧵 Repair the loom']), sub: 'R · ' + this.fixed + '/' + this.need, on: this.fixed >= this.need, col: '#2a2240', col2: '#120e20', edge: '#7a6ab0' });
      }
      A.vignette(c, W, H, .75);
    }
  };
  /* ===== part 4: the ruins — radio dial, jamming, fires and heat ===== */
  E.sys.ruins = {
    name: 'ruins',
    init: function (G) {
      var self = this; this.n = this.opt.n || 1;
      this.dial = 95; this.jam = false; this.foam = 100; this.heat = 0;
      this.fire = {}; this.nextFire = rnd(12, 18);
      var used = [];
      G.chars.forEach(function (ch) { var f; do { f = Math.round(rnd(82, 108)); } while (used.some(function (u) { return Math.abs(u - f) < 6; })); used.push(f); ch.freq = f; ch.jamT = 0; });
      this.rooms = Object.keys(D.ruins).filter(function (k) { return !D.ruins[k].me; });
    },
    usage: function (G) { return this.jam ? .24 : 0; },
    onOut: function () { this.jam = false; S.hold('radio', false); },
    tuned: function (G) { var self = this; return G.chars.filter(function (ch) { return ch.lvl > 0 && Math.abs(ch.freq - self.dial) < 1.6; }); },
    signal: function (G) { var self = this, best = 0; G.chars.forEach(function (ch) { if (ch.lvl <= 0) return; var d = Math.abs(ch.freq - self.dial); best = Math.max(best, Math.max(0, 1 - d / 6) * (.4 + ch.i * .15)); }); return Math.min(1, best); },
    ignite: function (G, room) { if (this.fire[room]) return; this.fire[room] = true; S.play('fire'); },
    press: function (G, id) {
      if (id === 'jam') { this.jam = true; S.hold('radio', true, 900, .03); E.act('jam'); }
      else if (id.indexOf('room:') === 0) {
        var r = id.slice(5);
        if (!this.fire[r]) return;
        if (this.foam < 22) { E.toast(T(['الطفاية فاضية، استنى تتملي', 'The extinguisher is empty, let it refill']), 1.4); S.play('bad'); return; }
        this.foam -= 22; this.fire[r] = false; S.play('foam'); E.act('foam');
      }
    },
    release: function (G, id) { if (id === 'jam') { this.jam = false; S.hold('radio', false); } },
    key: function (G, k, down) {
      if (k === 'j' || k === 'f') { if (down) { G.holds.jam = true; this.press(G, 'jam'); } else { G.holds.jam = false; this.release(G, 'jam'); } return; }
      if (k === 'a' || k === 'q') G.keys.dialL = down;
      if (k === 'd' || k === 'e') G.keys.dialR = down;
    },
    tap: function (G, p) {
      if (G.overlay || G.out) return;
      var bx = 700, bw = 540, by = 470;
      if (p.y > by - 10 && p.y < by + 50 && p.x > bx && p.x < bx + bw) { this.dial = Math.round((80 + (p.x - bx) / bw * 30) * 2) / 2; S.play('click'); }
    },
    update: function (G, dt) {
      var self = this;
      var v = (G.holds.dialL || G.keys.dialL ? -1 : 0) + (G.holds.dialR || G.keys.dialR ? 1 : 0);
      if (v) this.dial = Math.max(80, Math.min(110, this.dial + v * dt * 7));
      this.foam = Math.min(100, this.foam + dt * 2.6);
      /* jamming pushes back whoever is on this frequency */
      G.chars.forEach(function (ch) {
        if (ch.lvl <= 0) return;
        if (self.jam && Math.abs(ch.freq - self.dial) < 1.6) {
          ch.jamT += dt;
          if (ch.jamT >= 1.2) { ch.jamT = 0; E.retreat(ch, Math.max(0, ch.i - 3)); S.play('staticB'); E.toast(T(['الإشارة اتقطعت ورجع لورا', 'The signal broke and it fell back']), 1.4); }
        } else ch.jamT = Math.max(0, ch.jamT - dt);
      });
      /* fires and heat */
      this.nextFire -= dt;
      if (this.nextFire <= 0) { this.nextFire = Math.max(8, rnd(16, 24) - this.n * 1.4); this.ignite(G, this.rooms[ri(0, this.rooms.length - 1)]); hint('fire', 'فيه نار! دوس على الأوضة في الخريطة تطفيها', 'Fire! Tap the room on the map to put it out'); }
      var fires = Object.keys(this.fire).filter(function (k) { return self.fire[k]; }).length;
      this.heat += dt * (fires ? fires * 1.1 : -1.6); this.heat = Math.max(0, this.heat);
      if (this.heat >= 100) { E.attack('rammad', 'heat'); return; }
      this.sigT = (this.sigT || 0) - dt;
      var sg = this.signal(G);
      if (sg > .25 && this.sigT <= 0) { this.sigT = 1.4 - sg; S.play('staticB'); }
    },
    drawOffice: function (G, c) {
      var self = this, t = G.t;
      /* the salvage cart under a broken roof, glowing ash all around */
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120806'); g.addColorStop(1, '#2a120a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var i = 0; i < 40; i++) { var ex = (i * 97 + t * 20 * (i % 3 + 1)) % W, ey = H - ((i * 53 + t * 30) % H); c.fillStyle = 'rgba(255,' + (120 + i % 80) + ',40,' + (.15 + (i % 5) * .05) + ')'; c.fillRect(ex, ey, 3, 3); }
      A.poly(c, [0, 90, 380, 40, 520, 120, 0, 200], '#0a0504'); A.poly(c, [W, 70, 860, 30, 760, 140, W, 220], '#0a0504');
      /* heat glow */
      c.fillStyle = 'rgba(255,80,20,' + this.heat / 260 + ')'; c.fillRect(0, 0, W, H);
      /* map of the ruins */
      var mx = 30, my = 110, mw = 620, mh = 330;
      c.fillStyle = 'rgba(10,6,4,.85)'; A.rr(c, mx - 10, my - 10, mw + 20, mh + 20, 16); c.fill(); c.strokeStyle = '#7a3a1a'; c.lineWidth = 2; c.stroke();
      var tuned = this.tuned(G);
      Object.keys(D.ruins).forEach(function (id) {
        var rm = D.ruins[id], bx = mx + rm.x * mw - 60, by = my + rm.y * mh - 22;
        if (rm.me) { c.fillStyle = 'rgba(255,220,150,.15)'; A.rr(c, bx, by, 120, 44, 10); c.fill(); E.txt(T(rm.n), bx + 60, by + 22, 14, '#ffd98a', 'center', 900); return; }
        var on = self.fire[id];
        if (!G.out && !G.overlay) E.addBtn({ id: 'room:' + id, x: bx, y: by, w: 120, h: 44, label: (on ? '🔥 ' : '') + T(rm.n), fs: 13, col: on ? '#6a1a0a' : '#2a1a12', col2: on ? '#3a0a04' : '#120a06', edge: on ? '#ff7a3a' : '#5a3a2a' });
        tuned.forEach(function (ch) { if (ch.path[ch.i] === id) { c.save(); c.globalAlpha = .6 + Math.sin(t * 8) * .3; A.ell(c, bx + 108, by + 6, 8, 8, '#7dffea'); c.restore(); } });
      });
      /* radio */
      var bx = 700, bw = 540, by = 470;
      c.fillStyle = '#1a120c'; A.rr(c, 680, 110, 580, 440, 18); c.fill(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.stroke();
      E.txt(T(['📻 الراديو', '📻 Radio']), 970, 140, 22, '#ffd98a', 'center', 900);
      E.txt(this.dial.toFixed(1) + ' MHz', 970, 200, 50, '#bfffe0', 'center', 900);
      var sg = this.signal(G);
      for (var b = 0; b < 12; b++) { c.fillStyle = b < sg * 12 ? (b < 6 ? '#5fe39a' : b < 9 ? '#f2c14e' : '#ff6b5b') : 'rgba(255,255,255,.1)'; c.fillRect(760 + b * 36, 250 + (11 - b) * 3, 28, 50 - (11 - b) * 3); }
      E.txt(tuned.length ? T(['إشارة قوية! امسك «شوّش»', 'Strong signal! Hold "Jam"']) : T(['دوّر على الإشارة…', 'Search for a signal…']), 970, 330, 18, tuned.length ? '#ff9a6a' : '#9a8a70', 'center', 800);
      c.fillStyle = '#0a0604'; c.fillRect(bx, by, bw, 40);
      for (var f = 80; f <= 110; f += 2) { var fx = bx + (f - 80) / 30 * bw; A.line(c, fx, by + (f % 10 ? 26 : 14), fx, by + 40, '#7a5a3a', 2); if (f % 10 === 0) E.txt(String(f), fx, by - 10, 12, '#9a8a70', 'center', 700); }
      var nx = bx + (this.dial - 80) / 30 * bw; A.line(c, nx, by - 4, nx, by + 44, '#ff4a2a', 4);
      /* gauges */
      c.fillStyle = 'rgba(0,0,0,.5)'; A.rr(c, W - 230, 92, 220, 60, 12); c.fill();
      E.txt(T(['الحرارة ', 'Heat ']) + Math.round(this.heat) + '%', W - 120, 112, 18, this.heat > 65 ? '#ff7b6b' : '#ffd98a', 'center', 900);
      E.txt(T(['الطفاية ', 'Foam ']) + Math.round(this.foam) + '%', W - 120, 138, 16, '#bfe9f2', 'center', 800);
      if (!G.out && !G.overlay) {
        E.addBtn({ id: 'dialL', hold: true, x: 700, y: 360, w: 120, h: 80, label: '◀', sub: 'A', fs: 30 });
        E.addBtn({ id: 'jam', hold: true, x: 840, y: 360, w: 260, h: 80, label: T(['📡 شوّش', '📡 Jam']), sub: T(['امسك · J', 'Hold · J']), on: this.jam, col: '#4a1a0a', col2: '#200804', edge: '#ff7a3a' });
        E.addBtn({ id: 'dialR', hold: true, x: 1120, y: 360, w: 120, h: 80, label: '▶', sub: 'D', fs: 30 });
      }
      A.vignette(c, W, H, .7);
    }
  };

})();
