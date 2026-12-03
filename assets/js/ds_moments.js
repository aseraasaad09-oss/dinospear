/* DINOSPEAR MOMENTS V01 — small interactions that make pages feel premium
   (idea from the "UI Moments" TikTok video, written our own way, no library):
   - ripple + soft squish on every button / card press (+ tiny vibration on phones)
   - cards fade up one after another when they come into view
   - DS_MOMENTS.toast(text, {icon, ms}) — springy message from the top, swipe or tap to close
   - DS_MOMENTS.loading(true/false, text) — dino-spear loading screen; shown by itself when you open another page
   - DS_MOMENTS.count(el, to) — number that counts up
   Off: ?mo=0 or localStorage ds_mo = "0". Follows "reduce motion" in the system settings.
   Pages with game controls are skipped by design: load it only on hub / menu / tool pages. */
(function () {
  if (window.DS_MOMENTS) return;
  var off = false; try { off = /[?&]mo=0/.test(location.search) || localStorage.getItem('ds_mo') === '0'; } catch (e) {}
  var calm = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var API = window.DS_MOMENTS = { on: !off, toast: function () {}, loading: function () {}, count: function (el, to) { if (el) el.textContent = to; } };
  if (off) return;
  var PRESS = '.btn,button,.g,.gcard,.card,[data-press]', SKIP = '.tbtn,.joy,.knob,[data-nomo],canvas';
  var css = document.createElement('style'); css.id = 'dsMoCss';
  css.textContent =
    ':where(' + PRESS + '):not(' + SKIP + '){transition:transform .16s cubic-bezier(.3,1.6,.5,1),filter .16s}' +
    ':where(' + PRESS + '):not(' + SKIP + '):active{transform:scale(.965);filter:brightness(1.08)}' +
    '@media (hover:hover){:where(.g,.gcard,.card):not(' + SKIP + '):hover{transform:translateY(-3px)}}' +
    '.dsmo-rip{position:fixed;z-index:2147483600;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(250,204,21,.25) 60%,transparent 70%);transform:translate(-50%,-50%) scale(.2);opacity:.9;animation:dsmoRip .5s ease-out forwards}' +
    '@keyframes dsmoRip{to{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
    '.dsmo-in{opacity:0;transform:translateY(16px) scale(.98)}.dsmo-in.dsmo-show{opacity:1;transform:none;transition:opacity .45s ease,transform .55s cubic-bezier(.2,1.4,.4,1)}' +
    '#dsmoToasts{position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483601;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;width:min(92vw,420px)}' +
    '.dsmo-t{pointer-events:auto;display:flex;gap:10px;align-items:center;background:rgba(17,12,38,.94);color:#fff;border:1px solid rgba(250,204,21,.55);border-radius:16px;padding:11px 16px;font:800 15px system-ui,"Segoe UI",Tahoma,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:dsmoT .5s cubic-bezier(.2,1.6,.4,1);touch-action:pan-y;cursor:pointer;max-width:100%}' +
    '.dsmo-t b{font-size:20px}.dsmo-t.out{transition:transform .3s,opacity .3s;opacity:0;transform:translateY(-20px)}' +
    '@keyframes dsmoT{from{opacity:0;transform:translateY(-30px) scale(.9)}to{opacity:1;transform:none}}' +
    '#dsmoLoad{position:fixed;inset:0;z-index:2147483602;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(10,7,26,.82);backdrop-filter:blur(4px);color:#fff;font:800 16px system-ui,"Segoe UI",Tahoma,sans-serif;opacity:0;transition:opacity .2s}' +
    '#dsmoLoad.on{opacity:1}#dsmoLoad .sp{position:relative;width:74px;height:74px}' +
    '#dsmoLoad .sp i{position:absolute;inset:0;border-radius:50%;border:5px solid transparent;border-top-color:#facc15;border-right-color:#22c55e;animation:dsmoSpin .9s linear infinite}' +
    '#dsmoLoad .sp b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;animation:dsmoHop .9s ease-in-out infinite}' +
    '@keyframes dsmoSpin{to{transform:rotate(360deg)}}@keyframes dsmoHop{50%{transform:translateY(-6px) scale(1.08)}}' +
    (calm ? '.dsmo-rip,.dsmo-t{animation:none!important}.dsmo-in{opacity:1!important;transform:none!important}:where(' + PRESS + '){transition:none!important}' : '');
  (document.head || document.documentElement).appendChild(css);

  // ---- ripple + vibration on press ----
  addEventListener('pointerdown', function (e) {
    var el = e.target && e.target.closest && e.target.closest(PRESS); if (!el || el.closest(SKIP) || el.disabled) return;
    if (!calm) { var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, s = document.createElement('span'); s.className = 'dsmo-rip'; s.style.width = s.style.height = Math.min(d, 420) + 'px'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s); setTimeout(function () { s.remove(); }, 520); }
    if (e.pointerType === 'touch' && navigator.vibrate) try { navigator.vibrate(8); } catch (x) {}
  }, { passive: true, capture: true });

  // ---- cards fade up when they appear (also cards added later, e.g. after a search) ----
  var CARDS = '.g,.gcard,.card,.sc,[data-reveal]', io = null, n = 0;
  function watch(el) { if (el.dsmo || calm) return; el.dsmo = 1; el.classList.add('dsmo-in'); if (io) io.observe(el); else el.classList.add('dsmo-show'); }
  if ('IntersectionObserver' in window) io = new IntersectionObserver(function (list) { list.forEach(function (en) { if (!en.isIntersecting) return; var el = en.target; io.unobserve(el); setTimeout(function () { el.classList.add('dsmo-show'); }, Math.min(6, n++) * 55); setTimeout(function () { n = Math.max(0, n - 1); }, 400); }); }, { rootMargin: '0px 0px -5% 0px' });
  function scan(root) { if (root.querySelectorAll) root.querySelectorAll(CARDS).forEach(watch); }
  function boot() { scan(document); if (window.MutationObserver) new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (nd) { if (nd.nodeType !== 1) return; if (nd.matches && nd.matches(CARDS)) watch(nd); scan(nd); }); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) boot(); else addEventListener('DOMContentLoaded', boot);

  // ---- toast ----
  API.toast = function (text, o) {
    o = o || {}; var box = document.getElementById('dsmoToasts'); if (!box) { box = document.createElement('div'); box.id = 'dsmoToasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'dsmo-t'; if (o.icon) { var b = document.createElement('b'); b.textContent = o.icon; t.appendChild(b); } var sp = document.createElement('span'); sp.textContent = text; t.appendChild(sp); box.appendChild(t);
    var gone = false, sx = null; function close() { if (gone) return; gone = true; t.classList.add('out'); setTimeout(function () { t.remove(); }, 320); }
    t.onclick = close; t.addEventListener('pointerdown', function (e) { sx = e.clientX; }); t.addEventListener('pointermove', function (e) { if (sx == null) return; var dx = e.clientX - sx; t.style.transform = 'translateX(' + dx + 'px)'; t.style.opacity = String(1 - Math.min(1, Math.abs(dx) / 160)); if (Math.abs(dx) > 120) close(); }); t.addEventListener('pointerup', function () { sx = null; if (!gone) { t.style.transform = ''; t.style.opacity = ''; } });
    setTimeout(close, o.ms || 2600); return close;
  };

  // ---- loading screen ----
  var LD = null, ldT = 0;
  API.loading = function (on, text) {
    clearTimeout(ldT);
    if (!on) { if (LD) { LD.classList.remove('on'); var x = LD; LD = null; setTimeout(function () { x.remove(); }, 220); } return; }
    if (!LD) { LD = document.createElement('div'); LD.id = 'dsmoLoad'; LD.innerHTML = '<div class="sp"><i></i><b>🦖</b></div><div class="tx"></div>'; document.body.appendChild(LD); requestAnimationFrame(function () { if (LD) LD.classList.add('on'); }); }
    var ar = (document.documentElement.lang || 'ar') !== 'en'; LD.querySelector('.tx').textContent = text || (ar ? 'ثانية واحدة…' : 'One second…');
  };
  // opening another page of the site: show the loader if it takes more than a moment
  addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    ldT = setTimeout(function () { API.loading(true); }, 180);
  });
  addEventListener('pageshow', function () { API.loading(false); });

  // ---- counting number ----
  API.count = function (el, to, ms) { if (!el) return; var from = parseFloat(el.textContent) || 0, t0 = performance.now(), d = calm ? 0 : (ms || 700); (function step(now) { var k = d ? Math.min(1, (now - t0) / d) : 1, e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0); };
})();
