// PLANET people V01: a jointed person 1.78 m tall, in clothes of any colour, that can also turn "flat": a paper person in a 3D world.
import * as THREE from 'three';
const M = {}, mat = c => M[c] || (M[c] = new THREE.MeshStandardMaterial({ color: c, roughness: .8 }));
const SK = ['#f1c9a5', '#d9a066', '#a9713f', '#6f4526', '#ffdbc0'], HR = ['#1c130d', '#4a2c17', '#8a5a2b', '#2b2b30', '#b8862e'];
let faceT = {}; function face(skin) { if (faceT[skin]) return faceT[skin]; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = skin; x.fillRect(0, 0, 256, 128); const X = 64;      // the front of the head is a quarter of the way round
  for (const s of [-1, 1]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X + s * 13, 62, 6.4, 4.6, 0, 0, 7); x.fill(); x.fillStyle = '#3b2413'; x.beginPath(); x.arc(X + s * 12.6, 62, 3.4, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(X + s * 12.6, 62, 1.6, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(X + s * 12.6 - 2, 59.6, 1.6, 1.6); x.strokeStyle = '#2a1a10'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X + s * 6.5, 54.5); x.quadraticCurveTo(X + s * 13, 50.5, X + s * 20, 55); x.stroke(); }
  x.strokeStyle = 'rgba(90,40,20,.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 1, 64); x.lineTo(X + 3.4, 75); x.lineTo(X - 2, 76); x.stroke(); x.strokeStyle = '#9c4a3c'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 8, 86); x.quadraticCurveTo(X, 91, X + 8, 86); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return faceT[skin] = new THREE.MeshStandardMaterial({ map: t, roughness: .75 }); }
const G = {}; const geo = (k, f) => G[k] || (G[k] = f());
export function person(o = {}) {
  const skin = SK[(o.skin | 0) % 5], g = new THREE.Group(), body = new THREE.Group(); g.add(body); const add = (p, ge, m, x, y, z) => { const a = new THREE.Mesh(ge, m); a.position.set(x, y, z); a.castShadow = true; p.add(a); return a; }, J = (p, x, y, z) => { const j = new THREE.Group(); j.position.set(x, y, z); p.add(j); return j; };
  const shirt = mat(o.shirt || '#c1121f'), pants = mat(o.pants || '#27334a'), shoe = mat('#1c1d21'), sk = mat(skin), hair = mat(HR[(o.hair | 0) % 5]), belt = mat('#2a1e14');
  const chest = J(body, 0, .98, 0); add(chest, geo('t', () => { const a = new THREE.CapsuleGeometry(.19, .26, 5, 14); a.scale(1.12, 1, .66); return a; }), shirt, 0, .3, 0); add(chest, geo('hip', () => { const a = new THREE.CapsuleGeometry(.16, .06, 4, 14); a.scale(1.05, 1, .74); return a; }), pants, 0, .02, 0); add(chest, geo('belt', () => new THREE.CylinderGeometry(.172, .172, .05, 16).scale(1, 1, .74)), belt, 0, .1, 0); add(chest, geo('neck', () => new THREE.CylinderGeometry(.052, .06, .12, 10)), sk, 0, .555, 0);
  const head = J(chest, 0, .6, 0); add(head, geo('head', () => { const a = new THREE.SphereGeometry(.118, 22, 18); a.scale(.9, 1.14, 1); a.rotateY(Math.PI); return a; }), face(skin), 0, .11, 0);
  add(head, geo('hair', () => { const a = new THREE.SphereGeometry(.127, 20, 12, 0, 6.3, 0, 1.45); a.scale(.94, 1.12, 1.02); a.rotateX(.42); return a; }), hair, 0, .125, .008); for (const s of [-1, 1]) add(head, geo('ear', () => new THREE.SphereGeometry(.024, 8, 6).scale(.5, 1.2, 1)), sk, s * .108, .1, .005);
  const limb = (x, y, up, lo, ru, rl, m, m2, end) => { const a = J(chest, x, y, 0); add(a, geo('u' + up + ru, () => new THREE.CapsuleGeometry(ru, up - ru, 4, 10)), m, 0, -up / 2, 0); const b = J(a, 0, -up, 0); add(b, geo('l' + lo + rl, () => new THREE.CapsuleGeometry(rl, lo - rl, 4, 10)), m2, 0, -lo / 2, 0); end(b); return [a, b]; };
  const hand = s => b => add(b, geo('hand', () => new THREE.SphereGeometry(.045, 10, 8).scale(.8, 1.3, 1)), sk, 0, -.29, 0), foot = b => add(b, geo('foot', () => new THREE.BoxGeometry(.1, .085, .26)), shoe, 0, -.425, -.055);
  const L = limb(-.245, .47, .27, .25, .056, .046, shirt, sk, hand(-1)), Rr = limb(.245, .47, .27, .25, .056, .046, shirt, sk, hand(1)), lL = limb(-.098, -.03, .46, .42, .082, .062, pants, pants, foot), lR = limb(.098, -.03, .46, .42, .082, .062, pants, pants, foot);
  g.userData = { body, chest, head, aL: L, aR: Rr, lL, lR, t: 0, gun: null, hold: J(chest, .16, .36, -.32) }; return g;
}
// v = speed m/s, st = '' | 'air' | 'swim' | 'sit' | 'dead'; aim = holding a weapon; pitch = looking up/down; flat = paper person turned to the camera
export function pose(g, dt, v, st, aim, pitch, flat, camYaw) {
  const u = g.userData, k = Math.min(1, dt * 14), to = (o, a, x) => { o.rotation[a] += (x - o.rotation[a]) * k; }; u.t += dt * (3.2 + Math.min(v, 9) * 1.25) * (v > .2 ? 1 : 0); const s = Math.sin(u.t), c = Math.cos(u.t), a = Math.min(1, v / 5) * .95 + (v > .2 ? .15 : 0);
  if (st === 'dead') { to(g.userData.body, 'x', -Math.PI / 2); u.body.position.y += (.12 - u.body.position.y) * k; return; } const swim = st === 'swim';
  to(u.body, 'x', swim ? -1.2 : -Math.min(.16, v * .017)); const dy = swim ? .9 : st === 'sit' ? -.42 : v > .2 ? Math.abs(c) * .035 * a : 0; u.body.position.y += (dy - u.body.position.y) * k;
  if (st === 'sit') { for (const l of [u.lL, u.lR]) { to(l[0], 'x', 1.45); to(l[1], 'x', -1.35); } for (const l of [u.aL, u.aR]) { to(l[0], 'x', .9); to(l[1], 'x', .5); } to(u.head, 'x', 0); return; }
  if (st === 'air') { to(u.lL[0], 'x', .5); to(u.lL[1], 'x', -.8); to(u.lR[0], 'x', -.1); to(u.lR[1], 'x', -.5); } else { const q = swim ? .45 : 1; to(u.lL[0], 'x', s * a * q); to(u.lR[0], 'x', -s * a * q); to(u.lL[1], 'x', -Math.max(0, -c) * a * 1.25 * q); to(u.lR[1], 'x', -Math.max(0, c) * a * 1.25 * q); }
  if (aim) { to(u.aR[0], 'x', 1.05 + pitch); to(u.aR[0], 'z', -.12); to(u.aR[1], 'x', .75); to(u.aL[0], 'x', 1.3 + pitch); to(u.aL[0], 'z', .62); to(u.aL[1], 'x', .35); u.hold.rotation.x += (pitch - u.hold.rotation.x) * k; u.hold.position.set(.13, .36 + Math.sin(pitch) * .3, -.3); }
  else { to(u.aL[0], 'x', swim ? 2.4 + s * .8 : -s * a * .85); to(u.aR[0], 'x', swim ? 2.4 - s * .8 : s * a * .85); to(u.aL[0], 'z', -.07); to(u.aR[0], 'z', .07); to(u.aL[1], 'x', .15 + a * .75); to(u.aR[1], 'x', .15 + a * .75); }
  to(u.head, 'x', swim ? 1.1 : pitch * .6);
}
export function flatten(g, on, camYaw) { if (on) { g.scale.set(1, 1, 1); g.children[0].scale.set(1.06, 1.02, .07); } else g.children[0].scale.set(1, 1, 1); }
// where a shot (a→b, feet at p) hits a person: head, body, legs, as big as what you see. → {t, zone} or null
export function hitPerson(p, yaw, a, b, dead) {
  if (dead) return null; let best = null; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, near = (cx, cy0, cy1, cz, r, zone) => { const ox = a.x - cx, oz = a.z - cz, A = dx * dx + dz * dz; let t = A > 1e-9 ? Math.max(0, Math.min(1, -(ox * dx + oz * dz) / A)) : 0; const D = Math.hypot(ox + dx * t, oz + dz * t); if (D > r) return; if (A > 1e-9) t = Math.max(0, t - Math.sqrt(r * r - D * D) / Math.sqrt(A)); const y = a.y + dy * t; if (y < cy0 || y > cy1) return; if (!best || t < best.t) best = { t, zone }; };
  near(p.x, p.y + 1.58, p.y + 1.83, p.z, .125, 'head'); near(p.x, p.y + .92, p.y + 1.56, p.z, .22, 'body'); near(p.x, p.y, p.y + .92, p.z, .17, 'legs'); return best;
}
