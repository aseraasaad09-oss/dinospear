/* DINOSPEAR hub ideas V01 (9/12): game of the day · random game · days-in-a-row streak · search the games.
   Works on the cards already in the hub (.games .gcard) — add <div data-ideas912></div> above them. */
(function () {
  var box = document.querySelector('[data-ideas912]'), wrap = document.querySelector('.games'); if (!box || !wrap) return;
  var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  var cards = [].slice.call(wrap.querySelectorAll('.gcard')); if (!cards.length) return;
  var name = function (c) { var h = c.querySelector('h2'); var s = h ? h.textContent.trim() : ''; var p = s.split('·').map(function (x) { return x.trim(); }), arx = /[؀-ۿ]/, hit = p.filter(function (x) { return arx.test(x) !== en; }); return hit[0] || p[0] || s; };
  var icon = function (c) { var a = c.querySelector('.art'); return a ? (a.childNodes[0].textContent || '').trim() : '🎮'; };
  // --- days in a row ---
  var day = function (t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  var st = {}; try { st = JSON.parse(localStorage.getItem('ds_streak') || '{}') || {}; } catch (e) {}
  var today = day(Date.now()), yest = day(Date.now() - 864e5);
  if (st.d !== today) { st.n = st.d === yest ? (st.n || 0) + 1 : 1; st.d = today; st.best = Math.max(st.best || 0, st.n); try { localStorage.setItem('ds_streak', JSON.stringify(st)); } catch (e) {} }
  // --- game of the day (same for everyone that day) ---
  var seed = 0; today.split('').forEach(function (ch) { seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
  var pick = cards[seed % cards.length];
  var css = document.createElement('style');
  css.textContent = '#dsIdeas{max-width:720px;margin:0 auto 14px;display:grid;gap:10px;font-family:Cairo,system-ui,Tahoma,sans-serif}' +
    '#dsIdeas .row{display:grid;grid-template-columns:1fr auto;gap:10px}' +
    '#dsIdeas .day{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;border:0;cursor:pointer;text-align:start;font:inherit;box-shadow:0 10px 26px rgba(124,58,237,.35)}' +
    '#dsIdeas .day i{font-style:normal;font-size:34px}#dsIdeas .day small{display:block;font-weight:800;opacity:.9;font-size:12px}#dsIdeas .day b{font-size:17px;font-weight:900;line-height:1.3}' +
    '#dsIdeas .fire{display:grid;place-items:center;padding:8px 14px;border-radius:18px;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;min-width:86px;text-align:center}' +
    '#dsIdeas .fire b{font-size:24px;font-weight:900;line-height:1}#dsIdeas .fire small{font-size:11px;font-weight:800;opacity:.95}' +
    '#dsIdeas .find{display:grid;grid-template-columns:1fr auto;gap:8px}' +
    '#dsIdeas input{padding:12px 14px;border-radius:14px;border:1px solid rgba(148,163,184,.5);background:rgba(15,23,42,.06);color:inherit;font:700 15px inherit;min-width:0}' +
    '#dsIdeas .rnd{border:0;border-radius:14px;padding:0 16px;font:900 15px inherit;color:#fff;background:linear-gradient(135deg,#0ea5e9,#6366f1);cursor:pointer;min-height:46px}' +
    '#dsIdeas .none{text-align:center;font-weight:800;opacity:.7}' +
    '.gcard.ds-pick{outline:4px solid #facc15;outline-offset:3px;animation:dsPk 1s ease-in-out 3}@keyframes dsPk{50%{transform:scale(1.03)}}';
  document.head.appendChild(css);
  box.id = 'dsIdeas'; box.dir = en ? 'ltr' : 'rtl';
  box.innerHTML = '<div class="row"><button type="button" class="day"><i>' + icon(pick) + '</i><span><small>🎯 ' + T('لعبة النهارده', 'Game of the day') + '</small><b>' + name(pick) + '</b></span></button>' +
    '<div class="fire" title="' + T('أحسن سلسلة: ', 'Best streak: ') + (st.best || 1) + '"><b>🔥 ' + st.n + '</b><small>' + T(st.n === 1 ? 'يوم' : 'أيام ورا بعض', st.n === 1 ? 'day' : 'days in a row') + '</small></div></div>' +
    '<div class="find"><input type="search" placeholder="🔎 ' + T('دوّر على لعبة…', 'Search the games…') + '" aria-label="' + T('دوّر على لعبة', 'Search the games') + '"><button type="button" class="rnd">🎲 ' + T('عشوائي', 'Random') + '</button></div><div class="none" hidden>' + T('مفيش لعبة بالاسم ده', 'No game with that name') + '</div>';
  function show(c) { cards.forEach(function (x) { x.classList.remove('ds-pick'); }); c.hidden = false; c.style.display = ''; c.scrollIntoView({ behavior: 'smooth', block: 'center' }); void c.offsetWidth; c.classList.add('ds-pick'); }
  // the hub fills its texts after sign-in / language change, so keep the card's name and icon fresh
  function paintDay() { var d = box.querySelector('.day'), nm = name(pick) || (pick.id || '').toUpperCase(); if (d.querySelector('b').textContent !== nm) d.querySelector('b').textContent = nm; if (d.querySelector('i').textContent !== icon(pick)) d.querySelector('i').textContent = icon(pick); }
  paintDay(); setInterval(paintDay, 2000);
  box.querySelector('.day').onclick = function () { show(pick); };
  box.querySelector('.rnd').onclick = function () { var vis = cards.filter(function (c) { return c.style.display !== 'none'; }); show((vis.length ? vis : cards)[Math.floor(Math.random() * (vis.length || cards.length))]); };
  var inp = box.querySelector('input'), none = box.querySelector('.none');
  inp.oninput = function () {
    var q = inp.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (c) { var ok = !q || c.textContent.toLowerCase().indexOf(q) >= 0; c.style.display = ok ? '' : 'none'; if (ok) n++; });
    none.hidden = n > 0;
  };
})();
