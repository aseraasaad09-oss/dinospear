// THE TEXT monsters V01 (9/12) — hand-built, animated monsters instead of the old blocky models.
// makeMonster(THREE, kind) → a Group that faces +z, with userData.anim(dt, speed).
// kinds: creature · ghost · robot · dragon. Every look is a little different (random spikes, colours, horns).
export function makeMonster(THREE, kind) {
  const R = Math.random, g = new THREE.Group(), parts = {};
  const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.05, flatShading: true }, o || {}));
  const glow = c => new THREE.MeshBasicMaterial({ color: c });
  const add = (geo, m, x, y, z, par) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; (par || g).add(o); return o; };
  const pivot = (x, y, z, par) => { const p = new THREE.Group(); p.position.set(x, y, z); (par || g).add(p); return p; };
  const shadow = r => { const s = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28, depthWrite: false })); s.name = 'shadow'; s.rotation.x = -Math.PI / 2; s.position.y = 0.03; g.add(s); };
  const eyes = (par, y, z, gap, r, col) => [-1, 1].map(sd => { const w = add(new THREE.SphereGeometry(r * 1.35, 10, 8), std(0x111111, { roughness: 0.3 }), sd * gap, y, z, par); add(new THREE.SphereGeometry(r, 10, 8), glow(col), 0, 0, r * 0.55, w); return w; });
  let t = R() * 6;

  if (kind === 'ghost') {
    const hue = [0xc4b5fd, 0x99f6e4, 0xe2e8f0][Math.floor(R() * 3)];
    const m = std(hue, { transparent: true, opacity: 0.78, emissive: hue, emissiveIntensity: 0.25, roughness: 0.2, flatShading: false });
    const pts = []; for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push(new THREE.Vector2(Math.sin(v * Math.PI * 0.62 + 0.25) * 0.75 * (1 - v * 0.15), 2.1 - v * 2.0)); }
    const body = add(new THREE.LatheGeometry(pts, 28), m, 0, 0, 0); body.geometry.computeVertexNormals();
    const base = body.geometry.attributes.position.array.slice(); parts.body = body;
    eyes(g, 1.6, 0.55, 0.22, 0.09, 0xff2d55); add(new THREE.SphereGeometry(0.13, 10, 8), glow(0x111111), 0, 1.25, 0.62).scale.set(1, 1.5, 0.5);
    const arms = [-1, 1].map(sd => { const p = pivot(sd * 0.62, 1.35, 0.1); add(new THREE.ConeGeometry(0.16, 0.8, 8), m, 0, -0.35, 0.1, p).rotation.x = Math.PI; return p; });
    shadow(0.7);
    g.userData.anim = (dt, sp) => {
      t += dt * (2 + sp * 2);
      const a = body.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = base[i * 3 + 1]; if (y < 0.7) { const k = (0.7 - y) / 0.7, ang = Math.atan2(base[i * 3 + 2], base[i * 3]); a.array[i * 3 + 1] = y + Math.sin(ang * 5 + t * 3) * 0.12 * k; } }
      a.needsUpdate = true; arms.forEach((p, i) => { p.rotation.x = -0.9 - Math.sin(t + i) * 0.35 * (0.5 + sp); p.rotation.z = (i ? -1 : 1) * 0.3; });
      body.rotation.z = Math.sin(t * 0.7) * 0.06;
    };
    return g;
  }

  if (kind === 'robot') {
    const metal = std([0x64748b, 0x94a3b8, 0x475569][Math.floor(R() * 3)], { metalness: 0.7, roughness: 0.35 }), dark = std(0x1f2937, { metalness: 0.6, roughness: 0.4 }), acc = std(0xf97316, { metalness: 0.3 });
    const hip = pivot(0, 1.05, 0);
    const torso = add(new THREE.BoxGeometry(0.95, 0.85, 0.6), metal, 0, 0.55, 0, hip); add(new THREE.BoxGeometry(0.5, 0.3, 0.05), glow(0x38bdf8), 0, 0.05, 0.31, torso);
    add(new THREE.BoxGeometry(1.05, 0.12, 0.66), acc, 0, -0.42, 0, torso);
    const head = add(new THREE.BoxGeometry(0.62, 0.48, 0.55), metal, 0, 0.72, 0, torso); add(new THREE.BoxGeometry(0.52, 0.14, 0.05), glow(0xff2d2d), 0, 0.03, 0.28, head);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.4), dark, 0.18, 0.42, 0, head); add(new THREE.SphereGeometry(0.06, 8, 6), glow(0xfacc15), 0.18, 0.64, 0, head);
    const limb = (x, y, par, len, w) => { const p = pivot(x, y, 0, par); add(new THREE.BoxGeometry(w, len, w), dark, 0, -len / 2, 0, p); const k = pivot(0, -len, 0, p); add(new THREE.BoxGeometry(w * 1.1, len, w * 1.1), metal, 0, -len / 2, 0, k); add(new THREE.SphereGeometry(w * 0.75, 8, 6), acc, 0, 0, 0, k); return [p, k]; };
    const arms = [-1, 1].map(sd => limb(sd * 0.62, 0.85, torso.parent === hip ? hip : g, 0.45, 0.2));
    arms.forEach(([p, k]) => { add(new THREE.BoxGeometry(0.28, 0.22, 0.28), dark, 0, -0.5, 0, k); });
    const legs = [-1, 1].map(sd => limb(sd * 0.24, 0.05, hip, 0.52, 0.24));
    legs.forEach(([p, k]) => add(new THREE.BoxGeometry(0.32, 0.12, 0.46), dark, 0, -0.56, 0.06, k));
    shadow(0.8);
    g.userData.anim = (dt, sp) => {
      t += dt * (3 + sp * 3); const a = Math.sin(t) * Math.min(1, sp) * 0.6;
      legs.forEach(([p, k], i) => { const s = i ? -a : a; p.rotation.x = s; k.rotation.x = Math.max(0, -s) * 1.1 + 0.05; });
      arms.forEach(([p, k], i) => { p.rotation.x = (i ? a : -a) * 0.8 - 0.2; k.rotation.x = -0.6; });
      hip.position.y = 1.05 + Math.abs(Math.sin(t)) * 0.05 * Math.min(1, sp); torso.rotation.y = Math.sin(t * 0.5) * 0.08;
    };
    return g;
  }

  if (kind === 'dragon') {
    const col = [0x15803d, 0xb91c1c, 0x7c3aed, 0x0f766e][Math.floor(R() * 4)], skin = std(col), belly = std(0xfde68a), horn = std(0xf5f5f4, { roughness: 0.3 });
    const body = add(new THREE.SphereGeometry(1, 16, 12), skin, 0, 1.6, 0); body.scale.set(1.0, 0.85, 1.55);
    add(new THREE.SphereGeometry(0.9, 14, 10), belly, 0, -0.18, 0.12, body).scale.set(0.85, 0.75, 0.9);
    const neck = pivot(0, 2.0, 1.2); const nk = add(new THREE.CylinderGeometry(0.32, 0.5, 1.3, 10), skin, 0, 0.5, 0.2, neck); nk.rotation.x = 0.55;
    const head = pivot(0, 1.1, 0.75, neck); add(new THREE.BoxGeometry(0.75, 0.6, 0.95), skin, 0, 0, 0, head); const jaw = pivot(0, -0.25, 0.1, head); add(new THREE.BoxGeometry(0.62, 0.18, 0.95), belly, 0, -0.05, 0.25, jaw);
    add(new THREE.BoxGeometry(0.66, 0.28, 0.5), skin, 0, 0.0, 0.6, head);
    eyes(head, 0.2, 0.4, 0.26, 0.08, 0xfacc15);
    [-1, 1].forEach(sd => { add(new THREE.ConeGeometry(0.1, 0.6, 6), horn, sd * 0.26, 0.45, -0.3, head).rotation.x = -0.9; });
    for (let i = 0; i < 6; i++) add(new THREE.ConeGeometry(0.12, 0.38, 5), horn, 0, 0.95 - i * 0.02, 0.9 - i * 0.38, body).scale.set(1, 1, 0.6);
    const wings = [-1, 1].map(sd => { const p = pivot(sd * 0.75, 2.2, 0.1); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.4, 0.9); sh.lineTo(2.1, -0.2); sh.lineTo(1.6, -0.05); sh.lineTo(1.3, -0.6); sh.lineTo(0.8, -0.2); sh.lineTo(0, -0.7); sh.lineTo(0, 0);
      const w = add(new THREE.ShapeGeometry(sh), std(col, { side: THREE.DoubleSide, transparent: true, opacity: 0.92 }), 0, 0, 0, p); w.rotation.x = -Math.PI / 2; if (sd < 0) w.scale.x = -1; return p; });
    const tail = []; let par = g, z = -1.4, y = 1.5; for (let i = 0; i < 5; i++) { const p = pivot(0, i ? 0 : y, i ? -0.55 : z, par); add(new THREE.ConeGeometry(0.38 - i * 0.06, 0.7, 8), skin, 0, 0, -0.3, p).rotation.x = -Math.PI / 2; tail.push(p); par = p; }
    add(new THREE.ConeGeometry(0.22, 0.4, 4), horn, 0, 0, -0.75, par).rotation.x = -Math.PI / 2;
    const legs = [[-0.65, 0.9], [0.65, 0.9], [-0.65, -0.8], [0.65, -0.8]].map(([x, zz]) => { const p = pivot(x, 1.2, zz); add(new THREE.CylinderGeometry(0.22, 0.16, 1.1, 8), skin, 0, -0.55, 0, p); add(new THREE.BoxGeometry(0.34, 0.14, 0.5), horn, 0, -1.1, 0.1, p); return p; });
    shadow(1.6);
    g.userData.anim = (dt, sp) => {
      t += dt * (2.5 + sp * 2.5); const a = Math.sin(t) * Math.min(1, sp) * 0.5;
      legs.forEach((p, i) => p.rotation.x = (i === 0 || i === 3) ? a : -a);
      wings.forEach((p, i) => p.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(t * 1.6) * 0.55));
      tail.forEach((p, i) => p.rotation.y = Math.sin(t - i * 0.6) * 0.25);
      neck.rotation.x = Math.sin(t * 0.5) * 0.08; jaw.rotation.x = Math.max(0, Math.sin(t * 0.8)) * 0.35; body.position.y = 1.6 + Math.sin(t * 2) * 0.04;
    };
    return g;
  }

  // creature: a hunched beast on four legs, horns, spikes and a glowing mouth
  const col = [0x4d7c0f, 0x7c2d12, 0x581c87, 0x1e3a8a, 0x3f3f46][Math.floor(R() * 5)], skin = std(col), spike = std(0xe7e5e4, { roughness: 0.35 }), dark = std(0x18181b);
  const body = pivot(0, 0.95, 0);
  const torso = add(new THREE.IcosahedronGeometry(0.7, 1), skin, 0, 0, 0, body); torso.scale.set(0.95, 0.8, 1.25);
  const hump = add(new THREE.IcosahedronGeometry(0.55, 1), skin, 0, 0.32, 0.25, body); hump.scale.set(1.05, 0.9, 1);
  const head = pivot(0, 0.25, 0.85, body); add(new THREE.IcosahedronGeometry(0.42, 1), skin, 0, 0, 0.05, head).scale.set(1.1, 0.9, 1.05);
  const jaw = pivot(0, -0.14, 0.12, head); add(new THREE.BoxGeometry(0.5, 0.14, 0.42), dark, 0, -0.04, 0.18, jaw);
  add(new THREE.BoxGeometry(0.44, 0.06, 0.3), glow(0xf97316), 0, 0.03, 0.2, jaw);
  for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(0.035, 0.12, 4), spike, -0.15 + i * 0.1, -0.03, 0.38, head).rotation.x = Math.PI;
  eyes(head, 0.1, 0.36, 0.17, 0.065, R() < 0.5 ? 0xff2d2d : 0xa3e635);
  const hornLen = 0.35 + R() * 0.3; [-1, 1].forEach(sd => { const h = add(new THREE.ConeGeometry(0.08, hornLen, 6), spike, sd * 0.25, 0.32, -0.05, head); h.rotation.set(-0.5, 0, -sd * 0.5); });
  const nSp = 4 + Math.floor(R() * 3); for (let i = 0; i < nSp; i++) add(new THREE.ConeGeometry(0.09, 0.32, 5), spike, 0, 0.72 - i * 0.05, 0.45 - i * 0.26, body).rotation.x = -0.35;
  const leg = (x, z, len) => { const p = pivot(x, -0.2, z, body); add(new THREE.CylinderGeometry(0.15, 0.12, len, 7), skin, 0, -len / 2, 0, p); const k = pivot(0, -len, 0, p); add(new THREE.CylinderGeometry(0.11, 0.09, len, 7), skin, 0, -len / 2, 0, k); for (let c = -1; c <= 1; c++) add(new THREE.ConeGeometry(0.04, 0.14, 4), spike, c * 0.07, -len, 0.1, k).rotation.x = Math.PI / 2; return [p, k]; };
  const legs = [leg(-0.42, 0.5, 0.42), leg(0.42, 0.5, 0.42), leg(-0.4, -0.5, 0.4), leg(0.4, -0.5, 0.4)];
  const tail = pivot(0, 0.05, -0.85, body); add(new THREE.ConeGeometry(0.16, 0.9, 7), skin, 0, 0, -0.42, tail).rotation.x = -Math.PI / 2;
  shadow(0.85);
  g.userData.anim = (dt, sp) => {
    t += dt * (3 + sp * 3.5); const a = Math.sin(t) * Math.min(1, sp) * 0.55;
    legs.forEach(([p, k], i) => { const s = (i === 0 || i === 3) ? a : -a; p.rotation.x = s; k.rotation.x = Math.max(0, s) * 0.9; });
    body.position.y = 0.95 + Math.abs(Math.sin(t)) * 0.06 * Math.min(1, sp) + Math.sin(t * 0.4) * 0.02;
    head.rotation.x = Math.sin(t * 0.5) * 0.1; jaw.rotation.x = 0.15 + Math.max(0, Math.sin(t * 0.9)) * 0.35; tail.rotation.y = Math.sin(t * 1.3) * 0.4;
  };
  return g;
}
