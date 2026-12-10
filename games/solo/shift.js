// INDIE 3) SHAPESHIFTER · المتحوّل — a human who turns into animals. Bird over gaps, elephant through walls, cheetah under low branches. Bosses need the animal they are weak to.
import { game, T, beep, blob, rr, tri, text } from '../arcade/arcade.js';
const md = (a, m) => ((a % m) + m) % m;
const GY = 420, A = { a: ['🐦', 0], b: ['🐘', 1], c: ['🐆', 2] }, NEED = ['🐦', '🐘', '🐆'];
game({
  id: 'i_shift', title: ['SHAPESHIFTER', 'المتحوّل'], sky: ['#0ea5e9', '#bbf7d0'],
  keys: [['Digit1', 'a'], ['Digit2', 'b'], ['Digit3', 'c'], ['KeyL', 'c']],
  help: ['You are a human who turns into animals. 🐦 bird flies over holes, 🐘 elephant smashes walls, 🐆 cheetah slides under low branches. Bosses 👹 show the animal they are weak to — be it when they reach you. Keys: 1 2 3.', 'انت بني آدم بيتحوّل لحيوانات. 🐦 العصفورة بتطير فوق الحفر، 🐘 الفيل بيكسر الحيطان، 🐆 الفهد بيعدّي تحت الفروع الواطية. البوسات 👹 مكتوب فوقهم الحيوان اللي بيهزمهم — اتحوّل له لما يوصلك. الكيبورد: 1 2 3.'],
  btns: [{ k: 'a', label: ['🐦', '🐦'], col: '#38bdf8' }, { k: 'b', label: ['🐘', '🐘'], col: '#94a3b8' }, { k: 'c', label: ['🐆', '🐆'], col: '#f59e0b' }],
  init(G) { G.f = -1; G.ft = 0; G.o = []; G.next = 1.2; G.lives = 3; G.inv = 0; },
  update(G, dt) {
    for (const k of ['a', 'b', 'c']) if (G.hit(k)) { G.f = A[k][1]; G.ft = 1.1; beep(400 + G.f * 150, 0.07, 'triangle'); G.burst(200, GY - 60, '#fff', 8); }
    G.ft -= dt; if (G.ft <= 0) G.f = -1;   // back to human after a moment
    G.inv -= dt; const sp = 300 + G.t * 6; G.next -= dt;
    if (G.next <= 0) { G.next = Math.max(0.7, 1.6 - G.t * 0.015); const boss = G.t > 8 && Math.random() < 0.22; G.o.push({ x: 1000, k: Math.floor(Math.random() * 3), boss }); }
    G.o.forEach(o => { o.x -= sp * dt;
      if (!o.done && o.x < 230) { o.done = true;
        if (G.f === o.k) { G.score += o.boss ? 5 : 1; beep(o.boss ? 880 : 660, 0.08, 'square'); G.burst(o.x, GY - 60, o.boss ? '#f43f5e' : '#fde047', o.boss ? 26 : 10); o.dead = true; }
        else if (G.inv <= 0) { G.lives--; G.inv = 1; G.shake = 0.4; beep(140, 0.2, 'sawtooth'); if (G.lives <= 0) G.over(T('You needed the ' + NEED[o.k] + '!', 'كان لازم تبقى ' + NEED[o.k] + '!')); } } });
    G.o = G.o.filter(o => o.x > -100 && !o.dead);
  },
  draw(G, cx) {
    for (let k = 0; k < 6; k++) blob(cx, md(k * 220 - G.t * 25, 1300) - 60, 120 + (k % 2) * 40, 70, 26, 'rgba(255,255,255,.8)', 0);
    rr(cx, 0, GY, 960, 120, 0, '#65a30d', 0); rr(cx, 0, GY, 960, 6, 0, '#3f6212', 0);
    G.o.forEach(o => {
      if (o.boss) { blob(cx, o.x, GY - 60, 52, 60, '#7f1d1d', 4); text(cx, '👹', o.x, GY - 48, 56); rr(cx, o.x - 34, GY - 170, 68, 46, 12, '#fff', 3); text(cx, NEED[o.k], o.x, GY - 136, 32); return; }
      if (o.k === 0) { rr(cx, o.x - 60, GY, 120, 120, 0, '#0c4a6e', 0); text(cx, '🕳️', o.x, GY - 20, 30); }
      else if (o.k === 1) { rr(cx, o.x - 26, GY - 150, 52, 150, 4, '#a8a29e', 4); for (let j = 0; j < 5; j++) rr(cx, o.x - 26, GY - 150 + j * 30, 52, 3, 0, '#57534e', 0); }
      else { rr(cx, o.x - 90, GY - 150, 180, 26, 12, '#854d0e', 4); text(cx, '🍃', o.x - 50, GY - 158, 24); text(cx, '🍃', o.x + 50, GY - 158, 24); }
    });
    if (G.inv > 0 && Math.floor(G.t * 12) % 2) return drawHud(G, cx);
    const em = G.f < 0 ? '🧍' : NEED[G.f], yy = G.f === 0 ? GY - 130 - Math.sin(G.t * 10) * 10 : G.f === 2 ? GY - 26 : GY - 46;
    text(cx, em, 200, yy, G.f === 1 ? 92 : 70);
    drawHud(G, cx);
  }
});
function drawHud(G, cx) { text(cx, '❤️'.repeat(Math.max(0, G.lives)), 40, 50, 28, '#fff', 'left'); }
