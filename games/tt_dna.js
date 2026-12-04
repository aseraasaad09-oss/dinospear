// THE TEXT — DNA mode V01: the game is BUILT from the words of the story, not picked from a list.
// Seven parts of the game are each decided by your words:
//   view (top / side / drift / orbit / grid) · goal (10 kinds) · how the enemies act (7) · the map (5)
//   the world's rule (9) · your power (6) · the twist in the middle (4)
// A word that hints at something ("جبل", "شبح", "ظلام", "يجمع"…) decides that part and is shown to you;
// a part no word talks about comes from the fingerprint of the WHOLE text — so changing any single word gives a new game.
// The things to pick up, the enemies, the places and the sentences you read are the story's own words.
// Used by tt_modes.js as MODES.dna (same runner: hearts, retry, touch controls).

const WW = 1200, WH = 800;
const STOP = new Set(('في من على علي إلى الى عن مع كان كانت كانوا يكون هو هي هم هما انا أنا انت إنت انتي احنا إحنا ده دي دا دول اللي التي الذي الذين ثم لكن بس كل لما لو اما أما عشان علشان يعني بعد قبل عند حتى جدا أوي اوي قوي وهو وهي مش ما لا لم لن قد هذا هذه ذلك تلك كده كدا فيه فيها منه منها عليه عليها له لها ليه بيه بيها كمان برضه تاني وكان وكانت فى او أو ولا اي أي بين لحد زي مثل حاجة حاجه وقال قال قالت راح جه جات وبعدين بعدين خلاص يوم مرة واحد واحدة اسمه اسمها اسمهم عايش عايشة عايشين ساكن طلع نزل بقى بقت كانو عاوز عايز عايزة لازم ممكن يقدر قدر شاف شافت بيقول يقول ' +
  'the and was were are is a an to of in on at for with from that this then they them his her she he it its but not had has have be been into out up down very so as by or if when what who which there their our your you we i my me him all one two said went came named called lived lives must before after little big very once upon time day there would could should will can just').split(/\s+/));

function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let s = seed % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let AC = null;
function beep(f, d, type, v) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), gn = AC.createGain(); o.type = type || 'triangle'; o.frequency.value = f; gn.gain.value = v || 0.05; o.connect(gn); gn.connect(AC.destination); o.start(); gn.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.stop(AC.currentTime + d + 0.02); } catch (e) { } }
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else g.rect(x, y, w, h); }

// ---------- 1) reading the words ----------
function clean(s) { return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا'); }
function words(text) { return clean(text).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w)); }
function sentences(text) { return String(text || '').replace(/\s+/g, ' ').split(/(?<=[.!?؟…])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 8); }
function topWords(text, skip) {
  // things are nouns: Arabic words with ال count more, verbs (ي/ب/بي… at the start, ـت/ـوا at the end) and English -ed/-ing/-ly count less
  const c = new Map(), first = new Map(); words(text).forEach((w, i) => { if (skip.has(w) || skip.has(w.replace(/^ال/, ''))) return; let v = 1; if (/^(ال|بال|وال|لل)/.test(w)) v = 3; else if (/^(بي|بت|هي|هت|ي[^ا]|ت[^ا])/.test(w) || /(وا|ت)$/.test(w) && w.length <= 5) v = 0.3; if (/(ed|ing|ly)$/.test(w)) v = 0.3; c.set(w, (c.get(w) || 0) + v); if (!first.has(w)) first.set(w, i); });
  return [...c.keys()].sort((a, b) => c.get(b) - c.get(a) || first.get(a) - first.get(b));
}

// each part: [id, words that ask for it]
const AX = {
  view: [['side', /(نط|ينط|بينط|قفز|يقفز|تسلق|يتسلق|جبل|جبال|سلم|برج|سطح|jump|climb|mountain|ladder|tower|roof)/gi],
    ['drift', /(فضا|صاروخ|طار|يطير|بيطير|سما|نجوم|بحر|يعوم|بيعوم|غاص|مركب|space|rocket|fly|flew|sky|stars|sea|swim|ocean|boat)/gi],
    ['orbit', /(كوكب|كواكب|قمر|دوامه|دوامة|دايره|دائره|يلف|بيلف|ساعه|عجله|planet|moon|orbit|circle|spin|whirl|wheel)/gi],
    ['grid', /(شطرنج|لوحه|مربعات|خطوه|خطوات|لغز|الغاز|ذكاء|chess|board|grid|step|steps|puzzle|tiles|clever)/gi],
    ['top', /(غابه|مدينه|شارع|بيت|قريه|حديقه|متاهه|سوق|forest|city|street|house|village|garden|maze|market)/gi]],
  goal: [['boss', /(هزم|يهزم|تنين|زعيم|الشرير|معركه|يحارب|حارب|boss|dragon|defeat|battle|villain|fight)/gi],
    ['collect', /(جمع|يجمع|بيجمع|كنوز|كنز|دهب|فلوس|عملات|collect|gather|treasure|gold|coins)/gi],
    ['deliver', /(وصل|يوصل|بيوصل|رساله|جواب|هديه|طرد|شحن|deliver|bring|brought|letter|gift|parcel)/gi],
    ['survive', /(يصمد|صمد|نجا|ينجو|عاصفه|زلزال|حصار|survive|storm|earthquake|hold on|last)/gi],
    ['escape', /(هرب|يهرب|بيهرب|خرج|يخرج|سجن|محبوس|فرار|escape|flee|prison|trapped|locked in)/gi],
    ['protect', /(يحمي|بيحمي|حمي|حمايه|يدافع|دافع|حارس|protect|defend|guard|save the)/gi],
    ['catch', /(مسك|يمسك|بيمسك|طارد|يطارد|لص|حرامي|catch|caught|chase|thief|chased)/gi],
    ['light', /(نور|ضوء|شمعه|فانوس|لمبه|نار|light|lamp|candle|lantern|fire|torch)/gi],
    ['herd', /(خراف|خروف|قطيع|غنم|بقر|فراخ|بط|sheep|herd|flock|cows|chickens|ducks)/gi],
    ['order', /(كتاب|قصيده|حروف|كلمه|كلمات|سر|تعويذه|book|poem|letters|word|spell|secret|password)/gi]],
  foe: [['blink', /(شبح|اشباح|سحر|ساحر|جن|عفريت|يختفي|ghost|magic|wizard|vanish|spirit)/gi],
    ['split', /(ميكروب|فيروس|جيلي|سلايم|يتقسم|نمل|virus|slime|jelly|germ|ants|swarm)/gi],
    ['sleeper', /(نايم|نوم|بينام|يصحي|صحي|كسلان|sleep|asleep|wake|lazy|snore)/gi],
    ['orbit', /(كوكب|قمر|يلف|حوالين|دوران|planet|moon|around|circle)/gi],
    ['bounce', /(كوره|كرة|مجنون|ينطط|بينطط|ball|crazy|bounce|bouncing)/gi],
    ['patrol', /(جندي|جنود|حراس|دوريه|عسكري|بوليس|soldier|guards|patrol|police)/gi],
    ['chase', /(وحش|ديب|ذئب|كلب|اسد|نمر|زومبي|monster|wolf|dog|lion|tiger|zombie)/gi]],
  layout: [['maze', /(متاهه|انفاق|نفق|ممرات|maze|tunnel|tunnels|corridor)/gi],
    ['rooms', /(قصر|بيت|مدرسه|مستشفي|اوض|غرف|castle|palace|house|school|rooms|hospital)/gi],
    ['pillars', /(غابه|شجر|شجره|اعمده|عمود|صخور|forest|trees|tree|pillars|rocks)/gi],
    ['ring', /(ساحه|ملعب|حلبه|استاد|ميدان|arena|stadium|ring|square)/gi],
    ['open', /(صحرا|صحراء|بحر|فضا|سهل|desert|sea|space|plain|field)/gi]],
  rule: [['dark', /(ظلام|ضلمه|ليل|بالليل|كهف|مظلم|dark|night|cave|midnight)/gi],
    ['ice', /(تلج|ثلج|جليد|متزحلق|زلق|ice|snow|frozen|slippery)/gi],
    ['wind', /(ريح|رياح|هوا|عاصفه|اعصار|wind|storm|tornado|breeze)/gi],
    ['shrink', /(يضيق|حيطان|فخ|محاصر|بتقرب|trap|walls|closing|cornered)/gi],
    ['rising', /(بركان|لافا|فيضان|الميه بتطلع|غرق|volcano|lava|flood|drown)/gi],
    ['gravity', /(مقلوب|بالعكس|جاذبيه|يطفو|upside|gravity|float|flipped)/gi],
    ['daynight', /(نهار|صبح|الشمس|غروب|day|sun|sunset|morning)/gi],
    ['mirror', /(مرايه|مراية|عكس|حلم|كابوس|mirror|reverse|dream|nightmare)/gi],
    ['none', /(هادي|هدوء|سلام|calm|peace|quiet)/gi]],
  power: [['shoot', /(سهم|رمح|مسدس|يرمي|بيرمي|قوس|طلقه|arrow|spear|gun|throw|shoot|bow)/gi],
    ['dash', /(سرعه|سريع|بسرعه|برق|يجري|fast|speed|lightning|dash|run)/gi],
    ['shield', /(درع|حمايه|خوذه|shield|armor|helmet)/gi],
    ['slow', /(وقت|زمن|ساعه|يوقف|time|clock|freeze|slow)/gi],
    ['magnet', /(مغناطيس|حديد|يشد|بيشد|magnet|iron|pull)/gi],
    ['blink', /(بوابه|باب سحري|ينتقل|اختفى|portal|teleport|blink|vanished)/gi]],
  twist: [['early', /(فجاه|فجأة|فجاة|وفجاه|suddenly|all of a sudden)/gi],
    ['more', /(جيش|كتير|اكتر|كمان|army|more|many|horde)/gi],
    ['fast', /(غضب|زعل|اتجنن|angry|furious|mad)/gi],
    ['change', /(اتحول|يتحول|اتغير|تحول|changed|turned into|transform)/gi]]
};
const N = {
  view: { top: ['Seen from above — move anywhere', 'من فوق — تتحرك في كل حتة'], side: ['Side view with jumping', 'منظر جانبي بالنط'], drift: ['Floating — you slide and drift', 'طفو — بتنزلق وتسبح في الهوا'], orbit: ['Around a circle — rings', 'حوالين دايرة — حلقات'], grid: ['Squares — step by step, they move only when you move', 'مربعات — خطوة بخطوة، وهما بيتحركوا لما إنت تتحرك'] },
  goal: { boss: ['Beat the boss', 'اهزم الزعيم'], collect: ['Collect them all', 'اجمعهم كلهم'], deliver: ['Deliver it', 'وصّلها لمكانها'], survive: ['Survive', 'اصمد'], escape: ['Find the key and escape', 'لاقي المفتاح واهرب'], protect: ['Protect your friend', 'احمي صاحبك'], catch: ['Catch it 3 times', 'امسكه 3 مرات'], light: ['Light every lamp in the dark', 'نوّر كل الفوانيس في الضلمة'], herd: ['Bring them all into the pen', 'دخّلهم كلهم الحظيرة'], order: ['Pick the words in the right order', 'لمّ الكلمات بالترتيب الصح'] },
  foe: { chase: ['They chase you', 'بيجروا وراك'], patrol: ['They walk back and forth', 'بيمشوا رايح جاي'], bounce: ['They bounce around', 'بيتنططوا في كل حتة'], orbit: ['They circle around a spot', 'بيلفّوا حوالين نقطة'], blink: ['They vanish and appear next to you', 'بيختفوا ويظهروا جنبك'], split: ['Hit one and it splits in two', 'لو ضربت واحد يتقسم اتنين'], sleeper: ['They sleep — until you get close', 'نايمين — لحد ما تقرّب'] },
  layout: { open: ['Open land', 'أرض مفتوحة'], maze: ['A maze', 'متاهة'], rooms: ['Rooms with doors', 'أوض وأبواب'], pillars: ['Full of pillars', 'مليانة أعمدة'], ring: ['An arena', 'ساحة'] },
  rule: { none: ['Nothing strange', 'مفيش حاجة غريبة'], dark: ['It is dark — you only see near you', 'ضلمة — بتشوف اللي جنبك بس'], ice: ['Ice — you slide', 'تلج — بتتزحلق'], wind: ['Wind pushes you', 'الريح بتزقّك'], shrink: ['The walls close in', 'الحيطان بتقرّب'], rising: ['Lava/water rises and falls', 'اللافا/الميّة بتطلع وتنزل'], gravity: ['Gravity flips', 'الجاذبية بتتقلب'], daynight: ['Day and night — at night they are faster', 'نهار وليل — بالليل بيبقوا أسرع'], mirror: ['Sometimes your controls flip', 'ساعات الأزرار بتتعكس'] },
  power: { dash: ['Dash (and smash enemies)', 'اندفاع (وبتكسّر الأعداء)'], shoot: ['Shoot', 'ضرب من بعيد'], shield: ['Shield', 'درع'], slow: ['Slow time', 'تبطّأ الوقت'], magnet: ['Magnet', 'مغناطيس'], blink: ['Teleport ahead', 'تنتقل لقدّام'] },
  twist: { early: ['A sudden twist (early)', 'قلبة مفاجئة (بدري)'], more: ['More enemies come', 'أعداء أكتر بيجوا'], fast: ['They get angry and faster', 'بيتعصّبوا وبيسرعوا'], change: ['They change how they act', 'بيغيّروا طريقتهم'] }
};

function choose(list, text, story, h, avoid) {
  let best = null, bs = 0, ev = '';
  list.forEach(([id, re]) => { if (id === avoid) return; const m1 = text.match(re) || [], m2 = story.match(re) || []; const s = m1.length * 2 + m2.length; if (s > bs || (s === bs && s > 0 && (hash(id + h) & 1))) { bs = s; best = id; ev = m1[0] || m2[0]; } });
  if (!best) { const l = list.filter(x => x[0] !== avoid); best = l[h % l.length][0]; ev = ''; }
  return { id: best, ev };
}

export function genome(o) {
  const text = clean(o.text || o.story || ''), story = clean(o.story || o.text || ''), all = story + '|' + text + '|' + (o.title || '');
  const H = k => hash(all + '#' + k);
  const G = { ev: {} };
  ['view', 'goal', 'foe', 'layout', 'rule', 'power', 'twist'].forEach(k => { const c = choose(AX[k], text, story, H(k)); G[k] = c.id; G.ev[k] = c.ev; });
  // things that do not fit together
  if (G.view !== 'side' && G.rule === 'gravity') G.rule = 'mirror';
  if (G.view === 'side' && G.goal === 'herd') G.view = 'top';
  if (G.view === 'grid' && (G.rule === 'ice' || G.rule === 'wind')) G.rule = 'shrink';
  if (G.view === 'drift' && G.layout === 'maze') G.layout = 'pillars';
  if (G.goal === 'light') G.rule = G.rule === 'dark' ? 'none' : G.rule;   // the dark comes with the goal itself
  const names = new Set((o.names || []).concat([o.hero, o.villain, o.friend]).filter(Boolean).map(s => clean(s).toLowerCase()));
  const W = topWords(text, names), WS = topWords(story, names), pool = W.concat(WS.filter(w => W.indexOf(w) < 0));
  const base = w => w.replace(/^(ال|بال|وال|لل)/, '');
  const PLACE = /(غاب|مدين|بيت|قري|قصر|قلع|كهف|جبل|بحر|جزير|كوكب|فضا|سوق|مدرس|حديق|ساح|ملعب|برج|forest|city|house|village|castle|palace|cave|mountain|sea|island|planet|space|market|school|garden|arena|tower|tunnel|farm|مزرع)/i;
  const BAD = /(تنين|وحش|شرير|شبح|زومبي|ساحر|عفريت|ملك|زعيم|حرامي|لص|ديب|ذئب|dragon|monster|villain|ghost|zombie|witch|wizard|king|thief|wolf|beast|giant|troll)/i;
  G.boss = o.villain || pool.find(w => BAD.test(w)) || '';
  G.place = pool.find(w => PLACE.test(w)) || '';
  const used = new Set([G.boss, G.place].filter(Boolean).map(base));
  G.things = pool.filter(w => !used.has(base(w)) && !BAD.test(w)).filter((w, i, a) => a.findIndex(x => base(x) === base(w)) === i).slice(0, 8); if (!G.things.length) G.things = [o.item || '⭐'];
  G.foes = pool.filter(w => BAD.test(w)).concat(pool.slice(8, 12)).slice(0, 4);
  const ss = sentences(o.text || o.story || '');
  G.lines = ss.slice(0, 12);
  const sOrder = ss.map(s => s.split(/\s+/).filter(w => words(w).length)).filter(a => a.length >= 3 && a.length <= 7);
  G.order = (sOrder[H('ord') % Math.max(1, sOrder.length)] || G.things.slice(0, 4)).slice(0, 6);
  const ws = words(all);
  G.nItems = 4 + (ws.length % 5); G.nFoes = 1 + (new Set(ws).size % 3);
  G.speed = 0.9 + (H('spd') % 30) / 100; G.hue = H('hue') % 360; G.light = (H('lt') & 3) === 0;
  G.seed = H('seed');
  return G;
}

// ---------- 2) building the map ----------
function hitRect(x, y, r, w) { return x + r > w.x && x - r < w.x + w.w && y + r > w.y && y - r < w.y + w.h; }
function inWall(st, x, y, r) { return st.walls.some(w => hitRect(x, y, r, w)); }
function buildWalls(st, R) {
  const G = st.G, L = G.layout, out = [];
  if (G.view === 'orbit') return out;
  if (G.view === 'side') {   // one-way platforms in rows; each row can be reached from the row under it
    const rows = [640, 500, 360, 220], per = { open: 2, pillars: 4, maze: 3, rooms: 3, ring: 2 }[L] || 3, wd = { open: 260, pillars: 130, maze: 300, rooms: 340, ring: 220 }[L] || 200;
    let prev = [{ x: 0, w: WW }];
    rows.forEach(y => { const row = []; for (let k = 0; k < per; k++) { const base = prev[(R() * prev.length) | 0]; let x = clamp(base.x + base.w / 2 + (R() - 0.5) * 360 - wd / 2, 10, WW - wd - 10); if (L === 'ring') x = clamp(WW / 2 - wd / 2 + (k - (per - 1) / 2) * 360, 10, WW - wd - 10); if (!row.some(s => Math.abs(s.x - x) < wd * 0.8)) row.push({ x, y, w: wd, h: 18, one: true }); } prev = row.length ? row : prev; row.forEach(s => out.push(s)); });
    return out;
  }
  if (G.view === 'grid') return out;   // grid uses blocked cells
  if (L === 'maze') {
    const C = 8, Rw = 5, cw = WW / C, ch = WH / Rw, T = 14, vis = [], wallsH = {}, wallsV = {};
    for (let i = 0; i <= C; i++) for (let j = 0; j < Rw; j++) wallsV[i + ',' + j] = true;
    for (let i = 0; i < C; i++) for (let j = 0; j <= Rw; j++) wallsH[i + ',' + j] = true;
    const stack = [[0, 0]]; vis[0] = true;
    while (stack.length) { const [x, y] = stack[stack.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [x + d[0], y + d[1], d]).filter(n => n[0] >= 0 && n[1] >= 0 && n[0] < C && n[1] < Rw && !vis[n[1] * C + n[0]]); if (!nb.length) { stack.pop(); continue; } const [nx, ny, d] = nb[(R() * nb.length) | 0]; if (d[0]) wallsV[Math.max(x, nx) + ',' + y] = false; else wallsH[x + ',' + Math.max(y, ny)] = false; vis[ny * C + nx] = true; stack.push([nx, ny]); }
    Object.keys(wallsV).forEach(k => { const [i, j] = k.split(',').map(Number); if (wallsV[k] && i > 0 && i < C && R() > 0.15) out.push({ x: i * cw - T / 2, y: j * ch, w: T, h: ch + T / 2 }); });
    Object.keys(wallsH).forEach(k => { const [i, j] = k.split(',').map(Number); if (wallsH[k] && j > 0 && j < Rw && R() > 0.15) out.push({ x: i * cw, y: j * ch - T / 2, w: cw + T / 2, h: T }); });
    st.cell = { cw, ch };
  } else if (L === 'rooms') {
    const T = 16, gap = 130;
    [WW / 3, 2 * WW / 3].forEach(x => { const d = 120 + R() * (WH - 360); out.push({ x: x - T / 2, y: 0, w: T, h: d }); out.push({ x: x - T / 2, y: d + gap, w: T, h: WH - d - gap }); });
    const y = WH / 2; [[0, WW / 3], [WW / 3, 2 * WW / 3], [2 * WW / 3, WW]].forEach(([a, b]) => { const d = a + 30 + R() * (b - a - gap - 60); out.push({ x: a, y: y - T / 2, w: d - a, h: T }); out.push({ x: d + gap, y: y - T / 2, w: b - d - gap, h: T }); });
  } else if (L === 'pillars') {
    const n = 14 + ((R() * 8) | 0); for (let k = 0; k < n; k++) { const s = 40 + R() * 40, x = 60 + R() * (WW - 120 - s), y = 60 + R() * (WH - 120 - s); if (Math.hypot(x - 100, y - WH / 2) > 140) out.push({ x, y, w: s, h: s, round: true }); }
  } else if (L === 'ring') {
    out.push({ x: WW / 2 - 140, y: WH / 2 - 80, w: 280, h: 160, round: true });
    [[180, 150], [WW - 260, 150], [180, WH - 230], [WW - 260, WH - 230]].forEach(([x, y]) => out.push({ x, y, w: 80, h: 80, round: true }));
  } else { for (let k = 0; k < 4; k++) { const s = 60 + R() * 60, x = 160 + R() * (WW - 320), y = 80 + R() * (WH - 220); out.push({ x, y, w: s, h: s * 0.7, round: true }); } }
  return out;
}
// grid: 15×10 squares of 80
const GC = 15, GR = 10, CS = 80;
function buildGrid(st, R) {
  const L = st.G.layout, b = []; for (let y = 0; y < GR; y++) { b.push([]); for (let x = 0; x < GC; x++) b[y].push(false); }
  if (L === 'maze') {
    for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) b[y][x] = true;
    const stack = [[1, 1]]; b[1][1] = false;
    while (stack.length) { const [x, y] = stack[stack.length - 1]; const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(d => [x + d[0], y + d[1], d]).filter(n => n[0] > 0 && n[1] > 0 && n[0] < GC - 1 && n[1] < GR - 1 && b[n[1]][n[0]]); if (!nb.length) { stack.pop(); continue; } const [nx, ny, d] = nb[(R() * nb.length) | 0]; b[y + d[1] / 2][x + d[0] / 2] = false; b[ny][nx] = false; stack.push([nx, ny]); }
    for (let k = 0; k < 18; k++) { const x = 1 + ((R() * (GC - 2)) | 0), y = 1 + ((R() * (GR - 2)) | 0); b[y][x] = false; }
  } else {
    const dens = { open: 0.05, pillars: 0.16, rooms: 0.06, ring: 0.05 }[L] || 0.08;
    for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) if (R() < dens) b[y][x] = true;
    if (L === 'rooms') { [5, 10].forEach(c => { for (let y = 0; y < GR; y++) b[y][c] = true; b[1 + ((R() * 3) | 0)][c] = false; b[5 + ((R() * 4) | 0)][c] = false; }); }
    if (L === 'ring') for (let y = 4; y < 6; y++) for (let x = 6; x < 9; x++) b[y][x] = true;
  }
  b[1][1] = false;
  // keep only squares you can reach
  const seen = new Set(['1,1']), q = [[1, 1]];
  while (q.length) { const [x, y] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx >= 0 && ny >= 0 && nx < GC && ny < GR && !b[ny][nx] && !seen.has(k)) { seen.add(k); q.push([nx, ny]); } }); }
  for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) if (!seen.has(x + ',' + y)) b[y][x] = true;
  st.block = b;
}
const gfree = (st, x, y) => x >= 0 && y >= 0 && x < GC && y < GR && !st.block[y][x];
const cen = c => c * CS + CS / 2;

// ---------- 3) the mode ----------
const RINGS = [130, 240, 350];
export const DNA_MODE = {
  icon: '🧬', title: ['Made from your words', 'معمولة من كلامك'], btn: ['A', '★'], keepLevel: true,
  how(S) {
    const G = S.st.G, T = S.T, nm = (k) => T(N[k][G[k]][0], N[k][G[k]][1]);
    const why = k => G.ev[k] ? ' ← «' + G.ev[k] + '»' : T(' ← fingerprint of your words', ' ← من بصمة كلامك');
    const ctl = G.view === 'side' ? T('Move: ← → / A D · Jump: Space / ↑ / A · Power: F / ★', 'الحركة: ← → / A D · النط: مسافة / ↑ / A · القوة: F / ★')
      : G.view === 'grid' ? T('One step per press: arrows / WASD · Power: Space / F / ★', 'خطوة مع كل دوسة: الأسهم / WASD · القوة: مسافة / F / ★')
        : G.view === 'orbit' ? T('← → run around · ↑ ↓ change ring · Power: Space / F / ★', '← → لف · ↑ ↓ غيّر الحلقة · القوة: مسافة / F / ★')
          : T('Move: arrows / WASD / stick · Power: Space / F / ★', 'الحركة: الأسهم / WASD / العصا · القوة: مسافة / F / ★');
    return T('This game was built from your words:', 'اللعبة دي اتبنت من كلامك:') + '\n' +
      '🎯 ' + S.st.goalText + why('goal') + '\n' +
      '👁 ' + nm('view') + why('view') + '\n' +
      '👾 ' + nm('foe') + why('foe') + '\n' +
      '🗺 ' + nm('layout') + why('layout') + '\n' +
      '🌍 ' + (G.goal === 'light' ? T('Darkness (lamps)', 'ضلمة (فوانيس)') + (G.rule !== 'none' ? ' + ' + nm('rule') : '') : nm('rule')) + why('rule') + '\n' +
      '⚡ ' + nm('power') + why('power') + '\n' +
      '🔀 ' + T('In the middle: ', 'في النص: ') + nm('twist') + why('twist') + '\n\n' + ctl +
      '\n' + T('Change any word in the story and the game changes.', 'غيّر أي كلمة في القصة واللعبة هتتغير.');
  },
  loseText: S => S.st.loseWhy || S.T('Out of hearts!', 'القلوب خلصت!'),
  tip: S => S.T('Tip: use your power (★) — it was chosen from your story.', 'نصيحة: استخدم قوتك (★) — اتختارت من قصتك.'),
  init(S) { init(S); },
  update(S, dt, I) { update(S, dt, I); },
  draw(S, g) { draw(S, g); }
};

function init(S) {
  const o = S.o, T = S.T, G = genome(o), R = rng(G.seed + (S.st && S.st.tries || 0) * 0);
  const st = S.st = { G, R, walls: [], items: [], foes: [], shots: [], bullets: [], fx: [], t: 0, cd: 0, dashT: 0, shieldT: 0, slowT: 0, magT: 0, gsign: 1, wind: { x: 0, y: 0, t: 0 }, twisted: false, foeMul: 1, line: 0, extra: 'none', tries: 0, P: { x: 0, y: 0, vx: 0, vy: 0, r: 18, fx: 1, fy: 0, onG: false } };
  st.walls = buildWalls(st, R);
  const P = st.P;
  if (G.view === 'grid') { buildGrid(st, R); P.cx = 1; P.cy = 1; P.x = cen(1); P.y = cen(1); }
  else if (G.view === 'side') { P.x = 80; P.y = WH - 60; }
  else if (G.view === 'orbit') { st.ring = 1; st.ang = Math.PI; st.rad = RINGS[1]; P.x = WW / 2 + Math.cos(st.ang) * st.rad; P.y = WH / 2 + Math.sin(st.ang) * st.rad; }
  else if (G.layout === 'maze' && st.cell) { P.x = st.cell.cw / 2; P.y = st.cell.ch / 2; }
  else { P.x = 100; P.y = WH / 2; }
  const lvl = S.lvl; S.hp = S.maxHp = 6 - lvl;
  const th = i => G.things[i % G.things.length];
  // goal
  st.goalText = T(N.goal[G.goal][0], N.goal[G.goal][1]);
  if (G.goal === 'collect') { for (let k = 0; k < G.nItems; k++) st.items.push(mkItem(st, th(k), 'item')); st.need = G.nItems; st.goalText = T('Collect ' + G.nItems + ': ', 'اجمع ' + G.nItems + ': ') + G.things.slice(0, 3).join('، '); }
  else if (G.goal === 'deliver') { st.need = 3; st.done = 0; newDelivery(st); st.goalText = T('Deliver 3 times — «' + th(0) + '» to «' + (G.place || th(1)) + '»', 'وصّل 3 مرات — «' + th(0) + '» لـ«' + (G.place || th(1)) + '»'); }
  else if (G.goal === 'survive') { st.need = G.view === 'grid' ? 45 : 30 + lvl * 10; st.goalText = T('Survive ' + st.need + (G.view === 'grid' ? ' steps' : ' seconds'), 'اصمد ' + st.need + (G.view === 'grid' ? ' خطوة' : ' ثانية')); }
  else if (G.goal === 'escape') { st.items.push(mkItem(st, th(0), 'key', 500)); st.door = Object.assign(spot(st, 600), { label: G.place || T('Exit', 'المخرج') }); st.goalText = T('Find «' + th(0) + '» and escape through «' + st.door.label + '»', 'لاقي «' + th(0) + '» واهرب من «' + st.door.label + '»'); }
  else if (G.goal === 'protect') { const c = G.view === 'grid' ? { cx: 7, cy: 5 } : null; let p = c ? { x: cen(7), y: cen(5), cx: 7, cy: 5 } : (G.view === 'orbit' ? { x: WW / 2, y: WH / 2 } : spot(st, 250)); if (c && !gfree(st, 7, 5)) p = spot(st, 250); st.friend = Object.assign(p, { hp: 5, label: S.friend }); st.need = G.view === 'grid' ? 40 : 35 + lvl * 5; st.spawnT = 2; st.goalText = T('Protect ' + S.friend + ' for ' + st.need + (G.view === 'grid' ? ' steps' : 's'), 'احمي ' + S.friend + ' ' + st.need + (G.view === 'grid' ? ' خطوة' : ' ثانية')); }
  else if (G.goal === 'catch') { st.runner = Object.assign(spot(st, 400), { label: G.boss || th(0), r: 20 }); st.need = 3; st.got = 0; st.goalText = T('Catch «' + st.runner.label + '» 3 times', 'امسك «' + st.runner.label + '» 3 مرات'); }
  else if (G.goal === 'light') { for (let k = 0; k < Math.min(6, G.nItems); k++) st.items.push(mkItem(st, th(k), 'lamp')); st.need = st.items.length; st.goalText = T('Light all ' + st.need + ' lamps in the dark', 'نوّر الـ' + st.need + ' فوانيس في الضلمة'); }
  else if (G.goal === 'herd') { st.pen = G.view === 'orbit' ? { x: WW / 2 - 70, y: WH / 2 - 70, w: 140, h: 140 } : G.view === 'grid' ? penGrid(st) : { x: WW - 230, y: (G.seed % 2) ? 30 : WH - 230, w: 200, h: 200 }; if (G.view !== 'grid') st.walls = st.walls.filter(w => !rectHit(w, st.pen)); st.sheep = []; for (let k = 0; k < 5; k++) st.sheep.push(Object.assign(spot(st, 200), { label: th(k), r: 16, in: false })); st.need = 5; st.goalText = T('Push all 5 into «' + (G.place || 'the pen') + '» (they run from you)', 'دخّل الـ5 «' + (G.place || 'الحظيرة') + '» (بيهربوا منك)'); }
  else if (G.goal === 'order') { G.order.forEach(w => st.items.push(mkItem(st, w, 'word'))); st.next = 0; st.need = G.order.length; st.goalText = T('In order: ', 'بالترتيب: ') + G.order.join(' '); }
  else if (G.goal === 'boss') { const b = Object.assign(spot(st, 500), { r: 46, kind: G.foe, sp: 70, boss: true, hp: 6 + lvl * 2, max: 6 + lvl * 2, label: G.boss || G.foes[0] || T('Boss', 'الزعيم'), fire: 2 }); b.ax = b.x; b.ay = b.y; st.foes.push(b); st.boss = b; st.items.push(mkItem(st, th(0), 'orb')); st.goalText = T('Beat «' + b.label + '» — grab «' + th(0) + '» to hit it', 'اهزم «' + b.label + '» — لمّ «' + th(0) + '» عشان تضربه'); }
  // enemies
  const nf = G.goal === 'boss' ? 1 : G.goal === 'protect' ? 0 : G.nFoes + lvl - 1;
  for (let k = 0; k < nf; k++) st.foes.push(mkFoe(st, G.foe, G.foes[k % G.foes.length] || o.villain || '', 350));
  // narration box
  let nb = S.root.querySelector('.dnaN'); if (!nb) { nb = document.createElement('div'); nb.className = 'dnaN'; nb.style.cssText = 'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:min(720px,80vw);background:rgba(15,23,42,.78);padding:8px 14px;border-radius:12px;font-size:15px;line-height:1.6;text-align:center;pointer-events:none;transition:opacity .4s'; S.root.appendChild(nb); }
  st.nb = nb; nb.style.opacity = 0;
  const ttl = S.root.querySelector('.ttl'); if (ttl) ttl.textContent = '🧬 ' + (o.title ? o.title + ' — ' : '') + st.goalText;
  S.goal(st.goalText);
  if (G.goal === 'survive' || G.goal === 'protect') S.prog(0);
}
function rectHit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function penGrid(st) { const x = GC - 4, y = (st.G.seed % 2) ? 1 : GR - 4; for (let j = y; j < y + 3; j++) for (let i = x; i < x + 3; i++) st.block[j][i] = false; return { x: x * CS, y: y * CS, w: 3 * CS, h: 3 * CS, gx: x, gy: y }; }
function spot(st, minD) {
  const G = st.G, R = st.R, P = st.P;
  for (let t = 0; t < 300; t++) {
    let p;
    if (G.view === 'grid') { const cx = (R() * GC) | 0, cy = (R() * GR) | 0; if (!gfree(st, cx, cy)) continue; p = { x: cen(cx), y: cen(cy), cx, cy }; }
    else if (G.view === 'orbit') { const ri = (R() * 3) | 0, a = R() * 6.283; p = { x: WW / 2 + Math.cos(a) * RINGS[ri], y: WH / 2 + Math.sin(a) * RINGS[ri], ring: ri, ang: a }; }
    else if (G.view === 'side') { const ps = st.walls.concat([{ x: 0, y: WH, w: WW }]), w = ps[(R() * ps.length) | 0]; p = { x: clamp(w.x + 20 + R() * Math.max(1, w.w - 40), 30, WW - 30), y: w.y - 30 }; }
    else { p = { x: 40 + R() * (WW - 80), y: 40 + R() * (WH - 80) }; if (inWall(st, p.x, p.y, 26)) continue; }
    if (dist(p, P) < (t > 200 ? minD * 0.4 : minD || 120)) continue;
    if (st.pen && p.x > st.pen.x - 20 && p.x < st.pen.x + st.pen.w + 20 && p.y > st.pen.y - 20 && p.y < st.pen.y + st.pen.h + 20) continue;
    return p;
  }
  return { x: WW / 2, y: WH / 2, cx: 7, cy: 5 };
}
function mkItem(st, label, kind, minD) { return Object.assign(spot(st, minD || 160), { label: String(label), kind, r: 18, lit: false, h: hash(label) }); }
function mkFoe(st, kind, label, minD) { const p = spot(st, minD || 300), R = st.R, a = R() * 6.283; return Object.assign(p, { r: 17, kind, label, sp: (60 + R() * 30) * st.G.speed, vx: Math.cos(a), vy: Math.sin(a), ax: p.x, ay: p.y, ang: a, tp: 2 + R() * 2, awake: 0, nap: 0, small: false, dir: R() < 0.5 ? 1 : -1, horiz: R() < 0.5 }); }
function newDelivery(st) { const th = st.G.things; st.items = [mkItem(st, th[st.done % th.length], 'pkg', 200)]; st.dest = Object.assign(spot(st, 450), { label: st.G.place || th[(st.done + 1) % th.length] }); st.carry = false; }

// ---------- movement ----------
function move(st, o, dx, dy, r, side) {
  const res = { hx: false, hy: false, ground: false };
  o.x += dx;
  if (!side) for (const w of st.walls) if (hitRect(o.x, o.y, r, w)) { o.x = dx > 0 ? w.x - r : w.x + w.w + r; res.hx = true; }
  const py = o.y; o.y += dy;
  if (side) { for (const w of st.walls) { if (o.x + r * 0.6 < w.x || o.x - r * 0.6 > w.x + w.w) continue; if (st.gsign > 0 && dy > 0 && py + r <= w.y + 1 && o.y + r > w.y) { o.y = w.y - r; res.ground = true; res.hy = true; } else if (st.gsign < 0 && dy < 0 && py - r >= w.y + w.h - 1 && o.y - r < w.y + w.h) { o.y = w.y + w.h + r; res.ground = true; res.hy = true; } } }
  else for (const w of st.walls) if (hitRect(o.x, o.y, r, w)) { o.y = dy > 0 ? w.y - r : w.y + w.h + r; res.hy = true; }
  const m = st.margin || 0;
  if (o.x < r + m) { o.x = r + m; res.hx = true; } if (o.x > WW - r - m) { o.x = WW - r - m; res.hx = true; }
  if (o.y < r + (side ? 0 : m)) { o.y = r + (side ? 0 : m); res.hy = true; if (side && st.gsign < 0) res.ground = true; }
  if (o.y > WH - r - (side ? 0 : m)) { o.y = WH - r - (side ? 0 : m); res.hy = true; if (side && st.gsign > 0) res.ground = true; }
  return res;
}
function rule(st, k) { return st.G.rule === k || st.extra === k; }

function update(S, dt, I) {
  const st = S.st, G = st.G, P = st.P, T = S.T; st.t += dt;
  // world rules
  st.night = rule(st, 'daynight') && Math.sin(st.t * Math.PI / 8) < -0.15;
  if (rule(st, 'wind')) { st.wind.t -= dt; if (st.wind.t <= 0) { const a = st.R() * 6.283; st.wind = { x: Math.cos(a), y: Math.sin(a), t: 5 }; } }
  if (rule(st, 'shrink')) st.margin = 170 * (0.5 - 0.5 * Math.cos(st.t * 0.25));   // the walls breathe in and out, so nothing is closed forever
  if (rule(st, 'gravity') && G.view === 'side') { const f = Math.floor(st.t / 7) % 2 ? -1 : 1; if (f !== st.gsign) { st.gsign = f; S.say(T('Gravity flipped!', 'الجاذبية اتقلبت!'), 1200); beep(300, 0.3, 'square'); } }
  const mir = rule(st, 'mirror') && (st.t % 9) > 6; if (mir !== st.mir) { st.mir = mir; if (mir) S.say(T('Controls flipped!', 'الأزرار اتعكست!'), 1100); }
  st.lava = rule(st, 'rising') ? WH * (0.12 + 0.2 * (0.5 + 0.5 * Math.sin(st.t * 0.45))) : 0;
  let ix = I.x, iy = I.y; if (mir) { ix = -ix; iy = -iy; }
  // power
  st.cd -= dt; st.dashT -= dt; st.shieldT -= dt; st.slowT -= dt; st.magT -= dt;
  const pw = G.view === 'side' ? I.pb : (I.pa || I.pb);
  if (pw && st.cd <= 0) power(S);
  // the player
  const sp = 250 * G.speed * (st.dashT > 0 ? 2.6 : 1);
  if (Math.abs(ix) + Math.abs(iy) > 0.2 && G.view !== 'orbit' && G.view !== 'grid') { const m = Math.hypot(ix, iy); P.fx = ix / m; P.fy = G.view === 'side' ? 0 : iy / m; if (G.view === 'side') P.fx = Math.sign(ix); }
  let stepped = false;
  if (G.view === 'grid') {
    let d = I.pl ? -1 : I.pr ? 1 : 0, e = d ? 0 : I.pu ? -1 : I.pd ? 1 : 0; if (mir) { d = -d; e = -e; }
    if ((d || e) && gfree(st, P.cx + d, P.cy + e)) { P.cx += d; P.cy += e; P.fx = d; P.fy = e; stepped = true; beep(500, 0.03); }
    P.x += (cen(P.cx) - P.x) * Math.min(1, dt * 18); P.y += (cen(P.cy) - P.y) * Math.min(1, dt * 18);
    if (stepped) { st.steps = (st.steps || 0) + 1; stepFoes(S); }
  } else if (G.view === 'orbit') {
    if (I.pu) st.ring = Math.min(2, st.ring + (mir ? -1 : 1)); if (I.pd) st.ring = Math.max(0, st.ring - (mir ? -1 : 1));
    const acc = rule(st, 'ice'); const want = ix * (sp / st.rad);
    st.av = acc ? (st.av || 0) + (want - (st.av || 0)) * dt * 2 : want; st.ang += st.av * dt; st.rad += (RINGS[st.ring] - st.rad) * Math.min(1, dt * 8);
    P.x = WW / 2 + Math.cos(st.ang) * st.rad; P.y = WH / 2 + Math.sin(st.ang) * st.rad; P.fx = -Math.sin(st.ang) * Math.sign(st.av || 1); P.fy = Math.cos(st.ang) * Math.sign(st.av || 1);
  } else if (G.view === 'side') {
    const tv = ix * sp; P.vx = rule(st, 'ice') ? P.vx + (tv - P.vx) * dt * 2.5 : tv;
    if ((I.pa || I.pu) && P.onG) { P.vy = -720 * st.gsign; P.onG = false; beep(620, 0.06); }
    P.vy += 1550 * st.gsign * dt; P.vy = clamp(P.vy, -1100, 1100);
    const r = move(st, P, (P.vx + st.wind.x * 90 * (rule(st, 'wind') ? 1 : 0)) * dt, P.vy * dt, P.r, true);
    if (r.hy) P.vy = 0; P.onG = r.ground;
  } else if (G.view === 'drift') {
    P.vx += ix * 700 * dt; P.vy += iy * 700 * dt; const m = Math.hypot(P.vx, P.vy), cap = sp * 1.5; if (m > cap) { P.vx *= cap / m; P.vy *= cap / m; } P.vx *= 0.995; P.vy *= 0.995;
    if (st.dashT > 0) { P.vx = P.fx * sp; P.vy = P.fy * sp; }
    const r = move(st, P, (P.vx + st.wind.x * 80 * (rule(st, 'wind') ? 1 : 0)) * dt, (P.vy + st.wind.y * 80 * (rule(st, 'wind') ? 1 : 0)) * dt, P.r);
    if (r.hx) P.vx *= -0.6; if (r.hy) P.vy *= -0.6;
  } else {
    const tx = ix * sp, ty = iy * sp;
    if (rule(st, 'ice')) { P.vx += (tx - P.vx) * dt * 2.2; P.vy += (ty - P.vy) * dt * 2.2; } else { P.vx = tx; P.vy = ty; }
    if (st.dashT > 0) { P.vx = P.fx * sp; P.vy = P.fy * sp; }
    const w = rule(st, 'wind') ? 90 : 0;
    move(st, P, (P.vx + st.wind.x * w) * dt, (P.vy + st.wind.y * w) * dt, P.r);
  }
  // hazards
  if (st.lava && P.y + P.r > WH - st.lava) { if (S.hurt()) { st.loseWhy = T('The lava got you!', 'اللافا مسكتك!'); P.vy = -700 * st.gsign; if (G.view === 'grid') { if (gfree(st, P.cx, P.cy - 1)) P.cy--; } else if (G.view !== 'orbit') move(st, P, 0, -70, P.r, false); } }
  if (G.view === 'grid' && st.margin) { const m = Math.floor(st.margin / CS); if (P.cx < m || P.cy < m || P.cx >= GC - m || P.cy >= GR - m) { if (S.hurt()) { st.loseWhy = T('The walls closed in!', 'الحيطان قفلت عليك!'); const nx = clamp(P.cx, m, GC - m - 1), ny = clamp(P.cy, m, GR - m - 1); if (gfree(st, nx, ny)) { P.cx = nx; P.cy = ny; } } } }
  // enemies (real-time views)
  if (G.view !== 'grid') foesTick(S, dt);
  // shots
  st.shots = st.shots.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.home && st.boss) { const a = Math.atan2(st.boss.y - s.y, st.boss.x - s.x); s.vx = Math.cos(a) * 520; s.vy = Math.sin(a) * 520; } if (!s.home && ((G.view === 'grid' && !gfree(st, Math.floor(s.x / CS), Math.floor(s.y / CS))) || (G.view !== 'orbit' && G.view !== 'side' && G.view !== 'grid' && inWall(st, s.x, s.y, 3)))) return false; for (const f of st.foes) if (dist(s, f) < f.r + 6) { hitFoe(S, f, s.home ? 1 : 1); return false; } return s.life > 0; });
  st.bullets = st.bullets.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (dist(b, P) < P.r + 6 && st.shieldT <= 0) { if (S.hurt()) st.loseWhy = T('Hit!', 'اتضربت!'); return false; } return b.life > 0; });
  st.fx = st.fx.filter(f => (f.t -= dt) > 0);
  goalTick(S, dt, stepped);
  // story lines while you play
  if (G.lines.length) { const want = Math.min(G.lines.length - 1, Math.floor((st.progress || 0) * G.lines.length)); if (st.t > 0.5 && want >= st.line) { st.nb.textContent = G.lines[want]; st.nb.style.opacity = 1; clearTimeout(st.nbT); st.nbT = setTimeout(() => { st.nb.style.opacity = 0; }, 4200); st.line = want + 1; } }
  // twist in the middle
  if (!st.twisted && (st.progress || 0) >= (G.twist === 'early' ? 0.3 : 0.5)) twist(S);
}

function power(S) {
  const st = S.st, G = st.G, P = st.P, T = S.T;
  const k = G.power;
  if (k === 'dash') { st.dashT = 0.28; st.cd = 0.8; S.inv = Math.max(S.inv, 0.35); beep(300, 0.12, 'sawtooth'); if (G.view === 'grid') { for (let n = 0; n < 2; n++) if (gfree(st, P.cx + P.fx, P.cy + P.fy)) { P.cx += P.fx; P.cy += P.fy; } stepFoes(S); } if (G.view === 'orbit') st.ang += 0.6 * Math.sign(st.av || 1); }
  else if (k === 'shoot') { st.cd = 0.3; st.shots.push({ x: P.x, y: P.y, vx: P.fx * 720, vy: (G.view === 'side' ? 0 : P.fy) * 720, life: 1 }); beep(880, 0.05, 'square'); if (G.view === 'grid') stepFoes(S); }
  else if (k === 'shield') { st.shieldT = 2.2; S.inv = Math.max(S.inv, 2.2); st.cd = 5; beep(440, 0.3); }
  else if (k === 'slow') { st.slowT = 3.5; st.cd = 7; beep(200, 0.4, 'sine'); S.say(T('Time slows…', 'الوقت بطّأ…'), 900); }
  else if (k === 'magnet') { st.magT = 3.5; st.cd = 6; beep(700, 0.2, 'sine'); }
  else if (k === 'blink') { st.cd = 1.4; beep(1200, 0.08); if (G.view === 'grid') { for (let n = 3; n > 0; n--) if (gfree(st, P.cx + P.fx * n, P.cy + P.fy * n)) { P.cx += P.fx * n; P.cy += P.fy * n; P.x = cen(P.cx); P.y = cen(P.cy); break; } } else if (G.view === 'orbit') st.ang += 0.9 * Math.sign(st.av || 1); else for (let d = 170; d > 20; d -= 30) { const x = P.x + P.fx * d, y = P.y + P.fy * d; if (x > P.r && x < WW - P.r && y > P.r && y < WH - P.r && !inWall(st, x, y, P.r)) { st.fx.push({ x: P.x, y: P.y, t: 0.3, k: 'ring' }); P.x = x; P.y = y; break; } } }
}

function hitFoe(S, f, dmg) {
  const st = S.st; beep(180, 0.12, 'square');
  st.fx.push({ x: f.x, y: f.y, t: 0.35, k: 'pop' });
  if (f.boss) { f.hp -= dmg; S.shake = 0.2; if (f.hp <= 0) { st.foes = st.foes.filter(x => x !== f); st.progress = 1; S.prog(1); S.win(); } return; }
  st.foes = st.foes.filter(x => x !== f);
  if (f.kind === 'split' && !f.small) for (let k = 0; k < 2; k++) { const n = mkFoe(st, 'chase', f.label, 0); Object.assign(n, { x: f.x + (k ? 20 : -20), y: f.y, cx: f.cx, cy: f.cy, small: true, r: 11, sp: f.sp * 1.2 }); st.foes.push(n); }
  if (st.G.goal !== 'protect' && st.G.goal !== 'boss') setTimeout(() => { if (S.st === st && !S.done && st.foes.length < 8) st.foes.push(mkFoe(st, st.G.foe, f.label, 380)); }, 3000);
}

function foeTarget(st) { return st.friend && st.G.goal === 'protect' ? st.friend : st.P; }
function foesTick(S, dt) {
  const st = S.st, G = st.G, P = st.P, side = G.view === 'side';
  const mul = (st.slowT > 0 ? 0.3 : 1) * (st.night ? 1.6 : 1) * st.foeMul * (1 + (S.lvl - 2) * 0.15);
  st.foes.forEach(f => {
    const tg = foeTarget(st), sp = f.sp * mul, d = dist(f, tg) || 1;
    let dx = 0, dy = 0;
    const toward = (k) => { dx = (tg.x - f.x) / d * sp * k; dy = (tg.y - f.y) / d * sp * k; };
    switch (f.kind) {
      case 'chase': toward(1); break;
      case 'patrol': if (f.horiz || side) dx = f.dir * sp * 1.2; else dy = f.dir * sp * 1.2; break;
      case 'bounce': dx = f.vx * sp * 1.6; dy = f.vy * sp * 1.6; break;
      case 'orbit': f.ang += dt * sp / 110; f.x = f.ax + Math.cos(f.ang) * 110; f.y = f.ay + Math.sin(f.ang) * 110; break;
      case 'blink': toward(0.3); f.tp -= dt; if (f.tp <= 0) { const a = st.R() * 6.283, r = 170 + st.R() * 80; f.x = clamp(tg.x + Math.cos(a) * r, 30, WW - 30); f.y = clamp(tg.y + Math.sin(a) * r, 30, WH - 30); if (side) f.y = Math.min(f.y, tg.y); f.tp = 2.6; st.fx.push({ x: f.x, y: f.y, t: 0.4, k: 'ring' }); } break;
      case 'split': toward(0.65); break;
      case 'sleeper': if (f.awake > 0) { f.awake -= dt; toward(1.9); if (f.awake <= 0) f.nap = 1.5; } else { f.nap -= dt; if (f.nap <= 0 && d < 230) { f.awake = 2.8; beep(160, 0.2, 'sawtooth'); } } break;
    }
    if (f.boss) { f.fire -= dt * (st.night ? 1.4 : 1); if (f.fire <= 0) { f.fire = 2.2 - S.lvl * 0.25; const n = 6 + S.lvl * 2, a0 = st.R() * 6.283; for (let k = 0; k < n; k++) { const a = a0 + k * 6.283 / n; st.bullets.push({ x: f.x, y: f.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 3 }); } beep(120, 0.2, 'square'); } }
    if (f.kind !== 'orbit' && f.kind !== 'blink' || (f.kind === 'blink' && !side)) {
      if (side && f.kind !== 'bounce' && f.kind !== 'blink') { f.vy2 = (f.vy2 || 0) + 1500 * st.gsign * dt; const r = move(st, f, dx, f.vy2 * dt, f.r, true); if (r.hy) f.vy2 = 0; if (r.hx) f.dir *= -1; }
      else if (G.view === 'orbit') { f.x = clamp(f.x + dx * dt, 20, WW - 20); f.y = clamp(f.y + dy * dt, 20, WH - 20); if (f.kind === 'bounce') { if (f.x <= 20 || f.x >= WW - 20) f.vx *= -1; if (f.y <= 20 || f.y >= WH - 20) f.vy *= -1; } if (f.kind === 'patrol' && (f.x <= 20 || f.x >= WW - 20 || f.y <= 20 || f.y >= WH - 20)) f.dir *= -1; }
      else { const r = move(st, f, dx * dt, dy * dt, f.r, false); if (f.kind === 'bounce') { if (r.hx) f.vx *= -1; if (r.hy) f.vy *= -1; } if (f.kind === 'patrol' && (r.hx || r.hy)) f.dir *= -1; }
    }
    contact(S, f);
  });
}
function contact(S, f) {
  const st = S.st, P = st.P, T = S.T;
  if (st.friend && st.G.goal === 'protect' && dist(f, st.friend) < f.r + 22) { st.friend.hp--; S.shake = 0.25; beep(120, 0.3, 'sawtooth'); st.foes = st.foes.filter(x => x !== f); if (st.friend.hp <= 0) { st.loseWhy = T(st.friend.label + ' got hurt!', st.friend.label + ' اتأذى!'); S.hp = 0; S.hurt(true); } return; }
  if (dist(f, P) < f.r + P.r - 2) {
    if (st.dashT > 0 || (st.G.goal === 'protect' && !f.boss)) { hitFoe(S, f, 1); return; }
    if (st.shieldT > 0) return;
    if (f.kind === 'sleeper' && f.awake <= 0) return;   // a sleeping one does not hurt
    if (S.hurt()) { st.loseWhy = T((f.label || '') + ' got you!', (f.label || '') + ' مسكك!'); const a = Math.atan2(P.y - f.y, P.x - f.x); if (st.G.view !== 'grid' && st.G.view !== 'orbit') move(st, P, Math.cos(a) * 40, Math.sin(a) * 40, P.r, st.G.view === 'side'); }
  }
}
// grid: enemies move one square each time you move
function stepFoes(S) {
  const st = S.st, P = st.P, tg = foeTarget(st);
  const tcx = tg.cx != null ? tg.cx : Math.floor(tg.x / CS), tcy = tg.cy != null ? tg.cy : Math.floor(tg.y / CS);
  st.foes.forEach(f => {
    if (f.cx == null) { f.cx = Math.floor(f.x / CS); f.cy = Math.floor(f.y / CS); }
    f.n = (f.n || 0) + 1;
    if (st.slowT > 0 && f.n % 3) return;
    const toward = () => { const dx = Math.sign(tcx - f.cx), dy = Math.sign(tcy - f.cy); const opts = Math.abs(tcx - f.cx) >= Math.abs(tcy - f.cy) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]]; for (const [a, b] of opts) if ((a || b) && gfree(st, f.cx + a, f.cy + b)) { f.cx += a; f.cy += b; return; } };
    const steps = (st.night ? 2 : 1) * (st.foeMul > 1.2 && f.n % 2 ? 2 : 1);
    for (let s = 0; s < steps; s++) switch (f.kind) {
      case 'chase': toward(); break;
      case 'split': if (f.n % 2) toward(); break;
      case 'patrol': { const a = f.horiz ? f.dir : 0, b = f.horiz ? 0 : f.dir; if (gfree(st, f.cx + a, f.cy + b)) { f.cx += a; f.cy += b; } else f.dir *= -1; break; }
      case 'bounce': { const a = Math.sign(f.vx) || 1, b = Math.sign(f.vy) || 1; if (gfree(st, f.cx + a, f.cy + b)) { f.cx += a; f.cy += b; } else { if (!gfree(st, f.cx + a, f.cy)) f.vx = -a; if (!gfree(st, f.cx, f.cy + b)) f.vy = -b; if (gfree(st, f.cx + a, f.cy) && gfree(st, f.cx, f.cy + b)) { f.vx = -a; f.vy = -b; } } break; }
      case 'orbit': { const ring = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; f.oi = ((f.oi || 0) + 1) % 8; if (f.ox == null) { f.ox = f.cx; f.oy = f.cy; } const [a, b] = ring[f.oi]; if (gfree(st, f.ox + a, f.oy + b)) { f.cx = f.ox + a; f.cy = f.oy + b; } break; }
      case 'blink': if (f.n % 4 === 0) { for (let t = 0; t < 20; t++) { const a = tcx + ((st.R() * 7) | 0) - 3, b = tcy + ((st.R() * 7) | 0) - 3; if (gfree(st, a, b) && Math.abs(a - tcx) + Math.abs(b - tcy) >= 2) { f.cx = a; f.cy = b; st.fx.push({ x: cen(a), y: cen(b), t: 0.4, k: 'ring' }); break; } } } else if (f.n % 2) toward(); break;
      case 'sleeper': if (Math.abs(tcx - f.cx) + Math.abs(tcy - f.cy) <= 3) { f.awake = 1; toward(); } else f.awake = 0; break;
    }
    f.x = cen(f.cx); f.y = cen(f.cy);
    if (f.boss && f.n % 3 === 0) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => st.bullets.push({ x: f.x, y: f.y, vx: a * 200, vy: b * 200, life: 3 })); }
    if (f.cx === P.cx && f.cy === P.cy) contact(S, Object.assign(f, { x: P.x, y: P.y }));
    else if (st.friend && f.cx === st.friend.cx && f.cy === st.friend.cy) contact(S, Object.assign(f, { x: st.friend.x, y: st.friend.y }));
  });
  if (st.G.goal === 'protect') { st.spawnT -= 1; if (st.spawnT <= 0) { st.spawnT = 3; st.foes.push(edgeFoe(st)); } }
  // grid "time" goals count steps
}
function edgeFoe(st) {
  const R = st.R, G = st.G, f = mkFoe(st, G.foe === 'orbit' || G.foe === 'patrol' || G.foe === 'bounce' ? 'chase' : G.foe, G.foes[(R() * G.foes.length) | 0] || '', 0);
  if (G.view === 'grid') { for (let t = 0; t < 50; t++) { const e = (R() * 4) | 0, x = e === 0 ? 0 : e === 1 ? GC - 1 : (R() * GC) | 0, y = e === 2 ? 0 : e === 3 ? GR - 1 : (R() * GR) | 0; if (gfree(st, x, y)) { f.cx = x; f.cy = y; f.x = cen(x); f.y = cen(y); break; } } }
  else { const e = (R() * 4) | 0; f.x = e === 0 ? 25 : e === 1 ? WW - 25 : 25 + R() * (WW - 50); f.y = e === 2 ? 25 : e === 3 ? WH - 25 : 25 + R() * (WH - 50); if (G.view === 'side') f.y = 30; }
  return f;
}

function take(S, it) { const st = S.st; st.items = st.items.filter(x => x !== it); st.fx.push({ x: it.x, y: it.y, t: 0.4, k: 'pop' }); beep(1000, 0.06); }
function goalTick(S, dt, stepped) {
  const st = S.st, G = st.G, P = st.P, T = S.T, near = (o, r) => dist(o, P) < P.r + (r || o.r || 18);
  const timeUnit = G.view === 'grid' ? (stepped ? 1 : 0) : dt;
  if (st.magT > 0) st.items.forEach(it => { if (G.goal === 'order' && it.label !== G.order[st.next]) return; const d = dist(it, P); if (d < 320 && G.view !== 'grid') { it.x += (P.x - it.x) / d * 260 * dt; it.y += (P.y - it.y) / d * 260 * dt; } });
  switch (G.goal) {
    case 'collect': st.items.slice().forEach(it => { if (near(it)) take(S, it); }); st.progress = 1 - st.items.length / st.need; if (!st.items.length) S.win(); break;
    case 'deliver':
      if (!st.carry && st.items[0] && near(st.items[0])) { take(S, st.items[0]); st.carry = true; S.say(T('Now take it to «' + st.dest.label + '»', 'وصّلها لـ«' + st.dest.label + '»'), 1300); }
      if (st.carry && near(st.dest, 34)) { st.done++; beep(660, 0.15); beep(990, 0.2); if (st.done >= st.need) { st.progress = 1; S.win(); } else { newDelivery(st); S.say(T('Delivered! ' + st.done + '/' + st.need, 'وصلت! ' + st.done + '/' + st.need), 1100); } }
      st.progress = (st.done + (st.carry ? 0.5 : 0)) / st.need; break;
    case 'survive': st.el = (st.el || 0) + timeUnit; st.progress = st.el / st.need; if (G.view !== 'grid' && Math.floor(st.el / 8) > (st.wv || 0)) { st.wv = Math.floor(st.el / 8); st.foes.push(edgeFoe(st)); } if (G.view === 'grid' && stepped && st.el % 9 === 0) st.foes.push(edgeFoe(st)); if (st.el >= st.need) S.win(); break;
    case 'escape': { const k = st.items[0]; if (k && near(k)) { take(S, k); S.say(T('Got it! Now run to «' + st.door.label + '»', 'معاك! اجري على «' + st.door.label + '»'), 1400); } if (!st.items.length && near(st.door, 34)) { st.progress = 1; S.win(); } st.progress = st.items.length ? 0.25 : 0.6; break; }
    case 'protect': st.el = (st.el || 0) + timeUnit; st.progress = st.el / st.need; if (G.view !== 'grid') { st.spawnT -= dt; if (st.spawnT <= 0) { st.spawnT = Math.max(0.9, 2.6 - st.el / 20) / (S.lvl / 2 + 0.5); st.foes.push(edgeFoe(st)); } } if (st.el >= st.need) S.win(); break;
    case 'catch': { const r = st.runner; if (G.view === 'grid') { if (stepped) { if (r.cx == null) { r.cx = Math.floor(r.x / CS); r.cy = Math.floor(r.y / CS); } if (st.steps % 3) { let best = null, bd = -1; [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].forEach(([a, b]) => { if (gfree(st, r.cx + a, r.cy + b)) { const d = Math.abs(r.cx + a - P.cx) + Math.abs(r.cy + b - P.cy) + st.R() * 0.5; if (d > bd) { bd = d; best = [a, b]; } } }); if (best) { r.cx += best[0]; r.cy += best[1]; } } r.x = cen(r.cx); r.y = cen(r.cy); } }
      else { const d = dist(r, P) || 1, sp = 205 * G.speed * (st.slowT > 0 ? 0.35 : 1); if (d < 320) { let dx = (r.x - P.x) / d, dy = (r.y - P.y) / d; if (G.view === 'side') dy = 0; const m = move(st, r, dx * sp * dt, dy * sp * dt, r.r, false); if ((m.hx || m.hy) && st.R() < 0.05) { const a = st.R() * 6.283; r.x = clamp(r.x + Math.cos(a) * 60, 30, WW - 30); r.y = clamp(r.y + Math.sin(a) * 60, 30, WH - 30); } } if (G.view === 'side') { r.vy2 = (r.vy2 || 0) + 1500 * dt; const m = move(st, r, 0, r.vy2 * dt, r.r, true); if (m.hy) { r.vy2 = st.R() < 0.02 ? -700 : 0; } } }
      if (near(r, r.r)) { st.got++; beep(800, 0.1); beep(1200, 0.15); if (st.got >= st.need) { st.progress = 1; S.win(); } else { Object.assign(r, spot(st, 500)); S.say(T('Caught! It ran away again — ' + st.got + '/3', 'مسكته! هرب تاني — ' + st.got + '/3'), 1200); } }
      st.progress = st.got / st.need; break; }
    case 'light': st.items.forEach(it => { if (!it.lit && near(it)) { it.lit = true; beep(900, 0.1, 'sine'); st.fx.push({ x: it.x, y: it.y, t: 0.5, k: 'ring' }); } }); { const l = st.items.filter(i => i.lit).length; st.progress = l / st.need; if (l >= st.need) S.win(); } break;
    case 'herd': {
      const pen = st.pen; st.sheep.forEach(sh => {
        const inside = sh.x > pen.x + 8 && sh.x < pen.x + pen.w - 8 && sh.y > pen.y + 8 && sh.y < pen.y + pen.h - 8; if (inside && !sh.in) { sh.in = true; beep(700, 0.12); }
        if (sh.in) return;
        if (G.view === 'grid') { if (stepped) { if (sh.cx == null) { sh.cx = Math.floor(sh.x / CS); sh.cy = Math.floor(sh.y / CS); } if (Math.abs(sh.cx - P.cx) + Math.abs(sh.cy - P.cy) <= 2) { const a = Math.sign(sh.cx - P.cx), b = Math.sign(sh.cy - P.cy); if (a && gfree(st, sh.cx + a, sh.cy)) sh.cx += a; else if (b && gfree(st, sh.cx, sh.cy + b)) sh.cy += b; } sh.x = cen(sh.cx); sh.y = cen(sh.cy); } return; }
        const d = dist(sh, P) || 1; let dx = 0, dy = 0; if (d < 180) { dx = (sh.x - P.x) / d * 230; dy = (sh.y - P.y) / d * 230; } else { sh.wa = (sh.wa || st.R() * 6) + (st.R() - 0.5) * dt * 3; dx = Math.cos(sh.wa) * 25; dy = Math.sin(sh.wa) * 25; }
        if (rule(st, 'wind')) { dx += st.wind.x * 50; dy += st.wind.y * 50; }
        move(st, sh, dx * dt, dy * dt, sh.r, false);
      });
      const n = st.sheep.filter(s => s.in).length; st.progress = n / st.need; if (n >= st.need) S.win(); break; }
    case 'order': st.items.slice().forEach(it => { if (!near(it)) return; if (it.label === G.order[st.next]) { take(S, it); st.next++; S.say(G.order.slice(0, st.next).join(' '), 1000); if (st.next >= G.order.length) S.win(); } else if (S.hurt()) { st.loseWhy = T('Wrong order!', 'الترتيب غلط!'); S.say(T('Next word: «' + G.order[st.next] + '»', 'الكلمة الجاية: «' + G.order[st.next] + '»'), 1300); } }); st.progress = st.next / st.need; break;
    case 'boss': { const o = st.items[0]; if (o && near(o)) { take(S, o); st.shots.push({ x: P.x, y: P.y, vx: 0, vy: -400, life: 3, home: true }); setTimeout(() => { if (S.st === st && !S.done) st.items.push(mkItem(st, G.things[(st.orbs = (st.orbs || 0) + 1) % G.things.length], 'orb', 160)); }, 900); } if (st.boss) st.progress = 1 - st.boss.hp / st.boss.max; break; }
  }
  if (st.progress != null) S.prog(st.progress);
}

function twist(S) {
  const st = S.st, G = st.G, T = S.T; st.twisted = true;
  let txt = '';
  if (G.twist === 'more' || G.twist === 'early') { for (let k = 0; k < 2 + S.lvl; k++) st.foes.push(edgeFoe(st)); txt = T('More of them are coming!', 'جه منهم كمان!'); }
  if (G.twist === 'fast') { st.foeMul = 1.4; txt = T('They got angry — faster!', 'اتعصّبوا — بقوا أسرع!'); }
  if (G.twist === 'change' || G.twist === 'early') { const ks = ['chase', 'patrol', 'bounce', 'blink', 'sleeper'].filter(k => k !== G.foe), nk = ks[G.seed % ks.length]; st.foes.forEach(f => { if (!f.boss) f.kind = nk; }); txt = (txt ? txt + ' ' : '') + T('They changed: ', 'اتغيّروا: ') + T(N.foe[nk][0], N.foe[nk][1]); }
  const rs = ['dark', 'wind', 'ice', 'daynight', 'mirror', 'rising'].filter(r => r !== G.rule && !(G.view === 'grid' && (r === 'ice' || r === 'wind'))); st.extra = rs[(G.seed >> 3) % rs.length];
  txt += '\n' + T('New rule: ', 'قانون جديد: ') + T(N.rule[st.extra][0], N.rule[st.extra][1]);
  S.say('🔀 ' + txt, 2600); beep(220, 0.4, 'sawtooth'); S.shake = 0.3;
}

// ---------- 4) drawing ----------
function draw(S, g) {
  const st = S.st, G = st.G, P = st.P, W = S.W, H = S.H, t = st.t, hue = G.hue;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, `hsl(${hue},${G.light ? 60 : 45}%,${G.light ? 72 : 14}%)`); bg.addColorStop(1, `hsl(${(hue + 40) % 360},${G.light ? 55 : 50}%,${G.light ? 86 : 26}%)`);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const top = 100, bot = 60, sc = Math.min(W / WW, (H - top - bot) / WH) * 0.98, ox = (W - WW * sc) / 2, oy = top + (H - top - bot - WH * sc) / 2;
  g.save(); g.translate(ox, oy); g.scale(sc, sc);
  // floor
  g.fillStyle = `hsla(${(hue + 20) % 360},35%,${G.light ? 92 : 20}%,.85)`; rr(g, 0, 0, WW, WH, 24); g.fill();
  g.strokeStyle = `hsla(${hue},40%,${G.light ? 60 : 50}%,.18)`; g.lineWidth = 1;
  const step = G.view === 'grid' ? CS : 60; for (let x = step; x < WW; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, WH); g.stroke(); } for (let y = step; y < WH; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); }
  if (G.view === 'orbit') { g.lineWidth = 3; RINGS.forEach((r, i) => { g.strokeStyle = i === st.ring ? `hsla(${(hue + 180) % 360},80%,65%,.7)` : `hsla(${hue},50%,60%,.3)`; g.beginPath(); g.arc(WW / 2, WH / 2, r, 0, 7); g.stroke(); }); }
  // walls
  const wc = `hsl(${(hue + 180) % 360},30%,${G.light ? 45 : 38}%)`;
  if (G.view === 'grid') { g.fillStyle = wc; for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) if (st.block[y][x]) { rr(g, x * CS + 3, y * CS + 3, CS - 6, CS - 6, 12); g.fill(); } }
  st.walls.forEach(w => { g.fillStyle = wc; rr(g, w.x, w.y, w.w, w.h, w.round ? 16 : w.one ? 9 : 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(w.x + 4, w.y + 3, Math.max(0, w.w - 8), 4); });
  if (G.view === 'side') { g.fillStyle = wc; g.fillRect(0, WH - 6, WW, 6); }
  // shrinking walls
  if (st.margin) { g.fillStyle = 'rgba(0,0,0,.45)'; const m = G.view === 'grid' ? Math.floor(st.margin / CS) * CS : st.margin; if (m > 0) { g.fillRect(0, 0, WW, m); g.fillRect(0, WH - m, WW, m); g.fillRect(0, 0, m, WH); g.fillRect(WW - m, 0, m, WH); } }
  // pen / door / destination / friend
  const lab = (txt, x, y, col) => { if (!txt) return; g.font = 'bold 17px system-ui,Tahoma'; g.textAlign = 'center'; const w = g.measureText(txt).width + 14; g.fillStyle = 'rgba(15,23,42,.72)'; rr(g, x - w / 2, y - 13, w, 24, 10); g.fill(); g.fillStyle = col || '#fff'; g.fillText(txt, x, y + 5); };
  if (st.pen) { g.setLineDash([12, 8]); g.lineWidth = 4; g.strokeStyle = '#facc15'; rr(g, st.pen.x, st.pen.y, st.pen.w, st.pen.h, 18); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(250,204,21,.12)'; g.fill(); lab(G.place || S.T('Pen', 'الحظيرة'), st.pen.x + st.pen.w / 2, st.pen.y + 18, '#fde047'); }
  if (st.door) { const open = !st.items.length; g.fillStyle = open ? '#22c55e' : '#78350f'; rr(g, st.door.x - 26, st.door.y - 38, 52, 70, 10); g.fill(); g.fillStyle = '#fde68a'; g.beginPath(); g.arc(st.door.x + 14, st.door.y, 4, 0, 7); g.fill(); lab((open ? '🚪 ' : '🔒 ') + st.door.label, st.door.x, st.door.y - 52); }
  if (st.dest) { const pulse = 30 + Math.sin(t * 4) * 5; g.strokeStyle = st.carry ? '#22c55e' : 'rgba(148,163,184,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(st.dest.x, st.dest.y, pulse, 0, 7); g.stroke(); lab('📍 ' + st.dest.label, st.dest.x, st.dest.y - 46, st.carry ? '#86efac' : '#fff'); }
  if (st.friend) { const f = st.friend; g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(f.x, f.y, 24, 0, 7); g.fill(); eyes(g, f.x, f.y - 4, 24, 0, 1); lab('💙 ' + f.label + ' ' + '♥'.repeat(Math.max(0, f.hp)), f.x, f.y - 42); }
  // lava
  if (st.lava) { const y = WH - st.lava; const gr = g.createLinearGradient(0, y, 0, WH); gr.addColorStop(0, '#f97316'); gr.addColorStop(1, '#7f1d1d'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, WH); for (let x = 0; x <= WW; x += 30) g.lineTo(x, y + Math.sin(x * 0.03 + t * 3) * 6); g.lineTo(WW, WH); g.fill(); }
  // items
  st.items.forEach(it => drawItem(g, it, t, st, lab));
  // sheep
  (st.sheep || []).forEach(sh => { g.fillStyle = sh.in ? '#fef9c3' : '#f8fafc'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(sh.x + Math.cos(k * 1.26) * 9, sh.y + Math.sin(k * 1.26) * 7, 10, 0, 7); g.fill(); } g.fillStyle = '#1f2937'; g.beginPath(); g.arc(sh.x + 13, sh.y - 2, 6, 0, 7); g.fill(); lab(sh.label, sh.x, sh.y - 28); });
  // runner to catch
  if (st.runner) { const r = st.runner; g.fillStyle = '#f472b6'; g.beginPath(); g.arc(r.x, r.y, r.r, 0, 7); g.fill(); eyes(g, r.x, r.y - 3, r.r, (r.x - P.x) > 0 ? 1 : -1, 0); lab('🏃 ' + r.label, r.x, r.y - 36, '#fbcfe8'); }
  // enemies
  st.foes.forEach(f => drawFoe(g, f, t, st, lab, hue));
  // shots and bullets
  g.fillStyle = '#fde047'; st.shots.forEach(s => { g.beginPath(); g.arc(s.x, s.y, s.home ? 10 : 6, 0, 7); g.fill(); });
  g.fillStyle = '#ef4444'; st.bullets.forEach(b => { g.beginPath(); g.arc(b.x, b.y, 7, 0, 7); g.fill(); });
  st.fx.forEach(f => { g.strokeStyle = f.k === 'pop' ? '#fde047' : '#a5b4fc'; g.lineWidth = 3; g.globalAlpha = Math.max(0, f.t * 2.5); g.beginPath(); g.arc(f.x, f.y, 40 - f.t * 60, 0, 7); g.stroke(); g.globalAlpha = 1; });
  // the hero
  if (!(S.inv > 0 && st.shieldT <= 0 && Math.floor(t * 12) % 2)) {
    g.fillStyle = S.col; g.beginPath(); g.arc(P.x, P.y, P.r, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(P.x - 6, P.y - 7, 6, 0, 7); g.fill();
    eyes(g, P.x, P.y - 3, P.r, P.fx, P.fy);
    if (st.carry) { g.font = '22px system-ui'; g.textAlign = 'center'; g.fillText('📦', P.x, P.y - 26); }
  }
  if (st.shieldT > 0) { g.strokeStyle = 'rgba(56,189,248,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(P.x, P.y, P.r + 10 + Math.sin(t * 10) * 2, 0, 7); g.stroke(); }
  if (st.dashT > 0) { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(P.x - P.fx * 22, P.y - P.fy * 22, P.r * 0.8, 0, 7); g.fill(); }
  lab(S.hero, P.x, P.y + P.r + 18, '#bbf7d0');
  // darkness
  const dark = rule(st, 'dark') || G.goal === 'light';
  if (dark) {
    const lit = G.goal === 'light' ? st.items.filter(i => i.lit).length : 0, holes = [[P.x, P.y, 140 + lit * 40]];
    if (G.goal === 'light') st.items.forEach(i => { if (i.lit) holes.push([i.x, i.y, 200]); });
    darkLayer(g, holes);
  }
  if (st.night) { g.fillStyle = 'rgba(15,10,60,.38)'; g.fillRect(0, 0, WW, WH); }
  if (rule(st, 'wind')) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 14; k++) { const x = ((k * 173 + t * 260 * st.wind.x) % WW + WW) % WW, y = ((k * 97 + t * 260 * st.wind.y) % WH + WH) % WH; g.beginPath(); g.moveTo(x, y); g.lineTo(x - st.wind.x * 40, y - st.wind.y * 40); g.stroke(); } }
  g.restore();
  // small info line
  g.fillStyle = G.light ? 'rgba(15,23,42,.7)' : 'rgba(255,255,255,.75)'; g.font = 'bold 13px system-ui,Tahoma'; g.textAlign = 'start';
  const cdTxt = st.cd > 0 ? ' (' + st.cd.toFixed(1) + ')' : ' ✓';
  g.fillText('⚡ ' + S.T(N.power[G.power][0], N.power[G.power][1]) + cdTxt + (st.mir ? '   ↔ ' + S.T('flipped', 'معكوسة') : ''), 12, H - 14);
}
let DK = null;
function darkLayer(g, holes) {
  if (!DK) { DK = document.createElement('canvas'); DK.width = WW / 2; DK.height = WH / 2; }
  const d = DK.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, DK.width, DK.height); d.fillStyle = 'rgba(2,4,14,.94)'; d.fillRect(0, 0, DK.width, DK.height);
  d.globalCompositeOperation = 'destination-out';
  holes.forEach(([x, y, r]) => { const gr = d.createRadialGradient(x / 2, y / 2, r * 0.3, x / 2, y / 2, r / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.beginPath(); d.arc(x / 2, y / 2, r / 2, 0, 7); d.fill(); });
  g.drawImage(DK, 0, 0, WW, WH);
}
function eyes(g, x, y, r, fx, fy) { const ex = (fx || 0) * r * 0.18, ey = (fy || 0) * r * 0.18; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.32, y, r * 0.26, 0, 7); g.arc(x + r * 0.32, y, r * 0.26, 0, 7); g.fill(); g.fillStyle = '#0f172a'; g.beginPath(); g.arc(x - r * 0.32 + ex, y + ey, r * 0.13, 0, 7); g.arc(x + r * 0.32 + ex, y + ey, r * 0.13, 0, 7); g.fill(); }
function drawItem(g, it, t, st, lab) {
  const G = st.G, bob = Math.sin(t * 3 + it.h) * 4, x = it.x, y = it.y + bob, col = `hsl(${it.h % 360},85%,60%)`;
  if (it.kind === 'lamp') { g.fillStyle = it.lit ? '#fde047' : '#475569'; if (it.lit) { g.shadowColor = '#fde047'; g.shadowBlur = 30; } rr(g, x - 10, y - 16, 20, 28, 6); g.fill(); g.shadowBlur = 0; g.fillStyle = '#1f2937'; g.fillRect(x - 12, y - 20, 24, 5); lab(it.label, x, y - 34, it.lit ? '#fde047' : '#94a3b8'); return; }
  const next = G.goal === 'order' && it.label === G.order[st.next];
  g.save(); g.translate(x, y); g.rotate(it.kind === 'key' ? Math.sin(t * 2) * 0.3 : t * (it.h % 2 ? 0.8 : -0.8));
  g.fillStyle = it.kind === 'key' ? '#facc15' : it.kind === 'orb' ? '#a855f7' : col; if (it.kind === 'orb') { g.shadowColor = '#a855f7'; g.shadowBlur = 24; }
  const sh = it.kind === 'key' ? 4 : it.h % 4; g.beginPath();
  if (sh === 0) { for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 8 : 18; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
  else if (sh === 1) { g.moveTo(0, -18); g.lineTo(14, 0); g.lineTo(0, 18); g.lineTo(-14, 0); }
  else if (sh === 2) g.arc(0, 0, 15, 0, 7);
  else if (sh === 3) g.rect(-13, -13, 26, 26);
  else { g.arc(-6, 0, 9, 0, 7); g.rect(0, -3, 18, 6); }
  g.closePath(); g.fill(); g.shadowBlur = 0; g.restore();
  if (G.goal === 'order') { g.strokeStyle = next ? '#22c55e' : 'transparent'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); }
  lab((it.kind === 'key' ? '🔑 ' : it.kind === 'pkg' ? '📦 ' : '') + it.label, x, y - 34, next ? '#86efac' : '#fff');
}
function drawFoe(g, f, t, st, lab, hue) {
  const sleeping = f.kind === 'sleeper' && !(f.awake > 0), warn = f.kind === 'blink' && f.tp < 0.6 && st.G.view !== 'grid';
  g.save(); if (warn) g.globalAlpha = 0.4 + 0.4 * Math.sin(t * 40);
  const col = f.boss ? '#7c3aed' : `hsl(${(hue + 200 + (f.small ? 40 : 0)) % 360},70%,${sleeping ? 35 : 48}%)`, r = f.r, wob = Math.sin(t * 6 + f.ax) * (f.boss ? 3 : 1.5);
  g.fillStyle = col; g.beginPath(); g.ellipse(f.x, f.y, r + wob, r - wob, 0, 0, 7); g.fill();
  if (f.kind === 'blink') { g.beginPath(); for (let k = 0; k < 4; k++) g.arc(f.x - r + r * 0.5 + k * r * 0.5, f.y + r * 0.8, r * 0.28, 0, Math.PI); g.fill(); }
  if (sleeping) { g.strokeStyle = '#0f172a'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x - r * 0.5, f.y - 2); g.lineTo(f.x - r * 0.15, f.y - 2); g.moveTo(f.x + r * 0.15, f.y - 2); g.lineTo(f.x + r * 0.5, f.y - 2); g.stroke(); g.fillStyle = '#e2e8f0'; g.font = 'bold 14px system-ui'; g.fillText('z', f.x + r, f.y - r - Math.sin(t * 2) * 4); }
  else { const P = st.P, a = Math.atan2(P.y - f.y, P.x - f.x); eyes(g, f.x, f.y - 3, r, Math.cos(a), Math.sin(a)); g.strokeStyle = '#0f172a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(f.x - r * 0.55, f.y - r * 0.42); g.lineTo(f.x - r * 0.12, f.y - r * 0.25); g.moveTo(f.x + r * 0.55, f.y - r * 0.42); g.lineTo(f.x + r * 0.12, f.y - r * 0.25); g.stroke(); }
  g.restore();
  if (f.boss) { const w = 120; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(f.x - w / 2, f.y - r - 30, w, 9); g.fillStyle = '#ef4444'; g.fillRect(f.x - w / 2, f.y - r - 30, w * f.hp / f.max, 9); lab('👑 ' + f.label, f.x, f.y - r - 46, '#fca5a5'); }
  else if (f.label && !f.small) lab(f.label, f.x, f.y + r + 16, '#fecaca');
}
