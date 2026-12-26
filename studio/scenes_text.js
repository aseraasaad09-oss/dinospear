// SCENES TEXT V01 — turns what the player writes into a scene (who, where, when, doing what, going where, saying what).
// No command words: every written word becomes a meaning vector (scenes_words.bin, see tools/scenes/words.py) and takes the NEAREST
// thing the maker knows, so «برغوث» or "hound" work without being on a list. Small fixed lists below are only grammar
// (to, from, and, numbers), never the things themselves.
let W = null, DIM = 0, VEC = null, IDX = null, GROUP = null, CAT = null;

export const norm = s => String(s).toLowerCase().replace(/[\u064b-\u0652\u0640\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const set = s => new Set(s.trim().split(/\s+/).map(norm));

export function init(cat, buf) {
  const dv = new DataView(buf), n = dv.getUint32(4, true), tl = dv.getUint32(12, true); DIM = dv.getUint32(8, true);
  W = new TextDecoder().decode(new Uint8Array(buf, 16, tl)).split('\n'); VEC = new Int8Array(buf, 16 + tl, n * DIM);
  IDX = new Map(W.map((w, i) => [w, i])); CAT = cat;
  const mk = (kind, list) => { for (const g of list) for (const p of g.words) { const t = norm(p).match(/[a-z\u0621-\u064a]+/g) || [], v = mean(t); if (v) GROUP.push({ kind, id: g.id, v, k: t.length, t }); } };
  GROUP = []; mk('model', cat.models); mk('place', cat.places); mk('time', cat.times); mk('weather', cat.weather.slice(1)); mk('cam', cat.cams.slice(1)); mk('mood', cat.moods); mk('act', cat.acts); mk('color', cat.colors);
}
export const ready = () => !!GROUP;
const vecAt = i => { const v = new Float32Array(DIM); let s = 0; for (let k = 0; k < DIM; k++) { v[k] = VEC[i * DIM + k]; s += v[k] * v[k]; } s = Math.sqrt(s) || 1; for (let k = 0; k < DIM; k++) v[k] /= s; return v; };
const dot = (a, b) => { let s = 0; for (let k = 0; k < DIM; k++) s += a[k] * b[k]; return s; };
function mean(words) { const v = new Float32Array(DIM); let n = 0; for (const w of words) { const i = IDX.get(w); if (i === undefined) continue; const a = vecAt(i); for (let k = 0; k < DIM; k++) v[k] += a[k]; n++; } if (!n) return null; let s = Math.sqrt(dot(v, v)) || 1; for (let k = 0; k < DIM; k++) v[k] /= s; return v; }

// ---- grammar only -------------------------------------------------------------------------------------------------------------
const STOP = set(`في فى من على الى عن مع هو هي هم انا انت احنا كان كانت كانوا هذا هذه ده دي دول اللي الذي التي ان اذا لو بس كده قوي جدا اوي كل بعض ثم و او لا مش ما لم لن قد فيه فيها بيه بيها ليه ليها له لها عليه عليها معاه معاها واحد واحده نفس يا اه ايوه عشان لان لما كمان برضه لسه خلاص فجاه بسرعه كتير شويه حاجه حاجات تاني تانيه اول اخر يوم مره عايز عايزه عاوز نفسه نفسها عنده عندها بتاع بتاعه بتاعته بتاعت زي غير قبل ان الي كبير كبيره صغير صغيره طويل طويله جميل جميله حلو حلوه جديد جديده قديم قديمه بدا بدات فضل فضلت لوحده لوحدها اسمه اسمها جامد
the a an is are was were be been am of and or but if it its he she they them his her their him i you we my your our this that these those very so with by as on in at from into to for not no do does did has have had will would can could there here then than too also just only suddenly quickly slowly big small little tall huge tiny old young new beautiful pretty some any all one who which what when where while up down out off over again back start starts started begin begins still each every because world other another start very really`);
const TO = set('الى الي لحد لغايه ناحيه نحو عند جنب ورا وراء قدام فوق تحت علي على جوه حوالين to toward towards near beside behind into at over onto after around under front');
const FROM = set('من from away');
const AND = set('و and مع with');
const IN = set('في فى جوه in inside at داخل');
const SAID = set('قال قالت قالوا بيقول بتقول يقول تقول بيقولوا وقال وقالت رد ردت says said say asks asked replies replied shouts shouted tells told');
const BEHIND = set('وراه وراها وراهم him her them');
const CAMTALK = /كامير|(^|\s)لقط|اللقط|زوم|camera|shot|zoom|\bview|angle/i;
const CAMWORDS = [['orbit', /لف|حوالي|orbit|around|circl/], ['follow', /ماشيه ور|ورا|بتابع|follow|behind|track/], ['close', /قريب|وش|زوم|close|zoom|face/], ['top', /فوق|above|top|aerial|bird|drone/], ['low', /تحت|below|low|ground/], ['side', /جنب|side|profile/], ['wide', /بعيد|wide|far|panor/]];
const PRON = set('هو هي هم he she it they');
const NUM = { 'اتنين': 2, 'اثنين': 2, 'تلاته': 3, 'تلات': 3, 'ثلاثه': 3, 'ثلاث': 3, 'اربعه': 4, 'اربع': 4, 'خمسه': 5, 'خمس': 5, 'سته': 6, 'ست': 6, 'سبعه': 7, 'تمانيه': 8, 'عشره': 8, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'ten': 8, 'many': 4, 'several': 3, 'كتيره': 4 };
const PLUR = set('ناس رجاله عيال اولاد بنات اصحاب ظباط حراميه تلاميذ فلاحين جنود عساكر جيش قراصنه زومبيز عفاريت وحوش ديناصورات كلاب قطط احصنه خيل حمير جمال اسود نموره افيال ارانب بقر غنم خرفان معيز فراخ كتاكيت بط قرود عصافير طيور حمام سمك تعابين عربيات سيارات عماره عمارات بيوت اشجار شجر نخل صخور جبال ورد نجوم اهرامات كور هدايا كراسي');
const SAMEAGAIN = set('تاني تانيه اخر اخري another other second');

// a written word -> the forms worth looking up, best first. pre = a glued «لـ / بـ» that means "to / in"
function forms(w) {
  const o = [], add = (f, pre, vb) => { if (f.length > 1 && !o.some(x => x.f === f)) o.push({ f, pre: pre || '', vb: !!vb }); };
  add(w);
  if (/^[a-z]/.test(w)) { for (const [r, s] of [[/ies$/, 'y'], [/es$/, ''], [/s$/, ''], [/ing$/, ''], [/ing$/, 'e'], [/ed$/, ''], [/ed$/, 'e'], [/([a-z])\1ing$/, '$1'], [/([a-z])\1ed$/, '$1']]) if (r.test(w) && w.length > 3) add(w.replace(r, s)); return o; }
  const tails = (x, pre, vb) => { add(x, pre, vb); for (const t of ['هم', 'ها', 'وا', 'ين', 'ات', 'ون', 'ته', 'ه', 'و', 'ت', 'ي', 'ك', 'نا']) if (x.length - t.length >= 3 && x.endsWith(t)) { add(x.slice(0, -t.length), pre, vb); if (t === 'ته') add(x.slice(0, -2) + 'ه', pre, vb); if (t === 'ات') add(x.slice(0, -2) + 'ه', pre, vb); } };
  const heads = (x, pre) => {
    if (/^لل/.test(x)) { tails(x.slice(2), 'to'); return; }
    if (/^ال/.test(x) && x.length > 3) tails(x.slice(2), pre);
    if (/^بال/.test(x) && x.length > 5) tails(x.slice(3), 'by'); if (/^فال/.test(x)) tails(x.slice(3), 'in'); if (/^عال/.test(x)) tails(x.slice(3), 'to');
    if (/^[بهح]?[يتن]/.test(x) && x.length > 3) { const m = x.match(/^[بهح]?[يتن]/)[0]; tails(x.slice(m.length), pre, true); if (x.length - m.length >= 3) tails('ا' + x.slice(m.length), pre, true); if (/^[بهح]/.test(x)) tails(x.slice(1), pre, true); }
    if (/^ات/.test(x) && x.length > 4) tails(x.slice(2), pre, true);
    if (/^[بلك]/.test(x) && x.length > 4) tails(x.slice(1), x[0] === 'ل' ? 'to' : 'by');
    tails(x, pre);
  };
  heads(w); if (/^[وف]/.test(w) && w.length > (w[0] === 'و' ? 3 : 4)) { add(w.slice(1)); heads(w.slice(1)); }
  return o;
}
const cache = new Map();
const MIN = { model: .54, place: .57, time: .6, weather: .6, cam: .72, mood: .62, act: .54, color: .66 };
function nearest(v, kinds, minK) { const best = {}; for (const g of GROUP) { if (kinds && !kinds.includes(g.kind)) continue; if (minK && g.k < minK) continue; const s = dot(v, g.v); if (!best[g.kind] || s > best[g.kind].s) best[g.kind] = { kind: g.kind, id: g.id, s, g }; } return best; }
// one word -> what it means: {kind,id,s,pre} or null
export function word(raw) {
  const w = norm(raw); if (cache.has(w)) return cache.get(w); let r = null;
  if (!STOP.has(w)) { let first = true;
    for (const { f, pre, vb } of forms(w)) { const i = IDX.get(f); if (i === undefined || (STOP.has(f) && !first)) continue;
      const pen = first ? 0 : .04 + .012 * (w.length - f.length) + (f.length < 3 ? .3 : 0); const b = nearest(vecAt(i)); let top = null;
      for (const k in b) { const x = b[k]; if (vb && k !== 'act' && k !== 'weather') continue; const s = x.s - pen; if (s >= MIN[k] && (!top || s - MIN[k] > top.s - MIN[top.kind])) top = { kind: k, id: x.id, s, pre, f }; }
      if (top && (!r || top.s > r.s + .001)) r = top; if (first && f === w) first = false; if (r && r.s > .97) break; } }
  cache.set(w, r); return r;
}
function pair(a, b) { // two words that mean one thing: «عربية مطافي», "police car"
  a = norm(a); b = norm(b); const A = [], B = []; for (const x of forms(a)) if (IDX.has(x.f)) A.push(x); for (const x of forms(b)) if (IDX.has(x.f)) B.push(x);
  let best = null; for (const x of A.slice(0, 4)) for (const y of B.slice(0, 4)) { const v = mean([x.f, y.f]); const n = nearest(v, ['model', 'place', 'cam', 'act', 'time'], 2);
    for (const k in n) { const q = n[k]; if (q.s < .84) continue; const va = vecAt(IDX.get(x.f)), vb = vecAt(IDX.get(y.f)); const cov = q.g.t.map(t => { const i = IDX.get(t); if (i === undefined) return 0; const c = vecAt(i); return Math.max(dot(va, c), dot(vb, c)); }); if (Math.min(...cov) < .55) continue; if (Math.abs(dot(va, vb)) > .9 && q.g.t[0] !== q.g.t[1]) continue; if (!best || q.s > best.s) best = { kind: k, id: q.id, s: q.s, pre: x.pre }; } }
  return best;
}

// people's names: they become somebody even though a name has no meaning. f = girl
const NAMES = {}; const nm = (l, f) => l.split(' ').forEach(n => { NAMES[norm(n)] = f; });
nm('احمد محمد محمود مصطفى علي عمر يوسف كريم خالد حسن حسين ابراهيم سامي طارق وليد عمرو زياد ادم اسر آسر ياسين مروان هشام رامي سيف حمزة بلال مازن فارس تامر اياد معاذ سليم مالك جورج مينا مايكل tom jack john sam max ben leo adam omar ali ahmed mohamed youssef karim hassan peter david mike alex', 0);
nm('سارة سلمى مريم فاطمة نور ليلى هنا ملك جنى فريدة منى هدى ياسمين نادية رنا دينا حبيبة شهد روان لينا كنزي مليكة سما زينب خديجة عائشة sara sarah mona layla mary emma lily anna lucy sophie nour mariam fatma alice', 1);
const CALLED = set('اسمه اسمها named called');

// ---- the sentence --------------------------------------------------------------------------------------------------------------
const LIVE = { people: 1, fantasy: 1, animals: 1 };
const FEM = /^(woman|girl|grandma|princess|teacher|medusa|witch|nurse)$/;
const INSIDE = { castle: 'castlein', palace: 'castlein', capitol: 'castlein', house: 'room', school: 'class' };
const HOME = { fish: 'underwater', octopus: 'underwater', boat: 'beach', astronaut: 'space', rocket: 'space', ufo: 'space', planet: 'space', camel: 'desert', pyramid: 'desert', cactus: 'desert', palm: 'beach', snowman: 'snow', king: 'castlein', knight: 'castlein', princess: 'castlein', cow: 'farm', sheep: 'farm', goat: 'farm', chicken: 'farm', barn: 'farm', farmer: 'farm', donkey: 'village', lion: 'forest', tiger: 'forest', monkey: 'forest', elephant: 'forest', giraffe: 'forest', fox: 'forest', mushroom: 'forest', pine: 'forest', campfire: 'forest', tent: 'forest', bed: 'room', sofa: 'room', tv: 'room', fridge: 'room', wardrobe: 'room', lamp: 'room', shelf: 'room', laptop: 'room', teacher: 'class', car: 'street', taxi: 'street', bus: 'street', police: 'street', thief: 'street', policecar: 'street', ambulance: 'street', firetruck: 'street', tuktuk: 'street', motorbike: 'street', bank: 'street', shop: 'street', building: 'street', streetlamp: 'street', ghost: 'cave', genie: 'cave', chest: 'cave' };
const MOODOF = { fight: 'action', chase: 'action', flee: 'action', cry: 'sad', dance: 'happy', cheer: 'happy', laugh: 'funny', scared: 'scary', hug: 'happy', sing: 'happy', sleep: 'calm', sit: 'calm' };
const OBJACT = new Set(['chase', 'fight', 'eat', 'take', 'give', 'hug', 'work', 'think', 'drive', 'sit', 'walk', 'run', 'talk', 'wave', 'jump', 'fly', 'angry', 'swim', 'sleep', 'flee', 'scared', 'idle']);

export function parse(text, prev) {
  const M = Object.fromEntries(CAT.models.map(m => [m.id, m])); const sc = { place: '', time: '', weather: '', mood: '', cam: '', actors: [], found: [] };
  const says = []; let t = String(text || '').slice(0, 1200).replace(/[«"“„]([^»"”“]{1,160})[»"”“]/g, (m, a) => { says.push(a.trim()); return ' §' + (says.length - 1) + '§ '; });
  t = t.replace(/([^\s:]+)\s*:\s*([^\n.§]{2,160})/g, (m, a, b) => { const talk = a.split(/\s+/).pop(), q = word(talk); if (!SAID.has(norm(talk)) && NAMES[norm(talk)] === undefined && !(q && (q.id === 'talk' || (q.kind === 'model' && LIVE[M[q.id].cat])))) return m; says.push(b.trim()); return a + ' §' + (says.length - 1) + '§ .'; });
  const clauses = t.split(/[.!?؟\n;؛،,]+|\s(?:then|وبعدين|بعدين|وبعد كده|وبعدها|while|بينما|when)\s/).map(s => s.trim()).filter(Boolean);
  let cur = [], actorOf = {}, secs = 0;
  const actor = (id, color, n, again, name) => { const key = name ? id + ':' + norm(name) : id; let a = !again && actorOf[key]; if (!a && name && actorOf[id] && !actorOf[id].name) a = actorOf[id]; if (!a) { a = { model: id, color: '', n: 1, steps: [] }; sc.actors.push(a); if (!name || !actorOf[id]) actorOf[id] = a; } if (name) { a.name = name; actorOf[key] = a; } if (color) a.color = color; if (n > 1) a.n = Math.max(a.n, Math.min(8, n)); return a; };
  const step = (a, act, to, away) => { const l = a.steps[a.steps.length - 1]; if (l && l.act === act && (!to || !l.to || l.to === to)) { if (to) l.to = to; return l; } const s = { act, to: to || '', say: '' }; if (a.steps.length > 3) return l; a.steps.push(s); return s; };
  for (const cl of clauses) {
    const camTalk = CAMTALK.test(cl); if (camTalk) { const c = CAMWORDS.find(q => q[1].test(norm(cl))); if (c) sc.cam = c[0]; } const tk = cl.match(/§\d+§|[a-z\u0621-\u064a\u064b-\u0652]+|\d+/gi) || []; const it = [];
    for (let i = 0; i < tk.length; i++) { const raw = tk[i], w = norm(raw); let m;
      if ((m = raw.match(/^§(\d+)§$/))) { it.push({ k: 'say', v: says[+m[1]] }); continue; }
      if (CALLED.has(w) && tk[i + 1]) { const o = [...it].reverse().find(q => q.k === 'model' && LIVE[M[q.id].cat]); if (o) o.name = tk[++i]; continue; }
      { const nw = NAMES[w] !== undefined ? w : /^[ولف]/.test(w) && NAMES[w.slice(1)] !== undefined ? w.slice(1) : ''; if (nw && raw !== 'على' && !(nw === 'ملك' || nw === 'فارس' || nw === 'نور')) { it.push({ k: 'model', id: NAMES[nw] ? 'girl' : 'boy', raw, w, pre: w[0] === 'ل' && nw !== w ? 'to' : '', n: 1, and: w[0] === 'و' && nw !== w, name: nw === w ? raw : raw.slice(1) }); continue; } }
      if (/^\d+$/.test(raw)) { it.push({ k: 'num', v: +raw }); continue; }
      if (SAID.has(w)) { it.push({ k: 'said', g: !/[\u0621-\u064a]/.test(w) ? '' : /ت(ل?(ه|ها|هم|ك|ي))?$/.test(w) ? 'f' : 'm' }); continue; }
      let two = tk[i + 1] && !/^[§\d]/.test(tk[i + 1]) && !STOP.has(w) ? pair(raw, tk[i + 1]) : null; if (two && two.kind === 'cam' && !camTalk) two = null;
      if (two) { it.push({ k: two.kind, id: two.id, raw: raw + ' ' + tk[i + 1], w, pre: two.pre, and: /^و/.test(w) }); sc.found.push([raw + ' ' + tk[i + 1], two.kind, two.id, two.s]); i++; continue; }
      if (NUM[w] && tk[i + 1] && !(w === 'ست' && !(word(tk[i + 1]) || {}).kind)) { const nx = word(tk[i + 1]); if (nx && nx.kind === 'model') { it.push({ k: 'num', v: NUM[w] }); continue; } }
      if (/^و?(كلهم|كلنا|الكل|كله|everyone|everybody|all)$/.test(w)) { it.push({ k: 'every' }); continue; }
      if (AND.has(w)) { it.push({ k: 'and' }); continue; } if (FROM.has(w)) { it.push({ k: 'from' }); continue; } if (IN.has(w)) { it.push({ k: 'in' }); continue; } if (TO.has(w)) { it.push({ k: 'to' }); continue; }
      if (SAMEAGAIN.has(w)) { it.push({ k: 'again' }); } if (PRON.has(w)) { it.push({ k: 'pron' }); continue; }
      if (BEHIND.has(w)) { it.push({ k: 'him', near: w[0] === 'و' }); continue; }
      const pm = it[it.length - 1]; if (/^(ال)?(اسود|سودا)$/.test(w) && pm && pm.k === 'model') { it.push({ k: 'color', id: 'black', raw }); continue; }
      const r = word(raw); if (!r || (r.kind === 'cam' && !camTalk)) continue; sc.found.push([raw, r.kind, r.id, r.s]);
      let n = 1; if (r.kind === 'model') { const base = w.replace(/^[وفبل]?(ال|لل)?/, ''); if (PLUR.has(base) || PLUR.has(w)) n = 3; else if (/ين$/.test(w) && w.length > 4 && !IDX.has(w)) n = 2; else if (/^[a-z]+s$/.test(w) && IDX.has(w.slice(0, -1)) && !/ss$/.test(w) && (word(w.slice(0, -1)) || {}).id === r.id) n = 3; }
      it.push({ k: r.kind, id: r.id, raw, w, pre: r.pre, n, and: /^و/.test(w) && !IDX.has(w) });
    }
    // colours and counts belong to the thing next to them (before it in English, after it in Arabic)
    it.forEach((x, i) => { if (x.k === 'color') { const a = it[i - 1], b = it[i + 1], ar = /[\u0621-\u064a]/.test(x.raw); const o = ar ? (a && a.k === 'model' ? a : b) : (b && b.k === 'model' ? b : a); if (o && o.k === 'model') o.color = x.id; } if (x.k === 'num' && it[i + 1] && it[i + 1].k === 'model') it[i + 1].n = x.v; if (x.k === 'again') { const o = [it[i - 1], it[i + 1]].find(q => q && q.k === 'model'); if (o) o.again = true; } });
    let subj = [], act = null, rel = '', join = false, last = null, gap = false;
    const isLive = x => x && x.k === 'model' && (LIVE[M[x.id].cat] || M[x.id].cat === 'vehicles');
    const verbNext = i => { for (let j = i + 1; j < it.length; j++) { if (it[j].k === 'act' || it[j].k === 'said') return true; if (!/color|num|again|and|from/.test(it[j].k) && !(isLive(it[j]) && (it[j].and || it[j - 1].k === 'and'))) return false; } return false; };
    for (let xi = 0; xi < it.length; xi++) { const x = it[xi];
      if (x.k === 'him') { const o = [...sc.actors].reverse().find(a => !subj.includes(a) && LIVE[M[a.model].cat]); if (o) for (const s of subj) { const st = s.steps[s.steps.length - 1]; if (st && !st.to) { st.to = o.model; if (x.near && (st.act === 'run' || st.act === 'walk')) st.act = 'chase'; } } continue; }
      if (x.k === 'every') { const l = sc.actors.filter(a => LIVE[M[a.model].cat]); if (l.length) { subj = l; act = null; join = false; } continue; }
      if (x.k === 'and') { join = true; continue; } if (x.k === 'from') { rel = 'from'; continue; } if (x.k === 'to') { rel = 'to'; continue; } if (x.k === 'in') { rel = 'in'; continue; }
      if (x.k === 'pron') { if (!subj.length) subj = cur.slice(); continue; }
      if (x.k === 'place') { gap = true; if (!sc.place || rel === 'in' || rel === 'to') sc.place = sc.place && rel !== 'in' ? sc.place : x.id; rel = ''; join = false; continue; }
      if (x.k === 'time') { sc.time = x.id; rel = ''; continue; } if (x.k === 'weather') { sc.weather = x.id; rel = ''; continue; }
      if (x.k === 'cam') { sc.cam = x.id; rel = ''; continue; } if (x.k === 'mood') { sc.mood = sc.mood || x.id; continue; }
      if (x.k === 'model' && rel === 'in' && INSIDE[x.id] && !sc.place) { sc.place = INSIDE[x.id]; gap = true; rel = ''; join = false; continue; }   // «في القصر» is a room of it, not the building
      if (x.k === 'model') { const m = M[x.id], alive = LIVE[m.cat]; const a = actor(x.id, x.color, x.n, x.again, x.name); const R = rel || (x.pre === 'to' ? 'to' : '');
        if ((act || gap) && (join || x.and) && isLive(x) && verbNext(xi)) { subj = gap || act ? [a] : [...subj, a]; act = null; gap = false; last = a; rel = ''; join = false; continue; }
        if (x.pre === 'by' && m.cat === 'vehicles' && subj.length) { for (const s of subj) { const st = s.steps[s.steps.length - 1]; if (st && !st.to && /walk|run|flee|chase|drive/.test(st.act)) { st.ride = x.id; } else step(s, 'drive', x.id); } last = a; rel = ''; continue; }
        
        if (act && (R || !join) && subj.length && !subj.includes(a) && act.id !== 'idle0') { for (const s of subj) { const st = s.steps[s.steps.length - 1]; if (st && OBJACT.has(st.act) && !st.to) st.to = x.id; if (act.id === 'flee' && alive && !a.steps.length) step(a, 'chase', s.model); } }
        else if (act && !subj.length && (alive || m.cat === 'vehicles')) { subj = [a]; step(a, act.id, ''); }           // «جري الولد»
        else if (!R && (alive || (m.cat === 'vehicles' && !subj.length))) { if (join || x.and || !act) subj = act && !x.and && !join ? [a] : (join || x.and) && !act ? [...subj, a] : [a]; if (act && (join || x.and)) { act = null; } }
        last = a; rel = ''; join = false; continue; }
      if (x.k === 'act') { if (!subj.length) subj = cur.length && !it.some(q => q.k === 'model' && LIVE[M[q.id].cat] && it.indexOf(q) > it.indexOf(x) && it.indexOf(q) - it.indexOf(x) <= 1 && !it.slice(it.indexOf(x), it.indexOf(q)).some(z => /to|from|in/.test(z.k))) ? cur.slice() : []; act = x; for (const s of subj) { const st = step(s, x.id, ''); if (st && !st.to && /^(chase|fight|hug|take|give)$/.test(x.id) && /[\u0621-\u064a](ه|ها|هم)$/.test(x.raw || '')) { const o = [...sc.actors].reverse().find(a => !subj.includes(a) && LIVE[M[a.model].cat]); if (o) st.to = o.model; } } rel = ''; join = false; continue; }
      if (x.k === 'said') { act = null; if (!subj.length && last) subj = [last]; if (!subj.length) subj = cur.slice(); if (x.g) { const is = a => LIVE[M[a.model].cat] && FEM.test(a.model) === (x.g === 'f'); if (!subj.some(is)) { const o = [...sc.actors].reverse().find(is); if (o && (x.g === 'f' || FEM.test((subj[0] || {}).model))) subj = [o]; } else subj = subj.filter(is); } continue; }
      if (x.k === 'say') { const s = (subj.length ? subj : cur.length ? cur : sc.actors.slice(-1))[0]; if (s) { let st = s.steps[s.steps.length - 1]; if (!st || st.say) { st = { act: 'talk', to: '', say: '' }; s.steps.push(st); } st.say = x.v.slice(0, 120); } continue; }
    }
    if (subj.length) cur = subj;
  }
  for (const a of sc.actors) for (const st of a.steps) if (st.act === 'chase' && !st.to) { const o = sc.actors.find(b => b !== a && (LIVE[M[b.model].cat] || M[b.model].cat === 'vehicles')); if (o) st.to = o.model; }
  finish(sc, prev, M, text); return sc;
}

function finish(sc, prev, M, text) {
  sc.actors = sc.actors.slice(0, 14);
  const out = sc.actors.some(a => M[a.model].cat === 'places' || M[a.model].cat === 'vehicles'), IND = /room|class|castlein|cave/; 
  if (!sc.place) { const vote = {}; sc.actors.forEach(a => { const h = HOME[a.model]; if (h && !(out && IND.test(h))) vote[h] = (vote[h] || 0) + (LIVE[M[a.model].cat] ? 1 : 1.2); }); sc.place = Object.keys(vote).sort((a, b) => vote[b] - vote[a])[0] || (prev && prev.place && !(out && IND.test(prev.place)) && prev.place) || 'park'; }
  if (IND.test(sc.place)) { const gone = sc.actors.filter(a => M[a.model].cat === 'places').map(a => a.model); if (gone.length) { sc.actors = sc.actors.filter(a => !gone.includes(a.model)); sc.actors.forEach(a => a.steps.forEach(s => { if (gone.includes(s.to)) s.to = ''; })); } }
  if (!sc.time) sc.time = (prev && prev.time) || 'day'; if (!sc.weather) sc.weather = sc.place === 'snow' ? 'snowing' : 'clear';
  const acts = sc.actors.flatMap(a => a.steps.map(s => s.act));
  if (!sc.mood) sc.mood = MOODOF[acts.find(a => MOODOF[a])] || (sc.actors.some(a => /zombie|ghost|creature|medusa|werewolf/.test(a.model)) && sc.time === 'night' ? 'scary' : 'calm');
  if (!sc.cam) sc.cam = 'auto';
  const long = Math.max(1, ...sc.actors.map(a => a.steps.reduce((s, x) => s + Math.max(2.4, x.say ? 1.6 + x.say.length * .075 : 0), 0))); sc.secs = Math.min(24, Math.max(5, Math.round(long + 1.6)));
  // copies («3 dogs») become real actors
  const all = []; for (const a of sc.actors) for (let i = 0; i < a.n && all.length < 16; i++) all.push({ model: a.model, color: a.color, name: i ? '' : a.name || '', steps: a.steps.map(s => ({ ...s, say: i ? '' : s.say })), dup: i }); sc.actors = all;
  layout(sc, M);
}
// where everyone stands: buildings at the back, nature at the sides, the talking ones in front, facing each other
export function layout(sc, M) {
  let nb = 0, nn = 0, nt = 0, nv = 0; const live = sc.actors.filter(a => LIVE[M[a.model].cat] || (M[a.model].cat === 'vehicles' && a.steps.length)); const n = live.length, gap = n > 6 ? 1.5 : 2.2;
  sc.actors.forEach((a, i) => { const c = M[a.model].cat, L = live.indexOf(a), side = k => (k % 2 ? 1 : -1) * Math.ceil((k + 1) / 2);
    if (L >= 0) { const big = M[a.model].h > 2.2 && c !== 'people'; a.x = (L - (n - 1) / 2) * gap; a.z = big ? -2.2 : (L % 2) * -.7; a.r = L < n / 2 ? 35 : -35; if (n === 1) a.r = 15; }
    else if (c === 'places') { const w = M[a.model].w || 4; a.x = nb ? side(nb - 1) * (w + 7) : 0; a.z = -Math.max(sc.place === 'street' ? 9 : 5, 4.5) - w; a.r = 0; nb++; }
    else if (c === 'nature') { if (/planet|star/.test(a.model)) { a.x = side(nn) * 4; a.y = 5; a.z = -13; nn++; } else { a.x = side(nn) * 3.4 + (nn % 2 ? .6 : -.6); a.z = -3.5 - (nn % 3) * 1.1; a.r = nn * 47 % 360; nn++; } if (a.model === 'campfire') { a.x = 0; a.z = 1.2; } }
    else if (c === 'vehicles') { a.x = 5 + nv * 4; a.z = -3; a.r = -60; nv++; }
    else { a.x = side(nt) * 1.5 + (nt % 2 ? .3 : 0); a.z = 1.3 - (nt % 2) * .4; a.r = 0; if (M[a.model].h > 1.4) { a.z = -2.6; a.x *= 1.5; } nt++; } a.x = Math.round(a.x * 10) / 10; a.z = Math.round(a.z * 10) / 10; });
  return sc;
}
// search box of the picker: the models nearest in meaning to what is typed
export function search(q) { const t = norm(q).match(/[a-z\u0621-\u064a]+/g) || []; if (!t.length) return []; const f = t.map(x => (forms(x).find(y => IDX.has(y.f)) || {}).f).filter(Boolean), v = mean(f), out = {}; const nq = norm(q);
  for (const m of CAT.models) if (m.words.some(w => norm(w).includes(nq))) out[m.id] = 1.1; if (v) for (const g of GROUP) if (g.kind === 'model') { const s = dot(v, g.v); if (s > .38 && s > (out[g.id] || 0)) out[g.id] = s; } return Object.keys(out).sort((a, b) => out[b] - out[a]).slice(0, 24); }
