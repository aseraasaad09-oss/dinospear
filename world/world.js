// DINOSPEAR WORLD V01 (V2.11.0, 13/12) — the new start of the program.
// A 3D globe with 6 continents (sea, desert, mountain, land, snow, forest). Pick a continent → pick a country → enter it,
// or buy your own country (the price goes up with every country sold, and drops to half when it reaches 1,000,000).
// Your country's panel: the coin and how strong it is (demand), work, food, exchange, rent, the ruler's staff, the treasury, coups.
// Server: sql/world_economy_v01.sql (+ city_wars_v01.sql). Without it the page still works with example countries.
import * as THREE from 'three';
import { buildEarth, isLand, snapLand } from './earth.js?v=V03';   // V2.13: the real Earth
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// V2.12.0: every country on the globe is a tiny Blender-made town (assets/models/town_pin.glb, from blender_src/make_models.py)
let TOWN = null;
const townReady = new GLTFLoader().loadAsync('../assets/models/town_pin.glb?v=V01').then(g => { TOWN = g.scene; }).catch(() => {});

const $ = id => document.getElementById(id);
const EN = (() => { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
const T = (a, e) => EN ? e : a;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(+n || 0).toLocaleString(EN ? 'en' : 'ar-EG');
if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- continents ----------
const CONT = [
  { t: 'land', em: '🌾', n: ['قارة السهول', 'Plains'], d: ['أرض خضرا وزراعة كتير — أسهل مكان تبدأ فيه.', 'Green farmland — the easiest place to start.'], col: 0x4ade80, lat: 50, lon: 15 },
  { t: 'desert', em: '🏜️', n: ['قارة الصحرا', 'Desert'], d: ['رملة ودهب وقوافل. الأكل غالي بس التجارة مكسب.', 'Sand, gold and caravans. Food costs more, trade pays.'], col: 0xfbbf24, lat: 14, lon: 18 },
  { t: 'mountain', em: '⛰️', n: ['قارة الجبال', 'Mountains'], d: ['صخر ومناجم. صعب حد يهجم عليك هنا.', 'Rock and mines. Hard to attack.'], col: 0xa8a29e, lat: 45, lon: 90 },
  { t: 'snow', em: '❄️', n: ['قارة التلج', 'Snow'], d: ['برد وتلج. الناس قليلة بس متماسكة.', 'Cold and quiet. Few people, strong together.'], col: 0xe0f2fe, lat: 52, lon: -102 },
  { t: 'forest', em: '🌲', n: ['قارة الغابات', 'Forests'], d: ['شجر وخشب وصيد. خير كتير للي بيتعب.', 'Trees, wood and hunting. Rich for hard workers.'], col: 0x15803d, lat: -12, lon: -60 },
  { t: 'sea', em: '🌊', n: ['جزر البحر', 'Sea islands'], d: ['جزر وموانئ. السمك والسفن هما الاقتصاد.', 'Islands and harbours. Fish and ships are the economy.'], col: 0x22d3ee, lat: -25, lon: 135 }
];
const CBY = Object.fromEntries(CONT.map(c => [c.t, c]));
const COIN = { 1: ['نيلي', '💧'], 2: ['رملة', '🏜️'], 3: ['صدفة', '🐚'], 4: ['صخرة', '🪨'], 5: ['نور', '✨'], 6: ['ورقة', '🍃'], 7: ['ريحة', '🌀'], 8: ['جمرة', '🔥'], 9: ['تلجة', '❄️'], 10: ['نجمة', '⭐'], 11: ['آسر', '👑'], 12: ['ليجا', '🏛️'] };
const ROLES = { accountant: ['💼', 'محاسب', 'Accountant'], minister: ['📜', 'وزير', 'Minister'], general: ['🎖️', 'قائد الجيش', 'General'], judge: ['⚖️', 'قاضي', 'Judge'], police: ['👮', 'شرطة', 'Police'] };
const ERR = { LOGIN: ['سجّل دخول الأول', 'Sign in first'], NO_COINS: ['الفلوس مش كفاية', 'Not enough coins'], NOT_OWNER: ['ده للحاكم بس', 'Only the ruler can do that'], HAVE_CITY: ['عندك دولة خلاص', 'You already have a country'],
  NOT_MEMBER: ['الاسم ده مش من شعب دولتك', 'That name is not one of your people'], COOLDOWN: ['استنى شوية وجرّب تاني', 'Wait a bit and try again'], LIMIT: ['وصلت لأقصى صرف النهارده', 'You reached today\'s limit'],
  NO_CITY: ['انت مش في دولة لسه', 'You are not in a country yet'], HUNGRY: ['انت جعان 🍞 — كُل الأول', 'You are hungry 🍞 — eat first'], FULL: ['مفيش مكان', 'No room'], BAD: ['الرقم مش مظبوط', 'Check the number'],
  YOU_RUN_IT: ['انت الحاكم — مش هتعمل انقلاب على نفسك 😄', 'You rule it 😄'], ALREADY: ['في انقلاب شغال دلوقتي — امضي عليه', 'A coup is already on — sign it'] };

// ---------- server ----------
const sb = window.supabase && window.ASER_KEY && !/__ANON_KEY__/.test(window.ASER_KEY) ? window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
const rpc = (fn, args) => sb ? sb.rpc(fn, args || {}).then(r => { if (r.error) throw r.error; return r.data; }) : Promise.reject(new Error('offline'));
function errText(e) { const m = String((e && (e.message || e.details)) || e || ''); for (const k in ERR) if (m.indexOf(k) >= 0) return T(ERR[k][0], ERR[k][1]); if (/function .* does not exist|PGRST202/i.test(m)) return T('الجزء ده محتاج تحديث السيرفر', 'This part needs the server update'); return T('حصلت مشكلة — جرّب تاني', 'Something went wrong — try again'); }
const S = { list: [], demo: true, price: 100, login: false, gov: null, cont: null, sel: null, tab: 'econ' };

function demoList() {
  const ter = ['sea', 'desert', 'sea', 'mountain', 'land', 'forest', 'land', 'land', 'snow', 'land', 'land', 'land'];
  const nm = ['مدينة النيل', 'مدينة الصحرا', 'مدينة البحر', 'مدينة الجبل', 'مدينة النور', 'مدينة الغابة', 'مدينة الريح', 'مدينة النار', 'مدينة التلج', 'مدينة النجوم', 'مدينة آسر', 'مدينة ليجاسي'];
  return nm.map((n, i) => ({ id: i + 1, name: n, terrain: ter[i], coin: COIN[i + 1][0], icon: COIN[i + 1][1], strength: +(0.6 + ((i * 37) % 30) / 10).toFixed(2), rate: 0, members: 3 + (i * 7) % 22 }))
    .map(c => (c.rate = +(10 / c.strength).toFixed(2), c));
}
async function load() {
  if (!sb) { S.list = demoList(); S.demo = true; return; }
  try { const s = await sb.auth.getSession(); S.login = !!(s.data && s.data.session); } catch (e) {}
  try { S.list = (await rpc('world_fx')) || []; S.demo = false; }
  catch (e) {
    try { const l = await rpc('city_list2'); S.list = (l || []).map(c => ({ id: c.id, name: c.name, terrain: c.terrain || 'land', coin: c.coin_name, icon: c.coin_icon, strength: c.econ ? +(0.5 + c.econ / 100).toFixed(2) : 1, rate: +c.rate || 10, members: c.members })); S.demo = false; }
    catch (e2) { S.list = demoList(); S.demo = true; }
  }
  S.list.forEach(c => { const m = COIN[c.id]; if (m && (!c.coin || c.coin === 'دينار')) { c.coin = m[0]; c.icon = m[1]; } if (!CBY[c.terrain]) c.terrain = 'land'; });
  try { S.price = +(await rpc('country_price')) || S.price; } catch (e) {}
  if (S.login) { try { S.gov = await rpc('gov_state'); } catch (e) { S.gov = null; } }
}

// ---------- 3D ----------
const cv = $('cv');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050816);
const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400); cam.position.set(0, 1.5, 17);
scene.add(new THREE.HemisphereLight(0xbfdbfe, 0x0b1022, 1.1));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.2); sun.position.set(8, 6, 10); scene.add(sun);
const rim = new THREE.DirectionalLight(0x60a5fa, 1.2); rim.position.set(-10, 2, -8); scene.add(rim);
// stars
{ const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 1600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(90 + Math.random() * 60); p.push(v.x, v.y, v.z); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, sizeAttenuation: true, transparent: true, opacity: .8 }))); }
const globe = new THREE.Group(); scene.add(globe);
const RAD = 5;
const ocean = new THREE.Mesh(new THREE.SphereGeometry(RAD, 128, 64), new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: .78, metalness: .02 }));
globe.add(ocean);
// atmosphere: a soft blue rim that is bright at the edge of the Earth and clear in the middle (fresnel), like photos from space
const glow = new THREE.Mesh(new THREE.SphereGeometry(RAD * 1.08, 64, 48), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
  uniforms: { c: { value: new THREE.Color(0x4fb3ff) } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(1.0 - abs(dot(vN, vV)) , 0.0, 1.0), 2.2); float a = smoothstep(0.0, 1.0, f) * 0.65; gl_FragColor = vec4(c * 1.1, a * (1.0 - smoothstep(0.86, 1.0, f) * 0.85)); }' }));
scene.add(glow);
const ll = (lat, lon, r) => { const a = THREE.MathUtils.degToRad(90 - lat), b = THREE.MathUtils.degToRad(lon + 180); return new THREE.Vector3(-r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b)); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const landGroups = {};
function blobs() {   // offline fallback: the old blob continents
  CONT.forEach(c => {
    const g = new THREE.Group(); g.userData.t = c.t; globe.add(g); landGroups[c.t] = g;
    const mat = new THREE.MeshStandardMaterial({ color: c.col, roughness: .9, flatShading: true });
    const n = c.t === 'sea' ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const spread = c.t === 'sea' ? 22 : 13, la = c.lat + (rnd() - .5) * spread, lo = c.lon + (rnd() - .5) * spread * 1.4;
      const s = c.t === 'sea' ? .25 + rnd() * .3 : .55 + rnd() * .65;
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mat); m.position.copy(ll(la, lo, RAD + s * .04));
      m.lookAt(0, 0, 0); m.scale.set(1.25, 1.25, .45); m.userData.t = c.t; g.add(m);
    }
    // a few props so every continent looks different
    for (let i = 0; i < 9; i++) {
      const la = c.lat + (rnd() - .5) * 11, lo = c.lon + (rnd() - .5) * 15, p = ll(la, lo, RAD + .12);
      let geo, col;
      if (c.t === 'mountain' || c.t === 'snow') { geo = new THREE.ConeGeometry(.22 + rnd() * .2, .5 + rnd() * .5, 5); col = c.t === 'snow' ? 0xf8fafc : 0x78716c; }
      else if (c.t === 'forest' || c.t === 'land') { geo = new THREE.ConeGeometry(.12, .4, 6); col = c.t === 'forest' ? 0x166534 : 0x65a30d; }
      else if (c.t === 'desert') { geo = new THREE.ConeGeometry(.2, .28, 4); col = 0xd97706; }
      else { geo = new THREE.CylinderGeometry(.03, .03, .35, 5); col = 0xf1f5f9; }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
      m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); m.userData.t = c.t; g.add(m);
    }
  });
}
let EARTH = false;
buildEarth(THREE).then(e => {
  ocean.material.map = e.map; ocean.material.bumpMap = e.bumpMap; ocean.material.bumpScale = 2.2; ocean.material.color.set(0xffffff); ocean.material.needsUpdate = true;
  EARTH = true; placePins();
}).catch(() => blobs());
// country pins
const pins = new THREE.Group(); globe.add(pins);
// where each player put their city (chosen with the circle when buying), kept on this device
const SPOTS = (() => { try { return JSON.parse(localStorage.getItem('ds_city_spots') || '{}'); } catch (e) { return {}; } })();
function placePins() {
  pins.clear();
  const per = {};
  S.list.forEach(c => {
    const k = per[c.terrain] = (per[c.terrain] || 0) + 1, cn = CBY[c.terrain], ang = k * 2.4, rr = 3 + k * 1.6;
    const spot = SPOTS[c.id];
    let [la, lo] = spot ? [spot.lat, spot.lon] : [cn.lat + Math.sin(ang) * rr, cn.lon + Math.cos(ang) * rr * 1.3];
    if (EARTH && !spot) [la, lo] = snapLand(la, lo);
    const p = ll(la, lo, RAD + .02);
    const mine = S.gov && S.gov.city === c.id;
    const g = new THREE.Group(); g.position.copy(p); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .55, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); stick.position.y = .27; g.add(stick);
    const head = new THREE.Mesh(new THREE.SphereGeometry(mine ? .16 : .11, 14, 10), new THREE.MeshBasicMaterial({ color: mine ? 0xfacc15 : 0xf43f5e })); head.position.y = .58; g.add(head);
    if (TOWN) { const t = TOWN.clone(true), sc = mine ? .9 : .6; t.scale.setScalar(sc); stick.position.y = .27 + sc * .9; head.position.y = .58 + sc * .9;
      t.traverse(o => { if (o.isMesh) { o.userData.city = c; if (mine && o.material && o.material.name === 'Paint') { o.material = o.material.clone(); o.material.color.setHex(0xfacc15); } } }); g.add(t); g.userData.h = head.position.y; }
    g.userData.city = c; head.userData.city = c; stick.userData.city = c; pins.add(g); c._pin = g;
  });
}
// labels (HTML over the canvas)
const labels = CONT.map(c => { const d = document.createElement('div'); d.className = 'lbl big'; d.textContent = c.em + ' ' + T(c.n[0], c.n[1]); document.body.appendChild(d); return { el: d, c, p: ll(c.lat + 9, c.lon, RAD + .6) }; });
const tmp = new THREE.Vector3();
function paintLabels() {
  const w = innerWidth, h = innerHeight, camDir = cam.position.clone().normalize();
  labels.forEach(L => {
    tmp.copy(L.p).applyMatrix4(globe.matrixWorld); const facing = tmp.clone().normalize().dot(camDir);
    const show = facing > .25 && (!S.cont || S.cont === L.c.t);
    tmp.project(cam); L.el.style.display = show ? '' : 'none';
    if (show) { L.el.style.left = ((tmp.x + 1) / 2 * w) + 'px'; L.el.style.top = ((1 - tmp.y) / 2 * h) + 'px'; L.el.style.opacity = Math.min(1, (facing - .25) * 3); }
  });
}
// camera + rotation
let yaw = 0, pitch = .15, vYaw = .0025, dist = 30, tYaw = null, tPitch = null, tDist = innerWidth < 700 ? 34 : 21;
function focus(t) {
  const c = CBY[t]; if (!c) { tYaw = null; tPitch = .15; tDist = innerWidth < 700 ? 34 : 21; return; }
  // turn the globe so the continent faces the camera
  tYaw = -THREE.MathUtils.degToRad(c.lon + 90); tPitch = THREE.MathUtils.degToRad(c.lat) * .9; tDist = innerWidth < 700 ? 22 : 14;
  const d = tYaw - yaw; tYaw = yaw + Math.atan2(Math.sin(d), Math.cos(d));
}
// input: drag to turn, tap to pick
let drag = null, moved = 0;
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); drag = { x: e.clientX, y: e.clientY }; yaw += dx * .006; pitch = THREE.MathUtils.clamp(pitch + dy * .004, -1.2, 1.2); vYaw = dx * .0006; tYaw = null; tPitch = null; });
cv.addEventListener('pointerup', e => { if (drag && moved < 8) pick(e.clientX, e.clientY); drag = null; });
cv.addEventListener('wheel', e => { tDist = THREE.MathUtils.clamp(tDist + e.deltaY * .01, 10, 34); }, { passive: true });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(x, y) {
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
  const hit = ray.intersectObjects([pins, ...Object.values(landGroups), ocean], true)[0];
  if (!hit) return; let o = hit.object;
  while (o && !o.userData.city && !o.userData.t && o !== ocean) o = o.parent;
  if (o && o.userData.city && !BUILD) return enterCity(o.userData.city);
  if (o && o.userData.t && !BUILD) return openContinent(o.userData.t);
  if (o === ocean || BUILD) {
    const [lat, lon] = toLatLon(hit.point);
    if (EARTH && !isLand(lat, lon)) return toast(T('ده بحر — دوس على أرض', 'That is sea — tap on land'));
    if (BUILD) return BUILD.place(lat, lon);
    openContinent(nearestCont(lat, lon));
  }
}
function toLatLon(pt) {
  const v = globe.worldToLocal(pt.clone()).normalize();
  const lat = 90 - THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(v.y, -1, 1)));
  let lon = THREE.MathUtils.radToDeg(Math.atan2(v.z, -v.x)) - 180; if (lon < -180) lon += 360;
  return [lat, lon];
}
function nearestCont(lat, lon) {
  let best = CONT[0], bd = 1e9;
  for (const c of CONT) { let dl = Math.abs(lon - c.lon); if (dl > 180) dl = 360 - dl; const d = (lat - c.lat) ** 2 + (dl * Math.cos(lat * Math.PI / 180)) ** 2; if (d < bd) { bd = d; best = c; } }
  return best.t;
}
// a city dot goes straight into the 3D city (a short zoom first)
function enterCity(c) {
  if (c._pin) { const [la, lo] = toLatLon(c._pin.getWorldPosition(new THREE.Vector3())); tYaw = -THREE.MathUtils.degToRad(lo + 90); tPitch = THREE.MathUtils.degToRad(la) * .9; tDist = 9; const d = tYaw - yaw; tYaw = yaw + Math.atan2(Math.sin(d), Math.cos(d)); }
  toast(c.icon + ' ' + c.name + ' …');
  setTimeout(() => { location.href = '../town/index.html?city=' + c.id; }, REDUCED ? 0 : 650);
}
// ---------- build mode: tap the land, a circle shows your city's size; it can only get smaller ----------
const MAX_R = 4;   // degrees — the biggest a new city can be
let BUILD = null;
function startBuild(t) {
  if (!S.login) return askLogin();
  const ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 64), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: .95, side: THREE.DoubleSide, depthTest: false }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }));
  const g = new THREE.Group(); g.add(disc, ring); g.renderOrder = 5; g.visible = false; globe.add(g);
  BUILD = { t, g, size: 1, lat: null, lon: null,
    place(lat, lon) { this.lat = lat; this.lon = lon; const p = ll(lat, lon, RAD + .03); g.position.copy(p); g.lookAt(p.clone().multiplyScalar(2)); this.scale(); g.visible = true; this.t = nearestCont(lat, lon); buyCountry(this.t); },
    scale() { const r = RAD * THREE.MathUtils.degToRad(MAX_R) * this.size; g.scale.set(r, r, 1); },
    end() { globe.remove(g); BUILD = null; const b = $('buildBar'); if (b) b.remove(); } };
  focus(t); sheet.classList.add('min');
  const bar = document.createElement('div'); bar.id = 'buildBar'; bar.className = 'buildbar';
  bar.innerHTML = '<b>📍 ' + T('دوس على الأرض مكان مدينتك', 'Tap the land where your city goes') + '</b><button class="btn" id="bxNo">' + T('إلغاء', 'Cancel') + '</button>';
  document.body.appendChild(bar); $('bxNo').onclick = () => { BUILD.end(); sheet.classList.remove('min'); };
}
function resize() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 49 : 40; cam.updateProjectionMatrix(); }   // tall phones: wider lens so the whole Earth fits above the panel
addEventListener('resize', resize); resize();
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (tYaw != null) yaw += (tYaw - yaw) * Math.min(1, dt * 3); else if (!drag && !REDUCED) { yaw += vYaw; vYaw += (.0018 - vYaw) * dt; }
  if (tPitch != null) pitch += (tPitch - pitch) * Math.min(1, dt * 3);
  dist += (tDist - dist) * Math.min(1, dt * 3);
  globe.rotation.set(pitch, yaw, 0, 'XYZ');
  const wide = innerWidth >= 980; cam.position.set(0, 0, dist); cam.lookAt(wide ? dist * .13 : 0, wide ? 0 : -dist * (innerWidth < 700 ? .17 : .15), 0);   // wide: the panel is on the side, so the globe moves left and sits in the middle height
  pins.children.forEach((g, i) => { g.children[1].position.y = (g.userData.h || .58) + Math.sin(now / 400 + i) * .05; });
  R.render(scene, cam); paintLabels();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- UI helpers ----------
const sheet = $('sheet'), body = $('sheetIn');
$('grab').onclick = () => sheet.classList.toggle('min');
function toast(m, ms) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms || 2600); }
function modal(html) { const m = $('modal'); m.classList.remove('low'); $('mbox').innerHTML = html; m.hidden = false; m.onclick = e => { if (e.target === m) m.hidden = true; }; return $('mbox'); }
const closeModal = () => { $('modal').hidden = true; };
function crumb() {
  const c = $('crumb'), parts = [['🌍 ' + T('العالم', 'World'), () => openHome()]];
  if (S.cont) parts.push([CBY[S.cont].em + ' ' + T(CBY[S.cont].n[0], CBY[S.cont].n[1]), () => openContinent(S.cont)]);
  if (S.sel) parts.push([S.sel.icon + ' ' + S.sel.name, () => openCountry(S.sel)]);
  c.innerHTML = ''; parts.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; if (i === parts.length - 1) b.className = 'on'; b.onclick = p[1]; c.appendChild(b); });
}
function strengthBar(s) { const pct = Math.round(Math.min(100, (s - .25) / 3.75 * 100)), col = s >= 1.2 ? '#22c55e' : s >= .8 ? '#facc15' : '#ef4444';
  return '<div class="bar"><i style="width:' + Math.max(4, pct) + '%;background:' + col + '"></i></div>'; }
function trend(s) { return s >= 1.05 ? '<span class="up">▲ ' + T('مطلوبة', 'in demand') + '</span>' : s <= .95 ? '<span class="down">▼ ' + T('واقعة', 'falling') + '</span>' : T('ثابتة', 'steady'); }
async function act(fn, args, okMsg) { try { const d = await rpc(fn, args); if (okMsg) toast(typeof okMsg === 'function' ? okMsg(d) : okMsg); await load(); placePins(); return d; } catch (e) { toast(errText(e)); throw e; } }

// ---------- screens ----------
function openHome() {
  S.cont = null; S.sel = null; focus(null); crumb(); sheet.classList.remove('min');
  const mine = S.gov && S.gov.city ? S.list.find(c => c.id === S.gov.city) : null;
  body.innerHTML = '<h2>' + T('اختار قارة', 'Pick a continent') + '</h2><p class="sub">' + T('لف الكرة بصباعك أو دوس على قارة. في كل قارة دول، وتقدر تدخل أي دولة أو تشتري دولتك.', 'Spin the globe or tap a continent. Each one has countries — visit one or buy your own.') + '</p>' +
    (mine ? '<button class="btn gold wide" id="goMine">' + mine.icon + ' ' + T('دولتي: ', 'My country: ') + esc(mine.name) + '</button>' : '') +
    '<div class="grid" style="margin-top:10px">' + CONT.map(c => { const n = S.list.filter(x => x.terrain === c.t).length;
      return '<button class="card" data-t="' + c.t + '"><span class="em">' + c.em + '</span><b>' + T(c.n[0], c.n[1]) + '</b><small>' + n + ' ' + T('دولة', 'countries') + '</small></button>'; }).join('') + '</div>' +
    '<button class="btn go wide" id="goGames">🎮 ' + T('بوابة الألعاب — كل الألعاب من هنا', 'Games gate — every game starts here') + '</button>' +
    (S.demo ? '<p class="note">ℹ️ ' + T('دي دول للعرض لحد ما السيرفر يتحدّث.', 'These are example countries until the server is updated.') + '</p>' : '');
  body.querySelectorAll('[data-t]').forEach(b => b.onclick = () => openContinent(b.dataset.t));
  if (mine) $('goMine').onclick = () => openCountry(mine);
  $('goGames').onclick = openGames;
}
function openContinent(t) {
  S.cont = t; S.sel = null; focus(t); crumb(); sheet.classList.remove('min');
  const c = CBY[t], list = S.list.filter(x => x.terrain === t).sort((a, b) => b.strength - a.strength);
  body.innerHTML = '<h2>' + c.em + ' ' + T(c.n[0], c.n[1]) + '</h2><p class="sub">' + T(c.d[0], c.d[1]) + '</p>' +
    (list.length ? list.map(x => '<div class="row" role="button" tabindex="0" data-id="' + x.id + '"><span class="em">' + x.icon + '</span><div class="mid"><b>' + esc(x.name) + '</b><small>' + esc(x.coin) + ' · 1 DINO = ' + x.rate + ' · ' + trend(x.strength) + ' · 👥 ' + (x.members || 0) + '</small>' + strengthBar(x.strength) + '</div><span class="btn">' + T('افتح', 'Open') + '</span></div>').join('')
      : '<p class="note">' + T('مفيش دول هنا لسه — كن أول واحد!', 'No countries here yet — be the first!') + '</p>') +
    '<button class="btn gold wide" id="buy">🏗️ ' + T('اشتري دولتك هنا — ', 'Buy your country here — ') + fmt(S.price) + ' 🪙</button>' +
    '<p class="note">' + T('سعر الدولة بيغلى مع كل دولة بتتباع، ولما يوصل مليون بيرجع للنص.', 'The price rises with every country sold; at a million it drops to half.') + '</p>';
  body.querySelectorAll('[data-id]').forEach(r => { const go = () => openCountry(S.list.find(x => x.id === +r.dataset.id)); r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter') go(); }; });
  $('buy').onclick = () => startBuild(t);
}
function buyCountry(t) {
  if (!S.login) return askLogin();
  const m = modal('<h2>🏗️ ' + T('دولتك الجديدة', 'Your new country') + '</h2><p class="sub">' + CBY[t].em + ' ' + T(CBY[t].n[0], CBY[t].n[1]) + ' · ' + T('السعر: ', 'Price: ') + fmt(S.price) + ' 🪙</p>' +
    '<div class="line"><input id="cn" maxlength="24" placeholder="' + T('اسم الدولة', 'Country name') + '"></div>' +
    (BUILD ? '<label class="sz">' + T('حجم المدينة (الدايرة الصفرا) — أقصى حجم هو اللي قدامك، تقدر تصغّره بس', 'City size (the yellow circle) — this is the biggest; you can only make it smaller') + '<input type="range" id="csz" min="25" max="100" value="' + Math.round(BUILD.size * 100) + '"></label>' : '') +
    '<div class="line"><button class="btn gold" id="ok">' + T('اشتري', 'Buy') + '</button><button class="btn" id="no">' + T('رجوع', 'Back') + '</button></div>');
  $('modal').classList.toggle('low', !!BUILD);   // keep the yellow circle on the globe visible above the form
  m.querySelector('#no').onclick = closeModal;
  const sz = m.querySelector('#csz'); if (sz) sz.oninput = () => { BUILD.size = Math.min(1, +sz.value / 100); BUILD.scale(); };
  m.querySelector('#ok').onclick = async () => { const n = m.querySelector('#cn').value.trim(); if (n.length < 2) return toast(T('اكتب اسم من حرفين على الأقل', 'At least 2 letters'));
    try { const id = await act('country_buy', { p_name: n, p_terrain: t }, T('مبروك! دي دولتك 🎉', 'Congrats! Your country 🎉')); closeModal();
      if (BUILD && BUILD.lat != null && id) { SPOTS[id] = { lat: BUILD.lat, lon: BUILD.lon, size: BUILD.size }; try { localStorage.setItem('ds_city_spots', JSON.stringify(SPOTS)); } catch (e) {} BUILD.end(); placePins(); } window.DSFun && DSFun.burst(null, null, 160, '🏳️'); const c = S.list.find(x => x.id === id); if (c) openCountry(c); } catch (e) { if (/Could not find|PGRST202/i.test(String(e && e.message))) location.href = '../planet/?found=1'; } };
}
function askLogin() {
  const m = modal('<h2>👤 ' + T('محتاج حساب', 'You need an account') + '</h2><p class="sub">' + T('عشان تشتري دولة أو تشتغل أو تمضي على انقلاب لازم تسجّل دخول. لو أول مرة، شوف الفيديو بيشرح إزاي.', 'Buying a country, working or signing a coup needs an account. First time? The video shows how.') + '</p>' +
    '<div class="line"><a class="btn go" href="../app/profile.html">' + T('سجّل دخول / اعمل حساب', 'Sign in / sign up') + '</a><button class="btn" id="vid">🎬 ' + T('إزاي أعمل حساب؟', 'How to sign up?') + '</button></div>');
  m.querySelector('#vid').onclick = () => { closeModal(); accountHelp(); };
}
function openCountry(c) {
  if (!c) return; S.cont = c.terrain; S.sel = c; focus(c.terrain); crumb(); sheet.classList.remove('min');
  const mine = S.gov && S.gov.city === c.id;
  body.innerHTML = '<h2>' + c.icon + ' ' + esc(c.name) + '</h2><p class="sub">' + CBY[c.terrain].em + ' ' + T(CBY[c.terrain].n[0], CBY[c.terrain].n[1]) + ' · 👥 ' + (c.members || 0) + '</p>' +
    '<div class="kv"><div><small>' + T('العملة', 'Coin') + '</small><b>' + c.icon + ' ' + esc(c.coin) + '</b></div><div><small>1 DINO =</small><b>' + c.rate + '</b></div>' +
    '<div><small>' + T('قوة العملة', 'Coin strength') + '</small><b>×' + (+c.strength).toFixed(2) + '</b>' + strengthBar(c.strength) + '</div><div><small>' + T('الحالة', 'Trend') + '</small><b style="font-size:15px">' + trend(c.strength) + '</b></div></div>' +
    '<div class="line"><a class="btn go" href="../town/index.html?city=' + c.id + '">🏙️ ' + T('ادخل المدينة 3D', 'Enter the 3D city') + '</a><a class="btn" href="../town/land.html?city=' + c.id + '">🗺️ ' + T('الخريطة', 'Map') + '</a><button class="btn" id="fx">💱 ' + T('اشتري عملتها', 'Buy its coin') + '</button></div>' +
    (mine ? '<button class="btn gold wide" id="gov">🏛️ ' + T('حكومة دولتي', 'My government') + '</button>' : '');
  $('fx').onclick = () => exchange(c);
  if (mine) $('gov').onclick = () => openGov();
}
function exchange(c) {
  if (!S.login) return askLogin();
  const m = modal('<h2>💱 ' + c.icon + ' ' + esc(c.coin) + '</h2><p class="sub">' + T('لما ناس كتير تشتري عملة دولة، العملة بتقوى: الأكل عندهم بيرخص والشغل بيدّي أكتر. ولو الناس باعتها، بتقع.', 'When many people buy a country\'s coin it gets stronger: food gets cheaper there and work pays more. When people sell it, it falls.') + '</p>' +
    '<div class="line"><input id="d" type="number" min="1" max="100000" value="50"><button class="btn go" id="b">' + T('اشتري بـ DINO', 'Buy with DINO') + '</button></div>' +
    '<div class="line"><input id="s" type="number" min="1" value="100"><button class="btn red" id="se">' + T('بيع', 'Sell') + '</button></div><p class="note">' + T('البيع عليه 2% عمولة.', 'Selling has a 2% fee.') + '</p>');
  m.querySelector('#b').onclick = () => act('fx_buy', { p_city: c.id, p_dino: Math.floor(+m.querySelector('#d').value) }, d => T('أخدت ', 'You got ') + fmt(d) + ' ' + c.coin).then(closeModal).catch(() => {});
  m.querySelector('#se').onclick = () => act('fx_sell', { p_city: c.id, p_amt: Math.floor(+m.querySelector('#s').value) }, d => T('رجعلك ', 'You got back ') + fmt(d) + ' DINO').then(closeModal).catch(() => {});
}
async function openGov(tab) {
  if (!S.gov) return;
  S.tab = tab || S.tab; const g = S.gov, c = S.list.find(x => x.id === g.city) || { icon: g.icon, name: g.name, terrain: g.terrain };
  S.sel = c; S.cont = c.terrain; crumb();
  const tabs = [['econ', '💰 ' + T('الاقتصاد', 'Economy')], ['gov', '🏛️ ' + T('الحكومة', 'Government')], ['coup', '✊ ' + T('الشعب', 'The people')]];
  let html = '<h2>🏛️ ' + esc(g.name) + '</h2><div class="tabs">' + tabs.map(t => '<button data-tab="' + t[0] + '"' + (S.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div>';
  if (S.tab === 'econ') {
    html += '<div class="kv"><div><small>' + T('قوة العملة', 'Coin strength') + '</small><b>×' + (+g.strength).toFixed(2) + '</b>' + strengthBar(g.strength) + '</div><div><small>1 DINO =</small><b>' + g.rate + ' ' + esc(g.coin) + '</b></div>' +
      '<div><small>' + T('معاك من العملة', 'Your coins') + '</small><b>' + g.icon + ' ' + fmt(g.purse) + '</b></div><div><small>' + T('الإيجار اليومي', 'Daily rent') + '</small><b>' + fmt(g.rent) + '</b></div></div>' +
      '<div class="line"><button class="btn go" id="work"' + (g.work_ready ? '' : ' disabled') + '>👷 ' + T('اشتغل (+', 'Work (+') + g.work_pay + ')</button><button class="btn" id="food">🍞 ' + T('اشتري أكل', 'Buy food') + '</button><button class="btn" id="fx2">💱 ' + T('صرف', 'Exchange') + '</button></div>' +
      '<p class="note">' + T('الشغل كل 8 ساعات. كل ما عملتك تقوى، الأجر بيزيد والأكل بيرخص.', 'Work every 8 hours. The stronger your coin, the more it pays and the cheaper food gets.') + '</p>';
  } else if (S.tab === 'gov') {
    const ruler = g.i_run, acc = g.my_role === 'accountant';
    html += '<div class="kv"><div><small>' + T('الخزينة', 'Treasury') + '</small><b>' + fmt(g.treasury) + '</b></div><div><small>' + T('دورك', 'Your role') + '</small><b style="font-size:15px">' + (ruler ? '👑 ' + T('الحاكم', 'Ruler') : g.my_role ? ROLES[g.my_role][0] + ' ' + T(ROLES[g.my_role][1], ROLES[g.my_role][2]) : T('مواطن', 'Citizen')) + '</b></div></div>';
    html += '<b>' + T('الحكومة', 'The government') + '</b>' + ((g.offices || []).length ? g.offices.map(o => '<div class="row"><span class="em">' + ROLES[o.role][0] + '</span><div class="mid"><b>' + esc(o.name) + '</b><small>' + T(ROLES[o.role][1], ROLES[o.role][2]) + ' · ' + T('مرتب ', 'salary ') + fmt(o.salary) + '/' + T('يوم', 'day') + '</small></div>' + (ruler ? '<button class="btn red" data-fire="' + esc(o.name) + '">' + T('شيله', 'Fire') + '</button>' : '') + '</div>').join('') : '<p class="note">' + T('مفيش موظفين لسه.', 'No staff yet.') + '</p>');
    if (ruler) html += '<b>' + T('عيّن حد', 'Appoint someone') + '</b><div class="line"><input id="on" placeholder="' + T('اسم اللاعب', 'Player name') + '"><select id="or">' + Object.keys(ROLES).map(k => '<option value="' + k + '">' + ROLES[k][0] + ' ' + T(ROLES[k][1], ROLES[k][2]) + '</option>').join('') + '</select><input id="os" type="number" min="0" max="1000" value="20" style="max-width:90px"><button class="btn go" id="oset">' + T('عيّن', 'Appoint') + '</button></div>' +
      '<b>' + T('الإيجار', 'Rent') + '</b><div class="line"><input id="rent" type="number" min="0" max="200" value="' + g.rent + '"><button class="btn" id="rset">' + T('غيّر الإيجار', 'Set rent') + '</button></div>';
    if (ruler || acc) html += '<b>' + T('صرف من الخزينة', 'Pay from the treasury') + '</b><div class="line"><input id="pn" placeholder="' + T('لمين', 'To whom') + '"><input id="pa" type="number" min="1" value="50" style="max-width:100px"><input id="pt" maxlength="60" placeholder="' + T('السبب', 'Reason') + '"><button class="btn go" id="pay">' + T('اصرف', 'Pay') + '</button></div>';
    if (g.pays) html += '<b>' + T('سجل الصرف', 'Payments') + '</b>' + (g.pays.length ? g.pays.map(p => '<div class="row"><span class="em">🧾</span><div class="mid"><b>' + esc(p.by) + ' → ' + esc(p.to) + ' · ' + fmt(p.amount) + '</b><small>' + esc(p.note || '') + '</small></div></div>').join('') : '<p class="note">—</p>');
  } else {
    html += '<p class="sub">' + T('لو الشعب مش عاجبه الحاكم، أي حد يبدأ انقلاب، ولو نص الشعب مضى الحاكم بيمشي واللي بدأ الانقلاب بياخد الحكم والخزينة.', 'If the people are unhappy, anyone can start a coup. When half the people sign, the ruler is out and the leader takes the power and the treasury.') + '</p><div id="coupBox"><p class="note">…</p></div>';
  }
  body.innerHTML = html; sheet.classList.remove('min');
  body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => openGov(b.dataset.tab));
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  on('work', () => act('work_shift', {}, d => (window.DSFun && DSFun.burst(null, null, 70, '🪙'), T('اشتغلت وخدت ', 'You earned ') + fmt(d) + ' 🪙')).then(() => openGov()).catch(() => {}));
  on('food', () => act('food_buy_city', { p_coins: 20 }, d => T('أكلك بقى ', 'Your food: ') + fmt(d) + ' 🍞').then(() => openGov()).catch(() => {}));
  on('fx2', () => exchange(c));
  on('oset', () => act('office_set', { p_name: $('on').value, p_role: $('or').value, p_salary: Math.floor(+$('os').value) }, T('اتعيّن ✔', 'Appointed ✔')).then(() => openGov()).catch(() => {}));
  on('rset', () => act('gov_rent', { p_rent: Math.floor(+$('rent').value) }, T('الإيجار اتغيّر', 'Rent updated')).then(() => openGov()).catch(() => {}));
  on('pay', () => act('treasury_pay', { p_name: $('pn').value, p_amount: Math.floor(+$('pa').value), p_note: $('pt').value }, T('اتصرف ✔', 'Paid ✔')).then(() => openGov()).catch(() => {}));
  body.querySelectorAll('[data-fire]').forEach(b => b.onclick = () => act('office_fire', { p_name: b.dataset.fire }, T('اتشال', 'Fired')).then(() => openGov()).catch(() => {}));
  if (S.tab === 'coup') coupBox();
}
async function coupBox() {
  const box = $('coupBox'); if (!box) return;
  let k = null, names = [];
  try { k = ((await rpc('coup_now')) || [])[0] || null; } catch (e) {}
  try { names = ((await rpc('coup_signers')) || []).map(x => x.username); } catch (e) {}
  if (!$('coupBox')) return;
  if (k) {
    box.innerHTML = '<div class="kv"><div><small>' + T('اللي بدأه', 'Leader') + '</small><b>' + esc(k.leader) + '</b></div><div><small>' + T('المضيين', 'Signed') + '</small><b>' + k.votes + ' / ' + k.need + '</b></div></div>' +
      '<div class="bar"><i style="width:' + Math.min(100, k.votes / k.need * 100) + '%;background:#ef4444"></i></div>' +
      (names.length ? '<p class="note">✍️ ' + names.map(esc).join('، ') + '</p>' : '') +
      (k.i_voted ? '<p class="note">' + T('انت مضيت خلاص ✔', 'You signed ✔') + '</p>' : '<button class="btn red wide" id="sign">✍️ ' + T('امضي على الانقلاب', 'Sign the coup') + '</button>');
    const s = $('sign'); if (s) s.onclick = () => act('coup_vote', { p_coup: k.id }, d => d === 'won' ? (window.DSFun && DSFun.burst(null, null, 160, '✊'), T('الانقلاب نجح! 🎉', 'The coup won! 🎉')) : T('مضيت: ', 'Signed: ') + d).then(() => openGov('coup')).catch(() => {});
  } else if (S.gov && !S.gov.i_run) {
    box.innerHTML = '<button class="btn red wide" id="start">✊ ' + T('ابدأ انقلاب', 'Start a coup') + '</button><p class="note">' + T('عندكم يوم واحد تجمعوا فيه نص الشعب.', 'You have one day to get half the people.') + '</p>';
    $('start').onclick = () => act('coup_start', {}, T('بدأت الانقلاب — خلّي الناس تمضي', 'Coup started — get people to sign')).then(() => openGov('coup')).catch(() => {});
  } else box.innerHTML = '<p class="note">' + T('مفيش انقلاب دلوقتي. خلّي شعبك مبسوط 😉', 'No coup right now. Keep your people happy 😉') + '</p>';
}

// ---------- games gate ----------
const GATES = [
  ['🏙️', ['المدينة 3D — سبير تاون', 'Spear Town 3D'], ['امشي واركب العربيات وادخل الألعاب من البوابات.', 'Walk, drive and enter games from the gates.'], '../town/index.html'],
  ['🎮', ['مكتبة كل الألعاب', 'All games'], ['كل الألعاب في مكان واحد، وتقدر تختار المفضّلة.', 'Every game in one place, pick favourites.'], '../games/library.html'],
  ['🕹️', ['أركيد 151', 'Arcade 151'], ['ألعاب سريعة: تصويب وألغاز وزعما.', 'Quick games: shooters, puzzles, bosses.'], '../games/pack/index.html'],
  ['🎲', ['ألعاب الطاولة', 'Board games'], ['شطرنج وطاولة ودومينو وأكتر، ضد صاحبك أو الروبوت.', 'Chess, backgammon, dominoes and more.'], '../games/boards/index.html'],
  ['⚔️', ['فيرسس لاتنين', 'Versus for two'], ['29 تحدي سريع على نفس الجهاز.', '29 quick duels on one device.'], '../games/versus.html'],
  ['🌍', ['عالم آسر', 'Aser World'], ['العالم المفتوح: زراعة وبنك وسباقات.', 'Open world: farms, bank, races.'], '../games/aserworld.html'],
  ['👑', ['قصر الحكم والحروب', 'City hall & wars'], ['الحروب وسرقة البنك والخزنة.', 'Wars, bank heists and the safe.'], '../app/cityhall.html']
];
function openGames() {
  const m = modal('<h2>🎮 ' + T('بوابة الألعاب', 'Games gate') + '</h2><p class="sub">' + T('اختار منطقة، وكل منطقة فيها ألعابها.', 'Pick an area — each one holds its games.') + '</p>' +
    GATES.map(g => '<a class="row" style="text-decoration:none;color:inherit" href="' + g[3] + '"><span class="em">' + g[0] + '</span><div class="mid"><b>' + T(g[1][0], g[1][1]) + '</b><small>' + T(g[2][0], g[2][1]) + '</small></div><span class="btn">▶</span></a>').join('') +
    '<button class="btn wide" id="x">' + T('اقفل', 'Close') + '</button>');
  m.querySelector('#x').onclick = closeModal;
}

// ---------- settings ----------
function openSettings() {
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const m = modal('<h2>⚙ ' + T('الإعدادات', 'Settings') + '</h2>' +
    '<div class="row"><div class="mid"><b>🌐 ' + T('اللغة', 'Language') + '</b></div><select id="sl"><option value="ar">العربي</option><option value="en">English</option></select></div>' +
    '<div class="row"><div class="mid"><b>✨ ' + T('الجودة', 'Quality') + '</b><small>' + T('قلّلها لو الموبايل بيسخن', 'Lower it if the phone gets hot') + '</small></div><select id="sq"><option value="0">' + T('عالية', 'High') + '</option><option value="1">' + T('متوسطة', 'Medium') + '</option><option value="2">' + T('خفيفة', 'Light') + '</option></select></div>' +
    '<div class="row"><div class="mid"><b>📡 ' + T('طريقة اللعب مع الناس', 'Play with others') + '</b></div><select id="sm"><option value="on">' + T('أونلاين', 'Online') + '</option><option value="near">' + T('جنب بعض', 'Nearby') + '</option><option value="off">' + T('لوحدي', 'Offline') + '</option></select></div>' +
    '<div class="row"><div class="mid"><b>📊 ' + T('عداد الفريمات', 'Frames counter') + '</b><small>' + T('اسحبه لأي مكان على الشاشة', 'Drag it anywhere on the screen') + '</small></div><button class="btn" id="fps">' + (get('ds_fps', 'off') === 'on' ? T('شغّال', 'On') : T('مقفول', 'Off')) + '</button></div>' +
    '<div class="row"><div class="mid"><b>🎁 ' + T('جوايزي ومستوايا', 'My rewards & level') + '</b></div><button class="btn gold" id="fun">▶</button></div>' +
    '<div class="row"><div class="mid"><b>❓ ' + T('الشرح من الأول', 'Show the tour again') + '</b></div><button class="btn" id="tour">▶</button></div>' +
    '<div class="row"><div class="mid"><b>🏠 ' + T('الموقع القديم', 'Classic site') + '</b><small>' + T('الصفحة الرئيسية القديمة', 'The old home page') + '</small></div><a class="btn" href="../index.html?home=1">↗</a></div>' +
    '<button class="btn go wide" id="ok">' + T('تمام', 'Done') + '</button>');
  m.querySelector('#sl').value = get('aser_lang', 'ar'); m.querySelector('#sq').value = ({ high: '0', low: '2' })[get('ds_q', '0')] || get('ds_q', '0'); // V2.39.0: the same 0/1/2 as ⚙ Settings (plan 1.7.2) m.querySelector('#sm').value = get('ds_play_mode', 'on');
  m.querySelector('#tour').onclick = () => { closeModal(); tour(true); };
  // V2.13: the admin panel (only for admins — the server checks every command again)
  if (sb && S.login) rpc('is_admin').then(ok => { if (!ok) return; const r = document.createElement('div'); r.className = 'row';
    r.innerHTML = '<div class="mid"><b>🛡️ ' + T('لوحة الأدمن', 'Admin panel') + '</b><small>' + T('غش الفلوس بالفيديو، البان، الهدايا', 'Coin cheats with clips, bans, gifts') + '</small></div><a class="btn gold" href="../index.html?home=1#admin">↗</a>';
    m.insertBefore(r, m.querySelector('#ok')); }).catch(() => {});
  m.querySelector('#fps').onclick = e => { if (window.DSFun) { DSFun.fps(); e.target.textContent = get('ds_fps', 'off') === 'on' ? T('شغّال', 'On') : T('مقفول', 'Off'); } };
  m.querySelector('#fun').onclick = () => { closeModal(); window.DSFun && DSFun.open('me'); };
  m.querySelector('#ok').onclick = () => { const l = m.querySelector('#sl').value, ch = l !== get('aser_lang', 'ar'); set('aser_lang', l); set('ds_q', m.querySelector('#sq').value); set('ds_play_mode', m.querySelector('#sm').value); closeModal(); if (ch) location.reload(); else toast('✔'); };
}

// ---------- help: first-visit tour + the guide for every part ----------
const TOUR = [
  ['🌍', ['أهلاً بيك في DINOSPEAR', 'Welcome to DINOSPEAR'], ['ده العالم بتاعنا. لفّ الكرة بصباعك، ودوس على أي قارة عشان تشوف الدول اللي فيها.', 'This is our world. Spin the globe and tap a continent to see its countries.']],
  ['🏳️', ['الدول', 'Countries'], ['كل دولة ليها عملة وحاكم وشعب. تقدر تزور أي دولة، أو تشتري دولتك. سعر الدولة بيغلى مع كل بيعة.', 'Every country has a coin, a ruler and people. Visit any, or buy your own — the price rises with every sale.']],
  ['💱', ['الاقتصاد', 'Economy'], ['لما الناس تشتري عملة دولتك، بتقوى: الأكل بيرخص والشغل بيدّي أكتر. ولو باعوها بتقع — زي الدنيا بالظبط.', 'When people buy your coin it gets stronger: cheaper food, better pay. If they sell it, it falls — just like real life.']],
  ['🏛️', ['الحكم والشعب', 'Rulers and people'], ['الحاكم معاه الخزينة والإيجار وبيعيّن موظفين. ولو الشعب زهق، نص الشعب يمضي على انقلاب ويغيّروه.', 'The ruler holds the treasury and rent and appoints staff. If the people are fed up, half of them can sign a coup.']],
  ['🎮', ['الألعاب', 'Games'], ['كل الألعاب بتبدأ من «بوابة الألعاب» فوق، أو من البوابات جوّه المدينة 3D.', 'Every game starts from the «Games gate» at the top, or from the gates inside the 3D city.']]
];
function tour(force) {
  try { if (!force && localStorage.getItem('ds_world_tour') === '1') return; } catch (e) {}
  let i = 0; const d = document.createElement('div'); d.className = 'tour'; document.body.appendChild(d);
  const paint = () => { const s = TOUR[i];
    d.innerHTML = '<div class="tb"><div class="ti">' + s[0] + '</div><h3>' + T(s[1][0], s[1][1]) + '</h3><p>' + T(s[2][0], s[2][1]) + '</p><div class="dots">' + TOUR.map((_, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('') + '</div>' +
      '<div class="line" style="justify-content:center"><button class="btn" id="tS">' + T('تخطّي', 'Skip') + '</button><button class="btn gold" id="tN">' + (i < TOUR.length - 1 ? T('التالي', 'Next') : T('يلا نبدأ', 'Let\'s go')) + '</button></div></div>';
    d.querySelector('#tN').onclick = () => { if (++i >= TOUR.length) end(); else paint(); }; d.querySelector('#tS').onclick = end; };
  const end = () => { d.remove(); try { localStorage.setItem('ds_world_tour', '1'); } catch (e) {} };
  paint();
}
// the guide: every part explained (it also says out loud what the game screens never write)
const GUIDE = [
  ['🌍', ['العالم والقارات', 'World & continents'], ['6 قارات: السهول، الصحرا، الجبال، التلج، الغابات، وجزر البحر. كل قارة ليها طبيعتها: الصحرا تجارتها مكسب، الجبال صعب حد يهجم عليها، والسهول أسهل مكان للبداية.', 'Six continents, each with its own nature: deserts trade well, mountains are hard to attack, plains are the easiest start.']],
  ['🏳️', ['شراء دولة', 'Buying a country'], ['أول دولة بـ 100. كل ما حد يشتري دولة، السعر بيغلى من غير ما يقف. بس لو وصل لمليون، بيرخص للنص (500 ألف). يعني اللي بيبدأ بدري بيكسب.', 'The first country costs 100. Every sale raises the price with no ceiling — but at a million it drops to half (500,000). Early birds win.']],
  ['💱', ['العملة والاقتصاد', 'Coins & economy'], ['قوة العملة بتتحسب من الطلب عليها (الناس بتشتري ولا بتبيع) ومن حالة الدولة (أكل وخزينة). عملة قوية = أكل أرخص وأجر شغل أعلى. عملة واقعة = كل حاجة أغلى والأجر أقل.', 'A coin\'s strength comes from demand (buying vs selling) and the country\'s health (food and treasury). Strong coin = cheaper food and higher pay.']],
  ['🏠', ['الحياة اليومية', 'Daily life'], ['بتاكل 100 أكل في اليوم، ومن غير أكل ماتقدرش تشتغل ولا تحارب. بتشتغل كل 8 ساعات. وبتدفع إيجار يومي للخزينة لو انت مش الحاكم ولا من موظفينه.', 'You eat 100 food a day; without food you cannot work or fight. Work every 8 hours. Pay daily rent unless you are the ruler or his staff.']],
  ['👑', ['الحاكم والموظفين', 'The ruler and staff'], ['الحاكم معاه الخزينة والضريبة والإيجار. بيعيّن محاسب ووزير وقائد جيش وقاضي وشرطة بمرتبات من الخزينة. المحاسب يقدر يصرف من الخزينة لحد 10% في اليوم.', 'The ruler controls the treasury, tax and rent, and appoints an accountant, minister, general, judge and police on salaries. The accountant can pay out up to 10% a day.']],
  ['🕵️', ['خلّي بالك: الفساد', 'Watch out: corruption'], ['أي حد معاه صلاحية صرف ممكن يصرف لنفسه أو لصحابه — اللعبة مش بتمنع ده. عشان كده القاضي والحاكم بيشوفوا سجل الصرف كله. لو حسّيت إن في فساد، كلّم الشعب… وابدأوا انقلاب.', 'Anyone who can pay from the treasury can also pay themselves or friends — the game does not stop it. That is why the judge and the ruler see every payment. Smell corruption? Talk to the people… and start a coup.']],
  ['✊', ['الانقلاب', 'Coups'], ['أي حد من الشعب يبدأ انقلاب. عندكم يوم واحد، ولو نص الشعب (3 على الأقل) مضى، الحاكم بيمشي واللي بدأ الانقلاب بياخد الحكم والخزينة، وموظفين الحاكم القديم بيتشالوا.', 'Anyone can start a coup. Within a day, if half the people (at least 3) sign, the ruler is out, the leader takes power and the treasury, and the old ruler\'s staff are removed.']],
  ['🎮', ['الألعاب', 'Games'], ['كل الألعاب من «بوابة الألعاب» أو من جوّه المدينة 3D. كل لعبة أول مرة بتفتحها بتشرحلك نفسها خطوة بخطوة.', 'All games start from the Games gate or inside the 3D city. Each game explains itself step by step the first time.']],
  ['👤', ['الحساب', 'Your account'], ['محتاج حساب عشان تشتري وتشتغل وتمضي. شوف «إزاي أعمل حساب» تحت.', 'You need an account to buy, work and sign. See «How to make an account» below.']]
];
function openHelp() {
  const m = modal('<h2>❓ ' + T('الشرح', 'Guide') + '</h2>' + GUIDE.map(g => '<details class="row" style="display:block"><summary style="cursor:pointer;font-weight:900">' + g[0] + ' ' + T(g[1][0], g[1][1]) + '</summary><p class="note" style="color:#e2e8f0">' + T(g[2][0], g[2][1]) + '</p></details>').join('') +
    '<div class="line"><button class="btn gold" id="tour">▶ ' + T('الجولة السريعة', 'Quick tour') + '</button><button class="btn" id="acc">🎬 ' + T('إزاي أعمل حساب', 'How to make an account') + '</button></div><button class="btn wide" id="x">' + T('اقفل', 'Close') + '</button>');
  m.querySelector('#tour').onclick = () => { closeModal(); tour(true); };
  m.querySelector('#acc').onclick = accountHelp;
  m.querySelector('#x').onclick = closeModal;
}
// account help: a small animated walkthrough (a "video" drawn live) for sign up, sign in and a forgotten password
const ACC = {
  up: [['📝', ['دوس «اعمل حساب»', 'Tap «Sign up»']], ['✉️', ['اكتب إيميلك واسم لاعب', 'Type your email and a player name']], ['🔒', ['اختار باسورد 8 حروف أو أكتر', 'Pick a password, 8+ characters']], ['📬', ['افتح الإيميل ودوس على اللينك', 'Open the email and tap the link']], ['🎉', ['خلاص! انت جوّه', 'Done! You are in']]],
  in: [['👤', ['دوس على 👤 فوق', 'Tap 👤 at the top']], ['✉️', ['اكتب الإيميل أو اسم اللاعب', 'Type your email or player name']], ['🔒', ['اكتب الباسورد', 'Type your password']], ['✅', ['دوس «دخول»', 'Tap «Sign in»']]],
  lost: [['❓', ['دوس «نسيت الباسورد»', 'Tap «Forgot password»']], ['✉️', ['اكتب الإيميل بتاعك', 'Type your email']], ['📬', ['هيجيلك إيميل فيه لينك', 'You get an email with a link']], ['🔑', ['اختار باسورد جديد', 'Choose a new password']], ['🎉', ['ادخل بالباسورد الجديد', 'Sign in with the new one']]]
};
function accountHelp() {
  const m = modal('<h2>🎬 ' + T('إزاي أعمل حساب', 'Account help') + '</h2><div class="tabs"><button data-k="up" class="on">' + T('حساب جديد', 'Sign up') + '</button><button data-k="in">' + T('دخول', 'Sign in') + '</button><button data-k="lost">' + T('نسيت الباسورد', 'Forgot password') + '</button></div>' +
    '<div id="film" style="height:190px;border-radius:18px;background:radial-gradient(circle at 50% 30%,#1e3a8a,#0b1022);display:grid;place-items:center;text-align:center;position:relative;overflow:hidden"></div><div class="dots" id="fd"></div>' +
    '<div class="line"><a class="btn go" href="../app/profile.html">' + T('يلا اعمله دلوقتي', 'Do it now') + '</a><button class="btn" id="x">' + T('اقفل', 'Close') + '</button></div>');
  let k = 'up', i = 0, t = null;
  const film = m.querySelector('#film'), fd = m.querySelector('#fd');
  const step = () => { const s = ACC[k][i];
    film.innerHTML = '<div style="animation:none"><div style="font-size:64px;transition:transform .4s;transform:scale(1.15)">' + s[0] + '</div><b style="display:block;font-size:19px;margin-top:6px">' + (i + 1) + '. ' + T(s[1][0], s[1][1]) + '</b></div>';
    fd.innerHTML = ACC[k].map((_, j) => '<i' + (j === i ? ' class="on"' : '') + '></i>').join('');
    i = (i + 1) % ACC[k].length; };
  const play = () => { clearInterval(t); i = 0; step(); t = setInterval(() => { if ($('modal').hidden) return clearInterval(t); step(); }, 1900); };
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { m.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('on', x === b)); k = b.dataset.k; play(); });
  m.querySelector('#x').onclick = () => { clearInterval(t); closeModal(); };
  play();
}

// ---------- boot ----------
document.querySelector('[data-t="games"]').textContent = T('الألعاب', 'Games');
$('ver').textContent = window.DS_VER || '';
$('bGames').onclick = openGames; $('bFun').onclick = () => window.DSFun ? DSFun.open('top') : toast('…'); $('bSet').onclick = openSettings; $('bHelp').onclick = openHelp;
body.innerHTML = '<p class="note">' + T('بحمّل العالم…', 'Loading the world…') + '</p>';
Promise.all([load(), townReady]).then(() => { placePins(); openHome(); tour(false); });
window.DS_WORLD = { state: () => S, openCountry: id => openCountry(S.list.find(c => c.id === id)), openContinent, openGov, accountHelp, openHelp };
