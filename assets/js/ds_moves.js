/* DINOSPEAR MOVES V01 (stage 28) — 50 ready animations (emotes) for ANY 2D hero (DSChar: dino, cat, honey badger, lion, all 50 skins).
   A move = { k, i: emoji, n: [ar, en], d: seconds, f(p, t) -> { x, y, r, sx, sy, a, face, walk, air, fx } }  (p = 0..1 progress, t = seconds)
   DSMoves.list · DSMoves.get(k) · DSMoves.pose(k, t) · DSMoves.mine() / DSMoves.setMine(k)  (your signature move, localStorage ds_sig_move)
   DSMoves.draw(cx, k, t, x, feetY, h, opt) draws the hero doing the move (uses DSChar.draw; falls back to a simple dino). */
(function () {
  if (window.DSMoves) return;
  var S = Math.sin, C = Math.cos, PI = Math.PI, ab = Math.abs;
  var hop = function (p, n, h) { return -ab(S(p * PI * n)) * h; };
  var M = [
    ['wave', '👋', ['تلويحة', 'Wave'], 1.2, function (p, t) { return { r: S(t * 10) * 0.12 }; }],
    ['hop', '🐇', ['نطّة', 'Hop'], 1, function (p) { return { y: hop(p, 2, 40), air: true }; }],
    ['bigjump', '🦘', ['نطّة كبيرة', 'Big jump'], 1.2, function (p) { return { y: hop(p, 1, 120), sy: p < .1 ? .8 : 1, air: p > .1 && p < .9 }; }],
    ['spin', '🌀', ['لفّة', 'Spin'], 1, function (p) { return { sx: C(p * PI * 4) }; }],
    ['flip', '🤸', ['شقلبة', 'Flip'], 1.2, function (p) { return { y: hop(p, 1, 90), r: p * PI * 2, air: true }; }],
    ['backflip', '🔄', ['شقلبة لورا', 'Backflip'], 1.2, function (p) { return { y: hop(p, 1, 90), r: -p * PI * 2, air: true }; }],
    ['dance', '💃', ['رقصة', 'Dance'], 2, function (p, t) { return { x: S(t * 6) * 20, r: S(t * 12) * .15, y: hop(p, 8, 10), walk: t * 10 }; }],
    ['moonwalk', '🕺', ['مون ووك', 'Moonwalk'], 2, function (p, t) { return { x: 60 - p * 120, face: 1, walk: -t * 12 }; }],
    ['shake', '🫨', ['رعشة', 'Shake'], 1, function (p, t) { return { x: S(t * 60) * 6 }; }],
    ['bow', '🙇', ['انحناءة', 'Bow'], 1.4, function (p) { return { r: S(p * PI) * .5 }; }],
    ['victory', '🏆', ['فوز', 'Victory'], 1.6, function (p) { return { y: hop(p, 3, 35), fx: '🎉', air: true }; }],
    ['cry', '😭', ['عياط', 'Cry'], 1.6, function (p, t) { return { sy: 1 - ab(S(t * 8)) * .06, fx: '💧' }; }],
    ['laugh', '😂', ['ضحك', 'Laugh'], 1.4, function (p, t) { return { sy: 1 + S(t * 25) * .06, r: S(t * 6) * .08, fx: '😂' }; }],
    ['angry', '😡', ['زعلان', 'Angry'], 1.2, function (p, t) { return { x: S(t * 40) * 3, sx: 1.05, fx: '💢' }; }],
    ['sleep', '😴', ['نوم', 'Sleep'], 2, function (p, t) { return { r: .9, y: 10, sy: 1 + S(t * 2) * .04, fx: '💤' }; }],
    ['love', '😍', ['حب', 'Love'], 1.6, function (p, t) { return { y: hop(p, 2, 15), fx: '❤️' }; }],
    ['think', '🤔', ['بيفكّر', 'Think'], 2, function (p, t) { return { r: S(t * 2) * .1, fx: '💭' }; }],
    ['shock', '😱', ['اتخض', 'Shocked'], 1, function (p) { return { y: p < .3 ? -40 * S(p / .3 * PI) : 0, sy: p < .3 ? 1.2 : 1, fx: '❗' }; }],
    ['run', '🏃', ['جري', 'Run'], 1.4, function (p, t) { return { x: S(p * PI * 2) * 80, face: C(p * PI * 2) >= 0 ? 1 : -1, walk: t * 20 }; }],
    ['walk', '🚶', ['مشي', 'Walk'], 2, function (p, t) { return { x: -60 + p * 120, walk: t * 9 }; }],
    ['squat', '🏋️', ['سكوات', 'Squats'], 1.6, function (p, t) { return { sy: 1 - ab(S(t * 4)) * .25, sx: 1 + ab(S(t * 4)) * .12 }; }],
    ['pushup', '💪', ['ضغط', 'Push-ups'], 1.6, function (p, t) { return { r: 1.3, y: 20 - ab(S(t * 4)) * 10 }; }],
    ['boxing', '🥊', ['ملاكمة', 'Boxing'], 1.4, function (p, t) { return { x: S(t * 16) * 12, r: S(t * 16) * .1, fx: '💥' }; }],
    ['kick', '🦵', ['شلوط', 'Kick'], 1, function (p) { return { r: -S(p * PI) * .6, x: S(p * PI) * 20 }; }],
    ['karate', '🥋', ['كاراتيه', 'Karate'], 1.4, function (p, t) { return { y: hop(p, 2, 50), r: S(p * PI * 2) * .5, air: true }; }],
    ['ninja', '🥷', ['اختفاء نينجا', 'Ninja vanish'], 1.6, function (p) { return { a: p < .4 ? 1 - p / .4 : p > .6 ? (p - .6) / .4 : 0, fx: '💨' }; }],
    ['teleport', '✨', ['انتقال', 'Teleport'], 1.4, function (p) { return { x: p < .5 ? 0 : 80, sx: ab(C(p * PI * 2)), fx: '✨' }; }],
    ['grow', '🍄', ['يكبر', 'Grow'], 1.6, function (p) { var s = 1 + S(p * PI) * .6; return { sx: s, sy: s }; }],
    ['shrink', '🐜', ['يصغر', 'Shrink'], 1.6, function (p) { var s = 1 - S(p * PI) * .5; return { sx: s, sy: s }; }],
    ['jelly', '🍮', ['جيلي', 'Jelly'], 1.2, function (p, t) { return { sx: 1 + S(t * 20) * .15 * (1 - p), sy: 1 - S(t * 20) * .15 * (1 - p) }; }],
    ['bounce', '🏀', ['كورة', 'Bounce'], 1.6, function (p) { var y = hop(p, 4, 60 * (1 - p)); return { y: y, sy: y > -3 ? .85 : 1.05, air: y < -3 }; }],
    ['float', '🎈', ['طاير', 'Float'], 2, function (p, t) { return { y: -40 - S(t * 3) * 12, r: S(t * 2) * .08, air: true }; }],
    ['fly', '🦅', ['طيران', 'Fly'], 2, function (p, t) { return { x: S(p * PI * 2) * 90, y: -70 - S(p * PI * 4) * 25, r: C(p * PI * 2) * .2, air: true }; }],
    ['rocket', '🚀', ['صاروخ', 'Rocket'], 1.6, function (p) { return { y: p < .5 ? -p * p * 600 : -(1 - p) * (1 - p) * 600, fx: '🔥', air: true }; }],
    ['tornado', '🌪️', ['زوبعة', 'Tornado'], 1.6, function (p) { return { sx: C(p * PI * 10), y: -S(p * PI) * 50, air: true }; }],
    ['earthquake', '🌋', ['زلزال', 'Quake'], 1.2, function (p, t) { return { x: S(t * 50) * 8, y: S(t * 37) * 4 }; }],
    ['freeze', '🧊', ['اتجمّد', 'Freeze'], 1.6, function (p, t) { return { x: p > .2 ? 0 : S(t * 40) * 3, fx: '❄️' }; }],
    ['fire', '🔥', ['ولّع', 'On fire'], 1.4, function (p, t) { return { y: hop(p, 6, 12), fx: '🔥' }; }],
    ['magic', '🪄', ['سحر', 'Magic'], 1.6, function (p, t) { return { r: S(t * 4) * .1, fx: '🌟' }; }],
    ['music', '🎵', ['مزيكا', 'Music'], 2, function (p, t) { return { r: S(t * 7) * .18, y: hop(p, 4, 8), fx: '🎵' }; }],
    ['drum', '🥁', ['طبلة', 'Drum'], 1.4, function (p, t) { return { sy: 1 - ab(S(t * 14)) * .08, fx: '🥁' }; }],
    ['guitar', '🎸', ['جيتار', 'Guitar'], 1.6, function (p, t) { return { r: -.15 + S(t * 9) * .1, fx: '🎸' }; }],
    ['selfie', '🤳', ['سيلفي', 'Selfie'], 1.4, function (p) { return { r: .12, fx: p > .6 ? '📸' : '' }; }],
    ['eat', '🍔', ['أكل', 'Eat'], 1.6, function (p, t) { return { sy: 1 + S(t * 12) * .04, fx: '🍔' }; }],
    ['coin', '🪙', ['فلوس', 'Rich'], 1.6, function (p, t) { return { y: hop(p, 3, 25), fx: '🪙', air: true }; }],
    ['crown', '👑', ['تتويج', 'Crowned'], 1.6, function (p) { return { sy: 1 + S(p * PI) * .1, fx: '👑' }; }],
    ['ghost', '👻', ['شبح', 'Ghost'], 2, function (p, t) { return { a: .35 + ab(S(t * 3)) * .5, y: -20 - S(t * 3) * 10, air: true }; }],
    ['zombie', '🧟', ['زومبي', 'Zombie walk'], 2, function (p, t) { return { x: -50 + p * 100, r: .15 + S(t * 4) * .1, walk: t * 4 }; }],
    ['robot', '🤖', ['روبوت', 'Robot'], 1.6, function (p, t) { var s = Math.floor(t * 6) % 4; return { r: [0, .2, 0, -.2][s], x: [0, 6, 0, -6][s] }; }],
    ['sphinx', '🗿', ['وضعة أبو الهول', 'Sphinx pose'], 2, function (p, t) { return { r: 1.2, y: 12, sx: 1.05, fx: p > .5 ? '✨' : '' }; }]
  ];
  var LIST = M.map(function (m) { return { k: m[0], i: m[1], n: m[2], d: m[3], f: m[4] }; });
  function get(k) { for (var i = 0; i < LIST.length; i++) if (LIST[i].k === k) return LIST[i]; return null; }
  function pose(k, t) { var m = get(k); if (!m) return {}; var p = (t % m.d) / m.d, o = m.f(p, t) || {}; o.p = p; return o; }
  function mine() { try { return localStorage.getItem('ds_sig_move') || ''; } catch (e) { return ''; } }
  function setMine(k) { try { localStorage.setItem('ds_sig_move', k); } catch (e) {} }
  function draw(cx, k, t, x, y, h, opt) {
    opt = opt || {}; var o = pose(k, t);
    cx.save(); cx.globalAlpha *= (o.a == null ? 1 : Math.max(0, Math.min(1, o.a)));
    cx.translate(x + (o.x || 0) * h / 100, y + (o.y || 0) * h / 100);
    var bodyMid = -h * .45; cx.translate(0, bodyMid); cx.rotate(o.r || 0); cx.scale(o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy); cx.translate(0, -bodyMid);
    var ok = window.DSChar && DSChar.draw(cx, 0, 0, h, { kind: opt.kind, skin: opt.skin, face: o.face || 1, walk: o.walk || 0, air: !!o.air, shadow: !o.air });
    if (!ok) { cx.fillStyle = '#22c55e'; cx.strokeStyle = '#0b0b12'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(0, -h * .4, h * .3, h * .38, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#0b0b12'; cx.beginPath(); cx.arc(h * .12, -h * .55, h * .04, 0, 6.283); cx.fill(); }
    cx.restore();
    if (o.fx) { cx.save(); cx.font = Math.round(h * .3) + 'px serif'; cx.textAlign = 'center'; for (var i = 0; i < 3; i++) { var a = t * 2 + i * 2.1; cx.globalAlpha = .5 + .5 * S(a * 2); cx.fillText(o.fx, x + C(a) * h * .5 + (o.x || 0) * h / 100, y - h * 1.05 - ab(S(a)) * h * .3 + (o.y || 0) * h / 100); } cx.restore(); }
  }
  window.DSMoves = { list: LIST, get: get, pose: pose, draw: draw, mine: mine, setMine: setMine };
})();
