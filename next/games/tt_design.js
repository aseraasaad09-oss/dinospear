// THE TEXT — Design studio V01. Before the game is built, THE TEXT shows 3 designs made from your story.
// Pick one, change anything yourself (hero shape/colour/hat/pet, world, time, weather, sky, enemies) with a live picture,
// then "Continue" and THE TEXT finishes the game with your design. Also opens from ⚙ settings / 🎨 on a game card.
// API: window.TT_DESIGN.open(game, done)   — game.ans is changed in place, done() is called when you press Continue.
(function () {
  if (window.TT_DESIGN) return;
  var en = function () { try { return (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return en() ? e : a; };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var KEYS = ['view', 'shape', 'color', 'x_size', 'x_hat', 'x_pet', 'x_trail', 'map', 'time', 'weather', 'x_sky', 'x_light', 'x_fog', 'enemy', 'x_foecol', 'x_fsize'];

  // ---------- what the controls offer ----------
  var HERO_C = ['#22c55e', '#3b82f6', '#f97316', '#ec4899', '#facc15', '#a855f7', '#f8fafc', '#ef4444', '#14b8a6'];
  var SKY_C = ['auto', '#7dd3fc', '#f9a8d4', '#c4b5fd', '#fdba74', '#86efac', '#0f172a', '#1e1b4b'];
  var FOE_C = ['auto', '#ef4444', '#7c3aed', '#0ea5e9', '#84cc16', '#111827', '#f8fafc'];
  var OPT = {
    view: [['3d', '3D', '3D'], ['2d', '2D', '2D']],
    shape: [['circle', '● دايرة', '● Circle'], ['square', '■ مربع', '■ Square'], ['triangle', '▲ مثلث', '▲ Triangle']],
    x_size: [['s', 'صغير', 'Small'], ['m', 'عادي', 'Normal'], ['l', 'كبير', 'Big']],
    x_hat: [['none', 'ولا حاجة', 'None'], ['crown', '👑 تاج', '👑 Crown'], ['cap', '🧢 كاب', '🧢 Cap'], ['helmet', '⛑ خوذة', '⛑ Helmet']],
    x_pet: [['none', 'مفيش', 'None'], ['dog', '🐶 كلب', '🐶 Dog'], ['cat', '🐱 قطة', '🐱 Cat'], ['dinopet', '🦖 داينو', '🦖 Dino']],
    x_trail: [['no', 'من غير لمعة', 'No sparkle'], ['yes', '✨ لمعة', '✨ Sparkle']],
    map: [['auto', 'من قصتي', 'From my story'], ['island', 'جزيرة', 'Island'], ['path', 'طريق طويل', 'Long road'], ['city', 'مدينة', 'City'], ['maze', 'متاهة', 'Maze'], ['levels', 'منصات في الهوا', 'Floating'], ['arena', 'ساحة', 'Arena']],
    time: [['auto', 'من قصتي', 'From story'], ['day', '☀ نهار', '☀ Day'], ['sunset', '🌇 غروب', '🌇 Sunset'], ['night', '🌙 ليل', '🌙 Night']],
    weather: [['auto', 'من قصتي', 'From story'], ['clear', 'صافي', 'Clear'], ['rain', '🌧 مطر', '🌧 Rain'], ['snow', '❄ تلج', '❄ Snow']],
    x_light: [['n', 'عادية', 'Normal'], ['dim', 'خافتة', 'Dim'], ['bright', 'قوية', 'Bright']],
    x_fog: [['n', 'عادي', 'Normal'], ['clear', 'صافي', 'Clear'], ['thick', 'ضباب تقيل', 'Thick fog']],
    enemy: [['auto', 'من قصتي', 'From story'], ['creature', '👾 وحوش', '👾 Monsters'], ['robot', '🤖 روبوتات', '🤖 Robots'], ['ghost', '👻 أشباح', '👻 Ghosts'], ['soldier', '💂 حراس', '💂 Guards'], ['dragon', '🐉 تنين', '🐉 Dragon']],
    x_fsize: [['n', 'عادي', 'Normal'], ['s', 'صغير', 'Small'], ['l', 'كبير', 'Big']]
  };
  var SECTIONS = [
    ['🦸', 'البطل', 'Hero', [['shape'], ['color', 'c', HERO_C], ['x_size'], ['x_hat'], ['x_pet'], ['x_trail']]],
    ['🌍', 'العالم', 'World', [['view'], ['map'], ['time'], ['weather'], ['x_sky', 'c', SKY_C], ['x_light'], ['x_fog']]],
    ['👾', 'الأعداء', 'Enemies', [['enemy'], ['x_foecol', 'c', FOE_C], ['x_fsize']]]
  ];
  var LBL = { view: ['شكل اللعبة', 'Game look'], shape: ['شكل البطل', 'Hero shape'], color: ['لون البطل', 'Hero colour'], x_size: ['حجمه', 'Size'], x_hat: ['على راسه', 'Hat'], x_pet: ['حيوان معاه', 'Pet'], x_trail: ['لمعة', 'Trail'],
    map: ['الخريطة', 'Map'], time: ['الوقت', 'Time'], weather: ['الجو', 'Weather'], x_sky: ['لون السما', 'Sky colour'], x_light: ['الإضاءة', 'Light'], x_fog: ['الضباب', 'Fog'],
    enemy: ['نوع الأعداء', 'Enemy type'], x_foecol: ['لون الأعداء', 'Enemy colour'], x_fsize: ['حجم الأعداء', 'Enemy size'] };

  // ---------- 3 designs from the story ----------
  function guess(story) {
    var s = String(story || '');
    return { night: /(ليل|ضلمة|ظلام|night|dark)/i.test(s), snow: /(تلج|ثلج|جليد|snow|ice)/i.test(s), rain: /(مطر|عاصف|rain|storm)/i.test(s), space: /(فضاء|كوكب|صاروخ|space|planet|rocket)/i.test(s),
      ghost: /(شبح|أشباح|رعب|ghost|haunt|scary)/i.test(s), robot: /(روبوت|آلي|robot|machine)/i.test(s), dragon: /(تنين|dragon)/i.test(s), city: /(مدين|شارع|city|street)/i.test(s) };
  }
  function designs(g) {
    var a = g.ans || {}, s = guess(g.story);
    var base = {}; KEYS.forEach(function (k) { if (a[k] != null) base[k] = a[k]; });
    base = Object.assign({ view: '3d', shape: 'circle', color: '#22c55e', x_size: 'm', x_hat: 'none', x_pet: 'none', x_trail: 'no', map: 'auto', time: 'auto', weather: 'auto', x_sky: 'auto', x_light: 'n', x_fog: 'n', enemy: 'auto', x_foecol: 'auto', x_fsize: 'n' }, base);
    var d1 = Object.assign({}, base, { _n: T('📖 زي قصتك', '📖 Like your story'),
      time: base.time !== 'auto' ? base.time : s.night ? 'night' : 'day', weather: base.weather !== 'auto' ? base.weather : s.snow ? 'snow' : s.rain ? 'rain' : 'clear',
      enemy: base.enemy !== 'auto' ? base.enemy : s.ghost ? 'ghost' : s.robot ? 'robot' : s.dragon ? 'dragon' : 'creature', map: base.map !== 'auto' ? base.map : s.city ? 'city' : 'auto' });
    var d2 = Object.assign({}, base, { _n: T('☀ مغامرة مبهجة', '☀ Bright adventure'), time: 'day', weather: 'clear', x_sky: pick(['#7dd3fc', '#86efac', '#f9a8d4']), x_light: 'bright', x_fog: 'clear',
      color: pick(['#f97316', '#facc15', '#ec4899', '#3b82f6']), shape: pick(['circle', 'square']), x_hat: pick(['cap', 'crown']), x_pet: pick(['dog', 'cat', 'dinopet']), x_trail: 'yes', map: pick(['island', 'levels', 'path']), enemy: pick(['creature', 'robot']), x_foecol: pick(['#7c3aed', '#ef4444']) });
    var d3 = Object.assign({}, base, { _n: T('🌙 ليل غامض', '🌙 Mystery night'), time: 'night', weather: pick(['rain', 'snow', 'clear']), x_sky: pick(['#1e1b4b', '#0f172a']), x_light: 'dim', x_fog: 'thick',
      color: pick(['#a855f7', '#14b8a6', '#f8fafc']), shape: pick(['triangle', 'circle']), x_hat: pick(['helmet', 'none']), x_pet: pick(['none', 'cat']), x_trail: 'yes', map: pick(['maze', 'city', 'arena']), enemy: pick(['ghost', 'soldier', 'dragon']), x_foecol: pick(['#84cc16', '#0ea5e9', '#f8fafc']), x_fsize: pick(['n', 'l']) });
    return [d1, d2, d3];
  }

  // ---------- the picture ----------
  function skyOf(d) {
    if (d.x_sky && d.x_sky !== 'auto') return [d.x_sky, shade(d.x_sky, -0.35)];
    if (d.time === 'night') return ['#0b1026', '#312e81']; if (d.time === 'sunset') return ['#f97316', '#7c2d12']; return ['#7dd3fc', '#e0f2fe'];
  }
  function shade(hex, f) { var n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return hex; var r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = function (c) { return Math.max(0, Math.min(255, Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f))); }; return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')'; }
  function body(cx, sh, x, y, r, col) {
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(x, y + r * 0.95, r * 0.9, r * 0.28, 0, 0, 7); cx.fill();
    var gr = cx.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, '#ffffffaa'); gr.addColorStop(0.3, col); gr.addColorStop(1, shade(col, -0.25)); cx.fillStyle = gr; cx.beginPath();
    if (sh === 'square') { if (cx.roundRect) cx.roundRect(x - r, y - r, r * 2, r * 2, r * 0.3); else cx.rect(x - r, y - r, r * 2, r * 2); } else if (sh === 'triangle') { cx.moveTo(x, y - r * 1.1); cx.lineTo(x + r, y + r * 0.8); cx.lineTo(x - r, y + r * 0.8); cx.closePath(); } else cx.arc(x, y, r, 0, 7);
    cx.fill(); cx.lineWidth = 2; cx.strokeStyle = 'rgba(0,0,0,.3)'; cx.stroke();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x - r * 0.3, y - r * 0.15, r * 0.2, 0, 7); cx.arc(x + r * 0.3, y - r * 0.15, r * 0.2, 0, 7); cx.fill();
    cx.fillStyle = '#0f172a'; cx.beginPath(); cx.arc(x - r * 0.25, y - r * 0.12, r * 0.1, 0, 7); cx.arc(x + r * 0.35, y - r * 0.12, r * 0.1, 0, 7); cx.fill();
  }
  function foe(cx, d, x, y, r) {
    var c = d.x_foecol && d.x_foecol !== 'auto' ? d.x_foecol : ({ robot: '#94a3b8', ghost: '#e2e8f0', soldier: '#b91c1c', dragon: '#16a34a' }[d.enemy] || '#7c3aed');
    cx.fillStyle = c; cx.strokeStyle = 'rgba(0,0,0,.35)'; cx.lineWidth = 2; cx.beginPath();
    if (d.enemy === 'ghost') { cx.globalAlpha = 0.85; cx.arc(x, y - r * 0.2, r, Math.PI, 0); cx.lineTo(x + r, y + r); for (var i = 0; i < 4; i++) cx.lineTo(x + r - (i + 0.5) * r / 2, y + r * (i % 2 ? 1 : 0.6)); cx.lineTo(x - r, y + r); cx.closePath(); }
    else if (d.enemy === 'robot') { cx.rect(x - r * 0.8, y - r, r * 1.6, r * 1.8); cx.moveTo(x, y - r); cx.lineTo(x, y - r * 1.5); }
    else if (d.enemy === 'dragon') { cx.moveTo(x - r * 1.2, y + r); cx.lineTo(x - r * 0.3, y - r * 1.2); cx.lineTo(x + r * 0.2, y - r * 0.4); cx.lineTo(x + r * 1.3, y - r * 0.9); cx.lineTo(x + r, y + r); cx.closePath(); }
    else if (d.enemy === 'soldier') { cx.rect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.6); cx.moveTo(x + r * 0.6 + 4, y - r * 1.4); }
    else { cx.ellipse(x, y, r * 1.1, r * 0.9, 0, 0, 7); }
    cx.fill(); cx.stroke(); cx.globalAlpha = 1;
    cx.fillStyle = '#fef08a'; cx.beginPath(); cx.arc(x - r * 0.3, y - r * 0.25, r * 0.16, 0, 7); cx.arc(x + r * 0.3, y - r * 0.25, r * 0.16, 0, 7); cx.fill();
    cx.fillStyle = '#111'; cx.fillRect(x - r * 0.35, y + r * 0.2, r * 0.7, r * 0.12);
  }
  function draw(cv, d, seed) {
    var cx = cv.getContext('2d'), W = cv.width, H = cv.height, rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(seed || 7);
    var sk = skyOf(d), g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (d.time === 'night') { cx.fillStyle = '#fff'; for (var i = 0; i < 40; i++) cx.fillRect(rnd() * W, rnd() * H * 0.5, 1.5, 1.5); cx.fillStyle = '#fef9c3'; cx.beginPath(); cx.arc(W * 0.82, H * 0.18, H * 0.07, 0, 7); cx.fill(); }
    else { cx.fillStyle = d.time === 'sunset' ? '#fde047' : '#fffbeb'; cx.beginPath(); cx.arc(W * 0.82, H * (d.time === 'sunset' ? 0.42 : 0.17), H * 0.08, 0, 7); cx.fill(); }
    var groundC = { city: '#6b7280', maze: '#57534e', arena: '#a16207', island: '#eab308', levels: '#16a34a', path: '#65a30d' }[d.map] || '#4d8b3a';
    if (d.time === 'night') groundC = shade(groundC, -0.45); if (d.weather === 'snow') groundC = '#e2e8f0';
    var gy = H * 0.72;
    if (d.map === 'levels') { cx.fillStyle = groundC; [[0.05, 0.6, 0.3], [0.42, 0.5, 0.22], [0.7, 0.66, 0.28]].forEach(function (p) { cx.fillRect(p[0] * W, p[1] * H, p[2] * W, H * 0.05); }); gy = H * 0.6; }
    else { cx.fillStyle = groundC; cx.fillRect(0, gy, W, H - gy); }
    for (var t = 0; t < 5; t++) {   // props
      var px = rnd() * W, py = d.map === 'levels' ? H * 0.5 : gy, s = H * (0.08 + rnd() * 0.07);
      if (d.map === 'city' || d.map === 'maze') { cx.fillStyle = shade(groundC, -0.25 - rnd() * 0.2); cx.fillRect(px, py - s * 2, s, s * 2); if (d.time === 'night') { cx.fillStyle = '#fde68a'; cx.fillRect(px + s * 0.3, py - s * 1.6, s * 0.2, s * 0.2); } }
      else { cx.fillStyle = d.weather === 'snow' ? '#f1f5f9' : shade('#166534', d.time === 'night' ? -0.5 : 0); cx.beginPath(); cx.moveTo(px, py - s * 1.8); cx.lineTo(px + s * 0.6, py); cx.lineTo(px - s * 0.6, py); cx.fill(); }
    }
    var hr = H * ({ s: 0.07, l: 0.13 }[d.x_size] || 0.1), hx = W * 0.3, hy = gy - hr;
    if (d.x_trail === 'yes') { for (var k = 0; k < 12; k++) { cx.fillStyle = 'rgba(253,224,71,' + (0.8 - k * 0.06) + ')'; cx.beginPath(); cx.arc(hx - hr - k * hr * 0.35, hy + (rnd() - 0.5) * hr, hr * 0.12, 0, 7); cx.fill(); } }
    body(cx, d.shape, hx, hy, hr, d.color || '#22c55e');
    if (d.x_hat === 'crown') { cx.fillStyle = '#facc15'; cx.beginPath(); cx.moveTo(hx - hr * 0.5, hy - hr * 0.85); cx.lineTo(hx - hr * 0.5, hy - hr * 1.35); cx.lineTo(hx - hr * 0.2, hy - hr * 1.1); cx.lineTo(hx, hy - hr * 1.45); cx.lineTo(hx + hr * 0.2, hy - hr * 1.1); cx.lineTo(hx + hr * 0.5, hy - hr * 1.35); cx.lineTo(hx + hr * 0.5, hy - hr * 0.85); cx.fill(); }
    if (d.x_hat === 'cap') { cx.fillStyle = '#ef4444'; cx.beginPath(); cx.arc(hx, hy - hr * 0.8, hr * 0.6, Math.PI, 0); cx.fill(); cx.fillRect(hx, hy - hr * 0.85, hr * 0.9, hr * 0.12); }
    if (d.x_hat === 'helmet') { cx.fillStyle = '#94a3b8'; cx.beginPath(); cx.arc(hx, hy - hr * 0.55, hr * 0.85, Math.PI, 0); cx.fill(); }
    if (d.x_pet && d.x_pet !== 'none') { var pr = hr * 0.45; body(cx, 'circle', hx - hr * 1.8, gy - pr, pr, { dog: '#b45309', cat: '#f5f5f4', dinopet: '#4ade80' }[d.x_pet]); }
    var fr = H * ({ s: 0.07, l: 0.15 }[d.x_fsize] || 0.1) * (d.enemy === 'dragon' ? 1.3 : 1); foe(cx, d, W * 0.72, gy - fr, fr);
    if (d.weather === 'rain') { cx.strokeStyle = 'rgba(191,219,254,.7)'; cx.lineWidth = 1.5; cx.beginPath(); for (var r = 0; r < 60; r++) { var rx = rnd() * W, ry = rnd() * H; cx.moveTo(rx, ry); cx.lineTo(rx - 3, ry + 10); } cx.stroke(); }
    if (d.weather === 'snow') { cx.fillStyle = '#fff'; for (var n = 0; n < 60; n++) { cx.beginPath(); cx.arc(rnd() * W, rnd() * H, 1.8, 0, 7); cx.fill(); } }
    if (d.x_fog === 'thick') { cx.fillStyle = 'rgba(203,213,225,.35)'; cx.fillRect(0, 0, W, H); }
    if (d.x_light === 'dim') { cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(0, 0, W, H); } else if (d.x_light === 'bright') { cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fillRect(0, 0, W, H); }
    cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(8, 8, 34, 20); cx.fillStyle = '#fff'; cx.font = '900 12px system-ui'; cx.textAlign = 'center'; cx.fillText(d.view === '2d' ? '2D' : '3D', 25, 22);
  }

  // ---------- the studio ----------
  var css = '#ttDz{position:fixed;inset:0;z-index:2147483000;background:#070b18;overflow:auto;font:700 14px system-ui,sans-serif;color:#fff;padding:14px}#ttDz .bx{max-width:980px;margin:0 auto}' +
    '#ttDz h2{margin:4px 0 4px;font-size:22px;color:#fde047}#ttDz p.s{margin:0 0 12px;opacity:.8;font-weight:600;line-height:1.6}#ttDz .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}' +
    '#ttDz .cd{background:#0f172a;border:2px solid #334155;border-radius:18px;padding:8px;cursor:pointer;text-align:start;color:#fff;font:inherit}#ttDz .cd:hover,#ttDz .cd:focus-visible{border-color:#facc15}#ttDz .cd canvas{width:100%;border-radius:12px;display:block}#ttDz .cd b{display:block;margin:8px 4px 2px;font-size:16px}' +
    '#ttDz .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#ttDz button.b{border:0;border-radius:13px;padding:11px 16px;font:900 15px system-ui;color:#fff;background:rgba(255,255,255,.13);cursor:pointer}#ttDz button.go{background:#22c55e;color:#052e16}' +
    '#ttDz .ed{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:start}@media(max-width:760px){#ttDz .ed{grid-template-columns:1fr}}#ttDz .ed canvas{width:100%;border-radius:16px;border:2px solid #334155;position:sticky;top:0}' +
    '#ttDz details{background:#0f172a;border:1px solid #334155;border-radius:14px;padding:6px 10px;margin-bottom:8px}#ttDz summary{cursor:pointer;font-size:16px;padding:6px 0}#ttDz .f{margin:8px 0}#ttDz .f>div{opacity:.75;font-size:12.5px;margin-bottom:4px}' +
    '#ttDz .ch{display:flex;gap:5px;flex-wrap:wrap}#ttDz .ch button{border:2px solid transparent;border-radius:10px;padding:6px 10px;font:800 13px system-ui;color:#fff;background:rgba(255,255,255,.1);cursor:pointer}#ttDz .ch button.on{border-color:#22c55e;background:#14532d}' +
    '#ttDz .sw{width:30px;height:30px;border-radius:50%;padding:0!important}#ttDz .sw.on{outline:3px solid #facc15;outline-offset:2px}#ttDz input[type=color]{width:38px;height:32px;border:0;background:none;padding:0;cursor:pointer}';

  function open(g, done) {
    var old = document.getElementById('ttDz'); if (old) old.remove();
    if (!document.getElementById('ttDzCss')) { var st = document.createElement('style'); st.id = 'ttDzCss'; st.textContent = css; document.head.appendChild(st); }
    g.ans = g.ans || {};
    var w = document.createElement('div'); w.id = 'ttDz'; w.dir = en() ? 'ltr' : 'rtl'; document.body.appendChild(w);
    var list = designs(g), cur = null;
    function finish() {
      KEYS.forEach(function (k) { if (cur[k] != null) g.ans[k] = cur[k]; });
      if (cur.color) g.ans.w_color1 = '';   // your picked colour wins over a colour word from the questions
      w.remove(); try { done && done(); } catch (e) { console.error(e); }
    }
    function pickScreen() {
      var h = '<div class="bx"><h2>🎨 ' + T('اختار ديزاين للعبتك', 'Pick a design for your game') + (g.title ? ' — ' + esc(g.title) : '') + '</h2><p class="s">' + T('دي 3 ديزاينات عملتها من قصتك. اختار واحد، وبعدين تقدر تغيّر فيه أي حاجة بنفسك، وأنا أكمّل بناء اللعبة.', 'Here are 3 designs made from your story. Pick one, change anything you like, and I will finish building the game.') + '</p><div class="cards">';
      list.forEach(function (d, i) { h += '<button type="button" class="cd" data-i="' + i + '"><canvas width="480" height="270"></canvas><b>' + d._n + '</b></button>'; });
      h += '</div><div class="row"><button type="button" class="b" data-re>🎲 ' + T('ديزاينات تانية', 'New designs') + '</button><button type="button" class="b" data-skip>' + T('كمّل من غير تغيير', 'Continue without changes') + ' ▶</button></div></div>';
      w.innerHTML = h;
      [].forEach.call(w.querySelectorAll('.cd'), function (b, i) { draw(b.querySelector('canvas'), list[i], 11 + i * 7); b.onclick = function () { cur = Object.assign({}, list[i]); editScreen(); }; });
      w.querySelector('[data-re]').onclick = function () { list = designs(g); pickScreen(); };
      w.querySelector('[data-skip]').onclick = function () { cur = {}; w.remove(); done && done(); };
    }
    function editScreen() {
      var h = '<div class="bx"><h2>✏️ ' + T('عدّل الديزاين بنفسك', 'Change the design yourself') + '</h2><p class="s">' + T('أي حاجة تغيّرها بتظهر في الصورة على طول. لما تخلّص دوس «كمّل».', 'Every change shows in the picture right away. Press Continue when you are done.') + '</p><div class="ed"><canvas width="640" height="360"></canvas><div>';
      SECTIONS.forEach(function (s, si) {
        h += '<details' + (si === 0 ? ' open' : '') + '><summary>' + s[0] + ' ' + T(s[1], s[2]) + '</summary>';
        s[3].forEach(function (f) {
          var k = f[0]; h += '<div class="f"><div>' + T(LBL[k][0], LBL[k][1]) + '</div><div class="ch" data-k="' + k + '">';
          if (f[1] === 'c') { f[2].forEach(function (c) { h += c === 'auto' ? '<button type="button" data-v="auto">' + T('تلقائي', 'Auto') + '</button>' : '<button type="button" class="sw" data-v="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }); h += '<input type="color" data-pick="' + k + '" value="' + (/^#/.test(cur[k] || '') ? cur[k] : '#22c55e') + '">'; }
          else OPT[k].forEach(function (o) { h += '<button type="button" data-v="' + o[0] + '">' + T(o[1], o[2]) + '</button>'; });
          h += '</div></div>';
        });
        h += '</details>';
      });
      h += '</div></div><div class="row"><button type="button" class="b go" data-go>▶ ' + T('كمّل وابني اللعبة', 'Continue — build the game') + '</button><button type="button" class="b" data-back>↩ ' + T('رجوع للديزاينات', 'Back to designs') + '</button></div></div>';
      w.innerHTML = h; w.scrollTop = 0;
      var cv = w.querySelector('.ed canvas');
      function mark() { [].forEach.call(w.querySelectorAll('.ch'), function (row) { var k = row.dataset.k; [].forEach.call(row.querySelectorAll('button'), function (b) { b.classList.toggle('on', String(cur[k] == null ? '' : cur[k]) === b.dataset.v); }); }); draw(cv, cur, 11); }
      w.querySelector('.ed').addEventListener('click', function (e) { var b = e.target.closest('.ch button'); if (!b) return; cur[b.parentNode.dataset.k] = b.dataset.v; mark(); });
      [].forEach.call(w.querySelectorAll('[data-pick]'), function (inp) { inp.oninput = function () { cur[inp.dataset.pick] = inp.value; mark(); }; });
      w.querySelector('[data-go]').onclick = finish;
      w.querySelector('[data-back]').onclick = pickScreen;
      mark();
    }
    pickScreen();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.TT_DESIGN = { open: open, designs: designs, draw: draw };
})();
