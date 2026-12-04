// DINOSPEAR boards_btn V01 — opens the BOARD GAMES hall on top of any game/world, without leaving it (your session keeps going).
// Use: <script src="../assets/js/boards_btn.js" data-btn></script>  (data-btn = also show a floating 🎲 button)
// Code: DS_BOARDS.open() / DS_BOARDS.close()
(function () {
  if (window.DS_BOARDS) return;
  var me = document.currentScript, root = '../', showBtn = me && me.hasAttribute('data-btn');
  try { if (me && me.src) root = me.src.split('assets/js/boards_btn.js')[0]; } catch (e) {}
  var en = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var wrap = null, btn = null;
  function open(game) {
    if (wrap) return; wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#120c26';
    var f = document.createElement('iframe'); f.src = root + 'games/boards/index.html?embed=1' + (game ? '#' + game : ''); f.title = 'Board games';
    f.style.cssText = 'border:0;width:100%;height:100%;display:block'; f.allow = 'fullscreen';
    wrap.appendChild(f); document.body.appendChild(wrap); setTimeout(function () { try { f.focus(); } catch (e) {} }, 100);
    if (btn) btn.style.display = 'none';
    if (window.DS_BOARDS.onOpen) window.DS_BOARDS.onOpen();
  }
  function close() { if (!wrap) return; wrap.remove(); wrap = null; if (btn) btn.style.display = ''; if (window.DS_BOARDS.onClose) window.DS_BOARDS.onClose(); }
  addEventListener('message', function (e) { if (e.data && e.data.ds === 'boards-close' && wrap && e.source === wrap.firstChild.contentWindow) close(); });
  window.DS_BOARDS = { open: open, close: close, isOpen: function () { return !!wrap; } };
  if (showBtn) {
    var add = function () {
      btn = document.createElement('button'); btn.type = 'button'; btn.textContent = en() ? '🎲 Board games' : '🎲 ألعاب الطاولة';
      btn.style.cssText = 'position:fixed;z-index:2147482000;left:12px;bottom:max(12px,env(safe-area-inset-bottom));background:#7c3aed;color:#fff;border:2px solid #0b0b12;box-shadow:0 4px 0 #0b0b12;border-radius:14px;padding:9px 14px;font:800 14px system-ui,sans-serif;cursor:pointer';
      btn.onclick = function () { open(); }; document.body.appendChild(btn);
    };
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  }
})();
