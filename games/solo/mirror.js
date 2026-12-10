// INDIE 9) MIRROR RUN · الانعكاس — two dinos, one up, one upside-down in the mirror. One tap jumps BOTH. Rocks come in both worlds.
import { game, T, beep, rr, text, dino, blob } from '../arcade/arcade.js';
const md = (a, m) => ((a % m) + m) % m;
const TOP = 240, BOT = 300;   // the mirror line is between them
game({
  id: 'i_mirror', title: ['MIRROR RUN', 'الانعكاس'], sky: ['#0c4a6e', '#082f49'],
  help: ['You control two dinos: the real one on top and its reflection below. A = jump the top one, B = jump the mirror one (or tap the top / bottom half). Don\'t hit any rock in either world!', 'بتتحكم في دينوين: الحقيقي فوق وانعكاسه تحت. A = نط اللي فوق، B = نط اللي في المراية (أو المس النص اللي فوق / تحت). ما تخبطش في أي صخرة في أي عالم!'],
  btns: [{ k: 'b', label: ['⬇ Mirror', '⬇ المراية'], col: '#0ea5e9' }, { k: 'a', label: ['⬆ Top', '⬆ فوق'], col: '#f59e0b' }],
  init(G) { G.d = [{ y: 0, v: 0 }, { y: 0, v: 0 }]; G.o = []; G.next = 1; },
  update(G, dt) {
    const jump = i => { if (G.d[i].y === 0) { G.d[i].v = 720; beep(i ? 420 : 620, 0.05); } };
    if (G.hit('a')) jump(0); if (G.hit('b')) jump(1);
    if (G.hit('tap')) jump(G.mouse.y < 270 ? 0 : 1);
    G.d.forEach(d => { d.v -= 2100 * dt; d.y = Math.max(0, d.y + d.v * dt); if (d.y === 0) d.v = 0; });
    const sp = 300 + G.t * 6; G.next -= dt; G.score += dt;
    if (G.next <= 0) { G.next = Math.max(0.45, 1.2 - G.t * 0.01); G.o.push({ x: 1000, w: Math.random() < 0.5 ? 0 : 1 }); if (G.t > 12 && Math.random() < 0.3) G.o.push({ x: 1000, w: 1 - G.o[G.o.length - 1].w }); }
    G.o.forEach(o => { o.x -= sp * dt; if (o.x > 170 && o.x < 230 && G.d[o.w].y < 50) { G.burst(200, o.w ? BOT + 30 : TOP - 30, '#fff', 20); G.over(o.w ? T('The mirror dino tripped!', 'دينو المراية اتكعبل!') : T('You tripped!', 'اتكعبلت!')); } });
    G.o = G.o.filter(o => o.x > -50);
  },
  draw(G, cx) {
    rr(cx, 0, TOP, 960, BOT - TOP, 0, '#e0f2fe', 0); rr(cx, 0, 268, 960, 4, 0, '#7dd3fc', 0);
    for (let k = 0; k < 12; k++) blob(cx, md(k * 90 - G.t * 80, 1000), 270, 2, 2, '#fff', 0);
    G.o.forEach(o => { if (o.w === 0) { blob(cx, o.x, TOP - 22, 26, 22, '#57534e', 3); } else { blob(cx, o.x, BOT + 22, 26, 22, '#334155', 3); } });
    dino(cx, 200, TOP - G.d[0].y, 0.8, '#22c55e', 1, G.t, 'run');
    cx.save(); cx.translate(0, BOT + G.d[1].y); cx.scale(1, -1); cx.globalAlpha = 0.8; dino(cx, 200, 0, 0.8, '#38bdf8', 1, G.t, 'run'); cx.restore();
  }
});
