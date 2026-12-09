// TOWN DINOSPEAR — December gift planes (V01)
// Every 20 minutes in December a plane crosses the town and drops 8 gifts on parachutes.
// Everyone sees the same plane at the same time without a server: the path comes from the time slot.
// Opening a gift asks the server (town_gift_claim) what is inside, so prizes can't be faked.
import * as THREE from 'three';

const TA = window.__TA, T3 = () => window.Town3D;
const AR = (document.documentElement.lang || 'ar') === 'ar';
const L = (a, e) => AR ? a : e;
const SLOT = 20 * 60 * 1000, PLANE_AT = 30, FLY = 8, GROUND_LIFE = 10 * 60;
const scene = () => window.DS_SCENE, me = () => { const t = T3(); return t && t.me ? t.me() : null; };
const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('ds_motion') === 'off'; } catch (e) { return false; } };

function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function isDec() { return new Date().getMonth() === 11; }
function opened(slot, i) { try { return localStorage.getItem('ds_gift_' + slot + '_' + i) === '1'; } catch (e) { return false; } }
function markOpen(slot, i) { try { localStorage.setItem('ds_gift_' + slot + '_' + i, '1'); } catch (e) {} }

// path for a slot: centre near the spawn, random heading
function plan(slot) {
  const r = rnd(slot * 2654435761);
  const cx = (r() - .5) * 50, cz = 19 + (r() - .5) * 40, yaw = r() * Math.PI * 2;
  const dx = Math.sin(yaw), dz = Math.cos(yaw), drops = [];
  for (let i = 0; i < 8; i++) { const u = (i - 3.5) * 7; drops.push({ i, x: cx + dx * u + (r() - .5) * 3, z: cz + dz * u + (r() - .5) * 3, t: (i + .5) / 8 }); }
  return { slot, cx, cz, yaw, dx, dz, drops };
}

// ---------- meshes ----------
const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .2 });
const B = new THREE.BoxGeometry(1, 1, 1);
function bx(w, h, d, c, x, y, z) { const m = new THREE.Mesh(B, M(c)); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; return m; }
function planeMesh() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 8, 6, 12), M('#e8eef7')); body.rotation.x = Math.PI / 2; g.add(body);
  g.add(bx(14, .3, 2.6, '#d63a3a', 0, 0, .3)); g.add(bx(5, .25, 1.4, '#d63a3a', 0, .2, -4.4)); g.add(bx(.25, 2.2, 1.6, '#d63a3a', 0, 1.2, -4.4));
  for (const s of [-1, 1]) { const st = bx(.12, .12, 10, '#ffd040', s * 3.5, .2, 0); g.add(st); }
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshBasicMaterial({ map: label('🎁 ' + L('هدايا ديسمبر', 'December gifts')), transparent: true, side: THREE.DoubleSide }));
  banner.position.set(0, -.2, -9.5); banner.rotation.y = Math.PI / 2; g.add(banner);
  return g;
}
function label(t) { const c = document.createElement('canvas'); c.width = 512; c.height = 100; const x = c.getContext('2d'); x.fillStyle = '#ffd040'; x.fillRect(0, 0, 512, 100); x.fillStyle = '#7a1010'; x.font = '800 54px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 52); return new THREE.CanvasTexture(c); }
const COLS = ['#e63946', '#2a9d8f', '#7b2cbf', '#f4a261', '#3a86ff', '#ff006e', '#06d6a0', '#ffbe0b'];
function giftMesh(i) {
  const g = new THREE.Group(), c = COLS[i % 8];
  const box = new THREE.Group(); box.add(bx(1.1, 1.1, 1.1, c, 0, .55, 0)); box.add(bx(1.14, 1.14, .22, '#fff3b0', 0, .55, 0)); box.add(bx(.22, 1.14, 1.14, '#fff3b0', 0, .55, 0));
  box.add(bx(.5, .2, .5, '#fff3b0', 0, 1.2, 0)); g.add(box);
  const chute = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: c, emissiveIntensity: .25, side: THREE.DoubleSide, roughness: .8 }));
  chute.position.y = 4.4; chute.scale.y = .7; g.add(chute);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[-1.6, 4.3, 0], [0, 1.2, 0], [1.6, 4.3, 0], [0, 1.2, 0], [0, 4.3, -1.6], [0, 1.2, 0], [0, 4.3, 1.6], [0, 1.2, 0]].map(p => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: '#dddddd' }));
  g.add(lines);
  const spark = new THREE.Mesh(new THREE.TorusGeometry(1.2, .06, 6, 30), new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: .9 })); spark.rotation.x = Math.PI / 2; spark.position.y = .1; spark.visible = false; g.add(spark);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 14, 10, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .22, depthWrite: false })); beam.position.y = 7; beam.visible = false; g.add(beam);
  g.userData = { box, chute, lines, spark, beam };
  return g;
}

// ---------- state ----------
let cur = null, plane = null, gifts = [], busy = false, testOff = 0;
const now = () => Date.now() + testOff;

function clear() { for (const o of [plane, ...gifts.map(g => g.m)]) if (o && o.parent) o.parent.remove(o); plane = null; gifts = []; }
function setup(slot) {
  clear(); cur = plan(slot);
  plane = planeMesh(); plane.rotation.y = cur.yaw; plane.visible = false; scene().add(plane);
  gifts = cur.drops.map(d => { const m = giftMesh(d.i); m.visible = false; scene().add(m); return { ...d, m, got: opened(slot, d.i), fly: 0 }; });
}

function step() {
  requestAnimationFrame(step);
  const sc = scene(), m = me(); if (!sc || !m || !isDec()) return;
  const t = now(), slot = Math.floor(t / SLOT), age = (t - slot * SLOT) / 1000;
  if (!cur || cur.slot !== slot) { setup(slot); announced = false; }
  if (!plane.parent) { sc.add(plane); gifts.forEach(g => sc.add(g.m)); }
  // plane: crosses in FLY seconds starting at PLANE_AT
  const k = (age - PLANE_AT) / FLY;
  plane.visible = k >= 0 && k <= 1;
  if (plane.visible) {
    const u = (k - .5) * 220; plane.position.set(cur.cx + cur.dx * u, 38 + Math.sin(k * 6) * .6, cur.cz + cur.dz * u);
    if (!announced) { announced = true; try { TA.toast('✈️🎁 ' + L('طيارة الهدايا فوق المدينة! الحق الهدايا', 'Gift plane over the town! Grab the gifts')); TA.sfx('pew'); } catch (e) {} }
  }
  for (const g of gifts) {
    const o = g.m, ud = o.userData;
    const dropAt = PLANE_AT + FLY * (g.t * .55 + .225); // gifts leave the plane while it is over the town
    const fall = age - dropAt;
    if (fall < 0 || age > PLANE_AT + GROUND_LIFE || (g.got && g.fly <= 0)) { o.visible = false; continue; }
    o.visible = true;
    const y = Math.max(0, 38 - fall * 4.2);
    if (g.fly > 0) { // being taken: flies up and fades
      g.fly -= 1 / 60; const q = 1 - Math.max(0, g.fly) / .4; o.position.y += .35; o.scale.setScalar(1 - q * .8); continue;
    }
    o.position.set(g.x, y, g.z);
    if (y > 0) {
      ud.chute.visible = ud.lines.visible = true; ud.spark.visible = ud.beam.visible = false;
      o.rotation.z = reduce() ? 0 : Math.sin(age * 2.2 + g.i) * .17; o.rotation.y += .01;
    } else {
      ud.chute.visible = ud.lines.visible = false; ud.spark.visible = ud.beam.visible = true; o.rotation.z = 0;
      const land = fall - 38 / 4.2; ud.box.position.y = land < .4 ? Math.abs(Math.sin(land / .4 * Math.PI)) * .5 : 0;
      ud.spark.rotation.z += .04; ud.spark.scale.setScalar(1 + Math.sin(age * 4) * .12);
      if (!busy && Math.hypot(m.position.x - g.x, m.position.z - g.z) < 2.4) take(g);
    }
  }
}
let announced = false;

function take(g) {
  busy = true;
  const done = () => { g.got = true; g.fly = .4; markOpen(cur.slot, g.i); busy = false; try { TA.sfx('coin'); } catch (e) {} };
  const user = TA && TA.user && TA.user();
  if (!user) { markOpen(cur.slot, g.i); g.got = true; g.fly = .4; busy = false; TA.toast('🎁 ' + L('سجّل دخول علشان تاخد الهدايا', 'Log in to open gifts')); return; }
  TA.rpc('town_gift_claim', { p_slot: cur.slot, p_idx: g.i }).then(r => {
    const p = (Array.isArray(r) ? r[0] : r) || {};
    const txt = p.prize === 'coins' ? '+' + p.amount + ' 🪙' : p.prize === 'jackpot' ? L('جاكبوت! ', 'Jackpot! ') + '+' + p.amount + ' 🪙' : p.prize === 'icecream' ? '+' + p.amount + ' 🍦' : '+' + p.amount + ' 💎';
    TA.toast('🎁 ' + txt); done(); try { TA.refreshWallet(); } catch (e) {}
    coinFly();
  }).catch(e => {
    const c = e && (e.message || e.code) || '';
    const msg = /TAKEN/.test(c) ? L('الهدية دي فتحتها قبل كده', 'You already opened this one') : /LIMIT/.test(c) ? L('خلصت هدايا النهارده (12)', "Today's gift limit reached (12)") : /LATE/.test(c) ? L('الهدية دي خلص وقتها', 'This gift expired') : /function|schema|404/i.test(c) ? L('الهدايا لسه بتتجهز على السيرفر', 'Gifts are not ready on the server yet') : (TA.err ? TA.err(e) : c);
    TA.toast('🎁 ' + msg); done();
  });
}
// the gift flies to the coin counter (400ms) and the counter bounces
function coinFly() {
  if (reduce()) return;
  const el = document.createElement('div'); el.textContent = '🎁';
  el.style.cssText = 'position:fixed;left:50%;top:55%;font-size:44px;z-index:99;pointer-events:none;transition:transform .4s cubic-bezier(.5,-.3,.7,1),opacity .4s';
  document.body.appendChild(el);
  const target = document.querySelector('#coins,#hudCoins,.coins,[data-coins]');
  const r = target ? target.getBoundingClientRect() : { left: innerWidth - 60, top: 20, width: 0, height: 0 };
  requestAnimationFrame(() => { el.style.transform = 'translate(' + (r.left + r.width / 2 - innerWidth / 2) + 'px,' + (r.top + r.height / 2 - innerHeight * .55) + 'px) scale(.4)'; el.style.opacity = '.2'; });
  setTimeout(() => { el.remove(); if (target && target.animate) target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300 }); }, 420);
}

function boot() {
  if (!TA || !window.Town3D || !window.Town3D.me || !window.DS_SCENE) return setTimeout(boot, 500);
  requestAnimationFrame(step);
  // test hook: DS_GIFTS.now() makes the next plane come in 3 seconds (only on this device)
  window.DS_GIFTS = {
    now() { const t = Date.now(), slot = Math.floor(t / SLOT); testOff = slot * SLOT + (PLANE_AT - 3) * 1000 - t; cur = null; },
    state: () => cur && { slot: cur.slot, plane: !!(plane && plane.visible), gifts: gifts.map(g => ({ i: g.i, got: g.got, y: +g.m.position.y.toFixed(1), vis: g.m.visible })) },
    plan
  };
  if (/[?&]gifts=now/.test(location.search)) window.DS_GIFTS.now();
}
boot();
