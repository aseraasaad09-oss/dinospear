// INDIE 20) TEA BALANCE · ميزان الشاي — balance a tall stack of tea glasses on a tray while you walk through the market. Tilt ◀ ▶ against the sway.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_balance', title: ['TEA BALANCE', 'ميزان الشاي'], sky: ['#fde68a', '#f59e0b'], pads: 'lr',
  help: ['The stack of tea glasses sways. Press ◀ ▶ (or hold left / right half of the screen) to push it back to the middle. Every 5 seconds another glass is added. Too far = it all falls!', 'رصّة كوبايات الشاي بتتمايل. دوس ◀ ▶ (أو المس نص الشاشة الشمال / اليمين) عشان ترجعها للنص. كل 5 ثواني بتتحط كوباية زيادة. لو مالت أوي = كله يقع!'],
  init(G) { G.a = 0.02; G.v = 0; G.n = 3; G.nt = 5; },
  update(G, dt) {
    let push = 0; if (G.key('left')) push -= 1; if (G.key('right')) push += 1; if (G.key('tap')) push += G.mouse.x < 480 ? -1 : 1;
    const g = 1.6 + G.n * 0.25;
    G.v += (Math.sin(G.a) * g + push * 2.4 + (Math.random() - 0.5) * (0.6 + G.t * 0.02)) * dt; G.v *= 0.995; G.a += G.v * dt;
    G.nt -= dt; if (G.nt <= 0) { G.nt = 5; G.n++; G.score += 3; beep(880, 0.08, 'triangle'); }
    G.score += dt * 0.5;
    if (Math.abs(G.a) > 0.75) { G.burst(480 + Math.sin(G.a) * 200, 200, '#fde68a', 30); G.over(T('Crash! All the tea fell.', 'طاخ! الشاي كله وقع.')); }
  },
  draw(G, cx) {
    rr(cx, 0, 470, 960, 70, 0, '#92400e', 0); for (let k = 0; k < 8; k++) text(cx, ['🧺', '🍉', '🧅', '🫓'][k % 4], ((k * 140 - G.t * 50) % 1120 + 1120) % 1120 - 80, 460, 34);
    blob(cx, 480, 470, 30, 60, '#1d4ed8', 3); blob(cx, 480, 390, 22, 22, '#fde68a', 3);
    cx.save(); cx.translate(480, 360); cx.rotate(G.a);
    rr(cx, -60, -6, 120, 10, 5, '#d4d4d8', 3);
    for (let i = 0; i < G.n; i++) { rr(cx, -14, -46 - i * 40, 28, 38, 5, 'rgba(255,255,255,.55)', 2); rr(cx, -12, -36 - i * 40, 24, 26, 4, '#b45309', 0); }
    cx.restore();
    const w = Math.abs(G.a) / 0.75; rr(cx, 380, 30, 200, 12, 6, '#00000033', 0); const bw = Math.max(2, w * 100); rr(cx, G.a < 0 ? 480 - bw : 480, 30, bw, 12, 6, w > 0.7 ? '#ef4444' : '#22c55e', 0);
    text(cx, '🍵 ' + G.n, 40, 50, 26, '#0f172a', 'left');
  }
});
