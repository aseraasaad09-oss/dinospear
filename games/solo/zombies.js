// INDIE 18) LAST WALL · آخر سور — zombies walk at your wall. Tap them to stop them (two taps for the big ones). The wall has 10 bricks.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_zombies', title: ['LAST WALL', 'آخر سور'], sky: ['#1e293b', '#334155'],
  help: ['Zombies 🧟 walk at your wall from the right. Tap a zombie to knock it down — the big ones 🧟‍♂️ need 3 taps. A zombie that reaches the wall breaks a brick. 10 bricks gone = game over. A 💣 tap clears the screen.', 'زومبي 🧟 ماشيين على السور من اليمين. المس الزومبي عشان توقعه — الكبار 🧟‍♂️ محتاجين 3 لمسات. أي زومبي يوصل السور بيكسر طوبة. لو الـ10 طوبات اتكسروا = خسرت. لو لمست 💣 بتنضّف الشاشة.'],
  init(G) { G.z = []; G.n = 0.5; G.wall = 10; G.bomb = null; G.nb = 20; },
  update(G, dt) {
    G.n -= dt; if (G.n <= 0) { G.n = Math.max(0.3, 1.2 - G.t * 0.012); const big = G.t > 10 && Math.random() < 0.2; G.z.push({ x: 1000, y: 120 + Math.random() * 380, hp: big ? 3 : 1, big, v: (big ? 40 : 60) + G.t * 1.1, f: 0 }); }
    G.nb -= dt; if (G.nb <= 0 && !G.bomb) { G.nb = 20; G.bomb = { x: 400 + Math.random() * 450, y: 140 + Math.random() * 340, t: 5 }; }
    if (G.bomb) { G.bomb.t -= dt; if (G.bomb.t <= 0) G.bomb = null; }
    if (G.hit('tap')) {
      if (G.bomb && Math.hypot(G.mouse.x - G.bomb.x, G.mouse.y - G.bomb.y) < 40) { G.z.forEach(z => G.burst(z.x, z.y, '#f97316', 8)); G.score += G.z.length; G.z = []; G.bomb = null; G.shake = 0.5; beep(90, 0.5, 'sawtooth'); }
      else { const z = G.z.filter(z => Math.hypot(G.mouse.x - z.x, G.mouse.y - z.y) < (z.big ? 50 : 38)).sort((a, b) => a.x - b.x)[0];
        if (z) { z.hp--; z.f = 0.12; z.x += 18; beep(500, 0.03, 'square', 0.03); if (z.hp <= 0) { z.dead = true; G.score += z.big ? 3 : 1; G.burst(z.x, z.y, '#84cc16', 12); } } }
    }
    G.z.forEach(z => { z.f = Math.max(0, z.f - dt); z.x -= z.v * dt; if (z.x < 150) { z.dead = true; G.wall--; G.shake = 0.3; beep(140, 0.2, 'sawtooth'); if (G.wall <= 0) G.over(T('They broke the wall!', 'كسروا السور!')); } });
    G.z = G.z.filter(z => !z.dead);
  },
  draw(G, cx) {
    rr(cx, 0, 470, 960, 70, 0, '#3f3f46', 0);
    for (let i = 0; i < 10; i++) rr(cx, 100, 90 + i * 38, 50, 34, 4, i < G.wall ? '#a8a29e' : 'rgba(168,162,158,.15)', i < G.wall ? 3 : 0);
    text(cx, '🏠', 50, 300, 50);
    G.z.forEach(z => { cx.globalAlpha = z.f > 0 ? 0.5 : 1; text(cx, z.big ? '🧟‍♂️' : '🧟', z.x, z.y + 14, z.big ? 64 : 44); cx.globalAlpha = 1; if (z.big) rr(cx, z.x - 24, z.y - 44, 48 * z.hp / 3, 6, 3, '#ef4444', 0); });
    if (G.bomb) { blob(cx, G.bomb.x, G.bomb.y, 34, 34, 'rgba(249,115,22,' + (0.3 + Math.sin(G.t * 10) * 0.2) + ')', 0); text(cx, '💣', G.bomb.x, G.bomb.y + 12, 38); }
  }
});
