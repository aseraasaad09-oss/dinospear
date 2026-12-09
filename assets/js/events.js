// DINOSPEAR events V01 — weekly / monthly events: a banner for players, a form for the admin
(function () {
  'use strict';
  var NOSB = !window.supabase || !window.ASER_KEY;   // V67: no early exit — the games hub still needs the event calendar
  var sb = NOSB ? null : window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  var en = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
  var T = function (e, a) { return en() ? e : a; };
  var GAMES = [['', 'Whole app', 'البرنامج كله'], ['ss', 'SILENT SLIPPER', 'SILENT SLIPPER'], ['killer', 'THE KILLER WINNER', 'THE KILLER WINNER'], ['zombie', 'ZOMBIE MARS', 'ZOMBIE MARS'], ['hide', 'Hide & Seek', 'الاستغماية'], ['moto', 'MOTOR BIKE', 'MOTOR BIKE'], ['text', 'THE TEXT', 'THE TEXT'], ['town', '3D Town', 'المدينة 3D'], ['world', 'ASER WORLD', 'ASER WORLD'], ['chess', 'CHESS 500', 'شطرنج 500']];
  // the current window of an event (repeats move the window forward)
  function windowOf(ev, now) {
    var s = new Date(ev.starts_at), e = new Date(ev.ends_at), len = e - s;
    if (ev.repeat === 'weekly') { var wk = 7 * 864e5; while (s.getTime() + len < now) s = new Date(s.getTime() + wk); }
    if (ev.repeat === 'monthly') { while (s.getTime() + len < now) { s = new Date(s); s.setMonth(s.getMonth() + 1); } }
    return { s: s.getTime(), e: s.getTime() + len };
  }
  // V02 (player idea "events every week or month"): when the admin has no event on, a built-in
  // challenge runs by itself — a new one every week (Mon→Mon) and a bigger one on the first
  // weekend of each month. Only real goals inside the games, no fake prizes or numbers.
  // 9/12: the weekly challenge never repeats back to back — 30 challenges × 6 twists, walked in an order where the
  // same challenge comes back only after 30 weeks and the same pair after ~4.5 years.
  var WEEKLY = [
    ['moto', 'Fuel master', 'سيد البنزين', 'Finish 3 MOTOR BIKE levels without running out of fuel.', 'خلّص 3 مراحل في MOTOR BIKE من غير ما البنزين يخلص.'],
    ['zombie', 'Mars survivor', 'الناجي من المريخ', 'Survive 3 nights in ZOMBIE MARS.', 'اعدّي 3 ليالي في ZOMBIE MARS.'],
    ['hide', 'Ghost', 'الشبح', 'Win 3 Hide & Seek rounds without being found.', 'اكسب 3 جولات في الاستغماية من غير ما حد يلاقيك.'],
    ['killer', 'Mars missions', 'مهمات المريخ', 'Finish 10 missions in THE KILLER WINNER.', 'خلّص 10 مهمات في THE KILLER WINNER.'],
    ['world', 'Farmer week', 'أسبوع الفلاح', 'Plant and harvest 20 crops in ASER WORLD.', 'ازرع واحصد 20 زرعة في ASER WORLD.'],
    ['', 'Arcade week', 'أسبوع الأركيد', 'Beat your best score in 3 DINOSPEAR ARCADE games.', 'اكسر أعلى سكور ليك في 3 ألعاب من DINOSPEAR ARCADE.'],
    ['text', 'Story week', 'أسبوع الحكاية', 'Play a whole THE TEXT story to the end.', 'العب حكاية كاملة في THE TEXT لحد النهاية.'],
    ['', 'Play with a friend', 'العب مع صاحبك', 'Play any game online with a friend (🌐 button).', 'العب أي لعبة أونلاين مع صاحبك (زرار 🌐).'],
    ['chess', 'Chess explorer', 'مستكشف الشطرنج', 'Play 5 different kinds of CHESS 500.', 'العب 5 أنواع مختلفة من CHESS 500.'],
    ['chess', 'Two floors', 'الدورين', 'Win a two-floor chess game.', 'اكسب ماتش شطرنج بالدورين.'],
    ['chess', 'Brilliant!', 'عبقرية!', 'Make a brilliant move in chess (!!).', 'اعمل نقلة عبقرية في الشطرنج (!!).'],
    ['chess', 'Chess maker', 'صانع الشطرنج', 'Make your own chess piece and win with it.', 'اعمل قطعة شطرنج بتاعتك واكسب بيها.'],
    ['moto', 'Long ride', 'المشوار الطويل', 'Ride 5 km in MOTOR BIKE in one go.', 'اطلع 5 كيلو في MOTOR BIKE مرة واحدة.'],
    ['zombie', 'Builder', 'البنّا', 'Build a base with 10 walls in ZOMBIE MARS.', 'ابني قاعدة فيها 10 حيطان في ZOMBIE MARS.'],
    ['hide', 'Seeker', 'الصياد', 'Find everyone in 3 Hide & Seek rounds.', 'لاقي الكل في 3 جولات استغماية.'],
    ['killer', 'Clean run', 'اللعبة النضيفة', 'Finish 3 missions in THE KILLER WINNER without getting hit.', 'خلّص 3 مهمات في THE KILLER WINNER من غير ما تتضرب.'],
    ['world', 'Fisher', 'الصياد البحري', 'Catch 15 fish in ASER WORLD.', 'اصطاد 15 سمكة في ASER WORLD.'],
    ['world', 'Explorer', 'المستكشف', 'Visit every area of ASER WORLD in one day.', 'زور كل أماكن ASER WORLD في يوم واحد.'],
    ['town', 'City life', 'حياة المدينة', 'Visit 5 houses in the 3D city.', 'زور 5 بيوت في المدينة 3D.'],
    ['text', 'Writer', 'الكاتب', 'Make your own THE TEXT story and let a friend play it.', 'اعمل حكاية THE TEXT بتاعتك وخلّي صاحبك يلعبها.'],
    ['', 'Clip maker', 'صانع الكليبات', 'Make a clip from your game and post it.', 'اعمل كليب من لعبتك وانشره.'],
    ['', 'Arcade marathon', 'ماراثون الأركيد', 'Play 10 different arcade games.', 'العب 10 ألعاب أركيد مختلفة.'],
    ['', 'Fighter', 'المقاتل', 'Win 5 fights in the fight arena.', 'اكسب 5 خناقات في ساحة النزال.'],
    ['', '3D week', 'أسبوع الـ3D', 'Play 3 games in their 3D version.', 'العب 3 ألعاب بنسخة الـ3D.'],
    ['', 'Offline hero', 'بطل الأوفلاين', 'Play 3 games with the internet off.', 'العب 3 ألعاب والنت مقفول.'],
    ['', 'Helper', 'المساعد', 'Teach a new player one game online.', 'علّم لاعب جديد لعبة أونلاين.'],
    ['', 'Table games', 'ألعاب الترابيزة', 'Win 3 table games (ludo, dominoes…).', 'اكسب 3 ألعاب ترابيزة (لودو، دومينو…).'],
    ['moto', 'No brakes', 'من غير فرامل', 'Finish a MOTOR BIKE level without braking.', 'خلّص مرحلة MOTOR BIKE من غير فرامل.'],
    ['zombie', 'Night shift', 'وردية الليل', 'Survive one night in ZOMBIE MARS without a base.', 'اعدّي ليلة في ZOMBIE MARS من غير قاعدة.'],
    ['', 'Boss hunter', 'صياد البوسات', 'Beat a boss from a past event on the 4th.', 'اهزم بوس من إيفنت فات يوم 4.']
  ];
  var TWIST = [['', ''], [' — with a friend', ' — مع صاحبك'], [' — in one day', ' — في يوم واحد'], [' — at night only', ' — بالليل بس'], [' — on your phone', ' — من الموبايل'], [' — without losing once', ' — من غير ما تخسر ولا مرة']];
  var MONTHLY = [
    ['', 'Big month weekend', 'ويك إند الشهر الكبير', 'This weekend: show your best run in any game on Discord.', 'الويك إند ده: ورّينا أحسن لعبة ليك في أي لعبة على Discord.']
  ];
  function autoEvent(now) {
    var d = new Date(now), mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
    // first Fri→Mon of the month
    var f = new Date(d.getFullYear(), d.getMonth(), 1); while (f.getDay() !== 5) f.setDate(f.getDate() + 1);
    var fe = new Date(f); fe.setDate(f.getDate() + 3);
    if (now >= f.getTime() && now < fe.getTime()) { var m = MONTHLY[d.getMonth() % MONTHLY.length]; return [{ game: m[0], title_en: m[1], title_ar: m[2], body_en: m[3], body_ar: m[4] }, { s: f.getTime(), e: fe.getTime() }]; }
    var wk = Math.floor(mon.getTime() / (7 * 864e5)), N = WEEKLY.length, k = ((wk % (N * TWIST.length)) + N * TWIST.length) % (N * TWIST.length);
    var c = WEEKLY[(k * 7) % N], tw = TWIST[Math.floor(k / N) % TWIST.length];   // 7 and 30 share no factor, so all 30 come before any repeats
    return [{ game: c[0], title_en: 'Weekly challenge: ' + c[1] + tw[0], title_ar: 'تحدي الأسبوع: ' + c[2] + tw[1], body_en: c[3], body_ar: c[4], auto: true }, { s: mon.getTime(), e: mon.getTime() + 7 * 864e5 }];
  }
  function fmt(t) { try { return new Date(t).toLocaleString(en() ? 'en-GB' : 'ar-EG', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return new Date(t).toISOString(); } }
  function banner(list) {
    var old = document.getElementById('evBanner'); if (old) old.remove();
    var now = Date.now(), live = [], next = [];
    list.forEach(function (ev) { var w = windowOf(ev, now); if (w.s <= now && now < w.e) live.push([ev, w]); else if (w.s > now) next.push([ev, w]); });
    next.sort(function (a, b) { return a[1].s - b[1].s; });
    var boss = window.DSBoss && (DSBoss.live(now) || (DSBoss.isReplayDay(now) && DSBoss.past(now).pop()));
    if (boss && !live.length) { var rp = !DSBoss.live(now); live.push([{ game: '', boss: boss, title_en: (rp ? 'The 4th: ' : 'BOSS EVENT: ') + boss.ic + ' ' + boss.name[1], title_ar: (rp ? 'يوم 4: ' : 'إيفنت البوس: ') + boss.ic + ' ' + boss.name[0], body_en: rp ? 'Event games are back today only.' : (Date.now() < 1796940000000 ? 'Beat it with 5 players: the first team gets platinum 💠 (only 9–10 Dec), the second gold 🥇, the rest rusty.' : 'Beat it with 5 players: the first team gets gold 🥇, the rest rusty.'), body_ar: rp ? 'ألعاب الإيفنتات راجعة النهارده بس.' : (Date.now() < 1796940000000 ? 'اهزموه 5 مع بعض: أول فريق بلاتينيوم 💠 (يوم 9 و10/12 بس)، التاني ذهبية 🥇، والباقي مصدية.' : 'اهزموه 5 مع بعض: أول فريق ذهبية 🥇، والباقي مصدية.') }, rp ? { s: now - 1, e: now + 864e5 } : { s: boss.s, e: boss.e }]); }
    var show = live[0] || next[0]; if (!show) show = autoEvent(now);
    var ev = show[0], w = show[1], isLive = w.s <= now && now < w.e;
    var b = document.createElement('div'); b.id = 'evBanner';
    b.style.cssText = 'margin:12px auto;max-width:1100px;border-radius:18px;padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-weight:700;color:#fff;background:' + (isLive ? 'linear-gradient(135deg,#7c3aed,#db2777)' : 'linear-gradient(135deg,#1e3a8a,#0f766e)');
    var tag = document.createElement('span'); tag.style.cssText = 'background:rgba(0,0,0,.25);border-radius:999px;padding:4px 10px;font-size:12px;font-weight:900';
    tag.textContent = isLive ? T('EVENT NOW', 'إيفنت دلوقتي') : T('NEXT EVENT', 'الإيفنت الجاي');
    var tt = document.createElement('b'); tt.style.fontSize = '17px'; tt.textContent = en() ? ev.title_en : ev.title_ar;
    var g = GAMES.find(function (x) { return x[0] === ev.game; }); var gg = document.createElement('span'); gg.style.opacity = '.85'; gg.textContent = g && g[0] ? '· ' + (en() ? g[1] : g[2]) : '';
    var body = document.createElement('span'); body.style.cssText = 'flex-basis:100%;font-weight:500;opacity:.92'; body.textContent = en() ? ev.body_en : ev.body_ar;
    var when = document.createElement('span'); when.style.cssText = 'margin-inline-start:auto;font-size:13px;opacity:.9';
    when.textContent = isLive ? T('ends ', 'بيخلص ') + fmt(w.e) : T('starts ', 'بيبدأ ') + fmt(w.s);
    b.appendChild(tag); b.appendChild(tt); b.appendChild(gg); b.appendChild(when); if (body.textContent) b.appendChild(body);
    if (ev.boss) { var bb = document.createElement('a'); bb.href = 'games/boss/index.html?boss=' + encodeURIComponent(ev.boss.id); bb.textContent = '⚔️ ' + T('العب', 'Play'); bb.style.cssText = 'background:#fff;color:#7c3aed;border-radius:12px;padding:8px 16px;font-weight:900;text-decoration:none'; b.appendChild(bb); }
    var host = document.getElementById('home'); if (host) host.parentNode.insertBefore(b, host);
  }
  function load() { sb.from('site_events').select('*').eq('hidden', false).order('starts_at').limit(50).then(function (r) { if (!r.error) { window.DS_EVENTS = r.data; banner(r.data); } }); }
  // ---------- admin form ----------
  function adminForm() {
    var wrap = document.querySelector('#admin .admin-wrap'); if (!wrap || document.getElementById('evAdmin')) return;
    var box = document.createElement('div'); box.id = 'evAdmin'; box.style.cssText = 'margin-top:22px;border-top:2px solid var(--line,#334155);padding-top:16px';
    var h = document.createElement('h3'); h.textContent = T('Events (weekly / monthly)', 'الإيفنتات (أسبوعي / شهري)'); box.appendChild(h);
    function field(id, lab, type) { var l = document.createElement('label'); l.textContent = lab; l.htmlFor = id; var i = document.createElement(type === 'area' ? 'textarea' : type === 'sel' ? 'select' : 'input'); i.id = id; if (type && type !== 'area' && type !== 'sel') i.type = type; i.style.width = '100%'; box.appendChild(l); box.appendChild(i); return i; }
    var tAr = field('evTAr', T('Title (Arabic)', 'العنوان بالعربي')), tEn = field('evTEn', T('Title (English)', 'العنوان بالإنجليزي'));
    var bAr = field('evBAr', T('What happens (Arabic)', 'هيحصل إيه (عربي)'), 'area'), bEn = field('evBEn', T('What happens (English)', 'هيحصل إيه (إنجليزي)'), 'area');
    var gm = field('evGame', T('Game', 'اللعبة'), 'sel'); GAMES.forEach(function (g) { var o = document.createElement('option'); o.value = g[0]; o.textContent = en() ? g[1] : g[2]; gm.appendChild(o); });
    var st = field('evStart', T('Starts', 'بيبدأ'), 'datetime-local'), hrs = field('evHours', T('How many hours', 'كام ساعة'), 'number'); hrs.value = 48; hrs.min = 1; hrs.max = 720;
    var rp = field('evRepeat', T('Repeat', 'بيتكرر'), 'sel'); [['none', 'Once', 'مرة واحدة'], ['weekly', 'Every week', 'كل أسبوع'], ['monthly', 'Every month', 'كل شهر']].forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = en() ? x[1] : x[2]; rp.appendChild(o); });
    var go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.style.marginTop = '10px'; go.textContent = T('Add event', 'ضيف الإيفنت'); box.appendChild(go);
    var msg = document.createElement('div'); msg.style.marginTop = '8px'; box.appendChild(msg);
    var list = document.createElement('div'); list.style.marginTop = '12px'; box.appendChild(list);
    function refresh() {
      sb.from('site_events').select('*').order('starts_at', { ascending: false }).limit(30).then(function (r) {
        list.innerHTML = ''; (r.data || []).forEach(function (ev) {
          var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#334155)' + (ev.hidden ? ';opacity:.45' : '');
          var t = document.createElement('span'); t.style.flex = '1'; t.textContent = (en() ? ev.title_en : ev.title_ar) + ' · ' + fmt(ev.starts_at) + ' · ' + ev.repeat; row.appendChild(t);
          var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'btn ghost'; hb.textContent = ev.hidden ? T('Show', 'اظهر') : T('Hide', 'خبّي');
          hb.onclick = function () { sb.from('site_events').update({ hidden: !ev.hidden }).eq('id', ev.id).then(function () { refresh(); load(); }); };
          row.appendChild(hb); list.appendChild(row);
        });
      });
    }
    go.onclick = function () {
      if (tAr.value.trim().length < 2 || tEn.value.trim().length < 2 || !st.value) { msg.textContent = T('Write both titles and the start time.', 'اكتب العنوانين ووقت البداية.'); return; }
      var s = new Date(st.value), e = new Date(s.getTime() + Math.max(1, +hrs.value || 1) * 36e5);
      sb.from('site_events').insert({ title_ar: tAr.value.trim(), title_en: tEn.value.trim(), body_ar: bAr.value.trim(), body_en: bEn.value.trim(), game: gm.value, starts_at: s.toISOString(), ends_at: e.toISOString(), repeat: rp.value }).then(function (r) {
        msg.textContent = r.error ? T('Could not add: ', 'ما اتضافش: ') + r.error.message : T('Added ✓ — players see it now.', 'اتضاف ✓ — اللاعيبة شايفينه دلوقتي.');
        if (!r.error) { tAr.value = tEn.value = bAr.value = bEn.value = ''; refresh(); load(); }
      });
    };
    wrap.appendChild(box); refresh();
  }
  function checkAdmin() { sb.auth.getSession().then(function (s) { if (s.data && s.data.session) sb.rpc('is_admin').then(function (r) { if (r.data) adminForm(); }); }); }
  // ---------- NEWS: the admin's global channel (only the admin writes, everyone reads) ----------
  function news() {
    sb.from('site_news').select('*').eq('hidden', false).order('pinned', { ascending: false }).order('created_at', { ascending: false }).limit(6).then(function (r) {
      var old = document.getElementById('nwBox'); if (old) old.remove(); if (r.error || !r.data.length) return;
      var box = document.createElement('div'); box.id = 'nwBox';
      box.style.cssText = 'margin:10px auto;max-width:1100px;border-radius:18px;padding:12px 16px;background:var(--card,#fff);border:2px solid var(--line,#e2e8f0);color:inherit';
      var h = document.createElement('b'); h.style.cssText = 'display:block;margin-bottom:6px;font-size:16px'; h.textContent = T('📣 News from the admin', '📣 أخبار من الأدمن'); box.appendChild(h);
      r.data.forEach(function (n) {
        var row = document.createElement('div'); row.style.cssText = 'padding:6px 0;border-top:1px solid var(--line,#e2e8f0);display:flex;gap:8px;align-items:baseline';
        var t = document.createElement('span'); t.style.flex = '1'; t.dir = 'auto';
        var txt = en() ? (n.body_en || n.body_ar) : (n.body_ar || n.body_en); t.textContent = (n.pinned ? '📌 ' : '') + txt;
        if ((en() && !n.body_en) || (!en() && !n.body_ar)) t.setAttribute('data-tr', '1');   // the other language is missing: translate it
        var d = document.createElement('small'); d.style.opacity = '.6'; d.textContent = fmt(n.created_at);
        row.appendChild(t); row.appendChild(d); box.appendChild(row);
      });
      var after = document.getElementById('evBanner') || document.getElementById('home'); if (after) after.parentNode.insertBefore(box, document.getElementById('home'));
    });
  }
  function newsAdmin() {
    var wrap = document.querySelector('#admin .admin-wrap'); if (!wrap || document.getElementById('nwAdmin')) return;
    var box = document.createElement('div'); box.id = 'nwAdmin'; box.style.cssText = 'margin-top:22px;border-top:2px solid var(--line,#334155);padding-top:16px';
    var h = document.createElement('h3'); h.textContent = T('News (global channel)', 'الأخبار (القناة العامة)'); box.appendChild(h);
    var ar = document.createElement('textarea'); ar.placeholder = T('News in Arabic', 'الخبر بالعربي'); ar.style.width = '100%'; ar.maxLength = 500;
    var e2 = document.createElement('textarea'); e2.placeholder = T('News in English (optional — it gets translated)', 'الخبر بالإنجليزي (اختياري — بيتترجم لوحده)'); e2.style.width = '100%'; e2.maxLength = 500;
    var pin = document.createElement('label'); var pc = document.createElement('input'); pc.type = 'checkbox'; pin.appendChild(pc); pin.appendChild(document.createTextNode(' ' + T('Pin at the top', 'ثبّته فوق')));
    var go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = T('Post the news', 'انشر الخبر'); go.style.marginTop = '8px';
    var msg = document.createElement('div'); msg.style.marginTop = '6px';
    var list = document.createElement('div');
    [ar, e2, pin, go, msg, list].forEach(function (x) { box.appendChild(x); });
    function refresh() { sb.from('site_news').select('*').order('created_at', { ascending: false }).limit(20).then(function (r) { list.innerHTML = ''; (r.data || []).forEach(function (n) {
      var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line,#334155)' + (n.hidden ? ';opacity:.45' : '');
      var t = document.createElement('span'); t.style.flex = '1'; t.textContent = (n.pinned ? '📌 ' : '') + (n.body_ar || n.body_en); row.appendChild(t);
      var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'btn ghost'; hb.textContent = n.hidden ? T('Show', 'اظهر') : T('Hide', 'خبّي'); hb.onclick = function () { sb.from('site_news').update({ hidden: !n.hidden }).eq('id', n.id).then(function () { refresh(); news(); }); }; row.appendChild(hb);
      list.appendChild(row); }); }); }
    go.onclick = function () { if ((ar.value + e2.value).trim().length < 2) { msg.textContent = T('Write the news first.', 'اكتب الخبر الأول.'); return; }
      sb.from('site_news').insert({ body_ar: ar.value.trim(), body_en: e2.value.trim(), pinned: pc.checked }).then(function (r) { msg.textContent = r.error ? T('Could not post: ', 'ما اتنشرش: ') + r.error.message : T('Posted ✓ — everyone sees it now.', 'اتنشر ✓ — الكل شايفه دلوقتي.'); if (!r.error) { ar.value = e2.value = ''; pc.checked = false; refresh(); news(); } }); };
    wrap.appendChild(box); refresh();
  }
  // V67 events zone: which games have an event right now (the hub moves them to 🎉 Event games). Rotates by itself every week.
  window.DSEvGames = function (now) {
    now = now || Date.now(); var k = {}, a = autoEvent(now)[0]; if (a && a.game) k[a.game] = 1;
    (Array.isArray(window.DS_EVENTS) ? window.DS_EVENTS : []).forEach(function (ev) { if (!ev || !ev.starts_at) return; var w = windowOf(ev, now); if (ev.game && w.s <= now && now < w.e) k[ev.game] = 1; });
    return Object.keys(k);
  };
  window.DSAutoEvent = autoEvent;
  if (NOSB || !document.getElementById('home')) {   // not the main page (the games hub): only the calendar, no banner / admin forms
    if (!NOSB) sb.from('site_events').select('*').eq('hidden', false).order('starts_at').limit(50).then(function (r) { if (!r.error) { window.DS_EVENTS = r.data; document.dispatchEvent(new Event('ds-events')); } });
    document.dispatchEvent(new Event('ds-events'));
    return;
  }
  var _adm = adminForm; adminForm = function () { _adm(); newsAdmin(); };
  news(); setInterval(news, 300000);
  load(); checkAdmin(); setInterval(load, 300000);
  sb.auth.onAuthStateChange(function (e) { if (e === 'SIGNED_IN') checkAdmin(); });
})();
