// PLANET engine V01: draws an Earth-sized ball so that a phone can walk on it. All positions on the planet are kept in double numbers;
// the picture is always drawn around a "frame" (a point on the planet near the player), which jumps along by whole 1024 m steps.
//   ground = 10 square rings of ever bigger squares around the player, one ring is made again per frame when the player has moved
import * as THREE from 'three';
import * as G from './gen.js';
const R = G.R, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---------- frames: x = east, y = up, z = south ----------
export class Frame {
  constructor(u, e) { this.u = norm(u); const k = dot(e, this.u); this.e = norm([e[0] - this.u[0] * k, e[1] - this.u[1] * k, e[2] - this.u[2] * k]); this.s = cross(this.e, this.u); }
  static north(u) { return new Frame(u, Math.abs(u[1]) > .99999 ? [1, 0, 0] : [u[2], 0, -u[0]]); }                    // e points to the real east
  dir(x, z) { const { u, e, s } = this; return norm([u[0] * R + e[0] * x + s[0] * z, u[1] * R + e[1] * x + s[1] * z, u[2] * R + e[2] * x + s[2] * z]); }
  toWorld(x, y, z) { const { u, e, s } = this, r = R + y; return [u[0] * r + e[0] * x + s[0] * z, u[1] * r + e[1] * x + s[1] * z, u[2] * r + e[2] * x + s[2] * z]; }
  toLocal(w) { const { u, e, s } = this, d = [w[0] - u[0] * R, w[1] - u[1] * R, w[2] - u[2] * R]; return [dot(d, e), dot(d, u), dot(d, s)]; }
  onGround(d, h) { return this.toLocal([d[0] * (R + h), d[1] * (R + h), d[2] * (R + h)]); }
  moved(x, z) { return new Frame(this.dir(x, z), this.e); }
}
export const E = { cur: null, q: 1, scene: null, cam: null, r: null, alt: 0, fogK: 1 };
const placed = new Set(), onMove = [];
export function matrixOf(f, m) {                      // how something built in frame f stands in the frame of now
  const c = E.cur, d = [(f.u[0] - c.u[0]) * R, (f.u[1] - c.u[1]) * R, (f.u[2] - c.u[2]) * R];
  return m.set(dot(f.e, c.e), dot(f.u, c.e), dot(f.s, c.e), dot(d, c.e), dot(f.e, c.u), dot(f.u, c.u), dot(f.s, c.u), dot(d, c.u), dot(f.e, c.s), dot(f.u, c.s), dot(f.s, c.s), dot(d, c.s), 0, 0, 0, 1);
}
export function place(obj, frame) { obj.userData.frame = frame; obj.matrixAutoUpdate = false; matrixOf(frame, obj.matrix); obj.matrixWorldNeedsUpdate = true; placed.add(obj); if (!obj.parent) E.scene.add(obj); return obj; }
export function unplace(obj) { placed.delete(obj); obj.removeFromParent(); }
export const onReanchor = f => onMove.push(f);
const tmpM = new THREE.Matrix4();
export function setFrame(f) {
  const old = E.cur; E.cur = f; for (const o of placed) { matrixOf(o.userData.frame, o.matrix); o.matrixWorldNeedsUpdate = true; }
  if (old) { const M = matrixOf(old, tmpM).clone(); onMove.forEach(g => g(M)); }
}
export const groundY = (x, z) => { const h = G.height(E.cur.dir(x, z)); return (R + h) * R / Math.sqrt(R * R + x * x + z * z) - R; };
export const seaY = (x, z) => -(x * x + z * z) / (2 * R);

// ---------- the ground ----------
const LV = 10, C0 = 2; let N = 64; const levels = [];
const NOISE = `
float pH(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float pN(vec2 p,float w){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(pH(mod(i,w)),pH(mod(i+vec2(1,0),w)),f.x),mix(pH(mod(i+vec2(0,1),w)),pH(mod(i+vec2(1,1),w)),f.x),f.y); }`;
function groundMat(L) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, metalness: 0 });
  m.onBeforeCompile = s => {
    s.uniforms.hole = L.hole;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 hole;' + NOISE)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(max(abs(vWp.x-hole.x),abs(vWp.z-hole.y))<hole.z) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float vd=length(vViewPosition); vec2 gp=mod(vWp.xz,1024.);
        float dn=pN(gp*8.,8192.)*.5+pN(gp*2.,2048.)*.5, df=1.-smoothstep(15.,90.,vd), dm=pN(gp*.25,256.);
        diffuseColor.rgb*=1.+(dn-.5)*.42*df+(dm-.5)*.16*(1.-smoothstep(200.,900.,vd));`);
  }; return m;
}
function makeLevels() {
  N = E.q === 2 ? 40 : E.q === 1 ? 52 : 64; const n1 = N + 1, idx = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n1 + i; idx.push(a, a + n1, a + 1, a + 1, a + n1, a + n1 + 1); }
  const index = new THREE.BufferAttribute(new Uint16Array(idx), 1);
  for (let l = 0; l < LV; l++) {
    const g = new THREE.BufferGeometry(), at = () => new THREE.BufferAttribute(new Float32Array(n1 * n1 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', at()); g.setAttribute('normal', at()); g.setAttribute('color', at()); g.setIndex(index);
    const L = { l, c: C0 * 2 ** l, hole: { value: new THREE.Vector3(0, 0, -1) }, x: 1e9, z: 1e9, made: false }; L.half = N / 2 * L.c; L.mesh = new THREE.Mesh(g, groundMat(L)); L.mesh.frustumCulled = false; L.mesh.receiveShadow = l < 3; L.mesh.visible = false; L.mesh.renderOrder = l; levels.push(L);
  }
}
const HB = new Float32Array(67 * 67), PX = new Float64Array(67 * 67 * 3);
function build(L, cx, cz) {
  const n1 = N + 1, w = N + 3, c = L.c, f = E.cur, fine = L.l < 6, pos = L.mesh.geometry.attributes.position.array, nor = L.mesh.geometry.attributes.normal.array, col = L.mesh.geometry.attributes.color.array;
  // everything of this ring is kept in the frame of now
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const d = f.dir(cx + (i - 1 - N / 2) * c, cz + (j - 1 - N / 2) * c), o = G.at(d, fine), k = (j * w + i) * 3, p = f.onGround(d, o.h); PX[k] = p[0]; PX[k + 1] = p[1]; PX[k + 2] = p[2]; HB[j * w + i] = o.h;
    if (i > 0 && j > 0 && i < w - 1 && j < w - 1) { const q = ((j - 1) * n1 + i - 1) * 3; pos[q] = p[0]; pos[q + 1] = p[1] - L.l * .03 * Math.min(4, c / 8); pos[q + 2] = p[2]; L.tmp = o; const r = G.colour(d, o, slopeGuess(o)); col[q] = r[0]; col[q + 1] = r[1]; col[q + 2] = r[2]; }
  }
  for (let j = 1; j < w - 1; j++) for (let i = 1; i < w - 1; i++) {
    const a = j * w + i, gx = (HB[a - 1] - HB[a + 1]) / (2 * c), gz = (HB[a - w] - HB[a + w]) / (2 * c), l = Math.sqrt(gx * gx + gz * gz + 1), q = ((j - 1) * n1 + i - 1) * 3; nor[q] = gx / l; nor[q + 1] = 1 / l; nor[q + 2] = gz / l;
    const st = 1 - 1 / l; if (st > .12 && HB[a] > 1) { const t = Math.min(1, (st - .12) / .22) * .75; col[q] += (.36 - col[q]) * t; col[q + 1] += (.33 - col[q + 1]) * t; col[q + 2] += (.30 - col[q + 2]) * t; }      // steep = bare rock
  }
  const at = L.mesh.geometry.attributes; at.position.needsUpdate = at.normal.needsUpdate = at.color.needsUpdate = true; L.x = cx; L.z = cz; L.made = true; place(L.mesh, f); L.mesh.visible = true;
}
const slopeGuess = () => 0;
function holes(first) {
  for (let l = 0; l < LV; l++) { const L = levels[l], b = l > first && levels[l - 1].made && levels[l - 1].mesh.visible ? levels[l - 1] : null; if (b) L.hole.value.set(b.x, b.z, b.half - L.c * .75); else L.hole.value.z = -1; }
}
export function updateGround(p, all) {
  let first = 0; while (first < LV - 3 && levels[first].half < E.alt * .8) first++;
  let best = null, bw = 1; const step = L => L.c * 8;
  for (let l = LV - 1; l >= 0; l--) {
    const L = levels[l]; if (l < first) { L.mesh.visible = false; continue; } const s = L.c * 2, cx = Math.round(p.x / s) * s, cz = Math.round(p.z / s) * s, off = Math.max(Math.abs(p.x - L.x), Math.abs(p.z - L.z)) / step(L);
    if (all) { build(L, cx, cz); continue; } const w = L.mesh.visible ? off : 50 + l; if (w > bw) { bw = w; best = [L, cx, cz]; }
  }
  if (best) build(...best); holes(first);
}
export function repad() { levels.forEach(L => { L.x = 1e9; }); }

// ---------- the sea ----------
let sea = null; const seaU = { t: { value: 0 }, sky: { value: new THREE.Color() }, off: { value: new THREE.Vector2() } };
function makeSea() {
  const rings = [0]; for (let r = 6; r < 380000; r *= 1.22) rings.push(r); const S = 72, v = [], ix = []; rings.forEach(r => { for (let i = 0; i <= S; i++) { const a = i / S * Math.PI * 2; v.push(Math.cos(a) * r, Math.sqrt(Math.max(0, R * R - r * r)) - R, Math.sin(a) * r); } });
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < S; i++) { const a = k * (S + 1) + i, b = a + S + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x0b4f74, roughness: .16, metalness: 0, transparent: true, opacity: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { wT: seaU.t, wS: seaU.sky, wO: seaU.off });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float wT; uniform vec3 wS;' + NOISE + `
      float wH(vec2 p){ return pN(p*.125+vec2(wT*.11,wT*.05),128.)*1.3+pN(p*.5-vec2(wT*.3,wT*.17),512.)*.5+pN(p*1.+vec2(wT*.5,-wT*.4),1024.)*.22; }`)
      .replace('#include <normal_fragment_maps>', `vec2 sp=mod(vWp.xz,1024.); float sd=length(vViewPosition), k=1./(1.+sd*.012); float e=.25; float h0=wH(sp);
        vec3 wn=normalize(vec3((h0-wH(sp+vec2(e,0)))*k*.9,e*2.2,(h0-wH(sp+vec2(0,e)))*k*.9)); normal=normalize(mat3(viewMatrix)*wn);`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.); outgoingLight=mix(outgoingLight,wS,clamp(fr*.85,0.,.85)); outgoingLight+=smoothstep(1.25,1.6,h0)*.10*k; diffuseColor.a=mix(.74,.985,max(fr,smoothstep(300.,3000.,sd)));
        #include <opaque_fragment>`);
  };
  sea = new THREE.Mesh(g, m); sea.frustumCulled = false; sea.renderOrder = 50; E.scene.add(sea);
}

// ---------- sky, sun, moon and weather ----------
let sky, sun, hemi, stars, rain; const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(0, 1, 0) }, sc: { value: new THREE.Color() }, cl: { value: .5 }, t: { value: 0 }, up: { value: 0 } };
function makeSky() {
  sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 top,hor,sd,sc; uniform float cl,t,up;` + NOISE + `
      void main(){ vec3 d=normalize(v); float y=d.y+up; vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.52)); float a=max(0.,dot(d,sd)); c+=sc*(pow(a,900.)*9.+pow(a,60.)*.35+pow(a,6.)*.12);
      if(y>.02){ vec2 p=d.xz/(y+.12)*1.6+t*.004; float n=pN(p*2.+40.,999.)*.55+pN(p*5.+9.,999.)*.3+pN(p*11.,999.)*.15; float k=smoothstep(1.-cl*.72,1.-cl*.3,n)*smoothstep(.02,.2,y); c=mix(c,hor*.55+sc*.35+vec3(.12)*length(sc),k*.8); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -100; E.scene.add(sky);
  hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 1); E.scene.add(hemi); sun = new THREE.DirectionalLight(0xffffff, 3); E.scene.add(sun, sun.target);
  if (E.q < 2) { sun.castShadow = true; const z = E.q ? 1024 : 2048; sun.shadow.mapSize.set(z, z); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; }
  const sp = []; for (let i = 0; i < 900; i++) { const v = new THREE.Vector3().randomDirection(); sp.push(v.x * 9e4, v.y * 9e4, v.z * 9e4); } stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); stars.frustumCulled = false; stars.renderOrder = -90; E.scene.add(stars);
  const rp = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { rp[i * 3] = Math.random() * 40 - 20; rp[i * 3 + 1] = Math.random() * 24; rp[i * 3 + 2] = Math.random() * 40 - 20; } rain = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rp, 3)), new THREE.PointsMaterial({ color: 0xcfe3f5, size: .07, transparent: true, opacity: .7, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; E.scene.add(rain);
}
const lerp3 = (a, b, t, o) => o.setRGB(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), S3 = new THREE.Vector3();
export function sunHeight(mode) {                    // the real sun: the date, the hour and the place decide where it stands
  const now = new Date(), day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5, h = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600, dec = -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10)), w = G.toDir(dec, (12 - h) * 15), c = E.cur, v = [dot(w, c.e), dot(w, c.u), dot(w, c.s)];
  if (mode === 'day') { S3.set(.45, .72, .4).normalize(); } else if (mode === 'night') S3.set(.3, -.5, .3).normalize(); else S3.set(v[0], v[1], v[2]); return S3;
}
export function updateSky(p, dt, mode, weather) {
  const s = sunHeight(mode), y = s.y, d = clamp((y + .08) / .3), dusk = clamp(1 - Math.abs(y - .03) / .22), grey = weather === 'clear' ? 0 : weather === 'fog' ? .75 : .55;
  lerp3([.012, .02, .055], [.11, .29, .68], d, skyU.top.value); lerp3([.03, .05, .10], [.55, .73, .92], d, skyU.hor.value); if (dusk > 0) skyU.hor.value.lerp(new THREE.Color(.95, .45, .2), dusk * .55);
  const gr = new THREE.Color(.5, .54, .58).multiplyScalar(.15 + d * .85); skyU.top.value.lerp(gr, grey * .8); skyU.hor.value.lerp(gr, grey); const hi = clamp(E.alt / 30000); skyU.top.value.multiplyScalar(1 - hi * .7);
  const moon = y < -.06; skyU.sd.value.copy(s); if (moon) skyU.sd.value.set(-s.x, Math.max(.35, -s.y), -s.z).normalize(); skyU.sc.value.setRGB(1, .86 - dusk * .25, .66 - dusk * .4).multiplyScalar(moon ? .16 : 1 - grey * .9); skyU.cl.value = weather === 'clear' ? .52 : 1.1; skyU.t.value += dt; skyU.up.value = Math.sqrt(2 * Math.max(0, E.alt) / R);
  E.sun = skyU.sd.value; sun.position.copy(p).addScaledVector(skyU.sd.value, 120); sun.target.position.copy(p); sun.color.setRGB(1, .93 - dusk * .25, .82 - dusk * .4); sun.intensity = moon ? .55 : 3.1 * clamp(y * 5 + .25) * (1 - grey * .75); hemi.intensity = .5 + d * 1.0; hemi.color.setRGB(.75 + d * .1, .82 + d * .1, 1); stars.material.opacity = clamp(1 - d * 1.6) * (1 - grey); stars.visible = stars.material.opacity > .02; stars.position.copy(E.cam.position);
  const F = E.scene.fog; F.color.copy(skyU.hor.value); const sight = weather === 'fog' ? 160 : weather === 'clear' ? 15000 + E.alt * 9 : 3500 + E.alt * 3; F.density = 1.25 / sight; seaU.sky.value.copy(skyU.hor.value).lerp(skyU.top.value, .35); E.day = d;
  rain.visible = weather === 'rain' || weather === 'snow'; if (rain.visible) { const a = rain.geometry.attributes.position, v = weather === 'snow' ? 2.2 : 17; rain.material.size = weather === 'snow' ? .11 : .05; for (let i = 0; i < a.count; i++) { let q = a.getY(i) - v * dt; if (q < 0) q += 24; a.setY(i, q); } a.needsUpdate = true; rain.position.copy(E.cam.position); rain.position.y -= 10; }
  sea.position.set(p.x, seaY(p.x, p.z), p.z); seaU.t.value += dt;
}

// ---------- plants ----------
const PL = {}, plants = new THREE.Group(); let cells = [], px = 1e9, pz = 1e9, plantFrame = null; export const trunks = [];
function part(g, c, f) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) { const s = f ? f(g.attributes.position.getY(i)) : 1; a[i * 3] = k.r * s; a[i * 3 + 1] = k.g * s; a[i * 3 + 2] = k.b * s; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }
export function merge(l) { const n = l.reduce((s, g) => s + g.attributes.position.count, 0), o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let i = 0; l.forEach(g => { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; }); o.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return o; }
const mv = (g, x, y, z, rx = 0, rz = 0, ry = 0) => { g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); return g; };
const lump = (r, d, s) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (G.hash(Math.round(p.getX(i) * 50), Math.round(p.getY(i) * 50), Math.round(p.getZ(i) * 50), s) - .5) * .3; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
function makePlants() {
  const palm = []; for (let i = 0; i < 6; i++) palm.push(mv(part(new THREE.CylinderGeometry(.13 - i * .008, .15 - i * .008, 1.05, 7), i % 2 ? 0x8a6b45 : 0x7c5e3b), Math.pow(i / 5, 2) * .9, .5 + i, 0, 0, -.06 * i));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; for (let k = 0; k < 3; k++) { const r = .55 + k * 1.0, y = [.28, .22, -.42][k], g = new THREE.ConeGeometry([.3, .34, .22][k], 1.15, 4, 1); g.scale(1, 1, .18); palm.push(part(mv(g, 0, 0, 0, 0, -Math.PI / 2 - [-.25, .25, .75][k]).rotateX(0).translate(r, y, 0).rotateY(a).translate(.95, 6.05, 0), k ? 0x4c8a30 : 0x3c7426)); } } for (let i = 0; i < 3; i++) palm.push(part(new THREE.IcosahedronGeometry(.15, 0).translate(.95 + Math.cos(i * 2.1) * .2, 5.85, Math.sin(i * 2.1) * .2), 0x5b3a1c));
  const shade = b => y => .72 + clamp((y - b) / 3) * .4;
  const tree = [mv(part(new THREE.CylinderGeometry(.16, .3, 3.2, 7), 0x5e4630), 0, 1.6, 0), part(lump(1.7, 1, 1).translate(0, 4.2, 0), 0x3f7a2c, shade(3)), part(lump(1.25, 1, 2).translate(1.1, 3.5, .3), 0x376f28, shade(2.5)), part(lump(1.2, 1, 3).translate(-.9, 3.7, -.7), 0x4a8733, shade(2.5)), part(lump(1.05, 1, 4).translate(.1, 5.4, .4), 0x55933a, shade(3.5))];
  const pine = [mv(part(new THREE.CylinderGeometry(.12, .24, 2, 7), 0x54402c), 0, 1, 0)]; for (let i = 0; i < 5; i++) pine.push(mv(part(new THREE.ConeGeometry(1.75 - i * .31, 1.9, 9), [0x24502f, 0x2a5a35, 0x30643b][i % 3], y => .8 + (y + .9) * .18), 0, 2.1 + i * 1.12, 0, 0, 0, i));
  const cact = [mv(part(new THREE.CapsuleGeometry(.24, 2.4, 3, 9), 0x4f7f3c), 0, 1.4, 0), mv(part(new THREE.CapsuleGeometry(.14, .5, 3, 8), 0x568842), .42, 1.3, 0, 0, Math.PI / 2), mv(part(new THREE.CapsuleGeometry(.14, .7, 3, 8), 0x568842), .72, 1.7, 0), mv(part(new THREE.CapsuleGeometry(.13, .4, 3, 8), 0x568842), -.38, 1.75, 0, 0, Math.PI / 2), mv(part(new THREE.CapsuleGeometry(.13, .5, 3, 8), 0x568842), -.62, 2.05, 0)];
  const rock = [part(lump(.9, 1, 7).scale(1.2, .75, 1).translate(0, .3, 0), 0x77706a), part(lump(.45, 1, 8).translate(1, .15, .4), 0x6b655f)], bush = [part(lump(.55, 1, 9).scale(1.2, .8, 1).translate(0, .35, 0), 0x4b7d33, shade(0)), part(lump(.4, 1, 10).translate(.5, .3, .2), 0x5a8f3c, shade(0))];
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: false, side: THREE.DoubleSide });
  for (const [k, g, r] of [['palm', palm, .2], ['tree', tree, .28], ['pine', pine, .24], ['cactus', cact, .26], ['rock', rock, .95], ['bush', bush, 0]]) { const m = new THREE.InstancedMesh(merge(g), mat, E.q === 2 ? 700 : 2200); m.count = 0; m.frustumCulled = false; m.castShadow = k !== 'bush'; PL[k] = { m, r }; plants.add(m); }
}
export function updatePlants(p, force) {
  const seeR = [520, 380, 230][E.q]; if (E.alt > 900) { plants.visible = false; return; } plants.visible = true; if (!force && Math.hypot(p.x - px, p.z - pz) < 34) return; px = p.x; pz = p.z;
  const list = G.plantsNear(E.cur.dir(p.x, p.z), seeR), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), V = new THREE.Vector3(); for (const k in PL) PL[k].m.count = 0; trunks.length = 0; plantFrame = E.cur;
  for (const t of list) { const P = PL[t.k]; if (P.m.count >= P.m.instanceMatrix.count) continue; const l = E.cur.onGround(t.d, t.h); M.compose(V.set(l[0], l[1] - .12, l[2]), Q.setFromAxisAngle(U, t.a * 6.283), S.setScalar(t.s)); P.m.setMatrixAt(P.m.count++, M); if (P.r) trunks.push([l[0], l[1], l[2], P.r * t.s, t.k === 'rock' ? .85 * t.s : 5 * t.s]); }
  for (const k in PL) PL[k].m.instanceMatrix.needsUpdate = true; place(plants, plantFrame);
}

export function init(canvas, q) {
  E.q = q; E.r = new THREE.WebGLRenderer({ canvas, antialias: q < 2, logarithmicDepthBuffer: true, powerPreference: 'high-performance' }); E.r.setPixelRatio(Math.min(devicePixelRatio, [2, 1.5, 1.1][q])); E.r.toneMapping = THREE.ACESFilmicToneMapping; E.r.toneMappingExposure = 1.0; E.r.shadowMap.enabled = q < 2; E.r.shadowMap.type = THREE.PCFSoftShadowMap;
  E.scene = new THREE.Scene(); E.scene.fog = new THREE.FogExp2(0xffffff, .0001); E.cam = new THREE.PerspectiveCamera(72, 1, .04, 600000); E.cam.rotation.order = 'YXZ'; E.scene.add(E.cam); makeLevels(); makeSea(); makeSky(); makePlants();
  const size = () => { E.r.setSize(innerWidth, innerHeight, false); E.cam.aspect = innerWidth / innerHeight; E.cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  onReanchor(M => { const v = new THREE.Vector3(); levels.forEach(L => { if (L.made && L.x < 1e8) { v.set(L.x, 0, L.z).applyMatrix4(M); L.x = v.x; L.z = v.z; } }); v.set(px, 0, pz).applyMatrix4(M); px = v.x; pz = v.z; trunks.forEach(t => { v.set(t[0], t[1], t[2]).applyMatrix4(M); t[0] = v.x; t[1] = v.y; t[2] = v.z; }); });
}
