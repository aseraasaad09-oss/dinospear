// INDIE 23) SAND SLIDE · التزحلق على الرمل — slide down the dunes on a board. Hold to dig into the sand going down, let go to fly off the tops.
import { game, T, beep, blob, text } from '../arcade/arcade.js';
const hill = x => 340 + Math.sin(x / 260) * 90 + Math.sin(x / 97) * 30;
game({
  id: 'i_slope', title: ['SAND SLIDE', 'التزحلق على الرمل'], sky: ['#fdba74', '#fef3c7'],
  help: ['Hold (A / Space / finger) to press down: you speed up going down a dune. Let go on the way up to fly. Land facing the slope. Too slow = the sandstorm 🌪️ catches you.', 'دوس كمان (A / Space / صباعك) عشان تضغط لتحت: بتسرع وانت نازل الكتبان. سيب وانت طالع عشان تطير. الزوبعة 🌪️ وراك: لو بطّأت أوي هتمسكك.'],
  btns: [{ k: 'a', label: ['⬇ Press', '⬇ اضغط'], col: '#c2410c' }],
  init(G) { G.x = 300; G.y = hill(300); G.vx = 260; G.vy = 0; G.air = false; G.storm = -200; G.cam = 0; },
  update(G, dt) {
    const press = G.key('a') || G.key('tap'), gy = hill(G.x), slope = (hill(G.x + 2) - hill(G.x - 2)) / 4;
    if (!G.air) { G.vx += slope * (press ? 1300 : 500) * dt; G.vx = Math.max(120, Math.min(1100, G.vx)); G.y = gy; G.vy = slope * G.vx;
      const nslope = (hill(G.x + G.vx * dt + 2) - hill(G.x + G.vx * dt - 2)) / 4; if (!press && slope < -0.15 && nslope > slope + 0.02 && G.vx > 400) { G.air = true; G.vy = slope * G.vx; beep(500, 0.06, 'triangle'); } }
    else { G.vy += (press ? 1600 : 900) * dt; G.y += G.vy * dt; if (G.y >= gy) { G.air = false; G.y = gy; const s = (hill(G.x + 2) - hill(G.x - 2)) / 4; if (s > 0) { G.score += 3; G.vx += 60; beep(900, 0.06); } else G.vx *= 0.7; } }
    G.x += G.vx * dt; G.score += G.vx * dt / 400;
    G.storm += (240 + G.t * 4) * dt; if (G.storm < G.x - 500) G.storm = G.x - 500;
    if (G.storm > G.x - 40) G.over(T('The sandstorm got you!', 'الزوبعة مسكتك!'));
    G.cam = G.x - 300;
  },
  draw(G, cx) {
    text(cx, '☀️', 840, 90, 60);
    cx.beginPath(); cx.moveTo(0, 540); for (let s = 0; s <= 960; s += 8) cx.lineTo(s, hill(G.cam + s) + 30); cx.lineTo(960, 540); cx.fillStyle = '#f59e0b'; cx.fill();
    for (let k = 0; k < 5; k++) { const wx = ((k * 330 - G.cam * 0.6) % 1650 + 1650) % 1650 - 200; text(cx, '🌵', wx, hill(G.cam + wx) + 24, 40); }
    const sx = G.storm - G.cam; cx.globalAlpha = 0.7; blob(cx, sx - 160, 300, 220, 300, '#a16207', 0); cx.globalAlpha = 1; text(cx, '🌪️', sx - 40, 340, 90);
    const s = (hill(G.x + 2) - hill(G.x - 2)) / 4; cx.save(); cx.translate(300, G.y + 24); cx.rotate(G.air ? Math.atan2(G.vy, G.vx) * 0.5 : Math.atan(s)); blob(cx, 0, 4, 36, 6, '#7c2d12', 2); text(cx, '🏄', 0, -4, 44); cx.restore();
  }
});
