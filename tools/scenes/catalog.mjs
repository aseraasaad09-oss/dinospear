// SCENES CATALOGUE — the source list for studio/scenes.html (models, places, actions, moods...).
// Run:  node tools/scenes/catalog.mjs   → writes studio/scenes_catalog.json
// Then: python tools/scenes/words.py    → writes studio/scenes_words.bin (only needed when words here or in egyptian.tsv change)
// Each line: id | file | height in metres | Arabic | English | meanings (separated by ;). The meanings are not commands:
// they are turned into meaning vectors, and what the player writes is matched to the NEAREST meaning.
import fs from 'fs';
import path from 'path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const S = 'assets/models/scenes/', G = 'games/models/', K = 'assets/models/kit/', Z = 'games/sombie/models/', W = 'assets/models/war/', V = 'assets/models/gov/', B = 'assets/models/break/';
const list = (cat, txt) => txt.trim().split('\n').map(l => { const [id, url, h, ar, en, w] = l.split('|').map(s => s.trim()); return { id, cat, url, h: +h, ar, en, words: [ar, en, ...w.split(';').map(s => s.trim()).filter(Boolean)] }; });

const models = [
  ...list('people', `
man|${S}p_man.glb|1.78|راجل|Man|رجل;شاب;شخص;guy;adult man;father;uncle;husband;brother;friend;neighbor;worker
woman|${S}p_woman.glb|1.68|ست|Woman|امرأة;سيدة;lady;mother;aunt;wife;mom;nurse
boy|${S}p_boy.glb|1.28|ولد|Boy|طفل;kid;child;son;little boy;student;pupil
girl|${S}p_girl.glb|1.24|بنت|Girl|طفلة;فتاة;daughter;little girl;sister
grandpa|${S}p_grandpa.glb|1.7|جدو|Grandpa|عجوز;جد;old man;grandfather;elderly man
grandma|${S}p_grandma.glb|1.58|تيتة|Grandma|جدة;old woman;grandmother;elderly woman
police|${S}p_police.glb|1.8|ظابط شرطة|Police officer|شرطي;ضابط;policeman;cop;officer;detective;guard
doctor|${S}p_doctor.glb|1.78|دكتور|Doctor|طبيب;جراح;physician;surgeon;dentist;vet;scientist
teacher|${S}p_teacher.glb|1.7|مدرّسة|Teacher|معلم;معلمة;مدرس;professor;instructor
farmer|${S}p_farmer.glb|1.77|فلاح|Farmer|مزارع;peasant;gardener;shepherd;villager
thief|${S}p_thief.glb|1.74|حرامي|Thief|لص;سارق;robber;burglar;criminal;bandit;villain
chef|${S}p_chef.glb|1.76|طباخ|Chef|طاهي;cook;baker;waiter
king|${S}p_king.glb|1.82|ملك|King|سلطان;حاكم;emperor;ruler;sultan;pharaoh
princess|${S}p_princess.glb|1.68|أميرة|Princess|ملكة;queen;bride
knight|${S}p_knight.glb|1.84|فارس|Knight|محارب;جندي;warrior;soldier;army;fighter
fireman|${S}p_fireman.glb|1.8|رجل مطافي|Firefighter|إطفائي;fireman
astronaut|${S}p_astronaut.glb|1.85|رائد فضاء|Astronaut|spaceman;cosmonaut
hero|${S}p_hero.glb|1.86|بطل خارق|Superhero|بطل;hero;champion
sailor|${Z}sindbad.glb|1.78|بحّار|Sailor|pirate;captain;قرصان;قبطان;fisherman
strong|${Z}hercules.glb|1.95|راجل قوي|Strong man|giant;عملاق;wrestler;muscular`),
  ...list('fantasy', `
zombie|${Z}ghoul.glb|1.8|زومبي|Zombie|undead;walking dead;mummy;corpse
ghost|${G}ghost.glb|1.5|شبح|Ghost|عفريت;spirit;phantom;spooky
genie|${Z}ifrit.glb|2.3|جني|Genie|demon;devil;جن;شيطان
werewolf|${Z}werewolf.glb|1.95|مستذئب|Werewolf|wolf;ذئب;beast
minotaur|${Z}minotaur.glb|2.3|وحش بقرون|Horned monster|minotaur;ogre;troll;bull
medusa|${Z}medusa.glb|1.8|ساحرة|Witch|wizard;ساحر;sorceress;magician
creature|${G}creature.glb|2.2|وحش|Monster|creature;evil monster;alien;كائن
robot|${G}robot.glb|1.6|روبوت|Robot|android;machine;إنسان آلي
dino|assets/models/game/hero_dino.glb|2.2|ديناصور|Dinosaur|dino;t-rex;tyrannosaurus
dragon|${K}creatures/c077.glb|2.6|تنين|Dragon|fire dragon;wyvern`),
  ...list('animals', `
dog|${G}dog.glb|0.75|كلب|Dog|puppy;hound;جرو
cat|${G}cat.glb|0.5|قطة|Cat|kitten;kitty;قط
horse|${S}a_horse.glb|1.95|حصان|Horse|pony;stallion;خيل
donkey|${S}a_donkey.glb|1.5|حمار|Donkey|mule
camel|${S}a_camel.glb|2.35|جمل|Camel|ناقة
lion|${S}a_lion.glb|1.35|أسد|Lion|king of the jungle;lioness
tiger|${S}a_tiger.glb|1.2|نمر|Tiger|leopard;panther;cheetah;فهد
elephant|${S}a_elephant.glb|2.9|فيل|Elephant|mammoth
giraffe|${S}a_giraffe.glb|4.2|زرافة|Giraffe|
rabbit|${S}a_rabbit.glb|0.42|أرنب|Rabbit|bunny;hare
cow|${G}cow.glb|1.45|بقرة|Cow|cattle;ox;buffalo;بقر
sheep|${G}sheep.glb|0.95|خروف|Sheep|lamb;غنم
goat|${G}goat.glb|0.95|معزة|Goat|ماعز
pig|${G}pig.glb|0.8|خنزير|Pig|boar
chicken|${G}chicken.glb|0.5|فرخة|Chicken|hen;rooster;دجاجة;ديك
duck|${G}duck.glb|0.5|بطة|Duck|goose;swan
monkey|${G}monkey.glb|0.95|قرد|Monkey|gorilla;ape;chimpanzee
fox|${Z}kitsune.glb|0.8|تعلب|Fox|ثعلب
bird|${K}creatures/c028.glb|0.5|عصفورة|Bird|طائر;طير;pigeon;parrot;sparrow;crow
eagle|${Z}rokh.glb|1.3|نسر|Eagle|falcon;hawk;صقر
fish|${K}creatures/c038.glb|0.55|سمكة|Fish|shark;whale;dolphin;سمك
snake|${K}creatures/c068.glb|0.45|تعبان|Snake|serpent;cobra;ثعبان
octopus|${Z}kraken.glb|1.7|أخطبوط|Octopus|squid;kraken`),
  ...list('vehicles', `
car|assets/models/car_sedan.glb|1.45|عربية|Car|سيارة;automobile;vehicle;sedan
taxi|assets/models/car_taxi.glb|1.55|تاكسي|Taxi|cab
bus|assets/models/car_bus.glb|2.7|أتوبيس|Bus|حافلة;minibus;microbus
policecar|${S}v_police.glb|1.6|عربية شرطة|Police car|patrol car;سيارة شرطة
ambulance|${S}v_ambulance.glb|2.5|عربية إسعاف|Ambulance|إسعاف;سيارة إسعاف
firetruck|${S}v_firetruck.glb|2.9|عربية مطافي|Fire truck|fire engine;سيارة إطفاء
tuktuk|${S}v_tuktuk.glb|1.75|توك توك|Tuk-tuk|rickshaw
train|${S}v_train.glb|3.3|قطر|Train|قطار;locomotive;metro;railway
motorbike|${G}bike.glb|1.15|موتوسيكل|Motorbike|motorcycle;scooter;bicycle;دراجة
boat|${K}objects/o134.glb|4|مركب|Boat|سفينة;ship;yacht;sailboat;قارب
plane|${K}objects/o135.glb|3|طيارة|Plane|airplane;aircraft;طائرة;jet
helicopter|${S}v_helicopter.glb|3.1|هليكوبتر|Helicopter|مروحية;chopper
rocket|${G}rocket.glb|6|صاروخ|Rocket|spaceship;missile;spacecraft;shuttle
ufo|${K}objects/o159.glb|1.6|طبق طاير|UFO|flying saucer
tank|${W}tank.glb|2.3|دبابة|Tank|armored vehicle`),
  ...list('places', `
house|${W}house.glb|5|بيت|House|منزل;home;cottage;villa
building|${W}tower.glb|14|عمارة|Building|برج;skyscraper;apartment;office building;tower;hotel
castle|${W}base.glb|8|قلعة|Castle|fortress;حصن
palace|${W}hall.glb|7|قصر|Palace|parliament;mansion
school|${V}school.glb|6.5|مدرسة|School|جامعة;university;college
hospital|${V}hospital.glb|7|مستشفى|Hospital|clinic;عيادة
station|${V}police.glb|6|قسم شرطة|Police station|prison;jail;سجن
stadium|${V}stadium.glb|7|استاد|Stadium|ملعب;football field;arena
mosque|${S}b_mosque.glb|10|جامع|Mosque|مسجد;minaret
pyramid|${S}b_pyramid.glb|11|هرم|Pyramid|أهرامات;pyramids;temple;معبد
shop|${W}shop.glb|3.6|محل|Shop|store;market;supermarket;grocery;دكان;سوق;restaurant;مطعم
bank|${W}bank.glb|5|بنك|Bank|مصرف
barn|${G}barn.glb|5|حظيرة|Barn|stable;farmhouse
well|${K}objects/o144.glb|2.4|بير|Well|بئر
tent|${K}objects/o149.glb|2.4|خيمة|Tent|camp
fountain|assets/models/house/fountain.glb|2.6|نافورة|Fountain|`),
  ...list('nature', `
tree|${G}tree.glb|4.4|شجرة|Tree|oak;أشجار;trees
palm|${G}palm.glb|5|نخلة|Palm tree|date palm
pine|${K}objects/o000.glb|5|شجرة صنوبر|Pine tree|christmas tree;fir
cactus|${G}cactus.glb|2|صبار|Cactus|
rock|${G}rock.glb|1|صخرة|Rock|حجر;stone;boulder;mountain;جبل
flower|${K}objects/o114.glb|0.7|وردة|Flower|زهرة;rose;tulip;flowers
sunflower|${K}objects/o117.glb|1.3|عباد الشمس|Sunflower|
bush|${G}bush.glb|1|شجيرة|Bush|shrub;grass
mushroom|${G}mushroom.glb|0.8|عيش غراب|Mushroom|fungus;فطر
campfire|${K}objects/o150.glb|0.8|نار|Fire|bonfire;flames;حريق;campfire;burning
snowman|${G}snowman.glb|1.7|رجل تلج|Snowman|
planet|${K}objects/o158.glb|3|كوكب|Planet|mars;saturn;jupiter
star|${G}star.glb|0.8|نجمة|Star|stars;نجوم`),
  ...list('things', `
ball|${S}t_ball.glb|0.24|كورة|Ball|كرة;football;soccer ball;basketball
phone|${S}t_phone.glb|0.32|موبايل|Phone|هاتف;telephone;smartphone;mobile;تليفون
book|${S}t_book.glb|0.3|كتاب|Book|novel;notebook;magazine;كراسة
bag|${S}t_bag.glb|0.5|شنطة|Bag|حقيبة;backpack;suitcase;luggage
money|${S}t_money.glb|0.35|فلوس|Money|cash;dollars;wallet;نقود;أموال
laptop|${S}t_laptop.glb|0.35|لابتوب|Laptop|computer;كمبيوتر;حاسوب;keyboard
bread|${S}t_bread.glb|0.22|عيش|Bread|خبز;loaf;food;طعام;meal
chair|${K}objects/o020.glb|1|كرسي|Chair|seat;stool;throne
table|${G}table.glb|0.9|ترابيزة|Table|طاولة;desk;مكتب
bed|${G}bed.glb|0.95|سرير|Bed|mattress
sofa|${G}sofa.glb|0.95|كنبة|Sofa|couch;أريكة
tv|${K}objects/o126.glb|1|تليفزيون|TV|television;screen;تلفاز
fridge|${K}objects/o127.glb|1.8|تلاجة|Fridge|refrigerator;ثلاجة;freezer
shelf|${G}shelf.glb|2|مكتبة|Bookshelf|library;bookcase
wardrobe|${G}wardrobe.glb|2.1|دولاب|Wardrobe|closet;cupboard;خزانة
lamp|${G}lamp.glb|1.6|أباجورة|Lamp|light bulb;مصباح
chest|${G}chest.glb|0.8|صندوق كنز|Treasure chest|كنز;treasure
key|${K}objects/o098.glb|0.4|مفتاح|Key|
sword|${K}objects/o060.glb|1.1|سيف|Sword|knife;dagger;blade;سكينة
shield|${K}objects/o070.glb|0.9|درع|Shield|armor
crown|${K}objects/o090.glb|0.35|تاج|Crown|tiara
trophy|${K}objects/o093.glb|0.6|كاس|Trophy|medal;prize;championship;جائزة
gift|${K}objects/o152.glb|0.7|هدية|Gift|present;surprise
guitar|${K}objects/o153.glb|1.1|جيتار|Guitar|violin;oud
drum|${K}objects/o154.glb|0.7|طبلة|Drum|drums
piano|${K}objects/o155.glb|1.2|بيانو|Piano|
mic|${K}objects/o157.glb|1.5|مايك|Microphone|
apple|${K}objects/o103.glb|0.25|تفاحة|Apple|fruit;orange;فاكهة;banana
burger|${K}objects/o104.glb|0.28|برجر|Burger|sandwich;hamburger
cake|${K}objects/o105.glb|0.45|تورتة|Cake|birthday cake;كعكة;dessert
pizza|${K}objects/o109.glb|0.3|بيتزا|Pizza|
icecream|${K}objects/o107.glb|0.4|آيس كريم|Ice cream|
watermelon|${K}objects/o108.glb|0.4|بطيخة|Watermelon|melon
coin|${K}objects/o045.glb|0.5|عملة دهب|Gold coin|coin;gold;ذهب
gem|${K}objects/o051.glb|0.45|جوهرة|Gem|diamond;jewel;ruby;ألماس
potion|${K}objects/o057.glb|0.45|جرعة|Potion|bottle;medicine;poison;دواء;زجاجة
barrel|assets/models/game/barrel.glb|1|برميل|Barrel|
crate|${G}crate.glb|0.9|صندوق|Box|crate;package;carton;علبة
bench|${W}bench.glb|0.95|دكة|Bench|مقعد
streetlamp|${W}lamp.glb|4.4|عمود نور|Street lamp|lamppost
fence|${K}objects/o143.glb|1.1|سور|Fence|wall;gate;حائط;door
sign|${K}objects/o145.glb|1.5|يافطة|Sign|signboard;poster
flag|${K}objects/o151.glb|3|علم|Flag|banner
cone|${B}cone.glb|0.75|كونز|Traffic cone|
trash|${B}trash.glb|1.1|زبالة|Trash can|garbage;قمامة;dustbin`)
];

// half width of every model at its size, measured by the page (assets are turned and scaled there)
const W2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/scenes/sizes.json'))); models.forEach(m => { m.w = W2[m.id] || .5; });
const mk = txt => txt.trim().split('\n').map(l => { const [id, ar, en, w] = l.split('|').map(s => s.trim()); return { id, ar, en, words: [ar, en, ...(w || '').split(';').map(s => s.trim()).filter(Boolean)] }; });
// where the scene happens
const places = mk(`
street|شارع|Street|road;طريق;avenue;city;مدينة;downtown;traffic
village|قرية|Village|countryside;ريف;town;neighborhood
farm|مزرعة|Farm|field;حقل;crops
park|جنينة|Park|حديقة;garden;playground;backyard
forest|غابة|Forest|jungle;woods;woodland
desert|صحرا|Desert|صحراء;sand;dunes;رمال
beach|شاطئ|Beach|بحر;sea;ocean;seaside;coast;island;جزيرة;lake;river
underwater|تحت المية|Underwater|deep sea;seabed;coral reef
snow|تلج|Snow|ثلج;ice;north pole;winter;جليد;antarctica
space|فضاء|Space|outer space;galaxy;moon;القمر;orbit;universe
room|أوضة|Room|غرفة;bedroom;living room;kitchen;مطبخ;indoors;apartment
class|فصل|Classroom|lesson;exam;lecture
castlein|قاعة القصر|Throne hall|palace hall;ballroom
cave|كهف|Cave|tunnel;mine;dungeon;مغارة`);
const times = mk(`
day|نهار|Day|noon;afternoon;midday;daytime;ظهر
morning|صبح|Morning|sunrise;dawn;صباح;فجر
sunset|مغرب|Sunset|dusk;evening;غروب;twilight
night|ليل|Night|midnight;late at night;ليلة;darkness;dark`);
const weather = mk(`
clear|صافي|Clear|sunny;مشمس
rain|مطر|Rain|raining;storm;عاصفة;thunder;rainy;umbrella
snowing|بتتلّج|Snowing|snowfall;snowflakes;blizzard
fog|ضباب|Fog|mist;foggy;شبورة`);
const cams = mk(`
auto|تلقائي|Auto|
wide|من بعيد|Wide shot|far away view;landscape view;panorama
close|قريبة على الوش|Close-up|face close up;zoom in
follow|ماشية وراه|Follow|tracking shot;chase camera
orbit|بتلف حواليهم|Orbit|circling camera;rotating camera;360
top|من فوق|From above|bird's eye view;aerial;drone shot
low|من تحت|Low angle|from below;ground level
side|من الجنب|Side view|profile view`);
// how the scene feels: picks the music
const moods = mk(`
calm|هادي|Calm|peaceful;quiet;relaxing;هدوء
happy|فرحان|Happy|joyful;fun;party;celebration;سعيد;wedding;cheerful
sad|حزين|Sad|crying;lonely;heartbroken;death;tears
scary|مخيف|Scary|fear;horror;terrifying;haunted;رعب
action|حماس|Action|chase;battle;fight;escape;معركة;danger;race
funny|مضحك|Funny|joke;silly;comedy;laughing
epic|ملحمي|Epic|victory;heroic;glory;triumph`);
// what an actor does. go: moves on the ground, air: moves in the air, two: aims at somebody
const acts = mk(`
idle|واقف|Stand|standing;waiting;stay;انتظر
walk|بيمشي|Walk|walking;go;going;come;arrive;stroll;wander;enter;leave;climb;go up;ذهب;مشى;travel
run|بيجري|Run|running;hurry;sprint;ركض;rush;race
flee|بيهرب|Run away|escape;fleeing;flee;هرب
chase|بيطارد|Chase|chasing;pursue;hunt;follow;يطارد;catch
drive|بيسوق|Drive|driving;ride;قيادة;speeding
fly|بيطير|Fly|flying;soar;take off;طيران;hover;landing
swim|بيعوم|Swim|swimming;dive;floating;سباحة
jump|بينط|Jump|jumping;hop;leap;قفز;bounce
dance|بيرقص|Dance|dancing;رقص
wave|بيشاور|Wave|waving;greet;hello;welcome;تحية;goodbye
talk|بيتكلم|Talk|talking;speak;chat;say;tell;conversation;ask;تحدث;explain;meet;meeting
sing|بيغني|Sing|singing;song;غناء
play|بيلعب|Play|playing;play a game;kick the ball;لعب
sit|قاعد|Sit|sitting;seated;جلس;relax
sleep|نايم|Sleep|sleeping;asleep;nap;نوم;dream;tired
eat|بياكل|Eat|eating;drink;drinking;lunch;dinner;أكل;hungry;شرب
cry|بيعيط|Cry|crying;weep;sobbing;بكاء;tears;sad
laugh|بيضحك|Laugh|laughing;giggle;smile;ضحك
cheer|بيحتفل|Cheer|celebrate;celebrating;clap;applause;happy;hooray;winning;يحتفل
scared|خايف|Be scared|afraid;frightened;trembling;panic;terrified;خائف
angry|متعصب|Be angry|angry;furious;shouting;yelling;غاضب;scream
fight|بيضرب|Fight|fighting;attack;punch;hit;battle;قتال;kick
fall|بيقع|Fall|falling;fell;trip;collapse;faint;سقط;dead;died
work|بيشتغل|Work|working;build;fix;repair;cook;clean;digging;dig;عمل;planting;wash
think|بيفكر|Think|thinking;wonder;confused;read;reading;study;تفكير;look;search;searching
hug|بيحضن|Hug|hugging;kiss;embrace;love;عناق
give|بيدّي|Give|giving;offer;hand over;deliver;أعطى;show
take|بياخد|Take|taking;grab;pick up;steal;stealing;أخذ;سرق;find;found;discover;rescue;save`);
const flags = { move: ['walk', 'run', 'flee', 'chase', 'drive', 'fly', 'swim', 'take', 'give', 'hug', 'fight'] };
const colors = mk(`
red|أحمر|Red|crimson
blue|أزرق|Blue|navy
green|أخضر|Green|
yellow|أصفر|Yellow|golden
black|أسود|Black|
white|أبيض|White|
pink|بمبي|Pink|وردي
purple|بنفسجي|Purple|violet
orange|برتقالي|Orange|
brown|بني|Brown|
grey|رمادي|Grey|gray;silver`);
const hex = { red: '#d42b2b', blue: '#2563eb', green: '#1f9d4d', yellow: '#f2b81c', black: '#23262e', white: '#f3f4f6', pink: '#ef6fae', purple: '#7c3aed', orange: '#f47b20', brown: '#7a4a2a', grey: '#8a93a3' };
colors.forEach(c => c.hex = hex[c.id]);

const out = { v: 1, models, places, times, weather, cams, moods, acts, flags, colors };
const miss = models.filter(m => !fs.existsSync(path.join(ROOT, m.url)));
fs.writeFileSync(path.join(ROOT, 'studio/scenes_catalog.json'), JSON.stringify(out));
console.log(models.length, 'models;', Object.entries(models.reduce((a, m) => (a[m.cat] = (a[m.cat] || 0) + 1, a), {})).map(x => x.join(' ')).join(', '), miss.length ? '\nmissing: ' + miss.map(m => m.url).join(' ') : '');
