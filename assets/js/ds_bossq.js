/* DINOSPEAR boss invite V01 (9/12)
   1) While a boss event is on (or on the 4th), everyone with the app open waits in one quiet list (Supabase presence).
      As soon as 5 are free, the first one in the list puts those 5 in a room and all 5 get "Boss event! Join?".
      They can join those players, go with their friends instead, or say not now (no more asks for 10 minutes).
      Players who pressed "random players" in the boss page are matched first, and after 40 s even 2–4 of them start.
   2) The 9/12 notice: when you open the app you see what is coming on 9/12 (or what is on now), once a day,
      and if you turned notifications on you also get it as a notification.
   3) Medals won while offline / signed out are sent to the server here. */
(function () {
  if (window.DSBossQ) return;
  var me = document.currentScript, ROOT = '';
  try { ROOT = me.src.replace(/assets\/js\/ds_bossq\.js.*$/, ''); } catch (e) {}
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = ROOT + src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function need() {
    var p = Promise.resolve();
    if (!window.DSBoss) p = p.then(function () { return load('assets/js/ds_bosses.js?v=V02'); });
    if (!window.DSNet) p = p.then(function () { return load('assets/js/ds_net.js?v=V06'); });
    return p;
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var inBossPage = /\/games\/boss\//.test(location.pathname);
  var css = document.createElement('style');
  css.textContent = '.dsbq{position:fixed;inset:0;z-index:2147483300;background:rgba(5,8,20,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,"Segoe UI",Tahoma,sans-serif}' +
    '.dsbq>div{width:min(420px,100%);background:linear-gradient(160deg,#1e1b4b,#0f172a);color:#fff;border-radius:24px;padding:20px;text-align:center;display:grid;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.6);border:2px solid var(--bq,#7c3aed)}' +
    '.dsbq .ic{font-size:64px;line-height:1}.dsbq h3{margin:0;font-size:22px}.dsbq p{margin:0;opacity:.85;line-height:1.6}' +
    '.dsbq button{border:0;border-radius:14px;padding:14px;font:900 16px inherit;color:#fff;background:#1e293b;cursor:pointer}' +
    '.dsbq button.go{background:linear-gradient(135deg,#7c3aed,#db2777)}.dsbq button.fr{background:linear-gradient(135deg,#2563eb,#0891b2)}' +
    '.dsbq .bar{height:6px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden}.dsbq .bar i{display:block;height:100%;background:#f472b6;width:100%;transition:width 1s linear}';
  document.head.appendChild(css);
  function box(html, color) { var b = document.createElement('div'); b.className = 'dsbq'; b.dir = EN() ? 'ltr' : 'rtl'; b.style.setProperty('--bq', color || '#7c3aed'); b.innerHTML = '<div>' + html + '</div>'; document.body.appendChild(b); return b; }
  function bossUrl(B, extra) { return ROOT + 'games/boss/index.html?boss=' + encodeURIComponent(B.id) + (extra || ''); }

  // ---------- 1) the waiting list ----------
  var ch = null, B = null, onMatch = null, wantRandom = false, myAt = Date.now(), lastInv = 0, asked = false, searchBox = null;
  function snoozed() { return +(get('ds_bossq_snooze') || 0) > Date.now(); }
  function start(boss) {
    if (ch || !boss || DSNet.offline()) return;
    B = boss;
    DSNet.client().then(function (c) {
      ch = c.channel('dsn-bossq-' + B.id, { config: { broadcast: { self: true }, presence: { key: DSNet.id } } });
      ch.on('presence', { event: 'sync' }, decide);
      ch.on('broadcast', { event: 'inv' }, function (m) { got(m.payload); });
      ch.subscribe(function (s) { if (s === 'SUBSCRIBED') track(); });
      setInterval(decide, 8000);
    }).catch(function () {});
  }
  function track() { if (ch) try { ch.track({ n: DSNet.name(), at: myAt, free: !snoozed() && !asked ? 1 : 0, want: wantRandom ? 1 : 0, wantAt: wantRandom || 0 }); } catch (e) {} }
  function list() {
    var st = ch ? ch.presenceState() : {};
    return Object.keys(st).map(function (k) { var o = st[k][0] || {}; return { id: k, at: +o.at || 0, free: !!o.free, want: !!o.want, wantAt: +o.wantAt || 0 }; })
      .filter(function (p) { return p.free || p.want; })
      .sort(function (a, b) { return (b.want - a.want) || (a.at - b.at) || (a.id < b.id ? -1 : 1); });
  }
  function decide() {
    if (!ch) return; var L = list(); if (!L.length || L[0].id !== DSNet.id || Date.now() - lastInv < 12000) return;   // only the first one in the list makes groups
    var wanting = L.filter(function (p) { return p.want; }), group = null;
    if (L.length >= 5) group = L.slice(0, 5);
    else if (wanting.length >= 2 && Date.now() - Math.min.apply(null, wanting.map(function (p) { return p.wantAt || Date.now(); })) > 40000) group = wanting.slice(0, 5);
    if (!group) return;
    lastInv = Date.now();
    var code = ''; for (var i = 0; i < 5; i++) code += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)];
    ch.send({ type: 'broadcast', event: 'inv', payload: { code: code, ids: group.map(function (p) { return p.id; }), want: group.filter(function (p) { return p.want; }).map(function (p) { return p.id; }), b: B.id } });
  }
  function got(d) {
    if (!d || !Array.isArray(d.ids) || d.ids.indexOf(DSNet.id) < 0 || d.b !== B.id || !/^[A-Z]{5}$/.test(d.code)) return;
    var n = d.ids.length;
    asked = true; track();
    if (d.want && d.want.indexOf(DSNet.id) >= 0) return go(d.code, n);   // you asked for random players: straight in
    if (onMatch) return go(d.code, n);
    ask(d.code, n);
  }
  function go(code, n) { if (searchBox) { searchBox.remove(); searchBox = null; } if (onMatch) { var f = onMatch; onMatch = null; return f(code, n); } location.href = bossUrl(B, '&room=' + code + '&n=' + n); }
  function ask(code, n) {
    var b = box('<div class="ic"></div><h3></h3><p></p><div class="bar"><i></i></div><button class="go" data-a="join"></button><button class="fr" data-a="fr"></button><button data-a="no"></button>', B.c);
    var q = function (s) { return b.querySelector(s); };
    q('.ic').textContent = B.ic; q('h3').textContent = T('إيفنت البوس! ', 'Boss event! ') + B.name[EN() ? 1 : 0];
    q('p').textContent = T(n + ' لاعيبة فاتحين البرنامج دلوقتي. تخش معاهم وتهزموه؟ أول فريق ياخد ' + (Date.now() < 1796940000000 ? 'بلاتينيوم 💠' : 'ذهبية 🥇'), n + ' players have the app open right now. Join them and beat it? The first team gets ' + (Date.now() < 1796940000000 ? 'platinum 💠' : 'gold 🥇'));
    q('[data-a=join]').textContent = '⚔️ ' + T('أيوه، دخّلني', 'Yes, let me in');
    q('[data-a=fr]').textContent = '👥 ' + T('لأ، هلعب مع صحابي', 'No, I will play with my friends');
    q('[data-a=no]').textContent = T('مش دلوقتي', 'Not now');
    var left = 20, bar = q('.bar i'); var tm = setInterval(function () { left--; bar.style.width = (left * 5) + '%'; if (left <= 0) { clearInterval(tm); no(); } }, 1000);
    function no() { clearInterval(tm); b.remove(); set('ds_bossq_snooze', String(Date.now() + 10 * 6e4)); asked = false; track(); }
    b.onclick = function (e) {
      var a = e.target.closest('button'); a = a && a.getAttribute('data-a'); if (!a) return;
      if (a === 'join') { clearInterval(tm); b.remove(); go(code, n); }
      if (a === 'fr') { clearInterval(tm); b.remove(); location.href = bossUrl(B, '&friends=1'); }
      if (a === 'no') no();
    };
    try { navigator.vibrate && navigator.vibrate([100, 60, 100]); } catch (e) {}
  }
  // the boss page's "random players" button
  function queue(boss, cb) {
    onMatch = cb; wantRandom = Date.now(); set('ds_bossq_snooze', '0'); asked = false;
    if (!ch) start(boss); else track();
    searchBox = box('<div class="ic"></div><h3></h3><p></p><button data-a="x"></button>', boss.c);
    searchBox.querySelector('.ic').textContent = '🔎'; searchBox.querySelector('h3').textContent = T('بندوّر على لاعيبة…', 'Finding players…');
    var p = searchBox.querySelector('p'), tick = setInterval(function () { if (!searchBox) return clearInterval(tick); p.textContent = T('فاتحين دلوقتي: ', 'Online now: ') + list().length + ' · ' + T('لما يبقوا 5 (أو بعد 40 ثانية لو 2 على الأقل) بنبدأ', 'At 5 (or after 40 s with at least 2) we start'); }, 1000);
    searchBox.querySelector('button').textContent = T('إلغاء', 'Cancel');
    searchBox.querySelector('button').onclick = function () { clearInterval(tick); searchBox.remove(); searchBox = null; onMatch = null; wantRandom = false; track(); };
  }

  // ---------- 2) the 9/12 notice (once a day) ----------
  function notice() {
    if (inBossPage || get('ds_bday') === 'off') return;   // ⚙ settings: birthday effects off
    var now = Date.now(), L = Date.parse('2026-12-09T00:00:00+02:00'), day = new Date(now + 2 * 36e5).toISOString().slice(0, 10);
    if (get('ds_912_notice') === day) return;
    var live = DSBoss.live(now), b0 = DSBoss.boss(0), title, body, btn = null;
    if (now < L && now > L - 14 * 864e5) {
      var h = Math.max(0, Math.floor((L - now) / 36e5));
      title = T('🎂 في حدث يوم 9/12!', '🎂 There is an event on 9 December!');
      body = T('أكبر تحديث في تاريخ DINOSPEAR + أول بوس: ' + b0.name[0] + ' ' + b0.ic + '. فاضل ' + h + ' ساعة.', 'The biggest DINOSPEAR update + the first boss: ' + b0.name[1] + ' ' + b0.ic + '. ' + h + ' hours to go.');
    } else if (live) {
      title = T('🔴 حدث 9/12 شغال دلوقتي!', '🔴 The 9/12 event is live!');
      body = T('البوس ' + live.name[0] + ' ' + live.ic + ' مستنيكم. أول فريق يهزمه ياخد ' + (Date.now() < 1796940000000 ? 'بلاتينيوم 💠 (يوم 9 و10/12 بس)' : 'ذهبية 🥇'), live.ic + ' ' + live.name[1] + ' is waiting. The first team to beat it gets ' + (Date.now() < 1796940000000 ? 'platinum 💠 (only 9 and 10 Dec)' : 'gold 🥇'));
      btn = live;
    } else if (DSBoss.isReplayDay(now) && DSBoss.past(now).length) {
      title = T('🔁 النهارده يوم 4', '🔁 Today is the 4th'); body = T('ألعاب الإيفنتات رجعت النهارده بس — تقدر تهزم البوسات اللي فاتت.', 'Event games are back today only — beat the past bosses.'); btn = DSBoss.past(now).pop();
    } else return;
    set('ds_912_notice', day);
    var b = box('<div class="ic">🎂</div><h3></h3><p></p>' + (btn ? '<button class="go" data-a="go"></button>' : '') + '<button data-a="ok"></button>', btn ? btn.c : '#db2777');
    b.querySelector('h3').textContent = title; b.querySelector('p').textContent = body;
    if (btn) { b.querySelector('.ic').textContent = btn.ic; b.querySelector('[data-a=go]').textContent = '⚔️ ' + T('يلا نهزمه', 'Let\'s beat it'); }
    b.querySelector('[data-a=ok]').textContent = T('تمام', 'OK');
    b.onclick = function (e) { var a = e.target.closest('button'); a = a && a.getAttribute('data-a'); if (a === 'go') location.href = bossUrl(btn); if (a === 'ok' || e.target === b) b.remove(); };
    // notification for people who turned notifications on (only while the app is open — there is no push server)
    try {
      if ('Notification' in window && Notification.permission === 'granted' && get('ds_notif') !== 'off') {
        var opt = { body: body, icon: ROOT + 'assets/img/icon-192.png', badge: ROOT + 'assets/img/favicon-64.png', tag: 'ds-912-' + day };
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(title, opt); else new Notification(title, opt); }).catch(function () { new Notification(title, opt); });
        else new Notification(title, opt);
      }
    } catch (e) {}
  }

  // ---------- 3) medals waiting for the server ----------
  function sendPending() {
    var P; try { P = JSON.parse(get('ds_medals_pending') || '[]'); } catch (e) { P = []; }
    if (!P.length || !navigator.onLine || !window.supabase || !window.ASER_KEY) return;
    var c = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    c.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return;
      P.forEach(function (x) {
        c.rpc('boss_medal', { p_boss: x.b, p_group: x.g }).then(function (r) {
          if (r.error || !DSBoss.MEDAL[r.data]) return;
          var M; try { M = JSON.parse(get('ds_medals') || '{}'); } catch (e) { M = {}; } var bb = DSBoss.byId(x.b);
          M[x.b] = { t: r.data, at: x.at, n: bb ? bb.name : [x.b, x.b] }; set('ds_medals', JSON.stringify(M));
          var left; try { left = JSON.parse(get('ds_medals_pending') || '[]').filter(function (y) { return y.b !== x.b; }); } catch (e) { left = []; } set('ds_medals_pending', JSON.stringify(left));
        });
      });
    });
  }

  // ---------- 4) wars: every war is announced 2–5 days before it starts; tell everyone once, and again on its last hour ----------
  function notify(title, body, tag) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || get('ds_notif') === 'off') return;
      var opt = { body: body, icon: ROOT + 'assets/img/icon-192.png', badge: ROOT + 'assets/img/favicon-64.png', tag: tag };
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.showNotification(title, opt); else new Notification(title, opt); }).catch(function () { new Notification(title, opt); });
      else new Notification(title, opt);
    } catch (e) {}
  }
  function warNews() {
    if (!navigator.onLine || !window.supabase || !window.ASER_KEY) return;
    var c = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    c.rpc('city_events').then(function (r) {
      if (r.error || !r.data) return;
      var seen; try { seen = JSON.parse(get('ds_war_seen') || '{}'); } catch (e) { seen = {}; }
      var now = Date.now(), shown = false, keep = {};
      r.data.forEach(function (e) {
        if (e.kind !== 'war_set' || !e.info) return;
        var at = Date.parse(e.info.at), k = e.info.a + '|' + e.info.b + '|' + e.info.at; if (!(at > now)) return; keep[k] = seen[k] || 0;
        var days = Math.ceil((at - now) / 864e5), hrs = Math.ceil((at - now) / 36e5);
        var name = String(e.info.a) + ' × ' + String(e.info.b);
        if (!(keep[k] & 1)) {   // first time: the announcement
          keep[k] |= 1;
          notify('⚔️ ' + T('في حرب جاية!', 'A war is coming!'), name + ' — ' + T('بعد ' + days + ' يوم', 'in ' + days + ' days'), 'ds-war-' + k);
          if (!shown) { shown = true; var b = box('<div class="ic">⚔️</div><b>' + T('في حرب جاية!', 'A war is coming!') + '</b><p></p><button data-a="go">🏛️ ' + T('قصر الحكم', 'City Hall') + '</button> <button data-a="ok">' + T('تمام', 'OK') + '</button>', '#b91c1c');
            b.querySelector('p').textContent = name + ' — ' + T('بعد ' + days + ' يوم', 'in ' + days + ' days');
            b.onclick = function (ev) { var a = ev.target.closest('button'); a = a && a.getAttribute('data-a'); if (a === 'go') location.href = ROOT + 'app/cityhall.html'; if (a === 'ok' || ev.target === b) b.remove(); }; }
        }
        if (hrs <= 1 && !(keep[k] & 2)) { keep[k] |= 3; notify('🔥 ' + T('الحرب بتبدأ دلوقتي!', 'The war is starting!'), name, 'ds-war-' + k); }
      });
      set('ds_war_seen', JSON.stringify(keep));
    }).catch(function () {});
  }

  window.DSBossQ = { queue: function (boss, cb) { need().then(function () { queue(boss, cb); }); } };
  need().then(function () {
    var go = function () {
      notice(); sendPending(); warNews(); setInterval(function () { if (!document.hidden) warNews(); }, 10 * 6e4);
      var b = DSBoss.live(); if (!b && DSBoss.isReplayDay()) b = DSBoss.past().pop();
      if (b && DSBoss.open(b) && !DSNet.offline()) start(b);
    };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
  }).catch(function () {});
})();
