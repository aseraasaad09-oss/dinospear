// "Impossible" things, tried for real in the browser. Same station shape as tech.js.
import * as THREE from 'three';
import { F, HASH, OUT, rng, lerp, pass, target, stage, mat, mesh, fanous, car } from './kit.js';
const V3 = THREE.Vector3, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), col = new THREE.Color();

// ---------------------------------------------------------------- one million moving stars, none of them stored
function million(ctx) {
  const N = 1e6, s = new THREE.Scene(); s.background = new THREE.Color(0x03040a); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(N * 4), 4)); g.setDrawRange(0, N);
  const u = { t: F(0), px: F(1) }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `uniform float t; uniform float px; varying vec3 c; ${HASH}
    void main(){ uint i=uint(gl_VertexID)*4U; float a=hash(i),b=hash(i+1U),d=hash(i+2U),e=hash(i+3U); float r=pow(a,.62)*9.+.05; float gs=(hash(i+77777777U)+hash(i+55555555U)+d-1.5)*.9; float big=step(.9985,hash(i+33333333U)); float arm=floor(b*4.)*1.5708, sp=arm+log(r+.4)*2.1+gs*(1.15/(.6+r*.3))+t*1.1/(1.+r*.55);
      float bulge=exp(-r*1.1); vec3 p=vec3(cos(sp)*r,(e-.5)*(.22+bulge*2.2)*(d+.3),sin(sp)*r); c=mix(mix(vec3(1.,.78,.5),vec3(.35,.55,1.),smoothstep(.3,5.,r)),vec3(1.,.3,.55),step(.965,e)*.8)*(.028+.10*bulge+big*.9); vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(px*(.02+big*.035)/-v.z,1.,5.); }`,
    fragmentShader: `varying vec3 c; void main(){ gl_FragColor=vec4(c,1.); ${OUT} }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; s.add(p); Object.assign(ctx.orbit, { dist: 19, pitch: 0.75, auto: 0.04 });
  return { scene: s, resize: (w, h) => { u.px.value = h; }, tick: t => { u.t.value = t; }, toggle: on => g.setDrawRange(0, on ? N : 20000) };
}
// ---------------------------------------------------------------- 10,000 walkers that go round the pillars and each other
function crowd(ctx) {
  const N = 10000, s = stage({ bg: 0xf1d7ae, ground: 0xcaa877, sun: 3.2, size: 160, fog: 110 }), r = rng(9); s.sun.castShadow = false; let n = N;
  const g = new THREE.CapsuleGeometry(0.16, 0.5, 3, 8).translate(0, 0.42, 0), im = new THREE.InstancedMesh(g, mat(0xffffff, 0.7), N), hd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6).translate(0, 0.98, 0), mat(0x9a6844, 0.7), N); s.add(im, hd); im.frustumCulled = hd.frustumCulled = false;
  const x = new Float32Array(N), z = new Float32Array(N), vx = new Float32Array(N), vz = new Float32Array(N), R = 38, C = 1, W = 90, head = new Int32Array(W * W), next = new Int32Array(N), pil = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 0.698) * 21, Math.sin(i * 0.698) * 21, 2.1]); pil.push([0, 0, 6]);
  for (const [a, b, k] of pil) mesh(new THREE.CylinderGeometry(k * 0.8, k * 0.9, k * 3, 28), mat(0xa9825a, 0.9), a, k * 1.5, b, s);
  const cs = [0xf4f1ea, 0x2f5d8c, 0xb3473a, 0x4f7a4a, 0xe0a63a, 0x5b4a7a]; for (let i = 0; i < N; i++) { const a = r() * 6.283, k = 8 + r() * 30; x[i] = Math.cos(a) * k; z[i] = Math.sin(a) * k; im.setColorAt(i, col.set(cs[i % 6]).multiplyScalar(0.7 + r() * 0.5)); }
  const cell = (a, b) => THREE.MathUtils.clamp(Math.floor(b / C) + 45, 0, W - 1) * W + THREE.MathUtils.clamp(Math.floor(a / C) + 45, 0, W - 1);
  ctx.orbit.dist = 46; ctx.orbit.pitch = 0.5; ctx.orbit.auto = 0.05;
  return { scene: s, toggle: on => { n = on ? N : 500; }, tick: (t, dt) => {
    head.fill(-1); for (let i = 0; i < n; i++) { const c = cell(x[i], z[i]); next[i] = head[c]; head[c] = i; }
    for (let i = 0; i < n; i++) { const px = x[i], pz = z[i], d = Math.hypot(px, pz) + 1e-4, dir = i % 2 ? 1 : -1, want = 9 + (i % 97) / 97 * 27, sp = 1.3 + (i % 13) * 0.06; let ax = -pz / d * dir * sp - px / d * (d - want) * 0.12, az = px / d * dir * sp - pz / d * (d - want) * 0.12;
      for (const p of pil) { const ex = px - p[0], ez = pz - p[1], e = Math.hypot(ex, ez) + 1e-4, o = p[2] + 1.4 - e; if (o > 0) { ax += ex / e * o * 3.2 - ez / e * o * dir; az += ez / e * o * 3.2 + ex / e * o * dir; } }
      let q = 0; const c0 = cell(px, pz); for (let k = 0; k < 9 && q < 10; k++) { const c = c0 + (k % 3 - 1) + ((k / 3 | 0) - 1) * W; if (c < 0 || c >= W * W) continue; for (let j = head[c]; j >= 0 && q < 10; j = next[j]) { if (j === i) continue; const ex = px - x[j], ez = pz - z[j], e2 = ex * ex + ez * ez; if (e2 < 0.36 && e2 > 1e-6) { const e = Math.sqrt(e2), f = (0.6 - e) * 5 / e; ax += ex * f; az += ez * f; q++; } } }
      const e = 1 - Math.exp(-dt * 5); vx[i] += (ax - vx[i]) * e; vz[i] += (az - vz[i]) * e; const v = Math.hypot(vx[i], vz[i]); if (v > 2.6) { vx[i] *= 2.6 / v; vz[i] *= 2.6 / v; } }
    const A = im.instanceMatrix.array, B = hd.instanceMatrix.array; for (let i = 0; i < n; i++) { x[i] += vx[i] * dt; z[i] += vz[i] * dt; const v = Math.hypot(vx[i], vz[i]) + 1e-5, sn = vx[i] / v, cs2 = vz[i] / v, o = i * 16; A[o] = cs2; A[o + 2] = -sn; A[o + 5] = 1; A[o + 8] = sn; A[o + 10] = cs2; A[o + 12] = x[i]; A[o + 13] = Math.abs(Math.sin(t * 7 + i)) * 0.06; A[o + 14] = z[i]; A[o + 15] = 1; }
    B.set(A); im.count = hd.count = n; im.instanceMatrix.needsUpdate = hd.instanceMatrix.needsUpdate = true; } };
}
// ---------------------------------------------------------------- a door in one world that opens on another; the camera walks through
function portal(ctx) {
  const day = stage({ bg: 0x8fd0ff, ground: 0xe0b46a, size: 90, fog: 60 }), night = stage({ bg: 0x0b0720, ground: 0x241a45, sun: 0.7, sky: 0.7, size: 90, fog: 45 }), r = rng(6); night.sun.color.set(0x9a8cff);
  for (let i = 0; i < 44; i++) { const a = r() * 6.28, k = 4.5 + Math.pow(r(), 1.5) * 22, x = Math.cos(a) * k, z = Math.sin(a) * k, h = 1.5 + r() * 4; if (Math.abs(x) < 2.4 + h * 0.65) continue; mesh(new THREE.ConeGeometry(h * 0.9, h, 4), mat(0xd39a4b, 0.95), x, h / 2, z, day); const f = fanous([0xff3d8b, 0x2ee6ff, 0xffb020, 0x7a5bff][i % 4], 4); f.scale.setScalar(1 + r() * 2); f.position.set(x, 0, z); night.add(f); }
  for (const z of [-19, 19]) mesh(new THREE.ConeGeometry(6, 6.5, 4), mat(0xd9a550, 0.95), 0, 3.25, z, day).rotation.y = Math.PI / 4;
  for (let i = 0; i < 16; i++) { const f = fanous([0x2ee6ff, 0xff3d8b][i % 2], 4), z = (i >> 2) * 3.4 + 2.5; f.scale.setScalar(1.3); f.position.set(i & 1 ? 2.1 : -2.1, 0, i & 2 ? z : -z); night.add(f); }
  for (const z of [-19, 19]) { const f = fanous(0xffb020, 3); f.scale.setScalar(5); f.position.set(0, 0, z); night.add(f); }
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight([0xff3d8b, 0x2ee6ff, 0xffb020, 0x7a5bff][i], 60, 18); l.position.set(i % 2 ? 6 : -6, 3, i * 5 - 8); night.add(l); }
  const rt = [target(4, 4, true, 0), target(4, 4, true, 0)], res = new THREE.Vector2(), doors = [day, night].map((s, i) => { const g = new THREE.Group(), fr = new THREE.MeshStandardMaterial({ color: 0x222, emissive: i ? 0x8fd0ff : 0xb04bff, emissiveIntensity: 2.5 }); mesh(new THREE.TorusGeometry(1.75, 0.13, 16, 80), fr, 0, 1.75, 0, g);
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.72, 64), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: F(null), res: F(res) }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D m; uniform vec2 res; void main(){ gl_FragColor=vec4(texture2D(m,gl_FragCoord.xy/res).rgb,1.); ${OUT} }` })); d.position.y = 1.75; g.add(d); s.add(g); return d; });
  let open = true, w = 0, pz = 9; ctx.orbit.lock = true; ctx.cam.near = 0.02;
  // the camera is at the same place in both worlds; only what lies beyond the door plane is drawn through it
  const clip = new THREE.Plane(), beyond = side => { clip.setComponents(0, 0, side > 0 ? -1 : 1, 0.05); return [clip]; };
  return { scene: day, toggle: on => { open = on; doors.forEach(d => { d.visible = on; }); }, resize: (W, H) => { res.set(W, H); rt.forEach(x => x.setSize(W, H)); },
    tick: (t, dt) => { const a = t * 0.32, z = Math.cos(a) * 8; if (open && Math.sign(z) !== Math.sign(pz) && Math.abs(z) < 2) w ^= 1; pz = z; ctx.cam.position.set(Math.sin(a * 2) * 0.55, 1.7, z); ctx.cam.lookAt(ctx.cam.position.x * 0.5 + Math.sin(ctx.orbit.yaw - 0.6) * 2, 1.7, z + (Math.sin(a) >= 0 ? -6 : 6)); ctx.orbit.auto = 0; ctx.orbit.yaw += (0.6 - ctx.orbit.yaw) * dt; },
    render: () => { const R = ctx.R, here = [day, night][w], there = [day, night][w ^ 1]; if (open) { doors.forEach(d => { d.parent.visible = false; }); R.clippingPlanes = beyond(ctx.cam.position.z); R.setRenderTarget(rt[0]); R.render(there, ctx.cam); R.clippingPlanes = []; doors.forEach(d => { d.parent.visible = true; }); doors[w].material.uniforms.m.value = rt[0].texture; } R.setRenderTarget(null); R.render(here, ctx.cam); },
    dispose: () => { night.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rt.forEach(x => x.dispose()); } };
}
// ---------------------------------------------------------------- walking round a small planet, gravity to its middle
function planet(ctx) {
  const s = stage({ bg: 0x070a1c, ground: null, sun: 3.4, sky: 0.5 }), R0 = 5, r = rng(12), n = new V3(), H = d => 0.22 * Math.sin(d.x * 5) * Math.cos(d.z * 4) + 0.16 * Math.sin(d.y * 7 + d.x * 3);
  const g = new THREE.IcosahedronGeometry(1, 40), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i).normalize(); const h = H(n); p.setXYZ(i, ...n.clone().multiplyScalar(R0 + Math.max(h, -0.08))); col.set(h < -0.08 ? 0x2f7fd6 : h < 0 ? 0xe6cf8f : 0x5fae4f).multiplyScalar(0.9 + r() * 0.12); c.push(col.r, col.g, col.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); mesh(g, mat(0xffffff, 0.8, 0, { vertexColors: true }), 0, 0, 0, s);
  const put = (o, d) => { o.quaternion.setFromUnitVectors(UP, d); o.position.copy(d).multiplyScalar(R0 + Math.max(H(d), -0.08)); s.add(o); };
  for (let i = 0; i < 70; i++) { n.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); if (H(n) < 0.03) continue; const t = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 7), mat(0x7a5233, 0.9), 0, 0.2, 0, t); mesh(new THREE.ConeGeometry(0.24, 0.6, 9), mat(0x2f7d43, 0.8), 0, 0.62, 0, t); put(t, n); }
  const st = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 1500; i++) { n.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150); sp.push(n.x, n.y, n.z); } st.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); s.add(new THREE.Points(st, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6 })));
  const man = new THREE.Group(), leg = []; mesh(new THREE.CapsuleGeometry(0.13, 0.28, 6, 14), mat(0xff7a2a, 0.6), 0, 0.52, 0, man); mesh(new THREE.SphereGeometry(0.15, 24, 16), mat(0xd9a27a, 0.6), 0, 0.86, 0, man); for (const k of [-1, 1]) { const l = new THREE.Group(); l.position.set(k * 0.07, 0.34, 0); mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), mat(0x27324f, 0.7), 0, -0.16, 0, l); man.add(l); leg.push(l); } s.add(man);
  const pos = new V3(0, R0 + 0.3, 0), vel = new V3(), up = new V3(0, 1, 0), f = new V3(0, 0, 1), side = new V3(); let on = true; ctx.orbit.lock = true; ctx.orbit.auto = 0; ctx.orbit.pitch = 0.5; let yaw0 = ctx.orbit.yaw; const reset = () => { pos.set(0, R0 + 0.3, 0); vel.set(0, 0, 0); f.set(0, 0, 1); up.copy(UP); };
  return { scene: s, toggle: v => { on = v; reset(); }, tick: (t, dt) => {
    const gdir = on ? side.copy(pos).normalize().clone() : UP.clone(); up.lerp(gdir, 1 - Math.exp(-dt * 10)).normalize(); f.applyAxisAngle(up, (ctx.orbit.yaw - yaw0) * 1); yaw0 = ctx.orbit.yaw; f.addScaledVector(up, -f.dot(up)).normalize();
    vel.addScaledVector(up, -9 * dt); const vn = vel.dot(up); vel.copy(up).multiplyScalar(vn).addScaledVector(f, 1.5); pos.addScaledVector(vel, dt); const d = side.copy(pos).normalize(), h = R0 + Math.max(H(d), -0.08), len = pos.length(); if (len < h) { pos.copy(d).multiplyScalar(h); const k = vel.dot(d); if (k < 0) vel.addScaledVector(d, -k); } if (len > 30) reset();
    man.position.copy(pos); M.makeBasis(side.crossVectors(up, f), up, f); man.quaternion.setFromRotationMatrix(M); leg.forEach((l, i) => { l.rotation.x = Math.sin(t * 9 + i * Math.PI) * 0.7; });
    const c = ctx.cam, k = 4.2 + ctx.orbit.dist * 0.15; c.up.copy(up); c.position.copy(pos).addScaledVector(up, 1 + ctx.orbit.pitch * 4).addScaledVector(f, -k); c.lookAt(side.copy(pos).addScaledVector(up, 0.3)); s.sun.position.copy(pos).addScaledVector(up, 10).add(new V3(6, 4, 3)); s.sun.target.position.copy(pos); } };
}
// ---------------------------------------------------------------- physics that can be played backwards
function rewind(ctx) {
  const N = 140, s = stage({ bg: 0x1b2244, ground: 0x2a3566, sun: 3.2, shadow: 9 }), r = rng(31), g = new THREE.SphereGeometry(0.36, 24, 16), im = new THREE.InstancedMesh(g, mat(0xffffff, 0.3, 0.1), N); s.environment = ctx.env; s.environmentIntensity = 0.4; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.add(im);
  const p = new Float32Array(N * 3), v = new Float32Array(N * 3), hist = []; const cs = [0xff5a5f, 0xffb400, 0x00c2a8, 0x3f8cff, 0xb86bff]; for (let i = 0; i < N; i++) { p.set([(r() - 0.5) * 5, 3 + i * 0.12, (r() - 0.5) * 5], i * 3); im.setColorAt(i, col.set(cs[i % 5])); }
  const wall = new THREE.MeshPhysicalMaterial({ color: 0x9fc6ff, transparent: true, opacity: 0.13, roughness: 0.05 }); for (let i = 0; i < 4; i++) { const w = mesh(new THREE.BoxGeometry(6.4, 2.6, 0.08), wall, 0, 1.3, 0, s); w.castShadow = false; w.rotation.y = i * Math.PI / 2; w.translateZ(3.2); }
  let back = false, acc = 0; ctx.orbit.target.set(0, 2, 0); Object.assign(ctx.orbit, { dist: 14, pitch: 0.3 }); const B = 2.8, D = 0.72, h = 1 / 90;
  return { scene: s, toggle: on => { back = !on; }, tick: (t, dt) => {
    if (back) { for (let k = 0; k < 2 && hist.length > 1; k++) hist.pop(); const l = hist[hist.length - 1]; if (l) { p.set(l.p); v.set(l.v); } }
    else { for (acc = Math.min(acc + dt, 0.06); acc > h; acc -= h) { for (let i = 0; i < N * 3; i += 3) { v[i + 1] -= 9.8 * h; for (let k = 0; k < 3; k++) p[i + k] += v[i + k] * h; if (p[i + 1] < 0.36) { p[i + 1] = 0.36; v[i + 1] *= -0.45; v[i] *= 0.985; v[i + 2] *= 0.985; } for (const k of [0, 2]) if (Math.abs(p[i + k]) > B && p[i + 1] < 8) { p[i + k] = Math.sign(p[i + k]) * B; v[i + k] *= -0.4; } }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = i * 3, b = j * 3, y = p[b + 1] - p[a + 1]; if (y > D || y < -D) continue; const x = p[b] - p[a], z = p[b + 2] - p[a + 2], d2 = x * x + y * y + z * z; if (d2 >= D * D || d2 < 1e-9) continue; const d = Math.sqrt(d2), nx = x / d, ny = y / d, nz = z / d, o = (D - d) * 0.45, rv = (v[b] - v[a]) * nx + (v[b + 1] - v[a + 1]) * ny + (v[b + 2] - v[a + 2]) * nz, im2 = rv < 0 ? rv * 0.62 : 0; p[a] -= nx * o; p[a + 1] -= ny * o; p[a + 2] -= nz * o; p[b] += nx * o; p[b + 1] += ny * o; p[b + 2] += nz * o; v[a] += nx * im2; v[a + 1] += ny * im2; v[a + 2] += nz * im2; v[b] -= nx * im2; v[b + 1] -= ny * im2; v[b + 2] -= nz * im2; } }
      hist.push({ p: p.slice(), v: v.slice() }); if (hist.length > 1500) hist.shift(); }
    for (let i = 0; i < N; i++) { M.makeTranslation(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; } };
}
// ---------------------------------------------------------------- a wall that breaks brick by brick
function wall(ctx) {
  const W = 14, HH = 11, N = W * HH, s = stage({ bg: 0xcfe2f3, ground: 0x8f9a86, shadow: 11 }), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.78, 0.38, 0.4), mat(0xffffff, 0.85), N), ball = mesh(new THREE.SphereGeometry(0.75, 40, 28), mat(0x23262e, 0.25, 0.9), 0, 0, 0, s); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.add(im); const r = rng(2);
  const b = Array.from({ length: N }, (_, i) => ({ p: new V3(), v: new V3(), q: new THREE.Quaternion(), w: new V3(), free: false, i })); for (const o of b) im.setColorAt(o.i, col.set(0xb4553a).multiplyScalar(0.75 + r() * 0.5));
  let t0 = 0, on = true; const ax = new V3(), d = new V3(), build = () => { b.forEach(o => { const y = o.i / W | 0; o.p.set((o.i % W - W / 2 + (y % 2) * 0.5) * 0.8 + 0.2, 0.2 + y * 0.4, 0); o.v.set(0, 0, 0); o.w.set(0, 0, 0); o.q.identity(); o.free = false; }); t0 = 0; }; build(); ctx.orbit.target.set(0, 1.8, 0); Object.assign(ctx.orbit, { dist: 12, yaw: 0.7, pitch: 0.22, auto: 0.06 });
  return { scene: s, toggle: v => { on = v; build(); }, tick: (t, dt) => { t0 += dt; if (t0 > 9) build(); const bz = on ? 9 - t0 * 13 : 9; ball.position.set(0.4, 2, Math.max(bz, -7)); ball.rotation.x = -t0 * 6; ball.visible = on && t0 < 1.25;
    for (const o of b) { if (!o.free && on && ball.visible) { d.subVectors(o.p, ball.position); const e = d.length(); if (e < 1.15) { o.free = true; o.v.set(d.x * 5 + (r() - 0.5) * 2, d.y * 4 + 2 + r() * 2, -6 - r() * 6); o.w.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(18); } }
      if (!o.free && t0 > 0.7 && on) { const y = o.i / W | 0; if (y > 0) { const l = b[o.i - W], m = b[Math.min(N - 1, o.i - W + (y % 2 ? 1 : -1))]; if (l.free && m.free && r() < dt * 9) { o.free = true; o.v.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8); o.w.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(4); } } }
      if (o.free) { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const w = o.w.length(); if (w > 0.02) o.q.premultiply(Q.setFromAxisAngle(ax.copy(o.w).divideScalar(w), w * dt)); const e = Math.abs(ax.set(1, 0, 0).applyQuaternion(o.q).y) * 0.39 + Math.abs(ax.set(0, 1, 0).applyQuaternion(o.q).y) * 0.19 + Math.abs(ax.set(0, 0, 1).applyQuaternion(o.q).y) * 0.2; if (o.p.y < e) { o.p.y = e; o.v.y *= -0.32; o.v.x *= 0.72; o.v.z *= 0.72; o.w.multiplyScalar(0.62); if (Math.abs(o.v.y) < 0.5) { ax.set(0, 1, 0).applyQuaternion(o.q); const up = new V3(0, Math.sign(ax.y) || 1, 0); o.q.premultiply(Q.setFromUnitVectors(ax, up).slerp(new THREE.Quaternion(), 0.8)); } } }
      M.compose(o.p, o.q, ONE); im.setMatrixAt(o.i, M); } im.instanceMatrix.needsUpdate = true; } };
}
// ---------------------------------------------------------------- five thousand kilometres from the centre, with and without a floating origin
function endless(ctx) {
  const s = stage({ bg: 0xf0c08c, ground: 0xb98f5f, size: 500, fog: 150, shadow: 14 }), K = 30, N = K * K, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mat(0xffffff, 0.85), N); s.add(im); im.frustumCulled = false; const c = car(mat(0x1a6bd6, 0.35, 0.4)); s.add(c); c.rotation.y = Math.PI / 2; s.environment = ctx.env; s.environmentIntensity = 0.3;
  const road = mesh(new THREE.PlaneGeometry(7, 400).rotateX(-Math.PI / 2), mat(0x3a3b42, 0.9), 0, 0.02, 0, s), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.02, 2), mat(0xffffff, 0.8), 60); dash.frustumCulled = false; s.add(dash); road.castShadow = false;
  const h = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, pal = [0xc7a27a, 0xa87454, 0xd8c3a0, 0x8a94a8, 0xb9584a]; const FAR = 5000000; let z = -FAR; ctx.cam.far = 260; ctx.orbit.lock = true; ctx.orbit.auto = 0;
  // Float32 positions far from zero jump in steps of half a metre; the fix is to keep the player at zero and move the world
  const f32 = new Float32Array(1), snap = v => { f32[0] = v; return f32[0]; };
  return { scene: s, tick: (t, dt, on) => { z -= 16 * dt; const g = 9, cz = Math.round(z / g), rel = on ? v => v - z : v => snap(v) - snap(z); let i = 0;
    for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) { const gx = a - K / 2 + 0.5, x = Math.sign(gx) * (Math.abs(gx) * g + 4), gz = cz - b + 4, q = h(a, gz), H = 1.5 + q * q * 17; M.makeScale(5 + q * 3, H, 5 + h(gz, a) * 3).setPosition(x, 0, rel(gz * g)); im.setMatrixAt(i, M); im.setColorAt(i++, col.set(pal[(q * 50 | 0) % 5]).multiplyScalar(0.8 + q * 0.3)); }
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; const dz = Math.round(z / 5); for (let k = 0; k < 60; k++) { M.makeTranslation(0, 0.03, rel((dz + 6 - k) * 5)); dash.setMatrixAt(k, M); } dash.instanceMatrix.needsUpdate = true;
    const wob = on ? 0 : snap(z - 0.13) - snap(z) + 0.13; c.position.set(1.7, 0, -1 + wob); c.wheels.forEach(w => { w.rotation.z -= 16 / 0.42 * dt; }); const y = ctx.orbit.yaw - 0.6; ctx.cam.position.set(1.2 + Math.sin(y) * 8, 1.6 + ctx.orbit.pitch * 6, Math.cos(y) * 7.5); ctx.cam.lookAt(0.8, 1.6, -9); } };
}
// ---------------------------------------------------------------- boats that ride the same waves the shader draws
function water(ctx) {
  const s = stage({ bg: 0xf5b184, ground: null, sun: 3.2, shadow: 10, fog: 70 }); s.environment = ctx.env; s.environmentIntensity = 0.4;
  const W = [[1, 0.2, 0.34, 9], [0.4, 1, 0.24, 6], [-0.7, 0.6, 0.12, 3.4], [0.9, -0.8, 0.07, 2.1]].map(([x, z, a, l]) => { const d = Math.hypot(x, z), k = 2 * Math.PI / l; return { x: x / d, z: z / d, a, k, w: Math.sqrt(9.8 * k) }; });
  const hgt = (x, z, t) => { let gx = x, gz = z; for (let n = 0; n < 3; n++) { let ox = 0, oz = 0; for (const w of W) { const p = w.k * (w.x * gx + w.z * gz) - w.w * t; ox += w.x * w.a * Math.cos(p); oz += w.z * w.a * Math.cos(p); } gx = x - ox; gz = z - oz; } return W.reduce((y, w) => y + w.a * Math.sin(w.k * (w.x * gx + w.z * gz) - w.w * t), 0); };
  const u = { t: F(0), sun: F(s.sun.position.clone().normalize()), sky: F(new THREE.Color(0xf5b184)) }, m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `uniform float t; varying vec3 wp; varying float hh; varying vec3 nn; void wv(vec2 d,float a,float k,float w,vec2 g,inout vec3 p,inout vec3 n){ float f=k*dot(d,g)-w*t,c=cos(f),s=sin(f); p+=vec3(d.x*a*c,a*s,d.y*a*c); n-=vec3(d.x*k*a*c,k*a*s,d.y*k*a*c); }
    void main(){ vec2 g=position.xz; vec3 p=vec3(g.x,0.,g.y),n=vec3(0.,1.,0.); ${W.map(w => `wv(vec2(${w.x.toFixed(5)},${w.z.toFixed(5)}),${w.a.toFixed(4)},${w.k.toFixed(5)},${w.w.toFixed(5)},g,p,n);`).join('')} wp=p; hh=p.y; nn=normalize(n); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform float t; uniform vec3 sun; uniform vec3 sky; varying vec3 wp; varying float hh; varying vec3 nn; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
    void main(){ vec3 n=normalize(nn+vec3(vn(wp.xz*3.+t)-.5,0.,vn(wp.xz*3.-t+9.)-.5)*.22); vec3 v=normalize(cameraPosition-wp); float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.); vec3 r=reflect(-v,n); vec3 sk=mix(sky*sky,vec3(.12,.25,.5),clamp(r.y,0.,1.)); vec3 c=mix(vec3(.005,.05,.075),vec3(.02,.24,.24),smoothstep(-.5,.7,hh)); c=mix(c,sk,fr); c+=vec3(1.,.8,.55)*pow(max(dot(r,sun),0.),220.)*5.; c+=vec3(.75)*smoothstep(.52,.74,hh+vn(wp.xz*5.+t*.4)*.18)*.6; float d=length(cameraPosition-wp); c=mix(c,sky*sky,smoothstep(22.,58.,d)); gl_FragColor=vec4(c,1.); ${OUT} }` });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 300, 300).rotateX(-Math.PI / 2), m); sea.frustumCulled = false; s.add(sea); const boats = [], wood = mat(0x8a5a34, 0.7), cs = [0xfff3e0, 0xff5a4f, 0x2fa7ff];
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(), h = new THREE.Shape(); h.moveTo(-1.5, 0); h.quadraticCurveTo(0, -0.95, 1.7, 0.25); h.lineTo(-1.5, 0.12); mesh(new THREE.ExtrudeGeometry(h, { depth: 0.7, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.18, bevelSegments: 4 }).translate(0, 0.35, -0.35), wood, 0, 0, 0, b); mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 10), wood, 0.1, 1.8, 0, b); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(-1.5, 0.1); f.quadraticCurveTo(-0.7, 1.2, 0, 2.3); mesh(new THREE.ShapeGeometry(f, 12), new THREE.MeshStandardMaterial({ color: cs[i], roughness: 0.8, side: 2 }), 0.05, 0.75, 0, b); s.add(b); boats.push([b, [0, -5, 4.5][i], [0, -4, -5][i], i * 1.3]); }
  for (let i = 0; i < 5; i++) { const b = mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), wood, 0, 0, 0, s); boats.push([b, Math.cos(i * 1.9) * 3.6 + 1, Math.sin(i * 1.9) * 3.4 + 1.5, i]); }
  const n = new V3(); ctx.orbit.target.set(0, 0.6, 0); Object.assign(ctx.orbit, { dist: 11.5, pitch: 0.2 });
  return { scene: s, tick: (t, dt, on) => { u.t.value = t; for (const [b, x, z, a] of boats) { const e = 0.6, y = on ? hgt(x, z, t) : 0; b.position.set(x, y + (b.isMesh ? 0.08 : 0.1), z); if (on) n.set(hgt(x - e, z, t) - hgt(x + e, z, t), 2 * e, hgt(x, z - e, t) - hgt(x, z + e, t)).normalize(); else n.copy(UP); b.quaternion.setFromUnitVectors(UP, n).multiply(Q.setFromAxisAngle(UP, a)); } } };
}
// ---------------------------------------------------------------- type shader code, press Run, and the picture changes while the page is open
const START = `// x,y: -1..1   t: seconds
float d = length(vec2(x, y));
float a = atan(y, x);
float s = sin(a * 6. + t * 2. - d * 14.);
color = 0.5 + 0.5 * cos(t + d * 6. + vec3(0, 2, 4));
color *= smoothstep(-0.2, 0.8, s) + 0.15;
color += 0.05 / abs(d - 0.6);`;
function live(ctx) {
  const wrap = c => `uniform float t; uniform vec2 res; void main(){ vec2 q=(vUv*2.-1.)*vec2(res.x/res.y,1.); q=res.x<res.y?q*1.6:q; float x=q.x,y=q.y-.35; vec3 color=vec3(0.);\n#line 1\n${c}\n gl_FragColor=vec4(clamp(color,0.,1.),1.); }`;
  const u = { t: F(0), res: F(new THREE.Vector2(1, 1)) }; let p = pass(wrap(ctx.code), u), on = true;
  const check = c => { const g = ctx.R.getContext(), sh = g.createShader(g.FRAGMENT_SHADER); g.shaderSource(sh, '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;\n#define gl_FragColor o\n' + wrap(c)); g.compileShader(sh); const ok = g.getShaderParameter(sh, g.COMPILE_STATUS), log = g.getShaderInfoLog(sh); g.deleteShader(sh); return ok ? '' : (log || 'error').split('\n')[0].replace(/^ERROR: \d+:/, 'line ').slice(0, 140); };
  return { scene: new THREE.Scene(), resize: (w, h) => u.res.value.set(w, h), toggle: v => { on = v; }, tick: (t, dt) => { if (on) u.t.value += dt; }, render: () => p.draw(ctx.R), run: c => { const e = check(c); if (e) return e; p.dispose(); p = pass(wrap(c), u); return ''; }, dispose: () => p.dispose() };
}

const S = (id, ar, en, dar, den, make, x) => ({ id, ar, en, dar, den, make, ...x });
export const WILD = [
  S('million', 'مليون نجمة', 'A million stars', 'مليون نقطة بتتحرك مع بعض، ومفيش ولا واحدة متخزنة.', 'A million moving points, and none of them is stored.', million),
  S('crowd', '10 آلاف شخص', '10,000 people', 'كل واحد بيمشي لوحده ويلف حوالين العمدان والناس.', 'Everyone walks alone and goes round the pillars and the others.', crowd, { off: ['500 بس', 'Only 500'], on: ['10 آلاف', '10,000'] }),
  S('portal', 'باب لعالم تاني', 'A door to another world', 'تشوف العالم التاني من الباب وتعدي منه من غير تحميل.', 'See the other world through the door and walk in with no loading.', portal),
  S('planet', 'كوكب صغير', 'A small planet', 'الجاذبية ناحية نص الكوكب، فتلف حواليه كله. اسحب عشان تلف.', 'Gravity pulls to the middle, so you can walk all the way round. Drag to turn.', planet, { on: ['جاذبية كوكب', 'Planet pull'], off: ['جاذبية عادية', 'Normal pull'] }),
  S('rewind', 'رجّع الزمن', 'Rewind time', 'سيب الكور تقع، وبعدين دوس الزرار والزمن يرجع.', 'Let the balls fall, then press the button and time runs back.', rewind, { on: ['ماشي', 'Playing'], off: ['بيرجع', 'Rewinding'] }),
  S('wall', 'حيطة بتتكسر', 'A wall that breaks', '154 طوبة، كل واحدة بتطير وتقع لوحدها.', '154 bricks, each flying and falling on its own.', wall),
  S('endless', 'عالم مالوش آخر', 'Endless world', 'إنت على بعد 5 آلاف كيلو من النص. اقفله وشوف كل حاجة بتتهز.', 'You are 5,000 km from the centre. Off: everything shakes.', endless),
  S('water', 'مراكب بتعوم', 'Floating boats', 'المراكب راكبة على نفس الموج اللي بتشوفه.', 'The boats ride the same waves you see.', water),
  S('live', 'اكتب كود وشوفه', 'Type code, see it', 'غيّر أي رقم ودوس شغّل، والصورة تتغير وهي شغالة.', 'Change any number and press Run. The picture changes while it plays.', live, { code: START, on: ['ماشي', 'Playing'], off: ['واقف', 'Paused'] })
];
