/* ليالي قنديل · QANDIL NIGHTS — series data V01
   An original DINOSPEAR night-watch horror series: clockwork marionettes built by the Alexandrian
   puppet master Idris Qandil, told across five parts in story order (1979 → 2003).
   Everything here (world, puppets, story, mechanics, art, sounds) is made for DINOSPEAR. */
(function () {
  'use strict';
  var D = window.QD = {};

  D.title = ['ليالي قنديل', 'QANDIL NIGHTS'];
  D.tag = ['العرايس مش بتنام… هي بس مستنية إيد تملا زمبلكها.', 'The puppets never sleep… they wait for a hand to wind them.'];

  /* ---------------- the puppets ---------------- */
  D.puppets = {
    zahra:   { n: ['زهرة الراقصة', 'Zahra the Dancer'], part: 1, d: ['راقصة بوش بورسلين مشروخ. أسرع عروسة في الورشة، وبتيجي من أي باب.', 'A dancer with a cracked porcelain face. The fastest puppet in the workshop, and she tries either door.'] },
    bahloul: { n: ['بهلول الطبّال', 'Bahloul the Drummer'], part: 1, d: ['مهرّج بطبلة مكان بطنه. لما توصل للباب اليمين هتسمع الطبلة.', 'A jester with a drum for a belly. When he reaches the right door you hear the drum.'] },
    mismar:  { n: ['الوزير مسمار', 'Vizier Mismar'], part: 1, d: ['طويل ودقنه سلك، وهدومه مليانة مسامير. بطيء، بس لو لقى الشيش مقفول بيخبط عليه ويسحب كهربا.', 'Tall, with a beard of wire and robes full of nails. Slow, but if the shutter is down he pounds on it and drains power.'] },
    safeeha: { n: ['صفيحة', 'Safeeha'], part: 1, d: ['قطة صفيح بمفتاح زمبلك في ضهرها. الدوشة بتجيبها، ولو استخبت تحت المكتب لازم تفضل ساكت خالص.', 'A tin cat with a wind-up key in her back. Noise draws her in, and if she hides under the desk you must stay perfectly still.'] },
    zahra2:  { n: ['زهرة المرمّمة', 'Mended Zahra'], part: 2, d: ['زهرة اترممت بخيوط دهب. متعلقة في حبال الستارة، وتقدر ترفعها للسقف من الكاميرا.', 'Zahra mended with gold seams. She hangs from the stage ropes, and you can hoist her back to the rafters from the cameras.'] },
    bahloul2:{ n: ['بهلول أبو رجلين خشب', 'Stilt Bahloul'], part: 2, d: ['بهلول بقى ماشي على عصايتين طوال. برضه على الحبال، وبرضه بيترفع.', 'Bahloul now walks on tall stilts. He is on the ropes too, so he can be hoisted.'] },
    tartour: { n: ['الحاجب طرطور', 'Tartour the Usher'], part: 2, d: ['حاجب المسرح بعينين زي الكشافات. مش على الحبال، فلما يوصل للطرقة لازم تنوّر عليه بالفانوس.', 'The theatre usher with searchlight eyes. Not on the ropes, so when he reaches the hallway you must shine the lantern on him.'] },
    prompter:{ n: ['الملقّن', 'The Prompter'], part: 2, d: ['ساكن في كشك الملقّن تحت الخشبة. لما الجرس يرن، كمّل له جملة المسرحية الصح.', 'Lives in the prompter box under the stage. When the bell rings, give him the right next line of the play.'] },
    twins:   { n: ['شمس وقمر', 'Shams & Qamar'], part: 2, d: ['عروستين في جسم واحد: شمس بتكره الضلمة، وقمر بيكره النور. شوف مين اللي باصص عليك من البلكون.', 'Two puppets in one body: Shams hates the dark, Qamar hates the light. Check who is facing you from the balcony.'] },
    diver:   { n: ['الغطّاس', 'The Diver'], part: 3, d: ['عروسة بخوذة غطس نحاس، عايشة في الأنفاق الغرقانة. الصوت بيجيبه، والفقاقيع بتقولك جاي من أنهي باب.', 'A puppet in a brass diving helmet, living in the flooded tunnels. Sound draws him, and bubbles tell you which hatch he is at.'] },
    hands:   { n: ['الإيدين الفاضية', 'Spare Hands'], part: 3, d: ['إيدين عرايس من غير أصحاب، بتزحف على الكابلات. اقطع الكابل اللي هي عليه.', 'Puppet hands with no owners, crawling along the cables. Cut the cable they are on.'] },
    bobbin:  { n: ['أم البكرة', 'Mother Bobbin'], part: 3, d: ['نول عملاق في قلب القبو بيرمّم العرايس… وبيخيط جمهور من قطع الغيار. إبرتها بتنزل من الفتحة اللي فوق.', 'A giant loom in the heart of the vault that rebuilds puppets… and sews an audience out of spare parts. Her needle drops through the top hatch.'] },
    rammad:  { n: ['رمّاد', 'Rammad'], part: 4, d: ['العرايس اللي سابت في الحريقة واتلحمت في بعض. كل ما الحرارة تزيد بيبقى أسرع.', 'The puppets that melted together in the fire. The hotter it gets, the faster it moves.'] },
    bahloulC:{ n: ['بهلول المحروق', 'Charred Bahloul'], part: 4, d: ['اللي فضل من بهلول بعد الحريقة. طبلته مشروخة وبتطلع شرار.', 'What is left of Bahloul after the fire. His drum is split and spits sparks.'] },
    zahraG:  { n: ['زهرة الزجاج', 'Glass Zahra'], part: 4, d: ['البورسلين ساح وبقى زجاج. بتلمع في الضلمة، وموجتها بتتغير كل ليلة.', 'The porcelain melted into glass. She glints in the dark, and her frequency changes every night.'] },
    qandil:  { n: ['قنديل النحاسي', 'Brass Qandil'], part: 20, d: ['نسخة نحاس من المعلم إدريس قنديل نفسه، وفي صدره فانوس. عايز العرض يفضل شغال على طول.', 'A brass copy of master Idris Qandil himself, with a lantern in his chest. He wants the show to run forever.'] }
  };

  /* ---------------- the twenty parts, in story order ---------------- */
  D.parts = [
    {
      id: 1, year: 1979, key: 'p1',
      n: ['الورشة', 'The Workshop'],
      who: ['سامي فتحي، حارس ليلي', 'Sami Fathy, night watchman'],
      place: ['ورشة المعلم إدريس قنديل، إسكندرية', 'Master Idris Qandil\'s workshop, Alexandria'],
      hook: ['أسبوعين قبل افتتاح مسرح قنديل. المعلم مشي وساب العرايس في الورشة… وساب لك شيشين وكشافين وكهربا على القد.', 'Two weeks before the Qandil Theatre opens. The master has gone home and left the puppets in the workshop… and left you two shutters, two lamps and not much power.'],
      how: ['اقفل الشيش الشمال (A) أو اليمين (D) لما عروسة توصل للباب، ونوّر الكشاف (Q / E) عشان تشوف مين واقف. الكاميرات (Space) بتوريك الورشة. كل حاجة بتسحب كهربا. ولو صفيحة استخبت تحت المكتب: متلمسش أي حاجة لحد ما تمشي.', 'Lower the left (A) or right (D) shutter when a puppet reaches that door, and switch on the lamp (Q / E) to see who is there. The cameras (Space) show the workshop. Everything drains power. If Safeeha hides under the desk: touch nothing until she leaves.'],
      cast: ['zahra', 'bahloul', 'mismar', 'safeeha'],
      color: '#e0a458',
      ending: ['في الليلة الخامسة المعلم إدريس مرجعش. على ترابيزته كان فيه مفتاح نحاس على شكل إيد، وعروسة شبهه ناقصها قلب.', 'On the fifth night master Idris never came back. On his bench lay a brass key shaped like a hand, and a puppet in his likeness, missing its heart.'],
      mem: [
        ['المعلم إدريس بيتكلم بالإشارة من ساعة الحادثة. سايب لك ورقة: «متسيبهمش يزهقوا».', 'Master Idris has spoken only in signs since the accident. He left you a note: "Don\'t let them get bored."'],
        ['لقيت في دُرج المكتب رسمة لزنبرك نحاس اسمه «زنبرك القلب»، معمول من نحاس فانوس فنار قديم.', 'In the desk drawer you find a drawing of a brass spring called "the Heartspring", made from the copper of an old lighthouse lantern.'],
        ['مكتوب على الرسمة: «الزنبرك بيفتكر الإيد اللي بتملاه». العرايس بتدوّر على إيد.', 'Written on the drawing: "The spring remembers the hand that winds it." The puppets are looking for a hand.'],
        ['صفيحة كانت قطة بنت المعلم. البنت مشيت من البيت من زمان، والقطة اتعملت من الصفيح.', 'Safeeha was the master\'s daughter\'s cat. The girl left home long ago, and the cat was remade in tin.'],
        ['الصبح لقيت باب الورشة الخلفي مفتوح، وآثار رجلين نحاس رايحة ناحية البحر.', 'In the morning the back door stands open, and brass footprints lead toward the sea.']
      ]
    },
    {
      id: 2, year: 1983, key: 'p2',
      n: ['المسرح الكبير', 'The Grand Stage'],
      who: ['نور حمدي، حارسة كابينة الإضاءة', 'Nour Hamdy, light-booth guard'],
      place: ['مسرح قنديل، موسم الافتتاح', 'The Qandil Theatre, opening season'],
      hook: ['المسرح فتح ومسرحية «بنت الفنار» كسّرت الدنيا. بالليل العرايس بتنزل من الحبال وبتكمّل العرض من غير جمهور… وإنتي في كابينة الإضاءة لوحدك.', 'The theatre is open and "Daughter of the Lighthouse" is a hit. At night the puppets climb down the ropes and keep performing to an empty hall… and you are alone in the light booth.'],
      how: ['زهرة وبهلول على حبال الستارة: لما تشوفهم على الخشبة أو في الممر من الكاميرا دوس «ارفع للسقف». طرطور مش على الحبال: لما يوصل للطرقة قدامك امسك الفانوس (F). لما جرس الملقّن يرن اختار الجملة الجاية في المسرحية. ولو شمس باصة عليك خلي النور والع (L)، ولو قمر طفّيه.', 'Zahra and Bahloul ride the stage ropes: when a camera shows them on the stage or an aisle, press "Hoist". Tartour is not on the ropes: when he reaches the hallway in front of you, hold the lantern (F). When the Prompter\'s bell rings, pick the next line of the play. If Shams faces you keep the booth light on (L); if Qamar does, turn it off.'],
      cast: ['zahra2', 'bahloul2', 'tartour', 'prompter', 'twins'],
      color: '#f2c14e',
      ending: ['في ليلة الختام الستارة منزلتش. الجمهور روّح، بس الحاجب أدهم اختفى. تاني يوم شركة «قنديل ميكانيكا» خدت العرايس «للصيانة».', 'On closing night the curtain never fell. The audience went home, but the usher Adham vanished. The next day the Qandil Mechanica company took the puppets away "for maintenance".'],
      mem: [
        ['الملقّن بيحفظ المسرحية كلها. بيقولوا إنه عمره ما غلط في كلمة… غير لما حد يقاطعه.', 'The Prompter knows the whole play by heart. They say he has never missed a word… unless someone interrupts him.'],
        ['بنت الفنار في المسرحية بتستنى أبوها يرجع من البحر. محدش يعرف المعلم كتبها لمين.', 'The daughter in the play waits for her father to come back from the sea. No one knows who the master wrote it for.'],
        ['لقيتي تذكرة قديمة مكتوب عليها: «الكرسي رقم 0، محجوز على طول».', 'You find an old ticket: "Seat 0, reserved forever."'],
        ['الحاجب أدهم بيقول إنه سمع طرطور بيعدّ الكراسي بالليل، وكل ليلة العدد بيزيد واحد.', 'The usher Adham says he heard Tartour counting the seats at night, and every night the count goes up by one.'],
        ['تحت كشك الملقّن فيه سلّم حديد نازل لتحت. عليه قفل جديد ولوحة: «قنديل ميكانيكا، ممنوع الدخول».', 'Under the prompter box an iron ladder leads down. It has a new lock and a sign: "Qandil Mechanica, no entry".']
      ]
    },
    {
      id: 3, year: 1988, key: 'p3',
      n: ['القبو', 'The Vault Below'],
      who: ['كريم، مهندس صيانة ليلي (أخو أدهم)', 'Karim, night maintenance engineer (Adham\'s brother)'],
      place: ['منشأة «قنديل ميكانيكا» السرية تحت المسرح', 'The secret Qandil Mechanica facility under the theatre'],
      hook: ['كريم اشتغل في القبو عشان يعرف أخوه راح فين. المكان غرقان، ضلمة، ومفيش كاميرات. عندك سونار، تلات فتحات، طرمبة، وتلات كابلات… وكل ليلة لازم تصلّح النول قبل الفجر.', 'Karim took the job in the vault to find out where his brother went. The place is flooded, dark, and there are no cameras. You have a sonar, three hatches, a pump and three cables… and every night you must repair the loom before dawn.'],
      how: ['دوس «سونار» عشان تشوف مكان العرايس ثانيتين، بس الصوت بيجيب الغطّاس. لما تسمع فقاقيع من ناحية اقفل الفتحة دي. امسك «الطرمبة» عشان الميه متغرقكش. الإيدين بتزحف على الكابلات: اقطع الكابل اللي عليه إيدين. كابل A للسونار، B للطرمبة، C للفتحات. ودوس «النول» وكرّر ترتيب الخيوط عشان تخلص مهمة الليلة.', 'Press "Sonar" to see the puppets for two seconds, but the sound draws the Diver. When you hear bubbles on one side, close that hatch. Hold "Pump" so the water does not drown you. The Spare Hands crawl along the cables: cut the cable they are on. Cable A powers the sonar, B the pump, C the hatches. Press "Loom" and repeat the thread order to finish the night\'s task.'],
      cast: ['diver', 'hands', 'bobbin'],
      color: '#4fb3bf',
      ending: ['كريم لقى أوضة أدهم: كرسي فاضي وسط جمهور متخيّط من قطع العرايس. فتح البوابات وغرّق القبو كله، وأم البكرة سكتت. بس الكهربا ضربت… والنار طلعت لفوق.', 'Karim found Adham\'s room: an empty chair among an audience sewn from puppet parts. He opened the floodgates and drowned the vault, and Mother Bobbin fell silent. But the power shorted… and fire climbed upward.'],
      mem: [
        ['على الحيطة جدول شغل: «كل عروسة بايظة ترجع للأم». تحتها بخط إيد: «الأم مش بترجّعهم زي ما كانوا».', 'A work chart on the wall: "Every broken puppet goes back to Mother." Under it, handwritten: "Mother doesn\'t send them back the way they were."'],
        ['الغطّاس كان أول عروسة اتعملت في القبو. اتعمل عشان يدوّر على حاجة وقعت في الميه.', 'The Diver was the first puppet built in the vault. He was made to search for something that fell into the water.'],
        ['في أرشيف السلك لقيت دفتر المعلم إدريس: «زنبرك القلب جوّه الأم. هي اللي بتديهم الحركة».', 'In the wire archive you find master Idris\'s notebook: "The Heartspring is inside Mother. She gives them their motion."'],
        ['الإيدين الفاضية بتدوّر على أجسام. كل ما الأم تخيّط جسم، إيد بتلاقي بيت.', 'The Spare Hands are looking for bodies. Every time Mother sews a body, a hand finds a home.'],
        ['اسم أدهم مكتوب على كرسي في الصف الأول. الكرسي فاضي… لسه.', 'Adham\'s name is written on a front-row seat. The seat is empty… for now.']
      ]
    },
    {
      id: 4, year: 1995, key: 'p4',
      n: ['الرماد', 'Ashes'],
      who: ['هدى، بتدوّر على القطع القديمة', 'Hoda, a salvager'],
      place: ['أنقاض مسرح قنديل بعد الحريقة', 'The ruins of the Qandil Theatre after the fire'],
      hook: ['المسرح اتحرق من سنين. واحد بيجمع تحف عرض على هدى فلوس كتير لو جابت له «زنبرك القلب» من تحت الرماد. بس الرماد لسه سخن… وفيه حاجة بتتحرك.', 'The theatre burned years ago. A collector offered Hoda a fortune to bring him "the Heartspring" from under the ashes. But the ashes are still warm… and something is moving.'],
      how: ['كل عروسة بتطلع على موجة راديو. حرّك المؤشر لحد ما الإشارة تبقى قوية، وامسك «شوّش» عشان ترجّعها لورا. النار بتولّع في الأوض: دوس على الأوضة في الخريطة عشان تطفيها. لو الحرارة وصلت للآخر السقف هيقع.', 'Each puppet broadcasts on a radio frequency. Move the dial until the signal is strong, then hold "Jam" to push it back. Fires start in the rooms: tap a room on the map to put it out. If the heat reaches the top, the roof falls in.'],
      cast: ['rammad', 'bahloulC', 'zahraG'],
      color: '#e8673c',
      ending: ['هدى لقت الزنبرك جوّه فانوس الفنار القديم، وكان لسه بيدق زي القلب. رفضت تبيعه، وخبّته في فانوس ورق ومشيت.', 'Hoda found the spring inside the old lighthouse lantern, still beating like a heart. She refused to sell it, hid it in a paper lantern and walked away.'],
      mem: [
        ['الحريقة بدأت من تحت، من القبو. المطافي قالت إن الميه كانت بتغلي في الأنفاق.', 'The fire started below, in the vault. The firemen said the water in the tunnels was boiling.'],
        ['رمّاد مش عروسة واحدة. لو بصيت كويس هتشوف تلات وشوش بورسلين جوّاه.', 'Rammad is not one puppet. Look closely and you can see three porcelain faces inside it.'],
        ['اللي عايز الزنبرك مش جامع تحف. ده شغال عند «قنديل ميكانيكا» القديمة.', 'The man who wants the spring is no collector. He works for what is left of Qandil Mechanica.'],
        ['الموجات بتاعة العرايس كلها على نفس النغمة: نغمة الفنار.', 'All the puppets\' frequencies hum the same note: the lighthouse note.'],
        ['الزنبرك سخن في إيدك وبيدق. كأنه عارف إنك مش هتبيعيه.', 'The spring is warm in your hand and it beats. As if it knows you won\'t sell it.']
      ]
    },
    {
      id: 5, year: 1996, key: 'p5',
      n: ["المنارة", "The Lighthouse"],
      who: ["هدى، شايلة الزنبرك", "Hoda, carrying the spring"],
      place: ["فنار قايتباي القديم المهجور", "The old abandoned lighthouse"],
      hook: ["هدى طلعت بالزنبرك للفنار اللي اتعمل من نحاسه. الزنبرك بيدق أسرع كل ما تطلع سلمة… وتحت في الضباب فيه حاجات طالعة وراها.", "Hoda climbs the lighthouse whose copper made the spring. The spring beats faster with every step… and down in the fog, things are climbing after her."],
      how: ['', ''], cast: [], color: '#7fb7d9', ending: ['', ''], mem: []
    },
    {
      id: 6, year: 1997, key: 'p6',
      n: ["سوق الليل", "The Night Market"],
      who: ["يوسف، حارس فرش في السوق", "Yousef, a stall guard"],
      place: ["سوق العطارين بالليل", "The spice market after dark"],
      hook: ["«قنديل ميكانيكا» بقت تبيع قطع العرايس في السوق على إنها أنتيكات. يوسف بيحرس الفرش لحد الصبح، والقطع بتتجمع لوحدها.", "Qandil Mechanica now sells puppet parts in the market as antiques. Yousef guards the stall until morning, and the parts keep putting themselves together."],
      how: ['', ''], cast: [], color: '#d98b3a', ending: ['', ''], mem: []
    },
    {
      id: 7, year: 1998, key: 'p7',
      n: ["القطر الليلي", "The Night Train"],
      who: ["منى، كمسارية القطر", "Mona, the train conductor"],
      place: ["قطر الصعيد الليلي", "The overnight train south"],
      hook: ["صندوق خشب متشحن جنوب ومكتوب عليه «مكسور، متفتحش». في نص الليل منى سمعت خبط من جوّه.", "A wooden crate ships south marked \"fragile, do not open\". In the middle of the night Mona hears knocking from inside."],
      how: ['', ''], cast: [], color: '#9a7ad9', ending: ['', ''], mem: []
    },
    {
      id: 8, year: 1999, key: 'p8',
      n: ["دار المزاد", "The Auction House"],
      who: ["طارق، حارس المخزن", "Tarek, the storeroom guard"],
      place: ["مخزن دار مزاد في وسط البلد", "An auction house storeroom downtown"],
      hook: ["عروسة من المسرح القديم هتتباع بكرة الصبح. طارق عنده أقفال وحساسات… والعروسة عندها الليل كله.", "A puppet from the old theatre is sold tomorrow morning. Tarek has locks and sensors… and the puppet has the whole night."],
      how: ['', ''], cast: [], color: '#c9c9c9', ending: ['', ''], mem: []
    },
    {
      id: 9, year: 2000, key: 'p9',
      n: ["الإذاعة", "On Air"],
      who: ["سلوى، مهندسة صوت", "Salwa, a sound engineer"],
      place: ["استوديو إذاعة قديم", "An old radio studio"],
      hook: ["الإذاعة لقت شريط قديم لمسرحية «بنت الفنار» وقررت تذيعه الساعة 12. أول ما النور الأحمر نوّر، العرايس سمعت.", "The station found an old tape of \"Daughter of the Lighthouse\" and decided to air it at midnight. The moment the red light came on, the puppets heard."],
      how: ['', ''], cast: [], color: '#e05a4a', ending: ['', ''], mem: []
    },
    {
      id: 10, year: 2001, key: 'p10',
      n: ["سينما ريو", "The Rio Cinema"],
      who: ["ماجد، عامل ماكينة العرض", "Maged, the projectionist"],
      place: ["سينما ريو في آخر أسبوع ليها", "The Rio Cinema in its last week"],
      hook: ["فيلم تسجيلي عن مسرح قنديل بيتعرض لآخر مرة. ماجد في كابينة العرض لوحده، والشريط فيه وشوش مكانتش متصورة.", "A documentary about the Qandil Theatre plays one last time. Maged is alone in the projection booth, and the reel shows faces nobody filmed."],
      how: ['', ''], cast: [], color: '#d9b84a', ending: ['', ''], mem: []
    },
    {
      id: 11, year: 2002, key: 'p11',
      n: ["الميناء الشرقي", "The Eastern Harbour"],
      who: ["شادي، سواق ونش", "Shady, a crane operator"],
      place: ["الميناء الشرقي بالليل", "The Eastern Harbour at night"],
      hook: ["كونتينر رايح برّه مصر فيه عرايس قنديل. شادي فوق الونش، والكونتينر بيتهز لوحده.", "A container leaving Egypt holds Qandil's puppets. Shady sits up in the crane, and the container is rocking on its own."],
      how: ['', ''], cast: [], color: '#4a8ab0', ending: ['', ''], mem: []
    },
    {
      id: 12, year: 2003, key: 'p12',
      n: ["مدرسة العرايس", "The Puppet School"],
      who: ["عم رجب، فرّاش المدرسة", "Uncle Ragab, the school caretaker"],
      place: ["مدرسة فنون العرايس", "A school of puppet arts"],
      hook: ["المدرسة اشترت عرايس قديمة للتلامذة يتعلموا عليها. عم رجب بيقفل الفصول كل ليلة… والجرس بيرن لوحده.", "The school bought old puppets for the students to learn on. Uncle Ragab locks the classrooms every night… and the bell rings on its own."],
      how: ['', ''], cast: [], color: '#6cc070', ending: ['', ''], mem: []
    },
    {
      id: 13, year: 2004, key: 'p13',
      n: ["مصنع الغزل", "The Spinning Mill"],
      who: ["فاطمة، عاملة الوردية الليلية", "Fatma, on the night shift"],
      place: ["مصنع غزل قديم في كفر الدوار", "An old spinning mill"],
      hook: ["الخيط اللي العرايس بتتعلق بيه كان بيتعمل هنا. المكن رجع يشتغل بالليل لوحده، وبيغزل حاجة طويلة قوي.", "The thread the puppets hang from was spun here. The machines start up by themselves at night, spinning something very long."],
      how: ['', ''], cast: [], color: '#b0a07a', ending: ['', ''], mem: []
    },
    {
      id: 14, year: 2005, key: 'p14',
      n: ["تحت الكورنيش", "Beneath the Corniche"],
      who: ["حسن، عامل صيانة أنفاق", "Hassan, a tunnel maintenance worker"],
      place: ["أنفاق قديمة تحت كورنيش إسكندرية", "Old tunnels under the Alexandria seafront"],
      hook: ["الأنفاق بتوصّل القبو القديم بالبحر. حسن عنده خريطة ممزّقة وكشاف، والميه بتجيب معاها قطع نحاس.", "The tunnels link the old vault to the sea. Hassan has a torn map and a torch, and the tide brings brass pieces with it."],
      how: ['', ''], cast: [], color: '#3a9a8a', ending: ['', ''], mem: []
    },
    {
      id: 15, year: 2006, key: 'p15',
      n: ["بيت قنديل", "The Qandil House"],
      who: ["ليلى قنديل", "Layla Qandil"],
      place: ["بيت جدها في رشدي", "Her grandfather's house"],
      hook: ["ليلى رجعت بيت جدها لأول مرة من سنين. المرايات بتوريها حاجات من سنة 1979، والساعات كلها واقفة على نفس الدقيقة.", "Layla returns to her grandfather's house for the first time in years. The mirrors show her things from 1979, and every clock has stopped at the same minute."],
      how: ['', ''], cast: [], color: '#c97a9a', ending: ['', ''], mem: []
    },
    {
      id: 16, year: 2007, key: 'p16',
      n: ["قنديل ميكانيكا", "Qandil Mechanica"],
      who: ["ليلى قنديل", "Layla Qandil"],
      place: ["برج الشركة في سموحة", "The company tower"],
      hook: ["ليلى دخلت برج الشركة اللي سرقت شغل جدها عشان ترجع ورقه. أمن البرج نايم… بس الأسانسيرات صاحية.", "Layla slips into the tower of the company that stole her grandfather's work to take back his papers. The guards are asleep… but the lifts are awake."],
      how: ['', ''], cast: [], color: '#5a6a8a', ending: ['', ''], mem: []
    },
    {
      id: 17, year: 2008, key: 'p17',
      n: ["الورشة من جديد", "The Workshop Reborn"],
      who: ["ليلى قنديل", "Layla Qandil"],
      place: ["ورشة جدها بعد ما اتصلحت", "Her grandfather's workshop, repaired"],
      hook: ["ليلى صلّحت الورشة وبتبني عرايس جديدة. المرة دي إنت اللي بتبني الدفاع: كل ليلة بتختار هتحط إيه وفين.", "Layla has repaired the workshop and builds new puppets. This time you build the defence: every night you choose what goes where."],
      how: ['', ''], cast: [], color: '#e0a458', ending: ['', ''], mem: []
    },
    {
      id: 18, year: 2009, key: 'p18',
      n: ["قلب الزنبرك", "Inside the Heartspring"],
      who: ["ليلى قنديل", "Layla Qandil"],
      place: ["جوّه الزنبرك نفسه", "Inside the spring itself"],
      hook: ["ليلى حطت إيدها على الزنبرك وصحيت جوّاه: تروس وصوت جدها. لازم تظبط التروس قبل ما القلب يقف.", "Layla touches the spring and wakes up inside it: gears and her grandfather's voice. She must set the gears before the heart stops."],
      how: ['', ''], cast: [], color: '#d9a03a', ending: ['', ''], mem: []
    },
    {
      id: 19, year: 2010, key: 'p19',
      n: ["المعرض", "The Museum Opens"],
      who: ["ليلى قنديل", "Layla Qandil"],
      place: ["متحف قنديل ليلة الافتتاح", "The Qandil Museum on opening night"],
      hook: ["المتحف فتح، والفانوس الورق في النص. كل ليلة بترجعلك طريقة من الأجزاء اللي فاتت، وكلهم بيتجمعوا للعرض الأخير.", "The museum opens with the paper lantern at its centre. Each night brings back a way of play from earlier parts, as everyone gathers for the last show."],
      how: ['', ''], cast: [], color: '#a08a5a', ending: ['', ''], mem: []
    },
    {
      id: 20, year: 2011, key: 'p20',
      n: ['الستارة الأخيرة', 'The Final Curtain'],
      who: ['ليلى قنديل، حفيدة المعلم إدريس', 'Layla Qandil, master Idris\'s granddaughter'],
      place: ['متحف قنديل في المسرح بعد ما اتبنى من جديد', 'The Qandil Museum in the rebuilt theatre'],
      hook: ['ليلى فتحت متحف لجدها، وحطت في النص فانوس ورق جت به ست غريبة. أول ليلة كل العرايس رجعت… وجه معاهم قنديل النحاسي، عايز يكمّل العرض للآخر.', 'Layla opened a museum for her grandfather, with a paper lantern a stranger brought her at its centre. On the first night every puppet came back… and with them came Brass Qandil, who wants the show to go on to the end.'],
      how: ['كل ليلة بترجّعك لطريقة من الأجزاء اللي فاتت: الشيش، الحبال والملقّن، القبو، والراديو. وفي الليلة الأخيرة: شغّل الموسيقى في الأوض عشان تجيب كل العرايس للخشبة، ولما يتجمعوا كلهم اسحب حبل الستارة لآخره. وخلّي بالك من قنديل النحاسي عند باب الكابينة.', 'Each night brings back a way of play from the earlier parts: the shutters, the ropes and the Prompter, the vault, and the radio. On the last night: play music in the rooms to draw every puppet to the stage, and once they are all there, pull the curtain rope all the way. Watch for Brass Qandil at the booth door.'],
      cast: ['qandil', 'zahra', 'bahloul', 'mismar', 'tartour', 'diver', 'rammad'],
      color: '#c9a227',
      ending: ['الستارة نزلت لأول مرة من 1983. العرايس انحنت للكراسي الفاضية، وقنديل النحاسي حط إيده على قلبه ووقف. الفانوس طفى، والمسرح نام أخيرًا.', 'The curtain fell for the first time since 1983. The puppets bowed to the empty seats, and Brass Qandil laid a hand on his heart and stood still. The lantern went dark, and the theatre finally slept.'],
      mem: [
        ['ليلى لقت جواب من جدها: «لو الزنبرك رجع، ادّيهم النهاية اللي المسرحية عمرها ما خدتها».', 'Layla finds a letter from her grandfather: "If the spring comes back, give them the ending the play never had."'],
        ['قنديل النحاسي مش جدك. جدك حط صوته في الزنبرك، والنحاس اتعلم يقلّده.', 'Brass Qandil is not your grandfather. Your grandfather put his voice into the spring, and the brass learned to copy it.'],
        ['في دفتر قديم: «بنت الفنار مستنية أبوها. المسرحية مخلصتش عشان هو مرجعش».', 'In an old notebook: "The lighthouse daughter waits for her father. The play never ended because he never came back."'],
        ['الكرسي رقم 0 كان محجوز لبنت المعلم، أمك. هي كانت أول جمهور للعرايس.', 'Seat 0 was reserved for the master\'s daughter, your mother. She was the puppets\' first audience.'],
        ['العرض جاهز. الليلة الستارة لازم تنزل.', 'The show is ready. Tonight the curtain must fall.']
      ]
    }
  ];

  /* ---------------- the play «Daughter of the Lighthouse» (the Prompter's lines, in order) ---------------- */
  D.play = [
    ['البحر هادي الليلة يا فنار.', 'The sea is calm tonight, lighthouse.'],
    ['ولّع نورك عشان أبويا يشوف الطريق.', 'Light your lamp so my father can see the way.'],
    ['المركب طلع الصبح ولسه مرجعش.', 'The boat left at dawn and has not come back.'],
    ['الموج بيعدّ الساعات بدالي.', 'The waves count the hours for me.'],
    ['لو نمت، مين هيستناه؟', 'If I sleep, who will wait for him?'],
    ['يا ريح، قولي له إن الشاي لسه سخن.', 'Wind, tell him the tea is still warm.'],
    ['شايفة نور بعيد… ولا ده نجم؟', 'I see a far light… or is it a star?'],
    ['الفنار مبيكدبش، النور ده مركب.', 'The lighthouse never lies, that light is a boat.'],
    ['هفضل صاحية لحد آخر موجة.', 'I will stay awake until the last wave.'],
    ['يا جمهور، متمشوش قبل ما يرجع.', 'Audience, don\'t leave before he returns.'],
    ['الستارة مش هتنزل غير لما الباب يخبّط.', 'The curtain will not fall until the door knocks.'],
    ['سامعة خطوة على السلم…', 'I hear a step on the stairs…']
  ];

  /* ---------------- rooms (map x,y are 0..1 inside the map box) ---------------- */
  D.rooms = {
    p1: {
      stage:   { n: ['منصة العرض', 'Display stage'], x: .5, y: .1, k: 'stage' },
      bench:   { n: ['ترابيزة النحت', 'Carving bench'], x: .2, y: .3, k: 'bench' },
      store:   { n: ['المخزن', 'Store room'], x: .8, y: .3, k: 'store' },
      baskets: { n: ['سلال الخيوط', 'Thread baskets'], x: .5, y: .38, k: 'baskets' },
      furnace: { n: ['فرن الصهر', 'Smelting furnace'], x: .1, y: .56, k: 'furnace' },
      whall:   { n: ['الممر الشمال', 'Left hall'], x: .3, y: .62, k: 'hall' },
      ehall:   { n: ['الممر اليمين', 'Right hall'], x: .7, y: .62, k: 'hall' },
      wdoor:   { n: ['جنب الباب الشمال', 'By the left door'], x: .34, y: .86, k: 'door', nocam: true },
      edoor:   { n: ['جنب الباب اليمين', 'By the right door'], x: .66, y: .86, k: 'door', nocam: true }
    },
    p2: {
      rafters: { n: ['حبال السقف', 'Rafters'], x: .5, y: .07, k: 'rafters' },
      stage:   { n: ['الخشبة', 'The stage'], x: .5, y: .27, k: 'tstage' },
      balcony: { n: ['البلكون', 'Balcony'], x: .13, y: .2, k: 'balcony' },
      aisleL:  { n: ['ممر الصالة الشمال', 'Left aisle'], x: .3, y: .55, k: 'aisle' },
      aisleR:  { n: ['ممر الصالة اليمين', 'Right aisle'], x: .7, y: .55, k: 'aisle' },
      dressing:{ n: ['أوضة اللبس', 'Dressing room'], x: .88, y: .2, k: 'dressing' },
      lobby:   { n: ['البهو', 'Lobby'], x: .87, y: .74, k: 'lobby' },
      corridor:{ n: ['طرقة الكابينة', 'Booth hallway'], x: .5, y: .86, k: 'hall', nocam: true }
    },
    p5: {
      gallery: { n: ['صالة العرض', 'Gallery'], x: .5, y: .12, k: 'stage' },
      archive: { n: ['الأرشيف', 'Archive'], x: .18, y: .3, k: 'store' },
      cafe:    { n: ['الكافيه', 'Café'], x: .82, y: .3, k: 'lobby' },
      basement:{ n: ['سلم القبو', 'Vault stairs'], x: .12, y: .6, k: 'furnace' },
      whall:   { n: ['الممر الشمال', 'Left hall'], x: .32, y: .62, k: 'hall' },
      ehall:   { n: ['الممر اليمين', 'Right hall'], x: .68, y: .62, k: 'hall' },
      wdoor:   { n: ['جنب الباب الشمال', 'By the left door'], x: .36, y: .86, k: 'door', nocam: true },
      edoor:   { n: ['جنب الباب اليمين', 'By the right door'], x: .64, y: .86, k: 'door', nocam: true }
    },
    p5f: {
      rafters: { n: ['حبال السقف', 'Rafters'], x: .5, y: .06, k: 'rafters' },
      stage:   { n: ['الخشبة', 'The stage'], x: .5, y: .26, k: 'tstage' },
      wing:    { n: ['الكواليس', 'The wings'], x: .17, y: .2, k: 'dressing' },
      gallery: { n: ['صالة العرض', 'Gallery'], x: .83, y: .2, k: 'stage' },
      aisleL:  { n: ['ممر الصالة الشمال', 'Left aisle'], x: .25, y: .52, k: 'aisle' },
      aisleR:  { n: ['ممر الصالة اليمين', 'Right aisle'], x: .75, y: .52, k: 'aisle' },
      basement:{ n: ['سلم القبو', 'Vault stairs'], x: .1, y: .78, k: 'furnace' },
      lobby:   { n: ['البهو', 'Lobby'], x: .9, y: .78, k: 'lobby' },
      door:    { n: ['باب الكابينة', 'Booth door'], x: .5, y: .88, k: 'door', nocam: true }
    }
  };

  /* Part 3 sonar layouts, one per night: nodes + three diver routes (to hL/hT/hR) + three cables (A/B/C) */
  D.vault = [
    { n: ['أوضة الطرمبات', 'Pump room'] },
    { n: ['أرشيف السلك', 'Wire archive'] },
    { n: ['صالة النول', 'Loom hall'] },
    { n: ['النفق الغرقان', 'Flooded tunnel'] },
    { n: ['القلب', 'The Heart'] }
  ];

  /* Part 4 ruin rooms */
  D.ruins = {
    foyer:   { n: ['المدخل', 'Foyer'], x: .5, y: .12 },
    stalls:  { n: ['الكراسي', 'Stalls'], x: .22, y: .28 },
    stage:   { n: ['الخشبة', 'Stage'], x: .78, y: .28 },
    pit:     { n: ['حفرة الأوركسترا', 'Orchestra pit'], x: .5, y: .44 },
    wardrobe:{ n: ['أوضة الهدوم', 'Wardrobe'], x: .14, y: .58 },
    stairs:  { n: ['سلم القبو', 'Vault stairs'], x: .86, y: .58 },
    hallL:   { n: ['الطرقة الشمال', 'Left corridor'], x: .32, y: .74 },
    hallR:   { n: ['الطرقة اليمين', 'Right corridor'], x: .68, y: .74 },
    cart:    { n: ['عربيتك', 'Your cart'], x: .5, y: .9, me: true }
  };
})();
