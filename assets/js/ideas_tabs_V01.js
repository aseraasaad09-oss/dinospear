// DINOSPEAR ideas tabs V01 — القوايم: الأسامي • الأفكار • الأحداث • الأشهر • الأدمن (موجود / ممكن / هيتعمل) • الأصحاب (إضافة بالـID + شات)
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return en ? a : b; };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var CFG = window.ASER || {};
  var sb = (window.supabase && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
  var user = null, isAdm = false;

  // ---------- built-in calendar (used when the admin has not added events yet) ----------
  var WEEK = [
    ['🪙', 'Double coins weekend in the 3D Town', 'ويك إند الكوينات الدبل في المدينة 3D'],
    ['🏍️', 'Fuel week in MOTOR BIKE: bigger ⛽ cans', 'أسبوع البنزين في MOTOR BIKE: جراكن ⛽ أكبر'],
    ['👹', 'Boss rush in SHADOW DASH', 'أسبوع الزعما في SHADOW DASH'],
    ['🔪', 'KILLER KILLER WARS night', 'ليلة KILLER KILLER WARS'],
    ['🧟', 'Zombie hunt in ZOMBIE MARS', 'صيد الزومبي في ZOMBIE MARS'],
    ['📖', 'Story week in THE TEXT', 'أسبوع الحكايات في THE TEXT'],
    ['🏆', 'Top players week: most likes win ⭐', 'أسبوع الأبطال: الأكتر لايكات يكسب ⭐'],
    ['🎲', 'Board games night', 'ليلة ألعاب الطاولة']
  ];
  var MONTHS = [
    ['January', 'يناير', '❄️', 'Snow month: winter town', 'شهر التلج: المدينة شتوي'],
    ['February', 'فبراير', '💌', 'Friends month: play with a friend', 'شهر الأصحاب: العب مع صاحبك'],
    ['March', 'مارس', '🌱', 'Spring farm month', 'شهر المزرعة والربيع'],
    ['April', 'أبريل', '🥚', 'Egg hunt in every game', 'صيد البيض في كل الألعاب'],
    ['May', 'مايو', '🏁', 'Racing month (MOTOR BIKE)', 'شهر السباق (MOTOR BIKE)'],
    ['June', 'يونيو', '🏖️', 'Summer beach month', 'شهر الصيف والبحر'],
    ['July', 'يوليو', '🦖', 'Dino month: the big DINOSPEAR event', 'شهر الديناصور: حدث DINOSPEAR الكبير'],
    ['August', 'أغسطس', '🚀', 'Space month (Mars)', 'شهر الفضاء (المريخ)'],
    ['September', 'سبتمبر', '🎒', 'Back to school: quiz month', 'شهر المدارس: مسابقات'],
    ['October', 'أكتوبر', '🎃', 'Spooky month: zombies & hide-and-seek', 'شهر الرعب: زومبي واستغماية'],
    ['November', 'نوفمبر', '🍂', 'Builders month: best house wins', 'شهر البنّايين: أحلى بيت يكسب'],
    ['December', 'ديسمبر', '🎉', 'End-of-year party + awards', 'حفلة آخر السنة + الجوايز']
  ];
  function weekNo(d) { var s = new Date(d.getFullYear(), 0, 1); return Math.floor((d - s) / 6048e5); }
  function fmt(t) { try { return new Date(t).toLocaleDateString(en ? 'en-GB' : 'ar-EG', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return ''; } }

  // ---------- tabs ----------
  var TABS = [['name', '🏷️', 'Names', 'الأسامي'], ['idea', '💡', 'Ideas', 'الأفكار'], ['events', '🎉', 'Events', 'الأحداث'], ['months', '📅', 'Months', 'الأشهر'], ['admin', '🛡️', 'Admin', 'الأدمن'], ['friends', '💬', 'Friends', 'الأصحاب']];
  var css = el('style');
  css.textContent = '.xtabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.xtabs button{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--deep);color:var(--text);font:800 14px var(--body);cursor:pointer}.xtabs button[aria-pressed=true]{background:var(--gold);color:var(--ink);border-color:var(--gold)}' +
    '.xp{display:grid;gap:10px;overflow:auto;flex:1;min-height:0;align-content:start}.xsub{display:flex;gap:6px;flex-wrap:wrap}.xsub button{border:1px solid var(--line);background:var(--deep);color:var(--text);border-radius:99px;min-height:38px;padding:0 14px;font:800 13px var(--body);cursor:pointer}.xsub button[aria-pressed=true]{border-color:var(--gold);color:var(--gold)}' +
    '.xc{background:var(--deep);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;gap:4px}.xc.now{border:2px solid var(--gold);box-shadow:0 0 0 3px rgba(255,208,64,.15)}.xc b{font-size:16px}.xc small{color:var(--muted)}.xh{margin:4px 2px 0;font-weight:800;color:var(--gold)}' +
    '.xrow{display:flex;gap:6px}.xrow input{flex:1;min-width:0;border-radius:12px;border:1px solid var(--line);background:var(--deep);color:var(--text);font:700 16px var(--body);padding:10px 12px}.xbtn{border:0;border-radius:12px;background:var(--gold);color:var(--ink);font:800 14px var(--body);padding:0 16px;min-height:44px;cursor:pointer}.xbtn.g{background:var(--deep);color:var(--text);border:1px solid var(--line)}' +
    '.xid{font-family:var(--disp);font-size:34px;letter-spacing:4px;color:var(--ice);direction:ltr}.xf{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer}.xf .u{background:var(--bad);color:#fff;border-radius:99px;padding:0 8px;font-size:12px}' +
    '.xchat{display:grid;gap:6px;max-height:340px;overflow:auto;padding:4px}.xm{max-width:80%;padding:8px 12px;border-radius:14px;background:var(--panel);border:1px solid var(--line);justify-self:start;overflow-wrap:anywhere}.xm.me{justify-self:end;background:#2a2200;border-color:var(--gold)}.xm small{display:block;color:var(--muted);font-size:11px}' +
    '@media (min-width:600px){.xtabs{grid-template-columns:repeat(6,1fr)}}';
  document.head.appendChild(css);

  var oldSeg = document.querySelector('.seg3'), list = $('list');
  if (!oldSeg || !list) return;
  var bar = el('div', 'xtabs'); bar.setAttribute('role', 'tablist');
  var panel = el('div', 'xp'); panel.hidden = true;
  oldSeg.hidden = true; oldSeg.parentNode.insertBefore(bar, oldSeg); list.parentNode.insertBefore(panel, list.nextSibling);
  var cur = 'idea';
  TABS.forEach(function (t) {
    var b = el('button', null, t[1] + ' ' + T(t[2], t[3])); b.type = 'button'; b.setAttribute('data-x', t[0]);
    b.onclick = function () { show(t[0]); }; bar.appendChild(b);
  });
  function show(k) {
    cur = k; try { localStorage.setItem('ds_ideas_tab', k); } catch (e) {}
    [].forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-x') === k); });
    var native = k === 'idea' || k === 'name';
    list.hidden = !native; panel.hidden = native;
    if (native) { var nb = oldSeg.querySelector('[data-k="' + k + '"]'); if (nb) nb.click(); return; }
    panel.innerHTML = ''; if (frCh && k !== 'friends') { try { frCh.unsubscribe(); } catch (e) {} frCh = null; }
    ({ events: events, months: months, admin: admin, friends: friends })[k]();
  }

  // ---------- events ----------
  function getEvents() {
    if (!sb) return Promise.resolve([]);
    return sb.from('site_events').select('*').eq('hidden', false).order('starts_at').limit(50).then(function (r) { return r.error ? [] : (r.data || []); }, function () { return []; });
  }
  function events() {
    var now = new Date(), w = weekNo(now);
    panel.appendChild(el('p', 'xh', '🎉 ' + T('This week', 'حدث الأسبوع ده')));
    var e = WEEK[w % WEEK.length], c = el('div', 'xc now');
    c.appendChild(el('b', null, e[0] + ' ' + T(e[1], e[2])));
    var end = new Date(now); end.setDate(now.getDate() + (7 - now.getDay()));
    c.appendChild(el('small', null, T('Until ', 'لحد ') + fmt(end))); panel.appendChild(c);
    var box = el('div', 'xp'); panel.appendChild(box);
    getEvents().then(function (rows) {
      if (rows.length) {
        box.appendChild(el('p', 'xh', '📣 ' + T('Events from the admin', 'أحداث من الأدمن')));
        rows.forEach(function (r) {
          var d = el('div', 'xc' + (new Date(r.starts_at) <= now && new Date(r.ends_at) >= now ? ' now' : ''));
          d.appendChild(el('b', null, (en ? r.title_en || r.title_ar : r.title_ar || r.title_en) || ''));
          var body = en ? r.body_en || r.body_ar : r.body_ar || r.body_en; if (body) d.appendChild(el('span', null, body));
          d.appendChild(el('small', null, fmt(r.starts_at) + ' → ' + fmt(r.ends_at) + (r.repeat && r.repeat !== 'none' ? ' · ' + (r.repeat === 'weekly' ? T('every week', 'كل أسبوع') : T('every month', 'كل شهر')) : '')));
          box.appendChild(d);
        });
      }
      box.appendChild(el('p', 'xh', '🗓️ ' + T('Next weeks', 'الأسابيع الجاية')));
      for (var i = 1; i <= 4; i++) {
        var x = WEEK[(w + i) % WEEK.length], s = new Date(now); s.setDate(now.getDate() + 7 * i - now.getDay());
        var d2 = el('div', 'xc'); d2.appendChild(el('b', null, x[0] + ' ' + T(x[1], x[2]))); d2.appendChild(el('small', null, T('From ', 'من ') + fmt(s))); box.appendChild(d2);
      }
      if (isAdm) box.appendChild(el('p', 'small', T('Admin: add or hide events from the Events panel on the home page.', 'للأدمن: تضيف أو تخبّي أحداث من لوحة الأحداث في الصفحة الرئيسية.')));
    });
  }

  // ---------- months ----------
  function months() {
    var m = new Date().getMonth();
    panel.appendChild(el('p', 'xh', '📅 ' + T('One big event every month', 'كل شهر حدث كبير')));
    getEvents().then(function (rows) {
      var monthly = rows.filter(function (r) { return r.repeat === 'monthly'; });
      for (var i = 0; i < 12; i++) {
        var k = (m + i) % 12, M = MONTHS[k], c = el('div', 'xc' + (i === 0 ? ' now' : ''));
        c.appendChild(el('b', null, M[2] + ' ' + T(M[0], M[1]) + (i === 0 ? T(' — now', ' — دلوقتي') : '')));
        c.appendChild(el('span', null, T(M[3], M[4])));
        if (i === 0) monthly.forEach(function (r) { c.appendChild(el('small', null, '📣 ' + ((en ? r.title_en || r.title_ar : r.title_ar || r.title_en) || ''))); });
        panel.appendChild(c);
      }
    });
  }

  // ---------- admin: موجود / ممكن / هيتعمل ----------
  var admSub = 'exists';
  function admin() {
    var sub = el('div', 'xsub'), box = el('div', 'xp');
    [['exists', '✅', 'In the game', 'اللي موجود'], ['maybe', '🤔', 'Maybe', 'اللي ممكن'], ['yes', '⭐', 'Will be made', 'اللي هيتعمل']].forEach(function (s) {
      var b = el('button', null, s[1] + ' ' + T(s[2], s[3])); b.type = 'button'; b.setAttribute('aria-pressed', admSub === s[0]);
      b.onclick = function () { admSub = s[0]; show('admin'); }; sub.appendChild(b);
    });
    panel.appendChild(sub); panel.appendChild(box);
    if (!sb) { box.appendChild(el('p', 'empty', T('Offline.', 'مفيش نت.'))); return; }
    Promise.all([sb.rpc('board', { p_kind: 'idea' }), sb.rpc('board', { p_kind: 'name' })]).then(function (r) {
      var all = (r[0].data || []).map(function (p) { p.kind = 'idea'; return p; }).concat((r[1].data || []).map(function (p) { p.kind = 'name'; return p; }));
      var L = all.filter(function (p) { return p.status === admSub; }).sort(function (a, b) { return b.likes - a.likes; });
      box.appendChild(el('p', 'small', L.length + ' ' + T('items', 'حاجة') + (isAdm ? T(' · change marks from the Ideas / Names lists', ' · غيّر العلامة من قايمة الأفكار أو الأسامي') : '')));
      if (!L.length) box.appendChild(el('p', 'empty', T('Nothing here yet.', 'لسه مفيش حاجة هنا.')));
      L.forEach(function (p) {
        var c = el('div', 'xc'); c.appendChild(el('b', null, (p.kind === 'name' ? '🏷️ ' : '💡 ') + p.body));
        c.appendChild(el('small', null, '👤 ' + (p.author || '?') + ' · ❤️ ' + p.likes)); box.appendChild(c);
      });
    });
  }

  // ---------- friends: add by ID + chat ----------
  var chatWith = null, chatTimer = 0;
  function sqlMissing(e) { return e && /function|does not exist|schema cache/i.test(e.message || ''); }
  function errTxt(e) {
    var m = (e && (e.message || e.code)) || '';
    return /NO_PLAYER/.test(m) ? T('No player has this ID.', 'مفيش لاعب بالـID ده.') : /SELF/.test(m) ? T("That's your own ID 🙂", 'ده الـID بتاعك 🙂') : /NOT_FRIEND/.test(m) ? T('Add them as a friend first.', 'ضيفه صاحب الأول.') : /SLOW/.test(m) ? T('Slow down a little.', 'براحة شوية.') : /BAD_MSG/.test(m) ? T('1 to 300 letters, no < or >.', 'من 1 لـ 300 حرف ومن غير < أو >.') : /LIMIT/.test(m) ? T('Friends list is full.', 'قايمة الأصحاب مليانة.') : sqlMissing(e) ? T('Friends are coming soon (the admin must run SQL v07).', 'الأصحاب قريب (الأدمن لازم يشغّل SQL v07).') : T('Something went wrong.', 'حصلت مشكلة.');
  }
  // V02 📷 friend QR: my ID as a QR (scan → app/friend.html adds me) + «ادخل معاه» while a friend is in a game
  var frCh = null, frOn = {}, frLoad = null;
  function loadLocalQR(cb) { if (window.DSLocal) return cb(); var s = document.createElement('script'); s.src = '../assets/js/ds_local.js?v=V03'; s.onload = cb; document.head.appendChild(s); }
  function friendUrl(code) { return new URL('friend.html#c=' + code, location.href).href; }
  function scanQR(done, fail) {
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail(T('Open your phone camera and point it at the QR.', 'افتح كاميرا التليفون ووجّهها على الكود.'));
    var wrap = el('div', 'xc'), v = document.createElement('video'), stop = el('button', 'xbtn g', T('Stop', 'وقّف')); stop.type = 'button';
    v.playsInline = true; v.muted = true; v.style.cssText = 'width:100%;border-radius:12px;background:#000'; wrap.appendChild(v); wrap.appendChild(stop); panel.insertBefore(wrap, panel.firstChild);
    var det = new BarcodeDetector({ formats: ['qr_code'] }), st = null, off = false;
    function end() { off = true; try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} wrap.remove(); }
    stop.onclick = end;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) { st = s; v.srcObject = s; return v.play(); }).then(function tick() {
      if (off) return; det.detect(v).then(function (r) { var t = r && r[0] && r[0].rawValue; var m = t && /[#&?]c=(\d{6})/.exec(t); if (m) { end(); done(m[1]); } else setTimeout(tick, 300); }, function () { setTimeout(tick, 500); });
    }).catch(function () { end(); fail(T('The camera is blocked. Allow it, or use the phone camera app.', 'الكاميرا مقفولة. اسمح بيها، أو استخدم كاميرا التليفون.')); });
  }
  function friends() {
    clearInterval(chatTimer);
    if (!user || !sb) { panel.appendChild(el('p', 'need', T('Make an account in the city first, then you can add friends.', 'اعمل حساب في المدينة الأول، وبعدين تقدر تضيف أصحاب.'))); return; }
    if (chatWith) return chat();
    var me = el('div', 'xc'); me.appendChild(el('small', null, T('Your ID — send it to your friend', 'الـID بتاعك — ابعته لصاحبك')));
    var idT = el('div', 'xid', '······'); me.appendChild(idT); panel.appendChild(me);
    var msg = el('p', 'status');
    sb.rpc('my_player_code').then(function (r) {
      if (r.error) { idT.textContent = '—'; msg.textContent = errTxt(r.error); msg.className = 'status err'; return; }
      idT.textContent = r.data; idT.style.cursor = 'pointer'; idT.title = T('Copy', 'انسخ');
      idT.onclick = function () { try { navigator.clipboard.writeText(r.data); msg.textContent = T('Copied ✓', 'اتنسخ ✓'); msg.className = 'status ok'; } catch (e) {} };
      try { localStorage.setItem('ds_my_code', r.data); } catch (e) {}
      // 📷 my QR: whoever scans it becomes my friend
      var q = el('div'); q.style.cssText = 'display:grid;gap:6px;justify-items:center;margin-top:6px';
      var cv = document.createElement('canvas'); cv.style.cssText = 'width:min(210px,60vw);height:auto;image-rendering:pixelated;background:#fff;border-radius:12px;padding:8px';
      q.appendChild(cv); q.appendChild(el('small', null, T('Your friend scans this QR (with the phone camera or 📷 below) and you become friends.', 'صاحبك يمسح الكود ده (بكاميرا التليفون أو بزرار 📷 تحت) وتبقوا أصحاب على طول.')));
      var sh = el('button', 'xbtn g', '🔗 ' + T('Share my friend link', 'ابعت لينك الصحوبية')); sh.type = 'button';
      sh.onclick = function () { var u = friendUrl(r.data); if (navigator.share) navigator.share({ title: 'DINOSPEAR', text: T('Add me on DINOSPEAR', 'ضيفني في DINOSPEAR'), url: u }).catch(function () {}); else { try { navigator.clipboard.writeText(u); msg.textContent = T('Link copied ✓', 'اللينك اتنسخ ✓'); msg.className = 'status ok'; } catch (e) {} } };
      q.appendChild(sh); me.appendChild(q);
      loadLocalQR(function () { try { DSLocal.QR.draw(cv, friendUrl(r.data), 5); } catch (e) { cv.remove(); } });
    });
    // a friend link opened before signing in → add it now
    var pend = null; try { pend = localStorage.getItem('ds_add_friend'); localStorage.removeItem('ds_add_friend'); } catch (e) {}
    if (pend && /^\d{6}$/.test(pend)) setTimeout(function () { inp.value = pend; f.requestSubmit ? f.requestSubmit() : f.onsubmit({ preventDefault: function () {} }); }, 400);
    var f = el('form', 'xrow'), inp = el('input'); inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = T("Friend's ID (6 numbers)", 'ID صاحبك (6 أرقام)'); inp.setAttribute('aria-label', inp.placeholder);
    var add = el('button', 'xbtn', T('Add', 'ضيف')); f.appendChild(inp); f.appendChild(add);
    f.onsubmit = function (ev) {
      ev.preventDefault(); var c = inp.value.replace(/\D/g, ''); if (c.length !== 6) { msg.textContent = T('The ID is 6 numbers.', 'الـID 6 أرقام.'); msg.className = 'status err'; return; }
      sb.rpc('friend_add_code', { p_code: c }).then(function (r) {
        if (r.error) { msg.textContent = errTxt(r.error); msg.className = 'status err'; return; }
        inp.value = ''; msg.textContent = T('Added ', 'اتضاف ') + r.data + ' ✓'; msg.className = 'status ok'; load();
      });
    };
    panel.appendChild(el('p', 'xh', '➕ ' + T('Add a friend by ID', 'ضيف صاحب بالـID'))); panel.appendChild(f);
    var sc = el('button', 'xbtn', '📷 ' + T("Scan your friend's QR", 'امسح كود صاحبك')); sc.type = 'button'; sc.style.width = '100%';
    sc.onclick = function () { scanQR(function (c) { inp.value = c; f.requestSubmit ? f.requestSubmit() : f.onsubmit({ preventDefault: function () {} }); }, function (t) { msg.textContent = t; msg.className = 'status'; }); };
    panel.appendChild(sc); panel.appendChild(msg);
    panel.appendChild(el('p', 'xh', '👥 ' + T('Your friends', 'أصحابك')));
    var box = el('div', 'xp'); panel.appendChild(box);
    function load() {
      sb.rpc('my_friends_code').then(function (r) {
        box.innerHTML = '';
        if (r.error) { box.appendChild(el('p', 'empty', errTxt(r.error))); return; }
        if (!(r.data || []).length) box.appendChild(el('p', 'empty', T('No friends yet. Add one by ID ☝️', 'لسه مفيش أصحاب. ضيف واحد بالـID ☝️')));
        (r.data || []).forEach(function (p) {
          var c = el('div', 'xc xf'); c.tabIndex = 0;
          var l = el('div'); l.appendChild(el('b', null, '💬 ' + p.name)); l.appendChild(el('small', null, ' #' + p.code)); c.appendChild(l);
          if (p.unread) c.appendChild(el('span', 'u', String(p.unread)));
          var on = frOn[p.code];
          if (on && on.r && on.u) {
            var j = el('a', 'xbtn', '🎮 ' + T('Join', 'ادخل معاه') + (on.t ? ' · ' + on.t : '')); j.href = new URL(on.u, location.origin).href + '#join=' + encodeURIComponent(on.r);
            j.style.cssText = 'text-decoration:none;background:#22c55e;color:#04210f;white-space:nowrap'; j.onclick = function (ev) { ev.stopPropagation(); };
            c.appendChild(j);
          }
          c.onclick = c.onkeydown = function (ev) { if (ev.type === 'keydown' && ev.key !== 'Enter') return; chatWith = p; show('friends'); };
          box.appendChild(c);
        });
      });
    }
    load(); frLoad = load;
    // who of my friends is in a game right now
    if (!frCh) try {
      frCh = sb.channel('ds-friends', { config: { presence: { key: 'v' + Math.random().toString(36).slice(2), enabled: true } } });   // listen-only: presence must be switched on
      frCh.on('presence', { event: 'sync' }, function () { var st = frCh.presenceState(), m = {}; Object.keys(st).forEach(function (k) { var x = st[k] && st[k][st[k].length - 1]; if (x && x.u && /^\/[\w\/.\-]*$/.test(x.u)) m[k] = x; }); var was = JSON.stringify(frOn); frOn = m; if (cur === 'friends' && !chatWith && was !== JSON.stringify(m) && frLoad) frLoad(); });
      frCh.subscribe();
    } catch (e) {}
  }
  function chat() {
    var p = chatWith, head = el('div', 'xrow'), back = el('button', 'xbtn g', T('← Back', 'رجوع →')); back.type = 'button';
    back.onclick = function () { chatWith = null; show('friends'); };
    head.appendChild(back); head.appendChild(el('b', 'xh', '💬 ' + p.name + ' #' + p.code)); panel.appendChild(head);
    var log = el('div', 'xchat'); log.setAttribute('aria-live', 'polite'); panel.appendChild(log);
    var f = el('form', 'xrow'), inp = el('input'); inp.maxLength = 300; inp.placeholder = T('Write a message…', 'اكتب رسالة…'); inp.setAttribute('aria-label', inp.placeholder); inp.dir = 'auto';
    f.appendChild(inp); f.appendChild(el('button', 'xbtn', T('Send', 'ابعت'))); panel.appendChild(f);
    var msg = el('p', 'status'); panel.appendChild(msg);
    var last = '';
    function load() {
      if (cur !== 'friends' || chatWith !== p) { clearInterval(chatTimer); return; }
      sb.rpc('dm_with', { p_code: p.code }).then(function (r) {
        if (r.error) { msg.textContent = errTxt(r.error); msg.className = 'status err'; return; }
        var sig = JSON.stringify((r.data || []).map(function (m) { return m.id; })); if (sig === last) return; last = sig;
        var atEnd = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
        log.innerHTML = '';
        if (!(r.data || []).length) log.appendChild(el('p', 'empty', T('Say hi 👋', 'قول أهلاً 👋')));
        (r.data || []).forEach(function (m) { var d = el('div', 'xm' + (m.mine ? ' me' : ''), m.body); d.dir = 'auto'; d.appendChild(el('small', null, new Date(m.created_at).toLocaleTimeString(en ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit' }))); log.appendChild(d); });
        if (atEnd || last) log.scrollTop = log.scrollHeight;
      });
    }
    f.onsubmit = function (ev) {
      ev.preventDefault(); var b = inp.value.replace(/\s+/g, ' ').trim(); if (!b) return;
      sb.rpc('send_dm', { p_code: p.code, p_body: b }).then(function (r) {
        if (r.error) { msg.textContent = errTxt(r.error); msg.className = 'status err'; return; }
        inp.value = ''; msg.textContent = ''; load();
      });
    };
    load(); chatTimer = setInterval(function () { if (!document.hidden) load(); }, 4000);
  }

  // ---------- login state ----------
  function setUser(u) {
    user = u || null; isAdm = false;
    if (user && sb) sb.rpc('is_admin').then(function (r) { isAdm = !!r.data; });
    if (cur === 'friends') show('friends');
  }
  if (sb) {
    sb.auth.getSession().then(function (r) { setUser(r.data && r.data.session ? r.data.session.user : null); });
    sb.auth.onAuthStateChange(function (e, s) { if (e === 'SIGNED_IN' || e === 'SIGNED_OUT') setUser(s ? s.user : null); });
  }
  var start = 'idea'; try { start = localStorage.getItem('ds_ideas_tab') || 'idea'; } catch (e) {}
  if (!TABS.some(function (t) { return t[0] === start; })) start = 'idea';
  show(start);
})();
