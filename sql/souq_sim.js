// plan 4.3.5: one simulated week of the farm/souq price model in sql/souq_farm_v01.sql.
// Run: node sql/souq_sim.js   (no server needed; same numbers and rules as the SQL functions)
'use strict';
const CROPS = { wheat: [5, 10, 4], tomato: [8, 30, 7], cotton: [12, 60, 11], melon: [15, 120, 16], mango: [25, 360, 30] }; // seed, grow minutes, base price
const SELL = +(process.argv[2] || 0.995); // price step per unit sold to the city (planting is ×1.01)
const M = {}; for (const k in CROPS) M[k] = { mult: 1, at: 0 };
const price = (k, t) => { const c = M[k]; c.mult = 1 + (c.mult - 1) * Math.exp(-(t - c.at) / 1440); c.at = t; return Math.max(1, Math.round(CROPS[k][2] * c.mult)); };
const nudge = (k, f) => { M[k].mult = Math.min(2, Math.max(0.5, M[k].mult * f)); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 24 players: 8 very active (check every 10-20 min, 14h a day), 8 normal (every 1-3h, 10h a day), 8 idle (twice a day)
const P = [];
for (let i = 0; i < 24; i++) P.push({ kind: i < 8 ? 'active' : i < 16 ? 'normal' : 'idle', coins: 50, plots: [null, null, null, null], next: rnd() * 60, earned: 0 });
const gap = p => p.kind === 'active' ? 10 + rnd() * 10 : p.kind === 'normal' ? 60 + rnd() * 120 : 600 + rnd() * 120;
const awake = (p, t) => { const h = (t / 60) % 24; return p.kind === 'idle' || (p.kind === 'active' ? h >= 8 && h < 22 : h >= 10 && h < 20); };
const pick = (p, t) => { // best coins per minute among crops that will be ready before the next visit-ish
  const g = p.kind === 'active' ? 15 : p.kind === 'normal' ? 120 : 720; let best = null, bv = -1;
  for (const k in CROPS) { const [s, m] = CROPS[k]; if (s > p.coins) continue; const v = (3 * price(k, t) - s) / Math.max(m, g); if (v > bv) { bv = v; best = k; } }
  return best;
};
const day = []; let lo = 9, hi = 0;
for (let t = 0; t < 7 * 1440; t++) {
  for (const p of P) {
    if (t < p.next) continue; p.next = t + gap(p); if (!awake(p, t)) continue;
    p.plots.forEach((pl, i) => {
      if (pl && t >= pl.at + CROPS[pl.k][1]) { const q = 3, pr = price(pl.k, t); p.coins += q * pr; p.earned += q * pr; nudge(pl.k, Math.pow(SELL, q)); p.plots[i] = null; }
      if (!p.plots[i]) { const k = pick(p, t); if (k) { p.coins -= CROPS[k][0]; price(k, t); nudge(k, 1.01); p.plots[i] = { k, at: t }; } }
    });
  }
  for (const k in CROPS) { const m = M[k].mult; lo = Math.min(lo, m); hi = Math.max(hi, m); }
  if (t % 1440 === 1439) day.push(Object.keys(CROPS).map(k => k + ' ' + price(k, t)).join(' · '));
}
day.forEach((d, i) => console.log('day ' + (i + 1) + ': ' + d));
const avg = k => Math.round(P.filter(p => p.kind === k).reduce((a, p) => a + p.coins, 0) / 8);
console.log('coins after a week (start 50): active ' + avg('active') + ' · normal ' + avg('normal') + ' · idle ' + avg('idle'));
console.log('price multiplier stayed between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2));
const bad = P.filter(p => p.coins < 0).length; console.log(bad ? 'FAIL: negative coins' : 'PASS: nobody went below 0');
if (bad) process.exitCode = 1;
