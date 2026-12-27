// Graphics lab: every technique has its own small scene and an on/off switch, so the difference can be seen and measured.
// tech.js holds the techniques, wild.js the "is that even possible in a browser?" experiments.
// Test hooks: window.GFXLAB (go, set, step). ?s=<id> opens one station.
import * as THREE from 'three';
import { TECH } from './tech.js';
import { WILD } from './wild.js';

const $ = s => document.querySelector(s);
const PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
let en = false;
try { en = (localStorage.getItem('aser_lang') || '') === 'en'; } catch (e) { /* storage blocked */ }
const T = (a, e) => en ? e : a;
const ALL = [...TECH.map(s => ({ ...s, tab: 'tech' })), ...WILD.map(s => ({ ...s, tab: 'wild' }))];

const canvas = $('#gl');
const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
const orbit = { yaw: 0.6, pitch: 0.3, dist: 10, target: new THREE.Vector3(), auto: 0.12 };
const ctx = { R, cam, orbit, phone: PHONE, size: new THREE.Vector2(), slider: 0, code: '', env: null };

// a small studio (soft boxes in a dark room) that shiny materials reflect
{
  const s = new THREE.Scene(); s.background = new THREE.Color(0x20263a);
  const box = (x, y, z, w, h, k, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(0, 9, 0, 9, 4, 9); box(-9, 3, 3, 2, 7, 6, 0xbfd8ff); box(9, 3, -2, 2, 7, 6, 0xffd9b0); box(0, 3, -10, 10, 1, 4); box(0, -8, 0, 30, 30, 0.25, 0x8a7b66);
  const p = new THREE.PMREMGenerator(R); ctx.env = p.fromScene(s, 0.02).texture; p.dispose();
}

let cur, st, on = true, t = 0, last = 0, frames = 0, acc = 0, tab = 'tech', stopped = false;

function free(root) {
  root.traverse(o => {
    if (o.isInstancedMesh || o.isLight) o.dispose?.();
    if (o.geometry) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture && m[k] !== ctx.env) m[k].dispose(); m.dispose(); }
  });
}
function go(id) {
  const next = ALL.find(s => s.id === id) || ALL[0];
  if (st) { st.dispose?.(); free(st.scene); }
  cur = next; tab = cur.tab; on = true; t = 0; acc = 0; frames = 0;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.setRenderTarget(null); R.autoClear = true;
  Object.assign(orbit, { yaw: 0.6, pitch: 0.3, dist: 10, auto: 0.12, lock: false }); orbit.target.set(0, 0, 0);
  cam.fov = 50; cam.near = 0.1; cam.far = 400; cam.up.set(0, 1, 0);
  if (cur.slider) ctx.slider = cur.slider.val;
  if (cur.code) ctx.code = cur.code;
  st = cur.make(ctx); resize(); ui();
  history.replaceState(null, '', '?s=' + cur.id);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  R.setPixelRatio(Math.min(devicePixelRatio, PHONE ? 1.5 : 1.75)); R.setSize(w, h, false);
  R.getDrawingBufferSize(ctx.size); cam.aspect = w / h;
  // the panel covers the bottom, so the picture is centred in what is left
  const ph = $('#panel').offsetHeight + 10; cam.setViewOffset(w, h, 0, Math.min(ph, h * 0.6) / 2, w, h);
  st?.resize?.(ctx.size.x, ctx.size.y);
}
const portraitPull = () => cam.aspect < 1 ? 1 + (1 - cam.aspect) * 0.75 : 1;   // tall phones step back so nothing is cut at the sides

function frame(dt) {
  t += dt;
  if (!orbit.lock) {
    if (!drag) orbit.yaw += orbit.auto * dt;
    const d = orbit.dist * portraitPull(), c = Math.cos(orbit.pitch);
    cam.position.set(Math.sin(orbit.yaw) * c * d, Math.sin(orbit.pitch) * d, Math.cos(orbit.yaw) * c * d).add(orbit.target);
    cam.lookAt(orbit.target);
  }
  st.tick?.(t, dt, on);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.info.reset();
  if (st.render) st.render(on, t, dt); else R.render(st.scene, cam);
}
function loop(now) {
  if (stopped) return;
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000; last = now;
  if (document.hidden || !st) return;
  frame(Math.min(raw, 0.05));
  if (raw < 0.5) { acc += raw; frames++; }
  if (acc > 0.7) {
    const n = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'K' : v;
    $('#stat').textContent = `${Math.round(frames / acc)} FPS · ${n(R.info.render.calls)} draws · ${n(R.info.render.triangles + R.info.render.points)} ${R.info.render.points > R.info.render.triangles ? 'points' : 'triangles'}`;
    acc = frames = 0;
  }
}
function set(v) { on = v; acc = frames = 0; st.toggle?.(on); sw(); }
function sw() {
  const b = $('#sw'); b.setAttribute('aria-checked', on);
  b.querySelector('span').textContent = on ? (cur.on ? T(...cur.on) : T('شغال', 'On')) : (cur.off ? T(...cur.off) : T('مقفول', 'Off'));
}
function ui() {
  document.documentElement.lang = en ? 'en' : 'ar'; document.documentElement.dir = en ? 'ltr' : 'rtl';
  $('#h').textContent = T('معمل الجرافيك', 'Graphics lab'); document.title = $('#h').textContent + ' · DINOSPEAR';
  $('#lang').textContent = en ? 'ع' : 'EN'; $('#lang').setAttribute('aria-label', T('English', 'العربية'));
  $('#back').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'; $('#back').setAttribute('aria-label', T('رجوع', 'Back'));
  $('#name').textContent = T(cur.ar, cur.en); $('#desc').textContent = T(cur.dar, cur.den);
  $('#sw').setAttribute('aria-label', T(cur.ar, cur.en)); sw();
  $('#slide').hidden = !cur.slider;
  if (cur.slider) { $('#slide span').textContent = T(cur.slider.ar, cur.slider.en); $('#slide input').value = ctx.slider; }
  $('#code').hidden = !cur.code; $('#code textarea').value = ctx.code; $('#run').textContent = T('شغّل', 'Run'); $('#err').textContent = '';
  for (const b of $('#tabs').children) { b.textContent = b.dataset.t === 'tech' ? T('التقنيات', 'Techniques') : T('المستحيل', 'Impossible'); b.classList.toggle('on', b.dataset.t === tab); b.setAttribute('aria-pressed', b.dataset.t === tab); }
  const nav = $('#chips'); nav.replaceChildren(...ALL.filter(s => s.tab === tab).map(s => {
    const b = document.createElement('button'); b.textContent = T(s.ar, s.en); b.setAttribute('aria-pressed', s === cur); b.onclick = () => go(s.id); return b;
  }));
  nav.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  resize();
}

let drag = null, pinch = 0; const pts = new Map();
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; pinch = 0; });
canvas.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return;
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; return; }
  orbit.yaw -= (e.clientX - drag[0]) * 0.006; orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + (e.clientY - drag[1]) * 0.005, 0.03, 1.45); drag = [e.clientX, e.clientY];
});
const up = e => { pts.delete(e.pointerId); pinch = 0; drag = pts.size ? [...pts.values()][0].slice() : null; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
const zoom = k => { orbit.dist = THREE.MathUtils.clamp(orbit.dist * k, 2.5, 60); };
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(1 + Math.sign(e.deltaY) * 0.08); }, { passive: false });
$('#sw').onclick = () => set(!on);
$('#lang').onclick = () => { en = !en; try { localStorage.setItem('aser_lang', en ? 'en' : 'ar'); } catch (e) { /* storage blocked */ } ui(); };
$('#slide input').oninput = e => { ctx.slider = +e.target.value; st.slide?.(ctx.slider); };
$('#run').onclick = () => { ctx.code = $('#code textarea').value; $('#err').textContent = st.run(ctx.code) || ''; };
for (const b of $('#tabs').children) b.onclick = () => { if (tab !== b.dataset.t) go(ALL.find(s => s.tab === b.dataset.t).id); };
addEventListener('resize', resize);
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#desc').textContent = T('كارت الشاشة وقف من الضغط. افتح الصفحة تاني.', 'The graphics chip stopped under the load. Reload the page.'); });

go(new URLSearchParams(location.search).get('s'));
requestAnimationFrame(loop);
window.GFXLAB = { ids: ALL.map(s => s.id), go, set, ctx, stop: () => { stopped = true; }, step: (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) frame(dt); return { ...R.info.render }; }, tick: (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { t += dt; st.tick?.(t, dt, on); } } };
