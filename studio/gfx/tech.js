// The techniques. Each station: make(ctx) → { scene, tick(t, dt, on), toggle(on), render(on, t, dt), resize(w, h), dispose() }.
import * as THREE from 'three';
import { Reflector } from './Reflector.js';
import { F, HASH, OUT, rng, lerp, pass, target, Screen, Bloom, stage, mat, mesh, bricks, voxelCage, catmullClark, quadGeometry, car, fanous } from './kit.js';

const V3 = THREE.Vector3, col = new THREE.Color(), M = new THREE.Matrix4(), UP = new V3(0, 1, 0);
const show = (s, a, b) => { a.forEach(o => { o.visible = true; }); return on => { a.forEach(o => { o.visible = on; }); b.forEach(o => { o.visible = !on; }); }; };

// ---------------------------------------------------------------- 1. instancing
function instancing(ctx) {
  const s = stage({ bg: 0x0d1330, ground: null, sun: 3.2, sky: 1.4 }), r = rng(3), N = 100000, L = 3000, g = new THREE.BoxGeometry(0.8, 1, 0.8), m = mat(0xffffff, 0.45, 0.1);
  s.sun.castShadow = false; s.fog = new THREE.Fog(0x0d1330, 60, 170); ctx.cam.far = 260;
  const place = i => { const k = Math.sqrt(i + 0.5) * 0.42, a = i * 2.399963; const x = Math.cos(a) * k, z = Math.sin(a) * k, h = 0.4 + Math.pow(Math.sin(k * 0.16) * 0.5 + 0.5, 3) * 9 * (0.4 + r() * 0.8); M.makeScale(1, h, 1).setPosition(x, h / 2, z); col.setHSL(0.72 - Math.min(h / 11, 1) * 0.62, 0.75, 0.55); };
  const im = new THREE.InstancedMesh(g, m, N); for (let i = 0; i < N; i++) { place(i); im.setMatrixAt(i, M); im.setColorAt(i, col); } s.add(im);
  const slow = new THREE.Group(); for (let i = 0; i < L; i++) { place(i); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })); o.matrixAutoUpdate = false; o.matrix.copy(M); slow.add(o); } slow.visible = false; s.add(slow);
  Object.assign(ctx.orbit, { dist: 58, pitch: 0.5 }); return { scene: s, toggle: show(s, [im], [slow]) };
}

// ---------------------------------------------------------------- 2. procedural instancing: no positions are stored anywhere
function procedural(ctx) {
  const s = stage({ bg: 0xf3c98b, ground: 0x2c3d16, size: 70, fog: 60 }), N = ctx.phone ? 90000 : 220000, side = 34;
  const g = new THREE.InstancedBufferGeometry(), p = [], ix = [];
  for (let i = 0; i <= 4; i++) { p.push(-1, i / 4, 0, 1, i / 4, 0); if (i < 4) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.instanceCount = N;
  const u = { t: F(0), side: F(side), sun: F(s.sun.position.clone().normalize()), fogC: F(new THREE.Color(0xf3c98b)) };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `uniform float t; uniform float side; varying float y; varying float tone; varying vec3 wp; varying float gust; ${HASH}
    void main(){ uint i=uint(gl_InstanceID)*4U; float a=hash(i),b=hash(i+1U),c=hash(i+2U),d=hash(i+3U);
      vec2 o=(vec2(a,b)-.5)*side*2.; float an=c*6.283, h=.35+d*.75; y=position.y; tone=c;
      gust=sin(o.x*.35+t*1.7)*sin(o.y*.28+t*1.1)*.5+.5; float bend=(.12+gust*.5+d*.12)*h*y*y;
      vec2 f=vec2(cos(an),sin(an)); wp=vec3(o.x+f.x*position.x*.028*(1.-y*.92)+bend*.8, y*h*(1.-bend*.25), o.y+f.y*position.x*.028*(1.-y*.92)+bend*.35);
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`,
    fragmentShader: `uniform vec3 fogC; uniform vec3 sun; varying float y; varying float tone; varying vec3 wp; varying float gust;
    void main(){ vec3 c=mix(vec3(.025,.06,.012),mix(vec3(.17,.34,.05),vec3(.42,.42,.08),tone*.6),y); float back=pow(max(dot(normalize(wp-cameraPosition),sun),0.),3.);
      c+=vec3(.5,.45,.1)*y*(back*.7+gust*.12); c*=.55+y*1.1; float d=length(wp-cameraPosition); c=mix(c,fogC,smoothstep(20.,60.,d)); gl_FragColor=vec4(c,1.); ${OUT} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; s.add(o);
  mesh(new THREE.IcosahedronGeometry(1.1, 1), mat(0x7d756a, 0.95), 0, 0.5, 0, s); Object.assign(ctx.orbit, { dist: 9, pitch: 0.16 }); ctx.orbit.target.set(0, 0.9, 0);
  return { scene: s, tick: t => { u.t.value = t; }, toggle: on => { g.instanceCount = on ? N : 2500; } };
}

// ---------------------------------------------------------------- 3. PBR materials with generated textures
function pbr(ctx) {
  const s = stage({ bg: 0x26304a, ground: 0x343c50, sun: 3.4, sky: 0.4 }); s.environment = ctx.env; s.environmentIntensity = 0.6;
  const b = bricks(), full = new THREE.MeshStandardMaterial({ ...b, normalScale: new THREE.Vector2(1.6, 1.6) }), plain = new THREE.MeshLambertMaterial({ color: 0xa5563f });
  const wall = mesh(new THREE.BoxGeometry(7, 4, 0.5), full, 0, 2, -1.6, s), ball = mesh(new THREE.SphereGeometry(1.1, 64, 48), full, -1.6, 1.1, 1, s);
  const uv = ball.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2);
  const gold = mat(0xffc65a, 0.22, 1), flat = new THREE.MeshLambertMaterial({ color: 0xd9a441 }), knot = mesh(new THREE.TorusKnotGeometry(0.62, 0.22, 160, 24), gold, 1.6, 1.15, 1, s);
  const lamp = new THREE.PointLight(0xffd9a0, 30, 14); s.add(lamp); ctx.orbit.target.set(0, 1.6, 0); Object.assign(ctx.orbit, { dist: 8.5, yaw: 0.35, pitch: 0.16, auto: 0 });
  return { scene: s, tick: t => { lamp.position.set(Math.sin(t * 0.8) * 4, 2.6 + Math.sin(t * 0.5), 1.9); knot.rotation.y = t * 0.4; },
    toggle: on => { wall.material = ball.material = on ? full : plain; knot.material = on ? gold : flat; }, dispose: () => { full.dispose(); plain.dispose(); gold.dispose(); flat.dispose(); Object.values(b).forEach(x => x.dispose()); } };
}

// ---------------------------------------------------------------- 4. ray tracing in the pixel shader: shadows, mirrors and glass follow real rays
function raytrace(ctx) {
  const u = { cp: F(new V3()), inv: F(new THREE.Matrix4()), t: F(0), rays: F(1) };
  const p = pass(`uniform vec3 cp; uniform mat4 inv; uniform float t; uniform float rays;
  vec4 S(int i){ float a=t*.5; if(i==0) return vec4(0.,1.2,0.,1.2); if(i==1) return vec4(cos(a)*2.7,.7,sin(a)*2.7,.7); if(i==2) return vec4(cos(a+2.1)*2.7,.7,sin(a+2.1)*2.7,.7); if(i==3) return vec4(cos(a+4.2)*2.7,.7,sin(a+4.2)*2.7,.7); return vec4(cos(-a*1.6)*4.4,.4,sin(-a*1.6)*4.4,.4); }
  float hit(vec3 o,vec3 d,out vec3 n,out int id){ float b=1e5; id=-1; n=vec3(0.,1.,0.);
    if(d.y<0.){ b=-o.y/d.y; id=9; } for(int i=0;i<5;i++){ vec4 s=S(i); vec3 q=o-s.xyz; float h=dot(q,d),c=dot(q,q)-s.w*s.w,k=h*h-c; if(k>0.){ k=sqrt(k); float x=-h-k; if(x<1e-3) x=-h+k; if(x>1e-3&&x<b){ b=x; id=i; n=(o+d*x-s.xyz)/s.w; } } } return b; }
  vec3 L=normalize(vec3(.6,.8,.35));
  vec3 sky(vec3 d){ float y=max(d.y,0.); return mix(vec3(.95,.72,.5),vec3(.16,.3,.62),pow(y,.45))+vec3(9.,7.,5.)*pow(max(dot(d,L),0.),900.); }
  float shade(vec3 o){ vec3 n; int id; float s=0.; for(int i=0;i<6;i++){ float a=float(i)*2.4+fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.28; vec3 j=vec3(cos(a),0.,sin(a))*sqrt(float(i)/6.)*.07; float h=hit(o,normalize(L+j),n,id); s+=h<1e4&&id>=0?0.:1.; } return s/6.; }
  void main(){ vec4 q=inv*vec4(vUv*2.-1.,1.,1.); vec3 o=cp,d=normalize(q.xyz/q.w-cp),acc=vec3(0.),w=vec3(1.);
    for(int b=0;b<6;b++){ vec3 n; int id; float x=hit(o,d,n,id); if(id<0||x>90.){ acc+=w*sky(d); break; }
      vec3 h=o+d*x; vec3 c; float mir=0.; bool glass=false;
      if(id==9){ vec2 g=floor(h.xz); c=mix(vec3(.62,.58,.52),vec3(.09,.11,.17),mod(g.x+g.y,2.)); mir=.18; }
      else if(id==0){ c=vec3(.97,.98,1.); mir=.93; } else if(id==1){ c=vec3(.9,.16,.12); mir=.12; } else if(id==2){ c=vec3(1.,.72,.25); mir=.7; } else if(id==3){ glass=true; c=vec3(.92,1.,.97); } else { c=vec3(.15,.45,.95); mir=.2; }
      if(rays<.5){ acc+=w*c*(.35+.65*max(dot(n,L),0.)); break; }
      float fr=pow(1.-abs(dot(n,d)),5.);
      if(glass){ float e=dot(n,d)<0.?1./1.5:1.5; vec3 m=dot(n,d)<0.?n:-n; vec3 k=refract(d,m,e); if(b==0){ acc+=w*fr*sky(reflect(d,m)); } d=dot(k,k)<.1?reflect(d,m):k; w*=c; o=h+d*2e-3; continue; }
      float dif=max(dot(n,L),0.); if(dif>0.) dif*=shade(h+n*2e-3); mir=mix(mir,1.,fr*.6);
      float ao=1.; if(id==9) for(int i=0;i<5;i++){ vec4 s=S(i); vec3 v=s.xyz-h; float l=length(v); ao*=1.-clamp(dot(n,v/l),0.,1.)*s.w*s.w/(l*l); }
      vec3 lit=c*(vec3(1.25,1.12,.92)*dif+vec3(.3,.38,.5)*ao); lit=mix(lit,sky(d),smoothstep(25.,80.,x)); acc+=w*lit*(1.-mir); w*=mir*(id==2?c:vec3(1.)); d=reflect(d,n); o=h+n*2e-3; if(max(w.r,w.g)<.02) break; }
    gl_FragColor=vec4(acc,1.); ${OUT} }`, u);
  const s = new THREE.Scene(); ctx.orbit.target.set(0, 0.9, 0); Object.assign(ctx.orbit, { dist: 9, pitch: 0.26 });
  return { scene: s, tick: (t, d, on) => { u.t.value = t; u.rays.value = on ? 1 : 0; }, render: () => { u.cp.value.copy(ctx.cam.position); u.inv.value.multiplyMatrices(ctx.cam.projectionMatrix, ctx.cam.matrixWorldInverse).invert(); p.draw(ctx.R); }, dispose: () => p.dispose() };
}

// ---------------------------------------------------------------- 5. subdivision surface: a dinosaur of 26 cubes, smoothed live
const DINO = (() => { const c = [], b = (x0, x1, y0, y1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) c.push([x, y, z]); };
  b(-2, 1, 2, 3, 0, 2); b(-3, -3, 2, 2, 0, 2); b(-5, -4, 2, 2, 1, 1); b(2, 2, 3, 4, 0, 2); b(2, 4, 5, 6, 0, 2); b(5, 5, 5, 5, 0, 2); b(-1, 0, 0, 1, 0, 0); b(-1, 0, 0, 1, 2, 2); b(1, 1, 0, 0, 0, 0); b(1, 1, 0, 0, 2, 2); return c; })();
function subdiv(ctx) {
  const s = stage({ bg: 0xbfe3c8, ground: 0x7fae72, shadow: 9 }); s.environment = ctx.env; s.environmentIntensity = 0.35;
  const levels = [voxelCage(DINO)], geo = [quadGeometry(levels[0], true)], ms = performance.now(); for (let i = 1; i < 4; i++) { levels.push(catmullClark(levels[i - 1])); geo.push(quadGeometry(levels[i])); }
  const m = mat(0x3fae5a, 0.5), g = new THREE.Group(); g.position.set(0, 0.02, -1.5); s.add(g); const o = mesh(geo[3], m, 0, 0, 0, g);
  const eyes = [0, 1].map(k => { const e = mesh(new THREE.SphereGeometry(0.3, 24, 16), mat(0xffffff, 0.1), 3.75, 6.15, k ? 2.72 : 0.28, g); mesh(new THREE.SphereGeometry(0.17, 20, 12), mat(0x0b0b12, 0.1), 0.1, 0.02, k ? 0.17 : -0.17, e); return e; });
  const wire = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x0b3d1a, transparent: true, opacity: 0.35 })); g.add(wire);
  const lv = n => { o.geometry = geo[n]; const e = levels[n], p = []; e.Q.forEach(q => q.forEach((a, i) => { const b = q[(i + 1) % 4]; if (a < b) p.push(...e.P[a], ...e.P[b]); })); wire.geometry.dispose(); wire.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); wire.visible = n < 3; };
  lv(3); ctx.orbit.target.set(0, 3.2, 0); Object.assign(ctx.orbit, { dist: 17, pitch: 0.2, yaw: 0.7 }); let v = 3;
  return { scene: s, ms: performance.now() - ms, eyes, toggle: on => lv(on ? v : 0), slide: x => { v = Math.round(x * 3); lv(v); }, dispose: () => geo.forEach(x => x.dispose()) };
}

// ---------------------------------------------------------------- 6. feather groom: thousands of feathers combed along the body
function groom(ctx) {
  const s = stage({ bg: 0x1f3a4d, ground: 0x2e4a3f, sun: 3.6, shadow: 5 }); s.environment = ctx.env; s.environmentIntensity = 0.4; const r = rng(11), u = { t: F(0) };
  const bird = new THREE.Group(); s.add(bird); const skin = mat(0xe9dcc4, 0.9);
  const g = new THREE.PlaneGeometry(1, 1, 2, 5).rotateX(-Math.PI / 2).translate(0, 0, 0.5), P = g.attributes.position;   // lies along +z, root at 0
  for (let i = 0; i < P.count; i++) { const z = P.getZ(i), w = Math.sin(Math.pow(z, 0.55) * Math.PI) * 0.36 + 0.02, x = P.getX(i) * 2; P.setXYZ(i, x * w, (1 - Math.abs(x)) * 0.05 + z * z * -0.12 + z * 0.1, z); } g.computeVertexNormals();
  const fm = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide });
  fm.onBeforeCompile = sh => { sh.uniforms.t = u.t; sh.vertexShader = 'uniform float t; varying vec2 fuv;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    fuv=vec2(position.x,position.z); vec3 ro=instanceMatrix[3].xyz; float wv=sin(t*3.1+ro.x*2.3+ro.y*1.7)*.5+sin(t*7.3+ro.z*9.+ro.y*4.)*.22; transformed.y+=(wv*.10+.05)*position.z*position.z; transformed.x+=wv*.05*position.z;`);
    sh.fragmentShader = 'varying vec2 fuv;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float rib=smoothstep(.018,.0,abs(fuv.x)); float barb=.86+.14*sin((fuv.y*1.4-abs(fuv.x)*1.8)*95.); diffuseColor.rgb*=barb*mix(.42,1.12,smoothstep(0.,.75,fuv.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.85,.75),rib*.35);`); };
  // [centre, radii, count, feather length, colour a, colour b, comb direction]
  const parts = [[[0, 1.75, 0], [0.85, 1.15, 0.8], 5200, 0.34, 0x1c9e8f, 0x0d5fa8, [0, -1, -0.45]], [[0, 3.05, 0.22], [0.62, 0.62, 0.62], 3200, 0.17, 0xf2a53a, 0xd8432b, [0, -0.55, -1]],
    [[0.82, 1.75, -0.05], [0.26, 1.05, 0.62], 1700, 0.4, 0x1553b8, 0x0a2a6b, [0, -1, -0.6]], [[-0.82, 1.75, -0.05], [0.26, 1.05, 0.62], 1700, 0.4, 0x1553b8, 0x0a2a6b, [0, -1, -0.6]]];
  const N = parts.reduce((a, p) => a + p[2], 0) + 26, im = new THREE.InstancedMesh(g, fm, N); let k = 0; const X = new V3(), Y = new V3(), Z = new V3(), pos = new V3(), a = new THREE.Color(), b = new THREE.Color();
  const put = (len, wide) => { X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); M.makeBasis(X.multiplyScalar(len * wide), Y.clone().multiplyScalar(len), Z.multiplyScalar(len)).setPosition(pos); im.setMatrixAt(k, M); im.setColorAt(k++, col); };
  for (const [c, R, n, len, ca, cb, comb] of parts) {
    mesh(new THREE.SphereGeometry(1, 40, 30).scale(...R), skin, ...c, bird); a.set(ca); b.set(cb);
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, q = Math.sqrt(1 - y * y), an = i * 2.399963; pos.set(Math.cos(an) * q, y, Math.sin(an) * q); Y.set(pos.x / R[0], pos.y / R[1], pos.z / R[2]).normalize();
      if (c[1] > 3 && pos.z > 0.62 && y < 0.5 && y > -0.45) { M.makeScale(0, 0, 0); im.setMatrixAt(k, M); im.setColorAt(k++, a); continue; }   // the face stays clear
      Z.set(...comb).addScaledVector(Y, -Y.dot(Z.set(...comb))); Z.addScaledVector(Y, 0.07).add(X.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.13)).normalize(); Y.addScaledVector(Z, -Y.dot(Z)).normalize();
      pos.multiply(X.set(...R)).add(X.set(...c)); col.copy(a).lerp(b, THREE.MathUtils.clamp(0.5 - y * 0.5 + (r() - 0.5) * 0.35, 0, 1)).multiplyScalar(0.8 + r() * 0.4); put(len * (0.75 + r() * 0.5), 1); } }
  for (let i = 0; i < 13; i++) { const f = (i - 6) / 6; pos.set(f * 0.35, 0.95, -0.55); Z.set(f * 0.45, -0.55, -1).normalize(); Y.set(0, 1, 0).addScaledVector(Z, -Z.y).normalize(); col.set(i % 2 ? 0xd8432b : 0x1553b8); put(2.1 - Math.abs(f) * 0.5, 0.45); }
  for (let i = 0; i < 13; i++) { const f = i / 12; pos.set((r() - 0.5) * 0.15, 3.62 - f * 0.12, 0.45 - f * 0.6); Z.set((r() - 0.5) * 0.4, 1, -0.35 - f * 0.9).normalize(); Y.set(0, 0.3, 1).addScaledVector(Z, -(Z.z + Z.y * 0.3)).normalize(); col.set(0xffd23f).lerp(a.set(0xd8432b), f); put(0.85 - f * 0.2, 0.6); }
  im.count = k; im.castShadow = im.receiveShadow = true; bird.add(im);
  const beak = mesh(new THREE.ConeGeometry(0.2, 0.55, 20).rotateX(Math.PI / 2 + 0.35), mat(0x2a2320, 0.3), 0, 2.95, 0.98, bird); beak.scale.x = 0.75;
  for (const x of [-0.27, 0.27]) { mesh(new THREE.SphereGeometry(0.13, 24, 16), mat(0xfff3d0, 0.15), x, 3.17, 0.74, bird); mesh(new THREE.SphereGeometry(0.075, 20, 14), mat(0x050505, 0.05), x * 1.08, 3.18, 0.83, bird); }
  mesh(new THREE.CylinderGeometry(0.16, 0.2, 7, 14).rotateZ(Math.PI / 2), mat(0x5b3d27, 0.95), 0, 0.62, 0, s);
  ctx.orbit.target.set(0, 2, 0); Object.assign(ctx.orbit, { dist: 7.6, yaw: 0.5, pitch: 0.12 });
  return { scene: s, tick: t => { u.t.value = t; bird.rotation.z = Math.sin(t * 0.9) * 0.02; }, toggle: on => { im.visible = on; } };
}

// ---------------------------------------------------------------- 7. inverse kinematics: every foot finds the real ground
function ik(ctx) {
  const s = stage({ bg: 0xe9c79a, ground: null, sun: 3.4, shadow: 9 }), H = (x, z) => Math.sin(x * 0.9) * 0.45 + Math.cos(z * 0.8 + x * 0.3) * 0.5 + Math.sin(x * 2.3 + z * 1.9) * 0.16;
  const g = new THREE.PlaneGeometry(26, 26, 130, 130).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); g.computeVertexNormals(); mesh(g, mat(0xb98a55, 0.95), 0, 0, 0, s);
  const body = new THREE.Group(); s.add(body); const steel = mat(0x3f4c6b, 0.35, 0.8), orange = mat(0xff8a2a, 0.4, 0.3); s.environment = ctx.env; s.environmentIntensity = 0.5;
  mesh(new THREE.SphereGeometry(0.75, 40, 24).scale(1, 0.55, 1.35), orange, 0, 0, 0, body); const head = new THREE.Group(); head.position.set(0, 0.25, 1.1); body.add(head); mesh(new THREE.SphereGeometry(0.4, 32, 20), steel, 0, 0, 0, head);
  const eye = mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshStandardMaterial({ color: 0x001018, emissive: 0x35e0ff, emissiveIntensity: 2.5 }), 0, 0.03, 0.28, head); eye.castShadow = false;
  const ball = mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff3b5c, emissiveIntensity: 2 }), 0, 3, 0, s);
  const A = 1.25, B = 1.45, up = new THREE.CapsuleGeometry(0.11, A - 0.1, 6, 12), lo = new THREE.CylinderGeometry(0.1, 0.04, B, 12), foot = new THREE.SphereGeometry(0.11, 16, 12), knee = new THREE.SphereGeometry(0.15, 16, 12);
  const legs = []; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const z = (i - 1) * 0.85; legs.push({ hip: new V3(sd * 0.62, 0, z), home: new V3(sd * 1.75, 0, z * 1.5), foot: new V3(), from: new V3(), to: new V3(), k: 1, grp: (i + (sd > 0 ? 1 : 0)) % 2, a: mesh(up, steel, 0, 0, 0, s), b: mesh(lo, steel, 0, 0, 0, s), c: mesh(foot, orange, 0, 0, 0, s), d: mesh(knee, orange, 0, 0, 0, s) }); }
  const h = new V3(), d = new V3(), kn = new V3(), n = new V3(), q = new THREE.Quaternion(), w = new V3(), bone = (o, a, b) => { o.position.copy(a).lerp(b, 0.5); o.quaternion.setFromUnitVectors(UP, d.subVectors(b, a).normalize()); };
  let turn = 0; const at = tt => { const x = Math.sin(tt) * 5, z = Math.cos(tt) * 5; return [x, z, tt + Math.PI / 2]; };
  const pose = tt => { const [x, z, yaw] = at(tt), hh = (H(x, z) + H(x + 0.8, z) + H(x - 0.8, z) + H(x, z + 0.8) + H(x, z - 0.8)) / 5; body.position.set(x, hh + 1.45, z); n.set(H(x - 0.9, z) - H(x + 0.9, z), 1.8, H(x, z - 0.9) - H(x, z + 0.9)).normalize(); body.quaternion.setFromUnitVectors(UP, n).multiply(q.setFromAxisAngle(UP, yaw)); body.updateMatrixWorld(); };
  pose(0); legs.forEach(l => { w.copy(l.home).applyMatrix4(body.matrixWorld); l.foot.set(w.x, H(w.x, w.z), w.z); l.to.copy(l.foot); }); ctx.orbit.target.set(0, 0.8, 0); Object.assign(ctx.orbit, { dist: 14, pitch: 0.3, auto: 0.05 });
  return { scene: s, tick: (t, dt, on) => { turn = t * 0.28; pose(turn); ball.position.set(Math.sin(t * 0.9) * 4, 3.2 + Math.sin(t * 1.7) * 0.6, Math.cos(t * 0.7) * 4);
    if (on) { M.lookAt(ball.position, head.getWorldPosition(w), UP); q.setFromRotationMatrix(M); head.quaternion.slerp(body.quaternion.clone().invert().multiply(q), 1 - Math.exp(-dt * 6)); } else head.quaternion.identity();
    const busy = [0, 1].map(k => legs.some(l => l.grp === k && l.k < 1));
    for (const l of legs) {
      if (on) { w.copy(l.home).applyMatrix4(body.matrixWorld); const err = Math.hypot(w.x - l.foot.x, w.z - l.foot.z);
        if (l.k >= 1 && err > 0.45 && !busy[1 - l.grp]) { const [ax, az, ay] = at(turn + 0.09); d.copy(l.home).applyAxisAngle(UP, ay); l.from.copy(l.foot); l.to.set(ax + d.x, 0, az + d.z); l.to.y = H(l.to.x, l.to.z); l.k = 0; }
        if (l.k < 1) { l.k = Math.min(1, l.k + dt * 5); const e = l.k * l.k * (3 - 2 * l.k); l.foot.lerpVectors(l.from, l.to, e); l.foot.y += Math.sin(l.k * Math.PI) * 0.5; } }
      else { w.copy(l.home); w.y = -1.45; l.foot.copy(w.applyMatrix4(body.matrixWorld)); l.k = 1; }
      h.copy(l.hip).applyMatrix4(body.matrixWorld); d.subVectors(l.foot, h); const len = Math.min(d.length(), A + B - 0.01); d.normalize(); kn.copy(h).addScaledVector(d, len); l.c.position.copy(kn);
      const ca = (A * A + len * len - B * B) / (2 * A * len), x = A * ca, y = A * Math.sqrt(Math.max(0, 1 - ca * ca)); n.copy(UP).applyQuaternion(body.quaternion); n.addScaledVector(d, -n.dot(d)).normalize();   // the law of cosines gives the knee
      const K = l.d.position.copy(h).addScaledVector(d, x).addScaledVector(n, y); bone(l.b, kn.clone(), K); bone(l.a, h, K); } } };
}

// ---------------------------------------------------------------- 8. Rayleigh + Mie scattering sky
function rayleigh(ctx) {
  const u = { inv: F(new THREE.Matrix4()), cp: F(new V3()), sun: F(new V3()), phys: F(1) };
  const p = pass(`uniform mat4 inv; uniform vec3 cp; uniform vec3 sun; uniform float phys; const float Rp=6371e3,Ra=6471e3; const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6); const float bM=4e-6;
  float exitD(vec3 o,vec3 d,float r){ float b=dot(o,d),c=dot(o,o)-r*r,k=b*b-c; return k<0.?-1.:-b+sqrt(k); }
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h2(vec2(i,1.)),h2(vec2(i+1.,1.)),f); }
  vec3 sky(vec3 d){ vec3 o=vec3(0.,Rp+400.,0.); float L=exitD(o,d,Ra),b=dot(o,d),c=dot(o,o)-Rp*Rp,k=b*b-c; if(k>0.&&-b-sqrt(k)>0.) L=min(L,-b-sqrt(k));
    float ds=L/24.,mu=dot(d,sun); vec3 sr=vec3(0.),sm=vec3(0.); float oR=0.,oM=0.;
    for(int i=0;i<24;i++){ vec3 q=o+d*ds*(float(i)+.5); float h=length(q)-Rp,dr=exp(-h/8000.)*ds,dm=exp(-h/1200.)*ds; oR+=dr; oM+=dm; float bs=dot(q,sun),cs=dot(q,q)-Rp*Rp*.9995,ks=bs*bs-cs; if(ks>0.&&-bs-sqrt(ks)>0.) continue;
      float l=exitD(q,sun,Ra)/8.,lR=0.,lM=0.; for(int j=0;j<8;j++){ float hh=length(q+sun*l*(float(j)+.5))-Rp; lR+=exp(-hh/8000.)*l; lM+=exp(-hh/1200.)*l; } vec3 a=exp(-(bR*(oR+lR)+bM*1.1*(oM+lM))); sr+=a*dr; sm+=a*dm; }
    float g=.76; return 20.*(sr*bR*.0597*(1.+mu*mu)+sm*bM*.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5)))+(k>0.&&-b-sqrt(k)>0.?vec3(0.):vec3(60.)*smoothstep(.99988,.99993,mu)*exp(-bR*oR-bM*oM)); }
  void main(){ vec4 q=inv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-cp); vec3 e=normalize(vec3(d.x,max(d.y,.001),d.z)); vec3 c=phys>.5?sky(e):vec3(.25,.5,.85);
    float a=atan(d.x,-d.z)*14.; if(phys>.5){ vec3 hz=sky(normalize(vec3(d.x,.03,d.z))); for(int i=0;i<4;i++){ float f=float(i),m=(vn(a*(.35+f*.22)+f*17.)*.6+vn(a*(1.3+f*.6)+f*5.)*.25+vn(a*5.+f*3.)*.05)*(.17-f*.03)-f*.03; if(d.y<m){ float day=smoothstep(-.1,.4,sun.y); c=mix(hz*.8,vec3(.03,.045,.05)*(.1+day*1.6),.18+f*.27); } } }
    else for(int i=0;i<4;i++){ float f=float(i),m=(vn(a*(.35+f*.22)+f*17.)*.6+vn(a*(1.3+f*.6)+f*5.)*.25+vn(a*5.+f*3.)*.05)*(.17-f*.03)-f*.03; if(d.y<m) c=vec3(.2,.28,.25)*(1.-f*.2); }
    gl_FragColor=vec4(c,1.); ${OUT} }`, u);
  const o = ctx.orbit; Object.assign(o, { lock: true, yaw: 0, pitch: 0.3 }); ctx.cam.fov = 62; let e = ctx.slider, touched = false;
  return { scene: new THREE.Scene(), slide: v => { e = v; touched = true; }, tick: t => { const v = touched ? e : 0.5 + 0.5 * Math.cos(t * 0.3 + 0.9); const a = lerp(-0.07, 0.75, v * v); u.sun.value.set(Math.sin(0.25) * Math.cos(a), Math.sin(a), -Math.cos(a) * Math.cos(0.25)); ctx.cam.position.set(0, 0, 0); ctx.cam.lookAt(Math.sin(-o.yaw), 0.42 - o.pitch * 0.4, -Math.cos(o.yaw)); },
    render: on => { u.phys.value = on ? 1 : 0; u.inv.value.multiplyMatrices(ctx.cam.projectionMatrix, ctx.cam.matrixWorldInverse).invert(); p.draw(ctx.R); }, dispose: () => p.dispose() };
}

// ---------------------------------------------------------------- 9 + 10 + 14 + 17: a lantern alley at night, used by emission, bloom, ACES and grading
function alley(ctx, k = 3) {
  const s = stage({ bg: 0x0a0d1e, ground: 0x2b2b35, sun: 0.35, sky: 0.35, fog: 40 }); s.sun.color.set(0x8fb0ff); s.ground.material.roughness = 0.35; s.environment = ctx.env; s.environmentIntensity = 0.12;
  const b = bricks(256); Object.values(b).forEach(x => { x.repeat.set(2.2, 1.4); }); const wall = new THREE.MeshStandardMaterial(b), cs = [0xff5a1f, 0xffb020, 0x18c8ff, 0xb04bff, 0x2ee06a, 0xff2f6d], glows = [], lights = [], r = rng(8);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 4 + r() * 2.5; mesh(new THREE.BoxGeometry(3.6, h, 3.9), wall, sd * 4.6, h / 2, -i * 4 + 4, s); const win = new THREE.MeshStandardMaterial({ color: 0x0b0b10, emissive: 0xffb45c, emissiveIntensity: k * 0.5 }); glows.push(win); for (const y of [1.5, 3.1]) mesh(new THREE.BoxGeometry(0.1, 0.9, 0.7), win, sd * 2.8, y, -i * 4 + 4 + (r() - 0.5) * 1.6, s); }
  for (let i = 0; i < 9; i++) { const f = fanous(cs[i % 6], k * 1.4); f.position.set((i % 3 - 1) * 1.25, 3 + (i % 2) * 0.35, 4 - i * 1.5); s.add(f); glows.push(f.glow); if (i % 2 === 0) { const l = new THREE.PointLight(cs[i % 6], 9, 8); l.position.copy(f.position).y -= 0.2; s.add(l); lights.push(l); } }
  for (let i = 0; i < 3; i++) { const f = fanous(cs[i * 2 % 6], k * 1.4); f.position.set([-1.5, 1.6, 0.1][i], 0, [2.4, 1, -1.5][i]); s.add(f); glows.push(f.glow); }
  const base = glows.map(m => m.emissiveIntensity), pw = lights.map(l => l.intensity);
  ctx.orbit.target.set(0, 1.9, 0); Object.assign(ctx.orbit, { dist: 9.5, yaw: 0.12, pitch: 0.06, auto: 0 }); s.glow = x => { glows.forEach((m, i) => { m.emissiveIntensity = base[i] * x; }); lights.forEach((l, i) => { l.intensity = pw[i] * x; }); }; return s;
}
const sway = ctx => t => { ctx.orbit.yaw += Math.cos(t * 0.35) * 0.0008; };
const emission = ctx => { const s = alley(ctx); return { scene: s, tick: sway(ctx), toggle: on => s.glow(on ? 1 : 0) }; };
function composite(ctx, frag, un, after) {
  const s = alley(ctx), sc = new Screen(ctx), bl = new Bloom(), u = { a: F(null), b: F(null), k: F(1), ...un }, p = pass(`uniform sampler2D a; uniform sampler2D b; uniform float k;\n${frag}`, u);
  return { scene: s, tick: sway(ctx), resize: (w, h) => { sc.resize(w, h); bl.resize(w, h); }, render: (on) => { const R = ctx.R; sc.scene(s, ctx.cam); u.b.value = bl.run(R, sc.main.texture, sc.main.width, sc.main.height); u.a.value = sc.main.texture; u.k.value = on ? 1 : 0; after?.(R, on); p.draw(R); }, dispose: () => { sc.dispose(); bl.dispose(); p.dispose(); } };
}
const bloom = ctx => composite(ctx, `void main(){ gl_FragColor=vec4(texture2D(a,vUv).rgb+texture2D(b,vUv).rgb*k*.42,1.); ${OUT} }`);
const aces = ctx => composite(ctx, `void main(){ gl_FragColor=vec4(texture2D(a,vUv).rgb*1.5+texture2D(b,vUv).rgb*.35,1.); ${OUT} }`, {}, (R, on) => { const m = on ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; if (R.toneMapping !== m) R.toneMapping = m; });
const grading = ctx => composite(ctx, `void main(){ gl_FragColor=vec4(texture2D(a,vUv).rgb+texture2D(b,vUv).rgb*.3,1.); ${OUT}
  vec3 c=gl_FragColor.rgb; float l=dot(c,vec3(.2126,.7152,.0722)); vec3 g=c+vec3(-.035,.03,.075)*(1.-smoothstep(0.,.45,l))+vec3(.09,.03,-.07)*smoothstep(.35,.9,l); g=mix(vec3(dot(g,vec3(.2126,.7152,.0722))),g,1.22); g=clamp(g,0.,1.); g=mix(g,g*g*(3.-2.*g),.55); vec2 q=vUv-.5; g*=1.-dot(q,q)*.7; gl_FragColor.rgb=mix(c,g,k); }`);

// ---------------------------------------------------------------- 11. volumetric light: marching through the air and asking the shadow map at every step
function volumetric(ctx) {
  const s = stage({ bg: 0x05060c, ground: 0x4a4238, sun: 0, sky: 0.7 }); s.sun.castShadow = false; const stone = mat(0x8c7a62, 0.9);
  const L = new THREE.SpotLight(0xffd9a0, 900, 40, 0.62, 0.35); L.position.set(-9, 11, -5); L.target.position.set(1.5, 0, 1); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.camera.near = 2; L.shadow.bias = -0.002; s.add(L, L.target);
  for (let i = 0; i < 5; i++) for (const z of [-3.6, 3.6]) { mesh(new THREE.CylinderGeometry(0.42, 0.5, 6, 20), stone, i * 3 - 6, 3, z, s); mesh(new THREE.BoxGeometry(1.2, 0.4, 1.2), stone, i * 3 - 6, 6.1, z, s); }
  const bars = new THREE.Group(); s.add(bars); for (let i = -4; i <= 4; i++) { mesh(new THREE.BoxGeometry(0.34, 0.2, 7), stone, i * 0.85 - 3.8, 6.9, -1, bars); if (i % 2 === 0) mesh(new THREE.BoxGeometry(7.4, 0.2, 0.34), stone, -3.8, 7.05, i * 0.8 - 1, bars); }
  const f = fanous(0xffb020, 2); f.scale.setScalar(1.6); f.position.set(1.4, 0, 0.6); s.add(f);
  const sc = new Screen(ctx, 0); let half = target(4, 4);
  const u = { depth: F(null), sm: F(null), inv: F(new THREE.Matrix4()), cp: F(new V3()), lm: F(new THREE.Matrix4()), lp: F(L.position), ld: F(new V3()), t: F(0) };
  const p = pass(`#include <packing>
  uniform sampler2D depth; uniform sampler2D sm; uniform mat4 inv; uniform vec3 cp; uniform mat4 lm; uniform vec3 lp; uniform vec3 ld; uniform float t;
  float n3(vec3 p){ return (sin(p.x*1.3+t*.4)*sin(p.y*1.7-t*.3)*sin(p.z*1.1+t*.2)+sin(p.x*3.1-t*.5+p.y)*sin(p.z*2.7+t*.35)*.5)*.35+.75; }
  void main(){ float z=texture2D(depth,vUv).x; vec4 q=inv*vec4(vec3(vUv,z)*2.-1.,1.); vec3 e=q.xyz/q.w,d=e-cp; float D=min(length(d),38.); d=normalize(d); float st=D/56.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),a=0.;
    float mu=dot(d,ld),ph=(1.-.36)/pow(1.36-1.2*mu,1.5);
    for(int i=0;i<56;i++){ vec3 x=cp+d*st*(float(i)+j); vec3 l=x-lp; float r=length(l),c=smoothstep(.81,.9,dot(l/r,ld)); if(c<=0.||x.y<0.) continue; vec4 h=lm*vec4(x,1.); h.xyz/=h.w; float v=step(h.z-.002,unpackRGBAToDepth(texture2D(sm,h.xy))); a+=v*c/(r*r)*n3(x)*st; }
    gl_FragColor=vec4(vec3(1.,.8,.55)*a*(.6+ph)*4.6,1.); }`, u);
  const w = { a: F(null), b: F(null), k: F(1), px: F(new THREE.Vector2()) }, out = pass(`uniform sampler2D a; uniform sampler2D b; uniform float k; uniform vec2 px; void main(){ vec3 v=vec3(0.); for(int x=-1;x<=2;x++) for(int y=-1;y<=2;y++) v+=texture2D(b,vUv+(vec2(float(x),float(y))-.5)*px).rgb; gl_FragColor=vec4(texture2D(a,vUv).rgb+v/16.*k,1.); ${OUT} }`, w);
  ctx.orbit.target.set(0, 2.6, 0); Object.assign(ctx.orbit, { dist: 12.5, yaw: 0.25, pitch: 0.13, auto: 0 });
  return { scene: s, tick: t => { u.t.value = t; L.position.x = -9 + Math.sin(t * 0.25) * 2.5; }, resize: (W, H) => { sc.resize(W, H); half.dispose(); half = target(W / 2, H / 2); w.px.value.set(1 / half.width, 1 / half.height); },
    render: on => { const R = ctx.R; sc.scene(s, ctx.cam); if (on) { u.depth.value = sc.main.depthTexture; u.sm.value = L.shadow.map.texture; u.lm.value.copy(L.shadow.matrix); u.cp.value.copy(ctx.cam.position); u.ld.value.subVectors(L.target.position, L.position).normalize(); u.inv.value.multiplyMatrices(ctx.cam.projectionMatrix, ctx.cam.matrixWorldInverse).invert(); p.draw(R, half); } w.a.value = sc.main.texture; w.b.value = half.texture; w.k.value = on ? 1 : 0; out.draw(R); }, dispose: () => { sc.dispose(); half.dispose(); p.dispose(); out.dispose(); } };
}

// ---------------------------------------------------------------- 12. motion blur: every pixel is smeared along the way it really moved
function motion(ctx) {
  const s = stage({ bg: 0xf0b37e, ground: 0x34353c, size: 400, fog: 120, shadow: 22 }), r = rng(21), items = []; s.environment = ctx.env; s.environmentIntensity = 0.3; ctx.cam.fov = 68;
  const pal = [0xc7a27a, 0xa87454, 0xd8c3a0, 0x8a94a8, 0xb9584a]; const span = 132;
  const win = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { x.fillStyle = r() < 0.3 ? '#ffd68a' : '#3a4152'; x.fillRect(i * 16 + 4, j * 16 + 4, 8, 9); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (let i = 0; i < 24; i++) { const h = 8 + r() * 16; items.push(mesh(new THREE.BoxGeometry(9, h, 9.5), mat(pal[i % 5], 0.85, 0, { map: win }), (i % 2 ? 1 : -1) * 12.5, h / 2, -(i >> 1) * 11, s)); }
  for (let i = 0; i < 22; i++) { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.07, 0.1, 5, 8), mat(0x24262e, 0.5, 0.7), 0, 2.5, 0, g); mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ emissive: 0xffd9a0, emissiveIntensity: 3 }), 0, 5, 0, g); g.position.set((i % 2 ? 1 : -1) * 6.4, 0, -(i >> 1) * 12); s.add(g); items.push(g); }
  for (let i = 0; i < 33; i++) { const d = mesh(new THREE.PlaneGeometry(0.22, 2.2).rotateX(-Math.PI / 2), mat(0xf5efe0, 0.8), 0, 0.02, -i * 4, s); items.push(d); }
  const c = car(new THREE.MeshPhysicalMaterial({ color: 0xc1121f, roughness: 0.35, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05 })); c.rotation.y = Math.PI / 2; s.add(c);
  const sc = new Screen(ctx, 0), prev = new THREE.Matrix4(), VP = new THREE.Matrix4(); let ready = false, z = 0, first = true;
  const u = { a: F(null), depth: F(null), inv: F(new THREE.Matrix4()), prev: F(prev), k: F(1), carZ: F(0), carX: F(0) };
  const p = pass(`uniform sampler2D a; uniform sampler2D depth; uniform mat4 inv; uniform mat4 prev; uniform float k; uniform float carZ; uniform float carX;
  void main(){ float z=texture2D(depth,vUv).x; vec4 q=inv*vec4(vec3(vUv,z)*2.-1.,1.); q/=q.w; vec4 o=prev*vec4(q.xyz,1.); vec2 v=(vUv-(o.xy/o.w*.5+.5))*k; bool own=abs(q.x-carX)<1.1&&q.y>.03&&q.y<1.9&&abs(q.z-carZ)<2.5; if(own) v=vec2(0.); float l=length(v); if(l>.09) v*=.09/l;
    float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); vec3 c=vec3(0.); float w=0.;
    for(int i=0;i<14;i++){ vec2 x=vUv+v*((float(i)+j)/14.-.5); vec3 t=texture2D(a,x).rgb; c+=t; w+=1.; } gl_FragColor=vec4(c/w,1.); ${OUT} }`, u);
  ctx.orbit.lock = true;
  return { scene: s, tick: (t, dt) => { z -= 34 * dt; for (const o of items) while (o.position.z > z + 14) o.position.z -= span; const sx = Math.sin(t * 0.6) * 1.2; c.position.set(sx, 0, z - 6.5); c.rotation.y = Math.PI / 2 - Math.cos(t * 0.6) * 0.03; c.wheels.forEach(w => { w.rotation.z -= 34 / 0.42 * dt; }); ctx.cam.position.set(sx * 0.6 + Math.sin(ctx.orbit.yaw - 0.6) * 5, 1.4 + ctx.orbit.pitch * 4, z); ctx.cam.lookAt(sx * 0.8, 1.6, z - 14); s.sun.position.set(8, 14, z + 2); s.sun.target.position.set(0, 0, z - 10); s.ground.position.z = z; u.carZ.value = z - 6.5; u.carX.value = sx; ctx.orbit.auto = 0; if (first) { ctx.orbit.yaw = 0.6; first = false; } },
    resize: (w, h) => { sc.resize(w, h); ready = false; }, render: (on, t, dt) => { sc.scene(s, ctx.cam); VP.multiplyMatrices(ctx.cam.projectionMatrix, ctx.cam.matrixWorldInverse); if (!ready) prev.copy(VP); ready = true; u.a.value = sc.main.texture; u.depth.value = sc.main.depthTexture; u.inv.value.copy(VP).invert(); u.k.value = on ? Math.min(1.6, 0.021 / Math.max(dt, 0.004)) : 0; p.draw(ctx.R); prev.copy(VP); }, dispose: () => { sc.dispose(); p.dispose(); } };
}

// ---------------------------------------------------------------- 13. quaternion rotation against Euler angles
function quaternion(ctx) {
  const s = stage({ bg: 0x101736, ground: null, sun: 3 }), jet = new THREE.Group(); s.add(jet); s.environment = ctx.env; s.environmentIntensity = 0.5;
  const w = mat(0xe8ecf5, 0.35, 0.2), rd = mat(0xe33b4e, 0.4); mesh(new THREE.ConeGeometry(0.34, 1.1, 24).rotateX(Math.PI / 2), rd, 0, 0, 1.55, jet); mesh(new THREE.CylinderGeometry(0.34, 0.28, 2, 24).rotateX(Math.PI / 2), w, 0, 0, 0, jet); const wing = new THREE.Shape(); wing.moveTo(0, 0.6); wing.lineTo(1.7, -0.5); wing.lineTo(1.7, -0.8); wing.lineTo(0, -0.6);
  for (const k of [1, -1]) { const o = mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.07, bevelEnabled: false }).rotateX(Math.PI / 2), w, 0, 0, 0, jet); o.scale.x = k; o.material = k > 0 ? w : new THREE.MeshStandardMaterial({ color: 0xe8ecf5, roughness: 0.35, side: THREE.DoubleSide }); } mesh(new THREE.BoxGeometry(0.07, 0.8, 0.6), rd, 0, 0.6, -0.8, jet);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(3, 36, 18), new THREE.MeshBasicMaterial({ color: 0x4a5aa8, wireframe: true, transparent: true, opacity: 0.13 })); s.add(ball);
  const E = [[0.2, 0, 0], [-1.45, 2.6, 0.4], [1.35, -1.2, 2.2], [0.1, 3, -1.8], [-1.2, -2.2, 1]].map(e => new THREE.Euler(...e)), Q = E.map(e => new THREE.Quaternion().setFromEuler(e));
  const line = c => { const l = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: c })); l.frustumCulled = false; s.add(l); return l; }, nose = new V3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const pose = (i, k, on) => { const j = (i + 1) % 5; if (on) return q.slerpQuaternions(Q[i], Q[j], k); e.set(lerp(E[i].x, E[j].x, k), lerp(E[i].y, E[j].y, k), lerp(E[i].z, E[j].z, k)); return q.setFromEuler(e); };
  const path = on => { const a = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 60; k++) a.push(nose.set(0, 0, 3).applyQuaternion(pose(i, k / 60, on)).clone()); a.push(a[0]); return new THREE.BufferGeometry().setFromPoints(a); };
  const lq = line(0x35e0ff), le = line(0xff6b6b); lq.geometry = path(true); le.geometry = path(false); le.visible = false; Q.forEach(x => mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd23f }), ...nose.set(0, 0, 3).applyQuaternion(x), s));
  Object.assign(ctx.orbit, { dist: 9.5, auto: 0.05 }); return { scene: s, tick: (t, dt, on) => { const x = t * 0.45, i = Math.floor(x) % 5, k = THREE.MathUtils.smoothstep(x % 1, 0.08, 0.92); jet.quaternion.copy(pose(i, k, on)); }, toggle: on => { lq.visible = on; le.visible = !on; } };
}

// ---------------------------------------------------------------- 15. clear coat
function clearcoat(ctx) {
  const s = stage({ bg: 0x141a2c, ground: 0x1b2133, sun: 2.2, sky: 0.3, shadow: 6 }); s.environment = ctx.env; s.ground.material.roughness = 0.4;
  const n = 256, r = rng(4), d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) d.set([128 + (r() - 0.5) * 90, 128 + (r() - 0.5) * 90, 235, 255], i * 4); const fl = new THREE.DataTexture(d, n, n); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3); fl.generateMipmaps = true; fl.minFilter = THREE.LinearMipmapLinearFilter; fl.magFilter = THREE.LinearFilter; fl.needsUpdate = true;
  const m = new THREE.MeshPhysicalMaterial({ color: 0x0b3fd6, metalness: 0.85, roughness: 0.55, normalMap: fl, normalScale: new THREE.Vector2(0.5, 0.5), clearcoat: 1, clearcoatRoughness: 0.03 }), c = car(m); s.add(c); c.position.y = 0.02;
  for (const [x, k] of [[-1.6, 0xb3122a], [1.6, 0x0c7a4b]]) { const b = mesh(new THREE.SphereGeometry(0.6, 48, 32), m.clone(), x, 0.6, 2.4, s); b.material.color.set(k); b.name = 'ball'; }
  ctx.orbit.target.set(0, 0.9, 0.5); Object.assign(ctx.orbit, { dist: 7.2, yaw: 0.6, pitch: 0.24, auto: 0.25 }); return { scene: s, toggle: on => s.traverse(o => { if (o.material?.isMeshPhysicalMaterial) o.material.clearcoat = on ? 1 : 0; }) };
}

// ---------------------------------------------------------------- 16. planar reflections: the scene drawn a second time from under the floor
function planar(ctx) {
  const s = alley(ctx), floor = s.ground, w = Math.min(1024, ctx.size.x), mir = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: w, textureHeight: Math.round(w * Math.min(2, innerHeight / innerWidth)), clipBias: 0.002, color: 0x8a8a92 }); mir.rotation.x = -Math.PI / 2; mir.position.y = 0.012;
  mir.material.transparent = true; mir.material.fragmentShader = `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 wp; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
    void main(){ float wet=smoothstep(.35,.62,vn(wp.xz*.55)*.7+vn(wp.xz*1.7)*.3); vec4 u=vUv; u.xy+=(vec2(vn(wp.xz*9.),vn(wp.xz*9.+7.))-.5)*.012*u.w; vec3 v=normalize(cameraPosition-wp); float fr=.35+.65*pow(1.-v.y,2.); gl_FragColor=vec4(texture2DProj(tDiffuse,u).rgb*color*2.6,fr*mix(.25,1.,wet)); ${OUT} }`;
  mir.material.vertexShader = 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 wp; void main(){ vUv=textureMatrix*vec4(position,1.); wp=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  s.add(mir); floor.material.color.set(0x23232b); floor.material.roughness = 0.8; ctx.orbit.pitch = 0.14; return { scene: s, tick: sway(ctx), toggle: on => { mir.visible = on; }, dispose: () => mir.dispose() };
}

const S = (id, ar, en, dar, den, make, x) => ({ id, ar, en, dar, den, make, ...x });
export const TECH = [
  S('instancing', 'Instancing', 'Instancing', '100 ألف عمود في أمر رسم واحد. اقفله: 3 آلاف بس، وكل واحد بأمر لوحده.', '100,000 columns in one draw call. Off: only 3,000, each with its own call.', instancing),
  S('procedural', 'نسخ من غير بيانات', 'Procedural instancing', 'حقل نجيلة كامل، وكارت الشاشة بيحسب مكان كل عود بنفسه.', 'A whole field of grass: the graphics chip works out every blade itself.', procedural),
  S('pbr', 'خامات PBR', 'PBR textures', 'طوب ودهب بيردوا على النور زي الحقيقة. الصور كلها معمولة بالكود.', 'Brick and gold that answer light like the real thing. All textures are made in code.', pbr),
  S('raytrace', 'Ray tracing', 'Ray tracing', 'كل نقطة بتبعت أشعة: مراية وإزاز وضل ناعم. ده بالشيدر، مش بوحدة RTX.', 'Every pixel sends rays: mirror, glass, soft shadows. Done in a shader, not with RTX cores.', raytrace),
  S('subdiv', 'Subdivision', 'Subdivision surface', 'ديناصور من مكعبات بيتنعّم قدامك. حرّك المستوى.', 'A dinosaur made of cubes, smoothed in front of you. Move the level.', subdiv, { slider: { ar: 'مستوى النعومة', en: 'Smoothness', val: 1 } }),
  S('groom', 'ريش متسرّح', 'Feather groom', 'أكتر من 11 ألف ريشة، كل واحدة في اتجاه الجسم وبتتحرك مع الهوا.', 'Over 11,000 feathers, each combed along the body and moved by the wind.', groom),
  S('ik', 'Inverse kinematics', 'Inverse kinematics', 'كل رجل بتدوّر على الأرض الحقيقية تحتها. اقفله وشوف الرجلين بتغرز وتطير.', 'Every leg finds the real ground. Off: feet sink and float.', ik),
  S('rayleigh', 'سما Rayleigh', 'Rayleigh sky', 'الأزرق والغروب محسوبين من تشتت النور في الهوا. حرّك الشمس.', 'Blue sky and sunset worked out from light scattering in air. Move the sun.', rayleigh, { slider: { ar: 'ارتفاع الشمس', en: 'Sun height', val: 0.5 } }),
  S('emission', 'Emission', 'Emission', 'الفوانيس والشبابيك بتنوّر بنفسها.', 'Lanterns and windows that give off light.', emission),
  S('bloom', 'Bloom', 'Emissive bloom', 'الوهج اللي بيطلع حوالين النور القوي.', 'The glow around strong light.', bloom),
  S('volumetric', 'نور في الهوا', 'Volumetric light', 'أشعة بتنزل من السقف والعمدان بتقطعها بجد.', 'Shafts from the roof, really cut by the beams.', volumetric),
  S('motion', 'Motion blur', 'Motion blur', 'الشارع بيتمد مع السرعة والعربية ثابتة.', 'The street streaks with speed and the car stays sharp.', motion),
  S('quaternion', 'Quaternion', 'Quaternion rotation', 'الخط بيوري طريق مناخير الطيارة: أقصر طريق بالكواترنيون، ولفّ زيادة من غيره.', 'The line is the path of the nose: the shortest way with quaternions, detours without.', quaternion, { on: ['كواترنيون', 'Quaternion'], off: ['أويلر', 'Euler'] }),
  S('aces', 'ACES', 'ACES tone mapping', 'النور القوي بيفضل فيه تفاصيل بدل ما يتحرق أبيض.', 'Strong light keeps its detail instead of burning out.', aces),
  S('clearcoat', 'Clear coat', 'Clear coat', 'طبقة ورنيش لامعة فوق دهان معدني.', 'A glossy varnish over metallic paint.', clearcoat),
  S('planar', 'انعكاس الأرض', 'Planar reflections', 'أرض مبلولة بتعكس الشارع كله.', 'A wet floor that mirrors the whole street.', planar),
  S('grading', 'Color grading', 'Colour grading', 'ألوان أفلام: ضل بارد ونور دافي.', 'Film colours: cool shadows, warm lights.', grading)
];
