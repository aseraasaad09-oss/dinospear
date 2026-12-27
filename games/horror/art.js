/* DINOSPEAR HORROR · art V01 — every wall, floor and ceiling is painted here on a canvas (no picture files),
   with a second "height" canvas that the shader uses for bumps. Also the flat paper hero and the reed cards. */
const N = 512;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rnd(seed) { let s = seed * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

// helpers: g = colour canvas, b = height canvas (grey: 128 = flat, brighter = higher)
function speck(g, n, r, col, R, big) { for (let i = 0; i < n; i++) { g.fillStyle = col(R); const w = r * (0.4 + R()), h = big ? w * (0.4 + R()) : w; g.fillRect(R() * N, R() * N, w, h); } }
function stains(g, n, R, col) {
  for (let i = 0; i < n; i++) {
    const x = R() * N, y = R() * N, r = 20 + R() * 90, P = Array.from({ length: 11 }, () => { const a = R() * 6.28, d = r * 0.55 * Math.sqrt(R()); return [Math.cos(a) * d, Math.sin(a) * d * 0.8, r * (0.16 + R() * 0.34)]; });   // a stain is many small soft drops, so it never looks like a circle
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      if (x + ox + r < 0 || x + ox - r > N || y + oy + r < 0 || y + oy - r > N) continue;
      for (const [px, py, pr] of P) { const X = x + ox + px, Y = y + oy + py, q = g.createRadialGradient(X, Y, 0, X, Y, pr); q.addColorStop(0, col(0.34)); q.addColorStop(0.55, col(0.26)); q.addColorStop(0.8, col(0.16)); q.addColorStop(1, col(0)); g.fillStyle = q; g.fillRect(X - pr, Y - pr, pr * 2, pr * 2); }
    }
  }
}
function drips(g, n, R, col, from = 0) { for (let i = 0; i < n; i++) { const x = R() * N, w = 2 + R() * 9, l = 60 + R() * 300, q = g.createLinearGradient(0, from, 0, from + l); q.addColorStop(0, col(0.9)); q.addColorStop(1, col(0)); g.fillStyle = q; g.fillRect(x, from, w, l); } }
function cracks(g, b, n, R) {
  for (let i = 0; i < n; i++) {
    let x = R() * N, y = R() * N, a = R() * 6.28; g.beginPath(); b.beginPath(); g.moveTo(x, y); b.moveTo(x, y);
    for (let k = 0; k < 14; k++) { a += (R() - 0.5) * 1.3; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); b.lineTo(x, y); }
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.4; g.stroke(); b.strokeStyle = '#222'; b.lineWidth = 2.4; b.stroke();
  }
}
const base = (g, b, c) => { g.fillStyle = c; g.fillRect(0, 0, N, N); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N); };
function weave(g, b, R, h, s, l, k = 5, n = 26000) {   // carpet
  base(g, b, hsl(h, s, l)); for (let i = 0; i < n; i++) { const x = R() * N, y = R() * N, v = R(); g.fillStyle = hsl(h + (R() - 0.5) * 10, s, l + (v - 0.5) * k * 2.4, 0.75); g.fillRect(x, y, 2, 3); b.fillStyle = `rgba(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0},.6)`; b.fillRect(x, y, 2, 3); }
}
function tiles(g, b, R, n, m, fill, grout, gw = 4, bevel = 3) {
  base(g, b, grout); b.fillStyle = '#484848'; b.fillRect(0, 0, N, N); const w = N / n, h = N / m;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    g.fillStyle = fill(R, i, j); g.fillRect(i * w + gw / 2, j * h + gw / 2, w - gw, h - gw);
    const q = g.createLinearGradient(i * w, j * h, i * w + w, j * h + h); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = q; g.fillRect(i * w + gw / 2, j * h + gw / 2, w - gw, h - gw);
    b.fillStyle = '#7a7a7a'; b.fillRect(i * w + gw / 2, j * h + gw / 2, w - gw, h - gw); b.fillStyle = '#909090'; b.fillRect(i * w + gw / 2 + bevel, j * h + gw / 2 + bevel, w - gw - bevel * 2, h - gw - bevel * 2);
  }
}
function planks(g, b, R, n, h, s, l) {
  base(g, b, hsl(h, s, l * 0.5)); const w = N / n;
  for (let i = 0; i < n; i++) { const o = R() * N; for (let k = 0; k < 2; k++) { const y = (o + k * N / 2) % N, L = l * (0.8 + R() * 0.45); for (const yy of [y, y - N]) { g.fillStyle = hsl(h + R() * 6, s, L); g.fillRect(i * w + 1, yy + 1, w - 2, N / 2 - 2); b.fillStyle = '#8c8c8c'; b.fillRect(i * w + 2, yy + 2, w - 4, N / 2 - 4); } } }
  for (let i = 0; i < 1600; i++) { const x = R() * N, y = R() * N, q = 20 + R() * 90; g.fillStyle = R() < 0.6 ? 'rgba(0,0,0,.09)' : 'rgba(255,220,170,.04)'; g.fillRect(x, y, 1, q); b.fillStyle = 'rgba(40,40,40,.25)'; b.fillRect(x, y, 1, q); }
}
function plaster(g, b, R, h, s, l) { base(g, b, hsl(h, s, l)); for (let i = 0; i < 5000; i++) { const v = R(); g.fillStyle = hsl(h, s, l + (v - 0.5) * 7, 0.35); g.fillRect(R() * N, R() * N, 3 + R() * 10, 3 + R() * 8); const q = 100 + v * 60 | 0; b.fillStyle = `rgba(${q},${q},${q},.3)`; b.fillRect(R() * N, R() * N, 2 + R() * 7, 2 + R() * 7); } }
function skirting(g, b, col, h = 44) { g.fillStyle = col; g.fillRect(0, N - h, N, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, N - h, N, 3); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, N - 4, N, 4); b.fillStyle = '#b8b8b8'; b.fillRect(0, N - h, N, h); }

/* layer name → [gloss 0..1, painter]. Wall layers span the whole wall height; floors/ceilings repeat every 2.4 m */
export const LAYERS = {
  wallYellow: [0.1, (g, b, R) => { base(g, b, '#b7a04a'); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(120,96,30,.20)' : 'rgba(235,215,130,.12)'; g.fillRect(i * 32, 0, 32, N); g.fillStyle = 'rgba(80,62,16,.30)'; g.fillRect(i * 32, 0, 1.5, N); for (let y = 0; y < 13; y++) { const o = i % 2 ? 20 : 0; g.save(); g.translate(i * 32 + 16, y * 40 + o); g.strokeStyle = 'rgba(105,82,26,.42)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, 4); g.lineTo(0, -6); g.lineTo(7, 4); g.moveTo(0, -6); g.lineTo(0, 9); g.stroke(); g.restore(); } } speck(g, 5000, 4, (r) => `rgba(60,45,10,${r() * 0.07})`, R); drips(g, 14, R, (a) => `rgba(70,50,12,${a * 0.28})`); stains(g, 4, R, (a) => `rgba(74,54,14,${a * 0.2})`); skirting(g, b, '#8c7838', 34); }],
  carpetWet: [0.12, (g, b, R) => { weave(g, b, R, 44, 34, 30, 6); stains(g, 7, R, (a) => `rgba(40,28,8,${a * 0.3})`); }],
  ceilTile: [0.05, (g, b, R) => { tiles(g, b, R, 2, 2, () => '#b9b395', '#6f6a55', 9, 5); speck(g, 9000, 3, (r) => `rgba(60,55,35,${r() * 0.45})`, R); speck(b, 6000, 3, () => 'rgba(20,20,20,.35)', R); stains(g, 4, R, (a) => `rgba(96,70,24,${a * 0.34})`); }],
  concrete: [0.1, (g, b, R) => { plaster(g, b, R, 40, 5, 38); speck(g, 9000, 3, (r) => `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.10})`, R); for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 256, N, 3); b.fillStyle = '#404040'; b.fillRect(0, i * 256, N, 4); } drips(g, 18, R, (a) => `rgba(20,18,14,${a * 0.4})`); cracks(g, b, 5, R); g.fillStyle = 'rgba(190,150,20,.5)'; g.fillRect(0, 330, N, 36); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,20,20,.6)'; g.beginPath(); g.moveTo(i * 60, 366); g.lineTo(i * 60 + 30, 366); g.lineTo(i * 60 + 56, 330); g.lineTo(i * 60 + 26, 330); g.fill(); } }],
  concFloor: [0.5, (g, b, R) => { plaster(g, b, R, 40, 4, 27); speck(g, 9000, 3, (r) => `rgba(0,0,0,${r() * 0.18})`, R); stains(g, 9, R, (a) => `rgba(8,8,8,${a * 0.42})`); cracks(g, b, 7, R); }],
  concCeil: [0.05, (g, b, R) => { plaster(g, b, R, 40, 4, 26); cracks(g, b, 4, R); stains(g, 5, R, (a) => `rgba(12,10,6,${a * 0.4})`); }],
  poolTile: [0.85, (g, b, R) => { tiles(g, b, R, 12, 12, (r, i, j) => (j === 8 ? hsl(196, 40, 46) : hsl(180 + r() * 14, 12, 74 + r() * 9)), '#7e8c88', 4, 2); drips(g, 8, R, (a) => `rgba(60,90,70,${a * 0.22})`); }],
  poolFloor: [0.85, (g, b, R) => { tiles(g, b, R, 10, 10, (r) => hsl(186 + r() * 12, 22, 60 + r() * 9), '#5e7674', 4, 2); stains(g, 4, R, (a) => `rgba(30,60,55,${a * 0.2})`); }],
  poolCeil: [0.3, (g, b, R) => { tiles(g, b, R, 6, 6, (r) => hsl(185, 10, 70 + r() * 6), '#7a8886', 4, 2); }],
  office: [0.08, (g, b, R) => { plaster(g, b, R, 205, 9, 44); g.fillStyle = 'rgba(20,26,34,.32)'; g.fillRect(0, 300, N, 212); g.fillStyle = '#23282e'; g.fillRect(0, 296, N, 7); drips(g, 9, R, (a) => `rgba(20,24,20,${a * 0.3})`); skirting(g, b, '#20252a', 30); }],
  officeFloor: [0.05, (g, b, R) => { weave(g, b, R, 215, 14, 19, 5); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(i * 128, j * 128, 128, 128); } stains(g, 5, R, (a) => `rgba(0,0,0,${a * 0.28})`); }],
  hotel: [0.2, (g, b, R) => { base(g, b, '#5c1216'); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 54 + 10; g.save(); g.translate(x, y); g.strokeStyle = 'rgba(190,130,60,.55)'; g.lineWidth = 2.5; b.save(); b.translate(x, y); b.strokeStyle = '#a8a8a8'; b.lineWidth = 4; for (const q of [g, b]) { q.beginPath(); q.moveTo(0, -24); q.bezierCurveTo(26, -8, 20, 14, 0, 24); q.bezierCurveTo(-20, 14, -26, -8, 0, -24); q.moveTo(0, -12); q.bezierCurveTo(10, -2, 8, 8, 0, 12); q.bezierCurveTo(-8, 8, -10, -2, 0, -12); q.stroke(); } g.restore(); b.restore(); } g.fillStyle = '#2a110a'; g.fillRect(0, 350, N, 162); b.fillStyle = '#9a9a9a'; b.fillRect(0, 350, N, 162); for (let i = 0; i < 4; i++) { g.fillStyle = '#38180e'; g.fillRect(i * 128 + 14, 376, 100, 96); b.fillStyle = '#6a6a6a'; b.fillRect(i * 128 + 14, 376, 100, 96); b.fillStyle = '#a4a4a4'; b.fillRect(i * 128 + 24, 386, 80, 76); } g.fillStyle = '#8a5a26'; g.fillRect(0, 346, N, 6); drips(g, 9, R, (a) => `rgba(12,2,2,${a * 0.45})`); }],
  hotelFloor: [0.05, (g, b, R) => { weave(g, b, R, 354, 52, 17, 4); g.lineWidth = 9; for (let i = -1; i < 5; i++) for (let j = -1; j < 5; j++) { g.save(); g.translate(i * 128 + 64, j * 128 + 64); g.rotate(Math.PI / 4); g.strokeStyle = 'rgba(196,140,50,.42)'; g.strokeRect(-45, -45, 90, 90); g.fillStyle = 'rgba(20,4,10,.5)'; g.fillRect(-20, -20, 40, 40); g.restore(); } }],
  darkCeil: [0.05, (g, b, R) => { plaster(g, b, R, 25, 12, 24); cracks(g, b, 6, R); stains(g, 6, R, (a) => `rgba(20,10,4,${a * 0.42})`); }],
  party: [0.15, (g, b, R) => { base(g, b, '#6b8fa8'); const c = ['#b8443a', '#c8a23a', '#4a8a4e', '#7a4a90']; for (let i = 0; i < 40; i++) { const x = R() * N, y = R() * 330, r = 9 + R() * 20; for (const o of [0, -N, N]) { g.fillStyle = c[i % 4]; g.globalAlpha = 0.75; g.beginPath(); if (i % 3) g.arc(x + o, y, r, 0, 7); else { for (let k = 0; k < 10; k++) { const a = k * 0.628, q = k % 2 ? r * 0.5 : r * 1.2; g.lineTo(x + o + Math.cos(a) * q, y + Math.sin(a) * q); } } g.fill(); g.globalAlpha = 1; } } g.fillStyle = '#a8703a'; g.fillRect(0, 372, N, 140); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b8443a' : '#c9b27a'; g.fillRect(i * 32, 380, 32, 132); } drips(g, 16, R, (a) => `rgba(20,14,8,${a * 0.5})`); stains(g, 6, R, (a) => `rgba(20,14,8,${a * 0.26})`); }],
  partyFloor: [0.45, (g, b, R) => { tiles(g, b, R, 4, 4, (r, i, j) => ((i + j) % 2 ? '#8a3a34' : '#a89a72'), '#3a3028', 4, 2); speck(g, 5000, 4, (r) => `rgba(0,0,0,${r() * 0.2})`, R); for (let i = 0; i < 160; i++) { g.save(); g.translate(R() * N, R() * N); g.rotate(R() * 6); g.fillStyle = hsl(R() * 360, 55, 46); g.fillRect(0, 0, 8, 4); g.restore(); } stains(g, 5, R, (a) => `rgba(10,6,4,${a * 0.4})`); }],
  home: [0.12, (g, b, R) => { base(g, b, '#6f7a5c'); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(220,214,170,.12)'; g.fillRect(i * 64, 0, 26, 360); for (let y = 0; y < 6; y++) { const x = i * 64 + 45, yy = y * 60 + (i % 2 ? 30 : 0) + 14; for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(170,96,84,.6)'; g.beginPath(); g.arc(x + Math.cos(k * 1.256) * 5, yy + Math.sin(k * 1.256) * 5, 4, 0, 7); g.fill(); } g.fillStyle = 'rgba(215,190,110,.8)'; g.beginPath(); g.arc(x, yy, 3, 0, 7); g.fill(); } } g.fillStyle = '#46301c'; g.fillRect(0, 360, N, 152); b.fillStyle = '#a0a0a0'; b.fillRect(0, 360, N, 152); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(i * 32, 366, 2, 146); b.fillStyle = '#404040'; b.fillRect(i * 32, 366, 3, 146); } g.fillStyle = '#5a3f26'; g.fillRect(0, 356, N, 9); drips(g, 12, R, (a) => `rgba(30,24,10,${a * 0.38})`); stains(g, 4, R, (a) => `rgba(40,30,12,${a * 0.25})`); }],
  wood: [0.35, (g, b, R) => { planks(g, b, R, 8, 24, 42, 19); stains(g, 4, R, (a) => `rgba(0,0,0,${a * 0.25})`); }],
  homeTile: [0.6, (g, b, R) => { tiles(g, b, R, 4, 4, () => '#9a8f78', '#4a4234', 4, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * 128 + 64, j * 128 + 64); g.fillStyle = 'rgba(120,44,34,.72)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(28, -34, 0, -54); g.quadraticCurveTo(-28, -34, 0, 0); g.fill(); } g.fillStyle = 'rgba(30,60,70,.8)'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); for (const [x, y] of [[-60, -60], [60, -60], [60, 60], [-60, 60]]) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); } g.restore(); } stains(g, 5, R, (a) => `rgba(20,12,4,${a * 0.28})`); }],
  museum: [0.3, (g, b, R) => { plaster(g, b, R, 160, 16, 21); g.fillStyle = 'rgba(190,150,80,.55)'; g.fillRect(0, 56, N, 5); g.fillRect(0, 66, N, 2); g.fillStyle = '#25160d'; g.fillRect(0, 380, N, 132); b.fillStyle = '#9c9c9c'; b.fillRect(0, 380, N, 132); for (let i = 0; i < 3; i++) { b.fillStyle = '#606060'; b.fillRect(i * 171 + 16, 400, 138, 82); g.fillStyle = '#301d11'; g.fillRect(i * 171 + 16, 400, 138, 82); } g.fillStyle = 'rgba(190,150,80,.55)'; g.fillRect(0, 376, N, 5); drips(g, 6, R, (a) => `rgba(0,0,0,${a * 0.3})`); }],
  marble: [0.95, (g, b, R) => { tiles(g, b, R, 2, 2, (r, i, j) => ((i + j) % 2 ? '#2b2826' : '#a59c8c'), '#1c1a18', 3, 1); for (let i = 0; i < 40; i++) { let x = R() * N, y = R() * N, a = R() * 6; g.strokeStyle = `rgba(${R() < 0.5 ? '230,220,200' : '60,50,40'},.22)`; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (R() - 0.5); x += Math.cos(a) * 20; y += Math.sin(a) * 20; g.lineTo(x, y); } g.stroke(); } }],
  hospital: [0.4, (g, b, R) => { plaster(g, b, R, 70, 8, 58); for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) { g.fillStyle = hsl(158 + R() * 8, 20, 34 + R() * 6); g.fillRect(i * 51.2 + 2, 262 + j * 50 + 2, 47.2, 46); b.fillStyle = '#9a9a9a'; b.fillRect(i * 51.2 + 2, 262 + j * 50 + 2, 47.2, 46); } g.fillStyle = '#2c4a40'; g.fillRect(0, 250, N, 12); drips(g, 22, R, (a) => `rgba(66,44,18,${a * 0.42})`); stains(g, 5, R, (a) => `rgba(70,50,20,${a * 0.28})`); cracks(g, b, 6, R); }],
  hospFloor: [0.7, (g, b, R) => { tiles(g, b, R, 4, 4, (r) => hsl(80, 7, 44 + r() * 7), '#2f322a', 4, 2); speck(g, 6000, 4, (r) => `rgba(20,16,8,${r() * 0.25})`, R); stains(g, 7, R, (a) => `rgba(34,20,8,${a * 0.34})`); }],
  metro: [0.8, (g, b, R) => { tiles(g, b, R, 8, 16, (r, i, j) => (j === 4 ? '#8a2f28' : hsl(46, 14, 72 + r() * 7)), '#6a6456', 4, 2); drips(g, 5, R, (a) => `rgba(50,40,20,${a * 0.2})`); skirting(g, b, '#3a3a3c', 40); }],
  metroFloor: [0.6, (g, b, R) => { tiles(g, b, R, 4, 4, (r) => hsl(40, 5, 36 + r() * 5), '#201f1c', 4, 2); speck(g, 9000, 3, (r) => `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.16})`, R); }],
  metroCeil: [0.1, (g, b, R) => { tiles(g, b, R, 1, 6, () => '#8c8a82', '#4a4944', 6, 4); speck(g, 3000, 3, (r) => `rgba(0,0,0,${r() * 0.14})`, R); }],
  soil: [0.12, (g, b, R) => { plaster(g, b, R, 40, 26, 13); speck(g, 5000, 7, (r) => hsl(32 + r() * 14, 25, 7 + r() * 13, 0.6), R, 1); speck(b, 4000, 8, (r) => { const v = r() * 255 | 0; return `rgba(${v},${v},${v},.4)`; }, R, 1); for (let i = 0; i < 2600; i++) { const x = R() * N, y = R() * N; g.strokeStyle = hsl(80 + R() * 34, 34, 11 + R() * 13, 0.85); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 12, y - 7 - R() * 11); g.stroke(); } }],
  mud: [0.75, (g, b, R) => { plaster(g, b, R, 34, 22, 9); stains(g, 9, R, (a) => `rgba(4,8,8,${a * 0.4})`); speck(b, 3000, 9, (r) => { const v = r() * 255 | 0; return `rgba(${v},${v},${v},.3)`; }, R, 1); }],
  hall: [0.2, (g, b, R) => { base(g, b, '#5a3a4c'); for (let i = 0; i < 8; i++) { const x = i * 64, q = g.createLinearGradient(x, 0, x + 64, 0); q.addColorStop(0, 'rgba(0,0,0,.42)'); q.addColorStop(0.5, 'rgba(255,190,200,.16)'); q.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = q; g.fillRect(x, 0, 64, N); const h = b.createLinearGradient(x, 0, x + 64, 0); h.addColorStop(0, '#303030'); h.addColorStop(0.5, '#d0d0d0'); h.addColorStop(1, '#303030'); b.fillStyle = h; b.fillRect(x, 0, 64, N); } g.fillStyle = 'rgba(200,160,80,.6)'; g.fillRect(0, 40, N, 8); drips(g, 9, R, (a) => `rgba(10,2,8,${a * 0.5})`); skirting(g, b, '#2a1a20', 36); }]
};
export const LAYER_ID = Object.fromEntries(Object.keys(LAYERS).map((k, i) => [k, i]));
const cache = {};
export function paintLayer(name) {   // → Uint8 RGBA (alpha = height)
  if (cache[name]) return cache[name];
  const c = mk(N, N), d = mk(N, N), g = c.getContext('2d', { willReadFrequently: true }), b = d.getContext('2d', { willReadFrequently: true });
  LAYERS[name][1](g, b, rnd(LAYER_ID[name] + 3));
  const A = g.getImageData(0, 0, N, N).data, B = b.getImageData(0, 0, N, N).data, o = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = (y * N + x) * 4, t = ((N - 1 - y) * N + x) * 4; o[t] = A[s]; o[t + 1] = A[s + 1]; o[t + 2] = A[s + 2]; o[t + 3] = B[s]; }
  return (cache[name] = o);
}
export function swatch(name, w = 64) { const o = paintLayer(name), c = mk(N, N), g = c.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = (y * N + x) * 4, s = ((N - 1 - y) * N + x) * 4; im.data[t] = o[s]; im.data[t + 1] = o[s + 1]; im.data[t + 2] = o[s + 2]; im.data[t + 3] = 255; } g.putImageData(im, 0, 0); const r = mk(w, w); r.getContext('2d').drawImage(c, 0, 0, w, w); return r; }
export const TEX = N;

/* the flat paper hero: 4 columns (steps) × 3 rows (front, side, back), 128 × 192 each */
export function heroSheet(col = '#2f6fb0') {
  const W = 128, H = 192, c = mk(W * 4, H * 4), g = c.getContext('2d');
  for (let r = 0; r < 3; r++) for (let f = 0; f < 4; f++) {
    g.save(); g.translate(f * W + 64, r * H + 186); g.lineJoin = g.lineCap = 'round';
    const s = [0, 1, 0, -1][f], bob = f % 2 ? -3 : 0, O = (fn, fill, lw = 9) => { g.beginPath(); fn(); g.strokeStyle = '#f4ead6'; g.lineWidth = lw; g.stroke(); g.fillStyle = fill; }, side = r === 1;
    const parts = [];
    const leg = (x, k, d) => parts.push([() => { if (side) { g.moveTo(-8, -66); g.lineTo(10, -66); g.lineTo(10 + k * 17, -8); g.lineTo(24 + k * 17, -2); g.lineTo(-6 + k * 17, -2); } else { g.rect(x - 9, -66, 18, 64 + k * 7); } g.closePath(); }, d]);
    leg(-12, s, side ? '#1c2434' : '#27324a'); leg(12, -s, '#27324a');
    const arm = (x, k) => parts.push([() => { if (side) { g.moveTo(-7, -112); g.lineTo(8, -112); g.lineTo(9 + k * 20, -66); g.lineTo(-5 + k * 20, -64); } else { g.moveTo(x, -114); g.lineTo(x + Math.sign(x) * 15, -108); g.lineTo(x + Math.sign(x) * 17, -68 + k * 8); g.lineTo(x + Math.sign(x) * 4, -66 + k * 8); } g.closePath(); }, col]);
    if (!side) { arm(-19, s); arm(19, -s); }
    parts.push([() => { g.moveTo(-23 + (side ? 6 : 0), -120); g.quadraticCurveTo(0, -128, 23 - (side ? 6 : 0), -120); g.lineTo(21, -58); g.lineTo(-21, -58); g.closePath(); }, col]);
    if (side) arm(0, -s);
    parts.push([() => g.ellipse(0, -148 + bob, 25, 28, 0, 0, 7), r === 2 ? '#231812' : '#c08a62']);
    for (const [fn, fill] of parts) { O(fn, fill); }
    for (const [fn, fill] of parts) { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = '#231812'; g.beginPath(); if (r === 2) g.ellipse(0, -150 + bob, 26, 28, 0, 0, 7); else if (side) { g.ellipse(-5, -160 + bob, 24, 18, 0, 0, 7); g.rect(-26, -160 + bob, 14, 20); } else { g.ellipse(0, -164 + bob, 26, 14, 0, 0, 7); } g.fill();
    if (r === 0) { g.fillStyle = '#fff'; for (const x of [-9, 9]) { g.beginPath(); g.ellipse(x, -146 + bob, 6, 7, 0, 0, 7); g.fill(); } g.fillStyle = '#1a1010'; for (const x of [-9, 9]) { g.beginPath(); g.arc(x, -145 + bob, 3, 0, 7); g.fill(); } g.strokeStyle = '#5a2f22'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -128 + bob, 5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    if (side) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(14, -146 + bob, 5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#1a1010'; g.beginPath(); g.arc(16, -145 + bob, 3, 0, 7); g.fill(); g.fillStyle = '#c08a62'; g.beginPath(); g.arc(26, -140 + bob, 4, 0, 7); g.fill(); }
    if (r < 2) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-14, -116, 7, 52); g.fillStyle = '#e8c36a'; g.font = '900 15px sans-serif'; }
    g.restore();
  }
  return c;
}
export function reedCard() {
  const c = mk(512, 512), g = c.getContext('2d'), R = rnd(11); g.lineCap = 'round';
  for (let i = 0; i < 120; i++) {
    const x = R() * 512, h = 260 + R() * 240, lean = (R() - 0.5) * 90, k = i / 120, col = hsl(68 + R() * 36, 32, 8 + k * 17); g.strokeStyle = col; g.lineWidth = 3 + R() * 5;
    g.beginPath(); g.moveTo(x, 520); g.quadraticCurveTo(x, 512 - h * 0.6, x + lean, 512 - h); g.stroke();
    if (i % 5 === 0) { g.fillStyle = hsl(28, 45, 14 + R() * 8); g.beginPath(); g.ellipse(x + lean, 512 - h, 6, 24, lean * 0.004, 0, 7); g.fill(); }
    if (i % 2) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, 512 - h * 0.4); g.quadraticCurveTo(x + 40 * (R() - 0.5), 512 - h * 0.7, x + 130 * (R() - 0.5), 512 - h * 0.5); g.stroke(); }
  }
  return c;
}
