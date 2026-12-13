/* DINOSPEAR CITY LIFE V02 (10/12: house upgrades really grow the 3D house) — V01 (9/12) — the 🪪 button in the 3D town.
   ID card (or a forged one), Visa card, passport, jobs (doctor, engineer, government clerk, factory, shop, hitman),
   licences, inspectors, wanted level, court with evidence, fines and jail, killed = hospital for 5 minutes,
   travel by plane or car to another city (nobody can chase you there), daily moral choices, your house path (changing = 1000).
   Everything is decided on the server (life_get / life_do in city_life_v01.sql). Until that SQL is run, it works as a
   local trial on this device so it can be tested. */
(function () {
  if (window.DSLife) return;
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var sb = null;
  try { if (window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) {}
  // V2.13: entering a city you own makes it your home city (an owner of two cities used to count in only one, so the other looked empty)
  try { var cq = +(new URLSearchParams(location.search).get('city') || 0); if (sb && cq > 0) sb.auth.getSession().then(function (r) { if (r && r.data && r.data.session) sb.rpc('city_home', { p_city: cq }).then(function () {}, function () {}); }); } catch (e) {}
  var LOCAL = false, S = null;
  var JOBS = {
    doctor: ['🩺', 'دكتور في المستشفى', 'Hospital doctor', '🤒', 'عالج العيانين (كورس 200 أول مرة)', 'Treat patients (200 course the first time)'],
    engineer: ['👷', 'مهندس بيبني بيوت', 'Builder engineer', '🧱', 'حط الطوب في مكانه', 'Place the bricks'],
    clerk: ['🗂️', 'موظف حكومي', 'Government clerk', '📄', 'اختم الورق (البطاقة المزورة مش بتعدّي)', 'Stamp the papers (a forged ID will not pass)'],
    factory: ['🏭', 'صنايعي في مصنع', 'Factory worker', '⚙️', 'لم القطع من على السير', 'Catch the parts on the belt'],
    shop: ['🏪', 'صاحب محل', 'Shop owner', '🛒', 'بيع للزباين — من غير رخصة المفتش ممكن يقفلك', 'Serve customers — no licence and the inspector may close you'],
    hitman: ['🎯', 'قاتل مأجور', 'Hitman', '🎯', 'عقود على لاعيبة حقيقيين — بيرجعوا بعد 5 دقايق، وانت بتبقى مطلوب', 'Contracts on real players — they come back after 5 min, you become wanted']
  };
  var MORAL = [
    ['لقيت محفظة فيها 40 عملة في الشارع.', 'You found a wallet with 40 coins.', 'رجّعها لصاحبها', 'Return it', 'خدها', 'Keep it'],
    ['مفتش عايز رشوة علشان يعدّي محلك.', 'An inspector wants a bribe to pass your shop.', 'ارفض وبلّغ', 'Refuse and report', 'ادفعله وخلّص', 'Pay him'],
    ['عيل صغير وقع منه أكله في الشارع.', 'A kid dropped his food in the street.', 'اشتريله أكل', 'Buy him food', 'كمّل طريقك', 'Walk on'],
    ['صاحبك عايزك تشهد زور في المحكمة.', 'A friend wants you to lie in court.', 'قول الحقيقة', 'Tell the truth', 'اشهد زور', 'Lie for him'],
    ['لقيت باب البنك مفتوح بالليل.', 'The bank door is open at night.', 'بلّغ البوليس', 'Call the police', 'ادخل', 'Go in']
  ];
  var PATHS = { classic: ['🏡', 'بيت عادي', 'Classic'], modern: ['🏢', 'مودرن', 'Modern'], palace: ['🏰', 'قصر', 'Palace'], farm: ['🌾', 'مزرعة', 'Farm'], tower: ['🗼', 'برج', 'Tower'] };
  var ERR = { NO_COINS: ['معاكش فلوس كفاية.', 'Not enough coins.'], NEED_ID: ['محتاج بطاقة الأول.', 'You need an ID card first.'], NEED_VISA: ['افتح فيزا الأول.', 'Open a Visa first.'],
    NEED_PASSPORT: ['محتاج جواز سفر.', 'You need a passport.'], TIRED: ['ارتاح شوية — الشيفت الجاي بعد 10 دقايق.', 'Rest — next shift in 10 minutes.'], JAIL: ['انت في السجن.', 'You are in jail.'],
    DEAD: ['انت في المستشفى.', 'You are in hospital.'], ID_CHECK: ['الحكومة كشفت إن بطاقتك مزورة!', 'The government saw your ID is forged!'], REFUSED: ['اترفضت — سمعتك وحشة.', 'Refused — your record is bad.'],
    LATER: ['بعدين — موقف كل نص ساعة.', 'Later — one choice every 30 minutes.'], NO_USER: ['مفيش لاعب بالاسم ده.', 'No player with that name.'], HAVE: ['معاك خلاص.', 'You already have it.'], LOGIN: ['سجّل دخول الأول.', 'Sign in first.'] };
  function errMsg(e) { var m = String(e && (e.message || e)), k = Object.keys(ERR).find(function (x) { return m.indexOf(x) >= 0; }); return k ? T(ERR[k][0], ERR[k][1]) : T('حصلت مشكلة: ', 'Problem: ') + m.slice(0, 80); }

  // ---------- local trial (until city_life_v01.sql is run) ----------
  var LK = 'ds_life_local_V01';
  function lget() { var s; try { s = JSON.parse(localStorage.getItem(LK)); } catch (e) {} s = s || { coins: 1500, visa_coins: 0, karma: 0, wanted: 0, cases: [], job_xp: 0, home_level: 0, at_city: 1 };
    s.cities = [{ id: 1, name: T('القاهرة', 'Cairo') }, { id: 2, name: T('إسكندرية', 'Alexandria') }, { id: 3, name: T('دبي', 'Dubai') }, { id: 4, name: T('الرياض', 'Riyadh') }];
    s.city_name = (s.cities.find(function (c) { return c.id === s.at_city; }) || {}).name; s.contracts = s.job === 'hitman' ? [{ id: 1, target: 'Shadow99', reward: 300 }, { id: 2, target: 'Rex_7', reward: 150 }] : []; return s; }
  function lset(s) { try { localStorage.setItem(LK, JSON.stringify(s)); } catch (e) {} }
  function lpay(s, n, visa) { if (visa) { if (s.visa_coins < n) throw new Error('NO_COINS'); s.visa_coins -= n; } else { if (s.coins < n) throw new Error('NO_COINS'); s.coins -= n; } }
  function ldo(act, a) {
    var s = lget(), now = Date.now(), visa = !!a.visa, R = { ok: true };
    if (s.dead_until && s.dead_until > now && act !== 'court') throw new Error('DEAD');
    if (s.jail_until && s.jail_until > now && act !== 'court') throw new Error('JAIL');
    function police() { if (s.wanted > 0 && Math.random() < .08 * s.wanted) { s.cases.unshift({ id: now, crime: 'wanted', evidence: ['police_report'], status: 'open' }); s.wanted = 0; return true; } return false; }
    var rnd = function () { return String(Math.floor(Math.random() * 1e10)).padStart(10, '0'); };
    if (act === 'id_make') { if (s.id_no) throw new Error('HAVE'); s.id_no = rnd(); s.id_name = (window.Town && Town.myName && Town.myName()) || 'Player'; }
    else if (act === 'id_forge') { lpay(s, 300); s.id_forged = true; s.id_name = String(a.name || 'X').slice(0, 20); s.id_no = rnd(); s.karma = Math.max(-100, s.karma - 10); }
    else if (act === 'visa_open') { if (!s.id_no) throw new Error('NEED_ID'); lpay(s, 50); s.visa_no = '4' + rnd() + rnd().slice(0, 5); }
    else if (act === 'visa_in') { lpay(s, a.n); s.visa_coins += a.n; } else if (act === 'visa_out') { lpay(s, a.n, true); s.coins += a.n; }
    else if (act === 'job_take') { if (!s.id_no) throw new Error('NEED_ID'); if (a.job === 'doctor' && !s.med_course) { lpay(s, 200, visa); s.med_course = true; } if (a.job === 'clerk' && s.id_forged) throw new Error('ID_CHECK'); if (s.job !== a.job) s.job_xp = 0; s.job = a.job; }
    else if (act === 'shift') { if (s.shift_at && now - s.shift_at < 6e5) throw new Error('TIRED'); var base = { doctor: 60, engineer: 55, clerk: 40, factory: 35 }[s.job] || 30; s.shift_at = now;
      if (s.job === 'shop' && !s.lic_shop && Math.random() < .3) { s.cases.unshift({ id: now, crime: 'no_licence', evidence: ['inspector_report', 'goods'], status: 'open' }); R.msg = 'inspector'; R.pay = 0; }
      else { R.pay = Math.round(base * a.score / 10) + Math.min(20, Math.floor(s.job_xp / 10)); s.coins += R.pay; s.job_xp += a.score; s.karma = Math.min(100, s.karma + 1); R.caught = police(); } }
    else if (act === 'lic') { if (s['lic_' + a.kind]) throw new Error('HAVE'); if (a.kind === 'gun' && s.karma < -30) throw new Error('REFUSED'); lpay(s, a.kind === 'gun' ? 500 : 300, visa); s['lic_' + a.kind] = true; }
    else if (act === 'contract_post') { lpay(s, a.reward, visa); s.karma -= 15; }
    else if (act === 'contract_do') { var ev = []; if (Math.random() < .5) ev.push('witness'); if (Math.random() < .4) ev.push('camera'); if (Math.random() < .3) ev.push('fingerprints'); s.coins += 300; s.karma = Math.max(-100, s.karma - 30); s.wanted = Math.min(5, s.wanted + 2); if (ev.length) s.cases.unshift({ id: now, crime: 'murder', evidence: ev, status: 'open' }); R.pay = 300; R.evidence = ev; }
    else if (act === 'court') { var c = s.cases.find(function (x) { return x.id === a.id; }); if (!c) throw new Error('NO_CASE'); var n = c.evidence.length; if (a.pick === 'lawyer') lpay(s, 150, visa);
      var g = a.pick === 'confess' || Math.random() < (a.pick === 'lawyer' ? .18 : .28) * n + (s.karma < 0 ? .12 : 0);
      if (g) { var mins = { murder: 30, wanted: 10, forged_id: 12 }[c.crime] || 0; if (a.pick === 'confess') mins = Math.floor(mins / 2); var fine = { no_licence: 150, forged_id: 200 }[c.crime] || 100; s.coins = Math.max(0, s.coins - fine); if (mins) s.jail_until = now + mins * 6e4; c.status = 'guilty'; c.verdict = 'fine ' + fine + ', jail ' + mins + 'm'; R.guilty = true; R.fine = fine; R.jail = mins; }
      else { c.status = 'free'; c.verdict = 'not guilty'; R.guilty = false; } s.wanted = 0; }
    else if (act === 'passport') { if (!s.id_no) throw new Error('NEED_ID'); lpay(s, 150, visa); s.passport = true; }
    else if (act === 'travel') { if (!s.passport) throw new Error('NEED_PASSPORT'); lpay(s, a.mode === 'plane' ? 200 : 80, visa);
      if (a.mode === 'plane' && s.id_forged && Math.random() < .3) { s.cases.unshift({ id: now, crime: 'forged_id', evidence: ['airport_scan', 'id_card'], status: 'open' }); R.ok = false; R.msg = 'airport'; }
      else { s.cases.forEach(function (c) { if (c.status === 'open') c.status = 'fled'; }); s.at_city = a.city; s.wanted = 0; } }
    else if (act === 'moral') { if (s.moral_at && now - s.moral_at < 18e5) throw new Error('LATER'); s.moral_at = now; s.karma = Math.max(-100, Math.min(100, s.karma + (a.pick === 'good' ? 5 : -5))); if (a.pick === 'bad') { s.coins += 40; if (Math.random() < .25) s.wanted = Math.min(5, s.wanted + 1); } }
    else if (act === 'home_path') { if (s.home_path) lpay(s, 1000, visa); s.home_path = a.path; s.home_level = 0; }
    else if (act === 'home_up') { if (s.home_level >= 5) throw new Error('HAVE'); lpay(s, 250 * (s.home_level + 1), visa); s.home_level++; }
    else if (act === 'test_die') { s.dead_until = now + 3e5; }
    lset(s); return R;
  }
  function call(fn, args) {
    if (LOCAL || !sb) { LOCAL = true; return new Promise(function (ok, no) { try { ok(fn === 'life_get' ? lget() : ldo(args.p_act, args.p_arg || {})); } catch (e) { no(e); } }); }
    return sb.rpc(fn, args || {}).then(function (r) {
      if (r.error) { if (/life_get|life_do|function .* does not exist|schema cache/i.test(r.error.message || '')) { LOCAL = true; return call(fn, args); } throw r.error; }
      return r.data;
    });
  }
  function load() { return call('life_get').then(function (d) { S = d; if (S && S.now) S._skew = Date.now() - Date.parse(S.now); return S; }); }
  function ts(v) { if (!v) return 0; return typeof v === 'number' ? v : Date.parse(v) + ((S && S._skew) || 0); }

  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = '#lifeBtn{font-size:20px}#lifeP{position:fixed;inset:0;z-index:60;background:rgba(2,6,23,.72);display:flex;align-items:flex-end;justify-content:center;font-family:Cairo,system-ui,sans-serif}' +
    '#lifeP .bx{background:#0f172a;color:#f8fafc;width:min(560px,100%);max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:14px 14px 22px;border:1px solid #334155}' +
    '#lifeP .tb{display:flex;gap:6px;overflow-x:auto;margin:8px 0}#lifeP .tb button{flex:none;border:0;border-radius:12px;padding:8px 12px;font:800 13px inherit;background:#1e293b;color:#cbd5e1}#lifeP .tb button.on{background:#7c3aed;color:#fff}' +
    '#lifeP .card{background:#1e293b;border-radius:16px;padding:12px;margin:8px 0}#lifeP .card h4{margin:0 0 6px;font-size:16px}#lifeP p{margin:4px 0;opacity:.85;line-height:1.6;font-size:14px}' +
    '#lifeP .b{border:0;border-radius:12px;padding:9px 12px;font:800 14px inherit;color:#fff;background:#16a34a;margin:3px;cursor:pointer}#lifeP .b.g{background:#475569}#lifeP .b.r{background:#b91c1c}#lifeP .b.p{background:#7c3aed}' +
    '#lifeP input{border-radius:10px;border:1px solid #475569;background:#0b1222;color:#fff;padding:8px;font:700 14px inherit;width:130px}' +
    '.idc{border-radius:16px;padding:12px;color:#0f172a;background:linear-gradient(135deg,#e0f2fe,#a5f3fc);font-weight:800;position:relative}.idc.f{background:linear-gradient(135deg,#fde68a,#fca5a5)}' +
    '.vsc{border-radius:16px;padding:12px;color:#fff;background:linear-gradient(135deg,#1e3a8a,#7c3aed);font:800 15px ui-monospace,Consolas,monospace;letter-spacing:1px;direction:ltr}' +
    '#lifeLock{position:fixed;inset:0;z-index:70;display:grid;place-items:center;text-align:center;color:#fff;font-family:Cairo,system-ui;background:rgba(2,6,23,.9)}#lifeLock b{font:900 46px ui-monospace,Consolas;direction:ltr;display:block}' +
    '#lifeGame{position:fixed;inset:0;z-index:75;background:rgba(2,6,23,.92);touch-action:none}#lifeGame span{position:absolute;font-size:44px;cursor:pointer;user-select:none}#lifeGame i{position:absolute;top:14px;left:0;right:0;text-align:center;color:#fff;font:900 22px Cairo,system-ui;font-style:normal}';
  document.head.appendChild(css);
  var tab = 'me', P = null;
  function toast(m) { if (window.Town && Town.toast) Town.toast(m); else alert(m); }
  function act(a, arg, ok) {
    return call('life_do', { p_act: a, p_arg: arg || {} }).then(function (r) { if (ok) ok(r || {}); return load().then(draw); }).catch(function (e) { toast(errMsg(e)); });
  }
  function mins(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function lockCheck() {
    if (!S) return; var now = Date.now(), d = ts(S.dead_until), j = ts(S.jail_until), el = document.getElementById('lifeLock');
    var on = d > now ? ['🏥', T('اتقتلت — انت في المستشفى', 'You were killed — you are in hospital'), d] : j > now ? ['⛓️', T('انت في السجن', 'You are in jail'), j] : null;
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'lifeLock'; document.body.appendChild(el); }
    el.innerHTML = '<div><div style="font-size:70px">' + on[0] + '</div><h2>' + on[1] + '</h2><p>' + T('هترجع بعد', 'Back in') + '</p><b>' + mins(on[2] - now) + '</b>' +
      (on[0] === '⛓️' ? '<p style="opacity:.75">' + T('السجن أشد عقوبة. اقعد الوقت وبعدها ترجع المدينة.', 'Jail is the hardest punishment. Wait it out, then you are back in town.') + '</p>' : '<p style="opacity:.75">' + T('دكتور في المدينة ممكن يرجّعك بدري.', 'A doctor in the city can bring you back early.') + '</p>') + '</div>';
  }
  setInterval(lockCheck, 1000);
  function stars(n) { return n ? '⭐'.repeat(n) : '—'; }
  function draw() {
    if (!P || !S) { lockCheck(); return; }
    var tabs = [['me', '🪪 ' + T('هويتي', 'Me')], ['job', '💼 ' + T('الشغل', 'Work')], ['law', '⚖️ ' + T('القانون', 'Law')], ['go', '✈️ ' + T('السفر', 'Travel')], ['moral', '🧭 ' + T('اختيارات', 'Choices')], ['home', '🏠 ' + T('بيتي', 'Home')]];
    var h = '<div class="bx"><div style="display:flex;align-items:center;gap:8px"><b style="font-size:19px;flex:1">🪪 ' + T('حياة المدينة', 'City life') + '</b><button class="b g" data-x>✕</button></div>' +
      (LOCAL ? '<p style="color:#fde68a">🧪 ' + T('نسخة تجربة على جهازك (السيرفر لسه ما اتفعّلش).', 'Trial on this device (server not switched on yet).') + '</p>' : '') +
      '<p>🪙 ' + (S.coins || 0) + ' · 💳 ' + (S.visa_coins || 0) + ' · 🧭 ' + T('سمعتك ', 'Karma ') + (S.karma || 0) + ' · 🚨 ' + stars(S.wanted) + ' · 📍 ' + esc(S.city_name || '?') + '</p>' +
      '<div class="tb">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'me') {
      h += S.id_no ? '<div class="idc' + (S.id_forged ? ' f' : '') + '">🪪 ' + T('بطاقة الرقم القومي', 'National ID') + '<br><span style="font-size:20px">' + esc(S.id_name) + '</span><br>№ ' + esc(S.id_no) + (S.id_forged ? '<br>⚠️ ' + T('مزورة — لو اتكشفت تروح المحكمة', 'Forged — if caught, you go to court') : '') + '</div>'
        : '<div class="card"><h4>🪪 ' + T('مفيش بطاقة', 'No ID card') + '</h4><button class="b" data-a="id_make">' + T('اطلع بطاقة (مجاناً)', 'Get an ID (free)') + '</button></div>';
      h += '<div class="card"><h4>🕵️ ' + T('بطاقة مزورة', 'Forged ID') + '</h4><p>' + T('اسم تاني ورقم تاني بـ300. الحكومة والمطار ممكن يكشفوها.', 'Another name and number for 300. The government and the airport may catch it.') + '</p><input data-fn placeholder="' + T('الاسم', 'Name') + '"><button class="b r" data-forge>' + T('زوّر', 'Forge') + '</button></div>';
      h += S.visa_no ? '<div class="vsc">💳 VISA<br>' + esc(String(S.visa_no).replace(/(.{4})/g, '$1 ')) + '<br>' + esc(S.id_name || '') + ' · ' + (S.visa_coins || 0) + ' 🪙</div><div class="card"><input type="number" min="1" data-vn value="100"><button class="b" data-vin>' + T('حط في الفيزا', 'Add to Visa') + '</button><button class="b g" data-vout>' + T('اسحب', 'Withdraw') + '</button><p>' + T('فلوس الفيزا ما بتتسرقش في سرقة البنك، وبتدفع بيها الرخص والسفر.', 'Visa money cannot be stolen in a heist; pay licences and travel with it.') + '</p></div>'
        : '<div class="card"><h4>💳 ' + T('فيزا', 'Visa card') + '</h4><button class="b" data-a="visa_open">' + T('افتح فيزا (50)', 'Open a Visa (50)') + '</button></div>';
      h += '<div class="card"><h4>🛂 ' + T('جواز السفر', 'Passport') + '</h4>' + (S.passport ? '<p>✅ ' + T('معاك', 'You have one') + '</p>' : '<button class="b" data-a="passport" data-v>' + T('اطلع جواز (150)', 'Get a passport (150)') + '</button>') + '</div>';
    } else if (tab === 'job') {
      h += '<p>' + T('شغلانتك: ', 'Your job: ') + '<b>' + (S.job ? JOBS[S.job][0] + ' ' + T(JOBS[S.job][1], JOBS[S.job][2]) : T('مفيش', 'none')) + '</b> · XP ' + (S.job_xp || 0) + '</p>';
      if (S.job && S.job !== 'hitman') h += '<div class="card"><h4>⏱️ ' + T('اشتغل شيفت', 'Work a shift') + '</h4><p>' + T(JOBS[S.job][4], JOBS[S.job][5]) + '</p><button class="b p" data-shift>▶ ' + T('ابدأ الشيفت', 'Start shift') + '</button></div>';
      if (S.job === 'hitman') h += '<div class="card"><h4>🎯 ' + T('العقود', 'Contracts') + '</h4>' + ((S.contracts || []).length ? S.contracts.map(function (k) { return '<p>🎯 ' + esc(k.target) + ' · 🪙' + k.reward + ' <button class="b r" data-k="' + k.id + '">' + T('نفّذ', 'Do it') + '</button></p>'; }).join('') : '<p>' + T('مفيش عقود دلوقتي.', 'No contracts now.') + '</p>') + '<p>' + T('من غير رخصة سلاح ممكن تبقى مطلوب. كل عملية بتسيب أدلة.', 'Without a gun licence you may become wanted. Every job leaves evidence.') + '</p></div>';
      h += Object.keys(JOBS).map(function (k) { var j = JOBS[k]; return '<div class="card"><h4>' + j[0] + ' ' + T(j[1], j[2]) + '</h4><p>' + T(j[4], j[5]) + '</p>' + (S.job === k ? '' : '<button class="b" data-job="' + k + '">' + T('اشتغل', 'Take job') + '</button>') + '</div>'; }).join('');
      h += '<div class="card"><h4>📜 ' + T('اعمل عقد على حد', 'Post a contract') + '</h4><input data-tg placeholder="' + T('اسم اللاعب', 'Player name') + '"> <input type="number" data-rw value="200" style="width:80px"><button class="b r" data-post>' + T('ادفع', 'Pay') + '</button></div>';
    } else if (tab === 'law') {
      h += '<div class="card"><h4>🚨 ' + T('مطلوب: ', 'Wanted: ') + stars(S.wanted) + '</h4><p>' + T('وانت مطلوب البوليس ممكن يمسكك في أي لحظة. السفر لدولة تانية بيمسح ده.', 'While wanted the police may catch you anytime. Travelling abroad clears it.') + '</p></div>';
      h += '<div class="card"><h4>📋 ' + T('الرخص', 'Licences') + '</h4><p>🔫 ' + T('سلاح', 'Gun') + ': ' + (S.lic_gun ? '✅' : '<button class="b" data-lic="gun">500</button>') + ' · 🏪 ' + T('محل', 'Shop') + ': ' + (S.lic_shop ? '✅' : '<button class="b" data-lic="shop">300</button>') + '</p><p>' + T('محل من غير رخصة = المفتش بيقفلك وتروح المحكمة.', 'A shop without a licence = the inspector closes you and you go to court.') + '</p></div>';
      var open = (S.cases || []).filter(function (c) { return c.status === 'open'; });
      h += '<div class="card"><h4>⚖️ ' + T('المحكمة', 'Court') + '</h4>' + (open.length ? open.map(function (c) {
        return '<p><b>' + esc(crimeName(c.crime)) + '</b> — ' + T('الأدلة: ', 'Evidence: ') + (c.evidence || []).map(evName).join('، ') + '</p><button class="b" data-ct="' + c.id + '" data-pk="confess">' + T('اعترف (نص العقوبة)', 'Confess (half sentence)') + '</button><button class="b p" data-ct="' + c.id + '" data-pk="lawyer">' + T('محامي (150)', 'Lawyer (150)') + '</button><button class="b r" data-ct="' + c.id + '" data-pk="deny">' + T('أنكر', 'Deny') + '</button>';
      }).join('<hr style="border-color:#334155">') : '<p>' + T('مفيش قضايا عليك.', 'No cases against you.') + '</p>') +
        (S.cases || []).filter(function (c) { return c.status !== 'open'; }).slice(0, 4).map(function (c) { return '<p style="opacity:.6">' + esc(crimeName(c.crime)) + ' → ' + esc(c.status === 'fled' ? T('هربت برا البلد', 'fled abroad') : c.verdict || c.status) + '</p>'; }).join('') + '</div>';
    } else if (tab === 'go') {
      h += '<p>' + T('سافر لمدينة تانية (دولة تانية). اللي عملته هنا ما يقدرش يلحقك هناك.', 'Travel to another city (another country). What you did here cannot follow you.') + '</p>' + (S.passport ? '' : '<p style="color:#fca5a5">' + T('محتاج جواز سفر الأول (من «هويتي»).', 'Get a passport first (in "Me").') + '</p>');
      // V04 10/12: three cities only — the secret city (1), Aser City (11), Legacy City (12)
      var KEEPC = { 1: T('المدينة السرية', 'Secret city'), 11: T('مدينة آسر', 'Aser City'), 12: T('مدينة ليجاسي', 'Legacy City') };
      h += (S.cities || []).filter(function (c) { return c.id !== S.at_city && KEEPC[c.id]; }).map(function (c) { c = Object.assign({}, c, { name: KEEPC[c.id] }); return '<div class="card"><h4>📍 ' + esc(c.name) + '</h4><button class="b p" data-tr="' + c.id + '" data-md="plane">✈️ ' + T('طيارة 200', 'Plane 200') + '</button><button class="b" data-tr="' + c.id + '" data-md="car">🚗 ' + T('عربيتك 80 بنزين', 'Your car 80 fuel') + '</button></div>'; }).join('') +
        '<div class="card"><h4>🏗️ ' + T('المدن الجديدة', 'New cities') + '</h4><p>' + T('كل مدينة جديدة أرض فاضية بطابع خاص (ساحلية، صحراوية، جليدية، غابة، جبلية، مستقبلية): اشتري أرض وابني عليها.', 'Every new city is empty land with its own theme (seaside, desert, snow, forest, mountain, future): buy a plot and build.') + '</p><a class="b p" style="display:inline-block;text-decoration:none" href="land.html' + (S.at_city > 1 ? '?city=' + S.at_city : '') + '">🗺️ ' + T('روح المدن الجديدة', 'Go to the new cities') + '</a> <a class="b" style="display:inline-block;text-decoration:none" href="land.html?found=1">➕ ' + T('أسّس مدينة', 'Found a city') + '</a></div>';
    } else if (tab === 'moral') {
      var m = MORAL[Math.floor(Date.now() / 18e5) % MORAL.length];
      h += '<div class="card"><h4>🧭 ' + T(m[0], m[1]) + '</h4><button class="b" data-mr="good">😇 ' + T(m[2], m[3]) + '</button><button class="b r" data-mr="bad">😈 ' + T(m[4], m[5]) + '</button><p>' + T('اختياراتك بتغيّر سمعتك: السمعة الوحشة بتخلي البوليس يشك فيك والقاضي يقسى عليك، والحلوة بتفتحلك شغل أحسن.', 'Your choices change your karma: bad karma makes police suspicious and judges harsh; good karma opens better jobs.') + '</p></div>';
    } else if (tab === 'home') {
      // V02 (10/12): this upgrade now really grows your 3D house — each level adds one stage on top of your streak stage.
      // The house style is the one you picked in the phone's 🏠 House app (one style system, not two).
      var w = (window.Town && Town.wallet && Town.wallet()) || {}, hp = w.house_path || 'classic', lv = S.home_level || 0;
      h += '<p>' + T('كل تطوير بيكبّر بيتك في المدينة مرحلة زيادة فوق مرحلة الستريك (لحد آخر مرحلة).', 'Every upgrade grows your town house one stage above your streak stage (up to the last stage).') + '</p>';
      h += '<div class="card"><h4>🏠 ' + T('بيتك', 'Your house') + ' · ' + esc(hp) + ' · ' + T('تطوير ', 'upgrades ') + lv + '/5</h4>' +
        (lv < 5 ? '<button class="b p" data-hu>⬆️ ' + T('طوّر', 'Upgrade') + ' (' + 250 * (lv + 1) + ' 🪙)</button>' : '<p>✅ ' + T('وصلت لأعلى تطوير', 'Fully upgraded') + '</p>') +
        '<button class="b" data-hstyle>🎨 ' + T('غيّر شكل البيت', 'Change house style') + '</button></div>';
      // V2.13: every stage also adds a Blender yard piece (houseup.js) — show the whole ladder
      var HS = window.DSHouseStages || [];
      if (HS.length) { h += '<div class="card"><h4>🏡 ' + T('كل مرحلة بتضيف إيه', 'What each stage adds') + '</h4>'; for (var si = 1; si < HS.length; si++) h += '<p>' + (si <= lv ? '✅' : '🔒') + ' ' + si + ' · ' + T(HS[si].ar, HS[si].en) + (si <= lv ? '' : ' (' + 250 * si + ' 🪙)') + '</p>'; h += '</div>'; }
    }
    P.innerHTML = h + '</div>';
    var q = function (s) { return P.querySelectorAll(s); };
    P.querySelector('[data-x]').onclick = close;
    q('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); draw(); }; });
    q('[data-a]').forEach(function (b) { b.onclick = function () { act(b.getAttribute('data-a'), { visa: !!S.visa_no && (S.visa_coins || 0) >= 150 && b.hasAttribute('data-v') }); }; });
    var f = P.querySelector('[data-forge]'); if (f) f.onclick = function () { var n = P.querySelector('[data-fn]').value.trim(); if (n.length < 2) return; act('id_forge', { name: n }); };
    var vn = function () { return Math.max(1, parseInt(P.querySelector('[data-vn]').value, 10) || 0); };
    var vi = P.querySelector('[data-vin]'); if (vi) vi.onclick = function () { act('visa_in', { n: vn() }); };
    var vo = P.querySelector('[data-vout]'); if (vo) vo.onclick = function () { act('visa_out', { n: vn() }); };
    q('[data-job]').forEach(function (b) { b.onclick = function () { act('job_take', { job: b.getAttribute('data-job') }); }; });
    var sh = P.querySelector('[data-shift]'); if (sh) sh.onclick = function () { shift(JOBS[S.job][3]); };
    q('[data-k]').forEach(function (b) { b.onclick = function () { if (!confirm(T('متأكد؟ ده هيخليك مطلوب وهيسيب أدلة.', 'Sure? You will be wanted and leave evidence.'))) return; act('contract_do', { id: +b.getAttribute('data-k') }, function (r) { toast('🎯 +' + (r.pay || 0) + ' · ' + T('أدلة: ', 'evidence: ') + ((r.evidence || []).map(evName).join('، ') || T('ولا حاجة', 'none'))); }); }; });
    var po = P.querySelector('[data-post]'); if (po) po.onclick = function () { act('contract_post', { target: P.querySelector('[data-tg]').value.trim(), reward: +P.querySelector('[data-rw]').value }, function () { toast(T('العقد نزل للقتلة المأجورين.', 'Contract posted.')); }); };
    q('[data-lic]').forEach(function (b) { b.onclick = function () { act('lic', { kind: b.getAttribute('data-lic'), visa: (S.visa_coins || 0) >= 500 }); }; });
    q('[data-ct]').forEach(function (b) { b.onclick = function () { act('court', { id: +b.getAttribute('data-ct'), pick: b.getAttribute('data-pk') }, function (r) { toast(r.guilty ? '⚖️ ' + T('مذنب — غرامة ', 'Guilty — fine ') + r.fine + (r.jail ? T(' وسجن ', ' and jail ') + r.jail + T(' دقيقة', ' min') : '') : '⚖️ ' + T('براءة!', 'Not guilty!')); }); }; });
    q('[data-tr]').forEach(function (b) { b.onclick = function () { act('travel', { city: +b.getAttribute('data-tr'), mode: b.getAttribute('data-md') }, function (r) { toast(r.ok === false ? '🛂 ' + T('المطار كشف البطاقة المزورة!', 'The airport caught your forged ID!') : '✈️ ' + T('وصلت ', 'Arrived in ') + (r.city || '')); }); }; });
    q('[data-mr]').forEach(function (b) { b.onclick = function () { act('moral', { pick: b.getAttribute('data-mr') }, function () { toast(b.getAttribute('data-mr') === 'good' ? '😇 +5' : '😈 −5 · +40🪙'); }); }; });
    var hu = P.querySelector('[data-hu]'); if (hu) hu.onclick = function () {
      hu.disabled = true;   // one tap = one upgrade (double taps used to pay twice)
      var up = function () { return act('home_up', {}, function () { toast('🏠⬆️ ' + T('بيتك اتطوّر!', 'Your house grew!')); }).then(function () { if (window.Town && Town.refreshWorld) Town.refreshWorld(); }); };
      if (S.home_path) up(); else act('home_path', { path: 'classic' }).then(up);   // the server needs a path before the first upgrade
    };
    var hs = P.querySelector('[data-hstyle]'); if (hs) hs.onclick = function () { close && close(); if (window.Town && Town.phoneApp) Town.phoneApp('house'); };
    lockCheck();
  }
  function crimeName(c) { return { murder: T('قتل', 'Murder'), wanted: T('مطلوب للبوليس', 'Wanted by police'), no_licence: T('محل من غير رخصة', 'Shop without licence'), forged_id: T('بطاقة مزورة', 'Forged ID') }[c] || c; }
  function evName(e) { return { witness: T('شاهد', 'witness'), camera: T('كاميرا', 'camera'), fingerprints: T('بصمات', 'fingerprints'), police_report: T('محضر', 'police report'), inspector_report: T('تقرير المفتش', 'inspector report'), goods: T('البضاعة', 'goods'), airport_scan: T('جهاز المطار', 'airport scan'), id_card: T('البطاقة', 'the card') }[e] || e; }
  // the shift mini-game: 10 seconds, tap what pops up (the score is capped on the server)
  function shift(icon) {
    var g = document.createElement('div'), hit = 0, end = Date.now() + 10000; g.id = 'lifeGame'; g.innerHTML = '<i></i>'; document.body.appendChild(g);
    function pop() {
      if (!g.parentNode) return; var left = end - Date.now(); g.querySelector('i').textContent = '⏱️ ' + Math.ceil(left / 1000) + ' · ✅ ' + hit;
      if (left <= 0) { g.remove(); act('shift', { score: Math.min(10, hit) }, function (r) { toast(r.msg === 'inspector' ? '🧾 ' + T('المفتش قفل المحل — عندك قضية في المحكمة!', 'The inspector closed your shop — you have a court case!') : '💰 +' + (r.pay || 0) + (r.caught ? ' · 🚔 ' + T('البوليس مسكك! روح المحكمة.', 'Police caught you! Go to court.') : '')); }); return; }
      var s = document.createElement('span'); s.textContent = icon; s.style.left = (10 + Math.random() * 75) + '%'; s.style.top = (15 + Math.random() * 70) + '%';
      s.onpointerdown = function () { hit++; s.remove(); }; g.appendChild(s); setTimeout(function () { s.remove(); }, 900); setTimeout(pop, 650);
    }
    pop();
  }
  function open() { if (P) return; P = document.createElement('div'); P.id = 'lifeP'; P.dir = EN() ? 'ltr' : 'rtl'; P.onclick = function (e) { if (e.target === P) close(); }; document.body.appendChild(P); P.innerHTML = '<div class="bx">…</div>'; load().then(draw).catch(function (e) { P.innerHTML = '<div class="bx"><p>' + errMsg(e) + '</p><button class="b g" data-x>✕</button></div>'; P.querySelector('[data-x]').onclick = close; }); }
  function close() { if (P) P.remove(); P = null; }
  function addBtn() {
    var br = document.querySelector('#hud .br'); if (!br || document.getElementById('lifeBtn')) return !!br;
    var b = document.createElement('button'); b.className = 'hb'; b.id = 'lifeBtn'; b.type = 'button'; b.setAttribute('aria-label', 'City life'); b.title = T('حياة المدينة', 'City life'); b.textContent = '🪪'; b.onclick = open;
    br.insertBefore(b, br.firstChild); return true;
  }
  var tries = 0; (function wait() { if (!addBtn() && tries++ < 60) setTimeout(wait, 500); })();
  load().then(function () { lockCheck(); if (S && S.home_level > 0 && window.Town && Town.refreshWorld) setTimeout(function () { Town.refreshWorld(); }, 1500); }).catch(function () {});   // V02: redraw the town once so bought house stages show · if you were killed or jailed, the town shows it the moment you come back
  setInterval(function () { if (!P) load().then(lockCheck).catch(function () {}); }, 30000);
  window.DSLife = { open: open, reload: function () { return load().then(draw); } };
  // V02: extra house stages bought in 🪪 → home; the 3D town adds them to the owner's streak stage
  window.DS_houseBoost = function (name) { var me = window.Town && Town.myName && Town.myName(); return S && me && name && String(name).toLowerCase() === String(me).toLowerCase() ? Math.max(0, Math.min(5, S.home_level || 0)) : 0; };
})();
