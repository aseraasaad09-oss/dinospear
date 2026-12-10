// INDIE 5) THE PLAGUE · الطاعون — you are the plague. Spread through the town before the doctors clean it. (a strategy game in the "spread it" genre)
import { game, T, beep, blob, rr, tri, text } from '../arcade/arcade.js';
const CW = 8, CH = 4, X0 = 140, Y0 = 130, SZ = 90;
game({
  id: 'i_plague', title: ['THE PLAGUE', 'الطاعون'], sky: ['#1c1917', '#3f3f46'],
  help: ['You are the plague 🦠. Tap a house NEXT to a sick one to spread. Sick houses also spread by themselves. Doctors 🩺 walk in and heal houses — tap a doctor to scare him off. Make every house sick before the 60 seconds end!', 'انت الطاعون 🦠. دوس على بيت جنب بيت عيّان عشان تنتشر. البيوت العيانة بتنشر لوحدها كمان. الدكاترة 🩺 بيدخلوا ويعالجوا البيوت — دوس على الدكتور عشان تخوّفه. خلّي كل البيوت تعيا قبل ما الـ60 ثانية يخلصوا!'],
  init(G) { G.h = Array.from({ length: CW * CH }, () => ({ s: 0, p: 0 })); G.h[Math.floor(Math.random() * G.h.length)].s = 1; G.d = []; G.nd = 6; G.time = 60; G.tick = 0; },
  update(G, dt) {
    G.time -= dt; if (G.time <= 0) { G.time = 0; return G.over(T('The town survived.', 'المدينة نجت.')); }
    const nb = i => { const x = i % CW, y = Math.floor(i / CW), r = []; if (x > 0) r.push(i - 1); if (x < CW - 1) r.push(i + 1); if (y > 0) r.push(i - CW); if (y < CH - 1) r.push(i + CW); return r; };
    G.tick -= dt; if (G.tick <= 0) { G.tick = 1.6; const sick = G.h.map((h, i) => h.s ? i : -1).filter(i => i >= 0); const i = sick[Math.floor(Math.random() * sick.length)]; if (i !== undefined) { const n = nb(i).filter(j => !G.h[j].s); if (n.length) { G.h[n[Math.floor(Math.random() * n.length)]].s = 1; } } }
    if (G.hit('tap')) {
      const di = G.d.findIndex(d => Math.hypot(G.mouse.x - d.x, G.mouse.y - d.y) < 46);
      if (di >= 0) { G.burst(G.d[di].x, G.d[di].y, '#a3e635', 14); G.d.splice(di, 1); G.score += 2; beep(300, 0.1, 'sawtooth'); }
      else { const x = Math.floor((G.mouse.x - X0) / SZ), y = Math.floor((G.mouse.y - Y0) / SZ);
        if (x >= 0 && x < CW && y >= 0 && y < CH) { const i = y * CW + x; if (!G.h[i].s && nb(i).some(j => G.h[j].s)) { G.h[i].s = 1; G.h[i].p = 0.4; G.score++; beep(200, 0.08, 'square'); G.burst(X0 + x * SZ + SZ / 2, Y0 + y * SZ + SZ / 2, '#84cc16', 10); } else beep(120, 0.04, 'triangle', 0.02); } }
    }
    G.nd -= dt; if (G.nd <= 0) { G.nd = Math.max(2.2, 6 - G.t * 0.07); const side = Math.random() < 0.5; G.d.push({ x: side ? -30 : 990, y: Y0 + SZ * (0.5 + Math.floor(Math.random() * CH)), vx: side ? 70 : -70 }); }
    G.d.forEach(d => { d.x += d.vx * dt; const x = Math.floor((d.x - X0) / SZ), y = Math.floor((d.y - Y0) / SZ); if (x >= 0 && x < CW && y >= 0 && y < CH) { const h = G.h[y * CW + x]; if (h.s) { h.s = 0; beep(700, 0.05, 'sine', 0.03); } } });
    G.d = G.d.filter(d => d.x > -60 && d.x < 1020);
    G.h.forEach(h => (h.p = Math.max(0, h.p - dt)));
    const n = G.h.filter(h => h.s).length; if (!n) return G.over(T('The doctors cleaned the town!', 'الدكاترة نضّفوا المدينة!'));
    if (n === G.h.length) { G.score += Math.ceil(G.time); G.win(T('The whole town is sick!', 'المدينة كلها عيّانة!')); }
  },
  draw(G, cx) {
    G.h.forEach((h, i) => { const x = X0 + (i % CW) * SZ, y = Y0 + Math.floor(i / CW) * SZ, b = h.p * 30;
      rr(cx, x + 8 - b / 2, y + 28 - b / 2, SZ - 16 + b, SZ - 34 + b, 6, h.s ? '#4d7c0f' : '#d6d3d1', 3);
      tri(cx, [x + 4, y + 30], [x + SZ / 2, y + 4], [x + SZ - 4, y + 30], h.s ? '#365314' : '#b91c1c', 3);
      if (h.s) text(cx, '🦠', x + SZ / 2, y + 60, 26); else rr(cx, x + SZ / 2 - 9, y + 54, 18, 22, 3, '#78350f', 0); });
    G.d.forEach(d => { blob(cx, d.x, d.y, 26, 30, '#f8fafc', 3); text(cx, '🩺', d.x, d.y + 6, 30); });
    const n = G.h.filter(h => h.s).length;
    rr(cx, 140, 500, 720, 16, 8, '#27272a', 0); rr(cx, 140, 500, 720 * n / G.h.length, 16, 8, '#84cc16', 0);
    text(cx, '⏱ ' + Math.ceil(G.time), 930, 50, 30, G.time < 10 ? '#fca5a5' : '#fff', 'right');
  }
});
