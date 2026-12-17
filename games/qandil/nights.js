/* ليالي قنديل · nights V01 — how hard each night of each part is (AI level 0..20 per puppet). */
(function () {
  'use strict';
  var E = window.QE, S = window.QS, D = window.QD;
  var rnd = E.rnd, pick = E.pick;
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

  N.levels = { p1: P1, p2: P2 };
  N.ready = { 1: true, 2: true, 3: false, 4: false, 5: false };
  N.make = function (part, night, custom) { var f = N['p' + part]; return f ? f(night, custom) : null; };
})();
