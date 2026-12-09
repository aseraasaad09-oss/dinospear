/* DINOSPEAR profile look + chess showcase V01 (9/12)
   • a new look for every profile: glowing ring round the picture, stats in one glass card, pill tabs, soft entrances
   • "♟️ Chess pieces" on the profile: your own pieces (name + logo from the Piece Studio), or the pieces this player published
     (clips-public/<user id>/chess_pack.json) with a button to take them. */
(function () {
  'use strict';
  var D = document, BUCKET = 'clips-public';
  var EN = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return EN() ? e : a; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var IMG_OK = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/, safe = function (s) { return typeof s === 'string' && s.length < 400000 && IMG_OK.test(s) ? s : ''; };
  var g = function (k) { var P = window.DS_PROFILE; return P ? P[k] : undefined; };

  var css = D.createElement('style');
  css.textContent =
    '.head .avw{position:relative;display:inline-block;padding:5px;border-radius:50%;background:conic-gradient(from var(--pa,0deg),#7c3aed,#db2777,#f59e0b,#06b6d4,#7c3aed);animation:dsPa 6s linear infinite}' +
    '@property --pa{syntax:"<angle>";initial-value:0deg;inherits:false}@keyframes dsPa{to{--pa:360deg}}' +
    '.head .av{border:4px solid var(--card)!important}' +
    '.head .nm{font-size:24px!important;font-weight:900;letter-spacing:.2px}' +
    '.stats{background:var(--card);border:1px solid var(--line);border-radius:20px;box-shadow:var(--sh);padding:10px 6px;max-width:360px;margin:14px auto 8px!important;display:grid!important;grid-template-columns:repeat(3,1fr);gap:0!important}' +
    '.stats>div{position:relative}.stats>div+div:before{content:"";position:absolute;inset-inline-start:0;top:15%;bottom:15%;width:1px;background:var(--line)}' +
    '.stats b{font-size:21px!important;background:linear-gradient(135deg,#7c3aed,#db2777);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.acts button{border-radius:14px!important;min-height:42px;transition:transform .12s}.acts button:active{transform:scale(.95)}' +
    '.acts .pri{background:linear-gradient(135deg,#7c3aed,#db2777)!important;color:#fff!important;border:0!important}' +
    '.tabs{position:sticky;top:0;z-index:5;background:var(--bg);padding:6px 0!important}' +
    '.tabs button{border-radius:999px!important;transition:background .2s,color .2s}.tabs button.on{background:linear-gradient(135deg,#7c3aed,#db2777)!important;color:#fff!important}' +
    '.head>*{animation:dsPin .4s both cubic-bezier(.2,.8,.2,1)}.head>*:nth-child(2){animation-delay:.05s}.head>*:nth-child(3){animation-delay:.1s}.head>*:nth-child(6){animation-delay:.15s}.head>*:nth-child(7){animation-delay:.2s}' +
    '@keyframes dsPin{from{opacity:0;transform:translateY(10px)}}' +
    '#dsChessP{margin:12px 0;padding:14px;border-radius:22px;color:#fff;background:linear-gradient(135deg,#1e1b4b,#4c1d95 55%,#9d174d);box-shadow:0 18px 40px -18px rgba(76,29,149,.8);position:relative;overflow:hidden}' +
    '#dsChessP:after{content:"♛";position:absolute;inset-inline-end:-10px;top:-24px;font-size:120px;opacity:.08}' +
    '#dsChessP .h{display:flex;align-items:center;gap:10px}#dsChessP .h img{width:42px;height:42px;border-radius:12px;object-fit:cover;background:rgba(255,255,255,.12)}' +
    '#dsChessP .h b{display:block;font-size:17px}#dsChessP .h small{opacity:.8;font-size:12.5px}' +
    '#dsChessP .ps{display:flex;gap:8px;overflow-x:auto;padding:10px 0 4px;scrollbar-width:none;overscroll-behavior-x:contain}#dsChessP .ps::-webkit-scrollbar{display:none}' +
    '#dsChessP .p{flex:none;width:68px;text-align:center;font-size:11.5px;font-weight:800}#dsChessP .p i{display:grid;place-items:center;width:56px;height:56px;margin:0 auto 4px;border-radius:50%;font-style:normal;font-size:30px;background:radial-gradient(circle at 35% 30%,#4c3a8a,#1a1238)}#dsChessP .p i img{width:100%;height:100%;border-radius:50%;object-fit:cover}' +
    '#dsChessP a{display:inline-flex;margin-top:6px;padding:8px 14px;border-radius:12px;background:#fbbf24;color:#2b1700;font-weight:900;text-decoration:none;font-size:14px}' +
    '@media (prefers-reduced-motion:reduce){.head .avw,.head>*{animation:none!important}}html[data-motion="off"] .head .avw,html[data-motion="off"] .head>*{animation:none!important}';
  D.head.appendChild(css);

  function uidOf() {
    var me = g('me'), prof = g('prof');
    if (g('own') && me && me.id) return me.id;
    if (prof) { if (prof.user_id) return prof.user_id; if (prof.id && /^[0-9a-f-]{36}$/.test(prof.id)) return prof.id; }
    return null;
  }
  function box() {
    var b = D.getElementById('dsChessP'); if (b) return b;
    var head = D.querySelector('.head'); if (!head) return null;
    b = D.createElement('div'); b.id = 'dsChessP'; head.parentNode.insertBefore(b, head.nextSibling); return b;
  }
  function paint(brand, pieces, takeUid) {
    var b = box(); if (!b) return;
    if (!pieces || !pieces.length) {
      if (g('own')) { b.hidden = false; b.innerHTML = '<div class="h"><div><b>♟️ ' + esc(T('قطع الشطرنج بتاعتك', 'Your chess pieces')) + '</b><small>' + esc(T('اعمل لحد 50 قطعة باسمك وشعارك وانشرها', 'Make up to 50 pieces with your name and logo and publish them')) + '</small></div></div><a href="../games/chess/studio.html">🏪 ' + esc(T('افتح ستوديو القطع', 'Open the Piece Studio')) + '</a>'; }
      else b.hidden = true;
      return;
    }
    b.hidden = false;
    var col = /^#[0-9a-f]{6}$/i.test(brand.col || '') ? brand.col : '#fde68a';
    b.innerHTML = '<div class="h">' + (safe(brand.logo) ? '<img src="' + brand.logo + '" alt="">' : '') + '<div><b style="color:' + col + '">♟️ ' + esc(brand.name || T('قطعي', 'My pieces')) + '</b><small>' + esc(brand.tag ? brand.tag + ' · ' : '') + pieces.length + esc(T(' قطعة شطرنج', ' chess pieces')) + '</small></div></div>' +
      '<div class="ps">' + pieces.slice(0, 50).map(function (p) { var im = safe(p.img); return '<div class="p"><i>' + (im ? '<img src="' + im + '" alt="">' : esc(p.emoji || '★')) + '</i>' + esc(String(p.name || '').slice(0, 16)) + '</div>'; }).join('') + '</div>' +
      (takeUid ? '<a href="../games/chess/studio.html?pack=' + esc(takeUid) + '">➕ ' + esc(T('خد القطع دي والعب بيها', 'Take these pieces and play')) + '</a>' : '<a href="../games/chess/studio.html">🏪 ' + esc(T('ستوديو القطع', 'Piece Studio')) + '</a>');
  }
  var last = '';
  function load() {
    var own = g('own'), id = uidOf(), key = (own ? 'me' : 'x') + id;
    if (key === last) return; last = key;
    if (own) {
      var L = [], B = {};
      try { L = (JSON.parse(localStorage.getItem('chx_custom') || '[]') || []).filter(function (c) { return !c.by; }); B = JSON.parse(localStorage.getItem('chx_brand') || 'null') || {}; } catch (e) {}
      paint(B, L, null); return;
    }
    var sb = g('sb'); if (!sb || !id) { paint({}, [], null); return; }
    fetch(sb.storage.from(BUCKET).getPublicUrl(id + '/chess_pack.json').data.publicUrl + '?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (p) { if (p && Array.isArray(p.pieces)) paint(p.brand || {}, p.pieces, id); else paint({}, [], null); });
  }
  function watch() {
    var nm = D.getElementById('nm'); if (!nm) return;
    load(); new MutationObserver(function () { setTimeout(load, 50); }).observe(nm, { childList: true, characterData: true, subtree: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', watch); else watch();
})();
