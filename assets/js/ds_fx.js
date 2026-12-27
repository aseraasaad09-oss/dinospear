// DINOSPEAR ds_fx V01 (V2.44) — currencies: every country's coin, a rate against 🪙 SPEAR that moves every hour, and the exchange desk.
//   DSFx.open()            the desk in a sheet (town/exchange.js)      DSFx.mount(el)   the desk inside a page (app/cityhall.html)
//   DSFx.coin(city, px)    the coin's picture                          DSFx.load()      {cities:[{id,name,coin,rate,hist,have,fee}], next, demo}
// The rate and your country money are on the server (sql/countries_v01.sql: fx_feed / fx_buy / fx_sell / fx_swap). SPEAR stays in ds_wallet.js:
// 1 SPEAR = 50 points and the 400 a day do not change. Selling gives back what you paid as it is, and only the PROFIT counts in the 400.
// Until that SQL is run it is a DEMO on this device with 500 play SPEAR, so your real SPEAR is never touched.
(function () {
  'use strict';
  if (window.DSFx) return;
  var BASE = (document.currentScript && document.currentScript.src || '').split('assets/js/')[0];
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en' || document.documentElement.lang === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n, d) { return (+n || 0).toLocaleString('en', { maximumFractionDigits: d == null ? 2 : d }); };
  var DEF = { 1: ['مدينة النيل', 'Nile City', 'نيلي', 'Nili', '💧'], 2: ['مدينة الصحرا', 'Desert City', 'رملة', 'Ramla', '🏜️'], 3: ['مدينة البحر', 'Sea City', 'صدفة', 'Sadafa', '🐚'], 4: ['مدينة الجبل', 'Mountain City', 'صخرة', 'Sakhra', '🪨'], 5: ['مدينة النور', 'Light City', 'نور', 'Nour', '✨'], 6: ['مدينة الغابة', 'Forest City', 'ورقة', 'Waraqa', '🍃'], 7: ['مدينة الريح', 'Wind City', 'ريحة', 'Riha', '🌀'], 8: ['مدينة النار', 'Fire City', 'جمرة', 'Gamra', '🔥'], 9: ['مدينة التلج', 'Snow City', 'تلجة', 'Talga', '❄️'], 10: ['مدينة النجوم', 'Stars City', 'نجمة', 'Negma', '⭐'], 11: ['', '', 'آسر', 'Aser', '👑'], 12: ['', '', 'ليجا', 'Liga', '🏛️'] };
  var coinName = function (c) { var d = DEF[c.id]; return d && (c.coin === d[2] || !c.coin || c.coin === 'دينار') ? T(d[2], d[3]) : c.coin; };
  var cityName = function (c) { var d = DEF[c.id]; return d && d[0] && (!c.name || c.name === d[0]) ? T(d[0], d[1]) : c.name; };
  // the drawn coin while the country keeps its own coin, otherwise a plain coin with the ruler's own icon on it
  function coin(c, px) {
    var d = DEF[c.id], own = d && (!c.icon || c.icon === d[4] || c.icon === '🪙');
    return '<span class="fxc" style="width:' + px + 'px;height:' + px + 'px"><img src="' + BASE + 'assets/img/coins/' + (own ? c.id : 'any') + '.svg" alt="" width="' + px + '" height="' + px + '">' + (own ? '' : '<i style="font-size:' + Math.round(px * .42) + 'px">' + esc(c.icon || '') + '</i>') + '</span>';
  }
  // ---------- the server, or the demo ----------
  var sb = null;
  function rpc(fn, a) {
    if (window.DS_RPC) return window.DS_RPC(fn, a);
    try { if (!sb && window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) {}
    if (!sb) return Promise.reject(new Error('PGRST202 no client'));
    return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  var missing = function (e) { return /Could not find the function|PGRST202|42883|does not exist/i.test(((e && e.message) || '') + ((e && e.code) || '')); };
  var demo = false, D = null, DK = 'ds_fx_demo';
  function dget() { try { var d = JSON.parse(localStorage.getItem(DK)); if (d && d.m) return d; } catch (e) {} return { spear: 500, m: {} }; }
  function dput(d) { try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {} }
  // the same formula as fx_calc() in the SQL, with an average economy
  function calc(id, h) { var s = Math.sin, P = 2 * Math.PI; return Math.round(100 * 10 * (3 + (id * 7) % 5) * (1 + .10 * s(h * P / 31 + id * 1.7) + .06 * s(h * P / 7.3 + id * 2.9) + .03 * s(h * P / 2.7 + id))) / 100; }
  function dfeed() {
    var h = Math.floor(Date.now() / 36e5), d = dget(), L = [];
    for (var i = 1; i <= 10; i++) { var H = []; for (var k = h - 23; k <= h; k++) H.push(calc(i, k)); var m = d.m[i] || { a: 0, b: 0 }; L.push({ id: i, name: DEF[i][0], coin: DEF[i][2], icon: DEF[i][4], rate: H[23], hist: H, have: m.a, basis: m.b, fee: i === 1 ? 0 : .02 }); }
    return { next: (h + 1) * 3600, my: 1, cities: L };
  }
  function load() {
    if (demo) { D = dfeed(); D.demo = true; return Promise.resolve(D); }
    return rpc('fx_feed').then(function (d) { D = d; D.demo = false; return D; }, function (e) { if (missing(e)) { demo = true; return load(); } throw e; });
  }
  var spear = function () { return demo ? dget().spear : window.DSWallet ? window.DSWallet.get() : 0; };
  var by = function (id) { return D.cities.find(function (c) { return c.id === +id; }); };
  var tr2 = function (n) { return Math.floor(n * 100 + 1e-6) / 100; };
  // what a deal gives, worked out like the server does it (the server's answer is the one that counts)
  function quote(f, t, n) {
    if (!(n > 0) || f === t) return null; var F = f && by(f), Z = t && by(t);
    if (!f) return { out: tr2(n * Z.rate * (1 - Z.fee)), fee: Z.fee };
    if (!t) return { out: Math.floor(n / F.rate * (1 - F.fee) + .005), fee: F.fee, back: Math.min(Math.floor(n / F.rate * (1 - F.fee) + .005), Math.round((+F.basis) * n / (+F.have || 1))) };
    var fee = Math.max(F.fee, Z.fee); return { out: tr2(n / F.rate * Z.rate * (1 - fee)), fee: fee };
  }
  var W = function () { return T('صرافة', 'Exchange'); };
  function deal(f, t, n) {
    var q = quote(f, t, n); if (!q) return Promise.reject(new Error('BAD')); if (q.out <= 0) return Promise.reject(new Error('FX_SMALL'));
    if (!f) { n = Math.floor(n); if (n < 1) return Promise.reject(new Error('BAD')); if (spear() < n) return Promise.reject(new Error('FX_SPEAR')); }
    if (demo) {
      var d = dget(), m = function (i) { return d.m[i] = d.m[i] || { a: 0, b: 0 }; }, b = n;
      if (f) { var x = m(f); if (x.a < n) return Promise.reject(new Error('FX_LESS')); b = x.b * n / x.a; x.a = tr2(x.a - n + 1e-6); x.b = Math.max(0, x.b - b); } else d.spear -= n;
      if (t) { m(t).a = tr2(m(t).a + q.out + 1e-6); m(t).b += b; } else d.spear += q.out;
      dput(d); return Promise.resolve({ out: q.out, profit: t ? 0 : q.out - Math.min(q.out, Math.round(b)) });
    }
    if (!f) { if (window.DS_GUEST) return Promise.reject(new Error('LOGIN')); return rpc('fx_buy', { p_city: t, p_spear: n }).then(function (r) { window.DSWallet.spend(n, W()); return { out: +r.got }; }); }
    if (!t) return rpc('fx_sell', { p_city: f, p_amount: n }).then(function (r) {
      var w = window.DSWallet, got = r.back > 0 ? w.add(r.back, W(), true) : 0, p = 0;
      if (r.profit > 0) p = w.add(r.profit, T('ربح الصرافة', 'Exchange profit'));                          // the profit is an earning: the 400 a day holds
      return { out: got + p, profit: p, cut: r.profit > p };
    });
    return rpc('fx_swap', { p_from: f, p_to: t, p_amount: n }).then(function (r) { return { out: +r.got }; });
  }
  var ERR = { LOGIN: ['سجّل دخول الأول', 'Sign in first'], FX_DAY: ['وصلت لحد الصرافة: 2000 سبير في اليوم', 'Exchange limit reached: 2000 SPEAR a day'], FX_LESS: ['معكش الكمية دي', 'You do not have that much'], FX_SMALL: ['المبلغ صغير قوي', 'The amount is too small'], FX_SPEAR: ['السبير مش كفاية', 'Not enough SPEAR'], BAD: ['اكتب رقم صح', 'Type a valid number'] };
  function errText(e) { var m = String(e && e.message || e), k = Object.keys(ERR).find(function (k) { return m.indexOf(k) >= 0; }); return k ? T(ERR[k][0], ERR[k][1]) : T('مفيش اتصال. جرّب تاني', 'No connection. Try again'); }

  // ---------- the desk ----------
  function css() {
    if (document.getElementById('fxCss')) return; var s = document.createElement('style'); s.id = 'fxCss';
    s.textContent = '.fx{color:#e8edf7;font:15px/1.5 Cairo,system-ui,Tahoma,sans-serif;display:grid;gap:14px}.fx *{box-sizing:border-box}.fx h3{margin:0;font-size:19px;font-weight:900}.fx small{color:#9fb0ca}' +
      '.fxc{position:relative;display:inline-grid;place-items:center;flex:none;vertical-align:middle}.fxc i{position:absolute;font-style:normal;line-height:1}.fxc img{display:block}' +
      '.fx .note{background:#3b2508;border-radius:14px;padding:10px 14px;color:#fde2b0;font-size:13.5px}.fx .box{background:#131d31;border-radius:20px;padding:14px;display:grid;gap:10px}' +
      '.fx .side{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px;align-items:end}.fx label{display:grid;gap:4px;font-size:13px;color:#9fb0ca;min-width:0}.fx select,.fx input{width:100%;min-height:48px;border-radius:14px;border:2px solid #2a3957;background:#0b1322;color:#fff;font:800 16px inherit;font-family:inherit;padding:0 12px}.fx select:focus-visible,.fx input:focus-visible,.fx button:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}' +
      '.fx button{min-height:48px;border:0;border-radius:14px;font:900 16px inherit;font-family:inherit;cursor:pointer;padding:0 16px}.fx .go{background:#fbbf24;color:#2b1a00}.fx .go:active{transform:scale(.98)}.fx .go:disabled{opacity:.45}.fx .flip{background:#22304c;color:#fff;justify-self:center;width:56px;padding:0;font-size:20px}' +
      '.fx .res{font-size:24px;font-weight:900;color:#fcd34d;min-height:36px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.fx .chips{display:flex;gap:6px}.fx .chips button{min-height:44px;background:#22304c;color:#dbe6fb;font-size:14px;flex:1;padding:0 6px}' +
      '.fx .row{display:grid;grid-template-columns:44px minmax(0,1fr) 84px auto;gap:10px;align-items:center;padding:10px 4px;border-top:1px solid #22304c;width:100%;background:none;color:inherit;text-align:start;border-radius:0;font-weight:400;font-size:15px}.fx .row:first-child{border-top:0}.fx .row b{font-weight:900}.fx .row .n{display:grid;min-width:0}.fx .row .n b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fx .row .r{text-align:end;font-variant-numeric:tabular-nums;display:grid;font-weight:900}.fx .up{color:#4ade80}.fx .dn{color:#fb7185}.fx svg{display:block;width:84px;height:30px;direction:ltr}' +
      '.fxs{position:fixed;inset:0;z-index:2147483200;background:#030712b8;display:flex;align-items:flex-end;justify-content:center}.fxs>div{width:min(560px,100%);max-height:90vh;overflow:auto;overscroll-behavior:contain;background:#0d1526;border-radius:26px 26px 0 0;padding:18px 16px calc(20px + env(safe-area-inset-bottom))}.fxs .top{display:flex;align-items:center;gap:10px;margin-bottom:12px}.fxs .top h3{flex:1;margin:0;color:#fff;font:900 20px Cairo,system-ui,Tahoma,sans-serif}.fxs .x{width:44px;height:44px;border:0;border-radius:14px;background:#22304c;color:#fff;font-size:18px;cursor:pointer}@media(min-width:700px){.fxs{align-items:center}.fxs>div{border-radius:26px}}';
    document.head.appendChild(s);
  }
  function spark(H) {
    if (!H || H.length < 2) return ''; var a = Math.min.apply(0, H), b = Math.max.apply(0, H), w = 84, h = 30, p = H.map(function (v, i) { return (i / (H.length - 1) * (w - 6) + 3).toFixed(1) + ',' + (h - 4 - (v - a) / (b - a || 1) * (h - 8)).toFixed(1); }), up = H[H.length - 1] >= H[0];
    return '<svg viewBox="0 0 84 30" role="img" aria-label="' + T('حركة السعر في 24 ساعة: من ', 'Rate over 24 hours: from ') + fmt(H[0]) + T(' إلى ', ' to ') + fmt(H[H.length - 1]) + '"><polyline points="' + p.join(' ') + '" fill="none" stroke="' + (up ? '#4ade80' : '#fb7185') + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + p[p.length - 1].split(',')[0] + '" cy="' + p[p.length - 1].split(',')[1] + '" r="3" fill="' + (up ? '#4ade80' : '#fb7185') + '"/></svg>';
  }
  function mount(el) {
    css(); var st = { f: 0, t: 0, n: 10 }, busy = false; el.innerHTML = '<div class="fx"><small>' + T('بنجيب الأسعار…', 'Loading the rates…') + '</small></div>';
    var name = function (id) { return id ? coinName(by(id)) : T('سبير', 'SPEAR'); }, pic = function (id, px) { return id ? coin(by(id), px) : '<span class="fxc"><img src="' + BASE + 'assets/img/coins/spear.svg" width="' + px + '" height="' + px + '" alt=""></span>'; };
    var have = function (id) { return id ? +by(id).have : spear(); };
    function opts(sel) { return '<option value="0"' + (sel ? '' : ' selected') + '>' + T('سبير', 'SPEAR') + '</option>' + D.cities.map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(coinName(c)) + ' · ' + esc(cityName(c)) + '</option>'; }).join(''); }
    function draw(msg) {
      if (!st.t && !st.f) st.t = D.my && by(D.my) ? D.my : D.cities[0].id;
      var min = Math.max(0, Math.ceil((D.next * 1000 - Date.now()) / 6e4));
      el.innerHTML = '<div class="fx">' + (D.demo ? '<div class="note">' + T('دي تجربة على جهازك بـ 500 سبير لعب، وسبيرك الحقيقي مش بيتلمس. لما ملف countries_v01.sql يشتغل في Supabase، الأسعار والتحويل يبقوا حقيقيين.', 'This is a demo on your device with 500 play SPEAR; your real SPEAR is not touched. Once countries_v01.sql runs in Supabase the rates and deals are real.') + '</div>' : '') +
        '<div class="box"><div class="side"><label>' + T('معاك', 'You give') + '<select data-f>' + opts(st.f) + '</select></label><label>' + T('الكمية', 'Amount') + '<input data-n type="number" inputmode="decimal" min="0" step="any" value="' + st.n + '"></label></div>' +
        '<div class="chips">' + [[.25, T('ربع', '25%')], [.5, T('نص', '50%')], [1, T('الكل', 'All')]].map(function (p) { return '<button type="button" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div><small data-have></small>' +
        '<button type="button" class="flip" data-flip aria-label="' + T('اعكس', 'Swap sides') + '">⇅</button><label>' + T('عايز', 'You get') + '<select data-t>' + opts(st.t) + '</select></label>' +
        '<div class="res" data-r aria-live="polite"></div><small data-i></small><button type="button" class="go" data-go>' + T('حوّل', 'Exchange') + '</button><small data-m role="status" style="color:#fde68a;font-size:14px">' + (msg || '') + '</small></div>' +
        '<div class="box"><div><h3>' + T('سعر 1 سبير دلوقتي', 'What 1 SPEAR buys now') + '</h3><small>' + T('السعر بيتغير كل ساعة. باقي ' + min + ' دقيقة.', 'The rate changes every hour. ' + min + ' minutes left.') + '</small></div><div>' +
        D.cities.map(function (c) { var o = +c.hist[0], ch = (c.rate - o) / o * 100; return '<button type="button" class="row" data-c="' + c.id + '">' + coin(c, 42) + '<span class="n"><b>' + esc(coinName(c)) + '</b><small>' + esc(cityName(c)) + (+c.have > 0 ? ' · ' + T('معاك ', 'you have ') + fmt(c.have) : '') + '</small></span>' + spark(c.hist.map(Number)) + '<span class="r">' + fmt(c.rate) + '<small class="' + (ch >= 0 ? 'up' : 'dn') + '" dir="ltr">' + (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch).toFixed(1) + '%</small></span></button>'; }).join('') + '</div></div></div>';
      var $ = function (q) { return el.querySelector(q); };
      function calcu() {
        var n = +$('[data-n]').value; st.n = n; var q = quote(st.f, st.t, n), r = $('[data-r]'), i = $('[data-i]'); $('[data-have]').textContent = T('معاك ', 'You have ') + fmt(have(st.f)) + ' ' + name(st.f);
        r.innerHTML = q ? pic(st.t, 34) + '<span>' + fmt(q.out) + ' ' + esc(name(st.t)) + '</span>' : ''; $('[data-go]').disabled = busy || !q || q.out <= 0 || n > have(st.f);
        i.textContent = !q ? (st.f === st.t ? T('اختار عملتين مختلفتين', 'Pick two different coins') : '') : (q.fee ? T('عمولة المكتب ', 'Office fee ') + q.fee * 100 + '%' : T('من غير عمولة: عملة دولتك أو دولة بينكم معاهدة تجارة', 'No fee: your own country\'s coin, or a trade partner\'s')) + (q.back != null && n <= have(st.f) ? ' · ' + (q.out >= q.back && q.out > Math.round(+by(st.f).basis * n / (+by(st.f).have || 1)) ? T('ربحك ', 'profit ') + (q.out - q.back) : T('كنت دافع فيهم ', 'you paid ') + Math.round(+by(st.f).basis * n / (+by(st.f).have || 1))) + ' ' + T('سبير', 'SPEAR') : '');
      }
      $('[data-n]').oninput = calcu; $('[data-f]').onchange = function (e) { st.f = +e.target.value; if (st.f === st.t) st.t = st.f ? 0 : D.my || 1; draw(); }; $('[data-t]').onchange = function (e) { st.t = +e.target.value; if (st.f === st.t) st.f = st.t ? 0 : D.my || 1; draw(); };
      $('[data-flip]').onclick = function () { var x = st.f; st.f = st.t; st.t = x; st.n = Math.min(st.n, have(st.f)) || (st.f ? Math.floor(have(st.f)) : 10); draw(); };
      el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { var v = have(st.f) * +b.getAttribute('data-p'); $('[data-n]').value = st.f ? tr2(v) : Math.floor(v); calcu(); }; });
      el.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { var id = +b.getAttribute('data-c'); if (st.f) { if (st.f === id) return; st.t = id; } else st.t = id; draw(); el.querySelector('[data-n]').focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; });
      $('[data-go]').onclick = function () {
        busy = true; $('[data-go]').disabled = true; var f = st.f, t = st.t;
        deal(f, t, st.n).then(function (r) { return load().then(function () { busy = false; st.n = f ? Math.min(st.n, have(f)) : Math.min(st.n, spear()); draw('✔ ' + T('خدت ', 'You got ') + fmt(r.out) + ' ' + esc(name(t)) + (r.profit ? ' · ' + T('منهم ربح ', 'profit ') + r.profit : '') + (r.cut ? ' · ' + T('وصلت لحد الـ 400 سبير في اليوم، فالربح الزيادة ما اتحسبش', 'you reached the 400 SPEAR a day, so the extra profit did not count') : '')); try { window.__TA && window.__TA.sfx && window.__TA.sfx('coin'); } catch (e) {} }); })
          .catch(function (e) { busy = false; el.querySelector('[data-m]').textContent = errText(e); calcu(); });
      };
      calcu();
    }
    function go() { return load().then(function () { draw(); }).catch(function (e) { el.innerHTML = '<div class="fx"><div class="box"><b>' + errText(e) + '</b><button type="button" class="go">' + T('جرّب تاني', 'Try again') + '</button></div></div>'; el.querySelector('button').onclick = go; }); }
    return go();
  }
  function open() {
    css(); var bg = document.createElement('div'); bg.className = 'fxs'; bg.dir = EN() ? 'ltr' : 'rtl'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true'); bg.setAttribute('aria-label', T('مكتب الصرافة', 'Exchange office'));
    bg.innerHTML = '<div><div class="top"><img src="' + BASE + 'assets/img/coins/office.svg" width="48" height="48" alt=""><h3>' + T('مكتب الصرافة', 'Exchange office') + '</h3><button type="button" class="x" aria-label="' + T('اقفل', 'Close') + '">✕</button></div><div class="body"></div></div>';
    document.body.appendChild(bg); var close = function () { bg.remove(); removeEventListener('keydown', key, true); }, key = function (e) { e.stopPropagation(); if (e.key === 'Escape') close(); };
    addEventListener('keydown', key, true);                     // typing an amount must not walk the player
    bg.querySelector('.x').onclick = close; bg.onclick = function (e) { if (e.target === bg) close(); }; bg.querySelector('.x').focus(); mount(bg.querySelector('.body')); return bg;
  }
  window.DSFx = { open: open, mount: mount, load: load, coin: coin, coinName: coinName, cityName: cityName, quote: quote, deal: deal, data: function () { return D; }, demo: function () { return demo; }, calc: calc, BASE: BASE };
})();
