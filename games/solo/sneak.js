// INDIE 7) SNEAK & ESCAPE · التخفّي والهروب — get the 3 keys without being seen, then RUN: the door opens and the guards chase you.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
const WALLS = [[300, 90, 30, 220], [300, 400, 30, 140], [560, 0, 30, 180], [560, 290, 30, 170], [700, 300, 180, 30], [100, 230, 120, 30]];
const BUSH = [[200, 470], [450, 120], [650, 470], [820, 160], [430, 360]];
function hitWall(x, y, r) { if (x < r || y < r || x > 960 - r || y > 540 - r) return true; return WALLS.some(w => x + r > w[0] && x - r < w[0] + w[2] && y + r > w[1] && y - r < w[1] + w[3]); }
function freeSpot() { let p; do { p = { x: 60 + Math.random() * 840, y: 60 + Math.random() * 420 }; } while (hitWall(p.x, p.y, 30) || p.x < 160 && p.y > 400); return p; }
function level(G) {
  G.p = { x: 60, y: 490 }; G.k = [freeSpot(), freeSpot(), freeSpot()]; G.got = 0; G.alarm = 0; G.door = false; G.safe = 1.5;
  G.g = Array.from({ length: Math.min(6, 2 + G.lv) }, () => { const a = freeSpot(), b = freeSpot(); return { x: a.x, y: a.y, a, b, to: b, dir: 0, look: 0 }; });
}
game({
  id: 'i_sneak', title: ['SNEAK & ESCAPE', 'التخفّي والهروب'], sky: ['#111827', '#1f2937'],
  help: ['Get the 3 keys 🔑 without a guard seeing you (stay out of the yellow light — hide in the bushes 🌿). With all keys the door 🚪 opens and the alarm rings: reach it in 12 seconds before they catch you! Move: arrows / WASD, or hold your finger where you want to go.', 'هات الـ3 مفاتيح 🔑 من غير ما حارس يشوفك (ابعد عن النور الأصفر — استخبّى في الشجر 🌿). لما تجيب المفاتيح الباب 🚪 بيفتح والإنذار بيضرب: اوصله في 12 ثانية قبل ما يمسكوك! الحركة: الأسهم / WASD، أو سيب صباعك على المكان اللي عايز تروحه.'],
  init(G) { G.lv = 0; level(G); },
  update(G, dt) {
    G.safe = Math.max(0, G.safe - dt);
    const p = G.p, sp = G.alarm ? 210 : 170; let vx = 0, vy = 0;
    if (G.key('left')) vx--; if (G.key('right')) vx++; if (G.key('up')) vy--; if (G.key('down')) vy++;
    if (G.key('tap')) { const dx = G.mouse.x - p.x, dy = G.mouse.y - p.y, d = Math.hypot(dx, dy); if (d > 8) { vx = dx / d; vy = dy / d; } }
    const n = Math.hypot(vx, vy) || 1; vx = vx / n * sp * dt; vy = vy / n * sp * dt;
    if (!hitWall(p.x + vx, p.y, 16)) p.x += vx; if (!hitWall(p.x, p.y + vy, 16)) p.y += vy;
    const hidden = BUSH.some(b => Math.hypot(p.x - b[0], p.y - b[1]) < 34);
    G.k = G.k.filter(k => { if (Math.hypot(p.x - k.x, p.y - k.y) < 30) { G.got++; G.score += 2; beep(880, 0.08, 'triangle'); G.burst(k.x, k.y, '#facc15', 12); return false; } return true; });
    if (G.got === 3 && !G.door) { G.door = true; G.alarm = 12; beep(200, 0.5, 'square'); }
    if (G.alarm) { G.alarm -= dt; if (Math.floor(G.alarm * 4) % 2 === 0 && Math.random() < 0.05) beep(600, 0.05, 'square', 0.02); if (G.alarm <= 0) return G.over(T('Too slow — the alarm caught you!', 'اتأخرت — الإنذار مسكك!')); }
    if (G.door && p.x > 880 && p.y < 90) { G.lv++; G.score += 5 + Math.ceil(G.alarm); beep(1000, 0.3, 'triangle'); G.burst(p.x, p.y, '#4ade80', 30); level(G); return; }
    G.g.forEach(g => {
      let tx = g.to.x, ty = g.to.y, gs = 70 + G.lv * 8;
      if (G.alarm && !hidden) { tx = p.x; ty = p.y; gs = 150 + G.lv * 10; }
      const dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy);
      if (d < 6 && !G.alarm) g.to = g.to === g.a ? g.b : g.a;
      else { const mx = dx / d * gs * dt, my = dy / d * gs * dt, ox = g.x, oy = g.y; if (!hitWall(g.x + mx, g.y, 14)) g.x += mx; if (!hitWall(g.x, g.y + my, 14)) g.y += my; g.dir = Math.atan2(dy, dx);
        g.st = Math.hypot(g.x - ox, g.y - oy) < gs * dt * 0.3 ? (g.st || 0) + dt : 0; if (g.st > 0.8 && !G.alarm) { g.st = 0; g.to = g.to === g.a ? g.b : g.a; } }   // stuck on a wall → turn back
      const pd = Math.hypot(p.x - g.x, p.y - g.y), ang = Math.abs(((Math.atan2(p.y - g.y, p.x - g.x) - g.dir + 9.42) % 6.283) - 3.14);
      if (G.safe <= 0 && (pd < 26 || (!hidden && pd < 160 && ang < 0.5))) { G.over(T('A guard saw you!', 'حارس شافك!')); }
    });
  },
  draw(G, cx) {
    for (let x = 0; x < 960; x += 60) for (let y = 0; y < 540; y += 60) rr(cx, x + 1, y + 1, 58, 58, 4, (x + y) % 120 ? '#1e293b' : '#172033', 0);
    G.g.forEach(g => { cx.beginPath(); cx.moveTo(g.x, g.y); cx.arc(g.x, g.y, 160, g.dir - 0.5, g.dir + 0.5); cx.closePath(); cx.fillStyle = G.alarm ? 'rgba(239,68,68,.25)' : 'rgba(250,204,21,.22)'; cx.fill(); });
    WALLS.forEach(w => rr(cx, w[0], w[1], w[2], w[3], 4, '#475569', 3));
    BUSH.forEach(b => { blob(cx, b[0], b[1], 34, 30, '#166534', 3); text(cx, '🌿', b[0], b[1] + 8, 26); });
    rr(cx, 890, 10, 60, 80, 6, G.door ? '#16a34a' : '#78350f', 3); text(cx, G.door ? '🚪' : '🔒', 920, 60, 30);
    G.k.forEach(k => text(cx, '🔑', k.x, k.y + 10, 28));
    G.g.forEach(g => { blob(cx, g.x, g.y, 18, 18, '#991b1b', 3); text(cx, '💂', g.x, g.y + 7, 24); });
    const hid = BUSH.some(b => Math.hypot(G.p.x - b[0], G.p.y - b[1]) < 34); cx.globalAlpha = hid ? 0.45 : 1; blob(cx, G.p.x, G.p.y, 16, 16, '#22d3ee', 3); text(cx, '🥷', G.p.x, G.p.y + 7, 24); cx.globalAlpha = 1;
    text(cx, '🔑 ' + G.got + '/3   ' + T('Level ', 'مرحلة ') + (G.lv + 1), 20, 40, 22, '#fff', 'left');
    if (G.alarm) text(cx, '🚨 ' + Math.ceil(G.alarm), 480, 110, 40, '#f87171');
  }
});
