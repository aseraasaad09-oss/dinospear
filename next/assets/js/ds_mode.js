// DINOSPEAR ds_mode V01 — loaded by rotate.js in every game.
// 1) "All games" becomes "Back" and takes you to the demo hub AT this game (../demo/index.html#killer), or to the offline home in offline mode.
// 2) Offline mode (opened from offline.html, ?offline=1, or no internet): online-only buttons are hidden.
(function () {
  if (window.DS_MODE) return; window.DS_MODE = 1;
  var off = !navigator.onLine;
  try { if (/[?&]offline=1/.test(location.search)) sessionStorage.setItem('ds_offline', '1'); if (/[?&]online=1/.test(location.search)) sessionStorage.removeItem('ds_offline'); off = off || (sessionStorage.getItem('ds_offline') === '1' || localStorage.getItem('ds_play_mode') === 'off'); } catch (e) {}
  window.DS_OFFLINE = off;
  var en = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var CARD = { duel: 'duel', killer: 'killer', killer_V02: 'killer', hide: 'hide', mm: 'mm', text: 'text', moto: 'moto', dash: 'dash', zombie: 'zombie', zombie_lab_v01: 'zombie', aserworld: 'aserworld' };
  // games live in games/ (or games/<folder>/) — find the site root from this script's own URL
  var me = document.currentScript, root = '../';
  try { if (me && me.src) root = me.src.replace(/assets\/js\/ds_mode\.js.*$/, ''); } catch (e) {}
  function backURL() { return off ? root + 'offline.html' : root + 'demo/index.html#' + (CARD[page] || page); }
  window.DS_BACK = backURL;
  function fix() {
    document.querySelectorAll('[data-en="All games"]').forEach(function (a) {
      a.setAttribute('data-en', '← Back'); a.setAttribute('data-ar', '→ رجوع'); a.textContent = en() ? '← Back' : '→ رجوع';
      if (a.tagName === 'A') a.href = backURL(); else a.onclick = function () { location.href = backURL(); };
    });
    if (off) {
      document.documentElement.classList.add('ds-off');
      document.querySelectorAll('[id*="Online"],[id*="online"],[data-en*="nline"],[data-online]').forEach(function (e) {
        if (/^(BODY|HTML|MAIN|SCRIPT)$/.test(e.tagName) || e.querySelector('canvas')) return;
        if (/^(BUTTON|A)$/.test(e.tagName) || e.hasAttribute('data-online')) e.style.display = 'none';
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
  addEventListener('load', fix);
  setTimeout(fix, 1200);
})();
