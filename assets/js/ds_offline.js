/* DINOSPEAR offline pack V01 (V2.28.0): downloads the WHOLE program so it opens with no internet.
   Reads offline/pack.json (made by tools/offline/make_pack.py): every page, script, picture and 3D model, the
   libraries from the CDN, and ASER WORLD's parts. Files go into the cache 'dsfull-pack', which the service worker
   (sw.js) keeps across updates and reads when there is no internet. Only changed files download again
   (each file carries its git hash). With no internet the only things missing are online play and comments.
   DSOff.start({ aw: true, quiet: false, onProgress(p) }) · DSOff.stop() · DSOff.state() · DSOff.clear() */
(function () {
  if (window.DSOff) return;
  var CACHE = 'dsfull-pack', HK = 'ds_off_have', SK = 'ds_off_state';
  var ROOT = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/assets\/js\/ds_offline\.js.*$/, '') : location.origin + '/'; })();
  var running = null, stopped = false;
  function g(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function s(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function state() { return g(SK, null); }
  function raw(u) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'dsoff=1'; }   // sw.js lets these past, so nothing is saved twice
  async function put(cache, url, res) { if (!res || !(res.ok || res.type === 'opaque')) throw new Error('bad ' + url); await cache.put(url, res); }

  function start(o) {
    o = o || {}; if (running) return running; stopped = false;
    var prog = o.onProgress || function () {};
    running = (async function () {
      if (!('caches' in window)) throw new Error('nocache');
      try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
      var pack = await (await fetch(ROOT + 'offline/pack.json?x=' + Date.now(), { cache: 'no-store' })).json();
      var cache = await caches.open(CACHE), have = g(HK, {}), jobs = [], total = 0, done = 0, fails = 0;
      pack.files.forEach(function (f) { if (have[f[0]] !== f[1]) { jobs.push({ k: 'f', p: f[0], h: f[1], n: f[2] }); total += f[2]; } });
      (pack.cdn || []).forEach(function (u) { if (!have[u]) { jobs.push({ k: 'c', p: u, n: 200000 }); total += 200000; } });
      var aw = pack.aserworld;
      if (aw && o.aw !== false && have['aw:' + aw.v] !== 1) { aw.parts.forEach(function (p) { jobs.push({ k: 'a', p: p, n: Math.round(aw.size / aw.parts.length) }); }); total += aw.size; }
      var all = total, t0 = Date.now();
      prog({ done: 0, total: all, files: jobs.length, left: jobs.length, v: pack.v });
      var awc = aw ? await caches.open('aserworld-' + aw.v) : null, n = 0;
      async function one(j) {
        if (j.k === 'f') {
          var url = ROOT + j.p, res = await fetch(raw(url), { cache: 'no-cache' });
          await put(cache, url, res.clone());
          if (/(^|\/)index\.html$/.test(j.p)) await put(cache, ROOT + j.p.replace(/index\.html$/, ''), res);
          have[j.p] = j.h;
        } else if (j.k === 'c') {
          await put(cache, j.p, await fetch(raw(j.p), { mode: 'cors' })); have[j.p] = 1;
        } else {
          var u = ROOT + 'aserworld/build/' + j.p + '?v=' + aw.v;
          if (!(await awc.match(u))) await put(awc, u, await fetch(raw(u)));
        }
      }
      async function worker() {
        var j; while (!stopped && (j = jobs.shift())) {
          try { await one(j); } catch (e) { fails++; }
          done += j.n; n++;
          if (n % 10 === 0) s(HK, have);
          prog({ done: done, total: all, files: n + jobs.length, left: jobs.length, fails: fails, v: pack.v, sec: (Date.now() - t0) / 1000 });
        }
      }
      var W = o.quiet ? 2 : 4, ws = []; for (var i = 0; i < W; i++) ws.push(worker()); await Promise.all(ws);
      if (aw && !stopped && o.aw !== false) {
        try {
          await put(cache, ROOT + 'aserworld/build/game.json', await fetch(raw(ROOT + 'aserworld/build/game.json'), { cache: 'no-store' }));
          for (var k = 0; k < aw.more.length; k++) { var m = aw.more[k]; if (m === 'game.json') continue; await put(cache, ROOT + 'aserworld/build/' + m + '?v=' + aw.v, await fetch(raw(ROOT + 'aserworld/build/' + m + '?v=' + aw.v))); }
          if (!fails) have['aw:' + aw.v] = 1;
        } catch (e) { fails++; }
      }
      s(HK, have);
      var st = { v: pack.v, at: Date.now(), ok: !stopped && !fails, fails: fails, stopped: stopped, bytes: pack.total + (aw && have['aw:' + aw.v] ? aw.size : 0), aw: !!(aw && have['aw:' + aw.v]) };
      s(SK, st); prog({ done: all, total: all, left: 0, fails: fails, v: pack.v, end: true, ok: st.ok });
      return st;
    })();
    running.then(function () { running = null; }, function () { running = null; });
    return running;
  }
  async function clear() { stopped = true; try { await caches.delete(CACHE); var ks = await caches.keys(); for (var i = 0; i < ks.length; i++) if (/^aserworld-/.test(ks[i])) await caches.delete(ks[i]); } catch (e) {} try { localStorage.removeItem(HK); localStorage.removeItem(SK); } catch (e) {} }
  async function size() { try { var e = await navigator.storage.estimate(); return e; } catch (x) { return null; } }
  window.DSOff = { start: start, stop: function () { stopped = true; }, state: state, clear: clear, size: size, running: function () { return !!running; }, ROOT: ROOT };
})();
