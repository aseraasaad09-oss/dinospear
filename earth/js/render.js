// EARTH picture V01: sky with real Rayleigh + Mie scattering, sun and moon, fog, and the high quality chain of the downloaded version
// (soft shadows, GTAO, light shafts, motion blur, bloom, ACES, colour grading). Quality: 0 weak phone · 1 phone · 2 computer · 3 downloaded.
import * as THREE from 'three';
import { PC, TOUCH, LESS, opt, clamp, lerp, sm } from './core.js';
const weak = TOUCH && ((navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 4) <= 4);
export const V = { q: opt('q', PC ? 3 : TOUCH ? weak ? 0 : 1 : 2), hour: 12, sunDir: new THREE.Vector3(0, 1, 0), night: 0, rain: 0, post: null, far: 900, shake: 0, haze: 0 };
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .12, 9000); scene.add(cam);
export const gl = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: V.q > 0 && V.q < 3, powerPreference: 'high-performance' });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = V.q > 0; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.info.autoReset = false;
let scale = 1;
const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#cfe4ff', '#8a8468', 1); scene.add(sun, sun.target, hemi);
sun.castShadow = V.q > 0; { const s = [0, 1024, 2048, 4096][V.q], r = [0, 34, 60, 95][V.q], c = sun.shadow.camera; sun.shadow.mapSize.set(s, s); c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 700; sun.shadow.normalBias = .06 + r / 900; sun.shadow.bias = -.0002; }
scene.fog = new THREE.Fog('#bcd', 200, 1000);

// ---------- sky ----------
const SCAT = `
const float PI=3.14159265; const float Re=6360e3, Ra=6420e3; const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6); const float bM=8e-6;
float sph(vec3 o,vec3 d,float r){ float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c; return h<0.?-1.:-b+sqrt(h); }
void scatter(vec3 d,vec3 s,out vec3 ray,out vec3 mie){ vec3 o=vec3(0.,Re+60.,0.); d.y=max(d.y,.004); d.y=.085*(1.-exp(-d.y/.085*1.2))+d.y*.95; d=normalize(d); float L=sph(o,d,Ra)/9.; vec3 sr=vec3(0.),sm=vec3(0.); float oR=0.,oM=0.;
  for(int i=0;i<9;i++){ vec3 p=o+d*(float(i)+.5)*L; float h=length(p)-Re, hr=exp(-h/8000.)*L, hm=exp(-h/1200.)*L; oR+=hr; oM+=hm; float b=dot(p,s),c=dot(p,p)-Re*Re; if(b<0.&&b*b-c>0.&&(-b+sqrt(b*b-c))>0.&&dot(s,normalize(p))<-.03) continue;
    float l=sph(p,s,Ra)/4.,lR=0.,lM=0.; for(int j=0;j<4;j++){ float q=length(p+s*(float(j)+.5)*l)-Re; q=max(q,0.); lR+=exp(-q/8000.)*l; lM+=exp(-q/1200.)*l; }
    vec3 a=exp(-(bR*(oR+lR)+bM*1.1*(oM+lM))); sr+=a*hr; sm+=a*hm; }
  ray=sr*bR; mie=sm*bM; }`;
const skyU = { s: { value: V.sunDir }, night: { value: 0 }, t: { value: 0 }, cloud: { value: .45 }, k: { value: 20 }, gray: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, V.q > 1 ? 64 : 40, V.q > 1 ? 48 : 30), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD,vR,vM; uniform vec3 s;${SCAT} void main(){ vD=normalize(position); scatter(vD,s,vR,vM); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }`,
  fragmentShader: `varying vec3 vD,vR,vM; uniform vec3 s; uniform float night,t,cloud,k,gray;
  float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fb(vec2 p){ float a=.5,r=0.; for(int i=0;i<${V.q > 1 ? 6 : 4};i++){ r+=a*n(p); p=p*2.03+17.1; a*=.5; } return r; }
  void main(){ vec3 d=normalize(vD); float m=dot(d,s), g=.76, pr=.0597*(1.+m*m), pm=.1194*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));
    vec3 c=k*(vR*pr+vM*pm); c+=vec3(1.,.93,.8)*smoothstep(.99985,.99993,m)*60.*step(-.02,s.y)*step(0.,d.y);
    vec3 nc=mix(vec3(.012,.02,.05),vec3(.03,.045,.09),1.-clamp(d.y*2.,0.,1.)); c+=nc*night;
    vec2 sp=d.xz/(abs(d.y)+.35)*160.; vec2 si=floor(sp); float st=h(si); if(st>.985){ float q=length(fract(sp)-.5); c+=night*smoothstep(.22,.0,q)*(st-.985)*70.*(.7+.3*sin(t*3.+st*900.))*step(0.,d.y); }
    float mm=dot(d,-s); c+=night*vec3(.85,.9,1.)*smoothstep(.9996,.9998,mm)*1.6;
    if(d.y>.01){ vec2 q=d.xz/(d.y+.12)*1.5+t*.004; float f=fb(q+fb(q*1.7)*.6), a=smoothstep(1.-cloud*.95,1.25-cloud*.6,f+.28)*smoothstep(.01,.16,d.y);
      float lit=fb(q+s.xz*.25); vec3 cc=mix(vec3(1.02),vec3(.52,.56,.64),clamp((f-.3)*1.3-(lit-f)*1.5,0.,1.)); cc*=mix(vec3(.05,.06,.09),mix(vec3(1.25,.72,.45),vec3(1.05),smoothstep(.0,.35,s.y)),smoothstep(-.12,.12,s.y)); cc+=pow(max(m,0.),12.)*.35*step(0.,s.y); c=mix(c,cc,a*.92); }
    float gr=dot(c,vec3(.3,.5,.2)); c=mix(c,vec3(gr)*vec3(.92,.97,1.05)*.8,gray); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
const envScene = new THREE.Scene(), pm = new THREE.PMREMGenerator(gl); const envSky = sky.clone(); envScene.add(envSky); let envRT = null, envAt = -9;

// air colour at the horizon in JS (same numbers), for the fog and the lights
function airColor(dy, s, out) {
  const Re = 6360e3, Ra = 6420e3, bR = [5.8e-6, 13.5e-6, 33.1e-6], d = new THREE.Vector3(1, dy, .4).normalize(), o = new THREE.Vector3(0, Re + 60, 0), far = (p, q) => { const b = p.dot(q), c = p.lengthSq() - Ra * Ra; return -b + Math.sqrt(b * b - c); };
  const L = far(o, d) / 9, r = [0, 0, 0], m = [0, 0, 0], p = new THREE.Vector3(), q = new THREE.Vector3(); let oR = 0, oM = 0;
  for (let i = 0; i < 9; i++) { p.copy(o).addScaledVector(d, (i + .5) * L); const h = p.length() - Re, hr = Math.exp(-h / 8e3) * L, hm = Math.exp(-h / 1200) * L; oR += hr; oM += hm; if (s.y < -.03 - h / 9e5) continue; const l = far(p, s) / 4; let lR = 0, lM = 0; for (let j = 0; j < 4; j++) { q.copy(p).addScaledVector(s, (j + .5) * l); const g = Math.max(0, q.length() - Re); lR += Math.exp(-g / 8e3) * l; lM += Math.exp(-g / 1200) * l; } for (let k = 0; k < 3; k++) { const a = Math.exp(-(bR[k] * (oR + lR) + 8.8e-6 * (oM + lM))); r[k] += a * hr * bR[k]; m[k] += a * hm * 8e-6; } }
  return out.setRGB(...r.map((v, k) => 20 * (v * .065 + m[k] * .05)));
}
const fogC = new THREE.Color(), grey = new THREE.Color();
export function setTime(hour, lat = 30, rain = 0) {                            // where the sun is at this hour in this place
  V.hour = hour; V.rain = rain; const H = (hour - 12) / 12 * Math.PI, la = lat * Math.PI / 180, dec = .18;
  const y = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H), e = Math.cos(dec) * -Math.sin(H), n = Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(H);
  V.sunDir.set(-e * -1, y, -n).normalize(); V.night = sm(.06, -.14, y);
  const day = sm(-.06, .16, y), low = sm(.45, .02, y);
  sun.color.setRGB(1, lerp(.96, .62, low), lerp(.9, .34, low)); sun.intensity = Math.max(2.7 * day * (1 - rain * .75), .0); if (day <= .02) { sun.color.set('#9db8ff'); sun.intensity = .5 * V.night * (1 - rain * .6); }
  hemi.intensity = lerp(.62, .95, day); hemi.color.setRGB(lerp(.32, .78, day), lerp(.42, .88, day), lerp(.8, 1, day)); hemi.groundColor.setRGB(lerp(.16, .52, day), lerp(.17, .5, day), lerp(.24, .42, day));
  airColor(.1, V.sunDir, fogC); fogC.r += .022 * V.night; fogC.g += .032 * V.night; fogC.b += .065 * V.night; const g = fogC.r * .3 + fogC.g * .5 + fogC.b * .2; fogC.lerp(grey.setRGB(g * .74, g * .78, g * .84), rain * .9); scene.fog.color.copy(fogC);
  const f = V.far * (1 - rain * .45) * (1 - V.haze * .6); scene.fog.near = f * .25; scene.fog.far = f * (V.q > 2 ? 1.7 : 1.05);
  skyU.night.value = V.night; skyU.cloud.value = lerp(.27, 1, rain); skyU.gray.value = rain * .85; gl.toneMappingExposure = lerp(.92, 1.25, V.night);
  if (Math.abs(hour - envAt) > .4) { envAt = hour; envSky.material = sky.material; const old = envRT, tm = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; envRT = pm.fromScene(envScene, 0, 1, 9000); gl.toneMapping = tm; scene.environment = envRT.texture; scene.environmentIntensity = V.q > 0 ? .42 : .3; if (old) old.dispose(); }
}
export function follow(p) {                                                    // the shadow box walks with the player, in whole texels so that it does not swim
  const c = sun.shadow.camera, tx = (c.right - c.left) / sun.shadow.mapSize.x, d = V.sunDir.y > .02 ? V.sunDir : V.sunDir.clone().negate(); sun.target.position.set(Math.round(p.x / tx) * tx, Math.round(p.y), Math.round(p.z / tx) * tx); sun.position.copy(sun.target.position).addScaledVector(d, 330); sun.target.updateMatrixWorld(); sky.position.copy(cam.position);
}
export function setFar(m) { V.far = m; cam.far = 9000; cam.updateProjectionMatrix(); }

// ---------- the high quality chain ----------
const FX = {
  uniforms: { tC: { value: null }, tD: { value: null }, sunS: { value: new THREE.Vector3() }, shaft: { value: 0 }, sc: { value: new THREE.Color() }, blur: { value: 0 }, inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, hurt: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tC,tD; uniform vec3 sunS,sc; uniform float shaft,blur; uniform mat4 inv,prev;
  float rn(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  void main(){ float d=texture2D(tD,u).r; vec3 c=texture2D(tC,u).rgb; float j=rn(gl_FragCoord.xy);
    if(blur>0.){ vec4 w=inv*vec4(vec3(u,d)*2.-1.,1.); w/=w.w; vec4 p=prev*w; vec2 v=(u-(p.xy/p.w*.5+.5))*blur; float l=length(v); v*=min(1.,.045/max(l,1e-5)); if(l>.0008){ vec3 a=c; float n=1.; for(int i=0;i<8;i++){ vec2 q=u-v*((float(i)+j)/8.); a+=texture2D(tC,q).rgb; n+=1.; } c=a/n; } }
    if(shaft>0.&&sunS.z>0.){ vec2 s=(sunS.xy-u)/36.; vec2 q=u+s*j; float a=0.,k=1.; for(int i=0;i<36;i++){ a+=step(.99995,texture2D(tD,clamp(q,0.,1.)).r)*k; q+=s; k*=.965; } float r=length((sunS.xy-u)*vec2(1.7,1.)); c+=sc*a/21.*shaft*exp(-r*2.2); }
    gl_FragColor=vec4(c,1.); }`
};
const GRADE = {
  uniforms: { tDiffuse: { value: null }, night: { value: 0 }, warm: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float night,warm,t; void main(){ vec3 c=texture2D(tDiffuse,u).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.12); c=mix(c,c*c*(3.-2.*c),.28);
    c+=mix(vec3(-.008,.004,.018),vec3(0.),smoothstep(0.,.45,l))*(1.+night); c*=mix(vec3(1.),vec3(1.05,1.,.93),smoothstep(.35,1.,l)*(.6+warm)); float v=length(u-.5); c*=1.-v*v*.32; c+=(fract(sin(dot(u+fract(t),vec2(12.9898,78.233)))*43758.5453)-.5)*.012; gl_FragColor=vec4(c,1.); }`
};
export async function makePost() {
  if (V.q < 3) return; const A = './../lib/addons/postprocessing/', [{ EffectComposer }, { RenderPass }, { ShaderPass }, { UnrealBloomPass }, { OutputPass }, { GTAOPass }, { Pass, FullScreenQuad }] = await Promise.all(['EffectComposer', 'RenderPass', 'ShaderPass', 'UnrealBloomPass', 'OutputPass', 'GTAOPass', 'Pass'].map(n => import(A + n + '.js')));
  const s = gl.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(s.x, s.y, THREE.UnsignedIntType) }), co = new EffectComposer(gl, rt);
  class Fx extends Pass { constructor() { super(); this.m = new THREE.ShaderMaterial({ ...FX, depthTest: false, depthWrite: false }); this.q = new FullScreenQuad(this.m); this.pv = new THREE.Matrix4(); this.first = true; }
    render(r, w, rd) { const u = this.m.uniforms, vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.tC.value = rd.texture; u.tD.value = P.depth.depthTexture; u.inv.value.copy(vp).invert(); u.prev.value.copy(this.first ? vp : this.pv); this.pv.copy(vp); this.first = false;
      const p = cam.position.clone().addScaledVector(V.sunDir, 4000).project(cam), f = cam.getWorldDirection(new THREE.Vector3()).dot(V.sunDir); u.sunS.value.set(p.x * .5 + .5, p.y * .5 + .5, f > .1 ? 1 : 0); u.shaft.value = opt('shaft', 1) ? sm(-.03, .1, V.sunDir.y) * sm(.1, .5, f) * (1 - V.rain) * .55 : 0; u.sc.value.copy(sun.color); u.blur.value = opt('blur', 1) && !LESS ? .55 : 0; r.setRenderTarget(this.renderToScreen ? null : w); this.q.render(r); } }
  const P = V.post = { co, depth: null }; const rp = new RenderPass(scene, cam), old = rp.render.bind(rp); rp.render = (r, w, rd, ...a) => { P.depth = rd; old(r, w, rd, ...a); }; co.addPass(rp);
  if (opt('ao', 1)) { const ao = P.ao = new GTAOPass(scene, cam, s.x, s.y); ao.blendIntensity = .85; ao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 }); co.addPass(ao); }
  co.addPass(P.fx = new Fx()); co.addPass(P.bloom = new UnrealBloomPass(new THREE.Vector2(s.x / 2, s.y / 2), .32, .7, .95)); co.addPass(new OutputPass()); co.addPass(P.grade = new ShaderPass(GRADE)); resize();
}
export function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, [1, 1.6, 2, 2][V.q]) * scale * opt('res', 1); gl.setPixelRatio(d); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix();
  if (V.post) { V.post.co.setPixelRatio(d); V.post.co.setSize(w, h); }
}
addEventListener('resize', resize); resize();
let slow = 0, fast = 0;
export function draw(dt, t) {
  skyU.t.value = t; if (V.shake > 0) { V.shake = Math.max(0, V.shake - dt * 1.8); if (!LESS) { const s = V.shake * V.shake * .35; cam.position.x += (Math.random() - .5) * s; cam.position.y += (Math.random() - .5) * s; cam.updateMatrixWorld(); } }
  gl.info.reset(); if (V.post) { V.post.grade.uniforms.night.value = V.night; V.post.grade.uniforms.warm.value = sm(.4, .05, V.sunDir.y) * (1 - V.night); V.post.grade.uniforms.t.value = t % 1; V.post.co.render(dt); } else gl.render(scene, cam);
  // keep it smooth: fewer pixels when frames are slow, more again when there is room
  if (opt('auto', 1) && dt < .5) { if (dt > (TOUCH ? .036 : .026)) { slow += dt; fast = 0; } else { fast += dt; slow = Math.max(0, slow - dt * .5); } if (slow > 1.6 && scale > .55) { scale = Math.max(.55, scale - .12); slow = 0; resize(); } if (fast > 12 && scale < 1) { scale = Math.min(1, scale + .08); fast = 0; resize(); } }
}
