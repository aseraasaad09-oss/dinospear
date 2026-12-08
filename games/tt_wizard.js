// THE TEXT — wizard V01: ONE question at a time (like a chat assistant's question card), choices for everything,
// "Other" to write your own, Back any time. At the end it WRITES the story from your answers, shows it, and makes the game.
// Talks to text.html through window.TT_API (make / edit). No internet needed.
(function () {
  'use strict';
  var en = function () { try { return (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return en() ? e : a; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  // ---------- the questions, in order ----------
  // type: 'text' (write) or 'one' (choose one). o = [value, ar label, en label, ar note, en note]
  var Q = [
    { k: 'idea', type: 'text', ar: 'فكرة اللعبة إيه؟', en: 'What is your game idea?', hint: ['سطر أو اتنين بس. مثال: داينو صغير بيدوّر على أخوه اللي الظل خطفه.', 'One or two lines. Example: a little dino looks for his brother who was taken by the shadow.'],
      chips: [['داينو بيدوّر على أخوه المخطوف', 'A dino looks for his kidnapped brother'], ['روبوت تايه في الفضاء عايز يرجع بيته', 'A lost robot wants to get home from space'], ['بنت بتنقذ مدينتها من ساحر شرير', 'A girl saves her city from an evil wizard'], ['قطة بتسرق كنز القرصان', 'A cat steals the pirate\'s treasure']] },
    { k: 'genre', type: 'one', ar: 'نوع اللعبة إيه؟', en: 'What kind of game?', o: [
      ['adventure', 'مغامرة', 'Adventure', 'استكشاف وأماكن كتير', 'Explore many places'], ['action', 'أكشن', 'Action', 'قتال وجري وزعما', 'Fights, running and bosses'],
      ['horror', 'رعب', 'Horror', 'ضلمة وأشباح وتسلل', 'Dark, ghosts and sneaking'], ['comedy', 'كوميدي', 'Comedy', 'مواقف تضحّك', 'Funny moments'],
      ['scifi', 'خيال علمي', 'Sci-fi', 'فضاء وروبوتات', 'Space and robots'], ['mystery', 'ألغاز وتحقيق', 'Mystery', 'أسرار ومفاتيح وأبواب', 'Secrets, keys and doors'],
      ['fantasy', 'سحر وخيال', 'Fantasy', 'قلاع وتنانين وسحرة', 'Castles, dragons and wizards'], ['race', 'سباق', 'Racing', 'عربيات ومطاردات', 'Cars and chases']] },
    { k: 'heroType', type: 'one', ar: 'البطل إيه؟', en: 'Who is the hero?', o: [
      ['dino', 'داينو', 'A dino', 'زي DINOSPEAR', 'Like DINOSPEAR'], ['kid', 'ولد', 'A boy', '', ''], ['girl', 'بنت', 'A girl', '', ''], ['robot', 'روبوت', 'A robot', '', ''],
      ['cat', 'قطة', 'A cat', '', ''], ['knight', 'فارس', 'A knight', '', ''], ['ninja', 'نينجا', 'A ninja', '', '']] },
    { k: 'heroName', type: 'text', short: 1, ar: 'البطل اسمه إيه؟', en: 'What is the hero called?', hint: ['اختار اسم أو اكتب اسم من عندك.', 'Pick one or write your own.'],
      chips: [['ريكس', 'Rex'], ['زيزو', 'Zizo'], ['ليلى', 'Layla'], ['نور', 'Noor'], ['بيبو', 'Bebo'], ['مكس', 'Max']] },
    { k: 'villain', type: 'one', ar: 'مين الشرير؟', en: 'Who is the villain?', o: [
      ['shadow', 'الظل', 'The Shadow', 'ظل أسود بيسرق الألوان', 'A black shadow that steals colours'], ['monster', 'وحش ضخم', 'A huge monster', '', ''],
      ['wizard', 'ساحر شرير', 'An evil wizard', '', ''], ['robot', 'روبوت شرير', 'An evil robot', '', ''], ['dragon', 'تنين', 'A dragon', '', ''],
      ['pirate', 'قرصان', 'A pirate captain', '', ''], ['ghost', 'شبح', 'A ghost', '', '']] },
    { k: 'friend', type: 'one', ar: 'البطل معاه صاحب؟', en: 'Does the hero have a friend?', o: [
      ['بندق', 'أيوه — بندق (بيضحّك)', 'Yes — Bondo (funny)', '', ''], ['فلفل', 'أيوه — فلفل (ذكي)', 'Yes — Fluffy (smart)', '', ''], ['زوزو', 'أيوه — زوزو (جبان)', 'Yes — Zozo (scared of everything)', '', ''], ['', 'لأ، لوحده', 'No, alone', '', '']] },
    { k: 'place', type: 'one', ar: 'القصة بتبدأ فين؟', en: 'Where does it start?', o: [
      ['forest', 'غابة', 'A forest', '', ''], ['desert', 'صحرا', 'A desert', '', ''], ['city', 'مدينة', 'A city', '', ''], ['space', 'الفضاء', 'Space', '', ''],
      ['sea', 'بحر وجزر', 'Sea and islands', '', ''], ['castle', 'قلعة', 'A castle', '', ''], ['volcano', 'بركان', 'A volcano', '', ''], ['ice', 'أرض التلج', 'Snow land', '', '']] },
    { k: 'goal', type: 'one', ar: 'البطل عايز يعمل إيه؟', en: 'What does the hero want?', o: [
      ['rescue', 'ينقذ حد', 'Save someone', '', ''], ['treasure', 'يلاقي كنز', 'Find a treasure', '', ''], ['escape', 'يهرب', 'Escape', '', ''], ['boss', 'يهزم الشرير', 'Beat the villain', '', ''], ['home', 'يرجع بيته', 'Get back home', '', '']] },
    { k: 'len', type: 'one', ar: 'القصة طولها قد إيه؟', en: 'How long?', o: [
      ['3', 'قصيرة — 3 فصول', 'Short — 3 chapters', '10 دقايق لعب', '10 minutes'], ['5', 'متوسطة — 5 فصول', 'Medium — 5 chapters', '', ''], ['8', 'طويلة — 8 فصول', 'Long — 8 chapters', 'كل فصل لعبة مختلفة', 'Every chapter a different game']] },
    { k: 'ending', type: 'one', ar: 'النهاية تبقى إزاي؟', en: 'How should it end?', o: [
      ['happy', 'سعيدة', 'Happy', '', ''], ['twist', 'مفاجأة', 'A twist', 'حاجة محدش متوقعها', 'Nobody sees it coming'], ['funny', 'تضحّك', 'Funny', '', ''], ['open', 'مفتوحة (فيها جزء تاني)', 'Open (part 2 coming)', '', '']] },
    { k: 'players', type: 'one', ar: 'هتلعبوها كام واحد؟', en: 'How many players?', o: [['1', 'لاعب واحد', 'One player', '', ''], ['2', 'اتنين مع بعض', 'Two together', 'الشاشة بتتقسم', 'Split screen', '']] },
    { k: 'level', type: 'one', ar: 'صعوبتها قد إيه؟', en: 'How hard?', o: [['1', 'سهلة', 'Easy', '', ''], ['2', 'عادية', 'Normal', '', ''], ['3', 'صعبة', 'Hard', '', '']] },
    { k: 'title', type: 'text', short: 1, ar: 'آخر سؤال: اسم اللعبة إيه؟', en: 'Last one: what is the game called?', hint: ['أو دوس «اقترح اسم».', 'Or tap “Suggest a name”.'], suggest: 1 }
  ];

  // ---------- the story writer ----------
  var HERO = { dino: ['داينو صغير', 'a little dino'], kid: ['ولد شجاع', 'a brave boy'], girl: ['بنت شجاعة', 'a brave girl'], robot: ['روبوت صغير', 'a small robot'], cat: ['قطة شقية', 'a cheeky cat'], knight: ['فارس', 'a knight'], ninja: ['نينجا', 'a ninja'] };
  var VIL = { shadow: ['الظل', 'the Shadow'], monster: ['الوحش الضخم', 'the huge monster'], wizard: ['الساحر الشرير', 'the evil wizard'], robot: ['الروبوت الشرير', 'the evil robot'], dragon: ['التنين', 'the dragon'], pirate: ['القرصان', 'the pirate captain'], ghost: ['الشبح', 'the ghost'] };
  var PLACE = { forest: ['الغابة', 'the forest'], desert: ['الصحرا', 'the desert'], city: ['المدينة', 'the city'], space: ['الفضاء', 'space'], sea: ['البحر والجزيرة', 'the sea and the island'], castle: ['القلعة', 'the castle'], volcano: ['البركان', 'the volcano'], ice: ['أرض التلج', 'the snow land'], cave: ['الكهف', 'the cave'] };
  var ORDER = { 3: ['explore', 'chase', 'boss'], 5: ['explore', 'stealth', 'puzzle', 'fly', 'boss'], 8: ['explore', 'talk', 'chase', 'stealth', 'puzzle', 'fly', 'defend', 'boss'] };
  var GOALTXT = { rescue: ['ينقذ صاحبه المخطوف', 'save a kidnapped friend'], treasure: ['يلاقي الكنز الدهبي', 'find the golden treasure'], escape: ['يهرب من المكان ده', 'escape from this place'], boss: ['يهزم ', 'defeat '], home: ['يرجع بيته', 'get back home'] };
  var TONE = {
    comedy: [['وطبعاً وقع على وشه أول ما بدأ.', 'and of course he fell on his face right away.'], ['وصاحبه فضل يضحك لحد ما وقع هو كمان.', 'and his friend laughed until he fell too.']],
    horror: [['والدنيا كانت ضلمة وساكتة بشكل يخوّف.', 'and it was dark and too quiet.'], ['وسمع صوت حاجة بتتنفس وراه.', 'and he heard something breathing behind him.']],
    scifi: [['والكمبيوتر بتاعه قال: «خطر!».', 'and his computer said: "Danger!".'], ['والنجوم كانت بتلمع حواليه.', 'and stars were shining all around.']],
    def: [['وقلبه كان بيدق جامد.', 'and his heart was beating fast.'], ['بس هو ما استسلمش.', 'but he did not give up.']]
  };
  function story(a) {
    var ar = !en(), L = function (p) { return ar ? p[0] : p[1]; };
    var hn = a.heroName || L(['ريكس', 'Rex']), ht = L(HERO[a.heroType] || HERO.dino), vn = L(VIL[a.villain] || VIL.shadow), fr = a.friend, n = +(a.len || 5);
    var places = [a.place || 'forest'].concat(['cave', 'desert', 'sea', 'ice', 'volcano', 'city', 'castle', 'space'].filter(function (p) { return p !== a.place; }));
    if (a.genre === 'scifi') places = ['space'].concat(places.filter(function (p) { return p !== 'space'; }));
    if (a.genre === 'horror') places.splice(1, 0, 'cave');
    var goal = a.goal === 'boss' ? L(GOALTXT.boss) + vn : L(GOALTXT[a.goal] || GOALTXT.treasure);
    var tone = TONE[a.genre] || TONE.def, tl = function () { return L(pick(tone)); };
    var F = function (s) { return fr ? s : ''; };
    var C = {
      explore: function (pl) { return ar ? 'كان فيه ' + ht + ' اسمه ' + hn + '، عايش في ' + pl + '. ' + (a.idea ? a.idea.replace(/[.。]+$/, '') + '. ' : '') + 'في يوم ' + vn + ' الشرير ظهر وخرّب كل حاجة، و' + hn + ' قرر ' + goal + '. ' + F('صاحبه ' + fr + ' قال: «أنا جاي معاك!». ') + hn + ' بدأ يستكشف ' + pl + ' ويدوّر على أول علامة، ' + tl()
        : 'There was ' + ht + ' named ' + hn + ' who lived in ' + pl + '. ' + (a.idea ? a.idea.replace(/[.]+$/, '') + '. ' : '') + 'One day ' + vn + ' appeared and ruined everything, so ' + hn + ' decided to ' + goal + '. ' + F('His friend ' + fr + ' said: "I am coming with you!". ') + hn + ' started to explore ' + pl + ' and search for the first clue, ' + tl(); },
      talk: function (pl) { return ar ? 'في ' + pl + ' قابل ' + hn + ' عجوز حكيم. العجوز قال له سر: «' + vn + ' بيخاف من النور». ' + hn + ' سأله أسئلة كتير عشان يفهم اللغز.' : 'In ' + pl + ' ' + hn + ' met a wise old man. He told him a secret: "' + vn + ' is afraid of the light". ' + hn + ' asked many questions to solve the mystery.'; },
      chase: function (pl) { return ar ? 'فجأة جنود ' + vn + ' شافوه! ' + hn + ' جري بأقصى سرعة في ' + pl + ' وهو بيهرب منهم، ونط فوق الصخور، ' + tl() : 'Suddenly ' + vn + '\'s soldiers saw him! ' + hn + ' ran as fast as he could through ' + pl + ', escaping them and jumping over rocks, ' + tl(); },
      stealth: function (pl) { return ar ? 'عند ' + pl + ' كان فيه حراس في كل حتة. ' + hn + ' اتسلل بهدوء من غير ما حد يشوفه' + F('، و' + fr + ' كان بيكتم ضحكته') + '.' : 'At ' + pl + ' there were guards everywhere. ' + hn + ' sneaked quietly so nobody saw him' + F(', while ' + fr + ' tried not to laugh') + '.'; },
      puzzle: function (pl) { return ar ? 'في ' + pl + ' لقى باب كبير مقفول. لازم يزق الصناديق ويلاقي المفتاح عشان البوابة تتفتح.' : 'In ' + pl + ' he found a big locked door. He had to push the boxes and find the key to open the gate.'; },
      fly: function (pl) { return ar ? hn + ' ركب طيارة صغيرة وطار في السما فوق ' + pl + '، والريح كانت جامدة، ' + tl() : hn + ' took a small plane and flew in the sky over ' + pl + ', and the wind was strong, ' + tl(); },
      defend: function (pl) { return ar ? 'جيش ' + vn + ' بيهجم على القرية اللي في ' + pl + '! ' + hn + ' لازم يحمي الناس ويدافع عنهم لحد ما الهجوم يخلص.' : vn + '\'s army attacks the village in ' + pl + '! ' + hn + ' must protect the people and defend them until the attack ends.'; },
      boss: function (pl) { return ar ? 'وأخيراً، في ' + pl + '، ' + hn + ' وقف قدام ' + vn + ' الشرير. المعركة الكبيرة بدأت، و' + hn + ' حارب بكل قوته عشان يهزمه.' : 'At last, in ' + pl + ', ' + hn + ' stood in front of ' + vn + '. The big battle began, and ' + hn + ' fought with all his strength to defeat the villain.'; }
    };
    var END = {
      happy: ['وفي الآخر كل حاجة رجعت أحلى من الأول، والكل عمل حفلة كبيرة لـ' + hn + '.', 'In the end everything was better than before, and everyone threw a big party for ' + hn + '.'],
      twist: ['بس المفاجأة: ' + vn + ' طلع ' + (fr ? fr + ' متنكّر' : 'أخو ' + hn + ' الضايع') + '! وفهم إنه كان بيدوّر على صاحب.', 'But the twist: ' + vn + ' was ' + (fr ? fr + ' in disguise' : hn + '\'s lost brother') + ' all along, looking for a friend!'],
      funny: ['و' + vn + ' عيّط وقال إنه كان جعان بس، فـ' + hn + ' عزمه على ساندوتش.', 'And ' + vn + ' cried and said he was only hungry, so ' + hn + ' gave him a sandwich.'],
      open: ['بس ' + hn + ' لقى خريطة جديدة… والمغامرة الجاية لسه هتبدأ. (يتبع)', 'But ' + hn + ' found a new map… the next adventure is about to begin. (To be continued)']
    };
    var modes = ORDER[n] || ORDER[5], out = [];
    if (a.genre === 'race' && modes.indexOf('chase') < 0) modes = modes.slice(); if (a.genre === 'race') modes[1] = 'chase';
    if (a.genre === 'horror' && n >= 5) modes[1] = 'stealth';
    modes.forEach(function (m, i) { var pl = L(PLACE[places[i % places.length]] || PLACE.forest); var t = C[m](pl); if (i === modes.length - 1) t += ' ' + L(END[a.ending] || END.happy); out.push((ar ? 'الفصل ' : 'Chapter ') + (i + 1) + '\n' + t); });
    return out.join('\n\n');
  }
  function suggestTitle(a) {
    var hn = a.heroName || T('ريكس', 'Rex'), v = T((VIL[a.villain] || VIL.shadow)[0], (VIL[a.villain] || VIL.shadow)[1]);
    return pick(en() ? [hn + ' and ' + v, 'The ' + hn + ' Quest', hn + ': ' + ({ treasure: 'The Gold', rescue: 'The Rescue', escape: 'The Escape', boss: 'Last Battle', home: 'Way Home' }[a.goal] || 'Adventure')]
      : [hn + ' و' + v, 'رحلة ' + hn, hn + ': ' + ({ treasure: 'الكنز الدهبي', rescue: 'الإنقاذ', escape: 'الهروب الكبير', boss: 'المعركة الأخيرة', home: 'طريق البيت' }[a.goal] || 'المغامرة')]).slice(0, 40);
  }

  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = '#ttw{position:fixed;inset:0;z-index:60;background:radial-gradient(circle at 50% 0%,rgba(124,58,237,.35),#070b18 70%);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}' +
    '#ttw .box{width:100%;max-width:600px;background:#0f172a;border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:18px;box-shadow:0 30px 80px rgba(0,0,0,.6);max-height:calc(100vh - 32px);overflow:auto}' +
    '#ttw .bar{height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin:6px 0 14px}#ttw .bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#a78bfa);transition:width .35s}' +
    '#ttw .hd{display:flex;align-items:center;gap:8px;font-weight:800;color:#94a3b8;font-size:13px}#ttw .hd .sp{flex:1}#ttw .hd button{border:0;background:rgba(255,255,255,.08);color:#fff;border-radius:10px;padding:7px 11px;font-weight:800;cursor:pointer}' +
    '#ttw h2{font-size:clamp(20px,4.5vw,26px);margin:4px 0 6px;line-height:1.4}#ttw .hint{color:#94a3b8;margin:0 0 12px;line-height:1.6;font-size:14px}' +
    '#ttw .ops{display:grid;gap:8px}#ttw .op{display:flex;gap:12px;align-items:center;text-align:start;border:2px solid #1e293b;background:#111a33;color:#fff;border-radius:16px;padding:12px 14px;cursor:pointer;font:inherit;transition:border-color .15s,transform .1s}' +
    '#ttw .op:hover,#ttw .op:focus-visible{border-color:#a78bfa;outline:none}#ttw .op:active{transform:scale(.98)}#ttw .op .n{flex:0 0 28px;height:28px;border-radius:9px;background:rgba(255,255,255,.08);display:grid;place-items:center;font-weight:900;font-size:13px;color:#cbd5e1}' +
    '#ttw .op b{display:block;font-size:16px}#ttw .op small{display:block;color:#94a3b8;font-size:12.5px;margin-top:2px}#ttw .op.on{border-color:#22c55e;background:#14532d}' +
    '#ttw .own{display:flex;gap:8px;margin-top:8px}#ttw .own input,#ttw textarea{flex:1;width:100%;box-sizing:border-box;background:#0b1224;color:#fff;border:2px solid #334155;border-radius:14px;padding:12px;font:inherit;font-size:16px}#ttw textarea{min-height:96px;resize:vertical}' +
    '#ttw .own input:focus,#ttw textarea:focus{outline:none;border-color:#22c55e}#ttw .go{border:0;border-radius:14px;padding:12px 18px;font-weight:900;background:#22c55e;color:#052e16;cursor:pointer;font:inherit;font-weight:900}' +
    '#ttw .chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#ttw .chips button{border:1px solid #334155;background:#111a33;color:#e2e8f0;border-radius:999px;padding:7px 12px;cursor:pointer;font:inherit;font-size:13px}' +
    '#ttw .stage{animation:ttwIn .28s ease both}#ttw .stage.out{animation:ttwOut .18s ease both}@keyframes ttwIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes ttwOut{to{opacity:0;transform:translateY(-10px)}}' +
    '#ttw .story{white-space:pre-wrap;line-height:1.9;background:#0b1224;border-radius:16px;padding:14px;max-height:46vh;overflow:auto;font-size:15.5px}#ttw .row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}' +
    '#ttw .row2 button{border:0;border-radius:14px;padding:12px 16px;font-weight:900;cursor:pointer;font:inherit;font-weight:900;background:rgba(255,255,255,.1);color:#fff}#ttw .row2 button.p{background:#22c55e;color:#052e16}' +
    '#ttw .dots span{display:inline-block;width:9px;height:9px;border-radius:50%;background:#a78bfa;margin:0 3px;animation:ttwD 1s infinite}#ttw .dots span:nth-child(2){animation-delay:.15s}#ttw .dots span:nth-child(3){animation-delay:.3s}@keyframes ttwD{50%{transform:translateY(-6px);opacity:.4}}';
  document.head.appendChild(css);
  var root = null, ans = {}, step = 0, onKey = null;
  function close() { if (root) root.remove(); root = null; removeEventListener('keydown', onKey); }
  function frame(inner, pct, label) {
    var stage = root.querySelector('.stage'); var draw = function () {
      root.querySelector('.box').innerHTML = '<div class="hd"><button type="button" data-back>' + T('→ رجوع', '← Back') + '</button><span class="sp"></span><span>' + label + '</span><button type="button" data-x aria-label="close">✕</button></div><div class="bar"><i style="width:' + pct + '%"></i></div><div class="stage">' + inner + '</div>';
      root.querySelector('[data-x]').onclick = close; root.querySelector('[data-back]').onclick = function () { if (step > 0) { step--; render(); } else close(); };
      wire();
    };
    if (stage) { stage.classList.add('out'); setTimeout(draw, 170); } else draw();
  }
  var wire = function () {};
  function next(v) { var q = Q[step]; ans[q.k] = v; step++; if (step >= Q.length) writeStory(); else render(); }
  function render() {
    var q = Q[step], label = T('سؤال ', 'Question ') + (step + 1) + T(' من ', ' of ') + Q.length, pct = Math.round(100 * step / Q.length), h = '<h2>' + esc(T(q.ar, q.en)) + '</h2>';
    if (q.hint) h += '<p class="hint">' + esc(T(q.hint[0], q.hint[1])) + '</p>';
    if (q.type === 'one') {
      h += '<div class="ops">' + q.o.map(function (o, i) { var note = T(o[3], o[4]); return '<button type="button" class="op' + (ans[q.k] === o[0] ? ' on' : '') + '" data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span><b>' + esc(T(o[1], o[2])) + '</b>' + (note ? '<small>' + esc(note) + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
      h += '<div class="own"><input type="text" maxlength="40" dir="auto" placeholder="' + esc(T('✍️ غير كده — اكتب إجابتك', '✍️ Something else — write it')) + '"><button type="button" class="go" data-own>' + T('التالي', 'Next') + '</button></div>' +
        '<div class="row2"><button type="button" data-pick>🎲 ' + T('مش عارف — اختار انت', 'Not sure — you pick') + '</button></div>';
    } else {
      if (q.chips) h += '<div class="chips">' + q.chips.map(function (c, i) { return '<button type="button" data-c="' + i + '">' + esc(T(c[0], c[1])) + '</button>'; }).join('') + '</div>';
      if (q.suggest) h += '<div class="chips"><button type="button" data-sug>✨ ' + T('اقترح اسم', 'Suggest a name') + '</button></div>';
      h += q.short ? '<div class="own"><input type="text" maxlength="40" dir="auto"><button type="button" class="go" data-go>' + T('التالي ↵', 'Next ↵') + '</button></div>'
        : '<textarea maxlength="400" dir="auto"></textarea><div class="row2"><button type="button" class="p" data-go>' + T('التالي ↵', 'Next ↵') + '</button><button type="button" data-skip>' + T('مش عارف — كمّل', 'Not sure — skip') + '</button></div>';
    }
    wire = function () {
      var box = root.querySelector('.stage'), inp = box.querySelector('input,textarea');
      if (inp && q.type === 'text') { inp.value = ans[q.k] || (q.k === 'title' ? suggestTitle(ans) : ''); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60); }
      box.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { next(q.o[+b.dataset.i][0]); }; });
      box.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { inp.value = T(q.chips[+b.dataset.c][0], q.chips[+b.dataset.c][1]); if (q.short) next(inp.value.trim()); else inp.focus(); }; });
      var sg = box.querySelector('[data-sug]'); if (sg) sg.onclick = function () { inp.value = suggestTitle(ans); };
      var go = box.querySelector('[data-go]'); if (go) go.onclick = function () { var v = inp.value.replace(/[<>]/g, '').trim(); if (!v && q.k === 'title') v = suggestTitle(ans); if (!v && q.short && q.chips) { var ch = q.chips[Math.floor(Math.random() * q.chips.length)]; v = T(ch[0], ch[1]); } if (!v && q.short) { inp.focus(); return; } next(v); };
      var sk = box.querySelector('[data-skip]'); if (sk) sk.onclick = function () { next(''); };
      // 9/12 fix: "Next" with nothing typed used to do nothing (it looked stuck). Now it keeps your earlier pick, or picks one for you.
      var ow = box.querySelector('[data-own]'); if (ow) ow.onclick = function () { var v = inp.value.replace(/[<>]/g, '').trim(); if (!v) v = ans[q.k] || q.o[Math.floor(Math.random() * q.o.length)][0]; next(v); };
      var pk = box.querySelector('[data-pick]'); if (pk) pk.onclick = function () { next(q.o[Math.floor(Math.random() * q.o.length)][0]); };
      if (inp && q.type === 'one') inp.onkeydown = function (e) { if (e.key === 'Enter') ow.onclick(); };
      if (inp && q.short) inp.onkeydown = function (e) { if (e.key === 'Enter') go.onclick(); };
      if (inp && !q.short && q.type === 'text') inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go.onclick(); } };
    };
    frame(h, pct, label);
  }
  function writeStory() {
    wire = function () {};
    frame('<h2>' + T('بكتب قصتك…', 'Writing your story…') + '</h2><p class="dots"><span></span><span></span><span></span></p>', 100, '✨');
    setTimeout(showStory, 900);
  }
  function gameAns() {
    var g = { players: ans.players || '1', level: ans.level || '2', n_hero: ans.heroName || T('ريكس', 'Rex'), w_goal: ({ rescue: 'rescue', treasure: 'treasure', escape: 'escape', boss: 'boss', home: 'escape' }[ans.goal] || 'boss') + ' ' + T('', ''), about: (ans.idea || '').slice(0, 90), play: 'mix' };
    var v = VIL[ans.villain]; if (v) g.n_boss = T(v[0], v[1]); else if (ans.villain) g.n_boss = ans.villain;
    if (ans.friend) g.n_friend1 = ans.friend;
    g.w_mood = ans.genre === 'comedy' ? 'funny' : ans.genre === 'horror' ? 'scary' : 'epic';
    g.attack = ans.heroType === 'knight' || ans.heroType === 'ninja' ? 'sword' : ans.genre === 'scifi' || ans.heroType === 'robot' ? 'shoot' : 'sword';
    return g;
  }
  function showStory() {
    var title = ans.title || suggestTitle(ans), st = story(ans);
    frame('<h2>📖 ' + esc(title) + '</h2><p class="hint">' + T('دي القصة اللي اتكتبت من إجاباتك. كل فصل = لعبة.', 'This story was written from your answers. Every chapter = a game.') + '</p><div class="story">' + esc(st) + '</div>' +
      '<div class="row2"><button type="button" class="p" data-play>▶ ' + T('اعمل اللعبة والعب', 'Make the game & play') + '</button><button type="button" data-again>🔄 ' + T('قصة تانية', 'Another story') + '</button><button type="button" data-edit>✏️ ' + T('عدّل القصة بإيدي', 'Edit it myself') + '</button></div>', 100, T('القصة جاهزة ✓', 'Story ready ✓'));
    wire = function () {
      var box = root.querySelector('.stage');
      box.querySelector('[data-play]').onclick = function () { var a = gameAns(); close(); if (window.TT_API) window.TT_API.make(title, st, a); };
      box.querySelector('[data-again]').onclick = showStory;
      box.querySelector('[data-edit]').onclick = function () { var a = gameAns(); close(); if (window.TT_API) window.TT_API.edit(title, st, a); };
    };
  }
  window.TT_WIZ = {
    open: function () {
      close(); ans = {}; step = 0; root = document.createElement('div'); root.id = 'ttw'; root.dir = en() ? 'ltr' : 'rtl'; root.innerHTML = '<div class="box"></div>'; document.body.appendChild(root);
      onKey = function (e) { if (!root) return; if (e.key === 'Escape') close(); var q = Q[step]; if (q && q.type === 'one' && /^[1-9]$/.test(e.key) && document.activeElement.tagName !== 'INPUT') { var o = q.o[+e.key - 1]; if (o) next(o[0]); } };
      addEventListener('keydown', onKey); render();
    },
    story: story, questions: Q
  };
})();
