/* DINOSPEAR TV V01 (10/12) — playing on a TV with a remote.
   On by itself on smart TVs (Tizen, webOS, Android TV, Fire TV, Google TV…), or from Settings → 📺 TV mode, or ?tv=1 / ?tv=0.
   - bigger text and buttons for the sofa, and a 4% safe margin (TVs cut the edges)
   - the remote's arrows move a big yellow focus ring between buttons; OK presses it; Back goes back
   - inside a game (full-screen canvas, nothing focused) the arrows stay the game's arrows
   Loaded on every page by guard.js. Saved in localStorage ds_tv = 'on' | 'off' (unset = detect). */
(function () {
  'use strict';
  if (window.DS_TV) return;
  var get = function () { try { return localStorage.getItem('ds_tv'); } catch (e) { return null; } };
  var q = /[?&]tv=([01])/.exec(location.search); if (q) try { localStorage.setItem('ds_tv', q[1] === '1' ? 'on' : 'off'); } catch (e) {}
  var isTV = /SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|HbbTV|BRAVIA|AFT[A-Z]|Android TV|GoogleTV|CrKey|Roku|VIDAA|Viera|AQUOS|PhilipsTV|DTV/i.test(navigator.userAgent);
  function on() { var v = get(); return v === 'on' || (v !== 'off' && isTV); }
  window.DS_TV = { on: on, detected: isTV, set: function (v) { try { localStorage.setItem('ds_tv', v ? 'on' : 'off'); } catch (e) {} apply(); } };
  var css = null;
  function apply() {
    var o = on(); document.documentElement.classList.toggle('ds-tv', o);
    if (o && !css) {
      css = document.createElement('style'); css.id = 'dsTvCss';
      css.textContent = 'html.ds-tv{font-size:125%}' +
        'html.ds-tv body{padding:2.5vh 4vw;box-sizing:border-box}' +
        'html.ds-tv button,html.ds-tv .btn,html.ds-tv a.btn{min-height:52px;font-size:1.05em}' +
        'html.ds-tv :focus{outline:none}' +
        'html.ds-tv .ds-tvf{outline:4px solid #facc15!important;outline-offset:3px!important;box-shadow:0 0 0 8px rgba(250,204,21,.28)!important;transform:scale(1.05);transition:transform .12s;position:relative;z-index:2}' +
        'html.ds-tv canvas{cursor:none}';
      (document.head || document.documentElement).appendChild(css);
    }
  }
  apply();

  // ---------- remote: arrows move focus between the visible buttons ----------
  var SEL = 'a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"]),[data-i][onclick]';
  function vis(el) {
    var r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null;
    if (r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return null;
    var s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) return null;
    for (var p = el; p && p !== document.body; p = p.parentElement) if (p.hidden) return null;
    return r;
  }
  function list() {
    var out = [], all = document.querySelectorAll(SEL);
    // when a dialog / sheet / panel is open, stay inside it
    var top = null, d = document.querySelectorAll('dialog[open],[role=dialog],.sheet:not([hidden]),#sheet:not([hidden]),#bg.on,.modal.on,.ov.on');
    for (var i = d.length - 1; i >= 0; i--) if (vis(d[i])) { top = d[i]; break; }
    for (var j = 0; j < all.length; j++) { var el = all[j]; if (top && !top.contains(el)) continue; var r = vis(el); if (r) out.push({ el: el, r: r }); }
    return out;
  }
  var cur = null;
  function focus(el) {
    if (cur) cur.classList.remove('ds-tvf'); cur = el; if (!el) return;
    el.classList.add('ds-tvf'); try { el.focus({ preventScroll: true }); } catch (e) {}
    var r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 60) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function move(dir) {
    var L = list(); if (!L.length) return false;
    if (!cur || !document.contains(cur) || !vis(cur)) { focus(L[0].el); return true; }
    var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bs = 1e9;
    L.forEach(function (x) {
      if (x.el === cur) return; var bx = x.r.left + x.r.width / 2, by = x.r.top + x.r.height / 2, dx = bx - ax, dy = by - ay;
      var main = dir === 'L' ? -dx : dir === 'R' ? dx : dir === 'U' ? -dy : dy, side = dir === 'L' || dir === 'R' ? Math.abs(dy) : Math.abs(dx);
      if (main <= 2) return; var sc = main + side * 2.2; if (sc < bs) { bs = sc; best = x.el; }
    });
    if (best) { focus(best); return true; } return false;
  }
  function inGame() {   // a full-screen canvas and no button focused: the arrows belong to the game
    if (cur && document.contains(cur) && vis(cur)) return false;
    var c = document.querySelector('canvas'); if (!c) return false; var r = c.getBoundingClientRect();
    return r.width >= innerWidth * .8 && r.height >= innerHeight * .8;
  }
  var DIR = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' };
  addEventListener('keydown', function (e) {
    if (!on()) return;
    var t = document.activeElement, typing = t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable);
    var back = e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 10009 || e.keyCode === 461 || (e.key === 'Backspace' && !typing);
    if (back) {
      var x = document.querySelector('#sheet:not([hidden]) [data-x],#bg.on #svX,dialog[open] [data-x],[aria-label=Close]');
      if (x && vis(x)) { x.click(); e.preventDefault(); return; }
      if (history.length > 1) { history.back(); e.preventDefault(); } return;
    }
    if (DIR[e.key]) {
      if (typing && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
      if (inGame()) return;
      if (move(DIR[e.key])) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if ((e.key === 'Enter' || e.keyCode === 13) && cur && document.contains(cur) && !typing) { e.preventDefault(); cur.click(); }
  }, true);
  // a mouse/touch tap hides the ring until the remote is used again
  addEventListener('pointerdown', function () { if (cur) { cur.classList.remove('ds-tvf'); cur = null; } }, true);
})();
