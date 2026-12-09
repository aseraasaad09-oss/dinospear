/* DINOSPEAR shield V01 (Dec 2026) — loaded on every page by guard.js
   • every password box: 👁️ show / hide, a Caps Lock warning, and (when choosing a new password) a strength meter
     that refuses the passwords every attacker tries first (12345678, password, qwertyui, your own name…)
   • a soft lock after 5 wrong sign-ins in a row on this device (30 s, then 1 min, 2 min…) — on top of the server's own limit
   • a warning when the page is not the real DINOSPEAR address (fake copies that steal passwords)
   • DSShield.signOutEverywhere(sb): signs the account out on every phone and computer */
(function () {
  'use strict';
  if (window.DSShield) return;
  var D = document;
  var EN = function () { try { return (localStorage.getItem('aser_lang') || localStorage.getItem('ds_lang')) === 'en'; } catch (e) { return false; } };
  var T = function (ar, en) { return EN() ? en : ar; };
  var S = window.DSShield = {};

  var css = '.dss-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 2px 0;font:700 13px Cairo,system-ui,sans-serif;min-height:24px}' +
    '.dss-eye{border:0;background:none;color:inherit;opacity:.75;cursor:pointer;font:700 13px Cairo,system-ui,sans-serif;padding:4px 6px;border-radius:8px}.dss-eye:hover{opacity:1;background:rgba(127,127,127,.12)}' +
    '.dss-caps{color:#d97706}.dss-meter{flex:1;display:flex;align-items:center;gap:8px;min-width:0}' +
    '.dss-bar{flex:1;height:6px;border-radius:9px;background:rgba(127,127,127,.2);overflow:hidden;min-width:60px}.dss-bar i{display:block;height:100%;width:0;border-radius:9px;transition:width .3s cubic-bezier(.2,.8,.2,1),background .3s}' +
    '.dss-lbl{white-space:nowrap;font-size:12px}' +
    '.dss-fake{position:fixed;inset:auto 10px 10px 10px;z-index:2147483600;background:#b91c1c;color:#fff;font:800 15px Cairo,system-ui,sans-serif;padding:12px 14px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:center}' +
    '.dss-fake a{color:#fff}';
  function addCss() { if (D.getElementById('dss-css')) return; var s = D.createElement('style'); s.id = 'dss-css'; s.textContent = css; (D.head || D.documentElement).appendChild(s); }

  // ---------- password strength ----------
  var COMMON = /^(12345678\d*|123456789?0?|87654321|11111111|00000000|password\d*|passw0rd|qwerty\w*|asdfghjk\w*|zxcvbnm\w*|abc123\w*|iloveyou|1q2w3e4r\w*|aaaaaaaa|admin\w*|welcome\d*|dinospear\w*|aserworld\w*)$/i;
  S.score = function (p, name) {
    p = String(p || '').replace(/\s+/g, '');
    if (p.length < 8) return 0;
    var low = p.toLowerCase();
    if (COMMON.test(low)) return 0;
    if (/^(.)\1+$/.test(p) || /^(0123456789|1234567890|abcdefgh)/i.test(p)) return 0;
    if (name && name.length >= 3 && low.indexOf(String(name).toLowerCase().replace(/\s+/g, '')) >= 0) return 1;
    var kinds = 0; if (/[a-z]/.test(p)) kinds++; if (/[A-Z]/.test(p)) kinds++; if (/\d/.test(p)) kinds++; if (/[^A-Za-z0-9]/.test(p)) kinds++;
    var uniq = new Set(p).size, s = 1;
    if (p.length >= 10) s++; if (p.length >= 14) s++;
    if (kinds >= 3) s++; if (kinds <= 1 && p.length < 12) s--;
    if (uniq < 5) s = Math.min(s, 1);
    return Math.max(1, Math.min(4, s));
  };
  var LBL = [['ضعيف جداً — سهل يتخمّن', 'Very weak — easy to guess', '#dc2626', 8], ['ضعيف', 'Weak', '#ea580c', 30], ['كويس', 'OK', '#ca8a04', 55], ['قوي', 'Strong', '#16a34a', 80], ['قوي جداً 💪', 'Very strong 💪', '#15803d', 100]];
  function myName() { var n = D.getElementById('uname'); return n && n.value ? n.value : ''; }
  function isNew(inp) {
    if (inp.autocomplete === 'new-password' || inp.getAttribute('autocomplete') === 'new-password') return true;
    if (inp.id === 'pass') { var b = D.getElementById('p2box'); return !!(b && !b.hidden); }   // home page: sign-up tab is open
    return false;
  }

  function enhance(inp) {
    if (inp.dataset.dss || inp.type !== 'password' || inp.closest('[data-no-shield]')) return;
    inp.dataset.dss = '1'; addCss();
    var row = D.createElement('div'); row.className = 'dss-row';
    var meter = D.createElement('div'); meter.className = 'dss-meter'; meter.hidden = true;
    var bar = D.createElement('span'); bar.className = 'dss-bar'; var fill = D.createElement('i'); bar.appendChild(fill);
    var lbl = D.createElement('span'); lbl.className = 'dss-lbl'; meter.appendChild(bar); meter.appendChild(lbl);
    var caps = D.createElement('span'); caps.className = 'dss-caps'; caps.hidden = true; caps.textContent = '⇪ ' + T('الـ Caps Lock شغّال', 'Caps Lock is on');
    var eye = D.createElement('button'); eye.type = 'button'; eye.className = 'dss-eye'; eye.setAttribute('aria-pressed', 'false');
    function paintEye() { var on = inp.type === 'text'; eye.textContent = on ? '🙈 ' + T('اخفي', 'Hide') : '👁️ ' + T('اظهر', 'Show'); eye.setAttribute('aria-label', on ? T('اخفي الباسورد', 'Hide password') : T('اظهر الباسورد', 'Show password')); }
    eye.onclick = function () { inp.type = inp.type === 'password' ? 'text' : 'password'; eye.setAttribute('aria-pressed', String(inp.type === 'text')); paintEye(); inp.focus(); };
    paintEye();
    row.appendChild(meter); row.appendChild(caps); row.appendChild(eye);
    inp.insertAdjacentElement('afterend', row);
    function paint() {
      var show = isNew(inp) && inp.value.length > 0; meter.hidden = !show;
      if (!show) return;
      var s = S.score(inp.value, myName()), L = LBL[s];
      fill.style.width = L[3] + '%'; fill.style.background = L[2]; lbl.textContent = T(L[0], L[1]); lbl.style.color = L[2];
    }
    inp.addEventListener('input', paint);
    function capsChk(e) { try { caps.hidden = !(e.getModifierState && e.getModifierState('CapsLock')); } catch (x) {} }
    inp.addEventListener('keydown', capsChk); inp.addEventListener('keyup', capsChk);
    inp.addEventListener('blur', function () { caps.hidden = true; if (inp.type === 'text') { inp.type = 'password'; paintEye(); } });
    // a form that is sent never keeps the password visible
    var f = inp.form; if (f) f.addEventListener('submit', function () { inp.type = 'password'; paintEye(); }, true);
  }
  function scan(root) { (root || D).querySelectorAll && (root || D).querySelectorAll('input[type=password]').forEach(enhance); }
  function watch() {
    scan(D);
    try { new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.matches && n.matches('input[type=password]')) enhance(n); else scan(n); }); }); }).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
    // the home page's sign-in / sign-up tabs: refresh the meter when the tab changes
    D.addEventListener('click', function () { setTimeout(function () { var p = D.getElementById('pass'); if (p) p.dispatchEvent(new Event('input')); }, 30); }, true);
  }

  // ---------- soft lock after many wrong sign-ins (this device) ----------
  var LK = 'ds_login_fail';
  function lockInfo() { try { return JSON.parse(localStorage.getItem(LK) || '{"n":0,"until":0}'); } catch (e) { return { n: 0, until: 0 }; } }
  S.waitLeft = function () { var i = lockInfo(); return Math.max(0, Math.ceil((i.until - Date.now()) / 1000)); };
  S.loginFailed = function () { var i = lockInfo(); i.n++; if (i.n >= 5) i.until = Date.now() + Math.min(15 * 60, 30 * Math.pow(2, i.n - 5)) * 1000; try { localStorage.setItem(LK, JSON.stringify(i)); } catch (e) {} return S.waitLeft(); };
  S.loginOk = function () { try { localStorage.removeItem(LK); } catch (e) {} };
  S.waitText = function (s) { return T('محاولات غلط كتير — استنى ' + s + ' ثانية وجرّب تاني. (ده بيحمي حسابك من التخمين)', 'Too many wrong tries — wait ' + s + ' s and try again. (This protects your account from guessing.)'); };
  // wrap DSACC.signIn (used by the home page and the account sheet) once it exists
  (function hook(n) {
    var A = window.DSACC;
    if (!A || !A.signIn) { if (n < 40) setTimeout(function () { hook(n + 1); }, 250); return; }
    if (A.signIn._dss) return;
    var orig = A.signIn;
    A.signIn = function (sb, input, pass, domain) {
      var w = S.waitLeft();
      if (w > 0) return Promise.resolve({ error: { message: S.waitText(w) } });
      return orig.apply(this, arguments).then(function (r) {
        if (r && !r.error) S.loginOk();
        else if (r && r.error && /Invalid login credentials/i.test(r.error.message || '')) S.loginFailed();
        return r;
      });
    };
    A.signIn._dss = true;
  })(0);

  // ---------- sign out everywhere ----------
  S.signOutEverywhere = function (sb) {
    var ask = window.DSA && DSA.confirm ? DSA.confirm(T('تخرج من كل الأجهزة؟', 'Sign out everywhere?'), T('هيخرّج حسابك من كل موبايل وكمبيوتر داخل عليه دلوقتي — حتى لو حد تاني فاتحه. استخدمها لو حاسس إن حد عرف الباسورد، وبعدها غيّره.', 'Your account will be signed out on every phone and computer — even if someone else has it open. Use it if you think someone knows your password, then change it.'), T('اخرج من الكل', 'Sign out everywhere'), true) : Promise.resolve(confirm('Sign out everywhere?'));
    return ask.then(function (ok) {
      if (!ok || !sb) return false;
      return sb.auth.signOut({ scope: 'global' }).then(function () { try { sessionStorage.clear(); } catch (e) {} location.reload(); return true; });
    });
  };

  // ---------- not the real address? warn before anyone types a password ----------
  function fakeCheck() {
    var h = location.hostname;
    if (location.protocol === 'file:' || /^(aseraasaad09-oss\.github\.io|localhost|127\.0\.0\.1|\[::1\])$/i.test(h) || /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return;
    addCss(); var b = D.createElement('div'); b.className = 'dss-fake'; b.setAttribute('role', 'alert');
    b.innerHTML = '⚠️ ' + T('دي مش صفحة DINOSPEAR الحقيقية — ما تكتبش الباسورد هنا. ', 'This is not the real DINOSPEAR — don\'t type your password here. ') + '<a href="https://aseraasaad09-oss.github.io/dinospear/">aseraasaad09-oss.github.io/dinospear</a>';
    D.body.appendChild(b);
  }

  function start() { watch(); fakeCheck(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
