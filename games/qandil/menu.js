/* ليالي قنديل · menus V01 — home timeline, part page, nights, memories, puppets gallery, custom night, settings. */
(function () {
  'use strict';
  var D = window.QD, A = window.QA, S = window.QS, E = window.QE, N = window.QN;
  var T = E.T, ui = document.getElementById('ui');
  var EN = E.en;
  if (EN) { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }

  /* ---------- save ---------- */
  var SAVE = {}; try { SAVE = JSON.parse(localStorage.getItem('qandil_save') || '{}') || {}; } catch (e) { SAVE = {}; }
  var SET = { short: false }; try { SET = Object.assign(SET, JSON.parse(localStorage.getItem('qandil_set') || '{}')); } catch (e) {}
  function store() { try { localStorage.setItem('qandil_save', JSON.stringify(SAVE)); localStorage.setItem('qandil_set', JSON.stringify(SET)); } catch (e) {} }
  function best(p) { return (SAVE['p' + p] && SAVE['p' + p].best) || 0; }

  /* ---------- tiny helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'on') { for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]); } else if (k === 'html') el.innerHTML = attrs[k]; else if (k === 'style' && typeof attrs[k] === 'object') Object.assign(el.style, attrs[k]); else el.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (x) { if (x == null) return; el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    return el;
  }
  function btn(label, fn, cls) { return h('button', { class: 'b ' + (cls || ''), on: { click: function () { S.init(); S.play('click'); fn(); } } }, [label]); }
  function scr(kids) { ui.innerHTML = ''; ui.hidden = false; var s = h('div', { class: 'scr' }, kids); ui.appendChild(s); ui.scrollTop = 0; return s; }
  function topBar(title, back) { return h('div', { class: 'top' }, [btn(EN ? '← Back' : '→ رجوع', back, 'sm ghost'), h('h2', {}, [title]), h('span', { style: { width: '70px' } })]); }
  function pupCanvas(id, w, hh, o) {
    var cv = h('canvas', { width: w * 2, height: hh * 2 }); var c = cv.getContext('2d');
    var ht = A.height[id] || 320, s = Math.min((hh * 2 * .86) / ht, (w * 2 * .8) / 220);
    A.puppet(c, id, w, hh * 2 * .96, s, Object.assign({ glow: 1 }, o || {}));
    return cv;
  }
  function partCover(p) { return pupCanvas(p.cast[0], 96, 96); }

  /* ---------- background: drifting strings + embers ---------- */
  (function bg() {
    var cv = document.getElementById('bg'), c = cv.getContext('2d'), dots = [];
    function fit() { cv.width = innerWidth; cv.height = innerHeight; }
    fit(); addEventListener('resize', fit);
    for (var i = 0; i < 40; i++) dots.push({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .05, r: 1 + Math.random() * 2.5 });
    (function f(t) {
      requestAnimationFrame(f);
      if (!document.getElementById('cv').hidden) return;
      var w = cv.width, hh = cv.height; c.clearRect(0, 0, w, hh);
      var g = c.createRadialGradient(w / 2, hh * .25, 10, w / 2, hh * .4, hh); g.addColorStop(0, '#2a160c'); g.addColorStop(1, '#050302'); c.fillStyle = g; c.fillRect(0, 0, w, hh);
      c.strokeStyle = 'rgba(220,200,170,.07)'; c.lineWidth = 1;
      for (var k = 0; k < 14; k++) { var x = (k + .5) / 14 * w + Math.sin(t / 2000 + k) * 14; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + Math.sin(t / 1500 + k) * 30, hh); c.stroke(); }
      dots.forEach(function (d) { d.y -= d.v / 60; if (d.y < -.02) { d.y = 1.02; d.x = Math.random(); } c.fillStyle = 'rgba(255,160,80,' + (.25 + .25 * Math.sin(t / 400 + d.x * 9)) + ')'; c.beginPath(); c.arc(d.x * w, d.y * hh, d.r, 0, 7); c.fill(); });
    })(0);
  })();

  /* ---------- home: the timeline ---------- */
  function home() {
    var kids = [
      h('div', { class: 'top' }, [btn(EN ? '← DINOSPEAR' : '→ DINOSPEAR', function () { location.href = '../../index.html'; }, 'sm ghost'), h('span', { style: { flex: 1 } }), btn(EN ? 'عربي' : 'English', toggleLang, 'sm ghost'), btn('⚙', settings, 'sm ghost')]),
      h('div', { class: 'hero' }, [h('div', { class: 'logo' }, [T(D.title), h('small', {}, ['QANDIL NIGHTS'])]), h('div', { class: 'tag' }, [T(D.tag)])]),
      h('div', { class: 'card' }, [EN ? 'Twenty parts, in the order the story happens, from 1979 to 2011. Two new parts arrive every day. Start at the top.' : 'عشرين جزء مترتبين بترتيب أحداث القصة، من 1979 لحد 2011. كل يوم بينزل جزئين جداد. ابدأ من فوق.'])
    ];
    var line = h('div', { class: 'line' });
    D.parts.forEach(function (p) {
      var ready = N.ready[p.id], b = best(p.id);
      var pill = !ready ? h('span', { class: 'pill soon' }, [EN ? 'coming soon' : 'قريب']) : b >= 5 ? h('span', { class: 'pill star' }, ['★ ' + (EN ? 'finished' : 'خلّصته')]) : b ? h('span', { class: 'pill' }, [(EN ? 'night ' : 'الليلة ') + Math.min(5, b + 1)]) : h('span', { class: 'pill new' }, [EN ? 'new' : 'جديد']);
      var card = h('button', { class: 'part', style: { '--c': p.color }, on: { click: function () { S.init(); S.play('click'); partPage(p); } } }, [
        partCover(p),
        h('div', {}, [h('span', { class: 'yr' }, [p.year + ' · ' + (EN ? 'Part ' : 'الجزء ') + p.id]), pill, h('b', {}, [T(p.n)]), h('small', {}, [T(p.place)])])
      ]);
      line.appendChild(card);
    });
    kids.push(line);
    kids.push(h('div', { class: 'row' }, [btn(EN ? '🎭 The puppets' : '🎭 العرايس', gallery), btn(EN ? '📜 The story so far' : '📜 القصة لحد دلوقتي', story)]));
    kids.push(h('div', { class: 'foot' }, ['© 2026 Aser World · DINOSPEAR · ' + T(D.title) + ' V01']));
    scr(kids);
  }

  /* ---------- a part ---------- */
  function partPage(p) {
    var ready = N.ready[p.id], b = best(p.id);
    var kids = [topBar((EN ? 'Part ' : 'الجزء ') + p.id + ': ' + T(p.n), home),
      h('div', { class: 'card', style: { borderColor: p.color } }, [h('h3', {}, [p.year + ' · ' + T(p.place)]), h('div', {}, [(EN ? 'You play: ' : 'إنت: ') + T(p.who)]), h('p', { style: { marginTop: '6px' } }, [T(p.hook)])])
    ];
    if (!ready) {
      kids.push(h('div', { class: 'card' }, [EN ? 'This part is being built right now. Play the parts before it first: the story runs in order.' : 'الجزء ده بيتبني دلوقتي. العب الأجزاء اللي قبله الأول، القصة ماشية بالترتيب.']));
    } else {
      kids.push(h('div', { class: 'card' }, [h('h3', {}, [EN ? 'How to survive' : 'إزاي تعيش للصبح']), h('p', {}, [T(p.how)])]));
      var nights = h('div', { class: 'nights' });
      for (var n = 1; n <= 5; n++) (function (n) {
        var lock = n > b + 1, done = n <= b;
        nights.appendChild(h('button', { class: 'night' + (lock ? ' lock' : '') + (done ? ' done' : ''), on: { click: function () { S.init(); play(p, n); } } }, [(EN ? 'Night ' : 'الليلة ') + n, h('small', {}, [done ? '★' : lock ? '🔒' : (EN ? 'play' : 'العب')])]));
      })(n);
      if (b >= 5) nights.appendChild(h('button', { class: 'night', on: { click: function () { S.init(); customNight(p); } } }, [EN ? 'Night 6' : 'الليلة 6', h('small', {}, [EN ? 'your own night' : 'ليلتك إنت'])]));
      kids.push(nights);
      if (b) {
        var mem = h('div', { class: 'card' }, [h('h3', {}, [EN ? 'Memories found' : 'الذكريات اللي لقيتها'])]);
        for (var m = 0; m < Math.min(5, b); m++) mem.appendChild(h('p', {}, ['• ' + T(p.mem[m])]));
        if (b >= 5) mem.appendChild(h('p', { style: { color: p.color, marginTop: '6px' } }, [(EN ? 'Ending: ' : 'النهاية: ') + T(p.ending)]));
        kids.push(mem);
      }
    }
    var cast = h('div', { class: 'row' });
    p.cast.forEach(function (id) { var c = pupCanvas(id, 70, 90); c.style.width = '70px'; c.style.height = '90px'; c.style.borderRadius = '10px'; c.style.background = '#120b08'; c.title = T(D.puppets[id].n); cast.appendChild(c); });
    kids.push(cast);
    scr(kids);
  }

  /* ---------- playing a night ---------- */
  var current = null;
  function play(p, n, custom) {
    var cfg = N.make(p.id, n, custom); if (!cfg) return;
    cfg.hourLen = SET.short ? 28 : 45;
    current = { p: p, n: n, custom: custom };
    ui.hidden = true; E.resetHints();
    try { var el = document.documentElement; if (matchMedia('(pointer:coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(function () {}); } catch (e) {}
    E.start(cfg, result);
  }
  function result(r) {
    var p = current.p, n = current.n;
    ui.hidden = false;
    if (r.quit) { partPage(p); return; }
    if (r.won) {
      if (!current.custom) { SAVE['p' + p.id] = SAVE['p' + p.id] || {}; if (n > best(p.id)) SAVE['p' + p.id].best = n; store(); }
      var kids = [h('div', { class: 'big win' }, ['6:00']), h('div', { style: { textAlign: 'center', fontWeight: 800, fontSize: '20px' } }, [current.custom ? (EN ? 'Your own night is beaten!' : 'كسبت ليلتك!') : (EN ? 'Night ' + n + ' survived' : 'عدّيت الليلة ' + n)])];
      if (!current.custom) {
        var mc = pupCanvas(p.cast[(n - 1) % p.cast.length], 120, 150, { glow: .6 });
        kids.push(h('div', { class: 'card mem' }, [mc, h('div', {}, [h('h3', {}, [EN ? 'A memory' : 'ذكرى']), h('p', {}, [T(p.mem[n - 1])])])]));
        if (n === 5) kids.push(h('div', { class: 'card', style: { borderColor: p.color } }, [h('h3', {}, [EN ? 'The end of part ' + p.id : 'نهاية الجزء ' + p.id]), h('p', {}, [T(p.ending)])]));
      }
      var row = h('div', { class: 'row' });
      if (!current.custom && n < 5) row.appendChild(btn((EN ? 'Night ' : 'الليلة ') + (n + 1) + ' ▶', function () { play(p, n + 1); }, 'gold'));
      if (!current.custom && n === 5) { var nx = D.parts[p.id]; if (nx && N.ready[nx.id]) row.appendChild(btn((EN ? 'Part ' : 'الجزء ') + nx.id + ': ' + T(nx.n) + ' ▶', function () { partPage(nx); }, 'gold')); }
      row.appendChild(btn(EN ? 'Back to the part' : 'رجوع للجزء', function () { partPage(p); }));
      kids.push(row);
      scr(kids);
    } else {
      var who = D.puppets[r.id] ? T(D.puppets[r.id].n) : '';
      var tip = r.why || (D.puppets[r.id] ? T(D.puppets[r.id].d) : '');
      var lc = r.id ? pupCanvas(r.id, 150, 190, { glow: 1.4 }) : null; if (lc) { lc.style.width = '150px'; lc.style.height = '190px'; lc.style.margin = '0 auto'; lc.style.display = 'block'; }
      scr([h('div', { class: 'big lose' }, [EN ? 'GAME OVER' : 'خسرت']), lc,
        h('div', { class: 'card' }, [h('h3', {}, [who ? (EN ? 'Caught by ' : 'مسكك ') + who : '']), h('p', {}, [(EN ? 'Tip: ' : 'نصيحة: ') + tip])]),
        h('div', { class: 'row' }, [btn(EN ? 'Try again' : 'حاول تاني', function () { play(p, n, current.custom); }, 'gold'), btn(EN ? 'Back to the part' : 'رجوع للجزء', function () { partPage(p); })])]);
    }
  }

  /* ---------- custom night 6 ---------- */
  function customNight(p) {
    var lv = N.levels['p' + p.id]; if (!lv) return;
    var L = Object.assign({}, lv[4]);
    var kids = [topBar(EN ? 'Night 6: your own night' : 'الليلة 6: ليلتك إنت', function () { partPage(p); }), h('div', { class: 'card' }, [EN ? 'Pick how hard each puppet is, from 0 (stays home) to 20 (relentless).' : 'اختار صعوبة كل عروسة، من 0 (قاعدة مكانها) لـ 20 (مش هتسيبك).'])];
    var box = h('div', { class: 'card' });
    Object.keys(L).filter(function (id) { return D.puppets[id]; }).forEach(function (id) {
      var val = h('b', {}, [String(L[id])]);
      var r = h('input', { type: 'range', min: 0, max: 20, value: L[id], on: { input: function () { L[id] = +r.value; val.textContent = r.value; } } });
      box.appendChild(h('div', { class: 'sl' }, [h('label', {}, [T(D.puppets[id].n), r]), val]));
    });
    kids.push(box, h('div', { class: 'row' }, [btn(EN ? 'Start ▶' : 'ابدأ ▶', function () { play(p, 6, L); }, 'gold')]));
    scr(kids);
  }

  /* ---------- puppets gallery ---------- */
  function gallery() {
    var g = h('div', { class: 'gal' });
    Object.keys(D.puppets).forEach(function (id) {
      var pp = D.puppets[id], seen = N.ready[pp.part];
      var cv = pupCanvas(id, 210, 220, { glow: seen ? 1 : 0, dark: seen ? 1 : .05 });
      g.appendChild(h('div', { class: 'pup' }, [cv, h('b', {}, [seen ? T(pp.n) : '???']), h('small', {}, [(EN ? 'Part ' : 'الجزء ') + pp.part + ' · ' + (D.parts.filter(function (q) { return q.id === pp.part; })[0] || {}).year]), h('small', {}, [seen ? T(pp.d) : (EN ? 'Arrives in a later part.' : 'هتظهر في جزء جاي.')])]));
    });
    scr([topBar(EN ? 'The puppets' : 'العرايس', home), g]);
  }

  /* ---------- the story so far ---------- */
  function story() {
    var kids = [topBar(EN ? 'The story so far' : 'القصة لحد دلوقتي', home)];
    D.parts.forEach(function (p) {
      var b = best(p.id), card = h('div', { class: 'card', style: { borderColor: p.color } }, [h('h3', {}, [p.year + ' · ' + (EN ? 'Part ' : 'الجزء ') + p.id + ': ' + T(p.n)]), h('p', {}, [T(p.hook)])]);
      for (var m = 0; m < Math.min(5, b); m++) card.appendChild(h('p', {}, ['• ' + T(p.mem[m])]));
      if (b >= 5) card.appendChild(h('p', { style: { color: p.color } }, [T(p.ending)]));
      else card.appendChild(h('p', { style: { opacity: .6 } }, [EN ? 'Survive nights to find the rest.' : 'عدّي الليالي عشان تعرف الباقي.']));
      kids.push(card);
    });
    scr(kids);
  }

  /* ---------- settings ---------- */
  function settings() {
    var vol = h('input', { type: 'range', min: 0, max: 1, step: .05, value: S.vol, on: { input: function () { S.init(); S.setVol(+vol.value); } } });
    var sh = h('input', { type: 'checkbox', on: { change: function () { SET.short = sh.checked; store(); } } }); sh.checked = SET.short;
    scr([topBar(EN ? 'Settings' : 'الإعدادات', home),
      h('div', { class: 'card' }, [h('label', { class: 'set' }, [EN ? '🔊 Volume' : '🔊 الصوت', vol])]),
      h('div', { class: 'card' }, [h('label', { class: 'set' }, [EN ? '⏩ Short nights (each hour 28 s instead of 45 s)' : '⏩ ليالي قصيرة (كل ساعة 28 ثانية بدل 45)', sh])]),
      h('div', { class: 'card' }, [h('label', { class: 'set' }, [EN ? '🌐 Language' : '🌐 اللغة', btn(EN ? 'عربي' : 'English', toggleLang, 'sm')])]),
      h('div', { class: 'card' }, [EN ? 'Best with headphones: many puppets are heard before they are seen. Keys on a laptop: A/D shutters, Q/E lamps, Space cameras, F lantern, L booth light, H hoist, P pause.' : 'أحسن بسماعات: عرايس كتير بتسمعها قبل ما تشوفها. أزرار اللابتوب: A/D الشيش، Q/E الكشافات، Space الكاميرات، F الفانوس، L نور الكابينة، H ارفع، P وقفة.']),
      h('div', { class: 'row' }, [btn(EN ? 'Reset my progress' : 'امسح تقدّمي', function () { if (confirm(EN ? 'Erase all nights you beat?' : 'تمسح كل الليالي اللي عدّيتها؟')) { SAVE = {}; store(); home(); } }, 'sm ghost')])]);
  }
  function toggleLang() { try { localStorage.setItem('aser_lang', EN ? 'ar' : 'en'); } catch (e) {} location.reload(); }

  window.QM = { home: home, part: partPage, gallery: gallery, story: story, settings: settings, custom: customNight, play: play, result: function (r) { result(r); }, setCur: function (p, n) { current = { p: p, n: n }; } };
  var hash = location.hash.match(/part(\d)/);
  if (hash && D.parts[+hash[1] - 1]) partPage(D.parts[+hash[1] - 1]); else home();
})();
