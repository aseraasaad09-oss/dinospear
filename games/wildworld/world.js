/* WILD WORLD ZOMBIE V01 — the Wind Valley, made new from a seed every game.
   Biomes (forest, desert, swamp, rocky hills, meadow), a river, trees, rocks, bushes and places with loot. */
(function (G) {
  var D = G.WWZ_DATA;
  var SIZE = 260, HALF = SIZE / 2, CELL = 8;
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(x, z, s) { var h = (x * 374761393 + z * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, z, s) {
    var xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    var a = hash(xi, zi, s), b = hash(xi + 1, zi, s), c = hash(xi, zi + 1, s), d = hash(xi + 1, zi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, z, s) { return vnoise(x, z, s) * 0.6 + vnoise(x * 2.1, z * 2.1, s + 7) * 0.3 + vnoise(x * 4.3, z * 4.3, s + 13) * 0.1; }

  function gen(seed) {
    var R = rng(seed), W = { seed: seed, size: SIZE, half: HALF };
    var rA = 14 + R() * 14, rF = 0.018 + R() * 0.012, rP = R() * 6.28, rO = (R() - 0.5) * 80, rW = 5.5;
    W.riverZ = function (x) { return rO + Math.sin(x * rF + rP) * rA + Math.sin(x * rF * 2.7 + rP * 2) * rA * 0.3; };
    W.isWater = function (x, z) { return Math.abs(z - W.riverZ(x)) < rW / 2; };
    W.riverW = rW;
    var s1 = seed % 9973, s2 = (seed * 7) % 9967;
    W.biome = function (x, z) {
      var dc = Math.hypot(x, z); if (dc < 16) return 'grass';
      var m = fbm(x / 70, z / 70, s1), h = fbm(x / 60 + 40, z / 60 - 30, s2);
      var dr = Math.abs(z - W.riverZ(x)); if (dr < 14) m += 0.12 * (1 - dr / 14);
      if (h > 0.66) return 'hills';
      if (m > 0.64 && h < 0.48) return 'swamp';
      if (m > 0.52) return 'forest';
      if (m < 0.36) return 'desert';
      return 'grass';
    };
    W.slow = function (x, z) { if (W.isWater(x, z)) return 0.55; return W.biome(x, z) === 'swamp' ? 0.78 : 1; };

    // ---------- static obstacles + spatial grid ----------
    var GN = Math.ceil(SIZE / CELL), grid = new Array(GN * GN);
    for (var i = 0; i < grid.length; i++) grid[i] = [];
    function gi(x, z) { var cx = Math.floor((x + HALF) / CELL), cz = Math.floor((z + HALF) / CELL); if (cx < 0 || cz < 0 || cx >= GN || cz >= GN) return -1; return cz * GN + cx; }
    function addObs(o) {
      var r = o.r || Math.max(o.w, o.d) / 2 + 0.5;
      var x0 = Math.max(0, Math.floor((o.x - r + HALF) / CELL)), x1 = Math.min(GN - 1, Math.floor((o.x + r + HALF) / CELL));
      var z0 = Math.max(0, Math.floor((o.z - r + HALF) / CELL)), z1 = Math.min(GN - 1, Math.floor((o.z + r + HALF) / CELL));
      for (var cx = x0; cx <= x1; cx++) for (var cz = z0; cz <= z1; cz++) grid[cz * GN + cx].push(o);
    }
    W.near = function (x, z, out) { out = out || []; out.length = 0; var cx = Math.floor((x + HALF) / CELL), cz = Math.floor((z + HALF) / CELL); for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var X = cx + a, Z = cz + b; if (X < 0 || Z < 0 || X >= GN || Z >= GN) continue; var c = grid[Z * GN + X]; for (var j = 0; j < c.length; j++) if (out.indexOf(c[j]) < 0) out.push(c[j]); } return out; };

    // ---------- places ----------
    W.places = []; W.boxes = []; W.conts = [];
    var kinds = ['farm', 'farm', 'farm', 'hut', 'hut', 'station', 'station', 'caravan', 'caravan', 'tower', 'farm', 'hut', 'caravan', 'station', 'tower', 'farm'];
    var tries = 0;
    while (W.places.length < kinds.length && tries++ < 900) {
      var px = (R() - 0.5) * (SIZE - 40), pz = (R() - 0.5) * (SIZE - 40);
      if (Math.hypot(px, pz) < 34) continue;
      if (Math.abs(pz - W.riverZ(px)) < 16) continue;
      var ok = true; for (var p = 0; p < W.places.length; p++) if (Math.hypot(W.places[p].x - px, W.places[p].z - pz) < 38) { ok = false; break; }
      if (!ok) continue;
      var k = kinds[W.places.length];
      if (k === 'caravan' && W.biome(px, pz) !== 'desert' && R() < 0.6) { /* caravans like the desert, but fine anywhere */ }
      W.places.push(buildPlace(k, px, pz));
    }
    function box(x, z, w, d, h, kind, v) { var b = { x: x, z: z, w: w, d: d, h: h, kind: kind, v: v || 0, solid: 1 }; W.boxes.push(b); addObs(b); return b; }
    function cont(x, z, kind, place) { var c = { id: W.conts.length, x: x, z: z, kind: kind, place: place, items: null, done: 0 }; W.conts.push(c); return c; }
    function buildPlace(k, x, z) {
      var P = { k: k, x: x, z: z, r: 12 };
      if (k === 'farm') {
        box(x, z, 9, 7, 4.2, 'house', 0); box(x + 10, z - 2, 7, 9, 5.5, 'barn', 1);
        for (var f = -2; f <= 2; f++) { var fe = { x: x - 9, z: z + f * 2.4, w: 0.3, d: 2.2, h: 1.1, kind: 'fence', solid: 1 }; W.boxes.push(fe); addObs(fe); }
        cont(x - 2, z + 4.6, 'cabinet', k); cont(x + 2.5, z + 4.6, 'crate', k); cont(x + 10, z + 3.6, 'crate', k); cont(x + 6, z - 6, 'sack', k);
      } else if (k === 'hut') {
        box(x, z, 6, 5, 3.6, 'hut', 2); cont(x - 1.5, z + 3.4, 'cabinet', k); cont(x + 3.8, z, 'crate', k); cont(x - 4, z - 2, 'sack', k);
        P.r = 9;
      } else if (k === 'station') {
        box(x + 6, z, 6, 6, 3.4, 'shop', 3);
        var can = { x: x - 2, z: z, w: 8, d: 6, h: 4, kind: 'canopy', solid: 0 }; W.boxes.push(can);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { var pl = { x: x - 2 + q[0] * 3.5, z: z + q[1] * 2.5, r: 0.3, kind: 'post', solid: 1 }; W.boxes.push(pl); addObs(pl); });
        var car1 = { x: x - 4, z: z + 8, w: 4.2, d: 2, h: 1.5, kind: 'car', v: Math.floor(R() * 3), solid: 1 }; W.boxes.push(car1); addObs(car1);
        cont(x + 6, z + 3.6, 'cabinet', k); cont(x - 4, z + 6.4, 'car', k); cont(x + 9.6, z - 2, 'crate', k); cont(x - 2, z, 'sack', k);
      } else if (k === 'caravan') {
        for (var t = 0; t < 4; t++) { var a = t / 4 * 6.28 + R(); var tn = { x: x + Math.cos(a) * 6, z: z + Math.sin(a) * 6, r: 2.2, h: 3, kind: 'tent', v: t, solid: 1 }; W.boxes.push(tn); addObs(tn); cont(x + Math.cos(a) * 3.2, z + Math.sin(a) * 3.2, t % 2 ? 'sack' : 'crate', k); }
        var cart = { x: x, z: z - 1, w: 3, d: 1.8, h: 1.4, kind: 'cart', solid: 1 }; W.boxes.push(cart); addObs(cart);
      } else if (k === 'tower') {
        box(x, z, 3.4, 3.4, 9, 'tower', 4); cont(x + 2.6, z + 2.6, 'crate', k); cont(x - 2.6, z + 2.6, 'cabinet', k); cont(x, z - 3, 'crate', k);
        P.r = 8;
      }
      return P;
    }
    function inPlace(x, z, pad) { for (var p = 0; p < W.places.length; p++) if (Math.hypot(W.places[p].x - x, W.places[p].z - z) < W.places[p].r + (pad || 0)) return W.places[p]; return null; }
    W.placeAt = function (x, z) { return inPlace(x, z, 2); };

    // ---------- nature ----------
    W.trees = []; W.rocks = []; W.bushes = [];
    var DENS = { forest: 0.62, grass: 0.09, desert: 0.05, swamp: 0.3, hills: 0.06 };
    var RDEN = { forest: 0.04, grass: 0.03, desert: 0.06, swamp: 0.02, hills: 0.32 };
    var BDEN = { forest: 0.14, grass: 0.12, desert: 0.03, swamp: 0.12, hills: 0.03 };
    for (var gx = -HALF + 3; gx < HALF - 3; gx += 5.5) for (var gz = -HALF + 3; gz < HALF - 3; gz += 5.5) {
      var x = gx + (R() - 0.5) * 4.5, z = gz + (R() - 0.5) * 4.5;
      if (Math.hypot(x, z) < 11) continue;
      if (Math.abs(z - W.riverZ(x)) < rW / 2 + 1.5) continue;
      if (inPlace(x, z, 3)) continue;
      var b = W.biome(x, z), r = R();
      if (r < DENS[b]) { var tr = { x: x, z: z, r: b === 'desert' ? 0.4 : 0.55, kind: 'tree', b: b, v: Math.floor(R() * 3), s: 0.8 + R() * 0.6, hp: 4, solid: 1 }; W.trees.push(tr); addObs(tr); }
      else if (r < DENS[b] + RDEN[b]) { var rk = { x: x, z: z, r: 0.7 + R() * 0.7, kind: 'rock', hp: 5, solid: 1, v: Math.floor(R() * 3) }; W.rocks.push(rk); addObs(rk); }
      else if (r < DENS[b] + RDEN[b] + BDEN[b]) W.bushes.push({ x: x, z: z, kind: b === 'swamp' ? 'herb' : b === 'desert' ? 'dry' : (R() < 0.5 ? 'berry' : 'herb'), t: 0 });
    }
    W.bound = HALF - 2;
    return W;
  }

  // loot rolled the first time a container is opened (same items for the same seed)
  function roll(W, c, night) {
    var P = D.PLACES[c.place], R = rng(W.seed * 31 + c.id * 977 + 5), out = [];
    var n = 1 + Math.floor(R() * (P.tier + 1.5));
    for (var i = 0; i < n; i++) {
      var e = P.loot[Math.floor(R() * P.loot.length)], it = D.ITEMS[e[0]], cnt = 1 + Math.floor(R() * e[1]);
      if (it.kind === 'weapon' || it.kind === 'ranged' || it.kind === 'bag') cnt = 1;
      var f = out.filter(function (o) { return o.id === e[0]; })[0];
      if (f && !it.dur) f.n += cnt; else out.push({ id: e[0], n: cnt, dur: it.dur ? Math.round(it.dur * (0.4 + R() * 0.6)) : 0 });
    }
    if (c.kind === 'car' && R() < 0.5) out.push({ id: 'fuel', n: 1 });
    return out;
  }

  G.WWZ_WORLD = { gen: gen, roll: roll, rng: rng, SIZE: SIZE };
})(window);
