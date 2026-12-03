// DINOSPEAR games hub V02 — drawn icons instead of emoji, filter chips, day/night/auto button, BOSS DUEL card.
// Works on top of demo/index.html without changing its cards (old content stays; only the look changes).
(function () {
  function run() {
    var hub = document.getElementById('hub'); if (!hub || hub.dataset.v2) return; hub.dataset.v2 = '1';
    var en = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
    var T = function (e, a) { return en() ? e : a; };
    var S = 'stroke="#0b0b12" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
    var I = {
      ss: '<path d="M18 62 q0 -30 32 -34 q30 -2 32 22 q0 18 -20 22 H30 q-12 0 -12 -10z" fill="#f472b6" ' + S + '/><path d="M40 40 q8 10 20 6" fill="none" ' + S + '/>',
      aw: '<circle cx="50" cy="50" r="36" fill="#38bdf8" ' + S + '/><path d="M26 40 q10 -14 24 -6 q8 6 0 14 q-10 6 -6 16 M64 24 q10 10 6 22 q-6 10 6 18" fill="#22c55e" ' + S + '/>',
      zl: '<ellipse cx="50" cy="50" rx="38" ry="24" fill="#fff" ' + S + '/><circle cx="50" cy="50" r="13" fill="#dc2626" stroke="#0b0b12" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#0b0b12"/>',
      hs: '<rect x="20" y="22" width="60" height="58" rx="18" fill="#facc15" ' + S + '/><path d="M28 46 h18 M54 46 h18" ' + S + '/><path d="M40 66 q10 6 20 0" fill="none" ' + S + '/>',
      mm: '<path d="M20 80 L62 38" stroke="#0b0b12" stroke-width="12" stroke-linecap="round"/><path d="M58 42 L86 14 L80 40 Z" fill="#e5e7eb" ' + S + '/><path d="M14 74 l12 12" stroke="#b91c1c" stroke-width="10" stroke-linecap="round"/>',
      tx: '<rect x="18" y="12" width="64" height="76" rx="10" fill="#fff" ' + S + '/><path d="M30 32 h40 M30 46 h40 M30 60 h26" ' + S + '/>',
      mb: '<circle cx="26" cy="66" r="16" fill="#fff" ' + S + '/><circle cx="76" cy="66" r="16" fill="#fff" ' + S + '/><path d="M26 66 L46 40 H66 L76 66" fill="none" stroke="#ef4444" stroke-width="8" stroke-linejoin="round"/><path d="M60 30 h12" ' + S + '/>',
      sd: '<circle cx="50" cy="52" r="30" fill="#7c3aed" ' + S + '/><circle cx="40" cy="48" r="7" fill="#fff" stroke="#0b0b12" stroke-width="3"/><circle cx="60" cy="48" r="7" fill="#fff" stroke="#0b0b12" stroke-width="3"/><circle cx="41" cy="49" r="3" fill="#0b0b12"/><circle cx="59" cy="49" r="3" fill="#0b0b12"/><path d="M38 64 q12 10 24 0" fill="#7f1d1d" stroke="#0b0b12" stroke-width="3"/><path d="M30 26 l8 10 M70 26 l-8 10" ' + S + '/>',
      tc: '<path d="M14 84 V44 h20 V84 M38 84 V24 h24 V84 M66 84 V52 h20 V84" fill="#a78bfa" ' + S + '/><path d="M10 84 h80" ' + S + '/>',
      du: '<rect x="8" y="10" width="84" height="80" rx="14" fill="#fff7d6" ' + S + '/><path d="M8 50 H92" ' + S + '/><circle cx="50" cy="30" r="12" fill="#7c3aed" stroke="#0b0b12" stroke-width="4"/><circle cx="50" cy="70" r="9" fill="#f472b6" stroke="#0b0b12" stroke-width="4"/>',
      bg: '<rect x="14" y="14" width="72" height="72" rx="10" fill="#fff" ' + S + '/><path d="M14 38 H86 M14 62 H86 M38 14 V86 M62 14 V86" stroke="#0b0b12" stroke-width="4"/><circle cx="26" cy="26" r="7" fill="#0b0b12"/><circle cx="74" cy="74" r="7" fill="#ef4444" stroke="#0b0b12" stroke-width="3"/>',
      x: '<rect x="16" y="20" width="68" height="60" rx="14" fill="#f97316" ' + S + '/><circle cx="36" cy="50" r="9" fill="#fff" stroke="#0b0b12" stroke-width="4"/><circle cx="62" cy="44" r="6" fill="#facc15" stroke="#0b0b12" stroke-width="3"/><circle cx="72" cy="56" r="6" fill="#22c55e" stroke="#0b0b12" stroke-width="3"/>'
    };
    // which filter groups each card belongs to (by its class); unknown cards only show under "All"
    I.aww = I.aw;
    var GROUP = { du: ['2p', 'boss', 'new'], sd: ['2p', 'boss'], aw: ['3d', 'online'], aww: ['3d', 'new'], mm: ['3d', 'online'], zl: ['3d'], hs: ['3d'], tc: ['3d', 'online'], bg: ['2p', 'new'], ss: [], tx: [], mb: [] };
    var games = hub.querySelector('.games'); if (!games) return;

    // BOSS DUEL card (new game: 2 players, one phone held upright)
    if (!games.querySelector('.gcard.du')) {
      var d = document.createElement('div'); d.className = 'gcard du'; d.id = 'duel';
      d.innerHTML = '<div class="art"><span class="tag">2 PLAYERS · 1 PHONE</span></div><div class="body"><h2>BOSS DUEL</h2><p class="duT"></p><a class="btn go" href="../games/duel.html" style="text-decoration:none;text-align:center">▶ <span class="duP"></span></a></div>';
      games.insertBefore(d, games.firstChild);
    }
    function icons() {
      [].forEach.call(games.querySelectorAll('.gcard'), function (c) {
        var art = c.querySelector('.art'); if (!art || art.querySelector('svg')) return;
        var k = (c.id === 'twopages' ? 'du' : null) || Object.keys(I).find(function (n) { return c.classList.contains(n); }) || (/board|chess/i.test(c.className + c.textContent) ? 'bg' : 'x');
        [].forEach.call(art.childNodes, function (n) { if (n.nodeType === 3) n.textContent = ''; });   // the old emoji
        art.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" aria-hidden="true">' + I[k] + '</svg>');
      });
    }
    // brand logo
    var br = hub.querySelector('.brand'); if (br && !br.querySelector('svg')) br.innerHTML = '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="10" fill="#22c55e" stroke="#0b0b12" stroke-width="3"/><circle cx="26" cy="16" r="4" fill="#fff" stroke="#0b0b12" stroke-width="2"/><circle cx="27" cy="16" r="1.8" fill="#0b0b12"/><path d="M8 30 L32 8" stroke="#0b0b12" stroke-width="3" stroke-linecap="round"/></svg>DINOSPEAR';
    // day / night / auto
    var lb = hub.querySelector('.lang'), th = 'auto'; try { th = localStorage.getItem('ds_theme') || 'auto'; } catch (e) {}
    var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'hthemeb';
    function setTh() { if (th === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', th === 'day' ? 'light' : 'dark'); tb.textContent = th === 'auto' ? '◐' : th === 'day' ? '☀' : '☾'; }
    tb.onclick = function () { th = th === 'auto' ? 'day' : th === 'day' ? 'night' : 'auto'; try { localStorage.setItem('ds_theme', th); } catch (e) {} setTh(); };
    if (lb) lb.appendChild(tb); setTh();
    // filter chips
    var ch = document.createElement('div'); ch.className = 'hchips'; games.parentNode.insertBefore(ch, games);
    var F = [['all', 'All', 'الكل'], ['2p', '2 players', 'لاعبين اتنين'], ['boss', 'Boss fights', 'زعماء'], ['3d', '3D', 'ثري دي'], ['online', 'Online', 'أونلاين'], ['new', 'New', 'جديد']], cur = 'all';
    function texts() {
      var t = games.querySelector('.duT'), p = games.querySelector('.duP');
      if (t) t.textContent = T('Two friends, one phone held upright. One is the boss, the other is the hero — beat each other! Roles swap every round.', 'اتنين صحاب على موبايل واحد واقف. واحد الزعيم والتاني البطل — اهزموا بعض! الأدوار بتتبدل كل جولة.');
      if (p) p.textContent = T('Play', 'العب');
      ch.innerHTML = '';
      F.forEach(function (f) { var b = document.createElement('button'); b.type = 'button'; b.textContent = T(f[1], f[2]); if (cur === f[0]) b.className = 'on'; b.onclick = function () { cur = f[0]; filter(); texts(); }; ch.appendChild(b); });
    }
    var BYID = { twopages: ['2p', 'new'] };
    function filter() { [].forEach.call(games.querySelectorAll('.gcard'), function (c) { var k = Object.keys(GROUP).find(function (n) { return c.classList.contains(n); }), g = BYID[c.id] || (k ? GROUP[k] : []); c.hidden = !(cur === 'all' || g.indexOf(cur) >= 0); }); }
    icons(); texts();
    // the page rewrites its texts when the language changes → refresh ours too
    [].forEach.call(hub.querySelectorAll('.lang button[data-l]'), function (b) { b.addEventListener('click', function () { setTimeout(texts, 30); }); });
    new MutationObserver(function () { icons(); }).observe(games, { childList: true });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run();
})();
