/* DINOSPEAR HOW TO PLAY V01 — the first time you open ANY game (one-player, two-player, board, arcade, 3D),
   a short step-by-step tutorial shows up: the goal, two players (if any), the controls for your device, tips.
   It shows once per game (localStorage "ds_howto_seen"); add ?howto=1 to the address to see it again.
   API: DSHowTo.once(key, data) · DSHowTo.show(key, data) · DSHowTo.seen(key) · DSHowTo.reset()
   data = { icon, name:[en,ar], goal:[en,ar], two:[en,ar], keys:[en,ar], touch:[en,ar], tips:[en,ar] } (all optional but name/goal)
   Pages listed in PAGES below get it by themselves — just add <script src=".../assets/js/ds_howto.js" defer>. */
(function () {
  if (window.DSHowTo) return;
  var SK = 'ds_howto_seen';
  function lang() { try { return localStorage.getItem('aser_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
  function T(p) { if (!p) return ''; if (typeof p === 'string') return p; return lang() === 'en' ? p[0] : (p[1] || p[0]); }
  function all() { try { return JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) { return {}; } }
  function seen(k) { return !!all()[k]; }
  function mark(k) { try { var a = all(); a[k] = Date.now(); localStorage.setItem(SK, JSON.stringify(a)); } catch (e) {} }
  var TOUCH = (function () { try { return matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; } catch (e) { return false; } })();
  var FORCE = /[?&]howto=1/.test(location.search);

  var css = '#dsHow{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(3,6,18,.8);font-family:system-ui,Segoe UI,Tahoma,sans-serif;color:#fff;touch-action:manipulation;-webkit-user-select:none;user-select:none;animation:dsHowIn .25s ease-out}' +
    '@keyframes dsHowIn{from{opacity:0}to{opacity:1}}' +
    '#dsHow .hc{position:relative;width:100%;max-width:470px;max-height:90vh;overflow:auto;background:linear-gradient(160deg,#111a33,#0b1022);border:3px solid #fbbf24;border-radius:24px;padding:20px 20px 16px;box-shadow:0 24px 70px #000c;text-align:center}' +
    '#dsHow .hb{display:inline-block;background:#fbbf24;color:#1c1300;font-weight:900;font-size:13px;border-radius:999px;padding:4px 12px;margin-bottom:6px}' +
    '#dsHow .hi{font-size:58px;line-height:1.1;margin:4px 0;animation:dsHowB 1.6s ease-in-out infinite}@keyframes dsHowB{50%{transform:translateY(-5px) scale(1.05)}}' +
    '#dsHow h2{margin:4px 0 8px;font-size:clamp(20px,5.5vw,27px)}' +
    '#dsHow .hp{margin:0;font-size:clamp(15px,4.2vw,18px);line-height:1.75;white-space:pre-line;opacity:.95}' +
    '#dsHow .hs{margin-top:10px;font-size:13.5px;line-height:1.6;opacity:.7;white-space:pre-line;border-top:1px dashed #ffffff33;padding-top:8px}' +
    '#dsHow .hd{display:flex;gap:6px;justify-content:center;margin:14px 0 10px}#dsHow .hd i{width:9px;height:9px;border-radius:50%;background:#ffffff33;transition:.2s}#dsHow .hd i.on{background:#fbbf24;width:24px;border-radius:9px}' +
    '#dsHow .hr{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
    '#dsHow button{border:0;border-radius:14px;padding:12px 22px;font:900 16px system-ui,Segoe UI,Tahoma,sans-serif;cursor:pointer;min-width:110px}' +
    '#dsHow .hn{background:#86efac;color:#052e16}#dsHow .hx{background:#334155;color:#fff}#dsHow .hk{background:transparent;color:#cbd5e1;min-width:0;padding:12px 10px;text-decoration:underline}' +
    // V69: the buttons always stay on screen; on a phone held sideways the card was taller than the screen and 'Next' was cut off
    '#dsHow .hr{position:sticky;bottom:-16px;margin:0 -20px -16px;padding:10px 20px 14px;background:#0b1022}' +
    '@media (max-height:480px){#dsHow{padding:8px}#dsHow .hc{max-width:640px;max-height:calc(100dvh - 16px);padding:10px 18px}#dsHow .hi{font-size:30px;margin:0;animation:none}#dsHow h2{font-size:19px;margin:2px 0}#dsHow .hp{font-size:14.5px;line-height:1.5}#dsHow .hs{margin-top:4px;padding-top:4px;font-size:12px}#dsHow .hd{margin:6px 0}#dsHow .hr{bottom:-10px;margin:0 -18px -10px;padding:6px 18px 10px}#dsHow button{padding:9px 20px;font-size:15px}}';

  var box = null, cur = null;
  function close(done) {
    if (!box) return; box.remove(); box = null; removeEventListener('keydown', onKey, true);
    var c = cur; cur = null; if (c) { mark(c.key); if (c.cb) try { c.cb(done); } catch (e) {} }
  }
  function onKey(e) {
    if (!box) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.code === 'Escape') close(false);
    else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'ArrowLeft' || e.code === 'KeyD' || e.code === 'KeyA') {
      var fwd = e.code === 'Enter' || e.code === 'Space' || (lang() === 'ar' ? (e.code === 'ArrowLeft' || e.code === 'KeyA') : (e.code === 'ArrowRight' || e.code === 'KeyD'));
      go(cur.i + (fwd ? 1 : -1));
    }
  }
  function steps(d) {
    var s = [], ar = lang() === 'ar';
    s.push({ i: d.icon || '🎮', h: (ar ? 'أهلاً في ' : 'Welcome to ') + T(d.name) + '!', p: (ar ? '🎯 الهدف:\n' : '🎯 The goal:\n') + T(d.goal), sub: ar ? 'أول مرة تخشها؟ هنشرحلك في ثواني 👇' : 'First time here? A quick tour 👇' });
    if (d.rules) s.push({ i: '📜', h: ar ? 'القوانين' : 'The rules', p: T(d.rules) });
    if (d.two) s.push({ i: '👥', h: ar ? 'لاعبين على نفس الجهاز' : 'Two players, one device', p: T(d.two) });
    var k = T(d.keys), t = T(d.touch);
    if (k || t) {
      var main = TOUCH ? (t || k) : (k || t), other = TOUCH ? (t ? k : '') : (k ? t : '');
      s.push({ i: TOUCH && t ? '📱' : '⌨️', h: ar ? 'التحكم' : 'Controls', p: main, sub: other ? ((TOUCH ? (ar ? '⌨️ على الكمبيوتر: ' : '⌨️ On a computer: ') : (ar ? '📱 على الموبايل: ' : '📱 On a phone: ')) + other) : '' });
    }
    if (d.tips) s.push({ i: '💡', h: ar ? 'نصايح' : 'Tips', p: T(d.tips) });
    s.push({ i: '🚀', h: ar ? 'جاهز؟' : 'Ready?', p: ar ? 'كده إنت عارف كل حاجة. يلا بينا!' : 'You know everything you need. Let\'s go!' });
    return s;
  }
  function go(i) {
    if (!cur) return; var S = cur.steps; if (i < 0) i = 0; if (i >= S.length) return close(true);
    cur.i = i; var st = S[i], ar = lang() === 'ar', last = i === S.length - 1;
    box.dir = ar ? 'rtl' : 'ltr';
    box.innerHTML = '<div class="hc"><div class="hb"></div><div class="hi"></div><h2></h2><p class="hp"></p><div class="hs"></div><div class="hd"></div><div class="hr"></div></div>';
    box.querySelector('.hb').textContent = (ar ? '📖 شرح اللعبة · ' : '📖 How to play · ') + (i + 1) + '/' + S.length;
    box.querySelector('.hi').textContent = st.i; box.querySelector('h2').textContent = st.h; box.querySelector('.hp').textContent = st.p;
    var sb = box.querySelector('.hs'); if (st.sub) sb.textContent = st.sub; else sb.remove();
    var dots = box.querySelector('.hd'); S.forEach(function (_, j) { var d = document.createElement('i'); if (j === i) d.className = 'on'; dots.appendChild(d); });
    var row = box.querySelector('.hr');
    function btn(cls, txt, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = function (e) { e.stopPropagation(); fn(); }; row.appendChild(b); return b; }
    if (i > 0) btn('hx', ar ? '→ رجوع' : '← Back', function () { go(i - 1); });
    var nb = btn('hn', last ? (ar ? 'يلا نلعب ▶' : 'Let\'s play ▶') : (ar ? 'التالي ←' : 'Next →'), function () { go(i + 1); });
    if (!last) btn('hk', ar ? 'تخطّي الشرح' : 'Skip', function () { close(false); });
    try { nb.focus({ preventScroll: true }); } catch (e) {}
  }
  function show(key, d, cb) {
    if (!d || !document.body) return false;
    if (box) close(false);
    if (!document.getElementById('dsHowCss')) { var st = document.createElement('style'); st.id = 'dsHowCss'; st.textContent = css; document.head.appendChild(st); }
    cur = { key: key, steps: steps(d), i: 0, cb: cb };
    box = document.createElement('div'); box.id = 'dsHow'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'wheel'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(box); addEventListener('keydown', onKey, true);
    go(0); return true;
  }
  function once(key, d, cb) { if (seen(key) && !FORCE) return false; return show(key, d, cb); }

  // ---------- games that get the tutorial by themselves (by page) ----------
  var WASD = ['WASD / arrows', 'WASD أو الأسهم'];
  var JOY = ['Left joystick = move · the round buttons on the right = actions. Tap ⚙ to move or resize the buttons.', 'الجويستيك اللي على الشمال = الحركة · الزراير المدورة على اليمين = الأفعال. دوس ⚙ عشان تحرّك أو تكبّر الزراير.'];
  var VS = { two: ['Player 1 (red) vs Player 2 (blue). Every round is a different quick game — the game\'s rule shows before it starts. Best of 3 wins!', 'لاعب 1 (الأحمر) ضد لاعب 2 (الأزرق). كل جولة لعبة سريعة مختلفة — القانون بتاعها بيظهر قبل ما تبدأ. اللي يكسب 2 من 3 يكسب!'],
    keys: ['Player 1: W A S D to move + F for the action.\nPlayer 2: arrows to move + Enter for the action.', 'لاعب 1: W A S D للحركة + F للفعل.\nلاعب 2: الأسهم للحركة + Enter للفعل.'],
    touch: ['Hold the phone flat between you. Each player owns half of the screen: drag on your half to move, and press the round button near the middle for the action.', 'حطّوا الموبايل بينكم. كل لاعب ليه نص الشاشة: اسحب في نصّك عشان تتحرك، ودوس على الزرار المدوّر اللي جنب النص للفعل.'],
    tips: ['Read the rule before each round — some games punish pressing too early!', 'اقرا القانون قبل كل جولة — في ألعاب بتخسّرك لو دوست بدري!'] };
  var DUEL = { icon: '👑', name: ['Boss Duel', 'مبارزة الوحش'], goal: ['Two friends, one phone. One of you is the BOSS, the other is the HERO — beat the other one! Roles swap every round. Best of 3.', 'صاحبين وموبايل واحد. واحد فيكم الوحش والتاني البطل — اغلب التاني! الأدوار بتتبدّل كل جولة. اللي يكسب 2 من 3.'],
    two: ['Hold the phone upright on the table. The screen is split in two — the top half is turned around so the friend sitting across sees it the right way.', 'حطّوا الموبايل واقف على الترابيزة. الشاشة متقسومة نصّين — النص اللي فوق مقلوب عشان صاحبك اللي قصادك يشوفه مظبوط.'],
    keys: ['Bottom player: WASD + F G H · Top player: arrows + K L ; · Two game controllers work too.', 'اللي تحت: WASD + F G H · اللي فوق: الأسهم + K L ; · ودراعين التحكم شغالين كمان.'],
    touch: ['Each player has his own joystick and buttons on his half. Tap ⚙ during the fight to move or resize your buttons.', 'كل لاعب ليه جويستيك وزراير في النص بتاعه. دوس ⚙ وانت بتلعب عشان تحرّك أو تكبّر زرايرك.'] };
  var DASH = { icon: '🗡️', name: ['Shadow Dash', 'شادو داش'], goal: ['Parkour through the lands and beat the boss of each one. Every boss you beat gives you a new power, and charms change how you play.', 'اجري ونط في الأراضي واغلب وحش كل أرض. كل وحش تغلبه بيديك قوة جديدة، والتعويذات بتغيّر طريقة لعبك.'],
    keys: ['A / D move · Space jump (twice in the air) · J or left click = shoot where the mouse aims · K or right click = slash · Shift = dash · F = heal with your soul · Esc = pause.', 'A / D حركة · Space نط (مرتين في الهوا) · J أو كليك شمال = ضرب نار مكان الماوس · K أو كليك يمين = سيف · Shift = اندفاع · F = هيل من الروح · Esc = وقف.'],
    touch: ['Left stick = move (push up to aim up) · right stick = aim + shoot · ⚔ = slash · the other buttons: jump, dash, heal.', 'الجويستيك الشمال = الحركة (زقّه لفوق عشان تنشّن لفوق) · اليمين = تنشين وضرب · ⚔ = سيف · والزراير التانية: نط، اندفاع، هيل.'],
    tips: ['Hit the boss while it is tired (★) for 1.5× damage. Soul orbs ◉ and hitting enemies fill your soul — use it to heal.', 'اضرب الوحش وهو تعبان (★) = ضرر 1.5×. كور الروح ◉ وضرب الأعداء بيملوا روحك — استعملها في الهيل.'] };
  var PAGES = {
    'games/dash.html': DASH,
    'games/dash3d.html': Object.assign({}, DASH, { name: ['Shadow Dash 3D', 'شادو داش 3D'], keys: ['A / D move · Space or K jump · J / X or left click = slash (W up, S down in the air) · L / C or right click = shoot · Shift = dash · hold F = heal · Esc = pause. The mouse aims; game controllers work.', 'A / D حركة · Space أو K نط · J / X أو كليك شمال = سيف (W لفوق، S لتحت في الهوا) · L / C أو كليك يمين = طلقة · Shift = اندفاع · اضغط F = هيل · Esc = وقف. الماوس بيوجّه، ودراع التحكم شغال.'] }),
    'games/duel.html': DUEL,
    'games/duel3d.html': Object.assign({}, DUEL, { name: ['Boss Duel 3D', 'مبارزة الوحش 3D'] }),
    'games/duo.html': { icon: '📖', name: ['Two Pages', 'صفحتين'], goal: ['A co-op story for two: one hero is in a space city, the other in a forest of dragons. Help each other through every chapter — nobody wins alone!', 'قصة تعاونية لاتنين: بطل في مدينة فضاء والتاني في غابة تنانين. ساعدوا بعض في كل فصل — محدش بيكسب لوحده!'],
      two: ['What one of you does opens the road for the other: stand on a button to open a gate in your partner\'s world, pull levers to grow bridges. Talk to each other!', 'اللي بيعمله واحد بيفتح الطريق للتاني: اقف على زرار يفتح بوابة في عالم صاحبك، واسحب الروافع تطلّع كباري. اتكلموا مع بعض!'],
      keys: ['Maya (left): A D move · W jump · F use.\nZiad (right): ← → move · ↑ jump · Enter use.\nPlaying alone? Tab switches the hero.', 'مايا (الشمال): A D حركة · W نط · F استخدم.\nزياد (اليمين): ← → حركة · ↑ نط · Enter استخدم.\nبتلعب لوحدك؟ Tab يبدّل البطل.'],
      touch: ['Each half of the screen has its own buttons — one player per half.', 'كل نص في الشاشة ليه زرايره — كل لاعب ياخد نص.'] },
    'games/versus.html': Object.assign({ icon: '⚔️', name: ['Versus 29', 'فيرسس 29'], goal: ['29 quick games for TWO players on one device. Win the round to get a point!', '29 لعبة سريعة لاتنين على نفس الجهاز. اكسب الجولة تاخد نقطة!'] }, VS),
    'games/versus2.html': Object.assign({ icon: '⚔️', name: ['Versus 2', 'فيرسس 2'], goal: ['26 NEW quick games for TWO players on one device. Win the round to get a point!', '26 لعبة سريعة جديدة لاتنين على نفس الجهاز. اكسب الجولة تاخد نقطة!'] }, VS),
    'games/versus3d.html': Object.assign({ icon: '⚔️', name: ['Versus 29 3D', 'فيرسس 29 3D'], goal: ['The 29 quick two-player games on a 3D game table. Win the round to get a point!', 'الـ29 لعبة السريعة للاتنين على ترابيزة ألعاب 3D. اكسب الجولة تاخد نقطة!'] }, VS),
    'games/hide.html': { icon: '🙈', name: ['Hide & Seek', 'الاستغماية'], goal: ['Seeker: find the 4 hidden friends before the time runs out.\nHider: hide and survive 90 seconds without being found.', 'لو إنت اللي بيدوّر: لاقي الـ4 صحاب المستخبيين قبل الوقت ما يخلص.\nلو إنت اللي بيستخبى: استخبى واصمد 90 ثانية من غير ما يلاقيك.'],
      keys: ['Move: WASD / arrows · Run: Shift · Search / Hide: E · Menu: Esc', 'الحركة: WASD أو الأسهم · الجري: Shift · دوّر / استخبى: E · القايمة: Esc'], touch: JOY,
      tips: ['Hiding places shake a little when someone is inside — watch them!', 'أماكن الاستخباء بتتهز شوية لو في حد جوّاها — خلّي عينك عليها!'] },
    'games/mm.html': { icon: '🔪', name: ['Killer Killer Wars', 'حرب القاتل'], goal: ['One person in the house is the murderer and everyone else is innocent. Find out who it is before it is too late!', 'في البيت واحد قاتل والباقي أبرياء. اعرف مين القاتل قبل ما يبقى الوقت فات!'],
      keys: ['Move: WASD · Run: Shift · Act (shoot / stab): F or Space', 'الحركة: WASD · الجري: Shift · الفعل (ضرب نار / طعن): F أو Space'], touch: JOY,
      tips: ['If you have the gun: shoot the murderer — but shoot an innocent and you lose your life!', 'لو معاك المسدس: اضرب القاتل — بس لو ضربت بريء هتخسر حياتك!'] },
    'games/moto.html': { icon: '🏍️', name: ['Motor Bike', 'موتوسيكل'], goal: ['Ride over hills and ramps, do flips in the air, and reach the flag as fast as you can. Don\'t land on your head!', 'اطلع على التلال والمطبات، اعمل شقلبات في الهوا، واوصل للعلم بأسرع وقت. وماتقعش على راسك!'],
      keys: ['Gas: → / D · Brake: ← / A · Lean back: W / ↑ · Lean forward: S / ↓ · Restart: R · Camera: C', 'بنزين: → أو D · فرامل: ← أو A · ميّل لورا: W أو ↑ · ميّل لقدّام: S أو ↓ · من الأول: R · الكاميرا: C'],
      touch: ['Buttons on the screen: Gas ▶, Brake ◀, and the two Lean buttons to turn the bike in the air.', 'الزراير على الشاشة: بنزين ▶، فرامل ◀، وزرارين «ميّل» عشان تلفّ الموتوسيكل في الهوا.'],
      tips: ['Watch your fuel ⛽ — grab the cans on the road. Lean to land on both wheels.', 'خلّي بالك من البنزين ⛽ — لمّ الجراكن اللي على الطريق. ميّل عشان تنزل على العجلتين.'] },
    'games/zombie.html': { icon: '🧟', name: ['Zombie Mars', 'زومبي المريخ'], goal: ['You are a creature-scientist on Mars. Do the missions one by one — after 50 missions, find the rocket and fly home!', 'إنت عالم مخلوق على المريخ. اعمل المهمات واحدة ورا التانية — بعد 50 مهمة دوّر على الصاروخ وارجع بيتك!'],
      keys: ['Move: WASD · Run: Shift · Attack: Space / F · Hide: E · Menu: Esc', 'الحركة: WASD · الجري: Shift · الضرب: Space أو F · الاستخباء: E · القايمة: Esc'], touch: JOY },
    'games/zombie_lab_v01.html': { icon: '🧪', name: ['Zombie Lab', 'معمل الزومبي'], goal: ['You are a zombie who wants the cure. Sneak past the guards, take every vaccine vial, then reach the vaccine case.', 'إنت زومبي عايز العلاج. اتسحّب من ورا الحراس، خُد كل أنابيب اللقاح، وبعدين روح لشنطة اللقاح.'],
      keys: ['Move: WASD / arrows · Run: Shift (makes noise) · Hide: E · Menu: Esc', 'الحركة: WASD أو الأسهم · الجري: Shift (بيعمل صوت) · الاستخباء: E · القايمة: Esc'], touch: JOY,
      tips: ['Running is loud — walk near guards. If a guard sees you, hide in a locker!', 'الجري بيعمل صوت — امشي جنب الحراس. لو حارس شافك، استخبى في دولاب!'] },
    'games/killer.html': { icon: '🧠', name: ['The Killer Winner', 'ذا كيلر وينر'], goal: ['You were framed! Survive, keep your mind alive with doses, hide from the police and find out the truth. Your choices change the ending.', 'اتلبست تهمة! اصمد، خلّي عقلك عايش بالجرعات، استخبى من الشرطة واعرف الحقيقة. اختياراتك بتغيّر النهاية.'],
      keys: ['WASD move · Shift run · E use · Space attack · Q drink a dose · F disguise · Esc pause', 'WASD حركة · Shift جري · E استخدم · Space اضرب · Q اشرب جرعة · F تنكّر · Esc وقف'], touch: JOY,
      tips: ['Your mind drains every second — doses are on shelves (E). Killing triggers the alarm, so think before you attack!', 'عقلك بيقل كل ثانية — الجرعات على الأرفف (E). القتل بيضرب الإنذار، ففكّر قبل ما تضرب!'] },
    'games/aserworld.html': { icon: '🌍', name: ['Aser World', 'عالم آسر'], goal: ['A big open world: explore the areas, do quests, fight, earn money and level up. Race tracks, a bank, dungeons and your own home are waiting!', 'عالم كبير مفتوح: استكشف المناطق، اعمل مهمات، حارب، اكسب فلوس وعلّي مستواك. في سباقات وبنك وزنازين وبيتك الخاص مستنيينك!'],
      keys: ['Move: WASD · Run: Shift · Jump: Space · Use: E · Attack: F · Special moves: Z X C V · Hold an item: 1–9 · Bag: B · Phone: P · Map: M · Camera: V / drag', 'الحركة: WASD · الجري: Shift · النط: Space · استخدم: E · اضرب: F · الحركات الخاصة: Z X C V · امسك حاجة: 1–9 · الشنطة: B · التليفون: P · الخريطة: M · الكاميرا: V أو اسحب'], touch: JOY,
      tips: ['Your HP and XP are at the bottom; the phone, menu and map are at the top right.', 'الصحة والخبرة تحت في النص؛ التليفون والقايمة والخريطة فوق على اليمين.'] },
    'games/text.html': { icon: '🧬', name: ['THE TEXT', 'THE TEXT'], goal: ['Write a story in Arabic or English and answer a few questions (how your hero looks, how they attack, the controls, the world). THE TEXT turns your words into a game!', 'اكتب قصة بالعربي أو الإنجليزي وجاوب على كام سؤال (شكل البطل، بيضرب إزاي، التحكم، العالم). THE TEXT بيحوّل كلامك للعبة!'],
      tips: ['Every word matters: change one word and the game changes. You can play it, update it and share it.', 'كل كلمة ليها لازمة: غيّر كلمة واحدة تتغيّر اللعبة. تقدر تلعبها وتحدّثها وتنشرها.'] },
    'games/arcade/hop3d.html': { icon: '🏝️', name: ['Sky Hop 3D', 'نطّة السما 3D'], goal: ['Floating islands in the sky. Jump from island to island, collect the coins and reach the flag before the time ends.', 'جزر طايرة في السما. نط من جزيرة للتانية، لمّ العملات واوصل للعلم قبل الوقت ما يخلص.'],
      keys: ['Move: WASD · Jump: Space · Camera: drag / V', 'الحركة: WASD · النط: Space · الكاميرا: اسحب أو V'], touch: JOY,
      tips: ['Some islands move — and some fall when you stand on them!', 'في جزر بتتحرك — وفي جزر بتقع لو وقفت عليها!'] },
    'forgotten/killer_classic_3d.html': { icon: '🔦', name: ['The Killer Winner Classic 3D', 'ذا كيلر وينر الكلاسيك 3D'], goal: ['A dark house and your lantern. Find every key and open the red door — and do not let it see you.', 'بيت ضلمة ومعاك كشاف. لاقي كل المفاتيح وافتح الباب الأحمر — وماتخلّيهوش يشوفك.'],
      keys: ['WASD walk · Shift run (uses stamina) · click to look with the mouse · E / F hide in a wardrobe', 'WASD مشي · Shift جري (بيصرف نَفَس) · اضغط كليك عشان تبص بالماوس · E أو F استخبى في الدولاب'], touch: ['Joystick = walk · drag the right side of the screen to look · 🚪 = hide in a wardrobe', 'الجويستيك = مشي · اسحب في الجنب اليمين من الشاشة عشان تبص · 🚪 = استخبى في الدولاب'], tips: ['Green batteries fill your lantern.', 'البطاريات الخضرا بتملى الكشاف.'] },
    'forgotten/motor_bike_3d.html': { icon: '🏍️', name: ['Motor Bike 3D', 'موتوسيكل 3D'], goal: ['An endless road. Weave through the traffic, grab the red fuel cans before the tank is empty, and collect coins. 3 crashes and the bike is done.', 'طريق مالوش آخر. اتفادى العربيات، لمّ جراكن البنزين الحمرا قبل التانك ما يفضى، ولمّ العملات. 3 خبطات والموتوسيكل يخلص.'],
      keys: ['A / D or ← / → steer · W / Shift faster · S / B brake', 'A / D أو ← / → توجيه · W / Shift أسرع · S / B فرامل'], touch: ['Joystick = steer · ⛽ faster · 🛑 brake', 'الجويستيك = توجيه · ⛽ أسرع · 🛑 فرامل'], tips: ['Fuel cans +30% · coins +25 points', 'الجركن +30% بنزين · العملة +25 نقطة'] },
    'forgotten/shadow_dash_3d.html': { icon: '🗡️', name: ['Shadow Dash 3D (first)', 'شادو داش 3D (الأولى)'], goal: ['A hard boss rush. Run, double-jump, dash through danger and shoot the boss.', 'سلسلة وحوش صعبة. اجري، نط نطتين، اندفع من الخطر واضرب الوحش.'],
      keys: ['A / D move · Space / W jump (twice) · Shift / L dash (can\'t be hit while dashing) · J / F / click shoot · K / E parry', 'A / D حركة · Space / W نط (مرتين) · Shift / L اندفاع (محدش يقدر يضربك وانت بتندفع) · J / F / كليك ضرب · K / E صدّ'], touch: ['Joystick = move · ➤ dash · ✦ shoot · ★ parry', 'الجويستيك = حركة · ➤ اندفاع · ✦ ضرب · ★ صدّ'],
      tips: ['The PINK shots can be parried right back at the boss — that hurts it the most!', 'الطلقات البينك تقدر تصدّها وترجّعها للوحش — دي أكتر حاجة بتوجعه!'] },
    'forgotten/silent_slipper_hd.html': { icon: '🩴', name: ['Silent Slipper HD', 'الشبشب الصامت HD'], goal: ['The targets in the lab started throwing slippers! Run on the table, dodge the slippers and throw shoes at the targets until they are done.', 'الأهداف في المعمل بقت ترمي شباشب! اجري على الترابيزة، اتفادى الشباشب وارمي جزم على الأهداف لحد ما يخلصوا.'],
      keys: ['WASD / arrows move · Shift run · Space jump · drag mouse or Q / E turn camera · F or click throw your shoe', 'WASD أو الأسهم حركة · Shift جري · Space نط · اسحب بالماوس أو Q / E لفّ الكاميرا · F أو كليك ارمي الجزمة'], touch: JOY,
      tips: ['RED = danger, move away. A new shoe every 25s, +5 HP every 30s — and pick your shoe up again!', 'الأحمر = خطر، ابعد. جزمة جديدة كل 25 ثانية، و+5 صحة كل 30 ثانية — ولمّ جزمتك تاني!'] },
    'forgotten/zombie_lab_3d.html': { icon: '🧪', name: ['Zombie Lab 3D', 'معمل الزومبي 3D'], goal: ['You are a zombie who wants the cure. Sneak past the guards, take every vaccine vial, then reach the vaccine case.', 'إنت زومبي عايز العلاج. اتسحّب من ورا الحراس، خُد كل أنابيب اللقاح، وبعدين روح لشنطة اللقاح.'],
      keys: ['WASD / arrows walk · Shift run · E / Space hide in a locker or bush (again to leave)', 'WASD أو الأسهم مشي · Shift جري · E / Space استخبى في دولاب أو شجرة (تاني عشان تطلع)'], touch: ['Joystick = walk · 🚪 = hide', 'الجويستيك = مشي · 🚪 = استخبى'], tips: ['If a guard sees you, he chases you — hide!', 'لو حارس شافك هيجري وراك — استخبى!'] },
    'forgotten/zombie_mars_3d.html': { icon: '🚀', name: ['Zombie Mars 3D', 'زومبي المريخ 3D'], goal: ['Your rocket broke on Mars. Find the rocket parts, blast the zombies, reach the rocket and survive the countdown.', 'الصاروخ بتاعك باظ على المريخ. لاقي قطع الصاروخ، اضرب الزومبي، اوصل للصاروخ واصمد لحد ما العدّ يخلص.'],
      keys: ['WASD move · Shift run · Space jump (low gravity) · F or click = blaster (aims at the closest zombie in front) · drag mouse or Q / E turn camera', 'WASD حركة · Shift جري · Space نط (جاذبية خفيفة) · F أو كليك = المسدس (بينشّن على أقرب زومبي قدامك) · اسحب بالماوس أو Q / E لفّ الكاميرا'], touch: ['Joystick = move · 🔫 = blaster · drag the screen to turn the camera', 'الجويستيك = حركة · 🔫 = المسدس · اسحب في الشاشة عشان تلفّ الكاميرا'] }
  };
  function auto() {
    var p = location.pathname.replace(/\\/g, '/');
    for (var k in PAGES) if (p.slice(-k.length) === k) { once('page:' + k, PAGES[k]); return; }
  }
  window.DSHowTo = { once: once, show: show, seen: seen, close: close, pages: PAGES, reset: function () { try { localStorage.removeItem(SK); } catch (e) {} }, isTouch: TOUCH };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(auto, 300); }); else setTimeout(auto, 300);
})();
