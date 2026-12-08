/* DINOSPEAR City chats V01 (9/12) — the 💬 tab in City Hall.
   👥 citizens (secret: the king and the ministers cannot read it) · 🏛️ the court (king + ministers only)
   👑 talk to the king · 🎩 talk to a minister · the king names up to 5 ministers.
   All the rules are on the server (sql/city_chat_v01.sql). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = (function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } })();
  var T = function (a, e) { return EN ? e : a; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var sb = window.supabase && window.ASER_KEY ? window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;
  function rpc(fn, a) { if (!sb) return Promise.reject(new Error('offline')); return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  var ERR = { LOGIN: ['سجّل دخول الأول', 'Sign in first'], NO_CITY: ['ادخل مدينة الأول', 'Join a city first'], SLOW: ['استنى ثانية', 'Wait a second'],
    OFFICIALS_NO: ['شات المواطنين سري — المسؤولين مايقدروش يدخلوه', 'The citizens chat is secret — officials cannot open it'], NOT_OFFICIAL: ['ده للملك والوزرا بس', 'Only the king and the ministers'],
    DM_OFFICIALS_ONLY: ['تقدر تكلم الملك أو الوزرا بس', 'You can only write to the king or the ministers'], NOT_IN_CITY: ['الشخص ده مش في مدينتك', 'That person is not in your city'],
    MAX_5: ['5 وزرا بالكتير', '5 ministers at most'], NOT_OWNER: ['ده للملك بس', 'Only the king'], NO_USER: ['مفيش حد بالاسم ده', 'No one with that name'] };
  function errText(e) { var m = String(e && (e.message || e.code) || e || ''); for (var k in ERR) if (m.indexOf(k) >= 0) return T(ERR[k][0], ERR[k][1]); if (/42883|does not exist|PGRST202/.test(m)) return T('الشات لسه بيتجهّز على السيرفر', 'The chat is still being set up on the server'); return T('حصلت مشكلة — جرّب تاني', 'Something went wrong — try again'); }
  var C = { room: null, with: null, last: 0, offs: [], amOff: false, timer: null, dms: [] };
  var ROOMS = { people: ['👥 المواطنين (سري)', '👥 Citizens (secret)'], court: ['🏛️ شات المسؤولين', '🏛️ Officials'], dm: ['✉️ رسايل', '✉️ Messages'] };

  function pane() { return $('p-chat'); }
  function paint() {
    var p = pane(); if (!p) return;
    var king = C.offs.find(function (o) { return o.is_king; }), mins = C.offs.filter(function (o) { return !o.is_king; });
    var h = '<div class="card"><h3>💬 ' + T('شات المدينة', 'City chat') + '</h3><div class="row" style="flex-wrap:wrap;gap:6px">';
    if (!C.amOff) h += btn('people', null, ROOMS.people);
    if (C.amOff) h += btn('court', null, ROOMS.court);
    if (king && !king.is_me) h += btn('dm', king.username, ['👑 ' + T('كلّم الملك', 'Talk to the king'), '👑 Talk to the king']);
    mins.forEach(function (m) { if (!m.is_me) h += btn('dm', m.username, ['🎩 ' + esc(m.title === 'minister' ? T('الوزير', 'Minister') : m.title) + ' ' + esc(m.username), '🎩 ' + esc(m.title) + ' ' + esc(m.username)]); });
    if (C.amOff) C.dms.forEach(function (d) { if (!C.offs.some(function (o) { return o.username === d.username; })) h += btn('dm', d.username, ['✉️ ' + esc(d.username), '✉️ ' + esc(d.username)]); });
    h += '</div><div class="mute" style="margin-top:6px">' + (C.amOff ? T('انت مسؤول: شات المواطنين سري عنك. المواطنين اللي بيكلموك بيظهروا هنا.', 'You are an official: the citizens chat is hidden from you. Citizens who write to you show up here.') : T('شات المواطنين سري: الملك والوزرا مش شايفينه.', 'The citizens chat is secret: the king and the ministers cannot see it.')) + '</div></div>';
    if (king && king.is_me) h += '<div class="card"><h3>🎩 ' + T('الوزرا', 'Ministers') + ' (' + mins.length + '/5)</h3>' + mins.map(function (m) { return '<div class="row"><span>🎩 ' + esc(m.username) + ' · ' + esc(m.title) + '</span><button class="b" data-fire="' + esc(m.username) + '">' + T('شيله', 'Remove') + '</button></div>'; }).join('') +
      '<div class="row" style="margin-top:8px"><input id="apN" placeholder="' + T('اسم المواطن', 'Citizen name') + '"><input id="apT" maxlength="20" placeholder="' + T('اللقب (وزير المالية…)', 'Title (finance minister…)') + '"><button class="b g" id="apGo">' + T('عيّنه', 'Appoint') + '</button></div></div>';
    if (C.room) h += '<div class="card"><h3>' + esc(C.room === 'dm' ? '✉️ ' + C.with : T(ROOMS[C.room][0], ROOMS[C.room][1])) + '</h3><div id="chL" style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:4px"></div>' +
      '<div class="row" style="margin-top:8px"><input id="chI" maxlength="400" placeholder="' + T('اكتب رسالة…', 'Write a message…') + '" style="flex:1"><button class="b g" id="chS">' + T('ابعت', 'Send') + '</button></div></div>';
    p.innerHTML = h;
    p.querySelectorAll('[data-room]').forEach(function (b) { b.onclick = function () { open(b.getAttribute('data-room'), b.getAttribute('data-with') || null); }; });
    p.querySelectorAll('[data-fire]').forEach(function (b) { b.onclick = function () { rpc('city_appoint', { p_name: b.getAttribute('data-fire'), p_title: 'minister', p_on: false }).then(load).catch(function (e) { alert(errText(e)); }); }; });
    var ap = $('apGo'); if (ap) ap.onclick = function () { rpc('city_appoint', { p_name: $('apN').value, p_title: $('apT').value || 'minister', p_on: true }).then(load).catch(function (e) { alert(errText(e)); }); };
    var s = $('chS'); if (s) { s.onclick = send; $('chI').onkeydown = function (e) { if (e.key === 'Enter') send(); }; }
    if (C.room) { C.last = 0; pull(); }
  }
  function btn(room, w, lab) { var on = C.room === room && C.with === w; return '<button class="b' + (on ? ' g' : '') + '" data-room="' + room + '"' + (w ? ' data-with="' + esc(w) + '"' : '') + '>' + (EN ? lab[1] : lab[0]) + '</button>'; }
  function open(room, w) { C.room = room; C.with = w; paint(); }
  function line(m) {
    var badge = m.title === 'king' ? '👑 ' : m.title ? '🎩 ' : '';
    return '<div style="align-self:' + (m.mine ? 'flex-end' : 'flex-start') + ';max-width:80%;background:' + (m.mine ? '#166534' : '#1e293b') + ';color:#fff;border-radius:14px;padding:6px 10px"><small style="opacity:.7">' + badge + esc(m.who) + '</small><div>' + esc(m.body) + '</div></div>';
  }
  function pull() {
    if (!C.room || !$('chL')) return;
    var room = C.room, w = C.with;
    rpc('chat_get', { p_room: room, p_with: w, p_after: C.last }).then(function (L) {
      if (room !== C.room || w !== C.with) return;
      var el = $('chL'); if (!el) return;
      if (!C.last && !(L || []).length) el.innerHTML = '<div class="mute">' + T('لسه مفيش رسايل — ابدأ إنت.', 'No messages yet — start.') + '</div>';
      else if (!C.last) el.innerHTML = '';
      (L || []).forEach(function (m) { el.insertAdjacentHTML('beforeend', line(m)); C.last = Math.max(C.last, m.id); });
      if ((L || []).length) el.scrollTop = el.scrollHeight;
    }).catch(function (e) { var el = $('chL'); if (el) el.innerHTML = '<div class="mute">' + esc(errText(e)) + '</div>'; });
  }
  function send() {
    var i = $('chI'), v = (i.value || '').trim(); if (!v) return;
    i.value = '';
    rpc('chat_send', { p_room: C.room, p_to: C.with, p_body: v }).then(pull).catch(function (e) { i.value = v; alert(errText(e)); });
  }
  function load() {
    return rpc('city_officials').then(function (o) {
      C.offs = o || []; C.amOff = C.offs.some(function (x) { return x.i_am_official; }) || C.offs.some(function (x) { return x.is_me; });
      if (C.amOff && C.room === 'people') C.room = null;
      if (!C.amOff && C.room === 'court') C.room = null;
      if (!C.room) C.room = C.amOff ? 'court' : 'people';
      return C.amOff ? rpc('chat_dms').then(function (d) { C.dms = d || []; }).catch(function () {}) : null;
    }).then(paint).catch(function (e) { var p = pane(); if (p) p.innerHTML = '<div class="card"><h3>💬 ' + T('شات المدينة', 'City chat') + '</h3><div class="mute">' + esc(errText(e)) + '</div></div>'; });
  }
  window.CityChat = { show: function () { load(); if (!C.timer) C.timer = setInterval(function () { var p = pane(); if (p && !p.hidden && !document.hidden) pull(); }, 4000); } };
})();
