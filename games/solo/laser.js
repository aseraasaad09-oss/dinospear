// INDIE 22) LASER TEMPLE · معبد الليزر — rotate the mirrors so the laser reaches the crystal. A new puzzle every level, a timer that shrinks.
import { game, T, beep, rr, text } from '../arcade/arcade.js';
const C = 80, X0 = 120, Y0 = 70, W = 9, H = 5;
game({
  id: 'i_laser', title: ['LASER TEMPLE', 'معبد الليزر'], sky: ['#422006', '#1c1917'],
  help: ['The laser 🔴 goes from the left. Tap a mirror to turn it (/ or \\). Make the beam reach the crystal 💎. Solve before the time runs out.', 'الليزر 🔴 طالع من الشمال. المس المراية عشان تلفّها (/ أو \\). خلّي الشعاع يوصل للكريستالة 💎. حِلها قبل الوقت ما يخلص.'],
  init(G) { G.lv = 0; level(G); },
  update(G, dt) {
    G.time -= dt; if (G.time <= 0) return G.over(T('Time is up!', 'الوقت خلص!'));
    if (G.hit('tap')) { const cx = Math.floor((G.mouse.x - X0) / C), cy = Math.floor((G.mouse.y - Y0) / C); const m = G.m.find(m => m.x === cx && m.y === cy); if (m) { m.d ^= 1; beep(600, 0.03, 'square', 0.03); } }
    G.path = trace(G);
    if (G.hitGem) { G.score += 5 + Math.ceil(G.time); beep(1100, 0.3, 'triangle'); G.burst(X0 + G.gem.x * C + C / 2, Y0 + G.gem.y * C + C / 2, '#67e8f9', 30); G.lv++; level(G); }
  },
  draw(G, cx) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) rr(cx, X0 + x * C + 2, Y0 + y * C + 2, C - 4, C - 4, 8, (x + y) % 2 ? '#292524' : '#3f3a36', 0);
    G.rocks.forEach(r => text(cx, '🪨', X0 + r.x * C + C / 2, Y0 + r.y * C + C / 2 + 14, 44));
    text(cx, '💎', X0 + G.gem.x * C + C / 2, Y0 + G.gem.y * C + C / 2 + 14, 44);
    G.m.forEach(m => { const x = X0 + m.x * C + C / 2, y = Y0 + m.y * C + C / 2; cx.save(); cx.translate(x, y); cx.rotate(m.d ? Math.PI / 4 : -Math.PI / 4); rr(cx, -32, -5, 64, 10, 4, '#e2e8f0', 3); cx.restore(); });
    if (G.path) { cx.beginPath(); G.path.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.strokeStyle = '#ef4444'; cx.lineWidth = 5; cx.shadowColor = '#ef4444'; cx.shadowBlur = 14; cx.stroke(); cx.shadowBlur = 0; }
    text(cx, '🔴', X0 - 30, Y0 + G.sy * C + C / 2 + 10, 30);
    text(cx, '⏱ ' + Math.ceil(G.time) + '  ·  🏛 ' + (G.lv + 1), 40, 50, 24, '#fde68a', 'left');
  }
});
// the beam walks cell by cell; mirror d=0 is "/", d=1 is "\"
function trace(G) {
  let x = 0, y = G.sy, dx = 1, dy = 0; const pts = [[X0 - 10, Y0 + y * C + C / 2]]; G.hitGem = false;
  for (let n = 0; n < 80; n++) {
    if (x < 0 || y < 0 || x >= W || y >= H) break;
    const px = X0 + x * C + C / 2, py = Y0 + y * C + C / 2;
    if (G.rocks.some(r => r.x === x && r.y === y)) { pts.push([px, py]); break; }
    if (G.gem.x === x && G.gem.y === y) { pts.push([px, py]); G.hitGem = true; break; }
    const m = G.m.find(m => m.x === x && m.y === y);
    if (m) { pts.push([px, py]); if (m.d === 0) { const t = dx; dx = -dy; dy = -t; } else { const t = dx; dx = dy; dy = t; } }
    x += dx; y += dy;
  }
  const last = pts[pts.length - 1]; if (!G.hitGem && pts.length) pts.push([last[0] + dx * C * 0.6, last[1] + dy * C * 0.6]);
  return pts;
}
// build a solvable puzzle: walk a random path with turns, put mirrors on the turns (scrambled), add rocks off the path
function level(G) {
  for (let tries = 0; tries < 200; tries++) {
    const sy = Math.floor(Math.random() * H); let x = 0, y = sy, dx = 1, dy = 0; const used = new Set([x + ',' + y]); const m = []; let ok = true;
    const turns = Math.min(2 + G.lv, 6);
    for (let t = 0; t <= turns; t++) {
      const len = 1 + Math.floor(Math.random() * 3);
      for (let s = 0; s < len; s++) { x += dx; y += dy; if (x < 0 || y < 0 || x >= W || y >= H || used.has(x + ',' + y)) { ok = false; break; } used.add(x + ',' + y); }
      if (!ok) break;
      if (t < turns) { const nd = dx ? [0, Math.random() < 0.5 ? 1 : -1] : [1, 0]; const d = (dx === 1 && nd[1] === -1) || (dy === 1 && nd[0] === -1) || (dx === -1 && nd[1] === 1) || (dy === -1 && nd[0] === 1) ? 0 : 1;
        m.push({ x, y, d, s: d }); dx = nd[0]; dy = nd[1]; }
    }
    if (!ok || m.length < 2) continue;
    G.sy = sy; G.gem = { x, y }; G.m = m.map(o => ({ x: o.x, y: o.y, d: Math.random() < 0.5 ? 0 : 1 }));
    for (let k = 0; k < Math.min(3, G.lv); k++) { const fx = Math.floor(Math.random() * W), fy = Math.floor(Math.random() * H); if (!used.has(fx + ',' + fy)) G.m.push({ x: fx, y: fy, d: Math.random() < 0.5 ? 0 : 1 }); }
    G.rocks = []; for (let k = 0; k < 3 + G.lv; k++) { const rx = Math.floor(Math.random() * W), ry = Math.floor(Math.random() * H); if (!used.has(rx + ',' + ry) && !G.m.some(o => o.x === rx && o.y === ry)) G.rocks.push({ x: rx, y: ry }); }
    G.time = Math.max(12, 30 - G.lv * 2);
    if (trace(G) && G.hitGem) { G.m.forEach(o => o.d ^= 1); if (trace(G) && G.hitGem) continue; }
    return;
  }
}
