/* WILD WORLD ZOMBIE V01 — the rules: wanderer, the Greens, animals, noise, loot, needs, day and night,
   rain, the hawk, crafting, camp pieces and the Green Storm. No drawing here (r3d.js draws, main.js asks). */
(function (G) {
  var D = G.WWZ_DATA, WG = G.WWZ_WORLD, IT = D.ITEMS;
  var DAYLEN = 360; // seconds for one full day (day + night)
  function dist(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
  function angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return Math.abs(d); }

  function create(opt) {
    var seed = opt.seed >>> 0, H = D.hero(opt.hero), M = H.mod;
    var W = WG.gen(seed);
    var S = {
      seed: seed, hero: H.id, W: W, t: 0, day: 1, tod: 0.3, uid: 1, kills: 0,
      rain: 0, rainCd: 90, over: null, ev: [], noises: [], ghost: null,
      p: { x: 0, z: 2, face: Math.PI, hp: M.hp || 100, hpMax: M.hp || 100, food: 85, water: 85, sta: 100, inf: 0, inv: [], hand: -1, cd: 0, act: 0, hurt: 0, noise: 0, run: 0, moving: 0, search: null, regen: 0 },
      zs: [], an: [], builds: [], drops: [], arrows: [], hawk: { cd: 0, t: 0, x: 0, z: 0, lx: 0, lz: 0 },
      camp: { x: 0, z: 0 }, horde: null, spawnT: 0, anT: 0, best: 0, saveT: 0
    };
    S.mod = M;
    // starting kit: a little food and water, then the wanderer's own things
    add(S, 'water', 1); add(S, 'bread', 1); add(S, 'cloth', 2);
    (M.start || []).forEach(function (s) { add(S, s[0], s[1]); });
    autoHand(S);
    // a small camp fire waits near where you start
    S.builds.push({ id: S.uid++, piece: 'fire', x: 0, z: -2, hp: 9999, fuel: 300 });
    if (opt.save) load(S, opt.save);
    return S;
  }

  // ---------- bag ----------
  function weight(S) { var w = 0; S.p.inv.forEach(function (e) { w += IT[e.id].w * e.n; }); return Math.round(w * 10) / 10; }
  function carry(S) { var b = 0; S.p.inv.forEach(function (e) { if (IT[e.id].kind === 'bag') b = Math.max(b, IT[e.id].carry); }); return 20 + (S.mod.carry || 0) + b; }
  function count(S, id) { var n = 0; S.p.inv.forEach(function (e) { if (e.id === id) n += e.n; }); return n; }
  function add(S, id, n, dur, force) {
    var it = IT[id]; if (!it) return n;
    var room = force ? 1e9 : Math.floor((carry(S) - weight(S) + 1e-6) / Math.max(0.05, it.w));
    var k = Math.min(n, Math.max(0, room)); if (k <= 0) return n;
    if (it.dur) { for (var i = 0; i < k; i++) S.p.inv.push({ id: id, n: 1, dur: dur || it.dur }); }
    else { var e = S.p.inv.filter(function (x) { return x.id === id; })[0]; if (e) e.n += k; else S.p.inv.push({ id: id, n: k }); }
    return n - k;
  }
  function take(S, id, n) {
    for (var i = S.p.inv.length - 1; i >= 0 && n > 0; i--) {
      var e = S.p.inv[i]; if (e.id !== id) continue;
      var k = Math.min(n, e.n); e.n -= k; n -= k;
      if (e.n <= 0) { var held = S.p.hand >= 0 ? S.p.inv[S.p.hand] : null; S.p.inv.splice(i, 1); S.p.hand = held ? S.p.inv.indexOf(held) : -1; }
    }
  }
  function autoHand(S) {
    if (S.p.hand >= 0 && S.p.inv[S.p.hand]) return;
    var best = -1, bd = 0;
    S.p.inv.forEach(function (e, i) { var it = IT[e.id]; if ((it.kind === 'weapon' || it.kind === 'ranged') && (it.dmg || 0) > bd) { bd = it.dmg; best = i; } });
    S.p.hand = best;
  }
  function held(S) { var e = S.p.hand >= 0 ? S.p.inv[S.p.hand] : null; return e ? e : null; }

  function useItem(S, i) {
    var e = S.p.inv[i]; if (!e) return; var it = IT[e.id], p = S.p;
    if (it.kind === 'weapon' || it.kind === 'ranged') { p.hand = p.hand === i ? -1 : i; return; }
    if (it.kind === 'food' || it.kind === 'drink' || it.kind === 'med') {
      if (it.food) p.food = Math.min(100, p.food + it.food);
      if (it.water) p.water = Math.max(0, Math.min(100, p.water + it.water));
      if (it.heal) p.hp = Math.min(p.hpMax, p.hp + it.heal * (it.kind === 'med' ? (S.mod.heal || 1) : 1));
      if (it.inf) p.inf = Math.max(0, Math.min(100, p.inf + it.inf * (it.inf > 0 ? (S.mod.inf || 1) : 1)));
      take(S, e.id, 1); S.ev.push(['sfx', it.kind === 'med' ? 'heal' : 'eat']);
    }
    if (it.kind === 'build') { S.ghost = { piece: it.piece, item: e.id, x: p.x, z: p.z }; }
  }
  function dropItem(S, i) {
    var e = S.p.inv[i]; if (!e) return; var hd = held(S);
    S.p.inv.splice(i, 1); S.p.hand = hd && hd !== e ? S.p.inv.indexOf(hd) : -1;
    putDrop(S, S.p.x + Math.sin(S.p.face) * 0.8, S.p.z + Math.cos(S.p.face) * 0.8, [e]);
  }
  function putDrop(S, x, z, items) {
    var d = S.drops.filter(function (o) { return Math.hypot(o.x - x, o.z - z) < 1.2; })[0];
    if (!d) { d = { id: S.uid++, x: x, z: z, items: [] }; S.drops.push(d); }
    items.forEach(function (e) { d.items.push({ id: e.id, n: e.n, dur: e.dur }); });
  }

  // ---------- crafting ----------
  function nearFire(S, r) { return S.builds.some(function (b) { return b.piece === 'fire' && b.fuel > 0 && dist(b, S.p) < (r || 4); }); }
  function canCraft(S, rc) { for (var k in rc.need) if (count(S, k) < rc.need[k]) return false; return !rc.fire || nearFire(S); }
  function craft(S, idx) {
    var rc = D.RECIPES[idx]; if (!rc || !canCraft(S, rc)) return false;
    for (var k in rc.need) take(S, k, rc.need[k]);
    var left = add(S, rc.out, rc.n);
    if (left) putDrop(S, S.p.x, S.p.z, [{ id: rc.out, n: left, dur: IT[rc.out].dur }]);
    autoHand(S); S.ev.push(['sfx', 'craft']); S.ev.push(['toast', 'got', rc.out]);
    return true;
  }

  // ---------- camp pieces ----------
  function ghostSpot(S) {
    var g = S.ghost; if (!g) return null; var p = S.p;
    var gx = Math.round((p.x + Math.sin(p.face) * 2.2) / 2) * 2, gz = Math.round((p.z + Math.cos(p.face) * 2.2) / 2) * 2;
    g.x = gx; g.z = gz; g.ok = !blockedAt(S, gx, gz, 1.0, true) && !S.W.isWater(gx, gz) && Math.hypot(gx - p.x, gz - p.z) > 0.9;
    return g;
  }
  function place(S) {
    var g = ghostSpot(S); if (!g || !g.ok || count(S, g.item) < 1) return false;
    take(S, g.item, 1);
    var P = D.PIECES[g.piece];
    var b = { id: S.uid++, piece: g.piece, x: g.x, z: g.z, hp: P.hp, max: P.hp };
    if (g.piece === 'fire') b.fuel = 300;
    if (g.piece === 'chest') b.store = [];
    if (g.piece === 'barrel') b.water = 1;
    S.builds.push(b); S.ev.push(['sfx', 'build']);
    if (count(S, g.item) < 1) S.ghost = null;
    return true;
  }

  // ---------- collision ----------
  var tmpNear = [];
  function blockedAt(S, x, z, r, withBuilds) {
    var list = S.W.near(x, z, tmpNear);
    for (var i = 0; i < list.length; i++) { var o = list[i]; if (!o.solid || o.stump) continue; if (o.r != null && o.w == null) { if (Math.hypot(o.x - x, o.z - z) < o.r + r) return true; } else if (Math.abs(o.x - x) < o.w / 2 + r && Math.abs(o.z - z) < o.d / 2 + r) return true; }
    if (withBuilds) for (var j = 0; j < S.builds.length; j++) { var b = S.builds[j]; if (Math.abs(b.x - x) < 1 + r && Math.abs(b.z - z) < 1 + r) return true; }
    return false;
  }
  // push a moving circle out of the world; returns the camp piece it bumped, if any
  function collide(S, o, r, isZ) {
    var list = S.W.near(o.x, o.z, tmpNear), hit = null;
    for (var i = 0; i < list.length; i++) {
      var q = list[i]; if (!q.solid || q.stump) continue;
      if (q.r != null && q.w == null) { var dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz), m = q.r + r; if (d < m && d > 1e-4) { o.x = q.x + dx / d * m; o.z = q.z + dz / d * m; } }
      else pushBox(o, q.x, q.z, q.w / 2 + r, q.d / 2 + r);
    }
    for (var j = 0; j < S.builds.length; j++) {
      var b = S.builds[j], P = D.PIECES[b.piece]; if (!P.solid) continue;
      if (P.gate && !isZ) continue; // you walk through your gate, the Greens don't
      if (pushBox(o, b.x, b.z, 1 + r, 1 + r)) hit = b;
    }
    var B = S.W.bound; o.x = Math.max(-B, Math.min(B, o.x)); o.z = Math.max(-B, Math.min(B, o.z));
    return hit;
  }
  function pushBox(o, bx, bz, hw, hd) {
    var dx = o.x - bx, dz = o.z - bz; if (Math.abs(dx) >= hw || Math.abs(dz) >= hd) return false;
    var px = hw - Math.abs(dx), pz = hd - Math.abs(dz);
    if (px < pz) o.x = bx + Math.sign(dx || 1) * hw; else o.z = bz + Math.sign(dz || 1) * hd;
    return true;
  }

  // ---------- spawning ----------
  function isNight(S) { return S.tod < 0.2 || S.tod >= 0.8; }
  function stormNight(S) { return S.day % 5 === 0 && isNight(S) && S.tod >= 0.8 || (S.day % 5 === 1 && S.day > 1 && S.tod < 0.2); }
  function lightAt(S, x, z) { for (var i = 0; i < S.builds.length; i++) { var b = S.builds[i]; if (b.piece === 'fire' && b.fuel > 0 && Math.hypot(b.x - x, b.z - z) < D.PIECES.fire.light) return true; } return false; }
  function spawnZ(S, type, x, z, horde) {
    var Z = D.ZOMB[type];
    var mult = 1 + Math.min(1.5, (S.day - 1) * 0.06);
    var o = { uid: S.uid++, type: type, x: x, z: z, face: Math.random() * 6.28, hp: Z.hp * mult, max: Z.hp * mult, st: 0, tx: x, tz: z, down: 0, cd: 0, hurt: 0, anim: 'idle', wt: 0, alertT: 0, horde: horde ? 1 : 0, dis: 0, hitB: 0 };
    S.zs.push(o); return o;
  }
  function pickType(S, x, z) {
    var n = isNight(S), r = Math.random(), b = S.W.biome(x, z);
    if (b === 'swamp' && r < 0.3) return 'diver';
    if (n && r < 0.3) return 'jumper';
    if (r < 0.38) return 'whistler';
    if (r < 0.46) return 'bloater';
    if (S.rain > 0 && r < 0.6) return 'jumper';
    return 'walker';
  }
  function spawnAround(S, dt) {
    S.spawnT -= dt; if (S.spawnT > 0) return; S.spawnT = 1.2;
    var p = S.p, want = (isNight(S) ? 14 : 6) + (S.rain > 0 ? 4 : 0) + Math.min(14, Math.floor(S.day * 1.5)); // the first days are calmer
    var free = S.zs.filter(function (z) { return !z.horde; }).length;
    if (free < want) {
      for (var t = 0; t < 8; t++) {
        var a = Math.random() * 6.28, d = 30 + Math.random() * 22, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
        if (Math.abs(x) > S.W.bound - 2 || Math.abs(z) > S.W.bound - 2) continue;
        if (blockedAt(S, x, z, 0.6, true) || lightAt(S, x, z) || Math.hypot(x - S.camp.x, z - S.camp.z) < 14) continue;
        var ty = pickType(S, x, z); if (ty === 'diver' && !S.W.isWater(x, z) && S.W.biome(x, z) !== 'swamp') ty = 'walker';
        spawnZ(S, ty, x, z); break;
      }
    }
    for (var i = S.zs.length - 1; i >= 0; i--) { var o = S.zs[i]; if (!o.horde && Math.hypot(o.x - p.x, o.z - p.z) > 80) S.zs.splice(i, 1); }
    // animals by day
    S.anT -= 1.2;
    if (S.anT <= 0) {
      S.anT = 6;
      if (S.an.length < (isNight(S) ? 3 : 8)) {
        var aa = Math.random() * 6.28, ad = 26 + Math.random() * 25, ax = p.x + Math.cos(aa) * ad, az = p.z + Math.sin(aa) * ad, bb = S.W.biome(ax, az);
        if (!blockedAt(S, ax, az, 0.6) && !S.W.isWater(ax, az) && Math.abs(ax) < S.W.bound - 2 && Math.abs(az) < S.W.bound - 2) {
          var k = bb === 'desert' ? 'rabbit' : bb === 'swamp' || bb === 'hills' ? (Math.random() < 0.6 ? 'boar' : 'rabbit') : (Math.random() < 0.5 ? 'deer' : Math.random() < 0.6 ? 'rabbit' : 'boar');
          var A = D.ANIM[k]; S.an.push({ uid: S.uid++, type: k, x: ax, z: az, face: 0, hp: A.hp, st: 0, tx: ax, tz: az, wt: 0, cd: 0, hurt: 0, anim: 'idle' });
        }
      }
      for (var j = S.an.length - 1; j >= 0; j--) if (Math.hypot(S.an[j].x - p.x, S.an[j].z - p.z) > 85) S.an.splice(j, 1);
    }
  }
  function startHorde(S) {
    var n = 10 + Math.floor(S.day * 1.4);
    S.horde = { left: n, t: 0, day: S.day };
    S.ev.push(['toast', 'stormNow']); S.ev.push(['sfx', 'horn']);
  }
  function hordeStep(S, dt) {
    var h = S.horde; if (!h) return;
    h.t -= dt; if (h.left <= 0 || h.t > 0) return; h.t = 2.2;
    for (var k = 0; k < 3 && h.left > 0; k++) {
      var a = Math.random() * 6.28, d = 38 + Math.random() * 8, x = S.camp.x + Math.cos(a) * d, z = S.camp.z + Math.sin(a) * d;
      x = Math.max(-S.W.bound + 2, Math.min(S.W.bound - 2, x)); z = Math.max(-S.W.bound + 2, Math.min(S.W.bound - 2, z));
      if (blockedAt(S, x, z, 0.6, true)) continue;
      var r = Math.random(), ty = S.day >= 10 && r < 0.12 ? 'brute' : r < 0.4 ? 'jumper' : r < 0.5 ? 'bloater' : 'walker';
      var o = spawnZ(S, ty, x, z, 1); o.st = 1; o.tx = S.camp.x; o.tz = S.camp.z; h.left--;
    }
  }

  // ---------- noise ----------
  function noise(S, x, z, r) { S.noises.push([x, z, r]); }

  // ---------- combat ----------
  function damageZ(S, o, dmg, fromX, fromZ, push) {
    o.hp -= dmg; o.hurt = 0.25; o.st = 2; o.alertT = 8;
    var dx = o.x - fromX, dz = o.z - fromZ, d = Math.hypot(dx, dz) || 1; o.x += dx / d * (push || 0.3); o.z += dz / d * (push || 0.3);
    S.ev.push(['fx', 'blood', o.x, o.z]);
    if (o.hp <= 0) killZ(S, o);
  }
  function killZ(S, o) {
    var i = S.zs.indexOf(o); if (i < 0) return; S.zs.splice(i, 1); S.kills++;
    S.ev.push(['fx', 'die', o.x, o.z, o.type]); S.ev.push(['sfx', 'die']);
    if (D.ZOMB[o.type].gas) { S.ev.push(['fx', 'gas', o.x, o.z]); S.gas = (S.gas || []); S.gas.push({ x: o.x, z: o.z, t: 6 }); }
    if (Math.random() < 0.18) { var L = ['cloth', 'scrap', 'bandage', 'can', 'water', 'pills']; putDrop(S, o.x, o.z, [{ id: L[Math.floor(Math.random() * L.length)], n: 1 }]); }
  }
  function damageA(S, a, dmg, fromX, fromZ) {
    a.hp -= dmg; a.hurt = 0.25; a.st = 2; a.cd = 0.4;
    if (a.hp <= 0) { S.an.splice(S.an.indexOf(a), 1); var A = D.ANIM[a.type]; putDrop(S, a.x, a.z, A.drop.map(function (d) { return { id: d[0], n: d[1] }; })); S.ev.push(['fx', 'die', a.x, a.z, a.type]); }
  }
  function wear(S, e) {
    if (!e || !e.dur) return; e.dur -= S.mod.wear || 1;
    if (e.dur <= 0) { S.ev.push(['toast', 'broke', e.id]); var i = S.p.inv.indexOf(e); S.p.inv.splice(i, 1); S.p.hand = -1; autoHand(S); }
  }
  function aimTarget(S, range, cone) {
    var p = S.p, best = null, bs = 1e9;
    S.zs.concat(S.an).forEach(function (o) {
      var d = Math.hypot(o.x - p.x, o.z - p.z); if (d > range) return;
      var a = Math.atan2(o.x - p.x, o.z - p.z), ad = angDiff(a, p.face); if (ad > cone) return;
      var s = d + ad * 3; if (s < bs) { bs = s; best = o; }
    });
    return best;
  }
  function hit(S) {
    var p = S.p; if (p.cd > 0 || S.over) return;
    var e = held(S), it = e ? IT[e.id] : { dmg: 7, reach: 1.15, cd: 0.45, noise: 3 };
    if (it.kind === 'ranged') {
      if (count(S, it.ammo) < 1) { S.ev.push(['toast', 'noAmmo']); p.cd = 0.4; return; }
      var tg = aimTarget(S, it.range, 0.6); if (tg) p.face = Math.atan2(tg.x - p.x, tg.z - p.z);
      take(S, it.ammo, 1);
      S.arrows.push({ x: p.x + Math.sin(p.face) * 0.6, z: p.z + Math.cos(p.face) * 0.6, vx: Math.sin(p.face) * 28, vz: Math.cos(p.face) * 28, life: it.range / 28, dmg: it.dmg });
      p.cd = it.cd; p.act = 0.3; noise(S, p.x, p.z, it.noise * 1.5); wear(S, e); S.ev.push(['sfx', 'bow']); return;
    }
    var tg2 = aimTarget(S, it.reach * 1.9, 1.2); if (tg2) p.face = Math.atan2(tg2.x - p.x, tg2.z - p.z);
    p.cd = it.cd; p.act = 0.25;
    var weak = p.sta < 8 ? 0.5 : 1, mel = (S.mod.melee || 1) * weak, any = false;
    S.zs.slice().forEach(function (o) {
      var d = Math.hypot(o.x - p.x, o.z - p.z); if (d > it.reach + 0.4) return;
      if (angDiff(Math.atan2(o.x - p.x, o.z - p.z), p.face) > 0.95) return;
      damageZ(S, o, it.dmg * mel * (o.down > 0 ? 2.6 : 1), p.x, p.z, 0.25 * (it.push || 1)); any = true;
    });
    S.an.slice().forEach(function (a) {
      var d = Math.hypot(a.x - p.x, a.z - p.z); if (d > it.reach + 0.5) return;
      if (angDiff(Math.atan2(a.x - p.x, a.z - p.z), p.face) > 0.95) return;
      damageA(S, a, it.dmg * mel, p.x, p.z); any = true;
    });
    if (!any) { // chop a tree or break a rock in front of you
      var fx = p.x + Math.sin(p.face) * 1.1, fz = p.z + Math.cos(p.face) * 1.1, list = S.W.near(fx, fz, tmpNear);
      for (var i = 0; i < list.length; i++) {
        var o2 = list[i]; if ((o2.kind !== 'tree' && o2.kind !== 'rock') || o2.stump) continue;
        if (Math.hypot(o2.x - fx, o2.z - fz) > o2.r + 0.9) continue;
        if (o2.kind === 'tree') { var axe = e && IT[e.id].chop; var got = axe ? 'wood' : 'stick', n = axe ? 1 : (Math.random() < 0.6 ? 1 : 0); if (n) gain(S, got, n); o2.hp -= axe ? 1 : 0.5; if (o2.hp <= 0) { o2.stump = 1; gain(S, 'stick', 2); } S.ev.push(['fx', 'chop', o2.x, o2.z]); S.ev.push(['sfx', 'chop']); }
        else { var ns = e && (IT[e.id].chop || e.id === 'pipe') ? 2 : 1; gain(S, 'stone', ns); o2.hp -= 1; if (o2.hp <= 0) o2.stump = 1; S.ev.push(['fx', 'rock', o2.x, o2.z]); S.ev.push(['sfx', 'rock']); }
        any = true; break;
      }
    }
    noise(S, p.x, p.z, it.noise * (any ? 2 : 1.2) * (S.mod.noise || 1) + 2);
    if (any) wear(S, e); S.ev.push(['sfx', any ? 'hit' : 'swing']);
  }
  function gain(S, id, n) { var left = add(S, id, n); if (left) { putDrop(S, S.p.x, S.p.z, [{ id: id, n: left }]); S.ev.push(['toast', 'full']); } else S.ev.push(['toast', 'got', id, n]); }
  function shove(S) {
    var p = S.p; if (p.cd > 0 || p.sta < 6 || S.over) return;
    p.cd = 0.55; p.act = 0.25; p.sta -= 12 / (S.mod.sta || 1) * 0.8;
    S.zs.forEach(function (o) {
      var d = Math.hypot(o.x - p.x, o.z - p.z); if (d > 1.8) return;
      if (angDiff(Math.atan2(o.x - p.x, o.z - p.z), p.face) > 1.1) return;
      var dx = o.x - p.x, dz = o.z - p.z, dd = d || 1, big = o.type === 'brute';
      o.x += dx / dd * (big ? 0.4 : 1.3); o.z += dz / dd * (big ? 0.4 : 1.3); o.down = big ? 0.4 : 1.8; o.st = 2; o.alertT = 8; o.cd = Math.max(o.cd, 0.6);
    });
    noise(S, p.x, p.z, 4); S.ev.push(['sfx', 'shove']); S.ev.push(['fx', 'shove', p.x + Math.sin(p.face), p.z + Math.cos(p.face)]);
  }

  // ---------- use / interact ----------
  function nearest(S) {
    var p = S.p, best = null, bd = 1e9;
    function c(o, k, r) { var d = Math.hypot(o.x - p.x, o.z - p.z); if (d < (r || 2) && d < bd) { best = { k: k, o: o }; bd = d; } }
    S.drops.forEach(function (o) { c(o, 'drop'); });
    S.W.conts.forEach(function (o) { if (!o.done || (o.items && o.items.length)) c(o, 'cont'); });
    S.builds.forEach(function (b) { if (b.piece === 'fire' && count(S, 'wood') > 0) c(b, 'fire', 2.6); else if (b.piece === 'chest') c(b, 'chest', 2.4); else if (b.piece === 'barrel' && b.water >= 1) c(b, 'barrel', 2.4); });
    S.W.bushes.forEach(function (o) { if (o.t <= 0) c(o, 'bush', 1.6); });
    if (!best && (S.W.isWater(p.x, p.z) || S.W.isWater(p.x + Math.sin(p.face) * 1.5, p.z + Math.cos(p.face) * 1.5))) best = { k: 'water', o: null };
    return best;
  }
  function use(S, hold, dt) {
    var p = S.p;
    if (!hold) { p.search = null; return null; }
    var n = nearest(S); if (!n) { p.search = null; return null; }
    if (n.k === 'cont' && !n.o.done) {
      if (!p.search || p.search.o !== n.o) p.search = { o: n.o, t: 0 };
      p.search.t += dt; if (p.search.t % 0.5 < dt) noise(S, p.x, p.z, 3);
      if (p.search.t >= 1.1) { n.o.done = 1; n.o.items = WG.roll(S.W, n.o); p.search = null; S.ev.push(['sfx', 'open']); return { open: 'cont', o: n.o }; }
      return { searching: p.search.t / 1.1 };
    }
    p.search = null;
    return { tap: n };
  }
  function interact(S, n) {
    var p = S.p; if (!n) return null;
    if (n.k === 'cont') return { open: 'cont', o: n.o };
    if (n.k === 'drop') return { open: 'drop', o: n.o };
    if (n.k === 'chest') return { open: 'chest', o: n.o };
    if (n.k === 'fire') { take(S, 'wood', 1); n.o.fuel = Math.min(900, n.o.fuel + 140); S.ev.push(['sfx', 'fire']); S.ev.push(['toast', 'addWood']); return null; }
    if (n.k === 'barrel') { var l = add(S, 'water', 1); if (!l) { n.o.water -= 1; S.ev.push(['toast', 'got', 'water', 1]); } else S.ev.push(['toast', 'full']); return null; }
    if (n.k === 'bush') {
      var b = n.o; b.t = 240;
      if (b.kind === 'berry') { gain(S, 'berry', 2 + Math.floor(Math.random() * 2)); if (Math.random() < 0.5) gain(S, 'stick', 1); }
      else if (b.kind === 'herb') gain(S, 'herb', 1 + Math.floor(Math.random() * 2));
      else gain(S, 'stick', 2);
      S.ev.push(['sfx', 'pick']); return null;
    }
    if (n.k === 'water') { p.water = Math.min(100, p.water + 18); p.inf = Math.min(100, p.inf + 3 * (S.mod.inf || 1)); S.ev.push(['sfx', 'drink']); S.ev.push(['toast', 'drinkRiver']); return null; }
    return null;
  }
  // move items between a box (container, drop, chest) and the bag
  function takeFrom(S, list, idx) {
    var e = list[idx]; if (!e) return; var it = IT[e.id];
    var left = add(S, e.id, e.n, e.dur);
    if (left === e.n) { S.ev.push(['toast', 'full']); return; }
    if (left) e.n = left; else list.splice(idx, 1);
    S.ev.push(['sfx', 'pick']); autoHand(S);
  }
  function putInto(S, list, i) { var e = S.p.inv[i]; if (!e) return; var hd = held(S); S.p.inv.splice(i, 1); S.p.hand = hd && hd !== e ? S.p.inv.indexOf(hd) : -1; var f = !e.dur && list.filter(function (x) { return x.id === e.id; })[0]; if (f) f.n += e.n; else list.push(e); }

  function hawk(S) {
    var h = S.hawk, p = S.p;
    if (h.cd > 0) { S.ev.push(['toast', 'hawkWait']); return; }
    h.t = 12; h.cd = 45 * (S.mod.hawk || 1);
    // its cry pulls the Greens away: the lure point lies behind the nearest one
    var near = null, nd = 1e9; S.zs.forEach(function (o) { var d = Math.hypot(o.x - p.x, o.z - p.z); if (d < nd) { nd = d; near = o; } });
    var lx, lz;
    if (near && nd < 30) { var dx = near.x - p.x, dz = near.z - p.z, d = Math.hypot(dx, dz) || 1; lx = near.x + dx / d * 16; lz = near.z + dz / d * 16; }
    else { lx = p.x + Math.sin(p.face) * 18; lz = p.z + Math.cos(p.face) * 18; }
    h.lx = lx; h.lz = lz;
    S.zs.forEach(function (o) { if (Math.hypot(o.x - p.x, o.z - p.z) < 24) { o.st = 1; o.tx = lx + (Math.random() - 0.5) * 4; o.tz = lz + (Math.random() - 0.5) * 4; o.dis = 5; o.alertT = 8; } });
    S.ev.push(['toast', 'hawkOut']); S.ev.push(['sfx', 'hawk']);
  }

  // ---------- the main step ----------
  function step(S, dt, I) {
    if (S.over) return;
    dt = Math.min(dt, 0.1);
    S.t += dt; S.noises.length = 0;
    var p = S.p, M = S.mod;
    // day and night
    var wasNight = isNight(S);
    S.tod += dt / DAYLEN; if (S.tod >= 1) { S.tod -= 1; S.day++; S.ev.push(['day', S.day]); }
    if (!wasNight && isNight(S) && S.day % 5 === 0) startHorde(S);
    if (wasNight && !isNight(S)) S.horde = null;
    // green rain
    if (S.rain > 0) { S.rain -= dt; if (S.rain <= 0) S.rainCd = 120 + Math.random() * 180; S.builds.forEach(function (b) { if (b.piece === 'barrel') b.water = Math.min(5, (b.water || 0) + dt / 12); }); }
    else { S.rainCd -= dt; if (S.rainCd <= 0) { S.rain = 50 + Math.random() * 60; S.ev.push(['rain']); } }
    // fires burn
    S.builds.forEach(function (b) { if (b.piece === 'fire' && b.fuel > 0) { b.fuel -= dt; if (b.fuel < 40 && b.fuel + dt >= 40) S.ev.push(['toast', 'fireLow']); } });
    var mainFire = S.builds.filter(function (b) { return b.piece === 'fire'; })[0]; if (mainFire) { S.camp.x = mainFire.x; S.camp.z = mainFire.z; }

    // ---- wanderer ----
    p.cd = Math.max(0, p.cd - dt); p.act = Math.max(0, p.act - dt); p.hurt = Math.max(0, p.hurt - dt);
    var mx = I.mx || 0, mz = I.mz || 0, ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; ml = 1; }
    var running = I.run && ml > 0.2 && p.sta > 1;
    var sp = (running ? 5.6 : 3.4) * (M.speed || 1) * S.W.slow(p.x, p.z) * (p.food <= 0 || p.water <= 0 ? 0.85 : 1);
    if (S.ghost) sp *= 0.8;
    p.x += mx * sp * dt; p.z += mz * sp * dt; p.moving = ml > 0.15 ? 1 : 0; p.run = running ? 1 : 0;
    if (ml > 0.15 && p.act <= 0) p.face = Math.atan2(mx, mz);
    collide(S, p, 0.4, false);
    if (running) p.sta = Math.max(0, p.sta - dt * 16 / (M.sta || 1)); else p.sta = Math.min(100, p.sta + dt * (p.moving ? 9 : 15) * (M.sta || 1));
    p.noise = p.moving ? (running ? 9 : 3.2) * (M.noise || 1) : 0.8;
    if (p.moving) noise(S, p.x, p.z, p.noise);
    if (I.hit) hit(S);
    if (I.shove) shove(S);
    if (I.hawk) hawk(S);
    // needs
    p.food = Math.max(0, p.food - dt * 0.1);
    p.water = Math.max(0, p.water - dt * (running ? 0.22 : 0.14) * (S.W.biome(p.x, p.z) === 'desert' && !isNight(S) ? 1.5 : 1));
    if (p.inf > 0) p.inf = Math.min(100, p.inf + dt * 0.08 * (M.inf || 1));
    if (p.food <= 0) p.hp -= dt * 0.7;
    if (p.water <= 0) p.hp -= dt * 0.9;
    if (p.inf > 60) p.hp -= dt * 0.35;
    if (p.food > 45 && p.water > 45 && p.inf < 35 && p.hp < p.hpMax) p.hp = Math.min(p.hpMax, p.hp + dt * 0.3);
    if (S.gas) for (var g = S.gas.length - 1; g >= 0; g--) { var gs = S.gas[g]; gs.t -= dt; if (Math.hypot(gs.x - p.x, gs.z - p.z) < 2.6) { p.hp -= dt * 6; p.inf = Math.min(100, p.inf + dt * 4 * (M.inf || 1)); } if (gs.t <= 0) S.gas.splice(g, 1); }
    // warnings, once in a while
    S.warnT = (S.warnT || 0) - dt;
    if (S.warnT <= 0) { if (p.inf > 55) { S.ev.push(['toast', 'infected']); S.warnT = 30; } else if (p.water < 15) { S.ev.push(['toast', 'thirsty']); S.warnT = 30; } else if (p.food < 15) { S.ev.push(['toast', 'hungry']); S.warnT = 30; } }

    // ---- hawk ----
    var hk = S.hawk; hk.cd = Math.max(0, hk.cd - dt); if (hk.t > 0) { hk.t -= dt; if (hk.t <= 0) S.ev.push(['toast', 'hawkBack']); }

    // ---- arrows ----
    for (var a = S.arrows.length - 1; a >= 0; a--) {
      var ar = S.arrows[a]; ar.life -= dt; var gone = ar.life <= 0;
      // move in small steps so a fast arrow can't skip past a Green
      var sub = Math.max(1, Math.ceil(Math.hypot(ar.vx, ar.vz) * dt / 0.35));
      for (var ss = 0; ss < sub && !gone; ss++) {
        ar.x += ar.vx * dt / sub; ar.z += ar.vz * dt / sub;
        if (blockedAt(S, ar.x, ar.z, 0.05)) { gone = true; break; }
        for (var zi = 0; zi < S.zs.length; zi++) { var zo = S.zs[zi]; if (Math.hypot(zo.x - ar.x, zo.z - ar.z) < 0.6) { damageZ(S, zo, ar.dmg * (zo.down > 0 ? 1.8 : 1), ar.x - ar.vx, ar.z - ar.vz, 0.2); gone = true; break; } }
        if (!gone) for (var ai = 0; ai < S.an.length; ai++) { var ao = S.an[ai]; if (Math.hypot(ao.x - ar.x, ao.z - ar.z) < 0.7) { damageA(S, ao, ar.dmg, ar.x, ar.z); gone = true; break; } }
      }
      if (gone) { S.arrows.splice(a, 1); if (Math.random() < 0.4) putDrop(S, ar.x, ar.z, [{ id: 'arrow', n: 1 }]); }
    }

    // ---- the Greens ----
    spawnAround(S, dt); hordeStep(S, dt);
    var night = isNight(S), view = (night ? 9 : 15) * (S.rain > 0 ? 0.8 : 1), grabbing = 0;
    S.zs.forEach(function (o) {
      var Z = D.ZOMB[o.type], d = Math.hypot(o.x - p.x, o.z - p.z);
      o.cd = Math.max(0, o.cd - dt); o.hurt = Math.max(0, o.hurt - dt); o.dis = Math.max(0, o.dis - dt);
      if (o.down > 0) { o.down -= dt; o.anim = 'down'; return; }
      // senses
      if (o.dis <= 0) {
        var facing = angDiff(Math.atan2(p.x - o.x, p.z - o.z), o.face) < 1.05;
        if (d < view && (facing || d < 3.5) || d < 1.6) {
          if (o.st !== 2 && Z.call) { S.zs.forEach(function (q) { if (q !== o && Math.hypot(q.x - o.x, q.z - o.z) < 30) { q.st = Math.max(q.st, 1); q.tx = p.x; q.tz = p.z; q.alertT = 8; } }); S.ev.push(['fx', 'call', o.x, o.z]); S.ev.push(['sfx', 'whistle']); }
          o.st = 2; o.alertT = 6;
        }
        for (var n = 0; n < S.noises.length; n++) { var nz = S.noises[n]; if (Math.hypot(nz[0] - o.x, nz[1] - o.z) < nz[2] && o.st < 2) { o.st = 1; o.tx = nz[0]; o.tz = nz[1]; o.alertT = 8; } }
      }
      if (o.st === 2) { if (d > view * 1.7) { o.alertT -= dt; if (o.alertT <= 0) { o.st = 1; o.tx = p.x; o.tz = p.z; } } o.tx = p.x; o.tz = p.z; }
      if (o.horde && o.st !== 2) { if (d < 14) { o.st = 2; } else { o.st = 1; var tgB = nearestBuild(S, o); o.tx = tgB ? tgB.x : S.camp.x; o.tz = tgB ? tgB.z : S.camp.z; } }
      // move
      var dx = o.tx - o.x, dz = o.tz - o.z, dd = Math.hypot(dx, dz), spd;
      if (o.st === 0) { o.wt -= dt; if (o.wt <= 0) { o.wt = 3 + Math.random() * 5; o.tx = o.x + (Math.random() - 0.5) * 10; o.tz = o.z + (Math.random() - 0.5) * 10; } spd = Z.sp * 0.55; }
      else if (o.st === 1) { spd = Z.sp * 1.25; if (dd < 1 && !o.horde) { o.st = 0; o.alertT = 0; } }
      else spd = Z.run * (night ? 1.15 : 1);
      if (S.rain > 0) spd *= 1.15;
      var lit = lightAt(S, o.x, o.z); if (lit) spd *= 0.6;
      spd *= S.W.slow(o.x, o.z) < 1 && Z.swamp ? 1.2 : S.W.slow(o.x, o.z);
      var stop = o.st === 2 && d < 0.95;
      if (dd > 0.2 && !stop) { o.face = Math.atan2(dx, dz); o.x += dx / dd * spd * dt; o.z += dz / dd * spd * dt; o.anim = 'walk'; } else o.anim = 'idle';
      var bump = collide(S, o, 0.38, true);
      // camp pieces in the way get hit
      if (bump && o.st > 0) {
        var P = D.PIECES[bump.piece];
        if (P.hurt) { o.hp -= P.hurt * dt; o.hurt = 0.1; if (o.hp <= 0) { killZ(S, o); return; } }
        if (o.cd <= 0) { bump.hp -= Z.dmg * (Z.wall || 1) * (lit ? 0.7 : 1); o.cd = 1.2; o.anim = 'attack'; S.ev.push(['fx', 'thud', bump.x, bump.z]); if (bump.hp <= 0) { S.builds.splice(S.builds.indexOf(bump), 1); S.ev.push(['fx', 'break', bump.x, bump.z]); S.ev.push(['sfx', 'break']); } }
      }
      // bite and claw
      if (o.st === 2 && d < 1.05) {
        grabbing++;
        if (o.cd <= 0) {
          o.cd = 1.25; o.anim = 'attack';
          var dm = Z.dmg * (lit ? 0.7 : 1) * (grabbing >= 2 ? 1.5 : 1) * (S.horde ? 1.15 : 1);
          p.hp -= dm; p.hurt = 0.3; S.ev.push(['sfx', 'hurt']); S.ev.push(['fx', 'hurt', p.x, p.z]);
          if (Math.random() < (grabbing >= 2 ? 0.3 : 0.15)) { p.inf = Math.min(100, p.inf + 18 * (M.inf || 1)); S.ev.push(['toast', 'bitten']); }
        }
      }
    });
    // keep the Greens from standing inside each other
    for (var i = 0; i < S.zs.length; i++) for (var j = i + 1; j < S.zs.length; j++) {
      var A1 = S.zs[i], B1 = S.zs[j], ddx = B1.x - A1.x, ddz = B1.z - A1.z, d2 = ddx * ddx + ddz * ddz;
      if (d2 < 0.5 && d2 > 1e-5) { var dd2 = Math.sqrt(d2), pu = (0.71 - dd2) / 2; A1.x -= ddx / dd2 * pu; A1.z -= ddz / dd2 * pu; B1.x += ddx / dd2 * pu; B1.z += ddz / dd2 * pu; }
    }

    // ---- animals ----
    S.an.forEach(function (o) {
      var A = D.ANIM[o.type], d = Math.hypot(o.x - p.x, o.z - p.z); o.cd = Math.max(0, o.cd - dt); o.hurt = Math.max(0, o.hurt - dt);
      var heard = S.noises.some(function (nz) { return Math.hypot(nz[0] - o.x, nz[1] - o.z) < nz[2] * 1.4; });
      var spd = 0;
      if (A.flee) {
        if (d < 9 || heard || o.st === 2) { o.st = 2; var fx = o.x - p.x, fz = o.z - p.z, fl = Math.hypot(fx, fz) || 1; o.tx = o.x + fx / fl * 8; o.tz = o.z + fz / fl * 8; spd = A.sp; if (d > 22) o.st = 0; }
      } else if (d < 7 || o.st === 2) { o.st = 2; o.tx = p.x; o.tz = p.z; spd = A.sp; if (d < 1.1 && o.cd <= 0) { p.hp -= A.dmg; p.hurt = 0.3; o.cd = 1.4; S.ev.push(['sfx', 'hurt']); } if (d > 18) o.st = 0; }
      if (o.st === 0) { o.wt -= dt; if (o.wt <= 0) { o.wt = 2 + Math.random() * 4; o.tx = o.x + (Math.random() - 0.5) * 8; o.tz = o.z + (Math.random() - 0.5) * 8; } spd = 1.1; }
      var dx = o.tx - o.x, dz = o.tz - o.z, dd = Math.hypot(dx, dz);
      if (dd > 0.3) { o.face = Math.atan2(dx, dz); o.x += dx / dd * spd * dt; o.z += dz / dd * spd * dt; o.anim = 'walk'; } else o.anim = 'idle';
      collide(S, o, 0.4, true);
    });
    // bushes grow back
    S.W.bushes.forEach(function (b) { if (b.t > 0) b.t -= dt; });

    if (S.ghost) ghostSpot(S);
    if (p.hp <= 0 || p.inf >= 100) { p.hp = 0; S.over = { days: S.day, kills: S.kills, turned: p.inf >= 100 }; S.ev.push(['over']); }
  }
  function nearestBuild(S, o) { var b = null, bd = 1e9; S.builds.forEach(function (q) { var d = Math.hypot(q.x - o.x, q.z - o.z); if (d < bd) { bd = d; b = q; } }); return b; }

  // ---------- save ----------
  function save(S) {
    var W = S.W;
    return {
      v: 1, seed: S.seed, hero: S.hero, day: S.day, tod: S.tod, kills: S.kills, rain: S.rain, rainCd: S.rainCd, uid: S.uid,
      p: { x: S.p.x, z: S.p.z, face: S.p.face, hp: S.p.hp, food: S.p.food, water: S.p.water, sta: S.p.sta, inf: S.p.inf, inv: S.p.inv, hand: S.p.hand },
      builds: S.builds, drops: S.drops, hawk: { cd: S.hawk.cd },
      conts: W.conts.filter(function (c) { return c.done; }).map(function (c) { return [c.id, c.items]; }),
      trees: W.trees.map(function (t, i) { return t.hp < 4 ? [i, t.hp, t.stump ? 1 : 0] : null; }).filter(Boolean),
      rocks: W.rocks.map(function (t, i) { return t.hp < 5 ? [i, t.hp, t.stump ? 1 : 0] : null; }).filter(Boolean),
      bushes: W.bushes.map(function (b, i) { return b.t > 0 ? [i, Math.round(b.t)] : null; }).filter(Boolean)
    };
  }
  function load(S, d) {
    var W = S.W;
    S.day = d.day; S.tod = d.tod; S.kills = d.kills || 0; S.rain = d.rain || 0; S.rainCd = d.rainCd || 90; S.uid = d.uid || 1000;
    for (var k in d.p) S.p[k] = d.p[k];
    S.builds = d.builds || []; S.drops = d.drops || []; S.hawk.cd = (d.hawk && d.hawk.cd) || 0;
    (d.conts || []).forEach(function (c) { var o = W.conts[c[0]]; if (o) { o.done = 1; o.items = c[1]; } });
    (d.trees || []).forEach(function (t) { var o = W.trees[t[0]]; if (o) { o.hp = t[1]; o.stump = t[2]; } });
    (d.rocks || []).forEach(function (t) { var o = W.rocks[t[0]]; if (o) { o.hp = t[1]; o.stump = t[2]; } });
    (d.bushes || []).forEach(function (b) { var o = W.bushes[b[0]]; if (o) o.t = b[1]; });
  }

  G.WWZ_SIM = {
    create: create, step: step, save: save, DAYLEN: DAYLEN,
    weight: weight, carry: carry, count: count, add: add, useItem: useItem, dropItem: dropItem, held: held,
    craft: craft, canCraft: canCraft, nearFire: nearFire, place: place, ghostSpot: ghostSpot,
    nearest: nearest, use: use, interact: interact, takeFrom: takeFrom, putInto: putInto,
    isNight: isNight, lightAt: lightAt, stormNight: stormNight
  };
})(window);
