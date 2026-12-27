/* ASER WORLD inside the site: downloads the game in parts (GitHub allows 100 MB a file), unzips them here and starts it.
   Parts stay in the browser's cache, so the second visit does not download again. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, go = $('go'), started = false, unity = null;
  var phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  function say(m) { $('msg').textContent = m; } function bar(p) { $('fill').style.width = Math.round(p * 100) + '%'; }
  function fail(m) { $('load').classList.remove('on'); $('game').classList.remove('on'); $('err').textContent = m; go.hidden = false; go.disabled = false; go.textContent = 'جرّب تاني'; started = false; }
  function able() {
    try { var c = document.createElement('canvas').getContext('webgl2'); if (!c) return 'المتصفح ده مش بيشغّل 3D. شغّل Hardware acceleration من إعدادات المتصفح، أو افتح الصفحة من كروم أو إيدج.'; var x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { return 'المتصفح ده مش بيشغّل 3D.'; }
    if (!window.DecompressionStream || !window.WebAssembly) return 'المتصفح ده قديم على اللعبة. حدّثه وجرّب تاني.';
    return '';
  }
  async function part(url, cache, got) {
    var hit = cache && await cache.match(url); if (hit) { var b = await hit.arrayBuffer(); got(b.byteLength); return b; }
    for (var n = 0; ; n++) {
      var sum = 0;
      try {
        var r = await fetch(url); if (r.status !== 200) throw new Error('HTTP ' + r.status + ' ' + url); var rd = r.body.getReader(), all = [];
        for (;;) { var x = await rd.read(); if (x.done) break; all.push(x.value); sum += x.value.length; got(x.value.length); }
        var blob = new Blob(all); if (cache) try { await cache.put(url, new Response(blob)); } catch (e) { }
        return await blob.arrayBuffer();
      } catch (e) { got(-sum); if (n >= 2) throw e; await new Promise(function (k) { setTimeout(k, 1500); }); }
    }
  }
  // Phones: 1 drew one pixel for every 2 or 3 of the screen, which looked blocky. Weak phones start lower.
  function sharp(dpr) { return Math.min(dpr, (navigator.deviceMemory || 4) <= 3 ? 1.5 : 2); }
  // Unity reads Module.devicePixelRatio every frame, so lowering it here is enough when the phone can't keep up
  function keepSmooth(Mod) {
    var LOW = 24, SPAN = 4000, FLOOR = 1.25, frames = 0, slow = 0, t0 = performance.now() + 10000; // the first 10 seconds are still loading
    function tick(t) {
      if (Mod.devicePixelRatio <= FLOOR) return;
      if (document.hidden) { frames = 0; t0 = t + 1000; }
      else if (t >= t0) {
        frames++;
        if (t - t0 >= SPAN) {
          slow = frames * 1000 / (t - t0) < LOW ? slow + 1 : 0;
          if (slow >= 2) { Mod.devicePixelRatio = Math.max(FLOOR, Mod.devicePixelRatio - 0.25); slow = 0; }
          frames = 0; t0 = t;
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  async function start() {
    if (started) return; started = true; $('err').textContent = ''; var bad = able(); if (bad) return fail(bad);
    go.hidden = true; $('load').classList.add('on'); say('بنجهّز اللعبة…'); bar(0);
    try {
      var M = await (await fetch('build/game.json?x=' + Date.now(), { cache: 'no-store' })).json(), cache = null;
      try { cache = await caches.open('aserworld-' + M.v); (await caches.keys()).forEach(function (k) { if (/^aserworld-/.test(k) && k !== 'aserworld-' + M.v) caches.delete(k); }); } catch (e) { }
      var done = 0, got = function (n) { done += n; bar(done / M.total * 0.8); say('بنحمّل المدينة: ' + Math.round(done / 1048576) + ' من ' + Math.round(M.total / 1048576) + ' ميجا'); }, url = {};
      var jobs = []; M.files.forEach(function (f) { f.buf = []; f.parts.forEach(function (p, i) { jobs.push([f, i, 'build/' + p + '?v=' + M.v]); }); });
      var work = async function () { var j; while ((j = jobs.shift())) j[0].buf[j[1]] = await part(j[2], cache, got); };
      await Promise.all([work(), work(), work()]);
      say('بنفك الضغط…');
      for (var f of M.files) { var s = new Blob([new Uint8Array([0x1f, 0x8b])].concat(f.buf)).stream().pipeThrough(new DecompressionStream('gzip')); f.buf = null; var b = await new Response(s).blob(); if (b.size !== f.size) throw new Error('size ' + f.key); url[f.key] = URL.createObjectURL(new Blob([b], { type: f.type })); }
      await new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'build/loader.js?v=' + M.v; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
      say('بنفتح العالم…'); var cv = $('cv'), dpr = window.devicePixelRatio || 1;
      $('game').classList.add('on'); $('game').style.opacity = 0;
      unity = await createUnityInstance(cv, { dataUrl: url.data, frameworkUrl: url.framework, codeUrl: url.code, streamingAssetsUrl: 'build/StreamingAssets', companyName: 'ASER', productName: 'Aser World', productVersion: M.v, matchWebGLToCanvasSize: true, devicePixelRatio: phone ? sharp(dpr) : Math.min(dpr, 1.25), autoSyncPersistentDataPath: true, showBanner: function (m, t) { if (t === 'error') console.error(m); } },
        function (p) { bar(0.8 + p * 0.2); });
      window.aserUnity = unity; if (phone) keepSmooth(unity.Module); Object.keys(url).forEach(function (k) { URL.revokeObjectURL(url[k]); });
      $('game').style.opacity = 1; $('load').classList.remove('on'); document.body.style.overflow = 'hidden'; cv.focus();
      if (phone) try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { }
    } catch (e) { console.error(e && e.stack || e); fail('اللعبة ما فتحتش. اتأكد من النت وجرّب تاني، ولو فضلت كده قول لنا في الديسكورد.'); }
  }
  // زرار الخروج: فوق اللعبة على طول، بيسأل مرة وبعدين يقفل اللعبة بهدوء ويرجّع للموقع
  function exitButton() {
    var g = $('game'), x = document.createElement('button'), d = document.createElement('div'), busy = false;
    x.id = 'exit'; x.type = 'button'; x.setAttribute('aria-label', 'اخرج من اللعبة'); x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4"/></svg><span>خروج</span>';
    d.id = 'bye'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'byeq');
    d.innerHTML = '<div><b id="byeq">تخرج من اللعبة؟</b><p>هترجع للموقع.</p><button type="button" id="stay">كمّل لعب</button><button type="button" id="leave">اخرج</button></div>';
    g.append(x, d);
    function show(on) { d.classList.toggle('on', on); (on ? $('stay') : $('cv')).focus(); }
    x.onclick = function () { show(true); }; $('stay').onclick = function () { show(false); };
    d.onclick = function (e) { if (e.target === d && !busy) show(false); };
    $('leave').onclick = async function () {
      if (busy) return; busy = true; window.aserLeave = true; $('leave').textContent = 'بنقفل…'; $('stay').hidden = true;
      // Quit gives the game its normal closing step, so it can save. Never wait on it for more than 3 seconds
      try { await Promise.race([Promise.resolve(unity && unity.Quit()), new Promise(function (k) { setTimeout(k, 3000); })]); } catch (e) { }
      location.href = $('back').href;
    };
    // Unity takes every key on the page: while the question is open the keys belong to it
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { addEventListener(t, function (e) {
      if (!d.classList.contains('on')) return; e.stopImmediatePropagation();
      if (t !== 'keydown') return;
      if (e.key === 'Escape' && !busy) show(false);
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === $('stay') ? $('leave') : $('stay')).focus(); }
    }, true); });
    // The mouse is hidden while playing on a computer: Esc brings it back, and the button with it
    document.addEventListener('pointerlockchange', function () { x.classList.toggle('off', !!document.pointerLockElement); });
  }
  exitButton();
  // الحساب: اللعبة بتسأل الصفحة مين داخل على الموقع، فمفيش كتابة اسم وباسورد تاني. نفس حسابات سهرة. لو مفيش حد داخل بترجع ""
  var SB = 'https://djpgranztcqxyfehynux.supabase.co', SB_KEY = 'sb_publishable_0m8T8Dj4QLbX9DUMa2qUrg_fGBbaJyl', TOKEN = 'sb-djpgranztcqxyfehynux-auth-token', renewing = null;
  function session() { try { var s = JSON.parse(localStorage.getItem(TOKEN)); return s && s.access_token && s.user ? s : null; } catch (e) { return null; } }
  function renew(s) {   // the sign-in lasts an hour; this page has no account library, so it is renewed here
    if (!renewing && s.refresh_token) renewing = fetch(SB + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && d.access_token && d.refresh_token) localStorage.setItem(TOKEN, JSON.stringify(Object.assign({}, s, d, { expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (+d.expires_in || 3600) }))); })
      .catch(function () { }).then(function () { renewing = null; });
    return renewing;
  }
  window.sahraAccount = function () {
    var s = session(); if (!s) return ''; var left = s.expires_at * 1000 - Date.now();
    if (left < 120e3) renew(s); if (left < 5e3) return '';
    return JSON.stringify({ id: s.user.id, name: (s.user.user_metadata && s.user.user_metadata.username) || '', token: s.access_token });
  };
  window.sahraSwitch = function () { window.aserLeave = true; location.href = '../app/signup.html'; };
  { var s0 = session(); if (s0 && s0.expires_at * 1000 < Date.now() + 120e3) renew(s0); }
  go.onclick = start;
  if (/[?&]play=1/.test(location.search)) start();
  // اللعبة واخدة كل الزراير: ما يتقفلش الموقع بالغلط وانت بتلعب
  addEventListener('beforeunload', function (e) { if (unity && !window.aserLeave) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('contextmenu', function (e) { if (unity && e.target === $('cv')) e.preventDefault(); });
  addEventListener('keydown', function (e) { if (unity && (e.key === 'Tab' || e.key === ' ' || /^(F[1-4]|F[6-9]|Arrow|'|\/)/.test(e.key))) e.preventDefault(); });
  fetch('build/game.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (m) { $('size').textContent = 'أول مرة بتحمّل ' + Math.round(m.total / 1048576) + ' ميجا، وبعد كده بتفتح أسرع'; }).catch(function () { });
})();
