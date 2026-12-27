// node tools/planet/bake_map.mjs coast.raw map.raw   → 2048×1024 RGB picture of the planet for planet/map.jpg (sea depth, colours and hill shade from gen.js)
import fs from 'fs'; import * as G from '../../planet/gen.js'; G.setCoast(fs.readFileSync(process.argv[2]));
const W = 2048, H = 1024, h = new Float32Array(W * H), o = Buffer.alloc(W * H * 3), g = v => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2));
const c = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = G.toDir(90 - (y + .5) / H * 180, (x + .5) / W * 360 - 180), a = G.at(d, false); h[y * W + x] = a.is ? -3000 : a.h; const k = a.is ? { h: -3000, is: null } : a; c.push(k.h < 0 ? [.02 + .05 * Math.exp(k.h / 700), .10 + .22 * Math.exp(k.h / 700), .24 + .22 * Math.exp(k.h / 700)] : G.colour(d, k, 0)); }
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, s = h[i] < 0 ? 1 : Math.max(.55, Math.min(1.45, 1 + (h[y * W + (x + W - 1) % W] - h[y * W + (x + 1) % W]) * -.00022 - (h[Math.max(0, y - 1) * W + x] - h[Math.min(H - 1, y + 1) * W + x]) * .00022)); for (let k = 0; k < 3; k++) o[i * 3 + k] = g(c[i][k] * s); }
fs.writeFileSync(process.argv[3], o);
