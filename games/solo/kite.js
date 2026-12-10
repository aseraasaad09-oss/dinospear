// INDIE 25) ROOFTOP KITE · طيارة الورق — fly your kite over the rooftops, cut the other kites' strings, keep yours away from theirs.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_kite', title: ['ROOFTOP KITE', 'طيارة الورق'], sky: ['#38bdf8', '#bae6fd'],
  help: ['Your kite 🪁 follows your finger / arrows, the string goes to you on the roof. Touch another kite with YOUR KITE to cut it (+1). If THEIR kite touches YOUR STRING, you are cut. Grab the wind 🌬️ for speed.', 'طيارتك 🪁 بتمشي ورا صباعك / الأسهم، والخيط نازل لحد عندك على السطح. المس طيارة تانية بـطيارتك عشان تقطعها (+1). لو طيارتهم لمست خيطك، بتتقطع انت. لمّ الهوا 🌬️ عشان تسرع.'],
  init(G) { G.k = { x: 480, y: 160 }; G.o = []; G.n = 1.5; G.w = []; G.boost = 0; },
  update(G, dt) {
    const k = G.k, sp = 280 * (G.boost > 0 ? 1.6 : 1); G.boost = Math.max(0, G.boost - dt);
    let vx = 0, vy = 0; if (G.key('left')) vx--; if (G.key('right')) vx++; if (G.key('up')) vy--; if (G.key('down')) vy++;
    if (vx || vy) { const n = Math.hypot(vx, vy); k.x += vx / n * sp * dt; k.y += vy / n * sp * dt; }
    if (G.key('tap')) { const dx = G.mouse.x - k.x, dy = G.mouse.y - k.y, d = Math.hypot(dx, dy); if (d > 6) { k.x += dx / d * Math.min(d, sp * dt); k.y += dy / d * Math.min(d, sp * dt); } }
    k.x = Math.max(30, Math.min(930, k.x)); k.y = Math.max(30, Math.min(380, k.y));
    G.n -= dt; if (G.n <= 0) { G.n = Math.max(0.9, 2.6 - G.t * 0.02); const l = Math.random() < 0.5; G.o.push({ x: l ? -40 : 1000, y: 40 + Math.random() * 300, vx: (l ? 1 : -1) * (80 + G.t * 1.5), ph: Math.random() * 6, c: ['#ef4444', '#a855f7', '#f97316', '#14b8a6'][Math.floor(Math.random() * 4)] }); }
    if (Math.random() < dt * 0.25) G.w.push({ x: 60 + Math.random() * 840, y: 40 + Math.random() * 300, t: 6 });
    G.w = G.w.filter(w => { w.t -= dt; if (Math.hypot(w.x - k.x, w.y - k.y) < 36) { G.boost = 4; beep(800, 0.1, 'sine'); return false; } return w.t > 0; });
    G.o.forEach(o => { o.x += o.vx * dt; o.y += Math.sin(G.t * 2 + o.ph) * 40 * dt;
      if (Math.hypot(o.x - k.x, o.y - k.y) < 34) { o.cut = true; G.score++; beep(1000, 0.08, 'square'); G.burst(o.x, o.y, o.c, 16); return; }
      // their kite vs your string: distance from point to the segment kite → you (480, 470)
      const ax = k.x, ay = k.y, bx = 480, by = 470, t = Math.max(0, Math.min(1, ((o.x - ax) * (bx - ax) + (o.y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))), d = Math.hypot(o.x - (ax + (bx - ax) * t), o.y - (ay + (by - ay) * t));
      if (t > 0.15 && d < 14) { G.burst(o.x, o.y, '#fff', 20); G.over(T('Your string was cut!', 'خيطك اتقطع!')); } });
    G.o = G.o.filter(o => !o.cut && o.x > -80 && o.x < 1040);
  },
  draw(G, cx) {
    for (let i = 0; i < 8; i++) rr(cx, i * 125 - 10, 420 - (i * 37 % 60), 120, 200, 4, i % 2 ? '#d6d3d1' : '#e7e5e4', 2);
    G.w.forEach(w => text(cx, '🌬️', w.x, w.y + 10, 30));
    G.o.forEach(o => { cx.beginPath(); cx.moveTo(o.x, o.y); cx.lineTo(o.vx > 0 ? -100 : 1060, 520); cx.strokeStyle = 'rgba(0,0,0,.25)'; cx.lineWidth = 1; cx.stroke(); kite(cx, o.x, o.y, o.c, G.t + o.ph); });
    cx.beginPath(); cx.moveTo(G.k.x, G.k.y); cx.quadraticCurveTo((G.k.x + 480) / 2 + 40, (G.k.y + 470) / 2 + 40, 480, 470); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke();
    kite(cx, G.k.x, G.k.y, G.boost > 0 ? '#fde047' : '#22c55e', G.t);
    text(cx, '🧍', 480, 494, 40);
  }
});
function kite(cx, x, y, c, t) { cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * 3) * 0.15); cx.beginPath(); cx.moveTo(0, -26); cx.lineTo(20, 0); cx.lineTo(0, 30); cx.lineTo(-20, 0); cx.closePath(); cx.fillStyle = c; cx.fill(); cx.strokeStyle = '#0b0b12'; cx.lineWidth = 2.5; cx.stroke(); cx.beginPath(); cx.moveTo(0, 30); for (let i = 1; i < 5; i++) cx.lineTo(Math.sin(t * 5 + i) * 8, 30 + i * 10); cx.stroke(); cx.restore(); }
