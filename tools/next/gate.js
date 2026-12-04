// DINOSPEAR next/ gate V01 — the hidden 9 December test site.
// • before 2026-12-09 00:00 (Cairo): only the admin account + the names in ALLOW (3 people at most) get in
// • the sign-in is remembered (Supabase keeps the session), so you sign in once per device
// • no service worker here, so the test site never mixes its files with the live site's offline copy
// • from 2026-12-09 00:00 Cairo the gate opens by itself (the live site switches over at the same moment)
// NOTE: the files are on public GitHub Pages - this keeps people out of the pages, it is not a vault.
(function () {
  var LAUNCH = Date.parse('2026-12-09T00:00:00+02:00');
  var ALLOW = [];            // up to 2 more usernames (lower case) besides the admin -> 3 people total
  var MAX = 3;
  var me = document.currentScript, BASE = me.src.replace(/gate\.js(\?.*)?$/, '');
  window.DS_NEXT = { base: BASE, launch: LAUNCH };
  window.DS_DEC9_ON = function () { try { return Date.now() >= LAUNCH || localStorage.getItem('ds_dec9_force') === '1'; } catch (e) { return Date.now() >= LAUNCH; } };

  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register = function () { return new Promise(function () {}); }; } catch (e) {} }
  if (Date.now() >= LAUNCH) return;
  if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;   // local test server / files opened on this computer

  var KEY = 'ds_next_ok';
  try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.t > Date.now() - 7 * 864e5) { addAdminBtn(c.admin); return; } } catch (e) {}

  var hide = document.createElement('style'); hide.id = 'dsGateHide';
  hide.textContent = 'body>*:not(#dsGate){display:none!important}';
  document.documentElement.appendChild(hide);

  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function hex(s) { var b = new TextEncoder().encode(s), h = ''; for (var i = 0; i < b.length; i++) h += ('0' + b[i].toString(16)).slice(-2); return h; }
  function mail(name) { var n = String(name || '').replace(/\s+/g, '').toLowerCase(); return (/^[a-z0-9_]+$/.test(n) ? n : 'u.' + hex(n)) + '@players.aserworld.com'; }
  function pass(p) { return String(p || '').replace(/\s+/g, ''); }

  var sb = null;
  function ready() {
    if (sb) return Promise.resolve(sb);
    var p = window.supabase ? Promise.resolve() : load(BASE + 'assets/vendor/supabase-2.45.4.js');
    return p.then(function () { return window.ASER_KEY ? 0 : load(BASE + 'key.js'); }).then(function () {
      sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      return sb;
    });
  }
  function check() {
    return ready().then(function (sb) { return sb.auth.getSession(); }).then(function (r) {
      var s = r.data && r.data.session; if (!s) return { ok: false };
      return sb.rpc('is_admin').then(function (a) {
        var admin = !!a.data, name = String((s.user.email || '').split('@')[0]).toLowerCase();
        var ok = admin || ALLOW.slice(0, MAX - 1).indexOf(name) >= 0;
        return { ok: ok, admin: admin, name: name };
      });
    });
  }
  function open(res) {
    try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), admin: res.admin })); } catch (e) {}
    var g = document.getElementById('dsGate'); if (g) g.remove(); hide.remove(); addAdminBtn(res.admin);
  }
  function form(msg) {
    var run = function () {
      var g = document.getElementById('dsGate') || document.body.appendChild(document.createElement('div')); g.id = 'dsGate';
      g.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#05070f;color:#fff;font-family:system-ui,Tahoma,sans-serif;direction:rtl');
      g.innerHTML = '<form style="background:#0f172a;border:1px solid #334155;border-radius:20px;padding:22px;width:min(340px,90vw);display:grid;gap:10px;text-align:center">' +
        '<b style="font-size:22px">🎂 DINOSPEAR 9/12</b><small style="opacity:.75">موقع التجربة — الأدمن وعضوين بس</small>' +
        '<input name="u" placeholder="الاسم" autocomplete="username" style="padding:10px;border-radius:10px;border:0">' +
        '<input name="p" type="password" placeholder="الباسورد" autocomplete="current-password" style="padding:10px;border-radius:10px;border:0">' +
        '<button style="padding:11px;border:0;border-radius:12px;background:#a78bfa;font-weight:900">دخول</button>' +
        '<small id="dsGateMsg" style="color:#fca5a5">' + (msg || '') + '</small></form>';
      g.querySelector('form').onsubmit = function (e) {
        e.preventDefault(); var f = e.target; document.getElementById('dsGateMsg').textContent = '...';
        ready().then(function (sb) { return sb.auth.signInWithPassword({ email: mail(f.u.value), password: pass(f.p.value) }); })
          .then(function (r) { if (r.error) throw r.error; return check(); })
          .then(function (res) { if (res.ok) open(res); else { sb.auth.signOut(); form('الحساب ده مش من الـ 3 اللي مسموح لهم'); } })
          .catch(function () { form('الاسم أو الباسورد غلط، أو مفيش نت'); });
      };
    };
    if (document.body) run(); else addEventListener('DOMContentLoaded', run);
  }
  check().then(function (res) { if (res.ok) open(res); else form(res.name ? 'الحساب ده مش من الـ 3 اللي مسموح لهم' : ''); })
    .catch(function () { form('محتاج نت أول مرة بس عشان يتأكد من حسابك'); });

  // the admin's own switch: play the 9 December event now, on this device, to test it
  function addAdminBtn(admin) {
    if (!admin) return;
    var add = function () {
      if (document.getElementById('dsDec9Btn')) return;
      var b = document.createElement('button'); b.id = 'dsDec9Btn'; b.type = 'button';
      var on = function () { try { return localStorage.getItem('ds_dec9_force') === '1'; } catch (e) { return false; } };
      var paint = function () { b.textContent = on() ? '🎂 حدث 9/12: شغّال' : '🎂 شغّل حدث 9/12'; };
      b.setAttribute('style', 'position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:99999;border:0;border-radius:12px;padding:7px 12px;font-weight:900;background:#facc15;color:#2b1d00;font-family:inherit;opacity:.85');
      b.onclick = function () { try { localStorage.setItem('ds_dec9_force', on() ? '0' : '1'); } catch (e) {} paint(); dispatchEvent(new CustomEvent('ds:dec9')); };
      paint(); document.body.appendChild(b);
    };
    if (document.body) add(); else addEventListener('DOMContentLoaded', add);
  }
})();
