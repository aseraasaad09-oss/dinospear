/* TOWN DINOSPEAR respawn V01 (10/12) — the black-screen glitch.
   🔄 button: puts you back at the fountain (where you started) if you get stuck, fall under the map or the
   camera ends up inside something and all you see is black. It also happens by itself when you fall below the ground
   or your position breaks (NaN). If the graphics card drops the 3D picture (WebGL context lost = black screen),
   a message shows and the town reloads by itself if the picture does not come back. */
(function () {
  if (window.DS_respawn) return;
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var spawn = null, last = 0;
  function me() { var t = window.Town3D; return t && t.me ? t.me() : null; }
  function toast(m) { if (window.Town && Town.toast) Town.toast(m); }
  function respawn(why) {
    var m = me(); if (!m || !spawn) return;
    if (Date.now() - last < 1500) return; last = Date.now();
    m.position.set(spawn[0], spawn[1], spawn[2]);
    toast('🔄 ' + (why || T('رجعت عند النافورة', 'Back at the fountain')));
  }
  window.DS_respawn = respawn;
  function btn() {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'respawnBtn'; b.textContent = '🔄';
    b.title = T('رسبون: ارجع عند النافورة لو علقت أو الشاشة سودا', 'Respawn: back to the fountain if you are stuck or the screen is black');
    b.setAttribute('aria-label', 'Respawn');
    b.style.cssText = 'position:fixed;z-index:60;left:max(12px,env(safe-area-inset-left));top:calc(50% + 34px);width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(15,23,42,.78);color:#fff;font-size:22px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    b.onclick = function () { last = 0; respawn(); };
    document.body.appendChild(b);
  }
  var tries = 0;
  (function wait() {
    var m = me();
    if (m && isFinite(m.position.x)) { spawn = [m.position.x, m.position.y, m.position.z]; btn(); setInterval(watch, 700); return; }
    if (++tries < 120) setTimeout(wait, 500);
  })();
  function watch() {
    var m = me(); if (!m) return; var p = m.position;
    if (!isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z)) respawn(T('مكانك باظ — رجعناك', 'Your position broke — moved you back'));
    else if (p.y < -6) respawn(T('وقعت تحت الأرض — رجعناك', 'You fell under the map — moved you back'));
  }
  // the 3D picture itself went away (GPU reset): tell the player and recover
  var lostT = null, ov = null;
  window.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();   // lets the browser give the picture back
    if (!ov) { ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(2,6,23,.88);color:#fff;font:800 18px Cairo,system-ui,sans-serif;text-align:center;padding:20px'; document.body.appendChild(ov); }
    ov.innerHTML = '<div>⚠️ ' + T('الصورة وقفت من كارت الشاشة… بنرجّعها', 'The graphics stopped… bringing them back') + '<br><button type="button" style="margin-top:14px;border:0;border-radius:12px;padding:10px 18px;font:800 16px inherit;background:#22c55e;color:#fff;cursor:pointer">🔄 ' + T('إعادة تحميل', 'Reload') + '</button></div>';
    ov.querySelector('button').onclick = function () { location.reload(); };
    clearTimeout(lostT); lostT = setTimeout(function () { location.reload(); }, 6000);
  }, true);
  window.addEventListener('webglcontextrestored', function () { clearTimeout(lostT); if (ov) { ov.remove(); ov = null; } }, true);
})();
