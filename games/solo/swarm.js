// INDIE 14) BEE SWARM · سرب النحل — lead your swarm to the flowers; every flower adds a bee. Birds eat the bees they touch.
import { game, T, beep, blob, text } from '../arcade/arcade.js';
game({
  id: 'i_swarm', title: ['BEE SWARM', 'سرب النحل'], sky: ['#65a30d', '#3f6212'],
  help: ['Your bees 🐝 follow your finger / the arrows. Fly over flowers 🌸 to get more bees. Birds 🐦 eat any bee they touch. No bees left = game over.', 'النحل 🐝 بتاعك بيمشي ورا صباعك / الأسهم. عدّي على الورد 🌸 عشان النحل يزيد. العصافير 🐦 بتاكل أي نحلة تلمسها. لو النحل خلص = خسرت.'],
  init(G) { G.c = { x: 480, y: 270 }; G.b = Array.from({ length: 6 }, () => ({ x: 480 + Math.random() * 40, y: 270 + Math.random() * 40, vx: 0, vy: 0 })); G.f = []; G.k = []; G.nf = 0; G.nk = 3; },
  update(G, dt) {
    const c = G.c; let vx = 0, vy = 0;
    if (G.key('left')) vx--; if (G.key('right')) vx++; if (G.key('up')) vy--; if (G.key('down')) vy++;
    if (vx || vy) { const n = Math.hypot(vx, vy); c.x += vx / n * 260 * dt; c.y += vy / n * 260 * dt; }
    if (G.key('tap')) { c.x += (G.mouse.x - c.x) * Math.min(1, dt * 6); c.y += (G.mouse.y - c.y) * Math.min(1, dt * 6); }
    c.x = Math.max(20, Math.min(940, c.x)); c.y = Math.max(20, Math.min(520, c.y));
    G.b.forEach((b, i) => { const a = G.t * 3 + i * 1.7, tx = c.x + Math.cos(a) * (20 + i % 5 * 8), ty = c.y + Math.sin(a) * (20 + i % 5 * 8); b.vx += (tx - b.x) * 8 * dt; b.vy += (ty - b.y) * 8 * dt; b.vx *= 0.9; b.vy *= 0.9; b.x += b.vx; b.y += b.vy; });
    G.nf -= dt; if (G.nf <= 0) { G.nf = 1.4; G.f.push({ x: 40 + Math.random() * 880, y: 40 + Math.random() * 460 }); }
    G.f = G.f.filter(f => { if (Math.hypot(f.x - c.x, f.y - c.y) < 40) { G.score++; beep(900, 0.04, 'sine'); for (let j = 0; j < 2; j++) G.b.push({ x: f.x, y: f.y, vx: 0, vy: 0 }); G.burst(f.x, f.y, '#f9a8d4', 10); return false; } return G.f.length < 8; });
    G.nk -= dt; if (G.nk <= 0) { G.nk = Math.max(1.3, 3.5 - G.t * 0.03); const l = Math.random() < 0.5; G.k.push({ x: l ? -40 : 1000, y: 60 + Math.random() * 420, vx: (l ? 1 : -1) * (160 + G.t * 2) }); }
    G.k.forEach(k => { k.x += k.vx * dt; G.b = G.b.filter(b => { if (Math.hypot(b.x - k.x, b.y - k.y) < 26) { beep(200, 0.06, 'square', 0.03); G.burst(b.x, b.y, '#fde047', 4); return false; } return true; }); });
    G.k = G.k.filter(k => k.x > -80 && k.x < 1040);
    if (G.b.length > 60) G.b.length = 60;
    if (!G.b.length) G.over(T('The birds ate your swarm!', 'العصافير كلت السرب!'));
  },
  draw(G, cx) {
    G.f.forEach(f => text(cx, '🌸', f.x, f.y + 10, 30));
    G.b.forEach(b => text(cx, '🐝', b.x, b.y + 7, 20));
    G.k.forEach(k => { cx.save(); cx.translate(k.x, k.y); if (k.vx > 0) cx.scale(-1, 1); text(cx, '🐦', 0, 12, 40); cx.restore(); });
    text(cx, '🐝 ' + G.b.length, 30, 50, 26, '#fff', 'left');
  }
});
