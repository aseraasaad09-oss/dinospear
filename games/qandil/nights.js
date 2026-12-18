/* ليالي قنديل · nights V01 — how hard each night of each part is (AI level 0..20 per puppet). */
(function () {
  'use strict';
  var E = window.QE, S = window.QS, D = window.QD;
  var rnd = E.rnd, pick = E.pick, T = E.T;
  var N = window.QN = {};

  /* ---------- part 1: the workshop ---------- */
  var P1 = [
    { zahra: 2, bahloul: 1, mismar: 0, safeeha: 0 },
    { zahra: 4, bahloul: 3, mismar: 2, safeeha: 2 },
    { zahra: 6, bahloul: 5, mismar: 4, safeeha: 4 },
    { zahra: 9, bahloul: 8, mismar: 7, safeeha: 6 },
    { zahra: 12, bahloul: 11, mismar: 10, safeeha: 9 }
  ];
  function p1chars(L) {
    var routes = [[['stage', 'bench', 'whall', 'wdoor'], 'L'], [['stage', 'store', 'ehall', 'edoor'], 'R']];
    function zroute(ch) { var r = pick(routes); ch.path = r[0]; ch.entry = r[1]; }
    var z = { id: 'zahra', lvl: L.zahra, iv: 4.4, doorWait: 3, back: 0, path: routes[0][0], entry: 'L',
      onRetreat: function (ch) { zroute(ch); ch.i = 0; },
      onMove: function (ch) { if (/hall/.test(ch.path[ch.i])) S.play('step', ch.entry === 'L' ? -.7 : .7); },
      onDoor: function (ch) { S.play('rustle', ch.entry === 'L' ? -.9 : .9); } };
    zroute(z);
    return [z,
      { id: 'bahloul', lvl: L.bahloul, iv: 5.2, doorWait: 3.4, back: 0, path: ['stage', 'store', 'ehall', 'edoor'], entry: 'R',
        onMove: function (ch) { if (ch.i === 2) S.play('step', .7); },
        onDoor: function () { S.play('drum', .9); } },
      { id: 'mismar', lvl: L.mismar, iv: 6.8, doorWait: 4.5, back: 1, path: ['stage', 'furnace', 'whall', 'wdoor'], entry: 'L',
        onMove: function (ch) { S.play('heavy', -.6); },
        onDoor: function () { S.play('heavy', -.95); },
        doorTick: function (ch, dt) { var d = E.getSys('doors'); ch.bt = (ch.bt || 0) - dt; if (d && d.L && ch.bt <= 0) { ch.bt = 1.1; S.play('bang', -.95); E.G.power = Math.max(0, E.G.power - 1.5); E.G.shake = 5; } } }
    ];
  }
  N.p1 = function (n, custom) {
    var L = custom || P1[n - 1];
    return { part: 1, night: custom ? 6 : n, rooms: 'p1', drain: .08 + n * .005, drone: 49, outChar: 'mismar',
      systems: ['doors', ['still', { lvl: L.safeeha }], 'cams'], chars: p1chars(L), custom: !!custom };
  };

  /* ---------- part 2: the grand stage ---------- */
  var P2 = [
    { zahra2: 3, bahloul2: 0, tartour: 2, prompter: 2, twins: 0 },
    { zahra2: 5, bahloul2: 4, tartour: 3, prompter: 4, twins: 3 },
    { zahra2: 7, bahloul2: 6, tartour: 5, prompter: 6, twins: 6 },
    { zahra2: 10, bahloul2: 9, tartour: 8, prompter: 8, twins: 9 },
    { zahra2: 13, bahloul2: 12, tartour: 11, prompter: 11, twins: 12 }
  ];
  function hallWait(ch) { return Math.max(3.2, 6.5 - ch.lvl * .13); }
  N.p2 = function (n, custom) {
    var L = custom || P2[n - 1];
    return { part: 2, night: custom ? 6 : n, rooms: 'p2', drain: .055 + n * .004, drone: 58, outChar: 'tartour',
      systems: ['booth', ['cams', { hoist: ['stage', 'aisleL', 'aisleR'] }], ['prompter', { lvl: L.prompter }], ['twins', { lvl: L.twins }]],
      chars: [
        { id: 'zahra2', lvl: L.zahra2, iv: 5, back: 0, path: ['rafters', 'stage', 'aisleL', 'corridor'], entry: 'win', hoist: ['stage', 'aisleL'], doorWait: hallWait,
          onMove: function (ch) { if (ch.i === 1) S.play('hoist'); if (ch.i === 3) S.play('step', 0); } },
        { id: 'bahloul2', lvl: L.bahloul2, iv: 6, back: 0, path: ['rafters', 'stage', 'aisleR', 'corridor'], entry: 'win', hoist: ['stage', 'aisleR'], doorWait: hallWait,
          onMove: function (ch) { if (ch.i === 3) S.play('drum', 0); } },
        { id: 'tartour', lvl: L.tartour, iv: 6.5, back: 0, path: ['dressing', 'lobby', 'corridor'], entry: 'win', doorWait: hallWait,
          onMove: function (ch) { S.play('step', .5); } }
      ], custom: !!custom };
  };

  /* ---------- part 3: the vault below ---------- */
  var P3 = [
    { diver: 3, hands: 0, bobbin: 0, water: .3 },
    { diver: 5, hands: 3, bobbin: 2, water: .34 },
    { diver: 7, hands: 5, bobbin: 4, water: .38 },
    { diver: 9, hands: 8, bobbin: 7, water: .42 },
    { diver: 12, hands: 11, bobbin: 10, water: .46 }
  ];
  var NEED3 = [2, 2, 3, 3, 4];
  N.p3 = function (n, custom) {
    var L = custom || P3[n - 1];
    var sides = ['L', 'T', 'R'], pan = { L: -.8, T: 0, R: .8 };
    function pickSide(ch) { ch.entry = pick(sides); }
    var dv = { id: 'diver', lvl: L.diver, iv: 5.2, back: 0, path: ['deep', 'tunnel', 'near', 'hatch'], entry: 'L', doorWait: function (ch) { return Math.max(2.6, 4.2 - ch.lvl * .07); },
      onRetreat: function (ch) { pickSide(ch); },
      onMove: function (ch) { if (ch.i >= 2) S.play('bubbles', pan[ch.entry]); },
      onDoor: function (ch) { S.play('bubbles', pan[ch.entry]); S.play('heavy', pan[ch.entry]); } };
    pickSide(dv);
    return { part: 3, night: custom ? 6 : n, drain: .07 + n * .004, drone: 41, outChar: 'diver', label: T(D.vault[Math.min(n, 5) - 1].n),
      systems: [['vault', { n: n, water: L.water || .4, hands: L.hands, bobbin: L.bobbin, need: custom ? 3 : NEED3[n - 1] }]],
      chars: [dv], custom: !!custom };
  };

  /* ---------- part 4: the ruins ---------- */
  var P4 = [
    { rammad: 2, bahloulC: 2, zahraG: 0 },
    { rammad: 4, bahloulC: 3, zahraG: 3 },
    { rammad: 6, bahloulC: 5, zahraG: 5 },
    { rammad: 9, bahloulC: 8, zahraG: 7 },
    { rammad: 12, bahloulC: 11, zahraG: 10 }
  ];
  N.p4 = function (n, custom) {
    var L = custom || P4[n - 1];
    function mk(id, lvl, iv, path, extra) { return Object.assign({ id: id, lvl: lvl, iv: iv, back: 0, path: path, entry: 'cart', doorWait: function (ch) { return Math.max(3, 5 - ch.lvl * .08); } }, extra || {}); }
    return { part: 4, night: custom ? 6 : n, drain: .06 + n * .004, drone: 46, outChar: 'rammad', powerName: ['البطارية', 'Battery'],
      side: { col: ['#1a0a06', '#2a120a'] },
      systems: [['ruins', { n: n }]],
      chars: [
        mk('rammad', L.rammad, 5.6, ['stairs', 'pit', 'hallR', 'cart'], { speed: function () { var r = E.getSys('ruins'); return 1 + (r ? r.heat / 70 : 0); }, onMove: function (ch) { var r = E.getSys('ruins'); if (r && Math.random() < .5) r.ignite(E.G, ch.path[ch.i] === 'cart' ? 'hallR' : ch.path[ch.i]); S.play('fire'); } }),
        mk('bahloulC', L.bahloulC, 6, ['stage', 'pit', 'hallL', 'cart'], { onMove: function () { S.play('drum', -.3); } }),
        mk('zahraG', L.zahraG, 5, ['wardrobe', 'stalls', 'foyer', 'hallL', 'cart'], { onMove: function () { S.play('rustle', -.6); } })
      ], custom: !!custom };
  };

  N.levels = { p1: P1, p2: P2, p3: P3, p4: P4 };
  N.ready = { 1: true, 2: true, 3: true, 4: true };
  var SECRET = {
    1: ['ورا الكشاف لقيت رسمة طفلة ماسكة قطة صفيح.', 'Behind the lamp you find a child’s drawing of a girl holding a tin cat.'],
    2: ['تحت الكابينة تذكرة قديمة مكتوب عليها: «كرسي 0».', 'Under the booth lies an old ticket that reads: "Seat 0".'],
    3: ['في الميه طافي زرار نحاس عليه حرف «أ».', 'A brass button floats in the water, stamped with the letter "A".'],
    4: ['في الرماد فانوس ورق صغير لسه سليم.', 'In the ashes sits a small paper lantern, still whole.']
  };
  N.make = function (part, night, custom) {
    var f = N['p' + part], cfg = f ? f(night, custom) : null;
    if (cfg && SECRET[part]) cfg.secret = { id: 'p' + part, side: part % 2 ? 'L' : 'R', msg: SECRET[part] };
    return cfg;
  };
})();
