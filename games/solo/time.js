// INDIE 2) TIME FLIP · الماضي والمستقبل — run through two times at once. Past rocks only exist in the past, future lasers only in the future.
import { game, T, beep, blob, rr, tri, text, dino } from '../arcade/arcade.js';
const md = (a, m) => ((a % m) + m) % m;
const GY = 420;
game({
  id: 'i_time', title: ['TIME FLIP', 'الماضي والمستقبل'], sky: ['#000', '#000'],
  help: ['You run through the PAST 🦴 and the FUTURE 🤖. Past rocks only hit you in the past, future lasers only in the future. 🌀 B / ⏳ = flip time. A / Space / tap = jump (for the ⚠️ walls that are in both times).', 'بتجري في الماضي 🦴 والمستقبل 🤖. الصخر بيخبطك في الماضي بس، والليزر في المستقبل بس. ⏳ زرار B = اقلب الزمن. A / Space / المس = نط (للحيطان ⚠️ اللي في الزمنين).'],
  btns: [{ k: 'b', label: ['⏳ Time', '⏳ زمن'], col: '#06b6d4' }, { k: 'a', label: ['Jump', 'نط'], col: '#f59e0b' }],
  init(G) { G.era = 0; G.y = GY; G.vy = 0; G.o = []; G.next = 1; G.flip = 0; G.cd = 0; },
  update(G, dt) {
    G.cd -= dt; G.flip = Math.max(0, G.flip - dt * 3);
    if (G.hit('b') && G.cd <= 0) { G.era ^= 1; G.cd = 0.25; G.flip = 1; beep(G.era ? 900 : 300, 0.12, 'sine'); }
    if ((G.hit('a') || G.hit('tap')) && G.y >= GY) { G.vy = -760; beep(520, 0.06); }
    G.vy += 2100 * dt; G.y = Math.min(GY, G.y + G.vy * dt);
    const sp = 330 + G.t * 6; G.next -= dt; G.score += dt * 2;
    if (G.next <= 0) { G.next = Math.max(0.5, 1.3 - G.t * 0.012); const r = Math.random(); G.o.push({ x: 1000, k: r < 0.42 ? 0 : r < 0.84 ? 1 : 2 }); }
    G.o.forEach(o => { o.x -= sp * dt; if (!o.done && o.x < 250 && o.x > 150) { const hits = o.k === 2 ? G.y > GY - 70 : o.k === G.era; if (hits) { G.burst(200, G.y - 40, '#fff', 20); G.over(o.k === 2 ? T('Hit the wall!', 'خبطت في الحيطة!') : o.k ? T('Zapped in the future!', 'الليزر لسعك في المستقبل!') : T('Crushed in the past!', 'الصخرة خبطتك في الماضي!')); } } if (o.x < 150) o.done = true; });
    G.o = G.o.filter(o => o.x > -80);
  },
  draw(G, cx) {
    const past = G.era === 0, g = cx.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, past ? '#f59e0b' : '#0f172a'); g.addColorStop(1, past ? '#7c2d12' : '#312e81'); cx.fillStyle = g; cx.fillRect(0, 0, 960, 540);
    if (past) { for (let k = 0; k < 5; k++) { const m = md(k * 260 - G.t * 30, 1300) - 100; tri(cx, [m, 430], [m + 140, 260], [m + 280, 430], '#92400e', 0); } }
    else { for (let k = 0; k < 8; k++) rr(cx, md(k * 150 - G.t * 60, 1200) - 100, 200 + (k % 3) * 40, 70, 240, 6, '#1e293b', 0); for (let k = 0; k < 8; k++) rr(cx, md(k * 150 - G.t * 60, 1200) - 80, 230 + (k % 3) * 40, 14, 14, 3, '#22d3ee', 0); }
    rr(cx, 0, GY, 960, 120, 0, past ? '#57534e' : '#0b1020', 0); rr(cx, 0, GY, 960, 5, 0, past ? '#a8a29e' : '#22d3ee', 0);
    G.o.forEach(o => {
      const on = o.k === 2 || o.k === G.era; cx.globalAlpha = on ? 1 : 0.22;
      if (o.k === 0) { blob(cx, o.x, GY - 40, 46, 40, '#78716c', 4); text(cx, '🦴', o.x, GY - 90, 26); }
      else if (o.k === 1) { rr(cx, o.x - 6, GY - 150, 12, 150, 6, '#f43f5e', 0); cx.shadowColor = '#f43f5e'; cx.shadowBlur = 20; rr(cx, o.x - 3, GY - 150, 6, 150, 3, '#fff', 0); cx.shadowBlur = 0; text(cx, '🤖', o.x, GY - 170, 26); }
      else { rr(cx, o.x - 22, GY - 60, 44, 60, 6, '#facc15', 4); text(cx, '⚠️', o.x, GY - 74, 24); }
      cx.globalAlpha = 1;
    });
    dino(cx, 200, G.y, 0.9, past ? '#22c55e' : '#a78bfa', 1, G.t, 'run');
    if (G.flip > 0) { cx.fillStyle = 'rgba(255,255,255,' + G.flip * 0.5 + ')'; cx.fillRect(0, 0, 960, 540); }
    text(cx, past ? T('🦴 PAST', '🦴 الماضي') : T('🤖 FUTURE', '🤖 المستقبل'), 480, 110, 26, '#fff');
  }
});
