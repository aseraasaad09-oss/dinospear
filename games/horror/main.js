/* DINOSPEAR HORROR · pages V01 — the zone menu, the buttons on screen, pause, settings and results. The games are in games.js. */
import { Game, L, isEN, SND } from './engine.js';
import { GAMES, LIST, num } from './games.js';
import { pack, unpack, clean } from './gen.js';
import { on as cloudOn, list, one, played, parts } from './cloud.js';

const $ = (id) => document.getElementById(id), root = document.documentElement;
root.lang = isEN() ? 'en' : 'ar'; root.dir = isEN() ? 'ltr' : 'rtl';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const less = root.classList.contains('dsLess') || matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches || !!(window.DS_DEVICE && window.DS_DEVICE.touch);
const opt = Object.assign({ view: '3d', sens: 1, calm: less, q: null }, get('ds_horror_opt', {})); if (opt.q === null) opt.q = Math.max(0, Math.min(2, +(get('ds_q', touch ? 1 : 0)) || 0));
const save = Object.assign({ best: {}, won: {} }, get('ds_horror', {})), saveOpt = () => put('ds_horror_opt', opt);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { pause: I('<path d="M8 5v14M16 5v14"/>'), torch: I('<path d="M8 3h8v4l-2 3v10a1 1 0 01-1 1h-2a1 1 0 01-1-1V10L8 7zM8 7h8M12 13v2"/>'), camera: I('<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.4"/>'), crouch: I('<path d="M12 4v10M7 10l5 5 5-5M5 20h14"/>'), run: I('<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>'), back: I(isEN() ? '<path d="M15 5l-7 7 7 7"/>' : '<path d="M9 5l7 7-7 7"/>') };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, newSeed = () => 1 + Math.floor(Math.random() * 999999);
let G = null, cur = null;

/* ---------- menu ---------- */
const cover = (id) => `background-image:url(covers/${id}.webp)`;
function menu() {
  document.body.className = ''; $('stage').hidden = $('hud').hidden = true; $('menu').hidden = false; closeSheet(); const r = GAMES.rooms;
  $('menu').innerHTML = `<header class="bar"><a class="k sq" href="../../index.html" aria-label="${L('رجوع للموقع', 'Back to the site')}">${IC.back}</a><h1>${L('منطقة الرعب', 'Horror zone')}</h1></header>
  <section class="top1" style="${cover('rooms')}"><div><h2>${r.n}</h2><p>${r.s}</p><div class="rowb"><button class="k p" data-g="rooms">${L('العب', 'Play')}</button><a class="k" href="make.html?world=1">${L('اعمل عالم مش بينتهي', 'Build a world with no end')}</a><a class="k" href="make.html">${L('اعمل مراحل', 'Build levels')}</a></div></div></section>
  <div class="gr">${LIST.filter((k) => k !== 'rooms').map((k) => `<button class="gc" data-g="${k}" style="${cover(k)}">${save.best[k] || save.won[k] ? `<em>${save.won[k] ? L('كسبتها', 'Beaten') : L('وصلت ', 'Reached ') + num(save.best[k])}</em>` : ''}<span><b>${GAMES[k].n}</b><small>${GAMES[k].s}</small></span></button>`).join('')}</div>
  <div class="sec"><h2>${L('مراحل عملوها اللاعيبة', 'Levels built by players')}</h2><a class="k" href="make.html">${L('اعمل مرحلة', 'Build a level')}</a></div><div class="lv" id="pub"><p class="dim">${cloudOn ? L('بنجيب المراحل…', 'Loading levels…') : L('اعمل مرحلة وابعت اللينك لصاحبك يلعبها', 'Build a level and send its link to a friend')}</p></div>
  <p class="dim" style="margin-top:26px">${L('الألعاب دي فيها ضلمة وخضّة ونور بيرعش. لو النور بيضايقك شغّل «رعب خفيف» من شاشة اللعبة.', 'These games have darkness, jump scares and flickering light. If that bothers you, turn on “gentle horror” on the game screen.')}</p>`;
  $('menu').querySelectorAll('[data-g]').forEach((b) => { b.onclick = () => before(b.dataset.g); });
  if (cloudOn) list().then((R) => { const p = $('pub'); if (!p) return; if (!R.length) { p.innerHTML = `<p class="dim">${L('لسه مفيش مراحل منشورة. كن أول واحد', 'No published levels yet. Be the first')}</p>`; return; } p.innerHTML = R.map((x, i) => `<div><p>${esc(x.title)}<small>${x.spec && x.spec.pack && x.spec.pack.e ? L('عالم مش بينتهي', 'A world with no end') + ' · ' : ''}${esc(x.author || L('لاعب', 'Player'))} · ${num(x.plays || 0)} ${L('لعبة', 'plays')}</small></p><button class="k" data-i="${i}">${L('العب', 'Play')}</button></div>`).join(''); p.querySelectorAll('button').forEach((b) => { b.onclick = () => openPub(R[+b.dataset.i]); }); }).catch(() => { const p = $('pub'); if (p) p.innerHTML = `<p class="dim">${L('المراحل المنشورة محتاجة نت', 'Published levels need internet')}</p>`; });
}
async function openPub(x) { try { const K = x.spec.pack; if (K.e && !K.part) { try { K.parts = [...(K.parts || []), ...await parts(x.id)]; } catch (e) { /* offline: the world without its other parts */ } } const P = clean(K); P.id = x.id; P.by = x.author || P.by; P.n = P.n || x.title; before('rooms', { pack: P }); } catch (e) { toast(L('المرحلة دي ملفها بايظ', 'This level file is damaged')); } }
function toast(t) { const d = document.createElement('div'); d.className = 'k'; d.style.cssText = 'position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:40'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600); }

/* ---------- sheets ---------- */
function sheet(h) { $('sheet').hidden = false; $('sheet').innerHTML = `<div class="box" role="dialog" aria-modal="true">${h}</div>`; const f = $('sheet').querySelector('.k.p'); f && f.focus({ preventScroll: true }); return $('sheet'); }
function closeSheet() { $('sheet').hidden = true; $('sheet').innerHTML = ''; }
const seg = (n, v, o) => `<div class="seg" data-seg="${n}">${o.map(([k, t]) => `<button aria-pressed="${String(k) === String(v)}" data-v="${k}">${t}</button>`).join('')}</div>`;
const settings = (def) => `<div class="set"><span>${L('الشكل', 'Look')}</span>${seg('view', opt.view, [['3d', '3D'], ['flat', L('فلات', 'Flat')], ['2d', '2D']])}<span>${L('الجودة', 'Quality')}</span>${seg('q', opt.q, [[0, L('عالية', 'High')], [1, L('وسط', 'Medium')], [2, L('خفيفة', 'Light')]])}<span>${L('الرعب', 'Horror')}</span>${seg('calm', opt.calm ? 1 : 0, [[0, L('كامل', 'Full')], [1, L('خفيف', 'Gentle')]])}${def.mic || def.mic2 ? `<span>${L('المايك', 'Microphone')}</span>${seg('mic', SND.mic.on ? 1 : 0, [[0, L('مقفول', 'Off')], [1, def.mic ? L('سقّف بإيدك', 'Real clapping') : L('بتسمعك بجد', 'She hears you')]])}` : ''}<label for="sV">${L('الصوت', 'Sound')}</label><input id="sV" type="range" min="0" max="1" step=".05" value="${SND.getVol()}"><label for="sS">${L('سرعة اللف', 'Look speed')}</label><input id="sS" type="range" min=".3" max="2.5" step=".1" value="${opt.sens}"></div>`;
function wire(s, def) {
  s.querySelectorAll('[data-seg] button').forEach((b) => { b.onclick = async () => { const k = b.parentNode.dataset.seg; let v = b.dataset.v; if (k === 'mic') { if (v === '1') { if (!(await SND.micOn())) { toast(L('المايك مش مسموح', 'The microphone is not allowed')); v = '0'; } } else SND.micOff(); } else { opt[k] = k === 'view' ? v : +v; saveOpt(); if (G) { if (k === 'view') { G.setView(v); hudView(); } if (k === 'calm') { opt.calm = !!+v; G.W.calm = opt.calm; } if (k === 'q' && G.W.q !== opt.q) toast(L('الجودة هتتغير من الجيم الجاي', 'Quality changes from the next game')); } } b.parentNode.querySelectorAll('button').forEach((q) => q.setAttribute('aria-pressed', String(q.dataset.v === v))); }; });
  s.querySelector('#sV').oninput = (e) => SND.setVol(+e.target.value); s.querySelector('#sS').oninput = (e) => { opt.sens = +e.target.value; saveOpt(); };
}
const KEYS = (d) => (touch ? '' : `<p class="keys">${L('الحركة WASD · الجري Shift · استخدم E · وطّي C · الكشاف F', 'Move WASD · run Shift · use E · crouch C · torch F')}${d.main ? ' · ' + d.mainT + L(' مسطرة', ' Space') : ''}</p>`);
const WORLD = (P) => L('العالم ده مالوش آخر: المنطقة بتتكرر في كل اتجاه. امشي أبعد ما تقدر من غير ما يمسكوك', 'This world has no end: the area repeats in every direction. Get as far as you can without being caught') + (P.L[0].o.some((o) => o[0] === 'exit') ? L('، ولو عايز تطلع لمّ الفيوزات ودوّر على الأسانسير.', ', and to get out collect the fuses and find the lift.') : '.') + (P.parts.length ? L(' فيه أجزاء عملها: ', ' Parts built by: ') + P.parts.slice(0, 6).map((p) => esc(p.by || L('لاعب', 'a player'))).join(L('، ', ', ')) + (P.parts.length > 6 ? '…' : '') + '.' : '');
function before(k, a = {}) {   // the screen before a game: how to play and settings
  const d = GAMES[k], P = a.pack, best = P ? 1 : Math.max(1, save.best[k] || 1), lv = d.endless || d.max === 3; const seed = a.seed || newSeed();
  const s = sheet(`<h2>${P ? esc(P.n || L('مرحلة لاعب', 'Player level')) : d.n}</h2><p>${P && P.by ? L('عملها ', 'Built by ') + esc(P.by) + '. ' : ''}${P && P.e ? WORLD(P) : d.how}</p>${P && P.e && !P.test && !P.part ? `<p><button class="k" id="mine">${P.parts.some((p) => p.me) ? L('عدّل جزئك', 'Edit your part') : L('اعمل جزئك الخاص هنا', 'Build your own part here')}</button></p>` : ''}<p class="keys">${opt.calm ? L('وضع الرعب الخفيف شغّال: من غير وشوش ولا خضّات قوية. عايز الرعب الحقيقي؟ اختار «كامل» تحت.', 'Gentle horror is on: no faces and no strong scares. Want the real thing? Choose “Full” below.') : L('فيها خضّات قوية ووشوش مرعبة ودم. حط سماعة. ولو مش بتستحمل اختار «خفيف» تحت.', 'Strong jump scares, scary faces and blood. Wear headphones. If that is too much, choose “Gentle” below.')}</p>${KEYS(d)}${k === 'rooms' && !P ? `<div class="set"><label for="sd">${L('رقم المتاهة', 'Maze number')}</label><input id="sd" inputmode="numeric" maxlength="8" value="${seed}"></div><p class="keys">${L('كل رقم متاهة مختلفة. ابعت الرقم لصاحبك تلعبوا نفس المتاهة، أو العب ', 'Every number is a different maze. Send yours to a friend to play the same one, or play ')}<button class="k" id="day" style="min-height:44px;padding:4px 12px;font-size:14px">${L('متاهة النهارده', 'today’s maze')}</button></p>` : ''}${lv && best > 1 ? `<div class="set"><label for="ln">${d.max ? L('الليلة', 'Night') : L('ابدأ من', 'Start at')}</label><select id="ln">${Array.from({ length: d.max ? Math.min(best, d.max) : best }, (_, i) => `<option value="${i + 1}" ${i + 1 === best ? 'selected' : ''}>${num(i + 1)}</option>`).join('')}</select></div>` : ''}${settings(d)}<div class="rowb"><button class="k p" id="go" style="flex:1">${L('ادخل', 'Enter')}</button><button class="k" id="no">${L('رجوع', 'Back')}</button></div>`);
  const mn = s.querySelector('#mine'); if (mn) mn.onclick = () => { try { sessionStorage.setItem('ds_horror_host', JSON.stringify({ ...P, parts: [] })); location.href = 'make.html?part=1'; } catch (e) { toast(L('الجهاز مليان', 'Storage is full')); } };
  wire(s, d); const sd = s.querySelector('#sd'), dy = s.querySelector('#day'); if (dy) dy.onclick = () => { sd.value = today(); };
  s.querySelector('#no').onclick = () => { if (location.search || location.hash) history.replaceState(null, '', location.pathname); menu(); }; s.querySelector('#go').onclick = () => { SND.init(); const n = s.querySelector('#ln'); run(k, { seed: (sd ? parseInt(sd.value, 10) : seed) || seed, n: a.n || (n ? +n.value : 1), pack: P }); };
}
async function run(k, args) {
  const def = GAMES[k]; cur = { k, args }; sheet(`<p role="status">${L('بنفتح الباب…', 'Opening the door…')}</p>`); $('menu').hidden = true; $('stage').hidden = $('hud').hidden = false; document.body.className = 'play' + (touch ? ' touch' : '');
  if (G && G.W.q !== opt.q) { G.destroy(); G = null; } if (!G) G = window.__horror = new Game($('stage'), hud, opt); G.opt = opt;
  await new Promise((r) => setTimeout(r, 30)); $('got').textContent = ''; $('say').style.opacity = 0; $('cam').style.display = 'none';
  try { await G.start(def, args); } catch (e) { console.error(e); sheet(`<h2>${L('اللعبة ما فتحتش', 'The game did not open')}</h2><p>${L('جرّب تاني، أو اختار جودة خفيفة.', 'Try again, or pick Light quality.')}</p><div class="rowb"><button class="k p" id="a">${L('رجوع', 'Back')}</button></div>`).querySelector('#a').onclick = menu; return; }
  G.setView(opt.view); hudView(); closeSheet(); const b = $('btns'); b.querySelector('[data-a=main]').style.visibility = def.main ? '' : 'hidden'; b.querySelector('[data-a=main]').textContent = def.mainT || ''; b.querySelector('[data-a=torch]').innerHTML = def.torch ? IC.camera : IC.torch; b.querySelector('[data-a=torch]').setAttribute('aria-label', def.torchT || LB.torch); b.querySelector('[data-a=torch]').style.visibility = def.torch || G.P.torch ? '' : 'hidden'; $('bNo').hidden = !def.noisebar; $('bSan').hidden = !/rooms|caller/.test(k);
  if (args.pack && args.n === 1 && args.pack.id) played(args.pack.id); if (G.M.title) hud.say(G.M.title, 3.5); if (!touch && opt.view === '3d') lock();
}
function hudView() { document.body.classList.toggle('v2d', opt.view !== '3d'); }
function pause(on) {
  if (!G || !G.on || G.over || !!G.paused === on) return; G.paused = on; SND.pause(on); if (!on) { G.last = performance.now(); closeSheet(); if (!touch && opt.view === '3d') lock(); return; }
  if (document.pointerLockElement) document.exitPointerLock(); const d = G.def, s = sheet(`<h2>${L('وقفة', 'Paused')}</h2><p>${d.how}</p>${KEYS(d)}${settings(d)}<div class="rowb"><button class="k p" id="a" style="flex:1">${L('كمّل', 'Continue')}</button><button class="k" id="b">${L('من الأول', 'Restart')}</button><button class="k" id="c">${L('اخرج', 'Leave')}</button></div>`);
  wire(s, d); s.querySelector('#a').onclick = () => pause(false); s.querySelector('#b').onclick = () => { SND.pause(false); run(cur.k, cur.args); }; s.querySelector('#c').onclick = leave;
}
function leave() { SND.pause(false); if (G) { G.paused = false; G.stop(); } if (cur && cur.args.pack && cur.args.pack.test) { location.href = 'make.html' + (sessionStorage.getItem('ds_horror_back') || ''); return; } history.replaceState(null, '', location.pathname); menu(); }

/* ---------- what the games ask the screen to show ---------- */
const NAMES = { fuse: L('فيوز', 'Fuses'), key: L('مفتاح', 'Keys'), file: L('ملف', 'Files'), bottle: L('إزازة', 'Bottles') };
let sayT = 0, pr = null, bars = [];
const hud = {
  say(t, sec = 3) { const e = $('say'); e.textContent = t; e.style.opacity = 1; clearTimeout(sayT); sayT = setTimeout(() => { e.style.opacity = 0; }, sec * 1000); },
  goal(t) { $('goal').textContent = t; },
  prompt(t, hold) { const e = $('prompt'); if (t !== pr) { pr = t; e.style.visibility = t ? 'visible' : 'hidden'; e.firstChild.textContent = (t || '') + (t && !touch ? '  [E]' : ''); } e.lastChild.style.transform = `scaleX(${hold || 0})`; },
  frame(g) { const P = g.P, v = [P.st, P.san, P.noise]; ['bSt', 'bSan', 'bNo'].forEach((id, i) => { const q = Math.round(v[i] * 50); if (bars[i] !== q) { bars[i] = q; $(id).firstChild.style.transform = `scaleX(${q / 50})`; } }); if (g.def.torch) { $('cam').style.display = g.cam ? 'block' : 'none'; $('cam').style.setProperty('--f', g.fl); } const b = $('btns'); b.querySelector('[data-a=torch]').classList.toggle('on', g.def.torch ? !!g.cam : P.light); b.querySelector('[data-a=crouch]').classList.toggle('on', P.crouch); },
  count(g) { $('got').innerHTML = Object.keys(g.got).filter((k) => NAMES[k] && g.got[k] > 0 && !(k === 'bottle' && !g.def.noisebar)).map((k) => `<span>${NAMES[k]} ${num(g.got[k])}</span>`).join(''); },
  note(t) { G.paused = true; if (document.pointerLockElement) document.exitPointerLock(); const s = sheet(`<div class="note">${esc(t)}</div><button class="k p" id="a">${L('كمّل', 'Continue')}</button>`); s.querySelector('#a').onclick = () => { closeSheet(); G.paused = false; G.last = performance.now(); if (!touch && opt.view === '3d') lock(); }; },
  end(win, g, o) {
    const { k, args } = cur, d = GAMES[k], P = args.pack, last = P ? args.n >= P.L.length : !(o && o.next) || (d.max && args.n >= d.max), next = win && !last; if (g.opt.view !== g.W.mode) g.W.view(g.opt.view);
    if (!P) { if (win) save.best[k] = Math.max(save.best[k] || 1, next ? args.n + 1 : args.n); if (win && last) save.won[k] = 1; put('ds_horror', save); } if (window.DSWallet && !(P && P.test)) window.DSWallet.fromPoints(win ? 300 + args.n * 60 : Math.min(150, g.t0 | 0), 'HORROR', win && last && !P);
    const tm = num(Math.floor(g.t0 / 60)) + ':' + num(String(Math.floor(g.t0 % 60)).padStart(2, '0')), END = { clap: L('الصبح طلع. الضيف مشي… بس لسه سامع سقفة بعيدة.', 'Morning. The Guest is gone… but you still hear one far clap.'), same: L('السلم آخر الممر. طلعت للشارع.', 'Stairs at the end of the corridor. You are outside.') };
    const s = sheet(`<h2>${win ? (next ? L('عدّيت!', 'You made it!') : L('كسبت!', 'You won!')) : L('مسكوك', 'It got you')}</h2><p>${win && last && END[k] ? END[k] + ' ' : ''}${g.M.world ? L('عدّيت ', 'Areas crossed: ') + num(g.M.world.count) + L(' منطقة · ', ' · ') : ''}${L('الوقت ', 'Time ')}${tm}${!P && k === 'rooms' ? ' · ' + L('الطابق ', 'Level ') + num(args.n) + ' · ' + L('المتاهة رقم ', 'Maze ') + args.seed : ''}</p><div class="rowb"><button class="k p" id="a" style="flex:1">${next ? L('كمّل', 'Go on') : win ? L('العب تاني', 'Play again') : L('حاول تاني', 'Try again')}</button>${!P && k === 'rooms' ? `<button class="k" id="sh">${L('ابعتها لصاحبك', 'Send to a friend')}</button>` : ''}<button class="k" id="b">${P && P.test ? L('ارجع للصانع', 'Back to the maker') : L('ألعاب تانية', 'Other games')}</button></div>`);
    s.querySelector('#a').onclick = () => run(k, next ? { ...args, n: args.n + 1 } : win ? { ...args, n: 1, seed: newSeed() } : args); s.querySelector('#b').onclick = leave; const sh = s.querySelector('#sh'); if (sh) sh.onclick = () => share(`${location.origin}${location.pathname}?g=rooms&seed=${args.seed}`);
  }
};
async function share(u) { try { if (navigator.share && touch) await navigator.share({ url: u }); else { await navigator.clipboard.writeText(u); toast(L('اللينك اتنسخ', 'Link copied')); } } catch (e) { if (e.name !== 'AbortError') prompt(L('انسخ اللينك', 'Copy the link'), u); } }

/* ---------- fingers, mouse and keys ---------- */
function lock() { try { const p = $('look').requestPointerLock(); p && p.catch && p.catch(() => {}); } catch (e) { /* not allowed */ } }
let wasLocked = false; document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (wasLocked && !on && G && G.on && !G.over && !G.paused && opt.view === '3d') pause(true); wasLocked = on; });
document.addEventListener('mousemove', (e) => { if (G && document.pointerLockElement) { G.lk.x += e.movementX; G.lk.y += e.movementY; } });
const lk = $('look'), ptr = {}, joy = $('joy'), knob = joy.firstChild; let home = null;
function stick(e, p) { let x = e.clientX - p.x, y = e.clientY - p.y; const d = Math.hypot(x, y), m = 52; if (d > m) { x *= m / d; y *= m / d; } knob.style.transform = `translate(${x}px,${y}px)`; G.mv.x = Math.abs(x) < 7 ? 0 : x / m; G.mv.y = Math.abs(y) < 7 ? 0 : y / m; }
lk.addEventListener('pointerdown', (e) => {
  if (!G) return; SND.init(); if (e.pointerType === 'mouse') { if (opt.view === '3d' && !document.pointerLockElement) { lock(); ptr[e.pointerId] = { k: 'look', x: e.clientX, y: e.clientY }; } else G.act('main'); return; }
  document.body.classList.add('touch'); lk.setPointerCapture(e.pointerId); const left = e.clientX < innerWidth * 0.45 && !Object.values(ptr).some((p) => p.k === 'joy'); if (left) { ptr[e.pointerId] = { k: 'joy', x: e.clientX, y: e.clientY }; joy.style.left = e.clientX - 64 + 'px'; joy.style.top = e.clientY - 64 + 'px'; joy.style.bottom = 'auto'; } else ptr[e.pointerId] = { k: 'look', x: e.clientX, y: e.clientY };
});
lk.addEventListener('pointermove', (e) => { const p = ptr[e.pointerId]; if (!p || !G) return; if (p.k === 'joy') stick(e, p); else if (!document.pointerLockElement) { G.lk.x += (e.clientX - p.x) * 2.1; G.lk.y += (e.clientY - p.y) * 2.1; p.x = e.clientX; p.y = e.clientY; } });
const up = (e) => { const p = ptr[e.pointerId]; delete ptr[e.pointerId]; if (p && p.k === 'joy') { if (G) G.mv.x = G.mv.y = 0; knob.style.transform = ''; joy.style.left = joy.style.top = joy.style.bottom = ''; } }; lk.addEventListener('pointerup', up); lk.addEventListener('pointercancel', up);
$('bPause').innerHTML = IC.pause; $('bPause').setAttribute('aria-label', L('وقفة', 'Pause')); $('bPause').onclick = () => pause(true);
const LB = { torch: L('الكشاف', 'Torch'), crouch: L('وطّي', 'Crouch'), run: L('اجري', 'Run') };
document.querySelectorAll('#btns button').forEach((b) => { const a = b.dataset.a; if (IC[a]) { b.innerHTML = IC[a]; b.setAttribute('aria-label', LB[a]); } b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!G) return; if (a === 'run') { G.runB = !G.runB; b.classList.toggle('on', G.runB); } else G.act(a); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); });
$('prompt').addEventListener('pointerdown', (e) => { e.preventDefault(); G && G.act('use', true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('prompt').addEventListener(n, () => G && G.act('use', false));
addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') { if (G && G.on && $('sheet').hidden) pause(true); else if (G && G.paused && e.code === 'KeyP') pause(false); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); SND.mic.onClap = () => { if (G && G.def && G.def.mic && !G.paused) G.act('main'); };

/* ---------- links: ?g=game&seed=1 · ?pub=id · #p=level ---------- */
(async () => {
  menu(); const q = new URLSearchParams(location.search), h = location.hash; try {
    if (h.startsWith('#p=')) { const P = await unpack(h.slice(3)); return before('rooms', { pack: P }); }
    if (q.get('test')) { const P = clean(JSON.parse(sessionStorage.getItem('ds_horror_test'))); P.test = true; return before('rooms', { pack: P, n: Math.max(1, Math.min(P.L.length, +q.get('n') || 1)) }); }
    if (q.get('pub')) { const x = await one(q.get('pub')); return openPub(x); }
    if (GAMES[q.get('g')]) before(q.get('g'), { seed: parseInt(q.get('seed'), 10) || 0 });
  } catch (e) { toast(L('اللينك ده مش شغال', 'This link does not work')); }
})();
