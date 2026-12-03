// DINOSPEAR graphics V01 — one shared "cinema" pass for every three.js game
// gradient sky dome + sun glow · HDR bloom (glow on bright things) · colour grade (contrast, saturation, warm light / cool shade)
// · vignette · film dither · softer sun shadows · cool rim light so characters pop out of the background.
// Follows the lag-fix levels in engine.js (quality.level): 0 everything + MSAA · 1 bloom at ¼ size · 2 sky only · 3 off.
// Turn off: ?fx=0  (or localStorage ds_fx = "0"). Test: window.DS_GFX.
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
const FINAL = `uniform sampler2D tMain; uniform sampler2D tB1; uniform sampler2D tB2; uniform float bloom; uniform float b2;
uniform float sat; uniform float contrast; uniform float vig; uniform vec2 res; uniform float time; uniform float sharp; uniform float fringe; varying vec2 vUv;
void main(){
  vec2 px = 1. / res, q0 = vUv - .5;
  vec3 c = texture2D(tMain, vUv).rgb;
  // V02: crisp edges (unsharp mask from 4 neighbours, limited so it never rings)
  vec3 nb = (texture2D(tMain, vUv + vec2(px.x, 0.)).rgb + texture2D(tMain, vUv - vec2(px.x, 0.)).rgb
           + texture2D(tMain, vUv + vec2(0., px.y)).rgb + texture2D(tMain, vUv - vec2(0., px.y)).rgb) * .25;
  c += clamp((c - nb) * sharp, vec3(-.08), vec3(.08));
  // V02: a hair of lens colour fringe at the very edges only (centre stays sharp)
  float e = dot(q0, q0) * fringe;
  c.r = mix(c.r, texture2D(tMain, vUv - q0 * e).r, step(.0001, e));
  c.b = mix(c.b, texture2D(tMain, vUv + q0 * e).b, step(.0001, e));
  vec3 b = texture2D(tB1, vUv).rgb + texture2D(tB2, vUv).rgb * b2;
  c += b * bloom;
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
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  vec3 c = y > 0. ? mix(mid, top, pow(smoothstep(0., .75, y), .7)) : mix(mid, low, smoothstep(0., -.25, y));
  float s = max(dot(d, sunDir), 0.);
  c += sunCol * (pow(s, 8.) * .35 + pow(s, 64.) * .6 + smoothstep(.9985, .9993, s) * 2.5);   // halo + disc
  if (stars > 0.) { vec3 g = floor(d * 260.); float r = h3(g); c += vec3(smoothstep(.9965, 1., r) * stars * smoothstep(.0, .3, y)); }
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const mk = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

export function install(renderer, scene, sun, quality) {
  if (!renderer || renderer.dsGfx) return renderer && renderer.dsGfx;
  // no quality object given → follow the lag-fix level other engines keep in localStorage (ds_q / ds_gfx_lvl)
  const lsQ = () => { try { const v = localStorage.getItem('ds_q') ?? localStorage.getItem('ds_gfx_lvl'); return v == null ? (PHONE ? 1 : 0) : Math.max(0, Math.min(3, +v | 0)); } catch (e) { return PHONE ? 1 : 0; } };
  const Q = quality || { level: lsQ(), auto: true };
  const G = { on: !OFF, frames: 0, calls: 0, bloom: 0.42, sat: 1.12, contrast: 0.22, vig: 0.28, sky: true, sharp: 0.55, fringe: 0.012, env: true, ver: 'V02' };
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
    if (G.on) {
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
    sat: { value: 1 }, contrast: { value: 0 }, vig: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 }, sharp: { value: 0 }, fringe: { value: 0 } });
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
    const w4 = Math.ceil(w / 4), h4 = Math.ceil(h / 4), w8 = Math.ceil(w / 8), h8 = Math.ceil(h / 8);
    rt.a = newRT(w4, h4); rt.b = newRT(w4, h4); rt.c = newRT(w8, h8); rt.d = newRT(w8, h8);
  }

  // ---- sky dome: replaces the flat background colour with a real gradient sky ----
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0.5, 0.6, 0.4).normalize() }, sunCol: { value: new THREE.Color(1, 0.92, 0.75) }, stars: { value: 0 } };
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
      renderer.setRenderTarget(rt.main); inner(s, c);
      const deep = L === 0;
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
