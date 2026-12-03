// DINOSPEAR CLIPS V01 — local store for shots / recordings / posts (IndexedDB "ds_clips", on this device only)
(function () {
  if (window.DSClips) return;
  var DB = null;
  function open() {
    if (DB) return DB;
    DB = new Promise(function (ok, bad) {
      var r = indexedDB.open('ds_clips', 1);
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains('items')) d.createObjectStore('items', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('posts')) d.createObjectStore('posts', { keyPath: 'id' });
      };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { DB = null; bad(r.error); };
    });
    return DB;
  }
  function tx(store, mode, fn) {
    return open().then(function (d) {
      return new Promise(function (ok, bad) {
        var t = d.transaction(store, mode), s = t.objectStore(store), out = fn(s);
        t.oncomplete = function () { ok(out && 'result' in out ? out.result : out); };
        t.onerror = t.onabort = function () { bad(t.error); };
      });
    });
  }
  var C = {};
  C.id = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  C.put = function (store, v) { return tx(store, 'readwrite', function (s) { return s.put(v); }); };
  C.get = function (store, id) { return tx(store, 'readonly', function (s) { return s.get(id); }); };
  C.del = function (store, id) { return tx(store, 'readwrite', function (s) { return s.delete(id); }); };
  C.all = function (store) {
    return tx(store, 'readonly', function (s) { return s.getAll(); }).then(function (a) {
      return (a || []).sort(function (x, y) { return (y.created || 0) - (x.created || 0); });
    });
  };
  // small 9:16 cover picture (data URL) from an image/video/canvas source
  C.cover = function (src, w, h) {
    var c = document.createElement('canvas'); c.width = 270; c.height = 480;
    var g = c.getContext('2d'); g.fillStyle = '#0b1020'; g.fillRect(0, 0, 270, 480);
    var s = Math.max(270 / w, 480 / h); // fill (crop) like TikTok
    try { g.drawImage(src, (270 - w * s) / 2, (480 - h * s) / 2, w * s, h * s); } catch (e) {}
    return c.toDataURL('image/jpeg', 0.72);
  };
  C.coverOf = function (blob) {
    return new Promise(function (ok) {
      var u = URL.createObjectURL(blob), done = function (v) { URL.revokeObjectURL(u); ok(v); };
      if (/^image/.test(blob.type)) {
        var im = new Image(); im.onload = function () { done(C.cover(im, im.naturalWidth, im.naturalHeight)); };
        im.onerror = function () { done(''); }; im.src = u;
      } else {
        var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
        var dur = 0;
        v.onloadedmetadata = function () { dur = isFinite(v.duration) ? v.duration : 0; try { v.currentTime = Math.min(0.3, dur / 2 || 0.1); } catch (e) {} };
        v.onseeked = function () { var r = C.cover(v, v.videoWidth || 270, v.videoHeight || 480); v.removeAttribute('src'); v.load(); done({ cover: r, dur: dur }); };
        v.onerror = function () { done(''); };
        setTimeout(function () { done(''); }, 6000);
        v.src = u;
      }
    });
  };
  window.DSClips = C;
})();
