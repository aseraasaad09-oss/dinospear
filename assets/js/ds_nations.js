// DINOSPEAR ds_nations V01 (V2.44) — the screens for ELECTIONS and for RELATIONS between countries.
//   DSNations.elections(el, {city})        stand, vote, count, result        (town/state.js 🗳️ and app/cityhall.html 🗳️)
//   DSNations.world(el, {war: fn(cityId)}) treaties, trade, war or peace     (town/state.js 🌍 and app/cityhall.html 🤝)
// It adds to the government that is already there: the winner becomes the owner of the city (so city_tax, gov_law … work for them),
// a trade moves the food and the treasury the city already has, and a war is still asked with war_ask in the city hall.
// Server: sql/countries_v01.sql (elect_* / treaty_* / trade_* / world_feed). Until it is run: a DEMO on this device against made-up rivals.
(function () {
  'use strict';
  if (window.DSNations) return;
  var BASE = (document.currentScript && document.currentScript.src || '').split('assets/js/')[0];
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en' || document.documentElement.lang === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return (+n || 0).toLocaleString('en'); };
  var J = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
  var FACE = { 'سلمى': 2, Salma: 2, 'كريم': 12, Karim: 12, 'نور': 8, Nour: 8, 'يوسف': 1, Youssef: 1, 'ليلى': 13, Layla: 13, 'عمر': 5, Omar: 5, 'هنا': 11, Hana: 11, 'زياد': 9, Ziad: 9 };   // the demo's rivals
  function face(name, px) { var n = FACE[name] || hash(name || '?') % 16 + 1; return '<img class="face" src="' + BASE + 'assets/img/faces/f' + (n < 10 ? '0' : '') + n + '.svg" width="' + px + '" height="' + px + '" alt="">'; }
  function left(t) {
    var s = Math.max(0, Math.round((new Date(t) - Date.now()) / 6e4)), d = Math.floor(s / 1440), h = Math.floor(s / 60) % 24, m = s % 60;
    return d ? T(d + ' يوم و' + h + ' ساعة', d + 'd ' + h + 'h') : h ? T(h + ' ساعة و' + m + ' دقيقة', h + 'h ' + m + 'm') : T(m + ' دقيقة', m + ' min');
  }
  var ERR = { LOGIN: ['سجّل دخول الأول', 'Sign in first'], NOT_YOUR_CITY: ['التصويت لسكان المدينة بس', 'Only citizens can vote here'], NO_CITY: ['ادخل مدينة الأول', 'Join a city first'], ELECT_CLOSED: ['الباب ده مقفول دلوقتي', 'That is closed right now'], ELECT_NEW: ['انت دخلت المدينة بعد ما التصويت بدأ', 'You joined after voting started'], ELECT_MAIN: ['المدن الأساسية فيها انتخابات دايمًا', 'The main cities always have elections'], HAVE_CITY: ['انت بتحكم مدينة تانية', 'You already rule another city'], NOT_OWNER: ['ده للحاكم بس', 'Only the ruler can do that'], SAME_SIDE: ['دي بلدك', 'That is your own country'], NO_RULER: ['البلد دي من غير حاكم يوقّع', 'That country has no ruler to sign'], ALREADY: ['في طلب أو معاهدة من النوع ده بينكم خلاص', 'You already have that treaty or request'], NEED_TRADE: ['لازم معاهدة تجارة الأول', 'You need a trade treaty first'], MAX: ['عندك 5 عروض مفتوحة', 'You have 5 open offers'], CITY_NO_FOOD: ['مفيش أكل كفاية في المخزن', 'Not enough food in the store'], NO_COINS: ['الخزينة مفيهاش كفاية', 'The treasury is short'], BAD: ['في رقم أو كلمة مش مظبوطة', 'Something there is not valid'] };
  function errText(e) { var m = String(e && e.message || e), ks = Object.keys(ERR), k = ks.find(function (k) { return m.indexOf(k) >= 0; }); return k ? T(ERR[k][0], ERR[k][1]) : T('مفيش اتصال. جرّب تاني', 'No connection. Try again'); }
  var sb = null;
  function rpc(fn, a) {
    if (window.DS_RPC) return window.DS_RPC(fn, a);
    try { if (!sb && window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) {}
    if (!sb) return Promise.reject(new Error('PGRST202'));
    return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  var missing = function (e) { return /Could not find the function|PGRST202|42883|does not exist/i.test(((e && e.message) || '') + ((e && e.code) || '')); };
  var demo = false;
  function ask(fn, args, local) {
    if (demo) { try { return Promise.resolve(local()); } catch (e) { return Promise.reject(e); } }
    return rpc(fn, args).catch(function (e) { if (missing(e)) { demo = true; return local(); } throw e; });
  }
  var fail = function (c) { throw new Error(c); };

  // ================= the demo: an election with rivals =================
  var DAY = 864e5, NAMES = [['سلمى', 'Salma'], ['كريم', 'Karim'], ['نور', 'Nour'], ['يوسف', 'Youssef'], ['ليلى', 'Layla'], ['عمر', 'Omar'], ['هنا', 'Hana'], ['زياد', 'Ziad']];
  var SAY = [['مدارس أحسن لكل الناس', 'Better schools for everyone'], ['ضرايب أقل وشغل أكتر', 'Lower taxes, more jobs'], ['شوارع نضيفة وحدايق', 'Clean streets and parks'], ['جيش قوي وسلام مع الجيران', 'A strong army and peace with neighbours'], ['أكل رخيص للكل', 'Cheap food for all'], ['مستشفى في كل حي', 'A hospital in every district']];
  function dElect(city) {
    var K = 'ds_elect_demo_' + (city || 0), d = J(K, null); if (!d) { d = { t0: Date.now() - DAY * .5, shift: 0, me: null, vote: 0, ruler: null, last: null, done: -1 }; }
    var now = function () { return Date.now() + d.shift; }, n = Math.floor((now() - d.t0) / (14 * DAY)), st = d.t0 + n * 14 * DAY, voteAt = st + 2 * DAY, end = st + 4 * DAY;
    if (d.n !== n) { d.n = n; d.me = null; d.vote = 0; }
    var seed = hash(city + ':' + n), C = [0, 1, 2].slice(0, 2 + seed % 2).map(function (i) { var a = NAMES[(seed + i * 3) % 8], s = SAY[(seed + i) % 6]; return { id: i + 1, name: T(a[0], a[1]), key: a[1], slogan: T(s[0], s[1]), me: false, w: .8 + (hash(seed + 'w' + i) % 100) / 160 }; });
    if (d.me) C.push({ id: 9, name: T('إنت', 'You'), key: 'me', slogan: d.me.s, me: true, w: 1.25 });
    var total = C.reduce(function (s, c) { return s + c.w; }, 0), part = Math.max(0, Math.min(1, (now() - voteAt) / (2 * DAY))); C.forEach(function (c) { c.votes = 0; });
    for (var v = 0; v < 24; v++) { if ((v + 1) / 24 > part) break; var x = (hash(seed + 'v' + v) % 1000) / 1000 * total; for (var i = 0; i < C.length; i++) { x -= C[i].w; if (x <= 0 || i === C.length - 1) { C[i].votes++; break; } } }
    var mine = C.find(function (c) { return c.id === d.vote; }); if (mine) mine.votes++;
    var phase = now() < voteAt ? 'stand' : now() < end ? 'vote' : 'rest';
    if (phase === 'rest' && d.done !== n) { d.done = n; var w = C.slice().sort(function (a, b) { return b.votes - a.votes; })[0]; d.last = { who: w.name, votes: w.votes, me: w.me }; d.ruler = w.name; d.res = C.map(function (c) { return { name: c.name, votes: c.votes, me: c.me }; }); }
    put(K, d); var real = function (t) { return new Date(t - d.shift).toISOString(); };
    return { city: city, open: true, founded: false, boss: true, mine: true, demo: true, ruler: d.ruler || T('إنت (تجربة)', 'You (demo)'), phase: phase, vote_at: real(voteAt), ends_at: real(end), next_at: real(st + 14 * DAY), my_vote: d.vote || null, last: d.last, res: d.res, candidates: phase === 'rest' ? [] : C, _d: d, _K: K, _to: phase === 'stand' ? voteAt : phase === 'vote' ? end : st + 14 * DAY, _now: now() };
  }

  // ================= the demo: ten countries that answer =================
  var CN = [['مدينة النيل', 'Nile City', '🌊'], ['مدينة الصحرا', 'Desert City', '🏜️'], ['مدينة البحر', 'Sea City', '🌊'], ['مدينة الجبل', 'Mountain City', '⛰️'], ['مدينة النور', 'Light City', '🌾'], ['مدينة الغابة', 'Forest City', '🌲'], ['مدينة الريح', 'Wind City', '🌾'], ['مدينة النار', 'Fire City', '🌾'], ['مدينة التلج', 'Snow City', '❄️'], ['مدينة النجوم', 'Stars City', '🌾']];
  var WK = 'ds_world_demo';
  function dWorld() {
    var d = J(WK, null), now = Date.now();
    if (!d || !d.tr) d = { food: 1800, coins: 2500, seq: 3, war: [4], tr: [{ id: 1, a: 3, b: 1, kind: 'trade', status: 'asked', at: now }, { id: 2, a: 2, b: 5, kind: 'peace', status: 'on', end: now + 9 * DAY }], tx: [] };
    d.tr = d.tr.filter(function (t) { return t.status !== 'on' || t.end > now; });
    d.tr.forEach(function (t) { if (t.status === 'asked' && t.a === 1 && now - t.at > 2500) { if (hash(t.id + t.kind + t.b) % 100 < 75) dSign(d, t); else t.status = 'no'; } });
    d.tx.forEach(function (x) { if (x.a === 1 && now - x.at > 2500) { x.done = 1; if (x.coins <= x.food * 1.5) d.coins += x.coins; else d.food += x.food; } }); d.tx = d.tx.filter(function (x) { return !x.done; });
    d.no = d.tr.filter(function (t) { return t.status === 'no'; }).map(function (t) { return t.b; }); d.tr = d.tr.filter(function (t) { return t.status !== 'no'; });
    put(WK, d);
    return { my: 1, can: true, demo: true, food: d.food, treasury: d.coins, no: d.no, cities: CN.map(function (c, i) { return { id: i + 1, name: T(c[0], c[1]), icon: c[2], ruler: T(NAMES[(i * 3) % 8][0], NAMES[(i * 3) % 8][1]), war: d.war.indexOf(i + 1) >= 0 }; }), treaties: d.tr.map(function (t) { return { id: t.id, a: t.a, b: t.b, kind: t.kind, status: t.status, ends_at: t.end && new Date(t.end).toISOString() }; }), trades: d.tx, _d: d };
  }
  function dSign(d, t) { t.status = 'on'; t.end = Date.now() + (t.kind === 'ally' ? 30 : 14) * DAY; if (t.kind !== 'trade') { var o = t.a === 1 ? t.b : t.a; d.war = d.war.filter(function (x) { return x !== o; }); } if (t.kind === 'trade' && t.a !== 1) d.tx.push({ id: ++d.seq, a: t.a, b: 1, food: 300, coins: 180, at: Date.now() }); }

  // ================= looks =================
  function css() {
    if (document.getElementById('dnCss')) return; var s = document.createElement('style'); s.id = 'dnCss';
    s.textContent = '.dn{color:#e8edf7;font:15px/1.55 Cairo,system-ui,Tahoma,sans-serif;display:grid;gap:12px;text-align:start}.dn *{box-sizing:border-box}.dn h3{margin:0;font-size:18px;font-weight:900;display:block}.dn small,.dn .mu{color:#a8b7cf;font-size:13px}.dn .bx{background:#16213a;border-radius:20px;padding:14px;display:grid;gap:10px}' +
      '.dn .note{background:#3b2508;border-radius:14px;padding:10px 14px;color:#fde2b0;font-size:13.5px}.dn button{min-height:44px;border:0;border-radius:14px;padding:0 14px;font:800 14px inherit;font-family:inherit;color:#fff;background:#293a5c;cursor:pointer}.dn button.y{background:#fbbf24;color:#2b1a00}.dn button.g{background:#15803d}.dn button.r{background:#b91c1c}.dn button:disabled{opacity:.45}.dn button:focus-visible,.dn input:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}' +
      '.dn input{min-height:46px;width:100%;border-radius:14px;border:2px solid #2f4168;background:#0b1322;color:#fff;font:700 16px inherit;font-family:inherit;padding:0 12px}.dn .fx1{display:flex;gap:8px;flex-wrap:wrap}.dn .fx1>*{flex:1 1 120px}.dn .face{border-radius:50%;background:#24365a;flex:none;display:block}' +
      '.dn .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.dn .steps span{border-radius:12px;padding:8px 4px;text-align:center;background:#0f182c;color:#8fa0bd;font-weight:800;font-size:13px}.dn .steps span.on{background:#fbbf24;color:#2b1a00}' +
      '.dn .cand{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #263554}.dn .cand:first-child{border-top:0}.dn .cand b{font-size:16px}.dn .cand p{margin:0;color:#c3cfe2;font-size:14px;overflow-wrap:anywhere}.dn .meter{height:8px;border-radius:99px;background:#0b1322;overflow:hidden;margin-top:6px}.dn .meter i{display:block;height:100%;background:#fbbf24;border-radius:99px;transition:width .5s}' +
      '.dn .land{border-top:1px solid #263554;padding:4px 0}.dn .land:first-child{border-top:0}.dn .land>button{width:100%;background:none;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;text-align:start;padding:6px 0;min-height:56px;font-weight:600;font-size:15px}.dn .tag{display:inline-block;border-radius:99px;padding:3px 10px;font-weight:800;font-size:12.5px;background:#25385c;margin-inline-start:4px}.dn .tag.w{background:#7f1d1d}.dn .tag.p{background:#14532d}.dn .tag.t{background:#713f12}.dn .tag.a{background:#4c1d95}.dn .more{display:grid;gap:8px;padding:4px 0 12px}.dn .st{min-height:20px;color:#fde68a;font-weight:700;font-size:14px}';
    document.head.appendChild(s);
  }
  var demoNote = function () { return '<div class="note">' + T('دي تجربة على جهازك قدام منافسين متألفين. لما ملف countries_v01.sql يشتغل في Supabase، تبقى حقيقية بين اللاعيبة كلهم.', 'This is a demo on your device against made-up rivals. Once countries_v01.sql runs in Supabase it is real, between all players.') + '</div>'; };
  function runner(el, load, draw) {
    css(); var st = { msg: '' }, dead = false, busy = false;
    function show() { return load().then(function (d) { if (!dead) draw(d, st, act); return d; }).catch(function (e) { if (dead) return; el.innerHTML = '<div class="dn"><div class="bx"><b>' + esc(errText(e)) + '</b><button class="y">' + T('جرّب تاني', 'Try again') + '</button></div></div>'; el.querySelector('button').onclick = show; }); }
    function act(p, ok) { if (busy) return; busy = true; p.then(function () { st.msg = ok ? '✔ ' + ok : ''; }, function (e) { st.msg = errText(e); }).then(show).then(function () { busy = false; }); }
    if (!el.firstChild) el.innerHTML = '<div class="dn"><small>' + T('ثانية واحدة…', 'One moment…') + '</small></div>';
    show(); return { show: show, stop: function () { dead = true; } };
  }

  // ================= elections =================
  function elections(el, o) {
    o = o || {}; var city = o.city || null, slogan = '';
    var load = function () { return ask('elect_feed', { p_city: city }, function () { return dElect(city); }); };
    return runner(el, load, function draw(d, st, act) {
      var P = d.phase, tot = d.candidates.reduce(function (s, c) { return s + (+c.votes || 0); }, 0), me = d.candidates.find(function (c) { return c.me; }), h = '<div class="dn">' + (d.demo ? demoNote() : '');
      if (!d.open) h += '<div class="bx"><h3>' + T('المدينة دي من غير انتخابات', 'No elections in this city') + '</h3><div class="mu">' + T('اللي أسس المدينة هو اللي بيحكمها، وهو اللي يقدر يفتح الانتخابات.', 'Whoever founded the city rules it, and only they can open elections.') + '</div>' + (d.boss && d.mine ? '<button class="y" data-on="1">' + T('افتح الانتخابات', 'Open elections') + '</button><small>' + T('خد بالك: اللي يكسب هيبقى هو الحاكم بدالك.', 'Careful: whoever wins becomes the ruler instead of you.') + '</small>' : '') + '<div class="st" role="status">' + esc(st.msg) + '</div></div>';
      else {
        h += '<div class="bx"><div class="steps">' + [['stand', T('الترشح', 'Stand')], ['vote', T('التصويت', 'Vote')], ['rest', T('الحكم', 'Rule')]].map(function (x) { return '<span' + (x[0] === P ? ' class="on" aria-current="step"' : '') + '>' + x[1] + '</span>'; }).join('') + '</div><div>' +
          (P === 'stand' ? T('الترشح مفتوح. التصويت يبدأ بعد ', 'Standing is open. Voting starts in ') + '<b>' + left(d.vote_at) + '</b>' : P === 'vote' ? T('التصويت شغال. النتيجة بعد ', 'Voting is on. The result is in ') + '<b>' + left(d.ends_at) + '</b>' : T('الحاكم دلوقتي ', 'The ruler now is ') + '<b>' + esc(d.ruler || '—') + '</b>. ' + (d.next_at ? T('الانتخابات الجاية بعد ', 'Next election in ') + '<b>' + left(d.next_at) + '</b>' : '')) + '</div>' + (d.last ? '<small>' + T('آخر انتخابات كسبها ', 'The last election was won by ') + esc(d.last.who || T('محدش', 'nobody')) + T(' بـ ', ' with ') + fmt(d.last.votes) + T(' صوت', ' votes') + '</small>' : '') + '<div class="st" role="status">' + esc(st.msg) + '</div></div>';
        var L = P === 'rest' && d.res ? d.res.slice().sort(function (a, b) { return b.votes - a.votes; }) : d.candidates; if (P === 'rest') tot = L.reduce(function (s, c) { return s + c.votes; }, 0);
        if (P !== 'rest' || L.length) h += '<div class="bx"><h3>' + (P === 'rest' ? T('النتيجة', 'The result') : T('المرشحين', 'Candidates')) + '</h3><div>' + (L.length ? L.map(function (c) { var pc = tot ? Math.round(c.votes / tot * 100) : 0; return '<div class="cand">' + face(c.key || c.name, 56) + '<div><b>' + esc(c.name) + (c.me && !d.demo ? ' (' + T('إنت', 'you') + ')' : '') + '</b>' + (c.slogan ? '<p>' + esc(c.slogan) + '</p>' : '') + (P !== 'stand' ? '<div class="meter"><i style="width:' + pc + '%"></i></div><small>' + fmt(c.votes) + T(' صوت', ' votes') + ' · ' + pc + '%</small>' : '') + '</div>' + (P === 'vote' ? (d.my_vote === c.id ? '<span class="tag p">✔ ' + T('صوتك', 'Your vote') + '</span>' : '<button class="y" data-v="' + c.id + '"' + (d.mine ? '' : ' disabled') + '>' + T('صوّت', 'Vote') + '</button>') : '') + '</div>'; }).join('') : '<div class="mu">' + T('لسه محدش اترشح. ابدأ إنت.', 'Nobody stands yet. Be the first.') + '</div>') + '</div></div>';
        if (P === 'stand') h += '<div class="bx"><h3>' + (me ? T('إنت مرشح', 'You are standing') : T('رشّح نفسك', 'Stand for ruler')) + '</h3><label><small>' + T('هتقول إيه للناس؟', 'What do you tell the people?') + '</small><input data-s maxlength="80" value="' + esc(slogan || (me && me.slogan) || '') + '" placeholder="' + T('مثلاً: شوارع نضيفة وضرايب أقل', 'For example: clean streets, lower taxes') + '"></label><div class="fx1"><button class="y" data-run' + (d.mine ? '' : ' disabled') + '>' + (me ? T('احفظ الكلام', 'Save the slogan') : T('اترشح', 'Stand')) + '</button>' + (me ? '<button data-quit>' + T('انسحب', 'Withdraw') + '</button>' : '') + '</div>' + (d.mine ? '' : '<small>' + T('لازم تكون ساكن في المدينة دي.', 'You must live in this city.') + '</small>') + '</div>';
        if (d.demo) h += '<button data-skip>' + (P === 'stand' ? T('عدّي الوقت لحد التصويت', 'Skip to voting day') : P === 'vote' ? T('عدّي الوقت لحد النتيجة', 'Skip to the result') : T('عدّي الوقت للانتخابات الجاية', 'Skip to the next election')) + '</button>';
        if (d.founded && d.boss && d.mine) h += '<button data-on="0">' + T('اقفل الانتخابات في مدينتي', 'Close elections in my city') + '</button>';
      }
      el.innerHTML = h + '</div>';
      var q = function (s, f) { el.querySelectorAll(s).forEach(function (b) { b.onclick = function () { f(b); }; }); }, inp = el.querySelector('[data-s]'); if (inp) inp.oninput = function () { slogan = inp.value; };
      var D = d._d, save = function () { put(d._K, D); };
      q('[data-run]', function () { var s = inp.value.trim(); act(ask('elect_run', { p_slogan: s }, function () { if (/[<>]/.test(s)) fail('BAD'); D.me = { s: s }; save(); }), T('اسمك في القايمة', 'You are on the list')); });
      q('[data-quit]', function () { slogan = ''; act(ask('elect_quit', {}, function () { D.me = null; save(); }), T('انسحبت', 'You withdrew')); });
      q('[data-v]', function (b) { var id = +b.getAttribute('data-v'); act(ask('elect_vote', { p_candidate: id }, function () { D.vote = id; save(); }), T('صوتك اتسجل', 'Your vote is in')); });
      q('[data-on]', function (b) { act(ask('elect_set', { p_on: b.getAttribute('data-on') === '1' }, function () {}), T('تم', 'Done')); });
      q('[data-skip]', function () { D.shift += d._to - d._now + 1000; save(); act(Promise.resolve(), ''); if (o.changed) setTimeout(o.changed, 50); });
    });
  }

  // ================= relations between countries =================
  var KIND = { peace: ['سلام', 'Peace', 'p', '🕊️'], trade: ['تجارة', 'Trade', 't', '🤝'], ally: ['تحالف', 'Alliance', 'a', '🛡️'] };
  var TER = { sea: '🌊', desert: '🏜️', mountain: '⛰️', land: '🌾', snow: '❄️', forest: '🌲' };
  function world(el, o) {
    o = o || {}; var openId = 0, form = { food: 200, coins: 100 }, timer = 0, R;
    var load = function () { return ask('world_feed', {}, dWorld); };
    R = runner(el, load, function draw(d, st, act) {
      var C = {}; (d.cities || []).forEach(function (c) { C[c.id] = c; }); var nm = function (id) { return C[id] ? esc(C[id].name) : '?'; }, my = d.my, W = d._d;
      var tag = function (k, x) { return '<span class="tag ' + KIND[k][2] + '">' + KIND[k][3] + ' ' + T(KIND[k][0], KIND[k][1]) + (x || '') + '</span>'; }, isMe = function (t) { return t.a === my || t.b === my; };
      var inc = d.treaties.filter(function (t) { return t.status === 'asked' && t.b === my; }), tin = d.trades.filter(function (t) { return t.b === my; }), h = '<div class="dn">' + (d.demo ? demoNote() : '');
      if (d.no && d.no.length) st.msg = T('رفضوا الطلب: ', 'They said no: ') + d.no.map(function (i) { return C[i].name; }).join(', ');
      h += '<div class="bx"><h3>' + (my ? nm(my) : T('انت لسه مش في بلد', 'You are not in a country yet')) + '</h3>' + (my ? '<div>🍞 ' + fmt(d.food) + T(' أكل', ' food') + ' · 🏦 ' + fmt(d.treasury) + '</div>' : '') + (d.can ? '' : '<div class="mu">' + T('حاكم البلد هو اللي بيوقّع المعاهدات ويتاجر. تقدر تترشح في الانتخابات.', 'The ruler signs treaties and trades. You can stand in the election.') + '</div>') + '<div class="st" role="status">' + esc(st.msg) + '</div></div>';
      if (inc.length + tin.length) h += '<div class="bx"><h3>' + T('مستنيين ردك', 'Waiting for your answer') + '</h3>' + inc.map(function (t) { return '<div>' + nm(t.a) + T(' عايزين ', ' want ') + tag(t.kind) + (d.can ? '<div class="fx1" style="margin-top:8px"><button class="g" data-ta="' + t.id + '" data-y="1">' + T('وقّع', 'Sign') + '</button><button data-ta="' + t.id + '" data-y="0">' + T('ارفض', 'Refuse') + '</button></div>' : '') + '</div>'; }).join('') + tin.map(function (t) { return '<div>' + nm(t.a) + T(' بيبيعوا ', ' sell ') + '<b>🍞 ' + fmt(t.food) + '</b>' + T(' بـ ', ' for ') + '<b>🏦 ' + fmt(t.coins) + '</b>' + (d.can ? '<div class="fx1" style="margin-top:8px"><button class="g" data-xa="' + t.id + '" data-y="1">' + T('اشتري', 'Buy') + '</button><button data-xa="' + t.id + '" data-y="0">' + T('ارفض', 'Refuse') + '</button></div>' : '') + '</div>'; }).join('') + '</div>';
      h += '<div class="bx"><h3>' + T('الدول', 'Countries') + '</h3><div>' + (d.cities || []).filter(function (c) { return c.id !== my; }).map(function (c) {
        var on = d.treaties.filter(function (t) { return isMe(t) && (t.a === c.id || t.b === c.id); }), has = function (k) { return on.find(function (t) { return t.kind === k; }); }, x = '<div class="land"><button aria-expanded="' + (openId === c.id) + '" data-o="' + c.id + '">' + face(c.ruler || c.name, 44) + '<span><b>' + (c.icon || TER[c.terrain] || '') + ' ' + esc(c.name) + '</b><br><small>' + T('الحاكم: ', 'Ruler: ') + esc(c.ruler || T('مفيش', 'none')) + '</small></span><span>' + (c.war ? '<span class="tag w">⚔️ ' + T('حرب', 'War') + '</span>' : '') + on.map(function (t) { return tag(t.kind, t.status === 'asked' ? ' …' : ''); }).join('') + '</span></button>';
        if (openId === c.id) {
          x += '<div class="more">' + on.map(function (t) { return '<div class="fx1" style="align-items:center"><span>' + tag(t.kind) + ' <small>' + (t.status === 'asked' ? T('مستني الرد', 'waiting for an answer') : T('باقي ', 'ends in ') + left(t.ends_at)) + '</small></span>' + (d.can && !(t.status === 'asked' && t.b === my) ? '<button data-te="' + t.id + '">' + (t.status === 'asked' ? T('اسحب الطلب', 'Take back') : T('الغي المعاهدة', 'End it')) + '</button>' : '') + '</div>'; }).join('');
          if (d.can) {
            x += '<div class="fx1">' + ['peace', 'trade', 'ally'].filter(function (k) { return !has(k) && !(k === 'peace' && has('ally')); }).map(function (k) { return '<button data-tk="' + k + '" data-c="' + c.id + '">' + KIND[k][3] + ' ' + T('اطلب ' + KIND[k][0], 'Ask for ' + KIND[k][1].toLowerCase()) + '</button>'; }).join('') + '</div>';
            if (has('trade') && has('trade').status === 'on') x += '<div class="fx1"><label><small>🍞 ' + T('هتبيع أكل', 'Food you sell') + '</small><input data-ff type="number" min="50" max="20000" value="' + form.food + '"></label><label><small>🏦 ' + T('بكام', 'For how much') + '</small><input data-fc type="number" min="1" value="' + form.coins + '"></label></div><button class="y" data-to="' + c.id + '">' + T('ابعت العرض', 'Send the offer') + '</button>';
            var pe = has('peace') || has('ally'); x += pe && pe.status === 'on' ? '<small>' + T('مفيش حرب بينكم طول ما المعاهدة شغالة.', 'No war between you while the treaty stands.') + '</small>' : '<button class="r" data-w="' + c.id + '">⚔️ ' + T('اطلب حرب', 'Ask for war') + '</button>';
          }
          x += '</div>';
        }
        return x + '</div>';
      }).join('') + '</div></div>';
      var rest = d.treaties.filter(function (t) { return t.status === 'on' && !isMe(t); }); if (rest.length) h += '<div class="bx"><h3>' + T('معاهدات بين دول تانية', 'Treaties between others') + '</h3>' + rest.slice(0, 12).map(function (t) { return '<div>' + nm(t.a) + ' × ' + nm(t.b) + ' ' + tag(t.kind) + '</div>'; }).join('') + '</div>';
      el.innerHTML = h + '</div>';
      var q = function (s, f) { el.querySelectorAll(s).forEach(function (b) { b.onclick = function () { f(b, function (k) { return +b.getAttribute(k); }); }; }); }, sv = function () { put(WK, W); }, find = function (L, id) { return L.find(function (t) { return t.id === id; }); };
      var ff = el.querySelector('[data-ff]'), fc = el.querySelector('[data-fc]'); if (ff) { ff.oninput = function () { form.food = +ff.value; }; fc.oninput = function () { form.coins = +fc.value; }; }
      q('[data-o]', function (b, n) { openId = openId === n('data-o') ? 0 : n('data-o'); st.msg = ''; draw(d, st, act); });
      q('[data-ta]', function (b, n) { var id = n('data-ta'), y = n('data-y') === 1; act(ask('treaty_answer', { p_id: id, p_yes: y }, function () { var t = find(W.tr, id); if (y) dSign(W, t); else t.status = 'no', W.tr = W.tr.filter(function (z) { return z !== t; }); sv(); }), y ? T('المعاهدة اتوقّعت', 'Signed') : T('اترفضت', 'Refused')); });
      q('[data-te]', function (b, n) { var id = n('data-te'); act(ask('treaty_end', { p_id: id }, function () { W.tr = W.tr.filter(function (t) { return t.id !== id; }); sv(); }), T('خلصت', 'Ended')); });
      q('[data-tk]', function (b, n) { var k = b.getAttribute('data-tk'), c = n('data-c'); act(ask('treaty_ask', { p_city: c, p_kind: k }, function () { W.tr.push({ id: ++W.seq, a: 1, b: c, kind: k, status: 'asked', at: Date.now() }); sv(); }), T('الطلب اتبعت', 'Request sent')); });
      q('[data-to]', function (b, n) { var c = n('data-to'), f = Math.floor(form.food), m = Math.floor(form.coins); act(ask('trade_offer', { p_city: c, p_food: f, p_coins: m }, function () { if (!(f >= 50 && f <= 20000 && m >= 1)) fail('BAD'); if (W.food < f) fail('CITY_NO_FOOD'); W.food -= f; W.tx.push({ id: ++W.seq, a: 1, b: c, food: f, coins: m, at: Date.now() }); sv(); }), T('العرض اتبعت، والأكل مستني على الحدود', 'Offer sent; the food waits at the border')); });
      q('[data-xa]', function (b, n) { var id = n('data-xa'), y = n('data-y') === 1; act(ask('trade_answer', { p_id: id, p_yes: y }, function () { var t = find(W.tx, id); if (y) { if (W.coins < t.coins) fail('NO_COINS'); W.coins -= t.coins; W.food += t.food; } W.tx = W.tx.filter(function (z) { return z !== t; }); sv(); }), y ? T('اشتريت', 'Bought') : T('اترفض', 'Refused')); });
      q('[data-w]', function (b, n) { var c = n('data-w'); if (d.demo && !o.war) { act(Promise.resolve().then(function () { W.war.push(c); sv(); }), T('الحرب اتطلبت (تجربة)', 'War asked (demo)')); return; } if (o.war) o.war(c, d); else location.href = BASE + 'app/cityhall.html#cities'; });
      clearTimeout(timer); if (d.demo && (d.treaties.some(function (t) { return t.status === 'asked' && t.a === 1; }) || d.trades.some(function (t) { return t.a === 1; }))) timer = setTimeout(function () { if (el.isConnected && !el.contains(document.activeElement && /INPUT/.test(document.activeElement.tagName) ? document.activeElement : null)) R.show(); }, 2800);
    });
    var stop = R.stop; R.stop = function () { clearTimeout(timer); stop(); }; return R;
  }
  window.DSNations = { elections: elections, world: world, face: face, demo: function () { return demo; } };
})();
