/* DINOSPEAR profile cover V01 (9/12) — a wide picture at the top of every profile.
   Set it from your phone (photo, GIF or a short video) or from the pictures and videos you made in the app.
   It can move: GIFs and videos play by themselves, and a still picture can get "make it move" (slow zoom + sparkles).
   Stored in the public clips bucket: <user id>/cover.json says which file to show, so others see it too.
   The admin's profile gets the DINOSPEAR wide picture the first time the admin opens it. */
(function () {
  'use strict';
  var BUCKET = 'clips-public', MAX_IMG = 6e6, MAX_VID = 12e6;
  var L = function () { try { return localStorage.getItem('aser_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } };
  var T = function (a, e) { return L() === 'en' ? e : a; };
  var g = function (k) { var P = window.DS_PROFILE; return P ? P[k] : undefined; };
  var css = document.createElement('style');
  css.textContent = '.dsCov{position:relative;width:100%;aspect-ratio:8/3;border-radius:20px;overflow:hidden;margin:0 0 -46px;background:linear-gradient(135deg,#1e3a8a,#7c3aed,#db2777)}' +
    '.dsCov img,.dsCov video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.dsCov.mv img{animation:dsCovKb 18s ease-in-out infinite alternate}@keyframes dsCovKb{0%{transform:scale(1) translate(0,0)}100%{transform:scale(1.14) translate(-3%,-2%)}}' +
    '.dsCov.mv:after{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(2px 2px at 70% 60%,#fde68a,transparent),radial-gradient(1.5px 1.5px at 40% 80%,#a5f3fc,transparent),radial-gradient(2px 2px at 85% 20%,#fff,transparent);background-size:300px 200px;animation:dsCovSp 7s linear infinite;opacity:.8}' +
    '@keyframes dsCovSp{to{background-position:0 -200px,0 -200px,0 -200px,0 -200px}}' +
    '@media (prefers-reduced-motion:reduce){.dsCov.mv img,.dsCov.mv:after{animation:none}}' +
    '.dsCovE{position:absolute;top:10px;inset-inline-end:10px;border:0;border-radius:12px;padding:8px 12px;background:rgba(0,0,0,.55);color:#fff;font:800 13px system-ui;cursor:pointer;z-index:2}' +
    '.dsCovM{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}' +
    '.dsCovM>div{background:#0f172a;color:#fff;width:min(480px,100%);border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));display:grid;gap:10px}' +
    '.dsCovM button{border:0;border-radius:14px;padding:14px;font:800 15px system-ui;background:#1e293b;color:#fff;text-align:start;cursor:pointer}.dsCovM button.x{background:#7f1d1d}' +
    '.dsCovM label{display:flex;gap:8px;align-items:center;font-weight:700;padding:4px 2px}';
  document.head.appendChild(css);

  var box, cur = null;   // cur = { f: file path, k: 'img'|'vid', mv: 0|1 }
  function mount() {
    if (box) return box;
    var head = document.querySelector('.head'); if (!head) return null;
    box = document.createElement('div'); box.className = 'dsCov'; head.parentNode.insertBefore(box, head);
    return box;
  }
  function uidOf() {
    var me = g('me'), prof = g('prof');
    if (g('own') && me && me.id) return me.id;
    if (prof) { if (prof.user_id) return prof.user_id; if (prof.id && /^[0-9a-f-]{36}$/.test(prof.id)) return prof.id; var a = prof.avatar_path || ''; var m = a.match(/^clips-public\/([0-9a-f-]{36})\//); if (m) return m[1]; }
    return null;
  }
  function pub(key) { return g('sb').storage.from(BUCKET).getPublicUrl(key).data.publicUrl; }
  function paint(c, localUrl) {
    var b = mount(); if (!b) return; b.innerHTML = ''; b.classList.toggle('mv', !!(c && c.mv && c.k === 'img'));
    var src = localUrl || (c && c.f ? pub(c.f) : '');
    if (src) {
      if (c.k === 'vid') { var v = document.createElement('video'); v.src = src; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute('playsinline', ''); b.appendChild(v); v.play().catch(function () {}); }
      else { var i = document.createElement('img'); i.src = src; i.alt = ''; i.decoding = 'async'; b.appendChild(i); }
    }
    if (g('own')) { var e = document.createElement('button'); e.className = 'dsCovE'; e.type = 'button'; e.textContent = '🖼️ ' + T('الغلاف', 'Cover'); e.onclick = menu; b.appendChild(e); }
  }
  function load() {
    var sb = g('sb'), id = uidOf();
    if (g('own') && !g('cloud')) { var lc = null; try { lc = JSON.parse(localStorage.getItem('ds_cover') || 'null'); } catch (e) {} paint(lc, lc && lc.d); return; }
    if (!sb || !id) { paint(null); return; }
    fetch(pub(id + '/cover.json') + '?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (c) {
      cur = c && typeof c.f === 'string' && c.f.indexOf(id + '/') === 0 ? { f: c.f, k: c.k === 'vid' ? 'vid' : 'img', mv: c.mv ? 1 : 0 } : null;
      paint(cur);
      if (!cur && g('own')) adminDefault();
    });
  }
  // the admin's own profile: the DINOSPEAR wide picture, once
  function adminDefault() {
    var sb = g('sb'); if (!sb || localStorage.getItem('ds_cover_admin_set') === '1') return;
    sb.rpc('is_admin').then(function (r) {
      if (!r.data) return;
      return fetch('../assets/img/ssy_cover.jpg').then(function (x) { return x.blob(); }).then(function (bl) { return save(bl, 'img', 1); }).then(function () { localStorage.setItem('ds_cover_admin_set', '1'); });
    }).catch(function () {});
  }
  // still pictures are cut to 1600×600; GIF / WebP / video stay as they are so they keep moving
  function shrink(blob) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var W = 1600, H = 600, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
        var s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
        x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? ok(b) : no(new Error('img')); }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u;
    });
  }
  function save(blob, kind, mv) {
    var sb = g('sb'), me = g('me'), toast = g('toast') || function () {};
    var animated = /gif|webp/.test(blob.type) || kind === 'vid';
    if (kind === 'vid' && blob.size > MAX_VID) { toast(T('الفيديو كبير — خليه أقل من 12 ميجا', 'The video is too big — keep it under 12 MB')); return Promise.resolve(); }
    if (kind === 'img' && animated && blob.size > MAX_IMG) { toast(T('الصورة كبيرة — خليها أقل من 6 ميجا', 'The picture is too big — keep it under 6 MB')); return Promise.resolve(); }
    var ready = kind === 'img' && !animated ? shrink(blob) : Promise.resolve(blob);
    return ready.then(function (b) {
      if (!g('cloud') || !sb || !me) {   // not signed in / offline: keep a still picture on this phone
        return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { var c = { k: kind, mv: mv ? 1 : 0, d: r.result }; try { localStorage.setItem('ds_cover', JSON.stringify(c)); } catch (e) { toast(T('مفيش مساحة على الجهاز', 'No space on this device')); } paint(c, c.d); ok(); }; r.readAsDataURL(b); });
      }
      var ext = kind === 'vid' ? (/webm/.test(b.type) ? 'webm' : 'mp4') : /gif/.test(b.type) ? 'gif' : /webp/.test(b.type) ? 'webp' : 'jpg';
      var key = me.id + '/cover-' + Date.now().toString(36) + '.' + ext, old = cur && cur.f;
      return sb.storage.from(BUCKET).upload(key, b, { contentType: b.type || 'image/jpeg', upsert: true, cacheControl: '86400' }).then(function (r) {
        if (r.error) throw r.error;
        var c = { f: key, k: kind, mv: mv ? 1 : 0 };
        var js = new Blob([JSON.stringify(c)], { type: 'application/json' });
        return sb.storage.from(BUCKET).upload(me.id + '/cover.json', js, { contentType: 'application/json', upsert: true, cacheControl: '60' }).then(function (r2) {
          if (r2.error) throw r2.error;
          if (old && old !== key) sb.storage.from(BUCKET).remove([old]).catch(function () {});
          cur = c; paint(c); toast(T('الغلاف اتغيّر ✓', 'Cover changed ✓'));
        });
      }).catch(function () { toast(T('ما اتحفظش — جرّب تاني', 'Not saved — try again')); });
    });
  }
  function remove() {
    var sb = g('sb'), me = g('me');
    try { localStorage.removeItem('ds_cover'); localStorage.setItem('ds_cover_admin_set', '1'); } catch (e) {}
    if (g('cloud') && sb && me) { var old = cur && cur.f; sb.storage.from(BUCKET).remove([me.id + '/cover.json'].concat(old ? [old] : [])).catch(function () {}); }
    cur = null; paint(null);
  }
  function menu() {
    var m = document.createElement('div'); m.className = 'dsCovM'; m.dir = L() === 'en' ? 'ltr' : 'rtl';
    var mv = !!(cur && cur.mv);
    m.innerHTML = '<div><b style="font-size:17px"></b><button data-a="phone"></button><button data-a="app"></button><label><input type="checkbox" id="dsCovMv"><span></span></label><button data-a="ssy"></button><button data-a="del" class="x"></button><button data-a="close"></button></div>';
    var q = function (s) { return m.querySelector(s); };
    q('b').textContent = T('🖼️ الغلاف العريض', '🖼️ Wide cover');
    q('[data-a=phone]').textContent = '📱 ' + T('من التليفون (صورة، GIF أو فيديو قصير)', 'From your phone (photo, GIF or short video)');
    q('[data-a=app]').textContent = '🎬 ' + T('من الصور والفيديوهات اللي عملتها في البرنامج', 'From the pictures and videos you made in the app');
    q('label span').textContent = '✨ ' + T('خلّي الصورة تتحرك', 'Make the picture move');
    q('#dsCovMv').checked = mv;
    q('[data-a=ssy]').textContent = '🦖 ' + T('غلاف DINOSPEAR', 'DINOSPEAR cover');
    q('[data-a=del]').textContent = '🗑️ ' + T('شيل الغلاف', 'Remove the cover');
    q('[data-a=close]').textContent = T('إلغاء', 'Cancel');
    var close = function () { m.remove(); };
    m.onclick = function (e) {
      if (e.target === m) return close();
      var a = e.target.closest('button'); a = a && a.getAttribute('data-a'); if (!a) return;
      var move = q('#dsCovMv').checked ? 1 : 0;
      if (a === 'close') return close();
      if (a === 'del') { close(); return remove(); }
      if (a === 'ssy') { close(); return fetch('../assets/img/ssy_cover.jpg').then(function (x) { return x.blob(); }).then(function (b) { return save(b, 'img', move); }); }
      if (a === 'phone') {
        var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*,video/*';
        f.onchange = function () { var file = f.files && f.files[0]; close(); if (!file) return; var vid = /^video\//.test(file.type); (vid || !window.DSImg ? Promise.resolve(file) : DSImg.fix(file)).then(function (x) { if (x) save(x, vid ? 'vid' : 'img', move); }); };
        f.click(); return;
      }
      if (a === 'app' && g('pickFrom')) {
        close();
        g('pickFrom')(T('اختار الغلاف', 'Pick the cover'), function () { return true; }, function (it) {
          if (it.type === 'video' && it.blob) return save(it.blob, 'vid', 0);
          var b = it.type === 'image' && it.blob ? it.blob : it.cover && g('dataBlob') ? g('dataBlob')(it.cover) : null;
          if (b) save(b, 'img', move);
        });
      }
    };
    q('#dsCovMv').onchange = function () {   // turning motion on/off on the cover you already have
      if (!cur && !localStorage.getItem('ds_cover')) return;
      var v = this.checked ? 1 : 0;
      if (cur && g('cloud')) { cur.mv = v; var me = g('me'); g('sb').storage.from(BUCKET).upload(me.id + '/cover.json', new Blob([JSON.stringify(cur)], { type: 'application/json' }), { contentType: 'application/json', upsert: true, cacheControl: '60' }).catch(function () {}); paint(cur); }
      else { try { var c = JSON.parse(localStorage.getItem('ds_cover')); c.mv = v; localStorage.setItem('ds_cover', JSON.stringify(c)); paint(c, c.d); } catch (e) {} }
    };
    document.body.appendChild(m);
  }
  // profile.html calls DSCover.head() every time it paints the header (again when it switches person)
  var last = '';
  window.DSCover = { head: function () { var k = (g('own') ? 'me' : '') + '|' + (uidOf() || '') + '|' + g('cloud'); if (k !== last) { last = k; load(); } } };
  mount();
})();
