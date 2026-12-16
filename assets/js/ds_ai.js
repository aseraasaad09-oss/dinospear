// DINOSPEAR — 🤖 DINO helper V01 (V2.19.0, 14/12). A free helper on every page that knows the whole program and the page you are on.
// Two brains, both free, no key and no server:
//  1) the quick brain (always on, offline): finds any game/place, says what is new, explains the page you are on,
//     suggests what to play, and in THE TEXT reads your story and tells you what is missing + gives ideas.
//  2) the smart brain (opt-in): a real small AI that runs INSIDE your browser (WebLLM, needs WebGPU). Downloaded once, then works offline.
// Loaded by guard.js on every page. Kill switch: localStorage ds_ai = 'off'.
(function () {
  if (window.DS_AI) return;
  try { if (localStorage.getItem('ds_ai') === 'off') return; } catch (e) {}
  if (/[?&]embed/.test(location.search) || window.top !== window) return;
  var me = document.currentScript && document.currentScript.src || '';
  var ROOT = me ? me.replace(/assets\/js\/ds_ai\.js.*$/, '') : '/';
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return EN ? b : a; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\w؀-ۿ ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var onText = /\/games\/text\.html/.test(location.pathname), inGame = /\/games\//.test(location.pathname);

  // ---------- the map of the whole program (ds_hub.js) ----------
  function hub(cb) {
    if (window.DSHub) return cb(window.DSHub);
    var s = document.createElement('script'); s.src = ROOT + 'assets/js/ds_hub.js?v=V12';
    s.onload = function () { cb(window.DSHub || null); }; s.onerror = function () { cb(null); }; document.head.appendChild(s);
  }
  var STOP = /^(ال|في|من|علي|على|عايز|عاوز|انا|أنا|فين|ازاي|إزاي|ايه|إيه|لعبه|لعبة|العب|و|يا|the|a|to|i|want|play|where|game|is|how)$/;
  // words people say → words in the games' names and lines
  var SYN = [[/عربي|سيار|عجل|car|drive/, 'سباق سيارات تاكسي موتوسيكل race'], [/موتو|موتسيكل|bike|moto/, 'موتوسيكلات moto'], [/طيار|طير|fly|plane/, 'طيران fly'], [/زومبي|zombie/, 'زومبي zombie'], [/شطرنج|chess/, 'شطرنج chess'], [/قتال|ضرب|fight|duel/, 'قتال ضد fight'],
    [/صحاب|اصحاب|اونلاين|friends|online/, 'أونلاين online'], [/قصه|حكايه|اكتب|story|write/, 'قصة text'], [/حرب|دبابه|قلعه|war|tank|fort/, 'DINO WAR'], [/مدينه|city|town/, 'المدينة town DINO WAR'], [/عالم|world|ارض|كوكب/, 'العالم world'], [/ارسم|الوان|color|draw/, 'ألوان colors'], [/ورق|كوتشين|board|cards/, 'ترابيزة table'], [/شات|كلام|chat/, 'شات chat']];
  function find(H, q, n) {
    var nq = norm(q); SYN.forEach(function (x) { if (x[0].test(nq)) q += ' ' + x[1]; });
    var w = norm(q).split(' ').filter(function (x) { return x.length > 1 && !STOP.test(x); });
    if (!w.length) return [];
    return H.items.map(function (it) {
      var nm = norm(it.name), tx = norm(it.text + ' ' + it.id), sc = 0;
      w.forEach(function (x) { var y = x.replace(/^ال/, ''); if (nm.indexOf(y) >= 0) sc += 3; else if (tx.indexOf(y) >= 0) sc += 1; });
      return [it, sc];
    }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 3).map(function (x) { return x[0]; });
  }

  // ---------- what the page you are on is ----------
  function pageHelp() {
    var how = document.getElementById('dsHow'), t = '';
    if (how) t = how.innerText;
    if (!t) { var c = document.querySelector('.how,#how,#help,.help,[data-how]'); if (c) t = c.innerText; }
    if (!t) { var m = document.querySelector('meta[name=description]'); if (m) t = m.content; }
    return String(t || '').replace(/\s+\n/g, '\n').trim().slice(0, 700);
  }
  function story() {
    var s = document.getElementById('wStory'), ti = document.getElementById('wTitle');
    return { story: s ? s.value.trim() : '', title: ti ? ti.value.trim() : '' };
  }

  // ---------- THE TEXT: read the story, say what is missing, give ideas ----------
  var IDEAS = [
    ['ديناصور صغير اسمه زيزو لازم يرجّع بيضة أمه اللي سرقها الغراب الشرير من فوق الهرم، وفي الطريق يعدّي صحرا وكهف ونهر.', 'A little dino called Zizo must bring back his mum’s egg that the evil crow stole from the top of the pyramid, through a desert, a cave and a river.'],
    ['عربية توكتوك بتتسابق في شوارع القاهرة بالليل عشان توصّل طلب كشري قبل ما المحل يقفل، والبوليس وراها.', 'A tuk-tuk races through Cairo at night to deliver a koshary order before the shop closes, with the police behind it.'],
    ['روبوت طباخ في مطبخ فضائي بيدافع عن التلاجة من فضائيين جعانين بييجوا موجات موجات.', 'A robot chef in a space kitchen defends the fridge from hungry aliens that come in waves.'],
    ['بنت اسمها نور بتتسلل جوه قصر مسحور عشان تاخد المفتاح الدهبي من غير ما الحراس يشوفوها.', 'A girl called Nour sneaks into a haunted palace to take the golden key without the guards seeing her.'],
    ['طيارة ورق بتطير فوق البحر وتلم نجوم، والريح بتغيّر اتجاهها كل شوية، وفي الآخر تنين في السحاب.', 'A paper plane flies over the sea collecting stars while the wind keeps changing, with a dragon in the clouds at the end.']
  ];
  function textHelp(q) {
    var s = story(), st = s.story;
    if (!st || /فكر|اقترح|idea|suggest/.test(norm(q))) {
      var i = IDEAS[Math.floor(Math.random() * IDEAS.length)];
      return { html: T('💡 جرّب الفكرة دي (دوس عليها وأنا أحطها مكان قصتك):', '💡 Try this idea (tap it and I put it in your story):') + '<button class="aiI" data-idea="' + esc(T(i[0], i[1])) + '">' + esc(T(i[0], i[1])) + '</button>' };
    }
    var n = norm(st), out = [], words = (st.match(/\S+/g) || []).length;
    var kind = window.TT_KIND ? window.TT_KIND(st) : null;
    var KN = { chase: ['سباق وجري', 'a race'], fly: ['طيران', 'flying'], stealth: ['تسلل', 'sneaking'], puzzle: ['ألغاز', 'puzzles'], defend: ['دفاع', 'defending'], boss: ['قتال وزعيم', 'a boss fight'], explore: ['استكشاف', 'exploring'], talk: ['كلام وحكاية', 'talking'] };
    out.push(T('قريت قصتك (' + words + ' كلمة).', 'I read your story (' + words + ' words).'));
    out.push(kind && KN[kind] ? T('🎮 قصتك هتبقى لعبة ' + KN[kind][0] + '.', '🎮 Your story will be ' + KN[kind][1] + '.') : T('🎮 القصة ما قالتش نوع اللعبة. قول مثلًا «بيتسابق» أو «بيدافع» أو «بيتسلل».', '🎮 It does not say the kind of game. Say e.g. “races”, “defends” or “sneaks”.'));
    if (!/اسمه|اسمها|called|named/.test(n)) out.push(T('🦖 البطل ملوش اسم. اكتب «اسمه ...».', '🦖 The hero has no name. Write “called …”.'));
    if (!/شرير|وحش|عدو|حرام|تنين|غراب|روبوت|زعيم|villain|monster|enemy|dragon|boss/.test(n)) out.push(T('😈 مفيش شرير. مين ضد البطل؟', '😈 No villain yet. Who is against the hero?'));
    if (!/صحرا|بحر|غاب|كهف|مدين|شارع|قصر|فضا|جبل|نهر|هرم|مطبخ|desert|sea|forest|cave|city|street|palace|space|river|kitchen/.test(n)) out.push(T('🗺️ القصة فين؟ اكتب مكان (صحرا، بحر، كهف، مدينة…).', '🗺️ Where is it? Add a place (desert, sea, cave, city…).'));
    if (!/عشان|لازم|يلاقي|ينقذ|يوصل|يهرب|يكسب|must|to save|to find|to reach|escape|win/.test(n)) out.push(T('🏁 البطل عايز يعمل إيه في الآخر؟ (ينقذ، يلاقي، يوصل، يهرب)', '🏁 What does the hero want in the end? (save, find, reach, escape)'));
    if (words < 25) out.push(T('✍️ قصتك قصيرة. كل ما تكتب أكتر (أماكن وناس وحاجات)، اللعبة بتبقى مختلفة أكتر.', '✍️ Short story. The more you write (places, people, things), the more different the game.'));
    if (out.length <= 2) out.push(T('👌 قصتك فيها كل حاجة. دوس «التالي» وجاوب الأسئلة.', '👌 Your story has everything. Press “Next” and answer the questions.'));
    return { html: out.map(esc).join('<br>') };
  }

  // ---------- the quick brain ----------
  function quick(q, H, cb) {
    var n = norm(q);
    if (onText && /قص|حكاي|فكر|اقترح|ساعد|story|idea|help/.test(n)) return cb(textHelp(q));
    if (/^(هاي|هلو|اهلا|السلام|ازيك|hi|hello|hey)/.test(n)) return cb({ html: esc(T('أهلًا! أنا دينو 🦖 أعرف البرنامج كله. اسألني «ألعب إيه؟» أو «فين لعبة الموتوسيكل؟» أو «إزاي ألعب هنا؟».', 'Hi! I am DINO 🦖 and I know the whole program. Ask “what should I play?”, “where is the bike game?” or “how do I play here?”.')) });
    if (/جديد|تحديث|نسخه|new|update|version/.test(n)) {
      return fetch(ROOT + 'version.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (v) {
        cb({ html: '<b>' + esc(v.ver || '') + '</b><br>' + ((EN ? v.en : v.ar) || []).slice(0, 6).map(esc).join('<br>') });
      }).catch(function () { cb({ html: esc(T('مش قادر أجيب الجديد دلوقتي.', 'Could not load what is new.')) }); });
    }
    if (/ازاي|تحكم|العب هنا|بيلعب|controls|how do|how to/.test(n) && !find(H || { items: [] }, q, 1).length) {
      var h = pageHelp();
      return cb({ html: h ? esc(h).replace(/\n/g, '<br>') : esc(T('الصفحة دي: ' + document.title + '. على الموبايل الأزرار على الشاشة، وعلى الكمبيوتر الأسهم أو WASD والمسافة. وتقدر تحرّك أي زرار من ⚙.', 'This page: ' + document.title + '. On phones use the on-screen buttons, on a computer arrows or WASD and Space. You can move any button from ⚙.')) });
    }
    if (!H) return cb({ html: esc(T('مش قادر أقرا خريطة البرنامج دلوقتي.', 'Could not read the program map now.')) });
    if (/اقترح|زهقان|العب ايه|حاجه حلوه|suggest|bored|what should/.test(n)) {
      var pool = H.items.filter(function (x) { return x.tag; }); if (pool.length < 3) pool = H.items.slice();
      pool.sort(function () { return Math.random() - 0.5; });
      return cb({ html: esc(T('جرّب دول:', 'Try these:')), items: pool.slice(0, 3) });
    }
    var f = find(H, q, 3);
    if (f.length) return cb({ html: esc(T('لقيت دول:', 'I found these:')), items: f });
    cb({ html: esc(T('مش متأكد قصدك إيه 🤔. اسألني عن لعبة أو مكان، أو «ألعب إيه؟». ولو عايز إجابات أذكى، شغّل «🧠 الذكاء الحقيقي» من فوق.', 'Not sure what you mean 🤔. Ask about a game or place, or “what should I play?”. For smarter answers turn on “🧠 Real AI” above.')) });
  }

  // ---------- the smart brain: WebLLM in the browser ----------
  var LLM = null, llmBusy = false, hist = [];
  function sysPrompt(H) {
    var map = H ? H.items.map(function (it) { return '- ' + it.name + ': ' + it.text; }).slice(0, 70).join('\n') : '';
    var s = story(), ctx = 'Page: ' + document.title + ' (' + location.pathname.replace(/^.*dinospear\//, '') + ')';
    var h = pageHelp(); if (h) ctx += '\nPage help: ' + h.slice(0, 400);
    if (window.__dsAiHits && window.__dsAiHits.length) ctx += '\nBest places for the user\'s question (recommend these by name): ' + window.__dsAiHits.map(function (it) { return it.name + ' (' + it.text + ')'; }).join('; ');
    if (onText && s.story) ctx += '\nThe user is writing a game story in THE TEXT. Title: ' + s.title + '\nStory: ' + s.story.slice(0, 800);
    return 'You are DINO 🦖, the friendly helper inside DINOSPEAR, a free website full of games made by Aser Asaad. ' +
      (EN ? 'Answer in simple English.' : 'Answer ONLY in Egyptian Arabic (عامية مصرية), simple words.') +
      ' Keep answers short (max 4 lines). Only talk about DINOSPEAR, its games and helping the user. In THE TEXT, help the user write a better game story: hero name, villain, place, goal, kind of game (race, fly, sneak, puzzles, defend, boss, explore). Never invent games that are not in this list.\nThe places and games of DINOSPEAR:\n' + map + '\n' + ctx;
  }
  function pickModel(list) {
    var phone = /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory < 6);
    var ids = list.map(function (m) { return m.model_id; });
    var pref = phone ? [/Qwen2\.5-0\.5B-Instruct-q4f16/, /Qwen.*0\.5B.*Instruct.*q4f16/, /SmolLM2-360M-Instruct-q4f16/] : [/Qwen2\.5-1\.5B-Instruct-q4f16/, /Qwen.*1\.5B.*Instruct.*q4f16/, /Qwen2\.5-0\.5B-Instruct-q4f16/, /Qwen.*0\.5B.*Instruct/];
    for (var i = 0; i < pref.length; i++) for (var j = 0; j < ids.length; j++) if (pref[i].test(ids[j])) return ids[j];
    return ids.filter(function (x) { return /Instruct/.test(x) && /q4f16/.test(x); }).sort(function (a, b) { return a.length - b.length; })[0] || ids[0];
  }
  function startLLM(say) {
    if (LLM || llmBusy) return;
    if (!navigator.gpu) { say(T('⚠️ المتصفح ده مفيهوش WebGPU، فالذكاء الحقيقي مش هيشتغل عليه. جرّب Chrome أو Edge أو Brave جديد على كمبيوتر. المساعد السريع شغال عادي.', '⚠️ This browser has no WebGPU, so the real AI cannot run here. Try a new Chrome, Edge or Brave on a computer. The quick helper still works.')); return; }
    llmBusy = true; var bar = say(T('⏳ بحمّل العقل على جهازك (مرة واحدة بس، وبعدين بيشتغل من غير نت)…', '⏳ Loading the brain onto your device (only once, then it works offline)…'));
    import('https://esm.run/@mlc-ai/web-llm@0.2.89').then(function (W) {
      var id = pickModel(W.prebuiltAppConfig.model_list);
      return W.CreateMLCEngine(id, { initProgressCallback: function (p) { bar.textContent = '⏳ ' + Math.round((p.progress || 0) * 100) + '% — ' + T('بحمّل العقل', 'loading the brain'); } }).then(function (eng) {
        LLM = eng; llmBusy = false; bar.textContent = T('🧠 الذكاء الحقيقي شغال! اسألني أي حاجة.', '🧠 Real AI is on! Ask me anything.');
        try { localStorage.setItem('ds_ai_llm', '1'); } catch (e) {} sw.classList.add('on');
      });
    }).catch(function (e) { llmBusy = false; bar.textContent = T('⚠️ الذكاء الحقيقي ما اشتغلش: ', '⚠️ Real AI did not start: ') + String(e && e.message || e).slice(0, 120); });
  }
  function askLLM(q, H, out, done) {
    hist.push({ role: 'user', content: q }); hist = hist.slice(-8);
    LLM.chat.completions.create({ messages: [{ role: 'system', content: sysPrompt(H) }].concat(hist), stream: true, temperature: 0.6, max_tokens: 260 }).then(function (it) {
      var txt = '', r = it[Symbol.asyncIterator]();
      (function step() {
        r.next().then(function (x) {
          if (x.done) { hist.push({ role: 'assistant', content: txt }); done(txt); return; }
          txt += (x.value.choices[0] && x.value.choices[0].delta.content) || ''; out.textContent = txt; box.scrollTop = 1e9; step();
        }).catch(function (e) { done(txt || String(e)); });
      })();
    }).catch(function (e) { out.textContent = String(e && e.message || e); done(''); });
  }

  // ---------- the window ----------
  var css = document.createElement('style');
  css.textContent = '#dsAiB{position:fixed;z-index:2147483000;left:10px;top:46%;width:46px;height:46px;border-radius:16px;border:0;cursor:pointer;font-size:24px;background:linear-gradient(135deg,#7c3aed,#db2777);box-shadow:0 8px 20px rgba(124,58,237,.45);color:#fff;touch-action:manipulation}' +
    '@media (max-height:480px){#dsAiB{width:32px;height:32px;top:28%;left:6px;font-size:17px;border-radius:11px;opacity:.75}}' +
    '#dsAiB:active{transform:scale(.92)}' +
    '#dsAi{position:fixed;z-index:2147483646;right:10px;bottom:10px;width:min(380px,calc(100vw - 20px));height:min(560px,calc(100vh - 20px));display:none;flex-direction:column;background:#0f1430;color:#f1f5ff;border:1px solid rgba(255,255,255,.12);border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:15px "Cairo",system-ui,sans-serif;overflow:hidden}' +
    '#dsAi.on{display:flex}#dsAi header{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(135deg,#4c1d95,#831843)}#dsAi header b{flex:1;font-size:16px}' +
    '#dsAi header button{border:0;border-radius:10px;padding:5px 9px;font:800 12px inherit;font-family:inherit;cursor:pointer;background:rgba(255,255,255,.15);color:#fff}#dsAi header button.on{background:#16a34a}' +
    '#dsAiM{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}.aiQ,.aiA{max-width:88%;padding:8px 11px;border-radius:14px;line-height:1.6;white-space:pre-wrap}.aiQ{align-self:flex-end;background:#2563eb}.aiA{align-self:flex-start;background:#1c2450}' +
    '[dir=rtl] .aiQ{align-self:flex-start}[dir=rtl] .aiA{align-self:flex-end}' +
    '.aiA .aiG,.aiA .aiI{display:flex;align-items:center;gap:8px;width:100%;margin-top:6px;padding:6px 8px;border:1px solid rgba(255,255,255,.12);border-radius:12px;background:#151b3a;color:#fff;font:inherit;cursor:pointer;text-align:start}.aiG img{width:34px;height:34px}' +
    '#dsAiC{display:flex;gap:6px;overflow-x:auto;padding:0 10px 6px}#dsAiC button{flex:none;border:1px solid rgba(255,255,255,.15);background:#151b3a;color:#cbd5ff;border-radius:99px;padding:5px 11px;font:700 12.5px inherit;font-family:inherit;cursor:pointer}' +
    '#dsAi form{display:flex;gap:6px;padding:8px 10px 10px;border-top:1px solid rgba(255,255,255,.08)}#dsAi input{flex:1;min-width:0;border:1px solid rgba(255,255,255,.15);background:#0b0f24;color:#fff;border-radius:12px;padding:9px 11px;font:inherit}' +
    '#dsAi form button{border:0;border-radius:12px;padding:0 14px;background:#7c3aed;color:#fff;font:900 15px inherit;font-family:inherit;cursor:pointer}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.id = 'dsAiB'; btn.type = 'button'; btn.textContent = '🤖'; btn.title = T('دينو المساعد', 'DINO helper'); btn.setAttribute('data-tl', 'ai');
  var win = document.createElement('div'); win.id = 'dsAi'; win.setAttribute('dir', EN ? 'ltr' : 'rtl');
  win.innerHTML = '<header><b>🦖 ' + T('دينو المساعد', 'DINO helper') + '</b><button type="button" id="dsAiS">🧠 ' + T('الذكاء الحقيقي', 'Real AI') + '</button><button type="button" id="dsAiX">✕</button></header>' +
    '<div id="dsAiM"></div><div id="dsAiC"></div><form><input id="dsAiIn" maxlength="300" autocomplete="off" placeholder="' + T('اسألني أي حاجة عن البرنامج…', 'Ask me anything about the program…') + '"><button>➤</button></form>';
  var box, sw, H0 = null;
  function add(cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; box.appendChild(d); box.scrollTop = 1e9; return d; }
  function answer(r) {
    var d = add('aiA', r.html || '');
    (r.items || []).forEach(function (it) { var b = document.createElement('button'); b.className = 'aiG'; b.type = 'button'; b.innerHTML = '<img src="' + ROOT + it.icon + '" alt=""><span><b>' + esc(it.name) + '</b><br><small>' + esc(it.text) + '</small></span>'; b.onclick = function () { H0.go(it, ROOT); }; d.appendChild(b); });
  }
  function ask(q) {
    q = String(q || '').trim(); if (!q) return; add('aiQ', esc(q));
    hub(function (H) {
      H0 = H;
      if (LLM) { var hits = H ? find(H, q, 3) : []; window.__dsAiHits = hits; var o = add('aiA', '…'); askLLM(q, H, o, function (txt) { var f = hits.length ? hits : (H ? find(H, txt, 2) : []); if (f.length) answer({ html: T('👇 افتحها من هنا:', '👇 Open it here:'), items: f }); }); return; }
      quick(q, H, answer);
    });
  }
  function open() {
    win.classList.add('on'); btn.style.display = 'none';
    if (!box.childElementCount) {
      answer({ html: esc(T('أهلًا! أنا دينو 🦖 أعرف كل البرنامج وأعرف إنت فين دلوقتي.', 'Hi! I am DINO 🦖. I know the whole program and where you are now.')) + (onText ? '<br>' + esc(T('اكتب قصتك وبعدين دوس «📖 ساعدني في قصتي».', 'Write your story, then tap “📖 Help with my story”.')) : '') });
    }
    setTimeout(function () { var i = document.getElementById('dsAiIn'); if (i && !matchMedia('(pointer:coarse)').matches) i.focus(); }, 50);
  }
  function mount() {
    if (document.getElementById('dsAiB')) return;
    document.body.appendChild(btn); document.body.appendChild(win);
    box = document.getElementById('dsAiM'); sw = document.getElementById('dsAiS');
    var chips = onText ? [T('📖 ساعدني في قصتي', '📖 Help with my story'), T('💡 اقترح فكرة', '💡 Give me an idea'), T('🎮 إزاي ألعب هنا؟', '🎮 How do I play here?')]
      : [T('🎮 ألعب إيه؟', '🎮 What should I play?'), T('❓ إزاي ألعب هنا؟', '❓ How do I play here?'), T('✨ إيه الجديد؟', '✨ What is new?')];
    document.getElementById('dsAiC').innerHTML = chips.map(function (c) { return '<button type="button">' + esc(c) + '</button>'; }).join('');
    document.getElementById('dsAiC').onclick = function (e) { var b = e.target.closest('button'); if (b) ask(b.textContent); };
    win.querySelector('form').onsubmit = function (e) { e.preventDefault(); var i = document.getElementById('dsAiIn'); ask(i.value); i.value = ''; };
    btn.onclick = open;
    document.getElementById('dsAiX').onclick = function () { win.classList.remove('on'); btn.style.display = ''; };
    sw.onclick = function () { if (LLM) { LLM = null; sw.classList.remove('on'); try { localStorage.removeItem('ds_ai_llm'); } catch (e) {} add('aiA', esc(T('رجعت للمساعد السريع.', 'Back to the quick helper.'))); return; } startLLM(function (t) { return add('aiA', esc(t)); }); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.aiI'); if (!b) return; var s = document.getElementById('wStory');
      if (s) { s.value = b.dataset.idea; s.dispatchEvent(new Event('input', { bubbles: true })); add('aiA', esc(T('✅ حطيتها في قصتك. غيّر فيها براحتك.', '✅ Put it in your story. Change it as you like.'))); }
      else add('aiA', esc(T('افتح «اكتب قصتك» الأول وبعدين دوس عليها.', 'Open “Write your story” first, then tap it.')));
    });
  }
  window.DS_AI = { open: function () { mount(); open(); }, ask: function (q) { mount(); open(); ask(q); } };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
