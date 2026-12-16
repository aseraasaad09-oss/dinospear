// ASER WORLD web — V09 the ranch, crafting, the kitchen and the resource guide (16/12)
// • MY RANCH in ASER TOWN: buy chickens, ducks, cows, goats, sheep, pigs, beehives and monkeys (models made in Blender:
//   tools/blender/farm_models.py). Feed them wheat (grow it in your garden) or animal feed, then collect eggs, milk, wool,
//   honey, feathers, truffles … 3 or more of the same animal = a herd (+30% produce). Two fed animals of the same kind can
//   have a baby. The barn gets bigger with bricks and wood.
// • WORKSHOP → CRAFT ITEMS: glass, bricks, bronze, silver bars, fertiliser, animal feed, blast charges, watering can,
//   sprinkler, fishing lure, leather bag and jewellery — every resource from the rocks and the ranch is used for something.
// • KITCHEN (in the ranch): cheese, omelette, cake, honey milk, wool clothes … sell for a lot more than the raw resource.
// • BACKPACK → ALL RESOURCES: where every resource comes from and what it is for.
import { THREE, mat, T, beep, model } from './engine.js';
import { ITEMS, SEEDS, egp } from './aw_eco.js?v=V65';

// id of every resource in ITEMS (aw_eco.js)
const R = { copper: 0, iron: 1, gold: 2, diamond: 3, crystal: 4, obsidian: 5, bone: 6, zheart: 7, dgem: 8, boot: 17, stone: 18, coal: 19, wood: 20, worm: 21, pearl: 23,
  sand: 24, clay: 25, salt: 26, silver: 27, tin: 28, quartz: 29, ruby: 30, sapphire: 31, emerald: 32, amethyst: 33, sulfur: 34, ice: 35,
  wheat: 36, egg: 37, milk: 38, wool: 39, honey: 40, feather: 41, leather: 42, manure: 43, truffle: 44 };
// farm animals: key, en, ar, price, model, seconds per produce, produce [[item, n, chance]], eats, colour (fallback), scale
export const ANIMALS = [
  ['chicken', 'CHICKEN', 'فرخة', 500, 'chicken', 60, [[R.egg, 1, 1], [R.feather, 1, 0.3], [R.manure, 1, 0.2]], 'wheat', 0xf5f5f0, 1],
  ['duck', 'DUCK', 'بطة', 900, 'duck', 90, [[R.feather, 2, 1], [R.egg, 1, 0.5], [R.manure, 1, 0.2]], 'wheat', 0xf5f5f0, 1],
  ['goat', 'GOAT', 'معزة', 4000, 'goat', 120, [[R.milk, 1, 1], [R.leather, 1, 0.12], [R.manure, 1, 0.4]], 'wheat', 0xc8ad8c, 1],
  ['sheep', 'SHEEP', 'خروف', 5000, 'sheep', 180, [[R.wool, 2, 1], [R.manure, 1, 0.4]], 'wheat', 0xf8f6ee, 1],
  ['cow', 'COW', 'بقرة', 6000, 'cow', 150, [[R.milk, 2, 1], [R.leather, 1, 0.15], [R.manure, 2, 0.6]], 'wheat', 0xf2f0ea, 1],
  ['pig', 'PIG', 'خنزير', 8000, 'pig', 240, [[R.truffle, 1, 0.6], [R.manure, 2, 1]], 'any', 0xf7aeb2, 1],
  ['bees', 'BEEHIVE', 'خلية نحل', 12000, 'beehive', 240, [[R.honey, 2, 1], [R.wheat, 0, 0]], 'none', 0xf5c542, 1],
  ['monkey', 'MONKEY', 'قرد', 25000, 'monkey', 300, [[-1, 2, 1]], 'fruit', 0x6b4426, 1]   // -1 = picks fruits from the trees for you
];
const AI = k => ANIMALS.findIndex(a => a[0] === k);
const FOOD = { wheat: ['🌾 1 WHEAT or 1 ANIMAL FEED', '🌾 قمحة أو علف'], any: ['WHEAT, FEED or 1 FRUIT', 'قمح أو علف أو فاكهة'], fruit: ['1 FRUIT', 'فاكهة'], none: ['nothing — the bees find flowers (faster with plants in your garden)', 'ولا حاجة — النحل بيدوّر على الورد (أسرع لو جنينتك فيها زرع)'] };
const BARN_COST = [null, [20000, [['brick', 20], ['wood', 40]]], [80000, [['brick', 60], ['glass', 10], ['wood', 80]]], [300000, [['brick', 150], ['bronze', 20], ['glass', 30]]]];
const CAP = [6, 10, 16, 24];

// crafted goods: key, en, ar, recipe [[resource or good key, n]], money, makes n, sell price (0 = not for sale), what it does
const G = (k, en, ar, rec, cost, n, sell, en2, ar2, kind) => ({ k, en, ar, rec, cost, n, sell, en2, ar2, kind });
export const CRAFT = [
  G('glass', 'GLASS', 'زجاج', [['sand', 3], ['coal', 1]], 50, 2, 60, 'For the sprinkler, bee box, barn and jewellery', 'للرشاش والخلية والحظيرة والمجوهرات'),
  G('glass', 'GLASS (from quartz)', 'زجاج (من الكوارتز)', [['quartz', 1], ['coal', 1]], 50, 3, 60, 'Quartz makes more glass', 'الكوارتز بيعمل زجاج أكتر'),
  G('brick', 'BRICKS', 'طوب', [['clay', 3], ['coal', 1]], 50, 4, 30, 'To make the barn bigger', 'عشان تكبّر الحظيرة'),
  G('bronze', 'BRONZE BAR', 'سبيكة برونز', [['copper', 3], ['tin', 1], ['coal', 1]], 200, 1, 400, 'For the sprinkler, watering can and big barn', 'للرشاش والرشّاشة والحظيرة الكبيرة'),
  G('silverbar', 'SILVER BAR', 'سبيكة فضة', [['silver', 3], ['coal', 2]], 500, 1, 900, 'For rings, crowns and the fishing lure', 'للخواتم والتيجان وطُعم الصيد'),
  G('feed', 'ANIMAL FEED ×5', 'علف ×5', [['wheat', 3], ['salt', 1]], 0, 5, 0, '1 feed = the animal works 2 times', 'العلف الواحد = الحيوان بيشتغل مرتين'),
  G('fert', 'FERTILISER ×3', 'سماد ×3', [['manure', 3], ['bone', 1]], 0, 3, 0, 'Use on a growing plant: half of the waiting time is gone', 'حطه على زرعة: نص وقت الاستنا بيروح'),
  G('blast', 'BLAST CHARGE', 'شحنة تفجير', [['sulfur', 2], ['coal', 2], ['clay', 1]], 300, 1, 0, 'From the backpack: breaks every rock near you at once', 'من الشنطة: بيكسر كل الصخر اللي جنبك مرة واحدة'),
  G('lure', 'FISHING LURE', 'طُعم صيد', [['feather', 2], ['silverbar', 1]], 0, 1, 0, 'Turns into 5 worms (fish bait) in your backpack', 'بيتحول لـ 5 دودات (طُعم) في الشنطة'),
  G('can', 'WATERING CAN', 'رشّاشة مية', [['tin', 4], ['iron', 2]], 2000, 1, 0, 'E next to a plant: it grows 25% faster and can come out WET (×2)', 'E جنب الزرعة: بتكبر أسرع 25% وممكن تطلع WET (×2)', 'tool'),
  G('sprinkler', 'SPRINKLER', 'رشاش أوتوماتيك', [['bronze', 3], ['glass', 4], ['iron', 4]], 25000, 1, 0, 'Waters your whole garden by itself, all the time', 'بيسقي الجنينة كلها لوحده على طول', 'tool'),
  G('beebox', 'BEE BOX', 'صندوق نحل', [['wood', 12], ['glass', 2]], 1000, 1, 0, 'Needed before you can buy a beehive', 'لازم يكون معاك عشان تشتري خلية نحل', 'tool'),
  G('bag', 'LEATHER BAG', 'شنطة جلد', [['leather', 4], ['wool', 3]], 5000, 1, 0, 'Your backpack holds 160 fruits instead of 100', 'الشنطة بتشيل 160 فاكهة بدل 100', 'tool'),
  G('ring', 'GEM RING', 'خاتم جواهر', [['silverbar', 1], ['ruby', 1], ['sapphire', 1]], 0, 1, 22000, 'Sell it — worth much more than the gems', 'بيعه — بيجيب أكتر من الجواهر لوحدها'),
  G('crown', 'EMERALD CROWN', 'تاج زمرد', [['gold', 4], ['emerald', 2], ['amethyst', 2], ['silverbar', 2]], 0, 1, 40000, 'Sell it — the most expensive thing you can make', 'بيعه — أغلى حاجة تقدر تعملها'),
  G('lamp', 'CRYSTAL LAMP', 'لمبة كريستال', [['glass', 2], ['ice', 2], ['quartz', 1]], 0, 1, 3500, 'Sell it', 'بيعها')
];
export const KITCHEN = [
  G('omelette', 'OMELETTE', 'أومليت', [['egg', 2], ['salt', 1]], 0, 1, 160, 'Eat: +40 HP · or sell', 'كُله: +40 دم · أو بيعه', 'food'),
  G('cheese', 'CHEESE', 'جبنة', [['milk', 3], ['salt', 1]], 0, 1, 420, 'Eat: +60 HP · or sell', 'كُلها: +60 دم · أو بيعها', 'food'),
  G('honeymilk', 'HONEY MILK', 'لبن بالعسل', [['milk', 1], ['honey', 1]], 0, 1, 520, 'Drink: +80 HP · or sell', 'اشربه: +80 دم · أو بيعه', 'food'),
  G('bread', 'BREAD', 'عيش', [['wheat', 4], ['salt', 1]], 0, 1, 70, 'Eat: +30 HP · or sell', 'كُله: +30 دم · أو بيعه', 'food'),
  G('cake', 'CAKE', 'كيكة', [['egg', 2], ['milk', 1], ['wheat', 3], ['honey', 1]], 0, 1, 1400, 'Eat: full HP · or sell', 'كُلها: الدم كله بيرجع · أو بيعها', 'food'),
  G('truffpasta', 'TRUFFLE PASTA', 'مكرونة بالكمأة', [['wheat', 3], ['egg', 1], ['truffle', 1]], 0, 1, 4800, 'Eat: full HP · or sell (chef special)', 'كُلها: الدم كله · أو بيعها', 'food'),
  G('clothes', 'WOOL SWEATER', 'بلوفر صوف', [['wool', 4], ['feather', 1]], 0, 1, 900, 'Sell it', 'بيعه'),
  G('pillow', 'FEATHER PILLOW', 'مخدة ريش', [['feather', 6], ['wool', 1]], 0, 1, 520, 'Sell it', 'بيعها')
];
const HEAL = { omelette: 40, cheese: 60, honeymilk: 80, bread: 30, cake: 1e9, truffpasta: 1e9 };
const GOOD_NAME = k => { const g = CRAFT.find(x => x.k === k) || KITCHEN.find(x => x.k === k); return g ? T(g.en.replace(/ ×\d+| \(.*\)/, ''), g.ar.replace(/ ×\d+| \(.*\)/, '')) : k; };
// where each resource comes from + what it is for (the ALL RESOURCES tab)
const WHERE = {
  stone: ['Any rock (every island)', 'أي صخرة (كل الجزر)'], coal: ['Coal rocks: ASER TOWN, caves, volcano', 'صخر الفحم: ASER TOWN والكهوف والبركان'], wood: ['Hold the sword (1) + E at any tree', 'امسك السيف (1) + E عند أي شجرة'],
  copper: ['ASER TOWN + THE FORGE CAVES', 'ASER TOWN + كهوف الورشة'], iron: ['ASER CITY, ZOMBIE ISLAND, caves', 'ASER CITY وجزيرة الزومبي والكهوف'], gold: ['VOLCANO + caves (pickaxe 3)', 'البركان والكهوف (بيكاكس 3)'],
  diamond: ['THE FORGE CAVES (pickaxe 4)', 'كهوف الورشة (بيكاكس 4)'], crystal: ['THE FORGE CAVES (pickaxe 5)', 'كهوف الورشة (بيكاكس 5)'], obsidian: ['VOLCANO ISLAND (pickaxe 7)', 'جزيرة البركان (بيكاكس 7)'],
  bone: ['Fossil rocks in the DEAD FOREST · monsters', 'صخر الحفريات في الغابة الميتة · الوحوش'], sand: ['BIG LAKE beach rocks', 'صخر شط البحيرة الكبيرة'], clay: ['ASER TOWN + BIG LAKE', 'ASER TOWN + البحيرة الكبيرة'],
  salt: ['BIG LAKE (pickaxe 1)', 'البحيرة الكبيرة (بيكاكس 1)'], silver: ['FROZEN ISLAND + caves (pickaxe 2)', 'جزيرة الجليد والكهوف (بيكاكس 2)'], tin: ['ASER CITY + caves (pickaxe 1)', 'ASER CITY والكهوف (بيكاكس 1)'],
  quartz: ['FROZEN ISLAND + ARCADE ISLAND', 'جزيرة الجليد وجزيرة الألعاب'], ruby: ['VOLCANO ISLAND (pickaxe 5)', 'جزيرة البركان (بيكاكس 5)'], sapphire: ['FROZEN ISLAND (pickaxe 5)', 'جزيرة الجليد (بيكاكس 5)'],
  emerald: ['ZOMBIE ISLAND (pickaxe 5)', 'جزيرة الزومبي (بيكاكس 5)'], amethyst: ['DEAD FOREST (pickaxe 4)', 'الغابة الميتة (بيكاكس 4)'], sulfur: ['VOLCANO ISLAND (pickaxe 3)', 'جزيرة البركان (بيكاكس 3)'],
  ice: ['FROZEN ISLAND (pickaxe 3)', 'جزيرة الجليد (بيكاكس 3)'], wheat: ['Plant WHEAT seeds (seed shop, 15 EGP)', 'ازرع بذور القمح (محل البذور، 15)'], egg: ['Chickens + ducks (ranch)', 'الفراخ والبط (المزرعة)'],
  milk: ['Cows + goats (ranch)', 'البقر والمعيز (المزرعة)'], wool: ['Sheep (ranch)', 'الخرفان (المزرعة)'], honey: ['Beehives (ranch)', 'خلايا النحل (المزرعة)'], feather: ['Ducks + chickens (ranch)', 'البط والفراخ (المزرعة)'],
  leather: ['Cows + goats sometimes (ranch)', 'البقر والمعيز ساعات (المزرعة)'], manure: ['Every big animal (ranch)', 'كل الحيوانات الكبيرة (المزرعة)'], truffle: ['Pigs dig them up (ranch)', 'الخنازير بتطلعها (المزرعة)'],
  worm: ['Harvesting plants · fishing lure', 'لما تحصد الزرع · طُعم الصيد'], zheart: ['Zombies', 'الزومبي'], dgem: ['Dungeons', 'الدانجن'], pearl: ['Zombie island monsters', 'وحوش جزيرة الزومبي']
};

export function setupFarm(ctx) {
  const { scene, me, pos, toast, save, gainXp, panel, label, ranch, maxHp, eco, mine, goTo } = ctx;
  me.ranch = me.ranch || []; me.goods = me.goods || {}; me.tools = me.tools || {}; me.barnLv = me.barnLv || 0;
  while (me.items.length < ITEMS.length) me.items.push(0);
  const have = k => (k in R ? me.items[R[k]] || 0 : me.goods[k] || 0);
  const take = (k, n) => { if (k in R) me.items[R[k]] -= n; else me.goods[k] -= n; };
  const nameK = k => (k in R ? T(ITEMS[R[k]].n, ITEMS[R[k]].ar) : GOOD_NAME(k));
  const recTxt = rec => rec.filter(e => e[1] > 0).map(([k, n]) => '<span style="color:' + (have(k) >= n ? '#9cff9c' : '#ff7070') + '">' + have(k) + '/' + n + ' ' + nameK(k) + '</span>').join(' ');
  const canMake = g => g.rec.every(([k, n]) => have(k) >= n) && me.money >= g.cost && !(g.kind === 'tool' && me.tools[g.k]);
  const now = () => Date.now();
  const busyPanel = () => !document.getElementById('panel').hidden;

  // ================= the ranch yard (Blender barn, fence, trough, hay) =================
  const RC = { x: (ranch.x0 + ranch.x1) / 2, z: (ranch.z0 + ranch.z1) / 2 }, RW = ranch.x1 - ranch.x0, RD = ranch.z1 - ranch.z0;
  { const g = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.12, RD), mat(0x7cb342)); g.position.set(RC.x, 0.06, RC.z); g.receiveShadow = true; scene.add(g);
    const post = new THREE.CylinderGeometry(0.12, 0.12, 1.3, 6), rail = mat(0x8d6e63);
    const fence = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(L / 2.5); for (let i = 0; i <= n; i++) { const p = new THREE.Mesh(post, rail); p.position.set(x1 + (x2 - x1) * i / n, 0.65, z1 + (z2 - z1) * i / n); p.castShadow = true; scene.add(p); }
      for (const y of [0.5, 1.05]) { const r = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2 - x1) + 0.12, 0.1, Math.abs(z2 - z1) + 0.12), rail); r.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); scene.add(r); } };
    const gate = RC.x;   // opening in the front fence (z1 side, facing the town centre)
    fence(ranch.x0, ranch.z0, ranch.x1, ranch.z0); fence(ranch.x0, ranch.z0, ranch.x0, ranch.z1); fence(ranch.x1, ranch.z0, ranch.x1, ranch.z1);
    fence(ranch.x0, ranch.z1, gate - 2.5, ranch.z1); fence(gate + 2.5, ranch.z1, ranch.x1, ranch.z1);
    const barn = model('barn'); if (barn) { barn.position.set(RC.x, 0, ranch.z0 + 3); barn.rotation.y = 0; scene.add(barn); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(6, 3.4, 5), mat(0xb71c1c)); b.position.set(RC.x, 1.7, ranch.z0 + 3); scene.add(b); }
    for (const [x, z, r] of [[ranch.x0 + 2.5, RC.z, Math.PI / 2], [ranch.x1 - 2.5, RC.z, Math.PI / 2]]) { const t = model('trough'); if (t) { t.position.set(x, 0, z); t.rotation.y = r; scene.add(t); } }
    for (const [x, z] of [[ranch.x0 + 1.6, ranch.z0 + 1.6], [ranch.x1 - 1.6, ranch.z0 + 1.6], [ranch.x1 - 3.2, ranch.z0 + 1.6]]) { const h = model('haybale'); if (h) { h.position.set(x, 0, z); h.rotation.y = 0.3; scene.add(h); } }
    if (label) { label(T('🐄 MY RANCH', '🐄 مزرعتي'), '#bef264', 2.2, RC.x, 7.5, ranch.z0 + 3); label(T('KITCHEN · BARN · ANIMALS', 'المطبخ · الحظيرة · الحيوانات'), '#fef9c3', 1.2, RC.x, 6.2, ranch.z0 + 3); }
  }
  const BARN_DOOR = { x: RC.x, z: ranch.z0 + 6 };

  // ================= animals walking around in the yard =================
  const live = new Map();   // ranch entry → { g, legs[], head, tx, tz, t, wait }
  const mk = a => {
    const def = ANIMALS[AI(a.k)]; let g = model(def[4]);
    if (!g) { g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 1), mat(def[8])); b.position.y = 0.6; g.add(b); }
    const w = new THREE.Group(); w.add(g); const legs = ['LegFL', 'LegFR', 'LegBL', 'LegBR'].map(n => g.getObjectByName(n)).filter(Boolean);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoji('✨'), depthWrite: false, transparent: true })); tag.scale.set(0.75, 0.75, 1); tag.position.y = def[0] === 'cow' ? 2.6 : def[0] === 'bees' ? 2 : 1.8; tag.visible = false; w.add(tag);
    w.position.set(RC.x + (Math.random() - 0.5) * (RW - 6), 0, RC.z + 2 + (Math.random() - 0.5) * (RD - 10)); w.rotation.y = Math.random() * 6;
    scene.add(w); const L = { g: w, body: g, legs, head: g.getObjectByName('Head'), tag, tagK: '', tx: w.position.x, tz: w.position.z, t: Math.random() * 6, wait: Math.random() * 3 };
    live.set(a, L); return L;
  };
  const EMO = {};
  function emoji(e) { if (EMO[e]) return EMO[e]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = 'rgba(15,23,42,.8)'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.font = '76px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70); return (EMO[e] = new THREE.CanvasTexture(c)); }
  const ICON = { [R.egg]: '🥚', [R.milk]: '🥛', [R.wool]: '🧶', [R.honey]: '🍯', [R.feather]: '🪶', [R.truffle]: '🍄', [-1]: '🍌' };
  me.ranch.forEach(mk);
  const def = a => ANIMALS[AI(a.k)];
  const baby = a => a.born && now() - a.born < 300000;   // babies grow for 5 minutes before they work
  const herd = k => me.ranch.filter(a => a.k === k && !baby(a)).length >= 3;
  const ready = a => !baby(a) && a.fedN > 0 && now() >= a.next;
  const hungry = a => !baby(a) && def(a)[7] !== 'none' && !(a.fedN > 0);
  function statusOf(a) {
    if (baby(a)) return T('BABY · grows in ', 'صغير · بيكبر بعد ') + Math.ceil((300000 - (now() - a.born)) / 60000) + T(' min', ' دقيقة');
    if (hungry(a)) return T('HUNGRY — feed it', 'جعان — أكّله');
    if (ready(a)) return T('READY! collect', 'جاهز! لِم');
    return T('working · ', 'بيشتغل · ') + Math.ceil((a.next - now()) / 1000) + 's';
  }
  function feed(a, quiet) {
    const d = def(a); if (d[7] === 'none') { if (!quiet) toast(T('Bees feed themselves', 'النحل بياكل لوحده')); return false; }
    if (a.fedN > 0) { if (!quiet) toast(T('Already fed', 'واكل خلاص')); return false; }
    let ok = false, n = 1;
    if (d[7] !== 'fruit' && (me.goods.feed || 0) > 0) { me.goods.feed--; ok = true; n = 2; }
    else if (d[7] !== 'fruit' && (me.items[R.wheat] || 0) > 0) { me.items[R.wheat]--; ok = true; }
    else if ((d[7] === 'fruit' || d[7] === 'any') && me.fruits.length) { me.fruits.splice(me.fruits.length - 1, 1); ok = true; }
    if (!ok) { if (!quiet) toast(d[7] === 'fruit' ? T('YOU NEED A FRUIT (harvest your garden)', 'محتاج فاكهة (احصد جنينتك)') : T('YOU NEED WHEAT — plant wheat seeds (15 EGP) or craft animal feed', 'محتاج قمح — ازرع بذور قمح (15) أو اعمل علف')); return false; }
    a.fedN = n; a.next = now() + d[5] * 1000; if (!quiet) { beep(520, 0.08, 'sine', 0.05); toast('🌾 ' + T(d[1], d[2]) + T(' is eating', ' بياكل')); } save(); return true;
  }
  function collect(a, quiet) {
    if (!ready(a)) return null; const d = def(a), boost = herd(a.k) ? 1.3 : 1; let got = [];
    for (const [it, n, ch] of d[6]) {
      if (!n || Math.random() > ch) continue; let k = n * boost; k = Math.floor(k) + (Math.random() < k % 1 ? 1 : 0);
      if (it === -1) { for (let i = 0; i < k; i++) { const s = [10, 11, 13, 8, 2][Math.floor(Math.random() * 5)]; me.fruits.push({ s, w: +(0.8 + Math.random() * 0.5).toFixed(2), m: 0 }); } got.push(k + ' ' + T('fruits', 'فاكهة')); }
      else { me.items[it] = (me.items[it] || 0) + k; got.push('+' + k + ' ' + T(ITEMS[it].n, ITEMS[it].ar)); }
    }
    a.fedN--; a.next = now() + d[5] * 1000 * (a.k === 'bees' && me.plants.length >= 6 ? 0.6 : 1);
    if (d[7] === 'none') a.fedN = 1;
    gainXp(4); if (!quiet) { beep(880, 0.1, 'triangle', 0.05); toast(got.join(' · ') || T('Nothing this time', 'مفيش حاجة المرة دي')); } save(); return got;
  }
  const nearAnimal = () => { let best = null, bd = 2.4; for (const [a, L] of live) { const d = Math.hypot(pos.x - L.g.position.x, pos.z - L.g.position.z); if (d < bd) { bd = d; best = a; } } return best; };
  const inRanch = () => pos.x > ranch.x0 && pos.x < ranch.x1 && pos.z > ranch.z0 && pos.z < ranch.z1 + 3;

  // ================= ranch panel: animals · buy · barn · kitchen =================
  let tab = 0;
  function ranchPanel() {
    panel(T('MY RANCH', 'مزرعتي'), body => {
      const tabs = document.createElement('div'); tabs.className = 'tabs';
      [['MY ANIMALS', 'حيواناتي'], ['BUY ANIMALS', 'اشتري حيوانات'], ['BARN', 'الحظيرة'], ['KITCHEN', 'المطبخ']].forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(t[0], t[1]); b.className = i === tab ? 'on' : ''; b.onclick = () => { tab = i; ranchPanel(); }; tabs.appendChild(b); });
      body.appendChild(tabs);
      const row = (html, lab, fn, dis) => { const r = document.createElement('div'); r.className = 'prow'; r.innerHTML = '<div>' + html + '</div>'; if (lab) { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; b.disabled = !!dis; b.onclick = fn; r.appendChild(b); } body.appendChild(r); return r; };
      row('💰 ' + egp(me.money) + ' · 🌾 ' + (me.items[R.wheat] || 0) + ' · ' + T('FEED ', 'علف ') + (me.goods.feed || 0) + ' · 🐾 ' + me.ranch.length + ' / ' + CAP[me.barnLv]);
      if (tab === 0) {
        if (!me.ranch.length) row(T('No animals yet. Open BUY ANIMALS. Start with chickens — they are cheap and lay eggs every minute.', 'لسه مفيش حيوانات. افتح «اشتري حيوانات». ابدأ بالفراخ — رخيصة وبتبيض كل دقيقة.'));
        else {
          row('<b>' + T('Feed all + collect all', 'أكّل الكل + لِم الكل') + '</b>', T('DO IT', 'يلا'), () => { let c = 0, f = 0; me.ranch.forEach(a => { if (collect(a, true)) c++; }); me.ranch.forEach(a => { if (hungry(a) && feed(a, true)) f++; }); toast(T('Collected ', 'لمّيت ') + c + T(' · fed ', ' · أكّلت ') + f); beep(880, 0.1, 'triangle', 0.05); ranchPanel(); });
          const kinds = [...new Set(me.ranch.map(a => a.k))];
          for (const k of kinds) {
            const d = ANIMALS[AI(k)], list = me.ranch.filter(a => a.k === k);
            row('<b>' + T(d[1], d[2]) + ' ×' + list.length + '</b>' + (herd(k) ? ' <b style="color:#86efac">' + T('HERD +30%', 'قطيع +30%') + '</b>' : ' <small>' + T('(3 = herd bonus)', '(3 = بونص القطيع)') + '</small>') + '<br><small>' + T('Eats: ', 'بياكل: ') + T(FOOD[d[7]][0], FOOD[d[7]][1]) + '</small>');
            list.forEach(a => { const r = ready(a), h = hungry(a); row('&nbsp;&nbsp;' + (ICON[d[6][0][0]] || '🐾') + ' <small>' + statusOf(a) + '</small>', r ? T('COLLECT', 'لِم') : h ? T('FEED', 'أكّل') : null, () => { if (r) collect(a); else feed(a); ranchPanel(); }); });
            const fed = list.filter(a => !baby(a) && a.fedN > 0);
            if (list.length >= 2 && d[0] !== 'bees') row('💞 ' + T('Baby ', 'ولادة ') + T(d[1], d[2]) + '<br><small>' + T('2 fed animals of the same kind · 2 wheat · once every 10 min · needs space in the barn', 'حيوانين واكلين من نفس النوع · 2 قمح · مرة كل 10 دقايق · ومحتاج مكان في الحظيرة') + '</small>', T('BREED', 'ولّد'), () => {
              if (me.ranch.length >= CAP[me.barnLv]) return toast(T('THE BARN IS FULL — make it bigger (BARN tab)', 'الحظيرة اتملت — كبّرها (تبويب الحظيرة)'));
              if (now() < (me.breedT || 0)) return toast(T('Wait ', 'استنى ') + Math.ceil((me.breedT - now()) / 60000) + T(' min', ' دقيقة'));
              if ((me.items[R.wheat] || 0) < 2) return toast(T('YOU NEED 2 WHEAT', 'محتاج 2 قمح'));
              if (fed.length < 2) return toast(T('FEED 2 OF THEM FIRST', 'أكّل اتنين منهم الأول'));
              me.items[R.wheat] -= 2; me.breedT = now() + 600000; const a = { k, born: now(), fedN: 0, next: 0 }; me.ranch.push(a); mk(a).g.scale.setScalar(0.5); toast('💞 ' + T('A BABY ', 'اتولد ') + T(d[1], d[2]) + T(' WAS BORN!', ' صغير!')); beep(990, 0.2, 'triangle', 0.06); gainXp(20); save(); ranchPanel();
            });
          }
        }
      } else if (tab === 1) {
        ANIMALS.forEach((d, i) => {
          const needBox = d[0] === 'bees' && !me.tools.beebox;
          row('<b>' + T(d[1], d[2]) + '</b> · ' + egp(d[3]) + '<br><small>' + T('Gives ', 'بيدّي ') + d[6].filter(p => p[1]).map(p => (p[0] === -1 ? T('fruits from the trees', 'فاكهة من الشجر') : T(ITEMS[p[0]].n, ITEMS[p[0]].ar)) + (p[2] < 1 ? ' (' + Math.round(p[2] * 100) + '%)' : '')).join(', ') + T(' every ', ' كل ') + Math.round(d[5] / 60 * 10) / 10 + T(' min', ' دقيقة') + ' · ' + T('eats ', 'بياكل ') + T(FOOD[d[7]][0], FOOD[d[7]][1]) + (needBox ? '<br><b style="color:#fca5a5">' + T('Make a BEE BOX at the WORKSHOP first', 'اعمل صندوق نحل في الورشة الأول') + '</b>' : '') + '</small>',
            T('BUY', 'اشتري'), () => {
              if (needBox) return toast(T('Make a BEE BOX at the WORKSHOP first', 'اعمل صندوق نحل في الورشة الأول'));
              if (me.ranch.length >= CAP[me.barnLv]) return toast(T('THE BARN IS FULL — make it bigger (BARN tab)', 'الحظيرة اتملت — كبّرها (تبويب الحظيرة)'));
              if (me.money < d[3]) return toast(T('YOU NEED ', 'محتاج ') + egp(d[3]));
              me.money -= d[3]; const a = { k: d[0], born: 0, fedN: d[7] === 'none' ? 1 : 0, next: now() + d[5] * 1000 }; me.ranch.push(a); mk(a);
              toast(T('A new ', 'جالك ') + T(d[1], d[2]) + T(' is in your ranch! Feed it to start.', ' في مزرعتك! أكّله عشان يبدأ يشتغل.')); beep(880, 0.15, 'triangle', 0.06); save(); ranchPanel();
            }, me.money < d[3] || needBox);
        });
      } else if (tab === 2) {
        row('<b>' + T('BARN LEVEL ', 'مستوى الحظيرة ') + (me.barnLv + 1) + '</b> · ' + T('room for ', 'مكان لـ ') + CAP[me.barnLv] + T(' animals', ' حيوان'));
        const nx = BARN_COST[me.barnLv + 1];
        if (nx) { const rec = nx[1]; const ok = me.money >= nx[0] && rec.every(([k, n]) => have(k) >= n);
          row(T('Make it bigger → ', 'كبّرها ← ') + CAP[me.barnLv + 1] + T(' animals', ' حيوان') + '<br><small>' + egp(nx[0]) + ' · ' + recTxt(rec) + '</small>', T('BUILD', 'ابني'), () => { if (!ok) return; me.money -= nx[0]; rec.forEach(([k, n]) => take(k, n)); me.barnLv++; toast(T('YOUR BARN IS BIGGER!', 'الحظيرة كبرت!')); beep(990, 0.2, 'triangle', 0.06); save(); ranchPanel(); }, !ok); }
        else row(T('Your barn is at the top level 🏆', 'الحظيرة في أعلى مستوى 🏆'));
        if (me.ranch.length) { row('<b>' + T('Sell an animal', 'بيع حيوان') + '</b> <small>' + T('(you get half of its price)', '(بتاخد نص تمنه)') + '</small>');
          me.ranch.forEach((a, i) => { const d = def(a); row(T(d[1], d[2]) + (baby(a) ? T(' (baby)', ' (صغير)') : ''), T('SELL ', 'بيع ') + egp(d[3] / 2), () => { me.money += Math.floor(d[3] / 2); const L = live.get(a); if (L) { scene.remove(L.g); live.delete(a); } me.ranch.splice(i, 1); save(); ranchPanel(); }); }); }
      } else {
        row(T('Cook with what your animals give you. Food is worth much more than the raw things, and you can eat it to heal.', 'اطبخ باللي الحيوانات بتديهولك. الأكل بيتباع بأكتر بكتير من الخامات، وتقدر تاكله عشان دمك يرجع.'));
        KITCHEN.forEach(g => row('🍳 <b>' + T(g.en, g.ar) + '</b> · ' + T('sells ', 'بيتباع ') + egp(g.sell) + ' · ' + T('you have ', 'معاك ') + (me.goods[g.k] || 0) + '<br><small>' + recTxt(g.rec) + '<br>' + T(g.en2, g.ar2) + '</small>', T('COOK', 'اطبخ'), () => make(g, ranchPanel), !canMake(g)));
      }
    });
  }
  function make(g, again) {
    if (!canMake(g)) return toast(T('Not enough materials', 'الخامات مش كفاية'));
    me.money -= g.cost; g.rec.forEach(([k, n]) => take(k, n));
    if (g.kind === 'tool') me.tools[g.k] = 1; else if (g.k === 'lure') me.items[R.worm] = (me.items[R.worm] || 0) + 5; else me.goods[g.k] = (me.goods[g.k] || 0) + g.n;
    toast(T('YOU MADE ', 'عملت ') + T(g.en, g.ar) + '!'); beep(990, 0.15, 'triangle', 0.06); gainXp(6); save(); if (eco.drawBar) eco.drawBar(); again();
  }

  // ================= hooks into aw_eco.js (workshop, sell shop, backpack, garden) =================
  eco.link({
    sprinkler: () => !!me.tools.sprinkler,
    craftRows(body, row, again) {
      body.appendChild(row('<b>' + T('MATERIALS + TOOLS', 'خامات وأدوات') + '</b><br><small>' + T('Every resource from the rocks and the ranch is used here', 'كل مورد من الصخر والمزرعة بيستخدم هنا') + '</small>'));
      CRAFT.forEach(g => body.appendChild(row((g.kind === 'tool' ? '🛠️ ' : '⚙️ ') + '<b>' + T(g.en, g.ar) + '</b>' + (g.cost ? ' · ' + egp(g.cost) : '') + (g.kind === 'tool' ? (me.tools[g.k] ? ' <b style="color:#86efac">' + T('OWNED', 'معاك') + '</b>' : '') : ' · ' + T('you have ', 'معاك ') + (me.goods[g.k] || 0)) + '<br><small>' + recTxt(g.rec) + '<br>' + T(g.en2, g.ar2) + '</small>', g.kind === 'tool' && me.tools[g.k] ? T('OWNED', 'معاك') : T('MAKE', 'اعمل'), () => make(g, again), !canMake(g))));
    },
    sellRows(body, row, again) {
      for (const g of CRAFT.concat(KITCHEN)) { if (!g.sell || !(me.goods[g.k] > 0) || (g.k === 'glass' && g !== CRAFT[0])) continue;
        body.appendChild(row('🎁 ' + T(g.en, g.ar).replace(/ ×\d+| \(.*\)/, '') + ' ×' + me.goods[g.k] + ' <small>' + egp(g.sell) + T(' each', ' للواحدة') + '</small>', T('SELL ALL', 'بيع الكل'), () => { const v = g.sell * me.goods[g.k]; me.money += v; me.goods[g.k] = 0; window.AW_SOLD && AW_SOLD(v); beep(880, 0.12, 'triangle', 0.06); toast(T('Sold for ', 'بعت بـ ') + egp(v)); save(); again(); })); }
    },
    bagUse(body, row, again) {
      const list = [];
      for (const g of KITCHEN) if (me.goods[g.k] > 0 && HEAL[g.k]) list.push(row('🍽️ ' + T(g.en, g.ar) + ' ×' + me.goods[g.k], T('EAT', 'كُل'), () => { me.goods[g.k]--; const mh = maxHp(); me.hp = Math.min(mh, me.hp + HEAL[g.k]); toast(T('Yum! HP ', 'بالهنا! الدم ') + Math.round(me.hp) + ' / ' + mh); beep(660, 0.1, 'sine', 0.05); save(); again(); }));
      if (me.goods.blast > 0) list.push(row('💥 ' + T('BLAST CHARGE ×', 'شحنة تفجير ×') + me.goods.blast + '<br><small>' + T('Stand next to rocks, then press', 'اقف جنب الصخر وبعدين دوس') + '</small>', T('BLAST', 'فجّر'), () => { if (mine.blast()) { me.goods.blast--; save(); } again(); }));
      if (me.goods.fert > 0) list.push(row('🧪 ' + T('FERTILISER ×', 'سماد ×') + me.goods.fert + ' <small>' + T('(E next to a growing plant)', '(E جنب زرعة لسه بتكبر)') + '</small>'));
      if (me.goods.feed > 0) list.push(row('🌾 ' + T('ANIMAL FEED ×', 'علف ×') + me.goods.feed + ' <small>' + T('(the ranch uses it by itself)', '(المزرعة بتستخدمه لوحدها)') + '</small>'));
      const tl = Object.keys(me.tools).filter(k => me.tools[k]).map(k => GOOD_NAME(k)); if (tl.length) list.push(row('🛠️ ' + tl.join(' · ')));
      list.forEach(r => body.appendChild(r));
    },
    guide(body, row) {
      const p = document.createElement('p'); p.style.cssText = 'opacity:.85;font-size:13px;margin:4px 0 8px'; p.textContent = T('All the resources in the game, how many you have, where they come from, and what they are used for.', 'كل الموارد اللي في اللعبة، معاك منها كام، بتجيبها منين، وبتستخدمها في إيه.'); body.appendChild(p);
      const uses = k => { const u = CRAFT.concat(KITCHEN).filter(g => g.rec.some(e => e[0] === k && e[1] > 0)).map(g => GOOD_NAME(g.k)); if (k === 'wheat') u.unshift(T('animal food', 'أكل الحيوانات')); if (k === 'worm') u.unshift(T('fish bait', 'طُعم السمك')); if (['copper', 'iron', 'gold', 'diamond', 'crystal', 'obsidian', 'zheart', 'dgem', 'stone', 'coal', 'wood', 'bone'].includes(k)) u.unshift(T('swords + pickaxes', 'السيوف والبيكاكس')); return [...new Set(u)].join(', ') || T('sell it', 'بيعه'); };
      let n = 0;
      for (const k in WHERE) { const it = ITEMS[R[k]]; n++; body.appendChild(row('<b style="color:#' + new THREE.Color(it.c).getHexString() + '">' + n + '. ' + T(it.n, it.ar) + '</b> ×' + (me.items[R[k]] || 0) + ' <small>· ' + egp(it.sell) + '</small><br><small>📍 ' + T(WHERE[k][0], WHERE[k][1]) + '<br>🛠️ ' + uses(k) + '</small>')); }
    },
    plantAction(p, done) {
      if ((me.goods.fert || 0) > 0) return [T('E: FERTILISE (', 'E: سمّد (') + me.goods.fert + ')', () => { me.goods.fert--; p.t -= Math.max(0, (SEEDS[p.s].grow * 1000 - (now() - p.t)) * 0.5); beep(600, 0.1, 'sine', 0.05); toast('🧪 ' + T('Growing faster!', 'بتكبر أسرع!')); done(); }];
      if (me.tools.can && !p.wet && !me.tools.sprinkler) return [T('E: WATER', 'E: اسقي'), () => { p.wet = 1; beep(400, 0.15, 'sine', 0.04); toast('💧 ' + T('Watered: grows 25% faster', 'اتسقت: بتكبر أسرع 25%')); done(); }];
      return null;
    }
  });

  // ================= per frame =================
  let tagT = 0;
  return {
    ranchPanel, inRanch,
    prompt() {
      if (!inRanch()) return null;
      if (Math.hypot(pos.x - BARN_DOOR.x, pos.z - BARN_DOOR.z) < 4) return [T('E: RANCH · KITCHEN · BUY ANIMALS', 'E: المزرعة · المطبخ · اشتري حيوانات'), ranchPanel];
      const a = nearAnimal(); if (a) { const d = def(a); if (ready(a)) return [T('E: COLLECT FROM ', 'E: لِم من ') + T(d[1], d[2]), () => collect(a)]; if (hungry(a)) return [T('E: FEED ', 'E: أكّل ') + T(d[1], d[2]), () => feed(a)]; return [T(d[1], d[2]) + ' · ' + statusOf(a), null]; }
      return [T('Walk to the barn door (E) for the ranch menu', 'روح لباب الحظيرة (E) عشان قائمة المزرعة'), null];
    },
    update(dt) {
      const show = (tagT += dt) > 0.5; if (show) tagT = 0;
      for (const [a, L] of live) {
        const g = L.g; L.t += dt;
        if (baby(a)) g.scale.setScalar(0.5 + 0.5 * (now() - a.born) / 300000); else if (g.scale.x !== 1) g.scale.setScalar(1);
        let moving = false;
        if (a.k !== 'bees') {
          if (L.wait > 0) L.wait -= dt;
          else { const dx = L.tx - g.position.x, dz = L.tz - g.position.z, d = Math.hypot(dx, dz);
            if (d < 0.2) { L.wait = 1.5 + Math.random() * 4; L.tx = ranch.x0 + 2 + Math.random() * (RW - 4); L.tz = ranch.z0 + 7 + Math.random() * (RD - 9); }
            else { const sp = (a.k === 'chicken' || a.k === 'duck' ? 1.4 : 0.9) * dt; g.position.x += dx / d * Math.min(sp, d); g.position.z += dz / d * Math.min(sp, d); const want = Math.atan2(dx, dz); let dr = want - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.rotation.y += dr * Math.min(1, dt * 5); moving = true; } }
        }
        const sw = moving ? Math.sin(L.t * 9) * 0.5 : 0;
        L.legs.forEach((l, i) => { l.rotation.x += ((i === 0 || i === 3 ? sw : -sw) - l.rotation.x) * Math.min(1, dt * 12); });
        if (L.head) L.head.rotation.x = moving ? Math.sin(L.t * 9) * 0.06 : Math.sin(L.t * 1.3) * 0.12 - (L.wait > 2.5 ? 0.35 : 0);   // grazes when it stops
        L.body.position.y = moving ? Math.abs(Math.sin(L.t * 9)) * 0.04 : 0;
        if (show) { const k = ready(a) ? (ICON[def(a)[6][0][0]] || '✨') : hungry(a) ? '🌾' : ''; if (k !== L.tagK) { L.tagK = k; L.tag.visible = !!k; if (k) L.tag.material.map = emoji(k); L.tag.material.needsUpdate = true; } }
        if (L.tag.visible) L.tag.position.y = (a.k === 'cow' ? 2.6 : a.k === 'bees' ? 2 : 1.8) + Math.sin(L.t * 3) * 0.1;
      }
    }
  };
}
