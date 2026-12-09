/* DINOSPEAR motion + phone layout V01 (9/12) — goes with assets/css/ds_2026.css
   • a 1.8 s opening (light dot → logo bounces in → the name types itself), once per visit, tap to skip
   • a bottom tab bar on phones: Home · Town · Chess · Games · Me
   • the zones launcher on the home page (big coloured tiles, chess has its own)
   • notifications: DSToast('text', '🎉') drop in from the top, stack, swipe up to close
   • cards come up once as you scroll, the hero picture tilts with the finger/mouse, confetti in the 9/12 zone
   Everything is skipped when "reduce motion" is on (settings) or the phone asks for less motion. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var still = function () { return H.dataset.motion === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  // ---------- opening ----------
  function splash() {
    var seen = false; try { seen = sessionStorage.getItem('ds_splash') === '1'; sessionStorage.setItem('ds_splash', '1'); } catch (e) {}
    if (seen || still() || D.getElementById('dsIntro912') || window.top !== window) return;
    var s = D.createElement('div'); s.id = 'dsSplash';
    s.innerHTML = '<i class="dot"></i><div class="lg"><img src="assets/img/ssy_128.png" alt=""><b></b></div>';
    D.body.appendChild(s);
    var name = 'DINOSPEAR', b = s.querySelector('b'), k = 0;
    var typer = setTimeout(function step() { if (k <= name.length) { b.textContent = name.slice(0, k++); typer = setTimeout(step, 40); } }, 900);
    var end = function () { clearTimeout(typer); b.textContent = name; s.classList.add('go'); setTimeout(function () { s.remove(); }, 380); };
    var t = setTimeout(end, 1800);
    s.addEventListener('pointerdown', function () { clearTimeout(t); end(); });
  }

  // ---------- notifications ----------
  var box;
  window.DSToast = function (msg, icon, ms) {
    if (!box) { box = D.createElement('div'); box.id = 'dsToasts'; D.body.appendChild(box); }
    var el = D.createElement('div'); el.className = 'dsT'; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="i"></span><span class="m"></span>'; el.querySelector('.i').textContent = icon || '🔔'; el.querySelector('.m').textContent = msg;
    box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
    var gone = false, close = function () { if (gone) return; gone = true; el.classList.add('out'); setTimeout(function () { el.remove(); }, 200); };
    var y0 = null;
    el.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
    el.addEventListener('pointermove', function (e) { if (y0 != null && y0 - e.clientY > 24) close(); });
    el.addEventListener('click', close);
    setTimeout(close, ms || 3200);
    return close;
  };

  // ---------- bottom tab bar (phones) ----------
  var TABS = [['#home', '🏠', 'الرئيسية', 'Home'], ['#town3d', '🏙️', 'المدينة', 'Town'], ['#chess', '♟️', 'الشطرنج', 'Chess'], ['#demo', '🎮', 'الألعاب', 'Games'], ['#social', '👤', 'أنا', 'Me']];
  function tabbar() {
    var n = D.createElement('nav'); n.id = 'dsTab'; n.setAttribute('aria-label', 'tabs');
    n.innerHTML = TABS.map(function (t) { return '<a href="' + t[0] + '"><span>' + t[1] + '</span><em style="font-style:normal" data-a="' + t[2] + '" data-e="' + t[3] + '"></em></a>'; }).join('');
    D.body.appendChild(n);
    var mark = function () {
      var h = location.hash || '#home';
      n.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === h || (h === '#home' && a.getAttribute('href') === '#home')); });
      n.querySelectorAll('em').forEach(function (e) { e.textContent = EN() ? e.dataset.e : e.dataset.a; });
    };
    mark(); addEventListener('hashchange', mark);
    D.querySelectorAll('.lang button,#segLang button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(mark, 80); setTimeout(zonesText, 80); }); });
    n.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === (location.hash || '#home')) scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); });
    // only after sign-in (the gate has no tabs)
    var site = D.getElementById('site'), sync = function () { D.body.classList.toggle('dsIn', !!site && !site.hidden); };
    if (site) { sync(); new MutationObserver(sync).observe(site, { attributes: true, attributeFilter: ['hidden'] }); }
  }

  // ---------- zones launcher ----------
  var Z = [
    ['#town3d', '🏙️', 'المدينة 3D', 'The 3D Town', 'اتمشى، اشتغل، واتخانق بالسلاح', 'Walk, work, fight', 'linear-gradient(135deg,#0ea5e9,#4f46e5)', 1],
    ['#chess', '♟️', 'منطقة الشطرنج', 'Chess Zone', '500 نوع + قطعك انت', '500 kinds + your own pieces', 'linear-gradient(135deg,#1e1b4b,#7c3aed 60%,#f59e0b)', 1],
    ['games/chess/studio.html', '🏪', 'ستوديو القطع', 'Piece Studio', 'لحد 50 قطعة باسمك وشعارك', 'Up to 50 pieces, your name & logo', 'linear-gradient(135deg,#f59e0b,#db2777)', 0, 1],
    ['#demo', '🎮', 'الألعاب', 'Games', 'كل الألعاب في مكان واحد', 'Every game in one place', 'linear-gradient(135deg,#16a34a,#0d9488)', 0],
    ['#social', '👤', 'بروفايلي والريلز', 'My profile & reels', 'غلافك، ميدالياتك، فيديوهاتك', 'Cover, medals, videos', 'linear-gradient(135deg,#ec4899,#8b5cf6)', 0],
    ['#dec9z', '🎂', 'عيد الميلاد 9/12', 'Birthday 9/12', 'اللي نزل واللي جاي', 'What dropped & what is next', 'linear-gradient(135deg,#a855f7,#f43f5e)', 0],
    ['games/chars.html', '🎭', 'معمل الشخصيات', 'Character Lab', 'ارسم وحرّك 2D و3D', 'Draw & animate 2D/3D', 'linear-gradient(135deg,#06b6d4,#a855f7)', 0],
    ['#wa', '💬', 'الشات', 'Chat', 'SpearWay مع أصحابك', 'SpearWay with friends', 'linear-gradient(135deg,#22c55e,#06b6d4)', 0]
  ];
  function zones() {
    var home = D.getElementById('home'); if (!home || D.getElementById('dsZones')) return;
    var s = D.createElement('section'); s.id = 'dsZones'; s.setAttribute('data-v', 'home');
    s.innerHTML = '<div class="wrap"><span class="kicker" data-z="k"></span><h2 data-z="h" style="margin-top:6px"></h2><div class="zg">' + Z.map(function (z, i) {
      return '<a class="zt dsRv' + (z[7] ? ' big' : '') + '" style="--zb:' + z[6] + ';--d:' + i + '" href="' + z[0] + '">' + (z[8] ? '<span class="nw">NEW</span>' : '') + '<span class="e">' + z[1] + '</span><b data-z="' + i + 'a"></b><small data-z="' + i + 'b"></small></a>';
    }).join('') + '</div></div>';
    home.parentNode.insertBefore(s, home.nextSibling);
    zonesText();
  }
  function zonesText() {
    var s = D.getElementById('dsZones'); if (!s) return;
    s.querySelector('[data-z="k"]').textContent = T('كل حاجة في DINOSPEAR', 'Everything in DINOSPEAR');
    s.querySelector('[data-z="h"]').textContent = T('اختار منطقتك', 'Pick your zone');
    Z.forEach(function (z, i) { s.querySelector('[data-z="' + i + 'a"]').textContent = T(z[2], z[3]); s.querySelector('[data-z="' + i + 'b"]').textContent = T(z[4], z[5]); });
  }

  // ---------- reveal on scroll (once) ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function reveal(root) {
    if (!io || still()) { (root || D).querySelectorAll('.dsRv').forEach(function (x) { x.classList.add('in'); }); return; }
    (root || D).querySelectorAll('.feat,.step,.card,.watch,#dsZones .zt,section[data-v="home"] h2').forEach(function (el, i) {
      if (el.classList.contains('in') || el.closest('.sheet')) return;
      if (!el.classList.contains('dsRv')) { el.classList.add('dsRv'); el.style.setProperty('--d', String(i % 6)); }
      io.observe(el);
    });
  }

  // ---------- hero tilt + 9/12 confetti ----------
  function tilt() {
    var p = D.querySelector('.hero .pic'); if (!p || still()) return;
    p.addEventListener('pointermove', function (e) { var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; p.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); p.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); });
    p.addEventListener('pointerleave', function () { p.style.setProperty('--ry', '0deg'); p.style.setProperty('--rx', '0deg'); });
  }
  function confetti() {
    var z = D.querySelector('#dec9z > .wrap > div'); if (!z || still() || z.querySelector('.dsConf')) return;
    var c = D.createElement('div'), C = ['#7c3aed', '#db2777', '#f59e0b', '#06b6d4', '#22c55e', '#fff'], h = '';
    for (var i = 0; i < 26; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + C[i % C.length] + ';animation-duration:' + (6 + Math.random() * 6).toFixed(1) + 's;animation-delay:-' + (Math.random() * 10).toFixed(1) + 's"></i>';
    c.className = 'dsConf'; c.innerHTML = h; z.insertBefore(c, z.firstChild);
  }

  function boot() {
    splash(); tabbar(); zones(); tilt(); confetti(); reveal();
    // cards made later (roadmap, features) get the same entrance
    var mo = new MutationObserver(function () { clearTimeout(mo.t); mo.t = setTimeout(function () { reveal(); }, 120); });
    ['road', 'feats', 'd9List'].forEach(function (id) { var e = D.getElementById(id); if (e) mo.observe(e, { childList: true }); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
