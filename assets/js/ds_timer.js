/* DINOSPEAR timer menu V01 — the event countdown / "locked until its hour" timers in ONE separate little menu.
   OFF = the countdown is hidden and every timed part (chess 500, the virus boss, the drops) is open now on this device.
   ON  = everything waits for its hour again.   DSTimer.off() · DSTimer.set(true|false) · DSTimer.open() */
(function () {
  if (window.DSTimer) return;
  var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  function off() { try { return localStorage.getItem('ds_timer_off') === '1'; } catch (e) { return false; } }
  function set(v) { try { localStorage.setItem('ds_timer_off', v ? '1' : '0'); } catch (e) {} }
  function open() {
    var old = document.getElementById('dsTm'); if (old) { old.remove(); return; }
    var w = document.createElement('div'); w.id = 'dsTm'; w.dir = en ? 'ltr' : 'rtl';
    w.setAttribute('style', 'position:fixed;inset:0;z-index:2147483200;background:rgba(5,8,20,.72);display:grid;place-items:center;padding:14px;font:700 15px system-ui,Tahoma,sans-serif;color:#fff');
    var o = off();
    w.innerHTML = '<div style="background:#0f172a;border:1px solid rgba(255,255,255,.2);border-radius:22px;padding:18px;width:min(380px,100%);display:grid;gap:12px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<b style="font-size:19px">⏳ ' + T('قائمة التايمر', 'Timer menu') + '</b>' +
      '<div style="font-size:14px;line-height:1.7;opacity:.85">' + (o ? T('التايمر متشال: العدّاد مخفي، وكل حاجة مفتوحة دلوقتي (الشطرنج 500، بوس الفيروس، كل الأجزاء).', 'Timer is off: the countdown is hidden and everything is open now (chess 500, the virus boss, every part).') : T('التايمر شغّال: الحاجات بتفتح في ميعادها، والعدّاد ظاهر.', 'Timer is on: parts open at their hour and the countdown shows.')) + '</div>' +
      '<button type="button" data-t style="border:0;border-radius:16px;padding:16px;font:900 17px inherit;cursor:pointer;color:#fff;background:' + (o ? 'linear-gradient(180deg,#6366f1,#4338ca)' : 'linear-gradient(180deg,#ef4444,#b91c1c)') + '">' + (o ? '⏳ ' + T('رجّع التايمر', 'Put the timer back') : '🚫 ' + T('شيل التايمر — العب دلوقتي', 'Remove the timer — play now')) + '</button>' +
      '<button type="button" data-x style="border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:11px;font:800 14px inherit;cursor:pointer;color:#fff;background:rgba(255,255,255,.08)">' + T('قفل', 'Close') + '</button></div>';
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (e.target === w || (b && b.hasAttribute('data-x'))) { w.remove(); return; }
      if (b && b.hasAttribute('data-t')) { set(!o); location.reload(); }
    });
    document.body.appendChild(w);
  }
  window.DSTimer = { off: off, set: set, open: open };
  // the little ⏳ button (only on pages that ask for it: <script ... data-btn>)
  var me = document.currentScript;
  if (me && me.hasAttribute('data-btn')) {
    var add = function () {
      if (document.getElementById('dsTmBtn')) return;
      var b = document.createElement('button'); b.id = 'dsTmBtn'; b.type = 'button'; b.title = T('قائمة التايمر', 'Timer menu');
      b.textContent = off() ? '⏳🚫' : '⏳';
      b.setAttribute('style', 'position:fixed;z-index:9002;top:calc(env(safe-area-inset-top) + 70px);left:calc(env(safe-area-inset-left) + 8px);min-width:44px;height:44px;padding:0 10px;border-radius:14px;border:1px solid rgba(255,255,255,.35);background:' + (off() ? 'linear-gradient(180deg,#475569,#1e293b)' : 'linear-gradient(180deg,#7c3aed,#db2777)') + ';color:#fff;font:900 18px system-ui;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4)');
      b.onclick = open; document.body.appendChild(b);
    };
    if (document.body) add(); else addEventListener('DOMContentLoaded', add);
  }
})();
