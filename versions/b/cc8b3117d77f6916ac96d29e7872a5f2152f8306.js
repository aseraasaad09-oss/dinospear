// DINOSPEAR graphics V01 — one shared "cinema" pass for every three.js game
// gradient sky dome + sun glow · HDR bloom (glow on bright things) · colour grade (contrast, saturation, warm light / cool shade)
// · vignette · film dither · softer sun shadows · cool rim light so characters pop out of the background.
// Follows the lag-fix levels in engine.js (quality.level): 0 everything + MSAA · 1 bloom at ¼ size · 2 sky only · 3 off.
// Turn off: ?fx=0  (or localStorage ds_fx = "0"). Test: window.DS_GFX.
// V03: ambient occlusion (soft contact shadows in corners / under feet, level 0) · sun god-rays through gaps (levels 0–1)
// · drifting clouds in the sky · sharper textures at grazing angles (anisotropic) · 2048 sun shadows on desktop.
// Toggles: DS_GFX.ao / .rays / .clouds (numbers, 0 = off). ?ao=0 ?rays=0
import * as THREE from 'three';

const OFF = /[?&]fx=0/.test(location.search) || (() => { try { return localStorage.getItem('ds_fx') === '0'; } catch (e) { return false; } })();
const PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const BRIGHT = `uniform sampler2D tMain; uniform vec2 texel; uniform float threshold; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tMain, vUv + texel * vec2(-1.,-1.)).rgb + texture2D(tMain, vUv + texel * vec2(1.,-1.)).rgb
         + texture2D(tMain, vUv + texel * vec2(-1.,1.)).rgb + texture2D(tMain, vUv + texel * vec2(1.,1.)).rgb;
  c *= .25;
  float l = max(c.r, max(c.g, c.b));
  float k = clamp(l - threshold + .25, 0., .5); k = k * k * 2.;          // soft knee
  float w = max(k, l - threshold) / max(l, 1e-4);
  gl_FragColor = vec4(min(c * w, vec3(8.)), 1.);
}`;
const BLUR = `uniform sampler2D tSrc; uniform vec2 dir; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb * .2270270;
  c += (texture2D(tSrc, vUv + dir * 1.3846153).rgb + texture2D(tSrc, vUv - dir * 1.3846153).rgb) * .3162162;
  c += (texture2D(tSrc, vUv + dir * 3.2307692).rgb + texture2D(tSrc, vUv - dir * 3.2307692).rgb) * .0702702;
  gl_FragColor = vec4(c, 1.);
}`;
// V03: screen-space ambient occlusion from the depth buffer (scalable-AO style, 12 spiral taps, half size)
const AO = `uniform sampler2D tDepth; uniform mat4 proj; uniform mat4 invProj; uniform vec2 res; uniform float radius; uniform float frame; uniform float power; varying vec2 vUv;
vec3 vpos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 p = invProj * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){
  float d = texture2D(tDepth, vUv).x;
  if (d >= .99999) { gl_FragColor = vec4(1.); return; }
  vec2 px = 1. / res; vec3 C = vpos(vUv);
  vec3 dx1 = vpos(vUv + vec2(px.x, 0.)) - C, dx2 = C - vpos(vUv - vec2(px.x, 0.));
  vec3 dy1 = vpos(vUv + vec2(0., px.y)) - C, dy2 = C - vpos(vUv - vec2(0., px.y));
  vec3 N = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
  float persp = 1. - proj[3][3];
  vec2 sc = vec2(proj[0][0], proj[1][1]) * .5 * radius / mix(1., max(-C.z, .05), persp);
  sc = min(sc, vec2(.12));
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy + frame * 5.588, vec2(.06711056, .00583715))));
  float r2 = radius * radius, ao = 0., bias = .012 * mix(1., -C.z, persp * .08);
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + ign) / 12.;
    float a = t * 23.0 + ign * 6.2831;
    vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * t * sc) - C;
    float vv = dot(v, v), vn = dot(v, N);
    float f = max(r2 - vv, 0.);
    ao += f * f * f * max((vn - bias) / (.01 + vv), 0.);
  }
  ao = pow(max(0., 1. - ao * 5. / (r2 * r2 * r2 * 12.)), power);
  gl_FragColor = vec4(vec3(ao), 1.);
}`;
// small depth-aware blur so the AO noise melts away but edges stay clean
const AOBLUR = `uniform sampler2D tSrc; uniform sampler2D tDepth; uniform vec2 px; varying vec2 vUv;
void main(){
  float z0 = texture2D(tDepth, vUv).x, s = 0., w = 0.;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
    vec2 uv = vUv + vec2(float(x), float(y)) * px;
    float k = 1. / (1. + abs(texture2D(tDepth, uv).x - z0) * 4000.);
    s += texture2D(tSrc, uv).r * k; w += k;
  }
  gl_FragColor = vec4(vec3(s / w), 1.);
}`;
// V03: god-rays — only open sky near the sun shines, then it is smeared toward the sun (things in front cut real shafts)
const RAYSRC = `uniform sampler2D tMain; uniform sampler2D tDepth; uniform vec2 sunUv; uniform float aspect; varying vec2 vUv;
void main(){
  float sky = step(.99999, texture2D(tDepth, vUv).x);
  float dd = length((vUv - sunUv) * vec2(aspect, 1.));
  vec3 c = min(texture2D(tMain, vUv).rgb, vec3(3.));
  gl_FragColor = vec4(c * sky * smoothstep(.5, .0, dd), 1.);
}`;
const RAYS = `uniform sampler2D tSrc; uniform vec2 sunUv; uniform float spread; uniform float frame; varying vec2 vUv;
void main(){
  vec2 dlt = (vUv - sunUv) * spread / 36.;
  float j = fract(sin(dot(gl_FragCoord.xy + frame, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 uv = vUv - dlt * j; vec3 acc = vec3(0.); float w = 1., ws = 0.;
  for (int i = 0; i < 36; i++) { acc += texture2D(tSrc, uv).rgb * w; ws += w; w *= .955; uv -= dlt; }
  gl_FragColor = vec4(acc / ws, 1.);
}`;
const FINAL = `uniform sampler2D tMain; uniform sampler2D tB1; uniform sampler2D tB2; uniform float bloom; uniform float b2;
uniform sampler2D tAO; uniform float ao; uniform sampler2D tRays; uniform vec3 raysCol; uniform float dbg;
uniform float sat; uniform float contrast; uniform float vig; uniform vec2 res; uniform float time; uniform float sharp; uniform float fringe; varying vec2 vUv;
void main(){
  vec2 px = 1. / res, q0 = vUv - .5;
  if (dbg > .5) { gl_FragColor = vec4(dbg > 1.5 ? texture2D(tRays, vUv).rgb : texture2D(tAO, vUv).rrr, 1.); return; }   // test views: DS_GFX.dbg = 1 AO, 2 rays
  vec3 c = texture2D(tMain, vUv).rgb;
  // V02: crisp edges (unsharp mask from 4 neighbours, limited so it never rings)
  vec3 nb = (texture2D(tMain, vUv + vec2(px.x, 0.)).rgb + texture2D(tMain, vUv - vec2(px.x, 0.)).rgb
           + texture2D(tMain, vUv + vec2(0., px.y)).rgb + texture2D(tMain, vUv - vec2(0., px.y)).rgb) * .25;
  c += clamp((c - nb) * sharp, vec3(-.08), vec3(.08));
  // V02: a hair of lens colour fringe at the very edges only (centre stays sharp)
  float e = dot(q0, q0) * fringe;
  c.r = mix(c.r, texture2D(tMain, vUv - q0 * e).r, step(.0001, e));
  c.b = mix(c.b, texture2D(tMain, vUv + q0 * e).b, step(.0001, e));
  if (ao > 0.) c *= mix(1., texture2D(tAO, vUv).r, ao);                // V03: contact shadows
  vec3 b = texture2D(tB1, vUv).rgb + texture2D(tB2, vUv).rgb * b2;
  c += b * bloom;
  if (raysCol.r + raysCol.g + raysCol.b > 0.) c += texture2D(tRays, vUv).rgb * raysCol;   // V03: sun shafts
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  c = clamp(gl_FragColor.rgb, 0., 1.);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(vec3(l), c, sat);                                               // richer colour
  c = mix(c, c * c * (3. - 2. * c), contrast);                            // gentle S-curve
  c *= mix(vec3(.97, .99, 1.05), vec3(1.04, 1.0, .95), smoothstep(.15, .85, l));   // cool shade, warm light
  vec2 q = vUv - .5; q.x *= res.x / res.y;
  c *= 1. - vig * smoothstep(.35, 1.05, length(q));                       // vignette
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  float n = fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor.rgb += (n - .5) / 255.;                                    // dither: no banding in the sky
}`;
const SKY_V = 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }';
const SKY_F = `uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunDir; uniform vec3 sunCol; uniform float stars; varying vec3 vDir;
uniform float cloud; uniform vec3 cloudCol; uniform float time;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += vn(p) * a; p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  vec3 c = y > 0. ? mix(mid, top, pow(smoothstep(0., .75, y), .7)) : mix(mid, low, smoothstep(0., -.25, y));
  float s = max(dot(d, sunDir), 0.);
  c += sunCol * (pow(s, 8.) * .35 + pow(s, 64.) * .6 + smoothstep(.9985, .9993, s) * 2.5);   // halo + disc
  if (stars > 0.) { vec3 g = floor(d * 260.); float r = h3(g); c += vec3(smoothstep(.9965, 1., r) * stars * smoothstep(.0, .3, y)); }
  if (cloud > 0. && y > 0.) {                                             // V03: soft drifting clouds, lit from the sun side
    vec2 p = d.xz / (y + .12) * .9 + time * vec2(.012, .004);
    float n = fbm(p), m = smoothstep(.5, .78, n) * smoothstep(.0, .22, y) * cloud;
    float lit = clamp((n - fbm(p + sunDir.xz * .06)) * 6. + .6, 0., 1.);
    vec3 cc = cloudCol * mix(.72, 1.08, lit) + sunCol * pow(s, 5.) * .5;
    c = mix(c, cc, m * .9);
  }
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const mk = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

export function install(renderer, scene, sun, quality, opts = {}) {
  if (!renderer || renderer.dsGfx) return renderer && renderer.dsGfx;
  // no quality object given → follow the lag-fix level other engines keep in localStorage (ds_q / ds_gfx_lvl)
  const lsQ = () => { try { const v = localStorage.getItem('ds_q') ?? localStorage.getItem('ds_gfx_lvl'); return v == null ? (PHONE ? 1 : 0) : Math.max(0, Math.min(3, +v | 0)); } catch (e) { return PHONE ? 1 : 0; } };
  const Q = quality || { level: lsQ(), auto: true };
  const G = { on: !OFF, frames: 0, calls: 0, bloom: 0.42, sat: 1.12, contrast: 0.22, vig: 0.28, sky: true, sharp: 0.55, fringe: 0.012, env: true, ver: 'V03',
    ao: /[?&]ao=0/.test(location.search) ? 0 : 0.85, aoRadius: opts.aoRadius || 0.9, aoPower: opts.aoPower || 2.6, rays: /[?&]rays=0/.test(location.search) ? 0 : 0.55, clouds: 0.8 };
  if (opts.sky === false) G.sky = false;
  renderer.dsGfx = G;
  // sky light is OFF by default: tested in hide.html it turned the warm walls greenish (worse than engine.js's neutral room). Try it with ?env=1
  G.env = /[?&]env=1/.test(location.search);

  // ---- inner (raw) render: engine.js hands it over; any other game gets its render wrapped here ----
  let inner, busy = false;
  if (renderer.dsInner) inner = renderer.dsInner;
  else {
    inner = renderer.render.bind(renderer);
    renderer.render = (s, c) => (busy || !G.on ? inner(s, c) : post(s, c));
  }
  renderer.dsPost = (s, c) => post(s, c);

  // ---- softer, cleaner sun shadows + cool rim light ----
  if (sun && sun.isDirectionalLight) {
    sun.shadow.radius = Math.max(sun.shadow.radius, 2.5);
    if (!sun.shadow.normalBias) sun.shadow.normalBias = 0.025;
    // V03: crisper shadows on desktop at full quality
    if (G.on && !PHONE && (Q.level | 0) === 0 && sun.shadow.mapSize.x < 2048) {
      sun.shadow.mapSize.set(2048, 2048);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
    if (G.on && opts.rim !== false) {
      const rim = new THREE.DirectionalLight(0x9cc8ff, sun.intensity * 0.32);
      rim.position.set(-sun.position.x, sun.position.y * 0.6, -sun.position.z); rim.name = 'dsRim';
      (sun.parent || scene).add(rim); G.rim = rim;
    }
  }

  // ---- fullscreen quad ----
  const quadScene = new THREE.Scene(), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
  const mBright = mk(BRIGHT, { tMain: { value: null }, texel: { value: new THREE.Vector2() }, threshold: { value: 0.92 } });
  const mBlur = mk(BLUR, { tSrc: { value: null }, dir: { value: new THREE.Vector2() } });
  const mFinal = mk(FINAL, { tMain: { value: null }, tB1: { value: null }, tB2: { value: null }, bloom: { value: 0 }, b2: { value: 0 },
    sat: { value: 1 }, contrast: { value: 0 }, vig: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 }, sharp: { value: 0 }, fringe: { value: 0 },
    tAO: { value: null }, ao: { value: 0 }, tRays: { value: null }, raysCol: { value: new THREE.Color(0, 0, 0) }, dbg: { value: 0 } });
  const mAO = mk(AO, { tDepth: { value: null }, proj: { value: new THREE.Matrix4() }, invProj: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() }, radius: { value: 1 }, frame: { value: 0 }, power: { value: 2 } });
  const mAOBlur = mk(AOBLUR, { tSrc: { value: null }, tDepth: { value: null }, px: { value: new THREE.Vector2() } });
  const mRaySrc = mk(RAYSRC, { tMain: { value: null }, tDepth: { value: null }, sunUv: { value: new THREE.Vector2() }, aspect: { value: 1 } });
  const mRays = mk(RAYS, { tSrc: { value: null }, sunUv: { value: new THREE.Vector2() }, spread: { value: 0.9 }, frame: { value: 0 } });
  const sunP = new THREE.Vector3(), sunD = new THREE.Vector3();
  const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); inner(quadScene, ortho); };

  // ---- render targets (rebuilt on resize / quality change) ----
  const rt = {}; let key = '';
  const size = new THREE.Vector2(), vp = new THREE.Vector4(), css = new THREE.Vector2();
  const newRT = (w, h, samples) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: THREE.HalfFloatType, depthBuffer: false });
  function ensure(w, h, L) {
    const k = w + 'x' + h + ':' + (L === 0 && !PHONE ? 4 : 0);
    if (k === key) return; key = k;
    Object.values(rt).forEach(r => r.dispose());
    rt.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: L === 0 && !PHONE ? 4 : 0, depthBuffer: true });
    rt.main.depthTexture = new THREE.DepthTexture(w, h);   // V03: AO + god-rays read the scene depth
    rt.main.depthTexture.type = THREE.UnsignedIntType;
    const w4 = Math.ceil(w / 4), h4 = Math.ceil(h / 4), w8 = Math.ceil(w / 8), h8 = Math.ceil(h / 8), w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2);
    rt.a = newRT(w4, h4); rt.b = newRT(w4, h4); rt.c = newRT(w8, h8); rt.d = newRT(w8, h8);
    rt.ao = newRT(w2, h2); rt.ao2 = newRT(w2, h2); rt.g = newRT(w4, h4); rt.h = newRT(w4, h4);
  }

  // ---- sky dome: replaces the flat background colour with a real gradient sky ----
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0.5, 0.6, 0.4).normalize() }, sunCol: { value: new THREE.Color(1, 0.92, 0.75) }, stars: { value: 0 },
    cloud: { value: 0 }, cloudCol: { value: new THREE.Color(1, 1, 1) }, time: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false }));
  sky.frustumCulled = false; sky.renderOrder = -1e6; sky.name = 'dsSky';
  const hsl = {}, tmp = new THREE.Color();
  function skyFor(s, c) {
    if (!G.sky || !c || !c.isPerspectiveCamera || !s.background || !s.background.isColor) return false;
    const bg = s.background, fog = s.fog && s.fog.color ? s.fog.color : bg;
    bg.getHSL(hsl); const night = hsl.l < 0.16;
    skyU.mid.value.copy(fog).lerp(tmp.setRGB(1, 1, 1), night ? 0.04 : 0.12);                      // bright haze at the horizon
    skyU.top.value.copy(bg).offsetHSL(0, night ? 0.05 : 0.12, night ? -0.06 : -0.16);               // deeper colour overhead
    skyU.low.value.copy(fog).multiplyScalar(0.8);
    skyU.stars.value = night ? 0.9 : 0;
    skyU.cloud.value = G.clouds * (night ? 0.45 : 1);
    if (night) skyU.cloudCol.value.copy(skyU.mid.value).multiplyScalar(1.6); else skyU.cloudCol.value.setRGB(1, 1, 1).lerp(skyU.mid.value, 0.18);
    skyU.time.value = performance.now() / 1000;
    if (sun && sun.isDirectionalLight) { skyU.sunDir.value.subVectors(sun.position, sun.target.position).normalize(); skyU.sunCol.value.copy(sun.color).multiplyScalar(night ? 0.25 : Math.min(1.2, sun.intensity * 0.8)); }
    sky.position.copy(c.position); sky.scale.setScalar(c.far * 0.9); sky.updateMatrixWorld();
    skyLight(s);
    return true;
  }

  // ---- V02: light from the sky itself — shiny/standard materials pick up the sky colour (blue day, orange dusk, dark night)
  // built once from the sky dome (tiny PMREM), rebuilt only when the sky colour really changes (day ↔ night)
  let envKey = '', envRT = null, pmrem = null, envBusy = false;
  const envScene = new THREE.Scene(), envSky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), sky.material);
  envSky.frustumCulled = false; envScene.add(envSky);
  function skyLight(s) {
    if (!G.env || envBusy || (Q.level | 0) >= 2) return;
    const k = skyU.top.value.getHexString() + skyU.mid.value.getHexString() + skyU.low.value.getHexString();
    const mine = envRT && s.environment === envRT.texture;
    if (mine && k === envKey) return;
    if (s.environment && !mine && !s.environment.dsRoom) return;   // the game chose its own lighting → leave it (engine.js's neutral room is tagged dsRoom)
    envBusy = true;
    try {
      pmrem = pmrem || new THREE.PMREMGenerator(renderer);
      // only a hint of the sky colour: half way to neutral grey, so warm walls stay warm (full sky blue turned them green)
      const keep = [skyU.top.value.clone(), skyU.mid.value.clone(), skyU.low.value.clone()];
      [skyU.top.value, skyU.mid.value, skyU.low.value].forEach(c => { const l = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722; c.lerp(tmp.setRGB(l, l, l), 0.55); });
      const old = envRT;
      try { envRT = pmrem.fromScene(envScene, 0, 0.1, 100); } finally { skyU.top.value.copy(keep[0]); skyU.mid.value.copy(keep[1]); skyU.low.value.copy(keep[2]); }
      envKey = k;
      s.environment = envRT.texture; s.environmentIntensity = s.environmentIntensity || 0.35;
      if (old) old.dispose();
    } catch (e) { G.env = false; }
    envBusy = false;
  }

  // V03: textures stay sharp on floors/walls seen at an angle (anisotropic filtering), checked every few seconds for new models
  const tmpV = new THREE.Vector3();
  const maxAniso = Math.min(PHONE ? 4 : 8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
  const TEX = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'bumpMap'];
  function sharpen(s) {
    if (maxAniso <= 1) return;
    s.traverse(o => {
      if (!o.material) return;
      [].concat(o.material).forEach(m => TEX.forEach(k => {
        const t = m[k];
        if (t && t.isTexture && !t.dsAniso && t.anisotropy < maxAniso && t.image && t.generateMipmaps !== false) { t.anisotropy = maxAniso; t.dsAniso = 1; t.needsUpdate = true; }
      }));
    });
  }

  function post(s, c) {
    if (Q.auto && ++G.calls % 120 === 0) Q.level = lsQ();
    const L = Q.level | 0;
    if (!G.on || L >= 3 || !s || !s.isScene) return inner(s, c);
    const withSky = skyFor(s, c);
    if (withSky) s.add(sky);
    try {
      // games that draw parts of the screen (split screen, minimaps, overlays, render-to-texture) keep their raw path
      renderer.getSize(css); renderer.getViewport(vp);
      const partial = renderer.getRenderTarget() || renderer.getScissorTest() || !renderer.autoClear || vp.x !== 0 || vp.y !== 0 || Math.abs(vp.z - css.x) > 1 || Math.abs(vp.w - css.y) > 1;
      if (partial || L >= 2) return inner(s, c);
      busy = true;
      renderer.getDrawingBufferSize(size);
      ensure(size.x, size.y, L);
      if (G.calls % 240 === 1) sharpen(s);
      renderer.setRenderTarget(rt.main); inner(s, c);
      const deep = L === 0;
      const dTex = rt.main.depthTexture, fr = G.frames % 64;
      // V03: ambient occlusion (full quality only)
      let aoOn = deep && G.ao > 0 && c.projectionMatrix;
      if (aoOn) {
        const a = mAO.uniforms;
        a.tDepth.value = dTex; a.proj.value.copy(c.projectionMatrix); a.invProj.value.copy(c.projectionMatrixInverse);
        a.res.value.set(rt.ao.width, rt.ao.height); a.radius.value = G.aoRadius; a.frame.value = fr; a.power.value = G.aoPower;
        draw(mAO, rt.ao);
        mAOBlur.uniforms.tSrc.value = rt.ao.texture; mAOBlur.uniforms.tDepth.value = dTex; mAOBlur.uniforms.px.value.set(1 / rt.ao.width, 1 / rt.ao.height);
        draw(mAOBlur, rt.ao2);
      }
      // V03: god-rays when the sun is up and near the screen
      let raysK = 0;
      if (G.rays > 0 && sun && sun.isDirectionalLight && c.isPerspectiveCamera && sun.intensity > 0.3) {
        sunD.subVectors(sun.position, sun.target.position).normalize();
        if (sunD.y > -0.02) {
          sunP.copy(c.position).addScaledVector(sunD, c.far * 0.5).project(c);
          const sx = sunP.x * 0.5 + 0.5, sy = sunP.y * 0.5 + 0.5;
          const facing = c.getWorldDirection(tmpV).dot(sunD);
          const out = Math.max(0, Math.max(Math.abs(sunP.x), Math.abs(sunP.y)) - 1);
          raysK = facing > 0 ? Math.max(0, 1 - out / 0.6) * Math.min(1, facing * 2.5) : 0;
          if (raysK > 0.01) {
            const r = mRaySrc.uniforms; r.tMain.value = rt.main.texture; r.tDepth.value = dTex; r.sunUv.value.set(sx, sy); r.aspect.value = size.x / size.y;
            draw(mRaySrc, rt.g);
            const q = mRays.uniforms; q.tSrc.value = rt.g.texture; q.sunUv.value.set(sx, sy); q.frame.value = fr; q.spread.value = 0.95;
            draw(mRays, rt.h);
            q.tSrc.value = rt.h.texture; q.spread.value = 0.3; draw(mRays, rt.g);   // second, finer pass → smooth shafts
          }
        }
      }
      mBright.uniforms.tMain.value = rt.main.texture; mBright.uniforms.texel.value.set(1 / size.x, 1 / size.y); draw(mBright, rt.a);
      mBlur.uniforms.tSrc.value = rt.a.texture; mBlur.uniforms.dir.value.set(1 / rt.a.width, 0); draw(mBlur, rt.b);
      mBlur.uniforms.tSrc.value = rt.b.texture; mBlur.uniforms.dir.value.set(0, 1 / rt.a.height); draw(mBlur, rt.a);
      if (deep) {   // a second, wider glow ring
        mBlur.uniforms.tSrc.value = rt.a.texture; mBlur.uniforms.dir.value.set(1.6 / rt.c.width, 0); draw(mBlur, rt.d);
        mBlur.uniforms.tSrc.value = rt.d.texture; mBlur.uniforms.dir.value.set(0, 1.6 / rt.c.height); draw(mBlur, rt.c);
      }
      const u = mFinal.uniforms;
      u.tMain.value = rt.main.texture; u.tB1.value = rt.a.texture; u.tB2.value = rt.c.texture; u.b2.value = deep ? 0.8 : 0;
      u.bloom.value = G.bloom; u.sat.value = G.sat; u.contrast.value = G.contrast; u.vig.value = G.vig;
      u.sharp.value = deep ? G.sharp : G.sharp * 0.6; u.fringe.value = deep && !PHONE ? G.fringe : 0;
      u.res.value.set(size.x, size.y); u.time.value = (G.frames++ % 64) * 7.13;
      u.dbg.value = G.dbg || 0;
      u.tAO.value = rt.ao2.texture; u.ao.value = aoOn ? G.ao : 0;
      u.tRays.value = rt.g.texture;
      if (raysK > 0.01) u.raysCol.value.copy(sun.color).multiplyScalar(G.rays * raysK * Math.min(1.5, sun.intensity * 0.5)); else u.raysCol.value.setRGB(0, 0, 0);
      draw(mFinal, null);
    } finally {
      busy = false;
      if (withSky) s.remove(sky);
    }
  }

  G.set = on => { G.on = on !== false; try { localStorage.setItem('ds_fx', G.on ? '1' : '0'); } catch (e) {} };
  window.DS_GFX = G;
  return G;
}
