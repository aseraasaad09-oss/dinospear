// DINOSPEAR graphics V03 for 2D canvas games, rebuilt from scratch. Loaded by rotate.js (and a <script> line in games without rotate.js).
// Touches no game code. It finds the main 2D canvas and draws a real post-processed copy of it on top (WebGL), every frame:
// · glow on bright things in two rings (tight + wide), blended like light, not like paint
// · coloured light spill: each part of the picture lights its neighbourhood in its own colour (a lava pit makes the floor next to it glow orange)
// · colour grade: vibrance (dull colours gain, strong ones stay), gentle S-curve, cool shade / warm light
// · soft light from the top, vignette, film grain + dither, slow light motes in the room's colour
// Pixel-art canvases stay pixel-sharp. Input still goes to the game canvas (the copy lets every click pass through).
// Lag guard: motes go first, then the wide glow, then fewer pixels, then the lite mode (CSS colour grade + vignette only).
// If WebGL is missing or the canvas can't be read, it uses the lite mode. Off: ?fx=0 or localStorage ds_fx = "0". Test: window.DS_FX2D (.glow .spill .motes .grain = numbers).
(function () {
  if (window.DS_FX2D || !/\/games\//.test(location.pathname)) return;   // games only — not the hub / offline page
  var off = /[?&]fx=0/.test(location.search); try { off = off || localStorage.getItem('ds_fx') === '0'; } catch (e) {}
  var PHONE = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600;
  var FX = window.DS_FX2D = { ver: 'V03', on: !off, mode: '', canvas: null, level: 0, fps: 0,
    glow: 0.55, wide: 0.35, spill: 0.30, sat: 1.15, contrast: 0.12, vig: 0.30, top: 0.07, grain: PHONE ? 0.02 : 0.028, motes: PHONE ? 0 : 1 };
  if (off) return;

  // ------------------------------------------------------------ lite mode (CSS only)
  var st = document.createElement('style');
  st.textContent = '.dsfx-grade{filter:saturate(1.14) contrast(1.06) brightness(1.02)}' +
    '.dsfx-vig{pointer-events:none;background:radial-gradient(120% 90% at 50% 0%,rgba(255,244,214,.09),transparent 55%),radial-gradient(ellipse at center,transparent 58%,rgba(6,4,20,.36) 100%)}' +
    '.dsfx-gl{pointer-events:none;display:block}';
  document.head.appendChild(st);
  var vig = document.createElement('div'); vig.className = 'dsfx-vig';

  // ------------------------------------------------------------ WebGL
  var glc = document.createElement('canvas'); glc.className = 'dsfx-gl'; glc.setAttribute('aria-hidden', 'true');
  var gl = null;
  try { gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); } catch (e) {}

  var VS = 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
  var HEAD = 'precision mediump float; varying vec2 vUv; ';
  // ¼ size: bright parts only (soft knee) for the glow — and, in alpha, nothing (kept 1)
  var F_BRIGHT = HEAD + 'uniform sampler2D t; uniform vec2 tx; uniform float thr;' +
    'void main(){ vec4 a = texture2D(t, vUv + tx * vec2(-1., -1.)), b = texture2D(t, vUv + tx * vec2(1., -1.)), c = texture2D(t, vUv + tx * vec2(-1., 1.)), d = texture2D(t, vUv + tx * vec2(1., 1.));' +
    ' vec3 col = (a.rgb + b.rgb + c.rgb + d.rgb) * .25; float l = max(col.r, max(col.g, col.b));' +
    ' float k = clamp((l - thr) / (1. - thr), 0., 1.); k = k * k * (3. - 2. * k);' +
    ' gl_FragColor = vec4(col * k, 1.); }';
  // 1/16 size: the plain picture, averaged (16 taps) → the colour of each neighbourhood for the light spill
  var F_AVG = HEAD + 'uniform sampler2D t; uniform vec2 tx;' +
    'void main(){ vec3 s = vec3(0.); for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) s += texture2D(t, vUv + tx * (vec2(float(x), float(y)) - 1.5) * 4.).rgb;' +
    ' gl_FragColor = vec4(s / 16., 1.); }';
  // 9-tap gaussian (5 lookups with linear filtering)
  var F_BLUR = HEAD + 'uniform sampler2D t; uniform vec2 dir;' +
    'void main(){ vec3 c = texture2D(t, vUv).rgb * .2270270;' +
    ' c += (texture2D(t, vUv + dir * 1.3846153).rgb + texture2D(t, vUv - dir * 1.3846153).rgb) * .3162162;' +
    ' c += (texture2D(t, vUv + dir * 3.2307692).rgb + texture2D(t, vUv - dir * 3.2307692).rgb) * .0702702;' +
    ' gl_FragColor = vec4(c, 1.); }';
  var F_FINAL = HEAD + 'uniform sampler2D tS; uniform sampler2D tG; uniform sampler2D tW; uniform sampler2D tA;' +
    'uniform vec2 res; uniform float time; uniform float glow; uniform float wide; uniform float spill; uniform float sat; uniform float contrast; uniform float vig; uniform float top; uniform float grain; uniform float motes;' +
    'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }' +
    'float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }' +
    'void main(){' +
    ' vec4 s = texture2D(tS, vUv); float a = s.a; vec3 c = a > 0. ? s.rgb / a : vec3(0.);' +       // un-premultiply
    ' vec3 amb = texture2D(tA, vUv).rgb;' +
    // coloured light spill: soft-light the picture with its own blurred neighbourhood colour (pushed bright, hue kept)
    ' float am = max(amb.r, max(amb.g, amb.b)); vec3 ambN = am > .03 ? amb / am : vec3(1.);' +
    ' vec3 b = clamp(.5 + (ambN - vec3(lum(ambN))) * .9, 0., 1.);' +                                 // grey = .5 = no change, only the hue tints
    ' vec3 sl = mix(2. * c * b + c * c * (1. - 2. * b), sqrt(c) * (2. * b - 1.) + 2. * c * (1. - b), step(.5, b));' +
    ' c = mix(c, sl, spill * smoothstep(.03, .25, am));' +
    // glow, blended like light (screen)
    ' vec3 g = texture2D(tG, vUv).rgb * glow + texture2D(tW, vUv).rgb * wide;' +
    ' c = 1. - (1. - c) * (1. - clamp(g, 0., 1.));' +
    // grade
    ' float l = lum(c), cs = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));' +
    ' c = clamp(mix(vec3(l), c, 1. + (sat - 1.) * (1. - cs) * 1.6), 0., 1.);' +
    ' c *= mix(vec3(.97, .99, 1.04), vec3(1.035, 1., .96), smoothstep(.15, .85, l));' +
    ' c = mix(c, c * c * (3. - 2. * c), contrast);' +
    ' vec2 q = vUv - .5; q.x *= res.x / res.y;' +
    ' c += vec3(1., .96, .84) * top * smoothstep(.9, .0, length(vec2(q.x * .6, (1. - vUv.y) * 1.4)));' +   // soft light from the top
    ' c *= 1. - vig * smoothstep(.38, 1.05, length(q));' +
    // light motes: a few slow sparks drifting up, in the room colour
    ' if (motes > 0.) { vec2 pp = vec2(vUv.x * res.x / res.y, vUv.y) * 7. - vec2(0., time * .025); vec2 id = floor(pp), f = fract(pp) - .5;' +
    '  float r = h(id); if (r > .72) { vec2 o = vec2(h(id + 3.1), h(id + 7.7)) - .5; o *= .6; o.x += sin(time * .4 + r * 40.) * .12;' +
    '   float d = length(f - o), tw = .5 + .5 * sin(time * 1.3 + r * 60.); c += mix(vec3(1., .96, .86), ambN, .45) * smoothstep(.07, .0, d) * .22 * tw * motes * smoothstep(.04, .2, am); } }' +   // only where there is light (not on black bars)
    ' float n = h(gl_FragCoord.xy + time * 61.);' +
    ' c += (n - .5) * (grain * (1. - abs(lum(c) * 2. - 1.)) + 1. / 255.);' +
    ' gl_FragColor = vec4(clamp(c, 0., 1.) * a, a); }';

  var P = {}, buf, texS, T = {}, cur = null, curOpacity = '', ok = false, nearest = false;
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(fs) {
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    p.u = {}; return p;
  }
  function U(p, n) { return p.u[n] !== undefined ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); }
  function tex(filter) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(w, h) {
    var t = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t: t, fb: fb, w: w, h: h };
  }
  function freeT(r) { if (r) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.fb); } }
  function setup() {
    P.bright = prog(F_BRIGHT); P.avg = prog(F_AVG); P.blur = prog(F_BLUR); P.fin = prog(F_FINAL);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    texS = tex(gl.LINEAR);
  }
  function pass(p, out, bind) {
    gl.useProgram(p);
    if (out) { gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb); gl.viewport(0, 0, out.w, out.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, glc.width, glc.height); }
    bind(); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function bindTex(p, name, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(p, name), unit); }
  var tkey = '';
  function ensureT(w, h) {
    var k = w + 'x' + h; if (k === tkey) return; tkey = k;
    ['g1', 'g2', 'w1', 'w2', 'a1', 'a2'].forEach(function (n) { freeT(T[n]); });
    var w4 = Math.max(2, Math.ceil(w / 4)), h4 = Math.max(2, Math.ceil(h / 4)), w16 = Math.max(2, Math.ceil(w / 16)), h16 = Math.max(2, Math.ceil(h / 16));
    T.g1 = target(w4, h4); T.g2 = target(w4, h4); T.w1 = target(Math.ceil(w4 / 2), Math.ceil(h4 / 2)); T.w2 = target(Math.ceil(w4 / 2), Math.ceil(h4 / 2));
    T.a1 = target(w16, h16); T.a2 = target(w16, h16);
  }
  function blur2(src, tmp, scale) {
    pass(P.blur, tmp, function () { bindTex(P.blur, 't', 0, src.t); gl.uniform2f(U(P.blur, 'dir'), scale / src.w, 0); });
    pass(P.blur, src, function () { bindTex(P.blur, 't', 0, tmp.t); gl.uniform2f(U(P.blur, 'dir'), 0, scale / src.h); });
  }

  var f = 0, t0 = performance.now();
  function render() {
    var c = cur, L = FX.level;
    // upload the game picture
    gl.bindTexture(gl.TEXTURE_2D, texS);
    var filt = nearest ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);   // throws on a canvas with outside pictures → lite mode
    var W = c.width, H = c.height;
    ensureT(W, H);
    // glow (¼) every frame on desktop, every 2nd on phones / when lagging; wide glow + spill colour every 2nd frame
    var everyOther = (PHONE || L > 0) ? (f & 1) === 0 : true;
    if (everyOther || f < 2) {
      pass(P.bright, T.g1, function () { bindTex(P.bright, 't', 0, texS); gl.uniform2f(U(P.bright, 'tx'), 1 / W, 1 / H); gl.uniform1f(U(P.bright, 'thr'), 0.6); });
      blur2(T.g1, T.g2, 1);
    }
    if ((f & 1) === 1 || f < 2) {
      if (L < 2) {
        pass(P.blur, T.w1, function () { bindTex(P.blur, 't', 0, T.g1.t); gl.uniform2f(U(P.blur, 'dir'), 1.5 / T.g1.w, 0); });
        pass(P.blur, T.w2, function () { bindTex(P.blur, 't', 0, T.w1.t); gl.uniform2f(U(P.blur, 'dir'), 0, 1.5 / T.w1.h); });
        blur2(T.w2, T.w1, 2.5);
      }
      pass(P.avg, T.a1, function () { bindTex(P.avg, 't', 0, texS); gl.uniform2f(U(P.avg, 'tx'), 1 / W, 1 / H); });
      blur2(T.a1, T.a2, 1.5);
    }
    var t = (performance.now() - t0) / 1000;
    pass(P.fin, null, function () {
      var p = P.fin;
      bindTex(p, 'tS', 0, texS); bindTex(p, 'tG', 1, T.g1.t); bindTex(p, 'tW', 2, T.w2.t); bindTex(p, 'tA', 3, T.a1.t);
      gl.uniform2f(U(p, 'res'), glc.width, glc.height); gl.uniform1f(U(p, 'time'), t % 1000);
      gl.uniform1f(U(p, 'glow'), FX.glow); gl.uniform1f(U(p, 'wide'), L < 2 ? FX.wide : 0); gl.uniform1f(U(p, 'spill'), FX.spill);
      gl.uniform1f(U(p, 'sat'), FX.sat); gl.uniform1f(U(p, 'contrast'), FX.contrast); gl.uniform1f(U(p, 'vig'), FX.vig); gl.uniform1f(U(p, 'top'), FX.top);
      gl.uniform1f(U(p, 'grain'), FX.grain); gl.uniform1f(U(p, 'motes'), L === 0 ? FX.motes : 0);
    });
    f++;
  }

  // ------------------------------------------------------------ find the game canvas + lay the copy exactly on top
  function is2d(c) {
    if (c === glc || c.hasAttribute('data-engine') || c.classList.contains('gl')) return false;   // three.js canvases have data-engine
    if (!c.width || !c.height) return false;
    try { return !!c.getContext('2d'); } catch (e) { return false; }   // a WebGL canvas returns null here
  }
  function pick() {
    var best = null, area = innerWidth * innerHeight * 0.45, list = document.querySelectorAll('canvas');
    for (var i = 0; i < list.length; i++) {
      var c = list[i], r = c.getBoundingClientRect(), a = r.width * r.height, cs = getComputedStyle(c);
      if (a < area || cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (!is2d(c)) continue;
      area = a; best = c;
    }
    if (best !== cur) attach(best);
  }
  function detach() {
    if (!cur) return;
    cur.classList.remove('dsfx-grade'); cur.style.opacity = curOpacity;
    [glc, vig].forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    cur = FX.canvas = null;
  }
  function attach(c) {
    detach();
    if (!c) return;
    cur = FX.canvas = c; curOpacity = c.style.opacity; ok = false; f = 0;
    var p = c.parentNode, after = c.nextSibling;
    if (FX.mode === 'gl') p.insertBefore(glc, after); else { c.classList.add('dsfx-grade'); p.insertBefore(vig, after); }
    place();
  }
  function place() {
    if (!cur) return;
    var cs = getComputedStyle(cur), el = FX.mode === 'gl' ? glc : vig;
    var pos = cs.position === 'fixed' ? 'fixed' : 'absolute';
    var s = el.style;
    s.position = pos; s.left = cur.offsetLeft + 'px'; s.top = cur.offsetTop + 'px'; s.right = 'auto'; s.bottom = 'auto'; s.margin = '0';
    s.width = cur.offsetWidth + 'px'; s.height = cur.offsetHeight + 'px';
    s.transform = cs.transform === 'none' ? '' : cs.transform; s.transformOrigin = cs.transformOrigin;
    s.zIndex = cs.zIndex === 'auto' ? '' : cs.zIndex; s.borderRadius = cs.borderRadius;
    if (FX.mode === 'gl') {
      nearest = /pixel|crisp/.test(cs.imageRendering || '');
      s.imageRendering = nearest ? 'pixelated' : '';
      var k = [1, 1, 0.75, 0.6][FX.level] || 1;
      // the copy draws at the game canvas's own resolution (never more pixels than the game itself)
      var w = Math.max(2, Math.round(cur.width * k)), h = Math.max(2, Math.round(cur.height * k));
      if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    }
  }

  function toLite(why) {
    FX.mode = 'lite'; FX.why = why || '';
    var c = cur; detach(); if (c) attach(c);
  }

  var last = 0, acc = 0, n = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (!cur) return;
    if (!FX.on) { if (cur.style.opacity !== curOpacity) cur.style.opacity = curOpacity; glc.style.display = vig.style.display = 'none'; cur.classList.remove('dsfx-grade'); return; }
    glc.style.display = vig.style.display = '';
    var dt = ts - last; last = ts;
    if (dt > 0 && dt < 200 && !document.hidden) { acc += dt; n++; }
    if (acc > 3000) {
      FX.fps = Math.round(1000 * n / acc); acc = n = 0;
      if (FX.fps < 40) { if (FX.level < 3) { FX.level++; place(); } else if (FX.mode === 'gl') toLite('lag'); }
    }
    if (FX.mode !== 'gl') { cur.classList.add('dsfx-grade'); return; }
    // V2.41.0: a lost WebGL copy draws nothing while the game underneath is hidden = a black screen; go back to the plain game at once
    if (gl.isContextLost()) { toLite('context lost'); return; }
    try {
      render();
      if (!ok) { ok = true; cur.style.opacity = '0'; }   // the copy is on screen → hide the original underneath (clicks still reach it)
    } catch (e) { toLite(String(e && e.name || e)); }
  }
  function start() {
    FX.mode = 'lite';
    if (gl) { try { setup(); FX.mode = 'gl'; } catch (e) { FX.why = String(e && e.message || e).slice(0, 120); } }
    if (gl) glc.addEventListener('webglcontextlost', function (e) { e.preventDefault(); toLite('context lost'); });
    pick(); setInterval(pick, 2000); setInterval(place, 1000);
    addEventListener('resize', function () { setTimeout(place, 50); });
    requestAnimationFrame(loop);
  }
  FX.set = function (on) { FX.on = on !== false; try { localStorage.setItem('ds_fx', FX.on ? '1' : '0'); } catch (e) {} };
  if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', function () { setTimeout(start, 600); });
})();
