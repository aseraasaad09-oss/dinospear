// ASER WORLD web — phase 8: fishing mini-game + 6 rods, 3 daily missions, pets + ride animals, the 20-second run bar
// numbers copied from Unity FarmGames.cs (FishingGame), AserRods.cs, FarmData2.cs RollFish, FarmPlayerAdventure.cs CmdCatchFish,
// AserDaily.cs, AserPets.cs, FarmPlayerMove.cs + AserStamina.cs
import { THREE, mat, makeChar, T, beep } from './engine.js';
import { egp, ITEMS } from './aw_eco.js?v=V64';

// ---------- Unity AserRod ----------
export const RODS = [
  ['OLD ROD', 'السنارة القديمة', 0, 0, 1, '#8c6640'], ['BAMBOO ROD', 'سنارة بامبو', 15000, 0, 1.2, '#99cc59'],
  ['IRON ROD', 'سنارة حديد', 80000, 0, 1.45, '#b3b8c7'], ['GOLDEN ROD', 'السنارة الدهب', 400000, 10, 1.8, '#ffcc40'],
  ['CRYSTAL ROD', 'سنارة الكريستال', 1500000, 50, 2.3, '#8ce6ff'], ['ASER LEGEND ROD', 'سنارة أسطورة آسر', 6000000, 200, 3, '#ff66cc']];
const rodZone = t => 140 + t * 22, rodBite = t => 1 - t * 0.1, rodCd = t => 3.5 - t * 0.35;
// ---------- Unity FarmData.RollFish ----------
function rollFish(luck, proRod, frenzy) {
  const r = Math.random() / Math.max(0.3, luck * (proRod ? 1.6 : 1) * (frenzy ? 2.5 : 1));
  if (r < 0.003) return 16; if (r < 0.01) return 15; if (r < 0.03) return 14; if (r < 0.08) return 13; if (r < 0.18) return 12;
  if (r < 0.33) return 11; if (r < 0.40) return 17; if (r < 0.65) return 10; return 9;
}
// ---------- Unity AserDaily ----------
const DN = [['HARVEST {0} FRUITS', 'احصد {0} فاكهة'], ['CATCH {0} FISH', 'اصطاد {0} سمكة'], ['HUNT {0} ANIMALS', 'اصطاد {0} حيوان'], ['MINE {0} ROCKS', 'اكسر {0} صخرة'],
  ['SELL CROPS FOR {0}K EGP', 'بيع محصول بـ {0} ألف جنيه'], ['FINISH {0} RACE', 'خلّص {0} سباق'], ['WIN {0} DOMINO GAME', 'اكسب {0} دور دومينو'], ['DELIVER {0} LETTERS', 'وصّل {0} جوابات']];
const DG = [25, 5, 3, 10, 20, 1, 1, 2], DR = [3000, 3000, 4000, 3500, 5000, 4000, 3000, 3000];
const today = () => Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 86400000);
// ---------- Unity AserPets ----------
export const PETS = [['DOG', 'كلب', 2000, 0, 0xbf8c4d, [0.45, 0.45, 0.7], '+10% LUCK', '+10% حظ'], ['CAT', 'قطة', 2000, 0, 0xf29933, [0.35, 0.38, 0.6], '+10% LUCK', '+10% حظ'],
  ['BUNNY', 'أرنب', 3500, 0, 0xf7f7f7, [0.32, 0.36, 0.42], '+10% SPEED', '+10% سرعة'], ['PENGUIN', 'بطريق', 6000, 0, 0x1f1f26, [0.38, 0.6, 0.36], '+15% FISH LUCK', '+15% حظ في الصيد'],
  ['BABY DRAGON', 'تنين صغير', 0, 60, 0x4dd966, [0.5, 0.5, 0.8], '+25% MONEY', '+25% فلوس']];
export const RIDES = [['HORSE', 'حصان', 12000, 0, 1.8, 0x8c5933, [0.8, 1.2, 2]], ['CAMEL', 'جمل', 8000, 0, 1.5, 0xd9b373, [0.8, 1.4, 2]],
  ['GIANT CHICKEN', 'فرخة عملاقة', 5000, 0, 1.4, 0xf7f2e6, [0.8, 1, 1.1]], ['WOLF', 'ديب', 20000, 0, 2, 0x73737f, [0.7, 0.95, 1.8]], ['UNICORN', 'يونيكورن', 0, 50, 2.3, 0xfae6ff, [0.8, 1.25, 2]]];
const WORM = 21, MAX_STAM = 20;

export function setupLife(ctx) {
  const { scene, me, pos, player, toast, save, gainXp, panel, places } = ctx;
  const nm = it => T(it.n, it.ar);
  me.rodLv = Math.max(0, Math.min(5, me.rodLv || 0)); me.gems = me.gems || 0; me.fishCaught = me.fishCaught || 0;
  me.pets = me.pets || 0; me.rides = me.rides || 0; me.petFed = me.petFed || 0;
  const now = () => Date.now() / 1000;
  const activePet = () => (me.pets >> 8) - 1, riding = () => (me.rides >> 8) - 1;
  const ownsPet = i => (me.pets & (1 << i)) !== 0, ownsRide = i => (me.rides & (1 << i)) !== 0;
  const fed = () => now() < me.petFed ? 2 : 1;
  const petLuck = () => { const p = activePet(); return p === 0 || p === 1 ? 0.1 * fed() : p === 3 ? 0.05 * fed() : 0; };
  const petMoney = () => activePet() === 4 ? 0.25 * fed() : 0;

  // ================= DAILY MISSIONS (3 a day, reward paid the moment one is done) =================
  function dailyDay() {
    const a = (me.daily || '').split('|'); if (a.length === 4 && +a[0] === today()) return;
    let seed = today() * 131 + 7; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
    const t0 = rnd(8); let t1, t2; do t1 = rnd(8); while (t1 === t0); do t2 = rnd(8); while (t2 === t0 || t2 === t1);
    me.daily = today() + '|' + t0 + ',' + t1 + ',' + t2 + '|0,0,0|0';
  }
  function dailyAdd(type, n) {
    if (n <= 0) return; dailyDay();
    const a = me.daily.split('|'), ts = a[1].split(',').map(Number), ps = a[2].split(',').map(Number); let done = +a[3], ch = false;
    for (let i = 0; i < 3; i++) {
      if (ts[i] !== type || (done & (1 << i))) continue;
      ps[i] = Math.min(DG[type], ps[i] + n); ch = true;
      if (ps[i] >= DG[type]) {
        done |= 1 << i; me.money += DR[type]; me.gems += 5;
        toast(T('DAILY MISSION DONE! ', 'خلصت مهمة اليوم! ') + T(DN[type][0], DN[type][1]).replace('{0}', DG[type]) + '  +' + egp(DR[type]) + ' +5 💎');
        beep(988, 0.12, 'triangle', 0.06);
        if (done === 7) { me.gems += 20; setTimeout(() => toast(T('ALL 3 DAILY MISSIONS DONE!  +20 GEMS', 'خلصت التلات مهمات!  +20 جوهرة')), 2300); }
      }
    }
    if (ch) { me.daily = a[0] + '|' + a[1] + '|' + ps.join(',') + '|' + done; save(); }
  }
  window.AW_DAILY = dailyAdd;
  // the Animal Farm pet with money bonus pays a bit more on every sale (Unity PetMoney)
  window.AW_SOLD = v => { dailyAdd(4, 0); me._soldK = (me._soldK || 0) + v; const k = Math.floor(me._soldK / 1000); if (k > 0) { me._soldK -= k * 1000; dailyAdd(4, k); } const b = Math.round(v * petMoney()); if (b > 0) { me.money += b; toast('🐉 +' + egp(b)); } save(); };
  function dailyPanel() {
    dailyDay();
    panel(T('DAILY MISSIONS', 'مهمات اليوم'), body => {
      const a = me.daily.split('|'), ts = a[1].split(',').map(Number), ps = a[2].split(',').map(Number), done = +a[3];
      ts.forEach((t, i) => { const ok = done & (1 << i); const r = document.createElement('div'); r.className = 'prow'; r.innerHTML = '<div>' + (ok ? '✅ ' : '• ') + T(DN[t][0], DN[t][1]).replace('{0}', DG[t]) + ' <b>' + ps[i] + '/' + DG[t] + '</b><br><small style="color:#ffd040">' + egp(DR[t]) + ' + 5 💎</small></div>'; body.appendChild(r); });
      const f = document.createElement('p'); f.style.cssText = 'opacity:.8;font-size:13px;text-align:center'; f.textContent = T('ALL 3 = +20 GEMS • NEW MISSIONS EVERY DAY', 'التلاتة = +20 جوهرة • مهمات جديدة كل يوم'); body.appendChild(f);
    });
  }

  // ================= FISHING (Unity FishingGame: wait → bite → hold to keep the line in the green) =================
  const L = places.lake;
  const nearLake = () => Math.hypot(pos.x - L.x, pos.z - L.z) < L.r + 10;   // Unity FarmWorld.NearLake: on the lake or right next to it
  let F = null, fishCd = 0, held = false;
  const ui = document.createElement('div'); ui.id = 'fishUI'; ui.hidden = true;
  ui.innerHTML = '<style>#fishUI{position:fixed;z-index:18;left:50%;bottom:120px;transform:translateX(-50%);width:min(440px,92vw);background:rgba(8,47,73,.92);border:2px solid #38bdf8;border-radius:18px;padding:12px;color:#fff;text-align:center;font-weight:900;user-select:none;touch-action:none}#fishUI[hidden]{display:none}#fiInfo{min-height:38px;font-size:15px;line-height:1.3}#fiBar{position:relative;height:30px;background:#0c4a6e;border-radius:10px;margin:8px 0;overflow:hidden}#fiZone{position:absolute;top:0;bottom:0;background:#22c55e;border-radius:8px}#fiMark{position:absolute;top:-2px;bottom:-2px;width:4px;background:#fff;margin-left:-2px}#fiProg{height:10px;background:#0c4a6e;border-radius:6px;overflow:hidden}#fiProg i{display:block;height:100%;background:#facc15}#fiRow{display:flex;gap:8px;margin-top:8px}#fiRow button{flex:1;padding:12px;border-radius:12px;font-weight:900;color:#fff;background:#0284c7}#fiRow button.x{background:#475569;flex:.5}#fiRod{font-size:12px;opacity:.85;margin-top:4px}</style>' +
    '<div id="fiInfo"></div><div id="fiBar"><div id="fiZone"></div><div id="fiMark"></div></div><div id="fiProg"><i></i></div><div id="fiRow"><button type="button" id="fiReel"></button><button type="button" id="fiShop"></button><button type="button" class="x" id="fiX">✕</button></div><div id="fiRod"></div>';
  document.body.appendChild(ui);
  const $ = id => document.getElementById(id);
  const reel = $('fiReel');
  reel.addEventListener('pointerdown', e => { e.preventDefault(); held = true; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => reel.addEventListener(k, () => { held = false; }));
  addEventListener('keydown', e => { if (F && e.code === 'Space') { held = true; e.preventDefault(); } }); addEventListener('keyup', e => { if (e.code === 'Space') held = false; });
  $('fiX').onclick = () => stopFish(); $('fiShop').onclick = () => rodShop();
  function rodTag() { const r = RODS[me.rodLv]; $('fiRod').innerHTML = '<span style="color:' + r[5] + '">' + T(r[0], r[1]) + '</span> · LUCK x' + r[4] + ' · 🪱 ' + (me.items[WORM] || 0); }
  function begin() { const rod = me.rodLv; F = { rod, phase: 0, t: (1.5 + Math.random() * 2.5) * rodBite(rod), prog: 0.3, used: 0, markX: 0.5, zoneX: 0.5, zoneV: 0, markV: 0 }; $('fiBar').style.visibility = $('fiProg').style.visibility = 'hidden'; $('fiInfo').textContent = T('WAITING FOR A BITE...', 'مستني السمكة تعض...'); splash(); rodTag(); }
  function startFish() { if (!nearLake()) return toast(T('GO TO THE EDGE OF THE BIG LAKE TO FISH', 'روح على حرف البحيرة الكبيرة عشان تصطاد')); ui.hidden = false; reel.textContent = T('REEL (SPACE)', 'لِف (مسافة)'); $('fiShop').textContent = T('ROD SHOP', 'محل السنانير'); begin(); }
  function stopFish() { F = null; ui.hidden = true; held = false; }
  const splash = () => { beep(300, 0.08, 'sine', 0.05); setTimeout(() => beep(180, 0.12, 'sine', 0.04), 60); };
  function finish(q, msg) { F.phase = 3; F.t = 2; $('fiInfo').innerHTML = msg + '<br><small>' + T('CASTING AGAIN... (CLOSE TO STOP)', 'بترمي تاني... (اقفل عشان توقف)') + '</small>'; $('fiBar').style.visibility = $('fiProg').style.visibility = 'hidden'; catchFish(q); }
  function catchFish(q) {   // Unity CmdCatchFish
    if (!nearLake() || now() < fishCd) return; fishCd = now() + rodCd(me.rodLv) - 0.3;
    q = Math.max(0, Math.min(1, q)); if (q < 0.2) return toast(T('THE FISH GOT AWAY...', 'السمكة هربت...'));
    let bait = 1; if ((me.items[WORM] || 0) > 0) { me.items[WORM]--; bait = 1.5; } if (activePet() === 3) bait *= 1.15;
    const luck = (1 + petLuck()) * bait * RODS[me.rodLv][4] * (0.7 + q * 0.6);
    const f = rollFish(luck, me.rodLv >= 2, false);
    me.fishCaught++; me.items[f] = (me.items[f] || 0) + 1; dailyAdd(1, 1); gainXp(4 + f);
    toast(T('YOU CAUGHT A ', 'اصطادت ') + nm(ITEMS[f]).toUpperCase() + '!  (' + egp(ITEMS[f].sell) + ')'); splash(); save(); rodTag();
  }
  function fishTick(dt) {
    if (!F) return; if (!nearLake()) return stopFish();
    if (F.phase === 0) { F.t -= dt; if (F.t <= 0) { F.phase = 1; F.t = 1.2; $('fiInfo').innerHTML = '<span style="color:#ffd040">' + T('A FISH BITES!  TAP NOW!', 'السمكة عضّت! دوس دلوقتي!') + '</span>'; splash(); } }
    else if (F.phase === 1) { F.t -= dt; if (held) { F.phase = 2; $('fiBar').style.visibility = $('fiProg').style.visibility = 'visible'; $('fiInfo').innerHTML = T('HOLD TO MOVE RIGHT • LET GO TO MOVE LEFT<br>KEEP THE WHITE LINE IN THE GREEN!', 'دوس عشان يروح يمين • سيب عشان يروح شمال<br>خلي الخط الأبيض في الأخضر!'); } else if (F.t <= 0) finish(0, T('TOO SLOW... THE FISH GOT AWAY', 'اتأخرت... السمكة هربت')); }
    else if (F.phase === 2) {
      F.used += dt;
      F.zoneV = Math.max(-0.5, Math.min(0.5, F.zoneV + (Math.random() * 5 - 2.5) * dt));
      F.zoneX = Math.max(0.1, Math.min(0.9, F.zoneX + F.zoneV * dt)); if (F.zoneX <= 0.1 || F.zoneX >= 0.9) F.zoneV = -F.zoneV;
      F.markV = Math.max(-0.9, Math.min(0.9, F.markV + (held ? 2.2 : -2.2) * dt));
      F.markX = Math.max(0, Math.min(1, F.markX + F.markV * dt)); if (F.markX <= 0 || F.markX >= 1) F.markV = 0;
      const w = 800, zw = rodZone(F.rod), inside = Math.abs(F.markX * w - F.zoneX * w) < zw * 0.5;
      $('fiZone').style.width = (zw / w * 100) + '%'; $('fiZone').style.left = ((F.zoneX - zw / w / 2) * 100) + '%'; $('fiMark').style.left = (F.markX * 100) + '%';
      F.prog += (inside ? 0.32 : -0.22) * dt; $('fiProg').firstChild.style.width = Math.max(0, Math.min(100, F.prog * 100)) + '%';
      if (F.prog >= 1) finish(Math.max(0.3, Math.min(1, 1.2 - F.used / 12)), T('GOT IT!', 'مسكتها!'));
      else if (F.prog <= 0) finish(0, T('THE FISH GOT AWAY...', 'السمكة هربت...'));
    } else if (F.phase === 3) { F.t -= dt; if (F.t <= 0) begin(); }
  }
  function rodShop() {
    panel(T('ROD SHOP', 'محل السنانير'), body => RODS.forEach((r, i) => {
      const row = document.createElement('div'); row.className = 'prow';
      row.innerHTML = '<div><b style="color:' + r[5] + '">🎣 ' + T(r[0], r[1]) + '</b><br><small>LUCK x' + r[4] + T(' • WIDER GREEN ZONE • FASTER BITES', ' • منطقة خضرا أعرض • السمك بيعض أسرع') + '</small></div>';
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = i <= me.rodLv ? (i === me.rodLv ? T('EQUIPPED', 'معاك') : T('OWNED', 'عندك')) : egp(r[2]) + (r[3] ? ' + ' + r[3] + ' 💎' : '');
      b.disabled = i !== me.rodLv + 1;
      b.onclick = () => { if (me.money < r[2] || me.gems < r[3]) return toast(T('YOU NEED ', 'محتاج ') + egp(r[2]) + (r[3] ? ' + ' + r[3] + ' 💎' : '')); me.money -= r[2]; me.gems -= r[3]; me.rodLv = i; toast(T('NEW ROD: ', 'سنارة جديدة: ') + T(r[0], r[1]) + '!  LUCK x' + r[4]); beep(880, 0.2, 'triangle', 0.06); save(); rodShop(); if (F) rodTag(); };
      row.appendChild(b); body.appendChild(row);
    }));
  }

  // ================= PETS + RIDE ANIMALS (Animal Farm) =================
  const FARM = places.farm;
  let petMesh = null, rideMesh = null;
  const animal = (c, s) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[1], s[2]), mat(c)); b.position.y = s[1] / 2; b.castShadow = true; g.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(s[0] * 0.7, s[0] * 0.7, s[0] * 0.7), mat(c)); h.position.set(0, s[1] * 0.95, s[2] * 0.55); g.add(h); const e = new THREE.Mesh(new THREE.BoxGeometry(s[0] * 0.5, 0.06, 0.04), mat(0x111111)); e.position.set(0, s[1] * 1.05, s[2] * 0.55 + s[0] * 0.36); g.add(e); return g; };
  function refreshPet() { if (petMesh) { scene.remove(petMesh); petMesh = null; } const p = activePet(); if (p >= 0) { petMesh = animal(PETS[p][4], PETS[p][5]); petMesh.position.set(pos.x + 1.5, 0, pos.z + 1.5); scene.add(petMesh); } }
  function refreshRide() {   // the animal goes under you and your body sits on its back
    const lift = player.userData.rideLift || 0;
    if (rideMesh) { player.remove(rideMesh); rideMesh = null; }
    player.children.forEach(c => { c.position.y -= lift; });
    const r = riding(), nl = r >= 0 ? RIDES[r][6][1] * 0.85 : 0;
    player.children.forEach(c => { c.position.y += nl; });
    if (r >= 0) { rideMesh = animal(RIDES[r][5], RIDES[r][6]); player.add(rideMesh); }
    player.userData.rideLift = nl;
  }
  // the Animal Farm in ASER TOWN: a fenced yard with the animals standing in it
  { const g = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 12), mat(0x65a30d)); g.position.set(FARM.x, 0.06, FARM.z); g.receiveShadow = true; scene.add(g);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(i < 2 ? 16 : 0.2, 0.8, i < 2 ? 0.2 : 12), mat(0x92400e)); f.position.set(FARM.x + (i === 2 ? -8 : i === 3 ? 8 : 0), 0.4, FARM.z + (i === 0 ? -6 : i === 1 ? 6 : 0)); scene.add(f); }
    PETS.concat(RIDES.map(r => [r[0], r[1], 0, 0, r[5], r[6]])).forEach((a, i) => { const m = animal(a[4], a[5]); m.position.set(FARM.x - 6 + (i % 5) * 3, 0.12, FARM.z - 2.5 + Math.floor(i / 5) * 5); m.rotation.y = Math.random() * 6; scene.add(m); });
    if (ctx.label) ctx.label(T('ANIMAL FARM', 'مزرعة الحيوانات'), '#bef264', 2, FARM.x, 5, FARM.z); }
  const atFarm = () => Math.abs(pos.x - FARM.x) < 14 && Math.abs(pos.z - FARM.z) < 12;
  function farmPanel() {
    panel(T('ANIMAL FARM', 'مزرعة الحيوانات'), body => {
      const row = (html, lab, fn, dis) => { const r = document.createElement('div'); r.className = 'prow'; r.innerHTML = '<div>' + html + '</div>'; const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.disabled = !!dis; b.onclick = fn; r.appendChild(b); body.appendChild(r); };
      const price = (m, g) => g ? g + ' 💎' : egp(m);
      const pay = (m, g) => { if (g) { if (me.gems < g) { toast(T('YOU NEED ', 'محتاج ') + g + ' 💎'); return false; } me.gems -= g; return true; } if (me.money < m) { toast(T('YOU NEED ', 'محتاج ') + egp(m)); return false; } me.money -= m; return true; };
      const h = document.createElement('p'); h.style.cssText = 'font-weight:900;margin:6px 0'; h.textContent = T('🐾 PETS — they follow you', '🐾 الحيوانات الأليفة — بتمشي وراك'); body.appendChild(h);
      PETS.forEach((p, i) => {
        if (!ownsPet(i)) row('<b>' + T(p[0], p[1]) + '</b><br><small>' + T(p[6], p[7]) + '</small>', price(p[2], p[3]), () => { if (!atFarm()) return toast(T('BUY PETS AT THE ANIMAL FARM', 'اشتري الحيوانات من مزرعة الحيوانات')); if (!pay(p[2], p[3])) return; me.pets |= 1 << i; me.pets = (me.pets & 255) | ((i + 1) << 8); refreshPet(); toast(T('YOUR NEW ', 'الـ') + T(p[0], p[1]) + T(' FOLLOWS YOU!', ' بتاعك بيمشي وراك!') + ' (' + T(p[6], p[7]) + ')'); save(); farmPanel(); });
        else row('<b>' + T(p[0], p[1]) + '</b><br><small>' + T(p[6], p[7]) + '</small>', activePet() === i ? T('PUT AWAY', 'رجّعه') : T('TAKE OUT', 'طلّعه'), () => { me.pets = (me.pets & 255) | ((activePet() === i ? 0 : i + 1) << 8); refreshPet(); save(); farmPanel(); });
      });
      row('🪱 <b>' + T('FEED YOUR PET', 'أكّل الأليف بتاعك') + '</b><br><small>' + T('1 WORM = DOUBLE PET BONUS FOR 10 MIN', 'دودة واحدة = ضعف الميزة 10 دقايق') + ' · 🪱 ' + (me.items[WORM] || 0) + '</small>', T('FEED', 'أكّل'), () => { if (activePet() < 0) return toast(T('YOU HAVE NO PET WITH YOU', 'مفيش أليف معاك')); if ((me.items[WORM] || 0) <= 0) return toast(T('YOU NEED A WORM (HARVEST YOUR PLANTS TO FIND WORMS)', 'محتاج دودة (احصد زرعك هتلاقي دود)')); me.items[WORM]--; me.petFed = now() + 600; toast(T('YOUR PET IS HAPPY! DOUBLE PET BONUS FOR 10 MIN', 'الأليف مبسوط! ضعف الميزة 10 دقايق')); save(); farmPanel(); });
      const h2 = document.createElement('p'); h2.style.cssText = 'font-weight:900;margin:10px 0 6px'; h2.textContent = T('🐎 RIDE ANIMALS — press J to ride', '🐎 حيوانات تركبها — دوس J عشان تركب'); body.appendChild(h2);
      RIDES.forEach((r, i) => {
        if (!ownsRide(i)) row('<b>' + T(r[0], r[1]) + '</b><br><small>' + T('SPEED x', 'سرعة x') + r[4] + '</small>', price(r[2], r[3]), () => { if (!atFarm()) return toast(T('BUY RIDE ANIMALS AT THE ANIMAL FARM', 'اشتري حيوانات الركوب من المزرعة')); if (!pay(r[2], r[3])) return; me.rides |= 1 << i; toast(T('YOU GOT A ', 'جالك ') + T(r[0], r[1]) + T('!  PRESS J TO RIDE IT', '!  دوس J عشان تركبه')); save(); farmPanel(); });
        else row('<b>' + T(r[0], r[1]) + '</b><br><small>' + T('SPEED x', 'سرعة x') + r[4] + '</small>', riding() === i ? T('GET OFF', 'انزل') : T('RIDE', 'اركب'), () => { setRide(riding() === i ? -1 : i); farmPanel(); });
      });
    });
  }
  function setRide(i) { if (i >= 0 && !ownsRide(i)) return; me.rides = (me.rides & 255) | ((i + 1) << 8); refreshRide(); save(); toast(i >= 0 ? T('YOU ARE RIDING A ', 'انت راكب ') + T(RIDES[i][0], RIDES[i][1]) : T('YOU GOT OFF', 'نزلت')); }
  function toggleRide() { if (riding() >= 0) return setRide(-1); let last = -1; for (let i = 0; i < RIDES.length; i++) if (ownsRide(i)) last = i; if (last < 0) return toast(T('BUY A RIDE ANIMAL AT THE ANIMAL FARM', 'اشتري حيوان تركبه من مزرعة الحيوانات')); setRide(last); }

  // ================= RUN BAR (Unity FarmPlayerMove: 20 s of running, comes back by itself) =================
  let stam = MAX_STAM, tired = false;
  const bar = document.createElement('div'); bar.id = 'stamBar';
  bar.innerHTML = '<style>#stamBar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 48px);width:min(42vw,260px);height:16px;background:rgba(0,0,0,.55);border-radius:8px;overflow:hidden;pointer-events:none;display:none;z-index:6}#stamBar i{position:absolute;inset:2px auto 2px 2px;background:#4dd9ff;border-radius:6px}#stamBar span{position:relative;display:block;text-align:center;font:900 11px system-ui;line-height:16px;color:#fff}@media (pointer:coarse){#stamBar{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 186px)}}</style><i></i><span></span>';
  (document.getElementById('hud') || document.body).appendChild(bar);
  function runTick(dt, run, moving, inCar) {
    if (run && moving && !inCar && stam > 0) { stam -= dt; if (stam <= 0) { stam = 0; tired = true; } }
    else stam = Math.min(MAX_STAM, stam + dt * (moving ? 0.8 : 1.6));
    if (tired && stam > 6) tired = false;
    const k = stam / MAX_STAM; bar.style.display = k < 0.999 ? 'block' : 'none';
    bar.firstElementChild.nextElementSibling.style.width = 'calc(' + (k * 100) + '% - 4px)'; bar.firstElementChild.nextElementSibling.style.background = k < 0.3 ? '#ff7350' : '#4dd9ff';
    bar.lastElementChild.textContent = k <= 0.01 ? T('TIRED!  WAIT A BIT', 'تعبت! استنى شوية') : T('RUN', 'جري');
    return !(tired && !inCar);   // false = you can't run now
  }
  // speed multiplier: ride animal (Unity RideMult) × bunny (+10%)
  const speedMult = () => { const r = riding(); return (r >= 0 ? RIDES[r][4] : 1) * (1 + (activePet() === 2 ? 0.1 : 0)); };

  refreshPet(); refreshRide(); dailyDay();
  let petT = 0;
  return {
    startFish, rodShop, dailyPanel, farmPanel, toggleRide, runTick, speedMult, dailyAdd,
    fishing: () => !!F,
    prompt() {
      if (F) return null;
      if (nearLake()) return [T('E · Fish (rod: ', 'E · اصطاد (السنارة: ') + T(RODS[me.rodLv][0], RODS[me.rodLv][1]) + ')', startFish];
      if (atFarm()) return [T('E · Animal Farm (pets + ride animals)', 'E · مزرعة الحيوانات (أليفة + ركوب)'), farmPanel];
      return null;
    },
    keys(hit) { if (hit('KeyJ')) toggleRide(); if (F && hit('Escape')) stopFish(); },
    update(dt) {
      fishTick(dt);
      if (petMesh) { petT += dt; const tx = pos.x - Math.sin(player.rotation.y) * 1.8 + 0.9, tz = pos.z - Math.cos(player.rotation.y) * 1.8; const dx = tx - petMesh.position.x, dz = tz - petMesh.position.z, d = Math.hypot(dx, dz);
        if (d > 40) petMesh.position.set(tx, 0, tz); else if (d > 0.3) { const s = Math.min(d, dt * Math.max(6, d * 3)); petMesh.position.x += dx / d * s; petMesh.position.z += dz / d * s; petMesh.rotation.y = Math.atan2(dx, dz); }
        petMesh.position.y = Math.max(0, pos.y) + Math.abs(Math.sin(petT * 8)) * (d > 0.3 ? 0.12 : 0); }
    }
  };
}
