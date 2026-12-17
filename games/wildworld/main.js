/* WILD WORLD ZOMBIE V01 — screens, controls (touch + keyboard), HUD, minimap, bag, crafting, boxes, camp building,
   sound and saving. The rules live in sim.js and the drawing in r3d.js.
   © Aser Asaad — DINOSPEAR. Original game. */
import { create as makeR3D } from './r3d.js';

const D = window.WWZ_DATA, SIM = window.WWZ_SIM, ART = window.WWZ_ART, IT = D.ITEMS;
const $ = (s) => document.querySelector(s);
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const del = (k) => { try { localStorage.removeItem(k); } catch (e) {} };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// a few words the rules don't need
const EXTRA = {
  ar: { rain: 'مطر أخضر! الخُضر أسرع بس بيشوفوا أقل', dayN: 'اليوم', storeIn: 'حط في', box: 'المكان', chest: 'الصندوق', ground: 'على الأرض', unequip: 'شيل من إيدك', held: 'في إيدك', turned: 'العدوى غلبتك', kills: 'خُضر وقعتهم', dailyBest: 'أحسن رقم في وادي النهارده', soon: 'بعد', fuel: 'النار', place2: 'حطه في المخيم', dur: 'العمر' },
  en: { rain: 'Green rain! The Greens are faster but see less', dayN: 'Day', storeIn: 'Put in', box: 'Here', chest: 'Chest', ground: 'On the ground', unequip: 'Put away', held: 'In hand', turned: 'The infection took you', kills: 'Greens downed', dailyBest: 'Best in today\'s valley', soon: 'in', fuel: 'Fire', place2: 'Place in camp', dur: 'Wear' }
};
let L = get('aser_lang', 'ar') === 'en' ? 'en' : 'ar';
const t = (k) => (D.STR[L][k] != null ? D.STR[L][k] : EXTRA[L][k] != null ? EXTRA[L][k] : k);
const nm = (o) => (L === 'en' ? o.en : o.ar);
// "3 days" the way each language says it
const dn = (n) => L === 'en' ? `${n} ${n === 1 ? 'day' : 'days'}` : n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`;
const TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0 && matchMedia('(pointer:coarse)').matches);

function applyLang() {
  document.documentElement.lang = L; document.documentElement.dir = L === 'en' ? 'ltr' : 'rtl';
  document.title = 'Wild World Zombie — ' + t('sub');
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  $('#howList').innerHTML = t('howTxt').map((s) => `<li>${esc(s)}</li>`).join('');
  homeInfo(); heroCards();
}

// ---------- sound (made on the fly, no files) ----------
let AC = null, SND = get('wwz_snd', '1') === '1';
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, f2) {
  const a = ac(); if (!a || !SND) return; const o = a.createOscillator(), g = a.createGain(), n = a.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + d);
  g.gain.setValueAtTime(v || 0.15, n); g.gain.exponentialRampToValueAtTime(0.001, n + d); o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + 0.02);
}
let noiseBuf = null;
function hiss(d, v, freq, q) {
  const a = ac(); if (!a || !SND) return;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 1;
  g.gain.setValueAtTime(v || 0.2, n); g.gain.exponentialRampToValueAtTime(0.001, n + d); s.connect(f).connect(g).connect(a.destination); s.start(n); s.stop(n + d + 0.02);
}
const SFX = {
  hit: () => { hiss(0.12, 0.3, 500, 2); tone(140, 0.1, 'triangle', 0.15, 70); },
  swing: () => hiss(0.1, 0.12, 2400, 1),
  shove: () => { hiss(0.14, 0.25, 300, 1); tone(110, 0.12, 'sine', 0.2, 60); },
  bow: () => { tone(420, 0.12, 'triangle', 0.12, 180); hiss(0.08, 0.1, 3000, 2); },
  chop: () => { hiss(0.09, 0.35, 900, 3); tone(200, 0.08, 'square', 0.06, 120); },
  rock: () => { hiss(0.08, 0.3, 2500, 4); tone(900, 0.05, 'square', 0.05, 600); },
  die: () => { tone(160, 0.5, 'sawtooth', 0.12, 50); hiss(0.3, 0.15, 400, 1); },
  hurt: () => { tone(220, 0.25, 'sawtooth', 0.14, 90); hiss(0.15, 0.15, 700, 1); },
  open: () => { tone(330, 0.08, 'triangle', 0.1); setTimeout(() => tone(495, 0.12, 'triangle', 0.1), 70); },
  pick: () => tone(660, 0.08, 'sine', 0.12, 880),
  eat: () => { hiss(0.06, 0.15, 1500, 3); setTimeout(() => hiss(0.06, 0.15, 1300, 3), 110); },
  heal: () => { tone(520, 0.2, 'sine', 0.1, 780); setTimeout(() => tone(780, 0.25, 'sine', 0.08, 1040), 120); },
  drink: () => { tone(300, 0.08, 'sine', 0.12, 500); setTimeout(() => tone(320, 0.08, 'sine', 0.1, 560), 120); },
  craft: () => { hiss(0.07, 0.25, 1800, 3); setTimeout(() => hiss(0.07, 0.25, 1600, 3), 120); setTimeout(() => tone(660, 0.15, 'triangle', 0.1), 240); },
  build: () => { tone(120, 0.15, 'square', 0.1, 80); hiss(0.12, 0.25, 600, 2); },
  break: () => { hiss(0.35, 0.35, 800, 0.8); tone(90, 0.3, 'sawtooth', 0.12, 40); },
  fire: () => hiss(0.4, 0.15, 3500, 0.5),
  hawk: () => { tone(1800, 0.25, 'sine', 0.1, 2600); setTimeout(() => tone(2400, 0.35, 'sine', 0.08, 1500), 220); },
  whistle: () => { tone(1400, 0.2, 'sine', 0.1, 2000); setTimeout(() => tone(2000, 0.3, 'sine', 0.1, 1200), 180); },
  horn: () => { tone(110, 1.2, 'sawtooth', 0.1, 92); tone(165, 1.2, 'triangle', 0.07, 138); },
  day: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 120)); },
  over: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.1), i * 220)); },
  click: () => tone(800, 0.04, 'square', 0.04)
};
const sfx = (k) => { if (SFX[k]) try { SFX[k](); } catch (e) {} };

// ---------- screens ----------
const screens = ['home', 'pick', 'how', 'sett', 'pause', 'over'];
let backTo = 'home';
function show(id) { screens.forEach((s) => { $('#' + s).hidden = s !== id; }); }
function homeInfo() {
  const sv = loadSave();
  const hc = $('#hCont'); hc.hidden = !sv;
  if (sv) hc.textContent = `${t('cont')} · ${nm(D.hero(sv.hero))} · ${t('dayN')} ${sv.day}`;
  const b = +get('wwz_best', 0), bd = dailyBest();
  $('#hBest').textContent = (b ? `${t('best')}: ${dn(b)}` : '') + (bd ? `  ·  ${t('dailyBest')}: ${dn(bd)}` : '');
}
function loadSave() { try { const s = JSON.parse(get('wwz_save', 'null')); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
const todayKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const dailyBest = () => { try { const o = JSON.parse(get('wwz_daily', '{}')); return o.k === todayKey() ? o.b : 0; } catch (e) { return 0; } };

// paper strip on the home screen
(function strip() {
  const ids = ['salma', 'walker', 'karam', 'jumper', 'reem', 'brute', 'nouh'];
  $('#strip').innerHTML = ids.map((id) => `<img alt="" src="${ART.portrait(id)}" class="${D.ZOMB[id] ? 'z' : ''}">`).join('');
})();

let pickHero = get('wwz_hero', 'salma'), pickDaily = false;
function heroCards() {
  $('#heroes').innerHTML = D.HEROES.map((h) => `
    <div class="card hero${h.id === pickHero ? ' on' : ''}" data-h="${h.id}">
      <img alt="" src="${ART.portrait(h.id)}">
      <b>${esc(nm(h))}</b><div class="role">${esc(L === 'en' ? h.roleEn : h.roleAr)}</div>
      <ul>${(L === 'en' ? h.goodEn : h.goodAr).map((g) => `<li class="good">${esc(g)}</li>`).join('')}<li class="bad">${esc(L === 'en' ? h.badEn : h.badAr)}</li></ul>
    </div>`).join('');
}
$('#heroes').addEventListener('click', (e) => { const c = e.target.closest('[data-h]'); if (!c) return; pickHero = c.dataset.h; put('wwz_hero', pickHero); heroCards(); sfx('click'); });
$('#hNew').onclick = () => { ac(); pickDaily = false; show('pick'); };
$('#hDaily').onclick = () => { ac(); pickDaily = true; show('pick'); };
$('#hCont').onclick = () => { ac(); const sv = loadSave(); if (sv) start({ seed: sv.seed, hero: sv.hero, save: sv, daily: sv.daily }); };
$('#pBack').onclick = () => show('home');
$('#pGo').onclick = () => {
  const seed = pickDaily ? todayKey() * 7 + 13 : (Math.random() * 4294967295) >>> 0;
  if (loadSave() && !pickDaily) { /* a new journey replaces the old one */ }
  start({ seed, hero: pickHero, daily: pickDaily ? todayKey() : 0 });
};
$('#hHow').onclick = () => { backTo = 'home'; show('how'); };
$('#hSet').onclick = () => { backTo = 'home'; settingsUI(); show('sett'); };
$('#hLang').onclick = () => { L = L === 'en' ? 'ar' : 'en'; put('aser_lang', L); applyLang(); };
document.querySelectorAll('[data-back]').forEach((b) => { b.onclick = () => show(backTo); });

function settingsUI() {
  const q = +get('ds_q', 0);
  $('#qRow').innerHTML = [['qHi', 0], ['qMid', 1], ['qLo', 2]].map(([k, v]) => `<button class="pb sm${q === v ? ' go' : ''}" data-q="${v}">${t(k)}</button>`).join('');
  $('#sOn').className = 'pb sm' + (SND ? ' go' : ''); $('#sOff').className = 'pb sm' + (!SND ? ' go' : '');
}
$('#qRow').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b) return; put('ds_q', b.dataset.q); settingsUI(); if (S) rebuildRenderer(); });
$('#sOn').onclick = () => { SND = true; put('wwz_snd', '1'); settingsUI(); sfx('pick'); };
$('#sOff').onclick = () => { SND = false; put('wwz_snd', '0'); settingsUI(); };

// ---------- the game ----------
let S = null, R = null, daily = 0, raf = 0, last = 0, saveT = 0, hudT = 0, miniT = 0, panel = null, pausedFlag = false;
const stage = $('#stage'), ov = $('#ov'), og = ov.getContext('2d');

function start(opt) {
  stop();
  daily = opt.daily || 0;
  S = SIM.create({ seed: opt.seed, hero: opt.hero, save: opt.save });
  S.daily = daily; S.zoom = +get('wwz_zoom', 1) || 1; S.shake = 0;
  R = makeR3D(stage, S); resize();
  show(''); $('#hud').hidden = false; closePanel(); pausedFlag = false;
  buildStats();
  if (!opt.save) { toast(nm(D.hero(opt.hero)) + ' · ' + t('story').split('.')[0], 1); }
  saveNow();
  last = performance.now(); raf = requestAnimationFrame(loop);
}
function stop() {
  cancelAnimationFrame(raf); raf = 0;
  if (R) { R.destroy(); R = null; }
  S = null; $('#hud').hidden = true; closePanel(); og.clearRect(0, 0, ov.width, ov.height);
}
function rebuildRenderer() { if (!S) return; if (R) R.destroy(); R = makeR3D(stage, S); resize(); }
function saveNow() { if (!S || S.over) return; const d = SIM.save(S); d.daily = daily; put('wwz_save', JSON.stringify(d)); }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  ov.width = innerWidth * dpr; ov.height = innerHeight * dpr; og.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (R) R.resize();
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveNow(); if (S && !S.over && !panel) pause(true); } });
addEventListener('pagehide', saveNow);

function pause(on) {
  pausedFlag = on; if (on) { backTo = 'pause'; show('pause'); } else { show(''); last = performance.now(); }
}
$('#bPause').onclick = () => pause(true);
$('#uRes').onclick = () => pause(false);
$('#uSet').onclick = () => { backTo = 'pause'; settingsUI(); show('sett'); };
$('#uQuit').onclick = () => { saveNow(); stop(); show('home'); homeInfo(); };
$('#oAgain').onclick = () => show('pick');
$('#oHome').onclick = () => { show('home'); homeInfo(); };

// ---------- input ----------
const keys = new Set();
const inp = { jx: 0, jz: 0, hit: false, run: false, runToggle: false, use: false, useEdge: false, shove: false, hawk: false };
const typing = (e) => /input|textarea/i.test(e.target.tagName);
addEventListener('keydown', (e) => {
  if (typing(e)) return; const k = e.key.toLowerCase();
  if (k === 'escape') { e.preventDefault(); if (!S) return; if (panel) closePanel(); else if (S.ghost) { S.ghost = null; } else if (!S.over) pause(!pausedFlag); return; }
  if (!S || S.over || pausedFlag) return;
  if (k === 'i' || k === 'tab') { e.preventDefault(); panel === 'bag' ? closePanel() : openBag(); return; }
  if (k === 'c') { panel === 'craft' ? closePanel() : openCraft(); return; }
  if (panel) return;
  if (e.repeat) { keys.add(k); return; }
  keys.add(k);
  if (k === ' ' || k === 'k') { e.preventDefault(); inp.shove = true; }
  if (k === 'q') inp.hawk = true;
  if ((k === 'e' || k === 'enter') && S.ghost) { SIM.place(S); return; }
  if (k === 'e') { inp.use = true; inp.useEdge = true; }
  if (k === 'r' && S.ghost) S.ghost = null;
});
addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'e') inp.use = false; });
addEventListener('blur', () => { keys.clear(); inp.use = false; inp.hit = false; });
// mouse on the world: left hits, right shoves, the wheel zooms
stage.addEventListener('mousedown', (e) => { if (TOUCH || !S || panel) return; if (e.button === 0) inp.hit = true; else if (e.button === 2) inp.shove = true; });
addEventListener('mouseup', (e) => { if (e.button === 0) inp.hit = false; });
stage.addEventListener('contextmenu', (e) => e.preventDefault());
stage.addEventListener('wheel', (e) => { if (!S) return; S.zoom = Math.max(0.7, Math.min(1.5, S.zoom + Math.sign(e.deltaY) * 0.08)); put('wwz_zoom', S.zoom.toFixed(2)); }, { passive: true });

// touch stick: appears where the thumb lands on the left half
const joy = $('#joy'), jb = $('#joyBase'), jk = $('#joyKnob'); let jId = null, jcx = 0, jcy = 0;
joy.addEventListener('pointerdown', (e) => {
  if (jId !== null) return; jId = e.pointerId; joy.setPointerCapture(jId); ac();
  const r = joy.getBoundingClientRect(); jcx = e.clientX; jcy = e.clientY;
  jb.style.display = 'block'; jb.style.left = (jcx - r.left - 65) + 'px'; jb.style.top = (jcy - r.top - 65) + 'px'; moveJoy(e);
});
function moveJoy(e) {
  let dx = e.clientX - jcx, dy = e.clientY - jcy; const d = Math.hypot(dx, dy), m = 50;
  if (d > m) { dx = dx / d * m; dy = dy / d * m; }
  jk.style.left = (36 + dx) + 'px'; jk.style.top = (36 + dy) + 'px';
  inp.jx = dx / m; inp.jz = dy / m;
}
joy.addEventListener('pointermove', (e) => { if (e.pointerId === jId) moveJoy(e); });
const endJoy = (e) => { if (e.pointerId !== jId) return; jId = null; inp.jx = inp.jz = 0; jb.style.display = 'none'; jk.style.left = jk.style.top = '36px'; };
joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy);

function holdBtn(el, down, up) {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); el.setPointerCapture(e.pointerId); el.classList.add('pr'); down(); });
  const u = () => { el.classList.remove('pr'); if (up) up(); };
  el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('lostpointercapture', u);
}
holdBtn($('#bHit'), () => { inp.hit = true; }, () => { inp.hit = false; });
holdBtn($('#bShove'), () => { inp.shove = true; });
holdBtn($('#bHawk'), () => { inp.hawk = true; });
holdBtn($('#bUse'), () => { if (S && S.ghost) { SIM.place(S); return; } inp.use = true; inp.useEdge = true; }, () => { inp.use = false; });
holdBtn($('#bRun'), () => { inp.runToggle = !inp.runToggle; $('#bRun').classList.toggle('on', inp.runToggle); });
$('#bBag').onclick = () => openBag();
$('#bCraft').onclick = () => openCraft();
$('#bbPlace').onclick = () => { if (S) SIM.place(S); };
$('#bbCancel').onclick = () => { if (S) S.ghost = null; };

// ---------- the loop ----------
function loop(now) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!S || !R) return;
  const live = !pausedFlag && !panel && !S.over;
  let evs = [];
  if (live) {
    let mx = inp.jx, mz = inp.jz;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1; if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (keys.has('w') || keys.has('arrowup')) mz -= 1; if (keys.has('s') || keys.has('arrowdown')) mz += 1;
    const I = { mx, mz, run: inp.runToggle || keys.has('shift'), hit: inp.hit || keys.has('j'), shove: inp.shove, hawk: inp.hawk };
    inp.shove = inp.hawk = false;
    SIM.step(S, dt, I);
    useStep(dt);
    saveT += dt; if (saveT > 20) { saveT = 0; saveNow(); }
  }
  evs = S.ev.splice(0);
  evs.forEach(onEvent);
  S.shake = Math.max(0, (S.shake || 0) - dt * 1.5);
  R.draw(S, live ? dt : 0, evs);
  overlay();
  hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(); }
  miniT -= dt; if (miniT <= 0) { miniT = 0.15; mini(); }
}

// hold "use" to search a place, tap it for everything else
function useStep(dt) {
  const arc = $('#search');
  if (S.ghost) { arc.hidden = true; inp.useEdge = false; return; }
  if (!inp.use) { SIM.use(S, false, dt); arc.hidden = true; inp.useEdge = false; return; }
  const r = SIM.use(S, true, dt);
  if (r && r.searching != null) { arc.hidden = false; $('#searchArc').setAttribute('stroke-dashoffset', 176 * (1 - r.searching)); }
  else arc.hidden = true;
  if (r && r.open) { inp.use = false; openBox(r.open, r.o); }
  else if (r && r.tap && inp.useEdge) { const res = SIM.interact(S, r.tap); if (res && res.open) { inp.use = false; openBox(res.open, res.o); } }
  inp.useEdge = false;
}

function onEvent(ev) {
  const [k, a, b, c] = ev;
  if (k === 'sfx') { sfx(a); if (a === 'hurt') S.shake = Math.max(S.shake, 0.35); }
  else if (k === 'toast') {
    if (a === 'got') toast(`${t('got')} ${IT[b] ? IT[b].ic + ' ' + nm(IT[b]) : ''}${c > 1 ? ' ×' + c : ''}`);
    else if (a === 'broke') toast(`${IT[b] ? IT[b].ic + ' ' + nm(IT[b]) : ''} ${t('broke')}`);
    else toast(t(a), a === 'stormNow');
  } else if (k === 'day') { toast(`☀️ ${t('dayN')} ${a}`, 1); sfx('day'); saveNow(); }
  else if (k === 'rain') toast('🌧️ ' + t('rain'));
  else if (k === 'over') gameOver();
}

let lastToast = '', lastToastT = 0;
function toast(msg, big) {
  const now = performance.now(); if (msg === lastToast && now - lastToastT < 1500) return; lastToast = msg; lastToastT = now;
  const box = $('#toasts'); const el = document.createElement('div'); el.className = 'toast' + (big ? ' big' : ''); el.textContent = msg;
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 450); }, big ? 3600 : 2200);
}

function gameOver() {
  sfx('over'); del('wwz_save');
  const days = S.over.days, best = +get('wwz_best', 0);
  let nb = false;
  if (daily) { const o = { k: daily, b: Math.max(dailyBest(), days) }; nb = days > dailyBest(); put('wwz_daily', JSON.stringify(o)); }
  else if (days > best) { put('wwz_best', days); nb = true; }
  $('#oT').textContent = S.over.turned ? t('turned') : t('dead');
  $('#oDays').textContent = dn(days);
  $('#oBest').textContent = (nb ? t('newBest') + ' ' : `${t('best')}: ${dn(daily ? dailyBest() : Math.max(best, days))} · `) + `${t('kills')}: ${S.over.kills}`;
  setTimeout(() => { $('#hud').hidden = true; closePanel(); show('over'); }, 1400);
}

// ---------- HUD ----------
const STATS = [['hp', '❤️', '#e04a3a'], ['food', '🍗', '#e8a03a'], ['water', '💧', '#3a9ae0'], ['sta', '💨', '#e8d84a'], ['inf', '🦠', '#8fd14f']];
function buildStats() { $('#stats').innerHTML = STATS.map(([k, i]) => `<div class="st" id="st_${k}" title="${esc(t(k))}"><i>${i}</i><div class="bar"><div class="fill"></div></div></div>`).join(''); }
function hud() {
  const p = S.p;
  STATS.forEach(([k, , col]) => {
    const el = $('#st_' + k); if (!el) return; const v = k === 'hp' ? p.hp / p.hpMax * 100 : p[k];
    const f = el.querySelector('.fill'); f.style.width = Math.max(0, Math.min(100, v)) + '%'; f.style.background = col;
    el.classList.toggle('low', k === 'inf' ? v > 55 : v < 20);
  });
  const night = SIM.isNight(S);
  $('#cDay').textContent = `${night ? '🌙' : '☀️'} ${t('dayN')} ${S.day}`;
  const cs = $('#cStorm'); const left = (5 - S.day % 5) % 5;
  if (S.horde || SIM.stormNight(S)) { cs.textContent = '⚡ ' + t('storm'); cs.className = 'warn'; }
  else if (left === 0) { cs.textContent = `⚡ ${t('storm')} ${t('tonight')}`; cs.className = 'warn'; }
  else { cs.textContent = `⚡ ${t('stormIn')} ${dn(left)}`; cs.className = ''; }
  // hawk cool down ring
  const max = 45 * (S.mod.hawk || 1); $('#hawkArc').setAttribute('stroke-dashoffset', 182 * (S.hawk.cd / max));
  $('#bHawk').style.opacity = S.hawk.cd > 0 ? 0.6 : 1;
  // what the hit button holds
  const h = SIM.held(S); $('#bHit i').textContent = h ? IT[h.id].ic : '✊';
  // build mode swaps the bottom bar
  const bm = !!S.ghost; $('#buildBar').hidden = !bm; $('#bbar').hidden = bm;
  $('#bbPlace').disabled = !(S.ghost && S.ghost.ok);
  $('#bUse i').textContent = bm ? '📍' : '✋';
  // what "use" will do here
  const tip = $('#useTip'); let txt = '';
  if (!bm) {
    const n = SIM.nearest(S);
    if (n) txt = n.k === 'cont' ? (n.o.done ? t('take') : t('open')) : n.k === 'drop' ? t('take') : n.k === 'chest' ? t('open') + ' ' + t('chest') : n.k === 'fire' ? t('addWood') : n.k === 'barrel' ? t('fillRain') : n.k === 'bush' ? t('gather') : n.k === 'water' ? t('drinkRiver') : '';
  }
  tip.hidden = !txt; if (txt) tip.textContent = (TOUCH ? '✋ ' : 'E · ') + txt;
}

// minimap: the painted ground, centred on you
const mc = $('#mini'), mg = mc.getContext('2d');
function mini() {
  const W = S.W, p = S.p, N = R.groundC.width, sz = mc.width, rad = 42, sc = sz / (rad * 2);
  const toPx = (x) => (x + W.half) / W.size * N;
  mg.save(); mg.clearRect(0, 0, sz, sz); mg.beginPath(); mg.arc(sz / 2, sz / 2, sz / 2, 0, 7); mg.clip();
  const span = rad * 2 / W.size * N;
  mg.drawImage(R.groundC, toPx(p.x) - span / 2, toPx(p.z) - span / 2, span, span, 0, 0, sz, sz);
  if (SIM.isNight(S)) { mg.fillStyle = 'rgba(10,20,40,.35)'; mg.fillRect(0, 0, sz, sz); }
  const at = (x, z) => [sz / 2 + (x - p.x) * sc, sz / 2 + (z - p.z) * sc];
  // places
  mg.font = '16px sans-serif'; mg.textAlign = 'center'; mg.textBaseline = 'middle';
  W.places.forEach((P) => { const [x, y] = at(P.x, P.z); if (x < -10 || y < -10 || x > sz + 10 || y > sz + 10) return; mg.fillText({ farm: '🌾', hut: '🛖', station: '⛽', caravan: '⛺', tower: '🗼' }[P.k] || '•', x, y); });
  // camp pieces
  S.builds.forEach((b) => { const [x, y] = at(b.x, b.z); mg.fillStyle = b.piece === 'fire' ? '#ffb040' : '#c8a070'; mg.fillRect(x - 2.5, y - 2.5, 5, 5); });
  const reveal = S.hawk.t > 0;
  if (reveal) S.W.conts.forEach((c) => { if (c.done && !(c.items && c.items.length)) return; const [x, y] = at(c.x, c.z); mg.fillStyle = '#f0d040'; mg.beginPath(); mg.arc(x, y, 3, 0, 7); mg.fill(); });
  S.zs.forEach((o) => { const d = Math.hypot(o.x - p.x, o.z - p.z); if (!reveal && d > 16) return; const [x, y] = at(o.x, o.z); mg.fillStyle = o.st === 2 ? '#ff4030' : '#7fe050'; mg.beginPath(); mg.arc(x, y, o.type === 'brute' ? 4 : 2.6, 0, 7); mg.fill(); });
  // you
  mg.translate(sz / 2, sz / 2); mg.rotate(-p.face + Math.PI);
  mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(0, -8); mg.lineTo(5.5, 6); mg.lineTo(0, 3); mg.lineTo(-5.5, 6); mg.closePath(); mg.fill(); mg.stroke();
  mg.restore();
}

// marks over heads: ? heard you, ! sees you, and health bars once hurt
function overlay() {
  const w = innerWidth, h = innerHeight; og.clearRect(0, 0, w, h);
  if (!S || S.over && $('#over').hidden === false) return;
  const p = S.p;
  og.textAlign = 'center'; og.textBaseline = 'bottom';
  S.zs.forEach((o) => {
    const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > 30) return;
    const hh = R.heightOf(o.type) * 1.25, s = R.project(o.x, hh + 0.15, o.z); if (!s.on) return;
    if (o.hp < o.max && o.down <= 0) { const bw = 34; og.fillStyle = '#0009'; og.fillRect(s.x - bw / 2, s.y - 6, bw, 5); og.fillStyle = '#9fe050'; og.fillRect(s.x - bw / 2, s.y - 6, bw * Math.max(0, o.hp / o.max), 5); }
    if (o.st > 0 && o.down <= 0) {
      og.font = '900 22px Cairo, sans-serif'; og.lineWidth = 4; og.strokeStyle = '#000';
      const m = o.st === 2 ? '!' : '?'; og.strokeText(m, s.x, s.y - 8); og.fillStyle = o.st === 2 ? '#ff5a3a' : '#ffd84a'; og.fillText(m, s.x, s.y - 8);
    }
  });
  // camp pieces that are hurt
  S.builds.forEach((b) => {
    if (!b.max || b.hp >= b.max) return; const s = R.project(b.x, 2.2, b.z); if (!s.on) return;
    og.fillStyle = '#0009'; og.fillRect(s.x - 20, s.y, 40, 5); og.fillStyle = '#e8b040'; og.fillRect(s.x - 20, s.y, 40 * b.hp / b.max, 5);
  });
  // fire fuel above the nearest fire
  S.builds.forEach((b) => {
    if (b.piece !== 'fire' || Math.hypot(b.x - p.x, b.z - p.z) > 6) return; const s = R.project(b.x, 1.8, b.z); if (!s.on) return;
    og.fillStyle = '#0009'; og.fillRect(s.x - 20, s.y, 40, 5); og.fillStyle = b.fuel < 40 ? '#ff5a3a' : '#ffb040'; og.fillRect(s.x - 20, s.y, 40 * Math.min(1, Math.max(0, b.fuel) / 900), 5);
  });
  // a red edge when hurt or very sick
  const k = Math.max(p.hurt > 0 ? 0.5 : 0, p.hp < p.hpMax * 0.3 ? 0.3 + Math.sin(performance.now() / 250) * 0.1 : 0);
  if (k > 0) { const gr = og.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7); gr.addColorStop(0, 'rgba(180,0,0,0)'); gr.addColorStop(1, `rgba(180,0,0,${k})`); og.fillStyle = gr; og.fillRect(0, 0, w, h); }
  if (p.inf > 55) { const gr = og.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.75); gr.addColorStop(0, 'rgba(120,200,40,0)'); gr.addColorStop(1, `rgba(120,200,40,${(p.inf - 55) / 150})`); og.fillStyle = gr; og.fillRect(0, 0, w, h); }
}

// ---------- panels: bag, crafting, boxes ----------
const pnl = $('#pnl'); let sel = -1, boxCtx = null;
function closePanel() { panel = null; boxCtx = null; sel = -1; pnl.hidden = true; pnl.innerHTML = ''; last = performance.now(); }
function itemTile(e, i, extra) {
  const it = IT[e.id]; const durPct = it.dur && e.dur != null ? e.dur / it.dur * 100 : null;
  return `<div class="it${extra || ''}" data-i="${i}" title="${esc(nm(it))}">${it.ic}${e.n > 1 ? `<span class="n">${e.n}</span>` : ''}${durPct != null ? `<span class="d"><i style="width:${durPct}%"></i></span>` : ''}</div>`;
}
const wtxt = () => `${t('weight')} ${SIM.weight(S)}/${SIM.carry(S)}`;

function openBag() {
  if (!S || S.over) return; panel = 'bag'; sel = -1; pnl.hidden = false; renderBag();
}
function renderBag() {
  const inv = S.p.inv;
  const e = inv[sel], it = e && IT[e.id];
  let acts = '';
  if (it) {
    const k = it.kind;
    if (k === 'food') acts += `<button class="pb sm go" data-a="use">${t('eat')}</button>`;
    if (k === 'drink') acts += `<button class="pb sm go" data-a="use">${t('drink')}</button>`;
    if (k === 'med') acts += `<button class="pb sm go" data-a="use">${t('heal')}</button>`;
    if (k === 'weapon' || k === 'ranged') acts += `<button class="pb sm go" data-a="use">${S.p.hand === sel ? t('unequip') : t('equip')}</button>`;
    if (k === 'build') acts += `<button class="pb sm go" data-a="build">${t('place2')}</button>`;
    acts += `<button class="pb sm dark" data-a="drop">${t('drop')}</button>`;
  }
  const info = it ? `<span class="nm">${it.ic} ${esc(nm(it))}${e.n > 1 ? ' ×' + e.n : ''}${it.dmg ? ` · ⚔️${it.dmg}` : ''}${it.food ? ` · 🍗+${it.food}` : ''}${it.water > 0 ? ` · 💧+${it.water}` : ''}${it.heal ? ` · ❤️+${it.heal}` : ''}${it.inf < 0 ? ` · 🦠${it.inf}` : ''}${S.p.hand === sel ? ' · ' + t('held') : ''}</span>${acts}` : `<span class="nm" style="opacity:.6">${inv.length ? '👆' : t('empty')}</span>`;
  pnl.innerHTML = `<div class="ph"><b>🎒 ${t('bag')}</b><span class="w">${wtxt()}</span><button class="x" data-a="x">✕</button></div>
    <div class="grid">${inv.map((x, i) => itemTile(x, i, (i === sel ? ' sel' : '') + (i === S.p.hand ? ' held' : ''))).join('')}</div>
    <div class="info">${info}</div>`;
}
function openCraft() { if (!S || S.over) return; panel = 'craft'; pnl.hidden = false; renderCraft(); }
function renderCraft() {
  const fire = SIM.nearFire(S);
  const rows = D.RECIPES.map((rc, i) => {
    const it = IT[rc.out], ok = SIM.canCraft(S, rc);
    const need = Object.keys(rc.need).map((k) => { const have = SIM.count(S, k), miss = have < rc.need[k]; return `<span class="${miss ? 'miss' : ''}">${IT[k].ic}${have}/${rc.need[k]}</span>`; }).join(' ');
    return `<div class="rc${ok ? '' : ' no'}"><span class="ic">${it.ic}</span><div class="tx">${esc(nm(it))}${rc.n > 1 ? ' ×' + rc.n : ''}<small>${need}${rc.fire ? ` · <span class="${fire ? '' : 'miss'}">🔥 ${t('nearFire')}</span>` : ''}</small></div><button class="pb sm${ok ? ' go' : ''}" data-c="${i}" ${ok ? '' : 'disabled'}>${t('make')}</button></div>`;
  });
  // what you can make comes first
  const order = D.RECIPES.map((rc, i) => [SIM.canCraft(S, rc) ? 0 : 1, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => rows[x[1]]);
  pnl.innerHTML = `<div class="ph"><b>🔨 ${t('craft')}</b><span class="w">${wtxt()}</span><button class="x" data-a="x">✕</button></div><div class="list">${order.join('')}</div>`;
}
function boxList() { if (!boxCtx) return []; const o = boxCtx.o; if (boxCtx.k === 'chest') return o.store || (o.store = []); return o.items || (o.items = []); }
function openBox(k, o) { panel = 'box'; boxCtx = { k, o }; pnl.hidden = false; renderBox(); }
function renderBox() {
  const list = boxList(), k = boxCtx.k;
  const title = k === 'chest' ? '📦 ' + t('chest') : k === 'drop' ? '👜 ' + t('ground') : '🔎 ' + (placeName(boxCtx.o) || t('box'));
  pnl.innerHTML = `<div class="ph"><b>${esc(title)}</b><span class="w">${wtxt()}</span><button class="x" data-a="x">✕</button></div>
    <div class="cols">
      <div><h3>${esc(title)}</h3><div class="grid" data-side="box">${list.length ? list.map((e, i) => itemTile(e, i)).join('') : `<span style="opacity:.6;font-weight:800">${t('nothing')}</span>`}</div>
        ${list.length ? `<button class="pb sm go" data-a="all">${t('takeAll')}</button>` : ''}</div>
      <div><h3>🎒 ${t('bag')}</h3><div class="grid" data-side="bag">${S.p.inv.map((e, i) => itemTile(e, i, i === S.p.hand ? ' held' : '')).join('')}</div></div>
    </div>`;
}
function placeName(c) { const P = c && c.place && D.PLACES[c.place]; return P ? nm(P) : ''; }

pnl.addEventListener('click', (e) => {
  if (!S) return;
  const a = e.target.closest('[data-a]'), tile = e.target.closest('[data-i]'), cb = e.target.closest('[data-c]');
  if (a && a.dataset.a === 'x') { closePanel(); return; }
  if (panel === 'bag') {
    if (tile) { sel = +tile.dataset.i; sfx('click'); renderBag(); return; }
    if (!a) return;
    if (a.dataset.a === 'use') { SIM.useItem(S, sel); if (!S.p.inv[sel]) sel = -1; }
    else if (a.dataset.a === 'drop') { SIM.dropItem(S, sel); sel = -1; sfx('click'); }
    else if (a.dataset.a === 'build') { SIM.useItem(S, sel); closePanel(); return; }
    flushEvents(); renderBag();
  } else if (panel === 'craft') {
    if (cb && !cb.disabled) { SIM.craft(S, +cb.dataset.c); flushEvents(); renderCraft(); }
  } else if (panel === 'box') {
    const list = boxList();
    if (a && a.dataset.a === 'all') { for (let i = list.length - 1; i >= 0; i--) { const before = list.length; SIM.takeFrom(S, list, i); if (list.length === before && list[i] && S.ev.some((x) => x[1] === 'full')) break; } }
    else if (tile) { const side = tile.closest('[data-side]').dataset.side, i = +tile.dataset.i; if (side === 'box') SIM.takeFrom(S, list, i); else { SIM.putInto(S, list, i); sfx('click'); } }
    flushEvents(); renderBox();
  }
});
// events made while a panel is open (sounds, toasts) play right away
function flushEvents() { const evs = S.ev.splice(0); evs.forEach(onEvent); }

// ---------- start ----------
applyLang();
show('home');
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  try { navigator.serviceWorker.register('../../sw.js', { scope: '../../', updateViaCache: 'none' }).catch(() => {}); } catch (e) {}
}
