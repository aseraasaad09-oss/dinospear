// EARTH fruits V01: 70 fruits, 5 of them for the admin only. Every fruit has 5 abilities, a passive and its own domains.
//   id | Arabic | English | tier | colour | second colour | status it leaves | passive | five abilities  kind:name
// kinds are the ways an ability can work (see powers.js). Strength and reload come from the tier and from the place 1…5.
// passive: s speed · j jump · g weight · fly · ar armour (less is better) · rg heals each second · st stronger hits · wd swims · nf no fall damage · hg no hunger · x more money
export const TIERS = [
  { id: 'common', ar: 'كومن', en: 'Common', c: '#b8c2cc', price: 500, k: 1 },
  { id: 'uncommon', ar: 'أنكومن', en: 'Uncommon', c: '#4ade80', price: 1500, k: 1.2 },
  { id: 'rare', ar: 'رير', en: 'Rare', c: '#38bdf8', price: 4000, k: 1.45 },
  { id: 'epic', ar: 'إيبك', en: 'Epic', c: '#c084fc', price: 9000, k: 1.75 },
  { id: 'legendary', ar: 'ليجند', en: 'Legendary', c: '#fbbf24', price: 22000, k: 2.15 },
  { id: 'mythic', ar: 'ميثيك', en: 'Mythic', c: '#fb7185', price: 50000, k: 2.7 },
  { id: 'admin', ar: 'أدمن', en: 'Admin', c: '#ffffff', price: 0, k: 3.6 }
];
const RAW = `
pjump|مانجة النطة|Leap Mango|0|#ffb02e|#fff1a8|push|j2.2,nf1|leap:نطة الصاروخ;nova:دبّة الرجل;dash:خطوة هوا;quake:شرخ النطة;meteor:نزلة من السما
pcamel|بلحة الجمل|Camel Date|0|#c98b4a|#f2d29b|blind|hg1,s1.2|ball:بصقة الجمل;dash:جري القافلة;aura:غبار الصحرا;buff:صبر الجمل;quake:خبطة الخف
pchef|طماطم الطباخ|Chef Tomato|0|#ff5a3c|#ffd08a|burn|hg1,rg1|fan:طماطم طايرة;cone:بخار الحلة;heal:أكلة بيتي;mine:صلصة سخنة;rain:مطر توابل
psmall|كرزة النملة|Ant Cherry|0|#d63a4a|#ffb3a8|slow|s1.4,j1.2|blink:خطوة نملة;clone:جيش النمل;slash:قرصة;mine:بيت النمل;twist:دوامة النمل
prain|كمتراية المطر|Rain Pear|0|#5aa9e6|#d8f0ff|slow|hg1,wd2|fan:نقط مية;aura:سحابة فوقك;heal:مطر خير;rain:سيل;twist:دوامة مطر
pice|توتة التلج|Ice Berry|0|#7fe3ff|#ffffff|freeze|ar0.9,wd1.5|wall:مسامير تلج;ball:كورة تلج;nova:تجميد;orbit:بلورات دايرة;rain:برد نازل
pdig|بنجرة الحفار|Digger Beet|0|#a0693d|#e0b98a|push|x1.5|quake:احفر;hook:شدة الجاروف;wall:كوم تراب;mine:حفرة;meteor:صخرة من تحت
ppaper|ورقة العنب|Paper Leaf|0|#e9f5d0|#ffffff|cut|g0.4,nf1|fan:سكاكين ورق;blink:طيّة;orbit:ورق داير;wall:حيطة ورق;twist:إعصار ورق
pturtle|أفوكادو السلحفاة|Turtle Avocado|0|#6b8e3d|#d7e8a0|push|ar0.35,s0.85,wd2.5|guard:ادخل الصدفة;dash:لفة الصدفة;nova:خبطة الدرع;heal:راحة;quake:مشية تقيلة
pfrog|كيوي الضفدع|Frog Kiwi|0|#7ac943|#e2ffb0|slow|j2,wd3,nf1|hook:لسان الضفدع;leap:نطة البركة;nova:نقيق;fan:فقاقيع;rain:مطر ضفادع
pspeed|فراولة البرق|Bolt Strawberry|0|#ff3e6c|#ffe14d|stun|s2.2|dash:خطفة برق;slash:خبطة سريعة;clone:أثر السرعة;twist:لفة الجري;chain:شرارة
pwood|خوخة الشجر|Tree Peach|0|#6fae3a|#c98b4a|stun|rg1|wall:سور شجر;fan:شوك;hook:فرع ماسك;heal:ندى;quake:جذور
pglass|خوخة الإزاز|Glass Peach|1|#bfefff|#ffffff|cut|s1.15|mine:سيب شظايا;fan:إزاز طاير;guard:لوح إزاز;orbit:مرايات;nova:تكسير
prubber|موزة المطاط|Rubber Banana|1|#ffd93b|#ff9d5c|push|j1.8,nf1,ar0.8|fan:كور مطاط;hook:إيد طويلة;leap:نطاطة;guard:جسم مطاط;meteor:بونية من بعيد
pwolf|تينة الديب|Wolf Fig|1|#7c8596|#dfe6f2|cut|s1.7,st1.1|slash:تلات خربشات;dash:هجمة الديب;nova:عواء;pet:ديب صاحبك;aura:ريحة الدم
psnake|خيارة التعبان|Snake Cucumber|1|#4caf50|#d9f27a|poison|s1.25|fan:نابين سم;dash:زحفة;hook:لفة التعبان;mine:بيض تعابين;cone:نفخة سم
psleep|لوزة النوم|Sleep Almond|1|#9a86d8|#e9e0ff|sleep|rg1.5|nova:نيّم اللي حواليك;ball:مخدة;heal:غفوة;aura:حلم;hole:نوم عميق
psand|تينة الرمل|Sand Fig|1|#e2b765|#fff0c0|blind|s1.3|aura:عاصفة رمل;wall:كثبان;ball:كورة رمل;hole:رمل متحرك;twist:خماسين
pcat|كرزة القطة|Cat Cherry|1|#ff8fab|#ffffff|cut|nf1,j1.5,s1.3|blink:خطوة القطة;slash:خربشة;leap:نطة السور;clone:سبع أرواح;orbit:مخالب دايرة
pbubble|جوافة الفقاقيع|Bubble Guava|1|#8fe3ff|#ffd6f5|lift|g0.4,wd2,nf1|fan:فقاعة;guard:فقاعة حواليك;nova:فرقعة;hole:فقاعة كبيرة;rain:رغوة
pdance|فراولة الرقص|Dance Strawberry|1|#ff5fc4|#ffe36e|stun|s1.3,j1.2|aura:ارقصوا كلكم;dash:خطوة الرقصة;orbit:أضواء الحفلة;clone:فرقة;nova:آخر الأغنية
pwind|عنبة الريح|Wind Grape|1|#a8f0d8|#ffffff|lift|s1.4,g0.7|twist:إعصار;slash:ريح قاطعة;dash:هبّة;guard:ستارة هوا;nova:ضغط الهوا
pmagn|رمانة المغناطيس|Magnet Pomegranate|1|#e5484d|#9fb4ff|stun|x1.6|hook:شدّة المغناطيس;nova:تنافر;orbit:خردة دايرة;hole:قطب;rain:حديد نازل
pmetal|برتقانة الحديد|Iron Orange|1|#9aa7b5|#ffb066|slow|ar0.6,st1.2|fan:دبابيس حديد;guard:جسم حديد;ball:كورة حديد;wall:سور حديد;meteor:سندان
pbee|عنبة النحل|Bee Grape|1|#ffc531|#4a3510|poison|s1.2,x1.3|fan:سرب نحل;aura:خلية;mine:عسل;pet:ملكة النحل;chain:لسعة ورا لسعة
prock|جوزة الصخر|Stone Coconut|1|#9b8b78|#e2d8c5|push|ar0.5,nf1|ball:صخرة طايرة;wall:حيطة صخر;quake:زلزلة;guard:جلد صخر;meteor:جبل صغير
pfire|رمانة النار|Fire Pomegranate|2|#ff6a1f|#ffd84d|burn|st1.2|ball:كورة نار;cone:نفخة نار;dash:خطوة نار;twist:إعصار نار;meteor:شمس صغيرة
pheal|ليمونة العافية|Health Lemon|2|#c6f24e|#ffffff|slow|rg4|heal:دايرة العافية;guard:درع الحياة;beam:نور شافي;aura:جنينة;buff:قوة الشفا
pvenom|تفاحة السم|Venom Apple|2|#9be22d|#6b2bd6|poison|hg1,ar0.9|ball:سحابة سم;cone:رذاذ;mine:بركة سم;fan:إبر;hole:مستنقع
pweb|زبيبة العنكبوت|Web Raisin|2|#e8e8f0|#8b5cf6|slow|j1.5,nf1|hook:خيط العنكبوت;leap:مرجيحة;wall:شبكة;mine:فخ الخيوط;pet:عنكبوتة
pocean|جوزة البحر|Sea Coconut|2|#1fa2d6|#c9f3ff|push|wd5,rg1|cone:موجة;twist:دوامة بحر;ball:كورة مية;heal:مد;quake:تسونامي صغير
pbig|بطيخة العملاق|Giant Melon|2|#4caf50|#ff5a6e|push|ar0.7,st1.3|nova:دبّة العملاق;buff:اكبر;meteor:قعدة العملاق;ball:بذرة ضخمة;quake:مشية العملاق
pfear|باذنجانة الرعب|Fear Aubergine|2|#5b2a86|#ff3b5c|fear|s1.2|nova:صرخة;clone:خيالات;blink:ورا ضهرك;aura:كابوس;hole:عيون في الضلمة
pmusic|كمتراية المزيكا|Music Pear|2|#ff7ad9|#7af0ff|push|s1.25,rg1|nova:تلات نغمات;fan:نوت موسيقية;beam:صوت عالي;buff:إيقاع;chain:صدى
psnow|عنبة العاصفة|Blizzard Grape|2|#d6efff|#7fb8ff|freeze|ar0.7|aura:عاصفة تلج;fan:رقائق;wall:جدار جليد;twist:إعصار تلج;rain:انهيار
pbull|رمانة التور|Bull Pomegranate|2|#8c3b2a|#ffb199|push|ar0.65,st1.2|dash:نطحة التور;quake:خبطة الحافر;buff:هيجان;nova:زفير;hook:قرون
pmirror|كريزة المراية|Mirror Cherry|2|#cfe3f5|#ffffff|stun|ar0.6|guard:درع المراية;clone:انعكاسك;beam:شعاع مرتد;blink:جوه المراية;orbit:مرايات دايرة
pclone|يوسفي النسخ|Copy Mandarin|2|#ff9a2e|#fff0d0|blind|s1.15|clone:اعمل نسخ;blink:بدّل مكانك;slash:ضربة مزدوجة;pet:نسخة بتحارب;nova:كل النسخ
pmoon|شمامة القمر|Moon Melon|2|#dfe3ff|#8aa0ff|lift|g0.35,j1.5,nf1|leap:نزول القمر;ball:نص قمر;aura:ضي القمر;hole:جزر;meteor:قمر واقع
pbird|توتة النسر|Eagle Berry|3|#b8803a|#fff2cf|stun|fly1,nf1|leap:انقضاض النسر;fan:ريش;twist:جناحات;slash:مخلب;dash:طيران منخفض
pshark|برقوقة القرش|Shark Plum|3|#4a7fa5|#e6f6ff|cut|wd6,st1.2|dash:عضة القرش;quake:زعنفة;ball:مدفع مية;pet:قرش صغير;hole:دوامة الأسنان
plion|مانجة الأسد|Lion Mango|3|#e09b2d|#fff0b0|fear|st1.4,ar0.75|cone:زئير;slash:مخالب;dash:هجوم الملك;pet:لبوة;buff:هيبة
pthun|ليمونة الرعد|Thunder Lemon|3|#ffe600|#8ad8ff|stun|s1.35|chain:سلسلة صواعق;beam:خط برق;blink:ومضة;rain:مطر صواعق;nova:قلب العاصفة
pshad|برقوقة الضل|Shadow Plum|3|#3a2a5e|#a78bfa|blind|s1.25|blink:خنجر الضل;hook:إيد الضل;clone:أطياف;hole:بركة ضل;slash:ألف طعنة
plight|مشمشة النور|Light Apricot|3|#fff3a0|#ffffff|blind|rg2|beam:شعاع النور;blink:سرعة النور;fan:سهام نور;nova:فلاش;rain:عمدان نور
pgrav|كيوي الجاذبية|Gravity Kiwi|3|#7a5cff|#d9ccff|lift|g0.4,j1.3,nf1|nova:اقلب الجاذبية;hole:نقطة شد;ball:كورة ثقل;guard:مدار;meteor:نيزك مسحوب
psaw|أناناسة المنشار|Saw Pineapple|3|#c0c7d1|#ffcf3b|cut|st1.2|orbit:مناشير دايرة;ball:منشار طاير;slash:قص;mine:تروس;twist:فرامة
pquake|كاكاو الزلزال|Quake Cacao|3|#7a4a2a|#ffb36b|push|ar0.6,nf1|quake:شق الأرض;nova:هزة;wall:صخور طالعة;hole:حفرة بتبلع;meteor:كسر القشرة
pbomb|قنبلة الرمان|Bomb Pomegranate|3|#e11d48|#ffd166|push|ar0.6|mine:قنابل صغيرة;ball:قنبلة;dash:انفجار ورا ضهرك;rain:قصف;nova:انفجر
pghost|جوافة الشبح|Ghost Guava|3|#c9f7e8|#7fd1b9|fear|ar0.4,g0.5|blink:عدّي من الحيطة;aura:برد الأشباح;ball:روح;clone:أشباح;hole:باب التانية
plaser|بطيخة الليزر|Laser Melon|3|#ff2e63|#9dfcff|burn|st1.15|beam:ليزر طويل;fan:نقط ليزر;orbit:عدسات;chain:انعكاسات;rain:قمر صناعي
ppupp|باذنجانة العرايس|Puppet Aubergine|3|#b5179e|#ffd6f7|stun|ar0.8|hook:ارفعه بالخيط;pet:عروسة;fan:إبر وخيوط;slash:خيوط قاطعة;clone:مسرح
pluck|توتة الحظ|Lucky Berry|3|#22c55e|#ffe14d|stun|x2,s1.2|fan:زهر النرد;heal:يوم حظك;chain:ضربة حظ;buff:كارت رابح;rain:مطر عملات
peye|عنبة العين|Eye Grape|3|#5eead4|#1e3a8a|blind|s1.1,st1.15|beam:نظرة;mine:عيون صاحية;blink:شفتك;orbit:حراس العين;hole:العين الكبيرة
pgold|مشمشة الدهب|Gold Apricot|4|#ffcc33|#fff6c9|stun|x2.5,ar0.7|fan:سبايك دهب;wall:خزنة;guard:درع دهب;rain:مطر دهب;meteor:هرم الدهب
psun|برتقانة الشمس|Sun Orange|4|#ff9500|#fff2a1|burn|rg3,st1.2|aura:توهج;beam:شعاع الضهر;ball:بقعة شمس;heal:دفا;meteor:شمس كاملة
plava|مشمشة البركان|Volcano Apricot|4|#ff3d00|#ffb300|burn|ar0.55|rain:بركان;mine:بركة حمم;quake:نهر نار;guard:قشرة حمم;meteor:فوهة
pstar|كارامبولا النجوم|Star Carambola|4|#ffe98a|#9ab8ff|stun|j1.3,g0.7|rain:مطر نجوم;fan:نجوم حادة;blink:قفزة بين النجوم;orbit:مجموعة نجوم;hole:سديم
pvamp|برقوقة الخفاش|Bat Plum|4|#a4133c|#ff8fa3|drain|fly1,nf1,s1.2|aura:مصّ الدم;clone:سرب خفافيش;slash:أنياب;blink:ضباب أحمر;hole:قمر الدم
prob|فستقة الروبوت|Robot Pistachio|4|#7dd3fc|#f1f5f9|slow|ar0.6,st1.25|pet:طيارة بتحرسك;beam:مدفع بلازما;fan:صواريخ;guard:درع طاقة;rain:ضربة من الجو
pdiam|ليتشي الماس|Diamond Lychee|4|#b9f2ff|#ffffff|cut|ar0.35|fan:شظايا الماس;wall:بلورات;guard:جلد ماس;orbit:فصوص;meteor:ماسة عملاقة
pmete|جوزة النيزك|Meteor Coconut|5|#ff7043|#5b2a86|push|ar0.55,g0.7,st1.2|meteor:نيزك;ball:شهاب;leap:نزول من المدار;rain:زخة شهب;quake:فوهة الاصطدام
prainb|مشمشة قوس قزح|Rainbow Apricot|5|#ff5fa2|#5ff0ff|stun|s1.35,j1.35,rg1|beam:سبع ألوان;orbit:دايرة ألوان;chain:مفاجأة;guard:قوس;rain:كل الألوان
pfly|عنب السحاب|Cloud Grape|5|#e8f1ff|#8ec5ff|lift|fly1,g0.4,nf1|cone:نفخة سحاب;twist:عين العاصفة;leap:فوق السحاب;guard:غيمة;rain:رعد وبرد
pphoenix|رمانة العنقاء|Phoenix Pomegranate|5|#ff5400|#ffd000|burn|fly1,rg4,nf1|cone:نار زرقا;heal:رماد وحياة;dash:جناح نار;orbit:ريش مولع;meteor:قيامة العنقاء
tarajil|تراجل|Tarajil|6|#f8fafc|#ff1f3d|cut|ar0.4,s1.4,st1.5,rg3,nf1|slash:تقطيع;fan:تفكيك;guard:تكيّف;dash:خطوة القاطع;rain:تقطيع الدنيا
pdragon|تنينة|Dragon Fruit|6|#e11d74|#ffd84d|burn|fly1,ar0.5,st1.4,nf1|cone:نفس التنين;twist:لفة التنين;slash:مخلب التنين;leap:نزول التنين;meteor:لؤلؤة التنين
ptime|بلحة الزمن|Time Date|6|#8b7bff|#ffe9a8|freeze|s1.5,rg3|nova:وقّف الزمن;blink:ثانية لقدام;heal:رجّع الوقت;clone:نفسك من بكرة;hole:ساعة الرمل
phole|توتة الثقب الأسود|Black Hole Berry|6|#2b1055|#ff9d5c|lift|ar0.4,g0.5,nf1|hole:ثقب أسود;beam:شعاع المجرة;guard:أفق الحدث;orbit:قرص نار;meteor:انهيار نجم
plife|جوافة العمر التاني|Second Life Guava|6|#34d399|#fff7d6|drain|rg8,ar0.5,life1|heal:قوم يا صاحبي;beam:خط الحياة;aura:جنة;pet:حارس الروح;buff:عمر جديد`;
export const KIND_EN = { ball: 'Orb', fan: 'Volley', rain: 'Rain', beam: 'Beam', nova: 'Nova', cone: 'Breath', dash: 'Dash', leap: 'Leap', blink: 'Blink', wall: 'Wall', mine: 'Traps', aura: 'Aura', guard: 'Guard', heal: 'Healing', hole: 'Vortex', chain: 'Chain', twist: 'Cyclone', pet: 'Ally', clone: 'Doubles', quake: 'Rift', orbit: 'Orbit', hook: 'Grab', meteor: 'Fall', buff: 'Surge', slash: 'Slash' };
export const KIND_ICON = { ball: '🔮', fan: '🗡️', rain: '🌧️', beam: '🔦', nova: '💥', cone: '🌬️', dash: '💨', leap: '🦘', blink: '✨', wall: '🧱', mine: '🪤', aura: '🌀', guard: '🛡️', heal: '💚', hole: '🕳️', chain: '⛓️', twist: '🌪️', pet: '🐾', clone: '👥', quake: '🌋', orbit: '🪐', hook: '🪝', meteor: '☄️', buff: '💪', slash: '⚔️' };
// what one ability does at strength 1: p damage · d reach · r size · cd reload in seconds
export const KIND = {
  ball: { p: 26, d: 55, r: 3, cd: 3.5 }, fan: { p: 9, d: 45, r: 1, cd: 4, n: 5 }, rain: { p: 15, d: 40, r: 9, cd: 14, n: 12 }, beam: { p: 34, d: 60, r: 1.6, cd: 8 }, nova: { p: 26, r: 11, cd: 9 }, cone: { p: 28, d: 15, r: 6, cd: 7 },
  dash: { p: 22, d: 18, r: 2.6, cd: 5 }, leap: { p: 30, d: 24, r: 7, cd: 8 }, blink: { p: 18, d: 18, r: 4, cd: 6 }, wall: { p: 14, d: 10, r: 6, cd: 10 }, mine: { p: 30, r: 4, cd: 9, n: 3 }, aura: { p: 6, r: 8, cd: 14, t: 6 },
  guard: { p: 0, r: 2, cd: 13, t: 4.5 }, heal: { p: 34, r: 9, cd: 15 }, hole: { p: 9, d: 28, r: 11, cd: 16, t: 4 }, chain: { p: 20, d: 28, r: 12, cd: 8, n: 5 }, twist: { p: 8, d: 34, r: 5, cd: 11, t: 5 }, pet: { p: 10, r: 24, cd: 20, t: 14 },
  clone: { p: 6, r: 14, cd: 17, t: 9, n: 3 }, quake: { p: 28, d: 30, r: 3.4, cd: 9 }, orbit: { p: 9, r: 4.2, cd: 13, t: 7, n: 5 }, hook: { p: 20, d: 32, r: 2, cd: 7 }, meteor: { p: 62, d: 45, r: 9, cd: 18 }, buff: { p: 0, r: 2, cd: 20, t: 9 }, slash: { p: 20, d: 7, r: 5, cd: 3 }
};
const SLOT = [[1, .9], [1.12, 1], [1.25, 1.1], [1.4, 1.2], [1.7, 1.35]];   // the later the place, the stronger and the slower
const CLASH = { ar: ["عاصفة", "سجن", "عرش"], en: ["Storm", "Prison", "Throne"] };
export const FRUITS = {}, LIST = [];
for (const line of RAW.trim().split('\n')) {
  const [id, ar, en, tier, c, c2, st, pas, abs] = line.split('|'), t = TIERS[+tier], fx = {}; pas.split(',').forEach(x => { const m = /^([a-z]+)([\d.]+)$/.exec(x); fx[m[1]] = +m[2]; });
  const short = en.split(' ')[0] === 'Black' ? 'Black Hole' : en.replace(/ \S+$/, ''), nick = ar.split(' ').slice(1).join(' ') || ar;
  const f = FRUITS[id] = { id, ar, en, tier: +tier, t, c, c2, st, fx, admin: +tier === 6, price: t.price, short, nick, ab: [], dom: [] };
  abs.split(';').forEach((x, i) => { const [k, n] = x.split(':'), b = KIND[k], s = SLOT[i]; f.ab.push({ key: id + i, fruit: id, i, k, ar: n, en: `${short} ${KIND_EN[k]}`, icon: KIND_ICON[k], ...b, p: b.p * s[0] * t.k, cd: Math.round(b.cd * s[1] * (1 - tier * .035) * 10) / 10 }); });
  const n = f.admin ? 3 : f.tier >= 4 ? 2 : 1, first = (LIST.length * 7) % 3;   // 1 domain, strong fruits 2, admin fruits 3
  for (let i = 0; i < n; i++) { const kind = (first + i) % 3; f.dom.push({ key: id + 'd' + i, fruit: id, i, kind, ar: `${CLASH.ar[kind]} ${nick}`, en: `${short} ${CLASH.en[kind]}`, r: 20 + f.tier * 2, t: 9 + f.tier * .5, p: 7 * t.k, cd: 75 }); }
  LIST.push(f);
}
export const ability = key => { const f = FRUITS[key.slice(0, -1)]; return f && f.ab[+key.slice(-1)]; };
// what V2 asks for
export const QUEST = [{ k: 'use', n: 60, ar: 'استخدم قدراتها', en: 'Use its abilities' }, { k: 'ko', n: 12, ar: 'اغلب خصوم بيها', en: 'Beat fighters with it' }, { k: 'boss', n: 1, ar: 'اغلب زعيم بيها', en: 'Beat a boss with it' }];
