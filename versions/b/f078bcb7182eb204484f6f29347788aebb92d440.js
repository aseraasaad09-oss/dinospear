// DINO CLIPS — profile style V01
// 🎨 «ظبّط بروفايلك» = wizard, one step at a time (colors → cover → picture frame → name → background → grid → buttons & font → save)
// ⚙️ «كل الإعدادات» = every option on one page + copy / paste a style code + reset.
// 🧭 «خطوات» inside the clip editor = walks you through the editor panel by panel.
// Saved on this device (ds_prof_style) and — after 6_clips_style_v09.sql runs once — in the cloud so visitors see it too.
// Only whitelisted values are ever turned into CSS (other people's styles are untrusted).
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var t = function (a, e) { return EN ? (e || a) : a; };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var toast = function (m) { var e = $('#toast'); if (!e) return; e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); };

  // ---------------- the options ----------------
  // o = { value: [ar, en] }
  var THEMES = { def: ['أساسي', 'Default', '#16a34a', ''], ocean: ['محيط', 'Ocean', '#0ea5e9', '#0b2540'], fire: ['نار', 'Fire', '#f97316', '#2a0f0a'], grape: ['عنب', 'Grape', '#8b5cf6', '#1a1033'], rose: ['ورد', 'Rose', '#ec4899', '#2a0d1c'], gold: ['دهب', 'Gold', '#eab308', '#221a05'], mint: ['نعناع', 'Mint', '#10b981', '#06231b'], night: ['ليل', 'Night', '#60a5fa', '#050814'], snow: ['تلج', 'Snow', '#2563eb', '#f8fafc'], dino: ['داينو', 'Dino', '#3DDC84', '#0B0F1A'] };
  var F = {
    theme: { o: THEMES },
    acc: { c: 1 }, bg1: { c: 1 }, bg2: { c: 1 }, ink: { c: 1 },
    mode: { o: { auto: ['زي الجهاز', 'Like device'], light: ['فاتح', 'Light'], dark: ['غامق', 'Dark'] } },
    bgk: { o: { plain: ['لون واحد', 'Plain'], grad: ['تدرّج', 'Gradient'], dots: ['نقط', 'Dots'], grid: ['مربعات', 'Grid'], stripes: ['خطوط', 'Stripes'], stars: ['نجوم بتتحرك', 'Moving stars'], bubbles: ['فقاعات', 'Bubbles'], aurora: ['شفق', 'Aurora'] } },
    cover: { o: { none: ['من غير', 'None'], grad: ['تدرّج', 'Gradient'], sunset: ['غروب', 'Sunset'], sea: ['بحر', 'Sea'], space: ['فضاء', 'Space'], candy: ['حلويات', 'Candy'], emoji: ['إيموجي متكرر', 'Emoji pattern'], solid: ['لون', 'Color'] } },
    coverH: { n: [60, 260] }, coverC: { c: 1 }, coverE: { s: 4 },
    frame: { o: { none: ['من غير', 'None'], ring: ['حلقة', 'Ring'], double: ['حلقتين', 'Double'], neon: ['نيون', 'Neon'], gold: ['دهبي', 'Gold'], rainbow: ['قوس قزح بيلف', 'Spinning rainbow'], fire: ['نار', 'Fire'], dash: ['متقطّع', 'Dashed'] } },
    frameC: { c: 1 }, shape: { o: { circle: ['دايرة', 'Circle'], round: ['مربع مدوّر', 'Rounded'], hex: ['سداسي', 'Hexagon'], blob: ['فقاعة', 'Blob'], star: ['نجمة', 'Star'] } },
    avSize: { n: [72, 170] }, avAnim: { o: { none: ['ثابتة', 'Still'], float: ['بتطفو', 'Float'], pulse: ['بتنبض', 'Pulse'], wobble: ['بتتمايل', 'Wobble'] } },
    nameFx: { o: { plain: ['عادي', 'Plain'], grad: ['تدرّج', 'Gradient'], rainbow: ['قوس قزح بيتحرك', 'Moving rainbow'], glow: ['منوّر', 'Glow'], outline: ['محدّد', 'Outline'], shadow: ['ظل 3D', '3D shadow'], wave: ['بيتموّج', 'Wave'] } },
    nameC: { c: 1 }, nameC2: { c: 1 }, nameSize: { n: [16, 44] }, badge: { s: 4 },
    font: { o: { sys: ['خط الجهاز', 'System'], Cairo: ['كايرو', 'Cairo'], Tajawal: ['تجوّل', 'Tajawal'], Lalezar: ['لاله زار', 'Lalezar'], 'Reem Kufi': ['ريم كوفي', 'Reem Kufi'], Changa: ['تشانجا', 'Changa'], Amiri: ['أميري', 'Amiri'], 'Baloo Bhaijaan 2': ['بالو', 'Baloo'] } },
    align: { o: { center: ['في النص', 'Center'], start: ['على الجنب', 'Side'] } },
    cols: { n: [2, 5] }, cellR: { o: { '9/16': ['طولي 9:16', 'Tall 9:16'], '4/5': ['4:5', '4:5'], '1/1': ['مربع', 'Square'] } },
    radius: { n: [0, 24] }, gap: { n: [0, 16] }, hover: { o: { none: ['من غير', 'None'], zoom: ['يكبر', 'Zoom'], lift: ['يطلع لفوق', 'Lift'], tilt: ['يميل', 'Tilt'], glow: ['ينوّر', 'Glow'] } },
    btn: { o: { rounded: ['مدوّر', 'Rounded'], pill: ['كبسولة', 'Pill'], square: ['مربع', 'Square'], outline: ['محدّد بس', 'Outline'], glass: ['زجاج', 'Glass'] } },
    stats: { o: { show: ['تبان', 'Show'], hide: ['مخفية', 'Hide'], cards: ['في كروت', 'In cards'] } },
    card: { o: { flat: ['سادة', 'Flat'], soft: ['ظل ناعم', 'Soft shadow'], glass: ['زجاج', 'Glass'], border: ['إطار', 'Border'] } },
    motion: { o: { on: ['شغّالة', 'On'], off: ['مقفولة', 'Off'] } },
    intro: { o: { none: ['من غير', 'None'], fade: ['تظهر بالراحة', 'Fade in'], pop: ['تنط', 'Pop'], slide: ['تطلع لفوق', 'Slide up'] } },
  };
  var DEF = { theme: 'def', acc: '#16a34a', bg1: '', bg2: '#0ea5e9', ink: '', mode: 'auto', bgk: 'plain', cover: 'none', coverH: 140, coverC: '#16a34a', coverE: '🦖', frame: 'none', frameC: '#16a34a', shape: 'circle', avSize: 104, avAnim: 'none', nameFx: 'plain', nameC: '#16a34a', nameC2: '#0ea5e9', nameSize: 20, badge: '', font: 'sys', align: 'center', cols: 3, cellR: '9/16', radius: 6, gap: 3, hover: 'none', btn: 'rounded', stats: 'show', card: 'soft', motion: 'on', intro: 'none' };
  function clean(o) { // whitelist → safe object
    var r = {}; o = o && typeof o === 'object' ? o : {};
    Object.keys(DEF).forEach(function (k) {
      var f = F[k], v = o[k];
      if (f.o) r[k] = Object.prototype.hasOwnProperty.call(f.o, v) ? v : DEF[k];
      else if (f.c) r[k] = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : (k === 'bg1' || k === 'ink') && v === '' ? '' : DEF[k];
      else if (f.n) r[k] = isFinite(+v) && v !== '' && v != null ? Math.max(f.n[0], Math.min(f.n[1], Math.round(+v))) : DEF[k];
      else if (f.s) r[k] = typeof v === 'string' ? Array.from(v.replace(/[<>"'`\\{};]/g, '')).slice(0, f.s).join('') : DEF[k];
    });
    return r;
  }
  var KEY = 'ds_prof_style';
  var mine = clean(JSON.parse(ls(KEY) || 'null') || {}), S = mine, own = true;

  // ---------------- CSS ----------------
  var FONT_URL = { Cairo: 'Cairo:wght@600;800;900', Tajawal: 'Tajawal:wght@500;800', Lalezar: 'Lalezar', 'Reem Kufi': 'Reem+Kufi:wght@600;700', Changa: 'Changa:wght@600;800', Amiri: 'Amiri:wght@700', 'Baloo Bhaijaan 2': 'Baloo+Bhaijaan+2:wght@600;800' };
  var fontLoaded = {};
  function loadFont(f) { if (!FONT_URL[f] || fontLoaded[f]) return; fontLoaded[f] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + FONT_URL[f] + '&display=swap'; document.head.appendChild(l); }
  var COVERS = { grad: function (s) { return 'linear-gradient(135deg,' + s.acc + ',' + s.bg2 + ')'; }, sunset: function () { return 'linear-gradient(160deg,#f97316,#ec4899 55%,#6d28d9)'; }, sea: function () { return 'linear-gradient(180deg,#38bdf8,#0369a1 70%,#082f49)'; }, space: function () { return 'radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff,transparent),radial-gradient(1px 1px at 40% 80%,#fff,transparent),radial-gradient(2px 2px at 85% 20%,#fde68a,transparent),linear-gradient(160deg,#1e1b4b,#0f172a 60%,#312e81)'; }, candy: function () { return 'repeating-linear-gradient(45deg,#f9a8d4 0 18px,#fde68a 18px 36px,#a5f3fc 36px 54px)'; }, solid: function (s) { return s.coverC; } };
  var SHAPES = { circle: '50%', round: '26%', hex: '0', blob: '58% 42% 55% 45% / 45% 55% 45% 55%', star: '0' };
  var CLIP = { hex: 'polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)', star: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' };
  function css(s) {
    var th = THEMES[s.theme] || THEMES.def, acc = s.acc, c = [], dark = s.mode === 'dark' || (s.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    var bg1 = s.bg1 || (th[3] || '');
    c.push(':root{--acc:' + acc + '}');
    if (bg1) { var light = isLight(bg1); c.push(':root,:root[data-theme]{--bg:' + bg1 + ';' + (light ? '--ink:#0f172a;--mut:#64748b;--card:#ffffff;--chip:' + mix(bg1, '#000000', 0.06) + ';--line:' + mix(bg1, '#000000', 0.12) : '--ink:#f1f5f9;--mut:#94a3b8;--card:' + mix(bg1, '#ffffff', 0.07) + ';--chip:' + mix(bg1, '#ffffff', 0.12) + ';--line:' + mix(bg1, '#ffffff', 0.16)) + '}'); }
    if (s.ink) c.push(':root,:root[data-theme]{--ink:' + s.ink + '}');
    var B = bg1 || (dark ? '#0b1020' : '#f6f7fb');
    var pat = { grad: 'linear-gradient(160deg,' + B + ',' + mix(B, s.bg2, 0.35) + ')', dots: 'radial-gradient(' + mix(B, acc, 0.35) + ' 1.5px,transparent 1.6px) 0 0/22px 22px', grid: 'linear-gradient(' + mix(B, acc, 0.18) + ' 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,' + mix(B, acc, 0.18) + ' 1px,transparent 1px) 0 0/28px 28px', stripes: 'repeating-linear-gradient(135deg,' + B + ' 0 22px,' + mix(B, acc, 0.12) + ' 22px 44px)', stars: 'radial-gradient(1.5px 1.5px at 10% 20%,' + mix(B, '#ffffff', 0.8) + ',transparent),radial-gradient(1px 1px at 60% 70%,' + mix(B, '#ffffff', 0.7) + ',transparent),radial-gradient(1.5px 1.5px at 80% 30%,' + mix(B, acc, 0.8) + ',transparent),radial-gradient(1px 1px at 30% 85%,' + mix(B, '#ffffff', 0.6) + ',transparent) 0 0/260px 260px', bubbles: 'radial-gradient(circle at 20% 30%,' + mix(B, acc, 0.25) + ' 0 40px,transparent 41px),radial-gradient(circle at 75% 65%,' + mix(B, s.bg2, 0.25) + ' 0 70px,transparent 71px),radial-gradient(circle at 50% 95%,' + mix(B, acc, 0.18) + ' 0 30px,transparent 31px) 0 0/320px 320px', aurora: 'radial-gradient(60% 50% at 20% 10%,' + mix(B, acc, 0.4) + ',transparent),radial-gradient(50% 50% at 90% 30%,' + mix(B, s.bg2, 0.45) + ',transparent),radial-gradient(70% 40% at 50% 100%,' + mix(B, '#ec4899', 0.25) + ',transparent)' }[s.bgk];
    if (pat) c.push('body{background:' + pat + ',' + B + ';background-attachment:fixed}');
    if (s.bgk === 'stars' && s.motion === 'on') c.push('body{animation:psStars 60s linear infinite}@keyframes psStars{to{background-position:0 -520px,0 0}}');
    if (s.bgk === 'aurora' && s.motion === 'on') c.push('body{background-size:200% 200%;animation:psAur 18s ease-in-out infinite alternate}@keyframes psAur{to{background-position:100% 50%}}');
    // cover
    if (s.cover !== 'none') {
      var cv = s.cover === 'emoji' ? mix(B, acc, 0.25) : COVERS[s.cover](s);
      c.push('#psCover{display:block;height:' + s.coverH + 'px;border-radius:0 0 22px 22px;margin:8px -16px 0;background:' + cv + ';background-size:cover;position:relative;overflow:hidden}.head{margin-top:-' + Math.round(s.avSize * 0.55) + 'px;position:relative}');
    }
    // avatar
    var sz = s.avSize, sh = SHAPES[s.shape];
    c.push('.avw{width:' + sz + 'px;height:' + sz + 'px}.av{width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.4) + 'px;border-radius:' + sh + ';' + (CLIP[s.shape] ? 'clip-path:' + CLIP[s.shape] + ';border:0' : '') + '}');
    var fc = s.frameC, fr = { ring: 'box-shadow:0 0 0 4px ' + fc + ',var(--sh)', double: 'box-shadow:0 0 0 3px var(--card),0 0 0 6px ' + fc + ',0 0 0 9px var(--card),0 0 0 12px ' + mix(fc, '#ffffff', 0.4), neon: 'box-shadow:0 0 0 3px ' + fc + ',0 0 18px 4px ' + fc + ',0 0 40px ' + fc, gold: 'box-shadow:0 0 0 4px #facc15,0 0 0 7px #a16207,0 6px 20px rgba(161,98,7,.5)', fire: 'box-shadow:0 0 0 3px #f97316,0 -6px 18px #ef4444,0 0 30px #f59e0b', dash: 'outline:4px dashed ' + fc + ';outline-offset:4px' }[s.frame];
    if (fr && !CLIP[s.shape]) c.push('.av{' + fr + '}');
    if (fr && CLIP[s.shape]) c.push('.avw{filter:drop-shadow(0 0 6px ' + (s.frame === 'gold' ? '#facc15' : s.frame === 'fire' ? '#f97316' : fc) + ')}');
    if (s.frame === 'rainbow') c.push('.avw::before{content:"";position:absolute;inset:-7px;border-radius:' + sh + ';background:conic-gradient(#ef4444,#f59e0b,#eab308,#22c55e,#0ea5e9,#8b5cf6,#ef4444);' + (CLIP[s.shape] ? 'clip-path:' + CLIP[s.shape] + ';' : '') + (s.motion === 'on' ? 'animation:psSpin 3s linear infinite' : '') + '}.avw .av{position:relative}@keyframes psSpin{to{transform:rotate(360deg)}}');
    if (s.avAnim !== 'none' && s.motion === 'on') c.push('.avw{animation:psAv' + s.avAnim + ' ' + ({ float: '3.2s', pulse: '1.8s', wobble: '2.6s' }[s.avAnim]) + ' ease-in-out infinite}@keyframes psAvfloat{50%{transform:translateY(-8px)}}@keyframes psAvpulse{50%{transform:scale(1.06)}}@keyframes psAvwobble{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}');
    // name
    c.push('.nm{font-size:' + s.nameSize + 'px}');
    var nf = { grad: 'background:linear-gradient(90deg,' + s.nameC + ',' + s.nameC2 + ');-webkit-background-clip:text;background-clip:text;color:transparent', rainbow: 'background:linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#0ea5e9,#8b5cf6,#ef4444) 0 0/200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent' + (s.motion === 'on' ? ';animation:psRb 4s linear infinite' : ''), glow: 'color:' + s.nameC + ';text-shadow:0 0 8px ' + s.nameC + ',0 0 22px ' + s.nameC, outline: 'color:transparent;-webkit-text-stroke:1.5px ' + s.nameC, shadow: 'color:' + s.nameC + ';text-shadow:2px 2px 0 ' + s.nameC2 + ',4px 4px 0 rgba(0,0,0,.25)', wave: 'color:' + s.nameC + (s.motion === 'on' ? ';display:inline-block;animation:psWave 2.4s ease-in-out infinite' : '') }[s.nameFx];
    if (nf) c.push('.nm{' + nf + '}@keyframes psRb{to{background-position:200% 0}}@keyframes psWave{25%{transform:translateY(-3px) rotate(-2deg)}75%{transform:translateY(3px) rotate(2deg)}}');
    c.push('#psBadge{display:inline-block;margin-inline-start:6px;font-size:.9em;-webkit-text-fill-color:initial;color:var(--ink);background:none;-webkit-text-stroke:0;text-shadow:none;animation:none}');
    // font + align
    if (s.font !== 'sys') { loadFont(s.font); c.push('body,button,input,textarea,select{font-family:"' + s.font + '",system-ui,sans-serif!important}'); }
    if (s.align === 'start') c.push('.head{text-align:start}.avw{margin-inline:0}.stats,.acts{justify-content:flex-start}.bio{margin-inline:0}');
    // grid
    c.push('.grid:not(#pickG){grid-template-columns:repeat(' + s.cols + ',1fr);gap:' + s.gap + 'px}.grid:not(#pickG) .cell{aspect-ratio:' + s.cellR + ';border-radius:' + s.radius + 'px;transition:transform .2s,box-shadow .2s}');
    var hv = { zoom: 'transform:scale(1.04);z-index:1', lift: 'transform:translateY(-4px);box-shadow:0 10px 24px rgba(0,0,0,.3)', tilt: 'transform:rotate(-2deg) scale(1.03)', glow: 'box-shadow:0 0 0 3px ' + acc + ',0 0 18px ' + acc }[s.hover];
    if (hv) c.push('.grid:not(#pickG) .cell:hover{' + hv + '}');
    // buttons
    var bt = { pill: 'border-radius:999px', square: 'border-radius:4px', outline: 'background:transparent!important;border:2px solid var(--acc)!important;color:var(--ink)!important', glass: 'background:rgba(255,255,255,.14);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25)' }[s.btn];
    if (bt) c.push('.wrap .acts button,.wrap .top button,.wrap .top a,.wrap .bar button{' + bt + '}');
    // stats + cards
    if (s.stats === 'hide') c.push('.stats{display:none}');
    if (s.stats === 'cards') c.push('.stats{gap:10px}.stats>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 16px;box-shadow:var(--sh)}');
    var cd = { flat: '--sh:none', glass: '--card:rgba(255,255,255,.08)', border: '--sh:none' }[s.card]; if (cd) c.push(':root{' + cd + '}');
    if (s.card === 'glass') c.push('.panel{backdrop-filter:blur(10px)}'); if (s.card === 'border') c.push('.panel,.stats>div{border:2px solid var(--acc)!important}');
    if (s.intro !== 'none' && s.motion === 'on') c.push('.head,.tabs,#grid{animation:psIn' + s.intro + ' .6s both}.tabs{animation-delay:.1s}#grid{animation-delay:.2s}@keyframes psInfade{from{opacity:0}}@keyframes psInpop{from{opacity:0;transform:scale(.9)}}@keyframes psInslide{from{opacity:0;transform:translateY(24px)}}');
    if (s.motion === 'off') c.push('*{animation:none!important;transition:none!important}');
    return c.join('\n');
  }
  function hex(h) { h = String(h || '#000000').replace('#', ''); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function mix(a, b, k) { var A = hex(a), B = hex(b); return '#' + A.map(function (v, i) { return ('0' + Math.round(v + (B[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  function isLight(h) { var c = hex(h); return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 150; }

  var st = document.createElement('style'); st.id = 'dsPS'; document.head.appendChild(st);
  var cover = document.createElement('div'); cover.id = 'psCover'; cover.style.display = 'none';
  var head = $('.head'); if (head) head.parentNode.insertBefore(cover, head);
  var badge = document.createElement('span'); badge.id = 'psBadge';
  function apply(s) {
    s = clean(s); st.textContent = css(s);
    if (s.mode !== 'auto') document.documentElement.dataset.theme = s.mode;
    cover.style.display = s.cover === 'none' ? 'none' : 'block';
    cover.textContent = '';
    if (s.cover === 'emoji' && s.coverE) { var em = Array(60).fill(s.coverE).join(' '); cover.innerHTML = '<div style="position:absolute;inset:-20px;font-size:26px;line-height:44px;letter-spacing:14px;opacity:.55;transform:rotate(-12deg);word-break:break-all;pointer-events:none"></div>'; cover.firstChild.textContent = em + ' ' + em; }
    var nm = $('#nm'); if (nm) { badge.textContent = s.badge || ''; if (s.badge && !nm.contains(badge)) nm.appendChild(badge); if (!s.badge && badge.parentNode) badge.remove(); }
  }
  // keep the badge after the name when profile.html repaints the head
  var nmEl = $('#nm'); if (nmEl) new MutationObserver(function () { if (S.badge && !nmEl.contains(badge)) nmEl.appendChild(badge); }).observe(nmEl, { childList: true, characterData: true, subtree: true });

  // ---------------- cloud (optional, needs 6_clips_style_v09.sql) ----------------
  var sb = null, me = null, qU = new URLSearchParams(location.search).get('u'), off = /[?&]offline=1/.test(location.search);
  try { if (!off && window.supabase && window.ASER_KEY && !/__ANON_KEY__/.test(window.ASER_KEY)) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) { sb = null; }
  function cloudGet(u) { return sb ? sb.rpc('clips_style_get', { p_username: u }).then(function (r) { if (r.error) throw r.error; return r.data; }) : Promise.reject(new Error('off')); }
  function cloudSet(s) { return sb && me ? sb.rpc('clips_style_set', { p_style: s }).then(function (r) { if (r.error) throw r.error; return true; }) : Promise.reject(new Error('LOGIN')); }

  var ready = (sb ? sb.auth.getSession().then(function (r) { var u = r.data && r.data.session && r.data.session.user; if (u) me = { id: u.id, username: (u.user_metadata && u.user_metadata.username) || '' }; }).catch(function () {}) : Promise.resolve()).then(function () {
    own = !qU || !!(me && me.username && qU.toLowerCase() === me.username.toLowerCase());
    if (own) {
      apply(mine);
      if (!ls(KEY) && me && me.username) cloudGet(me.username).then(function (d) { if (d && typeof d === 'object') { mine = S = clean(d); ls(KEY, JSON.stringify(mine)); apply(mine); } }).catch(function () {});
    } else {
      S = clean({}); apply(S);
      cloudGet(qU).then(function (d) { if (d && typeof d === 'object') { S = clean(d); apply(S); } }).catch(function () {});
    }
    addButtons();
  });

  // ---------------- UI ----------------
  var css2 = document.createElement('style'); css2.textContent =
    '#psS .panel{width:min(560px,100%)}#psS .stepT{font:900 19px system-ui;margin:4px 0 2px}#psS .hint{color:var(--mut);font-size:13px;margin:0 0 10px}' +
    '#psS .dots{display:flex;gap:4px;margin:8px 0}#psS .dots i{flex:1;height:5px;border-radius:4px;background:var(--line)}#psS .dots i.on{background:var(--acc)}#psS .dots i.dn{background:' + 'var(--mut)}' +
    '#psS .ch{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}#psS .ch button{padding:8px 12px;font-size:13px}#psS .ch button.on{background:var(--acc);color:#fff}' +
    '#psS .ch .sw{width:44px;height:44px;border-radius:50%;padding:0;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line)}#psS .ch .sw.on{box-shadow:0 0 0 3px var(--acc)}' +
    '#psS label.l{display:block;color:var(--mut);font-size:12px;font-weight:800;margin-top:8px}#psS input[type=range]{width:100%}#psS input[type=color]{width:52px;height:34px;border:0;background:none;padding:0}' +
    '#psS .nav{display:flex;gap:8px;margin-top:14px;position:sticky;bottom:-12px;background:var(--card);padding:10px 0 2px}#psS .nav .sp{flex:1}' +
    '#psS.peek{background:transparent;align-items:flex-end}#psS.peek>.panel{max-height:52vh}' +
    '.psHL{outline:3px solid var(--kf)!important;outline-offset:3px;border-radius:14px;transition:outline-color .2s}' +
    '#psG{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:35;background:var(--card);color:var(--ink);border:2px solid var(--kf);border-radius:16px;padding:12px 14px;width:min(440px,92vw);box-shadow:0 10px 40px rgba(0,0,0,.35)}#psG b{display:block;font-size:16px;margin-bottom:4px}#psG p{margin:0 0 10px;color:var(--mut);font-size:13px;line-height:1.6}#psG .r{display:flex;gap:8px}#psG .r .sp{flex:1}';
  document.head.appendChild(css2);

  var sheet = document.createElement('div'); sheet.id = 'psS'; sheet.className = 'sheet';
  sheet.innerHTML = '<div class="panel"><div class="top"><b id="psT"></b><span><button id="psPeek" title="">👁</button> <button data-x>✕</button></span></div><div id="psB"></div></div>';
  document.body.appendChild(sheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('[data-x]')) closeSheet(); });
  $('#psPeek').title = t('شوف البروفايل من ورا', 'See the profile behind');
  $('#psPeek').onclick = function () { sheet.classList.toggle('peek'); };
  var draft = null;
  function closeSheet() { sheet.classList.remove('on', 'peek'); if (draft) { apply(mine); draft = null; } }

  var STEPS = [
    { i: '🎨', a: 'الألوان', e: 'Colors', h: ['اختار ثيم جاهز، وبعدين ظبّط اللون الأساسي لو عايز.', 'Pick a ready theme, then fine-tune the main color.'], f: ['theme', 'acc', 'mode', 'bg1', 'ink'] },
    { i: '🖼️', a: 'الغلاف', e: 'Cover', h: ['شريط فوق صورتك.', 'A banner above your picture.'], f: ['cover', 'coverH', 'coverC', 'coverE'] },
    { i: '🙂', a: 'صورة الحساب', e: 'Picture', h: ['شكلها وإطارها وحجمها.', 'Its shape, frame and size.'], f: ['shape', 'frame', 'frameC', 'avSize', 'avAnim'] },
    { i: '✍️', a: 'الاسم', e: 'Name', h: ['شكل اسمك + إيموجي جنبه.', 'How your name looks + an emoji next to it.'], f: ['nameFx', 'nameC', 'nameC2', 'nameSize', 'badge'] },
    { i: '🌌', a: 'الخلفية', e: 'Background', h: ['ورا كل حاجة.', 'Behind everything.'], f: ['bgk', 'bg2'] },
    { i: '🔲', a: 'الفيديوهات', e: 'Videos grid', h: ['إزاي فيديوهاتك تترص.', 'How your videos are laid out.'], f: ['cols', 'cellR', 'radius', 'gap', 'hover'] },
    { i: '🅰️', a: 'الزراير والخط', e: 'Buttons & font', h: ['آخر لمسات.', 'Last touches.'], f: ['font', 'btn', 'align', 'stats', 'card', 'intro', 'motion'] },
    { i: '✅', a: 'احفظ', e: 'Save', h: ['كده تمام؟', 'All good?'], f: [] },
  ];
  var LB = { theme: ['الثيم', 'Theme'], acc: ['اللون الأساسي', 'Main color'], mode: ['فاتح / غامق', 'Light / dark'], bg1: ['لون الخلفية', 'Background color'], ink: ['لون الكلام', 'Text color'], bgk: ['نوع الخلفية', 'Background type'], bg2: ['اللون التاني', 'Second color'], cover: ['الغلاف', 'Cover'], coverH: ['طوله', 'Height'], coverC: ['لونه', 'Color'], coverE: ['الإيموجي', 'Emoji'], frame: ['الإطار', 'Frame'], frameC: ['لون الإطار', 'Frame color'], shape: ['الشكل', 'Shape'], avSize: ['الحجم', 'Size'], avAnim: ['الحركة', 'Motion'], nameFx: ['شكل الاسم', 'Name style'], nameC: ['لون 1', 'Color 1'], nameC2: ['لون 2', 'Color 2'], nameSize: ['الحجم', 'Size'], badge: ['إيموجي جنب الاسم', 'Emoji by your name'], font: ['الخط', 'Font'], align: ['المكان', 'Alignment'], cols: ['كام في الصف', 'Per row'], cellR: ['الشكل', 'Shape'], radius: ['تدوير الحواف', 'Corner radius'], gap: ['المسافة', 'Gap'], hover: ['لما تقف عليه', 'On hover'], btn: ['الزراير', 'Buttons'], stats: ['الأرقام', 'Numbers'], card: ['الكروت', 'Cards'], intro: ['دخلة الصفحة', 'Page intro'], motion: ['الحركة كلها', 'All motion'] };
  var EMO = ['🦖', '🔥', '⭐', '💎', '👑', '🎮', '⚡', '🌙', '🍀', '🐉', '🚀', '❤️'];
  function ctl(k, s) {
    var f = F[k], lb = '<label class="l">' + t(LB[k][0], LB[k][1]) + '</label>', v = s[k];
    if (k === 'theme') return lb + '<div class="ch">' + Object.keys(THEMES).map(function (o) { var th = THEMES[o]; return '<button class="sw' + (v === o ? ' on' : '') + '" data-k="theme" data-v="' + o + '" title="' + esc(t(th[0], th[1])) + '" style="background:linear-gradient(135deg,' + th[2] + ' 50%,' + (th[3] || '#f6f7fb') + ' 50%)"></button>'; }).join('') + '</div>';
    if (f.o) return lb + '<div class="ch">' + Object.keys(f.o).map(function (o) { return '<button class="' + (String(v) === o ? 'on' : '') + '" data-k="' + k + '" data-v="' + esc(o) + '">' + esc(t(f.o[o][0], f.o[o][1])) + '</button>'; }).join('') + '</div>';
    if (f.c) return lb + '<div class="ch" style="align-items:center"><input type="color" data-k="' + k + '" value="' + (v || (k === 'ink' ? '#0f172a' : '#f6f7fb')) + '">' + ((k === 'bg1' || k === 'ink') ? '<button data-k="' + k + '" data-v="">' + t('تلقائي', 'Auto') + '</button>' : '') + '</div>';
    if (f.n) return lb + '<input type="range" data-k="' + k + '" min="' + f.n[0] + '" max="' + f.n[1] + '" value="' + v + '">';
    if (f.s) return lb + '<div class="ch"><input type="text" data-k="' + k + '" value="' + esc(v) + '" maxlength="8" style="width:90px;background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:7px 9px"><button data-k="' + k + '" data-v="">✖</button>' + EMO.map(function (e) { return '<button data-k="' + k + '" data-v="' + e + '">' + e + '</button>'; }).join('') + '</div>';
    return '';
  }
  function wire(root, rerender) {
    root.querySelectorAll('button[data-k]').forEach(function (b) { b.onclick = function () { set(b.dataset.k, b.dataset.v); rerender(); }; });
    root.querySelectorAll('input[data-k]').forEach(function (i) { i.oninput = function () { set(i.dataset.k, i.value); }; i.onchange = rerender; });
  }
  function set(k, v) {
    if (k === 'theme') { var th = THEMES[v]; draft.acc = th[2]; draft.bg1 = th[3]; draft.nameC = th[2]; draft.frameC = th[2]; draft.coverC = th[2]; }
    draft[k] = F[k].n ? +v : v; draft = clean(draft); apply(draft);
  }
  var step = 0;
  function wizard(i) {
    if (!own) return; draft = draft || clean(mine); step = i || 0; sheet.classList.add('on'); drawW();
  }
  function drawW() {
    var s = STEPS[step], B = $('#psB');
    $('#psT').textContent = '🎨 ' + t('ظبّط بروفايلك', 'Style your profile') + ' — ' + (step + 1) + '/' + STEPS.length;
    var h = '<div class="dots">' + STEPS.map(function (x, j) { return '<i class="' + (j === step ? 'on' : j < step ? 'dn' : '') + '"></i>'; }).join('') + '</div>';
    h += '<div class="stepT">' + s.i + ' ' + t(s.a, s.e) + '</div><p class="hint">' + t(s.h[0], s.h[1]) + '</p>';
    h += s.f.map(function (k) { return ctl(k, draft); }).join('');
    if (step === STEPS.length - 1) h += '<p class="hint">' + (me ? t('هيتحفظ على الجهاز ده وعلى حسابك عشان أي حد يفتح بروفايلك يشوفه.', 'Saved on this device and on your account so visitors see it.') : t('هيتحفظ على الجهاز ده. سجّل دخول عشان الناس تشوفه.', 'Saved on this device. Log in so others can see it.')) + '</p><div class="ch"><button id="psRand">🎲 ' + t('شكل عشوائي', 'Random look') + '</button><button id="psAll">⚙️ ' + t('كل الإعدادات', 'All settings') + '</button></div>';
    h += '<div class="nav">' + (step ? '<button id="psB_">→ ' + t('رجوع', 'Back') + '</button>' : '') + '<span class="sp"></span><button id="psR">↺</button>' + (step < STEPS.length - 1 ? '<button class="pri" id="psN">' + t('التالي', 'Next') + ' ←</button>' : '<button class="pri" id="psOk">✓ ' + t('احفظ', 'Save') + '</button>') + '</div>';
    B.innerHTML = h; wire(B, drawW);
    var g = function (id) { return document.getElementById(id); };
    if (g('psB_')) g('psB_').onclick = function () { step--; drawW(); };
    if (g('psN')) g('psN').onclick = function () { step++; drawW(); };
    g('psR').onclick = function () { draft = clean({}); apply(draft); drawW(); };
    if (g('psOk')) g('psOk').onclick = saveDraft;
    if (g('psRand')) g('psRand').onclick = function () { draft = randomStyle(); apply(draft); drawW(); };
    if (g('psAll')) g('psAll').onclick = function () { all(); };
  }
  function all() {
    if (!own) return; draft = draft || clean(mine); sheet.classList.add('on');
    var B = $('#psB'); $('#psT').textContent = '⚙️ ' + t('كل إعدادات البروفايل', 'All profile settings');
    var h = STEPS.slice(0, -1).map(function (s) { return '<div class="stepT" style="margin-top:14px">' + s.i + ' ' + t(s.a, s.e) + '</div>' + s.f.map(function (k) { return ctl(k, draft); }).join(''); }).join('');
    h += '<div class="stepT" style="margin-top:14px">📋 ' + t('كود الشكل', 'Style code') + '</div><p class="hint">' + t('انسخه وابعته لصاحبك، أو الزق كود هنا.', 'Copy it to a friend, or paste a code here.') + '</p><textarea id="psCode" style="min-height:70px;direction:ltr"></textarea><div class="ch"><button id="psCopy">📋 ' + t('انسخ', 'Copy') + '</button><button id="psPaste">📥 ' + t('طبّق الكود', 'Apply code') + '</button><button id="psRand">🎲 ' + t('عشوائي', 'Random') + '</button><button id="psWiz">🪄 ' + t('خطوة بخطوة', 'Step by step') + '</button></div>';
    h += '<div class="nav"><button id="psR">↺ ' + t('رجّع الأساسي', 'Reset') + '</button><span class="sp"></span><button class="pri" id="psOk">✓ ' + t('احفظ', 'Save') + '</button></div>';
    var sc = B.parentNode.scrollTop; B.innerHTML = h; B.parentNode.scrollTop = sc; wire(B, all);
    var g = function (id) { return document.getElementById(id); };
    g('psCode').value = btoa(unescape(encodeURIComponent(JSON.stringify(draft))));
    g('psCopy').onclick = function () { var v = g('psCode').value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast(t('اتنسخ ✓', 'Copied ✓')); }, function () { g('psCode').select(); }); };
    g('psPaste').onclick = function () { try { draft = clean(JSON.parse(decodeURIComponent(escape(atob(g('psCode').value.trim()))))); apply(draft); all(); toast('✓'); } catch (e) { toast(t('الكود ده مش مظبوط', 'That code is not valid')); } };
    g('psRand').onclick = function () { draft = randomStyle(); apply(draft); all(); };
    g('psWiz').onclick = function () { wizard(0); };
    g('psR').onclick = function () { draft = clean({}); apply(draft); all(); };
    g('psOk').onclick = saveDraft;
  }
  function randomStyle() {
    var r = {}, pick = function (o) { var k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
    Object.keys(DEF).forEach(function (k) { var f = F[k]; if (f.o) r[k] = pick(f.o); else if (f.n) r[k] = Math.round(f.n[0] + Math.random() * (f.n[1] - f.n[0])); else r[k] = DEF[k]; });
    var th = THEMES[r.theme]; r.acc = th[2]; r.bg1 = th[3]; r.nameC = th[2]; r.frameC = th[2]; r.coverC = th[2]; r.bg2 = '#' + ('00000' + Math.floor(Math.random() * 0xffffff).toString(16)).slice(-6);
    r.badge = EMO[Math.floor(Math.random() * EMO.length)]; r.coverE = r.badge; r.motion = 'on'; r.avSize = 90 + Math.round(Math.random() * 40); r.nameSize = 20 + Math.round(Math.random() * 10);
    return clean(r);
  }
  function saveDraft() {
    mine = S = clean(draft); draft = null; ls(KEY, JSON.stringify(mine)); apply(mine); sheet.classList.remove('on', 'peek');
    if (me) cloudSet(mine).then(function () { toast(t('اتحفظ ✓ — أي حد يفتح بروفايلك هيشوفه', 'Saved ✓ — visitors will see it')); }).catch(function () { toast(t('اتحفظ على الجهاز ده ✓ (السحابة لسه مش جاهزة)', 'Saved on this device ✓ (cloud not ready yet)')); });
    else toast(t('اتحفظ على الجهاز ده ✓', 'Saved on this device ✓'));
  }

  function addButtons() {
    if (!own) return;
    var acts = $('.acts'); if (acts && !$('#psBtn')) {
      var b = document.createElement('button'); b.id = 'psBtn'; b.innerHTML = '🎨 ' + t('ظبّط بروفايلك', 'Style profile'); b.onclick = function () { wizard(0); }; acts.appendChild(b);
      var b2 = document.createElement('button'); b2.id = 'psAllBtn'; b2.title = t('كل الإعدادات', 'All settings'); b2.textContent = '⚙️'; b2.onclick = function () { all(); }; acts.appendChild(b2);
    }
  }

  // ---------------- 🧭 editor guide ----------------
  var GS = [
    { s: '#pvc', a: ['المعاينة', 'Preview'], h: ['هنا بتشوف الفيديو وانت بتعدّل. ▶ تشغيل، والشريط تحته تروح لأي ثانية.', 'Watch your edit here. ▶ plays, the bar jumps to any second.'] },
    { s: '#tl', a: ['1) رتّب الكليبات', '1) Arrange clips'], h: ['اضغط على كليب تختاره. ⬅ ➡ تحرّكه، ✂️ تقصّه عند الخط، ⧉ نسخة، 🗑 مسح، ➕ تضيف كليب تاني.', 'Tap a clip to pick it. ⬅ ➡ move, ✂️ split, ⧉ copy, 🗑 delete, ➕ add another clip.'] },
    { s: '#cOpt', a: ['2) قص وسرعة', '2) Trim & speed'], h: ['من فين لفين، السرعة، وشكل الكليب.', 'Start/end, speed and fit of the clip.'] },
    { s: '#kfBox', a: ['3) حركة الكاميرا', '3) Camera moves'], h: ['حط ◆ عند ثانية وغيّر الزووم أو المكان أو اللف — والبرنامج يعمل الحركة بينهم لوحده. جرّب الجاهز.', 'Drop a ◆ at a second and change zoom / position / rotation — it animates between them. Try the presets.'] },
    { s: '#filt', a: ['4) الشكل', '4) Look'], h: ['اختار فلتر للفيديو كله، وتحته الدخلة بين الكليبات.', 'Pick a filter for the whole video, and the transition between clips below it.'] },
    { s: '#txts', a: ['5) الكلام', '5) Text'], h: ['➕ نص، اكتب، واختار مكانه وحركته وإمتى يظهر.', '➕ text, type, then pick where, how and when it shows.'] },
    { s: '#capIn', a: ['6) الوصف ومين يشوف', '6) Caption & who sees'], h: ['اكتب وصف، واختار 🌍 للكل أو 🔒 للأصحاب بس.', 'Write a caption and pick 🌍 everyone or 🔒 friends only.'] },
    { s: '#edPost', a: ['7) انشر!', '7) Post!'], h: ['لما تخلص اضغط هنا — هيتعمل فيديو ويتنشر على بروفايلك.', 'When you are done tap here — it renders and posts to your profile.'] },
  ];
  var gi = 0, gbox = null, ghl = null;
  function guide(i) {
    gi = i; if (!gbox) { gbox = document.createElement('div'); gbox.id = 'psG'; document.body.appendChild(gbox); }
    if (ghl) ghl.classList.remove('psHL');
    var s = GS[gi], el = $(s.s); el = el && (el.closest('.panel') || el.closest('.pv') || el);
    if (el) { ghl = el; el.classList.add('psHL'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    gbox.innerHTML = '<b>🧭 ' + esc(t(s.a[0], s.a[1])) + ' <small style="color:var(--mut)">' + (gi + 1) + '/' + GS.length + '</small></b><p>' + esc(t(s.h[0], s.h[1])) + '</p><div class="r">' + (gi ? '<button data-g="-1">→ ' + t('رجوع', 'Back') + '</button>' : '') + '<span class="sp"></span><button data-g="x">' + t('قفل', 'Close') + '</button>' + (gi < GS.length - 1 ? '<button class="pri" data-g="1">' + t('التالي', 'Next') + ' ←</button>' : '<button class="pri" data-g="x">' + t('تمام', 'Done') + ' ✓</button>') + '</div>';
    gbox.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var g = b.dataset.g; if (g === 'x') return endGuide(); guide(gi + +g); }; });
  }
  function endGuide() { if (ghl) ghl.classList.remove('psHL'); ghl = null; if (gbox) gbox.remove(); gbox = null; ls('ds_ed_guided', '1'); }
  var edTop = $('#ed .top');
  if (edTop && $('#edPost')) {
    var gb = document.createElement('button'); gb.id = 'psGuideBtn'; gb.innerHTML = '🧭 ' + t('خطوات', 'Steps'); gb.onclick = function () { gbox ? endGuide() : guide(0); };
    $('#edPost').before(gb);
    // first time the editor opens → offer the guide once
    var ed = $('#ed'); new MutationObserver(function () { if (ed.classList.contains('on')) { if (!ls('ds_ed_guided')) setTimeout(function () { if (ed.classList.contains('on') && !gbox) guide(0); }, 600); } else if (gbox) endGuide(); }).observe(ed, { attributes: true, attributeFilter: ['class'] });
  }

  window.DS_PSTYLE = { wizard: wizard, all: all, guide: guide, apply: apply, clean: clean, css: css, get: function () { return S; }, random: randomStyle, ready: ready };
})();
