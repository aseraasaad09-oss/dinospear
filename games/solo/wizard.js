// INDIE 4) WIZARD DUEL · مبارزة السحرة — the boss wizards throw spells at you; cast the one that beats it before it lands. 🔥 beats 🌿, 🌿 beats 💧, 💧 beats 🔥.
import { game, T, beep, blob, rr, tri, text } from '../arcade/arcade.js';
const S = ['🔥', '💧', '🌿'], COL = ['#f97316', '#38bdf8', '#22c55e'], BEATS = [2, 0, 1];   // what each spell beats
const BOSS = [['The Ash Witch', 'ساحرة الرماد', '#7c2d12'], ['The Storm Mage', 'ساحر العاصفة', '#1e3a8a'], ['The Swamp King', 'ملك المستنقع', '#14532d']];
game({
  id: 'i_wizard', title: ['WIZARD DUEL', 'مبارزة السحرة'], sky: ['#1e1b4b', '#020617'],
  keys: [['Digit1', 'a'], ['Digit2', 'b'], ['Digit3', 'c'], ['KeyL', 'c']],
  help: ['3 boss wizards throw spells at you. Cast the spell that BEATS theirs before it lands: 💧 beats 🔥, 🌿 beats 💧, 🔥 beats 🌿. A good counter flies back and hurts the boss. Keys: 1 2 3.', '3 سحرة بوسات بيرموا عليك سحر. ارمي السحر اللي بيغلب سحرهم قبل ما يوصلك: 💧 تغلب 🔥، 🌿 تغلب 💧، 🔥 تغلب 🌿. لو صح، سحرك بيرجع يضرب البوس. الكيبورد: 1 2 3.'],
  btns: [{ k: 'a', label: ['🔥', '🔥'], col: '#f97316' }, { k: 'b', label: ['💧', '💧'], col: '#38bdf8' }, { k: 'c', label: ['🌿', '🌿'], col: '#22c55e' }],
  init(G) { G.b = 0; G.hp = 8; G.me = 5; G.sp = []; G.next = 1.2; G.cast = null; G.hurt = 0; },
  update(G, dt) {
    G.hurt = Math.max(0, G.hurt - dt);
    let pick = -1; if (G.hit('a')) pick = 0; if (G.hit('b')) pick = 1; if (G.hit('c')) pick = 2;
    if (pick >= 0) { G.cast = { k: pick, t: 0.25 }; beep(300 + pick * 200, 0.08, 'sine');
      const tgt = G.sp.filter(s => !s.back).sort((a, b) => a.x - b.x)[0];
      if (tgt && BEATS[pick] === tgt.k) { tgt.back = true; tgt.k = pick; G.score++; G.burst(tgt.x, 300, COL[pick], 12); }
      else if (tgt) { G.me--; G.hurt = 0.3; beep(120, 0.2, 'sawtooth'); if (G.me <= 0) return G.over(T('Your magic ran out…', 'سحرك خلص…')); } }
    if (G.cast) { G.cast.t -= dt; if (G.cast.t <= 0) G.cast = null; }
    const speed = 260 + G.b * 70 + G.t * 2; G.next -= dt;
    if (G.next <= 0) { G.next = Math.max(0.6, 1.5 - G.b * 0.25 - G.t * 0.006); G.sp.push({ x: 760, k: Math.floor(Math.random() * 3), back: false }); }
    G.sp.forEach(s => { s.x += (s.back ? 1.6 : -1) * speed * dt;
      if (s.back && s.x > 760) { s.gone = true; G.hp--; G.shake = 0.25; beep(880, 0.1, 'square'); G.burst(800, 280, '#fff', 20);
        if (G.hp <= 0) { G.score += 10; G.b++; if (G.b >= 3) return G.win(T('You beat all 3 wizards!', 'هزمت السحرة التلاتة!')); G.hp = 8 + G.b * 2; G.sp = []; G.next = 1.5; } }
      if (!s.back && s.x < 190) { s.gone = true; G.me--; G.hurt = 0.3; beep(120, 0.2, 'sawtooth'); if (G.me <= 0) G.over(T('The spell hit you!', 'السحر جه فيك!')); } });
    G.sp = G.sp.filter(s => !s.gone);
  },
  draw(G, cx) {
    for (let k = 0; k < 40; k++) blob(cx, (k * 97) % 960, (k * 53) % 300, 1.4, 1.4, '#fff', 0);
    rr(cx, 0, 430, 960, 110, 0, '#1e293b', 0);
    const bz = BOSS[Math.min(G.b, 2)];
    // the player wizard
    blob(cx, 150, 360, 40, 70, G.hurt ? '#f87171' : '#6d28d9', 4); tri(cx, [110, 300], [190, 300], [150, 200], '#4c1d95', 4); blob(cx, 150, 320, 22, 22, '#fde68a', 3); text(cx, '🪄', 205, 330, 34);
    // the boss
    blob(cx, 820, 340, 56, 90, bz[2], 4); tri(cx, [764, 260], [876, 260], [820, 140], '#0b0b12', 4); blob(cx, 820, 290, 28, 28, '#d6d3d1', 3); text(cx, '👁️', 820, 292, 26);
    text(cx, T(bz[0], bz[1]), 820, 110, 22, '#fff'); rr(cx, 740, 120, 160, 12, 6, '#334155', 0); rr(cx, 740, 120, 160 * Math.max(0, G.hp) / (8 + Math.min(G.b, 2) * 2), 12, 6, '#f43f5e', 0);
    G.sp.forEach(s => { cx.shadowColor = COL[s.k]; cx.shadowBlur = 24; blob(cx, s.x, 300, 26, 26, COL[s.k], 3); cx.shadowBlur = 0; text(cx, S[s.k], s.x, 310, 30); });
    if (G.cast) text(cx, S[G.cast.k], 240, 260, 46);
    text(cx, '💜'.repeat(Math.max(0, G.me)), 40, 50, 26, '#fff', 'left');
    text(cx, '💧>🔥  🌿>💧  🔥>🌿', 480, 510, 22, '#cbd5e1');
  }
});
