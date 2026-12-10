// INDIE 24) THE POTTER · الفخراني — shape the clay on the wheel to match the target pot. Drag up / down on each side of the clay.
import { game, T, beep, rr, text } from '../arcade/arcade.js';
const N = 12, TOP = 160, BOT = 460, CXp = 480;
game({
  id: 'i_pottery', title: ['THE POTTER', 'الفخراني'], sky: ['#78350f', '#451a03'],
  help: ['The ghost line is the pot you must make. Drag your finger left / right over the clay to make it thinner or wider at that height (or ↑ ↓ choose a ring and ◀ ▶ shape it). Press B when done: closer = more points. 5 pots.', 'الخط الشفاف هو القُلة اللي لازم تعملها. اسحب صباعك يمين وشمال على الطين عشان تخليه أرفع أو أعرض عند الارتفاع ده (أو ↑ ↓ تختار حتة و ◀ ▶ تشكّلها). دوس B لما تخلص: كل ما تقرب نقط أكتر. 5 قلل.'],
  btns: [{ k: 'b', label: ['✅ Done', '✅ خلصت'], col: '#16a34a' }],
  init(G) { G.pot = 0; G.sel = 6; next(G); },
  update(G, dt) {
    if (G.hit('up')) G.sel = Math.max(0, G.sel - 1); if (G.hit('down')) G.sel = Math.min(N - 1, G.sel + 1);
    const grow = (i, d) => { for (let k = -1; k <= 1; k++) { const j = i + k; if (j >= 0 && j < N) G.r[j] = Math.max(20, Math.min(170, G.r[j] + d * (k ? 0.5 : 1))); } };
    if (G.key('left')) grow(G.sel, -120 * dt); if (G.key('right')) grow(G.sel, 120 * dt);
    if (G.key('tap')) { const i = Math.round((G.mouse.y - TOP) / ((BOT - TOP) / (N - 1))); if (i >= 0 && i < N) { G.sel = i; const want = Math.abs(G.mouse.x - CXp); grow(i, Math.sign(want - G.r[i]) * Math.min(Math.abs(want - G.r[i]), 200 * dt)); } }
    G.time -= dt;
    if (G.hit('b') || G.time <= 0) { const err = G.r.reduce((a, r, i) => a + Math.abs(r - G.tgt[i]), 0) / N, pts = Math.max(0, Math.round(20 - err / 2)); G.score += pts; beep(pts > 12 ? 1000 : 500, 0.2, 'triangle'); G.burst(CXp, 300, pts > 12 ? '#facc15' : '#a8a29e', 20); G.msg = (pts > 12 ? '🌟 ' : '') + '+' + pts; G.mt = 1.5; if (++G.pot >= 5) return G.win(T('5 pots done!', 'الـ5 قلل خلصوا!')); next(G); }
    G.mt = Math.max(0, (G.mt || 0) - dt);
  },
  draw(G, cx) {
    rr(cx, CXp - 220, BOT + 20, 440, 30, 15, '#57534e', 4);
    const shape = (rs, fill, stroke) => { cx.beginPath(); rs.forEach((r, i) => { const y = TOP + i * (BOT - TOP) / (N - 1); i ? cx.lineTo(CXp + r, y) : cx.moveTo(CXp + r, y); }); for (let i = N - 1; i >= 0; i--) cx.lineTo(CXp - rs[i], TOP + i * (BOT - TOP) / (N - 1)); cx.closePath(); if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = 3; cx.setLineDash([8, 6]); cx.stroke(); cx.setLineDash([]); } };
    shape(G.r, '#c2410c'); for (let i = 1; i < N; i += 2) { const y = TOP + i * (BOT - TOP) / (N - 1); rr(cx, CXp - G.r[i] + 4, y - 1, G.r[i] * 2 - 8, 2, 1, 'rgba(0,0,0,.18)', 0); }
    shape(G.tgt, null, '#fde68a');
    const sy = TOP + G.sel * (BOT - TOP) / (N - 1); text(cx, '✋', CXp + G.r[G.sel] + 30, sy + 12, 30); text(cx, '✋', CXp - G.r[G.sel] - 30, sy + 12, 30);
    text(cx, '🏺 ' + (G.pot + 1) + '/5  ·  ⏱ ' + Math.ceil(G.time), 40, 50, 24, '#fde68a', 'left');
    if (G.mt > 0) text(cx, G.msg, 480, 120, 40, '#fff');
  }
});
function next(G) { G.r = Array(N).fill(90); const a = 40 + Math.random() * 60, b = 100 + Math.random() * 60, c = 30 + Math.random() * 40, ph = Math.random() * 3;
  G.tgt = Array.from({ length: N }, (_, i) => { const t = i / (N - 1); return Math.max(25, Math.min(165, t < 0.3 ? c + (a - c) * (t / 0.3) : a + (b - a) * Math.sin((t - 0.3) / 0.7 * Math.PI) + Math.sin(t * 6 + ph) * 8)); });
  G.time = 25; G.sel = 6; }
