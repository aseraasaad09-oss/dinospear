// INDIE 13) ORBIT · المدار — your ship circles the planet. Tap to jump between the inner and outer orbit and dodge the rocks.
import { game, T, beep, blob, text } from '../arcade/arcade.js';
const CX = 480, CY = 280, R = [110, 200];
game({
  id: 'i_orbit', title: ['ORBIT', 'المدار'], sky: ['#020617', '#1e1b4b'],
  help: ['Your ship 🛸 flies around the planet on its own. Tap / Space = switch between the inner and outer orbit. Dodge the rocks ☄️, grab the stars ⭐.', 'السفينة 🛸 بتلف حوالين الكوكب لوحدها. المس / Space = بدّل بين المدار الجوّاني والبرّاني. اتفادى الصخور ☄️ ولمّ النجوم ⭐.'],
  btns: [{ k: 'a', label: ['Switch', 'بدّل'], col: '#8b5cf6' }],
  init(G) { G.a = 0; G.r = 1; G.rr = R[1]; G.o = []; G.n = 1; },
  update(G, dt) {
    if (G.hit('a') || G.hit('tap')) { G.r ^= 1; beep(G.r ? 500 : 750, 0.05, 'triangle'); }
    G.rr += (R[G.r] - G.rr) * Math.min(1, dt * 12);
    G.a += dt * (1.6 + G.t * 0.015);
    G.n -= dt; if (G.n <= 0) { G.n = Math.max(0.35, 1 - G.t * 0.01); G.o.push({ a: G.a + 2.2 + Math.random() * 1.6, r: Math.random() < 0.5 ? 0 : 1, star: Math.random() < 0.3, t: 0 }); }
    const x = CX + Math.cos(G.a) * G.rr, y = CY + Math.sin(G.a) * G.rr * 0.7;
    G.o.forEach(o => { o.t += dt; const ox = CX + Math.cos(o.a) * R[o.r], oy = CY + Math.sin(o.a) * R[o.r] * 0.7;
      if (Math.hypot(ox - x, oy - y) < 30) { o.gone = true; if (o.star) { G.score += 3; beep(1200, 0.05); G.burst(ox, oy, '#fde047', 10); } else { G.burst(x, y, '#f97316', 24); G.over(T('Hit a rock!', 'خبطت في صخرة!')); } } });
    G.o = G.o.filter(o => !o.gone && o.t < 6);
    G.score += dt * 0.5;
  },
  draw(G, cx) {
    for (let k = 0; k < 50; k++) blob(cx, (k * 211) % 960, (k * 97) % 540, 1.3, 1.3, '#fff', 0);
    R.forEach(r => { cx.beginPath(); cx.ellipse(CX, CY, r, r * 0.7, 0, 0, 6.283); cx.strokeStyle = 'rgba(255,255,255,.18)'; cx.lineWidth = 2; cx.stroke(); });
    blob(cx, CX, CY, 60, 60, '#0ea5e9', 4); blob(cx, CX - 18, CY - 14, 18, 12, '#22c55e', 0);
    G.o.forEach(o => text(cx, o.star ? '⭐' : '☄️', CX + Math.cos(o.a) * R[o.r], CY + Math.sin(o.a) * R[o.r] * 0.7 + 10, 30));
    text(cx, '🛸', CX + Math.cos(G.a) * G.rr, CY + Math.sin(G.a) * G.rr * 0.7 + 10, 34);
  }
});
