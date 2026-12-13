// TOWN CARS V02 (Blender models) · V01 (V2.11.0, 13/12) — traffic in the 3D town.
// Low-poly cars drive on the town's road grid (roads every 52 units, 14 wide, keep to the right lane),
// turn at crossings, stop for the player and for the car in front, and honk when you stand in the road.
// Cars are built once from a few shared geometries; the group is marked noMerge so perf.js leaves it alone.
// Off switch: localStorage ds_cars = 'off'.  Count: phones 8, computers 16.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// V02 (V2.12.0): the cars are Blender models (assets/models/car_sedan|car_taxi|car_bus.glb, made by
// D:/Aser-Work/blender_src/make_models.py). Sedans get a random paint; the box cars stay as the fallback.
const GLB = {};
const loadGLB = () => Promise.all(['car_sedan', 'car_taxi', 'car_bus'].map(n => new GLTFLoader().loadAsync('../assets/models/' + n + '.glb?v=V01').then(g => { GLB[n] = g.scene; }).catch(() => {})));

const OFF = (() => { try { return localStorage.getItem('ds_cars') === 'off'; } catch (e) { return false; } })();
const PHONE = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const N = PHONE ? 8 : 16, KE = 52, LANE = 3.4, SPEED = 9;
const COLS = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf97316, 0xe5e7eb, 0x111827, 0xa855f7, 0x06b6d4, 0xfacc15];

function scene() { const T = window.Town3D; if (!T || !T.me) return null; let s = T.me(); if (!s) return null; while (s.parent) s = s.parent; return s.isScene ? s : null; }
function townRoot(s) { let k = null; s.traverse(o => { if (!k && o.userData && o.userData.span && o.userData.R) k = o; }); return k; }

// shared parts
const G = {
  body: new THREE.BoxGeometry(4.2, 1.1, 2.1),
  cab: new THREE.BoxGeometry(2.3, .9, 1.9),
  wheel: new THREE.CylinderGeometry(.45, .45, .4, 12).rotateX(Math.PI / 2),
  light: new THREE.BoxGeometry(.08, .25, .45),
  sign: new THREE.BoxGeometry(.9, .35, .5)
};
const M = {
  glass: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: .15, metalness: .6 }),
  wheel: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .9 }),
  head: new THREE.MeshBasicMaterial({ color: 0xfff7cc }),
  tail: new THREE.MeshBasicMaterial({ color: 0xff2d2d }),
  taxi: new THREE.MeshBasicMaterial({ color: 0xfacc15 })
};
const paint = {};
function makeCar(i) {
  const kind = i % 6 === 5 ? 'car_bus' : i % 4 === 0 ? 'car_taxi' : 'car_sedan', src = GLB[kind];
  if (src) {
    const g = src.clone(true), wheels = [];
    g.traverse(o => { if (!o.isMesh) return; o.castShadow = !PHONE;
      if (kind === 'car_sedan' && o.material && o.material.name === 'Paint') { o.material = o.material.clone(); o.material.color.setHex(COLS[i % COLS.length]); }
      let p = o; while (p && p !== g) { if (/^wheel/.test(p.name)) { if (wheels.indexOf(p) < 0) wheels.push(p); break; } p = p.parent; } });
    const w = new THREE.Group(); w.add(g); w.userData.noMerge = true; w.userData.wheels = wheels; w.userData.len = kind === 'car_bus' ? 8.4 : 4.3;
    return w;
  }
  const col = COLS[i % COLS.length], taxi = i % 4 === 0;
  const m = paint[col] || (paint[col] = new THREE.MeshStandardMaterial({ color: col, roughness: .45, metalness: .3 }));
  const g = new THREE.Group();
  const b = new THREE.Mesh(G.body, taxi ? new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: .45 }) : m); b.position.y = .95; b.castShadow = true; g.add(b);
  const c = new THREE.Mesh(G.cab, M.glass); c.position.set(-.3, 1.9, 0); g.add(c);
  for (const [x, z] of [[1.4, 1], [1.4, -1], [-1.4, 1], [-1.4, -1]]) { const w = new THREE.Mesh(G.wheel, M.wheel); w.position.set(x, .45, z); g.add(w); }
  for (const z of [.7, -.7]) { const h = new THREE.Mesh(G.light, M.head); h.position.set(2.12, 1, z); g.add(h); const t = new THREE.Mesh(G.light, M.tail); t.position.set(-2.12, 1, z); g.add(t); }
  if (taxi) { const s = new THREE.Mesh(G.sign, M.taxi); s.position.set(-.3, 2.5, 0); g.add(s); }
  g.userData.noMerge = true;
  return g;
}

// a car lives on one road line: axis 'x' means it drives along x on the road z = line (and the reverse for 'z')
const roadAt = (R, t) => t * KE - KE / 2;          // t = -R .. R+1
function spawn(car, R) {
  const axis = Math.random() < .5 ? 'x' : 'z', t = -R + Math.floor(Math.random() * (2 * R + 2));
  car.axis = axis; car.line = roadAt(R, t); car.dir = Math.random() < .5 ? 1 : -1;
  car.at = roadAt(R, -R) + Math.random() * (2 * R + 1) * KE; car.v = SPEED * (.8 + Math.random() * .4); car.speed = 0; car.next = null; car.honk = 0;
}
function place(car) {
  const o = car.mesh, off = car.dir * LANE;   // right-hand traffic
  if (car.axis === 'x') { o.position.set(car.at, 0, car.line + off); o.rotation.y = car.dir > 0 ? 0 : Math.PI; }
  else { o.position.set(car.line - off, 0, car.at); o.rotation.y = car.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
}
let audio = null;
function honk() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') return;
    const o = audio.createOscillator(), g = audio.createGain(); o.type = 'square'; o.frequency.value = 410; g.gain.value = .05;
    o.connect(g).connect(audio.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .35); o.stop(audio.currentTime + .36); } catch (e) {}
}

let S = null, K = null, R = 0, cars = [], group = null, last = 0;
const me = new THREE.Vector3(), tmp = new THREE.Vector3();
function build() {
  S = scene(); if (!S) return false; K = townRoot(S); if (!K) return false;
  R = K.userData.R;
  if (group && group.parent) group.parent.remove(group);
  group = new THREE.Group(); group.name = 'dsCars'; group.userData.noMerge = true; K.add(group);
  cars = [];
  for (let i = 0; i < N; i++) { const c = { mesh: makeCar(i) }; spawn(c, R); place(c); group.add(c.mesh); cars.push(c); }
  return true;
}
function inScene(o) { while (o.parent) o = o.parent; return o === S; }
function step(dt) {
  const T = window.Town3D, p = T && T.me && T.me();
  if (p) { p.getWorldPosition(me); K.worldToLocal(me); }
  const lo = roadAt(R, -R), hi = roadAt(R, R + 1);
  for (const c of cars) {
    // what is in front: the player or another car in the same lane
    let block = 99;
    const ahead = (x, z) => { const along = (c.axis === 'x' ? x : z) - c.at, side = Math.abs((c.axis === 'x' ? z : x) - c.mesh.position[c.axis === 'x' ? 'z' : 'x']);
      const d = along * c.dir; return d > 0 && side < 2.4 ? d : 99; };
    if (p) { const d = ahead(me.x, me.z); if (d < block) { block = d; if (d < 10 && (c.honk -= dt) <= 0) { honk(); c.honk = 3; } } }
    for (const o of cars) if (o !== c && o.axis === c.axis && o.line === c.line && o.dir === c.dir) { const d = (o.at - c.at) * c.dir - ((o.mesh.userData.len || 4.3) - 4.3) / 2 - ((c.mesh.userData.len || 4.3) - 4.3) / 2; if ((o.at - c.at) * c.dir > 0 && d < block) block = Math.max(.01, d); }
    const cv = window.DSLaws && DSLaws.speed ? Math.min(c.v, DSLaws.speed / 10) : c.v, want = block < 6.5 ? 0 : block < 14 ? cv * (block - 6.5) / 7.5 : cv;
    c.speed += (want - c.speed) * Math.min(1, dt * (want < c.speed ? 6 : 1.5));
    const before = c.at; c.at += c.dir * c.speed * dt;
    // crossing passed? maybe turn (or turn back at the edge of town)
    const kBefore = Math.floor((before + KE / 2) / KE), kAfter = Math.floor((c.at + KE / 2) / KE);
    if (kBefore !== kAfter) {
      const cross = roadAt(R, c.dir > 0 ? kAfter : kBefore), edge = cross <= lo + 1 || cross >= hi - 1, r = Math.random();
      if (edge || r < .35) {
        const old = c.line; c.axis = c.axis === 'x' ? 'z' : 'x'; c.line = cross;
        c.dir = old <= lo + 1 ? 1 : old >= hi - 1 ? -1 : (Math.random() < .5 ? 1 : -1);
        c.at = old + c.dir * .05;   // just past the crossing, so the same crossing is not counted again next frame
        c.speed *= .6;
      }
    }
    if (c.at < lo - 2 || c.at > hi + 2) { c.dir *= -1; c.at = THREE.MathUtils.clamp(c.at, lo, hi); }
    place(c);
    // wheels spin
    const spin = c.speed * dt / .45; if (c.mesh.userData.wheels) c.mesh.userData.wheels.forEach(w => { w.rotation.y -= spin; }); else for (let i = 2; i < 6; i++) c.mesh.children[i].rotation.z -= spin;
  }
}
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (document.hidden) return;
  if (!S || scene() !== S || !K || !inScene(K)) { if (!build()) return; }   // town rebuilt or not ready yet (K may be the scene itself)
  if (!group.parent) K.add(group);
  step(dt);
}
function boot() {
  if (OFF) return;
  if (!boot.loaded) { boot.loaded = 1; return loadGLB().then(boot); }
  if (!build()) return setTimeout(boot, 600);
  addEventListener('pointerdown', () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {} }, { once: true });
  last = performance.now(); requestAnimationFrame(loop);
}
boot();
window.DSCars = { count: () => cars.length, cars: () => cars, tick: (dt, n) => { for (let i = 0; i < (n || 1); i++) step(dt); } };
