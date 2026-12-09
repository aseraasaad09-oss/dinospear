/* DINOSPEAR boss events V01 (9/12) — the calendar of event bosses, shared by the events banner, the 5-player invite and the boss game.
   Boss 1 is the giant virus from the birthday movie (9/12 and 10/12 — platinum only then), extra events on 11/12 and 12/12. After that a new boss every month (first Friday, 3 days).
   Six kinds × a level that grows every round, so a boss never comes back the same.
   After its event a boss can be played again only on the 4th of every month (Cairo time). */
(function () {
  if (window.DSBoss) return;
  var KINDS = [
    { k: 'virus', ic: '🦠', n: ['الفيروس العملاق', 'The Giant Virus'], c: '#84cc16', c2: '#14532d', atk: ['ring', 'spiral', 'mines', 'aimed'] },
    { k: 'kraken', ic: '🐙', n: ['الكراكن', 'The Kraken'], c: '#06b6d4', c2: '#164e63', atk: ['spiral', 'beam', 'ring', 'aimed'] },
    { k: 'golem', ic: '🗿', n: ['الجولم الحجري', 'The Stone Golem'], c: '#a8a29e', c2: '#44403c', atk: ['charge', 'mines', 'ring', 'aimed'] },
    { k: 'dragon', ic: '🐉', n: ['تنين النار', 'The Fire Dragon'], c: '#f97316', c2: '#7c2d12', atk: ['beam', 'aimed', 'spiral', 'charge'] },
    { k: 'shadow', ic: '👻', n: ['ملك الضل', 'The Shadow King'], c: '#a855f7', c2: '#3b0764', atk: ['aimed', 'mines', 'beam', 'spiral'] },
    { k: 'mecha', ic: '🤖', n: ['الميكا', 'The Mecha'], c: '#ef4444', c2: '#450a0a', atk: ['charge', 'beam', 'ring', 'mines'] }
  ];
  var ROMAN = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  var CAIRO = 2 * 36e5;   // Egypt is UTC+2 in December–April; close enough for whole days
  function cairoDate(t) { return new Date(t + CAIRO); }   // read with getUTC*
  function firstFriday(y, m) { var d = new Date(Date.UTC(y, m, 1)); while (d.getUTCDay() !== 5) d.setUTCDate(d.getUTCDate() + 1); return d.getTime() - CAIRO; }
  // the 9/12 update: the giant virus for two full days (9 and 10 Dec — the only days a platinum medal exists),
  // then one extra event a day on 11/12 and 12/12. After that a new boss every month (first Friday, 3 days).
  var SPECIAL = [
    { k: 0, id: 'virus', s: '2026-12-09', e: '2026-12-11', tag: ['', ''] },
    { k: 1, id: 'kraken912', s: '2026-12-11', e: '2026-12-12', tag: ['حدث 11/12: ', 'Event 11/12: '] },
    { k: 3, id: 'dragon912', s: '2026-12-12', e: '2026-12-13', tag: ['حدث 12/12: ', 'Event 12/12: '] }
  ];
  var NS = SPECIAL.length;
  function boss(i) {
    var kind, s, e, lvl, id, tag = ['', ''];
    if (i < NS) { var sp = SPECIAL[i]; kind = KINDS[sp.k]; s = Date.parse(sp.s + 'T00:00:00+02:00'); e = Date.parse(sp.e + 'T00:00:00+02:00'); lvl = 1; id = sp.id; tag = sp.tag; }
    else { var j = i - NS + 1; kind = KINDS[j % KINDS.length]; lvl = 1 + Math.floor(j / KINDS.length); var y = 2027 + Math.floor((j - 1) / 12), m = (j - 1) % 12; s = firstFriday(y, m); e = s + 3 * 864e5; id = kind.k + (lvl > 1 ? lvl : ''); }
    var lv = lvl > 1 ? (ROMAN[lvl - 1] || String(lvl)) : '';
    return { i: i, id: id, kind: kind.k, ic: kind.ic, c: kind.c, c2: kind.c2, atk: kind.atk, lvl: lvl, platinum: i === 0,
      name: [tag[0] + kind.n[0] + (lv ? ' ' + lv : ''), tag[1] + kind.n[1] + (lv ? ' ' + lv : '')], s: s, e: e };
  }
  function forced() { try { return localStorage.getItem('ds_dec9_force') === '1' || localStorage.getItem('ds_boss_force') === '1' || localStorage.getItem('ds_timer_off') === '1'; } catch (e) { return false; } }
  // the boss whose event is on now, or null
  function live(now) {
    now = now || Date.now();
    if (forced()) return boss(0);
    for (var i = 0; i < 400; i++) { var b = boss(i); if (now < b.s) return null; if (now < b.e) return b; }
    return null;
  }
  function past(now) { now = now || Date.now(); var out = []; for (var i = 0; i < 400; i++) { var b = boss(i); if (b.e > now) break; out.push(b); } return out; }
  function next(now) { now = now || Date.now(); for (var i = 0; i < 400; i++) { var b = boss(i); if (b.s > now) return b; } return null; }
  function isReplayDay(now) { return cairoDate(now || Date.now()).getUTCDate() === 4; }
  function nextReplay(now) { var d = cairoDate(now || Date.now()); var y = d.getUTCFullYear(), m = d.getUTCMonth(); if (d.getUTCDate() >= 4) m++; return Date.UTC(y, m, 4) - CAIRO; }
  // can boss b be played right now? 'live' (its event), 'replay' (the 4th), or false
  function open(b, now) { now = now || Date.now(); if (forced()) return 'live'; if (now >= b.s && now < b.e) return 'live'; if (now >= b.e && isReplayDay(now)) return 'replay'; return false; }
  function byId(id) { var x = /^([a-z]+)\d{4}$/.exec(id || ''); if (x && EXTRA[x[1]]) { var E = EXTRA[x[1]]; return { id: id, kind: E.kind, ic: E.ic, c: E.c, c2: E.c2, name: E.name, url: E.url }; } for (var i = 0; i < 400; i++) { var b = boss(i); if (b.id === id) return b; if (b.s > Date.now() + 400 * 864e5) break; } return null; }
  var MEDAL = { platinum: { ic: '💠', n: ['بلاتينيوم', 'Platinum'], bg: 'linear-gradient(135deg,#e0f2fe,#a5b4fc,#f0abfc)', fg: '#1e1b4b' },
    gold: { ic: '🥇', n: ['ذهبية', 'Gold'], bg: 'linear-gradient(135deg,#fde68a,#f59e0b)', fg: '#422006' },
    rusty: { ic: '🟤', n: ['مصدية', 'Rusty'], bg: 'linear-gradient(135deg,#b45309,#78350f,#57534e)', fg: '#fff7ed' },
    // V04: Thursday respawns give silver / bronze; red gold = the honour medal (100 gold medals), as rare as platinum
    silver: { ic: '🥈', n: ['فضية', 'Silver'], bg: 'linear-gradient(135deg,#f1f5f9,#94a3b8)', fg: '#0f172a' },
    bronze: { ic: '🥉', n: ['برونزية', 'Bronze'], bg: 'linear-gradient(135deg,#fdba74,#9a3412)', fg: '#fff7ed' },
    redgold: { ic: '🏵️', n: ['الذهب الأحمر', 'Red gold'], bg: 'linear-gradient(135deg,#fecaca,#dc2626,#f59e0b)', fg: '#450a0a' } };
  // event bosses that live on their own page (not in the monthly calendar)
  var EXTRA = { gunner: { kind: 'gunner', ic: '🕴️', c: '#f8fafc', c2: '#0a0612', name: ['القنّاص الأسود', 'Shadow Gunner'], url: 'games/boss/gunner.html' } };
  window.DSBoss = { boss: boss, live: live, past: past, next: next, open: open, byId: byId, isReplayDay: isReplayDay, nextReplay: nextReplay, MEDAL: MEDAL, KINDS: KINDS, EXTRA: EXTRA };
})();
