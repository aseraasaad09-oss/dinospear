// INDIE 12) FLOOR IS LAVA · الأرض نار — the stones sink into the lava; hop to the next one before yours is gone. Higher = faster.
import { game, T, beep, blob, rr, text, dino } from '../arcade/arcade.js';
game({
  id: 'i_lava', title: ['FLOOR IS LAVA', 'الأرض نار'], sky: ['#450a0a', '#7c2d12'], pads: 'lr',
  help: ['Stones float on the lava and sink slowly. Move ◀ ▶ and jump (A / Space / tap) from stone to stone. Touch the lava = out.', 'حجارة عايمة على النار وبتغرق بالراحة. اتحرّك ◀ ▶ ونط (A / Space / المس) من حجر لحجر. لو لمست النار = خسرت.'],
  btns: [{ k: 'a', label: ['Jump', 'نط'], col: '#f59e0b' }],
  init(G) { G.s = []; for (let i = 0; i < 6; i++) G.s.push({ x: 80 + i * 170, w: 110, y: 400, sink: 0 }); G.p = { x: 135, y: 340, vx: 0, vy: 0, on: G.s[0] }; G.n = 0; },
  update(G, dt) {
    const p = G.p, sp = 1 + G.t * 0.02;
    if (G.key('left')) p.x -= 260 * dt; if (G.key('right')) p.x += 260 * dt;
    if ((G.hit('a') || G.hit('tap')) && p.on) { p.vy = -720; p.on = null; beep(560, 0.05); }
    if (!p.on) { p.vy += 1900 * dt; p.y += p.vy * dt; if (p.vy > 0) { const s = G.s.find(s => p.x > s.x - s.w / 2 && p.x < s.x + s.w / 2 && p.y >= s.y - 60 && p.y <= s.y - 40 + p.vy * dt + 4 && s.sink < 1); if (s) { p.on = s; G.score++; beep(330, 0.04, 'triangle'); } } }
    else { p.y = p.on.y - 60 + p.on.sink * 60; if (p.x < p.on.x - p.on.w / 2 - 10 || p.x > p.on.x + p.on.w / 2 + 10) p.on = null; }
    p.x = Math.max(20, Math.min(940, p.x));
    G.s.forEach(s => { if (s === p.on || s.sink > 0) s.sink += dt * 0.32 * sp; });
    if (p.on && p.on.sink >= 1) return G.over(T('Your stone sank!', 'الحجر غرق بيك!'));
    G.s = G.s.filter(s => s.sink < 1.4); if (p.on && G.s.indexOf(p.on) < 0) p.on = null;
    G.n -= dt; if (G.n <= 0 || G.s.length < 4) { G.n = 0.9 / sp; const xs = G.s.map(s => s.x); let x, k = 0; do { x = 70 + Math.random() * 820; k++; } while (xs.some(v => Math.abs(v - x) < 130) && k < 20); if (G.s.length < 7) G.s.push({ x, w: 90 + Math.random() * 50, y: 400, sink: 0 }); }
    if (p.y > 440) G.over(T('Into the lava!', 'وقعت في النار!'));
  },
  draw(G, cx) {
    for (let k = 0; k < 20; k++) blob(cx, (k * 53) % 960, 450 + Math.sin(G.t * 2 + k) * 6, 40, 14, k % 2 ? '#f97316' : '#dc2626', 0);
    rr(cx, 0, 460, 960, 80, 0, '#ea580c', 0);
    G.s.forEach(s => { const y = s.y + s.sink * 60; cx.globalAlpha = Math.max(0.2, 1 - s.sink * 0.6); rr(cx, s.x - s.w / 2, y - 20, s.w, 30, 12, '#57534e', 4); cx.globalAlpha = 1; });
    dino(cx, G.p.x, G.p.y + 40, 0.7, '#22c55e', 1, G.t, G.p.on ? 'stand' : 'run');
  }
});
