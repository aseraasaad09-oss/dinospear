// DINOSPEAR games hub V04 — (V70: the card pickers are off, see build) on every game card: 🌐 Online / 📴 Offline  and  2D / 3D, then Play opens that version.
// Saved per card in localStorage ds_pick_<card id>.
// V05: the "no scroll / all on screen" mode is gone — the games list always scrolls up and down (old saved choice is cleared).
(function () {
  // which file plays each look. 'view' = same 3D game seen flat from the top (engine.js ?view=2d)
  var V = {
    dash:      { d2: 'dash.html', d3: 'dash3d.html' },
    duel:      { d2: 'duel.html', d3: 'duel3d.html' },
    hide:      { d3: 'hide.html', d2: 'hide.html?view=2d' },
    mm:        { d3: 'mm.html', d2: 'mm.html?view=2d' },
    zombie:    { d3: 'zombie.html', d2: 'zombie.html?view=2d' },
    aserworld: { d3: 'aserworld.html', d2: 'aserworld.html?view=2d' },
    versus:    { d2: 'versus.html', d3: 'versus3d.html' },
    arcade3d:  { d2: 'arcade/index.html', d3: 'arcade3d.html' }
  };
  V.dash3d = V.dash; V.duel3d = V.duel; V.versus3d = V.versus;   // the separate 3D cards get the same pickers
  var en = function () { return (document.documentElement.lang || 'ar').indexOf('en') === 0; };
  var T = function (e, a) { return en() ? e : a; };
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  function hubOff() { try { return !navigator.onLine || (sessionStorage.getItem('ds_offline') === '1' || localStorage.getItem('ds_play_mode') === 'off') || /[?&]offline=1/.test(location.search); } catch (e) { return !navigator.onLine; } }
  function file(href) { var m = /games\/([^?#]+)/.exec(href || ''); return m ? m[1] : ''; }
  function keyOf(card, a) {
    if (card.id && V[card.id]) return card.id;
    var f = file(a.getAttribute('data-base') || a.getAttribute('href')).replace(/\.html$/, '');
    return V[f] ? f : null;
  }
  function build(card) {
    // V06 (V70): no Online/Offline or 2D/3D buttons on the cards any more — every game opens in the look it was made in,
    // and Online/Offline is ONE setting (assets/js/ds_playmode.js). Old saved card picks are cleared.
    try { if (card.id) localStorage.removeItem('ds_pick_' + card.id); } catch (e) {}
    return;
    var a = card.querySelector('a.btn.go'); if (!a || card.querySelector('.hpick')) return;
    var href = a.getAttribute('href') || ''; if (!/games\//.test(href)) return;
    if (!a.getAttribute('data-base')) a.setAttribute('data-base', href);
    var k = keyOf(card, a), v = k ? V[k] : null;
    var nat = /3d|hide|mm|zombie|aserworld|moto/.test(file(href)) ? '3' : '2';   // the look the game was made in
    var id = card.id || file(href), p = {};
    try { p = JSON.parse(get('ds_pick_' + id, '{}')) || {}; } catch (e) {}
    if (p.net !== 'off') p.net = 'on';
    if (!p.dim || (!v && p.dim !== nat)) p.dim = nat;
    var box = document.createElement('div'); box.className = 'hpick';
    function seg(name, opts) {
      var s = document.createElement('div'); s.className = 'hseg'; s.setAttribute('role', 'group');
      opts.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.k = name; b.dataset.v = o[0];
        b.onclick = function (e) {
          e.preventDefault(); e.stopPropagation();
          if (b.classList.contains('soon')) { b.animate && b.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 220); return; }
          p[name] = o[0]; set('ds_pick_' + id, JSON.stringify(p)); paint();
        };
        s.appendChild(b);
      });
      box.appendChild(s);
    }
    seg('net', [['on'], ['off']]); seg('dim', [['2'], ['3']]);
    a.parentNode.insertBefore(box, a);
    function paint() {
      [].forEach.call(box.querySelectorAll('button'), function (b) {
        var noNet = b.dataset.k === 'net' && b.dataset.v === 'on' && hubOff();
        if (noNet && p.net === 'on') p.net = 'off';   // no internet / offline hub → offline
        var soon = noNet || (b.dataset.k === 'dim' && !v && b.dataset.v !== nat);
        b.classList.toggle('soon', soon); b.classList.toggle('on', p[b.dataset.k] === b.dataset.v);
        b.textContent = b.dataset.k === 'net' ? (b.dataset.v === 'on' ? '🌐 ' + T('Online', 'أونلاين') : '📴 ' + T('Offline', 'أوفلاين'))
          : (b.dataset.v === '2' ? '▦ 2D' : '🧊 3D') + (soon ? ' · ' + T('soon', 'قريب') : '');
        b.title = noNet ? T('Online needs internet', 'الأونلاين محتاج نت') : soon ? T('This look is still being made', 'الشكل ده لسه بيتعمل') : '';
      });
      [].forEach.call(box.querySelectorAll('button'), function (b) { b.classList.toggle('on', p[b.dataset.k] === b.dataset.v); });
      var base = a.getAttribute('data-base'), url = base;
      if (v) url = base.replace(/games\/[^?#]+/, 'games/' + (p.dim === '3' ? v.d3 : v.d2).replace(/\?.*/, ''))
        + (/\?view=2d/.test(p.dim === '3' ? v.d3 : v.d2) ? '?view=2d' : '');
      url += (url.indexOf('?') < 0 ? '?' : '&') + (p.net === 'off' ? 'offline=1' : 'online=1');
      a.setAttribute('href', url);
    }
    paint(); box._paint = paint;
  }
  function all() { [].forEach.call(document.querySelectorAll('#hub .gcard'), build); }
  function relabel() { [].forEach.call(document.querySelectorAll('#hub .hpick'), function (b) { b._paint && b._paint(); }); sbtn(); }

  // ---------- scroll / no scroll ----------
  var sb = null;
  function noScroll() { return false; }
  function sbtn() {
    if (!sb) return;
    sb.textContent = noScroll() ? '▦ ' + T('All on screen', 'كله قدامك') : '↕ ' + T('Scroll', 'سكرول');
    sb.title = T('Games list: scroll, or every game on one screen', 'قايمة الألعاب: بسكرول، أو كل الألعاب قدامك من غير سكرول');
  }
  function fit() {
    var hub = document.getElementById('hub'); if (!hub) return;
    var on = noScroll(); document.documentElement.classList.toggle('hub-noscroll', on);
    var g = hub.querySelector('.games'); if (!g) return;
    if (!on || hub.hidden) { g.style.gridTemplateColumns = ''; g.style.removeProperty('--hrow'); return; }
    var cards = [].filter.call(g.querySelectorAll('.gcard'), function (c) { return !c.hidden; }), n = cards.length || 1;
    var top = g.getBoundingClientRect().top - hub.getBoundingClientRect().top;
    var W = Math.min(g.clientWidth || innerWidth, document.documentElement.clientWidth - 20), H = Math.max(160, innerHeight - top - 10), best = 1, bs = 0;
    for (var c = 1; c <= n; c++) {   // pick the column count that gives the biggest cards that still fit
      var r = Math.ceil(n / c), cw = (W - (c - 1) * 8) / c, ch = (H - (r - 1) * 8) / r, s = Math.min(cw * 0.8, ch);
      if (cw >= 118 && ch >= 92 && s > bs) { bs = s; best = c; }
    }
    var rows = Math.ceil(n / best);
    g.dataset.fit = n + 'x' + best + ' W' + W + ' H' + H;
    g.style.gridTemplateColumns = 'repeat(' + best + ',minmax(0,1fr))';
    g.style.setProperty('--hrow', Math.floor((H - (rows - 1) * 8) / rows) + 'px');
  }
  function start() {
    var hub = document.getElementById('hub'); if (!hub) return;
    try { localStorage.removeItem('ds_hub_scroll'); } catch (e) {}   // V05: always scroll
    all();
    var lb = hub.querySelector('.top .lang');
    if (false && lb && !sb) {   // V05: no scroll / no-scroll button any more
      sb = document.createElement('button'); sb.type = 'button'; sb.className = 'hscrollb';
      sb.onclick = function () { set('ds_hub_scroll', noScroll() ? '1' : '0'); sbtn(); fit(); };
      lb.appendChild(sb); sbtn();
    }
    [].forEach.call(hub.querySelectorAll('.lang button[data-l]'), function (b) { b.addEventListener('click', function () { setTimeout(relabel, 40); }); });
    new MutationObserver(function () { all(); fit(); }).observe(hub, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    addEventListener('resize', fit); fit(); setTimeout(fit, 400);
  }
  window.DS_HUB4 = { fit: fit, V: V };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
