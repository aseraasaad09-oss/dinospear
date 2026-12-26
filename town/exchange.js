// TOWN EXCHANGE V01 (V2.44) — the exchange office in the main square: walk up to it and press the button (or X) to change money.
// The desk itself is assets/js/ds_fx.js. The board on the roof shows the real rates of the hour. Model: assets/models/gov/exchange.glb.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const T = (a, e) => (document.documentElement.lang || 'ar') !== 'en' ? a : e;
const X = -12, Z = 4, RY = Math.PI / 2, HX = 2.3, HZ = 2.75;      // a free lot in the square (measured in the town: flat, 6 m clear), looking at the middle
const PHONE = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
let K = null, src = null, obj = null, coin = null, tex = null, cv = null, obs = null, btn = null, near = false, page = 0;
const me = () => window.Town3D && window.Town3D.me ? window.Town3D.me() : null;
function paint() {
  const d = window.DSFx && window.DSFx.data(); if (!cv) return; const c = cv.getContext('2d'); c.fillStyle = '#06101f'; c.fillRect(0, 0, 1024, 124); c.textBaseline = 'middle'; c.textAlign = 'center';
  if (!d) { c.fillStyle = '#fcd34d'; c.font = '900 64px Cairo,Tahoma,sans-serif'; c.fillText(T('صرافة', 'EXCHANGE'), 512, 66); }
  else { const n = 3, L = d.cities, s = (page * n) % L.length; for (let i = 0; i < n; i++) { const k = L[(s + i) % L.length], up = +k.rate >= +k.hist[Math.max(0, k.hist.length - 2)], x = 170 + i * 342; c.fillStyle = '#e8edf7'; c.font = '800 38px Cairo,Tahoma,sans-serif'; c.fillText(window.DSFx.coinName(k), x, 34, 320); c.fillStyle = up ? '#4ade80' : '#fb7185'; c.font = '900 58px Cairo,Tahoma,sans-serif'; c.fillText((+k.rate).toFixed(1) + (up ? ' ▲' : ' ▼'), x, 88, 320); } page++; }
  tex.needsUpdate = true;
}
async function build(k) {
  K = k; obs = window.DSObs(X, Z, .5); obs.r = 0; obs.a = X - HX; obs.c = X + HX; obs.b = Z - HZ; obs.d = Z + HZ;      // the box first, so nothing else is put here
  if (!src) src = await new GLTFLoader().loadAsync('../assets/models/gov/exchange.glb?v=V01').then(g => g.scene).catch(() => null);
  if (!src) { obs.on = false; return; } if (K !== k) return;
  obj = src.clone(true); obj.name = 'dsExchange'; obj.userData.noMerge = true; obj.position.set(X, .24, Z); obj.rotation.y = RY; coin = null;
  if (!cv) { cv = document.createElement('canvas'); cv.width = 1024; cv.height = 124; tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4; }
  obj.traverse(o => { if (o.name === 'coin') coin = o; if (o.isMesh) { o.castShadow = !PHONE; o.receiveShadow = !PHONE; } if (o.name === 'board' && o.isMesh) o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); });
  k.add(obj); paint(); if (window.DSFx) window.DSFx.load().then(paint).catch(() => {});
}
function ui() {
  const s = document.createElement('style'); s.textContent = '#fxBtn{position:fixed;left:50%;bottom:calc(max(26px,env(safe-area-inset-bottom)) + 92px);transform:translateX(-50%);z-index:7;min-height:52px;padding:0 18px;border-radius:18px;border:2px solid #fff;background:linear-gradient(180deg,#1d4ed8,#1e3a8a);color:#fff;font:800 17px system-ui,Tahoma,sans-serif;box-shadow:0 8px 22px #0007;cursor:pointer;display:flex;align-items:center;gap:8px}#fxBtn[hidden]{display:none}#fxBtn small{background:#0005;border-radius:9px;padding:3px 8px;font:800 14px system-ui}@media(max-height:480px){#fxBtn{bottom:74px;min-height:44px;font-size:15px}}';
  document.head.appendChild(s); btn = document.createElement('button'); btn.id = 'fxBtn'; btn.type = 'button'; btn.hidden = true; btn.innerHTML = '<img src="../assets/img/coins/spear.svg" width="28" height="28" alt="">' + T('حوّل عملات', 'Exchange money') + (PHONE ? '' : ' <small>X</small>'); document.body.appendChild(btn);
  const go = () => { if (near && window.DSFx && !document.querySelector('.fxs')) window.DSFx.open(); }; btn.onclick = go;
  addEventListener('keydown', e => { if (e.code === 'KeyX' && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && window.Town3D.on()) go(); });
}
let last = 0, slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden) return; const m = me(); if (!m) return;
  let s = m; while (s.parent) s = s.parent; if (!s.isScene || !s.userData.span) return;
  if (s !== K) { build(s); return; }
  if (coin) coin.rotation.y += dt * 1.1;
  const on = !(window.DSDrive && window.DSDrive.on()) && window.Town3D.on() && Math.abs(m.position.x - X) < 5.2 && Math.abs(m.position.z - Z) < 5; if (on !== near) { near = on; btn.hidden = !on; }
  if (now - slow > 5000) { slow = now; paint(); const d = window.DSFx && window.DSFx.data(); if (d && Date.now() / 1000 > d.next + 3) window.DSFx.load().then(paint).catch(() => {}); }
}
function boot() { if (!me() || !window.DSObs) return setTimeout(boot, 500); ui(); last = performance.now(); requestAnimationFrame(frame); }
boot();
