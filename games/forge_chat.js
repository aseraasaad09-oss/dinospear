// STORY FORGE CHAT V03 (13/12, V2.16: also exposes window.ForgeStory for DINO Chat; set window.__forgeChatHeadless to skip the floating box) · V01 (V2.14) — «الراوي», a story helper chatbot inside THE TEXT / Story Forge.
// It works with no internet and no AI key: a small rule-based helper made for this game.
//   * "اكتبلي قصة عن قطة في الفضا" → writes a full story (5 chapters) with the right game words
//     (jump, coins, enemy, boss, treasure…) so every chapter becomes a good level, and puts it in the story box
//   * asks you step by step (hero → place → enemy → goal → friend) when you just say "ساعدني"
//   * "راجع قصتي" → checks your own story: chapters, hero name, a boss at the end, questions it can make
//   * "زود فصل" / "خليها أصعب" / "خليها مضحكة" / "غيّر البطل لـ ..." edit the story in the box
//   * quick buttons under every answer, so on a phone you hardly type
// Loaded by text.html; it only touches #wTitle and #wStory (the write page) and fires their input events.
(function () {
  if (window.__forgeChat) return; window.__forgeChat = 1;
  const EN = (() => { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  const T = (ar, en) => EN ? en : ar;
  const $ = id => document.getElementById(id);
  const pick = (a, r) => a[Math.floor((r || Math.random)() * a.length) % a.length];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let open = false, flow = null, last = null;   // V03: declared first so the story maker also works with no chat box (DINO Chat)

  // ---------- the story maker ----------
  const PLACES = {
    forest: { ar: ['الغابة المسحورة', 'غابة الشجر العالي', 'وادي الورد'], en: ['the enchanted forest', 'the tall-tree woods', 'the flower valley'], k: /غاب|شجر|ورد|forest|wood|jungle/i },
    desert: { ar: ['صحرا الدهب', 'الهرم المنسي', 'واحة السراب'], en: ['the golden desert', 'the lost pyramid', 'the mirage oasis'], k: /صحر|رمل|هرم|desert|sand|pyramid/i },
    snow: { ar: ['جبال التلج', 'مملكة الجليد', 'القطب الشمالي'], en: ['the snow mountains', 'the ice kingdom', 'the north pole'], k: /تلج|ثلج|جليد|snow|ice|frozen/i },
    space: { ar: ['الفضا', 'كوكب المريخ', 'محطة النجوم'], en: ['outer space', 'planet Mars', 'the star station'], k: /فضا|كوكب|نجم|مريخ|قمر|space|planet|star|moon|mars/i },
    sea: { ar: ['جزيرة القراصنة', 'قاع البحر', 'الشط الأزرق'], en: ['pirate island', 'the bottom of the sea', 'the blue beach'], k: /بحر|جزير|مي|سمك|قراصن|sea|ocean|island|pirate|fish/i },
    city: { ar: ['المدينة الكبيرة', 'شوارع الليل', 'برج دينوسبير'], en: ['the big city', 'the night streets', 'the DINOSPEAR tower'], k: /مدين|شارع|برج|city|street|tower|town/i },
  };
  const HEROES = { ar: ['دينو', 'ليلى', 'زيزو', 'نور', 'كابتن رمح', 'مازن', 'سلمى'], en: ['Dino', 'Layla', 'Zizo', 'Noor', 'Captain Spear', 'Mazen', 'Salma'] };
  const ENEMIES = { ar: ['الساحر الأسود', 'ملك الخفافيش', 'الروبوت المجنون', 'التنين الأحمر', 'عصابة الضلمة'], en: ['the Black Wizard', 'the Bat King', 'the Crazy Robot', 'the Red Dragon', 'the Dark Gang'] };
  const GOALS = { ar: ['الكنز الضايع', 'التاج الدهب', 'مفتاح الشمس', 'الجوهرة الزرقا', 'صاحبه المخطوف'], en: ['the lost treasure', 'the golden crown', 'the key of the sun', 'the blue gem', 'a kidnapped friend'] };
  const FRIENDS = { ar: ['بومة حكيمة', 'قطة شقية', 'روبوت صغير', 'دلفين ذكي'], en: ['a wise owl', 'a cheeky cat', 'a tiny robot', 'a clever dolphin'] };

  function makeStory(o, r) {
    r = r || Math.random;
    const L = EN ? 'en' : 'ar', P = PLACES[o.place] || PLACES.forest;
    const hero = o.hero || pick(HEROES[L], r), enemy = o.enemy || pick(ENEMIES[L], r), goal = o.goal || pick(GOALS[L], r), friend = o.friend || pick(FRIENDS[L], r);
    const where = o.where || pick(P[L], r), mood = o.mood || 'adventure';
    const fun = mood === 'funny', hard = mood === 'hard';
    const C = EN ? [
      `${hero} lived at the edge of ${where}. One morning a letter fell from the sky: "${enemy} has taken ${goal}." ${hero} grabbed the spear and ran, jumping over the first rocks and picking up shiny coins on the way.${fun ? ' The spear was upside down, but nobody noticed.' : ''}`,
      `On the road ${hero} met ${friend}. "I know a short way," it said. The short way was full of floating platforms that moved up and down, and ${hero} had to jump from one to the next${hard ? ' while the wind pushed hard' : ''}.`,
      `Deep in ${where} the guards of ${enemy} were waiting. ${hero} fought them with the spear and jumped on their heads. ${friend} found a hidden door and a box of gold coins.${fun ? ' One guard cried and asked for his mom.' : ''}`,
      `The last tower was very high. ${hero} climbed the stairs, step by step, collecting stars, while ${enemy} laughed from the top. "You will never reach me!"`,
      `At the top, the boss ${enemy} attacked with fire and darkness. ${hero} dodged, jumped and threw the spear. The boss fell, ${goal} shone again, and ${hero} and ${friend} went home as heroes.${fun ? ' Then they ate a huge plate of koshari.' : ''}`,
    ] : [
      `${hero} كان عايش على طرف ${where}. في يوم الصبح وقعت رسالة من السما: "${enemy} خطف ${goal}." ${hero} مسك الرمح وجري، وكان بينط فوق الصخور ويلم عملات دهب بتلمع في الطريق.${fun ? ' بس كان ماسك الرمح بالمقلوب ومحدش أخد باله.' : ''}`,
      `في الطريق قابل ${friend}. قالت له: "أنا عارفة طريق مختصر." الطريق المختصر كان كله منصات طايرة بتطلع وتنزل، و${hero} لازم ينط من واحدة للتانية${hard ? ' والهوا بيزقه جامد' : ''}.`,
      `جوه ${where} كانوا مستنيينه حراس ${enemy}. ${hero} حاربهم بالرمح ونط على راسهم. و${friend} لقت باب سري وصندوق مليان عملات دهب.${fun ? ' واحد من الحراس عيط وقال عايز ماما.' : ''}`,
      `آخر برج كان عالي جدًا. ${hero} طلع السلالم سلمة سلمة وهو بيلم النجوم، و${enemy} بيضحك من فوق: "عمرك ما هتوصلي!"`,
      `فوق خالص، الوحش الكبير ${enemy} هجم بالنار والضلمة. ${hero} زاغ ونط ورمى الرمح. الوحش وقع، و${goal} رجع يلمع، و${hero} رجع البيت هو و${friend} أبطال.${fun ? ' وبعدها أكلوا طبق كشري كبير.' : ''}`,
    ];
    if (o.extra) for (let i = 0; i < o.extra; i++) C.splice(C.length - 1, 0, EN ? `A storm came over ${where}. ${hero} jumped across broken bridges and collected the lost coins before the boss could see.` : `جت عاصفة على ${where}. ${hero} نط فوق كباري مكسورة ولم العملات الضايعة قبل ما الوحش يشوفه.`);
    return { title: o.title || (EN ? hero + ' and ' + goal : hero + ' و' + goal), text: C.join('\n\n'), hero, enemy, goal, friend, where, place: o.place, mood, extra: o.extra || 0 };
  }
  function review(text) {
    const paras = text.split(/\n\s*\n/).filter(p => p.trim()), words = (text.match(/\S+/g) || []).length, tips = [];
    const has = re => re.test(text);
    if (words < 40) tips.push(T('القصة قصيرة أوي. خليها 5 فقرات على الأقل عشان يبقى فيه 5 مراحل.', 'The story is very short. Make it at least 5 paragraphs = 5 levels.'));
    if (paras.length < 3) tips.push(T('افصل بين الفصول بسطر فاضي، كل فقرة = مرحلة.', 'Leave an empty line between chapters: each paragraph = one level.'));
    if (!has(/نط|قفز|jump|leap|climb|طلع/i)) tips.push(T('مفيش "نط" ولا "طلع" — زودهم عشان المنصات تبقى أحلى.', 'No "jump" or "climb" — add them for better platforms.'));
    if (!has(/عمل|دهب|نجم|كنز|coin|gold|star|treasure/i)) tips.push(T('زوّد عملات أو كنز أو نجوم عشان يبقى فيه حاجة تتلم.', 'Add coins, treasure or stars to collect.'));
    if (!has(/وحش|شرير|عدو|حارس|تنين|boss|monster|enemy|guard|dragon|villain/i)) tips.push(T('مفيش عدو. زوّد وحش أو حراس، والفصل الأخير يبقى فيه "الوحش الكبير".', 'No enemy yet. Add guards, and a big boss in the last chapter.'));
    const names = (text.match(/[A-Z][a-z]{2,}|(?:^|\s)(?:دينو|ليلى|زيزو|نور|مازن|سلمى)/g) || []);
    if (!names.length && !(last && last.hero && text.includes(last.hero))) tips.push(T('ادّي البطل اسم، الأسئلة بتسأل عنه.', 'Give the hero a name: the questions ask about it.'));
    const q = paras.length ? Math.min(3, Math.max(1, Math.floor(words / paras.length / 12))) : 0;
    return { paras: paras.length, words, tips, q };
  }

  // V03: DINO Chat (chat.html) uses only the story maker, with its own chat page
  window.ForgeStory = { makeStory, review, PLACES, HEROES, ENEMIES, GOALS, FRIENDS, placeFrom: t => { for (const k in PLACES) if (PLACES[k].k.test(t)) return k; return null; } };
  if (window.__forgeChatHeadless) return;
  // ---------- the chat UI ----------
  const css = document.createElement('style');
  css.textContent = `
  #fcBtn{position:fixed;left:14px;bottom:86px;z-index:2147483090;width:62px;height:62px;border-radius:50%;border:3px solid #facc15;background:#0f172a url(../assets/img/mascot/logo_256.png) center/cover;box-shadow:0 8px 24px #0009,0 0 0 6px #facc1522;cursor:pointer;animation:fcBob 2.6s ease-in-out infinite}
  #fcBtn:after{content:attr(data-t);position:absolute;bottom:-20px;left:50%;transform:translateX(-50%);white-space:nowrap;font:800 11px system-ui;color:#fde68a;text-shadow:0 1px 3px #000}
  @keyframes fcBob{50%{transform:translateY(-5px)}}
  #fcBox{position:fixed;left:12px;bottom:12px;z-index:2147483100;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 90px));display:flex;flex-direction:column;background:linear-gradient(180deg,#111827f5,#020617fa);border:1px solid #ffffff22;border-radius:22px;box-shadow:0 20px 60px #000a;color:#e5e7eb;font:14px system-ui,'Segoe UI',Tahoma,sans-serif;direction:${EN ? 'ltr' : 'rtl'};transform-origin:bottom left;transform:scale(.2);opacity:0;pointer-events:none;transition:.28s cubic-bezier(.2,1.3,.3,1)}
  #fcBox.on{transform:none;opacity:1;pointer-events:auto}
  #fcBox header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #ffffff14}
  #fcBox header img{width:40px;height:40px;border-radius:50%;border:2px solid #facc15}
  #fcBox header b{font-size:16px}#fcBox header small{display:block;color:#86efac;font-size:11px}
  #fcBox header button{margin-inline-start:auto;background:#ffffff14;border:0;color:#fff;width:32px;height:32px;border-radius:10px;font-size:16px}
  #fcLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}
  .fcM{max-width:86%;padding:9px 12px;border-radius:16px;line-height:1.55;white-space:pre-wrap;animation:fcIn .25s ease-out}
  .fcM.b{background:#1e293b;border:1px solid #ffffff12;align-self:flex-start;border-start-start-radius:4px}
  .fcM.u{background:linear-gradient(180deg,#facc15,#eab308);color:#1a1300;align-self:flex-end;border-start-end-radius:4px;font-weight:600}
  .fcM.typing{color:#94a3b8}.fcM.typing i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#94a3b8;margin:0 2px;animation:fcDot 1s infinite}.fcM.typing i:nth-child(2){animation-delay:.15s}.fcM.typing i:nth-child(3){animation-delay:.3s}
  @keyframes fcDot{50%{transform:translateY(-4px);opacity:.4}}@keyframes fcIn{from{transform:translateY(8px);opacity:0}}
  .fcQ{display:flex;flex-wrap:wrap;gap:6px}.fcQ button{border:1px solid #facc1566;background:#facc1514;color:#fde68a;border-radius:999px;padding:6px 11px;font:700 13px system-ui;cursor:pointer}
  .fcQ button:hover{background:#facc1533}
  #fcIn{display:flex;gap:8px;padding:10px;border-top:1px solid #ffffff14}#fcIn input{flex:1;background:#ffffff10;border:1px solid #ffffff22;border-radius:14px;color:#fff;padding:10px 12px;font:15px system-ui}
  #fcIn button{border:0;border-radius:14px;background:#facc15;color:#1a1300;font-weight:900;padding:0 14px;font-size:18px}
  body:has(#fp) #fcBtn,body:has(#fp) #fcBox{display:none!important}
  .fcStory{background:#0b1220;border:1px dashed #facc1555;border-radius:12px;padding:8px;font-size:12.5px;max-height:150px;overflow:auto;color:#cbd5e1}
  `;
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'fcBtn'; btn.dataset.t = T('الراوي', 'Storyteller'); btn.setAttribute('aria-label', T('افتح الراوي', 'Open the storyteller'));
  const box = document.createElement('div'); box.id = 'fcBox';
  box.innerHTML = `<header><img src="../assets/img/mascot/logo_256.png" alt=""><div><b>${T('الراوي', 'The Storyteller')}</b><small>● ${T('شغال من غير نت', 'works offline')}</small></div><button id="fcX">✕</button></header><div id="fcLog"></div><form id="fcIn"><input id="fcT" autocomplete="off" placeholder="${T('اكتب: اكتبلي قصة عن قطة في الفضا', 'Type: write me a story about a cat in space')}"><button>➤</button></form>`;
  document.body.append(btn, box);
  const log = box.querySelector('#fcLog');
  btn.onclick = () => { open = !open; box.classList.toggle('on', open); btn.style.display = open ? 'none' : ''; if (open && !log.children.length) hello(); if (open) setTimeout(() => box.querySelector('#fcT').focus(), 250); };
  box.querySelector('#fcX').onclick = () => { open = false; box.classList.remove('on'); btn.style.display = ''; };
  function add(cls, html) { const d = document.createElement('div'); d.className = 'fcM ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function quick(list) { const q = document.createElement('div'); q.className = 'fcQ'; list.forEach(([t, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { q.remove(); user(v || t); }; q.appendChild(b); }); log.appendChild(q); log.scrollTop = log.scrollHeight; }
  function bot(html, qs, wait) {
    const t = add('b typing', '<i></i><i></i><i></i>');
    setTimeout(() => { t.classList.remove('typing'); t.innerHTML = html; if (qs) quick(qs); log.scrollTop = log.scrollHeight; }, wait == null ? 450 + Math.min(900, html.length * 4) : wait);
  }
  const MAIN = () => [[T('✍️ اكتبلي قصة', '✍️ Write me a story'), 'write'], [T('🧭 ساعدني خطوة خطوة', '🧭 Help me step by step'), 'help'], [T('🔍 راجع قصتي', '🔍 Check my story'), 'review'], [T('🎮 إزاي اللعبة بتتعمل؟', '🎮 How does it become a game?'), 'how']];
  function hello() { bot(T('أهلًا! أنا الراوي 🦖. بكتبلك قصة، أو أساعدك تكتب قصتك، وكل فقرة فيها بتبقى مرحلة في اللعبة (2D أو 2.5D أو 3D)، وبعد كل مرحلة أسئلة على اللي حصل.', 'Hi! I am the Storyteller 🦖. I write a story for you or help you write yours. Each paragraph becomes a level (2D, 2.5D or 3D), with questions after every level.'), MAIN(), 300); }
  function put(st) {
    const w = $('wStory'), t = $('wTitle');
    if (!w) { bot(T('افتح صفحة "اكتب قصتك" الأول وأنا أحطها لك هناك.', 'Open the "write your story" page first and I will put it there.')); return false; }
    w.value = st.text; w.dispatchEvent(new Event('input', { bubbles: true }));
    if (t && (!t.value || flow === null)) { t.value = st.title; t.dispatchEvent(new Event('input', { bubbles: true })); }
    w.animate && w.animate([{ boxShadow: '0 0 0 4px #facc15' }, { boxShadow: '0 0 0 0 #facc1500' }], { duration: 1200 });
    return true;
  }
  function placeFrom(s) { for (const k in PLACES) if (PLACES[k].k.test(s)) return k; return null; }
  function deliver(st) {
    last = st;
    const ok = put(st);
    bot('📖 <b>' + esc(st.title) + '</b><div class="fcStory">' + esc(st.text).replace(/\n\n/g, '<br><br>') + '</div>' + (ok ? T('حطيتها في صندوق القصة ✔. دوس "التالي" تحت وكمّل.', 'It is in the story box ✔. Press "Next" below to go on.') : ''),
      [[T('➕ زود فصل', '➕ One more chapter'), 'more'], [T('😂 خليها مضحكة', '😂 Make it funny'), 'funny'], [T('🔥 خليها أصعب', '🔥 Make it harder'), 'hard'], [T('🔁 قصة تانية', '🔁 Another one'), 'again']]);
  }
  function user(text) {
    add('u', esc(text)); const s = text.trim(), low = s.toLowerCase();
    // step-by-step flow
    if (flow) return step(s);
    if (/^write$|اكتب(لي)?\s*قص|write (me )?a story|^قصة/i.test(s)) {
      const pl = placeFrom(s), nm = (s.match(/(?:اسمه|اسمها|named|called)\s+([^\s,.،]+)/i) || [])[1];
      const ab = (s.match(/(?:عن|about)\s+(.+)$/i) || [])[1];
      if (s === 'write' || (!pl && !ab)) return bot(T('تحب القصة تحصل فين؟', 'Where should it happen?'), Object.keys(PLACES).map(k => [{ forest: '🌳', desert: '🏜️', snow: '❄️', space: '🚀', sea: '🏝️', city: '🏙️' }[k] + ' ' + PLACES[k][EN ? 'en' : 'ar'][0], T('اكتبلي قصة في ', 'write me a story in ') + PLACES[k][EN ? 'en' : 'ar'][0]]));
      const o = { place: pl || 'forest' }; if (nm) o.hero = nm;
      if (ab && !pl) o.where = ab.replace(/[<>]/g, '').slice(0, 40);
      const hm = ab && ab.match(/^(قطة|قط|كلب|ديناصور|تنين|بنت|ولد|روبوت|a cat|a dog|a dino\w*|a dragon|a girl|a boy|a robot)/i); if (hm && !nm) o.hero = hm[1].replace(/^a /i, '');
      return deliver(makeStory(o));
    }
    if (s === 'help' || /ساعدني|خطوة|step|help/i.test(s)) { flow = { i: 0, o: {} }; return step(null); }
    if (s === 'review' || /راجع|شوف قصتي|check|review/i.test(s)) {
      const w = $('wStory'), txt = w ? w.value : '';
      if (!txt.trim()) return bot(T('صندوق القصة فاضي. تحب أكتبلك واحدة؟', 'The story box is empty. Want me to write one?'), MAIN());
      const r = review(txt);
      return bot(T('📊 قصتك: ' + r.paras + ' فصول = ' + r.paras + ' مراحل، ' + r.words + ' كلمة، وحوالي ' + r.q + ' سؤال بعد كل مرحلة.', '📊 Your story: ' + r.paras + ' chapters = ' + r.paras + ' levels, ' + r.words + ' words, about ' + r.q + ' questions after each level.') + '\n' + (r.tips.length ? '💡 ' + r.tips.join('\n💡 ') : T('✅ ممتازة! جاهزة تبقى لعبة.', '✅ Great! Ready to be a game.')), r.tips.length ? [[T('🛠️ صلّحها لي', '🛠️ Fix it for me'), 'fix'], [T('✍️ اكتبلي واحدة جديدة', '✍️ Write a new one'), 'write']] : MAIN());
    }
    if (s === 'fix') {
      const w = $('wStory'); if (!w) return;
      let txt = w.value.trim(); const r = review(txt);
      if (r.paras < 3) txt = txt.split(/(?<=[.!?؟])\s+/).reduce((a, x, i) => a + (i && i % 2 === 0 ? '\n\n' : ' ') + x, '').trim();
      if (!/وحش|boss|monster|تنين|عدو/i.test(txt)) txt += EN ? '\n\nAt the end the big boss came out of the dark. The hero jumped, dodged and won with the spear.' : '\n\nفي الآخر طلع الوحش الكبير من الضلمة. البطل نط وزاغ وكسب بالرمح.';
      if (!/عمل|دهب|coin|gold|نجم|star/i.test(txt)) txt = txt.replace(/\n\n/, EN ? ' On the way there were shiny gold coins.\n\n' : ' وفي الطريق كان فيه عملات دهب بتلمع.\n\n');
      w.value = txt; w.dispatchEvent(new Event('input', { bubbles: true }));
      return bot(T('صلحتها ✔: قسمتها فصول، وزودت عملات ووحش في الآخر.', 'Fixed ✔: split into chapters, added coins and a final boss.'), MAIN());
    }
    if (s === 'how' || /إزاي|ازاي|how/i.test(s)) return bot(T('1) كل فقرة في القصة = مرحلة.\n2) الكلام بيحدد الشكل: "غابة" = شجر، "فضا" = كواكب، "تلج" = جليد.\n3) "نط/طلع" = منصات عالية، "عملات/كنز" = حاجات تتلم، "وحش" = أعداء، والفصل الأخير فيه الوحش الكبير.\n4) البطل هو دينوسبير، وتقدر تلعب 2D أو 2.5D أو 3D.\n5) بعد كل مرحلة أسئلة على اللي قريته، وكل إجابة صح بـ 5 عملات.', '1) Each paragraph = a level.\n2) Words set the look: "forest" = trees, "space" = planets, "snow" = ice.\n3) "jump/climb" = high platforms, "coins/treasure" = pickups, "monster" = enemies, the last chapter has the boss.\n4) The hero is DINOSPEAR; play 2D, 2.5D or 3D.\n5) After each level: questions about what you read, 5 coins per right answer.'), MAIN());
    if (!last && /^(more|funny|hard|again)$/.test(s)) return bot(T('اكتب قصة الأول 😄', 'Write a story first 😄'), MAIN());
    if (s === 'more' || /زود فصل|فصل كمان|one more|another chapter/i.test(s)) { last.extra = (last.extra || 0) + 1; last.title = null; return deliver(makeStory(Object.assign({}, last, { extra: (last.extra || 0) }))); }
    if (s === 'funny' || /مضحك|funny/i.test(s)) return deliver(makeStory(Object.assign({}, last, { mood: 'funny', title: null })));
    if (s === 'hard' || /أصعب|اصعب|harder/i.test(s)) return deliver(makeStory(Object.assign({}, last, { mood: 'hard', title: null })));
    if (s === 'again') return deliver(makeStory({ place: placeFrom(last.text) || 'forest' }));
    const ren = s.match(/(?:غي?ّ?ر البطل|سمّي البطل|سمي البطل|rename the hero|hero name)\s*(?:لـ|ل|to)?\s*([^\s,.،]+)/i);
    if (ren) { const w = $('wStory'); if (w && last) { w.value = w.value.split(last.hero).join(ren[1]); last.hero = ren[1]; w.dispatchEvent(new Event('input', { bubbles: true })); return bot(T('البطل بقى اسمه ' + esc(ren[1]) + ' ✔', 'The hero is now ' + esc(ren[1]) + ' ✔'), MAIN()); } }
    if (/^(hi|hello|hey|اهلا|أهلا|هاي|سلام|ازيك|إزيك)/i.test(low)) return bot(T('أهلًا بيك 👋 تحب نعمل إيه؟', 'Hey 👋 what shall we do?'), MAIN());
    if (/شكر|thank/i.test(low)) return bot(T('العفو! بالتوفيق في لعبتك 🎮', 'You are welcome! Have fun 🎮'), MAIN());
    // anything else: treat it as an idea for a story
    if (s.length > 6) return deliver(makeStory({ place: placeFrom(s) || 'forest', where: placeFrom(s) ? null : s.replace(/[<>]/g, '').slice(0, 40) }));
    bot(T('مش فاهمك أوي 😅 جرّب الأزرار دي:', 'Not sure what you mean 😅 try these:'), MAIN());
  }
  const STEPS = [
    ['hero', () => T('البطل اسمه إيه؟', 'What is the hero called?'), () => HEROES[EN ? 'en' : 'ar'].slice(0, 4)],
    ['place', () => T('القصة فين؟', 'Where does it happen?'), () => Object.keys(PLACES).map(k => PLACES[k][EN ? 'en' : 'ar'][0])],
    ['enemy', () => T('مين الشرير؟', 'Who is the villain?'), () => ENEMIES[EN ? 'en' : 'ar'].slice(0, 4)],
    ['goal', () => T('البطل بيدور على إيه؟', 'What is the hero looking for?'), () => GOALS[EN ? 'en' : 'ar'].slice(0, 4)],
    ['friend', () => T('مين بيساعده؟', 'Who helps?'), () => FRIENDS[EN ? 'en' : 'ar']],
    ['mood', () => T('القصة تبقى إزاي؟', 'What kind of story?'), () => [T('مغامرة', 'Adventure'), T('مضحكة', 'Funny'), T('صعبة', 'Hard')]],
  ];
  function step(ans) {
    if (ans != null) {
      const k = STEPS[flow.i][0]; let v = ans.replace(/[<>]/g, '').slice(0, 40);
      if (k === 'place') { flow.o.place = placeFrom(v) || 'forest'; if (!placeFrom(v)) flow.o.where = v; else flow.o.where = v; }
      else if (k === 'mood') flow.o.mood = /مضحك|funny/i.test(v) ? 'funny' : /صعب|hard/i.test(v) ? 'hard' : 'adventure';
      else flow.o[k] = v;
      flow.i++;
    }
    if (flow.i >= STEPS.length) { const o = flow.o; flow = null; return deliver(makeStory(o)); }
    const [, q, opts] = STEPS[flow.i];
    bot('(' + (flow.i + 1) + '/' + STEPS.length + ') ' + q() + T('\nاختار أو اكتب اللي إنت عايزه.', '\nPick one or type your own.'), opts().map(x => [x]));
  }
  box.querySelector('#fcIn').onsubmit = e => { e.preventDefault(); const i = box.querySelector('#fcT'); const v = i.value.trim(); if (!v) return; i.value = ''; user(v); };
  window.ForgeChat = { open: () => { if (!open) btn.click(); }, makeStory, review };
})();
