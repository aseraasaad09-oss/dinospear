// EARTH core V01: language, save, small helpers and the places. Two games share these files:
//   earth/index.html = كوكب الأرض (real life)   ·   earth/fruits.html = حرب الفواكه (powers)
export const EN = (() => { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
export const T = (a, e) => EN ? e : a;
export const MODE = window.EARTH_MODE === 'fruits' ? 'fruits' : 'earth';
const Q = new URLSearchParams(location.search);
export const PC = !!window.EARTH_PC || Q.get('hq') === '1';                    // the downloaded version (or ?hq=1 to look at it in a browser)
export const TOUCH = matchMedia('(pointer:coarse)').matches || Q.get('touch') === '1';
export const LESS = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('dsLess');
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const turn = (a, b) => { let d = (b - a) % 6.283185; if (d > 3.141593) d -= 6.283185; if (d < -3.141593) d += 6.283185; return d; };
export const seeded = s => () => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, s | 61); return ((s ^ s >>> 14) >>> 0) / 4294967296; };
export const h2 = (x, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const num = n => Math.round(n).toLocaleString(EN ? 'en' : 'ar-EG');
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const bus = { m: {}, on(e, f) { (this.m[e] = this.m[e] || []).push(f); }, emit(e, ...a) { (this.m[e] || []).forEach(f => f(...a)); } };

// ---------- save ----------
const KEY = MODE === 'fruits' ? 'earth_fruits_v1' : 'earth_life_v1';
export const S = Object.assign({
  city: '', money: MODE === 'fruits' ? 1500 : 300, skin: 'omar', hp: 100, food: 90, water: 90, rest: 90, ill: [], vax: 0, homes: [], cars: [], stamps: {}, photos: {}, jobs: 0, finishes: 0, day: 0,
  own: [], eat: [], v2: {}, q: {}, kills: {}, imm: [], train: {}, spins: 0, extra: null, boss: 0, ko: 0, lv: 1, xp: 0, opt: {}, bag: { meal: 1, water: 2 }, seen: {}
}, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
let dirty = false; export const save = () => { dirty = true; };
export const flush = () => { if (!dirty) return; dirty = false; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
setInterval(flush, 4000); addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
export const opt = (k, d) => S.opt[k] === undefined ? d : S.opt[k];
export function pay(n, why) { S.money = Math.max(0, Math.round(S.money + n)); save(); bus.emit('money', n, why); return S.money; }

// ---------- places: the real spots, 2 km × 2 km each, from OpenStreetMap ----------
//  id | name | English | country | country en | flag | lat | lon | landmark | landmark en | currency | one of ours in theirs | animals | illness of the place | money level
const P = `giza|الجيزة|Giza|مصر|Egypt|🇪🇬|29.9785|31.1345|الأهرامات وأبو الهول|The Pyramids and the Sphinx|جنيه|EGP|50|dog5 cat4 camel6 horse4 donkey3 snake2|heat|1
cairo|القاهرة|Cairo|مصر|Egypt|🇪🇬|30.045|31.233|برج القاهرة|Cairo Tower|جنيه|EGP|50|dog6 cat7 donkey2 rat3|poison|1
khan|خان الخليلي|Khan el-Khalili|مصر|Egypt|🇪🇬|30.047|31.26|الجامع الأزهر|Al-Azhar Mosque|جنيه|EGP|50|cat9 dog5 donkey2 rat3|poison|1
alex|الإسكندرية|Alexandria|مصر|Egypt|🇪🇬|31.2065|29.907|مكتبة الإسكندرية|Library of Alexandria|جنيه|EGP|50|cat8 dog5 horse2 gull6|flu|1
quds|القدس|Jerusalem|فلسطين|Palestine|🇵🇸|31.778|35.234|قبة الصخرة|Dome of the Rock|شيكل|ILS|3.7|cat8 dog3 donkey2 goat3|flu|1.6
riyadh|الرياض|Riyadh|السعودية|Saudi Arabia|🇸🇦|24.7113|46.6744|برج المملكة|Kingdom Centre|ريال|SAR|3.75|cat6 camel3 dog2|heat|1.8
kuwait|أبراج الكويت|Kuwait Towers|الكويت|Kuwait|🇰🇼|29.386|47.999|أبراج الكويت|Kuwait Towers|دينار|KWD|0.31|cat7 gull6 dog2|heat|2
mubarak|سوق المباركية|Souq Al-Mubarakiya|الكويت|Kuwait|🇰🇼|29.3745|47.9765|المسجد الكبير|Grand Mosque|دينار|KWD|0.31|cat9 dog2|heat|2
dubai|دبي|Dubai|الإمارات|UAE|🇦🇪|25.1965|55.2745|برج خليفة|Burj Khalifa|درهم|AED|3.67|cat5 dog2 camel1|heat|2.7
marina|مرسى دبي|Dubai Marina|الإمارات|UAE|🇦🇪|25.0785|55.139|برج كيان الملتوي|Cayan Tower|درهم|AED|3.67|cat5 camel3 gull5 dog2|heat|2.7
arab|برج العرب|Burj Al Arab|الإمارات|UAE|🇦🇪|25.1395|55.188|برج العرب|Burj Al Arab|درهم|AED|3.67|cat5 camel2 gull5|heat|2.7
casablanca|الدار البيضاء|Casablanca|المغرب|Morocco|🇲🇦|33.606|-7.63|مسجد الحسن الثاني|Hassan II Mosque|درهم|MAD|10|cat8 dog5 donkey2 gull5|flu|1.2
istanbul|إسطنبول|Istanbul|تركيا|Turkey|🇹🇷|41.0085|28.979|آيا صوفيا|Hagia Sophia|ليرة|TRY|40|cat14 dog5 gull6|flu|1.3
rome|روما|Rome|إيطاليا|Italy|🇮🇹|41.8915|12.49|الكولوسيوم|The Colosseum|يورو|EUR|0.92|cat7 dog3 horse2 gull3|flu|2
barcelona|برشلونة|Barcelona|إسبانيا|Spain|🇪🇸|41.4036|2.1744|ساجرادا فاميليا|Sagrada Família|يورو|EUR|0.92|dog5 cat4 gull4|flu|1.9
paris|باريس|Paris|فرنسا|France|🇫🇷|48.8575|2.2965|برج إيفل|Eiffel Tower|يورو|EUR|0.92|dog6 cat3 rat5|flu|2.8
london|لندن|London|بريطانيا|United Kingdom|🇬🇧|51.503|-0.122|بيج بن|Big Ben|جنيه إسترليني|GBP|0.79|dog5 fox4 cat3 gull3|flu|3
moscow|موسكو|Moscow|روسيا|Russia|🇷🇺|55.753|37.62|كاتدرائية سانت باسيل|Saint Basil's Cathedral|روبل|RUB|90|dog6 cat4 horse1|cold|1.7
agra|أجرا|Agra|الهند|India|🇮🇳|27.1735|78.0421|تاج محل|Taj Mahal|روبية|INR|84|dog8 cow7 monkey7 elephant2 goat4 tiger1 snake2|malaria|0.7
tokyo|طوكيو|Tokyo|اليابان|Japan|🇯🇵|35.6588|139.744|برج طوكيو|Tokyo Tower|ين|JPY|150|cat7 dog5|flu|2.6
sydney|سيدني|Sydney|أستراليا|Australia|🇦🇺|-33.859|151.212|دار الأوبرا|Sydney Opera House|دولار أسترالي|AUD|1.5|dog3 cat2 gull8 roo6 snake3|heat|2.6
rio|ريو دي جانيرو|Rio de Janeiro|البرازيل|Brazil|🇧🇷|-22.969|-43.185|شاطئ كوباكابانا|Copacabana Beach|ريال برازيلي|BRL|5.6|dog6 cat4 monkey5 gull4 snake1|malaria|1.4
capetown|كيب تاون|Cape Town|جنوب أفريقيا|South Africa|🇿🇦|-33.906|18.421|الواجهة البحرية|V&A Waterfront|راند|ZAR|18|dog4 monkey5 gull5 lion3 giraffe3 elephant3 snake2|malaria|1.3
newyork|نيويورك|New York|أمريكا|USA|🇺🇸|40.754|-73.9845|إمباير ستيت|Empire State Building|دولار|USD|1|dog7 cat3 rat7 horse1|flu|3.4
la|لوس أنجلوس|Los Angeles|أمريكا|USA|🇺🇸|34.1015|-118.339|هوليوود بوليفارد|Hollywood Boulevard|دولار|USD|1|dog7 cat4 fox3|heat|2.6
miami|ميامي|Miami|أمريكا|USA|🇺🇸|25.78|-80.1335|ساوث بيتش|South Beach|دولار|USD|1|dog5 cat5 gull8 snake1|heat|2.4`;
export const PLACES = {}, KEYS = [];
P.split('\n').forEach(l => { const a = l.split('|'); KEYS.push(a[0]); PLACES[a[0]] = { id: a[0], ar: a[1], en: a[2], car: a[3], cen: a[4], flag: a[5], lat: +a[6], lon: +a[7], mar: a[8], men: a[9], coin: a[10], code: a[11], fx: +a[12], zoo: a[13].split(' ').map(x => { const m = /([a-z]+)(\d+)/.exec(x); return [m[1], +m[2]]; }), ill: a[14], rate: +a[15] }; });
export const cityName = p => EN ? p.en : p.ar, landName = p => EN ? p.cen : p.car, markName = p => EN ? p.men : p.mar;
export const cash = n => { const p = PLACES[S.city]; if (MODE === 'fruits' || !p) return num(n) + ' 🪙'; const v = n * p.fx; return (v < 20 && v % 1 ? v.toFixed(2) : num(v)) + ' ' + (EN ? p.code : p.coin); };   // money is kept in dollars and shown in the money of the place
