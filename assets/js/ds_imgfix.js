/* DINOSPEAR image fix V01 — every "pick a picture" on the site works on every phone.
   Phones often hand over a photo with an EMPTY type, as HEIC (iPhone), or 5–15 MB big. Pages that check
   `/^image\//.test(f.type)` or have a size limit then do nothing at all. This turns such a file into a normal
   JPEG (max 2048 px) BEFORE the page sees it, or says clearly why it can't.
   - attached <input type=file>: handled by itself (capture listener, then the change is fired again)
   - detached inputs: call DSImg.fix(file).then(function (f) { ... }) */
(function () {
  'use strict';
  if (window.DSImg) return;
  var EXT = /\.(jpe?g|png|gif|webp|heic|heif|bmp|avif|jfif)$/i, MAXPX = 2048, BIG = 4e6;
  var en = function () { try { return localStorage.getItem('aser_lang') === 'en'; } catch (e) { return false; } };
  function isImg(f) { return /^image\//.test(f.type || '') || (!f.type && EXT.test(f.name || '')); }
  function needs(f) {
    if (!isImg(f)) return false;
    var t = f.type || '';
    if (!t || /hei[cf]/i.test(t) || /\.hei[cf]$/i.test(f.name || '')) return true;
    if (/gif|webp/.test(t)) return false;            // may be animated: keep it
    return f.size > BIG;
  }
  function decode(f) {
    if (window.createImageBitmap) return createImageBitmap(f).catch(function () { return viaImg(f); });
    return viaImg(f);
  }
  function viaImg(f) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('decode')); };
      im.src = u;
    });
  }
  function fix(f) {
    if (!f || !needs(f)) return Promise.resolve(f);
    return decode(f).then(function (im) {
      var w = im.width || im.naturalWidth, h = im.height || im.naturalHeight, s = Math.min(1, MAXPX / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/jpeg', 0.88); });
    }).then(function (b) {
      if (!b) return f;
      var name = (f.name || 'photo').replace(/\.[^.]*$/, '') + '.jpg';
      try { return new File([b], name, { type: 'image/jpeg', lastModified: Date.now() }); } catch (e) { b.name = name; return b; }
    }, function () {
      alert(en() ? 'This photo format (HEIC) can\'t be opened in this browser. Pick a JPG/PNG, or set your camera to "Most Compatible".'
                 : 'الصورة دي بصيغة HEIC والمتصفح مش بيفتحها. اختار صورة JPG أو PNG، أو من إعدادات الكاميرا خليها «الأكثر توافقًا» (Most Compatible).');
      return null;
    });
  }
  window.DSImg = { ver: 'V01', fix: fix, needs: needs, isImg: isImg };

  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || inp.tagName !== 'INPUT' || inp.type !== 'file' || inp.__dsImgBusy || !inp.files || !inp.files.length) return;
    var list = [].slice.call(inp.files);
    if (!list.some(needs) || !window.DataTransfer) return;
    e.stopImmediatePropagation(); e.stopPropagation();
    inp.__dsImgBusy = true;
    Promise.all(list.map(fix)).then(function (out) {
      out = out.filter(Boolean);
      try { var dt = new DataTransfer(); out.forEach(function (f) { dt.items.add(f); }); inp.files = dt.files; } catch (x) {}
      if (out.length) inp.dispatchEvent(new Event('change', { bubbles: true }));
    }).then(function () { inp.__dsImgBusy = false; }, function () { inp.__dsImgBusy = false; });
  }, true);
})();
