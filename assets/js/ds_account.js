// DINOSPEAR — my account V01 (needs ds_auth.js + Supabase client)
// • sign in with your NAME, your EMAIL or your PHONE (after you link them)
// • forgot password → a link to your email, or a code by SMS to your phone → new password
// • ⚙️ My account: change name, change password, link email, link phone, profile public / private
// Server side: Town/Database/8_account_v11.sql
(function () {
  if (!window.DSA) return;
  var A = {}, t = DSA.t;
  var css = '.dsx-ov{position:fixed;inset:0;z-index:2147482900;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center;font-family:Cairo,system-ui,sans-serif}' +
    '@media(min-width:640px){.dsx-ov{align-items:center;padding:18px}}' +
    '.dsx{background:#fff;color:#1e293b;width:100%;max-width:460px;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '@media(min-width:640px){.dsx{border-radius:22px}}' +
    '.dsx h3{margin:0;font-size:20px;flex:1}.dsx .hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}.dsx .x{border:0;background:#e2e8f0;border-radius:12px;width:38px;height:38px;font-size:18px;cursor:pointer}' +
    '.dsx .sec{border:1px solid #e2e8f0;border-radius:16px;padding:12px;margin:10px 0}.dsx .sec b{display:block;margin-bottom:6px;font-size:15px}' +
    '.dsx .sm{color:#64748b;font-size:13px;line-height:1.6;margin:4px 0 8px}' +
    '.dsx input{width:100%;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;padding:11px 12px;font:600 16px Cairo,system-ui,sans-serif;margin:4px 0;background:#f8fafc;color:#0f172a}' +
    '.dsx input:focus{outline:0;border-color:#2563eb;background:#fff}' +
    '.dsx .bt{width:100%;border:0;border-radius:12px;padding:12px;font:800 16px Cairo,system-ui,sans-serif;cursor:pointer;background:#2563eb;color:#fff;margin-top:6px}' +
    '.dsx .bt.g{background:#e2e8f0;color:#1e293b}.dsx .bt:disabled{opacity:.55;cursor:default}' +
    '.dsx .seg{display:flex;gap:6px;background:#f1f5f9;border-radius:14px;padding:4px;margin:6px 0}.dsx .seg button{flex:1;border:0;border-radius:11px;padding:10px;font:800 15px Cairo,system-ui,sans-serif;background:transparent;color:#334155;cursor:pointer}' +
    '.dsx .seg button.on{background:#fff;color:#2563eb;box-shadow:0 2px 8px rgba(0,0,0,.08)}' +
    '.dsx .msg{font-size:14px;line-height:1.6;margin-top:6px;min-height:1px}.dsx .msg.ok{color:#15803d}.dsx .msg.err{color:#dc2626}' +
    '.dsx .chip{display:inline-block;background:#dcfce7;color:#166534;border-radius:9px;padding:2px 9px;font-size:13px;font-weight:800;margin-inline-start:6px}.dsx .chip.no{background:#fee2e2;color:#991b1b}.dsx .chip.wait{background:#fef9c3;color:#854d0e}' +
    '.dsx a{color:#2563eb;font-weight:800}' +
    '[data-theme=dark] .dsx{background:#0f172a;color:#e2e8f0}[data-theme=dark] .dsx .sec{border-color:#1e293b}[data-theme=dark] .dsx input{background:#1e293b;border-color:#334155;color:#f1f5f9}[data-theme=dark] .dsx .x,[data-theme=dark] .dsx .bt.g{background:#1e293b;color:#e2e8f0}[data-theme=dark] .dsx .seg{background:#1e293b}[data-theme=dark] .dsx .seg button{color:#cbd5e1}[data-theme=dark] .dsx .seg button.on{background:#0f172a}' +
    '.dsa-forgot{display:block;margin:10px auto 0;background:none;border:0;color:#2563eb;font:800 15px Cairo,system-ui,sans-serif;cursor:pointer;text-decoration:underline}';
  function addCss() { if (document.getElementById('dsx-css')) return; var s = document.createElement('style'); s.id = 'dsx-css'; s.textContent = css; document.head.appendChild(s); }
  function el(tag, attrs, kids) { var e = document.createElement(tag); for (var k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function sheet(title) {
    addCss(); A.close();
    var ov = el('div', { class: 'dsx-ov', dir: DSA.lang() === 'en' ? 'ltr' : 'rtl' }), box = el('div', { class: 'dsx', role: 'dialog', 'aria-modal': 'true' });
    var hd = el('div', { class: 'hd' }, [el('h3', { text: title }), el('button', { class: 'x', type: 'button', 'aria-label': t('Close', 'اقفل'), text: '✕', onclick: function () { A.close(); } })]);
    box.appendChild(hd); ov.appendChild(box); ov.onclick = function (e) { if (e.target === ov) A.close(); };
    document.body.appendChild(ov); A._ov = ov; return box;
  }
  A.close = function () { if (A._ov) { A._ov.remove(); A._ov = null; } };
  function msg(box) { var m = el('div', { class: 'msg', role: 'status', 'aria-live': 'polite' }); box.appendChild(m); return function (txt, cls) { m.textContent = txt || ''; m.className = 'msg' + (cls ? ' ' + cls : ''); }; }
  function busy(b, on) { b.disabled = on; if (on) { b.dataset.l = b.textContent; b.textContent = t('Please wait…', 'استنى ثانية…'); } else if (b.dataset.l) b.textContent = b.dataset.l; }

  // ---------- helpers ----------
  A.isEmail = function (s) { return /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(String(s || '').trim()); };
  A.phone = function (s) {   // Egyptian numbers work without +20: 01012345678 → +201012345678
    var p = String(s || '').replace(/[\s\-().]/g, '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    if (/^00\d/.test(p)) p = '+' + p.slice(2);
    if (/^0\d{10}$/.test(p)) p = '+20' + p.slice(1);
    if (/^\d{10,15}$/.test(p)) p = '+' + p;
    return /^\+\d{8,15}$/.test(p) ? p : '';
  };
  A.domain = 'players.aserworld.com';
  A.realEmail = function (u) { var e = (u && u.email) || ''; return e && !/@players\.aserworld\.com$/i.test(e) ? e : ''; };
  function err(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (/SLOW|rate|too many|security purposes/i.test(m)) return t('Too many tries — wait a few minutes and try again.', 'محاولات كتير — استنى كام دقيقة وجرّب تاني.');
    if (/Invalid login credentials/i.test(m)) return t('Wrong name / email / phone or password.', 'الاسم أو الإيميل أو الرقم أو الباسورد غلط.');
    if (/USERNAME_TAKEN|already/i.test(m)) return t('This is already used by another account.', 'ده مستخدم في حساب تاني.');
    if (/BAD_NAME/.test(m)) return DSA.urule();
    if (/phone.*(provider|disabled|not.*enabled)|sms|Unsupported phone/i.test(m)) return t('Phone codes are not switched on yet on the server. Use your email for now.', 'رسايل التليفون لسه مش متفعّلة على السيرفر. استخدم الإيميل دلوقتي.');
    if (/expired|invalid.*(otp|token)|Token has expired/i.test(m)) return t('The code is wrong or too old — ask for a new one.', 'الكود غلط أو قديم — اطلب كود جديد.');
    if (/same.*password|different from the old/i.test(m)) return t('The new password must be different from the old one.', 'الباسورد الجديد لازم يختلف عن القديم.');
    if (/Failed to fetch|NetworkError|network/i.test(m)) return t('No connection to the server — try again.', 'مفيش اتصال بالسيرفر — جرّب تاني.');
    if (/function .* does not exist|Could not find the function/i.test(m)) return t('The server is not updated yet (8_account_v11.sql).', 'السيرفر لسه ما اتحدّثش (8_account_v11.sql).');
    return t('Something went wrong: ', 'حصلت مشكلة: ') + m;
  }
  A.err = err;
  function back() { return location.origin + location.pathname.replace(/(app|games)\/[^/]*$|[^/]*$/, ''); }   // the site's home page (the reset link comes back there)

  // ---------- sign in with name, email or phone ----------
  A.signIn = function (sb, input, pass, domain) {
    var raw = String(input || '').trim(), p = DSA.p(pass), tries = [];
    if (A.isEmail(raw)) tries.push({ email: raw.toLowerCase() });
    var ph = A.phone(raw); if (ph) tries.push({ phone: ph });
    var n = DSA.u(raw); if (DSA.ok(n)) tries.push({ email: DSA.mail(n, domain || A.domain) }, { name: n });
    if (!tries.length) return Promise.resolve({ error: { message: 'Invalid login credentials' } });
    var last = null;
    function next(i) {
      if (i >= tries.length) return last || { error: { message: 'Invalid login credentials' } };
      var tr = tries[i];
      var job = tr.name
        ? sb.rpc('login_email', { p_username: tr.name, p_password: p }).then(function (r) { if (r.error) { if (/SLOW/.test(r.error.message)) return { error: r.error }; return null; } return r.data ? sb.auth.signInWithPassword({ email: r.data, password: p }) : null; })
        : sb.auth.signInWithPassword(Object.assign({ password: p }, tr));
      return job.then(function (r) { if (r && !r.error) return r; if (r) last = r; if (r && r.error && /rate|SLOW|Failed to fetch/i.test(r.error.message)) return r; return next(i + 1); }, function (e) { last = { error: e }; return next(i + 1); });
    }
    return next(0);
  };

  // ---------- forgot password ----------
  // V2.22.0: 🎂 birthday picker (day / month / year) — sign up saves it, «forgot password» uses it
  A.dobPick = function () {
    var w = el('div', { style: 'display:flex;gap:6px;margin:4px 0', dir: 'ltr' }), S = [el('select', {}), el('select', {}), el('select', {})];
    var o = function (sel, v, txt) { var x = document.createElement('option'); x.value = v; x.textContent = txt; sel.appendChild(x); };
    o(S[0], '', t('Day', 'يوم')); for (var i = 1; i <= 31; i++) o(S[0], i, i);
    o(S[1], '', t('Month', 'شهر')); for (var m = 1; m <= 12; m++) o(S[1], m, m);
    var now = new Date().getFullYear(); o(S[2], '', t('Year', 'سنة')); for (var y = now - 4; y >= 1920; y--) o(S[2], y, y);
    S.forEach(function (s) { s.style.cssText = 'flex:1;padding:10px;border-radius:12px;border:1.5px solid #cbd5e1;font:600 15px system-ui'; w.appendChild(s); });
    return { el: w, val: function () { var d = +S[0].value, mm = +S[1].value, yy = +S[2].value; if (!d || !mm || !yy) return ''; return yy + '-' + ('0' + mm).slice(-2) + '-' + ('0' + d).slice(-2); } };
  };
  A.forgotDob = function (sb) {
    var box = sheet('🎂 ' + t('Get your account back with your birthday', 'رجّع حسابك بتاريخ ميلادك'));
    box.appendChild(el('p', { class: 'sm', text: t('Your name, the birthday you wrote when you signed up, then a new password. 5 tries an hour.', 'اسمك، وتاريخ الميلاد اللي كتبته وإنت بتعمل الحساب، وبعدين باسورد جديد. 5 محاولات في الساعة.') }));
    var nm = el('input', { type: 'text', maxlength: '40', placeholder: t('Your name', 'اسمك'), autocapitalize: 'off', spellcheck: 'false' }), dp = A.dobPick();
    var p1 = el('input', { type: 'password', maxlength: '72', autocomplete: 'new-password', placeholder: t('New password (8+)', 'باسورد جديد (8 أو أكتر)') }), p2 = el('input', { type: 'password', maxlength: '72', autocomplete: 'new-password', placeholder: t('Again', 'تاني') });
    var go = el('button', { class: 'bt', type: 'button', text: t('Change my password', 'غيّر الباسورد') });
    [nm, dp.el, p1, p2, go].forEach(function (x) { box.appendChild(x); }); var say = msg(box);
    go.onclick = function () {
      if (!sb) return say(t('Can\'t reach the server right now.', 'مش قادرين نوصل للسيرفر دلوقتي.'), 'err');
      var n = DSA.u(nm.value), dob = dp.val(), a = DSA.p(p1.value);
      if (!DSA.ok(n)) return say(DSA.urule(), 'err'); if (!dob) return say(t('Pick day, month and year.', 'اختار اليوم والشهر والسنة.'), 'err');
      if (a.length < 8) return say(DSA.prule(), 'err'); if (a !== DSA.p(p2.value)) return say(t('The two passwords are not the same.', 'الباسوردين مش زي بعض.'), 'err');
      busy(go, true);
      sb.rpc('reset_by_dob', { p_email: DSA.mail(n, 'players.aserworld.com'), p_dob: dob, p_new: a }).then(function (r) {
        if (r.error) throw r.error;
        if (r.data === 'ok') { say(t('Done! Sign in with the new password.', 'تمام! ادخل بالباسورد الجديد.'), 'ok'); go.hidden = true; return; }
        say(r.data === 'slow' ? t('Too many tries — wait an hour.', 'محاولات كتير — استنى ساعة.') : r.data === 'nodob' ? t('This account has no birthday saved. Ask the admin in Help.', 'الحساب ده مفيهوش تاريخ ميلاد. كلّم الأدمن من «المساعدة».') : t('Name or birthday is wrong.', 'الاسم أو تاريخ الميلاد غلط.'), 'err');
      }).catch(function (x) { say(/does not exist|Could not find/i.test((x && x.message) || '') ? t('The server is not updated yet (reset_by_dob_v01.sql).', 'السيرفر لسه ما اتحدّثش (reset_by_dob_v01.sql).') : err(x), 'err'); })
        .then(function () { busy(go, false); });
    };
    setTimeout(function () { nm.focus(); }, 40);
  };
  A.forgot = function (sb) {
    var box = sheet(t('Forgot your password?', 'نسيت الباسورد؟'));
    box.appendChild(el('p', { class: 'sm', text: t('Works only if you linked an email or a phone to your account before (⚙️ My account). If you did not, ask the admin in Help.', 'بيشتغل بس لو كنت ربطت إيميل أو رقم تليفون بحسابك قبل كده (⚙️ حسابي). لو ماربطتش، كلّم الأدمن من «المساعدة».') }));
    var mode = 'email', seg = el('div', { class: 'seg', role: 'tablist' }), bE = el('button', { type: 'button', class: 'on', text: '✉️ ' + t('Email', 'إيميل') }), bP = el('button', { type: 'button', text: '📱 ' + t('Phone', 'تليفون') });
    seg.appendChild(bE); seg.appendChild(bP); box.appendChild(seg);
    var inp = el('input', { type: 'email', autocomplete: 'email', placeholder: 'name@gmail.com', dir: 'ltr' }), code = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: t('Code from the SMS', 'الكود اللي في الرسالة'), dir: 'ltr', hidden: '' });
    var go = el('button', { class: 'bt', type: 'button', text: t('Send me a link', 'ابعتلي لينك') });
    box.appendChild(inp); box.appendChild(code); box.appendChild(go); var say = msg(box);
    box.appendChild(el('button', { class: 'bt', type: 'button', style: 'background:#f59e0b;margin-top:8px', text: '🎂 ' + t('I have no email/phone — use my birthday', 'معنديش إيميل ولا رقم — استخدم تاريخ ميلادي'), onclick: function () { A.close(); A.forgotDob(sb); } }));
    function setMode(m) { mode = m; bE.className = m === 'email' ? 'on' : ''; bP.className = m === 'phone' ? 'on' : ''; inp.type = m === 'email' ? 'email' : 'tel'; inp.placeholder = m === 'email' ? 'name@gmail.com' : '01012345678'; inp.autocomplete = m === 'email' ? 'email' : 'tel'; code.hidden = true; go.textContent = m === 'email' ? t('Send me a link', 'ابعتلي لينك') : t('Send me a code', 'ابعتلي كود'); say(''); }
    bE.onclick = function () { setMode('email'); }; bP.onclick = function () { setMode('phone'); };
    var sentTo = '';
    go.onclick = function () {
      if (!sb) return say(t('Can\'t reach the server right now.', 'مش قادرين نوصل للسيرفر دلوقتي.'), 'err');
      if (mode === 'email') {
        var e = inp.value.trim(); if (!A.isEmail(e)) return say(t('Write a real email.', 'اكتب إيميل صحيح.'), 'err');
        busy(go, true);
        sb.auth.resetPasswordForEmail(e.toLowerCase(), { redirectTo: back() }).then(function (r) { if (r.error) throw r.error; say(t('Done! If this email is linked to an account, a link is on its way. Open it on this device to choose a new password.', 'تمام! لو الإيميل ده مربوط بحساب، هيوصلك لينك. افتحه من نفس الجهاز واختار باسورد جديد.'), 'ok'); })
          .catch(function (x) { say(err(x), 'err'); }).then(function () { busy(go, false); });
        return;
      }
      var ph = A.phone(sentTo || inp.value); if (!ph) return say(t('Write the phone number like 01012345678 or +201012345678.', 'اكتب الرقم كده 01012345678 أو +201012345678.'), 'err');
      busy(go, true);
      if (code.hidden) {
        sb.auth.signInWithOtp({ phone: ph, options: { shouldCreateUser: false } }).then(function (r) { if (r.error) throw r.error; sentTo = ph; code.hidden = false; code.focus(); go.dataset.l = t('Check the code', 'اتأكد من الكود'); say(t('We sent a code to ', 'بعتنا كود لـ ') + ph, 'ok'); })
          .catch(function (x) { say(err(x), 'err'); }).then(function () { busy(go, false); });
      } else {
        sb.auth.verifyOtp({ phone: ph, token: code.value.trim(), type: 'sms' }).then(function (r) { if (r.error) throw r.error; A.newPass(sb); })
          .catch(function (x) { say(err(x), 'err'); busy(go, false); });
      }
    };
    setTimeout(function () { inp.focus(); }, 40);
  };
  // after the email link / SMS code: choose a new password
  A.newPass = function (sb, done) {
    var box = sheet(t('Choose a new password', 'اختار باسورد جديد'));
    box.appendChild(el('p', { class: 'sm', text: DSA.prule() }));
    var p1 = el('input', { type: 'password', autocomplete: 'new-password', placeholder: t('New password', 'الباسورد الجديد') }), p2 = el('input', { type: 'password', autocomplete: 'new-password', placeholder: t('Again', 'تاني') });
    var go = el('button', { class: 'bt', type: 'button', text: t('Save the password', 'احفظ الباسورد') });
    box.appendChild(p1); box.appendChild(p2); box.appendChild(go); var say = msg(box);
    go.onclick = function () {
      var a = DSA.p(p1.value); if (a.length < 8) return say(DSA.prule(), 'err'); if (a !== DSA.p(p2.value)) return say(t('The two passwords are not the same.', 'الباسوردين مش زي بعض.'), 'err');
      busy(go, true);
      sb.auth.updateUser({ password: a }).then(function (r) { if (r.error) throw r.error; say(t('Saved! You are signed in.', 'اتحفظ! وإنت داخل على حسابك دلوقتي.'), 'ok'); setTimeout(function () { A.close(); if (done) done(); }, 1200); })
        .catch(function (x) { say(err(x), 'err'); busy(go, false); });
    };
    setTimeout(function () { p1.focus(); }, 40);
  };

  // ---------- ⚙️ my account ----------
  A.open = function (sb, opts) {
    opts = opts || {};
    if (!sb) return;
    sb.auth.getUser().then(function (r) {
      var u = r.data && r.data.user; if (!u) return DSA.confirm(t('Sign in first', 'سجّل دخول الأول'), t('Open the website home and sign in.', 'افتح الصفحة الرئيسية وسجّل دخول.'), t('OK', 'تمام'));
      var name = (u.user_metadata && u.user_metadata.username) || '';
      var box = sheet('⚙️ ' + t('My account', 'حسابي') + ' — ' + name);
      var mail = A.realEmail(u), ph = u.phone ? '+' + String(u.phone).replace(/^\+/, '') : '';
      box.appendChild(el('p', { class: 'sm', html: t('Linked: ', 'مربوط: ') + '✉️ ' + (mail ? '<span class="chip">' + esc(mail) + '</span>' : '<span class="chip no">' + t('no email', 'مفيش إيميل') + '</span>') + (u.new_email ? ' <span class="chip wait">' + t('waiting: ', 'مستني تأكيد: ') + esc(u.new_email) + '</span>' : '') + ' &nbsp; 📱 ' + (ph ? '<span class="chip">' + esc(ph) + '</span>' : '<span class="chip no">' + t('no phone', 'مفيش رقم') + '</span>') + '<br>' + t('Link at least one, so you can get your account back if you forget the password.', 'اربط واحد على الأقل، عشان لو نسيت الباسورد ترجّع حسابك.') }));

      // V2.22.0: birthday (for accounts made before it was asked at sign up)
      var md = u.user_metadata || {}, sD = el('div', { class: 'sec' }, [el('b', { text: '🎂 ' + t('Birthday', 'تاريخ الميلاد') + (md.dob ? ' — ' + md.dob : '') })]), dp = A.dobPick(), bD = el('button', { class: 'bt', type: 'button', text: t('Save', 'احفظ') });
      sD.appendChild(el('p', { class: 'sm', text: t('Gets your account back if you forget the password.', 'بيرجّعلك الحساب لو نسيت الباسورد.') })); sD.appendChild(dp.el); sD.appendChild(bD); var sayD = msg(sD); box.appendChild(sD);
      bD.onclick = function () { var v = dp.val(); if (!v) return sayD(t('Pick day, month and year.', 'اختار اليوم والشهر والسنة.'), 'err'); sb.auth.updateUser({ data: { dob: v } }).then(function (r) { if (r.error) throw r.error; sayD(t('Saved', 'اتحفظ'), 'ok'); }).catch(function (x) { sayD(err(x), 'err'); }); };
      // name
      var sN = el('div', { class: 'sec' }, [el('b', { text: '🏷 ' + t('Name', 'الاسم') })]), iN = el('input', { type: 'text', maxlength: '40', value: name, autocapitalize: 'off', spellcheck: 'false' }), bN = el('button', { class: 'bt', type: 'button', text: t('Change the name', 'غيّر الاسم') });
      sN.appendChild(el('p', { class: 'sm', text: DSA.urule() })); sN.appendChild(iN); sN.appendChild(bN); var sayN = msg(sN); box.appendChild(sN);
      bN.onclick = function () {
        var n = DSA.u(iN.value); if (!DSA.ok(n)) return sayN(DSA.urule(), 'err'); if (n === name) return sayN(t('That is already your name.', 'ده اسمك أصلاً.'), 'err');
        busy(bN, true);
        sb.rpc('account_rename', { p_new: n }).then(function (x) { if (x.error) throw x.error; return sb.auth.refreshSession(); }).then(function () { name = n; try { localStorage.setItem('ds_name', n); } catch (e) {} sayN(t('Done! Sign in with the new name from now on.', 'تمام! ادخل بالاسم الجديد من دلوقتي.'), 'ok'); if (opts.onChange) opts.onChange(); })
          .catch(function (x) { sayN(err(x), 'err'); }).then(function () { busy(bN, false); });
      };

      // password
      var sP = el('div', { class: 'sec' }, [el('b', { text: '🔑 ' + t('Password', 'الباسورد') })]), p1 = el('input', { type: 'password', autocomplete: 'new-password', placeholder: t('New password', 'الباسورد الجديد') }), p2 = el('input', { type: 'password', autocomplete: 'new-password', placeholder: t('Again', 'تاني') }), bP = el('button', { class: 'bt', type: 'button', text: t('Change the password', 'غيّر الباسورد') });
      sP.appendChild(p1); sP.appendChild(p2); sP.appendChild(bP); var sayP = msg(sP); box.appendChild(sP);
      // safety (Dec 2026): sign the account out on every phone and computer
      var sS = el('div', { class: 'sec' }, [el('b', { text: '🛡️ ' + t('Safety', 'الأمان') }), el('p', { class: 'sm', text: t('Think someone knows your password? Sign out everywhere, then change the password above.', 'حاسس إن حد عرف الباسورد؟ اخرج من كل الأجهزة، وبعدين غيّر الباسورد من فوق.') })]);
      var bOut = el('button', { class: 'bt', type: 'button', text: '🚪 ' + t('Sign out on every device', 'اخرج من كل الأجهزة') }); bOut.style.background = '#dc2626';
      bOut.onclick = function () { if (window.DSShield) DSShield.signOutEverywhere(sb); else sb.auth.signOut({ scope: 'global' }).then(function () { location.reload(); }); };
      sS.appendChild(bOut); box.appendChild(sS);
      bP.onclick = function () {
        var a = DSA.p(p1.value); if (a.length < 8) return sayP(DSA.prule(), 'err'); if (a !== DSA.p(p2.value)) return sayP(t('The two passwords are not the same.', 'الباسوردين مش زي بعض.'), 'err');
        busy(bP, true); sb.auth.updateUser({ password: a }).then(function (x) { if (x.error) throw x.error; p1.value = p2.value = ''; sayP(t('Saved!', 'اتحفظ!'), 'ok'); }).catch(function (x) { sayP(err(x), 'err'); }).then(function () { busy(bP, false); });
      };

      // email
      var sE = el('div', { class: 'sec' }, [el('b', { text: '✉️ ' + t('Link an email', 'اربط إيميل') })]), iE = el('input', { type: 'email', autocomplete: 'email', placeholder: 'name@gmail.com', dir: 'ltr', value: mail }), bE = el('button', { class: 'bt', type: 'button', text: mail ? t('Change the email', 'غيّر الإيميل') : t('Link this email', 'اربط الإيميل ده') });
      sE.appendChild(el('p', { class: 'sm', text: t('We send a message to it — open the link inside to finish. After that you can sign in with it too.', 'هنبعتله رسالة — افتح اللينك اللي فيها عشان يتربط. بعدها تقدر تدخل بيه كمان.') })); sE.appendChild(iE); sE.appendChild(bE); var sayE = msg(sE); box.appendChild(sE);
      bE.onclick = function () {
        var e = iE.value.trim().toLowerCase(); if (!A.isEmail(e)) return sayE(t('Write a real email.', 'اكتب إيميل صحيح.'), 'err'); if (e === mail) return sayE(t('This email is already linked.', 'الإيميل ده مربوط فعلاً.'), 'ok');
        busy(bE, true); sb.auth.updateUser({ email: e }, { emailRedirectTo: back() }).then(function (x) { if (x.error) throw x.error; sayE(t('Check your inbox (and spam) and open the link.', 'شوف صندوق الرسايل (والسبام) وافتح اللينك.'), 'ok'); }).catch(function (x) { sayE(err(x), 'err'); }).then(function () { busy(bE, false); });
      };

      // phone
      var sT = el('div', { class: 'sec' }, [el('b', { text: '📱 ' + t('Link a phone number', 'اربط رقم تليفون') })]), iT = el('input', { type: 'tel', autocomplete: 'tel', placeholder: '01012345678', dir: 'ltr', value: ph }), cT = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: t('Code from the SMS', 'الكود اللي في الرسالة'), dir: 'ltr', hidden: '' }), bT = el('button', { class: 'bt', type: 'button', text: t('Send me a code', 'ابعتلي كود') });
      sT.appendChild(iT); sT.appendChild(cT); sT.appendChild(bT); var sayT = msg(sT); box.appendChild(sT); var tNum = '';
      bT.onclick = function () {
        if (cT.hidden) {
          var p = A.phone(iT.value); if (!p) return sayT(t('Write it like 01012345678 or +201012345678.', 'اكتبه كده 01012345678 أو +201012345678.'), 'err');
          busy(bT, true); sb.auth.updateUser({ phone: p }).then(function (x) { if (x.error) throw x.error; tNum = p; cT.hidden = false; cT.focus(); bT.dataset.l = t('Check the code', 'اتأكد من الكود'); sayT(t('We sent a code to ', 'بعتنا كود لـ ') + p, 'ok'); }).catch(function (x) { sayT(err(x), 'err'); }).then(function () { busy(bT, false); });
        } else {
          busy(bT, true); sb.auth.verifyOtp({ phone: tNum, token: cT.value.trim(), type: 'phone_change' }).then(function (x) { if (x.error) throw x.error; cT.hidden = true; cT.value = ''; bT.dataset.l = t('Send me a code', 'ابعتلي كود'); sayT(t('Linked! You can sign in with this number too.', 'اتربط! تقدر تدخل بالرقم ده كمان.'), 'ok'); }).catch(function (x) { sayT(err(x), 'err'); }).then(function () { busy(bT, false); });
        }
      };

      // profile: public / private
      var sV = el('div', { class: 'sec' }, [el('b', { text: '👤 ' + t('My profile', 'البروفايل بتاعي') })]), seg = el('div', { class: 'seg' }), vPub = el('button', { type: 'button', text: '🌍 ' + t('Public', 'عام') }), vPri = el('button', { type: 'button', text: '🔒 ' + t('Private', 'خاص') });
      seg.appendChild(vPub); seg.appendChild(vPri); sV.appendChild(seg);
      var vTxt = el('p', { class: 'sm' }); sV.appendChild(vTxt); var sayV = msg(sV);
      function paintV(p) { vPub.className = p ? '' : 'on'; vPri.className = p ? 'on' : ''; vTxt.textContent = p ? t('Private: nobody can open your profile or see your videos — only you.', 'خاص: محدش يقدر يفتح البروفايل بتاعك ولا يشوف فيديوهاتك — إنت بس.') : t('Public: anyone can open your profile and it shows in the profiles list.', 'عام: أي حد يقدر يفتح البروفايل بتاعك، وبيظهر في قائمة البروفايلات.'); }
      var priv = false; sb.rpc('clips_profile_get', { p_username: name }).then(function (x) { if (x.data && x.data[0]) { priv = !!x.data[0].is_private; } paintV(priv); });
      paintV(false);
      function setV(p) { if (p === priv) return; sb.rpc('clips_set_private', { p_private: p }).then(function (x) { if (x.error) throw x.error; priv = p; paintV(p); sayV(t('Saved.', 'اتحفظ.'), 'ok'); if (opts.onChange) opts.onChange(); }).catch(function (x) { sayV(err(x), 'err'); }); }
      vPub.onclick = function () { setV(false); }; vPri.onclick = function () { setV(true); };
      var root = opts.root || '';
      sV.appendChild(el('p', { class: 'sm', html: '<a href="' + root + 'app/profile.html">' + t('Open my profile', 'افتح البروفايل بتاعي') + '</a> · <a href="' + root + 'app/people.html">' + t('All profiles', 'كل البروفايلات') + '</a>' }));
      box.appendChild(sV);
    });
  };
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- hook a page's Supabase client: the "new password" screen after the email link ----------
  A.watch = function (sb, done) {
    if (!sb || A._w) return; A._w = true;
    var rec = /type=recovery/.test(location.hash);
    sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') { rec = false; A.newPass(sb, done); } });
    if (rec) setTimeout(function () { if (rec) sb.auth.getSession().then(function (r) { if (r.data && r.data.session) A.newPass(sb, done); }); }, 1500);
  };
  try { addCss(); } catch (e) {}
  window.DSACC = A;
})();
