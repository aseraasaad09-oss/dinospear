// 🛵 DELIVERY RIDER · طيّار الدليفري — ride the scooter through the city lanes, grab the orders 📦 and drop them at the glowing door before the timer ends.
import { game, T, beep, rr, text, blob } from '../arcade/arcade.js';
const LANES = [300, 380, 460];
game({
  id: 'm_delivery', title: ['DELIVERY RIDER', 'طيّار الدليفري'], sky: ['#1e293b', '#334155'], pads: 'lr',
  help: ['You are the delivery rider 🛵. Up / down (or swipe) to change lanes. Grab the order 📦 then reach the glowing 🏠 before the timer ends. Dodge cars, potholes and the tuk-tuks. Each delivery = more speed.', 'انت طيّار الدليفري 🛵. فوق / تحت (أو اسحب) عشان تغيّر الحارة. خد الأوردر 📦 ووصّله للبيت المنوّر 🏠 قبل الوقت ما يخلص. اتفادى العربيات والمطبات والتكاتك. كل توصيلة = سرعة أكتر.'],
  init(G) { G.l = 1; G.y = LANES[1]; G.o = []; G.n = 0.6; G.has = false; G.time = 20; G.sp = 320; G.d = 0; G.sw = null; spawnOrder(G); },
  update(G, dt) {
    if (G.hit('up')) G.l = Math.max(0, G.l - 1); if (G.hit('down')) G.l = Math.min(2, G.l + 1);
    if (G.hit('tap')) G.sw = G.mouse.y; if (G.sw != null && G.key('tap') && Math.abs(G.mouse.y - G.sw) > 40) { G.l = Math.max(0, Math.min(2, G.l + Math.sign(G.mouse.y - G.sw))); G.sw = G.mouse.y; }
    if (!G.key('tap')) G.sw = null;
    G.y += (LANES[G.l] - G.y) * Math.min(1, dt * 14);
    G.d += G.sp * dt; G.time -= dt; if (G.time <= 0) return G.over(T('The customer cancelled!', 'الزبون لغى الأوردر!'));
    G.n -= dt; if (G.n <= 0) { G.n = Math.max(0.35, 1 - G.score * 0.03); const k = ['🚗', '🚕', '🛺', '🕳️'][Math.floor(Math.random() * 4)]; G.o.push({ x: 1000, l: Math.floor(Math.random() * 3), k }); }
    G.o.forEach(o => { o.x -= (G.sp + (o.k === '🕳️' ? 0 : -60)) * dt; if (Math.abs(o.x - 180) < 40 && o.l === G.l) { G.burst(180, G.y, '#f97316', 20); G.over(o.k === '🕳️' ? T('Pothole!', 'مطب!') : T('Crash!', 'خبطت!')); } });
    G.o = G.o.filter(o => o.x > -60);
    const t = G.t0; t.x -= G.sp * dt;
    if (Math.abs(t.x - 180) < 40 && t.l === G.l) { if (!G.has && t.k === 'box') { G.has = true; beep(800, 0.06, 'square', 0.03); spawnHouse(G); } else if (G.has && t.k === 'home') { G.has = false; G.score++; G.sp += 25; G.time = Math.max(10, 20 - G.score * 0.5); beep(1100, 0.2, 'triangle'); G.burst(180, G.y, '#4ade80', 24); spawnOrder(G); } }
    if (t.x < -60) { if (t.k === 'box') spawnOrder(G); else spawnHouse(G); }
  },
  draw(G, cx) {
    rr(cx, 0, 250, 960, 260, 0, '#3f3f46', 0);
    for (let i = 0; i < 2; i++) for (let x = -((G.d) % 80); x < 960; x += 80) rr(cx, x, 338 + i * 80, 40, 4, 2, '#fde68a', 0);
    for (let x = -((G.d * 0.4) % 160); x < 960; x += 160) { rr(cx, x, 120, 120, 130, 6, '#475569', 3); rr(cx, x + 20, 140, 24, 24, 3, '#fde68a', 0); rr(cx, x + 70, 140, 24, 24, 3, '#fde68a', 0); }
    const t = G.t0; if (t.k === 'home') { blob(cx, t.x, LANES[t.l], 40, 30, 'rgba(74,222,128,' + (0.4 + Math.sin(G.t * 8) * 0.2) + ')', 0); text(cx, '🏠', t.x, LANES[t.l] + 14, 44); } else text(cx, '📦', t.x, LANES[t.l] + 12, 36);
    G.o.forEach(o => { cx.save(); cx.translate(o.x, LANES[o.l]); if (o.k !== '🕳️') cx.scale(-1, 1); text(cx, o.k, 0, 14, 46); cx.restore(); });
    cx.save(); cx.translate(180, G.y); cx.scale(-1, 1); text(cx, '🛵', 0, 14, 52); cx.restore(); if (G.has) text(cx, '📦', 165, G.y - 26, 22);
    text(cx, '⏱ ' + Math.ceil(G.time) + (G.has ? '  🏠→' : '  📦→'), 40, 50, 24, '#fde68a', 'left');
  }
});
function spawnOrder(G) { G.t0 = { x: 1100 + Math.random() * 400, l: Math.floor(Math.random() * 3), k: 'box' }; }
function spawnHouse(G) { G.t0 = { x: 1200 + Math.random() * 500, l: Math.floor(Math.random() * 3), k: 'home' }; }
