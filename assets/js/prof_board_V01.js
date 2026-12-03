// DINOSPEAR profile board V01 — a main area in the profile with 5 parts:
// 1 💬 comments · 2 💡 ideas · 3 🏷️ game name · 4 🛡️ admin (🤔 can do / ⭐ will do / ✅ already in the game) · 5 🔥 most popular / 🕒 newest
// Same Supabase data as app/ideas.html: rpc board(p_kind) for kinds city (comments) / idea / name, add_post, toggle_like, admin_set_status, is_admin. anon key only.
(function () {
  'use strict';
  if (window.DS_PBOARD) return; window.DS_PBOARD = 1;
  var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, b) { return en ? a : b; };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var sb = null;
  try { if (window.supabase && window.ASER_KEY) sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }); } catch (e) { sb = null; }
  var user = null, isAdm = false, D = { city: [], idea: [], name: [] }, loaded = false, failed = {};
  var cur = 'city', admSub = 'maybe', topSub = 'pop', more = 20;
  try { cur = localStorage.getItem('ds_pb_tab') || 'city'; } catch (e) {}

  var css = el('style');
  css.textContent = '.pb{background:var(--card,#141b2f);border:1px solid var(--line,#233049);border-radius:18px;box-shadow:var(--sh,none);padding:12px;margin:12px 0;display:grid;gap:10px}' +
    '.pb h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}.pb h3 small{font-weight:600;color:var(--mut,#94a3b8);font-size:12px}' +
    '.pb-m{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.pb-m button{border:1px solid var(--line,#233049);background:var(--chip,#1c2640);color:var(--ink,#fff);border-radius:12px;min-height:52px;padding:6px 4px;font:800 12.5px inherit;font-family:inherit;cursor:pointer;display:grid;place-items:center;gap:1px;line-height:1.2}' +
    '.pb-m button i{font-style:normal;font-size:19px}.pb-m button[aria-pressed=true]{background:var(--acc,#16a34a);border-color:var(--acc,#16a34a);color:#fff}' +
    '.pb-s{display:flex;gap:6px;flex-wrap:wrap}.pb-s button{border:1px solid var(--line,#233049);background:none;color:var(--ink,#fff);border-radius:99px;min-height:36px;padding:0 13px;font:800 13px inherit;font-family:inherit;cursor:pointer}.pb-s button[aria-pressed=true]{border-color:var(--kf,#f59e0b);color:var(--kf,#f59e0b);background:rgba(245,158,11,.1)}' +
    '.pb-w{display:flex;gap:6px}.pb-w input{flex:1;min-width:0;border-radius:12px;border:1px solid var(--line,#233049);background:var(--bg,#0b1020);color:var(--ink,#fff);font:600 15px inherit;font-family:inherit;padding:10px 12px}.pb-w button{border:0;border-radius:12px;background:var(--acc,#16a34a);color:#fff;font:800 14px inherit;font-family:inherit;padding:0 16px;cursor:pointer}.pb-w button:disabled{opacity:.5}' +
    '.pb-l{display:grid;gap:8px}.pb-c{border:1px solid var(--line,#233049);border-radius:14px;padding:10px 12px;display:grid;gap:5px;background:var(--bg,#0b1020)}.pb-c.yes{border-color:var(--kf,#f59e0b)}.pb-c.exists{border-color:var(--acc,#16a34a)}' +
    '.pb-c .h{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:13px;color:var(--mut,#94a3b8)}.pb-c .h b{color:var(--ink,#fff)}.pb-c p{margin:0;overflow-wrap:anywhere;font-size:15px}.pb-c.name p{font-size:20px;font-weight:900;letter-spacing:.5px}' +
    '.pb-k{margin-inline-start:auto;font-size:11.5px;font-weight:800;border-radius:99px;padding:1px 9px;background:var(--chip,#1c2640)}' +
    '.pb-a{display:flex;gap:5px;flex-wrap:wrap}.pb-a button{border:1px solid var(--line,#233049);background:none;color:var(--ink,#fff);border-radius:99px;min-height:32px;padding:0 11px;font:800 13px inherit;font-family:inherit;cursor:pointer}.pb-a button.on{border-color:#ef4444}.pb-a button.am.on{border-color:var(--kf,#f59e0b);color:var(--kf,#f59e0b)}' +
    '.pb-e{color:var(--mut,#94a3b8);text-align:center;padding:14px;font-size:14px}.pb-st{font-size:13px;font-weight:800}.pb-st:empty{display:none}' +
    '@media (max-width:520px){.pb-m{grid-template-columns:repeat(5,1fr);gap:4px}.pb-m button{font-size:10.5px;min-height:50px;padding:4px 2px}.pb-m button i{font-size:17px}}';
  document.head.appendChild(css);

  var MAIN = [['city', '💬', 'Comments', 'التعليقات'], ['idea', '💡', 'Ideas', 'الأفكار'], ['name', '🏷️', 'Game name', 'اسم اللعبة'], ['admin', '🛡️', 'Admin', 'الأدمن'], ['top', '🔥', 'Popular · New', 'الأشهر · الأحدث']];
  var MARK = { maybe: ['🤔', T('Admin can do it', 'الأدمن ممكن يعملها')], yes: ['⭐', T('Admin will do it', 'الأدمن هيعملها')], exists: ['✅', T('Already in the game', 'موجودة في اللعبة')] };
  var box = el('section', 'pb'); box.id = 'pboard';
  var h3 = el('h3', null, '🗂️ ' + T('Game board', 'ساحة اللعبة')); h3.appendChild(el('small', null, T('comments, ideas, names and what the admin picked', 'تعليقات وأفكار وأسامي واللي الأدمن اختاره')));
  var menu = el('div', 'pb-m'), sub = el('div', 'pb-s'), write = el('div'), stat = el('div', 'pb-st'), list = el('div', 'pb-l');
  MAIN.forEach(function (m) {
    var b = el('button'); b.type = 'button'; b.dataset.k = m[0];
    b.appendChild(el('i', null, m[1])); b.appendChild(el('span', null, T(m[2], m[3])));
    b.onclick = function () { cur = m[0]; more = 20; try { localStorage.setItem('ds_pb_tab', cur); } catch (e) {} draw(); };
    menu.appendChild(b);
  });
  [h3, menu, sub, write, stat, list].forEach(function (x) { box.appendChild(x); });

  function place() {
    var tabs = document.querySelector('.wrap > .tabs');
    if (tabs && tabs.parentNode) tabs.parentNode.insertBefore(box, tabs); else document.body.appendChild(box);
  }

  function all() { return D.city.concat(D.idea, D.name); }
  function card(p) {
    var c = el('article', 'pb-c ' + p.kind + (MARK[p.status] ? ' ' + p.status : '')), h = el('div', 'h');
    h.appendChild(el('span', null, p.kind === 'city' ? '💬' : p.kind === 'name' ? '🏷️' : '💡'));
    h.appendChild(el('b', null, p.author || '?'));
    try { h.appendChild(el('span', null, new Date(p.created_at).toLocaleDateString(en ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'short' }))); } catch (e) {}
    if (MARK[p.status]) h.appendChild(el('span', 'pb-k', MARK[p.status][0] + ' ' + MARK[p.status][1]));
    var tx = el('p', null, p.body); tx.dir = 'auto';
    var a = el('div', 'pb-a'), lk = el('button', p.liked ? 'on' : '', (p.liked ? '❤️ ' : '🤍 ') + (p.likes || 0)); lk.type = 'button';
    lk.onclick = function () {
      if (!user) { say(T('Sign in from the city first.', 'سجّل دخول من المدينة الأول.'), 1); return; }
      lk.disabled = true; sb.rpc('toggle_like', { p_post: p.id }).then(function (r) { if (r.error) say(T('Could not like.', 'اللايك ما اتسجلش.'), 1); load(); });
    };
    a.appendChild(lk);
    if (isAdm) [['maybe', '🤔'], ['yes', '⭐'], ['exists', '✅'], ['new', '✕']].forEach(function (m) {
      var b = el('button', 'am' + (p.status === m[0] ? ' on' : ''), m[1]); b.type = 'button'; b.title = MARK[m[0]] ? MARK[m[0]][1] : T('Remove mark', 'شيل العلامة');
      b.onclick = function () { sb.rpc('admin_set_status', { p_post: p.id, p_status: m[0] }).then(load); };
      a.appendChild(b);
    });
    c.appendChild(h); c.appendChild(tx); c.appendChild(a);
    return c;
  }
  function say(t, bad) { stat.textContent = t || ''; stat.style.color = bad ? '#ef4444' : 'var(--acc,#16a34a)'; }
  function errText(e) {
    var m = (e && (e.message || e.code)) || '';
    return /LIMIT/.test(m) ? T("You reached today's limit. Come back tomorrow.", 'خلّصت عدد النهارده. تعالى بكرة.') : /EXISTS/.test(m) ? T('This name is already there.', 'الاسم ده موجود خلاص.') :
      /BAD_NAME/.test(m) ? T('Names: 2 to 24 letters or numbers.', 'الاسم: من 2 لـ 24 حرف أو رقم.') : /BAD_IDEA/.test(m) ? T('5 to 280 letters, no < or >.', 'من 5 لـ 280 حرف ومن غير < أو >.') :
      /BAD_LANG/.test(m) ? T('Arabic or English only.', 'عربي أو إنجليزي بس.') : /LOGIN/.test(m) ? T('Sign in from the city first.', 'سجّل دخول من المدينة الأول.') : T('Something went wrong. Try again.', 'حصلت مشكلة. جرّب تاني.');
  }
  function composer(kind) {
    write.innerHTML = '';
    if (!sb) return;
    if (!user) { write.appendChild(el('div', 'pb-e', T('Sign in from the city to write and like.', 'سجّل دخول من المدينة علشان تكتب وتعمل لايك.'))); return; }
    var w = el('form', 'pb-w'), inp = el('input'), b = el('button', null, T('Post', 'انشر') + ' ➤');
    inp.maxLength = kind === 'name' ? 24 : 280; inp.dir = 'auto';
    inp.placeholder = kind === 'city' ? T('Write a comment about the game…', 'اكتب تعليق عن اللعبة…') : kind === 'name' ? T('A name for the game, e.g. DINO SPEAR', 'اسم للعبة، مثلاً DINO SPEAR') : T('An idea, e.g. a fruit that lets you fly…', 'فكرة، مثلاً فاكهة تخليك تطير…');
    b.type = 'submit';
    w.onsubmit = function (e) {
      e.preventDefault(); var v = inp.value.replace(/\s+/g, ' ').trim(); if (!v) return;
      b.disabled = true;
      sb.rpc('add_post', { p_kind: kind, p_body: v }).then(function (r) { b.disabled = false; if (r.error) { say(errText(r.error), 1); return; } inp.value = ''; say(T('Posted! 🎉', 'اتنشرت! 🎉')); load(); });
    };
    w.appendChild(inp); w.appendChild(b); write.appendChild(w);
  }
  function subBar(opts, curV, set) {
    sub.innerHTML = ''; sub.hidden = !opts;
    (opts || []).forEach(function (o) {
      var b = el('button', null, o[1]); b.type = 'button'; b.setAttribute('aria-pressed', curV === o[0]);
      b.onclick = function () { set(o[0]); more = 20; draw(); }; sub.appendChild(b);
    });
  }
  function draw() {
    [].forEach.call(menu.children, function (b) { b.setAttribute('aria-pressed', b.dataset.k === cur); });
    var L = [], kind = null;
    if (cur === 'city' || cur === 'idea' || cur === 'name') {
      kind = cur; subBar(null);
      L = D[cur].slice().sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    } else if (cur === 'admin') {
      subBar([['maybe', '🤔 ' + T('Admin can do', 'الأدمن ممكن يعمله')], ['yes', '⭐ ' + T('Admin will do', 'الأدمن هيعمله')], ['exists', '✅ ' + T('Already in the game', 'موجود في اللعبة')]], admSub, function (v) { admSub = v; });
      L = all().filter(function (p) { return p.status === admSub; }).sort(function (a, b) { return (b.likes || 0) - (a.likes || 0); });
    } else {
      subBar([['pop', '🔥 ' + T('Most popular', 'الأشهر (أكتر لايكات)')], ['new', '🕒 ' + T('Newest', 'الأحدث')]], topSub, function (v) { topSub = v; });
      L = all().slice().sort(topSub === 'pop' ? function (a, b) { return (b.likes || 0) - (a.likes || 0) || new Date(b.created_at) - new Date(a.created_at); } : function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    }
    composer(kind);
    list.innerHTML = '';
    if (!sb) { list.appendChild(el('div', 'pb-e', T('No internet — the board needs it.', 'مفيش نت — الساحة محتاجة نت.'))); return; }
    if (!loaded) { list.appendChild(el('div', 'pb-e', '…')); return; }
    if (kind && failed[kind]) { list.appendChild(el('div', 'pb-e', T('This part is not open yet.', 'الجزء ده لسه مش متاح.'))); return; }
    if (!L.length) { list.appendChild(el('div', 'pb-e', T('Nothing here yet.', 'لسه مفيش حاجة هنا.'))); return; }
    L.slice(0, more).forEach(function (p) { list.appendChild(card(p)); });
    if (L.length > more) { var m = el('button', null, T('Show more', 'اعرض أكتر') + ' (' + (L.length - more) + ')'); m.type = 'button'; m.className = 'pb-e'; m.style.cssText = 'border:1px dashed var(--line,#233049);border-radius:12px;background:none;cursor:pointer;color:inherit;font:inherit'; m.onclick = function () { more += 20; draw(); }; list.appendChild(m); }
  }
  function load() {
    if (!sb) { draw(); return; }
    Promise.all(['city', 'idea', 'name'].map(function (k) {
      return sb.rpc('board', { p_kind: k }).then(function (r) { failed[k] = !!r.error; return (r.data || []).map(function (p) { p.kind = k; return p; }); }, function () { failed[k] = true; return []; });
    })).then(function (r) { D.city = r[0]; D.idea = r[1]; D.name = r[2]; loaded = true; draw(); });
  }
  function who(u) {
    user = u || null; isAdm = false;
    if (user) sb.rpc('is_admin').then(function (r) { isAdm = !!r.data; draw(); }, function () {});
    load();
  }
  function start() {
    place(); draw();
    if (!sb) return;
    sb.auth.getSession().then(function (r) { who(r.data && r.data.session ? r.data.session.user : null); }, function () { load(); });
    sb.auth.onAuthStateChange(function (e, s) { if (e === 'SIGNED_IN' || e === 'SIGNED_OUT') who(s ? s.user : null); });
    setInterval(function () { if (!document.hidden) load(); }, 60000);
  }
  window.DS_PBOARD_QA = { data: D, draw: draw, set: function (k) { cur = k; draw(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
