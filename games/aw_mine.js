// ASER WORLD web — V09 mining everywhere (16/12)
// Before V09 the only rocks were 70 stones on THE FORGE CAVES island. Now every island has its own rocks
// (22 kinds, 400+ rocks), each island gives different resources, and breaking is a real action:
// the pickaxe is in your hand, the arm swings, the rock shakes, chips fly and it breaks into pieces.
// Hold E / F / the ✋ button to keep mining. The rock model is made in Blender (tools/blender/farm_models.py → models/ore.glb).
import { THREE, mat, T, beep, model, input } from './engine.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ITEMS, egp } from './aw_eco.js?v=V65';

const col = (r, g, b) => new THREE.Color(r, g, b).getHex();
// name, ar, hardness (pickaxe level needed), item it drops, rock colour, crystal colour, glows
export const ROCKS = [
  ['STONE', 'حجر', 0, 18, col(.55, .55, .55), col(.62, .62, .62), 0], ['COAL', 'فحم', 0, 19, col(.4, .4, .42), col(.08, .08, .08), 0],
  ['CLAY', 'طين', 0, 25, col(.68, .45, .33), col(.78, .52, .38), 0], ['SAND', 'رمل', 0, 24, col(.9, .8, .55), col(.95, .87, .62), 0],
  ['SALT', 'ملح', 1, 26, col(.62, .6, .6), col(.98, .97, .97), 0], ['COPPER ORE', 'خام نحاس', 1, 0, col(.5, .48, .46), col(.85, .45, .2), 0],
  ['TIN ORE', 'خام قصدير', 1, 28, col(.5, .5, .52), col(.75, .78, .8), 0], ['FOSSIL', 'حفرية', 1, 6, col(.55, .5, .42), col(.95, .93, .85), 0],
  ['IRON ORE', 'خام حديد', 2, 1, col(.45, .44, .44), col(.78, .6, .5), 0], ['SILVER ORE', 'خام فضة', 2, 27, col(.42, .44, .48), col(.85, .88, .95), 0],
  ['QUARTZ', 'كوارتز', 2, 29, col(.6, .58, .6), col(.98, .9, .95), 0], ['SULFUR', 'كبريت', 3, 34, col(.35, .32, .3), col(.95, .9, .2), 0],
  ['DEEP STONE', 'حجر عميق', 3, 18, col(.32, .32, .36), col(.38, .38, .42), 0], ['GOLD ORE', 'خام دهب', 3, 2, col(.42, .4, .38), col(1, .82, .2), 0],
  ['ICE CRYSTAL', 'كريستال تلج', 3, 35, col(.75, .85, .95), col(.6, .95, 1), 1], ['AMETHYST', 'جمشت', 4, 33, col(.36, .33, .38), col(.65, .35, .95), 1],
  ['DIAMOND', 'ألماظ', 4, 3, col(.4, .42, .45), col(.5, .95, 1), 1], ['RUBY', 'ياقوت أحمر', 5, 30, col(.3, .26, .26), col(.95, .1, .2), 1],
  ['SAPPHIRE', 'ياقوت أزرق', 5, 31, col(.3, .32, .4), col(.15, .3, .95), 1], ['EMERALD', 'زمرد', 5, 32, col(.28, .3, .28), col(.1, .85, .4), 1],
  ['MAGIC CRYSTAL', 'كريستال سحري', 5, 4, col(.3, .28, .35), col(.8, .4, 1), 1], ['OBSIDIAN', 'أوبسيديان', 7, 5, col(.12, .08, .18), col(.35, .15, .55), 1]
];
const HP = t => 3 + ROCKS[t][2];                       // harder rocks take more hits
const BACK = t => (40 + ROCKS[t][2] * 12) * 1000;      // and take longer to grow back

export function setupMine(ctx) {
  const { scene, me, pos, player, toast, save, gainXp, zones, label } = ctx;
  const nm = o => T(o[0], o[1]);
  // ---------- geometry: Blender rock + crystals (fallback: simple shapes) ----------
  let rockGeo, gemGeo; const m0 = model('ore');
  if (m0) {
    m0.updateMatrixWorld(true); const rg = [], gg = [];
    m0.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); (o.material.name === 'Ore' ? gg : rg).push(g.toNonIndexed ? g.toNonIndexed() : g); });
    rockGeo = mergeGeometries(rg); gemGeo = mergeGeometries(gg);
  }
  if (!rockGeo) { rockGeo = new THREE.DodecahedronGeometry(0.9, 0); rockGeo.translate(0, 0.5, 0); }
  if (!gemGeo) { gemGeo = new THREE.OctahedronGeometry(0.3); gemGeo.translate(0.5, 0.8, 0); }

  // ---------- place the rocks on every island ----------
  const rocks = []; let rs = 9137; const rr = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  for (const z of zones) {
    const tot = z.table.reduce((a, e) => a + e[1], 0); z.rocks = [];
    for (let i = 0, tries = 0; i < z.n && tries < z.n * 20; tries++) {
      const x = z.x + (rr() - 0.5) * (z.size - 16), zz = z.z + (rr() - 0.5) * (z.size - 16);
      if ((z.avoid || []).some(a => a.r ? Math.hypot(x - a.x, zz - a.z) < a.r : x > a.x0 - 2 && x < a.x1 + 2 && zz > a.z0 - 2 && zz < a.z1 + 2)) continue;
      if (ctx.blocked && ctx.blocked(x, zz)) continue;
      if (rocks.some(r => Math.abs(r.x - x) < 3 && Math.abs(r.z - zz) < 3)) continue;
      let w = rr() * tot, t = 0; for (const e of z.table) { if (w < e[1]) { t = e[0]; break; } w -= e[1]; }
      const r = { t, x, z: zz, ry: rr() * 6.28, s: 1.05 + rr() * 0.55, hp: HP(t), back: 0, shake: 0, zone: z }; rocks.push(r); z.rocks.push(r); i++;
    }
  }
  // one InstancedMesh pair per rock kind (fast on phones)
  const IM = ROCKS.map((R, t) => {
    const list = rocks.filter(r => r.t === t); if (!list.length) return null;
    const a = new THREE.InstancedMesh(rockGeo, mat(R[4], { roughness: 0.95 }), list.length);
    const b = new THREE.InstancedMesh(gemGeo, mat(R[5], R[6] ? { emissive: R[5], emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.2 } : { roughness: 0.5 }), list.length);
    a.castShadow = true; a.receiveShadow = true; b.castShadow = true;
    list.forEach((r, i) => { r.i = i; }); scene.add(a); scene.add(b); return { a, b, list };
  });
  const o3 = new THREE.Object3D();
  function place(r, extra) {
    const im = IM[r.t]; if (!im) return; const gone = r.back > 0;
    const k = gone ? 0.0001 : r.s * (0.72 + 0.28 * r.hp / HP(r.t));
    const sh = r.shake > 0 ? Math.sin(r.shake * 90) * 0.09 * (r.shake / 0.2) : 0;
    o3.position.set(r.x + sh, 0, r.z + sh * 0.6); o3.rotation.set(0, r.ry, sh * 0.6); o3.scale.setScalar(k); o3.updateMatrix();
    im.a.setMatrixAt(r.i, o3.matrix); im.b.setMatrixAt(r.i, o3.matrix); im.a.instanceMatrix.needsUpdate = im.b.instanceMatrix.needsUpdate = true;
  }
  rocks.forEach(r => place(r));
  IM.forEach(im => { if (im) { im.a.computeBoundingSphere(); im.b.computeBoundingSphere(); } });
  // a sign on each island with what you can mine there
  if (label) for (const z of zones) if (z.sign) label('⛏️ ' + T('MINE: ', 'منجم: ') + z.table.slice().sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => nm(ROCKS[e[0]])).join(' · '), '#fde68a', 1.6, z.sign.x, 5.5, z.sign.z);

  // ---------- chips + pieces flying ----------
  const CHIP = new THREE.BoxGeometry(0.16, 0.16, 0.16), chips = [];
  for (let i = 0; i < 48; i++) { const m = new THREE.Mesh(CHIP, mat(0x888888)); m.visible = false; scene.add(m); chips.push({ m, v: new THREE.Vector3(), life: 0 }); }
  let ci = 0;
  function burst(r, n, big) {
    for (let k = 0; k < n; k++) {
      const c = chips[ci++ % chips.length]; c.m.material.color.setHex(k % 3 ? ROCKS[r.t][4] : ROCKS[r.t][5]);
      c.m.position.set(r.x + (Math.random() - 0.5) * 0.8, 0.6 + Math.random() * 0.6, r.z + (Math.random() - 0.5) * 0.8);
      c.v.set((Math.random() - 0.5) * (big ? 7 : 4), 3 + Math.random() * (big ? 5 : 3), (Math.random() - 0.5) * (big ? 7 : 4));
      c.m.scale.setScalar(big ? 1 + Math.random() * 1.6 : 0.6 + Math.random() * 0.6); c.life = big ? 1.1 : 0.6; c.m.visible = true;
    }
  }
  // floating "+3 IRON" text above the rock
  const floats = [];
  function floatText(txt, color, x, z) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
    g.font = '900 54px system-ui,Segoe UI'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(txt, 256, 50); g.fillStyle = color; g.fillText(txt, 256, 50);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, transparent: true, fog: false }));
    sp.scale.set(4, 0.75, 1); sp.position.set(x, 2.2, z); scene.add(sp); floats.push({ sp, t: 1.3 });
  }

  // ---------- the action ----------
  let cd = 0;
  const near = r => !r.back && Math.hypot(pos.x - r.x, pos.z - r.z) < 2.4 + r.s * 0.6;
  const nearest = () => { let best = null, bd = 1e9; for (const r of rocks) { if (r.back) continue; const d = Math.hypot(pos.x - r.x, pos.z - r.z); if (d < bd && d < 2.4 + r.s * 0.6) { bd = d; best = r; } } return best; };
  function swing() { player.userData.swing = 0.34; }
  function hitRock(r) {
    const t = performance.now(); if (t < cd) return; cd = t + Math.max(220, 420 - me.pick * 25);
    player.rotation.y = Math.atan2(r.x - pos.x, r.z - pos.z); swing();
    const R = ROCKS[r.t];
    if (R[2] > me.pick) { r.shake = 0.12; beep(140, 0.08, 'square', 0.04); toast(T('TOO HARD! YOU NEED A LEVEL ', 'صعب أوي! محتاج بيكاكس مستوى ') + R[2] + T(' PICKAXE (WORKSHOP)', ' (الورشة)')); return; }
    setTimeout(() => {   // the hit lands when the pickaxe comes down
      if (r.back) return;
      r.hp -= 1 + Math.floor((me.pick - R[2]) / 2); r.shake = 0.2; burst(r, 4, false); beep(260 + Math.random() * 120, 0.05, 'square', 0.05);
      if (r.hp > 0) { place(r); return; }
      breakRock(r, true);
    }, 150);
  }
  function breakRock(r, loud) {
    const R = ROCKS[r.t];
    let n = 1 + Math.floor(Math.random() * 2) + (me.pick - R[2] >= 3 ? 1 : 0); if (Math.random() < 0.15) n++;
    me.items[R[3]] = (me.items[R[3]] || 0) + n;
    let extra = '';
    if (r.t > 1 && Math.random() < 0.4) { me.items[18]++; extra = ' +1 ' + T('STONE', 'حجر'); }
    if (Math.random() < 0.12) { me.items[19]++; extra += ' +1 ' + T('COAL', 'فحم'); }
    floatText('+' + n + ' ' + nm(R), '#' + new THREE.Color(R[5]).getHexString(), r.x, r.z);
    if (loud) { toast('+' + n + ' ' + T(ITEMS[R[3]].n, ITEMS[R[3]].ar) + extra); beep(120, 0.18, 'sawtooth', 0.05); setTimeout(() => beep(90, 0.15, 'triangle', 0.05), 60); }
    burst(r, 12, true); gainXp(3 + R[2] * 4); window.AW_DAILY && AW_DAILY(3, 1);
    r.back = performance.now() + BACK(r.t); r.hp = HP(r.t); place(r); save();
  }
  // 💥 blast charge (crafted): breaks every rock you can break within 7 m
  function blast() {
    const list = rocks.filter(r => !r.back && Math.hypot(pos.x - r.x, pos.z - r.z) < 7 && ROCKS[r.t][2] <= me.pick);
    if (!list.length) { toast(T('NO ROCKS YOU CAN BREAK NEAR YOU', 'مفيش صخر تقدر تكسره جنبك')); return false; }
    beep(70, 0.4, 'sawtooth', 0.08); list.forEach(r => breakRock(r, false)); toast('💥 ' + list.length + T(' ROCKS BROKEN!', ' صخرة اتكسرت!')); return true;
  }
  // panel: every mining place, what it has, and a button to go there
  function mapPanel(panel, goTo) {
    panel(T('MINING PLACES', 'أماكن التعدين'), body => {
      const p = document.createElement('p'); p.style.cssText = 'opacity:.85;font-size:13px;margin:4px 0 8px'; p.textContent = T('Every island has rocks now. Hold a pickaxe (4) and hold E / F / ✋ next to a rock to break it.', 'كل جزيرة بقى فيها صخر. امسك البيكاكس (4) ودوس مطوّل E أو F أو ✋ جنب الصخرة عشان تكسرها.'); body.appendChild(p);
      for (const z of zones) {
        const kinds = [...new Set(z.rocks.map(r => r.t))].sort((a, b) => ROCKS[a][2] - ROCKS[b][2]);
        const d = document.createElement('div'); d.className = 'prow';
        d.innerHTML = '<div><b>' + z.title + '</b> <small>· ' + z.rocks.length + T(' rocks', ' صخرة') + '</small><br><small>' + kinds.map(t => '<span style="color:#' + new THREE.Color(ROCKS[t][5]).getHexString() + '">' + nm(ROCKS[t]) + (ROCKS[t][2] > me.pick ? ' 🔒' + ROCKS[t][2] : '') + '</span>').join(' · ') + '</small></div>';
        const b = document.createElement('button'); b.type = 'button'; b.textContent = T('GO', 'روح'); b.onclick = () => { const r = z.rocks[0]; if (r) goTo(r.x + 2.5, r.z + 2.5); document.getElementById('panel').hidden = true; };
        d.appendChild(b); body.appendChild(d);
      }
    });
  }

  return {
    rocks, blast, mapPanel, nearest,
    prompt() {
      if (me.held !== 4) return null; const r = nearest(); if (!r) return null;
      const R = ROCKS[r.t]; if (R[2] > me.pick) return [nm(R) + ' 🔒 ' + T('PICKAXE LEVEL ', 'محتاج بيكاكس مستوى ') + R[2], () => hitRock(r)];
      return [T('HOLD E: BREAK ', 'دوس مطوّل E: اكسر ') + nm(R) + ' · ' + Math.max(0, r.hp) + '/' + HP(r.t), () => hitRock(r)];
    },
    update(dt, free) {
      const t = performance.now();
      for (const r of rocks) { if (r.back && t > r.back) { r.back = 0; r.hp = HP(r.t); place(r); } if (r.shake > 0) { r.shake = Math.max(0, r.shake - dt); place(r); } }
      // hold to keep mining (Unity: HOLD CLICK = BREAK)
      if (free && me.held === 4 && (input.keys.has('KeyE') || input.keys.has('KeyF'))) { const r = nearest(); if (r) hitRock(r); }
      for (const c of chips) if (c.life > 0) { c.life -= dt; c.v.y -= 18 * dt; c.m.position.addScaledVector(c.v, dt); if (c.m.position.y < 0.08) { c.m.position.y = 0.08; c.v.set(c.v.x * 0.5, -c.v.y * 0.3, c.v.z * 0.5); } if (c.life <= 0) c.m.visible = false; else if (c.life < 0.3) c.m.scale.multiplyScalar(0.9); }
      for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t -= dt; f.sp.position.y += dt * 1.2; f.sp.material.opacity = Math.min(1, f.t * 2); if (f.t <= 0) { scene.remove(f.sp); f.sp.material.map.dispose(); f.sp.material.dispose(); floats.splice(i, 1); } }
    }
  };
}
