/* DINOSPEAR City Hall V02 (9/12) — your city on the 3D map: its own economy and coin, food (you need food to live),
   begging or moving when you are broke, the ruler's houses / taxes / name / look / coin, wars (announced 2–5 days before,
   at most one a week and 3 a month; the people take up arms when the enemy is bigger), the safe at home, the bank heist
   (200 letters in 30 s, only half the bank), coups, and the news.
   Every number and every money move is decided by the server (sql/city_wars_v01.sql). Until that is installed the page
   shows example cities so you can see the map and the animations. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var T = function (a, e) { return EN ? e : a; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var sb = window.supabase && window.ASER_KEY ? window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
  var S = { cities: [], mine: null, wars: [], coup: null, events: [], demo: false, login: false, sel: null, me: null, begs: [] };
  var ERR = { LOGIN: ['سجّل دخول الأول', 'Sign in first'], NO_COINS: ['الفلوس مش كفاية', 'Not enough coins'], NOT_OWNER: ['ده للي بيحكم المدينة بس', 'Only the ruler can do that'], FULL: ['المدينة مليانة', 'The city is full'],
    OWNER_CANNOT_LEAVE: ['انت بتحكم مدينة — ماينفعش تسيبها', 'You rule a city — you cannot leave it'], AT_WAR: ['مدينتك في حرب دلوقتي', 'Your city is at war'], HAVE_CITY: ['عندك مدينة خلاص', 'You already have a city'],
    CODE_DIGITS: ['الكود من 4 لـ 8 أرقام', 'The code is 4 to 8 digits'], WRONG_CODE: ['الكود غلط', 'Wrong code'], NO_CODE: ['اعمل كود للخزنة الأول', 'Set a safe code first'],
    OWN_CITY: ['ماينفعش تسرق مدينتك', 'You cannot rob your own city'], CITY_COOLDOWN: ['البنك ده اتسرق من شوية — استنى 12 ساعة', 'This bank was robbed lately — wait 12 hours'], MY_COOLDOWN: ['انت سرقت من شوية — استنى 6 ساعات', 'You robbed lately — wait 6 hours'],
    TOO_SLOW: ['خلص الوقت! 30 ثانية بس', 'Time is up! 30 seconds only'], TYPO: ['في غلطة في الكتابة', 'There is a typo'], BUSY: ['واحدة من المدينتين في حرب أو عندها طلب حرب', 'One of the cities already has a war'],
    SAME_SIDE: ['دي مدينتك', 'That is your city'], NOT_NOW: ['الحرب مش شغالة دلوقتي', 'The war is not on now'], NOT_YOUR_WAR: ['الحرب دي مش بتاعة مدينتك', 'Not your city\'s war'],
    YOU_RUN_IT: ['انت اللي بتحكم — مش هتعمل انقلاب على نفسك 😄', 'You rule it — no coup against yourself 😄'], COOLDOWN: ['استنى شوية وجرّب تاني', 'Wait a bit and try again'], ALREADY: ['في واحد شغال دلوقتي', 'One is already on'],
    NEED_10_TANKS_500: ['الحصار محتاج 10 دبابات و500 في الخزينة', 'A siege needs 10 tanks and 500 in the treasury'], NO_NUKE: ['معندكش قنبلة', 'You have no bomb'], NO_SIEGE: ['مدينتك مش محاصرة', 'Your city is not under siege'],
    DAYS_2_TO_5: ['الحرب بتتعلن قبلها من 2 لـ 5 أيام', 'Wars are announced 2–5 days before'], PEACE: ['بينكم معاهدة سلام. الغيها الأول', 'You signed peace with them. End the treaty first'], HUNGRY: ['انت جعان 🍞 — كُل الأول عشان تقدر تعمل كده', 'You are hungry 🍞 — eat first'],
    BUSY_ME: ['مدينتك عندها حرب أو طلب حرب خلاص', 'Your city already has a war or a war request'], LIMIT_WEEK_ME: ['مدينتك عندها حرب في نفس الأسبوع — حرب واحدة في الأسبوع بس', 'Your city has a war that week — one war a week'],
    LIMIT_MONTH_ME: ['مدينتك عملت 3 حروب الشهر ده — ده الآخر', 'Your city had 3 wars this month — that is the limit'], NOT_POOR: ['انت معاك فلوس — الشحاتة لما يبقى معاك أقل من 20', 'You have money — begging is for under 20'],
    PEOPLE_LIVE_THERE: ['في ناس ساكنة — ماينفعش تشيل البيت ده', 'People live there — you cannot remove that house'], MAIN_NAME: ['المدن الـ10 الأساسية أساميها ثابتة', 'The 10 main cities keep their names'],
    CITY_NO_FOOD: ['المدينة مفيهاش أكل', 'The city has no food'], TAX_0_20: ['الضريبة من 0 لـ 20%', 'Tax is 0 to 20%'], MIN: ['لازم يفضل بيت واحد على الأقل', 'At least one house stays'], NO_BEG: ['الطلب ده خلص', 'That request is over'], MAX: ['وصلت لأعلى مستوى', 'Highest level already'], NO_CITY: ['انت مش في مدينة', 'You are not in a city'] };
  function errText(e) { var m = String(e && (e.message || e.code) || e || ''); for (var k in ERR) if (m.indexOf(k) >= 0) return T(ERR[k][0], ERR[k][1]); if (/42883|does not exist|Could not find/.test(m)) return T('جزء السيرفر لسه ما اتركبش', 'The server part is not installed yet'); return T('حصلت مشكلة — جرّب تاني', 'Something went wrong — try again'); }
  var noteT = 0; function note(s) { var n = $('note'); n.textContent = s; n.hidden = false; clearTimeout(noteT); noteT = setTimeout(function () { n.hidden = true; }, 3200); }
  function rpc(fn, args) { if (!sb) return Promise.reject(new Error('offline')); return sb.rpc(fn, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function act(fn, args, ok) { return rpc(fn, args).then(function (d) { if (ok) note(typeof ok === 'function' ? ok(d) : ok); return refresh().then(function () { return d; }); }).catch(function (e) { note(errText(e)); throw e; }); }
  function fmt(n) { return (n || 0).toLocaleString(EN ? 'en' : 'ar-EG'); }
  function when(t) { try { return new Date(t).toLocaleString(EN ? 'en-GB' : 'ar-EG', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return t; } }
  var TER = { sea: '🌊', desert: '🏜️', mountain: '⛰️', land: '🌾', snow: '❄️', forest: '🌲' };

  // V03: عملة مميّزة لكل مدينة من الكود (لو السيرفر لسه راجع بالعملة الافتراضية دينار 🪙).
  var CITY_COIN = { 1: ['نيلي', '💧'], 2: ['رملة', '🏜️'], 3: ['صدفة', '🐚'], 4: ['صخرة', '🪨'], 5: ['نور', '✨'], 6: ['ورقة', '🍃'], 7: ['ريحة', '🌀'], 8: ['جمرة', '🔥'], 9: ['تلجة', '❄️'], 10: ['نجمة', '⭐'], 11: ['آسر', '👑'], 12: ['ليجا', '🏛️'] };
  function coinFix(list) { (list || []).forEach(function (c) { var m = CITY_COIN[c.id]; if (m && (!c.coin_name || c.coin_name === 'دينار')) { c.coin_name = m[0]; c.coin_icon = m[1]; } }); return list; }

  // example cities, only while the server part is missing
  function demo() {
    var names = ['مدينة النيل', 'مدينة الصحرا', 'مدينة البحر', 'مدينة الجبل', 'مدينة النور', 'مدينة الغابة', 'مدينة الريح', 'مدينة النار', 'مدينة التلج', 'مدينة النجوم'], ter = ['sea', 'desert', 'sea', 'mountain', 'land', 'forest', 'land', 'land', 'snow', 'land'];
    return names.map(function (n, i) { return { id: i + 1, name: n, owner: '', is_main: true, terrain: ter[i], members: 4 + (i * 7) % 20, cap: 25, soldiers: 20 + i * 9, tanks: (i * 13) % 60, army_lvl: 1 + i % 3, power: 60 + i * 55, occupied_by: i === 6 ? names[0] : null, food: 400 + i * 260, treasury: i * 120, at_war: false, houses: 5 + i, tax: 5, econ: 20 + i * 8, rate: +(1 + (100 - (20 + i * 8)) / 10).toFixed(1), coin_name: ['جنيه', 'دينار', 'لؤلؤة', 'حجر', 'نور', 'ورقة', 'ريشة', 'جمرة', 'تلجة', 'نجمة'][i], coin_icon: ['🪙', '🏜️', '🐚', '🪨', '💡', '🍃', '🪶', '🔥', '❄️', '⭐'][i], look: ['classic', 'sand', 'garden', 'royal', 'modern', 'garden', 'classic', 'neon', 'modern', 'royal'][i] }; });
  }

  function refresh() {
    if (!sb) { S.demo = true; S.cities = demo(); paint(); return Promise.resolve(); }
    return sb.auth.getSession().then(function (s) {
      S.login = !!(s.data && s.data.session);
      return rpc('city_list2').then(function (c) {
        S.demo = false; S.cities = coinFix(c || []);
        if (!S.login) return;
        return Promise.all([rpc('city_mine').catch(function () { return []; }), rpc('war_now').catch(function () { return []; }), rpc('coup_now').catch(function () { return []; }), rpc('me_food').catch(function () { return []; }), rpc('city_begs').catch(function () { return []; })])
          .then(function (r) { S.mine = (r[0] || [])[0] || null; S.wars = r[1] || []; S.coup = (r[2] || [])[0] || null; S.me = (r[3] || [])[0] || null; S.begs = r[4] || []; });
      }).then(function () { return rpc('city_events').then(function (e) { S.events = e || []; }).catch(function () {}); })
        .catch(function () { S.demo = true; S.cities = demo(); });
    }).then(paint);
  }

  // ---------- painting ----------
  var tab = 'mine';
  function paint() {
    if (window.CityWorld && S.cities.length) CityWorld.setCities(S.cities);
    $('cBank').textContent = '🏦 ' + (S.mine ? fmt(S.mine.coins) : '—'); $('cSafe').textContent = '🔐 ' + (S.mine ? fmt(S.mine.safe) : '—');
    paintMine(); paintCities(); if (!(BT && document.getElementById('battle') && S.wars.some(function (w) { return w.id === BT.war && Date.now() < Date.parse(w.ends_at); }))) paintWar(); paintSafe(); paintHeist(); paintCoup(); paintNews();
    autoPlay();
  }
  function warnBox() {
    if (S.demo) return '<div class="card" style="border:2px dashed #f59e0b"><b>⚠️ ' + T('دي مدن تجربة', 'These are example cities') + '</b><div class="mute">' + T('جزء السيرفر بتاع المدن والحروب لسه ما اتركبش، فده شكل الخريطة والحركات بس. أول ما يتركب، الأرقام هتبقى حقيقية.', 'The server part for cities and wars is not installed yet, so this shows only the map and the animations. Once installed the numbers are real.') + '</div><div class="row" style="margin-top:8px"><button class="b" data-demo="war">⚔️ ' + T('شوف شكل الحرب', 'See a war') + '</button></div></div>';
    if (!S.login) return '<div class="card"><b>🔑 ' + T('سجّل دخول عشان تدخل مدينة', 'Sign in to join a city') + '</b></div>';
    return '';
  }
var LOOK = { classic: ['كلاسيك', 'Classic'], sand: ['رملي', 'Sand'], modern: ['حديث', 'Modern'], royal: ['ملكي', 'Royal'], neon: ['نيون', 'Neon'], garden: ['جناين', 'Garden'] };
  function econBar(e) { var c = e >= 70 ? '#22c55e' : e >= 40 ? '#f59e0b' : '#ef4444'; return '<div style="background:#0f172a;border-radius:99px;height:10px;overflow:hidden"><i style="display:block;height:100%;width:' + e + '%;background:' + c + '"></i></div>'; }
  function econWord(e) { return e >= 70 ? T('اقتصاد قوي 📈', 'Strong economy 📈') : e >= 40 ? T('اقتصاد متوسط', 'Average economy') : T('اقتصاد واقع 📉', 'Falling economy 📉'); }
  function money(c, n) { return fmt(Math.round((n || 0) * (c.rate || 1))) + ' ' + esc(c.coin_icon || '🪙') + ' ' + esc(c.coin_name || ''); }
  function paintMine() {
    var p = $('p-mine'), m = S.mine, me = S.me;
    var food = me ? '<div class="card"><h3>🍞 ' + T('أكلك', 'Your food') + ': ' + fmt(me.food) + '</h3><div class="mute">' + T('بتاكل 100 في اليوم. من غير أكل ماتقدرش تحارب ولا تسرق ولا تعمل انقلاب.', 'You eat 100 a day. With no food you cannot fight, rob or vote.') + (me.food < 100 ? ' <b style="color:#f87171">' + T('انت جعان!', 'You are hungry!') + '</b>' : '') + '</div>' +
      '<div class="row" style="margin-top:8px">' + (m ? '<button class="b g" id="feed"' + (me.can_feed ? '' : ' disabled') + '>🥖 ' + T('كُل من مخزن المدينة (150)', 'Eat from the city store (150)') + '</button>' : '') + '<input id="fBuy" type="number" min="1" placeholder="' + T('كام عملة', 'Coins') + '"><button class="b" id="fBuyB">🛒 ' + T('اشتري أكل (1 = 2)', 'Buy food (1 = 2)') + '</button></div></div>' : '';
    var poor = me && me.coins < 20 ? '<div class="card" style="border:2px solid #f59e0b"><h3>🥺 ' + T('مفلس؟', 'Broke?') + '</h3><div class="mute">' + T('اشحت: خزينة مدينتك تديك لحد 30، وطلبك بيظهر لأهل مدينتك يوم كامل عشان يساعدوك. أو روح مدينة تانية اقتصادها أحسن.', 'Beg: your city treasury gives you up to 30, and your request shows to your city for a day so others can help. Or move to a city with a better economy.') + '</div><button class="b p" id="beg" style="width:100%;margin-top:8px">🥺 ' + T('اشحت', 'Beg') + '</button></div>' : '';
    if (!m) { p.innerHTML = warnBox() + food + poor + '<div class="card"><h3>🏙️ ' + T('انت لسه مش في مدينة', 'You are not in a city yet') + '</h3><div class="mute">' + T('اختار مدينة من «المدن». كل مدينة بتبدأ صغيرة، ولما يبقى فيها 25 لاعب بيبقى ليها جيش. أو اعمل مدينتك بـ 100 عملة.', 'Pick a city in "Cities". Every city starts small and gets an army at 25 players. Or make your own for 100 coins.') + '</div><div class="row" style="margin-top:10px"><input id="newName" maxlength="24" placeholder="' + T('اسم مدينتك', 'Your city\'s name') + '"><button class="b p" id="mkCity">🏗️ ' + T('اعمل مدينتي (100)', 'Make my city (100)') + '</button></div></div>'; bind(); return; }
    var c = S.cities.find(function (x) { return x.id === m.id; }) || {}, cm = Object.assign({}, c, m);
    var h = warnBox() + '<div class="card"><h3>' + (TER[c.terrain] || '🏙️') + ' ' + esc(m.name) + (m.i_run ? ' · 👑 ' + T('انت الحاكم', 'You rule it') : '') + '</h3>' +
      '<div class="mute">' + T('الحاكم: ', 'Ruler: ') + esc(m.owner || '—') + (m.occupied_by ? ' · 🏴 ' + T('محتلة من ', 'occupied by ') + esc(m.occupied_by) : '') + '</div>' +
      '<div style="margin:10px 0 4px;display:flex;justify-content:space-between"><b>' + econWord(m.econ) + '</b><span class="mute">' + m.econ + '/100</span></div>' + econBar(m.econ) +
      '<div class="mute" style="margin-top:6px">' + esc(m.coin_icon) + ' ' + T('عملة المدينة: ', 'City coin: ') + '<b>' + esc(m.coin_name) + '</b> · 1 DINO = ' + m.rate + ' ' + esc(m.coin_name) + ' · ' + T('الضريبة ', 'Tax ') + m.tax + '% ' + T('في الأسبوع', 'a week') + '</div>' +
      '<div class="stat" style="margin-top:10px"><div><b>' + fmt(m.members) + '/' + m.cap + '</b><span>' + T('لاعيبة', 'players') + '</span></div><div><b>' + m.houses + '</b><span>🏠 ' + T('بيوت', 'houses') + '</span></div><div><b>' + fmt(c.food) + '</b><span>🍞 ' + T('أكل المدينة', 'city food') + '</span></div><div><b>' + money(cm, m.treasury) + '</b><span>' + T('الخزينة', 'treasury') + '</span></div>' +
      (m.members >= 25 ? '<div><b>' + fmt(m.soldiers) + '</b><span>🪖 ' + T('عساكر', 'soldiers') + '</span></div><div><b>' + fmt(c.tanks) + '</b><span>🛡️ ' + T('دبابات', 'tanks') + '</span></div><div><b>' + fmt(m.power) + '</b><span>⚔️ ' + T('القوة', 'power') + '</span></div>' : '<div style="grid-column:span 2"><b>🪖 ' + (25 - m.members) + '</b><span>' + T('لاعيبة كمان ويبقى للمدينة جيش', 'more players and the city gets an army') + '</span></div>') +
      '<div><b>' + money(cm, m.coins) + '</b><span>🏦 ' + T('فلوسك', 'your money') + '</span></div></div>' +
      '<div class="row" style="margin-top:10px"><input id="don" type="number" min="1" placeholder="' + T('كام عملة', 'How many coins') + '"><button class="b g" id="donB">🤝 ' + T('ادعم مدينتك', 'Give to your city') + '</button></div></div>' + food + poor;
    if (S.begs.length) h += '<div class="card"><h3>🤲 ' + T('ناس من مدينتك محتاجة', 'People in your city need help') + '</h3>' + S.begs.map(function (b) { return '<div class="ev"><span><b>' + esc(b.username) + '</b> <small class="mute">' + T('خد ', 'got ') + fmt(b.got) + '</small></span><button class="b g" data-give="' + b.id + '">🤲 ' + T('ادّيله 20', 'Give 20') + '</button></div>'; }).join('') + '</div>';
    if (m.i_run) h += '<div class="card"><h3>👑 ' + T('حكم المدينة', 'Running the city') + '</h3><div class="mute">' + T('الحاكم بيحط بيوت أو يشيلها، ويرفع الضريبة أو يقللها، ويختار اسم المدينة وشكلها وعملتها. الباقي (الأكل والجيش والاقتصاد) بيمشي لوحده. كل بيت بيزرع 50 أكل في اليوم وبيوسّع المدينة لاعيبة أكتر.', 'The ruler places or removes houses, raises or lowers the tax, and picks the city\'s name, look and coin. The rest (food, army, economy) runs by itself. Every house grows 50 food a day and makes room for more players.') + '</div>' +
      '<div class="row" style="margin-top:8px"><button class="b g" data-house="1">🏠 + ' + T('بيت', 'house') + ' (200)</button><button class="b" data-house="-1">🏚️ − ' + T('بيت', 'house') + ' (+100)</button></div>' +
      '<div class="row" style="margin-top:8px"><span>💸 ' + T('الضريبة', 'Tax') + ' <b id="taxV">' + m.tax + '</b>%</span><input id="tax" type="range" min="0" max="20" value="' + m.tax + '" style="flex:2"><button class="b" id="taxB">✓</button></div>' +
      '<div class="mute">' + T('ضريبة عالية = خزينة أغنى بس الناس بتزعل (وممكن تعمل انقلاب أو تمشي).', 'High tax = a richer treasury, but people get upset (and may stage a coup or leave).') + '</div>' +
      '<details style="margin-top:8px"><summary>🎨 ' + T('الاسم والشكل والعملة', 'Name, look and coin') + '</summary><div class="row" style="margin-top:8px">' + (m.is_main ? '' : '<input id="stName" maxlength="24" value="' + esc(m.name) + '">') +
      '<select id="stLook">' + Object.keys(LOOK).map(function (k) { return '<option value="' + k + '"' + (k === m.look ? ' selected' : '') + '>' + LOOK[k][EN ? 1 : 0] + '</option>'; }).join('') + '</select></div>' +
      '<div class="row" style="margin-top:8px"><input id="stCoin" maxlength="14" value="' + esc(m.coin_name) + '" placeholder="' + T('اسم العملة', 'Coin name') + '"><input id="stIcon" maxlength="4" value="' + esc(m.coin_icon) + '" style="max-width:70px;text-align:center"><button class="b p" id="stB">💾</button></div></details></div>';
    p.innerHTML = h; bind();
  }
  function paintCities() {
    var p = $('p-cities'), m = S.mine, run = m && m.i_run;
    var h = warnBox() + '<div class="card"><h3>🗺️ ' + T('كل المدن', 'All cities') + '</h3><div class="mute">' + T('مش عاجبك اقتصاد مدينتك؟ روح مدينة تانية.', 'Unhappy with your city\'s economy? Move to another.') + '</div>';
    S.cities.forEach(function (c) {
      var mineC = m && m.id === c.id;
      h += '<div class="city"><div style="font-size:26px">' + (TER[c.terrain] || '🏙️') + '</div><div class="n"><b>' + esc(c.name) + (c.is_main ? ' ⭐' : '') + (mineC ? ' · ' + T('مدينتك', 'yours') : '') + '</b><span class="mute">👑 ' + esc(c.owner || T('من غير حاكم', 'no ruler')) + ' · 👥 ' + c.members + '/' + c.cap + ' · ' + esc(c.coin_icon || '') + ' ' + (c.econ >= 70 ? '📈' : c.econ >= 40 ? '➖' : '📉') + ' ' + c.econ + (c.members >= 25 ? ' · ⚔️ ' + fmt(c.power) : '') + (c.occupied_by ? ' · 🏴 ' + esc(c.occupied_by) : '') + (c.at_war ? ' · 🔥 ' + T('في حرب', 'at war') : '') + '</span></div>' +
        '<button class="b" data-look="' + c.id + '">👀</button>' + (!mineC && S.login && !S.demo ? '<button class="b" data-join="' + c.id + '">' + T('انقل', 'Move') + '</button>' : '') +
        (run && !mineC ? '<button class="b r" data-war="' + c.id + '">⚔️</button>' : '') + '</div>';
    });
    h += '</div>';
    if (run) h += '<div class="card mute">⚔️ ' + T('الحرب بتتعلن قبلها من 2 لـ 5 أيام وكل اللاعيبة بيجيلهم إشعار. آخرك حرب واحدة في الأسبوع و3 في الشهر. لو المدينة اللي بتطلب عليها حرب عندها حرب خلاص، حربهم بتكمل وطلبك انت اللي بيتلغي.', 'Wars are announced 2–5 days before and every player gets a notification. At most one war a week and 3 a month. If the city you ask already has a war, theirs goes on and your request is cancelled.') + '</div>';
    p.innerHTML = h; bind();
  }
  function paintWar() {
    var p = $('p-war'), h = warnBox(), now = Date.now();
    if (!S.wars.length) h += '<div class="card mute">' + T('مفيش حروب دلوقتي.', 'No wars right now.') + '</div>';
    S.wars.forEach(function (w) {
      var s = Date.parse(w.starts_at), e = Date.parse(w.ends_at), live = w.status === 'on' && now >= s && now < e;
      h += '<div class="card"><h3>⚔️ ' + esc(w.a_name) + ' × ' + esc(w.b_name) + '</h3>';
      if (w.status === 'asked') h += '<div class="mute">' + T('طلب حرب — مستني رد ', 'War asked — waiting for ') + esc(w.b_name) + '</div>' + (w.i_answer ? '<div class="row" style="margin-top:8px"><button class="b r" data-ans="' + w.id + '" data-yes="1">⚔️ ' + T('موافق — يلا حرب', 'Yes — war') + '</button><button class="b" data-ans="' + w.id + '" data-yes="0">🕊️ ' + T('لأ', 'No') + '</button></div>' : '');
      else if (w.status === 'on' && now < s) h += '<div class="mute">📅 ' + T('الحرب هتبدأ ', 'The war starts ') + when(s) + ' · ' + T('20 دقيقة', '20 minutes') + '</div><div class="timer" data-cd="' + s + '"></div>';
      else if (live) h += '<div class="stat"><div><b>' + fmt(w.a_pts + w.a_power) + '</b><span>' + esc(w.a_name) + '</span></div><div><b>' + fmt(w.b_pts + w.b_power) + '</b><span>' + esc(w.b_name) + '</span></div></div>' + (w.a_armed || w.b_armed ? '<div class="mute">✊ ' + T('الناس في ', 'The people of ') + esc(w.a_armed ? w.a_name : w.b_name) + T(' اتسلحوا — جيشهم أضعف', ' took up arms — their army is weaker') + '</div>' : '') + '<div class="timer" data-cd="' + e + '"></div>' + (w.my_side ? '<canvas id="battle" data-war="' + w.id + '"></canvas><div class="mute">' + T('دوس على عساكر العدو! كل ضربة بتزوّد قوة مدينتك.', 'Tap the enemy soldiers! Every hit adds to your city\'s power.') + '</div>' : '');
      else if (w.status === 'on' && now >= e) h += '<button class="b p" data-end="' + w.id + '">🏁 ' + T('شوف مين كسب', 'See who won') + '</button>';
      else if (w.status === 'cancelled') h += '<div class="mute">❌ ' + T('اتلغت: ', 'Cancelled: ') + ({ THEY_BUSY: T('المدينة دي كان عندها حرب — حربهم كملت', 'that city already had a war — theirs went on'), THEY_WEEK: T('عندهم حرب في نفس الأسبوع', 'they have a war that week'), THEY_MONTH: T('عملوا 3 حروب الشهر ده', 'they had 3 wars this month'), NO_ANSWER: T('محدش رد في 24 ساعة', 'no answer in 24 hours'), PEACE: T('وقّعوا سلام 🕊️', 'they signed peace 🕊️') }[w.why] || '') + '</div>';
      else if (w.status === 'done') h += '<div class="mute">' + (w.winner ? '🏆 ' + T('كسبت ', 'Won: ') + esc(w.winner === w.a ? w.a_name : w.b_name) + ' · ' + T('خدت ', 'took ') + fmt(w.loot) + T(' عملة واحتلت التانية', ' coins and occupied the other') : T('تعادل', 'A draw')) + '</div>';
      h += '</div>';
    });
    p.innerHTML = h; bind(); battle();
  }
  function paintSafe() {
    var p = $('p-safe'), m = S.mine;
    p.innerHTML = warnBox() + '<div class="card"><h3>🔐 ' + T('الخزنة اللي في بيتك', 'The safe in your house') + '</h3><div class="mute">' + T('الفلوس اللي في البنك ممكن تتسرق (حرب أو سرقة بنك). اللي في الخزنة محدش يقدر ياخدها — بتتقفل بكود سري انت بس اللي تعرفه. 5 محاولات غلط = الخزنة تتقفل 10 دقايق.', 'Money in the bank can be stolen (a war or a bank heist). Money in your safe cannot — it is locked with a secret code only you know. 5 wrong tries lock it for 10 minutes.') + '</div>' +
      '<div class="stat" style="margin:10px 0"><div><b>' + (m ? fmt(m.coins) : '—') + '</b><span>🏦 ' + T('في البنك', 'in the bank') + '</span></div><div><b>' + (m ? fmt(m.safe) : '—') + '</b><span>🔐 ' + T('في الخزنة', 'in the safe') + '</span></div></div>' +
      (m && !m.has_code ? '<div class="row"><input id="sNew" inputmode="numeric" maxlength="8" placeholder="' + T('كود جديد (4–8 أرقام)', 'New code (4–8 digits)') + '"><button class="b p" id="sSet">🔑 ' + T('اعمل الكود', 'Set the code') + '</button></div>' :
        '<div class="row"><input id="sAmt" type="number" min="1" placeholder="' + T('كام', 'How much') + '"><button class="b g" id="sPut">⬇️ ' + T('حط في الخزنة', 'Put in') + '</button></div><div class="row" style="margin-top:8px"><input id="sCode" inputmode="numeric" maxlength="8" type="password" placeholder="' + T('الكود', 'Code') + '"><button class="b" id="sTake">⬆️ ' + T('طلّع للبنك', 'Take out') + '</button></div><details style="margin-top:8px"><summary class="mute">' + T('غيّر الكود', 'Change the code') + '</summary><div class="row" style="margin-top:6px"><input id="sOld" inputmode="numeric" type="password" maxlength="8" placeholder="' + T('القديم', 'Old') + '"><input id="sNew" inputmode="numeric" maxlength="8" placeholder="' + T('الجديد', 'New') + '"><button class="b" id="sSet">🔑</button></div></details>') + '</div>';
    bind();
  }
  var H = null;   // the heist in progress
  function paintHeist() {
    var p = $('p-heist');
    if (H) return;
    p.innerHTML = warnBox() + '<div class="card"><h3>🏦 ' + T('سرقة البنك', 'Bank heist') + '</h3><div class="mute">' + T('هتظهرلك 200 حرف. لازم تكتبهم صح في 30 ثانية. لو نجحت بتاخد نص فلوس البنك بتاعة لاعيبة المدينة دي — النص بس، والنص التاني بيتحمى للأبد (حتى لو سرقتهم تاني، مش هتاخد غير نص الفلوس الجديدة اللي كسبوها بعد كده). اللي في الخزن محدش يقدر يلمسه. ممنوع اللصق، والكتابة الأسرع من البني آدم بتتلغي. كل مدينة تتسرق مرة كل 12 ساعة، وانت تسرق مرة كل 6 ساعات.', 'You get 200 letters. Type them right in 30 seconds. Win and you take half the bank money of that city\'s players — only half: the other half is protected for good (rob them again and you only get half of what they earned since). Safes are untouchable. No pasting, and typing faster than a human is void. A city can be robbed once every 12 hours, you once every 6 hours.') + '</div>' +
      '<div class="row" style="margin-top:10px"><select id="hCity">' + S.cities.filter(function (c) { return !S.mine || c.id !== S.mine.id; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select><button class="b p" id="hGo">🕶️ ' + T('ابدأ', 'Start') + '</button></div></div>';
    bind();
  }
  function heistRun(d) {
    H = { id: d.id, txt: d.txt, t0: Date.now() };
    var p = $('p-heist');
    p.innerHTML = '<div class="card"><div class="timer" id="hT">30</div><div class="mute">💰 ' + T('تقدر تاخد لحد: ', 'You can take up to: ') + fmt(d.bank) + '</div><div id="heistTxt"></div><input id="heistIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" dir="rtl"><button class="b p" id="hDone" style="width:100%;margin-top:8px">✅ ' + T('خلصت', 'Done') + '</button></div>';
    var inp = $('heistIn'), box = $('heistTxt');
    var draw = function () { var v = inp.value, h = ''; for (var i = 0; i < H.txt.length; i++) { var ch = esc(H.txt[i]); h += i < v.length ? (v[i] === H.txt[i] ? '<span class="ok">' + ch + '</span>' : '<span class="bad">' + ch + '</span>') : ch; } box.innerHTML = h; };
    var no = function (e) { e.preventDefault(); note(T('ممنوع اللصق 😄 — اكتب بإيدك', 'No pasting 😄 — type it')); };
    ['paste', 'drop', 'contextmenu', 'copy', 'cut'].forEach(function (k) { inp.addEventListener(k, no); box.addEventListener(k, no); });
    var prev = '';
    inp.addEventListener('beforeinput', function (e) { if (/^insertFrom|insertReplacementText/.test(e.inputType || '') || (e.data && e.data.length > 2)) no(e); });
    inp.oninput = function () { if (inp.value.length - prev.length > 2) { inp.value = prev; note(T('ممنوع اللصق 😄 — اكتب بإيدك', 'No pasting 😄 — type it')); } prev = inp.value; draw(); if (inp.value === H.txt) finish(); };
    draw(); inp.focus();
    var tm = setInterval(function () { if (!H) return clearInterval(tm); var left = 30 - Math.floor((Date.now() - H.t0) / 1000); $('hT').textContent = Math.max(0, left); if (left <= 0) { clearInterval(tm); finish(); } }, 250);
    $('hDone').onclick = finish;
    function finish() {
      if (!H || H.sent) return; H.sent = 1; clearInterval(tm);
      rpc('heist_finish', { p_id: H.id, p_typed: inp.value }).then(function (loot) { var bad = { '-1': ERR.TOO_SLOW, '-2': ERR.TYPO, '-3': ['كتبت أسرع من أي بني آدم — السرقة اتلغت 🤖', 'Faster than any human — the heist is void 🤖'], '-4': ERR.CITY_COOLDOWN }[loot]; note(bad ? '❌ ' + T(bad[0], bad[1]) : '💰 ' + T('نجحت! خدت ', 'You did it! You took ') + fmt(loot)); }).catch(function (e) { note(errText(e)); })
        .then(function () { H = null; refresh(); });
    }
  }
  function paintCoup() {
    var p = $('p-coup'), m = S.mine, k = S.coup;
    var h = warnBox() + '<div class="card"><h3>✊ ' + T('الانقلاب', 'Coup') + '</h3><div class="mute">' + T('لو الحاكم زعّل الناس، أي حد في المدينة يبدأ انقلاب. لو نص المدينة (3 على الأقل) وافقوا في 24 ساعة، الحاكم يمشي واللي بدأ الانقلاب يحكم. ولو المدينة محتلة، الانقلاب بيحررها. ولو المدينة محاصرة والأكل خلص، الناس بتقوم على الحاكم لوحدها.', 'If the ruler upsets people, anyone in the city can start a coup. If half the city (at least 3) agrees within 24 hours, the ruler is out and the one who started it rules. In an occupied city a coup frees it. Under siege with no food, the people rise up by themselves.') + '</div>';
    if (k) h += '<div class="stat" style="margin:10px 0"><div><b>' + k.votes + '/' + k.need + '</b><span>' + T('موافقين', 'agree') + '</span></div><div><b>' + esc(k.leader) + '</b><span>' + T('قايد الانقلاب', 'leader') + '</span></div></div>' + (k.i_voted ? '<div class="mute">✅ ' + T('انت وافقت', 'You agreed') + '</div>' : '<button class="b r" id="cVote" style="width:100%">✊ ' + T('أنا معاكم', 'I am with you') + '</button>');
    else if (m && !m.i_run) h += '<button class="b r" id="cStart" style="width:100%;margin-top:10px">✊ ' + T('ابدأ انقلاب على ', 'Start a coup against ') + esc(m.owner || '') + '</button>';
    else if (m && m.i_run) h += '<div class="mute" style="margin-top:8px">👑 ' + T('انت الحاكم — خلّي الناس مبسوطة 😉', 'You rule — keep people happy 😉') + '</div>';
    p.innerHTML = h + '</div>'; bind();
  }
  var KIND = { revolt: ['✊ الناس قامت على الحاكم', '✊ The people rose against the ruler'], war_set: ['⚔️ حرب اتعلنت', '⚔️ War announced'], war_won: ['🏆 حرب خلصت', '🏆 A war ended'], war_cancel: ['❌ حرب اتلغت', '❌ A war was cancelled'],
    elected: ['🗳️ الناس اختارت حاكم', '🗳️ The people chose a ruler'], treaty: ['🤝 معاهدة اتوقّعت', '🤝 A treaty was signed'], treaty_end: ['📄 معاهدة خلصت', '📄 A treaty ended'], trade: ['📦 تجارة بين دولتين', '📦 Two countries traded'] };
  function paintNews() {
    var p = $('p-news'), h = warnBox() + '<div class="card"><h3>📰 ' + T('اللي حصل', 'What happened') + '</h3>';
    if (!S.events.length) h += '<div class="mute" style="margin-top:8px">' + T('لسه مفيش أحداث.', 'Nothing yet.') + '</div>';
    S.events.forEach(function (e, i) { var k = KIND[e.kind]; if (!k) return; var extra = e.kind === 'war_set' ? ' — ' + esc(e.info.a) + ' × ' + esc(e.info.b) + ' · ' + when(e.info.at) : e.kind === 'war_won' ? ' — ' + esc(e.info.a) + T(' كسبت ', ' beat ') + esc(e.info.b) : e.kind === 'war_cancel' ? ' — ' + esc(e.info.a) + ' × ' + esc(e.info.b) : e.kind === 'revolt' ? ' — ' + esc(e.info.old || '') + ' ⟶ ' + esc(e.info.new || '') : e.kind === 'elected' ? ' — 👑 ' + esc(e.info.who || '') + ' (' + fmt(e.info.votes) + T(' صوت', ' votes') + ')' : e.kind === 'treaty' || e.kind === 'treaty_end' ? ' — ' + ({ peace: T('سلام', 'peace'), trade: T('تجارة', 'trade'), ally: T('تحالف', 'alliance') }[e.info.kind] || '') + T(' مع ', ' with ') + esc(e.info.with || '') : e.kind === 'trade' ? ' — 🍞 ' + fmt(e.info.food) + ' ⇄ 🏦 ' + fmt(e.info.coins) + ' · ' + esc(e.info.with || '') : e.info && e.info.by ? ' — ' + esc(e.info.by) : '';
      h += '<div class="ev"><span><b>' + k[EN ? 1 : 0] + '</b> · ' + esc(e.city) + extra + '<br><small class="mute">' + when(e.at) + '</small></span><button class="b" data-ev="' + i + '">▶️</button></div>'; });
    p.innerHTML = h + '</div>'; bind();
  }
  function cityId(name) { var c = S.cities.find(function (x) { return x.name === name; }); return c && c.id; }
  function playEvent(e) {
    if (!window.CityWorld) return; var id = cityId(e.city); if (!id) return;
    CityWorld.focus(id);
    if (e.kind === 'war_set' || e.kind === 'war_won') { var a = cityId(e.info.a), b = cityId(e.info.b); if (a && b) { CityWorld.overview(); CityWorld.war(a, b); } }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  var played = {};
  function autoPlay() {   // something big happened in the last 10 minutes: play it once
    var e = S.events.find(function (x) { return Date.now() - Date.parse(x.at) < 6e5 && x.kind === 'war_won'; });
    if (!e) return; var k = e.city + e.at; if (played[k]) return; played[k] = 1; setTimeout(function () { playEvent(e); }, 1200);
  }

  // ---------- the battle (during a live war) ----------
  var BT = null;
  function battle() {
    var cv = document.getElementById('battle'); if (BT) { BT.stop = 1; BT = null; } if (!cv) return;
    var war = +cv.getAttribute('data-war'), g = cv.getContext('2d'), W, H2, hits = 0, sent = 0, foes = [], fx = [], last = performance.now();
    function size() { W = cv.clientWidth; H2 = cv.clientHeight; cv.width = W * 2; cv.height = H2 * 2; g.setTransform(2, 0, 0, 2, 0, 0); } size();
    BT = { stop: 0, war: war };
    var me = BT;
    cv.onpointerdown = function (e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (var i = foes.length - 1; i >= 0; i--) { var f = foes[i]; if (Math.hypot(f.x - x, f.y - y) < 26) { foes.splice(i, 1); hits++; fx.push({ x: x, y: y, t: 0 }); try { navigator.vibrate && navigator.vibrate(15); } catch (er) {} return; } } };
    var send = setInterval(function () { if (me.stop) return clearInterval(send); if (hits > sent) { var n = Math.min(3, hits - sent); sent += n; rpc('war_hit', { p_war: war, p_n: n }).catch(function () {}); } }, 2600);
    (function frame(now) {
      if (me.stop || !cv.isConnected) return; var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (Math.random() < dt * 2.2) foes.push({ x: W + 20, y: 60 + Math.random() * (H2 - 90), v: 40 + Math.random() * 60, k: Math.random() < 0.2 ? 'tank' : 'man' });
      g.clearRect(0, 0, W, H2); g.fillStyle = '#3f6212'; g.fillRect(0, H2 * 0.25, W, H2);
      foes.forEach(function (f) { f.x -= f.v * dt; g.font = (f.k === 'tank' ? 34 : 28) + 'px system-ui'; g.textAlign = 'center'; g.fillText(f.k === 'tank' ? '🛡️' : '🪖', f.x, f.y); });
      foes = foes.filter(function (f) { return f.x > -30; });
      fx.forEach(function (f) { f.t += dt; g.globalAlpha = 1 - f.t / 0.5; g.font = '30px system-ui'; g.fillText('💥', f.x, f.y - f.t * 30); g.globalAlpha = 1; }); fx = fx.filter(function (f) { return f.t < 0.5; });
      g.fillStyle = '#fff'; g.font = '900 18px system-ui'; g.textAlign = 'left'; g.fillText('💥 ' + hits, 10, 24);
      requestAnimationFrame(frame);
    })(last);
  }

  // ---------- buttons ----------
  function val(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function bind() {
    document.querySelectorAll('[data-demo]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-demo'); if (!window.CityWorld) return; window.scrollTo({ top: 0, behavior: 'smooth' }); if (k === 'war') { CityWorld.overview(); CityWorld.war(1, 4); } }; });
    var mk = $('mkCity'); if (mk) mk.onclick = function () { var n = val('newName'); if (n.length < 2) return note(T('اكتب اسم المدينة', 'Write the city name')); act('city_create', { p_name: n }, T('مدينتك اتعملت! 🏗️', 'Your city is made! 🏗️')); };
    var dn = $('donB'); if (dn) dn.onclick = function () { var n = parseInt(val('don'), 10); if (!(n > 0)) return; act('city_donate', { p_amount: n }, T('شكراً! المدينة اتدعمت 🤝', 'Thanks! 🤝')).catch(function () {}); };
    document.querySelectorAll('[data-look]').forEach(function (b) { b.onclick = function () { if (window.CityWorld) { CityWorld.focus(+b.getAttribute('data-look')); window.scrollTo({ top: 0, behavior: 'smooth' }); } }; });
    document.querySelectorAll('[data-join]').forEach(function (b) { b.onclick = function () { act('city_join', { p_city: +b.getAttribute('data-join') }, T('دخلت المدينة ✓', 'You joined ✓')); }; });
    document.querySelectorAll('[data-war]').forEach(function (b) { b.onclick = function () {
      var d = parseInt(prompt(T('الحرب تبدأ بعد كام يوم؟ (من 2 لـ 5) — كل اللاعيبة هيجيلهم إشعار', 'Start the war in how many days? (2 to 5) — every player gets a notification'), '3'), 10);
      if (!(d >= 2 && d <= 5)) return; act('war_ask', { p_city: +b.getAttribute('data-war'), p_days: d }, function (r) { return r === 'THEY_BUSY' ? T('❌ المدينة دي عندها حرب — حربهم بتكمل وطلبك اتلغى', '❌ That city already has a war — theirs goes on, yours is cancelled') : r === 'THEY_WEEK' ? T('❌ عندهم حرب في نفس الأسبوع — اتلغى', '❌ They have a war that week — cancelled') : r === 'THEY_MONTH' ? T('❌ عملوا 3 حروب الشهر ده — اتلغى', '❌ They had 3 wars this month — cancelled') : T('طلب الحرب اتبعت ⚔️', 'War asked ⚔️'); }).catch(function () {}); }; });
    document.querySelectorAll('[data-ans]').forEach(function (b) { b.onclick = function () { act('war_answer', { p_war: +b.getAttribute('data-ans'), p_yes: b.getAttribute('data-yes') === '1' }, '✅'); }; });
    document.querySelectorAll('[data-end]').forEach(function (b) { b.onclick = function () { act('war_end', { p_war: +b.getAttribute('data-end') }, '🏁'); }; });
    document.querySelectorAll('[data-house]').forEach(function (b) { b.onclick = function () { act('city_houses', { p_delta: +b.getAttribute('data-house') }, function (n) { return '🏠 ' + n; }).catch(function () {}); }; });
    var tx = $('tax'); if (tx) tx.oninput = function () { $('taxV').textContent = tx.value; };
    var txb = $('taxB'); if (txb) txb.onclick = function () { act('city_tax', { p_tax: +$('tax').value }, '💸 ✓').catch(function () {}); };
    var stb = $('stB'); if (stb) stb.onclick = function () { act('city_style', { p_name: val('stName') || null, p_look: val('stLook'), p_coin: val('stCoin'), p_icon: val('stIcon') }, '🎨 ✓').catch(function () {}); };
    var fd = $('feed'); if (fd) fd.onclick = function () { act('food_from_city', {}, function (n) { return '🥖 +' + n; }).catch(function () {}); };
    var fb = $('fBuyB'); if (fb) fb.onclick = function () { var n = parseInt(val('fBuy'), 10); if (n > 0) act('food_buy', { p_coins: n }, function (f) { return '🍞 ' + fmt(f); }).catch(function () {}); };
    var bg = $('beg'); if (bg) bg.onclick = function () { act('city_beg', {}, function (n) { return n > 0 ? '🥺 ' + T('الخزينة ادّتك ', 'The treasury gave you ') + n : T('الخزينة فاضية — طلبك ظهر لأهل مدينتك', 'The treasury is empty — your request shows to your city'); }).catch(function () {}); };
    document.querySelectorAll('[data-give]').forEach(function (b) { b.onclick = function () { act('city_give', { p_beg: +b.getAttribute('data-give'), p_n: 20 }, '🤲 ✓').catch(function () {}); }; });
    var ss = $('sSet'); if (ss) ss.onclick = function () { act('safe_code', { p_old: val('sOld') || null, p_new: val('sNew') }, T('الكود اتحفظ 🔑 — متنساهوش!', 'Code saved 🔑 — do not forget it!')); };
    var sp = $('sPut'); if (sp) sp.onclick = function () { var n = parseInt(val('sAmt'), 10); if (n > 0) act('safe_put', { p_amount: n }, T('اتحطت في الخزنة 🔐', 'In the safe 🔐')); };
    var st = $('sTake'); if (st) st.onclick = function () { var n = parseInt(val('sAmt'), 10); if (!(n > 0)) return; rpc('safe_take', { p_amount: n, p_code: val('sCode') }).then(function (r) { var x = (r || [])[0] || {}; note(x.res === 'ok' ? T('طلعت للبنك ✓', 'Moved to the bank ✓') : x.res === 'locked' ? T('الخزنة مقفولة 10 دقايق', 'The safe is locked for 10 minutes') : x.res === 'wrong' ? T('الكود غلط', 'Wrong code') : T('مفيش كده في الخزنة', 'Not that much in the safe')); refresh(); }).catch(function (e) { note(errText(e)); }); };
    var hg = $('hGo'); if (hg) hg.onclick = function () { rpc('heist_start', { p_city: +val('hCity') }).then(function (r) { var d = (r || [])[0]; if (d) heistRun(d); }).catch(function (e) { note(errText(e)); }); };
    var cs = $('cStart'); if (cs) cs.onclick = function () { if (confirm(T('تبدأ انقلاب؟', 'Start a coup?'))) act('coup_start', {}, '✊'); };
    var cvb = $('cVote'); if (cvb) cvb.onclick = function () { act('coup_vote', { p_coup: S.coup.id }, function (r) { return r === 'won' ? T('✊ الانقلاب نجح!', '✊ The coup won!') : '✊ ' + r; }); };
    document.querySelectorAll('[data-ev]').forEach(function (b) { b.onclick = function () { playEvent(S.events[+b.getAttribute('data-ev')]); }; });
  }
  // countdowns
  setInterval(function () { document.querySelectorAll('[data-cd]').forEach(function (e) { var s = Math.max(0, Math.floor((+e.getAttribute('data-cd') - Date.now()) / 1000)); var d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; e.textContent = (d ? d + T(' يوم ', 'd ') : '') + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }); }, 1000);
  $('tabs').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tab = b.getAttribute('data-p'); [].forEach.call($('tabs').children, function (x) { x.classList.toggle('on', x === b); }); ['mine', 'cities', 'war', 'safe', 'heist', 'coup', 'vote', 'ties', 'fx', 'news', 'chat'].forEach(function (k) { $('p-' + k).hidden = k !== tab; }); if (tab === 'chat' && window.CityChat) CityChat.show(); nations(); };
  // V05: elections, relations and the exchange draw and refresh themselves while their tab is open
  var live = null;
  function nations() {
    if (live) { live.stop(); live = null; }
    if (tab === 'vote' && window.DSNations) live = DSNations.elections($('p-vote'), { city: S.mine ? S.mine.id : null });
    else if (tab === 'ties' && window.DSNations) live = DSNations.world($('p-ties'), { war: function () { $('tabs').querySelector('[data-p=cities]').click(); note(T('اختار الدولة ودوس ⚔️', 'Pick the country and tap ⚔️')); } });
    else if (tab === 'fx' && window.DSFx) DSFx.mount($('p-fx'));
  }
  window.DS_RPC = sb ? rpc : null;
  if (EN) { document.documentElement.dir = 'ltr'; document.documentElement.lang = 'en'; $('mapHint').textContent = 'Drag to turn · tap a city'; document.title = 'City Hall · DINOSPEAR'; [].forEach.call(document.querySelectorAll('[data-t=title]'), function (e) { e.textContent = 'City Hall'; }); var L = ['🏙️ My city', '🗺️ Cities', '⚔️ War', '🔐 Safe', '🏦 Bank heist', '✊ Coup', '🗳️ Elections', '🤝 Relations', '💱 Exchange', '📰 News', '💬 Chat']; [].forEach.call($('tabs').children, function (b, i) { b.textContent = L[i]; }); }
  // the 3D map loads as a module; wait for it
  (function waitMap(n) { if (window.CityWorld) { CityWorld.init($('map'), function (id) { CityWorld.focus(id); var c = S.cities.find(function (x) { return x.id === id; }); if (c) note((TER[c.terrain] || '') + ' ' + c.name + ' · ⚔️ ' + fmt(c.power) + ' · 👥 ' + c.members); }); if (S.cities.length) CityWorld.setCities(S.cities); } else if (n < 200) setTimeout(function () { waitMap(n + 1); }, 50); })(0);
  refresh(); setInterval(function () { if (!document.hidden && !H) refresh(); }, 20000);
  var h0 = location.hash.slice(1), b0 = /^[a-z]+$/.test(h0) && $('tabs').querySelector('[data-p=' + h0 + ']'); if (b0) b0.click();
})();
