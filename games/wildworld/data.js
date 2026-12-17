/* WILD WORLD ZOMBIE V01 — data: wanderers, items, recipes, camp pieces, the Greens, places and words (Arabic + English).
   © Aser Asaad — DINOSPEAR. Original game: every name, character and text here is made for this game. */
(function (G) {
  var HEROES = [
    { id: 'salma', ar: 'سلمى', en: 'Salma', roleAr: 'الحارسة', roleEn: 'The ranger', col: ['#2f7d4f', '#d9b36b'], skin: '#c98d5e', hair: '#2a1a10',
      goodAr: ['تبدأ بقوس وسهام', 'خطوتها هادية'], goodEn: ['Starts with a bow and arrows', 'Quiet steps'], badAr: 'ضربتها باليد أضعف', badEn: 'Weaker melee hits',
      mod: { melee: 0.8, noise: 0.6, start: [['bow', 1], ['arrow', 12]] } },
    { id: 'karam', ar: 'كرم', en: 'Karam', roleAr: 'الحداد', roleEn: 'The smith', col: ['#8a3b26', '#3d3d48'], skin: '#a86a43', hair: '#151010',
      goodAr: ['ضربته قوية', 'أدواته بتعيش أكتر'], goodEn: ['Strong hits', 'Tools last longer'], badAr: 'نفسه بيخلص بسرعة', badEn: 'Runs out of stamina fast',
      mod: { melee: 1.35, wear: 0.6, sta: 0.7, start: [['axe', 1]] } },
    { id: 'nouh', ar: 'نوح', en: 'Nouh', roleAr: 'المداوي', roleEn: 'The healer', col: ['#e8e2d0', '#3a6fb0'], skin: '#d6a77a', hair: '#5a3a1f',
      goodAr: ['الضمادة بتعالج أكتر', 'العدوى بتزيد عنده أبطأ'], goodEn: ['Bandages heal more', 'Infection grows slower'], badAr: 'بيشيل وزن أقل', badEn: 'Carries less',
      mod: { heal: 1.7, inf: 0.6, carry: -5, start: [['bandage', 3], ['tonic', 1]] } },
    { id: 'reem', ar: 'ريم', en: 'Reem', roleAr: 'الكشّافة', roleEn: 'The scout', col: ['#6b3fa0', '#f0c040'], skin: '#e0b48c', hair: '#1c120c',
      goodAr: ['أسرع في الجري', 'الصقر بيرجع أسرع'], goodEn: ['Fastest runner', 'The hawk returns sooner'], badAr: 'صحتها أقل', badEn: 'Less health',
      mod: { speed: 1.18, hawk: 0.6, hp: 80, start: [['knife', 1]] } }
  ];

  // kind: food drink med weapon ranged ammo mat bag build
  var ITEMS = {
    stick:   { ar: 'عصاية', en: 'Stick', ic: '🪵', w: 0.3, kind: 'mat' },
    wood:    { ar: 'خشب', en: 'Wood', ic: '🪓', w: 1, kind: 'mat' },
    plank:   { ar: 'لوح خشب', en: 'Plank', ic: '🟫', w: 0.8, kind: 'mat' },
    stone:   { ar: 'حجر', en: 'Stone', ic: '🪨', w: 0.8, kind: 'mat' },
    cloth:   { ar: 'قماش', en: 'Cloth', ic: '🧶', w: 0.2, kind: 'mat' },
    scrap:   { ar: 'خردة حديد', en: 'Scrap metal', ic: '🔩', w: 0.6, kind: 'mat' },
    herb:    { ar: 'عشبة', en: 'Herb', ic: '🌿', w: 0.1, kind: 'mat' },
    hide:    { ar: 'جلد', en: 'Hide', ic: '🟤', w: 0.5, kind: 'mat' },
    fuel:    { ar: 'جركن وقود', en: 'Fuel can', ic: '⛽', w: 2, kind: 'mat' },
    berry:   { ar: 'توت بري', en: 'Wild berries', ic: '🫐', w: 0.1, kind: 'food', food: 8, water: 3 },
    can:     { ar: 'علبة فول', en: 'Can of beans', ic: '🥫', w: 0.5, kind: 'food', food: 30 },
    bread:   { ar: 'عيش ناشف', en: 'Dry bread', ic: '🍞', w: 0.3, kind: 'food', food: 20, water: -4 },
    meat:    { ar: 'لحمة نيّة', en: 'Raw meat', ic: '🥩', w: 0.5, kind: 'food', food: 12, inf: 6 },
    cooked:  { ar: 'لحمة مشوية', en: 'Grilled meat', ic: '🍖', w: 0.4, kind: 'food', food: 38 },
    dates:   { ar: 'بلح', en: 'Dates', ic: '🌴', w: 0.2, kind: 'food', food: 14, water: 2 },
    water:   { ar: 'إزازة مية', en: 'Water bottle', ic: '💧', w: 0.6, kind: 'drink', water: 40 },
    dirty:   { ar: 'مية عكرة', en: 'Murky water', ic: '🥤', w: 0.6, kind: 'drink', water: 30, inf: 8 },
    bandage: { ar: 'ضمادة', en: 'Bandage', ic: '🩹', w: 0.1, kind: 'med', heal: 25 },
    tonic:   { ar: 'شربة أعشاب', en: 'Herbal tonic', ic: '🧪', w: 0.3, kind: 'med', heal: 5, inf: -45 },
    pills:   { ar: 'برشام', en: 'Pills', ic: '💊', w: 0.1, kind: 'med', heal: 15, inf: -15 },
    knife:   { ar: 'سكينة', en: 'Knife', ic: '🔪', w: 0.4, kind: 'weapon', dmg: 16, reach: 1.25, cd: 0.32, noise: 3, dur: 70 },
    club:    { ar: 'نبّوت', en: 'Club', ic: '🏏', w: 1.2, kind: 'weapon', dmg: 22, reach: 1.5, cd: 0.55, noise: 6, dur: 45, push: 1.4 },
    axe:     { ar: 'فاس', en: 'Axe', ic: '🪓', w: 1.6, kind: 'weapon', dmg: 30, reach: 1.45, cd: 0.7, noise: 6, dur: 80, chop: 1 },
    spear:   { ar: 'رمح', en: 'Spear', ic: '🔱', w: 1.1, kind: 'weapon', dmg: 24, reach: 2.2, cd: 0.6, noise: 4, dur: 40 },
    machete: { ar: 'ساطور', en: 'Machete', ic: '🗡️', w: 0.9, kind: 'weapon', dmg: 28, reach: 1.45, cd: 0.45, noise: 4, dur: 90 },
    pipe:    { ar: 'ماسورة', en: 'Iron pipe', ic: '🔧', w: 1.5, kind: 'weapon', dmg: 25, reach: 1.55, cd: 0.6, noise: 7, dur: 120, push: 1.3 },
    bow:     { ar: 'قوس', en: 'Bow', ic: '🏹', w: 0.9, kind: 'ranged', dmg: 40, range: 16, cd: 0.9, noise: 2, dur: 90, ammo: 'arrow' },
    arrow:   { ar: 'سهم', en: 'Arrow', ic: '➶', w: 0.05, kind: 'ammo' },
    torch:   { ar: 'شعلة', en: 'Torch', ic: '🔥', w: 0.5, kind: 'weapon', dmg: 12, reach: 1.3, cd: 0.5, noise: 3, dur: 60, light: 1 },
    pouch:   { ar: 'شنطة وسط', en: 'Hip pouch', ic: '👝', w: 0.3, kind: 'bag', carry: 6 },
    pack:    { ar: 'شنطة ضهر', en: 'Backpack', ic: '🎒', w: 0.8, kind: 'bag', carry: 14 },
    b_wall:  { ar: 'حيطة خشب', en: 'Wood wall', ic: '🧱', w: 2, kind: 'build', piece: 'wall' },
    b_spike: { ar: 'حيطة بشوك', en: 'Spike wall', ic: '🌵', w: 2, kind: 'build', piece: 'spike' },
    b_gate:  { ar: 'بوابة', en: 'Gate', ic: '🚪', w: 2, kind: 'build', piece: 'gate' },
    b_fire:  { ar: 'نار المخيم', en: 'Camp fire', ic: '🔥', w: 2, kind: 'build', piece: 'fire' },
    b_chest: { ar: 'صندوق', en: 'Chest', ic: '📦', w: 2, kind: 'build', piece: 'chest' },
    b_barrel:{ ar: 'برميل مطر', en: 'Rain barrel', ic: '🛢️', w: 2, kind: 'build', piece: 'barrel' }
  };

  // fire: needs to stand near a lit camp fire
  var RECIPES = [
    { out: 'bandage', n: 2, need: { cloth: 2 } },
    { out: 'torch', n: 1, need: { stick: 1, cloth: 1 } },
    { out: 'club', n: 1, need: { wood: 2 } },
    { out: 'spear', n: 1, need: { stick: 3, stone: 1 } },
    { out: 'bow', n: 1, need: { stick: 3, cloth: 2 } },
    { out: 'arrow', n: 5, need: { stick: 2, stone: 1 } },
    { out: 'plank', n: 2, need: { wood: 1 } },
    { out: 'pouch', n: 1, need: { cloth: 3, hide: 1 } },
    { out: 'pack', n: 1, need: { cloth: 4, hide: 3 } },
    { out: 'b_fire', n: 1, need: { wood: 3, stone: 3 } },
    { out: 'b_wall', n: 1, need: { plank: 3 } },
    { out: 'b_spike', n: 1, need: { plank: 2, stick: 4 } },
    { out: 'b_gate', n: 1, need: { plank: 4, scrap: 1 } },
    { out: 'b_chest', n: 1, need: { plank: 4 } },
    { out: 'b_barrel', n: 1, need: { plank: 3, scrap: 2 } },
    { out: 'cooked', n: 1, need: { meat: 1 }, fire: 1 },
    { out: 'water', n: 1, need: { dirty: 1 }, fire: 1 },
    { out: 'tonic', n: 1, need: { herb: 3, water: 1 }, fire: 1 }
  ];

  // camp pieces (2 m grid)
  var PIECES = {
    wall:   { hp: 220, solid: 1 },
    spike:  { hp: 160, solid: 1, hurt: 9 },
    gate:   { hp: 260, solid: 1, gate: 1 },
    fire:   { hp: 9999, solid: 0, light: 8 },
    chest:  { hp: 200, solid: 1, store: 1 },
    barrel: { hp: 150, solid: 1, rain: 1 }
  };

  // the Greens (الخُضر)
  var ZOMB = {
    walker:  { ar: 'الهايم', en: 'Wanderer', hp: 60, sp: 1.05, run: 2.3, dmg: 8, col: ['#6f8f55', '#3f5a33'], h: 1.8 },
    jumper:  { ar: 'النطّاط', en: 'Jumper', hp: 45, sp: 1.5, run: 4.4, dmg: 7, col: ['#9fbf4a', '#56702a'], h: 1.65, night: 1 },
    bloater: { ar: 'المنفوخ', en: 'Bloater', hp: 90, sp: 0.8, run: 1.6, dmg: 10, col: ['#7d9a3a', '#c9d65a'], h: 1.85, gas: 1 },
    whistler:{ ar: 'الصفّار', en: 'Whistler', hp: 50, sp: 1.1, run: 2.6, dmg: 6, col: ['#5f7f6f', '#e2e86a'], h: 1.9, call: 1 },
    brute:   { ar: 'الجبّار', en: 'Brute', hp: 260, sp: 0.9, run: 2.0, dmg: 22, col: ['#4f6b3a', '#2a3a20'], h: 2.4, wall: 3 },
    diver:   { ar: 'الغطّاس', en: 'Diver', hp: 70, sp: 0.9, run: 3.2, dmg: 9, col: ['#3f7a6a', '#1f4a40'], h: 1.7, swamp: 1 }
  };

  var ANIM = {
    deer:   { ar: 'غزال', en: 'Deer', hp: 40, sp: 5.2, flee: 1, drop: [['meat', 2], ['hide', 1]], h: 1.4 },
    rabbit: { ar: 'أرنب', en: 'Rabbit', hp: 12, sp: 4.6, flee: 1, drop: [['meat', 1]], h: 0.5 },
    boar:   { ar: 'خنزير بري', en: 'Boar', hp: 70, sp: 3.6, dmg: 10, drop: [['meat', 2], ['hide', 2]], h: 1.0 }
  };

  // places (الأماكن) and what they hold. tier 1..3
  var PLACES = {
    farm:    { ar: 'مزرعة مهجورة', en: 'Abandoned farm', tier: 1, loot: [['can', 3], ['bread', 3], ['cloth', 4], ['stick', 4], ['water', 2], ['herb', 2], ['club', 1], ['plank', 3]] },
    hut:     { ar: 'كوخ الحارس', en: 'Ranger hut', tier: 2, loot: [['bandage', 3], ['arrow', 6], ['bow', 1], ['knife', 2], ['water', 3], ['can', 2], ['cloth', 3], ['pills', 1], ['pouch', 1]] },
    station: { ar: 'محطة وقود', en: 'Fuel stop', tier: 2, loot: [['scrap', 5], ['pipe', 2], ['fuel', 2], ['can', 3], ['water', 3], ['bread', 2], ['torch', 1]] },
    caravan: { ar: 'مخيم قافلة', en: 'Caravan camp', tier: 2, loot: [['cloth', 5], ['hide', 3], ['dates', 4], ['water', 3], ['machete', 1], ['pack', 1], ['bandage', 2]] },
    tower:   { ar: 'برج المراقبة', en: 'Watch tower', tier: 3, loot: [['arrow', 10], ['machete', 1], ['pills', 2], ['pack', 1], ['tonic', 1], ['scrap', 3], ['can', 2]] }
  };

  var BIOMES = {
    forest: { ar: 'غابة', en: 'Forest', col: '#3c6a35', col2: '#2e5529' },
    desert: { ar: 'صحرا', en: 'Desert', col: '#c9a868', col2: '#b8955a' },
    swamp:  { ar: 'مستنقع', en: 'Swamp', col: '#4a5a3a', col2: '#3a4a35' },
    hills:  { ar: 'تلال', en: 'Rocky hills', col: '#8a8070', col2: '#77705f' },
    grass:  { ar: 'سهل', en: 'Meadow', col: '#6f8f45', col2: '#5f7f3c' }
  };

  var STR = {
    ar: {
      title: 'وايلد وورلد زومبي', sub: 'عالم البرية', tag: 'عيش في البرية مع صقرك، وابني مخيمك، واصمد قدام العاصفة الخضرا',
      play: 'العب', cont: 'كمّل رحلتك', newg: 'رحلة جديدة', daily: 'وادي النهارده', pick: 'اختار رحّالك', start: 'ابدأ',
      settings: 'الإعدادات', lang: 'English', quality: 'الجرافيك', qHi: 'عالي', qMid: 'متوسط', qLo: 'خفيف', sound: 'الصوت', on: 'شغال', off: 'مقفول',
      how: 'إزاي تلعب', back: 'رجوع', best: 'أحسن رقم', days: 'يوم', day: 'اليوم', night: 'الليل', storm: 'عاصفة خضرا',
      stormIn: 'العاصفة الخضرا بعد', stormNow: 'العاصفة الخضرا جاية على مخيمك!', nights: 'ليالي', tonight: 'الليلة',
      bag: 'الشنطة', craft: 'اصنع', build: 'ابني', hawk: 'الصقر', hit: 'اضرب', shove: 'زُق', use: 'استخدم', run: 'اجري',
      weight: 'الوزن', empty: 'فاضية', eat: 'كُل', drink: 'اشرب', heal: 'عالج', equip: 'امسك', drop: 'ارمي', take: 'خد', takeAll: 'خد الكل',
      need: 'محتاج', nearFire: 'جنب النار', make: 'اصنع', place: 'حط', cancel: 'إلغاء', rotate: 'لف',
      searching: 'بتدوّر...', nothing: 'مفيش حاجة هنا', full: 'الشنطة مليانة', got: 'خدت',
      hawkOut: 'الصقر طار يكشف المكان', hawkBack: 'الصقر رجع', hawkWait: 'الصقر لسه راجع',
      dead: 'الخُضر غلبوك', survived: 'صمدت', newBest: 'رقم جديد!', again: 'العب تاني', home: 'الرئيسية',
      paused: 'وقفة', resume: 'كمّل', save: 'اتحفظت', quit: 'اخرج',
      hp: 'الصحة', food: 'الأكل', water: 'المية', sta: 'النفس', inf: 'العدوى',
      bitten: 'اتعضيت! العدوى زادت', hungry: 'أنت جعان', thirsty: 'أنت عطشان', infected: 'العدوى عالية، اشرب شربة أعشاب',
      broke: 'اتكسرت', noAmmo: 'مفيش سهام', chop: 'قطعت خشب', gather: 'جمعت', fireLow: 'النار قربت تطفى، زوّد خشب',
      addWood: 'زوّد خشب للنار', open: 'افتح', drinkRiver: 'اشرب من الميّه', fillRain: 'خد مية المطر',
      story: 'نيزك أخضر وقع على وادي الريح، وضبابه حوّل الناس للخُضر. أنت رحّال عايش في البرية مع صقرك. اصمد أكتر أيام تقدر عليها.',
      howTxt: ['امشي بالعصاية على الشمال أو WASD', 'اضرب بزرار الضرب أو J، وزُق بـ K أو مسافة', 'الخُضر الواقع على الأرض بيتضرب أقوى بكتير', 'دوّر في الأماكن بزرار استخدم أو E', 'الصقر (Q) بيكشف اللوت والخُضر حواليك، وصوته بيشدهم بعيد', 'كل ليلة خامسة العاصفة الخضرا بتهجم على مخيمك: ابني حيطان ونار', 'الصوت بيجيبهم: الجري والضرب بيعلوا دايرة الصوت'],
      calm: 'هادي', heard: 'سمع حاجة', chase: 'شافك'
    },
    en: {
      title: 'Wild World Zombie', sub: 'Survive the wild', tag: 'Live in the wild with your hawk, build a camp and hold it through the Green Storm',
      play: 'Play', cont: 'Continue', newg: 'New journey', daily: 'Daily valley', pick: 'Pick your wanderer', start: 'Start',
      settings: 'Settings', lang: 'عربي', quality: 'Graphics', qHi: 'High', qMid: 'Medium', qLo: 'Light', sound: 'Sound', on: 'On', off: 'Off',
      how: 'How to play', back: 'Back', best: 'Best', days: 'days', day: 'Day', night: 'Night', storm: 'Green Storm',
      stormIn: 'Green Storm in', stormNow: 'The Green Storm is coming for your camp!', nights: 'nights', tonight: 'tonight',
      bag: 'Bag', craft: 'Craft', build: 'Build', hawk: 'Hawk', hit: 'Hit', shove: 'Shove', use: 'Use', run: 'Run',
      weight: 'Weight', empty: 'Empty', eat: 'Eat', drink: 'Drink', heal: 'Use', equip: 'Hold', drop: 'Drop', take: 'Take', takeAll: 'Take all',
      need: 'Needs', nearFire: 'near fire', make: 'Make', place: 'Place', cancel: 'Cancel', rotate: 'Turn',
      searching: 'Searching...', nothing: 'Nothing here', full: 'Bag is full', got: 'Got',
      hawkOut: 'Your hawk flies out to scout', hawkBack: 'Your hawk is back', hawkWait: 'Your hawk is still flying back',
      dead: 'The Greens got you', survived: 'You survived', newBest: 'New best!', again: 'Play again', home: 'Home',
      paused: 'Paused', resume: 'Resume', save: 'Saved', quit: 'Quit',
      hp: 'Health', food: 'Food', water: 'Water', sta: 'Stamina', inf: 'Infection',
      bitten: 'Bitten! Infection went up', hungry: 'You are hungry', thirsty: 'You are thirsty', infected: 'Infection is high: drink a herbal tonic',
      broke: 'broke', noAmmo: 'No arrows', chop: 'Chopped wood', gather: 'Gathered', fireLow: 'The fire is dying: add wood',
      addWood: 'Add wood to the fire', open: 'Open', drinkRiver: 'Drink from the water', fillRain: 'Take rain water',
      story: 'A green meteor fell on the Wind Valley and its mist turned people into the Greens. You are a wanderer living in the wild with your hawk. Survive as many days as you can.',
      howTxt: ['Move with the left stick or WASD', 'Hit with the hit button or J, shove with K or Space', 'A Green on the ground takes far more damage', 'Search places with the use button or E', 'The hawk (Q) shows loot and Greens near you, and its cry pulls them away', 'Every fifth night the Green Storm attacks your camp: build walls and a fire', 'Noise brings them: running and fighting make your noise ring bigger'],
      calm: 'Calm', heard: 'Heard you', chase: 'Sees you'
    }
  };

  G.WWZ_DATA = { HEROES: HEROES, ITEMS: ITEMS, RECIPES: RECIPES, PIECES: PIECES, ZOMB: ZOMB, ANIM: ANIM, PLACES: PLACES, BIOMES: BIOMES, STR: STR,
    hero: function (id) { return HEROES.filter(function (h) { return h.id === id; })[0] || HEROES[0]; } };
})(window);
