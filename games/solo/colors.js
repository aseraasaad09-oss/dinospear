// INDIE 1) COLOR SHIFT · ألوان الهروب — your ball must be the colour of every gate it passes. Tap to change colour.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
const md = (a, m) => ((a % m) + m) % m;
const C = [['#ef4444', '●'], ['#3b82f6', '▲'], ['#22c55e', '■'], ['#facc15', '◆']];   // shapes too, for colour-blind players
game({
  id: 'i_colors', title: ['COLOR SHIFT', 'ألوان الهروب'], sky: ['#1e1b4b', '#0f172a'],
  help: ['Gates fly at your ball. Your ball must be the SAME colour (and shape) as the gate when it passes. Tap / Space = next colour. Grab ⭐ for +3.', 'بوابات جاية على الكورة. لازم تكون بنفس لون البوابة (ونفس الشكل) وهي معدّية. دوس / Space = اللون اللي بعده. لمّ ⭐ = +3.'],
  btns: [{ k: 'a', label: ['Colour', 'لون'], col: '#8b5cf6' }],
  init(G) { G.c = 0; G.g = []; G.next = 1.2; G.pulse = 0; },
  update(G, dt) {
    if (G.hit('a') || G.hit('tap')) { G.c = (G.c + 1) % 4; G.pulse = 0.2; beep(440 + G.c * 110, 0.05, 'triangle'); }
    G.pulse = Math.max(0, G.pulse - dt);
    const sp = 280 + G.t * 7; G.next -= dt;
    if (G.next <= 0) { G.next = Math.max(0.55, 1.5 - G.t * 0.02); G.g.push({ x: 1020, c: Math.floor(Math.random() * 4), star: Math.random() < 0.25 }); }
    G.g.forEach(g => {
      g.x -= sp * dt;
      if (!g.done && g.x < 200) { g.done = true;
        if (g.c !== G.c) { G.burst(200, 300, C[G.c][0], 24); G.over(T('Wrong colour!', 'اللون غلط!')); return; }
        G.score += g.star ? 3 : 1; beep(660, 0.05, 'square'); G.burst(200, 300, C[g.c][0], 10); }
    });
    G.g = G.g.filter(g => g.x > -60);
  },
  draw(G, cx) {
    for (let k = 0; k < 30; k++) blob(cx, md(k * 173 - G.t * 40 * (1 + k % 3), 1000), (k * 61) % 540, 1.5, 1.5, 'rgba(255,255,255,.5)', 0);
    rr(cx, 0, 380, 960, 8, 4, 'rgba(255,255,255,.08)', 0);
    G.g.forEach(g => { const [col, sh] = C[g.c]; rr(cx, g.x - 18, 120, 36, 360, 14, col, 4); text(cx, sh, g.x, 110, 30, col); if (g.star && !g.done) text(cx, '⭐', g.x, 300, 34); });
    const [col, sh] = C[G.c], r = 34 + G.pulse * 40;
    blob(cx, 200, 300, r, r, col, 5); text(cx, sh, 200, 312, 30, '#0b0b12');
    for (let i = 0; i < 4; i++) blob(cx, 120 + i * 50, 470, i === G.c ? 16 : 10, i === G.c ? 16 : 10, C[i][0], i === G.c ? 3 : 0);
  }
});
