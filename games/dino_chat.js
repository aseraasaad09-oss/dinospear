// DINO CHAT V01 (13/12, V2.16) — the brain and screen of games/chat.html.
// A chat app where every chat is one game: you describe it, DINO makes it (story → 5 levels with forge_chat.js's story maker),
// you change it by talking ("add a level", "harder", "the hero is Zizo", "2D"), and ▶ plays it with forge_play.js.
// Offline and rule-based: no AI key, no server. Chats are kept on the device (localStorage ds_dchat_v1).
(function () {
  var FS = window.ForgeStory, EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return EN ? b : a; }, $ = function (i) { return document.getElementById(i); };
  if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  var KEY = 'ds_dchat_v1', chats = [], cur = null, busy = false;
  try { chats = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(chats)) chats = []; } catch (e) { chats = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(chats.slice(0, 40))); } catch (e) {} }
  var name = ''; try { name = localStorage.getItem('ds_name') || ''; } catch (e) {}

  // ---------- texts ----------
  document.title = T('DINO Chat — اعمل لعبتك بالكلام', 'DINO Chat — make your game by talking');
  $('newB').querySelector('span').textContent = T('لعبة جديدة', 'New game');
  $('lbl').textContent = T('ألعابك', 'Your games');
  $('who').textContent = name || T('ضيف', 'Guest'); $('av').textContent = (name || '؟').slice(0, 1).toUpperCase();
  $('hi').textContent = name ? T('أهلًا يا ' + name + '، نعمل لعبة إيه؟', 'Hi ' + name + ', what game shall we make?') : T('نعمل لعبة إيه النهارده؟', 'What game shall we make today?');
  $('q0').placeholder = T('اوصف اللعبة اللي في دماغك… مثلًا: قطة في الفضا بتدور على كنز', 'Describe your game… e.g. a cat in space looking for treasure');
  $('q').placeholder = T('اكتب لـ DINO… (غيّر، زوّد، العب)', 'Reply to DINO… (change, add, play)');
  $('note').textContent = T('DINO شغال على جهازك من غير نت، وممكن يغلط. جرّب اللعبة وقوله يغيّر.', 'DINO runs on your device, offline, and can be wrong. Play and tell it what to change.');
  $('home').title = T('الصفحة الرئيسية', 'Home'); $('hideSide').title = T('اقفل القايمة', 'Hide list'); $('openArt').title = T('افتح اللعبة', 'Open the game');
  var SUG = [[T('🚀 قطة في الفضا', '🚀 A cat in space'), T('اعملي لعبة عن قطة في الفضا بتدور على الجوهرة الزرقا', 'Make a game about a cat in space looking for the blue gem')],
    [T('🏝️ قراصنة', '🏝️ Pirates'), T('لعبة قراصنة في جزيرة والشرير التنين الأحمر', 'A pirate island game where the villain is the red dragon')],
    [T('❄️ مغامرة في التلج', '❄️ Snow adventure'), T('مغامرة مضحكة في جبال التلج والبطل اسمه زيزو', 'A funny snow mountain adventure, the hero is called Zizo')],
    [T('🧭 ساعدني خطوة خطوة', '🧭 Help me step by step'), T('ساعدني خطوة خطوة', 'help me step by step')],
    [T('♟️ عايز ألعب شطرنج', '♟️ I want chess'), T('عايز ألعب شطرنج', 'I want to play chess')]];
  $('sugg').innerHTML = SUG.map(function (s, i) { return '<button data-s="' + i + '">' + esc(s[0]) + '</button>'; }).join('');

  // the site's ready games, for "I want to play X"
  var SITE = [[/شطرنج|chess/i, 'chess/index.html', 'chess', T('الشطرنج 3D', '3D chess')], [/زومبي|zombie/i, 'zombie.html', 'skull', T('زومبي', 'Zombie')], [/موتو|موتوسيكل|bike|moto/i, 'moto3d.html', 'bolt', T('موتوسيكلات 3D', 'Moto 3D')],
    [/دومينو|طاولة|كوتشينة|لودو|domino|ludo|cards|backgammon/i, 'boards/index.html', 'dice', T('ألعاب الطاولة', 'Board games')], [/أركيد|اركيد|arcade/i, 'pack/index.html', 'joystick', T('أركيد 150', 'Arcade 150')],
    [/1 ?ضد ?1|versus|1v1/i, 'versus.html', 'target', T('تحدّي 1 ضد 1', '1 v 1')], [/المدينة|city|town/i, '../town/index.html', 'city', T('المدينة 3D', 'City 3D')], [/العالم|الكرة|world|globe/i, '../world/', 'globe', T('العالم 3D', 'World 3D')]];
  var ICON = function (n) { return '../assets/img/ui3d/' + n + '.png'; };
  var THEME = { forest: ['star', '🌳', 'linear-gradient(160deg,#166534,#052e16)'], desert: ['sparkles', '🏜️', 'linear-gradient(160deg,#f59e0b,#7c2d12)'], snow: ['snow', '🏔️', 'linear-gradient(160deg,#bae6fd,#1e3a8a)'],
    space: ['sparkles', '🪐', 'linear-gradient(160deg,#312e81,#020617)'], sea: ['heart', '🏝️', 'linear-gradient(160deg,#0ea5e9,#0c4a6e)'], city: ['city', '🏙️', 'linear-gradient(160deg,#6d28d9,#111827)'] };
  var th = function (g) { return THEME[g && g.place] || THEME.forest; };

  // ---------- chats ----------
  function newChat() { cur = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: T('لعبة جديدة', 'New game'), msgs: [], game: null, flow: null, at: Date.now() }; return cur; }
  function list() {
    $('list').innerHTML = chats.length ? chats.map(function (c) { return '<div class="ci' + (cur && c.id === cur.id ? ' on' : '') + '" data-c="' + esc(c.id) + '" role="button" tabindex="0"><span>' + esc(c.title) + '</span><button class="x" data-del="' + esc(c.id) + '" title="' + T('امسح', 'Delete') + '">✕</button></div>'; }).join('')
      : '<div style="color:var(--mute);font-size:13px;padding:6px 10px">' + T('لسه ما عملتش ألعاب', 'No games yet') + '</div>';
  }
  function open(c) {
    cur = c; $('col').innerHTML = ''; $('main').classList.toggle('empty', !c.msgs.length); $('title').textContent = c.msgs.length ? c.title : '';
    c.msgs.forEach(function (m, i) { draw(m, i === c.msgs.length - 1 ? false : 'old'); }); list(); art(false); $('openArt').hidden = !c.game; modePills(); scrollEnd(); $('app').classList.remove('sideOn'); sendState();
  }
  function store() { if (!cur.msgs.length) return; var i = chats.indexOf(cur); if (i < 0) chats.unshift(cur); else if (i > 0) { chats.splice(i, 1); chats.unshift(cur); } cur.at = Date.now(); save(); list(); }

  // ---------- drawing ----------
  function scrollEnd() { var f = $('feed'); f.scrollTop = f.scrollHeight; }
  function draw(m, anim) {
    var d = document.createElement('div');
    if (m.r === 'u') { d.className = 'msg u'; d.innerHTML = '<div>' + esc(m.t) + '</div>'; }
    else {
      d.className = 'msg b'; d.innerHTML = '<img src="../assets/img/mascot/logo_256.png" alt=""><div class="tx"></div>';
      var tx = d.querySelector('.tx');
      var rest = function () {
        if (m.g) { var b = document.createElement('button'); b.className = 'gcard'; b.innerHTML = '<img src="' + ICON(m.g.icon || 'gamepad') + '" alt=""><span><b>' + esc(m.g.title) + '</b><small>' + esc(m.g.sub) + '</small></span>'; b.onclick = function () { if (m.g.href) location.href = m.g.href; else art(true); }; tx.appendChild(b); }
        if (m.q && anim !== 'old') { var q = document.createElement('div'); q.className = 'chips'; m.q.forEach(function (x) { var b = document.createElement('button'); b.textContent = x[0]; b.onclick = function () { if (!busy) say(x[1] || x[0]); }; q.appendChild(b); }); tx.appendChild(q); }
      };
      if (anim === true) { // DINO writes word by word
        var words = m.t.split(/(\s+)/), i = 0, out = '';
        busy = true;
        (function tick() { out += words.slice(i, i + 3).join(''); i += 3; tx.innerHTML = fmt(out); scrollEnd(); if (i < words.length) setTimeout(tick, 26); else { busy = false; rest(); scrollEnd(); sendState(); } })();
      } else { tx.innerHTML = fmt(m.t); rest(); }
    }
    $('col').appendChild(d); scrollEnd(); return d;
  }
  function clearChips() { document.querySelectorAll('#col .chips').forEach(function (c) { c.remove(); }); }
  function bot(t, extra) {
    var m = Object.assign({ r: 'b', t: t }, extra || {}); cur.msgs.push(m);
    var typing = document.createElement('div'); typing.className = 'msg b'; typing.innerHTML = '<img src="../assets/img/mascot/logo_256.png" alt=""><div class="tx dots"><i></i><i></i><i></i></div>'; $('col').appendChild(typing); scrollEnd();
    busy = true; sendState();
    setTimeout(function () { typing.remove(); draw(m, true); store(); }, 450 + Math.min(650, t.length * 3));
  }

  // ---------- the game panel ----------
  function levels(g) { return g.text.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean); }
  function modeName(m) { return m === '2d' ? '2D' : m === '25d' ? '2.5D' : '3D'; }
  function gameSub(g) { var n = levels(g).length; return T('لعبة مغامرة · ' + n + ' مراحل · ' + modeName(g.mode), 'Adventure game · ' + n + ' levels · ' + modeName(g.mode)); }
  function art(show) {
    var g = cur && cur.game; $('app').classList.toggle('art', !!(show && g)); if (!show || !g) return;
    $('aTitle').textContent = g.title;
    var t = th(g);
    $('aBody').innerHTML = '<div class="prev" style="background:' + t[2] + '"><i>' + t[1] + '</i><button class="play" id="pl">▶ ' + T('العب', 'Play') + '</button></div>' +
      '<div class="seg">' + ['2d', '25d', '3d'].map(function (m) { return '<button data-am="' + m + '"' + (g.mode === m ? ' class="on"' : '') + '>' + modeName(m) + '</button>'; }).join('') + '</div>' +
      '<b>' + T('المراحل', 'Levels') + '</b>' + levels(g).map(function (p, i) { return '<div class="lv"><em>' + (i + 1) + '</em><p>' + esc(p) + '</p></div>'; }).join('') +
      '<div class="aAct"><button id="aCopy">📋 ' + T('انسخ القصة', 'Copy story') + '</button><button id="aForge">📖 ' + T('افتحها في ستوري فورج', 'Open in Story Forge') + '</button></div>';
    $('pl').onclick = play;
    $('aCopy').onclick = function () { var b = this; try { navigator.clipboard.writeText(g.title + '\n\n' + g.text).then(function () { b.textContent = '✔ ' + T('اتنسخت', 'Copied'); }); } catch (e) {} };
    $('aForge').onclick = function () { try { localStorage.setItem('ds_forge_draft', JSON.stringify({ title: g.title, story: g.text })); } catch (e) {} location.href = 'text.html'; };
    $('aBody').querySelectorAll('[data-am]').forEach(function (b) { b.onclick = function () { g.mode = b.dataset.am; save(); art(true); modePills(); }; });
  }
  function play() {
    var g = cur && cur.game; if (!g) return;
    import('./forge_play.js?v=V02').then(function (m) { m.playForge({ title: g.title, story: g.text }, null, { mode: g.mode || '3d', onExit: function () {} }); })
      .catch(function (e) { bot(T('اللعبة ما اشتغلتش: ', 'The game did not start: ') + (e && e.message || e)); });
  }
  function modePills() { document.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('on', !!(cur && cur.game && cur.game.mode === b.dataset.mode)); }); }

  // ---------- DINO's brain (offline) ----------
  var MAIN = function () { return [[T('✍️ اعملي لعبة', '✍️ Make me a game'), T('اعملي لعبة مغامرة', 'make me an adventure game')], [T('🧭 خطوة خطوة', '🧭 Step by step'), T('ساعدني خطوة خطوة', 'help me step by step')], [T('❓ بتعرف تعمل إيه؟', '❓ What can you do?'), T('بتعرف تعمل إيه؟', 'what can you do?')]]; };
  var EDIT = function () { return [[T('▶ العب', '▶ Play'), T('العب', 'play')], [T('➕ زوّد مرحلة', '➕ Add a level'), T('زود مرحلة', 'add a level')], [T('😂 خليها مضحكة', '😂 Funnier'), T('خليها مضحكة', 'make it funny')], [T('🔥 أصعب', '🔥 Harder'), T('خليها أصعب', 'make it harder')], [T('🔁 واحدة تانية', '🔁 Another'), T('اعملي واحدة تانية', 'make another one')]]; };
  function setGame(st, msg) {
    var old = cur.game || {};
    cur.game = { title: st.title, text: st.text, place: st.place || FS.placeFrom(st.text) || 'forest', mode: old.mode || '3d', src: st };
    cur.title = st.title; $('title').textContent = cur.title; $('openArt').hidden = false; modePills();
    bot(msg, { g: { title: st.title, sub: gameSub(cur.game), icon: th(cur.game)[0] }, q: EDIT() });
    if (innerWidth > 860) setTimeout(function () { art(true); }, 900);
  }
  var STEPS = [['hero', T('البطل اسمه إيه؟', 'What is the hero called?'), function () { return FS.HEROES[EN ? 'en' : 'ar'].slice(0, 4); }],
    ['place', T('اللعبة فين؟', 'Where is the game?'), function () { return Object.keys(FS.PLACES).map(function (k) { return FS.PLACES[k][EN ? 'en' : 'ar'][0]; }); }],
    ['enemy', T('مين الشرير؟', 'Who is the villain?'), function () { return FS.ENEMIES[EN ? 'en' : 'ar'].slice(0, 4); }],
    ['goal', T('البطل بيدور على إيه؟', 'What is the hero after?'), function () { return FS.GOALS[EN ? 'en' : 'ar'].slice(0, 4); }],
    ['mood', T('تبقى إزاي؟', 'What kind?'), function () { return [T('مغامرة', 'Adventure'), T('مضحكة', 'Funny'), T('صعبة', 'Hard')]; }]];
  function stepFlow(ans) {
    var f = cur.flow;
    if (ans != null) {
      var k = STEPS[f.i][0], v = ans.replace(/[<>]/g, '').slice(0, 40);
      if (k === 'place') { f.o.place = FS.placeFrom(v) || 'forest'; f.o.where = v; } else if (k === 'mood') f.o.mood = /مضحك|funny/i.test(v) ? 'funny' : /صعب|hard/i.test(v) ? 'hard' : 'adventure'; else f.o[k] = v;
      f.i++;
    }
    if (f.i >= STEPS.length) { var o = f.o; cur.flow = null; return setGame(FS.makeStory(o), T('تمام! عملتلك اللعبة من إجاباتك 👇 دوس عليها تشوفها، أو قولي أغيّر إيه.', 'Done! I made the game from your answers 👇 tap it, or tell me what to change.')); }
    bot('(' + (f.i + 1) + '/' + STEPS.length + ') ' + STEPS[f.i][1], { q: STEPS[f.i][2]().map(function (x) { return [x]; }) });
  }
  function brain(s) {
    var low = s.toLowerCase(), g = cur.game, src = g && g.src;
    if (cur.flow) return stepFlow(s);
    for (var i = 0; i < SITE.length; i++) if (SITE[i][0].test(s) && /(ألعب|العب|افتح|عايز|play|open|want)/i.test(s) && !/(اعمل|make|عن |about)/i.test(s))
      return bot(T('عندنا ' + SITE[i][3] + ' جاهزة في الموقع، دوس وادخل 👇', 'We already have ' + SITE[i][3] + ' on the site, tap to open 👇'), { g: { title: SITE[i][3], sub: T('لعبة جاهزة في DINOSPEAR', 'A ready DINOSPEAR game'), icon: SITE[i][2], href: SITE[i][1] }, q: MAIN() });
    if (/^(hi|hello|hey|اهلا|أهلا|هاي|سلام|ازيك|إزيك)/i.test(low)) return bot(T('أهلًا بيك 👋 قولي فكرة لعبتك في جملة، وأنا أعملها.', 'Hey 👋 tell me your game idea in one line and I will make it.'), { q: MAIN() });
    if (/شكر|thank/i.test(low)) return bot(T('العفو! لو عايز تغيّر حاجة قولي 🎮', 'You are welcome! Tell me if you want changes 🎮'), { q: g ? EDIT() : MAIN() });
    if (/بتعرف تعمل|تقدر تعمل|what can you|^help$|مساعدة/i.test(s)) return bot(T('بعمل ألعاب مغامرة من كلامك:\n• اوصفلي الفكرة، وأعمل لعبة من **5 مراحل** وكل مرحلة ليها شكل.\n• اكتب قصتك إنت كاملة، وأحوّلها لعبة.\n• قولي **"زود مرحلة"** أو **"خليها أصعب"** أو **"خليها مضحكة"** أو **"البطل اسمه …"** أو **"2D"** أو **"3D"**.\n• قولي **"العب"** وتلعبها على طول.\n• ولو عايز لعبة جاهزة من الموقع (شطرنج، زومبي، أركيد…) قولي وأفتحهالك.', 'I make adventure games from your words:\n• Describe an idea and I make a game with **5 levels**.\n• Paste your own story and I turn it into a game.\n• Say **"add a level"**, **"harder"**, **"funnier"**, **"the hero is …"**, **"2D"** or **"3D"**.\n• Say **"play"** to play it.\n• Want a ready game from the site (chess, zombie, arcade…)? Ask and I open it.'), { q: MAIN() });
    if (/خطوة|step by step/i.test(s)) { cur.flow = { i: 0, o: {} }; return stepFlow(null); }
    var mm = s.match(/(2\.5 ?d|2d|3d)/i);
    if (mm && g && s.length < 25) { g.mode = /2\.5/.test(mm[1]) ? '25d' : mm[1].toLowerCase(); save(); modePills(); if ($('app').classList.contains('art')) art(true); return bot(T('خليتها ' + modeName(g.mode) + ' ✔ دوس "العب".', 'Switched to ' + modeName(g.mode) + ' ✔ press "Play".'), { g: { title: g.title, sub: gameSub(g), icon: th(g)[0] }, q: EDIT() }); }
    if (/^(العب|ابدأ|ابدا|يلا|play|start|go)(\s|$)/i.test(low)) { if (!g) return bot(T('لسه ما عملناش لعبة 😄 قولي الفكرة الأول.', 'No game yet 😄 tell me the idea first.'), { q: MAIN() }); play(); return bot(T('يلا! 🎮 لما تخلص قولي تحب تغيّر إيه.', 'Go! 🎮 tell me what to change when you are done.'), { q: EDIT() }); }
    if (g && src) {
      if (/زو?ّ?د مرحلة|زود فصل|مرحلة كمان|add a level|one more level/i.test(s)) return setGame(FS.makeStory(Object.assign({}, src, { extra: (src.extra || 0) + 1, title: null })), T('زودت مرحلة جديدة قبل الوحش الأخير ➕', 'Added a new level before the final boss ➕'));
      if (/مضحك|funn/i.test(s)) return setGame(FS.makeStory(Object.assign({}, src, { mood: 'funny', title: null })), T('خليتها مضحكة 😂', 'Made it funny 😂'));
      if (/أصعب|اصعب|صعبة|harder/i.test(s)) return setGame(FS.makeStory(Object.assign({}, src, { mood: 'hard', title: null })), T('خليتها أصعب 🔥 الهوا هيزقك على المنصات.', 'Made it harder 🔥 the wind pushes you on the platforms.'));
      var ren = s.match(/(?:البطل اسمه|سمّ?ي البطل|غي?ّ?ر البطل\s*(?:لـ|ل)?|the hero is|hero named|rename the hero to)\s*([^\s,.،]+)/i);
      if (ren) return setGame(FS.makeStory(Object.assign({}, src, { hero: ren[1].replace(/[<>]/g, ''), title: null })), T('البطل بقى اسمه ' + ren[1] + ' ✔', 'The hero is now ' + ren[1] + ' ✔'));
      var vil = s.match(/(?:الشرير|الوحش|the villain is|the boss is)\s*(?:يبقى|هو|is)?\s*([^\n]{2,30})$/i);
      if (vil) return setGame(FS.makeStory(Object.assign({}, src, { enemy: vil[1].replace(/[<>]/g, '').trim(), title: null })), T('غيّرت الشرير ✔', 'Changed the villain ✔'));
      var pl = FS.placeFrom(s); if (pl && /(خليها|خليه|غي?ّ?ر|انقل|move|change|make it)/i.test(s)) return setGame(FS.makeStory(Object.assign({}, src, { place: pl, where: null, title: null })), T('نقلت اللعبة لمكان جديد 🗺️', 'Moved the game to a new place 🗺️'));
      if (/تانية|تاني|another|again|new one/i.test(s)) return setGame(FS.makeStory({ place: g.place }), T('عملتلك واحدة تانية 🔁', 'Here is another one 🔁'));
    }
    // a whole story written by the player → it becomes the game as it is
    var paras = s.split(/\n\s*\n/).filter(function (p) { return p.trim(); });
    if (s.length > 160 && (paras.length > 1 || (s.match(/[.!?؟]/g) || []).length > 3)) {
      var r = FS.review(s), t0 = (s.split(/[.!?؟\n]/)[0] || '').trim().split(/\s+/).slice(0, 5).join(' ');
      var text = paras.length > 1 ? s : s.split(/(?<=[.!?؟])\s+/).reduce(function (a, x, k) { return a + (k && k % 2 === 0 ? '\n\n' : ' ') + x; }, '').trim();
      return setGame({ title: t0 || T('قصتي', 'My story'), text: text, place: FS.placeFrom(s) || 'forest' }, T('حوّلت قصتك للعبة ✔ (' + levels({ text: text }).length + ' مراحل).', 'Turned your story into a game ✔ (' + levels({ text: text }).length + ' levels).') + (r.tips.length ? '\n💡 ' + r.tips.slice(0, 2).join('\n💡 ') : ''));
    }
    // anything else = an idea for a new game
    if (s.length >= 4) {
      var o = { place: FS.placeFrom(s) || 'forest' };
      var nm = (s.match(/(?:اسمه|اسمها|named|called)\s+([^\s,.،]+)/i) || [])[1]; if (nm) o.hero = nm.replace(/[<>]/g, '');
      var hm = s.match(/(قطة|قط|كلب|ديناصور|تنين|بنت|ولد|روبوت|أرنب|ارنب|a cat|a dog|a dino\w*|a dragon|a girl|a boy|a robot|a rabbit)/i); if (hm && !nm) o.hero = hm[1].replace(/^a /i, '');
      var vm = s.match(/(?:الشرير|villain is)\s+([^\s,.،]+(?:\s[^\s,.،]+)?)/i); if (vm) o.enemy = vm[1];
      var gm = s.match(/(?:بيدور على|بتدور على|looking for)\s+([^,.،]{2,25})/i); if (gm) o.goal = gm[1].trim();
      if (/مضحك|funny/i.test(s)) o.mood = 'funny'; if (/صعب|hard/i.test(s)) o.mood = 'hard';
      return setGame(FS.makeStory(o), T('عملتلك اللعبة 🎮 ' + (o.hero ? 'البطل: **' + o.hero + '**. ' : '') + 'فيها 5 مراحل: نط، وعملات، وحراس، والوحش الكبير في الآخر. دوس عليها تشوفها، أو قولي أغيّر إيه.', 'Your game is ready 🎮 ' + (o.hero ? 'Hero: **' + o.hero + '**. ' : '') + '5 levels: jumps, coins, guards and a big boss at the end. Tap it, or tell me what to change.'));
    }
    bot(T('مش فاهمك أوي 😅 اكتب فكرة اللعبة في جملة.', 'Not sure what you mean 😅 write your game idea in one line.'), { q: MAIN() });
  }
  function say(text) {
    text = String(text || '').trim(); if (!text || busy) return;
    if (!cur) newChat();
    clearChips(); $('main').classList.remove('empty');
    var m = { r: 'u', t: text.slice(0, 4000) }; cur.msgs.push(m); draw(m, false);
    if (cur.msgs.length === 1) { cur.title = text.slice(0, 40); $('title').textContent = cur.title; }
    store(); brain(m.t);
  }

  // ---------- input ----------
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight) + 'px'; }
  function sendState() { $('send').disabled = busy || !$('q').value.trim(); $('send0').disabled = !$('q0').value.trim(); }
  function go(id) { var t = $(id), v = t.value; if (!v.trim() || busy) return; t.value = ''; grow(t); sendState(); say(v); setTimeout(function () { $('q').focus(); }, 60); }
  ['q', 'q0'].forEach(function (id) {
    var t = $(id); t.addEventListener('input', function () { grow(t); sendState(); });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && innerWidth > 860) { e.preventDefault(); go(id); } });
  });
  $('send').onclick = function () { go('q'); }; $('send0').onclick = function () { go('q0'); };
  $('sugg').onclick = function (e) { var b = e.target.closest('[data-s]'); if (b) say(SUG[+b.dataset.s][1]); };
  document.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { if (cur && cur.game && !busy) say(b.textContent); }; });
  $('newB').onclick = function () { newChat(); open(cur); setTimeout(function () { $('q0').focus(); }, 60); };
  $('list').onclick = function (e) {
    var d = e.target.closest('[data-del]');
    if (d) { e.stopPropagation(); var id = d.dataset.del; chats = chats.filter(function (c) { return c.id !== id; }); save(); if (cur && cur.id === id) { newChat(); open(cur); } else list(); return; }
    var c = e.target.closest('[data-c]'); if (c) { var x = chats.filter(function (y) { return y.id === c.dataset.c; })[0]; if (x) open(x); }
  };
  $('aX').onclick = function () { art(false); }; $('openArt').onclick = function () { art(true); };
  $('menu').onclick = function () { $('app').classList.add('sideOn'); }; $('scrim').onclick = function () { $('app').classList.remove('sideOn'); };
  $('hideSide').onclick = function () { $('app').classList.add('noside'); $('showSide').hidden = false; }; $('showSide').onclick = function () { $('app').classList.remove('noside'); $('showSide').hidden = true; };
  newChat(); open(cur);
  setTimeout(function () { if (innerWidth > 860) $('q0').focus(); }, 200);
  window.DinoChat = { say: say, state: function () { return { chats: chats.length, cur: cur, busy: busy }; } };
})();
