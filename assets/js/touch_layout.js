// DINOSPEAR touch layout V67 (any small on-screen button can be moved) · V01 — on phones, every game gets a ⚙ button: move, resize and fade every control (like PUBG's "customize layout").
// Saved per game in this browser. Loaded by rotate.js (all games) and arcade.js (arcade games). Works with no changes inside the games:
// it finds the joystick + action buttons by common selectors, or anything marked data-tl.
(function () {
  if (window.DS_TL) return;
  var q = location.search.indexOf('tl=1') >= 0;
  var touch = q || matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!touch) { window.DS_TL = { open: function () {} }; return; }
  var SEL = '[data-tl],#joy,#joy2,#lookPad,#mv,.acts>button,.acts>div>button,.pad>button,.pad>div>button,.pad2>button,.pads button,#padR>button';
  var KEY = 'ds_tl_' + (location.pathname.split('/').pop() || 'index').replace(/\W+/g, '_');
  var en = false; try { en = (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  var load = function () { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  var save = function (d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  var data = load(), editing = false, sel = null, drag = null, forced = [];

  // V67 (V2.18.2): «put ANY button anywhere» — besides the game controls, every small on-screen button with an id
  // (pause, menu, back arrow, level chip, online button, camera, HUD buttons…) can be moved too.
  var AUTO_SKIP = /^(dsTL|dsHow)/;
  function hudButtons() {
    var out = [], W = vw() * vh();
    [].slice.call(document.querySelectorAll('button[id],a[id].btn,[role=button][id]')).forEach(function (el) {
      if (AUTO_SKIP.test(el.id) || el.closest('#dsTL,[role=dialog],dialog')) return;
      var r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.width * r.height > W * 0.06) return;
      for (var p = el; p && p !== document.body; p = p.parentElement) { var cs = getComputedStyle(p); if (cs.position === 'fixed') { var pr = p.getBoundingClientRect(); if (pr.width * pr.height > W * 0.45) return; out.push(el); return; } }
    });
    return out;
  }
  function items() {
    var list = [].slice.call(document.querySelectorAll(SEL));
    hudButtons().forEach(function (el) { if (list.indexOf(el) < 0) list.push(el); });
    return list.filter(function (el) { return !el.closest('#dsTL') && !list.some(function (o) { return o !== el && o.contains(el); }); });
  }
  function keyOf(el, i) { return el.dataset.tl || el.id || ('i' + i); }
  function visible(el) { if (el.hidden) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden'; }
  function vw() { return innerWidth; } function vh() { return innerHeight; }

  function apply() {
    items().forEach(function (el, i) {
      var d = data[keyOf(el, i)]; if (!d) return;
      var s = el.style; s.position = 'fixed'; s.margin = '0'; s.right = 'auto'; s.bottom = 'auto'; s.inset = 'auto';
      s.left = Math.round(d.x * vw()) + 'px'; s.top = Math.round(d.y * vh()) + 'px'; s.transformOrigin = ''; s.scale = String((d.s || 1) * bigVal()); s.opacity = String(d.o == null ? 1 : d.o);
      s.zIndex = '7'; el.dataset.tlOn = '1';
    });
  }
  // V65: BIG CONTROLS — one switch (⚙ → "حجم التحكمات") makes every phone button bigger in every game, without opening the editor
  var GROUPS = '.acts,.pad,.pad2,.pads,#padR', bigOn = [];
  function bigVal() { var v = 0; try { v = parseFloat(localStorage.getItem('ds_big')); } catch (e) {} if (!(v >= 1 && v <= 1.6)) v = ('ontouchstart' in window || navigator.maxTouchPoints > 0) ? 1.2 : 1; return v; }
  // V66: every control grows away from its nearest screen corner (one shared point per corner), so neighbours keep their gaps instead of overlapping
  function corner(el) { var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, wide = r.width > vw() * 0.62; return Math.round(wide ? r.width / 2 : cx < vw() / 2 ? -r.left : vw() - r.left) + 'px ' + Math.round(cy < vh() / 2 ? -r.top : vh() - r.top) + 'px'; }
  function bigApply() {
    var b = bigVal(), custom = false, k; for (k in data) { custom = true; break; }
    if (custom || editing || b === 1) { bigOn.forEach(function (el) { el.style.scale = ''; el.style.transformOrigin = ''; delete el.dataset.tlBig; }); bigOn = []; return; }
    var roots = [];
    items().forEach(function (el) { if (!visible(el)) return; var g = el.closest(GROUPS), r = g && g !== el && g.getBoundingClientRect().width / (parseFloat(g.style.scale) || 1) < vw() * 0.62 ? g : el; if (roots.indexOf(r) < 0) roots.push(r); });
    roots.forEach(function (el) { if (el.dataset.tlBig === String(b)) return; if (!el.dataset.tlBig) el.style.transformOrigin = corner(el); el.style.scale = String(b); el.dataset.tlBig = String(b); if (bigOn.indexOf(el) < 0) bigOn.push(el); });
  }
  function freezeAll() {   // before the first move: pin every control where it is now, so nothing jumps when one leaves its row
    items().forEach(function (el, i) {
      var k = keyOf(el, i); if (data[k] || !visible(el)) return;
      var r = el.getBoundingClientRect(), w = el.offsetWidth || r.width, h = el.offsetHeight || r.height;
      data[k] = { x: (r.left + r.width / 2 - w / 2) / vw(), y: (r.top + r.height / 2 - h / 2) / vh(), s: 1, o: 1 };
    });
  }
  function unhide() {   // while editing, show every control even if the game hid it
    items().forEach(function (el) {
      for (var n = el; n && n !== document.body; n = n.parentElement) {
        if (n.hidden) { n.hidden = false; forced.push([n, 'hidden']); }
        if (getComputedStyle(n).display === 'none') { n.style.setProperty('display', n === el ? 'flex' : 'block', 'important'); forced.push([n, 'display']); }
      }
    });
  }
  function rehide() { forced.forEach(function (f) { if (f[1] === 'hidden') f[0].hidden = true; else f[0].style.removeProperty('display'); }); forced = []; }

  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = '#dsTLbtn{position:fixed;z-index:99990;top:calc(env(safe-area-inset-top) + 8px);left:50%;transform:translateX(-50%);width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(15,23,42,.6);color:#fff;font:900 18px system-ui;touch-action:none;display:none;align-items:center;justify-content:center;backdrop-filter:blur(6px)}' +
    '#dsTL{position:fixed;z-index:99999;left:50%;top:calc(env(safe-area-inset-top) + 8px);transform:translateX(-50%);width:min(560px,calc(100vw - 16px));background:rgba(15,23,42,.94);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:10px 12px;font:700 13px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.5);display:none;touch-action:none}' +
    '#dsTL .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center}#dsTL b{font-size:14px}#dsTL label{display:flex;gap:6px;align-items:center}#dsTL input{width:110px;accent-color:#a78bfa}' +
    '#dsTL button{border:0;border-radius:12px;padding:8px 12px;font:900 13px system-ui;color:#fff;background:rgba(255,255,255,.14)}#dsTL button.ok{background:#22c55e;color:#052e16}' +
    'html.tl-edit [data-tl-item]{outline:2px dashed rgba(255,255,255,.8);outline-offset:3px;animation:tlw 1.2s ease-in-out infinite}html.tl-edit [data-tl-item].tl-sel{outline:3px solid #facc15}@keyframes tlw{50%{outline-color:rgba(167,139,250,.9)}}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.id = 'dsTLbtn'; btn.type = 'button'; btn.textContent = '⚙'; btn.title = T('غيّر أماكن التحكمات', 'Edit controls');
  var box = document.createElement('div'); box.id = 'dsTL'; box.setAttribute('dir', en ? 'ltr' : 'rtl');
  box.innerHTML = '<div class="r"><b>' + T('حرّك أي زرار بصباعك', 'Drag any control') + '</b><span id="tlName" style="opacity:.75"></span></div>' +
    '<div class="r" style="margin-top:6px"><label>' + T('الحجم', 'Size') + ' <input id="tlS" type="range" min="50" max="220" value="100"></label><label>' + T('الوضوح', 'Opacity') + ' <input id="tlO" type="range" min="20" max="100" value="100"></label></div>' +
    '<div class="r" style="margin-top:6px"><button type="button" id="tlMove" title="' + T('حرّك اللوحة دي', 'Move this panel') + '">↕</button><button type="button" id="tlAll">' + T('كبّر الكل', 'Bigger all') + '</button><button type="button" id="tlReset">' + T('رجّع الأصلي', 'Reset') + '</button><button type="button" class="ok" id="tlDone">' + T('تم ✓', 'Done ✓') + '</button></div>';
  function mount() { if (!document.body) return; document.body.appendChild(btn); document.body.appendChild(box); }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  function select(el) {
    [].forEach.call(document.querySelectorAll('.tl-sel'), function (n) { n.classList.remove('tl-sel'); });
    sel = el; if (!el) return; el.classList.add('tl-sel');
    var d = data[el.dataset.tlKey] || { s: 1, o: 1 };
    box.querySelector('#tlS').value = Math.round((d.s || 1) * 100); box.querySelector('#tlO').value = Math.round((d.o == null ? 1 : d.o) * 100);
    box.querySelector('#tlName').textContent = '· ' + ((el.innerText || '').trim().split('\n')[0] || (el.id === 'joy' || el.id === 'joy2' ? T('عصا المشي', 'Joystick') : T('زرار', 'Button'))).slice(0, 18);
  }
  function open() {
    editing = true; window.TL_EDITING = true; document.documentElement.classList.add('tl-edit');
    bigOn.forEach(function (el) { el.style.scale = ''; el.style.transformOrigin = ''; delete el.dataset.tlBig; }); bigOn = [];
    unhide(); freezeAll(); save(data); apply();
    items().forEach(function (el, i) { el.setAttribute('data-tl-item', ''); el.dataset.tlKey = keyOf(el, i); });
    box.style.display = 'block'; btn.style.display = 'none'; select(items()[0] || null);
    dispatchEvent(new CustomEvent('tl:edit', { detail: { on: true } }));
  }
  function close() {
    editing = false; window.TL_EDITING = false; document.documentElement.classList.remove('tl-edit'); select(null);
    items().forEach(function (el) { el.removeAttribute('data-tl-item'); }); rehide(); box.style.display = 'none'; save(data);
    dispatchEvent(new CustomEvent('tl:edit', { detail: { on: false } }));
  }
  btn.addEventListener('click', function () { if (window.DS_settings) window.DS_settings(); else open(); });
  box.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  box.querySelector('#tlDone').onclick = close;
  box.querySelector('#tlReset').onclick = function () {
    data = {}; save(data);
    items().forEach(function (el) { ['position', 'margin', 'right', 'bottom', 'inset', 'left', 'top', 'scale', 'opacity', 'zIndex'].forEach(function (p) { el.style[p] = ''; }); delete el.dataset.tlOn; });
    freezeAll(); apply(); if (sel) select(sel);
  };
  var spots = ['calc(env(safe-area-inset-top) + 8px)', 'calc(50% - 70px)', 'calc(100% - 160px)'], spot = 0;   // the panel can sit at the top, middle or bottom so it never hides the button you want
  box.querySelector('#tlMove').onclick = function () { spot = (spot + 1) % 3; box.style.top = spots[spot]; };
  box.querySelector('#tlAll').onclick = function () { for (var k in data) data[k].s = Math.min(2.2, (data[k].s || 1) + 0.15); apply(); save(data); if (sel) select(sel); };
  box.querySelector('#tlS').oninput = function () { if (!sel) return; data[sel.dataset.tlKey].s = this.value / 100; apply(); save(data); };
  box.querySelector('#tlO').oninput = function () { if (!sel) return; data[sel.dataset.tlKey].o = this.value / 100; apply(); save(data); };

  // dragging: in edit mode we catch the touch BEFORE the game sees it
  function hit(e) { var t = e.target; return t && t.closest && t.closest('[data-tl-item]'); }
  addEventListener('pointerdown', function (e) {
    if (!editing) return; var el = hit(e); if (!el) return;
    e.preventDefault(); e.stopImmediatePropagation(); select(el);
    var d = data[el.dataset.tlKey]; drag = { el: el, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: d.x * vw(), y: d.y * vh() };
  }, true);
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return; e.preventDefault(); e.stopImmediatePropagation();
    var r = drag.el.getBoundingClientRect(), d = data[drag.el.dataset.tlKey];
    var nx = Math.max(-r.width * 0.3, Math.min(vw() - r.width * 0.7, drag.x + e.clientX - drag.sx)), ny = Math.max(0, Math.min(vh() - r.height * 0.5, drag.y + e.clientY - drag.sy));
    d.x = nx / vw(); d.y = ny / vh(); apply();
  }, true);
  var endDrag = function (e) { if (!drag || e.pointerId !== drag.id) return; e.stopImmediatePropagation(); drag = null; save(data); };
  addEventListener('pointerup', endDrag, true); addEventListener('pointercancel', endDrag, true);
  ['click', 'touchstart', 'mousedown'].forEach(function (ev) { addEventListener(ev, function (e) { if (editing && hit(e)) { e.stopImmediatePropagation(); if (ev !== 'touchstart') e.preventDefault(); } }, true); });

  // keep the saved layout on (games rebuild / unhide their controls) and only show ⚙ while controls are on screen
  var last = 0;
  function tick(t) {
    if (t - last > 500) { last = t; if (!editing) { apply(); bigApply(); var any = items().some(visible); btn.style.display = any && !document.getElementById('dsDock') ? 'flex' : 'none'; } }   // V09: hidden when the side bar (#dsDock) is there — its ⚙ replaces this button
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  addEventListener('resize', function () { bigOn.forEach(function (el) { el.style.scale = ''; el.style.transformOrigin = ''; delete el.dataset.tlBig; }); bigOn = []; apply(); bigApply(); });
  window.DS_TL = { open: open, close: close, apply: apply, big: function () { apply(); bigApply(); } };
})();
