// INDIE 11) MAGNET · المغناطيس — switch your magnet: ➕ pulls the coins, ➖ pushes the bombs away. The two come mixed.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_magnet', title: ['MAGNET', 'المغناطيس'], sky: ['#3b0764', '#111827'], pads: 'lr',
  help: ['Things fall toward you. Hold A / tap = ➕ PULL (coins 🪙 come to you). Let go = ➖ PUSH (bombs 💣 fly away). Pull a bomb = boom. Move ◀ ▶.', 'حاجات نازلة عليك. دوس A / المس = ➕ شد (العملات 🪙 تيجي لك). سيب = ➖ زق (القنابل 💣 تطير بعيد). لو شدّيت قنبلة = بوم. اتحرّك ◀ ▶.'],
  btns: [{ k: 'a', label: ['➕ Pull', '➕ شد'], col: '#ef4444' }],
  init(G) { G.x = 480; G.o = []; G.n = 0.6; G.hp = 3; },
  update(G, dt) {
    if (G.key('left')) G.x -= 480 * dt; if (G.key('right')) G.x += 480 * dt; G.x = Math.max(40, Math.min(920, G.x));
    const pull = G.key('a') || G.key('tap');
    G.n -= dt; if (G.n <= 0) { G.n = Math.max(0.3, 0.8 - G.t * 0.008); G.o.push({ x: 40 + Math.random() * 880, y: -20, vx: 0, vy: 120 + G.t * 2, b: Math.random() < 0.4 }); }
    G.o.forEach(o => { const dx = G.x - o.x, dy = 470 - o.y, d = Math.hypot(dx, dy) || 1, f = 90000 / Math.max(d * d, 2500) * (pull ? 1 : -1);
      if (d < 320) { o.vx += dx / d * f * 60 * dt; o.vy += dy / d * f * 60 * dt; }
      o.vx *= 0.98; o.x += o.vx * dt; o.y += o.vy * dt;
      if (d < 34) { o.gone = true; if (o.b) { G.hp--; G.shake = 0.4; beep(110, 0.3, 'sawtooth'); G.burst(o.x, o.y, '#f97316', 24); if (G.hp <= 0) G.over(T('You pulled a bomb!', 'شدّيت قنبلة!')); } else { G.score++; beep(990, 0.03, 'square', 0.03); } } });
    G.o = G.o.filter(o => !o.gone && o.y < 600 && o.y > -300 && o.x > -100 && o.x < 1060);
  },
  draw(G, cx) {
    const pull = G.key('a') || G.key('tap');
    cx.globalAlpha = 0.15; blob(cx, G.x, 470, 320, 320, pull ? '#ef4444' : '#3b82f6', 0); cx.globalAlpha = 1;
    G.o.forEach(o => text(cx, o.b ? '💣' : '🪙', o.x, o.y + 10, 30));
    rr(cx, G.x - 40, 450, 80, 40, 12, pull ? '#ef4444' : '#3b82f6', 4); text(cx, pull ? '➕' : '➖', G.x, 480, 26);
    text(cx, '❤️'.repeat(Math.max(0, G.hp)), 40, 50, 26, '#fff', 'left');
  }
});
