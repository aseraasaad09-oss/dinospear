// DINOSPEAR home V01 — sign-in gate + content + install app
(function () {
  'use strict';
  // V08: any link ending in ?update (e.g. from the Framer site) clears the old copy first
  if (/[?&]update\b/.test(location.search)) { location.replace('update.html'); return; }
  var S = {
    n_home: ['Home', 'الرئيسية'], n_social: ['Reels · Live', 'ريلز · لايف'], soc_reels: ['Reels & my profile', 'الريلز وبروفايلي'], soc_live: ['Live', 'لايف'], soc_people: ['People', 'الناس'], n_art: ['Article', 'المقال'], n_pchat: ['Public chat', 'الشات العام'], n_wa: ['SpearWay', 'سهم'], n_admin: ['Admin', 'لوحة الأدمن'], close: ['Close', 'اقفل'],
    pc_rules: ['Be respectful. Bad words are hidden automatically (★★★) in every language; 100+ bad messages in a day = automatic 1-day ban.', 'خليك محترم. الشتايم بتتشفّر لوحدها (★★★) بكل اللغات، واللي يبعت أكتر من 100 رسالة فيها شتايم في يوم بيتبند يوم كامل أوتوماتيك.'],
    pc_ph: ['Write to everyone…', 'اكتب للكل…'], pc_send: ['Send', 'ابعت'], pc_banned: ['You are banned until', 'انت متبند لحد'],
    ad_h: ['Admin panel', 'لوحة الأدمن'], ad_user: ['Player name', 'اسم اللاعب'], ad_arg: ['Value (hours / amount / word / message)', 'القيمة (ساعات / عدد / كلمة / رسالة)'],
    st_h: ['Settings', 'الإعدادات'], st_theme: ['Mode', 'الوضع'], st_day: ['Day', 'صباحي'], st_night: ['Night', 'ليلي'], st_auto: ['Auto', 'تلقائي'], st_lang: ['Language', 'اللغة'], st_motion: ['Animations', 'الحركة'], st_on: ['On', 'شغّال'], st_off: ['Off', 'مقفول'], st_acc: ['Account', 'الحساب'], n_video: ['Video', 'الفيديو'], t_k: ['Inside the app', 'جوه البرنامج'], t_h: ['TOWN DINOSPEAR 3D', 'المدينة ثلاثية الأبعاد'], t_p: ['Walk with your avatar, enter the houses, work and play — right here.', 'اتمشّى بالأفاتار بتاعك، وادخل البيوت، واشتغل والعب — هنا على طول.'], t_full: ['Full screen', 'الشاشة كلها'], v_k: ['Watch', 'اتفرج'], v_h: ['A tour of DINOSPEAR in 5 minutes', 'جولة في دينوسبير في 5 دقايق'], n_town: ['3D Town', 'المدينة 3D'], n_app: ['Chat & Chess', 'الشات والشطرنج'], n_demo: ['App games', 'ألعاب البرنامج'], st_ver: ['App version', 'إصدار البرنامج'], st_rot: ['Turn-screen button', 'زرار قلب الشاشة'], n_ideas: ['Your ideas', 'أفكاركم'], n_road: ['Roadmap', 'التطوير'], n_game: ['The game', 'اللعبة'], n_helper: ['Helper', 'المساعد'], n_comm: ['Community', 'المجتمع'],
    signin: ['Sign in', 'تسجيل الدخول'], signup: ['New account', 'حساب جديد'], signout: ['Sign out', 'تسجيل الخروج'],
    uname: ['Username', 'اسم المستخدم'], pass: ['Password', 'الباسورد'], pass2: ['Repeat the password', 'اكتب الباسورد تاني'],
    g_sub: ['Sign in to see the site, the 3D town, the chat, chess and the demos.', 'سجّل دخول عشان تشوف الموقع والمدينة 3D والشات والشطرنج والديمو.'],
    g_note: ['Same account as the 3D town. Never share your password.', 'نفس حساب المدينة 3D. ما تقولش الباسورد بتاعك لحد.'],
    h_pill: ['In development', 'قيد التطوير'], h_lead: ['An online world of blocks: eat power fruits, learn fighting styles, drive cars, rob the bank and explore the sea with your friends.', 'عالم أونلاين من المكعبات: كُل فواكه القوة، واتعلّم أساليب القتال، وسوق العربيات، واسرق البنك، واكتشف البحر مع صحابك.'],
    h_by: ['Made by Aser Amro Ahmed', 'صناعة أسر عمرو أحمد'], c_town: ['Enter the 3D town', 'ادخل المدينة 3D'], c_demo: ['Try the demos', 'جرّب الديمو'], install: ['Install the app', 'نزّل التطبيق'],
    a_k: ['Your account', 'حسابك'], a_h: ['Streak, chat and chess', 'الستريك والشات والشطرنج'], a_p: ['Your streak, the SpearWay chat with your 7-digit ID, chess and the guide — all in one place.', 'الستريك بتاعك، والشات اسمه سهم 🏹 بالـ ID بتاعك (7 أرقام)، والشطرنج، والشرح — في مكان واحد.'],
    i_k: ['Vote', 'صوّت'], i_h: ['Your ideas and game names', 'أفكاركم وأسامي اللعبة'],
    r_k: ['The road to release', 'الطريق لنزول اللعبة'], r_h: ['The game is coming', 'اللعبة جاية'], r_p: ['of development done', 'اكتمل من التطوير'],
    f_k: ['The game', 'اللعبة'], f_h: ['A whole world waiting for you', 'عالم كامل مستنّيك'],
    w_h: ['Something is watching you', 'في حاجة بتراقبك'], w_p: ['Something is looking for you…', 'في حاجة بتدوّر عليك…'],
    hp_k: ['Questions?', 'عندك سؤال؟'], hp_h: ['ASER Helper', 'المساعد'],
    cm_k: ['Community', 'المجتمع'], cm_h: ['Be part of the story', 'خليك جزء من الحكاية'], cm_d: ['Discord', 'الديسكورد'], cm_dp: ['Game news, your friends, support, and the first chance to play.', 'أخبار اللعبة، وصحابك، والدعم، وأول فرصة للعب.'], cm_db: ['Join the Discord', 'ادخل الديسكورد'],
    cm_y: ['YouTube', 'اليوتيوب'], cm_yp: ['Game videos and behind the scenes.', 'فيديوهات اللعبة وكواليس التطوير.'], cm_yb: ['Subscribe', 'اشترك في القناة'],
    c_portal: ['Enter the Portal (every game + servers)', 'ادخل البوابة (كل الألعاب + السيرفرات)'],
    foot: ['DINOSPEAR · ASER WORLD · Made by Aser Amro Ahmed · Support on Discord only', 'DINOSPEAR · ASER WORLD · صناعة أسر عمرو أحمد · الدعم على الديسكورد بس'],
  };
  var ROAD = [['Power fruits and fighting styles', 'فواكه القوة وأساليب القتال', 1], ['Cars, races and the bank heist', 'العربيات والسباقات وسرقة البنك', 1], ['The sea, caves and the workshop', 'البحر والكهوف والورشة', 1], ['English and Arabic', 'الإنجليزي والعربي', 1], ['The game website', 'موقع اللعبة', 1], ['The game name — players decide', 'اسم اللعبة — اللاعيبة بيقرروا', 2], ['Online server for everyone', 'سيرفر أونلاين للكل', 0], ['Mobile version', 'نسخة الموبايل', 0], ['Release day!', 'يوم نزول اللعبة!', 0]];
  var FEATS = [['fruit', 'Power fruits', 'فواكه القوة', 'Every fruit unlocks a different power.', 'كل فاكهة بتفتح قوة مختلفة.'], ['world', 'Fighting styles', 'أساليب القتال', 'Learn and mix your style with your power.', 'اتعلّم وامزج أسلوبك مع قوتك.'], ['cars', 'Cars', 'العربيات', 'Drive around the city with your friends.', 'لفّ المدينة بعربيتك مع صحابك.'], ['races', 'Races', 'السباقات', 'Race your friends on 4 tracks.', 'اتسابق مع صحابك على 4 حلبات.'], ['heist', 'Bank heist', 'سرقة البنك', 'Plan the heist with your team.', 'خطّط للسرقة مع فريقك.'], ['sea', 'The sea', 'البحر', 'Adventures beyond the city shore.', 'مغامرات أبعد من شط المدينة.'], ['caves', 'The caves', 'الكهوف', 'Find what hides in the dark.', 'اكتشف اللي مستخبي في الضلمة.'], ['workshop', 'The workshop', 'الورشة', 'Craft new things for your world.', 'اصنع حاجات جديدة لعالمك.']];

  var lang = DSA.lang(), $ = function (id) { return document.getElementById(id); };
  var t = function (k) { var s = S[k]; return s ? s[lang === 'en' ? 0 : 1] : k; };
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-i]').forEach(function (el) { el.textContent = t(el.dataset.i); });
    document.querySelectorAll('[data-ph]').forEach(function (el) { el.placeholder = t(el.dataset.ph); });
    document.querySelectorAll('.lang button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === lang); });
    $('urule').textContent = DSA.urule(); $('prule').textContent = DSA.prule();
    $('aBtn').textContent = mode === 'up' ? t('signup') : t('signin');
    var L = lang === 'en' ? 0 : 1;
    $('road').innerHTML = '';
    ROAD.forEach(function (r, i) {
      var d = document.createElement('div'); d.className = 'step';
      var b = document.createElement('b'); b.textContent = String(i + 1).padStart(2, '0');
      var s = document.createElement('span'); s.textContent = r[L];
      var e = document.createElement('em'); e.className = r[2] === 1 ? '' : r[2] === 2 ? 'vote' : 'soon';
      e.textContent = r[2] === 1 ? (L ? 'تمّ الإنجاز' : 'Done') : r[2] === 2 ? (L ? 'دورك تختار' : 'Your vote') : (L ? 'قريبًا' : 'Soon');
      d.appendChild(b); d.appendChild(s); d.appendChild(e); $('road').appendChild(d);
    });
    $('feats').innerHTML = '';
    FEATS.forEach(function (f) {
      var d = document.createElement('div'); d.className = 'feat';
      var im = document.createElement('img'); im.src = 'assets/img/' + f[0] + '.jpg'; im.alt = ''; im.loading = 'lazy';
      var c = document.createElement('div'); var h = document.createElement('h3'); h.textContent = f[1 + L]; var p = document.createElement('p'); p.textContent = f[3 + L];
      c.appendChild(h); c.appendChild(p); d.appendChild(im); d.appendChild(c); $('feats').appendChild(d);
    });
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.onclick = function () { lang = b.dataset.l; try { localStorage.setItem('aser_lang', lang); } catch (e) {} applyLang(); };
  });

  // ---------- Supabase ----------
  var URL = 'https://djpgranztcqxyfehynux.supabase.co', DOMAIN = 'players.aserworld.com';
  var sb = (window.supabase && window.ASER_KEY) ? window.supabase.createClient(URL, window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
  var mode = 'in', busy = false;
  window.DS_SB = sb;   // V58: shared with ds_account.js (my account / forgot password)
  // V2.22.0: sign up asks your age + birthday (day / month / year); the birthday gets the account back if you forget the password
  function dobFill() {
    var d = document.getElementById('dobD'); if (!d || d.options.length) return;
    var en = DSA.t('en', 'ar') === 'en', M = en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var o = function (sel, v, txt) { var x = document.createElement('option'); x.value = v; x.textContent = txt; sel.appendChild(x); };
    o(d, '', DSA.t('Day', 'يوم')); for (var i = 1; i <= 31; i++) o(d, i, i);
    var m = document.getElementById('dobM'); o(m, '', DSA.t('Month', 'شهر')); M.forEach(function (n, i) { o(m, i + 1, (i + 1) + ' · ' + n); });
    var y = document.getElementById('dobY'), now = new Date().getFullYear(); o(y, '', DSA.t('Year', 'سنة')); for (var k = now - 4; k >= 1920; k--) o(y, k, k);
    if (en) { document.getElementById('ageL').textContent = 'Your age'; document.getElementById('dobL').textContent = 'Your birthday (day / month / year) — gets your account back if you forget the password'; }
  }
  function dobRead() {   // → { dob:'YYYY-MM-DD', age } or an error text
    var d = +$('dobD').value, m = +$('dobM').value, y = +$('dobY').value, age = +$('age').value;
    if (!d || !m || !y) return DSA.t('Pick your birthday: day, month and year.', 'اختار تاريخ ميلادك: اليوم والشهر والسنة.');
    var dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) return DSA.t('That day is not in that month.', 'اليوم ده مش موجود في الشهر ده.');
    var now = new Date(), real = now.getFullYear() - y - ((now.getMonth() < m - 1 || (now.getMonth() === m - 1 && now.getDate() < d)) ? 1 : 0);
    if (!age) return DSA.t('Write your age.', 'اكتب سنك.');
    if (Math.abs(real - age) > 0) return DSA.t('Your age and birthday don\'t match (by the birthday you are ' + real + ').', 'سنك مش ماشي مع تاريخ ميلادك (على حسب التاريخ إنت عندك ' + real + ').');
    return { dob: y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2), age: age };
  }
  function setMode(m) {
    mode = m; $('tIn').setAttribute('aria-selected', m === 'in'); $('tUp').setAttribute('aria-selected', m === 'up');
    $('p2box').hidden = m !== 'up'; var db = document.getElementById('dobbox'); if (db) { db.hidden = m !== 'up'; dobFill(); } $('pass').autocomplete = m === 'up' ? 'new-password' : 'current-password';
    $('aBtn').textContent = m === 'up' ? t('signup') : t('signin'); status('');
    $('uname').placeholder = m === 'up' ? '' : DSA.t('Name, email or phone', 'الاسم أو الإيميل أو رقم التليفون'); var fg = document.getElementById('forgotBtn'); if (fg) fg.hidden = m === 'up';
  }
  $('tIn').onclick = function () { setMode('in'); }; $('tUp').onclick = function () { setMode('up'); };
  if (location.hash === '#signup') setTimeout(function () { setMode('up'); }, 0);
  (function () { var f = document.getElementById('aForm'); if (!f) return; var a = document.createElement('a'); a.href = 'app/signup.html'; a.id = 'newSignup'; a.textContent = DSA.t('🆕 New account, step by step', '🆕 حساب جديد خطوة بخطوة'); a.style.cssText = 'display:block;text-align:center;margin-top:10px;font-weight:800;color:#7dd3fc'; f.appendChild(a); })();   // V2.27.0
  function status(msg, cls) { var s = $('ast'); s.textContent = msg || ''; s.className = 'status' + (cls ? ' ' + cls : ''); }
  function errText(e) {
    var m = (e && (e.message || e.code)) || '';
    if (/USERNAME_TAKEN|already registered|already been registered|User already/i.test(m)) return DSA.t('This name is taken — pick another one.', 'الاسم ده متاخد — اختار اسم تاني.');
    if (/Invalid login credentials/i.test(m)) return DSA.t('Wrong name or password. (Spaces don\'t matter.)', 'الاسم أو الباسورد غلط. (المسافات مش بتفرق.)');
    if (/rate|too many/i.test(m)) return DSA.t('Too many tries — wait a minute and try again.', 'محاولات كتير — استنى دقيقة وجرّب تاني.');
    if (/Failed to fetch|NetworkError|network/i.test(m)) return DSA.t('No internet connection to the server — try again.', 'مفيش اتصال بالسيرفر — جرّب تاني.');
    return DSA.t('Something went wrong: ', 'حصلت مشكلة: ') + m;
  }
  $('aForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!sb) return status(DSA.t('Can\'t reach the server right now.', 'مش قادرين نوصل للسيرفر دلوقتي.'), 'err');
    var n = DSA.u($('uname').value), p = DSA.p($('pass').value), other = mode === 'in' && window.DSACC && (DSACC.isEmail($('uname').value) || DSACC.phone($('uname').value));
    if (!DSA.ok(n) && !other) return status(DSA.urule(), 'err');
    if (p.length < 8) return status(DSA.prule(), 'err');
    if (mode === 'up' && p !== DSA.p($('pass2').value)) return status(DSA.t('The two passwords are not the same.', 'الباسوردين مش زي بعض.'), 'err');
    var DOB = mode === 'up' && document.getElementById('dobD') ? dobRead() : null; if (typeof DOB === 'string') return status(DOB, 'err');
    if (busy) return; busy = true; $('aBtn').disabled = true; status(DSA.t('Loading…', 'بنحمّل…'));
    var email = DSA.mail(n, DOMAIN);
    var job = mode === 'up'
      ? sb.rpc('username_available', { p_username: n }).then(function (r) { if (r.error) throw r.error; if (!r.data) throw { message: 'USERNAME_TAKEN' }; var md = { username: n }; if (DOB) { md.dob = DOB.dob; md.age = DOB.age; } return sb.auth.signUp({ email: email, password: p, options: { data: md } }); })
      : window.DSACC ? DSACC.signIn(sb, $('uname').value, p, DOMAIN) : sb.auth.signInWithPassword({ email: email, password: p });   // V58: name, email or phone
    job.then(function (r) { if (r.error) throw r.error; $('pass').value = ''; $('pass2').value = ''; status(''); })
      .catch(function (e) { status(errText(e), 'err'); })
      .then(function () { busy = false; $('aBtn').disabled = false; });
  });
  function show(user) {
    var on = !!user;
    if (on && window.__dsGate) { var g = window.__dsGate; window.__dsGate = null; location.replace(g); return; }   // V2.17.1: signed in → your device version
    $('gate').hidden = on; $('site').hidden = !on; $('nav').hidden = !on; $('outBtn').hidden = !on; var ab = document.getElementById('accBtn'); if (ab) ab.hidden = !on; var nt = document.getElementById('navTog'); if (nt) nt.hidden = !on;
    var nm = on ? ((user.user_metadata && user.user_metadata.username) || '') : '';
    $('who').textContent = nm;
    if (on) { checkAdmin(); if (location.hash === '#pchat') pcStart(); var sw = document.getElementById('stWho'); if (sw) sw.textContent = nm; } else { $('navAdmin').hidden = true; pcStop(); }
  }
  $('outBtn').onclick = function () { DSA.confirmOut().then(function (ok) { if (ok && sb) sb.auth.signOut().then(function () { show(null); scrollTo(0, 0); }); }); };
  // V58: forgot password + my account + the 'new password' screen after the email link
  if (window.DSACC) {
    var fgb = document.createElement('button'); fgb.type = 'button'; fgb.id = 'forgotBtn'; fgb.className = 'dsa-forgot'; fgb.textContent = DSA.t('Forgot your password?', 'نسيت الباسورد؟'); fgb.onclick = function () { DSACC.forgot(sb); }; $('aForm').appendChild(fgb);
    var ab0 = document.getElementById('accBtn'); if (ab0) ab0.onclick = function () { DSACC.open(sb); };
    $('who').style.cursor = 'pointer'; $('who').title = DSA.t('My account', 'حسابي'); $('who').onclick = function () { DSACC.open(sb); };
    DSACC.watch(sb);
    setMode(mode);
    if (location.hash === '#forgot') setTimeout(function () { DSACC.forgot(sb); }, 300);   // V2.17.1: links from the phone / iPad versions
  }
  if (sb) {
    // Stage 20: sign in with an account you already have (Google / Discord / GitHub…), no phone number.
    // A button shows only when that provider is switched on in Supabase (Authentication → Providers).
    (function oauth() {
      var NM = { google: ['Google', '#fff', '#1f2937', 'G'], discord: ['Discord', '#5865f2', '#fff', '🎮'], github: ['GitHub', '#111827', '#fff', '🐙'], apple: ['Apple', '#000', '#fff', ''], facebook: ['Facebook', '#1877f2', '#fff', 'f'], twitch: ['Twitch', '#9146ff', '#fff', '📺'] };
      fetch(URL + '/auth/v1/settings', { headers: { apikey: window.ASER_KEY } }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
        var on = Object.keys(NM).filter(function (k) { return j && j.external && j.external[k]; }); if (!on.length) return;
        var box = document.createElement('div'); box.id = 'oauthBox'; box.style.cssText = 'display:grid;gap:8px;margin-top:12px';
        var or = document.createElement('div'); or.textContent = DSA.t('— or, no phone needed —', '— أو، من غير رقم تليفون —'); or.style.cssText = 'text-align:center;opacity:.7;font-size:13px'; box.appendChild(or);
        on.forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = (NM[k][3] ? NM[k][3] + '  ' : '') + DSA.t('Continue with ', 'كمّل بحساب ') + NM[k][0]; b.style.cssText = 'border:1px solid rgba(0,0,0,.15);border-radius:14px;padding:12px;font:800 15px system-ui,Tahoma,sans-serif;cursor:pointer;background:' + NM[k][1] + ';color:' + NM[k][2];
          b.onclick = function () { status(DSA.t('Opening ', 'بنفتح ') + NM[k][0] + '…'); sb.auth.signInWithOAuth({ provider: k, options: { redirectTo: location.origin + location.pathname } }).then(function (r) { if (r.error) status(errText(r.error), 'err'); }); };
          box.appendChild(b); });
        $('aForm').parentNode.insertBefore(box, $('aForm').nextSibling);
      }).catch(function () {});
    })();
    // came in with Google/Discord and has no DINOSPEAR name yet → pick one (same rules as sign-up)
    function needName(user) {
      if (!user || (user.user_metadata && user.user_metadata.username) || document.getElementById('nameAsk')) return;
      if (!user.app_metadata || !user.app_metadata.provider || user.app_metadata.provider === 'email') return;
      var bg = document.createElement('div'); bg.id = 'nameAsk'; bg.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:rgba(2,6,23,.75);display:grid;place-items:center;padding:16px';
      bg.innerHTML = '<form style="width:min(400px,100%);background:#0f172a;color:#fff;border-radius:22px;padding:20px;display:grid;gap:10px;font-family:system-ui,Tahoma,sans-serif"><b style="font-size:19px"></b><small style="opacity:.8;line-height:1.6"></small><input maxlength="16" style="border-radius:12px;border:1px solid #334155;background:#020617;color:#fff;padding:12px;font:700 17px system-ui"><button style="border:0;border-radius:12px;padding:12px;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;font:900 16px system-ui;cursor:pointer"></button><div role="status" style="min-height:18px;color:#fca5a5;font-weight:700"></div></form>';
      var f = bg.firstChild, inp = f.querySelector('input'), st = f.querySelector('[role=status]');
      f.querySelector('b').textContent = '👋 ' + DSA.t('Pick your DINOSPEAR name', 'اختار اسمك في DINOSPEAR');
      f.querySelector('small').textContent = DSA.urule();
      inp.value = DSA.u(((user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name || user.user_metadata.user_name)) || '').slice(0, 16));
      f.querySelector('button').textContent = DSA.t('Save', 'احفظ');
      f.onsubmit = function (ev) { ev.preventDefault(); var n = DSA.u(inp.value); if (!DSA.ok(n)) { st.textContent = DSA.urule(); return; } st.style.color = '#fff'; st.textContent = '…';
        sb.rpc('username_available', { p_username: n }).then(function (r) { if (r.error) throw r.error; if (!r.data) throw { message: 'USERNAME_TAKEN' }; return sb.auth.updateUser({ data: { username: n } }); })
          .then(function (r) { if (r && r.error) throw r.error; bg.remove(); $('who').textContent = n; })
          .catch(function (e) { st.style.color = '#fca5a5'; st.textContent = errText(e); }); };
      document.body.appendChild(bg); setTimeout(function () { inp.focus(); }, 100);
    }
    sb.auth.onAuthStateChange(function (_e, s) { if (s && s.user) needName(s.user); });
    sb.auth.getSession().then(function (r) { show(r.data && r.data.session ? r.data.session.user : null); });
    sb.auth.onAuthStateChange(function (_e, s) { show(s ? s.user : null); });
  } else show(null);

  // ---------- views (one screen at a time) ----------
  var VIEWS = ['home', 'town3d', 'app', 'wa', 'pchat', 'demo', 'ideas', 'helper', 'admin', 'social', 'chess', 'studio'];
  function setHH() { document.documentElement.style.setProperty('--hh', document.querySelector('header').offsetHeight + 'px'); }
  addEventListener('resize', setHH);
  function route() {
    var h = (location.hash || '#home').slice(1), v = VIEWS.indexOf(h) >= 0 ? h : 'home', anchor = v === 'home' && h !== 'home' ? h : null;
    VIEWS.forEach(function (x) { document.body.classList.toggle('v-' + x, x === v); });
    var scrollV = ['app', 'wa', 'ideas', 'helper', 'pchat', 'admin'].indexOf(v) >= 0;   // V04: these scroll with the whole page (no box inside a box)
    document.body.classList.toggle('v-full', v !== 'home' && !scrollV);
    document.body.classList.toggle('v-scroll', scrollV);
    document.querySelectorAll('nav.main a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + (anchor || v)); });
    navOpen(false); navLabel();   // V72: the zones stay folded behind the arrow tab
    var sec = document.getElementById(v);
    if (sec) sec.querySelectorAll('iframe[data-src]').forEach(function (f) { if (!f.getAttribute('src')) f.setAttribute('src', f.getAttribute('data-src')); });
    // V56: the 3D town / city stop when you leave them (unless "keep the city running" is on in settings), so they never sit behind your game
    var keep = false; try { keep = localStorage.getItem('ds_keep_city') === '1'; } catch (e) {}
    if (!keep) document.querySelectorAll('section iframe[data-src]').forEach(function (f) { var s2 = f.closest('section'); if (s2 && s2.id !== v && /^(town\/|app\/city\.html$)/.test(f.getAttribute('data-src')) && f.getAttribute('src')) { f.removeAttribute('src'); f.style.removeProperty('height'); f.dataset.fitN = 0; } });
    setHH();
    if (anchor && document.getElementById(anchor)) setTimeout(function () { document.getElementById(anchor).scrollIntoView(); }, 30); else scrollTo(0, 0);
  }
  // V72: one arrow tab under the top bar; tap it (arrow turns up) to see every zone, tap a zone or outside to fold it again
  function navOpen(o) { document.body.classList.toggle('nav-open', !!o); var t = document.getElementById('navTog'); if (t) t.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  function navLabel() { var c = document.getElementById('navCur'), a = document.querySelector('nav.main a.on'); if (c) c.textContent = a ? a.textContent.trim() : DSA.t('Zones', 'المناطق'); }
  (function () {
    var t = document.getElementById('navTog'); if (!t) return;
    // 9/12: the arrow tab can be dragged left/right and stays where you put it (double tap = back to the middle)
    var nx = 0; try { nx = +localStorage.getItem('ds_navtab_x') || 0; } catch (e) {}
    var place = function () { t.style.transform = nx ? 'translateX(' + nx + 'px)' : ''; }; place();
    var dg = null, moved = false;
    t.addEventListener('pointerdown', function (e) { dg = { x: e.clientX, x0: nx }; moved = false; });
    addEventListener('pointermove', function (e) { if (!dg) return; var d = e.clientX - dg.x; if (Math.abs(d) > 10) moved = true; if (moved) { var lim = innerWidth / 2 - 50; nx = Math.max(-lim, Math.min(lim, dg.x0 + d)); place(); } });
    addEventListener('pointerup', function () { if (dg && moved) { try { localStorage.setItem('ds_navtab_x', String(Math.round(nx))); } catch (e) {} } dg = null; });
    t.addEventListener('dblclick', function () { nx = 0; place(); try { localStorage.removeItem('ds_navtab_x'); } catch (e) {} });
    t.addEventListener('click', function (e) { e.stopPropagation(); if (moved) { moved = false; return; } navLabel(); navOpen(!document.body.classList.contains('nav-open')); });
    document.addEventListener('click', function (e) { if (!document.body.classList.contains('nav-open')) return; if (e.target.closest('#nav a') || !e.target.closest('#navDrop')) navOpen(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') navOpen(false); });
    addEventListener('blur', function () { navOpen(false); });   // a tap inside a game / iframe folds it too
    document.querySelectorAll('.lang button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(navLabel, 60); }); });
  })();
  addEventListener('hashchange', route);
  // 9/12: the social zone (main button in the top bar): reels + profile / live / people share one frame
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-soc]'); if (!b) return; var f = document.getElementById('socFrame'); if (!f) return; f.setAttribute('data-src', b.dataset.soc); f.setAttribute('src', b.dataset.soc); document.querySelectorAll('[data-soc]').forEach(function (x) { x.classList.toggle('ghost', x !== b); }); });
  // V04: inner pages grow to their full height, so you scroll the page only
  var FIT_CSS = 'html,body{height:auto!important;min-height:0!important;overflow:visible!important}';
  function fitFrames() {
    if (!document.body.classList.contains('v-scroll')) return;
    document.querySelectorAll('section iframe').forEach(function (f) {
      if (f.offsetParent === null) return;
      try {
        var d = f.contentDocument; if (!d || !d.body) return;
        if (!d.getElementById('ds-fit')) { var st = d.createElement('style'); st.id = 'ds-fit'; st.textContent = FIT_CSS; d.head.appendChild(st); }
        var h = Math.max(d.documentElement.scrollHeight, d.body.scrollHeight, 480);
        // V56: a page that is always "as tall as its frame" made the frame grow forever (the city/army filled the screen) → stop after 3 growths in a row, and never past 8 screens
        var n = +(f.dataset.fitN || 0); if (h > f.offsetHeight + 4) n++; else n = 0; f.dataset.fitN = n;
        if (n > 3) return; h = Math.min(h, innerHeight * 8);
        if (Math.abs(f.offsetHeight - h) > 4) f.style.setProperty('height', h + 'px', 'important');
      } catch (e) {}
    });
  }
  setInterval(fitFrames, 700);
  route();
  // V05: full screen + sideways for the 3D town and every game inside the app (phones ignore this from inside a frame)
  function fullLand(f) {
    var fs = f.requestFullscreen || f.webkitRequestFullscreen;
    if (!fs) return Promise.resolve(false);
    return Promise.resolve(fs.call(f)).then(function () {
      var touch = matchMedia('(pointer:coarse)').matches;
      if (touch && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape').then(function () { return true; }, function () { return false; });
      return true;
    }, function () { return false; });
  }
  // V06: turn the open game/town sideways inside the app when the phone itself will not turn
  var landF = null, landX = null;
  window.DS_frameLand = function (on) {
    if (!on) { if (landF) { landF.style.cssText = landF.dataset.css || ''; landF = null; } if (landX) { landX.remove(); landX = null; } return true; }
    var sec = document.querySelector('section[data-v]:not([data-v="home"])'), f = null;
    [].slice.call(document.querySelectorAll('section iframe')).forEach(function (x) { if (!f && x.offsetParent && x.getBoundingClientRect().height > 200) f = x; });
    if (!f) return false;
    var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
    landF = f; f.dataset.css = f.style.cssText;
    f.style.cssText = ('position:fixed;top:0;left:0;right:auto;bottom:auto;min-height:0;max-height:none;max-width:none;width:' + H + 'px;height:' + W + 'px;transform-origin:0 0;transform:translateX(' + W + 'px) rotate(90deg);z-index:9000;border:0;border-radius:0;background:#000').replace(/;/g, '!important;') + '!important';
    landX = document.createElement('button'); landX.type = 'button'; landX.textContent = '↩'; landX.setAttribute('aria-label', DSA.t('Back to upright', 'رجّعها عمودي'));
    landX.style.cssText = 'position:fixed;z-index:9001;left:8px;bottom:8px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(15,23,42,.8);color:#fff;font:900 20px system-ui';
    landX.onclick = function () { window.DS_frameLand(false); try { window.DS_softLand && window.DS_softLand(false); } catch (e) {} };
    return true;   // the green turn button brings it back upright
  };
  addEventListener('hashchange', function () { if (landF) window.DS_frameLand(false); });
  $('townFull').onclick = function () { var f = $('townFrame'); fullLand(f).then(function (ok) { if (!ok && !document.fullscreenElement) location.href = 'town/'; }); };
  addEventListener('message', function (e) {
    if (!e.data || e.data.ds !== 'rot') return;
    var f = [].slice.call(document.querySelectorAll('iframe')).filter(function (x) { return x.contentWindow === e.source; })[0];
    if (!f) return;
    fullLand(f).then(function (ok) { if (!ok && window.DS_softLand) { window.DS_softLand(true); ok = true; } try { e.source.postMessage({ ds: 'rotDone', ok: ok }, '*'); } catch (er) {} });
  });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) try { screen.orientation.unlock(); } catch (e) {} });
  // V09 (rotate.js side bar 🎯): "only the game" — the open game fills the whole window, the home bar and lists are hidden until 🎯 again
  var focF = null;
  function focusOff() { if (!focF) return; var f = focF; focF = null; f.style.cssText = f.dataset.fcss || ''; document.documentElement.style.overflow = ''; try { f.contentWindow.postMessage({ ds: 'focusOff' }, '*'); } catch (e) {} }
  addEventListener('message', function (e) {
    if (!e.data || e.data.ds !== 'focus') return;
    var f = [].slice.call(document.querySelectorAll('iframe')).filter(function (x) { return x.contentWindow === e.source; })[0];
    if (!f) return;
    if (e.data.on) {
      if (focF && focF !== f) focusOff();
      if (!focF) { focF = f; f.dataset.fcss = f.style.cssText; }
      if (landF === f) window.DS_frameLand(false);
      f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;min-height:0;margin:0;z-index:9500;border:0;border-radius:0;background:#000'.replace(/;/g, '!important;') + '!important';
      document.documentElement.style.overflow = 'hidden';
    } else { focusOff(); try { autoNo = f.contentWindow.location.pathname; } catch (er) {} }   // you turned it off yourself: stay off for this game
    try { e.source.postMessage({ ds: 'focusDone', ok: true }, '*'); } catch (er) {}
  });
  addEventListener('hashchange', focusOff);
  // V74 (9/12): a game takes the WHOLE screen by itself — no top bar, no countdown, no empty strip. Back in the games list everything returns.
  var autoNo = '', autoF = null, autoX = null;
  setInterval(function () {
    var on = true; try { on = localStorage.getItem('ds_autofull') !== '0'; } catch (e) {}
    var f = autoF && focF === autoF && autoF.isConnected ? autoF : null; if (!f) [].slice.call(document.querySelectorAll('section.full iframe')).forEach(function (x) { if (!f && x.offsetParent) f = x; });   // a fixed frame has no offsetParent: keep the one we filled
    var path = ''; try { path = f ? f.contentWindow.location.pathname : ''; } catch (e) {}
    var game = on && /[/]games[/]/.test(path) ? path : '';
    if (game && game !== autoNo && !focF && !landF) { focF = autoF = f; f.dataset.fcss = f.style.cssText; f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;min-height:0;margin:0;z-index:9500;border:0;border-radius:0;background:#000'.replace(/;/g, '!important;') + '!important'; document.documentElement.style.overflow = 'hidden';
      if (!autoX) { autoX = document.createElement('button'); autoX.type = 'button'; autoX.textContent = '✕'; autoX.title = DSA.t('Back to the games', 'رجوع للألعاب'); autoX.setAttribute('aria-label', autoX.title);
        autoX.style.cssText = 'position:fixed;z-index:9501;top:calc(4px + env(safe-area-inset-top));left:calc(4px + env(safe-area-inset-left));width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(15,23,42,.8);color:#fff;font:900 18px system-ui;opacity:.9;cursor:pointer';
        autoX.onclick = function () { var g = autoF; if (g) g.setAttribute('src', g.getAttribute('data-src') || g.getAttribute('src')); }; }
      document.body.appendChild(autoX); }
    else if (!game && autoF && focF === autoF) { autoF = null; focusOff(); }
    if ((!game || focF !== autoF || !autoF) && autoX && autoX.parentNode) autoX.remove();
    if (!game) autoNo = '';
  }, 600);

  // ---------- day / night + settings ----------
  function themeNow() { var m = 'day'; try { m = localStorage.getItem('ds_theme') || 'day'; } catch (e) {} if (m === 'auto') { var h = new Date().getHours(); return (h >= 19 || h < 6) ? 'night' : 'day'; } return m; }
  var APP_DAY = ':root{--night:#2a3f78;--deep:#33508f;--panel:#3d5ba3;--line:#6c87cc;--text:#ffffff;--muted:#e3e9fb}';
  var APP_NIGHT = ':root{--night:#0b1226;--deep:#111b3a;--panel:#16213f;--line:#2a3a6b;--text:#eef2ff;--muted:#a9b6dc}';
  function paintFrames() {
    var css = themeNow() === 'night' ? APP_NIGHT : APP_DAY;
    document.querySelectorAll('iframe').forEach(function (f) {
      try { var d = f.contentDocument; if (!d || !d.head) return; var st = d.getElementById('ds-theme2'); if (!st) { st = d.createElement('style'); st.id = 'ds-theme2'; d.head.appendChild(st); } st.textContent = css; } catch (e) {}
    });
  }
  function applyTheme() { document.documentElement.dataset.theme = themeNow(); paintFrames(); syncSeg(); }
  function setPref(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function syncSeg() {
    var m = 'day', mo = 'on'; try { m = localStorage.getItem('ds_theme') || 'day'; mo = localStorage.getItem('ds_motion') || 'on'; } catch (e) {}
    document.querySelectorAll('#segTheme button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === m); });
    document.querySelectorAll('#segLang button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === lang); });
    document.querySelectorAll('#segMotion button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === mo); });
  }
  document.querySelectorAll('iframe').forEach(function (f) { f.addEventListener('load', paintFrames); });
  $('themeBtn').onclick = function () { setPref('ds_theme', themeNow() === 'night' ? 'day' : 'night'); applyTheme(); };
  $('setBtn').onclick = function () { $('sheet').hidden = false; syncSeg(); };
  $('stClose').onclick = function () { $('sheet').hidden = true; };
  $('sheet').onclick = function (e) { if (e.target === $('sheet')) $('sheet').hidden = true; };
  document.querySelectorAll('#segTheme button').forEach(function (b) { b.onclick = function () { setPref('ds_theme', b.dataset.v); applyTheme(); }; });
  document.querySelectorAll('#segLang button').forEach(function (b) { b.onclick = function () { lang = b.dataset.v; setPref('aser_lang', lang); applyLang(); syncSeg(); }; });
  document.querySelectorAll('#segMotion button').forEach(function (b) { b.onclick = function () { setPref('ds_motion', b.dataset.v); document.documentElement.dataset.motion = b.dataset.v; syncSeg(); }; });
  $('stOut').onclick = function () { $('sheet').hidden = true; $('outBtn').click(); };
  setInterval(function () { var m = 'day'; try { m = localStorage.getItem('ds_theme'); } catch (e) {} if (m === 'auto') applyTheme(); }, 60000);
  applyTheme();

  // ---------- public chat V02: likes ❤️, replies under a message (like TikTok), edit ✏️ and remove your own ----------
  var pcTimer = null, pcBusy = false, pcSig = '', pcOpen = {}, pcReply = null, pcEdit = null, pcV2 = true;
  var tt = function (e, a) { return DSA.t(e, a); };
  function pcBtn(txt, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pca ' + (cls || ''); b.textContent = txt; b.onclick = fn; return b; }
  function pcMsg(m, kids) {
    var d = document.createElement('div'); d.className = 'msg' + (m.mine ? ' me' : '') + (m.parent_id ? ' rep' : ''); d.dataset.id = m.id;
    var b = document.createElement('b'); b.textContent = m.username + (m.is_admin ? ' ★ ADMIN' : ''); if (m.is_admin) b.className = 'adm';
    var p = document.createElement('span'); p.textContent = m.body; p.dir = 'auto';
    d.appendChild(b); d.appendChild(p);
    if (m.edited) { var e = document.createElement('i'); e.className = 'pce'; e.textContent = tt(' (edited)', ' (اتعدّلت)'); d.appendChild(e); }
    var bar = document.createElement('div'); bar.className = 'pcbar';
    bar.appendChild(pcBtn((m.liked ? '❤️ ' : '🤍 ') + (m.likes || ''), m.liked ? 'on' : '', function () { sb.rpc('public_like', { p_id: m.id }).then(function () { pcPoll(true); }); }));
    bar.appendChild(pcBtn('💬 ' + tt('Reply', 'رد'), '', function () { pcReply = { id: m.parent_id || m.id, name: m.username }; pcEdit = null; pcOpen[m.parent_id || m.id] = true; pcBar(); $('pcIn').focus(); }));
    if (m.mine) bar.appendChild(pcBtn('✏️ ' + tt('Edit', 'عدّل'), '', function () { pcEdit = { id: m.id }; pcReply = null; $('pcIn').value = m.body; pcBar(); $('pcIn').focus(); }));
    if (m.mine || pcIsAdmin) bar.appendChild(pcBtn('🗑', '', function () { if (confirmBox()) sb.rpc('public_hide', { p_id: m.id }).then(function () { pcPoll(true); }); }));
    d.appendChild(bar);
    if (kids && kids.length) {
      var w = document.createElement('div'); w.className = 'pckids';
      if (!pcOpen[m.id]) w.appendChild(pcBtn('── ' + tt('View ', 'شوف ') + kids.length + tt(' replies', ' ردود') + ' ⌄', 'more', function () { pcOpen[m.id] = true; pcSig = ''; pcPoll(true); }));
      else { kids.forEach(function (k) { w.appendChild(pcMsg(k)); }); w.appendChild(pcBtn(tt('Hide replies', 'اخفي الردود') + ' ⌃', 'more', function () { pcOpen[m.id] = false; pcSig = ''; pcPoll(true); })); }
      d.appendChild(w);
    }
    return d;
  }
  function confirmBox() { return window.confirm(tt('Remove this message?', 'تشيل الرسالة دي؟')); }
  var pcIsAdmin = false;
  function pcBar() {
    var bx = document.getElementById('pcCtx');
    if (!bx) { bx = document.createElement('div'); bx.id = 'pcCtx'; $('pcForm').parentNode.insertBefore(bx, $('pcForm')); }
    bx.innerHTML = ''; bx.hidden = !pcReply && !pcEdit;
    if (pcReply || pcEdit) {
      var s = document.createElement('span'); s.textContent = pcEdit ? tt('✏️ Editing your message', '✏️ بتعدّل رسالتك') : tt('💬 Replying to ', '💬 بترد على ') + pcReply.name; bx.appendChild(s);
      bx.appendChild(pcBtn('✕', '', function () { if (pcEdit) $('pcIn').value = ''; pcReply = pcEdit = null; pcBar(); }));
    }
  }
  function pcRender(rows) {
    var sig = JSON.stringify(rows) + JSON.stringify(pcOpen); if (sig === pcSig) return; pcSig = sig; pcGap = 3000;
    var feed = $('pcFeed'), atBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 80, keep = feed.scrollTop, first = !feed.children.length;
    var kids = {}; rows.forEach(function (m) { if (m.parent_id) (kids[m.parent_id] = kids[m.parent_id] || []).push(m); });
    feed.innerHTML = '';
    rows.forEach(function (m) { if (!m.parent_id) feed.appendChild(pcMsg(m, kids[m.id])); });
    if (first || atBottom) feed.scrollTop = feed.scrollHeight; else feed.scrollTop = keep;
    if (window.DS_translateScan) try { window.DS_translateScan(); } catch (e) {}
  }
  // V68 load guard: poll every 3s while the chat is moving, slow down to 15s when it is quiet,
  // back off up to 60s when the server answers with errors (busy), and stop while the tab is hidden.
  var pcGap = 3000;
  function pcPoll(force) {
    if (!sb || (pcBusy && !force)) return; pcBusy = true;
    var fail = function () { pcBusy = false; pcGap = Math.min(pcGap * 2, 60000); };
    var ok = function (rows) { pcBusy = false; pcGap = Math.min(pcGap * 1.5, 15000); pcRender(rows); };
    if (pcV2) sb.rpc('public_feed2').then(function (r) { if (r.error && /public_feed2|function/.test(r.error.message || '')) { pcBusy = false; pcV2 = false; return pcPoll(true); } if (r.error) return fail(); if (r.data) ok(r.data); else pcBusy = false; }, fail);
    else sb.rpc('public_feed', { p_after: 0 }).then(function (r) { if (r.error) return fail(); if (r.data) ok(r.data.map(function (m) { m.likes = 0; return m; })); else pcBusy = false; }, fail);
  }
  function pcLoop() { pcTimer = setTimeout(function () { if (!document.hidden) pcPoll(); pcLoop(); }, pcGap); }
  function pcStart() { if (pcTimer) return; sb && sb.rpc('is_admin').then(function (r) { pcIsAdmin = !!r.data; }); pcGap = 3000; pcPoll(true); pcLoop(); }
  function pcStop() { clearTimeout(pcTimer); pcTimer = null; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && pcTimer) { pcGap = 3000; pcPoll(); } });
  $('pcForm').addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('pcIn').value.replace(/[<>]/g, '').trim(); if (!v || !sb) return;
    $('pcIn').value = '';
    var call = pcEdit ? sb.rpc('public_edit', { p_id: pcEdit.id, p_body: v }) : pcV2 ? sb.rpc('public_send2', { p_body: v, p_parent: pcReply ? pcReply.id : null }) : sb.rpc('public_send', { p_body: v });
    var wasReply = pcReply; pcReply = pcEdit = null; pcBar();
    call.then(function (r) {
      if (r.error) { var m = r.error.message || ''; alertMsg(/BANNED/.test(m) ? DSA.t('You are banned right now.', 'انت متبند دلوقتي.') : /RATE/.test(m) ? DSA.t('Slow down a little.', 'استنى شوية وابعت تاني.') : m); return; }
      if (wasReply) pcOpen[wasReply.id] = true;
      pcPoll(true);
    });
  });
  function alertMsg(m) { var n = document.createElement('div'); n.className = 'msg'; n.style.background = '#fee2e2'; n.style.color = '#991b1b'; n.textContent = m; $('pcFeed').appendChild(n); $('pcFeed').scrollTop = 1e9; }

  // ---------- admin panel (only shows for admins; the server checks again on every command) ----------
  var ADM = [
    ['stats', 'Stats', 'إحصائيات'], ['players', 'All players', 'كل اللاعيبة'], ['info', 'Player info', 'معلومات لاعب'],
    ['ban', 'Ban (hours)', 'بان (ساعات)'], ['unban', 'Unban', 'فك البان'], ['bans', 'Banned list', 'المتبندين'],
    ['clear_user', 'Delete player posts', 'امسح منشورات لاعب'], ['clear_public', 'Clear public chat', 'امسح الشات العام'], ['announce', 'Announce', 'إعلان للكل'],
    ['word_add', 'Add bad word', 'ضيف شتيمة للفلتر'], ['word_del', 'Remove bad word', 'شيل كلمة من الفلتر'], ['words', 'Filter size', 'عدد كلمات الفلتر'],
    ['t:coins', 'Give coins 🪙', 'إدي فلوس 🪙'], ['t:gems', 'Give gems', 'إدي جواهر'], ['t:unlock_all', 'Unlock all houses', 'افتح كل البيوت'], ['t:reset_heists', 'Reset heists', 'رجّع السرقات'], ['t:stats', 'Town stats', 'إحصائيات المدينة'],
    ['x:flags', '🚨 Fast coins (clips)', '🚨 فلوس بسرعة (فيديوهات)'], ['x:gift', '🎁 Gift a player (coins + note)', '🎁 هدية للاعب (فلوس + رسالة)'], ['x:watch', '⚙ Watch limit (coins secs)', '⚙ حد المراقبة (فلوس ثواني)']
  ];
  // V2.13 (sql/coin_watch_v01.sql): players who gained too many coins too fast, each with a 3-second clip of their screen
  function adFlags(out, all) {
    out.textContent = '…';
    sb.rpc('coin_flags_list', { p_all: !!all }).then(function (r) {
      if (r.error) { out.textContent = '✗ ' + (/coin_flags_list/.test(r.error.message || '') ? DSA.t('Run sql/coin_watch_v01.sql first', 'شغّل sql/coin_watch_v01.sql الأول') : r.error.message); return; }
      out.innerHTML = '';
      if (!r.data.length) { out.textContent = DSA.t('Nobody — all clean ✓', 'مفيش حد — كله نضيف ✓'); return; }
      r.data.forEach(function (f) {
        var row = document.createElement('div'); row.className = 'adm-flag';
        row.style.cssText = 'border:1px solid rgba(148,163,184,.35);border-radius:12px;padding:8px;margin:6px 0;display:grid;gap:6px';
        var h = document.createElement('b'); h.textContent = (f.name || '?') + ' · +' + (+f.gained).toLocaleString() + ' 🪙 / ' + f.secs + 's · ' + new Date(f.at).toLocaleString() + ' · ' + f.status; row.appendChild(h);
        if (f.clip) { var v = document.createElement('video'); v.src = f.clip; v.controls = true; v.loop = true; v.muted = true; v.autoplay = true; v.playsInline = true; v.style.cssText = 'width:100%;max-width:360px;border-radius:8px;background:#000'; row.appendChild(v); }
        else { var p = document.createElement('small'); p.textContent = DSA.t('No clip yet (the player has to be in a game).', 'لسه مفيش فيديو (لازم اللاعب يكون جوه لعبة).'); row.appendChild(p); }
        if (f.status === 'new') {
          var bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
          var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn ghost'; ok.textContent = DSA.t('✓ Leave it', '✓ سيبه');
          var ban = document.createElement('button'); ban.type = 'button'; ban.className = 'btn'; ban.textContent = DSA.t('⛔ Cheat — ban + take coins back', '⛔ غش — بان وارجع الفلوس');
          ok.onclick = function () { sb.rpc('coin_flag_decide', { p_id: f.id, p_status: 'ok' }).then(function () { adFlags(out, all); }); };
          ban.onclick = function () { sb.rpc('coin_flag_decide', { p_id: f.id, p_status: 'banned' }).then(function (d) { if (d.error) { out.textContent = '✗ ' + d.error.message; return; } sb.rpc('admin_cmd', { p_cmd: 'ban', p_user: d.data || f.name, p_arg: '720' }).then(function () { adFlags(out, all); }); }); };
          bar.appendChild(ok); bar.appendChild(ban); row.appendChild(bar);
        }
        out.appendChild(row);
      });
      var more = document.createElement('button'); more.type = 'button'; more.className = 'btn ghost'; more.textContent = all ? DSA.t('Only open ones', 'المفتوحة بس') : DSA.t('Show old ones too', 'اعرض القديمة كمان'); more.onclick = function () { adFlags(out, !all); }; out.appendChild(more);
    });
  }
  function adRun(cmd) {
    var u = $('adUser').value.trim(), a = $('adArg').value.trim(), out = $('adOut'); out.textContent = '…';
    if (cmd === 'x:flags') return adFlags(out, false);
    if (cmd === 'x:gift') { var m = a.match(/^(\d+)\s*(.*)$/); if (!u || !m) { out.textContent = DSA.t('Player name + "500 a note"', 'اسم اللاعب + "500 رسالة"'); return; }
      sb.rpc('coin_gift', { p_name: u, p_coins: +m[1], p_note: m[2] || null }).then(function (r) { out.textContent = r.error ? '✗ ' + (/NO_USER/.test(r.error.message) ? DSA.t('No such player', 'مفيش لاعب بالاسم ده') : r.error.message) : '🎁 ✓ ' + r.data; }); return; }
    if (cmd === 'x:watch') { var w = a.split(/\s+/); sb.rpc('coin_watch_set', { p_gain: +w[0] || 3000, p_secs: +w[1] || 120 }).then(function (r) { out.textContent = r.error ? '✗ ' + r.error.message : '✓'; }); return; }
    var job = cmd.indexOf('t:') === 0
      ? sb.rpc('town_admin', { p_cmd: cmd.slice(2), p_user: u, p_amount: parseInt(a, 10) || 0 })
      : sb.rpc('admin_cmd', { p_cmd: cmd, p_user: u || null, p_arg: a || null });
    job.then(function (r) { out.textContent = r.error ? ('✗ ' + (r.error.message || 'error')) : ('✓ ' + (r.data == null ? 'OK' : r.data)); });
  }
  function adBuild() {
    var box = $('adBtns'); box.innerHTML = '';
    ADM.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (/ban|clear/.test(c[0]) ? '' : ' ghost'); b.textContent = lang === 'en' ? c[1] : c[2]; b.onclick = function () { adRun(c[0]); }; box.appendChild(b); });
  }
  function checkAdmin() {
    if (!sb) return;
    sb.rpc('admin_cmd', { p_cmd: 'stats' }).then(function (r) { var ok = !r.error; $('navAdmin').hidden = !ok; if (ok) adBuild(); });
  }
  addEventListener('hashchange', function () { (location.hash === '#pchat') ? pcStart() : pcStop(); });

  // ---------- install as an app (PWA) ----------
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $('installBtn').hidden = false; });
  $('installBtn').onclick = function () { if (deferred) { deferred.prompt(); deferred = null; $('installBtn').hidden = true; } };
  // V06: every 10 minutes remind the player to share an idea or a comment
  setInterval(function () {
    if (document.hidden || $('site').hidden || location.hash === '#ideas') return;
    var t = document.getElementById('ideaNudge');
    if (!t) { t = document.createElement('a'); t.id = 'ideaNudge'; t.href = '#ideas'; t.style.cssText = 'position:fixed;inset-inline-start:14px;bottom:14px;z-index:70;background:#8b5cf6;color:#fff;font-weight:800;padding:12px 16px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25);text-decoration:none;max-width:80vw'; document.body.appendChild(t); t.onclick = function () { t.remove(); }; }
    t.textContent = DSA.t('💡 Got an idea or a comment for the game? Write it in Your ideas!', '💡 عندك فكرة أو كومنت للعبة؟ اكتبها في أفكاركم!');
    setTimeout(function () { t && t.remove(); }, 12000);
  }, 600000);
  // V10: in-app updates — the app checks by itself, shows "new update" with what changed, one tap updates
  var APP_V = 'V132';
  var UPD = { box: null, shown: '' };
  function wipeAndReload() {
    var p = [];
    if ('serviceWorker' in navigator) p.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    if (window.caches) p.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("aserworld-") !== 0; }).map(function (k) { return caches.delete(k); })); }));
    ['./', 'index.html', 'assets/js/home.js', 'assets/js/events.js', 'assets/js/translate.js', 'assets/js/rotate.js', 'assets/js/ds_auth.js', 'assets/js/icons.js', 'assets/js/upd_cine.js', 'sw.js', 'demo/index.html', 'town/index.html', 'app/city.html'].forEach(function (u) { p.push(fetch(u, { cache: 'reload' }).catch(function () {})); });
    try { sessionStorage.setItem('ds_upd_done', UPD.target || ''); localStorage.setItem('ds_upd_ok', UPD.target || ''); } catch (e) {}
    Promise.all(p).catch(function () {}).then(function () { location.replace(location.pathname + '?v=' + Date.now() + location.hash); });
  }
  function updBox(info, auto) {
    if (!UPD.box) {
      var b = document.createElement('div'); b.id = 'updBox';
      b.style.cssText = 'position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9995;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 90px);max-height:calc(100dvh - 90px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#0f172a;color:#fff;border:2px solid #22c55e;border-radius:20px;padding:14px 16px;box-shadow:0 18px 50px rgba(0,0,0,.45);font-weight:600';
      document.body.appendChild(b); UPD.box = b;
      var ss = document.getElementById('dsSeason'); if (ss) ss.remove();   // the birthday/season banner sat on top of the update buttons
    }
    var en = (document.documentElement.lang || 'ar').indexOf('en') === 0, b = UPD.box;
    b.innerHTML = '';
    var h = document.createElement('div'); h.style.cssText = 'font-weight:900;font-size:17px;margin-bottom:6px';
    h.textContent = auto ? (en ? 'Updating the app…' : 'جاري تحديث البرنامج…') : (en ? 'New: update ' : 'جديد: التحديث ') + String(info.v).replace(/^V/, '') + ' 🎉';
    b.appendChild(h);
    var list = (en ? info.en : info.ar) || [];
    if (list.length) { var ul = document.createElement('ul'); ul.style.cssText = 'margin:0 0 10px;padding-inline-start:20px;line-height:1.7;font-size:14px;opacity:.92'; list.slice(0, 5).forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); }); b.appendChild(ul); }
    if (auto) return;
    var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px';
    var q = document.createElement('div'); q.style.cssText = 'font-weight:800;margin:4px 0 10px'; q.textContent = en ? 'Do you want to update now?' : 'تحب تحدّث دلوقتي؟'; b.appendChild(q);
    var go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.style.flex = '2'; go.textContent = en ? 'Yes, update' : 'أيوه، حدّث';
    go.onclick = function () { h.textContent = en ? 'Updating…' : 'جاري التحديث…'; row.remove(); wipeAndReload(); };
    var later = document.createElement('button'); later.type = 'button'; later.className = 'btn ghost'; later.style.flex = '1'; later.textContent = en ? 'No' : 'لأ';
    later.onclick = function () { UPD.no = info.v; b.remove(); UPD.box = null; updPill(info); };
    row.appendChild(go); row.appendChild(later); b.appendChild(row);
  }
  var bootT = Date.now();
  function notify(info) {
    if (!('Notification' in window)) return;
    var en = (document.documentElement.lang || 'ar').indexOf('en') === 0;
    function fire() {
      try {
        var n = new Notification(en ? 'DINOSPEAR — update ' + String(info.v).replace(/^V/, '') : 'DINOSPEAR — التحديث ' + String(info.v).replace(/^V/, ''), { body: ((en ? info.en : info.ar) || []).slice(0, 2).join(' • ') + (en ? '\nOpen the app to update.' : '\nافتح البرنامج علشان تحدّث.'), icon: 'assets/img/icon-192.png', tag: 'ds-update' });
        n.onclick = function () { window.focus(); n.close(); };
      } catch (e) {}
    }
    var nOff = false; try { nOff = localStorage.getItem('ds_notif') === 'off'; } catch (e) {}   // V09: ⚙ settings → 🔔 off
    if (nOff) return;
    if (Notification.permission === 'granted') { if (document.hidden) fire(); }
    else if (Notification.permission === 'default' && UPD.box && !UPD.askedPerm) {
      UPD.askedPerm = true;
      var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn ghost'; nb.style.cssText = 'margin-top:8px;width:100%';
      nb.textContent = en ? 'Notify me about next updates' : 'بلّغني بالتحديثات الجاية';
      nb.onclick = function () { Notification.requestPermission().then(function () { nb.remove(); }); };
      UPD.box.appendChild(nb);
    }
  }
  function checkUpdate(manual) {
    if (!navigator.onLine) { if (manual) manual(null); return; }
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (info) {
      if (manual) manual(info);
      if (!info || !info.v || info.v === APP_V) return;
      var done = ''; try { done = sessionStorage.getItem('ds_upd_done') || ''; if (localStorage.getItem('ds_upd_ok') === info.v) done = info.v; } catch (e) {}
      if (done === info.v) return;                       // already updated to this one in this visit: never loop
      UPD.target = info.v; UPD.info = info;
      try { if (localStorage.getItem('ds_l_autoupd') === 'on') { UPD.target = info.v; wipeAndReload(); return; } } catch (e) {}   // V2.24.1: ⚙ «update by itself»
      if (UPD.no === info.v) { updPill(info); return; }   // V63: pressed "No" → a small 🔄 button stays; updates ONLY when tapped
      if (UPD.shown !== info.v || !UPD.box) { UPD.shown = info.v; updBox(info, false); notify(info); }
    }).catch(function () { if (manual) manual(null); });
  }
  // V63: the app NEVER updates by itself — only when the player taps «حدّث»
  function updPill(info) {
    if (document.getElementById('updPill') || UPD.box) return;
    var p = document.createElement('button'); p.type = 'button'; p.id = 'updPill';
    p.style.cssText = 'position:fixed;inset-inline-end:14px;bottom:max(14px,env(safe-area-inset-bottom));z-index:90;background:#16a34a;color:#fff;border:0;border-radius:999px;padding:10px 16px;font-weight:900;font-size:15px;box-shadow:0 10px 30px rgba(0,0,0,.35);cursor:pointer';
    p.textContent = DSA.t('🔄 Update ' + info.v, '🔄 حدّث ' + info.v);
    p.onclick = function () { p.textContent = DSA.t('Updating…', 'جاري التحديث…'); p.disabled = true; wipeAndReload(); };
    document.body.appendChild(p);
  }
  // after an update: the lightning-vs-virus cinematic, then what's new (only when the version really changed)
  (function () {
    var last = ''; try { last = localStorage.getItem('ds_last_v') || ''; localStorage.setItem('ds_last_v', APP_V); } catch (e) {}
    var force = /[?&]cine\b/.test(location.search);
    if (!force && (!last || last === APP_V)) return;    // first visit or same version: nothing to show
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { v: APP_V }; }).then(function (info) {
      if (!info || !info.v) info = { v: APP_V };
      // cine V04: skipped several updates → one scene with every missed update (a virus or a star each). Test: ?cine&from=V60
      var vn = function (v) { var m = /^V(\d+)$/.exec(v || ''); return m ? +m[1] : 0; };
      var fq = location.search.match(/[?&]from=V?(\d+)/), a = fq ? +fq[1] : vn(last), b = vn(info.v);
      if (!a || !b || b - a < 2) return info;
      return fetch('changes.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (list) {
        var bt = (list || []).filter(function (e) { var n = vn(e && e.v); return n > a && n <= b; }).sort(function (x, y) { return vn(x.v) - vn(y.v); })
          .map(function (e) { if (e.v !== info.v) return e; var o = {}, k; for (k in e) o[k] = e[k]; for (k in info) o[k] = info[k]; return o; });
        if (bt.length > 1) info.batch = bt;
        return info;
      }).catch(function () { return info; });
    }).then(function (info) {
      var go = function () { window.DS_cine && window.DS_cine(info); };
      if (window.DS_cine) go(); else { var s = document.createElement('script'); s.src = 'assets/js/upd_cine.js?v=' + APP_V; s.onload = go; document.head.appendChild(s); }
    });
  })();
  window.DS_checkUpdate = checkUpdate;
  // settings: show the version + a "check for updates" button
  (function () {
    var acc = $('stWho'); if (!acc) return;
    var opt = document.createElement('div'); opt.className = 'opt';
    var lb = document.createElement('b'); lb.setAttribute('data-i', 'st_ver'); lb.textContent = DSA.t('App version', 'إصدار البرنامج');
    var wrap = document.createElement('span'); wrap.style.cssText = 'display:flex;gap:8px;align-items:center';
    var vv = document.createElement('span'); vv.textContent = window.DS_VER || APP_V; vv.style.direction = 'ltr';
    var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn ghost'; bt.style.cssText = 'padding:8px 12px'; bt.textContent = DSA.t('Check for update', 'دوّر على تحديث');
    bt.onclick = function () {
      bt.textContent = DSA.t('Checking…', 'بدوّر…');
      checkUpdate(function (info) {
        if (!info) bt.textContent = DSA.t('No internet', 'مفيش نت');
        else if (info.v === APP_V) bt.textContent = DSA.t('You have the newest ✓', 'عندك آخر نسخة ✓');
        else { bt.textContent = DSA.t('Updating…', 'بيحدّث…'); wipeAndReload(); }
        setTimeout(function () { bt.textContent = DSA.t('Check for update', 'دوّر على تحديث'); }, 2500);
      });
    };
    wrap.appendChild(vv); wrap.appendChild(bt); opt.appendChild(lb); opt.appendChild(wrap);
    acc.parentNode.parentNode.insertBefore(opt, acc.parentNode.nextSibling);
    // V76: 📺 TV mode (remote control + big UI). On by itself on smart TVs; here you can force it on or off.
    var o4 = document.createElement('div'); o4.className = 'opt';
    var l4 = document.createElement('b'); l4.textContent = DSA.t('📺 TV mode (remote)', '📺 وضع التلفزيون (الريموت)');
    var b4 = document.createElement('button'); b4.type = 'button'; b4.className = 'btn ghost'; b4.style.cssText = 'padding:8px 12px';
    var tvOn = function () { try { var v = localStorage.getItem('ds_tv'); return v === 'on' || (v !== 'off' && window.DS_TV && window.DS_TV.detected); } catch (e) { return false; } };
    var paint4 = function () { b4.textContent = tvOn() ? DSA.t('On ✓', 'شغّال ✓') : DSA.t('Off', 'مقفول'); };
    b4.onclick = function () { var v = !tvOn(); try { localStorage.setItem('ds_tv', v ? 'on' : 'off'); } catch (e) {} if (window.DS_TV) window.DS_TV.set(v); else if (v) { var s = document.createElement('script'); s.src = 'assets/js/ds_tv.js?v=V01'; document.head.appendChild(s); } paint4(); };
    paint4(); o4.appendChild(l4); o4.appendChild(b4); acc.parentNode.parentNode.insertBefore(o4, opt.nextSibling);
    var o3 = document.createElement('div'); o3.className = 'opt';
    var l3 = document.createElement('b'); l3.textContent = DSA.t('Update movie', 'فيلم التحديث');
    var b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'btn ghost'; b3.style.cssText = 'padding:8px 12px'; b3.textContent = DSA.t('▶ Watch again', '▶ شوفه تاني');
    b3.onclick = function () {
      $('sheet').hidden = true;
      fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { v: APP_V }; }).then(function (info) {
        var go = function () { window.DS_cine(info || { v: APP_V }); };
        if (window.DS_cine) go(); else { var s = document.createElement('script'); s.src = 'assets/js/upd_cine.js?v=' + APP_V; s.onload = go; document.head.appendChild(s); }
      });
    };
    o3.appendChild(l3); o3.appendChild(b3);
    opt.parentNode.insertBefore(o3, opt.nextSibling);
    // V65: go back to any older update (if the newest one has a problem) or come back to the newest
    var o4 = document.createElement('div'); o4.className = 'opt';
    var l4 = document.createElement('b'); l4.textContent = DSA.t('Older updates', 'التحديثات القديمة');
    var b4 = document.createElement('a'); b4.className = 'btn ghost'; b4.href = 'versions.html'; b4.style.cssText = 'padding:8px 12px;text-decoration:none'; b4.textContent = DSA.t('📜 All versions', '📜 كل النسخ');
    o4.appendChild(l4); o4.appendChild(b4);
    o3.parentNode.insertBefore(o4, o3.nextSibling);
  })();
  // V13: settings switch for the movable "turn the screen" button (phones)
  (function () {
    var acc = $('stWho'); if (!acc || !matchMedia('(pointer:coarse)').matches) return;
    var opt = document.createElement('div'); opt.className = 'opt';
    var lb = document.createElement('b'); lb.setAttribute('data-i', 'st_rot'); lb.textContent = DSA.t('Turn-screen button', 'زرار قلب الشاشة');
    var seg = document.createElement('div'); seg.className = 'seg';
    var cur = 'off'; try { cur = localStorage.getItem('ds_rot_btn') || 'on'; } catch (e) {}
    [['on', 'st_on'], ['off', 'st_off']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-i', o[1]); b.textContent = DSA.t(o[0] === 'on' ? 'On' : 'Off', o[0] === 'on' ? 'شغّال' : 'مقفول');
      if (o[0] === cur) b.className = 'on';
      b.onclick = function () { try { localStorage.setItem('ds_rot_btn', o[0]); } catch (e) {} seg.querySelectorAll('button').forEach(function (x) { x.className = x === b ? 'on' : ''; }); window.DS_rotBtn && window.DS_rotBtn(); };
      seg.appendChild(b);
    });
    opt.appendChild(lb); opt.appendChild(seg);
    acc.parentNode.parentNode.insertBefore(opt, acc.parentNode);
  })();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      setInterval(function () { if (navigator.onLine && !document.hidden) reg.update().catch(function () {}); }, 120000);
      // V68: the full offline pack (all games, ~6 MB) downloads only for people who stay, not for every quick visit
      setTimeout(function () { var w = reg.active || navigator.serviceWorker.controller; if (w && navigator.onLine) w.postMessage('warm'); }, 40000);
    }).catch(function () {});
  }
  checkUpdate(); setInterval(function () { if (!document.hidden) checkUpdate(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkUpdate(); });

  setMode('in'); applyLang();
})();
