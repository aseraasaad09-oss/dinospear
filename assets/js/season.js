// DINOSPEAR season V01 — the app changes with the calendar: birthday (9 Dec), Christmas + New Year, Halloween, Ramadan, Eid.
// Loaded by rotate.js on every page. Changes: a ribbon with the greeting, falling particles (not inside games), the tab icon,
// the theme colour and a small badge. Turn it off in ⚙ settings (localStorage ds_events = off). Test any theme with ?season=xmas
(function () {
  if (window.DS_EVENTS) return;
  var en = function () { try { return (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return en() ? e : a; };
  var inGame = /\/games\//.test(location.pathname);
  // Islamic dates move every year — these are the expected dates (may shift by a day).
  var HIJRI = { ramadan: [['2026-02-18', '2026-03-19'], ['2027-02-08', '2027-03-09'], ['2028-01-28', '2028-02-25']], fitr: [['2026-03-20', '2026-03-22'], ['2027-03-10', '2027-03-12'], ['2028-02-26', '2028-02-28']], adha: [['2026-05-27', '2026-05-30'], ['2027-05-16', '2027-05-19'], ['2028-05-05', '2028-05-08']] };
  function inRange(d, list) { var s = d.toISOString().slice(0, 10); return list.some(function (r) { return s >= r[0] && s <= r[1]; }); }
  var THEMES = {
    bday: { ic: '🎂', col: '#ec4899', fx: 'confetti', msg: function (d) { return d.getDate() === 9 ? T('🎂 عيد ميلاد سعيد لصاحب DINOSPEAR! كل سنة وانت طيب 🎉', '🎂 Happy birthday to the creator of DINOSPEAR! 🎉') : T('🎂 فاضل ' + (9 - d.getDate()) + ' يوم على عيد ميلاد صاحب DINOSPEAR (9/12)', '🎂 ' + (9 - d.getDate()) + ' days to the DINOSPEAR creator\'s birthday (9 Dec)'); } },
    xmas: { ic: '🎄', col: '#16a34a', fx: 'snow', msg: function (d) { return d.getMonth() === 0 || d.getDate() === 31 ? T('🎆 سنة جديدة سعيدة من DINOSPEAR!', '🎆 Happy New Year from DINOSPEAR!') : T('🎄 كريسماس سعيد! التلج نازل على DINOSPEAR ❄️', '🎄 Merry Christmas! Snow is falling on DINOSPEAR ❄️'); } },
    halloween: { ic: '🎃', col: '#f97316', fx: 'bats', msg: function () { return T('🎃 هالوين في DINOSPEAR — خلّي بالك من الوطاويط 🦇', '🎃 Halloween in DINOSPEAR — watch out for the bats 🦇'); } },
    ramadan: { ic: '🌙', col: '#eab308', fx: 'lanterns', msg: function () { return T('🌙 رمضان كريم من DINOSPEAR', '🌙 Ramadan Kareem from DINOSPEAR'); } },
    eid: { ic: '🐑', col: '#22c55e', fx: 'confetti', msg: function () { return T('🎉 عيد سعيد! كل سنة وانتو طيبين', '🎉 Eid Mubarak!'); } }
  };
  function pick(d) {
    var q = (location.search.match(/[?&]season=(\w+)/) || [])[1]; if (q) return THEMES[q] ? q : null;
    var m = d.getMonth() + 1, day = d.getDate();
    if (m === 12 && day >= 2 && day <= 9) return 'bday';
    if ((m === 12 && day >= 18) || (m === 1 && day <= 2)) return 'xmas';
    if ((m === 10 && day >= 24) || (m === 11 && day === 1)) return 'halloween';
    if (inRange(d, HIJRI.fitr) || inRange(d, HIJRI.adha)) return 'eid';
    if (inRange(d, HIJRI.ramadan)) return 'ramadan';
    return null;
  }
  var raf = 0, nodes = [];
  function clear() { cancelAnimationFrame(raf); nodes.forEach(function (n) { n.remove(); }); nodes = []; document.documentElement.removeAttribute('data-season'); document.querySelectorAll('link[rel="x-icon-off"]').forEach(function (o) { o.rel = o.dataset.off || 'icon'; }); var m = document.querySelector('meta[name="theme-color"]'); if (m && m.dataset.old) m.content = m.dataset.old; }
  function favicon(emoji) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">' + emoji + '</text></svg>';
    var l = document.createElement('link'); l.rel = 'icon'; l.href = 'data:image/svg+xml,' + encodeURIComponent(svg); l.setAttribute('data-season', '1');
    document.querySelectorAll('link[rel~="icon"]:not([data-season])').forEach(function (o) { o.dataset.off = o.rel; o.rel = 'x-icon-off'; });
    document.head.appendChild(l); nodes.push(l);
  }
  function particles(kind) {
    var cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990'; document.body.appendChild(cv); nodes.push(cv);
    var cx = cv.getContext('2d'), ps = [], N = matchMedia('(prefers-reduced-motion: reduce)').matches || window.DS_LESS_MOTION ? 0 : matchMedia('(pointer:coarse)').matches ? 12 : 45, glyph = { snow: ['❄', '•', '❅'], bats: ['🦇', '🦇', '🍬'], lanterns: ['🏮', '⭐', '🌙'], confetti: ['🎉', '🎈', '✨', '🎁'] }[kind];
    function rs() { cv.width = innerWidth; cv.height = innerHeight; } rs(); addEventListener('resize', rs);
    for (var i = 0; i < N; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 10 + Math.random() * 14, v: 20 + Math.random() * 40, w: Math.random() * 6, g: glyph[i % glyph.length] });
    var last = performance.now(), until = last + 25000;   // 25 s, then it stops so it never gets in the way
    (function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; cx.clearRect(0, 0, cv.width, cv.height);
      var fade = Math.max(0, Math.min(1, (until - now) / 3000)); cx.globalAlpha = (N < 20 ? 0.55 : 0.85) * fade;
      ps.forEach(function (p) { p.y += p.v * dt * (kind === 'bats' ? 0.6 : 1); p.x += Math.sin(now / 900 + p.w) * (kind === 'bats' ? 40 : 12) * dt; if (p.y > innerHeight + 20) { p.y = -20; p.x = Math.random() * innerWidth; } cx.font = p.s + 'px system-ui'; cx.fillStyle = '#fff'; cx.fillText(p.g, p.x, p.y); });
      if (fade > 0) raf = requestAnimationFrame(loop); else cv.remove();
    })(last);
  }
  function apply() {
    clear(); var off = false; try { off = localStorage.getItem('ds_events') === 'off'; } catch (e) {}
    var d = new Date(), key = pick(d); if (key === 'bday') { try { if (localStorage.getItem('ds_bday') === 'off') off = true; } catch (e) {} } if (off || !key) return; var th = THEMES[key];
    document.documentElement.setAttribute('data-season', key);
    favicon(th.ic);
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) { meta.dataset.old = meta.dataset.old || meta.content; meta.content = th.col; }
    var dayKey = 'ds_season_closed_' + key + '_' + d.toISOString().slice(0, 10), closed = false; try { closed = sessionStorage.getItem(dayKey) === '1'; } catch (e) {}
    if (inGame) {   // inside a game: just a small badge for a few seconds, nothing over the controls
      var b = document.createElement('div'); b.textContent = th.ic; b.title = th.msg(d);
      b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 6px);left:50%;transform:translateX(-50%);z-index:9991;font-size:22px;pointer-events:none;transition:opacity 1s;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))';
      document.body.appendChild(b); nodes.push(b); setTimeout(function () { b.style.opacity = '0'; }, 6000); return;
    }
    if (!closed && !document.getElementById('updBox')) {   // never on top of the update box
      var r = document.createElement('div'); r.id = 'dsSeason'; r.dir = en() ? 'ltr' : 'rtl';
      r.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 12px);transform:translateX(-50%);z-index:9992;max-width:min(560px,calc(100vw - 24px));display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:16px;color:#fff;font:800 14px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.4);background:linear-gradient(135deg,' + th.col + ',#1e1b4b)';
      r.innerHTML = '<span style="flex:1;line-height:1.5"></span><button type="button" style="border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:10px;width:30px;height:30px;font-size:14px">✕</button>';
      r.firstChild.textContent = th.msg(d); r.lastChild.onclick = function () { try { sessionStorage.setItem(dayKey, '1'); } catch (e) {} r.remove(); };
      document.body.appendChild(r); nodes.push(r);
    }
    particles(th.fx);
  }
  window.DS_EVENTS = { apply: apply, pick: function () { return pick(new Date()); } };
  if (document.body) apply(); else addEventListener('DOMContentLoaded', apply);
})();
