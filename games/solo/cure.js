// INDIE 6) FIGHT THE PLAGUE · مواجهة الطاعون — a plague doctor with a cure sprayer protects the village from falling germs and plague rats. A giant germ boss every 25 s.
import { game, T, beep, blob, rr, tri, text } from '../arcade/arcade.js';
const GY = 470;
game({
  id: 'i_cure', title: ['FIGHT THE PLAGUE', 'مواجهة الطاعون'], sky: ['#0f172a', '#134e4a'], pads: 'lr',
  help: ['Germs 🦠 and plague rats 🐀 fall on the village. Move ◀ ▶ (or drag) and spray the cure 💉 (Space / tap). Every germ that lands makes a villager sick. A giant germ boss comes every 25 seconds. Lose all 5 villagers = game over.', 'جراثيم 🦠 وفيران الطاعون 🐀 بتنزل على القرية. اتحرّك ◀ ▶ (أو اسحب) ورش الدوا 💉 (Space / المس). كل جرثومة توصل الأرض بتعيّي واحد من أهل القرية. بوس جرثومة عملاق بيجي كل 25 ثانية. لو الخمسة عيوا = خسرت.'],
  btns: [{ k: 'a', label: ['💉 Spray', '💉 رش'], col: '#14b8a6' }],
  init(G) { G.x = 480; G.sh = []; G.e = []; G.ne = 1; G.cd = 0; G.v = 5; G.boss = null; G.nb = 25; },
  update(G, dt) {
    if (G.key('left')) G.x -= 520 * dt; if (G.key('right')) G.x += 520 * dt;
    if (G.key('tap')) G.x += (G.mouse.x - G.x) * Math.min(1, dt * 10);
    G.x = Math.max(40, Math.min(920, G.x)); G.cd -= dt;
    if ((G.key('a') || G.key('tap')) && G.cd <= 0) { G.cd = 0.16; G.sh.push({ x: G.x, y: GY - 70 }); beep(900, 0.02, 'triangle', 0.02); }
    G.sh.forEach(s => (s.y -= 700 * dt)); G.sh = G.sh.filter(s => s.y > -20 && !s.hit);
    G.ne -= dt; if (G.ne <= 0) { G.ne = Math.max(0.35, 1.1 - G.t * 0.012); const rat = Math.random() < 0.25; G.e.push({ x: 60 + Math.random() * 840, y: -20, vy: (rat ? 130 : 90) + G.t * 1.5, r: rat ? 26 : 20, rat, hp: rat ? 2 : 1 }); }
    G.nb -= dt; if (G.nb <= 0 && !G.boss) { G.boss = { x: 480, y: -80, hp: 30, max: 30, t: 0 }; beep(80, 0.6, 'sawtooth'); }
    if (G.boss) { const b = G.boss; b.t += dt; b.y = Math.min(150, b.y + 60 * dt); b.x = 480 + Math.sin(b.t * 0.9) * 330;
      if (Math.random() < dt * 1.4) G.e.push({ x: b.x, y: b.y + 60, vy: 160, r: 16, hp: 1 }); }
    G.e.forEach(e => { e.y += e.vy * dt; if (e.y > GY - 20) { e.gone = true; G.v--; G.shake = 0.3; beep(130, 0.2, 'sawtooth'); if (G.v <= 0) G.over(T('The whole village got sick.', 'القرية كلها عيت.')); } });
    G.sh.forEach(s => {
      G.e.forEach(e => { if (!e.gone && !s.hit && Math.hypot(s.x - e.x, s.y - e.y) < e.r + 8) { s.hit = true; if (--e.hp <= 0) { e.gone = true; G.score += e.rat ? 2 : 1; G.burst(e.x, e.y, '#5eead4', 8); beep(600, 0.03, 'square', 0.03); } } });
      const b = G.boss; if (b && !s.hit && Math.hypot(s.x - b.x, s.y - b.y) < 70) { s.hit = true; b.hp--; G.burst(s.x, s.y, '#fff', 3); if (b.hp <= 0) { G.score += 20; G.burst(b.x, b.y, '#84cc16', 40); beep(1000, 0.4, 'triangle'); G.boss = null; G.nb = 25; if (G.v < 5) G.v++; } }
    });
    G.e = G.e.filter(e => !e.gone);
  },
  draw(G, cx) {
    rr(cx, 0, GY, 960, 80, 0, '#3f6212', 0);
    for (let i = 0; i < 5; i++) { const x = 120 + i * 180, sick = i >= G.v; rr(cx, x - 40, GY - 50, 80, 50, 6, '#a16207', 3); tri(cx, [x - 48, GY - 48], [x, GY - 86], [x + 48, GY - 48], '#7c2d12', 3); text(cx, sick ? '🤒' : '🙂', x, GY + 40, 30); }
    G.e.forEach(e => { if (e.rat) text(cx, '🐀', e.x, e.y + 10, 40); else { blob(cx, e.x, e.y, e.r, e.r, '#65a30d', 3); text(cx, '🦠', e.x, e.y + 7, 22); } });
    const b = G.boss; if (b) { blob(cx, b.x, b.y, 74, 64, '#4d7c0f', 5); text(cx, '👿', b.x, b.y + 12, 54); rr(cx, b.x - 70, b.y - 90, 140, 10, 5, '#27272a', 0); rr(cx, b.x - 70, b.y - 90, 140 * b.hp / b.max, 10, 5, '#f43f5e', 0); }
    G.sh.forEach(s => blob(cx, s.x, s.y, 6, 10, '#5eead4', 0));
    blob(cx, G.x, GY - 34, 26, 34, '#1f2937', 3); tri(cx, [G.x - 6, GY - 64], [G.x + 6, GY - 64], [G.x, GY - 40], '#e5e7eb', 2); blob(cx, G.x, GY - 70, 18, 16, '#111827', 3); text(cx, '💉', G.x + 26, GY - 50, 24);
  }
});
