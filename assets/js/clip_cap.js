// DINOSPEAR CLIPS V02 — 🎬 button in every game: 📸 photo, ⏺ record (max 60s, with game sound), 🙂 profile picture, 👤 my account
// Saves into "drafts" on this device (clips_db.js). Videos for posts come ONLY from here (no outside uploads).
(function () {
  if (window.DS_CAP || window.top !== window) return; window.DS_CAP = 1;
  // game sound: every node that plays to the speakers also plays into a hidden tap we can record
  var taps = [];
  try {
    var AN = window.AudioNode && AudioNode.prototype, oc = AN && AN.connect;
    if (oc && !AN._dsTap) {
      AN._dsTap = 1;
      AN.connect = function (dst) {
        var r = oc.apply(this, arguments);
        try {
          if (window.AudioDestinationNode && dst instanceof AudioDestinationNode && this.context && this.context.createMediaStreamDestination) {
            var cx = this.context; if (!cx._dsTap) { cx._dsTap = cx.createMediaStreamDestination(); taps.push(cx); }
            oc.call(this, cx._dsTap);
          }
        } catch (e) {}
        return r;
      };
    }
  } catch (e) {}
  function soundTracks() {
    var out = [];
    taps.forEach(function (cx) { if (cx.state !== 'closed') cx._dsTap.stream.getAudioTracks().forEach(function (t) { out.push(t); }); });
    document.querySelectorAll('audio,video').forEach(function (m) { try { if (!m.paused && m.captureStream) m.captureStream().getAudioTracks().forEach(function (t) { out.push(t); }); } catch (e) {} });
    return out.slice(0, 1); // MediaRecorder takes one audio track
  }
  var me = document.currentScript, base = me && me.src ? me.src.split('clip_cap.js')[0] : '../assets/js/';
  var en = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  var T = function (a, e) { return en() ? e : a; };
  var MAX = 60;
  function need(cb) {
    if (window.DSClips) return cb();
    var s = document.createElement('script'); s.src = base + 'clips_db.js?v=V01'; s.onload = cb; document.head.appendChild(s);
  }
  function bigCanvas() {
    var best = null, a = 0;
    document.querySelectorAll('canvas').forEach(function (c) {
      var r = c.getBoundingClientRect(), s = r.width * r.height;
      if (s > a && c.width > 50 && getComputedStyle(c).display !== 'none') { a = s; best = c; }
    });
    return best;
  }
  var css = document.createElement('style');
  css.textContent =
    '#dscap{position:fixed;z-index:99991;right:8px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;align-items:flex-end;font:800 13px system-ui,sans-serif}' +
    '#dscap button{width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,.45);background:rgba(15,23,42,.62);color:#fff;font-size:19px;cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation}' +
    '#dscap .more{display:none;flex-direction:column;gap:6px}#dscap.open .more{display:flex}' +
    '#dscap.rec>button.main{background:#ef4444;border-color:#fff;animation:dscp 1s infinite}' +
    '@keyframes dscp{50%{box-shadow:0 0 0 7px rgba(239,68,68,.25)}}' +
    '#dscapT{position:fixed;z-index:99992;left:50%;top:calc(env(safe-area-inset-top) + 56px);transform:translateX(-50%);background:rgba(15,23,42,.9);color:#fff;padding:8px 14px;border-radius:12px;font:800 13px system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s;max-width:86vw;text-align:center}' +
    '#dscapT.on{opacity:1}#dscapT a{pointer-events:auto;color:#fde047}' +
    '#dscapF{position:fixed;inset:0;z-index:99989;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}';
  document.head.appendChild(css);
  var box = document.createElement('div'); box.id = 'dscap';
  box.innerHTML = '<button class="main" title="Clips">🎬</button><div class="more"><button data-a="shot">📸</button><button data-a="rec">⏺</button><button data-a="av" title="Profile picture">🙂</button><button data-a="me">👤</button></div>';
  var toast = document.createElement('div'); toast.id = 'dscapT';
  var flash = document.createElement('div'); flash.id = 'dscapF';
  function add() { if (!document.body) return setTimeout(add, 200); document.body.append(box, toast, flash); }
  add();
  var tt = 0;
  function say(html, ms) { toast.innerHTML = html; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, ms || 2600); }
  var game = (document.title || location.pathname.split('/').pop() || 'game').slice(0, 40);
  var acct = base.replace(/assets\/js\/$/, '') + 'app/profile.html';
  function saved() { say(T('اتحفظ في المسودات ✓ — <a href="' + acct + '">افتح حسابك</a>', 'Saved to drafts ✓ — <a href="' + acct + '">open your account</a>'), 3200); }

  // one frame of the game screen (works for WebGL too, through a stream)
  function frame(c) {
    return new Promise(function (ok) {
      var out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
      var g = out.getContext('2d');
      var finish = function () { out.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.9); };
      if (!c.captureStream) { try { g.drawImage(c, 0, 0); } catch (e) {} return finish(); }
      var st = c.captureStream(30), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st;
      var go = function () { try { g.drawImage(v, 0, 0, out.width, out.height); } catch (e) {} st.getTracks().forEach(function (t) { t.stop(); }); finish(); };
      v.onplaying = function () { requestAnimationFrame(function () { requestAnimationFrame(go); }); };
      v.play().catch(function () { try { g.drawImage(c, 0, 0); } catch (e) {} finish(); });
      setTimeout(function () { if (v.readyState < 2) { try { g.drawImage(c, 0, 0); } catch (e) {} finish(); } }, 1500);
    });
  }
  function shot(forAv) {
    var c = bigCanvas(); if (!c) return say(T('مفيش شاشة لعب هنا أصوّرها', 'No game screen to capture here'));
    flash.style.opacity = '.85'; setTimeout(function () { flash.style.opacity = '0'; }, 90);
    frame(c).then(function (b) {
      if (!b) return say(T('ما عرفتش أصوّر', 'Could not capture'));
      need(function () {
        DSClips.coverOf(b).then(function (cv) {
          var id = DSClips.id();
          DSClips.put('items', { id: id, type: 'image', blob: b, cover: cv || '', game: game, created: Date.now(), w: c.width, h: c.height }).then(function () {
            if (!forAv) return saved();
            try { localStorage.setItem('ds_avatar_pending', id); } catch (e) {}
            say(T('اتصوّرت 🙂 — <a href="' + acct + '#avatar">افتح حسابك وظبّط الصورة</a>', 'Got it 🙂 — <a href="' + acct + '#avatar">open your account to set it</a>'), 4500);
          });
        });
      });
    });
  }
  var rec = null, chunks = [], t0 = 0, tick = 0;
  function pickType() {
    var L = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
    for (var i = 0; i < L.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(L[i])) return L[i];
    return '';
  }
  function recStart() {
    var c = bigCanvas(); if (!c) return say(T('مفيش شاشة لعب هنا أسجّلها', 'No game screen to record here'));
    if (!c.captureStream || !window.MediaRecorder) return say(T('المتصفح ده ما بيسجّلش — جرّب كروم', 'This browser cannot record — try Chrome'));
    var st = c.captureStream(30), ty = pickType();
    soundTracks().forEach(function (tr) { try { st.addTrack(tr.clone()); } catch (e) {} });
    if (st.getAudioTracks().length) { var ty2 = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0]; if (ty2) ty = ty2; }
    try { rec = new MediaRecorder(st, ty ? { mimeType: ty, videoBitsPerSecond: 4e6 } : undefined); } catch (e) { return say(T('ما عرفتش أبدأ التسجيل', 'Could not start recording')); }
    chunks = []; t0 = Date.now(); rec._c = c;
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      st.getTracks().forEach(function (t) { t.stop(); });
      var dur = (Date.now() - t0) / 1000, b = new Blob(chunks, { type: (ty || 'video/webm').split(';')[0] }), w = c.width, h = c.height;
      rec = null; box.classList.remove('rec'); clearInterval(tick);
      if (dur < 0.6 || !b.size) return say(T('التسجيل قصير أوي', 'Recording too short'));
      need(function () {
        DSClips.coverOf(b).then(function (r) {
          DSClips.put('items', { id: DSClips.id(), type: 'video', blob: b, cover: (r && r.cover) || '', dur: dur, game: game, created: Date.now(), w: w, h: h }).then(saved);
        });
      });
    };
    rec.start(500); box.classList.add('rec'); box.classList.remove('open');
    tick = setInterval(function () {
      var s = Math.floor((Date.now() - t0) / 1000);
      say('⏺ ' + s + 's / ' + MAX + 's — ' + T('دوس 🎬 عشان توقف', 'tap 🎬 to stop'), 1500);
      if (s >= MAX) recStop();
    }, 1000);
  }
  function recStop() { if (rec && rec.state !== 'inactive') rec.stop(); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.classList.contains('main')) { if (rec) return recStop(); box.classList.toggle('open'); return; }
    var a = b.dataset.a; box.classList.remove('open');
    if (a === 'shot') shot(); else if (a === 'av') shot(true); else if (a === 'rec') recStart(); else if (a === 'me') location.href = acct;
  });
  // keep game keys from firing when the buttons are pressed
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
  addEventListener('pagehide', recStop);
})();
