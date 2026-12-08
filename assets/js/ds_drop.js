/* DINOSPEAR 9/12 drops V02 — 4 event days, 9–12 Dec (days 1–2 = 3/4 of everything, days 3–4 = small extras). Older note:
   00:00 the new site opens, then one new part every hour from 01:00 to 12:00 (Cairo, 9 December 2026),
   and on 10 December a wave of fixes with a message that new tweaks are coming.
   DSDrop.open(id)   -> true once that part's hour has come (the admin test switch opens everything)
   DSDrop.list(el)   -> draws the list (locked / open / counting down) into el and keeps it ticking
   On the live site before 9/12 the list is an announcement: how much is coming. */
(function () {
  if (window.DSDrop) return;
  var ar = function () { try { return (localStorage.getItem('aser_lang') || 'ar') !== 'en'; } catch (e) { return true; } };
  var T = function (en, a) { return ar() ? a : en; };
  var at = function (d, h) { return Date.parse('2026-12-' + d + 'T' + (h < 10 ? '0' : '') + h + ':00:00+02:00'); };
  // 4 event days (9–12 Dec). Days 1–2 bring 3/4 of everything (big parts, one per hour); days 3–4 bring the small extras.
  var DROPS = [
    { id: 'site', t: at('09', 0), i: '🎂', en: 'Day 1 — the new DINOSPEAR opens + the birthday movie', ar: 'اليوم 1 — DINOSPEAR الجديد يفتح + فيلم عيد الميلاد' },
    { id: 'chess', t: at('09', 1), i: '♟️', en: 'CHESS 500: 500 kinds, 33 pieces, 2–4 players', ar: 'شطرنج 500: 500 نوع، 33 قطعة، من 2 لـ 4 لاعيبة' },
    { id: 'zones', t: at('09', 2), i: '🗂️', en: 'Every part in its own zone + the memories zone', ar: 'كل حاجة في منطقة لوحدها + منطقة الذكريات' },
    { id: 'games', t: at('09', 3), i: '🎮', en: 'New games: DINO RUSH 3D + AYYUBID AGE', ar: 'ألعاب جديدة: جري الديناصور 3D + عصر الأيوبيين' },
    { id: 'city', t: at('09', 4), i: '🏙️', en: 'The 3D city: real players only, your house and its path', ar: 'المدينة 3D: لاعيبة حقيقيين بس، بيتك ومسار تطوره' },
    { id: 'life', t: at('09', 5), i: '🪪', en: 'City life: ID card, Visa, jobs, law, court, travel', ar: 'حياة المدينة: البطاقة والفيزا والشغل والقانون والمحكمة والسفر' },
    { id: 'text', t: at('09', 6), i: '📝', en: 'STORY FORGE (was THE TEXT) fixed', ar: 'صانع الحكايات (THE TEXT) متظبطة' },
    { id: 'event', t: at('09', 7), i: '🦠', en: 'The giant virus boss — platinum medals (only 9–10 Dec)', ar: 'زعيم الفيروس العملاق — ميداليات بلاتينيوم (9 و10 بس)' },
    { id: 'citywars', t: at('10', 0), i: '👑', en: 'Day 2 — CITY WARS: wars, safe, heists, coups', ar: 'اليوم 2 — حرب المدن: الحروب والخزنة والسرقة والانقلاب' },
    { id: 'offline', t: at('10', 2), i: '📡', en: 'Play with someone nearby', ar: 'العب مع اللي جنبك' },
    { id: 'studio', t: at('10', 4), i: '🎬', en: 'Video editor + drawing + lives', ar: 'المونتاج + الرسم + اللايفات' },
    { id: 'killer', t: at('10', 6), i: '🗡️', en: 'THE KILLER WINNER in 2D and 3D', ar: 'القاتل المنتصر 2D و 3D' },
    { id: 'could', t: at('11', 0), i: '💡', en: 'Day 3 — 25 could-be games: vote for the next one', ar: 'اليوم 3 — 25 لعبة ممكن تتعمل: صوّت للجاية' },
    { id: 'kraken', t: at('11', 12), i: '🐙', en: '11/12 event boss', ar: 'زعيم حدث 11/12' },
    { id: 'dragon', t: at('12', 0), i: '🐉', en: 'Day 4 — the dragon boss', ar: 'اليوم 4 — زعيم التنين' },
    { id: 'tweaks', t: at('12', 12), i: '🔧', en: '12/12: a wave of fixes and tweaks', ar: '12/12: موجة تظبيطات وتصليحات' }
  ];
  var END = Date.parse('2026-12-13T00:00:00+02:00');   // the 4-day event ends; everything stays open after it
  function now() { return Date.now(); }
  function forced() { try { return localStorage.getItem('ds_dec9_force') === '1'; } catch (e) { return false; } }
  function timerOff() { try { return localStorage.getItem('ds_timer_off') === '1'; } catch (e) { return false; } }
  function inNext() { return !!window.DS_NEXT; }
  function open(id) {
    var d = DROPS.find(function (x) { return x.id === id; }); if (!d) return true;
    if (timerOff()) return true;   // the timer menu (ds_timer.js): the player removed the timers on this device
    if (inNext() && (forced() || now() < DROPS[0].t)) return true;   // test site before launch: everything open for testing
    return now() >= d.t;
  }
  function clock(ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s %= 60; return (h ? h + ':' : '') + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function fmt(t) { var d = new Date(t); try { return d.toLocaleString(ar() ? 'ar-EG' : 'en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return d.toLocaleString(); } }
  function list(el) {
    if (!el) return;
    function paint() {
      var n = now(), nextOne = DROPS.find(function (d) { return d.t > n; });
      var h = '<div style="display:grid;gap:6px">';
      DROPS.forEach(function (d) {
        var on = open(d.id), soon = d === nextOne;
        h += '<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:' + (on ? 'rgba(34,197,94,.14)' : soon ? 'rgba(250,204,21,.16)' : 'rgba(100,116,139,.1)') + '">' +
          '<span style="font-size:22px">' + d.i + '</span><span style="flex:1;font-weight:700;line-height:1.5">' + T(d.en, d.ar) + '</span>' +
          '<small style="white-space:nowrap;font-weight:800;opacity:.85">' + (on ? '✅ ' + T('Open', 'فتحت') : soon ? '⏳ ' + clock(d.t - n) : '🔒 ' + fmt(d.t)) + '</small></div>';
      });
      el.innerHTML = h + '</div>';
    }
    paint(); setInterval(paint, 1000);
  }
  // a message the moment a new part opens (and on 10/12 that new tweaks are arriving)
  var seen = {}; DROPS.forEach(function (d) { seen[d.id] = open(d.id); });
  function toast(msg) {
    var t = document.createElement('div');
    t.setAttribute('style', 'position:fixed;z-index:2147483600;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:92vw;background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff;border-radius:16px;padding:12px 18px;font:800 15px system-ui,Tahoma,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.4);text-align:center');
    t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 7000);
  }
  setInterval(function () {
    DROPS.forEach(function (d) {
      var o = open(d.id); if (o && !seen[d.id] && document.body) toast(d.i + ' ' + (d.id === 'tweaks' ? T('New tweaks are arriving now!', 'في تظبيطات جديدة نازلة دلوقتي!') : T('Just opened: ', 'فتح دلوقتي: ') + T(d.en, d.ar)));
      seen[d.id] = o;
    });
  }, 5000);
  window.DSDrop = { DROPS: DROPS, open: open, list: list, count: DROPS.length - 2, END: END, live: function () { return now() >= DROPS[0].t && now() < END; } };
})();
