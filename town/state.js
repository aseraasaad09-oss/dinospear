// TOWN STATE V01 (13/12, V2.14): run the city like a real country, with the STATE TREASURY.
// The ruler of the city (or the site admin) opens 🏛️ and:
//   * builds state projects from the treasury (park, school, police, hospital, stadium, golden monument) —
//     they rise out of the ground in the 3D city (Blender models, assets/models/gov, blender_src/make_gov_kit.py)
//   * sets laws (weapons ban, car speed limit, night curfew, free food, tax holiday) — the town obeys them (window.DSLaws)
//   * splits a daily budget between army / police / health / schools
//   * gives every citizen money at once (coin rain) or one person a gift
//   * puts on a show everyone in the city sees: fireworks, coin rain, a parade of Blender creatures, breaking news
// V03 (V2.44): 🗳️ elections and 🌍 relations with other countries (assets/js/ds_nations.js), and the ruler's tax (the city_tax that was there).
// Server: sql/countries_v01.sql (gov_feed / gov_build / gov_law / gov_budget / gov_grant_all / gov_announce + elections, treaties, currency).
// Until that SQL is run, the panel works as a local DEMO on this device so it can be tried right away.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const AR = () => (document.documentElement.lang || 'ar') !== 'en';
const T = (a, e) => AR() ? a : e;
const BASE = new URL('../assets/models/', import.meta.url).href;
const SLOTS = [[-38, 2], [4, 38], [46, 0], [-52, -2], [54, 12], [-66, 2], [66, 2], [-66, 14], [-38, -62], [-38, 62], [-56, -48], [52, 56]];   // empty lots, measured in the town (10 m clear, sidewalk height)
const KINDS = {
  park: { p: 2000, ar: 'حديقة عامة', en: 'Public park', fx: ['+ سعادة الناس', '+ happiness'] },
  school: { p: 6000, ar: 'مدرسة', en: 'School', fx: ['+ الشغل بيدّي أكتر', '+ better jobs'] },
  police: { p: 6000, ar: 'قسم شرطة', en: 'Police station', fx: ['+ أمان، سرقة أقل', '+ safety'] },
  hospital: { p: 9000, ar: 'مستشفى', en: 'Hospital', fx: ['+ صحة الناس', '+ health'] },
  stadium: { p: 15000, ar: 'استاد', en: 'Stadium', fx: ['+ فعاليات وماتشات', '+ events'] },
  monument: { p: 25000, ar: 'نُصب دهب', en: 'Golden monument', fx: ['+ هيبة الدولة', '+ prestige'] },
};
const LAWS = {
  no_guns: ['🚫🔫', 'منع السلاح', 'Weapons ban', 'محدش يقدر يضرب نار في المدينة (السكينة بس)', 'Nobody can fire a gun in the city (melee only)'],
  speed: ['🚦', 'حد السرعة', 'Speed limit', 'العربيات بتمشي أبطأ', 'Cars drive slower'],
  curfew: ['🌙', 'حظر تجول بالليل', 'Night curfew', 'المدينة بتضلم والشوارع بتفضى', 'The city goes dark and quiet'],
  free_food: ['🍞', 'أكل ببلاش', 'Free food', 'الدولة بتدفع تمن الأكل', 'The state pays for food'],
  tax_holiday: ['🎁', 'إجازة من الإيجار', 'Rent holiday', 'محدش بيدفع إيجار طول ما القانون شغال', 'No rent while it is on'],
};
const qs = new URLSearchParams(location.search), CITY = +(qs.get('city') || 0) || null;
let sb = null;
try { if (window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) {}

// ---------- the data: the server, or the demo on this device ----------
let demo = false, S = null, lastShow = 0;
const DK = 'ds_gov_demo_' + (CITY || 0);
function demoState() {
  let d = null; try { d = JSON.parse(localStorage.getItem(DK)); } catch (e) {}
  return d || { city: CITY, name: CITY ? T('مدينتك', 'Your city') : 'DINOSPEAR CITY', treasury: 50000, ruler: T('إنت (تجربة)', 'You (demo)'), can: true, projects: [], laws: {}, budget: { army: 0, police: 0, health: 0, school: 0 }, members: 1, shows: [], report: { paid_out: 0, projects_cost: 0, budget_spent: 0 }, last_show: 0, tax: 5, can_tax: true };
}
function demoSave() { try { localStorage.setItem(DK, JSON.stringify(S)); } catch (e) {} }
const missing = e => /Could not find the function|PGRST202|does not exist/i.test((e && (e.message || e.code)) || '');
async function rpc(fn, args) {
  const r = await sb.rpc(fn, args || {}); if (r.error) throw r.error; return r.data;
}
if (sb) window.DS_RPC = rpc;                 // the exchange, elections and relations screens talk through the same connection
async function feed() {
  if (!demo && sb) {
    try { const d = await rpc('gov_feed', { p_city: CITY, p_since: lastShow }); if (d) { S = d; return; } } catch (e) { if (!missing(e)) return; }
  }
  demo = true; S = demoState();
}
const ERR = { NOT_OWNER: ['ده للحاكم أو الأدمن بس', 'Only the ruler or the admin'], NO_COINS: ['الخزينة مفيهاش كفاية', 'The treasury is short'], TAX_0_20: ['الضريبة من 0 لـ 20%', 'Tax is 0 to 20%'], TAKEN: ['المكان ده فيه مبنى', 'That lot is taken'], SLOW: ['استنى دقيقة', 'Wait a minute'], EMPTY: ['مفيش سكان', 'No citizens'], BAD: ['رقم غلط', 'Bad value'] };
function say(t, bad) { try { window.__TA && __TA.toast ? __TA.toast(t) : alert(t); } catch (e) {} if (bad) navigator.vibrate && navigator.vibrate(60); }
function errText(e) { const k = Object.keys(ERR).find(k => String(e && e.message || e).includes(k)); return k ? T(ERR[k][0], ERR[k][1]) : String(e && e.message || e); }
// one action: on the server, or applied to the demo the same way the SQL does it
async function act(fn, args, local) {
  try {
    if (demo) { const r = local(); if (r) throw new Error(r); demoSave(); }
    else await rpc(fn, args);
    await feed(); sync(); panel(); return true;
  } catch (e) { say('⚠️ ' + errText(e), true); return false; }
}
const pushShow = (kind, msg) => { S.last_show = (S.last_show || 0) + 1; S.shows = [{ id: S.last_show, kind, msg, by: S.ruler, at: Date.now() }]; };

// ---------- 3D: the state buildings in the city ----------
const loader = new GLTFLoader(), cache = {}, built = new Map();
let K = null, scene = null;
function root() {
  const T3 = window.Town3D; if (!T3 || !T3.me) return null; let s = T3.me(); if (!s) return null; while (s.parent) s = s.parent; if (!s.isScene) return null;
  scene = s; if (K) { let r = K; while (r.parent) r = r.parent; if (r === s) return K; }
  K = null; s.traverse(o => { if (!K && o.userData && o.userData.span && o.userData.R) K = o; }); return K || s;
}
function model(kind) {
  if (!cache[kind]) cache[kind] = new Promise(res => loader.load(BASE + 'gov/' + kind + '.glb', g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); res(g.scene);
  }, undefined, () => res(null)));
  return cache[kind];
}
async function place(p, fresh) {
  const k = root(); if (!k) return; const key = p.slot + ':' + p.kind; if (built.has(key)) return;
  built.set(key, null);
  const m = await model(p.kind); if (!m) return;
  const [x, z] = SLOTS[p.slot] || SLOTS[0], o = m.clone(true);
  o.position.set(x, 0, z); o.rotation.y = Math.atan2(-x, -z); o.scale.setScalar(.8); o.userData.govSlot = p.slot;
  k.add(o); built.set(key, o);
  try { if (window.DSObs && !o.userData.obs) o.userData.obs = DSObs(x, z, p.kind === 'park' ? 0 : 4.3); } catch (e) {}
  if (fresh) { o.userData.rise = 0; rising.push(o); fireworks(new THREE.Vector3(x, 10, z), 4); }
}
function sync() {
  if (!S) return;
  const want = new Set((S.projects || []).map(p => p.slot + ':' + p.kind));
  for (const [key, o] of built) if (!want.has(key)) { if (o) { o.parent && o.parent.remove(o); if (o.userData.obs) o.userData.obs.on = false; } built.delete(key); }
  (S.projects || []).forEach(p => place(p, false));
  window.DSLaws = Object.assign({}, S.laws || {});
  curfew(!!(S.laws && S.laws.curfew));
  chips();
}

// ---------- the shows ----------
const rising = [], parts = [], coins = [], walkers = [];
let fxGroup = null;
function fxRoot() { root(); if (!scene) return null; if (!fxGroup || !fxGroup.parent) { fxGroup = new THREE.Group(); fxGroup.name = 'dsGovFx'; scene.add(fxGroup); } return fxGroup; }
const COLS = ['#f43f5e', '#facc15', '#22d3ee', '#a78bfa', '#4ade80', '#fb923c', '#ffffff'];
function fireworks(at, n) {
  const g = fxRoot(); if (!g) return;
  for (let b = 0; b < n; b++) setTimeout(() => {
    const N = 90, pos = new Float32Array(N * 3), vel = [], c = new THREE.Color(COLS[(Math.random() * COLS.length) | 0]);
    const o = at.clone().add(new THREE.Vector3((Math.random() - .5) * 30, 16 + Math.random() * 12, (Math.random() - .5) * 30));
    for (let i = 0; i < N; i++) { pos.set([o.x, o.y, o.z], i * 3); const v = new THREE.Vector3().randomDirection().multiplyScalar(9 + Math.random() * 6); vel.push(v); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: c, size: .7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, mat); g.add(pts); parts.push({ pts, vel, life: 2.2 });
    const light = new THREE.PointLight(c, 60, 60); light.position.copy(o); g.add(light); parts.push({ light, life: .5 });
    boom();
  }, b * 380);
}
async function coinRain() {
  const g = fxRoot(), me = window.Town3D && Town3D.me(); if (!g || !me) return;
  let m = null; try { m = await new Promise(res => loader.load(BASE + 'kit/objects/o045.glb', x => res(x.scene), undefined, () => res(null))); } catch (e) {}
  for (let i = 0; i < 70; i++) {
    const o = m ? m.clone(true) : new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .08, 16), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: .9, roughness: .25 }));
    o.position.set(me.position.x + (Math.random() - .5) * 26, 14 + Math.random() * 18, me.position.z + (Math.random() - .5) * 26);
    o.scale.setScalar(m ? 1.4 : 1); g.add(o); coins.push({ o, v: 0, spin: 3 + Math.random() * 5, life: 7 });
  }
  ding();
}
async function parade() {
  const g = fxRoot(); if (!g) return;
  const ids = ['c077', 'c003', 'c024', 'c057', 'c099', 'c090', 'c013', 'c070'];
  ids.forEach((id, i) => loader.load(BASE + 'kit/creatures/' + id + '.glb', x => {
    const o = x.scene; o.scale.setScalar(2.2); g.add(o);
    const mix = new THREE.AnimationMixer(o); x.animations.forEach(a => mix.clipAction(a).play());
    walkers.push({ o, mix, a: i / ids.length * Math.PI * 2, life: 28 });
  }));
  drum();
}
function news(msg) {
  let b = document.getElementById('govNews');
  if (!b) { b = document.createElement('div'); b.id = 'govNews'; document.body.appendChild(b); }
  b.innerHTML = '<b>📰 ' + T('خبر عاجل', 'BREAKING') + '</b><span>' + esc(msg) + '</span>';
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 9000);
}
function showText(s) {
  const m = String(s.msg || '');
  if (m.startsWith('build:')) { const k = KINDS[m.slice(6)]; return k ? T('الدولة بنت: ' + k.ar + ' 🏗️', 'The state built a new ' + k.en + ' 🏗️') : ''; }
  if (m.startsWith('law:')) { const [, k, v] = m.split(':'), L = LAWS[k]; return L ? (L[0] + ' ' + (v === '0' ? T('اتلغى: ', 'Cancelled: ') : T('قانون جديد: ', 'New law: ')) + T(L[1], L[2]) + (k === 'speed' && v !== '0' ? ' ' + v + ' km/h' : '')) : ''; }
  if (m.startsWith('elected:')) return T('الناس اختارت حاكم جديد: ' + m.slice(8) + ' 🗳️', 'The people elected a new ruler: ' + m.slice(8) + ' 🗳️');
  if (m.startsWith('grant:')) return T('الدولة صرفت ' + m.slice(6) + ' عملة لكل مواطن 🪙', 'The state gave every citizen ' + m.slice(6) + ' coins 🪙');
  return m;
}
function play(s) {
  const me = window.Town3D && Town3D.me(), at = me ? me.position.clone() : new THREE.Vector3();
  const txt = showText(s);
  if (s.kind === 'fireworks') fireworks(at, 6);
  else if (s.kind === 'coins') coinRain();
  else if (s.kind === 'parade') parade();
  if (txt) news(txt + (s.by ? ' — ' + s.by : ''));
}
let nightLight = null;
function curfew(on) {
  const s = scene || (root(), scene); if (!s) return;
  if (on && !nightLight) { nightLight = document.createElement('div'); nightLight.id = 'govNight'; document.body.appendChild(nightLight); }
  if (nightLight) nightLight.style.opacity = on ? '1' : '0';
}
// ---------- little sounds ----------
let ac = null; const A = () => { try { return ac || (ac = new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { return null; } };
function tone(f, d, type, v, slide) { const a = A(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + d); g.gain.setValueAtTime(v || .12, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d); }
function boom() { const a = A(); if (!a) return; const n = a.sampleRate * .5, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = a.createBufferSource(), g = a.createGain(); g.gain.value = .25; s.buffer = b; s.connect(g).connect(a.destination); s.start(); tone(180, .4, 'sine', .2, 40); }
function ding() { [880, 1320, 1760].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .1), i * 90)); }
function drum() { for (let i = 0; i < 12; i++) setTimeout(() => tone(i % 4 === 0 ? 90 : 140, .18, 'sine', .25, 50), i * 260); }

// ---------- the frame loop for the shows ----------
let last = performance.now();
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  for (let i = rising.length - 1; i >= 0; i--) { const o = rising[i]; o.userData.rise += dt / 1.6; const t = Math.min(1, o.userData.rise), e = 1 - Math.pow(1 - t, 3); o.position.y = (e - 1) * 9; o.scale.setScalar(.8 * (t < 1 ? .6 + .4 * e + Math.sin(t * Math.PI) * .12 : 1)); if (t >= 1) rising.splice(i, 1); }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.pts) { const a = p.pts.geometry.attributes.position; for (let j = 0; j < p.vel.length; j++) { const v = p.vel[j]; v.y -= 9 * dt; v.multiplyScalar(1 - dt * 1.2); a.setXYZ(j, a.getX(j) + v.x * dt, a.getY(j) + v.y * dt, a.getZ(j) + v.z * dt); } a.needsUpdate = true; p.pts.material.opacity = Math.max(0, p.life / 2.2); }
    if (p.light) p.light.intensity = Math.max(0, p.life) * 120;
    if (p.life <= 0) { const o = p.pts || p.light; o.parent && o.parent.remove(o); if (p.pts) { p.pts.geometry.dispose(); p.pts.material.dispose(); } parts.splice(i, 1); }
  }
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i]; c.life -= dt; c.v -= 14 * dt; c.o.position.y = Math.max(.2, c.o.position.y + c.v * dt); if (c.o.position.y <= .2) c.v = Math.abs(c.v) * .35;
    c.o.rotation.y += c.spin * dt; c.o.rotation.x += c.spin * .3 * dt;
    if (c.life <= 0) { c.o.parent && c.o.parent.remove(c.o); coins.splice(i, 1); }
  }
  for (let i = walkers.length - 1; i >= 0; i--) {
    const w = walkers[i]; w.life -= dt; w.a += dt * .22; w.mix.update(dt);
    const R = 17; w.o.position.set(Math.cos(w.a) * R, Math.abs(Math.sin(now / 160 + i)) * .3, Math.sin(w.a) * R); w.o.rotation.y = -w.a;
    if (w.life <= 0) { w.o.parent && w.o.parent.remove(w.o); walkers.splice(i, 1); }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---------- the panel ----------
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => (+n || 0).toLocaleString('en');
let tab = 'build', open = false;
const css = document.createElement('style');
css.textContent = `
#govBtn{position:fixed;left:10px;top:50%;transform:translateY(-50%);z-index:60;width:52px;height:52px;border-radius:16px;border:1px solid #ffffff33;background:linear-gradient(160deg,#1e3a8a,#0f172a);color:#fff;font-size:26px;box-shadow:0 6px 20px #0008;cursor:pointer}
#govBtn:active{transform:translateY(-50%) scale(.92)}
#govBtn small{position:absolute;bottom:-16px;left:0;right:0;font-size:10px;text-align:center;color:#fde68a;text-shadow:0 1px 2px #000}
#govP{position:fixed;inset:auto 0 0 0;max-height:78vh;z-index:2147483100;background:linear-gradient(180deg,#0f172af2,#020617f7);backdrop-filter:blur(10px);color:#e2e8f0;border-radius:22px 22px 0 0;border-top:1px solid #ffffff22;font:14px system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl;transform:translateY(105%);transition:transform .35s cubic-bezier(.2,.9,.2,1.1);overflow:auto;padding:14px 14px 24px}
#govP.on{transform:none}
#govP h3{margin:0 0 4px;font-size:18px;display:flex;align-items:center;gap:8px}
#govP .x{position:absolute;left:12px;top:10px;background:#ffffff14;border:0;color:#fff;border-radius:10px;width:34px;height:34px;font-size:18px}
#govP .tr{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
#govP .kv{flex:1;min-width:100px;background:#ffffff0d;border:1px solid #ffffff14;border-radius:14px;padding:8px 10px}
#govP .kv small{display:block;color:#94a3b8;font-size:11px}#govP .kv b{font-size:18px;color:#fde68a}
#govP .tabs{display:flex;gap:6px;overflow:auto;margin:6px 0 10px}#govP .tabs button{flex:none;border:1px solid #ffffff22;background:#ffffff0a;color:#cbd5e1;border-radius:999px;padding:7px 12px;font-weight:700}
#govP .tabs button.on{background:#facc15;color:#1a1300;border-color:#facc15}
#govP .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#govP .card{background:#ffffff0d;border:1px solid #ffffff18;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px;transition:transform .15s}
#govP .card:hover{transform:translateY(-2px)}#govP .card img{width:100%;height:110px;object-fit:contain;background:radial-gradient(#334155,#0f172a);border-radius:12px}
#govP .card b{font-size:15px}#govP .card small{color:#94a3b8}
#govP button.go{border:0;border-radius:12px;padding:9px 12px;font-weight:800;background:linear-gradient(180deg,#fde047,#eab308);color:#1a1300;cursor:pointer}
#govP button.go:disabled{opacity:.4}#govP button.red{background:linear-gradient(180deg,#f87171,#dc2626);color:#fff}#govP button.blue{background:linear-gradient(180deg,#60a5fa,#2563eb);color:#fff}
#govP .law{display:flex;align-items:center;gap:10px;background:#ffffff0a;border-radius:14px;padding:10px;margin-bottom:6px}#govP .law .e{font-size:26px}#govP .law div{flex:1}
#govP .law small{display:block;color:#94a3b8}
#govP .sw{width:52px;height:30px;border-radius:99px;background:#334155;position:relative;border:0;flex:none}#govP .sw:after{content:'';position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:right .2s}
#govP .sw.on{background:#22c55e}#govP .sw.on:after{right:25px}
#govP input[type=range]{width:100%;accent-color:#facc15}#govP input[type=number],#govP input[type=text]{background:#ffffff12;border:1px solid #ffffff22;color:#fff;border-radius:10px;padding:8px;width:100%;box-sizing:border-box}
#govP .row{display:flex;gap:8px;align-items:center;margin:6px 0}
#govP .demo{background:#7c2d12aa;border:1px solid #fb923c;border-radius:12px;padding:8px 10px;font-size:12px;margin:6px 0}
#govP .bar{height:10px;border-radius:99px;background:#ffffff14;overflow:hidden}#govP .bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#facc15)}
#govP .slots{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:8px 0;max-width:420px}#govP .slots button{height:42px;border-radius:10px;border:1px solid #ffffff22;background:#ffffff0a;color:#fff;font-size:18px}
#govP .slots button.sel{outline:2px solid #facc15;background:#facc1533}#govP .slots button.full{background:#1e3a8a}
#govChips{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:55;display:flex;gap:6px;pointer-events:none}
#govChips span{background:#0f172acc;border:1px solid #ffffff22;color:#fff;border-radius:99px;padding:3px 9px;font:700 12px system-ui}
#govNews{position:fixed;top:12px;left:50%;transform:translate(-50%,-140%);z-index:2147483150;display:flex;gap:10px;align-items:center;max-width:92vw;background:linear-gradient(90deg,#b91c1c,#7f1d1d);color:#fff;border-radius:14px;padding:10px 14px;font:700 15px system-ui;box-shadow:0 10px 30px #0009;transition:transform .45s cubic-bezier(.2,1.4,.3,1);direction:rtl}
#govNews.on{transform:translate(-50%,0)}#govNews b{background:#fff;color:#b91c1c;border-radius:8px;padding:2px 8px;font-size:12px;animation:govBlink 1s infinite}
@keyframes govBlink{50%{opacity:.4}}
#govNight{position:fixed;inset:0;pointer-events:none;z-index:40;background:radial-gradient(circle at 50% 60%,#0000 30%,#020617b0 100%);transition:opacity 1.5s;opacity:0}
`;
document.head.appendChild(css);
const btn = document.createElement('button'); btn.id = 'govBtn'; btn.innerHTML = '🏛️<small>' + T('الدولة', 'State') + '</small>'; btn.title = T('إدارة الدولة', 'Run the state');
const P = document.createElement('div'); P.id = 'govP';
document.body.append(btn, P);
btn.onclick = () => { open = !open; P.classList.toggle('on', open); if (open) { tone(520, .12, 'triangle', .08); panel(); } else dropLive(); };
function chips() {
  let c = document.getElementById('govChips'); if (!c) { c = document.createElement('div'); c.id = 'govChips'; document.body.appendChild(c); }
  c.innerHTML = Object.keys(S && S.laws || {}).filter(k => LAWS[k]).map(k => '<span>' + LAWS[k][0] + ' ' + T(LAWS[k][1], LAWS[k][2]) + (k === 'speed' ? ' ' + S.laws[k] : '') + '</span>').join('');
}
let selSlot = -1, live = null, liveTab = '';                  // live = the elections / relations screen, which refreshes itself
function dropLive() { if (live) { live.stop(); live = null; } liveTab = ''; }
function panel(poll) {
  if (!open) dropLive();
  if (!open || !S) return;
  if (poll && liveTab === tab && live) return;
  dropLive();
  const can = !!S.can, tre = +S.treasury || 0, used = new Map((S.projects || []).map(p => [p.slot, p.kind]));
  if (selSlot < 0 || used.has(selSlot)) selSlot = [...SLOTS.keys()].find(i => !used.has(i)) ?? -1;
  const tabs = [['build', '🏗️ ' + T('مشاريع', 'Projects')], ['laws', '⚖️ ' + T('قوانين', 'Laws')], ['budget', '📊 ' + T('ميزانية', 'Budget')], ['money', '🪙 ' + T('فلوس للناس', 'Money')], ['show', '🎆 ' + T('حركات', 'Shows')], ['vote', '🗳️ ' + T('انتخابات', 'Elections')], ['world', '🌍 ' + T('الدول', 'Countries')], ['report', '🧾 ' + T('تقرير', 'Report')]];
  let h = '<button class="x" id="gx">✕</button><h3>🏛️ ' + esc(S.name || '') + '</h3>' +
    (demo ? '<div class="demo">🧪 ' + T('تجربة على جهازك: لما تشغّل ملف countries_v01.sql في Supabase، الخزينة والمباني والقوانين هتبقى حقيقية والكل هيشوفها.', 'Demo on this device: once countries_v01.sql runs in Supabase, the treasury, buildings and laws are real and everyone sees them.') + '</div>' : '') +
    '<div class="tr"><div class="kv"><small>' + T('خزينة الدولة', 'State treasury') + '</small><b>🏦 ' + fmt(tre) + '</b></div><div class="kv"><small>' + T('الحاكم', 'Ruler') + '</small><b style="font-size:15px">👑 ' + esc(S.ruler || '—') + '</b></div><div class="kv"><small>' + T('السكان', 'Citizens') + '</small><b>👥 ' + fmt(S.members) + '</b></div></div>' +
    (can ? '' : '<div class="demo" style="background:#1e293b">' + T('إنت شايف الدولة بس. الحاكم أو الأدمن هما اللي بيغيّروا.', 'You can look. Only the ruler or the admin can change things.') + '</div>') +
    '<div class="tabs">' + tabs.map(t => '<button data-t="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div>';
  if (tab === 'build') {
    h += '<small>' + T('اختار أرض فاضية في المدينة:', 'Pick an empty lot in the city:') + '</small><div class="slots">' + SLOTS.map((s, i) => '<button data-s="' + i + '" class="' + (used.has(i) ? 'full' : '') + (i === selSlot ? ' sel' : '') + '">' + (used.has(i) ? ({ park: '🌳', school: '🏫', police: '🚓', hospital: '🏥', stadium: '🏟️', monument: '🗿' }[used.get(i)] || '🏢') : (i + 1)) + '</button>').join('') + '</div>' +
      '<div class="grid">' + Object.entries(KINDS).map(([k, v]) => '<div class="card"><img src="../assets/models/gov/' + k + '.png" onerror="this.style.display=\'none\'" alt=""><b>' + T(v.ar, v.en) + '</b><small>' + T(v.fx[0], v.fx[1]) + '</small><button class="go" data-b="' + k + '"' + (!can || tre < v.p || selSlot < 0 ? ' disabled' : '') + '>🏦 ' + fmt(v.p) + '</button></div>').join('') + '</div>';
    if (can && used.size) h += '<p><small>' + T('تهدّ مبنى؟ بيرجعلك ربع تمنه.', 'Knock one down? You get a quarter back.') + '</small></p><div class="row">' + [...used].map(([s, k]) => '<button class="go red" data-d="' + s + '">💥 ' + T(KINDS[k].ar, KINDS[k].en) + ' #' + (s + 1) + '</button>').join('') + '</div>';
  } else if (tab === 'laws') {
    if (S.tax != null) h += '<div class="law"><span class="e">💸</span><div><b>' + T('الضريبة', 'Tax') + ' <span id="txv">' + S.tax + '%</span> ' + T('في الأسبوع', 'a week') + '</b><small>' + T('ضريبة عالية تملا الخزينة، بس الناس بتزعل', 'A high tax fills the treasury, but people get upset') + '</small><input type="range" id="tx" min="0" max="20" value="' + S.tax + '" aria-label="' + T('الضريبة', 'Tax') + '"' + (S.can_tax ? '' : ' disabled') + '></div></div>';
    h += Object.entries(LAWS).map(([k, L]) => { const on = !!(S.laws || {})[k]; return '<div class="law"><span class="e">' + L[0] + '</span><div><b>' + T(L[1], L[2]) + '</b><small>' + T(L[3], L[4]) + '</small>' + (k === 'speed' ? '<input type="range" min="20" max="120" step="10" value="' + ((S.laws || {}).speed || 50) + '" id="spd"' + (can ? '' : ' disabled') + '>' : '') + '</div><button class="sw' + (on ? ' on' : '') + '" data-l="' + k + '"' + (can ? '' : ' disabled') + '></button></div>'; }).join('');
  } else if (tab === 'budget') {
    const b = S.budget || { army: 0, police: 0, health: 0, school: 0 }, tot = b.army + b.police + b.health + b.school;
    h += '<small>' + T('كل يوم بيتصرف النسبة دي من الخزينة. الجيش بيزوّد عدد العساكر.', 'Every day this share of the treasury is spent. The army share adds soldiers.') + '</small>' +
      [['army', '🪖', 'الجيش', 'Army'], ['police', '🚓', 'الشرطة', 'Police'], ['health', '🏥', 'الصحة', 'Health'], ['school', '🏫', 'التعليم', 'Schools']].map(([k, e, a, en]) => '<div class="row"><span style="font-size:22px">' + e + '</span><div style="flex:1"><b>' + T(a, en) + ' <span id="bv_' + k + '">' + (b[k] || 0) + '%</span></b><input type="range" min="0" max="20" value="' + (b[k] || 0) + '" data-bg="' + k + '"' + (can ? '' : ' disabled') + '></div></div>').join('') +
      '<div class="bar"><i style="width:' + Math.min(100, tot / .8) + '%"></i></div><p><small>' + T('المجموع في اليوم: ', 'Per day: ') + tot + '% ≈ 🏦 ' + fmt(Math.floor(tre * tot / 100)) + '</small></p>' + (can ? '<button class="go" id="bsave">💾 ' + T('احفظ الميزانية', 'Save the budget') + '</button>' : '');
  } else if (tab === 'money') {
    h += '<b>🪙 ' + T('فلوس لكل الناس', 'Money for everyone') + '</b><div class="row"><input type="number" id="each" min="1" value="50"><button class="go" id="gall"' + (can ? '' : ' disabled') + '>' + T('اصرف لكل مواطن', 'Give every citizen') + '</button></div><small id="gsum"></small>' +
      '<p><small>' + T('ولو عايز تدّي حد واحد، من 🏛️ حكومة دولتي في صفحة العالم (صرف من الخزينة).', 'For one person, use 🏛️ My government on the world page (pay from the treasury).') + '</small></p>';
  } else if (tab === 'show') {
    h += '<div class="grid">' + [['fireworks', '🎆', 'ألعاب نارية', 'Fireworks'], ['coins', '🪙', 'مطر عملات (شكل بس)', 'Coin rain (just for show)'], ['parade', '🥁', 'استعراض كائنات', 'Creature parade'], ['news', '📰', 'خبر عاجل', 'Breaking news']].map(([k, e, a, en]) => '<div class="card" style="align-items:center;text-align:center"><span style="font-size:38px">' + e + '</span><b>' + T(a, en) + '</b><button class="go blue" data-sh="' + k + '"' + (can ? '' : ' disabled') + '>' + T('شغّل للكل', 'Play for all') + '</button></div>').join('') + '</div>' +
      '<div class="row"><input type="text" id="msg" maxlength="120" placeholder="' + T('اكتب رسالة للشعب (اختياري)', 'A message to the people (optional)') + '"></div>';
  } else if (tab === 'vote' || tab === 'world') {
    h += '<div id="live"></div>';
  } else {
    const r = S.report || {};
    h += '<div class="tr"><div class="kv"><small>' + T('اتصرف على الناس (7 أيام)', 'Paid to people (7 days)') + '</small><b>' + fmt(r.paid_out) + '</b></div><div class="kv"><small>' + T('المشاريع', 'Projects') + '</small><b>' + fmt(r.projects_cost) + '</b></div><div class="kv"><small>' + T('الميزانية', 'Budget') + '</small><b>' + fmt(r.budget_spent) + '</b></div></div>' +
      '<p><small>' + T('المباني: ', 'Buildings: ') + ((S.projects || []).map(p => T(KINDS[p.kind].ar, KINDS[p.kind].en)).join('، ') || '—') + '</small></p>' +
      '<p><small>' + T('القوانين: ', 'Laws: ') + (Object.keys(S.laws || {}).map(k => LAWS[k] ? T(LAWS[k][1], LAWS[k][2]) : k).join('، ') || '—') + '</small></p>';
  }
  P.innerHTML = h;
  const $ = id => P.querySelector('#' + id);
  if ($('live') && window.DSNations) { liveTab = tab; live = tab === 'vote' ? DSNations.elections($('live'), { city: S.city || CITY }) : DSNations.world($('live'), {}); }
  $('gx').onclick = () => { open = false; P.classList.remove('on'); dropLive(); };
  const tx = $('tx'); if (tx) { tx.oninput = () => { $('txv').textContent = tx.value + '%'; }; tx.onchange = () => act('city_tax', { p_tax: +tx.value }, () => { S.tax = +tx.value; }).then(ok => ok && say('💸 ' + T('الضريبة بقت ', 'Tax is now ') + S.tax + '%')); }
  P.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; panel(); });
  P.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s; if (!used.has(i)) { selSlot = i; panel(); } });
  P.querySelectorAll('[data-b]').forEach(b => b.onclick = async () => {
    const kind = b.dataset.b, slot = selSlot, price = KINDS[kind].p;
    const ok = await act('gov_build', { p_city: S.city, p_kind: kind, p_slot: slot }, () => { if (S.treasury < price) return 'NO_COINS'; S.treasury -= price; S.projects.push({ kind, slot }); S.report.projects_cost += price; pushShow('fireworks', 'build:' + kind); });
    if (ok) { built.delete(slot + ':' + kind); place({ kind, slot }, true); news(showText({ msg: 'build:' + kind })); }
  });
  P.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const slot = +b.dataset.d; if (!confirm(T('تهدّ المبنى ده؟', 'Knock this down?'))) return; act('gov_demolish', { p_city: S.city, p_slot: slot }, () => { const p = S.projects.find(x => x.slot === slot); if (p) { S.treasury += Math.floor(KINDS[p.kind].p / 4); S.projects = S.projects.filter(x => x !== p); } }); });
  P.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
    const k = b.dataset.l, on = !(S.laws || {})[k], v = on ? (k === 'speed' ? +(($('spd') || {}).value || 50) : 1) : 0;
    act('gov_law', { p_city: S.city, p_k: k, p_v: v }, () => { if (v) S.laws[k] = v; else delete S.laws[k]; pushShow('news', 'law:' + k + ':' + v); }).then(ok => ok && news(showText({ msg: 'law:' + k + ':' + v })));
  });
  const spd = $('spd'); if (spd) spd.onchange = () => { if ((S.laws || {}).speed) act('gov_law', { p_city: S.city, p_k: 'speed', p_v: +spd.value }, () => { S.laws.speed = +spd.value; }); };
  P.querySelectorAll('[data-bg]').forEach(r => r.oninput = () => { const s = P.querySelector('#bv_' + r.dataset.bg); if (s) s.textContent = r.value + '%'; });
  const bs = $('bsave'); if (bs) bs.onclick = () => { const v = k => +P.querySelector('[data-bg="' + k + '"]').value; const b = { army: v('army'), police: v('police'), health: v('health'), school: v('school') }; act('gov_budget', { p_city: S.city, p_army: b.army, p_police: b.police, p_health: b.health, p_school: b.school }, () => { S.budget = b; }).then(ok => ok && say('✔ ' + T('الميزانية اتحفظت', 'Budget saved'))); };
  const each = $('each'), gsum = $('gsum'); if (each) { const up = () => gsum.textContent = '= 🏦 ' + fmt((+each.value || 0) * (S.members || 0)) + ' ' + T('من الخزينة', 'from the treasury'); each.oninput = up; up(); }
  const ga = $('gall'); if (ga) ga.onclick = () => { const n = Math.floor(+each.value); if (!(n >= 1)) { say('⚠️ ' + T('اكتب رقم أكبر من صفر', 'Type a number above zero'), true); return; } act('gov_grant_all', { p_city: S.city, p_each: n }, () => { const t = n * (S.members || 1); if (S.treasury < t) return 'NO_COINS'; S.treasury -= t; S.report.paid_out += t; pushShow('coins', 'grant:' + n); }).then(ok => { if (ok) { coinRain(); news(showText({ msg: 'grant:' + n })); } }); };
  P.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { const k = b.dataset.sh, m = ($('msg') || {}).value || ''; act('gov_announce', { p_city: S.city, p_kind: k, p_msg: m }, () => { pushShow(k, m); }).then(ok => ok && play({ kind: k, msg: m || (k === 'news' ? T('بيان من الحكومة', 'A word from the government') : ''), by: S.ruler })); });
}

// ---------- start: load the state, then poll it so everyone sees the ruler's changes ----------
const seen = new Set();
async function loop(first) {
  await feed(); sync();
  if (S && !demo) for (const s of S.shows || []) { if (seen.has(s.id)) continue; seen.add(s.id); if (!first) play(s); }
  if (S) lastShow = Math.max(lastShow, +S.last_show || 0);
  if (open) panel(true);
}
function wait() { if (root()) { loop(true); setInterval(() => { if (!document.hidden) loop(false); }, 9000); } else setTimeout(wait, 700); }
wait();
window.DSGov = { state: () => S, demo: () => demo, play, fireworks: () => fireworks(new THREE.Vector3(), 5), coinRain, parade };
