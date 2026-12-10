// INDIE 10) LAST LANTERN · آخر فانوس — a dark field. Your lantern burns out; grab fireflies to keep the light. Shadows hunt you in the dark.
import { game, T, beep, blob, text } from '../arcade/arcade.js';
game({
  id: 'i_lantern', title: ['LAST LANTERN', 'آخر فانوس'], sky: ['#020617', '#020617'],
  help: ['It is dark. Your lantern 🏮 burns down — collect fireflies ✨ to keep it alight. Shadows 👤 creep toward you but run from bright light. Move: arrows / WASD or hold your finger. When the light dies, the shadows win.', 'الدنيا ضلمة. الفانوس 🏮 بتاعك بيخلص — لمّ اليراعات ✨ عشان يفضل منوّر. الضلال 👤 بتقرّب منك بس بتهرب من النور القوي. الحركة: الأسهم / WASD أو سيب صباعك. لو النور طفى، الضلال تكسب.'],
  init(G) { G.p = { x: 480, y: 270 }; G.l = 1; G.f = []; G.s = []; G.nf = 0; G.ns = 2; },
  update(G, dt) {
    const p = G.p; let vx = 0, vy = 0;
    if (G.key('left')) vx--; if (G.key('right')) vx++; if (G.key('up')) vy--; if (G.key('down')) vy++;
    if (G.key('tap')) { const dx = G.mouse.x - p.x, dy = G.mouse.y - p.y, d = Math.hypot(dx, dy); if (d > 8) { vx = dx / d; vy = dy / d; } }
    const n = Math.hypot(vx, vy) || 1; p.x = Math.max(20, Math.min(940, p.x + vx / n * 220 * dt)); p.y = Math.max(20, Math.min(520, p.y + vy / n * 220 * dt));
    G.l -= dt * (0.07 + G.t * 0.0008); if (G.l <= 0) return G.over(T('The lantern went out…', 'الفانوس طفى…'));
    G.nf -= dt; if (G.nf <= 0) { G.nf = 1.1; G.f.push({ x: 40 + Math.random() * 880, y: 40 + Math.random() * 460, t: Math.random() * 6 }); }
    G.f = G.f.filter(f => { f.t += dt; if (Math.hypot(f.x - p.x, f.y - p.y) < 30) { G.l = Math.min(1, G.l + 0.18); G.score++; beep(1100, 0.04, 'sine'); G.burst(f.x, f.y, '#fde68a', 8); return false; } return G.f.length < 14; });
    G.ns -= dt; if (G.ns <= 0) { G.ns = Math.max(1.2, 4 - G.t * 0.04); const a = Math.random() * 6.28; G.s.push({ x: 480 + Math.cos(a) * 560, y: 270 + Math.sin(a) * 400 }); }
    const R = 60 + G.l * 160;
    G.s.forEach(s => { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1, flee = d < R * 0.8 ? -1.3 : 1, v = 70 + G.t * 1.2;
      s.x += dx / d * v * flee * dt; s.y += dy / d * v * flee * dt; if (d < 24) G.over(T('A shadow got you!', 'ضل مسكك!')); });
    G.s = G.s.filter(s => Math.hypot(s.x - 480, s.y - 270) < 900);
  },
  draw(G, cx) {
    const p = G.p, R = 60 + G.l * 160;
    G.f.forEach(f => blob(cx, f.x, f.y, 4, 4, 'rgba(253,230,138,' + (0.5 + Math.sin(f.t * 6) * 0.5) + ')', 0));
    const g = cx.createRadialGradient(p.x, p.y, 10, p.x, p.y, R); g.addColorStop(0, 'rgba(253,186,116,.45)'); g.addColorStop(1, 'rgba(253,186,116,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, R, 0, 6.283); cx.fill();
    G.s.forEach(s => { const d = Math.hypot(s.x - p.x, s.y - p.y); cx.globalAlpha = d < R ? 1 : 0.35; text(cx, '👤', s.x, s.y + 10, 34); cx.globalAlpha = 1; });
    text(cx, '🏮', p.x, p.y + 10, 34);
    blob(cx, 480, 520, 200 * G.l + 2, 6, '#f97316', 0);
  }
});
