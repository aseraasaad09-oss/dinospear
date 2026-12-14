// DINOSPEAR games hub V06 (9/12) — games grouped by what they are, not by "working / glitchy / removed".
// Every group has TWO names: one when you play Online, one when you play Offline. The two big names at the top
// (🌐 Together / 📴 On my own) switch the mode, and every group name changes with it.
// Works on top of hub_V02/V03/V04 (they stay); styles in assets/css/hub_V05.css + a few lines here.
(function () {
  // ===== which games go where — edit only these lists =====
  // A card id from demo/index.html (duel, killer, hide, mm, text, twopages, moto, versus, versus2, dash,
  // arcade, dash3d, duel3d, versus3d, arcade3d, town, boards, aserworld, clips, stick, ss, aw).
  // Every game not listed in BUG is a "working" game.
  // '*' = every game (the owner said every game has glitches, 2026-12-04). Take a game out by listing the rest instead.
  var BUG = [];
  // group of every card (id from demo/index.html). A card not listed goes to 'arcade'.
  var CAT = { text: 'story', killer: 'story', twopages: 'story',
    dash: 'fight', dash3d: 'fight', duel3d: 'fight', versus: 'fight', versus2: 'fight', versus3d: 'fight', mm: 'fight',
    arcade: 'arcade', arcade3d: 'arcade', moto: 'arcade', ss: 'arcade',
    aw: 'worlds', aserworld: 'worlds', town: 'worlds', hide: 'worlds',
    boards: 'table', clips: 'studio', stick: 'studio', forgotten: 'rm' };
  // [id, icon, colour, online name EN, AR, offline name EN, AR, online line EN, AR, offline line EN, AR]
  // Stage 11: 🌐 one zone with EVERY game you can play online (a game can sit here and in its own group). Same-device / list cards stay out.
  var LOCAL = ['twopages', 'allgames', 'forgotten', 'could'];
  var GROUPS = [
    ['online', '🌐', '#38bdf8', 'All online games', 'كل ألعاب الأونلاين', '', '', 'Every game you can play with people', 'كل لعبة تقدر تلعبها مع ناس', '', ''],
    ['events', '🎉', '#facc15', 'Event games', 'ألعاب الإيفنتات', 'Event games', 'ألعاب الإيفنتات', 'Games with an event now — they change every week', 'ألعاب فيها إيفنت دلوقتي — بتتغيّر كل أسبوع', 'Games with an event now — they change every week', 'ألعاب فيها إيفنت دلوقتي — بتتغيّر كل أسبوع'],
    ['story', '📖', '#a855f7', 'Stories with friends', 'حكايات مع الشلة', 'Solo stories', 'حكايات لوحدك', 'Live a story together', 'عيشوا القصة سوا', 'A story just for you', 'قصة ليك انت بس'],
    ['fight', '⚔️', '#ef4444', 'Battle Arena', 'ساحة النزال', 'Training Dojo', 'دوجو التمرين', 'Beat real players', 'اغلب لاعيبة حقيقيين', 'Train against the computer', 'اتمرّن ضد الكمبيوتر'],
    ['arcade', '🕹️', '#f59e0b', 'Arcade Hall', 'صالة الأركيد', 'Pocket Arcade', 'أركيد في جيبك', 'Race the high scores', 'نافس على أعلى سكور', 'Quick games, no internet', 'ألعاب سريعة من غير نت'],
    ['worlds', '🌍', '#22c55e', 'Open Worlds', 'عوالم مفتوحة', 'Quiet Worlds', 'عوالم هادية', 'Big worlds full of people', 'عوالم كبيرة مليانة ناس', 'Explore on your own', 'استكشف براحتك'],
    ['table', '♟️', '#0ea5e9', 'Table Café', 'قهوة الترابيزة', 'Home Table', 'ترابيزة البيت', 'Board games with anyone', 'ألعاب ترابيزة مع أي حد', 'Board games on one device', 'ألعاب ترابيزة على جهاز واحد'],
    ['studio', '🎬', '#ec4899', 'Live Studio', 'استوديو لايف', 'Home Studio', 'استوديو البيت', 'Clips and movies to share', 'كليبات وأفلام تشاركها', 'Make clips and movies', 'اعمل كليبات وأفلام'],
    ['rm', '🕸️', '#64748b', 'Game Museum', 'متحف الألعاب', 'Game Museum', 'متحف الألعاب', 'The first games, rebuilt in 3D', 'أول ألعاب، اتعملت 3D من جديد', 'The first games, rebuilt in 3D', 'أول ألعاب، اتعملت 3D من جديد']
  ];
  function offMode() { try { return localStorage.getItem('ds_play_mode') === 'off' || sessionStorage.getItem('ds_offline') === '1'; } catch (e) { return false; } }
  // the games that were taken off the site (they live on in forgotten/, rebuilt in 3D)
  var REMOVED = [
    { k: 'ss', h: 'silent_slipper_hd.html', n: 'SILENT SLIPPER HD', t: ['The first slipper game, now in HD 3D.', 'أول لعبة الشبشب، بقت HD و 3D.'] },
    { k: 'zm', h: 'zombie_mars_3d.html', n: 'ZOMBIE MARS 3D', t: ['Survive the zombies on Mars.', 'اهرب من الزومبي على المريخ.'] },
    { k: 'zb', h: 'zombie_lab_3d.html', n: 'ZOMBIE LAB 3D', t: ['Get out of the zombie lab alive.', 'اطلع من معمل الزومبي عايش.'] },
    { k: 'sw', h: 'shadow_dash_3d.html', n: 'SHADOW DASH 3D', t: ['The first SHADOW DASH, in 3D.', 'أول SHADOW DASH، بقت 3D.'] },
    { k: 'mb', h: 'motor_bike_3d.html', n: 'MOTOR BIKE 3D', t: ['The first motor bike race, in 3D.', 'أول سباق موتوسيكلات، بقى 3D.'] },
    { k: 'zl', h: 'killer_classic_3d.html', n: 'THE KILLER WINNER CLASSIC', t: ['The classic killer story, in 3D.', 'قصة القاتل الأصلية، بقت 3D.'] }
  ];
  // the "forgotten games" bundle card belongs to the removed section, not the working one
  var BUNDLE = ['forgotten'];

  var en = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
  var T = function (e, a) { return en() ? e : a; };
  var S = 'stroke="#0b0b12" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  var ICON = {
    ok: '<circle cx="50" cy="50" r="38" fill="#22c55e" ' + S + '/><path d="M32 51 l12 12 l24 -26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    bug: '<path d="M50 12 L90 84 H10 Z" fill="#facc15" ' + S + '/><path d="M50 38 V58" stroke="#0b0b12" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="71" r="5.5" fill="#0b0b12"/>',
    rm: '<path d="M22 30 H78 L72 88 H28 Z" fill="#f87171" ' + S + '/><path d="M14 30 H86 M38 30 V18 H62 V30" fill="none" ' + S + '/><path d="M40 44 V76 M60 44 V76" stroke="#0b0b12" stroke-width="5" stroke-linecap="round"/>',
    // removed-game art
    ss: '<image href="' + '../assets/img/icons3d/slipper.png" x="4" y="4" width="92" height="92"/>',   // V2.13: Blender slipper instead of the drawn blob
    zm: '<circle cx="50" cy="50" r="34" fill="#fb923c" ' + S + '/><circle cx="38" cy="44" r="7" fill="#fef08a" stroke="#0b0b12" stroke-width="3"/><circle cx="62" cy="44" r="7" fill="#fef08a" stroke="#0b0b12" stroke-width="3"/><path d="M36 66 l6 -5 l6 5 l6 -5 l6 5 l6 -5" fill="none" stroke="#0b0b12" stroke-width="4"/>',
    zb: '<path d="M38 12 H62 M42 12 V40 L18 82 Q16 88 24 88 H76 Q84 88 82 82 L58 40 V12" fill="#86efac" ' + S + '/><circle cx="44" cy="70" r="5" fill="#fff" stroke="#0b0b12" stroke-width="3"/><circle cx="60" cy="62" r="4" fill="#fff" stroke="#0b0b12" stroke-width="3"/>',
    sw: '<path d="M22 82 L70 22 L84 16 L78 30 L30 88 Z" fill="#e5e7eb" ' + S + '/><path d="M18 66 L36 84 M14 90 L26 78" stroke="#7c3aed" stroke-width="9" stroke-linecap="round"/>',
    mb: '<circle cx="26" cy="66" r="16" fill="#fff" ' + S + '/><circle cx="76" cy="66" r="16" fill="#fff" ' + S + '/><path d="M26 66 L46 40 H66 L76 66" fill="none" stroke="#ef4444" stroke-width="8" stroke-linejoin="round"/><path d="M60 30 h12" ' + S + '/>',
    zl: '<ellipse cx="50" cy="50" rx="38" ry="24" fill="#fff" ' + S + '/><circle cx="50" cy="50" r="13" fill="#dc2626" stroke="#0b0b12" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#0b0b12"/>'
  };
  var svg = function (k, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + ICON[k] + '</svg>'; };
  var get = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  function run() {
    var hub = document.getElementById('hub'); if (!hub || hub.dataset.v5) return;
    var games = hub.querySelector('.games'); if (!games) return;
    hub.dataset.v5 = '1';
    var cur = get('ds_hub_sec6', 'fight'); if (!GROUPS.some(function (g) { return g[0] === cur; })) cur = 'fight';
    // V2.18.2: ?sec=events (from the new phone / iPad look) opens that section
    try { var qs = new URLSearchParams(location.search).get('sec'); if (qs && GROUPS.some(function (g) { return g[0] === qs; })) { cur = qs; setTimeout(function () { var h = document.querySelector('#hub .hsec'); if (h) h.scrollIntoView({ block: 'start' }); }, 500); } } catch (e) {}
    // a link to a card (#killer, #boards …) opens the section that card is in
    var hid = decodeURIComponent(location.hash.slice(1));
    if (hid && document.getElementById(hid)) cur = CAT[hid] || 'arcade';

    // ---- the 3 section tiles ----
    var bar = document.createElement('div'); bar.className = 'hsec'; bar.setAttribute('role', 'tablist');
    var anchor = hub.querySelector('.hchips') || games;
    anchor.parentNode.insertBefore(bar, anchor);
    var SEC_OLD = [
      ['ok', 'Working games', 'الألعاب الشغّالة', 'Tested and ready to play', 'متظبطة وجاهزة تتلعب'],
      ['bug', 'Games with glitches', 'ألعاب فيها جليتشات', 'Playable, but may have bugs', 'بتشتغل بس ممكن تلاقي مشاكل'],
      ['rm', 'Removed games', 'ألعاب اتشالت من الموقع', 'Old games, still here to play', 'ألعاب قديمة، لسه تقدر تلعبها']
    ];
    // ---- removed games list (its own grid, so the old filters never touch it) ----
    var rmBox = document.createElement('div'); rmBox.className = 'games hrm';
    games.parentNode.insertBefore(rmBox, games.nextSibling);
    var empty = document.createElement('div'); empty.className = 'hempty';
    games.parentNode.insertBefore(empty, rmBox);

    function cards() { return [].slice.call(games.querySelectorAll('.gcard')); }
    function isBug(id) { return BUG.indexOf('*') >= 0 || BUG.indexOf(id) >= 0; }
    // events zone: the boss game always lives there; any game with a live event (weekly challenge / admin event) moves there
    var EVMAP = { world: 'aserworld', chess: 'boards', zombie: 'forgotten' }, EV = {};
    function evRead() {
      EV = { boss: 1, gunner: 1 };
      (window.DSEvGames ? DSEvGames() : []).forEach(function (k) { EV[EVMAP[k] || k] = 1; });
      if (window.DSBoss) { var now = Date.now(), b = DSBoss.live(now) || (DSBoss.isReplayDay(now) && DSBoss.past(now).pop()) || DSBoss.next && DSBoss.next(now); var bc = document.getElementById('boss'); if (b && bc && !bc.dataset.bn) { bc.dataset.bn = 1; var tg = bc.querySelector('.tag'); if (tg) tg.textContent = (DSBoss.live(now) ? '🔴 LIVE · ' : '') + b.ic; } }
    }
    function inSec(c, k) { if (k === 'online') return !offMode() && LOCAL.indexOf(c.id) < 0 && !/grm/.test(c.className); return secOf(c) === k; }
    function secOf(c) { return EV[c.id] ? 'events' : (CAT[c.id] || 'arcade'); }
    // the two names at the top: tap one → Online / Offline for the whole site, every group renames itself
    var modeBar = document.createElement('div'); modeBar.className = 'hmode';
    bar.parentNode.insertBefore(modeBar, bar);
    var st = document.createElement('style'); st.textContent = '.hmode{display:flex;gap:8px;justify-content:center;margin:6px 0 10px}.hmode button{flex:1;max-width:240px;border:3px solid #0b0b12;border-radius:16px;padding:10px;font-weight:900;font-size:16px;background:#e2e8f0;color:#0f172a;cursor:pointer;box-shadow:0 4px 0 #0b0b12}.hmode button.on{background:#22c55e;color:#fff}.hmode button.on.off{background:#475569}.hsec{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.hsec button{flex:0 0 auto;min-width:150px}.hsec .hsi{font-size:28px;display:grid;place-items:center}';
    document.head.appendChild(st);
    function drawMode() {
      var off = offMode(); modeBar.innerHTML = '';
      [['on', '🌐 ' + T('Together', 'مع الناس')], ['off', '📴 ' + T('On my own', 'لوحدي')]].forEach(function (m) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = m[1]; b.className = ((m[0] === 'off') === off ? 'on' : '') + (m[0] === 'off' ? ' off' : '');
        b.onclick = function () { if ((m[0] === 'off') === offMode()) return; try { localStorage.setItem('ds_play_mode', m[0]); if (m[0] === 'off') sessionStorage.setItem('ds_offline', '1'); else sessionStorage.removeItem('ds_offline'); } catch (e) {} location.reload(); };
        modeBar.appendChild(b);
      });
    }
    function count(k) {
      var n = cards().filter(function (c) { return inSec(c, k) && !(document.documentElement.classList.contains('ds-off') && /\b(aw|tc)\b/.test(c.className)); }).length;
      return k === 'rm' ? n + REMOVED.length : n;
    }

    function drawBar() {
      bar.innerHTML = ''; var off = offMode(); drawMode();
      GROUPS.forEach(function (g) {
        var n = count(g[0]); if (!n) return;
        var b = document.createElement('button'); b.type = 'button'; b.className = 'hsec-' + g[0] + (cur === g[0] ? ' on' : '');
        b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', cur === g[0] ? 'true' : 'false');
        if (cur === g[0]) b.style.boxShadow = '0 0 0 3px ' + g[2] + ', 0 4px 0 #0b0b12';
        b.innerHTML = '<span class="hsi"></span><span class="hst"><b></b><small></small></span><span class="hsn"></span>';
        b.querySelector('.hsi').textContent = g[1];
        b.querySelector('b').textContent = off ? T(g[5], g[6]) : T(g[3], g[4]);
        b.querySelector('small').textContent = off ? T(g[9], g[10]) : T(g[7], g[8]);
        b.querySelector('.hsn').textContent = n;
        b.onclick = function () { cur = g[0]; set('ds_hub_sec6', cur); show(); };
        bar.appendChild(b);
      });
    }
    function drawRemoved() {
      if (rmBox.dataset.lang === (en() ? 'en' : 'ar')) return;
      rmBox.dataset.lang = en() ? 'en' : 'ar'; rmBox.innerHTML = '';
      REMOVED.forEach(function (g) {
        var d = document.createElement('div'); d.className = 'gcard grm rm-' + g.k;
        d.innerHTML = '<div class="art">' + svg(g.k) + '<span class="tag">3D · ' + T('REMOVED', 'اتشالت') + '</span></div><div class="body"><h2></h2><p></p>' +
          '<a class="btn go" href="../forgotten/' + g.h + '" style="text-decoration:none;text-align:center">▶ <span></span></a></div>';
        d.querySelector('h2').textContent = g.n; d.querySelector('p').textContent = T(g.t[0], g.t[1]);
        d.querySelector('a span').textContent = T('Play', 'العب');
        rmBox.appendChild(d);
      });
    }
    function show() {
      document.documentElement.dataset.hsec = cur;
      cards().forEach(function (c) {
        var s = secOf(c);
        c.classList.toggle('hs-out', !inSec(c, cur));
        c.classList.toggle('hs-bug', s === 'bug');
        if (s === 'bug' && !c.querySelector('.hbugtag')) c.querySelector('.art') && c.querySelector('.art').insertAdjacentHTML('beforeend', '<span class="hbugtag">⚠️</span>');
      });
      if (cur === 'rm') drawRemoved();
      var none = cur !== 'rm' && count(cur) === 0;
      empty.hidden = !none;
      empty.innerHTML = none ? svg(cur === 'bug' ? 'ok' : 'bug') + '<b></b><span></span>' : '';
      if (none && cur === 'bug') { empty.querySelector('b').textContent = T('No glitchy games right now', 'مفيش ألعاب فيها جليتشات دلوقتي'); empty.querySelector('span').textContent = T('Every game is working fine 🎉', 'كل الألعاب شغّالة تمام 🎉'); }
      if (none && cur === 'ok') { empty.querySelector('b').textContent = T('Games are being fixed', 'الألعاب بتتظبط دلوقتي'); empty.querySelector('span').textContent = T('Every game is in “Games with glitches” for now — you can still play them there', 'كل الألعاب في قسم «ألعاب فيها جليتشات» لحد ما تتظبط — تقدر تلعبها من هناك'); }
      drawBar();
    }

    // ---- tap anywhere on a card → play (the small switches inside still work on their own) ----
    hub.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.gcard'); if (!c || !hub.contains(c)) return;
      if (e.target.closest('a,button,input,select,label,.hpick')) return;
      var a = c.querySelector('a.btn.go,button.btn.go'); if (a) a.click();
    });

    evRead();
    document.addEventListener('ds-events', function () { evRead(); show(); });
    if (!count(cur)) cur = 'fight';
    show();
    [].forEach.call(hub.querySelectorAll('.lang button[data-l]'), function (b) { b.addEventListener('click', function () { setTimeout(show, 50); }); });
    new MutationObserver(function (m) { if (m.some(function (x) { return x.target === games; })) show(); }).observe(games, { childList: true });
  }
  window.DS_HUB6 = { BUG: BUG, REMOVED: REMOVED, CAT: CAT, GROUPS: GROUPS };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run();
})();
