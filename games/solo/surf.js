// INDIE 19) DEEP DIVE · الغطّاس — hold to dive, let go to float up. Pearls under the water, rocks and jellyfish in the way, breath runs out down there.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
const SEA = 160;
game({
  id: 'i_surf', title: ['DEEP DIVE', 'الغطّاس'], sky: ['#7dd3fc', '#7dd3fc'],
  help: ['Hold (A / Space / finger) to dive, let go to float up. Grab pearls 🦪, dodge rocks and jellyfish 🪼. Your air 🫧 runs out under water — come up to breathe!', 'دوس كمان (A / Space / صباعك) عشان تغطس، وسيب عشان تطلع. لمّ اللولي 🦪 واتفادى الصخر والقناديل 🪼. النفس 🫧 بيخلص تحت المية — اطلع فوق تتنفس!'],
  btns: [{ k: 'a', label: ['⬇ Dive', '⬇ اغطس'], col: '#0369a1' }],
  init(G) { G.y = SEA; G.vy = 0; G.air = 1; G.o = []; G.n = 1; },
  update(G, dt) {
    const dive = G.key('a') || G.key('tap');
    G.vy += (dive ? 700 : -600) * dt; G.vy *= 0.97; G.y += G.vy * dt;
    if (G.y < SEA) { G.y = SEA; G.vy = Math.max(0, G.vy); G.air = Math.min(1, G.air + dt * 0.8); } else G.air -= dt * (0.08 + (G.y - SEA) / 4000);
    if (G.y > 500) { G.y = 500; G.vy = 0; }
    if (G.air <= 0) return G.over(T('Out of air!', 'النفس خلص!'));
    const sp = 260 + G.t * 5; G.n -= dt;
    if (G.n <= 0) { G.n = Math.max(0.4, 1 - G.t * 0.008); const r = Math.random(); G.o.push({ x: 1000, y: r < 0.4 ? 300 + Math.random() * 200 : 220 + Math.random() * 270, k: r < 0.4 ? '🦪' : r < 0.7 ? '🪼' : '🪨', ph: Math.random() * 6 }); }
    G.o.forEach(o => { o.x -= sp * dt; const yy = o.k === '🪼' ? o.y + Math.sin(G.t * 2 + o.ph) * 40 : o.y;
      if (Math.hypot(o.x - 200, yy - G.y) < 34) { o.gone = true; if (o.k === '🦪') { G.score += 2; beep(1100, 0.05); G.burst(o.x, yy, '#f5f5f4', 10); } else { G.burst(200, G.y, '#fff', 20); G.over(o.k === '🪼' ? T('Stung by a jellyfish!', 'القنديل لسعك!') : T('Hit a rock!', 'خبطت في صخرة!')); } } });
    G.o = G.o.filter(o => !o.gone && o.x > -60); G.score += dt * 0.3;
  },
  draw(G, cx) {
    const g = cx.createLinearGradient(0, SEA, 0, 540); g.addColorStop(0, '#0284c7'); g.addColorStop(1, '#082f49'); cx.fillStyle = g; cx.fillRect(0, SEA, 960, 380);
    for (let k = 0; k < 16; k++) blob(cx, (k * 70 - G.t * 60 % 70 + 70) % 1000, SEA + Math.sin(G.t * 3 + k) * 4, 38, 10, '#38bdf8', 0);
    G.o.forEach(o => text(cx, o.k, o.x, (o.k === '🪼' ? o.y + Math.sin(G.t * 2 + o.ph) * 40 : o.y) + 12, 36));
    text(cx, '🤿', 200, G.y + 12, 40);
    rr(cx, 40, 30, 200, 14, 7, 'rgba(255,255,255,.4)', 0); rr(cx, 40, 30, 200 * Math.max(0, G.air), 14, 7, G.air < 0.3 ? '#ef4444' : '#e0f2fe', 0); text(cx, '🫧', 26, 44, 22);
  }
});
