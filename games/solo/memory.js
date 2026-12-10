// INDIE 21) ECHO · الصدى — watch the pads light up, then repeat the tune. One more note every round.
import { game, T, beep, rr, text } from '../arcade/arcade.js';
const P = [{ x: 330, y: 170, c: '#ef4444', f: 330 }, { x: 630, y: 170, c: '#3b82f6', f: 440 }, { x: 330, y: 400, c: '#22c55e', f: 550 }, { x: 630, y: 400, c: '#facc15', f: 660 }];
game({
  id: 'i_memory', title: ['ECHO', 'الصدى'], sky: ['#1e1b4b', '#0f172a'],
  help: ['Watch the 4 pads light up and listen, then tap them in the same order. Each round adds one more note. Keys: 1 2 3 4 or arrows ← → ↑ ↓.', 'بص على الـ4 مربعات وهي بتنوّر واسمع، وبعدين دوس عليهم بنفس الترتيب. كل جولة بتزيد نغمة. الكيبورد: 1 2 3 4 أو الأسهم ← → ↑ ↓.'],
  init(G) { G.seq = []; G.lit = -1; G.lt = 0; round(G); },
  update(G, dt) {
    G.lt = Math.max(0, G.lt - dt); if (!G.lt) G.lit = -1;
    if (G.show) { G.st -= dt; if (G.st <= 0) { if (G.si >= G.seq.length) { G.show = false; G.in = 0; return; } const k = G.seq[G.si++]; G.lit = k; G.lt = 0.4; beep(P[k].f, 0.3, 'triangle'); G.st = Math.max(0.3, 0.6 - G.seq.length * 0.02); } return; }
    let k = -1;
    if (G.hit('tap')) k = P.findIndex(p => Math.abs(G.mouse.x - p.x) < 130 && Math.abs(G.mouse.y - p.y) < 100);
    const km = { left: 0, right: 1, down: 2, up: 3 }; for (const n in km) if (G.hit(n)) k = km[n];
    if (k < 0) return;
    G.lit = k; G.lt = 0.25; beep(P[k].f, 0.2, 'triangle');
    if (k !== G.seq[G.in]) { G.shake = 0.4; return G.over(T('Wrong note!', 'نغمة غلط!')); }
    if (++G.in >= G.seq.length) { G.score = G.seq.length; G.burst(480, 285, '#fde047', 20); round(G); }
  },
  draw(G, cx) {
    P.forEach((p, i) => rr(cx, p.x - 130, p.y - 100, 260, 200, 30, p.c, G.lit === i ? 6 : 0) || (G.lit !== i && rr(cx, p.x - 130, p.y - 100, 260, 200, 30, 'rgba(0,0,0,.55)', 0)));
    text(cx, G.show ? T('👀 Watch…', '👀 بص كويس…') : T('👆 Your turn', '👆 دورك'), 480, 296, 30, '#fff');
  }
});
function round(G) { G.seq.push(Math.floor(Math.random() * 4)); G.show = true; G.si = 0; G.st = 0.9; }
