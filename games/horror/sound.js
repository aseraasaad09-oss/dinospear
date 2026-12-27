/* DINOSPEAR HORROR · sound V02 — scares, voices, doors and far-away noises are real recordings (snd/, CC0, made by tools/horror/make_sounds.py);
   steps, lamps and small clicks are made live. If a file has not arrived yet the live version plays, so it also works with no internet.
   Every sound can have a place (x, z): it gets quieter with distance, moves left/right with your head, and is muffled behind walls. */
let ac = null, amb = null, tap = null, out = null, wet = null, noise = null, loops = {}, vol = 0.8;
try { const v = parseFloat(localStorage.getItem('ds_horror_vol')); if (!isNaN(v)) vol = v; } catch (e) { /* private mode */ }
export const ear = { x: 0, z: 0, yaw: 0, wall: null };
export const getVol = () => vol;
export function setVol(v) { vol = v; if (out) out.gain.value = v; try { localStorage.setItem('ds_horror_vol', v); } catch (e) { /* private mode */ } }
export function init() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); out = ac.createGain(); out.gain.value = vol; const push = ac.createGain(), cp = ac.createDynamicsCompressor(); push.gain.value = 1.9; out.connect(push); push.connect(cp);
  cp.threshold.value = -3; cp.knee.value = 0; cp.ratio.value = 20; cp.attack.value = 0.001; cp.release.value = 0.12; tap = cp; cp.connect(ac.destination);   // only stops clipping: quiet stays quiet, so a scare is really louder than the room
  amb = ac.createGain(); amb.connect(out);   // the room itself (loops, far noises). fear.js pulls it down before something happens
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const L = ac.sampleRate * 2.2, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
  const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = 0.5; wet.connect(cv); cv.connect(out); fetchAll();
}
/* ---------- recordings ---------- */
const BUF = {}, LAST = {};   // name → [sounds that can stand for it]
async function fetchAll() {
  const at = new URL('./snd/', import.meta.url).href; let N; try { N = (await (await fetch(at + 'list.json')).json()).files; } catch (e) { return; }
  N.sort((a, b) => /^(scare|jolt|riser|spot|sting)/.test(b) - /^(scare|jolt|riser|spot|sting)/.test(a)); const next = async () => { const n = N.shift(); if (!n) return; try { const b = await (await fetch(at + n + '.mp3')).arrayBuffer(), q = await new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); p && p.catch && p.catch(no); }); const k = n.replace(/\d+$/, ''); (BUF[k] = BUF[k] || []).push(q); } catch (e) { /* the live version plays instead */ } return next(); }; for (let i = 0; i < 4; i++) next();
}
function take(k) { const L = BUF[k]; if (!L) return null; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === LAST[k]) i = (i + 1) % L.length; LAST[k] = i; return L[i]; }   // never the same one twice in a row
const LOUD = { scare: 1.7, jolt: 1.8, riser: 0.75, ear: 1.1, run: 1, thump: 1, bang: 1.1, pop: 0.8, spot: 0.95, sting: 0.6, idle: 0.75, whisper: 0.6, breath: 0.4, door: 0.6, glass: 0.8, splash: 0.35, giggle: 0.6, far: 0.8 }, FIX = { scare: 1, sting: 1, jolt: 1, riser: 1 };
function rec(k, D) { const b = take(k); if (!b) return false; const s = ac.createBufferSource(), g = ac.createGain(), f = k.split('_')[0]; s.buffer = b; s.playbackRate.value = FIX[f] ? 0.97 + Math.random() * 0.06 : 0.92 + Math.random() * 0.16; g.gain.value = LOUD[f] || 0.7; s.connect(g); g.connect(D); s.start(); return true; }
/* how loud the room is, 0..1, over sec seconds */
export function duck(v, sec = 1) { if (!amb) return; const t = ac.currentTime; amb.gain.cancelScheduledValues(t); amb.gain.setTargetAtTime(v, t, sec / 3); }
export const meter = () => tap;
export const has = (k) => !!BUF[k];
export const ctx = () => ac;
export function pause(p) { if (ac) p ? ac.suspend() : ac.resume(); }
function place(at, reverb = 0.25, reach = 14, to = out) {   // → node to connect a source to
  const g = ac.createGain(); let last = g;
  if (at) {
    const dx = at.x - ear.x, dz = at.z - ear.z, d = Math.hypot(dx, dz); g.gain.value = Math.min(1, 1.3 / (1 + (d / reach * 3.4) ** 2));
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = ear.wall && ear.wall(at.x, at.z) ? 700 : 9000 - Math.min(6500, d * 300); last.connect(f); last = f;
    if (ac.createStereoPanner && d > 0.3) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, (dx * Math.cos(ear.yaw) - dz * Math.sin(ear.yaw)) / d)); last.connect(p); last = p; }
  }
  last.connect(to); if (reverb) { const w = ac.createGain(); w.gain.value = reverb; last.connect(w); w.connect(wet); } return g;
}
function env(g, t, a, v, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(D, f, d, type, v, to, dl = 0, a = 0.008, vib = 0) {
  const t = ac.currentTime + dl, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(18, to), t + d);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.4; lg.gain.value = f * vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + a + 0.1); }
  env(g, t, a, v, d); o.connect(g); g.connect(D); o.start(t); o.stop(t + d + a + 0.05);
}
function hiss(D, d, v, f, q = 1, dl = 0, type = 'bandpass', a = 0.004, to = 0) {
  const j = 0.88 + Math.random() * 0.26; f *= j; to *= j; v *= 0.85 + Math.random() * 0.25;   // no two steps sound the same
  const t = ac.currentTime + dl, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
  env(g, t, a, v, d); s.connect(b); b.connect(g); g.connect(D); s.start(t, Math.random()); s.stop(t + d + a + 0.05);
}
const R = Math.random;
const S = {
  clap: (D) => { for (const [dl, v] of [[0, 0.8], [0.009, 0.7], [0.02, 1]]) { hiss(D, 0.05, v, 1150 + R() * 250, 1.3, dl); hiss(D, 0.03, v * 0.5, 2600, 1, dl); } hiss(D, 0.12, 0.35, 900, 0.8, 0.022); },
  switchOn: (D) => { hiss(D, 0.02, 0.4, 3200, 2); tone(D, 120, 0.25, 'sawtooth', 0.05); }, switchOff: (D) => { hiss(D, 0.03, 0.4, 1800, 2); tone(D, 95, 0.2, 'sawtooth', 0.05, 40); },
  trip: (D) => { hiss(D, 0.1, 0.9, 900, 1); tone(D, 150, 1.6, 'sawtooth', 0.22, 24); }, power: (D) => { hiss(D, 0.08, 0.7, 1200, 1); tone(D, 40, 1.4, 'sawtooth', 0.16, 100); tone(D, 440, 0.4, 'sine', 0.05, 880, 0.5); },
  carpet: (D) => hiss(D, 0.09, 0.22, 240, 1.2), hard: (D) => { hiss(D, 0.045, 0.32, 1500, 1.4); hiss(D, 0.08, 0.3, 190, 2); }, woodstep: (D) => { hiss(D, 0.08, 0.4, 260, 3); if (R() < 0.14) tone(D, 180 + R() * 90, 0.35, 'sawtooth', 0.025, 130); }, grass: (D) => hiss(D, 0.16, 0.2, 3000, 0.6), splash: (D) => { hiss(D, 0.28, 0.3, 900, 0.8, 0, 'bandpass', 0.02, 2400); tone(D, 380, 0.1, 'sine', 0.05, 800, 0.05); },
  thud: (D) => { hiss(D, 0.14, 0.7, 110, 2.5); tone(D, 58, 0.16, 'sine', 0.45, 34); }, skitter: (D) => { for (let i = 0; i < 5; i++) hiss(D, 0.02, 0.4, 2400 + R() * 900, 3, i * 0.055 + R() * 0.02); }, drag: (D) => hiss(D, 0.5, 0.25, 420, 1.2, 0, 'bandpass', 0.12), stone: (D) => { hiss(D, 0.32, 0.5, 320, 2, 0, 'bandpass', 0.05); hiss(D, 0.3, 0.2, 1900, 3, 0, 'bandpass', 0.05); },
  whisper: (D) => { for (let i = 0; i < 6; i++) hiss(D, 0.12 + R() * 0.12, 0.17, 1600 + R() * 2600, 3.4, i * 0.17, 'bandpass', 0.05); }, breath: (D) => { hiss(D, 0.8, 0.22, 700, 1.2, 0, 'bandpass', 0.4); hiss(D, 1.0, 0.18, 420, 1.2, 1.2, 'bandpass', 0.3); },
  growl: (D) => { tone(D, 62, 1.4, 'sawtooth', 0.3, 40, 0, 0.2, 0.09); hiss(D, 1.3, 0.22, 300, 2, 0, 'bandpass', 0.2); }, shriek: (D) => { tone(D, 640, 0.9, 'sawtooth', 0.2, 1500, 0, 0.05, 0.07); tone(D, 910, 0.9, 'square', 0.08, 1900, 0, 0.05, 0.09); hiss(D, 0.9, 0.4, 2400, 1); }, wire: (D) => { for (let i = 0; i < 4; i++) tone(D, 1400 + R() * 1800, 0.18, 'triangle', 0.05, 700, i * 0.09); hiss(D, 0.5, 0.12, 5200, 4); },
  scare: (D) => { hiss(D, 1.3, 1, 1700, 0.5); tone(D, 880, 1.2, 'sawtooth', 0.4, 190); tone(D, 1320, 1.1, 'square', 0.22, 260); tone(D, 70, 1.4, 'sawtooth', 0.5, 28); tone(D, 1870, 0.9, 'sawtooth', 0.14, 900, 0, 0.004, 0.12); },
  sting: (D) => { tone(D, 233, 2.2, 'sawtooth', 0.1, 220, 0, 0.01); tone(D, 247, 2.2, 'sawtooth', 0.1, 262, 0, 0.01); tone(D, 370, 2, 'triangle', 0.1, 350); tone(D, 46, 2, 'sine', 0.5, 36); },
  beat: (D) => { tone(D, 58, 0.12, 'sine', 0.6, 38); tone(D, 50, 0.14, 'sine', 0.42, 32, 0.19); }, pick: (D) => { tone(D, 620, 0.12, 'triangle', 0.14); tone(D, 930, 0.25, 'triangle', 0.12, 0, 0.08); }, good: (D) => [392, 494, 587, 784].forEach((f, i) => tone(D, f, 0.6, 'triangle', 0.13, 0, i * 0.12)), bad: (D) => { tone(D, 196, 0.5, 'triangle', 0.2, 98); tone(D, 208, 0.5, 'sawtooth', 0.06, 104); }, tick: (D) => hiss(D, 0.02, 0.2, 3400, 3),
  door: (D) => { tone(D, 170, 0.9, 'sawtooth', 0.05, 110, 0, 0.1, 0.05); hiss(D, 0.12, 0.5, 200, 2, 0.8); }, locked: (D) => { for (let i = 0; i < 3; i++) hiss(D, 0.03, 0.5, 1300, 2, i * 0.09); }, lift: (D) => { tone(D, 880, 0.9, 'sine', 0.18); tone(D, 660, 1.1, 'sine', 0.16, 0, 0.28); hiss(D, 1.4, 0.14, 240, 1, 0.5, 'bandpass', 0.3); }, glass: (D) => { for (let i = 0; i < 7; i++) tone(D, 1900 + R() * 3600, 0.16, 'triangle', 0.08, 0, i * 0.022 + R() * 0.02); hiss(D, 0.16, 0.5, 5200, 1); },
  shutter: (D) => { hiss(D, 0.03, 0.5, 4200, 1.6); hiss(D, 0.04, 0.4, 2400, 1.6, 0.07); tone(D, 2100, 0.7, 'sine', 0.03, 5200, 0.15); }, flame: (D) => hiss(D, 0.5, 0.4, 500, 0.7, 0, 'bandpass', 0.06, 1500), meow: (D) => tone(D, 620, 0.5, 'triangle', 0.12, 380, 0, 0.1, 0.03), ring: (D) => { for (let i = 0; i < 2; i++) for (let k = 0; k < 14; k++) tone(D, k % 2 ? 980 : 1240, 0.035, 'square', 0.05, 0, i * 1.1 + k * 0.045); },
  giggle: (D) => { for (let i = 0; i < 6; i++) tone(D, 760 + R() * 240, 0.08, 'triangle', 0.13, 560, i * 0.12, 0.01, 0.04); }, train: (D) => { hiss(D, 3.4, 0.6, 160, 0.8, 0, 'lowpass', 1.6); tone(D, 48, 3.2, 'sawtooth', 0.12, 40, 0, 1.4); }, crowd: (D) => { for (let i = 0; i < 16; i++) for (const q of [0, 0.01]) hiss(D, 0.04, 0.3, 1000 + R() * 600, 1.3, R() * 1.6 + q); },
  sing: (D) => { const n = [294, 311, 370, 392, 370, 311, 294, 277]; let t = 0; for (let i = 0; i < 6; i++) { const f = n[(R() * n.length) | 0], d = 0.7 + R() * 0.8; tone(D, f * 2, d, 'sine', 0.13, f * 2 * (R() < 0.3 ? 1.06 : 1), t, 0.25, 0.012); tone(D, f, d, 'triangle', 0.05, 0, t, 0.25, 0.012); t += d * 0.8; } }
};
const REV = { scare: 0.5, sing: 1.3, whisper: 0.7, shriek: 0.8, growl: 0.6, clap: 0.45, giggle: 0.9, sting: 0.7, train: 0.9, thud: 0.4 }, FAR = { sing: 34, shriek: 26, growl: 20, clap: 20, thud: 16, train: 40, crowd: 24, glass: 20, trip: 40, spot: 30, run: 26, bang: 26, thump: 26, idle: 18, far: 30, whisper: 16, giggle: 20 };
/* who = the kind of monster: each has its own voice for being near, seeing you and catching you */
const LIVE = { spot: 'shriek', idle: 'growl', far: 'thud', jolt: 'scare', riser: 'drag', ear: 'whisper', run: 'skitter', thump: 'thud', bang: 'thud', pop: 'glass' };
export function play(n, at, gain = 1, who = '') {
  if (!ac || ac.state === 'closed') return; const k = who ? n + '_' + who : n, f = n.split('_')[0]; if (!S[n] && !LIVE[f]) return; const real = !!BUF[k], D = place(at, f === 'far' ? 0.6 : real ? 0.15 : REV[n] ?? 0.2, FAR[f] || FAR[n] || 14, f === 'far' ? amb : out); D.gain.value *= gain; if (!real || !rec(k, D)) (S[n] || S[LIVE[f]])(D);
}
/* long loops: hum (lamps), drone (fear), static, wind, water */
export function loop(name, v, f = 100) {
  if (!ac) return; let L = loops[name];
  if (!L) {
    if (!v) return; const g = ac.createGain(); g.gain.value = 0; g.connect(amb); const N = [];
    const osc = (fr, ty, a) => { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; o.frequency.value = fr; q.gain.value = a; o.connect(q); q.connect(g); o.start(); N.push(o); return o; };
    const nz = (fr, q, a, ty = 'bandpass') => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = noise; s.loop = true; b.type = ty; b.frequency.value = fr; b.Q.value = q; k.gain.value = a; s.connect(b); b.connect(k); k.connect(g); s.start(); N.push(s); return b; };
    if (name === 'hum') { osc(100, 'sawtooth', 0.05); osc(200, 'square', 0.02); osc(301, 'sine', 0.05); nz(4800, 2, 0.02); }
    if (name === 'drone') { osc(f / 2, 'sine', 0.5); osc(f / 2 * 1.498, 'sine', 0.22); osc(f / 2 * 2.03, 'triangle', 0.08); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.09; lg.gain.value = 3; l.connect(lg); N.slice().forEach((o) => o.frequency && lg.connect(o.frequency)); l.start(); N.push(l); nz(170, 0.7, 0.35, 'lowpass'); }
    if (name === 'static') { nz(2600, 0.4, 0.5); nz(900, 2, 0.3); }
    if (name === 'wind') { nz(420, 0.9, 0.5); nz(1100, 3, 0.12); for (let i = 0; i < 3; i++) { const o = osc(4300 + i * 210, 'sine', 0.012), l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 14 + i * 5; l.type = 'square'; lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency); l.start(); N.push(l); } }
    if (name === 'water') { nz(600, 1.4, 0.35); nz(1900, 3, 0.1); }
    L = loops[name] = { g, N };
  }
  L.g.gain.setTargetAtTime(v, ac.currentTime, 0.25);
}
export function stopLoops() { for (const k in loops) { const L = loops[k]; L.g.gain.setTargetAtTime(0, ac.currentTime, 0.1); setTimeout(() => L.N.forEach((n) => { try { n.stop(); } catch (e) { /* stopped */ } }), 600); delete loops[k]; } }

/* real clapping: the microphone listens for a short sharp jump in loudness. Nothing is recorded and nothing leaves the device. */
export const mic = { on: false, level: 0, onClap: null, stream: null };
export async function micOn() {
  if (mic.on) return true; init(); if (!ac || !navigator.mediaDevices) return false;
  try { mic.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }); } catch (e) { return false; }
  const s = ac.createMediaStreamSource(mic.stream), hp = ac.createBiquadFilter(), an = ac.createAnalyser(); hp.type = 'highpass'; hp.frequency.value = 700; an.fftSize = 512; an.smoothingTimeConstant = 0; s.connect(hp); hp.connect(an);
  const b = new Float32Array(an.fftSize); let floor = 0.01, last = 0, high = 0; mic.on = true;
  (function tick() {
    if (!mic.on) return; an.getFloatTimeDomainData(b); let pk = 0, sum = 0; for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > pk) pk = v; sum += v * v; } const rms = Math.sqrt(sum / b.length), now = performance.now();
    mic.level = Math.max(rms, mic.level * 0.92); high = rms > floor * 4 ? high + 1 : 0;
    if (pk > 0.22 && pk > floor * 9 && now - last > 130 && high < 5) { last = now; mic.onClap && mic.onClap(); }   // sharp, much louder than the room, and not a long sound
    floor += (rms - floor) * (rms > floor ? 0.01 : 0.1); requestAnimationFrame(tick);
  })();
  return true;
}
export function micOff() { mic.on = false; mic.level = 0; if (mic.stream) mic.stream.getTracks().forEach((t) => t.stop()); mic.stream = null; }
