// INDIE 15) SKY DIVE · القفزة الحرة — fall through the sky, steer ◀ ▶, grab coins, dodge birds and planes, open the chute low enough to land on the pad.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_chute', title: ['SKY DIVE', 'القفزة الحرة'], sky: ['#38bdf8', '#e0f2fe'], pads: 'lr',
  help: ['You fall through the sky. Steer ◀ ▶ (or drag). Grab 🪙, dodge 🐦 and ✈️. At the bottom open the chute (A / tap) and land on the 🎯 pad. Every jump is higher and faster.', 'بتقع من السما. اتحرّك ◀ ▶ (أو اسحب). لمّ 🪙 واتفادى 🐦 و✈️. تحت خالص افتح الباراشوت (A / المس) وانزل على الـ🎯. كل قفزة أعلى وأسرع.'],
  btns: [{ k: 'a', label: ['🪂 Open', '🪂 افتح'], col: '#f43f5e' }],
  init(G) { G.j = 0; jump(G); },
  update(G, dt) {
    const p = G.p;
    if (G.key('left')) p.x -= 300 * dt; if (G.key('right')) p.x += 300 * dt;
    if (G.key('tap') && !G.hit('tap')) p.x += (G.mouse.x - p.x) * Math.min(1, dt * 5);
    p.x = Math.max(30, Math.min(930, p.x));
    if ((G.hit('a') || (G.hit('tap') && G.alt < 1600)) && !p.open) { p.open = true; beep(300, 0.15, 'triangle'); }
    const v = p.open ? 120 : 420 + G.j * 40; G.alt -= v * dt;
    G.o.forEach(o => { o.y -= v * dt; o.x += o.vx * dt; if (Math.hypot(o.x - p.x, o.y - 200) < 34) { o.gone = true; if (o.c) { G.score++; beep(990, 0.03, 'square', 0.03); } else { G.burst(p.x, 200, '#fff', 20); G.over(T('Crashed into a ' + (o.k === '✈️' ? 'plane' : 'bird') + '!', 'خبطت في ' + (o.k === '✈️' ? 'طيارة' : 'عصفورة') + '!')); } } });
    G.o = G.o.filter(o => !o.gone && o.y > -60);
    if (G.alt <= 0) { const ok = p.open && Math.abs(p.x - G.pad) < 80; if (ok) { G.score += 10; G.j++; beep(1000, 0.3, 'triangle'); G.burst(p.x, 200, '#4ade80', 30); jump(G); } else G.over(p.open ? T('Missed the pad!', 'ما نزلتش على الهدف!') : T('You forgot the parachute!', 'نسيت الباراشوت!')); }
  },
  draw(G, cx) {
    G.o.forEach(o => text(cx, o.k, o.x, o.y + 10, o.c ? 28 : 40));
    if (G.alt < 1200) { const gy = 200 + G.alt * ((540 - 200) / 1200) + 60; rr(cx, 0, gy, 960, 400, 0, '#65a30d', 0); rr(cx, G.pad - 80, gy - 8, 160, 12, 6, '#f43f5e', 3); text(cx, '🎯', G.pad, gy - 14, 30); }
    const p = G.p; if (p.open) { blob(cx, p.x, 140, 60, 30, '#f43f5e', 4); cx.beginPath(); cx.moveTo(p.x - 55, 145); cx.lineTo(p.x, 200); cx.lineTo(p.x + 55, 145); cx.strokeStyle = '#0b0b12'; cx.lineWidth = 2; cx.stroke(); }
    text(cx, '🧑‍🚀', p.x, 214, 40);
    text(cx, Math.max(0, Math.ceil(G.alt / 10)) + ' m', 930, 50, 26, '#0f172a', 'right');
  }
});
function jump(G) {
  G.p = { x: 480, open: false }; G.alt = 6000 + G.j * 1500; G.pad = 120 + Math.random() * 720; G.o = [];
  for (let y = 600; y < G.alt / 1 * 0.95; y += Math.max(110, 230 - G.j * 20)) { const r = Math.random(); G.o.push({ x: 40 + Math.random() * 880, y, vx: r < 0.2 ? (Math.random() < 0.5 ? -1 : 1) * 160 : 0, k: r < 0.2 ? '✈️' : r < 0.55 ? '🐦' : '🪙', c: r >= 0.55 }); }
}
