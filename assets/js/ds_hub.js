/* DINOSPEAR hub V12 (V2.28.0: 🗼 games tower + 🌐 online panel, no «who do you play with» before a list) · V11 (V2.27.0: 🔵🔴 SOMBIE) · V09 (V2.25.0: 🏰 ASER WORLD plays inside the site) · V08 (V2.24.0: ⚙ Settings center item + ds_look on the hub) · V06 (V2.22.0: 🎮 games zone server) · V05 (V2.18.2: «Zones» — the events zone and every games section of the program are back) · V04 (V2.17.1: sign in / sign up / forgot password back in «Me») · V03 (V2.17: DINO DEPTHS) · V02 (V2.16: DINO Chat) · V01 (V2.15): one list of every place in the site, shared by the phone version (/m/) and the iPad + laptop version (/t/).
   Each item: id, section, icon (Blender 3D icon in assets/img/ui3d), Arabic + English name and one-line text, path from the site root. */
(function () {
  try { var hs = document.currentScript && document.currentScript.src; if (hs && !window.DS_LOOK) { var hl = document.createElement('script'); hl.src = hs.replace(/ds_hub\.js(\?.*)?$/, 'ds_look.js?v=V11'); (document.head || document.documentElement).appendChild(hl); } } catch (e) {}   // V08: ⚙ Settings center look on the hub
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var I = function (n) { return 'assets/img/ui3d/' + n + '.png'; };
  var SEC = {
    zones: ['المناطق والإيفنتات', 'Zones & events'], play: ['العب', 'Play'], world: ['العالم والمدينة', 'World & city'], make: ['اصنع', 'Create'],
    people: ['الناس', 'People'], me: ['أنا', 'Me']
  };
  var L = [
    ['zone', 'zones', 'gamepad', 'منطقة الألعاب: سيرفر', 'Games zone: server', 'اعمل سيرفر، امشوا مع بعض، وادخلوا أي لعبة سوا', 'Make a server, walk together, jump into any game together', 'zone/index.html', 'new'],
    ['events', 'zones', 'party', 'ألعاب الإيفنتات', 'Event games', 'الألعاب اللي فيها إيفنت دلوقتي وبوس الشهر', 'Games with a live event and the monthly boss', 'demo/index.html?sec=events', 'hot'],
    ['zonline', 'zones', 'signal', 'كل ألعاب الأونلاين', 'All online games', 'كل لعبة تقدر تلعبها مع ناس', 'Every game you can play with people', 'demo/index.html?sec=online'],
    ['zfight', 'zones', 'target', 'ساحة النزال', 'Battle Arena', 'ألعاب القتال والمبارزة', 'Fighting and duel games', 'demo/index.html?sec=fight'],
    ['zarcade', 'zones', 'joystick', 'صالة الأركيد', 'Arcade Hall', 'ألعاب سريعة ونافس على أعلى سكور', 'Quick games and high scores', 'demo/index.html?sec=arcade'],
    ['zstory', 'zones', 'scroll', 'الحكايات', 'Stories', 'حكايات لوحدك أو مع الشلة', 'Stories alone or with friends', 'demo/index.html?sec=story'],
    ['zworlds', 'zones', 'globe', 'عوالم مفتوحة', 'Open worlds', 'عوالم كبيرة تستكشفها', 'Big worlds to explore', 'demo/index.html?sec=worlds'],
    ['ztable', 'zones', 'dice', 'قهوة الترابيزة', 'Table café', 'ألعاب الترابيزة', 'Board games', 'demo/index.html?sec=table'],
    ['zstudio', 'zones', 'clapper', 'استوديو لايف', 'Live studio', 'كليبات وأفلام', 'Clips and movies', 'demo/index.html?sec=studio'],
    ['zmuseum', 'zones', 'hourglass', 'متحف الألعاب', 'Game museum', 'أول ألعاب اتعملت 3D من جديد', 'The first games, rebuilt in 3D', 'demo/index.html?sec=rm'],
    ['aserworld', 'world', 'castle', 'ASER WORLD', 'ASER WORLD', 'المدينة المفتوحة: سوق، حارب، ازرع واركب تنين، هنا من المتصفح على طول', 'The open city: drive, fight, farm and ride a dragon, right here in your browser', 'aserworld/', 'new'],
    ['war', 'world', 'tank', 'DINO WAR', 'DINO WAR', 'المدينة الجديدة 3D: احمي قلعتك، اركب الدبابة، واحتل قلعة العدو', 'The new 3D city: guard your fort, drive the tank, take the enemy fort', 'war/', 'new'],
    ['planet', 'world', 'globe', 'الكوكب', 'The Planet', 'كوكب بحجم الأرض: أسّس دولتك واركب لانش أو طيارة', 'A planet the size of the Earth: found your country, sail or fly', 'planet/', 'new'],
    ['world', 'world', 'globe', 'العالم 3D', 'World 3D', 'لف الكرة، ادخل قارة واشتري دولتك', 'Spin the Earth, pick a continent, buy your country', 'world/', 'hot'],
    ['town', 'world', 'city', 'المدينة 3D', 'City 3D', 'امشي، اسوق، ابني بيتك، واحكم المدينة', 'Walk, drive, build your home and run the city', 'town/index.html', 'hot'],
    ['hall', 'world', 'bank', 'مجلس المدينة', 'City hall', 'الخزينة والضرايب والانتخابات', 'Treasury, taxes and elections', 'app/cityhall.html'],
    ['souq', 'world', 'cart', 'المزرعة والسوق', 'Farm & souq', 'ازرع واحصد وبيع لأي لاعب، والأسعار بتتغير مع الناس', 'Plant, harvest and sell to any player, prices move with everyone', 'app/souq.html', 'new'],
    ['horror', 'play', 'skull', 'منطقة الرعب', 'Horror zone', 'الباك رومز وسقفتين و5 ألعاب رعب كمان، واعمل باك رومز بتاعتك وخلّي الناس تلعبها', 'The Backrooms, Two Claps and 5 more horror games, plus a maker for your own Backrooms', 'games/horror/', 'new'],
    ['qandil', 'play', 'skull', 'ليالي قنديل', 'QANDIL NIGHTS', 'رعب الحارس الليلي: عرايس نحاس بخيوط بتتحرك بالليل، 20 جزء بترتيب القصة وجزئين جداد كل يوم', 'Night-guard horror: brass string puppets move at night, 20 parts in story order with two new ones a day', 'games/qandil/', 'new'],
    ['sombie', 'play', 'skull', 'سومبي: الأزرق والأحمر', 'SOMBIE: blue & red', 'العجلة الزرقا تختار منقذك والحمرا تختار كابوسك: احمي الطفل من أساطير عربية وأجنبية', 'The blue wheel picks your savior, the red your nightmare: guard the child from Arab and world legends', 'games/sombie/', 'new'],
    ['wildworld', 'play', 'skull', 'وايلد وورلد زومبي', 'Wild World Zombie', 'عيش في البرية مع صقرك، دوّر في الأماكن، ابني مخيمك واصمد قدام العاصفة الخضرا', 'Live in the wild with your hawk, search places, build a camp and hold it through the Green Storm', 'games/wildworld/', 'new'],
    ['portal', 'play', 'gamepad', 'برج الألعاب', 'Games tower', 'كل الألعاب في برج 3D: كل 10 ألعاب سلّمة', 'Every game in a 3D tower: stairs every 10 games', 'portal/index.html', 'hot'],
    ['online', 'play', 'signal', 'العب أونلاين', 'Play online', 'لوحدي، مع أصحابي، مع اللي جنبي، أو مع أي حد فاتح دلوقتي', 'Alone, with friends, with people near you, or with anyone online now', 'app/online.html', 'new'],
    ['arcade', 'play', 'joystick', 'أركيد 150', 'Arcade 150', '150 لعبة صغيرة، ادخل والعب على طول', '150 quick games, jump right in', 'games/pack/index.html'],
    ['versus', 'play', 'target', 'تحدّي 1 ضد 1', '1 v 1', 'العب ضد صاحبك على نفس الجهاز أو أونلاين', 'Play a friend on one device or online', 'games/versus.html'],
    ['boards', 'play', 'dice', 'ألعاب الطاولة', 'Board games', 'دومينو وكوتشينة وطاولة ولودو', 'Dominoes, cards, backgammon and ludo', 'games/boards/index.html'],
    ['chess', 'play', 'chess', 'الشطرنج', 'Chess', 'شطرنج 3D ضد الكمبيوتر أو صاحبك', '3D chess against the computer or a friend', 'games/chess/index.html'],
    ['zombie', 'play', 'skull', 'زومبي', 'Zombie', 'اهرب من الزومبي واجمع سلاحك', 'Run from zombies and gear up', 'games/zombie.html'],
    ['moto', 'play', 'bolt', 'موتوسيكلات 3D', 'Moto 3D', 'سباق موتوسيكلات وحركات', 'Bike racing and stunts', 'games/moto3d.html'],
    ['library', 'play', 'movie', 'المكتبة', 'Library', 'كل ألعابك ونسخها القديمة', 'All your games and old versions', 'games/library.html'],
    ['depths', 'play', 'key2', 'DINO DEPTHS', 'DINO DEPTHS', 'دينو وقع في بير ضلمة: نوّر الفوانيس ودوّر على الأوض السرية واطلع للنور', 'Dino fell down a dark well: light the lanterns, find the secret rooms, climb to the sun', 'games/depths.html', 'new'],
    ['dchat', 'make', 'chat', 'DINO Chat', 'DINO Chat', 'اكتب اللعبة اللي عايزها في شات، تتعمل وتلعبها على طول', 'Type the game you want in a chat, it is made and you play it', 'games/chat.html', 'new'],
    ['forge', 'make', 'scroll', 'ستوري فورج', 'Story Forge', 'اكتب قصة تتحول لعبة، والراوي بيساعدك', 'Write a story that turns into a game, with the Storyteller', 'games/text.html'],
    ['models', 'make', 'palette', 'الموديلات 3D', '3D models', 'شوف كل الموديلات اللي اتعملت في بلندر', 'Browse every Blender model', 'games/models3d.html'],
    ['kit', 'make', 'box', 'صندوق الأشكال', 'Shape kit', '310 شكل جاهز تستخدمهم', '310 ready shapes to use', 'games/kit.html'],
    ['studio', 'make', 'clapper', 'الاستوديو', 'Studio', 'اعمل لعبتك أو فيديو', 'Make your own game or video', 'studio/index.html'],
    ['live', 'people', 'chat', 'الشات اللايف', 'Live chat', 'اتكلم مع كل اللي أونلاين', 'Talk with everyone online', 'app/live.html'],
    ['peoplep', 'people', 'people', 'الناس', 'People', 'دوّر على لاعبين وضيفهم', 'Find players and add them', 'app/people.html'],
    ['friend', 'people', 'heart', 'صحابي', 'Friends', 'صحابك واللي بعتولك', 'Your friends and requests', 'app/friend.html'],
    ['ideas', 'people', 'sparkles', 'لوحة الأفكار', 'Ideas board', 'اقترح فكرة أو بلّغ عن مشكلة', 'Suggest an idea or report a bug', 'app/ideas.html'],
    ['discord', 'people', 'discord', 'ديسكورد', 'Discord', 'سيرفر DINOSPEAR: اتكلم واسمع الجديد', 'The DINOSPEAR server: chat and news', 'https://discord.gg/zyqsh6mMw'],
    ['youtube', 'people', 'youtube', 'يوتيوب', 'YouTube', 'الشروحات وفيديوهات اللعبة', 'How-to and game videos', 'https://www.youtube.com/@aserahmed2345'],
    ['tiktok', 'people', 'tiktok', 'تيك توك', 'TikTok', 'كليبات قصيرة من اللعبة', 'Short clips from the game', 'https://www.tiktok.com/@0_dinospear_0'],
    ['settings', 'me', 'gear', 'مركز الإعدادات', 'Settings center', 'أكتر من 50 إعداد: الشكل، الصوت، راحة العين، وقت اللعب، والبحث السريع', 'Over 50 settings: look, sound, eye comfort, play time and quick search', 'app/settings.html', 'new'],
    ['learn', 'me', 'movie', 'فيديوهات الشرح', 'How-to videos', 'فيديوهات قصيرة بتوريك كل حاجة: البرج، الأونلاين، التسجيل، الإعدادات', 'Short videos that show everything: tower, online, sign-up, settings', 'app/learn.html', 'new'],
    ['download', 'me', 'box', 'نزّل البرنامج كله', 'Download everything', 'مرة واحدة على الواي فاي، وبعدها يفتح من غير نت', 'Once on Wi-Fi, then it opens with no internet', 'app/download.html', 'new'],
    ['login', 'me', 'key2', 'الدخول وحسابي', 'Sign in & my account', 'ادخل، أو اعمل حساب جديد، أو غيّر اسمك والباسورد', 'Log in, sign up, or change your name and password', 'index.html?home=1'],
    ['signup', 'me', 'plus', 'حساب جديد', 'Sign up', 'اعمل حساب في دقيقة: اسم وباسورد بس', 'Make an account in a minute: a name and a password', 'app/signup.html'],
    ['forgot', 'me', 'lock', 'نسيت الباسورد', 'Forgot password', 'رجّع حسابك بالإيميل أو التليفون', 'Get your account back by email or phone', 'index.html?home=1#forgot'],
    ['ranks', 'me', 'star', 'المناصب', 'Ranks', 'منصبك بيعلى كل ما تلعب', 'Your rank rises as you play', 'app/ranks.html', 'new'],
    ['adminp', 'me', 'key2', 'كود الأدمن', 'Admin code', 'ادخل كود الأدمن أو كود المساعد', 'Enter an admin or helper code', 'app/admin.html'],
    ['profile', 'me', 'person', 'بروفايلي', 'My profile', 'اسمك وشكلك وفلوسك', 'Your name, look and money', 'app/profile.html'],
    ['coll', 'me', 'star', 'مجموعتي', 'My collection', 'الكروت والكائنات اللي جمعتها', 'Cards and creatures you collected', 'app/collection.html'],
    ['guide', 'me', 'key2', 'الشرح', 'Guide', 'إزاي تلعب كل حاجة', 'How everything works', 'app/guide.html'],
    ['versions', 'me', 'hourglass', 'كل التحديثات', 'All updates', 'إيه الجديد، وارجع لأي نسخة قديمة', 'What is new, and open any old version', 'versions.html']
  ];
  var items = L.map(function (r) { return { id: r[0], sec: r[1], icon: I(r[2]), name: EN ? r[4] : r[3], text: EN ? r[6] : r[5], href: r[7], tag: r[8] || '' }; });
  function T(a, b) { return EN ? b : a; }
  if (signed()) items = items.filter(function (x) { return x.id !== 'signup' && x.id !== 'forgot'; });   // V04: signed in → only «my account»
  function me() { var n = ''; try { n = localStorage.getItem('ds_name') || ''; } catch (e) {} return n; }
  // V04: signed in? (a Supabase session on this device) · a 5-day visitor?
  function signed() { try { return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k); }); } catch (e) { return false; } }
  function guest() { try { var g = JSON.parse(localStorage.getItem('ds_guest') || 'null'); return g && g.exp > Date.now() ? g : null; } catch (e) { return null; } }
  function recent() { try { return JSON.parse(localStorage.getItem('ds_hub_recent') || '[]'); } catch (e) { return []; } }
  function visit(id) { var r = recent().filter(function (x) { return x !== id; }); r.unshift(id); try { localStorage.setItem('ds_hub_recent', JSON.stringify(r.slice(0, 6))); } catch (e) {} }
  function go(it, root) {
    if (it.href === '#classic') { try { localStorage.setItem('ds_ui', 'classic'); sessionStorage.setItem('ds_home', ''); } catch (e) {} location.href = root + 'world/'; return; }
    if (!go.asked && (it.sec === 'play' || it.sec === 'zones') && !/^(portal|online|library|arcade|zone|zonline)$/.test(it.id) && !/^https?:/.test(it.href) && window.DS_LOOK && window.DS_LOOK.playWith) { return window.DS_LOOK.playWith(it, function () { go.asked = true; go(it, root); go.asked = false; }); }   // V09: alone / near / anyone / friends
    visit(it.id); if (/^https?:/.test(it.href)) { window.open(it.href, '_blank', 'noopener'); return; } location.href = root + it.href;
  }
  window.DSHub = { EN: EN, T: T, SEC: SEC, items: items, me: me, signed: signed, guest: guest, recent: recent, go: go,
    social: function (root) {   // V2.29.1: Discord + YouTube + TikTok strip on the home tab, always visible
      var st = document.createElement('style'); st.textContent = '.soc{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.soc button{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:88px;padding:12px 6px;border-radius:18px;background:var(--card);border:1px solid var(--line);font-weight:800;font-size:14px;color:inherit;cursor:pointer}.soc img{width:42px;height:42px}'; document.head.appendChild(st);
      return '<div class="soc" id="soc">' + ['discord', 'youtube', 'tiktok'].map(function (k) { var it = items.filter(function (x) { return x.id === k; })[0]; return '<button type="button" data-id="' + k + '"><img src="' + root + it.icon + '" alt="">' + it.name + '</button>'; }).join('') + '</div>';
    },
    byId: function (id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; } };
})();
