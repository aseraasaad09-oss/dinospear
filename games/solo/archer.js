// INDIE 17) WIND ARCHER · رامي الهوا — hold to pull the bow, let go to shoot. Wind pushes the arrow. 10 arrows, moving targets.
import { game, T, beep, blob, rr, text } from '../arcade/arcade.js';
game({
  id: 'i_archer', title: ['WIND ARCHER', 'رامي الهوا'], sky: ['#7dd3fc', '#fef3c7'],
  help: ['Hold (A / Space / finger) to pull the bow, aim with the finger height (or ↑ ↓), let go to shoot. The wind 🌬️ pushes the arrow. 10 arrows: the closer to the middle, the more points.', 'دوس كمان (A / Space / صباعك) عشان تشد القوس، والنشان بارتفاع صباعك (أو ↑ ↓)، وسيب عشان ترمي. الهوا 🌬️ بيزق السهم. 10 سهام: كل ما تقرب من النص، نقط أكتر.'],
  btns: [{ k: 'a', label: ['🏹 Pull', '🏹 شد'], col: '#b45309' }],
  init(G) { G.left = 10; G.ang = -0.2; G.pow = 0; G.ar = null; tgt(G); },
  update(G, dt) {
    if (G.key('up')) G.ang -= dt; if (G.key('down')) G.ang += dt;
    if (G.key('tap')) G.ang = Math.max(-1.1, Math.min(0.5, Math.atan2(G.mouse.y - 400, Math.max(60, G.mouse.x - 120))));
    G.ang = Math.max(-1.1, Math.min(0.5, G.ang));
    const hold = G.key('a') || G.key('tap');
    if (!G.ar && hold) G.pow = Math.min(1, G.pow + dt * 0.9);
    if (!G.ar && !hold && G.pow > 0.05) { const v = 500 + G.pow * 900; G.ar = { x: 130, y: 400, vx: Math.cos(G.ang) * v, vy: Math.sin(G.ang) * v }; G.pow = 0; G.left--; beep(400, 0.06, 'triangle'); }
    if (G.ar) { const a = G.ar; a.vx += G.wind * dt; a.vy += 500 * dt; a.x += a.vx * dt; a.y += a.vy * dt;
      const t = G.tg; if (Math.abs(a.x - t.x) < 14 && Math.abs(a.y - t.y) < 60) { const d = Math.abs(a.y - t.y), pts = d < 12 ? 10 : d < 30 ? 5 : 2; G.score += pts; beep(pts > 5 ? 1200 : 800, 0.08, 'square'); G.burst(t.x, a.y, pts > 5 ? '#facc15' : '#fff', 16); G.ar = null; tgt(G); }
      else if (a.y > 560 || a.x > 1000) G.ar = null;
      if (!G.ar && G.left <= 0) return G.win(T('10 arrows done!', 'الـ10 سهام خلصوا!')); }
    G.tg.y = G.tg.y0 + Math.sin(G.t * G.tg.s) * G.tg.m;
  },
  draw(G, cx) {
    rr(cx, 0, 470, 960, 70, 0, '#65a30d', 0);
    const t = G.tg; rr(cx, t.x - 8, t.y - 60, 16, 120, 6, '#fff', 3); rr(cx, t.x - 8, t.y - 30, 16, 60, 4, '#ef4444', 0); rr(cx, t.x - 8, t.y - 12, 16, 24, 4, '#facc15', 0);
    text(cx, '🌬️ ' + (G.wind > 0 ? '→' : '←') + ' ' + Math.abs(Math.round(G.wind / 10)), 480, 110, 26, '#0f172a');
    cx.save(); cx.translate(130, 400); cx.rotate(G.ang); cx.beginPath(); cx.arc(0, 0, 50, -1.2, 1.2); cx.strokeStyle = '#78350f'; cx.lineWidth = 7; cx.stroke(); cx.beginPath(); cx.moveTo(Math.cos(-1.2) * 50, Math.sin(-1.2) * 50); cx.lineTo(-G.pow * 40, 0); cx.lineTo(Math.cos(1.2) * 50, Math.sin(1.2) * 50); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); cx.restore();
    blob(cx, 100, 430, 22, 40, '#1d4ed8', 3); blob(cx, 100, 380, 16, 16, '#fde68a', 3);
    if (G.ar) { const a = G.ar, an = Math.atan2(a.vy, a.vx); cx.save(); cx.translate(a.x, a.y); cx.rotate(an); rr(cx, -30, -2, 40, 4, 2, '#78350f', 0); text(cx, '➤', 14, 7, 18, '#475569'); cx.restore(); }
    rr(cx, 40, 500, 200 * G.pow, 12, 6, '#f97316', 0);
    text(cx, '🏹 ' + G.left, 40, 50, 26, '#0f172a', 'left');
  }
});
function tgt(G) { G.tg = { x: 640 + Math.random() * 260, y0: 200 + Math.random() * 200, s: 0.6 + Math.random() * 1.2, m: Math.random() * 80 }; G.tg.y = G.tg.y0; G.wind = (Math.random() * 2 - 1) * 260; }
