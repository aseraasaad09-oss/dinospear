// DINOSPEAR keys V01 — change ANY keyboard key in ANY game (e.g. play with R instead of W). No changes needed inside the games:
// a real key press of your new key is swallowed and the game receives the key it expects instead.
// Saved per game (localStorage ds_keys_<page>) or for all games (ds_keys__all). Loaded by rotate.js, arcade.js and the pages without rotate.js.
// Desktop: a small ⚙ button (top middle) + F2 open the settings. Typing in text boxes is never changed.
(function () {
  if (window.DS_KEYS) return;
  // V02: folder + file (demo/index.html ≠ town/index.html ≠ boards/index.html), so a key you change in one game never shows up in another
  var PAGE = location.pathname.split('/').slice(-2).join('/').replace(/\/$/, '/index.html').replace(/\W+/g, '_');
  try { ['ds_keys_index_html', 'ds_keys_seen_index_html', 'ds_keys_index'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}   // the old shared key of every index.html page
  var KP = 'ds_keys_' + PAGE, KA = 'ds_keys__all', KS = 'ds_keys_seen_' + PAGE;
  var en = false; try { en = (localStorage.getItem('aser_lang') || 'ar') === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  var wr = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var touch = matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches;

  // ---------- key facts ----------
  var SPECIAL = { Space: [' ', 32], ShiftLeft: ['Shift', 16], ShiftRight: ['Shift', 16], ControlLeft: ['Control', 17], ControlRight: ['Control', 17], AltLeft: ['Alt', 18],
    Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], Backspace: ['Backspace', 8], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40] };
  function info(code) {
    if (SPECIAL[code]) return { key: SPECIAL[code][0], kc: SPECIAL[code][1] };
    var m = /^Key([A-Z])$/.exec(code); if (m) return { key: m[1].toLowerCase(), kc: m[1].charCodeAt(0) };
    m = /^Digit(\d)$/.exec(code); if (m) return { key: m[1], kc: 48 + +m[1] };
    m = /^F(\d+)$/.exec(code); if (m) return { key: code, kc: 111 + +m[1] };
    return { key: code, kc: 0 };
  }
  function label(code) {
    var n = { Space: T('مسافة', 'Space'), ShiftLeft: 'Shift', ShiftRight: 'Shift R', ControlLeft: 'Ctrl', ControlRight: 'Ctrl R', AltLeft: 'Alt', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', Backspace: '⌫',
      ArrowLeft: '←', ArrowUp: '↑', ArrowRight: '→', ArrowDown: '↓' }[code];
    if (n) return n; var m = /^(?:Key|Digit)(.)$/.exec(code); return m ? m[1] : code;
  }
  var HINT = { KeyW: T('قدّام', 'forward'), KeyS: T('ورا', 'back'), KeyA: T('شمال', 'left'), KeyD: T('يمين', 'right'), ArrowUp: T('فوق', 'up'), ArrowDown: T('تحت', 'down'), ArrowLeft: T('شمال', 'left'), ArrowRight: T('يمين', 'right'),
    Space: T('نط / أكشن', 'jump / action'), ShiftLeft: T('جري / داش', 'run / dash'), Escape: T('إيقاف', 'pause') };
  function codeFromKeyChar(ch) {
    if (ch === ' ') return 'Space'; if (/^[a-z]$/i.test(ch)) return 'Key' + ch.toUpperCase(); if (/^\d$/.test(ch)) return 'Digit' + ch;
    if (/^(Arrow(Up|Down|Left|Right)|Enter|Escape|Tab)$/.test(ch)) return ch; if (ch === 'Shift') return 'ShiftLeft'; if (ch === 'Control') return 'ControlLeft'; return null;
  }

  // ---------- the map: physical code → code the game expects ----------
  var map = {};
  function build() {
    map = {}; var all = rd(KA, {}), own = rd(KP, {}), k;
    for (k in all) map[k] = all[k]; for (k in own) map[k] = own[k];
  }
  build();
  function stolen(code) { for (var k in map) if (map[k] === code && k !== code) return true; return false; }   // W moved to R → plain W does nothing

  var seen = rd(KS, []), seenDirty = false;
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  var capture = null;   // while the panel waits for "press the new key"
  function onKey(e) {
    if (!e.isTrusted) return;
    if (capture && e.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); var c = capture; capture = null; c(e.code); return; }
    if (capture) { e.stopImmediatePropagation(); return; }
    if (e.code === 'F2' && e.type === 'keydown' && !typing(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); openSettings(); return; }
    if (typing(e.target) || document.getElementById('dsKeys')) return;
    var to = map.hasOwnProperty(e.code) ? map[e.code] : (stolen(e.code) ? '' : null);
    var real = to == null ? e.code : to;
    if (real && seen.indexOf(real) < 0 && seen.length < 60) { seen.push(real); seenDirty = true; }
    if (to == null || to === e.code) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!to) return;
    var f = info(to), ev = new KeyboardEvent(e.type, { key: f.key, code: to, bubbles: true, cancelable: true, repeat: e.repeat, shiftKey: to.indexOf('Shift') === 0 || e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, location: /Right$/.test(to) ? 2 : /Left$/.test(to) && /Shift|Control|Alt/.test(to) ? 1 : 0 });
    try { Object.defineProperty(ev, 'keyCode', { get: function () { return f.kc; } }); Object.defineProperty(ev, 'which', { get: function () { return f.kc; } }); } catch (er) {}
    (e.target && e.target.dispatchEvent ? e.target : document).dispatchEvent(ev);
  }
  addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true);
  setInterval(function () { if (seenDirty) { seenDirty = false; wr(KS, seen); } }, 3000);

  // ---------- which keys does this game use? read its own code ----------
  var found = null;
  function scan() {
    if (found) return Promise.resolve(found);
    var txt = [].map.call(document.querySelectorAll('script:not([src])'), function (s) { return s.textContent; }).join('\n');
    var srcs = [].map.call(document.querySelectorAll('script[src]'), function (s) { return s.src; }).filter(function (u) { return u.indexOf(location.origin) === 0 && !/\/(assets\/js|vendor)\//.test(u) && !/three|supabase/i.test(u); });
    (window.DS_KEYS_SRC || []).forEach(function (u) { srcs.push(new URL(u, location.href).href); });
    var im = /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+\.js)[^'"]*['"]/g, mi; while ((mi = im.exec(txt))) { var iu = new URL(mi[1], location.href).href; if (srcs.indexOf(iu) < 0 && !/three|supabase|assets\/js/i.test(iu)) srcs.push(iu); }   // module games: engine.js, arcade.js, tt_*.js
    return Promise.all(srcs.slice(0, 8).map(function (u) { return fetch(u).then(function (r) { return r.text(); }).catch(function () { return ''; }); })).then(function (more) {
      txt += '\n' + more.join('\n'); var s = {};
      (txt.match(/\b(Key[A-Z]|Digit\d|Arrow(?:Up|Down|Left|Right)|Space|Shift(?:Left|Right)|Control(?:Left|Right)|Enter|Escape|Tab)\b/g) || []).forEach(function (c) { s[c] = 1; });
      var re = /(?:key|k)\s*(?:===?|==)\s*['"]([a-zA-Z0-9 ]|Arrow\w+|Shift|Enter|Escape|Control)['"]|case\s+['"]([a-zA-Z0-9 ]|Arrow\w+|Shift|Enter|Escape)['"]/g, m;
      while ((m = re.exec(txt))) { var c = codeFromKeyChar(m[1] || m[2]); if (c) s[c] = 1; }
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].forEach(function (c) { s[c] = 1; });
      seen.forEach(function (c) { s[c] = 1; });
      for (var k in map) { s[map[k]] = 1; }
      var order = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space', 'ShiftLeft'];
      found = Object.keys(s).filter(function (c) { return c !== 'F2' && c !== 'ShiftRight' && c !== 'ControlRight'; }).sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); if (ia < 0) ia = 99; if (ib < 0) ib = 99; return ia - ib || (a < b ? -1 : 1); });
      return found;
    });
  }

  // ---------- panel ----------
  var scope = 'game';   // 'game' = only this game, 'all' = every game on the site
  function physOf(code, m) { for (var k in m) if (m[k] === code && k !== code) return k; return code; }
  function open() {
    var old = document.getElementById('dsKeys'); if (old) { old.remove(); return; }
    scan().then(render);
  }
  function render(list) {
    var old = document.getElementById('dsKeys'); if (old) old.remove();
    var m = scope === 'all' ? rd(KA, {}) : (function () { var a = rd(KA, {}), o = rd(KP, {}), r = {}, k; for (k in a) r[k] = a[k]; for (k in o) r[k] = o[k]; return r; })();
    var w = document.createElement('div'); w.id = 'dsKeys'; w.dir = en ? 'ltr' : 'rtl';
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(5,8,20,.72);display:flex;align-items:center;justify-content:center;padding:12px;font:700 14px system-ui,sans-serif;color:#fff';
    var B = 'border:0;border-radius:11px;padding:8px 12px;font:800 13px system-ui;color:#fff;background:rgba(255,255,255,.12);cursor:pointer';
    var h = '<div style="background:#0f172a;border:1px solid rgba(255,255,255,.18);border-radius:20px;padding:14px;max-width:460px;width:100%;max-height:calc(100vh - 24px);display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:17px">⌨ ' + T('غيّر زراير التحكم', 'Change the keys') + '</b><button type="button" data-x style="' + B + ';width:34px;padding:0;height:34px">✕</button></div>' +
      '<div style="display:flex;gap:6px;margin:10px 0">' + [['game', T('اللعبة دي بس', 'This game only')], ['all', T('كل الألعاب', 'All games')]].map(function (o) { return '<button type="button" data-scope="' + o[0] + '" style="' + B + ';flex:1;' + (scope === o[0] ? 'background:#22c55e;color:#052e16' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div style="opacity:.7;font-size:12.5px;margin-bottom:6px">' + T('دوس على الزرار اللي عايز تغيّره، وبعدين دوس الزرار الجديد من الكيبورد.', 'Click a key, then press the new key on your keyboard.') + '</div>' +
      '<div style="overflow:auto;flex:1;min-height:0">';
    list.forEach(function (code) {
      var p = physOf(code, m), ch = p !== code;
      h += '<div style="display:flex;align-items:center;gap:8px;padding:6px 2px;border-bottom:1px solid rgba(255,255,255,.07)"><span style="flex:1;min-width:0"><b style="display:inline-block;min-width:44px;text-align:center;background:rgba(255,255,255,.1);border-radius:8px;padding:3px 6px">' + label(code) + '</b> <span style="opacity:.6;font-size:12px">' + (HINT[code] || '') + '</span></span>' +
        '<span style="opacity:.5">→</span><button type="button" data-set="' + code + '" style="' + B + ';min-width:84px;' + (ch ? 'background:#a78bfa;color:#140b2e' : '') + '">' + label(p) + '</button>' +
        (ch ? '<button type="button" data-undo="' + code + '" title="' + T('رجّعه', 'Undo') + '" style="' + B + ';padding:8px 9px">↺</button>' : '<span style="width:34px"></span>') + '</div>';
    });
    h += '</div><div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button type="button" data-add style="' + B + ';flex:1">＋ ' + T('زرار تاني', 'Another key') + '</button><button type="button" data-reset style="' + B + ';flex:1">' + T('رجّع الأصلي', 'Reset') + '</button>' +
      (window.DS_settings ? '<button type="button" data-more style="' + B + ';flex:1">⚙ ' + T('إعدادات تانية', 'More settings') + '</button>' : '') + '<button type="button" data-x style="' + B + ';flex:1;background:#22c55e;color:#052e16">' + T('تم ✓', 'Done ✓') + '</button></div>' +
      '<div data-msg style="min-height:18px;margin-top:8px;font-size:13px;color:#fde68a;text-align:center"></div></div>';
    w.innerHTML = h; document.body.appendChild(w);
    var msg = w.querySelector('[data-msg]');
    function setMap(code, phys) {   // the game's key `code` will now come from the key `phys`
      var k = scope === 'all' ? KA : KP, mm = rd(k, {});
      for (var x in mm) if (mm[x] === code) delete mm[x];
      if (scope === 'game') { var a = rd(KA, {}); for (var y in a) if (a[y] === code && y !== phys) mm[y] = y; }   // this game overrides the all-games setting
      if (phys !== code) mm[phys] = code;
      wr(k, mm); build(); render(list);
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (e.target === w || (b && b.hasAttribute('data-x'))) { capture = null; w.remove(); return; } if (!b) return;
      if (b.dataset.scope) { scope = b.dataset.scope; render(list); return; }
      if (b.dataset.set) { var code = b.dataset.set; b.textContent = T('دوس…', 'Press…'); b.style.background = '#facc15'; b.style.color = '#111'; msg.textContent = T('دوس الزرار الجديد لـ ', 'Press the new key for ') + label(code) + ' (Esc = ' + T('إلغاء', 'cancel') + ')';
        capture = function (c) { if (c === 'Escape' && code !== 'Escape') { render(list); return; } if (c === 'F2') { msg.textContent = T('F2 محجوز للإعدادات', 'F2 opens settings'); render(list); return; } setMap(code, c); }; return; }
      if (b.dataset.undo) { setMap(b.dataset.undo, b.dataset.undo); return; }
      if (b.hasAttribute('data-add')) { msg.textContent = T('دوس الزرار اللي اللعبة بتستخدمه…', 'Press the key the game uses…');
        capture = function (c) { if (c === 'Escape') { render(list); return; } if (list.indexOf(c) < 0) list.push(c); render(list); var nb = document.querySelector('#dsKeys [data-set="' + c + '"]'); nb && nb.click(); }; return; }
      if (b.hasAttribute('data-reset')) { wr(scope === 'all' ? KA : KP, {}); build(); render(list); return; }
      if (b.hasAttribute('data-more')) { capture = null; w.remove(); window.DS_settings(); }
    });
  }
  function openSettings() { if (window.DS_settings) window.DS_settings(); else open(); }

  // ---------- desktop ⚙ button (phones already have it from touch_layout.js) ----------
  function btn() {
    if (touch || document.getElementById('dsKeyBtn') || window.DS_KEYS_NOBTN || location.pathname.indexOf('/games/') < 0) return;   // only inside games, not on the hub
    var b = document.createElement('button'); b.id = 'dsKeyBtn'; b.type = 'button'; b.textContent = '⚙'; b.title = T('الإعدادات والتحكم (F2)', 'Settings & controls (F2)');
    b.style.cssText = 'position:fixed;z-index:99990;top:calc(50% - 76px);right:12px;width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.3);background:rgba(15,23,42,.55);color:#fff;font:900 16px system-ui;cursor:pointer;opacity:.55;padding:0;transition:opacity .2s';
    b.onmouseenter = function () { b.style.opacity = '1'; }; b.onmouseleave = function () { b.style.opacity = '.55'; };
    b.onclick = function (e) { e.stopPropagation(); if (document.pointerLockElement) document.exitPointerLock(); openSettings(); };
    b.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    document.body.appendChild(b);
  }
  if (document.body) btn(); else addEventListener('DOMContentLoaded', btn);

  window.DS_KEYS = { open: open, map: function () { return map; }, scan: scan, reload: build };
})();
