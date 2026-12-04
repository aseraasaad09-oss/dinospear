import { DNA_MODE } from './tt_dna.js?v=V67';
// THE TEXT V07 — play modes. Every chapter of a story can be a DIFFERENT kind of game:
// chase (run from the villain) · fly · stealth (sneak past guards) · talk (story scene + questions from the story)
// puzzle (push the boxes) · boss (attack patterns) · defend (protect the place) · duo (2 players, split screen, 2 worlds)
// runMode(kind, opts) → Promise 'win' | 'quit'   (losing = try again inside the mode)

const CSS = `.ttm{position:fixed;inset:0;z-index:2147483000;background:#0b1020;color:#fff;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
.ttm canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ttm .tp{position:absolute;top:8px;left:8px;right:8px;display:flex;gap:8px;align-items:center;pointer-events:none}
.ttm .tp>*{pointer-events:auto}
.ttm button{font:inherit;border:0;border-radius:14px;cursor:pointer}
.ttm .x,.ttm .sb{background:rgba(15,23,42,.72);color:#fff;width:42px;height:42px;font-size:18px;font-weight:900;backdrop-filter:blur(6px)}
.ttm .ttl{background:rgba(15,23,42,.72);padding:9px 14px;border-radius:14px;font-size:14px;max-width:46vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ttm .hp{margin-inline-start:auto;background:rgba(15,23,42,.72);padding:8px 12px;border-radius:14px;font-size:16px;letter-spacing:1px;white-space:nowrap}
.ttm .gl{position:absolute;top:58px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.72);padding:7px 14px;border-radius:12px;font-size:14px;max-width:92vw;text-align:center;pointer-events:none}
.ttm .br{position:absolute;top:92px;left:50%;transform:translateX(-50%);width:min(360px,70vw);height:8px;background:rgba(15,23,42,.6);border-radius:9px;overflow:hidden;pointer-events:none}
.ttm .br i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#facc15);border-radius:9px;transition:width .2s}
.ttm .br.red i{background:linear-gradient(90deg,#f97316,#ef4444)}
.ttm .ms{position:absolute;top:36%;left:50%;transform:translate(-50%,-50%) scale(.9);background:rgba(15,23,42,.85);padding:12px 20px;border-radius:16px;font-size:20px;font-weight:800;opacity:0;transition:.25s;pointer-events:none;text-align:center;max-width:86vw}
.ttm .ms.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.ttm .pn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.55);padding:16px}
.ttm [hidden]{display:none!important}
.ttm .pn>div{background:#111827;border:1px solid #334155;border-radius:20px;padding:20px;max-width:520px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.5);max-height:86vh;overflow:auto}
.ttm .pn h2{margin:0 0 10px;font-size:22px}.ttm .pn p{margin:0 0 14px;line-height:1.7;color:#cbd5e1;white-space:pre-line}
.ttm .pn .bt{display:flex;gap:8px;flex-wrap:wrap}.ttm .pn .bt button{flex:1;min-width:120px;padding:13px;background:#22c55e;color:#052e16;font-weight:900;font-size:16px}
.ttm .pn .bt button.g{background:#334155;color:#fff}
.ttm .dl{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:min(680px,94vw);background:rgba(17,24,39,.94);border:1px solid #334155;border-radius:18px;padding:14px 16px}
.ttm .dl b{display:inline-block;background:#22c55e;color:#052e16;border-radius:9px;padding:2px 10px;margin-bottom:6px;font-size:13px}
.ttm .dl p{margin:4px 0 10px;font-size:17px;line-height:1.7;min-height:2.4em}
.ttm .dl .op{display:flex;flex-direction:column;gap:7px}.ttm .dl .op button{padding:11px 14px;background:#1f2937;color:#fff;text-align:start;font-size:16px;border:1px solid #374151}
.ttm .dl .op button:hover{border-color:#22c55e}.ttm .dl .op button.ok{background:#14532d;border-color:#22c55e}.ttm .dl .op button.no{background:#450a0a;border-color:#ef4444}
.ttm .tc{position:absolute;inset:0;pointer-events:none}
.ttm .joy{position:absolute;left:18px;bottom:18px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);pointer-events:auto}
.ttm .joy i{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.55)}
.ttm .tb{position:absolute;width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.3);color:#fff;font-size:24px;font-weight:900;pointer-events:auto;display:flex;align-items:center;justify-content:center}
.ttm .tb.on{background:rgba(34,197,94,.5)}
.ttm .cl{position:absolute;display:flex;gap:8px;pointer-events:none}.ttm .cl .tb{position:static;width:58px;height:58px;font-size:20px}`;

// ---------- small helpers ----------
const PAL = { forest: ['#7dd3fc', '#e0f2fe', '#4d7c0f', '#365314'], desert: ['#fbbf24', '#fef3c7', '#d97706', '#92400e'], ice: ['#7dd3fc', '#f0f9ff', '#e2e8f0', '#94a3b8'], space: ['#020617', '#312e81', '#475569', '#1e293b'], city: ['#60a5fa', '#e0e7ff', '#64748b', '#334155'], sea: ['#0ea5e9', '#e0f2fe', '#fcd34d', '#b45309'], volcano: ['#450a0a', '#f97316', '#44403c', '#1c1917'], castle: ['#818cf8', '#e0e7ff', '#78716c', '#44403c'], haunted: ['#1e1b4b', '#6d28d9', '#3f3f46', '#18181b'], cave: ['#1c1917', '#57534e', '#78716c', '#292524'], farm: ['#7dd3fc', '#fef9c3', '#65a30d', '#713f12'] };
const DARK = new Set(['space', 'haunted', 'cave', 'volcano']);
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = seed % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const shuffle = (a, R) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else g.rect(x, y, w, h); }
function shade(hex, a) { const n = parseInt(String(hex).replace('#', ''), 16); let r = n >> 16 & 255, gg = n >> 8 & 255, b = n & 255; const t = a < 0 ? 0 : 255, p = Math.abs(a); r = Math.round(r + (t - r) * p); gg = Math.round(gg + (t - gg) * p); b = Math.round(b + (t - b) * p); return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1); }
let AC = null;
function beep(f, d, type, v) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), gn = AC.createGain(); o.type = type || 'triangle'; o.frequency.value = f; gn.gain.value = v || 0.05; o.connect(gn); gn.connect(AC.destination); o.start(); gn.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.stop(AC.currentTime + d + 0.02); } catch (e) { } }
// the hero: a soft little dino (feet at x,y)
function dino(g, x, y, s, col, dir, t, o) {
  o = o || {}; g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.16, 0, 0, 7); g.fill();
  if (o.alpha != null) g.globalAlpha = o.alpha;
  if (dir < 0) g.scale(-1, 1); if (o.squash) g.scale(1.15, o.squash);
  const b = o.still ? 0 : Math.sin(t * 12) * s * 0.035, dk = shade(col, -0.28);
  if (o.wings) { g.fillStyle = shade(col, 0.35); g.beginPath(); g.ellipse(-s * 0.1, -s * 0.75 + b, s * 0.55, s * (0.18 + 0.14 * Math.sin(t * 22)), -0.5, 0, 7); g.fill(); }
  g.fillStyle = col; g.beginPath(); g.moveTo(-s * 0.35, -s * 0.55 + b); g.quadraticCurveTo(-s * 0.95, -s * 0.5, -s * 1.0, -s * 0.18); g.quadraticCurveTo(-s * 0.65, -s * 0.25, -s * 0.3, -s * 0.22); g.fill();
  g.fillStyle = dk; for (let k = 0; k < 3; k++) { const px = -s * 0.32 + k * s * 0.22; g.beginPath(); g.moveTo(px - s * 0.09, -s * 0.98 + b + k * s * 0.02); g.lineTo(px, -s * 1.16 + b); g.lineTo(px + s * 0.09, -s * 0.98 + b); g.fill(); }
  const lg = o.still ? 0 : Math.sin(t * 14) * s * 0.07; g.fillStyle = dk; rr(g, -s * 0.28, -s * 0.2 + lg, s * 0.2, s * 0.2, s * 0.06); g.fill(); rr(g, s * 0.1, -s * 0.2 - lg, s * 0.2, s * 0.2, s * 0.06); g.fill();
  g.fillStyle = col; rr(g, -s * 0.48, -s * 1.02 + b, s * 0.98, s * 0.86, s * 0.4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.ellipse(s * 0.12, -s * 0.45 + b, s * 0.26, s * 0.25, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 0.2, -s * 0.74 + b, s * 0.15, 0, 7); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(s * 0.25, -s * 0.73 + b, s * 0.075, 0, 7); g.fill();
  if (o.tool === 'sword') { g.strokeStyle = '#e5e7eb'; g.lineWidth = s * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 0.45, -s * 0.45); g.lineTo(s * 0.85, -s * 0.85); g.stroke(); }
  g.restore();
}
// a bad guy: a round blob with angry eyes (centre x,y)
function foe(g, x, y, r, col, t, o) {
  o = o || {}; g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, r * 0.95, r * 0.8, r * 0.22, 0, 0, 7); g.fill();
  const w = 1 + Math.sin(t * 6 + x) * 0.04; g.scale(w, 2 - w);
  if (o.horns) { g.fillStyle = '#fde68a'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * r * 0.35, -r * 0.7); g.lineTo(s * r * 0.7, -r * 1.35); g.lineTo(s * r * 0.75, -r * 0.55); g.fill(); }); }
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 0.35, 0, 7); g.fill();
  g.fillStyle = '#fff'; [-1, 1].forEach(s => { g.beginPath(); g.arc(s * r * 0.33, -r * 0.1, r * 0.2, 0, 7); g.fill(); });
  g.fillStyle = '#111'; [-1, 1].forEach(s => { g.beginPath(); g.arc(s * r * 0.3, -r * 0.05, r * 0.1, 0, 7); g.fill(); });
  g.strokeStyle = '#111'; g.lineWidth = Math.max(2, r * 0.09); g.lineCap = 'round'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * r * 0.55, -r * 0.42); g.lineTo(s * r * 0.15, -r * 0.28); g.stroke(); });
  if (o.dizzy) { g.font = Math.round(r * 0.7) + 'px system-ui'; g.textAlign = 'center'; g.fillText('💫', 0, -r * 1.05); }
  g.restore();
}
function star(g, x, y, r, rot, col) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col || '#facc15'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr2 = k % 2 ? r * 0.45 : r, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath(); g.fill(); g.restore(); }
function sky(S, g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, S.H); gr.addColorStop(0, top || S.pal[0]); gr.addColorStop(1, bot || S.pal[1]); g.fillStyle = gr; g.fillRect(0, 0, S.W, S.H); if (S.dark) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) { const h = hash('s' + i); g.fillRect(h % S.W, (h >> 8) % (S.H * 0.6), 2, 2); } } }
// a background thing that matches the story place
function prop(g, th, x, gy, s, k) {
  g.save(); g.translate(x, gy);
  if (th === 'desert') { g.fillStyle = '#4d7c0f'; rr(g, -s * 0.12, -s, s * 0.24, s, s * 0.12); g.fill(); rr(g, -s * 0.42, -s * 0.7, s * 0.18, s * 0.4, s * 0.09); g.fill(); rr(g, s * 0.24, -s * 0.8, s * 0.18, s * 0.45, s * 0.09); g.fill(); }
  else if (th === 'city' || th === 'space') { g.fillStyle = th === 'space' ? '#334155' : shade('#64748b', (k % 3) * 0.1); const h = s * (0.9 + (k % 4) * 0.35); rr(g, -s * 0.35, -h, s * 0.7, h, 6); g.fill(); g.fillStyle = th === 'space' ? '#22d3ee' : '#fde68a'; for (let yy = -h + 10; yy < -10; yy += 18) for (let xx = -s * 0.25; xx < s * 0.25; xx += 14) if ((xx * 7 + yy * 3 + k) % 5 > 1) g.fillRect(xx, yy, 6, 8); }
  else if (th === 'ice') { g.fillStyle = '#f8fafc'; g.beginPath(); g.moveTo(-s * 0.4, 0); g.lineTo(0, -s * 1.1); g.lineTo(s * 0.4, 0); g.fill(); g.fillStyle = '#cbd5e1'; g.beginPath(); g.moveTo(0, -s * 1.1); g.lineTo(s * 0.4, 0); g.lineTo(s * 0.1, 0); g.fill(); }
  else if (th === 'sea') { g.strokeStyle = '#92400e'; g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.1, -s * 0.5, -s * 0.05, -s); g.stroke(); g.fillStyle = '#16a34a'; for (let a = 0; a < 5; a++) { g.beginPath(); g.ellipse(-s * 0.05 + Math.cos(a * 1.3) * s * 0.3, -s + Math.sin(a * 1.3) * s * 0.1, s * 0.35, s * 0.09, a * 1.3, 0, 7); g.fill(); } }
  else if (th === 'castle') { g.fillStyle = '#78716c'; rr(g, -s * 0.3, -s * 1.2, s * 0.6, s * 1.2, 4); g.fill(); for (let c = 0; c < 3; c++) g.fillRect(-s * 0.3 + c * s * 0.24, -s * 1.32, s * 0.13, s * 0.14); g.fillStyle = '#1f2937'; rr(g, -s * 0.08, -s * 0.85, s * 0.16, s * 0.25, 6); g.fill(); }
  else if (th === 'haunted') { g.strokeStyle = '#27272a'; g.lineWidth = s * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.8); g.lineTo(-s * 0.3, -s * 1.1); g.moveTo(0, -s * 0.6); g.lineTo(s * 0.35, -s * 0.95); g.stroke(); g.fillStyle = '#52525b'; rr(g, s * 0.3, -s * 0.35, s * 0.28, s * 0.35, s * 0.12); g.fill(); }
  else if (th === 'volcano' || th === 'cave') { g.fillStyle = th === 'volcano' ? '#57534e' : '#44403c'; g.beginPath(); g.moveTo(-s * 0.45, 0); g.lineTo(-s * 0.1, -s * 0.9); g.lineTo(s * 0.1, -s * 0.6); g.lineTo(s * 0.45, 0); g.fill(); if (th === 'volcano') { g.fillStyle = '#f97316'; g.fillRect(-s * 0.12, -s * 0.88, s * 0.06, s * 0.3); } }
  else { g.fillStyle = '#7c2d12'; rr(g, -s * 0.08, -s * 0.6, s * 0.16, s * 0.6, 4); g.fill(); g.fillStyle = th === 'farm' ? '#65a30d' : shade('#16a34a', (k % 3) * 0.08); g.beginPath(); g.arc(0, -s * 0.75, s * 0.4, 0, 7); g.arc(-s * 0.25, -s * 0.6, s * 0.28, 0, 7); g.arc(s * 0.25, -s * 0.6, s * 0.28, 0, 7); g.fill(); }
  g.restore();
}

// ---------- the runner: one overlay, one loop, keyboard + touch, hearts, retry ----------
export function runMode(kind, o) {
  o = o || {};
  return new Promise(resolve => {
    const M = MODES[kind] || MODES.chase, lang = o.lang === 'en' ? 'en' : 'ar', T = (en, ar) => lang === 'en' ? en : ar;
    const root = document.createElement('div'); root.className = 'ttm'; root.dir = lang === 'en' ? 'ltr' : 'rtl';
    root.innerHTML = '<style>' + CSS + '</style><canvas></canvas><div class="tp"><button class="x" type="button" aria-label="exit">✕</button><b class="ttl"></b><button class="sb" type="button" hidden></button><span class="hp"></span></div><div class="gl"></div><div class="br"><i></i></div><div class="ms"></div><div class="tc"></div><div class="pn" hidden></div>';
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    const q = s => root.querySelector(s), cv = q('canvas'), g = cv.getContext('2d');
    const th = PAL[o.theme] ? o.theme : 'forest';
    const S = { o, T, lang, kind, root, t: 0, W: innerWidth, H: innerHeight, lvl: clamp(+(o.level || 2), 1, 3), theme: th, pal: PAL[th], dark: DARK.has(th), hp: 3, maxHp: 3, inv: 0, shake: 0, paused: true, done: false, ptr: false, px: 0, py: 0, beep, hero: o.hero || T('Hero', 'البطل'), villain: o.villain || T('The villain', 'الشرير'), friend: o.friend || T('Friend', 'صاحبك'), col: o.color || '#22c55e', item: o.item || T('the treasure', 'الكنز') };
    S.R = rng(o.seed || hash(kind + (o.title || '') + (o.text || '').slice(0, 200)));
    const touch = (matchMedia && matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window);
    q('.ttl').textContent = (o.title ? o.title + ' — ' : '') + T(M.title[0], M.title[1]);
    S.goal = t => { q('.gl').textContent = t; };
    S.prog = (p, red) => { q('.br i').style.width = Math.round(clamp(p, 0, 1) * 100) + '%'; q('.br').classList.toggle('red', !!red); };
    S.noBar = () => { q('.br').style.display = 'none'; };
    S.hearts = () => { q('.hp').textContent = '❤️'.repeat(Math.max(0, Math.ceil(S.hp))) + '🖤'.repeat(Math.max(0, S.maxHp - Math.ceil(S.hp))); };
    let msT = 0; S.say = (t, ms) => { const m = q('.ms'); m.textContent = t; m.classList.add('on'); clearTimeout(msT); msT = setTimeout(() => m.classList.remove('on'), ms || 1400); };
    S.hurt = (force) => { if (!force && (S.inv > 0 || (window.DS_ADM || {}).powerful)) return false; S.hp--; S.inv = 1.1; S.shake = 0.3; beep(140, 0.25, 'sawtooth'); S.hearts(); if (S.hp <= 0) S.lose(M.loseText ? M.loseText(S) : T('Out of hearts!', 'القلوب خلصت!')); return true; };
    S.panel = (title, text, btns) => { const p = q('.pn'); p.hidden = false; S.paused = true; p.innerHTML = '<div><h2></h2><p></p><div class="bt"></div></div>'; p.querySelector('h2').textContent = title; p.querySelector('p').textContent = text || ''; if (!text) p.querySelector('p').remove(); const bt = p.querySelector('.bt'); btns.forEach(([l, fn, gr]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; if (gr) b.className = 'g'; b.onclick = () => { p.hidden = true; S.paused = false; fn(); }; bt.appendChild(b); }); setTimeout(() => { const b = bt.querySelector('button'); if (b) b.focus(); }, 30); };
    S.win = () => { if (S.done) return; S.done = true; beep(660, 0.2); beep(990, 0.35); setTimeout(() => S.panel('🏆 ' + (o.winTitle || T('You did it!', 'عملتها!')), o.winText || '', [[T('Continue', 'كمّل'), () => finish('win')]]), 450); };
    S.lose = why => { if (S.done) return; S.done = true; setTimeout(() => S.panel('💥 ' + why, M.tip ? M.tip(S) : '', [[T('Try again', 'جرّب تاني'), restart], [T('Exit', 'اخرج'), () => finish('quit'), true]]), 350); };
    function restart() { S.done = false; S.inv = 0; S.t = 0; const dl = q('.dl'); if (dl) dl.remove(); S.R = rng((o.seed || 1) + 7); if (M.keepLevel) S.R = rng(o.seed || hash(kind)); M.init(S); S.hearts(); S.paused = false; }
    // ---- input ----
    const keys = new Set(), hit = new Set(), tb = {}, tbHit = new Set(), joy = { x: 0, y: 0 };
    const kd = e => { if (e.code === 'Escape') { finish('quit'); return; } if (e.code === 'Tab') e.preventDefault(); if (/Arrow|Space/.test(e.code) && !(e.target && e.target.tagName === 'BUTTON' && !q('.pn').hidden)) e.preventDefault(); if (!e.repeat) hit.add(e.code); keys.add(e.code); };
    const ku = e => keys.delete(e.code);
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    cv.addEventListener('pointerdown', e => { S.ptr = true; S.px = e.clientX; S.py = e.clientY; tbHit.add('ptr'); });
    const pu = () => { S.ptr = false; }; addEventListener('pointerup', pu); addEventListener('pointercancel', pu);
    cv.addEventListener('pointermove', e => { S.px = e.clientX; S.py = e.clientY; });
    function tbtn(parent, key, label, css) { const b = document.createElement('div'); b.className = 'tb'; b.textContent = label; if (css) b.style.cssText = css; parent.appendChild(b); const dn = e => { e.preventDefault(); e.stopPropagation(); tb[key] = true; tbHit.add(key); b.classList.add('on'); }, up = () => { tb[key] = false; b.classList.remove('on'); }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); return b; }
    const tc = q('.tc'); let cl1 = null, cl2 = null;
    if (touch && M.touch === 'duo') {
      cl1 = document.createElement('div'); cl1.className = 'cl'; cl2 = document.createElement('div'); cl2.className = 'cl'; tc.appendChild(cl1); tc.appendChild(cl2);
      [['l1', '◀'], ['r1', '▶'], ['j1', '⤒'], ['a1', '✋']].forEach(k => tbtn(cl1, k[0], k[1])); [['l2', '◀'], ['r2', '▶'], ['j2', '⤒'], ['a2', '✋']].forEach(k => tbtn(cl2, k[0], k[1]));
    } else if (touch && M.touch !== 'none') {
      const jb = document.createElement('div'); jb.className = 'joy'; jb.innerHTML = '<i></i>'; tc.appendChild(jb); const kn = jb.firstChild, RJ = 42; let jid = null;
      const set = e => { const r = jb.getBoundingClientRect(); let dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; const m = Math.hypot(dx, dy); if (m > RJ) { dx *= RJ / m; dy *= RJ / m; } kn.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; joy.x = dx / RJ; joy.y = dy / RJ; };
      jb.addEventListener('pointerdown', e => { e.stopPropagation(); jid = e.pointerId; jb.setPointerCapture(jid); set(e); if (joy.y < -0.6) tbHit.add('up'); if (joy.y > 0.6) tbHit.add('down'); });
      jb.addEventListener('pointermove', e => { if (e.pointerId === jid) { const oy = joy.y, ox = joy.x; set(e); if (joy.y < -0.6 && oy >= -0.6) tbHit.add('up'); if (joy.y > 0.6 && oy <= 0.6) tbHit.add('down'); if (joy.x < -0.6 && ox >= -0.6) tbHit.add('left'); if (joy.x > 0.6 && ox <= 0.6) tbHit.add('right'); } });
      const je = () => { jid = null; joy.x = joy.y = 0; kn.style.transform = ''; }; jb.addEventListener('pointerup', je); jb.addEventListener('pointercancel', je);
      const bl = M.btn || ['A', 'B'];
      if (bl[0]) tbtn(tc, 'a', bl[0], 'right:18px;bottom:24px;width:80px;height:80px');
      if (bl[1]) tbtn(tc, 'b', bl[1], 'right:108px;bottom:18px');
    }
    function inp() {
      const k = c => keys.has(c), h = c => hit.has(c);
      const x = clamp((k('KeyD') || k('ArrowRight') || tb.r ? 1 : 0) - (k('KeyA') || k('ArrowLeft') || tb.l ? 1 : 0) + joy.x, -1, 1);
      const y = clamp((k('KeyS') || k('ArrowDown') ? 1 : 0) - (k('KeyW') || k('ArrowUp') ? 1 : 0) + joy.y, -1, 1);
      const I = { x, y, a: k('Space') || k('KeyJ') || !!tb.a, b: k('KeyF') || k('KeyK') || k('KeyX') || k('KeyE') || !!tb.b, pa: h('Space') || h('KeyJ') || tbHit.has('a'), pb: h('KeyF') || h('KeyK') || h('KeyX') || h('KeyE') || tbHit.has('b'),
        up: k('KeyW') || k('ArrowUp') || joy.y < -0.6, down: k('KeyS') || k('ArrowDown') || joy.y > 0.6, pu: h('KeyW') || h('ArrowUp') || tbHit.has('up'), pd: h('KeyS') || h('ArrowDown') || tbHit.has('down'), pl: h('KeyA') || h('ArrowLeft') || tbHit.has('left'), pr: h('KeyD') || h('ArrowRight') || tbHit.has('right'),
        tab: h('Tab') || h('KeyQ'), r: h('KeyR'), n1: h('Digit1') || h('Numpad1'), n2: h('Digit2') || h('Numpad2'), n3: h('Digit3') || h('Numpad3'), ent: h('Enter') || h('NumpadEnter'), ptrHit: tbHit.has('ptr') };
      I.p1 = { x: (k('KeyD') || tb.r1 ? 1 : 0) - (k('KeyA') || tb.l1 ? 1 : 0), j: k('KeyW') || !!tb.j1, pj: h('KeyW') || tbHit.has('j1'), act: k('KeyF') || k('KeyE') || !!tb.a1, pact: h('KeyF') || h('KeyE') || tbHit.has('a1') };
      I.p2 = { x: (k('ArrowRight') || tb.r2 ? 1 : 0) - (k('ArrowLeft') || tb.l2 ? 1 : 0), j: k('ArrowUp') || !!tb.j2, pj: h('ArrowUp') || tbHit.has('j2'), act: k('Enter') || k('KeyL') || k('Slash') || k('Numpad0') || k('ShiftRight') || !!tb.a2, pact: h('Enter') || h('KeyL') || h('Slash') || h('Numpad0') || h('ShiftRight') || tbHit.has('a2') };
      I.solo = { x: clamp(I.p1.x + I.p2.x, -1, 1), j: I.p1.j || I.p2.j || k('Space'), pj: I.p1.pj || I.p2.pj || h('Space'), act: I.p1.act || I.p2.act, pact: I.p1.pact || I.p2.pact };
      return I;
    }
    // ---- loop ----
    let raf = 0, last = performance.now(), alive = true, lw = 0, lh = 0;
    function resize() { const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; if (w !== lw || h !== lh) { lw = w; lh = h; cv.width = w * d; cv.height = h * d; S.W = w; S.H = h; if (M.resize) M.resize(S); } g.setTransform(d, 0, 0, d, 0, 0); if (cl1) { const port = S.H > S.W * 1.05; cl1.style.left = '8px'; cl1.style.top = (port ? S.H / 2 - 66 : S.H - 66) + 'px'; cl2.style.right = '8px'; cl2.style.left = ''; cl2.style.top = (S.H - 66) + 'px'; } }
    function frame(now) {
      if (!alive) return; const dt = Math.min(0.033, (now - last) / 1000); last = now; resize(); const I = inp();
      if (!S.paused && !S.done) { S.t += dt; if (S.inv > 0) S.inv -= dt; M.update(S, dt, I); }
      if (S.shake > 0) S.shake -= dt;
      g.save(); if (S.shake > 0) g.translate((Math.random() - 0.5) * 10 * S.shake, (Math.random() - 0.5) * 10 * S.shake); M.draw(S, g, I); g.restore();
      hit.clear(); tbHit.clear(); raf = requestAnimationFrame(frame);
    }
    function finish(r) { if (!alive) return; alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); root.remove(); document.body.style.overflow = ''; window.DS_MODE = null; resolve(r); }
    q('.x').onclick = () => finish('quit');
    window.DS_MODE = { skip: () => S.win(), heal: () => { S.hp = S.maxHp; S.hearts(); } };
    resize(); M.init(S); S.hearts();
    S.panel((M.icon || '🎮') + ' ' + T(M.title[0], M.title[1]), M.how(S), [[T('Let\'s go!', 'يلا!'), () => { S.paused = false; if (M.start) M.start(S); }], [T('Exit', 'اخرج'), () => finish('quit'), true]]);
    raf = requestAnimationFrame(frame);
  });
}

// ========================= the modes =========================
const MODES = {};

// ---------- 1) CHASE: run from the villain (side view, auto-run) ----------
MODES.chase = {
  icon: '🏃', title: ['Run!', 'اجري!'], btn: ['⤒', '⤓'],
  how: S => S.T(S.villain + ' is chasing you!\nJump: Space / ↑ / ⤒ (twice = double jump)\nSlide under bars: ↓ / S / ⤓\nEvery hit lets it get closer.', S.villain + ' بيجري وراك!\nنط: مسافة / ↑ / ⤒ (مرتين = نطة دبل)\nاتزحلق تحت العواميد: ↓ / S / ⤓\nكل خبطة بتخليه يقرب منك.'),
  loseText: S => S.T(S.villain + ' caught you!', S.villain + ' مسكك!'),
  tip: S => S.T('Tip: rocks = jump, bars = slide, holes = jump early.', 'نصيحة: الصخرة = نط، العمود = اتزحلق، الحفرة = نط بدري.'),
  init(S) { S.st = { x: 0, sp: 260 + S.lvl * 40, goal: 6000 + S.lvl * 1600, hy: 0, vy: 0, jumps: 0, slide: 0, below: false, obs: [], coins: [], next: 700, got: 0, slow: 0 }; S.hp = S.maxHp = 6 - S.lvl; S.goal(S.T('Escape from ', 'اهرب من ') + S.villain); },
  update(S, dt, I) {
    const st = S.st, R = S.R; st.slow -= dt; st.x += st.sp * dt * (st.slow > 0 ? 0.65 : 1);
    while (st.next < st.x + S.W * 1.6) { const r = R(), type = r < 0.4 ? 'rock' : r < 0.7 ? 'bar' : 'pit', w = type === 'pit' ? 100 + S.lvl * 14 : type === 'rock' ? 46 : 54; st.obs.push({ x: st.next, type, w }); if (R() < 0.65) for (let k = 0; k < 3; k++) st.coins.push({ x: st.next + w / 2 + (k - 1) * 42, y: type === 'bar' ? -24 : -130 - (k === 1 ? 26 : 0) }); st.next += 430 + R() * 380 - S.lvl * 25; }
    st.obs = st.obs.filter(o => o.x > st.x - 400); st.coins = st.coins.filter(c => c.x > st.x - 200 && !c.got);
    const pit = st.obs.find(o => o.type === 'pit' && st.x > o.x + 12 && st.x < o.x + o.w - 12);
    if ((I.pa || I.pu || I.ptrHit) && !st.below && (st.hy >= -1 || st.jumps < 2)) { st.vy = -830; st.jumps++; st.slide = 0; beep(520 + st.jumps * 120, 0.08); }
    if ((I.down || I.b) && st.hy >= -1 && !st.below) st.slide = 0.5; else st.slide -= dt;
    st.vy += 2300 * dt; st.hy += st.vy * dt;
    if (!st.below && st.hy >= 0) { if (pit) st.below = true; else { st.hy = 0; st.vy = 0; st.jumps = 0; } }
    if (st.below && st.hy > 240) { const p = st.obs.find(o => o.type === 'pit' && st.x > o.x - 20 && st.x < o.x + o.w + 20); S.hurt(true); S.inv = 1.2; st.below = false; st.hy = -80; st.vy = 0; st.jumps = 1; if (p) st.x = p.x + p.w + 30; S.say(S.T('Fell in!', 'وقعت!'), 900); }
    const hh = st.slide > 0 ? 34 : 70;
    st.obs.forEach(o => { if (o.hit || o.type === 'pit') return; const inX = st.x + 16 > o.x && st.x - 16 < o.x + o.w; let hitIt = false; if (o.type === 'rock') hitIt = inX && st.hy > -44; else hitIt = inX && st.hy - hh < -54 && st.hy > -150; if (hitIt && S.inv <= 0) { o.hit = true; st.slow = 0.7; S.hurt(); } });
    st.coins.forEach(c => { if (Math.abs(c.x - st.x) < 28 && Math.abs(st.hy - 35 - c.y) < 42) { c.got = true; st.got++; beep(1100, 0.05); } });
    S.prog(st.x / st.goal); if (st.x >= st.goal) S.win();
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, gy = H * 0.78, hx = W * 0.32, t = S.t; sky(S, g);
    g.fillStyle = shade(S.pal[2], 0.25); g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= W; x += 20) g.lineTo(x, gy - 70 - Math.sin((x + st.x * 0.15) * 0.008) * 40); g.lineTo(W, gy); g.fill();
    const off = st.x * 0.5; for (let k = Math.floor(off / 220) - 1; k < Math.floor(off / 220) + W / 220 + 2; k++) prop(g, S.theme, k * 220 - off + (hash('p' + k) % 90), gy, 70 + hash('q' + k) % 50, k);
    g.fillStyle = S.pal[2]; g.fillRect(0, gy, W, H - gy); g.fillStyle = S.pal[3]; g.fillRect(0, gy, W, 10);
    g.fillStyle = shade(S.pal[2], -0.15); for (let x = -((st.x) % 60); x < W; x += 60) g.fillRect(x, gy + 26, 28, 6);
    st.obs.forEach(o => { const sx = hx + (o.x - st.x); if (sx < -200 || sx > W + 200) return;
      if (o.type === 'pit') { g.fillStyle = '#0b0b12'; g.fillRect(sx, gy, o.w, H - gy); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(sx, gy, 8, H - gy); }
      else if (o.type === 'rock') { g.fillStyle = '#78716c'; rr(g, sx, gy - 46, o.w, 50, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; rr(g, sx + 8, gy - 40, o.w * 0.4, 12, 6); g.fill(); }
      else { g.fillStyle = '#57534e'; g.fillRect(sx + 4, gy - 150, 8, 150); g.fillRect(sx + o.w - 12, gy - 150, 8, 150); g.fillStyle = '#a16207'; rr(g, sx - 6, gy - 150, o.w + 12, 96, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(sx, gy - 140, o.w, 8); }
    });
    st.coins.forEach(c => star(g, hx + c.x - st.x, gy + c.y + Math.sin(t * 5 + c.x) * 4, 12, t * 2));
    const cxp = hx - (60 + (S.hp / S.maxHp) * 190) + Math.sin(t * 9) * 6; g.save(); g.globalAlpha = 0.92; foe(g, cxp, gy - 58, 56, S.dark ? '#7c3aed' : '#1f2937', t, { horns: true }); g.restore();
    g.fillStyle = '#fff'; g.font = 'bold 14px system-ui'; g.textAlign = 'center'; g.fillText(S.villain, cxp, gy - 130);
    if (!(S.inv > 0 && Math.floor(t * 12) % 2)) dino(g, hx, gy + st.hy, 52, S.col, 1, t, { squash: st.slide > 0 ? 0.55 : null });
    g.fillStyle = '#fff'; g.font = 'bold 15px system-ui'; g.textAlign = 'start'; g.fillText('⭐ ' + st.got, 14, H - 16);
  }
};

// ---------- 2) FLY: fly through the gaps ----------
MODES.fly = {
  icon: '🕊️', title: ['Fly!', 'طير!'], btn: ['⤒', null],
  how: S => S.T('Hold Space / ↑ / tap the screen to fly up, let go to go down.\nFly through the gaps and grab the stars.', 'دوس مطوّل (مسافة / ↑ / الشاشة) عشان تطلع لفوق، وسيب عشان تنزل.\nعدّي من الفتحات ولمّ النجوم.'),
  init(S) { S.st = { x: 0, y: S.H * 0.45, vy: 0, sp: 230 + S.lvl * 30, goal: 4600 + S.lvl * 1300, obs: [], next: 600, got: 0 }; S.hp = S.maxHp = 6 - S.lvl; S.goal(S.T('Fly to the end of the chapter', 'طير لحد آخر الفصل')); },
  update(S, dt, I) {
    const st = S.st, R = S.R, H = S.H, up = I.a || I.up || S.ptr; st.x += st.sp * dt;
    st.vy += (up ? -1600 : 980) * dt; st.vy = clamp(st.vy, -430, 520); st.y += st.vy * dt;
    if (st.y < 70) { st.y = 70; st.vy = 0; } if (st.y > H * 0.86) { st.y = H * 0.86; st.vy = -380; S.hurt(); }
    const gap = Math.max(160, 250 - S.lvl * 28);
    while (st.next < st.x + S.W * 1.5) { st.obs.push({ x: st.next, gy: H * (0.3 + R() * 0.42), gap, star: R() < 0.8 }); st.next += 330 + R() * 120; }
    st.obs = st.obs.filter(o => o.x > st.x - 300);
    st.obs.forEach(o => { const inX = st.x + 20 > o.x && st.x - 20 < o.x + 74; if (inX && (st.y - 18 < o.gy - o.gap / 2 || st.y + 18 > o.gy + o.gap / 2) && S.inv <= 0) S.hurt(); if (o.star && Math.abs(st.x - (o.x + 37)) < 26 && Math.abs(st.y - o.gy) < 30) { o.star = false; st.got++; beep(1100, 0.05); } });
    S.prog(st.x / st.goal); if (st.x >= st.goal) S.win();
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, hx = W * 0.28, t = S.t; sky(S, g);
    g.fillStyle = S.dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.75)'; for (let k = 0; k < 7; k++) { const x = ((k * 260 - st.x * 0.3) % (W + 300) + W + 300) % (W + 300) - 150, y = 90 + (hash('c' + k) % (H * 0.5)); g.beginPath(); g.arc(x, y, 30, 0, 7); g.arc(x + 32, y - 10, 38, 0, 7); g.arc(x + 70, y, 28, 0, 7); g.fill(); }
    const cA = S.pal[2], cB = S.pal[3];
    st.obs.forEach(o => { const sx = hx + o.x - st.x; if (sx < -100 || sx > W + 100) return; g.fillStyle = cA; rr(g, sx, -20, 74, o.gy - o.gap / 2 + 20, 20); g.fill(); rr(g, sx, o.gy + o.gap / 2, 74, H, 20); g.fill(); g.fillStyle = cB; rr(g, sx - 6, o.gy - o.gap / 2 - 22, 86, 24, 10); g.fill(); rr(g, sx - 6, o.gy + o.gap / 2, 86, 24, 10); g.fill(); if (o.star) star(g, sx + 37, o.gy, 13, t * 2); });
    g.fillStyle = S.pal[2]; g.fillRect(0, H * 0.86 + 20, W, H);
    g.save(); g.translate(hx, st.y + 26); g.rotate(clamp(st.vy / 1400, -0.4, 0.45)); if (!(S.inv > 0 && Math.floor(t * 12) % 2)) dino(g, 0, 0, 50, S.col, 1, t, { wings: true }); g.restore();
    g.fillStyle = '#fff'; g.font = 'bold 15px system-ui'; g.textAlign = 'start'; g.fillText('⭐ ' + st.got, 14, H - 16);
  }
};

// ---------- 3) STEALTH: sneak past the guards, take the thing, reach the door ----------
function bfs(m, a, ok) { const H = m.length, W = m[0].length, prev = new Map(), k = (x, y) => y * W + x, qq = [a]; prev.set(k(a[0], a[1]), null); while (qq.length) { const [x, y] = qq.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k(nx, ny)) || !ok(m[ny][nx])) continue; prev.set(k(nx, ny), [x, y]); qq.push([nx, ny]); } } return { has: (x, y) => prev.has(k(x, y)), path: (x, y) => { const out = []; let c = [x, y]; if (!prev.has(k(x, y))) return out; while (c) { out.unshift(c); c = prev.get(k(c[0], c[1])); } return out; } }; }
MODES.stealth = {
  icon: '🥷', title: ['Sneak!', 'اتسلل!'], btn: [null, '🤫'], keepLevel: true,
  how: S => S.T('Get ' + S.item + ' and reach the door without being seen.\nMove: WASD / arrows / stick. Hold F / 🤫 to sneak (quieter, slower).\nBushes hide you if you stand still.', 'خد ' + S.item + ' واوصل للباب من غير ما الحراس يشوفوك.\nالحركة: WASD / الأسهم / العصاية. دوس F / 🤫 مطوّل عشان تمشي على طراطيف صوابعك.\nالشجيرات بتخبيك لو وقفت ساكت.'),
  init(S) {
    const R = S.R, C = 21, RW = 13; let m, start, exit, item, ok = false;
    for (let tr = 0; tr < 60 && !ok; tr++) {
      m = []; for (let y = 0; y < RW; y++) { const row = []; for (let x = 0; x < C; x++) row.push(x === 0 || y === 0 || x === C - 1 || y === RW - 1 ? 1 : 0); m.push(row); }
      for (let k = 0; k < 15; k++) { const w = 1 + (R() * 3 | 0), h = 1 + (R() * 3 | 0), x0 = 3 + (R() * (C - 7) | 0), y0 = 1 + (R() * (RW - 3) | 0); for (let y = y0; y < Math.min(RW - 1, y0 + h); y++) for (let x = x0; x < Math.min(C - 1, x0 + w); x++) m[y][x] = 1; }
      for (let k = 0; k < 12; k++) { const x = 2 + (R() * (C - 4) | 0), y = 1 + (R() * (RW - 2) | 0); if (!m[y][x]) m[y][x] = 2; }
      start = [1, RW >> 1]; m[start[1]][start[0]] = 0; m[start[1]][2] = m[start[1]][2] === 1 ? 0 : m[start[1]][2];
      const ey = 1 + (R() * (RW - 2) | 0); exit = [C - 1, ey]; m[ey][C - 1] = 3; m[ey][C - 2] = 0;
      const free = []; for (let y = 1; y < RW - 1; y++) for (let x = 8; x < 14; x++) if (m[y][x] === 0) free.push([x, y]); if (!free.length) continue; item = free[(R() * free.length) | 0];
      const b = bfs(m, start, v => v !== 1 && v !== 3); ok = b.has(item[0], item[1]) && b.has(C - 2, ey);
    }
    const reach = bfs(m, start, v => v !== 1 && v !== 3), cells = []; for (let y = 1; y < RW - 1; y++) for (let x = 1; x < C - 1; x++) if (m[y][x] === 0 && reach.has(x, y) && Math.abs(x - start[0]) + Math.abs(y - start[1]) > 6) cells.push([x, y]);
    const guards = []; for (let k = 0; k < 1 + S.lvl; k++) { if (!cells.length) break; const a = cells[(R() * cells.length) | 0], bb = cells[(R() * cells.length) | 0], path = bfs(m, a, v => v !== 1 && v !== 3).path(bb[0], bb[1]); if (path.length < 3) { k--; if (guards.length + cells.length < 3) break; cells.splice(cells.indexOf(a), 1); continue; } guards.push({ path, i: 0, d: 1, x: a[0] + 0.5, y: a[1] + 0.5, dir: 0, wait: 0, sp: 1.5 + S.lvl * 0.35, see: 0 }); }
    S.st = { m, C, RW, start, exit, item, guards, px: start[0] + 0.5, py: start[1] + 0.5, cp: [start[0] + 0.5, start[1] + 0.5], has: false, alert: 0, moving: false, bush: false, sneak: false };
    S.hp = S.maxHp = 4 - (S.lvl >= 3 ? 1 : 0); S.goal(S.T('Take ', 'خد ') + S.item + S.T(' — then the door', ' — وبعدين الباب')); S.prog(0, true);
  },
  update(S, dt, I) {
    const st = S.st, m = st.m; st.sneak = I.b; const sp = st.sneak ? 1.7 : 3.4; let mx = I.x, my = I.y; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    st.moving = ml > 0.15; const solid = (x, y) => { const v = (m[Math.floor(y)] || [])[Math.floor(x)]; return v === 1 || (v === 3 && !st.has) || v == null; };
    const tryMove = (nx, ny) => { const r = 0.3; return !solid(nx - r, ny - r) && !solid(nx + r, ny - r) && !solid(nx - r, ny + r) && !solid(nx + r, ny + r); };
    if (tryMove(st.px + mx * sp * dt, st.py)) st.px += mx * sp * dt; if (tryMove(st.px, st.py + my * sp * dt)) st.py += my * sp * dt;
    st.bush = m[Math.floor(st.py)][Math.floor(st.px)] === 2;
    if (!st.has && Math.hypot(st.px - st.item[0] - 0.5, st.py - st.item[1] - 0.5) < 0.6) { st.has = true; st.cp = [st.px, st.py]; beep(990, 0.2); S.say(S.T('Got it! Now the door →', 'خدته! يلا على الباب →')); S.goal(S.T('Reach the green door', 'اوصل للباب الأخضر')); }
    if (st.has && Math.floor(st.px) >= st.C - 1) { S.win(); return; }
    let seen = false;
    st.guards.forEach(gd => {
      if (gd.wait > 0) { gd.wait -= dt; gd.dir += dt * 1.6 * (gd.d); }
      else { const tgt = gd.path[gd.i], tx = tgt[0] + 0.5, ty = tgt[1] + 0.5, dx = tx - gd.x, dy = ty - gd.y, d = Math.hypot(dx, dy); if (d < 0.05) { gd.i += gd.d; if (gd.i >= gd.path.length || gd.i < 0) { gd.d *= -1; gd.i += gd.d * 2; gd.wait = 1; } } else { const s = Math.min(d, gd.sp * dt * (gd.see > 0.3 ? 0.4 : 1)); gd.x += dx / d * s; gd.y += dy / d * s; const want = Math.atan2(dy, dx); let df = want - gd.dir; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; gd.dir += df * Math.min(1, dt * 8); } }
      const dx = st.px - gd.x, dy = st.py - gd.y, d = Math.hypot(dx, dy); let range = st.sneak ? 3.3 : 4.6; if (st.bush) range = st.moving ? 1.4 : 0;
      let can = d < range; if (can) { let df = Math.atan2(dy, dx) - gd.dir; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; can = Math.abs(df) < 0.62 || d < 0.9; }
      if (can) for (let s = 0.2; s < d; s += 0.2) { const v = m[Math.floor(gd.y + dy / d * s)][Math.floor(gd.x + dx / d * s)]; if (v === 1) { can = false; break; } }
      gd.see = can ? Math.min(1, gd.see + dt * 2) : Math.max(0, gd.see - dt); if (can) { seen = true; st.alert += dt * (1.1 + (range - d) * 0.35); }
    });
    if (!seen) st.alert = Math.max(0, st.alert - dt * 0.45);
    S.prog(st.alert, true);
    if (st.alert >= 1) { st.alert = 0; st.px = st.cp[0]; st.py = st.cp[1]; S.say(S.T('Caught! Back you go…', 'اتمسكت! ارجع…'), 1200); S.hurt(true); S.inv = 1.5; }
  },
  draw(S, g) {
    const st = S.st, m = st.m, W = S.W, H = S.H, t = S.t; g.fillStyle = S.dark ? '#0f172a' : '#1f2937'; g.fillRect(0, 0, W, H);
    const ts = Math.min((W - 16) / st.C, (H - 120) / st.RW), ox = (W - st.C * ts) / 2, oy = 104 + ((H - 112) - st.RW * ts) / 2;
    const fl = S.dark ? '#334155' : shade(S.pal[2], 0.35);
    for (let y = 0; y < st.RW; y++) for (let x = 0; x < st.C; x++) { const v = m[y][x], X = ox + x * ts, Y = oy + y * ts; g.fillStyle = (x + y) % 2 ? fl : shade(fl, -0.05); g.fillRect(X, Y, ts + 1, ts + 1); }
    for (let y = 0; y < st.RW; y++) for (let x = 0; x < st.C; x++) { const v = m[y][x], X = ox + x * ts, Y = oy + y * ts;
      if (v === 1) { g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, X + 2, Y + 5, ts - 2, ts - 2, ts * 0.2); g.fill(); g.fillStyle = S.dark ? '#475569' : S.pal[3]; rr(g, X + 1, Y + 1, ts - 2, ts - 4, ts * 0.2); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, X + 3, Y + 3, ts - 6, ts * 0.3, ts * 0.12); g.fill(); }
      else if (v === 2) { g.fillStyle = '#15803d'; g.beginPath(); g.arc(X + ts * 0.3, Y + ts * 0.6, ts * 0.32, 0, 7); g.arc(X + ts * 0.7, Y + ts * 0.6, ts * 0.32, 0, 7); g.arc(X + ts * 0.5, Y + ts * 0.35, ts * 0.34, 0, 7); g.fill(); }
      else if (v === 3) { g.fillStyle = st.has ? '#22c55e' : '#b91c1c'; rr(g, X + 2, Y + 2, ts - 4, ts - 4, 6); g.fill(); g.fillStyle = '#fff'; g.font = 'bold ' + (ts * 0.55 | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText(st.has ? '🚪' : '🔒', X + ts / 2, Y + ts * 0.72); }
    }
    if (!st.has) { star(g, ox + (st.item[0] + 0.5) * ts, oy + (st.item[1] + 0.5) * ts + Math.sin(t * 4) * 3, ts * 0.36, t, '#facc15'); }
    st.guards.forEach(gd => {
      const X = ox + gd.x * ts, Y = oy + gd.y * ts; g.fillStyle = gd.see > 0.2 ? 'rgba(239,68,68,.28)' : 'rgba(250,204,21,.18)'; g.beginPath(); g.moveTo(X, Y);
      const range = st.sneak ? 3.3 : 4.6; for (let a = -0.62; a <= 0.62; a += 0.08) { const an = gd.dir + a; let L = 0; for (; L < range; L += 0.15) { const v = (m[Math.floor(gd.y + Math.sin(an) * L)] || [])[Math.floor(gd.x + Math.cos(an) * L)]; if (v === 1 || v == null) break; } g.lineTo(X + Math.cos(an) * L * ts, Y + Math.sin(an) * L * ts); } g.closePath(); g.fill();
      foe(g, X, Y, ts * 0.38, '#b91c1c', t); if (gd.see > 0.15) { g.fillStyle = gd.see > 0.6 ? '#ef4444' : '#facc15'; g.font = 'bold ' + (ts * 0.6 | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillText(gd.see > 0.6 ? '!' : '?', X, Y - ts * 0.55); }
    });
    dino(g, ox + st.px * ts, oy + st.py * ts + ts * 0.3, ts * 0.62, S.col, 1, st.moving ? t : 0, { alpha: st.bush && !st.moving ? 0.45 : 1, still: !st.moving });
  }
};

// ---------- 4) TALK: a story scene, then questions made from the chapter itself ----------
const STOP = /^(the|and|but|was|were|with|that|this|from|they|then|there|have|had|his|her|into|what|when|where|which|while|your|will|would|could|said|كان|كانت|اللي|على|في|من|إلى|الى|عشان|علشان|لكن|بس|وكان|وهو|وهي|هو|هي|ده|دي|لما|بعد|قبل|كل|حتى|لحد|عند|مع|كده|جدا|جداً|أوي|اوي|بتاع|بتاعة|يعني|أنا|انا|إنت|انت|احنا|إحنا|هما|ليه|إيه|ايه|ازاي|إزاي|فيه|كمان|خلاص|قال|قالت|وقال|وقالت|يوم|مرة|حاجة|اللى|التي|الذي|هذا|هذه|ذلك|تلك|فقط|ولكن|ثم|وبعدين)$/i;
const clean = w => String(w).replace(/^[«"“'(\[\-–—]+|[»"”'),.!?؟،:;\]\-–—…]+$/g, '');
function sentences(txt) { return String(txt || '').replace(/\s+/g, ' ').split(/(?<=[.!?؟…])\s+|\n+/).map(s => s.trim()).filter(s => s.length >= 14 && s.length <= 230); }
export function storyQuiz(chapter, story, names, R, n, T) {
  const sents = shuffle(sentences(chapter), R), pool = [...new Set((String(story || '').slice(0, 30000) + ' ' + chapter).split(/\s+/).map(clean).filter(w => w.length >= 3 && !STOP.test(w) && !/^\d+$/.test(w)))];
  const out = [], used = new Set();
  for (const s of sents) {
    if (out.length >= n) break;
    const ws = s.split(/\s+/).map(clean).filter(w => w.length >= 3 && !STOP.test(w) && !/^\d+$/.test(w) && !used.has(w)); if (!ws.length) continue;
    const ans = ws.find(w => (names || []).includes(w)) || ws.slice().sort((a, b) => b.length - a.length)[0];
    const ds = shuffle(pool.filter(p => p !== ans && Math.abs(p.length - ans.length) <= 3 && s.indexOf(p) < 0), R).slice(0, 2); if (ds.length < 2) continue;
    used.add(ans); const i = s.indexOf(ans); out.push({ q: s.slice(0, i) + ' ____ ' + s.slice(i + ans.length), a: ans, o: shuffle([ans].concat(ds), R) });
  }
  if (!out.length && names && names.length) out.push({ q: T('Who is the hero of this story?', 'مين بطل الحكاية دي؟'), a: names[0], o: shuffle([names[0]].concat(shuffle(pool.filter(p => p !== names[0]), R).slice(0, 2)), R) });
  return out;
}
MODES.talk = {
  icon: '💬', title: ['Story scene', 'مشهد من القصة'], touch: 'none',
  how: S => S.T('Read what happens, then answer questions taken from YOUR story.\nWrong answer = you lose a heart. Keys 1 2 3 also work.', 'اقرا اللي بيحصل، وبعدين جاوب على أسئلة من قصتك انت.\nالإجابة الغلط = بتخسر قلب. ممكن تدوس 1 2 3 كمان.'),
  loseText: S => S.T('Read the chapter again and retry!', 'ارجع اقرا الفصل وجرّب تاني!'),
  init(S) {
    const o = S.o, sents = sentences(o.text); S.noBar(); S.hp = S.maxHp = 3;
    S.st = { lines: sents.slice(0, 4), i: 0, phase: 'read', quiz: storyQuiz(o.text, o.story, o.names, S.R, 3, S.T), qi: 0, mood: 0 };
    if (!S.st.lines.length) S.st.lines = [String(o.text || '').slice(0, 200)];
    S.goal(S.T('Listen, then answer', 'اسمع، وبعدين جاوب'));
    const dl = document.createElement('div'); dl.className = 'dl'; dl.innerHTML = '<b></b><p></p><div class="op"></div>'; S.root.appendChild(dl); S.st.dl = dl; MODES.talk.show(S);
  },
  show(S) {
    const st = S.st, dl = st.dl, b = dl.querySelector('b'), p = dl.querySelector('p'), op = dl.querySelector('.op'); op.innerHTML = '';
    if (st.phase === 'read') {
      const line = st.lines[st.i]; const quote = /[«"“]/.test(line); b.textContent = quote ? S.friend : S.T('Story', 'الحكاية'); p.textContent = line; st.speaker = quote ? 1 : 0;
      const nb = document.createElement('button'); nb.type = 'button'; nb.textContent = (st.i < st.lines.length - 1 ? S.T('Next ▶', 'اللي بعده ◀') : S.T('Questions ▶', 'الأسئلة ◀')); nb.onclick = () => MODES.talk.next(S); op.appendChild(nb); st.btns = [nb];
    } else {
      const qz = st.quiz[st.qi]; b.textContent = S.T('Question ', 'سؤال ') + (st.qi + 1) + '/' + st.quiz.length + S.T(' — fill the gap from the story', ' — كمّل الكلمة الناقصة من القصة'); p.textContent = qz.q; st.speaker = 1;
      st.btns = qz.o.map((w, k) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = (k + 1) + '. ' + w; x.onclick = () => MODES.talk.pick(S, k); op.appendChild(x); return x; });
    }
  },
  next(S) { const st = S.st; if (st.phase === 'read') { st.i++; if (st.i >= st.lines.length) { if (!st.quiz.length) { S.win(); return; } st.phase = 'quiz'; } } MODES.talk.show(S); },
  pick(S, k) {
    const st = S.st, qz = st.quiz[st.qi]; if (S.done || st.lock) return; const b = st.btns[k];
    if (qz.o[k] === qz.a) { b.classList.add('ok'); beep(880, 0.12); beep(1320, 0.18); st.mood = 1; st.lock = true; S.say(S.T('Right! ✓', 'صح! ✓'), 700); setTimeout(() => { st.lock = false; st.qi++; if (st.qi >= st.quiz.length) S.win(); else MODES.talk.show(S); }, 650); }
    else { b.classList.add('no'); b.disabled = true; st.mood = -1; S.say(S.T('Nope — that\'s not in the story 😅', 'لأ — ده مش في القصة 😅'), 1000); S.hurt(true); }
  },
  update(S, dt, I) { const st = S.st; if (I.pa || I.ent) { if (st.phase === 'read') MODES.talk.next(S); } if (st.phase === 'quiz') { if (I.n1) MODES.talk.pick(S, 0); if (I.n2) MODES.talk.pick(S, 1); if (I.n3) MODES.talk.pick(S, 2); } st.mood *= 0.97; },
  draw(S, g) {
    const W = S.W, H = S.H, t = S.t, st = S.st, gy = H * 0.62; sky(S, g); g.fillStyle = shade(S.pal[2], 0.2); g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= W; x += 30) g.lineTo(x, gy - 50 - Math.sin(x * 0.01) * 30); g.lineTo(W, gy); g.fill();
    for (let k = 0; k < 6; k++) prop(g, S.theme, (k + 0.5) * W / 6, gy, 80 + (k % 3) * 20, k);
    g.fillStyle = S.pal[2]; g.fillRect(0, gy, W, H - gy);
    const s = Math.min(110, W * 0.16), talk = st && st.speaker, jump = st && st.mood > 0.2 ? Math.abs(Math.sin(t * 10)) * 20 : 0;
    dino(g, W * 0.3, gy + 20 - (talk ? 0 : Math.abs(Math.sin(t * 6)) * 4), s, S.col, 1, 0, { still: true });
    dino(g, W * 0.7, gy + 20 - jump - (talk ? Math.abs(Math.sin(t * 6)) * 4 : 0), s * 0.9, '#f97316', -1, 0, { still: true });
    g.fillStyle = '#fff'; g.font = 'bold 15px system-ui'; g.textAlign = 'center'; g.fillText(S.hero, W * 0.3, gy + 46); g.fillText(S.friend, W * 0.7, gy + 46);
  }
};

// ---------- 5) PUZZLE: push the boxes onto the glowing spots to open the door (always solvable) ----------
MODES.puzzle = {
  icon: '🧩', title: ['Puzzle', 'لغز'], btn: [null, '↶'], keepLevel: true,
  how: S => S.T('Push the boxes onto the glowing circles — the door opens.\nMove: WASD / arrows / stick. Undo: F / ↶. Restart: R.', 'زق الصناديق على الدواير المنورة — الباب هيفتح.\nالحركة: WASD / الأسهم / العصاية. رجوع خطوة: F / ↶. من الأول: R.'),
  init(S) {
    const R = S.R, C = 9, RW = 8, n = S.lvl >= 3 ? 3 : 2; let L = null;
    for (let tr = 0; tr < 80 && !L; tr++) {
      const m = []; for (let y = 0; y < RW; y++) { const row = []; for (let x = 0; x < C; x++) row.push(x === 0 || y === 0 || x === C - 1 || y === RW - 1 ? 1 : 0); m.push(row); }
      for (let k = 0; k < 4 + (R() * 5 | 0); k++) m[1 + (R() * (RW - 2) | 0)][1 + (R() * (C - 2) | 0)] = 1;
      const free = []; for (let y = 1; y < RW - 1; y++) for (let x = 1; x < C - 1; x++) if (!m[y][x]) free.push([x, y]); if (free.length < 22) continue;
      const b0 = bfs(m, free[0], v => v === 0); if (free.some(f => !b0.has(f[0], f[1]))) continue;
      const fr = shuffle(free, R), goals = fr.slice(0, n).map(c => c.slice()), boxes = goals.map(c => c.slice()); let p = fr[n].slice(), moved = 0;
      const isBox = (x, y) => boxes.findIndex(b => b[0] === x && b[1] === y);
      for (let it = 0; it < 500; it++) { const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][(R() * 4) | 0], nx = p[0] + dx, ny = p[1] + dy; if (m[ny][nx] || isBox(nx, ny) >= 0) continue; const bi = isBox(p[0] - dx, p[1] - dy); const old = p; p = [nx, ny]; if (bi >= 0 && R() < 0.75) { boxes[bi] = old; moved++; } }
      if (moved < 6 || boxes.some(b => goals.some(gq => gq[0] === b[0] && gq[1] === b[1]))) continue;
      const rows = []; for (let y = 1; y < RW - 1; y++) if (!m[y][C - 2]) rows.push(y); if (!rows.length) continue; const dy = rows[(R() * rows.length) | 0];
      L = { m, goals, boxes, p, door: [C - 1, dy] };
    }
    if (!L) { const m = [[1, 1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 1], [1, 1, 1, 1, 1, 1, 1]]; L = { m, goals: [[4, 2]], boxes: [[3, 2]], p: [1, 2], door: [6, 2] }; }
    S.st = { C: L.m[0].length, RW: L.m.length, m: L.m, goals: L.goals, boxes: L.boxes.map(b => b.slice()), p: L.p.slice(), door: L.door, hist: [], rep: 0, moves: 0, anim: { x: L.p[0], y: L.p[1] }, open: false };
    S.hp = S.maxHp = 1; q0(S); S.goal(S.T('Boxes on the circles → door opens', 'الصناديق على الدواير ← الباب يفتح')); S.noBar();
    function q0(S) { S.hearts = () => { S.root.querySelector('.hp').textContent = '👣 ' + (S.st ? S.st.moves : 0); }; }
  },
  update(S, dt, I) {
    const st = S.st; let d = null; st.rep -= dt;
    if (I.pl) d = [-1, 0]; else if (I.pr) d = [1, 0]; else if (I.pu) d = [0, -1]; else if (I.pd) d = [0, 1];
    else if (st.rep <= 0 && (Math.abs(I.x) > 0.6 || Math.abs(I.y) > 0.6)) d = Math.abs(I.x) > Math.abs(I.y) ? [Math.sign(I.x), 0] : [0, Math.sign(I.y)];
    if (I.r) { const h0 = st.hist[0]; if (h0) { st.p = h0.p; st.boxes = h0.b; st.hist = []; st.moves = 0; S.hearts(); } }
    if (I.pb && st.hist.length) { const h = st.hist.pop(); st.p = h.p; st.boxes = h.b; st.moves--; S.hearts(); beep(300, 0.05); }
    if (d) {
      st.rep = 0.18; const nx = st.p[0] + d[0], ny = st.p[1] + d[1], wall = (x, y) => st.m[y][x] === 1 || (x === st.door[0] && y === st.door[1] && !st.open) || (st.m[y][x] == null);
      if (st.open && nx === st.door[0] && ny === st.door[1]) { st.p = [nx, ny]; S.win(); return; }
      if (!wall(nx, ny)) { const bi = st.boxes.findIndex(b => b[0] === nx && b[1] === ny); if (bi < 0) { st.hist.push({ p: st.p, b: st.boxes.map(b => b.slice()) }); st.p = [nx, ny]; st.moves++; beep(420, 0.03); } else { const bx = nx + d[0], by = ny + d[1]; if (!wall(bx, by) && !(bx === st.door[0] && by === st.door[1]) && st.boxes.findIndex(b => b[0] === bx && b[1] === by) < 0) { st.hist.push({ p: st.p, b: st.boxes.map(b => b.slice()) }); st.boxes[bi] = [bx, by]; st.p = [nx, ny]; st.moves++; beep(220, 0.06, 'square', 0.03); } else beep(120, 0.05); } } else beep(120, 0.05);
      S.hearts(); const on = st.boxes.every(b => st.goals.some(gq => gq[0] === b[0] && gq[1] === b[1])); if (on && !st.open) { st.open = true; beep(660, 0.2); beep(990, 0.3); S.say(S.T('The door is open!', 'الباب اتفتح!')); S.goal(S.T('Go through the door', 'اخرج من الباب')); } else if (!on) st.open = false;
    }
    st.anim.x += (st.p[0] - st.anim.x) * Math.min(1, dt * 18); st.anim.y += (st.p[1] - st.anim.y) * Math.min(1, dt * 18);
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, t = S.t; g.fillStyle = S.dark ? '#0f172a' : shade(S.pal[0], -0.35); g.fillRect(0, 0, W, H);
    const ts = Math.min((W - 20) / st.C, (H - 130) / st.RW, 78), ox = (W - st.C * ts) / 2, oy = 100 + ((H - 110) - st.RW * ts) / 2;
    for (let y = 0; y < st.RW; y++) for (let x = 0; x < st.C; x++) { const X = ox + x * ts, Y = oy + y * ts, v = st.m[y][x];
      if (v === 1 && !(x === st.door[0] && y === st.door[1])) { g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, X + 2, Y + 6, ts - 3, ts - 3, ts * 0.18); g.fill(); g.fillStyle = S.dark ? '#475569' : '#a8a29e'; rr(g, X + 1, Y + 1, ts - 2, ts - 5, ts * 0.18); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, X + 4, Y + 4, ts - 8, ts * 0.25, ts * 0.1); g.fill(); }
      else if (v === 0) { g.fillStyle = (x + y) % 2 ? '#e7e5e4' : '#d6d3d1'; if (S.dark) g.fillStyle = (x + y) % 2 ? '#1e293b' : '#273449'; g.fillRect(X, Y, ts + 0.5, ts + 0.5); } }
    { const X = ox + st.door[0] * ts, Y = oy + st.door[1] * ts; g.fillStyle = st.open ? '#22c55e' : '#7f1d1d'; rr(g, X + 3, Y + 3, ts - 6, ts - 6, ts * 0.25); g.fill(); if (st.open) { g.strokeStyle = 'rgba(134,239,172,' + (0.5 + Math.sin(t * 6) * 0.3) + ')'; g.lineWidth = 4; g.stroke(); } g.font = (ts * 0.5 | 0) + 'px system-ui'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(st.open ? '🚪' : '🔒', X + ts / 2, Y + ts * 0.68); }
    st.goals.forEach(gq => { const X = ox + (gq[0] + 0.5) * ts, Y = oy + (gq[1] + 0.5) * ts; g.fillStyle = 'rgba(250,204,21,' + (0.35 + Math.sin(t * 4) * 0.15) + ')'; g.beginPath(); g.arc(X, Y, ts * 0.36, 0, 7); g.fill(); g.strokeStyle = '#facc15'; g.lineWidth = 3; g.stroke(); });
    st.boxes.forEach(b => { const X = ox + b[0] * ts, Y = oy + b[1] * ts, on = st.goals.some(gq => gq[0] === b[0] && gq[1] === b[1]); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, X + 6, Y + 9, ts - 10, ts - 10, 8); g.fill(); g.fillStyle = on ? '#eab308' : '#b45309'; rr(g, X + 5, Y + 4, ts - 10, ts - 10, 8); g.fill(); g.strokeStyle = on ? '#fef08a' : '#78350f'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + 10, Y + 9); g.lineTo(X + ts - 10, Y + ts - 11); g.moveTo(X + ts - 10, Y + 9); g.lineTo(X + 10, Y + ts - 11); g.stroke(); });
    dino(g, ox + (st.anim.x + 0.5) * ts, oy + (st.anim.y + 0.85) * ts, ts * 0.62, S.col, 1, 0, { still: true });
  }
};

// ---------- 6) BOSS: a real fight with attack patterns ----------
MODES.boss = {
  icon: '👑', title: ['Boss fight', 'معركة الزعيم'], btn: ['💨', '⚔️'],
  how: S => S.T(S.villain + ' has 3 attacks: a charge (red line), bullet rings, and ground slams (red circles).\nMove: WASD / stick · Dash: Space / 💨 · Hit: F / ⚔️\nAfter a charge it gets dizzy 💫 — hits count double!', S.villain + ' عنده 3 ضربات: هجمة جري (خط أحمر)، دواير رصاص، وخبطة في الأرض (دواير حمرا).\nالحركة: WASD / العصاية · تفادي: مسافة / 💨 · اضرب: F / ⚔️\nبعد الهجمة بيدوخ 💫 — الضربة بتتحسب مرتين!'),
  loseText: S => S.villain + S.T(' won this time…', ' كسب المرة دي…'),
  tip: S => S.T('Tip: dash through bullets — you can\'t be hit while dashing.', 'نصيحة: اعمل تفادي (💨) جوه الرصاص — وانت بتتفادى محدش يقدر يضربك.'),
  init(S) { const W = S.W, H = S.H; S.st = { px: W / 2, py: H * 0.78, bx: W / 2, by: H * 0.32, bmax: 16 + S.lvl * 7, bhp: 16 + S.lvl * 7, ph: 'idle', pt: 1.2, pi: 0, tx: 0, ty: 0, stun: 0, dash: 0, dcd: 0, acd: 0, bul: [], slams: [], shots: [], slash: 0, fx: 0, fy: -1, angry: false }; S.hp = S.maxHp = 6 - S.lvl; S.goal(S.T('Beat ', 'اهزم ') + S.villain); S.prog(1, true); },
  update(S, dt, I) {
    const st = S.st, W = S.W, H = S.H, R = S.R, sp2 = st.angry ? 1.3 : 1, top = 110, bot = H - 20, br = 50;
    let mx = I.x, my = I.y; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; } if (ml > 0.2) { st.fx = mx; st.fy = my; }
    st.dcd -= dt; st.acd -= dt; if ((I.pa) && st.dcd <= 0) { st.dash = 0.17; st.dcd = 0.7; beep(300, 0.06); }
    const spd = st.dash > 0 ? 880 : 290; st.dash -= dt; st.px = clamp(st.px + (st.dash > 0 ? st.fx : mx) * spd * dt, 24, W - 24); st.py = clamp(st.py + (st.dash > 0 ? st.fy : my) * spd * dt, top + 20, bot - 10);
    const inv = st.dash > 0; const hitMe = () => { if (!inv) S.hurt(); };
    // boss brain
    st.pt -= dt * sp2;
    if (st.ph === 'idle') { const dx = st.px - st.bx, dy = st.py - st.by, d = Math.hypot(dx, dy) || 1; st.bx += dx / d * 55 * dt; st.by += dy / d * 55 * dt; if (st.pt <= 0) { const P = ['charge', 'ring', 'slam', 'charge', 'ring']; st.ph = P[st.pi++ % P.length]; st.pt = st.ph === 'charge' ? 0.85 : st.ph === 'ring' ? 1.4 : 1.6; st.tx = st.px; st.ty = st.py; st.k = 0; if (st.ph === 'ring') beep(200, 0.3, 'sawtooth', 0.03); } }
    else if (st.ph === 'charge') { if (st.pt > 0) { st.tx = st.px; st.ty = st.py; } else { const dx = st.tx - st.bx, dy = st.ty - st.by, d = Math.hypot(dx, dy); const s = 950 * dt * sp2; if (d < s || st.bx < br || st.bx > W - br || st.by < top + br || st.by > bot - br) { st.ph = 'stun'; st.stun = 1.7; S.shake = 0.25; beep(90, 0.3, 'square', 0.05); st.bx = clamp(st.bx, br, W - br); st.by = clamp(st.by, top + br, bot - br); } else { st.bx += dx / d * s; st.by += dy / d * s; } } }
    else if (st.ph === 'ring') { const n = 12 + (st.angry ? 6 : 0) + S.lvl * 2; if ((st.k === 0 && st.pt < 1.1) || (st.k === 1 && st.pt < 0.5)) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + st.k * 0.26; st.bul.push({ x: st.bx, y: st.by, vx: Math.cos(a) * 210 * sp2, vy: Math.sin(a) * 210 * sp2 }); } st.k++; } if (st.pt <= 0) { st.ph = 'idle'; st.pt = 1.1; } }
    else if (st.ph === 'slam') { if ((st.k === 0 && st.pt < 1.5) || (st.k === 1 && st.pt < 1.05) || (st.k === 2 && st.pt < 0.6)) { st.slams.push({ x: st.px, y: st.py, t: 0.85, r: 72 }); st.k++; } if (st.pt <= 0) { st.ph = 'idle'; st.pt = 1.0; } }
    else if (st.ph === 'stun') { st.stun -= dt; if (st.stun <= 0) { st.ph = 'idle'; st.pt = 0.8; } }
    st.bul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - st.px, b.y - st.py) < 20) { b.dead = true; hitMe(); } });
    st.bul = st.bul.filter(b => !b.dead && b.x > -20 && b.x < W + 20 && b.y > 60 && b.y < H + 20);
    st.slams.forEach(s => { s.t -= dt; if (s.t <= 0 && !s.boom) { s.boom = 0.25; S.shake = 0.15; if (Math.hypot(s.x - st.px, s.y - st.py) < s.r) hitMe(); } if (s.boom) s.boom -= dt; }); st.slams = st.slams.filter(s => s.t > -0.3);
    if (st.ph !== 'stun' && Math.hypot(st.bx - st.px, st.by - st.py) < br + 16) { hitMe(); const dx = st.px - st.bx, dy = st.py - st.by, d = Math.hypot(dx, dy) || 1; st.px = clamp(st.px + dx / d * 60, 24, W - 24); st.py = clamp(st.py + dy / d * 60, top + 20, bot - 10); }
    // the hero hits
    const dmg = n => { st.bhp -= n * (st.ph === 'stun' ? 2 : 1); beep(700, 0.05); if (!st.angry && st.bhp <= st.bmax / 2) { st.angry = true; S.say(S.villain + S.T(' is angry now!', ' اتعصب!'), 1400); } S.prog(st.bhp / st.bmax, true); if (st.bhp <= 0) S.win(); };
    if (I.pb && st.acd <= 0) { if (S.o.attack === 'shoot') { st.acd = 0.22; const dx = st.bx - st.px, dy = st.by - st.py, d = Math.hypot(dx, dy) || 1; st.shots.push({ x: st.px, y: st.py - 20, vx: dx / d * 640, vy: dy / d * 640 }); beep(900, 0.03); } else { st.acd = 0.32; st.slash = 0.18; if (Math.hypot(st.bx - st.px, st.by - st.py) < br + 70) dmg(1); else beep(250, 0.04); } }
    st.slash -= dt; st.shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; if (Math.hypot(s.x - st.bx, s.y - st.by) < br) { s.dead = true; dmg(1); } }); st.shots = st.shots.filter(s => !s.dead && s.x > -20 && s.x < W + 20 && s.y > 0 && s.y < H);
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, t = S.t; sky(S, g, shade(S.pal[0], -0.3), S.pal[3]);
    g.fillStyle = S.dark ? '#1e293b' : shade(S.pal[2], 0.15); rr(g, 10, 104, W - 20, H - 114, 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 4; g.stroke();
    st.slams.forEach(s => { if (s.boom) { g.fillStyle = 'rgba(251,146,60,.6)'; g.beginPath(); g.arc(s.x, s.y, s.r * 1.1, 0, 7); g.fill(); } else if (s.t > 0) { g.fillStyle = 'rgba(239,68,68,' + (0.15 + (1 - s.t / 0.85) * 0.35) + ')'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, s.r * (1 - s.t / 0.85), 0, 7); g.stroke(); } });
    if (st.ph === 'charge' && st.pt > 0) { g.strokeStyle = 'rgba(239,68,68,.7)'; g.lineWidth = 10; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(st.bx, st.by); g.lineTo(st.tx, st.ty); g.stroke(); g.setLineDash([]); }
    foe(g, st.bx, st.by, 50, st.ph === 'stun' ? '#a855f7' : st.angry ? '#dc2626' : '#7f1d1d', t, { horns: true, dizzy: st.ph === 'stun' });
    g.fillStyle = '#fff'; g.font = 'bold 14px system-ui'; g.textAlign = 'center'; g.fillText(S.villain, st.bx, st.by - 70);
    st.bul.forEach(b => { g.fillStyle = '#fb7185'; g.beginPath(); g.arc(b.x, b.y, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - 2, b.y - 2, 3, 0, 7); g.fill(); });
    st.shots.forEach(s => { g.fillStyle = '#fde047'; g.beginPath(); g.arc(s.x, s.y, 6, 0, 7); g.fill(); });
    if (st.dash > 0) { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(st.px, st.py - 20, 30, 0, 7); g.fill(); }
    if (!(S.inv > 0 && Math.floor(t * 12) % 2)) dino(g, st.px, st.py + 12, 46, S.col, st.fx < 0 ? -1 : 1, t, { tool: S.o.attack === 'shoot' ? null : 'sword' });
    if (st.slash > 0) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); const a = Math.atan2(st.by - st.py, st.bx - st.px); g.arc(st.px, st.py - 14, 64, a - 0.9, a + 0.9); g.stroke(); }
  }
};

// ---------- 7) DEFEND: protect the place and your friend from waves ----------
MODES.defend = {
  icon: '🛡️', title: ['Defend!', 'احمي المكان!'], btn: ['💥', '⚔️'],
  how: S => S.T('Monsters are coming for ' + S.friend + '\'s home. Protect it for 3 waves!\nMove: WASD / stick · Hit: F / ⚔️ · Shock wave: Space / 💥 (wait for it to charge)', 'الوحوش جاية على بيت ' + S.friend + '. احميه 3 موجات!\nالحركة: WASD / العصاية · اضرب: F / ⚔️ · موجة صدمة: مسافة / 💥 (استنى لما تتشحن)'),
  loseText: S => S.T('The home fell…', 'البيت وقع…'),
  init(S) { S.st = { px: S.W / 2, py: S.H * 0.7, wave: 0, left: 0, spawnT: 1.5, en: [], acd: 0, scd: 0, ring: 0, slash: 0, fx: 1, fy: 0, shots: [], between: 1.5 }; S.hp = S.maxHp = 10 - S.lvl * 2; S.goal(S.T('Wave 1 / 3', 'الموجة 1 / 3')); },
  update(S, dt, I) {
    const st = S.st, W = S.W, H = S.H, R = S.R, bx = W / 2, by = H * 0.52;
    if (st.left <= 0 && !st.en.length) { st.between -= dt; if (st.between <= 0) { if (st.wave >= 3) { S.win(); return; } st.wave++; st.left = 6 + st.wave * 4 + S.lvl * 2; st.between = 2.2; S.say(S.T('Wave ', 'الموجة ') + st.wave + ' / 3', 1200); S.goal(S.T('Wave ', 'الموجة ') + st.wave + ' / 3'); } }
    st.spawnT -= dt; if (st.left > 0 && st.spawnT <= 0) { st.spawnT = Math.max(0.35, 0.9 - st.wave * 0.12); st.left--; const side = (R() * 4) | 0, x = side === 0 ? -20 : side === 1 ? W + 20 : R() * W, y = side === 2 ? 90 : side === 3 ? H + 20 : 100 + R() * (H - 100); const big = st.wave >= 3 && R() < 0.2, fast = st.wave >= 2 && R() < 0.25; st.en.push({ x, y, hp: big ? 4 : 1, r: big ? 26 : fast ? 13 : 17, sp: (big ? 40 : fast ? 110 : 62) + st.wave * 10 + S.lvl * 8 }); }
    let mx = I.x, my = I.y; const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; } if (ml > 0.2) { st.fx = mx; st.fy = my; }
    st.px = clamp(st.px + mx * 280 * dt, 20, W - 20); st.py = clamp(st.py + my * 280 * dt, 100, H - 16);
    st.acd -= dt; st.scd -= dt; st.ring -= dt; st.slash -= dt;
    if (I.pb && st.acd <= 0) { if (S.o.attack === 'shoot') { st.acd = 0.2; let tg = null, bd = 380; st.en.forEach(e => { const d = Math.hypot(e.x - st.px, e.y - st.py); if (d < bd) { bd = d; tg = e; } }); const dx = tg ? tg.x - st.px : st.fx, dy = tg ? tg.y - st.py : st.fy, d = Math.hypot(dx, dy) || 1; st.shots.push({ x: st.px, y: st.py - 18, vx: dx / d * 620, vy: dy / d * 620 }); beep(900, 0.03); } else { st.acd = 0.28; st.slash = 0.16; st.en.forEach(e => { if (Math.hypot(e.x - st.px, e.y - st.py) < 70 + e.r) { e.hp--; e.x += (e.x - st.px) * 0.5; e.y += (e.y - st.py) * 0.5; } }); beep(500, 0.04); } }
    if (I.pa && st.scd <= 0) { st.scd = 6; st.ring = 0.35; beep(160, 0.4, 'sawtooth', 0.05); S.shake = 0.2; st.en.forEach(e => { const d = Math.hypot(e.x - st.px, e.y - st.py); if (d < 170) { e.hp -= 2; e.x += (e.x - st.px) / (d || 1) * 120; e.y += (e.y - st.py) / (d || 1) * 120; } }); }
    st.shots.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; st.en.forEach(e => { if (!s.dead && Math.hypot(e.x - s.x, e.y - s.y) < e.r + 6) { e.hp--; s.dead = true; } }); }); st.shots = st.shots.filter(s => !s.dead && s.x > 0 && s.x < W && s.y > 0 && s.y < H);
    st.en.forEach(e => { const dx = bx - e.x, dy = by - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * e.sp * dt; e.y += dy / d * e.sp * dt; const pd = Math.hypot(e.x - st.px, e.y - st.py); if (pd < e.r + 18) { e.x += (e.x - st.px) / pd * 4; e.y += (e.y - st.py) / pd * 4; } if (d < 44) { e.hp = 0; e.ate = true; S.hurt(true); } });
    st.en = st.en.filter(e => e.hp > 0);
    S.prog(st.wave ? 1 - (st.left + st.en.length) / (6 + st.wave * 4 + S.lvl * 2) : 0);
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, t = S.t, bx = W / 2, by = H * 0.52; g.fillStyle = S.dark ? '#1e293b' : shade(S.pal[2], 0.25); g.fillRect(0, 0, W, H);
    for (let k = 0; k < 14; k++) { const h = hash('d' + k); prop(g, S.theme, h % W, 120 + (h >> 9) % (H - 140), 40, k); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(bx, by + 34, 60, 16, 0, 0, 7); g.fill();
    g.fillStyle = '#b45309'; rr(g, bx - 46, by - 20, 92, 56, 10); g.fill(); g.fillStyle = '#dc2626'; g.beginPath(); g.moveTo(bx - 58, by - 16); g.lineTo(bx, by - 62); g.lineTo(bx + 58, by - 16); g.fill(); g.fillStyle = '#fde68a'; rr(g, bx - 12, by + 4, 24, 32, 6); g.fill();
    dino(g, bx + 62, by + 36, 30, '#f97316', -1, t * 0.5, {}); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText(S.friend, bx + 62, by + 54);
    st.en.forEach(e => foe(g, e.x, e.y, e.r, e.r > 20 ? '#7c3aed' : e.r < 15 ? '#ea580c' : '#dc2626', t));
    st.shots.forEach(s => { g.fillStyle = '#fde047'; g.beginPath(); g.arc(s.x, s.y, 6, 0, 7); g.fill(); });
    if (st.ring > 0) { g.strokeStyle = 'rgba(255,255,255,' + st.ring * 2.5 + ')'; g.lineWidth = 8; g.beginPath(); g.arc(st.px, st.py - 14, 170 * (1 - st.ring / 0.35), 0, 7); g.stroke(); }
    dino(g, st.px, st.py + 10, 44, S.col, st.fx < 0 ? -1 : 1, t, { tool: S.o.attack === 'shoot' ? null : 'sword' });
    if (st.slash > 0) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.arc(st.px, st.py - 14, 66, 0, 6.283); g.stroke(); }
    g.fillStyle = st.scd <= 0 ? '#22c55e' : '#475569'; rr(g, 12, H - 34, 120, 20, 10); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText(st.scd <= 0 ? S.T('💥 READY', '💥 جاهزة') : '💥 ' + Math.ceil(st.scd), 72, H - 20);
  }
};

// ---------- 8) DUO: two players, split screen, two different worlds that need each other ----------
const TS = 40, GY = 9 * TS, WH = 12 * TS;
const IDC = ['#f472b6', '#facc15', '#34d399', '#60a5fa', '#fb923c', '#c084fc'];
function side0() { return { rects: [], gates: [], plates: [], levers: [], bridges: [], ghosts: [], spikes: [], posts: [], checks: [0], exit: null, W: 0, cores: [], drops: [] }; }
function ground(s, x0, x1) { s.rects.push({ x: x0, y: GY, w: x1 - x0, h: WH - GY + 300 }); }
function section(s, x, len, R, put) { // a stretch of ground with a small jump and maybe a thing (plate / lever / post) on it
  const end = x + len * TS; s.checks.push(x + 10);
  if (len >= 9 && R() < 0.75) { const p0 = x + (3 + (R() * (len - 7) | 0)) * TS; ground(s, x, p0); ground(s, p0 + 2 * TS, end); if (R() < 0.5) s.rects.push({ x: p0 + TS * 0.25, y: GY - 2.6 * TS, w: TS * 1.5, h: 14, thin: true }); }
  else ground(s, x, end);
  if (R() < 0.6) s.rects.push({ x: x + 2 * TS, y: GY - 2.4 * TS, w: TS * 2.5, h: 14, thin: true });
  if (put) put(end - 3 * TS); return end;
}
function gate(s, x, id) { s.gates.push({ x: x + 6, y: -200, w: TS - 12, h: GY + 200, id }); }
function buildDuo(S, v) {
  const R = S.R, A = side0(), B = side0(); let xa = 0, xb = 0; const L = 4 + S.lvl * 2;
  if (v === 'plates' || v === 'lever') {
    // a chain: each one opens the way for the other, step by step
    const steps = 3 + (S.lvl >= 2 ? 1 : 0), PL = v === 'plates';
    const thing = (s, id) => x => { if (PL) s.plates.push({ x, y: GY - 6, w: TS * 1.4, id, on: false }); else s.levers.push({ x: x + 20, id, on: false }); };
    const block = (s, x, id) => { if (PL) { gate(s, x, id); ground(s, x, x + TS); return x + TS; } s.bridges.push({ x, y: GY, w: 6 * TS, h: 16, id }); return x + 6 * TS; };
    xa = section(A, 0, 7, R); xb = section(B, 0, 7, R, thing(B, 0));
    for (let k = 0; k < steps; k++) {
      if (k % 2 === 0) { xa = block(A, xa, k); xa = section(A, xa, L, R, k + 1 < steps ? thing(A, k + 1) : null); if (k + 1 >= steps) xb = section(B, xb, 4, R); }
      else { xb = block(B, xb, k); xb = section(B, xb, L, R, k + 1 < steps ? thing(B, k + 1) : null); }
    }
    xa = section(A, xa, 5, R); xb = section(B, xb, 5, R);
  } else if (v === 'dark') {
    const pit = (s, x) => { s.ghosts.push({ x: x + 2 * TS, y: GY - 10, w: TS * 1.5, h: 14 }); s.ghosts.push({ x: x + 4.6 * TS, y: GY - 40, w: TS * 1.5, h: 14 }); return x + 7 * TS; };
    xa = section(A, 0, 6, R); xb = section(B, 0, 6, R);
    for (let k = 0; k < 3 + S.lvl; k++) { xa = pit(A, xa); xa = section(A, xa, L, R); xb = pit(B, xb); xb = section(B, xb, L, R); }
  } else if (v === 'run') {
    let x = 0; const segs = 9 + S.lvl * 2; [A, B].forEach(s => ground(s, 0, 8 * TS)); x = 8 * TS; let dual = 0;
    for (let k = 0; k < segs; k++) {
      if (k % 4 === 3) { [A, B].forEach(s => { ground(s, x, x + 8 * TS); s.posts.push({ x: x + 3 * TS, id: 'd' + dual, t: -9 }); gate(s, x + 6 * TS, 'd' + dual); s.checks.push(x + 10); }); dual++; x += 8 * TS; continue; }
      [A, B].forEach(s => { const r = R(); if (r < 0.4) { ground(s, x, x + 3 * TS); ground(s, x + 6 * TS, x + 9 * TS); } else if (r < 0.75) { ground(s, x, x + 9 * TS); s.spikes.push({ x: x + 4 * TS, y: GY - 18, w: TS * (1 + (R() < 0.5 ? 1 : 0)), h: 18 }); } else { ground(s, x, x + 9 * TS); s.rects.push({ x: x + 4 * TS, y: GY - TS * 1.3, w: TS * 2, h: TS * 1.3 }); } s.checks.push(x + 10); });
      x += 9 * TS;
    }
    [A, B].forEach(s => ground(s, x, x + 10 * TS)); xa = xb = x + 10 * TS;
  } else { // boss
    [A, B].forEach(s => { ground(s, 0, 22 * TS); s.rects.push({ x: 3 * TS, y: GY - 3 * TS, w: 4 * TS, h: 14, thin: true }, { x: 15 * TS, y: GY - 3 * TS, w: 4 * TS, h: 14, thin: true }, { x: 9 * TS, y: GY - 5.6 * TS, w: 4 * TS, h: 14, thin: true }); s.spots = [[2 * TS, GY - 34], [11 * TS, GY - 34], [20 * TS, GY - 34], [5 * TS, GY - 3 * TS - 34], [17 * TS, GY - 3 * TS - 34], [11 * TS, GY - 5.6 * TS - 34]]; s.cores = [{ x: 11 * TS, y: GY - 34 }]; }); xa = xb = 22 * TS;
  }
  if (v !== 'boss') { A.exit = { x: xa - 3 * TS }; B.exit = { x: xb - 3 * TS }; }
  A.W = xa; B.W = xb;
  const P = (i, s) => ({ i, x: 2 * TS, y: GY - 46, w: 28, h: 44, vx: 0, vy: 0, ground: false, coy: 0, buf: 0, dir: 1, done: false, spawn: { x: 2 * TS, y: GY - 46 }, act: false, actT: -9 });
  return { v, sides: [A, B], pl: [P(0, A), P(1, B)], solo: false, cur: 0, scroll: 0, sDelay: 2.5, view: [800, 800], boss: v === 'boss' ? { hp: 4 + S.lvl, max: 4 + S.lvl, next: 3, win: 0, hits: [-9, -9], flash: 0, dropT: 1.5 } : null };
}
const ov = (a, r) => a.x < r.x + r.w && a.x + a.w > r.x && a.y < r.y + r.h && a.y + a.h > r.y;
MODES.duo = {
  icon: '👥', title: ['Two worlds', 'عالمين'], touch: 'duo', keepLevel: true,
  how: S => { const v = S.o.variant || 'plates', T = S.T; const V = { plates: T('Each of you stands on buttons that open gates in the OTHER world. Same colour = same lock.', 'كل واحد فيكم بيقف على زراير بتفتح بوابات في عالم التاني. نفس اللون = نفس القفل.'), lever: T('Pull a lever (✋) and a bridge appears in your partner\'s world.', 'شدّ الرافعة (✋) والكوبري يظهر في عالم صاحبك.'), dark: T('Hold ✋ to shine: your light shows the hidden platforms in your partner\'s world.', 'دوس ✋ مطوّل عشان تنوّر: النور بتاعك بيبيّن المنصات المخفية في عالم صاحبك.'), run: T('The world closes behind you — run! At the big gates you BOTH press ✋ at the same time.', 'العالم بيتقفل وراكم — اجروا! عند البوابات الكبيرة الاتنين يدوسوا ✋ في نفس الوقت.'), boss: T('The core glows in both worlds at once — BOTH hit it (✋) at the same time!', 'الجوهرة بتنوّر في العالمين مع بعض — الاتنين يضربوها (✋) في نفس الوقت!') }; return V[v] + '\n\n' + T('Player 1 (left): A D move · W jump · F use\nPlayer 2 (right): ← → move · ↑ jump · Enter use\nPlaying alone? Press Tab (or 👤) to switch hero.', 'اللاعب 1 (شمال): A D حركة · W نط · F زرار\nاللاعب 2 (يمين): ← → حركة · ↑ نط · Enter زرار\nلوحدك؟ دوس Tab (أو 👤) تبدّل بين البطلين.'); },
  loseText: S => S.T('The team ran out of hearts', 'قلوب الفريق خلصت'),
  init(S) {
    S.st = buildDuo(S, S.o.variant || 'plates'); S.hp = S.maxHp = 6; S.noBar();
    const sb = S.root.querySelector('.sb'); sb.hidden = false; const upd = () => { sb.textContent = S.st.solo ? '👤' + (S.st.cur + 1) : '👥'; }; sb.onclick = () => { if (!S.st.solo) { S.st.solo = true; S.st.cur = 0; } else if (S.st.cur === 0) S.st.cur = 1; else S.st.solo = false; upd(); }; S.st.upd = upd; upd();
    S.goal(S.st.v === 'boss' ? S.T('Hit the core together!', 'اضربوا الجوهرة مع بعض!') : S.T('Both reach the flag 🏁', 'الاتنين يوصلوا للعلم 🏁'));
  },
  update(S, dt, I) {
    const st = S.st, T = S.T; if (I.tab) { if (!st.solo) { st.solo = true; st.cur = 0; } else st.cur = 1 - st.cur; st.upd(); }
    // alone: run & boss = both heroes copy your moves; dark = the other hero keeps the light on for you
    const idle = { x: 0, j: false, pj: false, act: false, pact: false }, mirror = st.solo && (st.v === 'run' || st.v === 'boss');
    const ins = [I.p1, I.p2].map((p, i) => !st.solo ? p : (mirror || st.cur === i) ? I.solo : idle);
    if (st.solo && st.v === 'dark') ins[1 - st.cur] = Object.assign({}, idle, { act: true });
    // world state from the players
    st.pl.forEach((p, i) => { p.act = ins[i].act; if (ins[i].pact) p.actT = S.t; });
    st.sides.forEach((s, i) => { const p = st.pl[i]; s.plates.forEach(pl => { pl.on = p.ground && p.x + p.w > pl.x + 4 && p.x < pl.x + pl.w - 4 && Math.abs(p.y + p.h - GY) < 3; }); s.levers.forEach(lv => { if (ins[i].pact && Math.abs(p.x + p.w / 2 - lv.x) < 46) { lv.on = !lv.on; beep(lv.on ? 700 : 400, 0.1); } }); });
    const other = i => st.sides[1 - i];
    st.sides.forEach((s, i) => { s.gates.forEach(gt => { if (gt.perm) { gt.open = true; return; } if (typeof gt.id === 'number') gt.open = other(i).plates.some(pl => pl.id === gt.id && pl.on); }); s.bridges.forEach(b => { b.on = other(i).levers.some(lv => lv.id === b.id && lv.on); }); s.shine = st.v === 'dark' && (st.pl[1 - i].act || (st.solo && st.cur === i)); });
    if (st.v === 'run') { st.sides[0].posts.forEach((po, k) => { const pb = st.sides[1].posts[k], a = st.pl[0], b = st.pl[1]; if (ins[0].pact && Math.abs(a.x - po.x) < 70) po.t = S.t; if (ins[1].pact && Math.abs(b.x - pb.x) < 70) pb.t = S.t; if (po.t > 0 && pb.t > 0 && Math.abs(po.t - pb.t) < 1.0 && !po.ok) { po.ok = pb.ok = true; st.sides.forEach(s => s.gates.forEach(gt => { if (gt.id === po.id) gt.perm = true; })); beep(660, 0.2); beep(990, 0.3); S.say(T('Together! The gate opens', 'مع بعض! البوابة اتفتحت')); } else if ((ins[0].pact && Math.abs(a.x - po.x) < 70 && !(pb.t > S.t - 1)) || (ins[1].pact && Math.abs(b.x - pb.x) < 70 && !(po.t > S.t - 1))) { if (!po.ok) S.say(T('Wait for your partner — press together!', 'استنى صاحبك — دوسوا مع بعض!'), 900); } }); }
    // auto scroll (run) — stops before a closed gate
    if (st.v === 'run') { st.sDelay -= dt; if (st.sDelay <= 0) { const vw = Math.min(st.view[0], st.view[1]); const block = st.sides.some(s => s.gates.some(gt => !gt.open && !gt.perm && gt.x < st.scroll + vw * 0.75 + 120 && gt.x > st.scroll)); if (!block) st.scroll = Math.min(st.scroll + (110 + S.lvl * 18) * dt, Math.max(0, Math.min(st.sides[0].W, st.sides[1].W) - vw)); } }
    // physics
    st.pl.forEach((p, i) => {
      if (p.done) return; const s = st.sides[i], inp = ins[i];
      const solids = s.rects.concat(s.gates.filter(gt => !gt.open), s.bridges.filter(b => b.on), s.shine ? s.ghosts : []);
      p.vx += ((inp.x * 270) - p.vx) * Math.min(1, dt * 14); if (inp.x) p.dir = inp.x > 0 ? 1 : -1;
      if (inp.pj) p.buf = 0.13; p.buf -= dt; p.coy = p.ground ? 0.1 : p.coy - dt;
      if (p.buf > 0 && p.coy > 0) { p.vy = -770; p.buf = 0; p.coy = 0; p.ground = false; beep(480, 0.05); }
      if (!inp.j && p.vy < -260) p.vy += 2600 * dt;
      p.vy = Math.min(900, p.vy + 2000 * dt);
      p.x += p.vx * dt; solids.forEach(r => { if (!r.thin && ov(p, r)) { if (p.vx > 0) p.x = r.x - p.w; else if (p.vx < 0) p.x = r.x + r.w; else p.x = p.x + p.w / 2 < r.x + r.w / 2 ? r.x - p.w : r.x + r.w; } });
      const lo = st.v === 'run' ? st.scroll : 0, hi = st.v === 'run' ? st.scroll + st.view[i] - p.w : s.W - p.w; p.x = clamp(p.x, 0, Math.max(0, hi));
      const pb = p.y + p.h; p.y += p.vy * dt; p.ground = false;
      solids.forEach(r => { if (!ov(p, r)) return; if (r.thin) { if (p.vy >= 0 && pb <= r.y + 2) { p.y = r.y - p.h; p.vy = 0; p.ground = true; } return; } if (p.vy > 0) { p.y = r.y - p.h; p.vy = 0; p.ground = true; } else if (p.vy < 0) { p.y = r.y + r.h; p.vy = 0; } });
      s.gates.forEach(gt => { if (!gt.open && ov(p, gt)) p.x = gt.x - p.w - 1; });
      s.checks.forEach(cx => { if (p.x > cx && cx > p.spawn.x - 1 && p.ground) p.spawn = { x: cx, y: GY - p.h - 2 }; });
      const die = () => { S.hurt(true); S.inv = 1; p.vx = 0; p.vy = 0; p.x = p.spawn.x; p.y = p.spawn.y - 40; if (st.v === 'run') { let x = Math.max(p.spawn.x, st.scroll + 120); for (let k = 0; k < 40; k++) { if (s.rects.some(r => !r.thin && r.y === GY && x > r.x && x + p.w < r.x + r.w)) break; x += 20; } p.x = x; p.y = GY - p.h - 60; } };
      if (p.y > WH + 80) { S.say((i ? S.friend : S.hero) + T(' fell!', ' وقع!'), 800); die(); }
      s.spikes.forEach(sp => { if (ov(p, sp) && S.inv <= 0) { S.hurt(); p.vy = -560; } });
      if (st.v === 'run' && p.x < st.scroll + 2 && st.sDelay <= 0 && st.scroll > 0) { S.say(T('Too slow! Keep up!', 'بطيء! الحق!'), 900); die(); }
      if (s.exit && p.x > s.exit.x) { p.done = true; beep(880, 0.2); S.say((i ? S.friend : S.hero) + T(' made it! 🏁', ' وصل! 🏁')); }
    });
    if (st.pl.every(p => p.done)) S.win();
    // boss
    const bs = st.boss; if (bs) {
      bs.flash -= dt; bs.next -= dt; if (bs.win > 0) { bs.win -= dt; st.pl.forEach((p, i) => { const c = st.sides[i].cores[0]; if (ins[i].pact && Math.hypot(p.x + p.w / 2 - c.x, p.y + p.h / 2 - c.y) < 60) { bs.hits[i] = S.t; beep(800 + i * 200, 0.08); } }); if (st.solo && Math.max(bs.hits[0], bs.hits[1]) >= bs.open) bs.hits = [S.t, S.t]; if (bs.hits[0] > S.t - 2.6 && bs.hits[1] > S.t - 2.6 && bs.hits.every(h => h >= bs.open)) { bs.hp--; bs.win = 0; bs.next = 4; bs.flash = 0.5; S.shake = 0.4; beep(200, 0.4, 'sawtooth', 0.06); S.say(T('Direct hit! ', 'ضربة مع بعض! ') + bs.hp + ' / ' + bs.max, 1200); if (bs.hp <= 0) S.win(); } else if (bs.win <= 0) { S.say(T('You must hit it TOGETHER!', 'لازم تضربوها مع بعض في نفس الوقت!'), 1400); bs.next = 2.5; } }
      else if (bs.next <= 0) { bs.win = 2.8; bs.open = S.t; bs.hits = [-9, -9]; st.sides.forEach(s => { s.cores[0] = { x: s.spots[(S.R() * s.spots.length) | 0][0], y: s.spots[(S.R() * s.spots.length) | 0][1] }; const sp = s.spots[(S.R() * s.spots.length) | 0]; s.cores[0] = { x: sp[0], y: sp[1] }; }); beep(1000, 0.15); S.say(T('NOW! Both hit the core!', 'دلوقتي! الاتنين اضربوا الجوهرة!'), 1100); }
      bs.dropT -= dt; if (bs.dropT <= 0) { bs.dropT = Math.max(0.6, 1.3 - S.lvl * 0.15); st.sides.forEach((s, i) => s.drops.push({ x: clamp(st.pl[i].x + (S.R() - 0.5) * 300, 20, s.W - 20), t: 0.9 })); }
      st.sides.forEach((s, i) => { s.drops.forEach(d => { d.t -= dt; if (d.t <= 0 && !d.boom) { d.boom = 0.25; const p = st.pl[i]; if (Math.abs(p.x + p.w / 2 - d.x) < 46 && p.y + p.h > GY - 140) S.hurt(); } if (d.boom) d.boom -= dt; }); s.drops = s.drops.filter(d => d.t > -0.3); });
    }
  },
  draw(S, g) {
    const st = S.st, W = S.W, H = S.H, port = H > W * 1.05; g.fillStyle = '#020617'; g.fillRect(0, 0, W, H);
    const views = port ? [[0, 0, W, H / 2 - 2], [0, H / 2 + 2, W, H / 2 - 2]] : [[0, 0, W / 2 - 2, H], [W / 2 + 2, 0, W / 2 - 2, H]];
    views.forEach((vw, i) => MODES.duo.side(S, g, i, vw[0], vw[1], vw[2], vw[3]));
    g.fillStyle = '#e2e8f0'; if (port) g.fillRect(0, H / 2 - 2, W, 4); else g.fillRect(W / 2 - 2, 0, 4, H);
  },
  side(S, g, i, vx, vy, vw, vh) {
    const st = S.st, s = st.sides[i], p = st.pl[i], t = S.t, sc = Math.min(vh / WH, vw / (16 * TS)), ww = vw / sc, oyy = vh - WH * sc; st.view[i] = ww;
    const cam = st.v === 'run' ? st.scroll : clamp(p.x + p.w / 2 - ww * 0.42, 0, Math.max(0, s.W - ww));
    const sci = i === 0, C = sci ? { s0: '#0b1026', s1: '#312e81', g: '#1e293b', top: '#22d3ee', far: '#1e1b4b', plat: '#334155' } : { s0: '#7dd3fc', s1: '#fef9c3', g: '#92400e', top: '#65a30d', far: '#86efac', plat: '#a16207' };
    g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip();
    const gr = g.createLinearGradient(0, vy, 0, vy + vh); gr.addColorStop(0, C.s0); gr.addColorStop(1, C.s1); g.fillStyle = gr; g.fillRect(vx, vy, vw, vh);
    g.translate(vx, vy + oyy); g.scale(sc, sc);
    // far background (parallax)
    g.fillStyle = C.far; const par = cam * 0.3;
    for (let k = Math.floor(par / 160) - 1; k < Math.floor(par / 160) + ww / 160 + 2; k++) { const x = k * 160 - par, h = 80 + hash('b' + k + i) % 160; if (sci) { rr(g, x, GY - h - 40, 110, h + 60, 8); g.fill(); g.fillStyle = 'rgba(34,211,238,.35)'; for (let yy = GY - h - 20; yy < GY; yy += 26) g.fillRect(x + 14, yy, 80, 6); g.fillStyle = C.far; } else { g.beginPath(); g.arc(x + 80, GY + 20, 70 + h * 0.4, Math.PI, 0); g.fill(); } }
    g.translate(-cam, 0);
    const shine = s.shine;
    s.rects.forEach(r => { if (r.x > cam + ww + 50 || r.x + r.w < cam - 50) return; g.fillStyle = r.thin ? C.plat : C.g; rr(g, r.x, r.y, r.w, Math.min(r.h, WH - r.y + 20), r.thin ? 7 : 4); g.fill(); g.fillStyle = C.top; g.fillRect(r.x, r.y, r.w, r.thin ? 4 : 8); });
    s.ghosts.forEach(gh => { g.globalAlpha = shine ? 1 : 0.16; g.fillStyle = sci ? '#a5f3fc' : '#fde68a'; rr(g, gh.x, gh.y, gh.w, gh.h, 7); g.fill(); if (shine) { g.shadowColor = g.fillStyle; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0; } g.globalAlpha = 1; });
    s.bridges.forEach(b => { if (b.on) { g.fillStyle = sci ? '#22d3ee' : '#b45309'; for (let x = b.x; x < b.x + b.w; x += 22) { rr(g, x + 1, b.y, 20, b.h, 4); g.fill(); } } else { g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeRect(b.x, b.y, b.w, b.h); g.setLineDash([]); } g.fillStyle = IDC[b.id % IDC.length]; g.beginPath(); g.arc(b.x - 12, GY - 22, 9, 0, 7); g.fill(); });
    s.gates.forEach(gt => { const col = typeof gt.id === 'number' ? IDC[gt.id % IDC.length] : '#e2e8f0'; if (gt.open) { g.globalAlpha = 0.18; } if (sci) { for (let yy = GY - 8; yy > GY - 8 * TS; yy -= 18) { g.fillStyle = col; g.fillRect(gt.x, yy, gt.w, 6); } } else { g.fillStyle = '#78350f'; g.fillRect(gt.x, 0, gt.w, GY); g.fillStyle = col; g.fillRect(gt.x, GY - 30, gt.w, 10); } g.globalAlpha = 1; });
    s.plates.forEach(pl => { g.fillStyle = IDC[pl.id % IDC.length]; g.globalAlpha = pl.on ? 1 : 0.65; rr(g, pl.x, pl.on ? GY - 3 : GY - 8, pl.w, 8, 4); g.fill(); g.globalAlpha = 1; if (pl.on) { g.shadowColor = g.fillStyle; g.shadowBlur = 20; g.fill(); g.shadowBlur = 0; } });
    s.levers.forEach(lv => { g.fillStyle = '#57534e'; rr(g, lv.x - 14, GY - 16, 28, 16, 5); g.fill(); g.strokeStyle = IDC[lv.id % IDC.length]; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(lv.x, GY - 12); g.lineTo(lv.x + (lv.on ? 22 : -22), GY - 50); g.stroke(); });
    s.spikes.forEach(sp => { g.fillStyle = '#e5e7eb'; for (let x = sp.x; x < sp.x + sp.w; x += 16) { g.beginPath(); g.moveTo(x, GY); g.lineTo(x + 8, GY - sp.h); g.lineTo(x + 16, GY); g.fill(); } });
    s.posts.forEach(po => { g.fillStyle = '#475569'; rr(g, po.x - 10, GY - 60, 20, 60, 6); g.fill(); g.fillStyle = po.ok ? '#22c55e' : po.t > t - 1 ? '#facc15' : '#ef4444'; g.beginPath(); g.arc(po.x, GY - 64, 12, 0, 7); g.fill(); });
    if (s.exit) { g.fillStyle = '#e5e7eb'; g.fillRect(s.exit.x, GY - 4 * TS, 6, 4 * TS); g.fillStyle = sci ? '#22d3ee' : '#f97316'; g.beginPath(); g.moveTo(s.exit.x + 6, GY - 4 * TS); g.lineTo(s.exit.x + 60, GY - 3.6 * TS); g.lineTo(s.exit.x + 6, GY - 3.1 * TS); g.fill(); }
    const bs = st.boss; if (bs) {
      const bxw = s.W / 2; g.save(); g.translate(bxw, 90); g.scale(1.6, 1.6); foe(g, 0, 0, 40, bs.flash > 0 ? '#fff' : sci ? '#6d28d9' : '#b91c1c', t, { horns: !sci }); g.restore();
      g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, bxw - 120, 10, 240, 14, 7); g.fill(); g.fillStyle = '#ef4444'; rr(g, bxw - 120, 10, 240 * bs.hp / bs.max, 14, 7); g.fill();
      const c = s.cores[0]; if (bs.win > 0) { g.fillStyle = sci ? '#22d3ee' : '#facc15'; g.shadowColor = g.fillStyle; g.shadowBlur = 30; g.beginPath(); g.arc(c.x, c.y, 18 + Math.sin(t * 12) * 3, 0, 7); g.fill(); g.shadowBlur = 0; if (bs.hits[i] >= bs.open) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(c.x, c.y, 28, 0, 7); g.stroke(); } }
      s.drops.forEach(d => { if (d.boom) { g.fillStyle = 'rgba(251,146,60,.7)'; g.beginPath(); g.arc(d.x, GY - 20, 60, 0, 7); g.fill(); } else { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(d.x, GY, 40 * (1 - d.t), 8, 0, 0, 7); g.fill(); g.fillStyle = '#fb7185'; g.beginPath(); g.arc(d.x, GY - 20 - d.t / 0.9 * (GY - 40), 16, 0, 7); g.fill(); } });
    }
    if (st.v === 'dark' && p.act) { g.fillStyle = sci ? 'rgba(34,211,238,.2)' : 'rgba(250,204,21,.25)'; g.beginPath(); g.arc(p.x + p.w / 2, p.y + p.h / 2, 90 + Math.sin(t * 8) * 6, 0, 7); g.fill(); }
    const blink = S.inv > 0 && Math.floor(t * 12) % 2; if (!blink) dino(g, p.x + p.w / 2, p.y + p.h, 46, sci ? '#22d3ee' : '#f97316', p.dir, Math.abs(p.vx) > 20 ? t : 0, { still: Math.abs(p.vx) < 20, alpha: p.done ? 0.6 : 1 });
    g.restore();
    g.save(); g.fillStyle = 'rgba(15,23,42,.7)'; rr(g, vx + 10, vy + (i === 0 || vy > 0 ? 58 : 58), 190, 28, 10); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.textAlign = 'start'; g.fillText((i ? '② ' + S.friend : '① ' + S.hero) + (st.solo && st.cur === i ? '  ◀' : '') + (p.done ? ' 🏁' : ''), vx + 20, vy + 77); g.restore();
  }
};

MODES.dna = DNA_MODE;   // V08: a game built from the story's own words
export const MODE_LIST = Object.keys(MODES);
