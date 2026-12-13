/* DINOSPEAR feel V01 (14/12, V2.17) — loaded on every page by guard.js.
   1) Button feel (from the «UI Moments» TikTok tip): every button and card gives a small press, a soft ripple from the finger, and a little lift on hover.
      Turned off by ds_motion=less or the system's «reduce motion».
   2) Game controller (from the «Console Skill» tip): plug in or pair any controller (Xbox, PlayStation, Switch Pro, phone gamepads) and every game
      on the site works with it: the controller presses the same keys as the keyboard (arrows, Space, X, Shift, Enter, Esc).
      No game needs changes. A small 🎮 note shows when a controller joins. */
(function () {
  if (window.__dsFeel) return; window.__dsFeel = 1;
  var EN = false; try { EN = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var calm = false; try { calm = localStorage.getItem('ds_motion') === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ---------- 1) press + ripple ----------
  if (!calm) {
    var st = document.createElement('style');
    st.textContent =
      '.dsf-rw{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:0}.dsf-rip{position:absolute;border-radius:50%;pointer-events:none;background:currentColor;opacity:.22;transform:scale(0);animation:dsfRip .55s ease-out forwards;z-index:0}' +
      '@keyframes dsfRip{to{transform:scale(1);opacity:0}}' +
      '.dsf-press{transition:transform .12s cubic-bezier(.3,1.6,.5,1),filter .12s!important;transform:scale(.95)!important;filter:brightness(1.12)}' +
      '@media (hover:hover){.dsf-lift{transition:transform .18s ease,box-shadow .18s ease}.dsf-lift:hover{transform:translateY(-2px)}}';
    (document.head || document.documentElement).appendChild(st);
    var SEL = 'button,.b,.btn,[role="button"],a.card,.card[onclick],.tile,.chip';
    var skip = function (el) { return !el || el.disabled || el.closest('canvas,[data-nofeel]') || el.offsetWidth > 700 || el.offsetHeight > 300; };
    document.addEventListener('pointerdown', function (e) {
      var el = e.target && e.target.closest && e.target.closest(SEL); if (skip(el)) return;
      el.classList.add('dsf-press');
      var cs = getComputedStyle(el);
      if (cs.display !== 'inline' && el.children.length < 8) {
        if (cs.position === 'static') el.style.position = 'relative';
        var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, w = document.createElement('span'), s = document.createElement('span');
        w.className = 'dsf-rw'; s.className = 'dsf-rip'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
        w.appendChild(s); el.appendChild(w); setTimeout(function () { w.remove(); }, 600);   // the ripple sits in its own clipped layer, so badges on the button are never cut
      }
    }, { passive: true, capture: true });
    var up = function () { var p = document.querySelectorAll('.dsf-press'); for (var i = 0; i < p.length; i++) p[i].classList.remove('dsf-press'); };
    document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  }

  // ---------- 2) game controller → keyboard ----------
  // standard mapping: 0 A · 1 B · 2 X · 3 Y · 4 LB · 5 RB · 6 LT · 7 RT · 8 Back · 9 Start · 12-15 d-pad up/down/left/right
  var KEYS = {
    up: ['ArrowUp', 'ArrowUp', 38], down: ['ArrowDown', 'ArrowDown', 40], left: ['ArrowLeft', 'ArrowLeft', 37], right: ['ArrowRight', 'ArrowRight', 39],
    a: [' ', 'Space', 32], b: ['x', 'KeyX', 88], x: ['x', 'KeyX', 88], y: ['e', 'KeyE', 69], lb: ['Shift', 'ShiftLeft', 16], rb: ['Shift', 'ShiftLeft', 16],
    lt: ['q', 'KeyQ', 81], rt: ['Shift', 'ShiftLeft', 16], start: ['Escape', 'Escape', 27], back: ['m', 'KeyM', 77]
  };
  var BTN = { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 6: 'lt', 7: 'rt', 8: 'back', 9: 'start', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  var held = {}, running = false;
  function fire(type, name) {
    var k = KEYS[name]; if (!k) return;
    var t = document.activeElement && document.activeElement !== document.body ? document.activeElement : document;
    if (t.tagName === 'IFRAME') t = document;
    var ev = new KeyboardEvent(type, { key: k[0], code: k[1], keyCode: k[2], which: k[2], bubbles: true, cancelable: true });
    try { Object.defineProperty(ev, 'keyCode', { get: function () { return k[2]; } }); Object.defineProperty(ev, 'which', { get: function () { return k[2]; } }); } catch (e) {}
    t.dispatchEvent(ev);
    // on a menu with no game listening, A presses the focused button
    if (type === 'keydown' && name === 'a' && t !== document && /^(BUTTON|A)$/.test(t.tagName) && !ev.defaultPrevented) t.click();
  }
  function set(name, on) { var key = KEYS[name] ? KEYS[name][0] : name; var id = name; if (!!held[id] === on) return; held[id] = on; fire(on ? 'keydown' : 'keyup', name); }
  function poll() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], any = false;
    var now = {};
    for (var i = 0; i < pads.length; i++) {
      var p = pads[i]; if (!p || !p.connected) continue; any = true;
      for (var b in BTN) { var bt = p.buttons[b]; if (bt && (bt.pressed || bt.value > .5)) now[BTN[b]] = 1; }
      var ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (ax < -.45) now.left = 1; if (ax > .45) now.right = 1; if (ay < -.55) now.up = 1; if (ay > .55) now.down = 1;
    }
    for (var n in KEYS) set(n, !!now[n]);
    if (any) requestAnimationFrame(poll); else running = false;
  }
  function note(m) {
    var d = document.createElement('div');
    d.textContent = m; d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483200;background:rgba(10,12,28,.9);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:8px 16px;font:800 14px Cairo,system-ui,sans-serif;pointer-events:none;transition:opacity .4s';
    document.body.appendChild(d); setTimeout(function () { d.style.opacity = 0; }, 2600); setTimeout(function () { d.remove(); }, 3100);
  }
  addEventListener('gamepadconnected', function (e) {
    note('🎮 ' + (EN ? 'Controller connected — A jump · X attack · RB dash · Start pause' : 'الدراع اتوصل — A نط · X ضرب · RB اندفاع · Start وقف'));
    if (!running) { running = true; requestAnimationFrame(poll); }
  });
  addEventListener('gamepaddisconnected', function () { note('🎮 ' + (EN ? 'Controller left' : 'الدراع اتشال')); });
  // a controller that was already plugged in before the page opened shows up on its first button press
  window.DSFeel = { held: held, poll: function () { if (!running) { running = true; requestAnimationFrame(poll); } } };
})();
