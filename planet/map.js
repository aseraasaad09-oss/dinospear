// PLANET map V01: the whole planet on one screen. Drag, pinch or wheel; close up it is painted live from the generator, so new islands show too.
import * as G from './gen.js';
import { T, esc } from './ui.js';
let cv, x, img, V = { la: 25, lo: 25, s: 4 }, live = null, job = 0, idle = 0, S = null; const D = Math.PI / 180;
const cosk = () => { const t = Math.max(0, Math.min(1, (V.s - 10) / 40)); return 1 + (Math.max(.05, Math.cos(V.la * D)) - 1) * t; };
const wrap = a => ((a + 540) % 360 + 360) % 360 - 180;
export const toXY = (la, lo) => [cv.width / 2 + wrap(lo - V.lo) * V.s * cosk() * S.dpr, cv.height / 2 - (la - V.la) * V.s * S.dpr];
export const toLL = (px, py) => [Math.max(-89, Math.min(89, V.la - (py * S.dpr - cv.height / 2) / V.s / S.dpr)), wrap(V.lo + (px * S.dpr - cv.width / 2) / V.s / cosk() / S.dpr)];
// o = {canvas, countries(), me() → [lat, lon], tap(lat, lon, country), circle() → {lat, lon, km, ok} or null}
export function open(o) {
  S = { ...o, dpr: Math.min(2, devicePixelRatio || 1) }; cv = o.canvas; x = cv.getContext('2d'); if (!img) { img = new Image(); img.onload = draw; img.src = 'map.jpg?v=V01'; } const P = new Map(); let moved = 0, pinch = 0;
  size(); if (o.look) { V.la = o.look[0]; V.lo = o.look[1]; V.s = o.look[2] || Math.max(V.s, minS()); } V.s = Math.max(minS(), V.s);
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); if (P.size === 1) moved = 0; pinch = 0; };
  cv.onpointermove = e => { const a = P.get(e.pointerId); if (!a) return; const dx = e.offsetX - a[0], dy = e.offsetY - a[1]; P.set(e.pointerId, [e.offsetX, e.offsetY]); moved += Math.abs(dx) + Math.abs(dy); if (P.size === 2) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) zoom(d / pinch, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); pinch = d; moved = 99; return; } V.lo = wrap(V.lo - dx / V.s / cosk()); V.la = Math.max(-85, Math.min(85, V.la + dy / V.s)); touch(); };
  cv.onpointerup = cv.onpointercancel = e => { P.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && moved < 8 && !P.size) { const [la, lo] = toLL(e.offsetX, e.offsetY); let hit = null; for (const c of S.countries()) { const p = toXY(c.lat, c.lon), r = Math.max(16, c.km / 111.2 * V.s); if (Math.hypot(p[0] / S.dpr - e.offsetX, p[1] / S.dpr - e.offsetY) < r && (!hit || c.km < hit.km)) hit = c; } S.tap(la, lo, hit); } };
  cv.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), e.offsetX, e.offsetY); }; onresize = null; draw(); touch();
}
const minS = () => Math.max(cv.width / S.dpr / 360, cv.height / S.dpr / 180);
export function size() { const r = cv.getBoundingClientRect(); cv.width = Math.round(r.width * S.dpr); cv.height = Math.round(r.height * S.dpr); live = null; draw(); }
export function zoom(k, px, py) { if (px == null) { px = cv.width / S.dpr / 2; py = cv.height / S.dpr / 2; } const a = toLL(px, py); V.s = Math.max(minS(), Math.min(9000, V.s * k)); const b = toLL(px, py); V.la = Math.max(-85, Math.min(85, V.la + a[0] - b[0])); V.lo = wrap(V.lo + a[1] - b[1]); touch(); }
export function look(la, lo, s) { V = { la, lo, s: Math.max(minS(), s || V.s) }; touch(); }
function touch() { job++; live = live && { ...live, old: 1 }; draw(); clearTimeout(idle); if (V.s > 16) idle = setTimeout(paint, 130); }
function paint() {                                    // the live close-up, a few rows at a time
  const id = ++job, q = 5, w = Math.ceil(cv.width / S.dpr / q * 1.5), h = Math.ceil(cv.height / S.dpr / q * 1.5), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), hs = new Float32Array(w * h), v = { ...V }, k = cosk(); let y = 0; const gm = n => 255 * Math.pow(Math.max(0, Math.min(1, n)), .4545), mpp = 111200 / v.s * q / 1.5;
  const go = () => { if (id !== job || !cv.isConnected || !cv.offsetWidth) return; const t = performance.now(); while (y < h && performance.now() - t < 11) { for (let i = 0; i < w; i++) { const la = v.la - (y + .5 - h / 2) * q / 1.5 / v.s, lo = v.lo + (i + .5 - w / 2) * q / 1.5 / v.s / k, d = G.toDir(Math.max(-90, Math.min(90, la)), lo), o = G.at(d, v.s > 400), n = y * w + i; hs[n] = o.h; let col; if (o.h < 0) { const e = Math.exp(o.h / 700), f = Math.exp(o.h / 14); col = [.02 + .05 * e + .1 * f, .1 + .22 * e + .25 * f, .24 + .22 * e + .16 * f]; } else { col = G.colour(d, o, 0); const s = Math.max(.6, Math.min(1.4, 1 + ((i ? hs[n - 1] : o.h) - o.h + (y ? hs[n - w] : o.h) - o.h) / mpp * -1.1)); col = col.map(z => z * s); } im.data[n * 4] = gm(col[0]); im.data[n * 4 + 1] = gm(col[1]); im.data[n * 4 + 2] = gm(col[2]); im.data[n * 4 + 3] = 255; } y++; }
    if (y >= h) { g.putImageData(im, 0, 0); live = { c, v, k }; draw(); } else requestAnimationFrame(go); }; go();
}
export function draw() {
  if (!cv || !S) return; const W = cv.width, H = cv.height, k = cosk(), d = S.dpr; x.fillStyle = '#0a2742'; x.fillRect(0, 0, W, H);
  if (img && img.complete && img.width) { const w = 360 * V.s * k * d, h = 180 * V.s * d, y = H / 2 - (90 - V.la) * V.s * d; let x0 = W / 2 - (V.lo + 180) * V.s * k * d; while (x0 > 0) x0 -= w; for (; x0 < W; x0 += w) x.drawImage(img, x0, y, w, h); }
  if (live && V.s > 16) { const r = V.s / live.v.s, w = W * r * (k / live.k), h = H * r, p = toXY(live.v.la, live.v.lo); x.imageSmoothingQuality = 'high'; x.drawImage(live.c, p[0] - w / 2, p[1] - h / 2, w, h); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; const lab = (s, a, b, c, z = 13) => { x.font = `800 ${z * d}px Cairo,Tahoma,sans-serif`; x.lineWidth = 4 * d; x.strokeStyle = 'rgba(5,10,30,.85)'; x.strokeText(s, a, b); x.fillStyle = c || '#fff'; x.fillText(s, a, b); };
  if (V.s > 180) for (const [m, i] of G.islandsNear(G.toDir(V.la, V.lo), Math.min(9, Math.ceil(W / d / V.s * 111 / 24) + 1))) { const p = toXY(i.lat, i.lon); lab((i.pirates ? '☠️ ' : '') + T(i.ar, i.en), p[0], p[1] - (i.r / 111200 * V.s + 10) * d, '#dff3ff', 11); }
  for (const c of S.countries()) { const p = toXY(c.lat, c.lon), r = Math.max(3, c.km / 111.2 * V.s) * d; if (p[0] < -r || p[0] > W + r || p[1] < -r || p[1] > H + r) continue; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = (c.colors && c.colors.a || '#c1121f') + '55'; x.fill(); x.lineWidth = 2 * d; x.strokeStyle = c.colors && c.colors.a || '#c1121f'; x.stroke(); if (V.s > 2.4 || c.mine) lab((c.icon || '') + ' ' + c.name, p[0], p[1] - r - 9 * d, c.mine ? '#fbbf24' : '#fff'); }
  const z = S.circle && S.circle(); if (z) { const p = toXY(z.lat, z.lon), r = Math.max(5, z.km / 111.2 * V.s) * d; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = z.ok ? 'rgba(74,222,128,.3)' : 'rgba(248,113,113,.35)'; x.fill(); x.lineWidth = 3 * d; x.strokeStyle = z.ok ? '#4ade80' : '#f87171'; x.stroke(); }
  const m = S.me && S.me(); if (m) { const p = toXY(m[0], m[1]); x.beginPath(); x.arc(p[0], p[1], 7 * d, 0, 7); x.fillStyle = '#22d3ee'; x.fill(); x.lineWidth = 3 * d; x.strokeStyle = '#fff'; x.stroke(); }
  const km = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000].find(n => n / 111.2 * V.s > 60) || 5000, w = km / 111.2 * V.s * d; x.fillStyle = '#fff'; x.fillRect(16 * d, H - 22 * d, w, 3 * d); lab(km + T(' كم', ' km'), 16 * d + w / 2, H - 34 * d, '#fff', 12);
}
