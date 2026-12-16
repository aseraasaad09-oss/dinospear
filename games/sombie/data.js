/* SOMBIE V01 — data: saviors (blue wheel), nightmares (red wheel), the child's charms, words in Arabic and English.
   Every character has a Blender model in models/<id>.glb. rig: 16 = R16 (small: people and the child), 32 = R32 (giants with many limbs).
   talos and kitsune started as CC0 models on GitHub (three.js RobotExpressive by Tomás Laulhé, Khronos Fox) and were refitted in Blender. */
(function (G) {
  var SAV = [
    // id, ar, en, origin ar, origin en, hp, speed, dmg, range, rate(s), ability, ability cd, price, strong, colors [body, trim], rig, story ar, story en
    { id: 'hassan', ar: 'الشاطر حسن', en: 'Clever Hassan', oar: 'حكاية مصرية', oen: 'Egyptian folk tale', hp: 115, spd: 5.2, dmg: 14, range: 2.0, rate: 0.45, ab: 'heal', cd: 12, price: 0, col: ['#2f9e5b', '#f2f2e8'], rig: 16,
      sar: 'الشاب الذكي اللي غلب الغيلان بالحيلة. عصايته الزرقا بتعالج الطفل وتعالجك.', sen: 'The clever youth who beat ghouls with wits. His blue staff heals the child and you.' },
    { id: 'antar', ar: 'عنترة بن شداد', en: 'Antar ibn Shaddad', oar: 'سيرة عربية', oen: 'Arab epic', hp: 145, spd: 5.0, dmg: 20, range: 2.4, rate: 0.5, ab: 'cry', cd: 14, price: 0, col: ['#c0261c', '#e8dcc0'], rig: 16,
      sar: 'الفارس الشاعر. صرخة الحرب بتضاعف ضربته 6 ثواني.', sen: 'The poet knight. His war cry doubles his damage for 6 seconds.' },
    { id: 'zaibaq', ar: 'علي الزيبق', en: 'Ali Zaibaq', oar: 'سيرة مصرية', oen: 'Egyptian epic', hp: 105, spd: 6.1, dmg: 13, range: 2.0, rate: 0.33, ab: 'smoke', cd: 12, price: 400, col: ['#2a2a30', '#9aa0a6'], rig: 16,
      sar: 'أشطر حرامي في القاهرة القديمة. قنبلة دخان: الكابوس يتوه 4 ثواني وانت تظهر جنب الطفل.', sen: 'The trickiest thief of old Cairo. Smoke bomb: the nightmare is lost for 4 s and you pop up by the child.' },
    { id: 'sindbad', ar: 'السندباد', en: 'Sinbad', oar: 'ألف ليلة وليلة', oen: 'One Thousand and One Nights', hp: 125, spd: 5.4, dmg: 15, range: 2.2, rate: 0.42, ab: 'hook', cd: 10, price: 400, col: ['#1b6f99', '#f4efe0'], rig: 16,
      sar: 'البحّار اللي شاف الرخ بعينه. الخطّاف بيشد الكابوس بعيد عن الطفل ويوقفه ثانية.', sen: 'The sailor who saw the Rukh. His hook drags the nightmare away from the child and stuns it.' },
    { id: 'zir', ar: 'الزير سالم', en: 'Al-Zir Salem', oar: 'سيرة عربية', oen: 'Arab epic', hp: 165, spd: 4.8, dmg: 25, range: 2.5, rate: 0.62, ab: 'whirl', cd: 10, price: 700, col: ['#8c5a1f', '#2b2118'], rig: 16,
      sar: 'المحارب اللي مابينامش. بيلف بسيفين ويضرب كل اللي حواليه.', sen: 'The warrior who never sleeps. Spins with two swords and hits everything around him.' },
    { id: 'kitsune', ar: 'كيتسوني', en: 'Kitsune', oar: 'أسطورة يابانية', oen: 'Japanese legend', hp: 110, spd: 6.3, dmg: 12, range: 7.5, rate: 0.5, ab: 'spirit', cd: 12, price: 900, col: ['#f2e6c8', '#5aa9ff'], rig: 32, gh: 1,
      sar: 'ثعلب الروح. بيرمي نار زرقا من بعيد، وروحه بتعالج الطفل وتجمّد الكابوس.', sen: 'The spirit fox. Throws blue fire from afar; its spirit heals the child and freezes the nightmare.' },
    { id: 'sayf', ar: 'سيف بن ذي يزن', en: 'Sayf ibn Dhi Yazan', oar: 'سيرة يمنية', oen: 'Yemeni epic', hp: 145, spd: 5.2, dmg: 21, range: 2.5, rate: 0.48, ab: 'slash', cd: 9, price: 1400, strong: 1, col: ['#1f3a8c', '#f0b429'], rig: 16,
      sar: 'الملك اللي حارب الجن بالسيف السحري. بيضرب موجة زرقا بتعدي 12 متر.', sen: 'The king who fought the jinn with a magic sword. Sends a blue wave 12 m long.' },
    { id: 'hercules', ar: 'هرقل', en: 'Hercules', oar: 'أسطورة يونانية', oen: 'Greek legend', hp: 185, spd: 5.0, dmg: 27, range: 2.6, rate: 0.6, ab: 'smash', cd: 14, price: 1600, strong: 1, col: ['#f2efe6', '#c7832e'], rig: 16,
      sar: 'أقوى بطل في اليونان. ضربة الأرض بتشل كل الكوابيس اللي حواليه.', sen: 'The strongest hero of Greece. His ground smash stuns every nightmare around him.' },
    { id: 'talos', ar: 'تالوس البرونزي', en: 'Talos the Bronze', oar: 'أسطورة يونانية', oen: 'Greek legend', hp: 230, spd: 4.5, dmg: 23, range: 2.4, rate: 0.55, ab: 'shield', cd: 15, price: 2000, strong: 1, col: ['#b86b29', '#5aa9ff'], rig: 32, gh: 1,
      sar: 'العملاق البرونزي اللي بيحرس الجزيرة. بيعمل درع: الطفل مايتلمسش 5 ثواني.', sen: 'The bronze giant who guards the island. Raises a shield: nothing can touch the child for 5 s.' }
  ];
  var MON = [
    // spd, dmg, reach, ability, cd, giant, fly (passes over obstacles), carry (can fly away with the child)
    { id: 'ghoul', ar: 'الغول', en: 'The Ghoul', oar: 'أسطورة عربية', oen: 'Arab legend', spd: 3.4, dmg: 13, reach: 1.7, ab: 'vanish', cd: 9, col: ['#58694c', '#ff2a10'], rig: 16, h: 2.1,
      sar: 'بيعيش في الصحرا وبيغيّر شكله. بيختفي 3 ثواني وبعدين ينط.', sen: 'Lives in the desert and changes shape. Vanishes for 3 s, then pounces.' },
    { id: 'naddaha', ar: 'النداهة', en: 'The Naddaha', oar: 'أسطورة مصرية', oen: 'Egyptian legend', spd: 3.0, dmg: 11, reach: 1.7, ab: 'call', cd: 11, col: ['#f0f3ff', '#9fe6ff'], rig: 16, h: 1.95,
      sar: 'الست اللي بتنده بالليل جنب الترعة. لما تنده الطفل بيمشي ناحيتها غصب عنه.', sen: 'The woman who calls by the canal at night. When she calls, the child walks to her.' },
    { id: 'abu_rigl', ar: 'أبو رجل مسلوخة', en: 'Abu Rigl Maslukha', oar: 'أسطورة مصرية', oen: 'Egyptian legend', spd: 3.2, dmg: 14, reach: 1.8, ab: 'silent', cd: 10, col: ['#7a4a3d', '#ff3b30'], rig: 16, h: 2.2,
      sar: 'اللي أمهاتنا كانوا بيخوّفونا بيه. بيمشي من غير صوت ومش باين وهو جاي.', sen: 'The bogeyman of Egyptian childhoods. Walks unseen and without a sound.' },
    { id: 'silat', ar: 'السعلوة', en: 'The Si\'lat', oar: 'أسطورة عربية', oen: 'Arab legend', spd: 3.3, dmg: 12, reach: 1.7, ab: 'mimic', cd: 12, col: ['#735a3f', '#ffcc1a'], rig: 16, h: 1.9,
      sar: 'بتقلّد صوت الناس. لما تقلّد صوتك، التحكم بيتعكس 3 ثواني.', sen: 'Copies people\'s voices. When she copies yours, your controls flip for 3 s.' },
    { id: 'wendigo', ar: 'الويندِيجو', en: 'The Wendigo', oar: 'أسطورة أمريكية قديمة', oen: 'Algonquian legend', spd: 3.6, dmg: 14, reach: 2.0, ab: 'sprint', cd: 8, col: ['#c0b8a6', '#b3e5ff'], rig: 16, h: 2.6,
      sar: 'طويل ورفيع وبقرون. بيجري ضعف سرعته فجأة.', sen: 'Tall, thin and antlered. Suddenly runs at double speed.' },
    { id: 'banshee', ar: 'البانشي', en: 'The Banshee', oar: 'أسطورة أيرلندية', oen: 'Irish legend', spd: 3.0, dmg: 11, reach: 1.8, ab: 'scream', cd: 10, fly: 1, col: ['#8cc0e6', '#e6ffff'], rig: 16, h: 2.0,
      sar: 'روح بتطير فوق الحاجات. صرختها بتشلّ اللي حواليها.', sen: 'A spirit that floats over things. Her scream freezes everyone near her.' },
    { id: 'werewolf', ar: 'المستذئب', en: 'The Werewolf', oar: 'أسطورة أوروبية', oen: 'European legend', spd: 3.6, dmg: 15, reach: 1.9, ab: 'howl', cd: 14, col: ['#524238', '#ffd91a'], rig: 16, h: 2.3,
      sar: 'لما القمر يكمل. العوا بيخليه أسرع وضربته أقوى.', sen: 'When the moon is full. His howl makes him faster and stronger.' },
    { id: 'ifrit', ar: 'العفريت', en: 'The Ifrit', oar: 'أسطورة عربية', oen: 'Arab legend', spd: 2.9, dmg: 18, reach: 2.7, ab: 'fireball', cd: 6, giant: 1, carry: 1, col: ['#d92e0d', '#ffe633'], rig: 32, h: 3.0,
      sar: 'جني من نار ودخان. بيرمي كور نار، وممكن يخطف الطفل ويطير.', sen: 'A jinn of fire and smoke. Throws fireballs and can snatch the child and fly.' },
    { id: 'minotaur', ar: 'المينوتور', en: 'The Minotaur', oar: 'أسطورة يونانية', oen: 'Greek legend', spd: 3.0, dmg: 20, reach: 2.7, ab: 'charge', cd: 11, giant: 1, col: ['#5a331f', '#ff2a10'], rig: 32, h: 2.9,
      sar: 'نص راجل ونص تور من المتاهة. بيهجم في خط مستقيم.', sen: 'Half man, half bull, from the labyrinth. Charges in a straight line.' },
    { id: 'medusa', ar: 'ميدوسا', en: 'Medusa', oar: 'أسطورة يونانية', oen: 'Greek legend', spd: 2.9, dmg: 14, reach: 2.0, ab: 'gaze', cd: 10, giant: 1, col: ['#5f9e5f', '#fff24d'], rig: 32, h: 2.2,
      sar: 'شعرها تعابين. اللي يبص في عينها يتحجّر ثانيتين.', sen: 'Snakes for hair. Whoever meets her eyes turns to stone for 2 s.' },
    { id: 'kraken', ar: 'الكراكن', en: 'The Kraken', oar: 'أسطورة إسكندنافية', oen: 'Norse legend', spd: 2.3, dmg: 18, reach: 3.6, ab: 'slam', cd: 8, giant: 1, col: ['#73205a', '#ffd91a'], rig: 32, h: 3.4,
      sar: 'وحش البحر أبو تمن دراعات. بيخبط الأرض بكل دراعاته مرة واحدة.', sen: 'The eight-armed sea beast. Slams the ground with all its arms at once.' },
    { id: 'hydra', ar: 'الهيدرا', en: 'The Hydra', oar: 'أسطورة يونانية', oen: 'Greek legend', spd: 2.6, dmg: 16, reach: 3.0, ab: 'bite', cd: 7, giant: 1, regen: 1, col: ['#1f5a4c', '#ff2a10'], rig: 32, h: 3.0,
      sar: 'تلات روس. القلب اللي متكسرش بيرجع يكمل نفسه، فاكسره بسرعة.', sen: 'Three heads. A heart that is not broken heals itself, so break it fast.' },
    { id: 'rokh', ar: 'طائر الرخ', en: 'The Rukh', oar: 'ألف ليلة وليلة', oen: 'One Thousand and One Nights', spd: 3.1, dmg: 15, reach: 2.4, ab: 'swoop', cd: 9, giant: 1, fly: 1, carry: 1, col: ['#73471f', '#ffcc33'], rig: 32, h: 2.8,
      sar: 'طير عملاق بيشيل فيل. بينقض على الطفل وبيحاول يطير بيه — اضربه علشان يسيبه.', sen: 'A bird big enough to lift an elephant. Swoops on the child and tries to fly off — hit it to make it let go.' }
  ];
  var CHARMS = [
    { id: 'bead', ar: 'الخرزة الزرقا', en: 'Blue bead', icon: '🧿', price: 300,
      tar: 'لما كابوس يقرّب من الطفل، ساعات يتجمد مكانه 5 ثواني.', ten: 'When a nightmare gets close to the child, it sometimes freezes for 5 s.' },
    { id: 'kaff', ar: 'الكفّ', en: 'Khamsa hand', icon: '🖐', price: 350,
      tar: 'لما الكابوس يضرب الطفل، الكف بيضربه برق.', ten: 'When the nightmare hits the child, the hand strikes it with lightning.' },
    { id: 'sandal', ar: 'صندل الريح', en: 'Wind sandals', icon: '🩴', price: 250,
      tar: 'الطفل بيجري أسرع بـ 30%.', ten: 'The child runs 30% faster.' },
    { id: 'fanoos', ar: 'فانوس رمضان', en: 'Ramadan lantern', icon: '🏮', price: 300,
      tar: 'بيكشف الكوابيس المختفية جنب الطفل ويبطّأهم.', ten: 'Shows hidden nightmares near the child and slows them.' }
  ];
  var W = {
    title: ['سومبي', 'SOMBIE'],
    tag: ['الأزرق هيختار منقذك… والأحمر هيختار كابوسك', 'The blue picks your savior… the red picks your nightmare'],
    blueW: ['الأزرق = منقذك', 'Blue = your savior'], redW: ['الأحمر = كابوسك', 'Red = your nightmare'],
    play: ['العب', 'Play'], shop: ['المحل', 'Shop'], book: ['كتاب الأساطير', 'Legends book'], how: ['اتفرج إزاي تلعب', 'Watch how to play'], set: ['الإعدادات', 'Settings'],
    back: ['رجوع', 'Back'], site: ['الموقع', 'Site'],
    alone: ['لوحدي', 'Alone'], friends: ['مع صحابي', 'With friends'], anyone: ['مع أي حد', 'With anyone'],
    aloneT: ['انت والطفل والكابوس', 'You, the child and the nightmare'], friendsT: ['اعمل أوضة وابعت الرقم', 'Make a room and send the code'],
    anyoneT: ['فيه ناس بتلعب دلوقتي — ادخل معاهم', 'People are playing right now — jump in'],
    make: ['اعمل أوضة', 'Make a room'], join: ['ادخل', 'Join'], code: ['رقم الأوضة', 'Room code'], copy: ['انسخ اللينك', 'Copy link'], copied: ['اتنسخ ✓', 'Copied ✓'],
    start: ['ابدأ', 'Start'], waiting: ['مستني صاحب الأوضة يبدأ…', 'Waiting for the host to start…'], players: ['اللاعيبة', 'Players'],
    child: ['الطفل', 'The child'], dawn: ['الفجر', 'Dawn'], hearts: ['قلوب', 'hearts'],
    win: ['أنقذت الطفل!', 'You saved the child!'], winDawn: ['طلع الفجر والكابوس هرب', 'Dawn came and the nightmare fled'], lose: ['الكابوس كسب', 'The nightmare won'],
    loseHp: ['الطفل اتأذى', 'The child was hurt'], loseTaken: ['الكابوس خطف الطفل وطار', 'The nightmare flew off with the child'],
    again: ['العب تاني', 'Play again'], rest: ['استراحة', 'Take a rest'], home: ['الرئيسية', 'Home'],
    coins: ['عملة', 'coins'], buy: ['اشتري', 'Buy'], owned: ['عندك', 'Owned'], equip: ['لبّس الطفل', 'Give to child'], equipped: ['لابسها ✓', 'Wearing ✓'],
    upgrade: ['قوّي', 'Level up'], lvl: ['مستوى', 'Lv'], search: ['دوّر…', 'Search…'], none: ['مفيش حاجة بالاسم ده', 'Nothing by that name'],
    saviors: ['المنقذين', 'Saviors'], nightmares: ['الكوابيس', 'Nightmares'], charms: ['حماية الطفل', 'Child charms'],
    allnight: ['ليلة كل الكوابيس!', 'Night of All Nightmares!'], allnightT: ['نادرة جدًا — بتيجي بس لما معاك منقذ قوي', 'Very rare — only comes when you have a strong savior'],
    quick: ['سريعة', 'Quick'], full: ['كل الإعدادات', 'All settings'],
    view: ['شكل اللعبة', 'Game view'], view2d: ['2D', '2D'], viewMix: ['شخصية مسطحة + عالم 3D', 'Flat hero + 3D world'], view3d: ['3D كامل', 'Full 3D'],
    viewNote: ['بيتغير في كل ألعاب DINOSPEAR', 'Changes it in every DINOSPEAR game'],
    sfx: ['المؤثرات', 'Effects'], music: ['المزيكا', 'Music'], vib: ['الاهتزاز', 'Vibration'], btn: ['حجم الزراير', 'Button size'], layout: ['ترتيب الشاشة', 'Screen layout'],
    lang: ['اللغة', 'Language'], quality: ['الجودة', 'Quality'], nums: ['أرقام الضرب', 'Damage numbers'], cam: ['بُعد الكاميرا', 'Camera distance'],
    openGames: ['خلي الناس تدخل معايا', 'Let people join my games'], reset: ['امسح تقدّمي', 'Reset my progress'], resetQ: ['متأكد؟ هتبدأ من الأول', 'Sure? You start over'],
    on: ['شغّال', 'On'], off: ['مقفول', 'Off'], low: ['خفيفة', 'Light'], high: ['عالية', 'High'], near: ['قريبة', 'Close'], far: ['بعيدة', 'Far'], mid: ['عادي', 'Normal'], big: ['كبير', 'Big'],
    lay: [['كلاسيك', 'Classic'], ['للأشول', 'Left-handed'], ['مضغوط', 'Compact'], ['زراير كبيرة', 'Big buttons'], ['هادي', 'Minimal']],
    rig16: ['R16 · 16 عضمة', 'R16 · 16 bones'], rig32: ['R32 · 32 عضمة', 'R32 · 32 bones'], fromGh: ['موديل من GitHub اتظبط في بلندر', 'GitHub model refitted in Blender'],
    joined: ['دخل اللعبة', 'joined'], left: ['خرج', 'left'], offline: ['مفيش نت — الأونلاين مقفول دلوقتي', 'No internet — online is off for now'],
    netErr: ['السيرفر مش بيرد، جرّب تاني', 'The server is not answering, try again'], noRoom: ['مفيش أوضة بالرقم ده', 'No room with that code'],
    atk: ['اضرب', 'Hit'], abl: ['قدرة', 'Power'], dash: ['انط', 'Dash'], pause: ['وقفة', 'Paused'], resume: ['كمّل', 'Resume'], quit: ['اخرج', 'Leave'],
    restT: ['خد نفس… اللعبة مستنياك', 'Take a breath… the game will wait'], restGo: ['يلا نكمل', 'Let\'s go'],
    abNames: { heal: ['علاج', 'Heal'], cry: ['صرخة الحرب', 'War cry'], smoke: ['قنبلة دخان', 'Smoke bomb'], hook: ['خطّاف', 'Hook'], whirl: ['دوامة سيوف', 'Sword whirl'], spirit: ['روح الثعلب', 'Fox spirit'], slash: ['الموجة الزرقا', 'Blue wave'], smash: ['ضربة الأرض', 'Ground smash'], shield: ['الدرع البرونزي', 'Bronze shield'],
      vanish: ['يختفي', 'Vanish'], call: ['النداء', 'The call'], silent: ['من غير صوت', 'Silent walk'], mimic: ['تقليد الصوت', 'Voice copy'], sprint: ['جري', 'Sprint'], scream: ['صرخة', 'Scream'], howl: ['عوا', 'Howl'], fireball: ['كور نار', 'Fireballs'], charge: ['هجمة', 'Charge'], gaze: ['نظرة الحجر', 'Stone gaze'], slam: ['خبطة', 'Slam'], bite: ['عضة التلات روس', 'Triple bite'], swoop: ['انقضاض وخطف', 'Swoop and snatch'] },
    howSteps: [
      ['لفّة العجلتين: الأزرق بيختار منقذك من المنقذين اللي عندك، والأحمر بيختار الكابوس.', 'Two wheels spin: blue picks your savior from the ones you own, red picks the nightmare.'],
      ['احمي الطفل! لو الكابوس قرّب، الطفل بيجري بعيد بس ببطء.', 'Guard the child! When the nightmare comes close, the child runs away, but slowly.'],
      ['كل كابوس ليه قلوب، وكل قلب ليه صحة. اكسر كل القلوب وتكسب.', 'Every nightmare has hearts, and every heart has health. Break them all to win.'],
      ['استخدم قدرة منقذك (الزرار الأزرق) وانط (الزرار الصغير) علشان تهرب من الضربات.', 'Use your savior\'s power (blue button) and dash (small button) to dodge hits.'],
      ['لو صمدت لحد الفجر الكابوس بيهرب، بس العملات أقل.', 'Hold on until dawn and the nightmare flees, but you get fewer coins.'],
      ['من المحل اشتري منقذين جداد وحماية للطفل: الخرزة الزرقا بتجمّد الكابوس، والكف بيضربه برق.', 'In the shop buy new saviors and charms: the blue bead freezes the nightmare, the khamsa strikes it with lightning.'],
      ['لو مات الطفل أو الكابوس خطفه وطار، انت خسرت. العب مع صحابك أو مع أي حد أونلاين.', 'If the child dies or is carried away, you lose. Play with friends or anyone online.']
    ]
  };
  G.SOMBIE_DATA = { SAV: SAV, MON: MON, CHARMS: CHARMS, W: W,
    sav: function (id) { return SAV.filter(function (s) { return s.id === id; })[0] || SAV[0]; },
    mon: function (id) { return MON.filter(function (s) { return s.id === id; })[0] || MON[0]; },
    charm: function (id) { return CHARMS.filter(function (s) { return s.id === id; })[0]; } };
})(typeof window !== 'undefined' ? window : globalThis);
