/* DINOSPEAR "memories zone" V01 (9/12) — put <div data-mark912></div> anywhere (the games page, the home page).
   1) Says clearly which update you are in: "you are in the 9/12 update". If the 9/12 pages ever show on the main site
      before 9 Dec 00:00 (a glitch), it says so in red, so the owner notices at once.
   2) Memories: every past version of DINOSPEAR (from changes.json), oldest → newest, one card each.
   3) "Found a glitch?" — sends a short report to the ideas board (kind 'idea', marked 🐞 9/12). */
(function () {
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var OPEN = Date.parse('2026-12-09T00:00:00+02:00');
  var root = /\/(demo|app|games|forgotten|town)\//.test(location.pathname) ? '../' : '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent = '.m912{border-radius:20px;padding:14px;margin:12px 0;background:linear-gradient(135deg,rgba(124,58,237,.2),rgba(219,39,119,.16));border:1px solid rgba(167,139,250,.45);color:inherit;font-family:inherit}' +
    '.m912 .h{display:flex;align-items:center;gap:10px;font-weight:900;font-size:17px}.m912 .h span{font-size:30px}.m912 .s{opacity:.8;font-size:13px;margin:4px 0 10px;line-height:1.6}' +
    '.m912 .warn{background:#b91c1c;color:#fff;border-radius:12px;padding:8px 10px;font-weight:800;margin:8px 0}' +
    '.m912 .row{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;scrollbar-width:thin}' +
    '.m912 .mem{flex:0 0 170px;scroll-snap-align:start;background:rgba(15,23,42,.55);border-radius:14px;padding:10px;font-size:12px;line-height:1.5;color:#f8fafc}' +
    '.m912 .mem b{display:block;font-size:15px;color:#fde68a}.m912 .mem i{display:block;font-style:normal;opacity:.7;margin-bottom:4px}.m912 .mem.now{outline:2px solid #fde68a}' +
    '.m912 button{border:0;border-radius:12px;padding:10px 14px;font:800 14px inherit;color:#fff;background:linear-gradient(135deg,#7c3aed,#db2777);cursor:pointer;margin-top:8px}' +
    '.m912 textarea{width:100%;min-height:70px;border-radius:12px;border:1px solid #475569;background:#0f172a;color:#fff;padding:10px;font:600 14px inherit;margin-top:8px;box-sizing:border-box}';
  document.head.appendChild(css);
  function draw(el) {
    var early = /\/dinospear\//.test(location.pathname) && Date.now() < OPEN;
    var test = /dino-9-12/.test(location.pathname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:';
    el.innerHTML = '<div class="m912"><div class="h"><span>🎂</span>' + T('انت دلوقتي في تحديث 9/12', 'You are in the 9/12 update') + '</div>' +
      '<div class="s">' + (test ? T('🧪 دي نسخة التجربة (Dino 9/12) — لسه ما نزلتش للناس.', '🧪 This is the test copy (Dino 9/12) — not public yet.') : T('أكبر تحديث في تاريخ DINOSPEAR — نزل يوم 9 ديسمبر 2026.', 'The biggest update in DINOSPEAR history — out on 9 December 2026.')) + '</div>' +
      (early ? '<div class="warn">⚠️ ' + T('تحديث 9/12 ظاهر على الموقع الأصلي قبل ميعاده! (جليتش) — بلّغ صاحب DINOSPEAR.', 'The 9/12 update shows on the main site too early! (a glitch) — tell the DINOSPEAR owner.') + '</div>' : '') +
      '<div class="h" style="font-size:15px"><span style="font-size:22px">🧠</span>' + T('منطقة الذكريات', 'Memories') + '</div><div class="s">' + T('كل نسخ DINOSPEAR من الأول — اسحب بالجنب.', 'Every DINOSPEAR version from the start — swipe sideways.') + '</div><div class="row" data-r></div>' +
      '<button type="button" data-bug>🐞 ' + T('لقيت جليتش؟ بلّغ عنه', 'Found a glitch? Report it') + '</button><div data-bugbox hidden><textarea maxlength="400" placeholder="' + T('حصل إيه وفين؟ (اللعبة، الزرار، الموبايل)', 'What happened and where? (game, button, phone)') + '"></textarea><button type="button" data-send>📨 ' + T('ابعت', 'Send') + '</button><div class="s" data-msg></div></div></div>';
    fetch(root + 'changes.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (L) {
      L = L.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      var h = L.map(function (v) { var line = (EN() ? v.en : v.ar) || []; return '<div class="mem"><b>' + esc(v.v) + '</b><i>' + esc(v.date) + '</i>' + esc(String(line[0] || '').slice(0, 110)) + '</div>'; }).join('');
      h += '<div class="mem now"><b>9/12 🎂</b><i>2026-12-09</i>' + T('الفيروس العملاق، المدينة 3D، حرب المدن، الشطرنج 500، والمشهد السينمائي.', 'The giant virus, the 3D city, city wars, chess 500 and the opening film.') + '</div>';
      var row = el.querySelector('[data-r]'); row.innerHTML = h; row.scrollLeft = EN() ? row.scrollWidth : -row.scrollWidth;
    }).catch(function () {});
    var box = el.querySelector('[data-bugbox]'), msg = el.querySelector('[data-msg]');
    el.querySelector('[data-bug]').onclick = function () { box.hidden = !box.hidden; };
    el.querySelector('[data-send]').onclick = function () {
      var txt = box.querySelector('textarea').value.replace(/\s+/g, ' ').trim(); if (txt.length < 4) return;
      var body = '🐞 [9/12] ' + txt + ' — ' + location.pathname.split('/').slice(-2).join('/') + ' · ' + (navigator.userAgent.match(/Android|iPhone|iPad|Windows|Mac/) || ['?'])[0];
      if (!window.supabase || !window.ASER_KEY) { msg.textContent = T('افتح البرنامج وانت متصل بالنت وجرّب تاني.', 'Open the app online and try again.'); return; }
      var c = window.DS_SB || (window.DS_SB = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
      c.rpc('add_post', { p_kind: 'idea', p_body: body.slice(0, 480) }).then(function (r) {
        if (r.error) { msg.textContent = /LOGIN|JWT|auth/i.test(r.error.message || '') ? T('سجّل دخول الأول.', 'Sign in first.') : T('ماتبعتش — جرّب تاني بعد شوية.', 'Not sent — try again later.'); return; }
        msg.textContent = T('✅ وصل! شكراً — هيتصلّح.', '✅ Sent! Thanks — it will be fixed.'); box.querySelector('textarea').value = '';
      });
    };
  }
  function go() { document.querySelectorAll('[data-mark912]').forEach(function (el) { if (!el.dsM) { el.dsM = 1; draw(el); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
