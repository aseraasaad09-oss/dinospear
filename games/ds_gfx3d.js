// DINOSPEAR graphics V04 — the shared "cinema" pass for every three.js game, rebuilt from scratch.
// What it draws (in order): scene in HDR → ambient occlusion (soft contact shadows) → distance haze (air between you and far things)
// → physically-based bloom (6-step mip chain, no hard threshold, bright things glow wide and soft) → sun god-rays
// → eye adaptation (the picture slowly opens up in dark places and closes down in bright ones) → filmic tone map
// → colour grade (vibrance, cool shade / warm light, S-curve) → contrast-adaptive sharpening → vignette, film grain, dither → FXAA on phones.
// Also: a new sky dome (sun disc + halo, sunset glow, two cloud layers with silver linings, twinkling stars), softer sun shadows,
// a cool rim light so characters pop, sharper textures at grazing angles.
// Follows the lag-fix levels in engine.js (quality.level): 0 everything + MSAA · 1 lighter (no AO, smaller bloom) · 2 sky only · 3 off.
// Turn off: ?fx=0 (or localStorage ds_fx = "0"). Test: window.DS_GFX — toggles .ao .rays .clouds .haze .adapt .bloom (numbers, 0 = off),
// test views DS_GFX.dbg = 1 AO · 2 rays · 3 bloom · 4 haze · 5 depth. URL: ?ao=0 ?rays=0 ?haze=0 ?adapt=0 ?env=1
// V06: camera motion blur for speed games, opt-in: opts.motion = { k: strength, keep: () => ({ x, y, z, r }) stays sharp, shift: () => metres the world itself moved toward +z }.
//   Full quality only, and off with «less motion» (⚙ or the system setting) or ?mb=0.
// Same API as V01–V03: install(renderer, scene, sun, quality, opts) — opts.sky / opts.rim (false = keep the game's own) / opts.aoRadius / opts.aoPower.
import * as THREE from 'three';

const OFF = /[?&]fx=0/.test(location.search) || (() => { try { return localStorage.getItem('ds_fx') === '0'; } catch (e) { return false; } })();
const PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
const Q0 = k => new RegExp('[?&]' + k + '=0').test(location.search);

// ---------------------------------------------------------------- shaders
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

// bloom down-sample: 13 taps (no blocky shimmer); the first step uses a Karis average so single bright pixels don't sparkle
const DOWN = `uniform sampler2D tSrc; uniform vec2 texel; uniform float first; varying vec2 vUv;
vec3 s(vec2 o){ return texture2D(tSrc, vUv + o * texel).rgb; }
float kw(vec3 c){ return 1. / (1. + max(c.r, max(c.g, c.b))); }
void main(){
  vec3 a = s(vec2(-2., 2.)), b = s(vec2(0., 2.)), c = s(vec2(2., 2.)), d = s(vec2(-2., 0.)), e = s(vec2(0.)), f = s(vec2(2., 0.));
  vec3 g = s(vec2(-2., -2.)), h = s(vec2(0., -2.)), i = s(vec2(2., -2.)), j = s(vec2(-1., 1.)), k = s(vec2(1., 1.)), l = s(vec2(-1., -1.)), m = s(vec2(1., -1.));
  vec3 r;
  if (first > .5) {
    vec3 g0 = (j + k + l + m) * .25, g1 = (a + b + d + e) * .25, g2 = (b + c + e + f) * .25, g3 = (d + e + g + h) * .25, g4 = (e + f + h + i) * .25;
    float w0 = kw(g0) * .5, w1 = kw(g1) * .125, w2 = kw(g2) * .125, w3 = kw(g3) * .125, w4 = kw(g4) * .125;
    r = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
  } else r = e * .125 + (a + c + g + i) * .03125 + (b + d + f + h) * .0625 + (j + k + l + m) * .125;
  r = max(r, vec3(0.));
  if (r.r != r.r || r.g != r.g || r.b != r.b) r = vec3(0.);   // never let a broken pixel spread
  gl_FragColor = vec4(min(r, vec3(64.)), 1.);
}`;
// bloom up-sample: 3×3 tent, added on top of the next bigger step
const UP = `uniform sampler2D tSrc; uniform vec2 texel; uniform float radius; varying vec2 vUv;
void main(){
  vec2 d = texel * radius;
  vec3 c = texture2D(tSrc, vUv).rgb * 4.;
  c += (texture2D(tSrc, vUv + vec2(-d.x, 0.)).rgb + texture2D(tSrc, vUv + vec2(d.x, 0.)).rgb + texture2D(tSrc, vUv + vec2(0., -d.y)).rgb + texture2D(tSrc, vUv + vec2(0., d.y)).rgb) * 2.;
  c += texture2D(tSrc, vUv + vec2(-d.x, -d.y)).rgb + texture2D(tSrc, vUv + vec2(d.x, -d.y)).rgb + texture2D(tSrc, vUv + vec2(-d.x, d.y)).rgb + texture2D(tSrc, vUv + vec2(d.x, d.y)).rgb;
  gl_FragColor = vec4(c / 16., 1.);
}`;
// eye adaptation: average brightness (log) of the smallest bloom step → exposure, eased over time (1×1 ping-pong)
const ADAPT = `uniform sampler2D tSrc; uniform sampler2D tPrev; uniform float rate; uniform float key; varying vec2 vUv;
void main(){
  float s = 0., ws = 0.;
  for (int x = 0; x < 5; x++) for (int y = 0; y < 5; y++) {
    vec2 uv = (vec2(float(x), float(y)) + .5) / 5.;
    float w = 1.2 - length(uv - .5);                       // the middle of the screen counts more
    s += log(max(dot(textureLod(tSrc, mix(vec2(.5), uv, .85), 0.).rgb, vec3(.2126, .7152, .0722)), 1e-3)) * w; ws += w;
  }
  float target = clamp(pow(key / exp(s / ws), .38), .8, 1.32);
  float prev = texture2D(tPrev, vec2(.5)).r;
  gl_FragColor = vec4(prev <= 0. || prev != prev ? target : mix(prev, target, rate), 0., 0., 1.);
}`;
// ambient occlusion from the depth buffer (scalable-AO style, spiral taps, half size)
const AO = `uniform sampler2D tDepth; uniform mat4 proj; uniform mat4 invProj; uniform vec2 res; uniform float radius; uniform float frame; uniform float power; varying vec2 vUv;
vec3 vpos(vec2 uv){ float d = textureLod(tDepth, uv, 0.).x; vec4 p = invProj * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){
  if (texture2D(tDepth, vUv).x >= .99999) { gl_FragColor = vec4(1.); return; }
  vec2 px = 1. / res; vec3 C = vpos(vUv);
  vec3 dx1 = vpos(vUv + vec2(px.x, 0.)) - C, dx2 = C - vpos(vUv - vec2(px.x, 0.));
  vec3 dy1 = vpos(vUv + vec2(0., px.y)) - C, dy2 = C - vpos(vUv - vec2(0., px.y));
  vec3 N = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
  float persp = 1. - proj[3][3];
  vec2 sc = min(vec2(proj[0][0], proj[1][1]) * .5 * radius / mix(1., max(-C.z, .05), persp), vec2(.12));
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy + frame * 5.588, vec2(.06711056, .00583715))));
  float r2 = radius * radius, ao = 0., bias = .01 * mix(1., -C.z, persp * .08);
  for (int i = 0; i < 16; i++) {
    float t = (float(i) + ign) / 16.;
    float a = t * 29.0 + ign * 6.2831;
    vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * t * sc) - C;
    float vv = dot(v, v), vn = dot(v, N), f = max(r2 - vv, 0.);
    ao += f * f * f * max((vn - bias) / (.01 + vv), 0.);
  }
  float A = pow(max(0., 1. - ao * 5. / (r2 * r2 * r2 * 16.)), power);
  float fade = persp > .5 ? 1. - smoothstep(radius * 22., radius * 45., -C.z) : 1.;   // far away (mountains, skyline) → no AO: no dark lines on far edges
  gl_FragColor = vec4(vec3(mix(1., A, fade)), 1.);
}`;
// AO clean-up: blur that respects depth edges (linear depth, so far and near behave the same)
const AOBLUR = `uniform sampler2D tSrc; uniform sampler2D tDepth; uniform vec2 px; uniform float near; uniform float far; uniform float persp; varying vec2 vUv;
float lz(float d){ return persp > .5 ? near * far / (far - d * (far - near)) : near + d * (far - near); }
void main(){
  float z0 = lz(texture2D(tDepth, vUv).x), s = 0., w = 0.;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
    vec2 uv = vUv + vec2(float(x), float(y)) * px;
    float k = exp(-abs(lz(textureLod(tDepth, uv, 0.).x) - z0) / (z0 * .04 + .02));
    s += textureLod(tSrc, uv, 0.).r * k; w += k;
  }
  gl_FragColor = vec4(vec3(s / max(w, 1e-4)), 1.);
}`;
// god-rays: only open sky near the sun shines, then it is smeared toward the sun (things in front cut real shafts)
const RAYSRC = `uniform sampler2D tMain; uniform sampler2D tDepth; uniform vec2 sunUv; uniform float aspect; varying vec2 vUv;
void main(){
  float sky = step(.99999, texture2D(tDepth, vUv).x);
  float dd = length((vUv - sunUv) * vec2(aspect, 1.));
  gl_FragColor = vec4(min(texture2D(tMain, vUv).rgb, vec3(3.)) * sky * smoothstep(.55, .0, dd), 1.);
}`;
const RAYS = `uniform sampler2D tSrc; uniform vec2 sunUv; uniform float spread; uniform float frame; varying vec2 vUv;
void main(){
  vec2 dlt = (vUv - sunUv) * spread / 32.;
  float j = fract(sin(dot(gl_FragCoord.xy + frame, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 uv = vUv - dlt * j; vec3 acc = vec3(0.); float w = 1., ws = 0.;
  for (int i = 0; i < 32; i++) { acc += textureLod(tSrc, uv, 0.).rgb * w; ws += w; w *= .95; uv -= dlt; }
  gl_FragColor = vec4(acc / ws, 1.);
}`;
// final: everything comes together here and leaves already tone-mapped and in sRGB (so FXAA can run after it)
const FINAL = `uniform sampler2D tMain; uniform sampler2D tDepth; uniform sampler2D tBloom; uniform sampler2D tAO; uniform sampler2D tRays; uniform sampler2D tExp;
uniform vec2 res; uniform float time; uniform float dbg;
uniform float bloomMix; uniform float bloomGlow; uniform float levels; uniform float ao; uniform vec3 raysCol;
uniform float haze; uniform float hzDensity; uniform vec3 hzTop; uniform vec3 hzMid; uniform mat4 invProj; uniform mat4 camWorld;
uniform float sharp; uniform float fringe; uniform float expo; uniform float useExp; uniform float tm; uniform float srgb;
uniform float sat; uniform float contrast; uniform float vig; uniform float grain; uniform float warm; varying vec2 vUv;
vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + .0245786) - .000090537; vec3 b = v * (.983729 * v + .4329510) + .238081; return a / b; }
vec3 acesTM(vec3 c){
  const mat3 I = mat3(vec3(.59719, .07600, .02840), vec3(.35458, .90834, .13383), vec3(.04823, .01566, .83777));
  const mat3 O = mat3(vec3(1.60475, -.10208, -.00327), vec3(-.53108, 1.10813, -.07276), vec3(-.07367, -.00605, 1.07602));
  return clamp(O * RRTAndODTFit(I * (c / .6)), 0., 1.);
}
vec3 neutralTM(vec3 c){
  float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? x - 6.25 * x * x : .04;
  float peak = max(c.r, max(c.g, c.b)); if (peak < .76) return c;
  float d = .24, np = 1. - d * d / (peak + d - .76); c *= np / peak;
  return mix(c, vec3(np), 1. - 1. / (.15 * (peak - np) + 1.));
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float luma(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
void main(){
  vec2 px = 1. / res, q0 = vUv - .5;
  float dep = texture2D(tDepth, vUv).x;
  vec3 c = texture2D(tMain, vUv).rgb;
  // contrast-adaptive sharpening: strong on soft detail, nothing on edges that are already hard (no halos)
  vec3 n = texture2D(tMain, vUv + vec2(0., px.y)).rgb, s = texture2D(tMain, vUv - vec2(0., px.y)).rgb;
  vec3 e = texture2D(tMain, vUv + vec2(px.x, 0.)).rgb, w = texture2D(tMain, vUv - vec2(px.x, 0.)).rgb;
  vec3 mn = min(c, min(min(n, s), min(e, w))), mx = max(c, max(max(n, s), max(e, w)));
  vec3 amp = sqrt(clamp(min(mn, 1. - mx) / max(mx, vec3(1e-4)), 0., 1.));
  vec3 wt = -amp * sharp * .2;
  c = max((c + (n + s + e + w) * wt) / (1. + 4. * wt), vec3(0.));
  if (fringe > 0.) {                                                      // a hair of lens colour fringe at the very edges
    float k = dot(q0, q0) * fringe;
    c.r = texture2D(tMain, vUv - q0 * k).r; c.b = texture2D(tMain, vUv + q0 * k).b;
  }
  float aoV = texture2D(tAO, vUv).r;
  if (ao > 0.) c *= mix(1., aoV, ao);                                    // contact shadows
  float hz = 0.;
  if (haze > 0. && dep < .99999) {                                       // air between you and far things
    vec4 vp = invProj * vec4(vec3(vUv, dep) * 2. - 1., 1.); vp.xyz /= vp.w;
    vec3 dir = normalize(mat3(camWorld) * vp.xyz);
    hz = haze * (1. - exp(-length(vp.xyz) * hzDensity));
    c = mix(c, mix(hzMid, hzTop, smoothstep(-.05, .6, dir.y)), hz);
  }
  vec3 B = texture2D(tBloom, vUv).rgb / levels;
  c = mix(c, B, bloomMix) + max(B - .9, vec3(0.)) * bloomGlow;            // soft glow everywhere + strong glow on bright things
  vec3 ry = texture2D(tRays, vUv).rgb;
  c += ry * raysCol;                                                      // sun shafts
  if (dbg > .5) {
    vec3 v = dbg < 1.5 ? vec3(aoV) : dbg < 2.5 ? ry : dbg < 3.5 ? B : dbg < 4.5 ? vec3(hz) : vec3(pow(dep, 64.));
    gl_FragColor = vec4(toSRGB(clamp(v, 0., 1.)), 1.); return;
  }
  c *= expo * (useExp > .5 ? texture2D(tExp, vec2(.5)).r : 1.);           // eye adaptation
  c = tm > 5.5 && tm < 6.5 || tm > 3.5 && tm < 4.5 ? acesTM(c) : tm > 6.5 ? clamp(neutralTM(c), 0., 1.) : tm > 1.5 ? c / (1. + c) : clamp(c, 0., 1.);
  float l = luma(c), cs = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = clamp(mix(vec3(l), c, 1. + (sat - 1.) * (1. - cs) * 1.6), 0., 1.);  // vibrance: dull colours gain, strong ones stay
  c *= mix(vec3(1. - .03 * warm, 1. - .01 * warm, 1. + .05 * warm), vec3(1. + .04 * warm, 1., 1. - .05 * warm), smoothstep(.1, .85, l));   // cool shade, warm light
  if (srgb > .5) c = toSRGB(c);
  c = mix(c, c * c * (3. - 2. * c), contrast);                            // gentle S-curve
  vec2 q = q0; q.x *= res.x / res.y;
  c *= 1. - vig * smoothstep(.4, 1.1, length(q));                         // vignette
  float h = fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453);
  float lp = luma(c);
  c += (h - .5) * (grain * (1. - abs(lp * 2. - 1.)) + 1. / 255.);         // film grain in the mid-tones + dither (no banding)
  gl_FragColor = vec4(c, 1.);
}`;
// motion blur: every pixel is smeared along the way it moved since the last picture (from depth + last camera); the player stays sharp
const MOTION = `uniform sampler2D tSrc; uniform sampler2D tDepth; uniform mat4 invVP; uniform mat4 prevVP; uniform vec3 shift; uniform vec4 keep; uniform float k; varying vec2 vUv;
vec3 at(vec2 uv){ vec4 q = invVP * vec4(vec3(uv, textureLod(tDepth, uv, 0.).x) * 2. - 1., 1.); return q.xyz / q.w; }
bool own(vec3 p){ return keep.w > 0. && distance(p, keep.xyz) < keep.w; }
void main(){
  vec3 p = at(vUv), c = texture2D(tSrc, vUv).rgb;
  vec4 o = prevVP * vec4(p - shift, 1.);
  if (own(p) || o.w <= 0.) { gl_FragColor = vec4(c, 1.); return; }
  vec2 v = (vUv - (o.xy / o.w * .5 + .5)) * k; float l = length(v); if (l > .05) v *= .05 / l;
  if (l < .0006) { gl_FragColor = vec4(c, 1.); return; }
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), w = 1.;
  for (int i = 0; i < 10; i++) { vec2 uv = vUv + v * ((float(i) + j) / 10. - .5); if (!own(at(uv))) { c += textureLod(tSrc, uv, 0.).rgb; w += 1.; } }
  gl_FragColor = vec4(c / w, 1.);
}`;
// FXAA (phones / no MSAA): smooths jagged edges in one cheap pass
const FXAA = `uniform sampler2D tSrc; uniform vec2 px; varying vec2 vUv;
void main(){
  vec3 nw = texture2D(tSrc, vUv + vec2(-1., -1.) * px).rgb, ne = texture2D(tSrc, vUv + vec2(1., -1.) * px).rgb;
  vec3 sw = texture2D(tSrc, vUv + vec2(-1., 1.) * px).rgb, se = texture2D(tSrc, vUv + vec2(1., 1.) * px).rgb, m = texture2D(tSrc, vUv).rgb;
  vec3 L = vec3(.299, .587, .114);
  float lnw = dot(nw, L), lne = dot(ne, L), lsw = dot(sw, L), lse = dot(se, L), lm = dot(m, L);
  float lmin = min(lm, min(min(lnw, lne), min(lsw, lse))), lmax = max(lm, max(max(lnw, lne), max(lsw, lse)));
  if (lmax - lmin < max(.0312, lmax * .125)) { gl_FragColor = vec4(m, 1.); return; }
  vec2 dir = vec2(-((lnw + lne) - (lsw + lse)), (lnw + lsw) - (lne + lse));
  float red = max((lnw + lne + lsw + lse) * .03125, 1. / 128.);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), vec2(-8.), vec2(8.)) * px;
  vec3 A = .5 * (texture2D(tSrc, vUv + dir * (1. / 3. - .5)).rgb + texture2D(tSrc, vUv + dir * (2. / 3. - .5)).rgb);
  vec3 B = A * .5 + .25 * (texture2D(tSrc, vUv - dir * .5).rgb + texture2D(tSrc, vUv + dir * .5).rgb);
  float lb = dot(B, L);
  gl_FragColor = vec4(lb < lmin || lb > lmax ? A : B, 1.);
}`;
// sky dome: keeps each game's own colours (from scene.background / fog) and adds sun, sunset, clouds and stars
const SKY_V = 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }';
const SKY_F = `uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunDir; uniform vec3 sunCol; uniform float stars; uniform float night;
uniform float cloud; uniform vec3 cloudCol; uniform float time; varying vec3 vDir;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += vn(p) * a; p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
void main(){
  vec3 d = normalize(vDir); float y = d.y, mu = dot(d, sunDir), s = max(mu, 0.);
  vec3 c = y > 0. ? mix(mid, top, pow(smoothstep(0., .8, y), .6)) : mix(mid, low, smoothstep(0., -.2, y));
  c += mid * .16 * exp(-abs(y) * 14.);                                    // bright band at the horizon
  float lowSun = (1. - smoothstep(0., .35, sunDir.y)) * step(-.15, sunDir.y) * (1. - night);
  c = mix(c, c * vec3(1.35, .85, .62) + vec3(.10, .03, 0.), lowSun * exp(-max(y, 0.) * 5.) * pow(.5 + .5 * mu, 3.) * .85);   // sunset glow on the sun side
  float g = .76, hg = (1. - g * g) / pow(1. + g * g - 2. * g * mu, 1.5) / 12.566;
  c += sunCol * (hg * .12 + pow(s, 6.) * .18);                            // halo around the sun
  float disc = smoothstep(.99955, .9997, mu), limb = .6 + .4 * sqrt(max(0., 1. - (1. - mu) / .00045));
  c += sunCol * disc * limb * mix(4., .35, night);                         // sun disc (moon-dim at night)
  if (stars > 0.) { vec3 g3 = floor(d * 300.); float r = h3(g3); c += vec3(smoothstep(.997, 1., r) * stars * (.6 + .4 * sin(time * 2. + r * 60.)) * smoothstep(0., .25, y)); }
  if (cloud > 0. && y > 0.) {                                             // two drifting cloud layers, lit from the sun side, silver edges
    vec2 p = d.xz / (y + .1), wnd = time * vec2(.010, .004);
    float n1 = fbm(p * .7 + wnd), n2 = fbm(p * 1.9 - wnd * 1.6 + 7.);
    float dens = smoothstep(.48, .80, n1 * .75 + n2 * .35) * smoothstep(0., .25, y) * cloud;
    float lit = clamp((n1 - fbm(p * .7 + wnd + sunDir.xz * .08)) * 5. + .55, 0., 1.);
    vec3 cc = cloudCol * mix(.62, 1.12, lit) + sunCol * pow(s, 4.) * (.35 + .6 * (1. - dens));
    c = mix(c, cc, dens * .92);
  }
  gl_FragColor = vec4(max(c, vec3(0.)), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const mk = (frag, uniforms, extra) => new THREE.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false }, extra || {}));
const TM = { [THREE.NoToneMapping]: 0, [THREE.LinearToneMapping]: 1, [THREE.ReinhardToneMapping]: 2, [THREE.CineonToneMapping]: 2, [THREE.ACESFilmicToneMapping]: 4, [THREE.AgXToneMapping]: 6, [THREE.NeutralToneMapping]: 7 };

export function install(renderer, scene, sun, quality, opts = {}) {
  if (!renderer || renderer.dsGfx) return renderer && renderer.dsGfx;
  // no quality object given → follow the lag-fix level other engines keep in localStorage (ds_q / ds_gfx_lvl)
  const lsQ = () => { try { const v = localStorage.getItem('ds_gq') ?? localStorage.getItem('ds_gfx_lvl'); return v == null ? (PHONE ? 1 : 0) : Math.max(0, Math.min(3, +v | 0)); } catch (e) { return PHONE ? 1 : 0; } };
  const Q = quality || { level: lsQ(), auto: true };
  const G = { ver: 'V04', on: !OFF, frames: 0, calls: 0, sky: opts.sky !== false, dbg: 0,
    bloom: 0.42,            // kept from V01–V03 (g3d_kit sets it): ×0.12 = how much soft glow covers the picture, ×1.1 = glow on bright things
    sat: 1.14, contrast: 0.18, vig: 0.26, warm: 1, grain: 0, sharp: 0.6, fringe: 0.010,
    ao: Q0('ao') ? 0 : 0.9, aoRadius: opts.aoRadius || 0.9, aoPower: opts.aoPower || 2.4,
    rays: Q0('rays') ? 0 : 0.55, clouds: 0.85, haze: Q0('haze') ? 0 : 0.32, adapt: Q0('adapt') ? 0 : 1, key: 0.34,
    env: /[?&]env=1/.test(location.search) };   // sky light stays opt-in: in hide.html a full sky light turned warm walls greenish
  renderer.dsGfx = G;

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
    if (G.on && !PHONE && (Q.level | 0) === 0 && sun.shadow.mapSize.x < 2048) {
      sun.shadow.mapSize.set(2048, 2048);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
    if (G.on && opts.rim !== false) {
      const rim = new THREE.DirectionalLight(0x9cc8ff, sun.intensity * 0.3);
      rim.position.set(-sun.position.x, sun.position.y * 0.6, -sun.position.z); rim.name = 'dsRim';
      (sun.parent || scene).add(rim); G.rim = rim;
    }
  }

  // ---- fullscreen quad + passes ----
  const quadScene = new THREE.Scene(), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
  const V2 = () => ({ value: new THREE.Vector2() }), T0 = () => ({ value: null }), F = v => ({ value: v });
  const mDown = mk(DOWN, { tSrc: T0(), texel: V2(), first: F(0) });
  const mUp = mk(UP, { tSrc: T0(), texel: V2(), radius: F(1) }, { blending: THREE.AdditiveBlending, transparent: true });
  const mAdapt = mk(ADAPT, { tSrc: T0(), tPrev: T0(), rate: F(0.05), key: F(0.34) });
  const mAO = mk(AO, { tDepth: T0(), proj: F(new THREE.Matrix4()), invProj: F(new THREE.Matrix4()), res: V2(), radius: F(1), frame: F(0), power: F(2) });
  const mAOBlur = mk(AOBLUR, { tSrc: T0(), tDepth: T0(), px: V2(), near: F(0.1), far: F(100), persp: F(1) });
  const mRaySrc = mk(RAYSRC, { tMain: T0(), tDepth: T0(), sunUv: V2(), aspect: F(1) });
  const mRays = mk(RAYS, { tSrc: T0(), sunUv: V2(), spread: F(0.9), frame: F(0) });
  const mFinal = mk(FINAL, { tMain: T0(), tDepth: T0(), tBloom: T0(), tAO: T0(), tRays: T0(), tExp: T0(), res: V2(), time: F(0), dbg: F(0),
    bloomMix: F(0), bloomGlow: F(0), levels: F(1), ao: F(0), raysCol: F(new THREE.Color(0, 0, 0)),
    haze: F(0), hzDensity: F(0.01), hzTop: F(new THREE.Color()), hzMid: F(new THREE.Color()), invProj: F(new THREE.Matrix4()), camWorld: F(new THREE.Matrix4()),
    sharp: F(0), fringe: F(0), expo: F(1), useExp: F(0), tm: F(4), srgb: F(1), sat: F(1), contrast: F(0), vig: F(0), grain: F(0), warm: F(1) });
  const mMotion = mk(MOTION, { tSrc: T0(), tDepth: T0(), invVP: F(new THREE.Matrix4()), prevVP: F(new THREE.Matrix4()), shift: F(new THREE.Vector3()), keep: F(new THREE.Vector4()), k: F(1) });
  const still = matchMedia('(prefers-reduced-motion: reduce)'), VP = new THREE.Matrix4(); let lastCam = null;
  G.motion = opts.motion && !Q0('mb') ? opts.motion.k || 1 : 0;
  const mFXAA = mk(FXAA, { tSrc: T0(), px: V2() });
  const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); inner(quadScene, ortho); };

  // ---- render targets (rebuilt on resize / quality change) ----
  const rt = { mips: [], exp: [] }; let key = '', expI = 0;
  const size = new THREE.Vector2(), vp = new THREE.Vector4(), css = new THREE.Vector2();
  const hdr = (w, h) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: THREE.HalfFloatType, depthBuffer: false });
  const disposeAll = () => { [rt.main, rt.mb, rt.ao, rt.ao2, rt.g, rt.h, rt.ldr].concat(rt.mips, rt.exp).forEach(r => r && r.dispose()); rt.mips = []; rt.exp = []; };
  function ensure(w, h, L) {
    const msaa = PHONE ? (L === 0 ? 2 : 0) : 4;   // V05: no film grain (looked like an old TV), real anti-aliasing on every computer level
    const k = w + 'x' + h + ':' + msaa + ':' + L;
    if (k === key) return; key = k;
    disposeAll();
    rt.msaa = msaa;
    rt.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaa, depthBuffer: true });
    rt.main.depthTexture = new THREE.DepthTexture(w, h); rt.main.depthTexture.type = THREE.UnsignedIntType;
    rt.mb = L === 0 && G.motion > 0 ? hdr(w, h) : null; lastCam = null;
    const nm = L === 0 ? 6 : 5;   // bloom steps: ½ → 1/64 (1/32 on the lighter level)
    for (let i = 1; i <= nm; i++) rt.mips.push(hdr(Math.ceil(w / 2 ** i), Math.ceil(h / 2 ** i)));
    rt.exp = [hdr(1, 1), hdr(1, 1)];
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), w4 = Math.ceil(w / 4), h4 = Math.ceil(h / 4);
    rt.ao = hdr(w2, h2); rt.ao2 = hdr(w2, h2); rt.g = hdr(w4, h4); rt.h = hdr(w4, h4);
    rt.ldr = msaa ? null : new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });   // FXAA input
  }
  // tiny white / black stand-ins so the final pass never reads a stale texture
  const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;

  // ---- sky dome: replaces the flat background colour with a real sky ----
  const skyU = { top: F(new THREE.Color()), mid: F(new THREE.Color()), low: F(new THREE.Color()),
    sunDir: F(new THREE.Vector3(0.5, 0.6, 0.4).normalize()), sunCol: F(new THREE.Color(1, 0.92, 0.75)), stars: F(0), night: F(0),
    cloud: F(0), cloudCol: F(new THREE.Color(1, 1, 1)), time: F(0) };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false }));
  sky.frustumCulled = false; sky.renderOrder = -1e6; sky.name = 'dsSky';
  const hsl = {}, tmp = new THREE.Color();
  function skyFor(s, c) {
    if (!G.sky || !c || !c.isPerspectiveCamera || !s.background || !s.background.isColor) return false;
    const bg = s.background, fog = s.fog && s.fog.color ? s.fog.color : bg;
    bg.getHSL(hsl); const night = hsl.l < 0.16;
    skyU.mid.value.copy(fog).lerp(tmp.setRGB(1, 1, 1), night ? 0.04 : 0.12);
    skyU.top.value.copy(bg).offsetHSL(0, night ? 0.05 : 0.12, night ? -0.06 : -0.16);
    skyU.low.value.copy(fog).multiplyScalar(0.8);
    skyU.stars.value = night ? 0.9 : 0; skyU.night.value = night ? 1 : 0;
    skyU.cloud.value = G.clouds * (night ? 0.45 : 1);
    if (night) skyU.cloudCol.value.copy(skyU.mid.value).multiplyScalar(1.6); else skyU.cloudCol.value.setRGB(1, 1, 1).lerp(skyU.mid.value, 0.18);
    skyU.time.value = performance.now() / 1000;
    if (sun && sun.isDirectionalLight) { skyU.sunDir.value.subVectors(sun.position, sun.target.position).normalize(); skyU.sunCol.value.copy(sun.color).multiplyScalar(night ? 0.25 : Math.min(1.2, sun.intensity * 0.8)); }
    sky.position.copy(c.position); sky.scale.setScalar(c.far * 0.9); sky.updateMatrixWorld();
    skyLight(s);
    return true;
  }

  // ---- optional light from the sky itself (?env=1): a hint of the sky colour on shiny materials, rebuilt only when the sky changes
  let envKey = '', envRT = null, pmrem = null, envBusy = false;
  const envScene = new THREE.Scene(), envSky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), sky.material);
  envSky.frustumCulled = false; envScene.add(envSky);
  function skyLight(s) {
    if (!G.env || envBusy || (Q.level | 0) >= 2) return;
    const k = skyU.top.value.getHexString() + skyU.mid.value.getHexString() + skyU.low.value.getHexString();
    const mine = envRT && s.environment === envRT.texture;
    if (mine && k === envKey) return;
    if (s.environment && !mine && !s.environment.dsRoom) return;   // the game chose its own lighting → leave it
    envBusy = true;
    try {
      pmrem = pmrem || new THREE.PMREMGenerator(renderer);
      const keep = [skyU.top.value.clone(), skyU.mid.value.clone(), skyU.low.value.clone()];
      [skyU.top.value, skyU.mid.value, skyU.low.value].forEach(c => { const l = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722; c.lerp(tmp.setRGB(l, l, l), 0.55); });
      const old = envRT;
      try { envRT = pmrem.fromScene(envScene, 0, 0.1, 100); } finally { skyU.top.value.copy(keep[0]); skyU.mid.value.copy(keep[1]); skyU.low.value.copy(keep[2]); }
      envKey = k; s.environment = envRT.texture; s.environmentIntensity = s.environmentIntensity || 0.35;
      if (old) old.dispose();
    } catch (e) { G.env = false; }
    envBusy = false;
  }

  // ---- textures stay sharp on floors/walls seen at an angle (anisotropic), checked every few seconds for new models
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

  const sunP = new THREE.Vector3(), sunD = new THREE.Vector3(), tmpV = new THREE.Vector3();
  let lastT = performance.now();

  function post(s, c) {
    if (Q.auto && ++G.calls % 120 === 0) Q.level = lsQ(); else if (!Q.auto) G.calls++;
    const L = Q.level | 0;
    if (!G.on || L >= 3 || !s || !s.isScene) return inner(s, c);
    const withSky = skyFor(s, c);
    if (withSky) s.add(sky);
    const autoClear = renderer.autoClear;
    try {
      // games that draw parts of the screen (split screen, minimaps, overlays, render-to-texture) keep their raw path
      renderer.getSize(css); renderer.getViewport(vp);
      const partial = renderer.getRenderTarget() || renderer.getScissorTest() || !autoClear || vp.x !== 0 || vp.y !== 0 || Math.abs(vp.z - css.x) > 1 || Math.abs(vp.w - css.y) > 1;
      if (partial || L >= 2) return inner(s, c);
      busy = true;
      renderer.getDrawingBufferSize(size);
      ensure(size.x, size.y, L);
      if (G.calls % 240 === 1) sharpen(s);
      const now = performance.now(), dt = Math.min(0.25, (now - lastT) / 1000); lastT = now;
      renderer.setRenderTarget(rt.main); inner(s, c);
      const deep = L === 0, dTex = rt.main.depthTexture, fr = G.frames % 64;
      const persp = !!c.isPerspectiveCamera;

      // motion blur (full quality only)
      let pic = rt.main.texture;
      if (rt.mb && persp) {
        VP.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
        const m = mMotion.uniforms, moved = opts.motion.shift ? opts.motion.shift() : 0, stop = still.matches || document.documentElement.classList.contains('dsLess');
        if (lastCam === c && !stop && dt < 0.1) {
          const kp = opts.motion.keep && opts.motion.keep();
          m.tSrc.value = pic; m.tDepth.value = dTex; m.invVP.value.copy(VP).invert(); m.shift.value.set(0, 0, moved);
          if (kp) m.keep.value.set(kp.x, kp.y, kp.z, kp.r); else m.keep.value.w = 0;
          m.k.value = G.motion * Math.min(1.5, 0.012 / Math.max(dt, 0.004));   // the shutter stays open the same time at any frame rate
          draw(mMotion, rt.mb); pic = rt.mb.texture;
        }
        m.prevVP.value.copy(VP); lastCam = c;
      }

      // ambient occlusion (full quality only)
      const aoOn = deep && G.ao > 0 && !!c.projectionMatrix;
      if (aoOn) {
        const a = mAO.uniforms;
        a.tDepth.value = dTex; a.proj.value.copy(c.projectionMatrix); a.invProj.value.copy(c.projectionMatrixInverse);
        a.res.value.set(rt.ao.width, rt.ao.height); a.radius.value = G.aoRadius; a.frame.value = fr; a.power.value = G.aoPower;
        draw(mAO, rt.ao);
        const b = mAOBlur.uniforms; b.tSrc.value = rt.ao.texture; b.tDepth.value = dTex; b.px.value.set(1 / rt.ao.width, 1 / rt.ao.height);
        b.near.value = c.near || 0.1; b.far.value = c.far || 100; b.persp.value = persp ? 1 : 0;
        draw(mAOBlur, rt.ao2);
      }

      // bloom: down the chain, then back up adding every step
      const M = rt.mips, n = M.length;
      let src = pic, sw = size.x, sh = size.y;
      for (let i = 0; i < n; i++) {
        const u = mDown.uniforms; u.tSrc.value = src; u.texel.value.set(1 / sw, 1 / sh); u.first.value = i === 0 ? 1 : 0;
        draw(mDown, M[i]); src = M[i].texture; sw = M[i].width; sh = M[i].height;
      }
      // eye adaptation reads the smallest step before the way back up touches it
      const adaptOn = G.adapt > 0;
      if (adaptOn) {
        const a = mAdapt.uniforms, prev = rt.exp[expI], next = rt.exp[expI ^ 1];
        a.tSrc.value = M[n - 1].texture; a.tPrev.value = prev.texture; a.rate.value = 1 - Math.exp(-dt * 1.6); a.key.value = G.key;
        draw(mAdapt, next); expI ^= 1;
      }
      renderer.autoClear = false;
      for (let i = n - 1; i > 0; i--) {
        const u = mUp.uniforms; u.tSrc.value = M[i].texture; u.texel.value.set(1 / M[i].width, 1 / M[i].height); u.radius.value = 1;
        draw(mUp, M[i - 1]);
      }
      renderer.autoClear = autoClear;

      // god-rays when the sun is up and near the screen
      let raysK = 0;
      if (G.rays > 0 && sun && sun.isDirectionalLight && persp && sun.intensity > 0.3) {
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

      G.state = { level: L, motion: pic !== rt.main.texture, msaa: rt.msaa, ao: aoOn, rays: +raysK.toFixed(2), bloomSteps: n, fxaa: !!rt.ldr, haze: G.haze > 0 && withSky && persp };
      // final
      const u = mFinal.uniforms;
      u.tMain.value = pic; u.tDepth.value = dTex; u.tBloom.value = M[0].texture; u.levels.value = n;
      u.bloomMix.value = Math.min(0.12, G.bloom * 0.12); u.bloomGlow.value = G.bloom * 1.1;
      u.tAO.value = aoOn ? rt.ao2.texture : white; u.ao.value = aoOn ? G.ao : 0;
      u.tRays.value = raysK > 0.01 ? rt.g.texture : black;
      if (raysK > 0.01) u.raysCol.value.copy(sun.color).multiplyScalar(G.rays * raysK * Math.min(1.5, sun.intensity * 0.5)); else u.raysCol.value.setRGB(0, 0, 0);
      const hazeOn = G.haze > 0 && withSky && persp;
      u.haze.value = hazeOn ? G.haze : 0;
      if (hazeOn) {
        u.hzDensity.value = 2.2 / Math.max(10, c.far); u.hzTop.value.copy(skyU.top.value); u.hzMid.value.copy(skyU.mid.value);
        u.invProj.value.copy(c.projectionMatrixInverse); u.camWorld.value.copy(c.matrixWorld);
      }
      u.tExp.value = rt.exp[expI].texture; u.useExp.value = adaptOn ? 1 : 0;
      u.expo.value = renderer.toneMappingExposure; u.tm.value = TM[renderer.toneMapping] ?? 4;
      u.srgb.value = renderer.outputColorSpace === THREE.SRGBColorSpace ? 1 : 0;
      u.sat.value = G.sat; u.contrast.value = G.contrast; u.vig.value = G.vig; u.warm.value = G.warm; u.grain.value = G.grain;
      u.sharp.value = deep ? G.sharp : G.sharp * 0.6; u.fringe.value = deep && !PHONE ? G.fringe : 0;
      u.res.value.set(size.x, size.y); u.time.value = (G.frames++ % 64) * 7.13; u.dbg.value = G.dbg || 0;
      if (rt.ldr) {
        draw(mFinal, rt.ldr);
        mFXAA.uniforms.tSrc.value = rt.ldr.texture; mFXAA.uniforms.px.value.set(1 / size.x, 1 / size.y);
        draw(mFXAA, null);
      } else draw(mFinal, null);
    } finally {
      renderer.autoClear = autoClear;
      busy = false;
      if (withSky) s.remove(sky);
    }
  }

  G.set = on => { G.on = on !== false; try { localStorage.setItem('ds_fx', G.on ? '1' : '0'); } catch (e) {} };
  window.DS_GFX = G;
  return G;
}
