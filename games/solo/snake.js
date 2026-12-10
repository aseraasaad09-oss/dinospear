// INDIE 16) NILE SNAKE · ثعبان النيل — the classic snake idea on the Nile bank: eat dates, grow, don't bite yourself. Swipe or arrows.
import { game, T, beep, rr, text } from '../arcade/arcade.js';
const C = 30, CW = 30, CH = 16, X0 = 30, Y0 = 50;
game({
  id: 'i_snake', title: ['NILE SNAKE', 'ثعبان النيل'], sky: ['#a16207', '#713f12'],
  help: ['Eat the dates 🌴 to grow. Don\'t hit the walls or yourself. Arrows / WASD, or swipe on the screen. Faster as you grow.', 'كُل البلح 🌴 عشان تكبر. ما تخبطش في الحيطة ولا في نفسك. الأسهم / WASD، أو اسحب صباعك على الشاشة. بتسرع كل ما تكبر.'],
  init(G) { G.s = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }]; G.d = { x: 1, y: 0 }; G.nd = G.d; G.acc = 0; food(G); G.sw = null; },
  update(G, dt) {
    const set = (x, y) => { if (x !== -G.d.x || y !== -G.d.y) G.nd = { x, y }; };
    if (G.hit('left')) set(-1, 0); if (G.hit('right')) set(1, 0); if (G.hit('up')) set(0, -1); if (G.hit('down')) set(0, 1);
    if (G.hit('tap')) G.sw = { x: G.mouse.x, y: G.mouse.y };
    if (G.sw && G.key('tap')) { const dx = G.mouse.x - G.sw.x, dy = G.mouse.y - G.sw.y; if (Math.hypot(dx, dy) > 40) { if (Math.abs(dx) > Math.abs(dy)) set(Math.sign(dx), 0); else set(0, Math.sign(dy)); G.sw = { x: G.mouse.x, y: G.mouse.y }; } }
    G.acc += dt; const step = Math.max(0.06, 0.14 - G.s.length * 0.002);
    while (G.acc > step) { G.acc -= step; G.d = G.nd; const h = { x: G.s[0].x + G.d.x, y: G.s[0].y + G.d.y };
      if (h.x < 0 || h.y < 0 || h.x >= CW || h.y >= CH || G.s.some(s => s.x === h.x && s.y === h.y)) { G.burst(X0 + h.x * C, Y0 + h.y * C, '#22c55e', 20); return G.over(T('Bonk!', 'اتخبطت!')); }
      G.s.unshift(h); if (h.x === G.f.x && h.y === G.f.y) { G.score++; beep(700, 0.05, 'square', 0.03); food(G); } else G.s.pop(); }
  },
  draw(G, cx) {
    rr(cx, X0 - 4, Y0 - 4, CW * C + 8, CH * C + 8, 10, '#fde68a', 4);
    text(cx, '🌴', X0 + G.f.x * C + C / 2, Y0 + G.f.y * C + C / 2 + 9, 26);
    G.s.forEach((s, i) => rr(cx, X0 + s.x * C + 2, Y0 + s.y * C + 2, C - 4, C - 4, 8, i ? (i % 2 ? '#16a34a' : '#15803d') : '#14532d', i ? 0 : 2));
  }
});
function food(G) { let f; do { f = { x: Math.floor(Math.random() * CW), y: Math.floor(Math.random() * CH) }; } while (G.s.some(s => s.x === f.x && s.y === f.y)); G.f = f; }
