// DINOSPEAR games hub V03 — 3D tilt + spotlight that follows the mouse on each card (CSS in hub_V03.css).
(function () {
  if (matchMedia('(hover:none)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var raf = 0, card = null, ev = null;
  function upd() {
    raf = 0; if (!card || !ev) return;
    var r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
    card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
    card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  }
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('#hub .gcard');
    if (card && c !== card) { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); }
    card = c; ev = e; if (c && !raf) raf = requestAnimationFrame(upd);
  }, { passive: true });
})();
