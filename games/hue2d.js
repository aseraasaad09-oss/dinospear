// HUE HERO · بطل الألوان — 2D mode V01 (9/12)
// Side-view levels: walk, jump on platforms, paint the grey world back, and paint the boss at the end of every level.
// Same 47 bosses, same colours, same charms and the same save as the 3D mode (everything comes in G from colors.html).
export function play2D(G) {
  const { $, T, COLS, NB, BOSS, save, keep, has, beaten, U, maxHp, maxTank, firstLeft, reward, say, sfx, chips, hearts, me, keys, joy, isTouch, pick, inp } = G;
  const cv = $('c2'), cx = cv.getContext('2d'); cv.hidden = false; $('gl').style.visibility = 'hidden';
  let W = 0, H = 0, K = 1; const VH = 600;
  function size() { const d = Math.min(2, devicePixelRatio || 1); W = cv.width = Math.round(innerWidth * d); H = cv.height = Math.round(innerHeight * d); K = H / VH; }
  addEventListener('resize', size); size();
  const GY = 520, LEN = 3300;
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hex = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  const mix = (h, k) => { const c = hex(h), l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return 'rgb(' + c.map(v => Math.round(l + (v - l) * Math.min(1, k))).join(',') + ')'; };
  let L, props, plats, splats, shots, goos, parts, boss, hero, camX, alive = true, endT = 0, mHeld = false, aim = null, jumpW = false;

  function level(i) {
    L = i; seed = (i === 'thief' ? 999 : i) * 7919 + 13; props = []; plats = []; splats = []; shots = []; goos = []; parts = [];
    for (let x = 420; x < 2500; x += 260 + rnd() * 160) plats.push({ x, y: 300 + rnd() * 150, w: 130 + rnd() * 140, h: 22, tc: 0x92400e, k: 0 });
    for (let x = 80; x < LEN - 500; x += 70 + rnd() * 110) {
      const t = rnd();
      if (t < 0.35) props.push({ type: 'tree', x, y: GY, w: 70, h: 150 + rnd() * 60, tc: [0x16a34a, 0x92400e], k: 0 });
      else if (t < 0.55) props.push({ type: 'house', x, y: GY, w: 120 + rnd() * 50, h: 100 + rnd() * 50, tc: [[0xfde68a, 0xfca5a5, 0xa5b4fc, 0x99f6e4][Math.floor(rnd() * 4)], [0xb91c1c, 0x1d4ed8, 0x7c3aed][Math.floor(rnd() * 3)]], k: 0 });
      else props.push({ type: 'flower', x, y: GY, w: 22, h: 40, tc: [[0xf472b6, 0xfacc15, 0xf97316, 0x60a5fa][Math.floor(rnd() * 4)], 0x22c55e], k: 0 });
    }
    if (i === 'thief') boss = { thief: true, name: T('سارق الألوان', 'The Colour Thief'), x: 2950, y: GY - 150, r: 120, bars: Object.fromEntries(COLS.map(c => [c.id, 0])), need: 18, cd: 2, t: 0, kind: 'ghost', tc: 0x18181b, paint: 0, hp: 1 };
    else { const B = BOSS(i); boss = Object.assign({}, B, { x: 2950, y: GY, r: 70 * B.scale, paint: 0, cd: 2, t: 0, vy: 0, hits: 0 }); }
    hero = { x: 120, y: GY, vx: 0, vy: 0, face: 1, ground: true, jumps: 0 }; me.hp = maxHp(); me.tank = maxTank(); hearts(); camX = 0; endT = 0;
    say((i === 'thief' ? '🌈 ' : '⚔️ ') + T('المرحلة ', 'Level ') + (i === 'thief' ? NB + 1 : i + 1) + ': ' + boss.name, 2600);
  }
  // ---- input (2D) ----
  const down = e => { if (e.pointerType === 'mouse') { mHeld = true; aim = e; } };
  const move = e => { if (e.pointerType === 'mouse') aim = e; };
  const up = e => { if (e.pointerType === 'mouse') mHeld = false; };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); addEventListener('pointerup', up);
  const kd = e => { if (e.code === 'Escape') quit(); if ((e.code === 'KeyW' || e.code === 'ArrowUp') && !e.repeat) jumpW = true; }; addEventListener('keydown', kd);
  const menuBtn = document.createElement('button'); menuBtn.textContent = '☰'; menuBtn.style.cssText = 'position:fixed;z-index:31;top:max(8px,env(safe-area-inset-top));left:8px;border:0;border-radius:12px;padding:6px 12px;font:900 18px system-ui;background:rgba(0,0,0,.5);color:#fff'; menuBtn.onclick = quit; document.body.appendChild(menuBtn);
  function quit() { alive = false; cv.hidden = true; $('gl').style.visibility = ''; menuBtn.remove(); removeEventListener('keydown', kd); removeEventListener('resize', size); removeEventListener('pointerup', up); $('bossBar').style.display = 'none'; G.onExit && G.onExit(); }

  const dmg = id => (id === 'purple' ? 1.4 : 2) * (id === 'orange' ? 2 : 1) * (1 + 0.15 * U('power'));
  function fire() {
    const C = COLS.find(c => c.id === me.col) || COLS[0], sx = hero.x + hero.face * 20, sy = hero.y - 60; let dx, dy;
    if (aim && !isTouch) { const r = cv.getBoundingClientRect(), wx = (aim.clientX - r.left) * (W / r.width) / K + camX, wy = (aim.clientY - r.top) * (H / r.height) / K; dx = wx - sx; dy = wy - sy; hero.face = dx >= 0 ? 1 : -1; }
    else if (Math.abs(boss.x - hero.x) < 800) { dx = boss.x - sx; dy = (boss.y - (boss.thief ? 0 : boss.r)) - sy - Math.abs(boss.x - sx) * 0.25; }
    else { dx = hero.face; dy = -0.45; }
    const l = Math.hypot(dx, dy) || 1, sp = 780;
    shots.push({ x: sx, y: sy, vx: dx / l * sp, vy: dy / l * sp, c: C, big: C.id === 'blue', s: 1 + 0.15 * U('splash') }); sfx(300 + Math.random() * 200, 0.06, 'sine');
  }
  function paintAt(x, y, sh) {
    const r = (sh.big ? 110 : 60) * sh.s; splats.push({ x, y, r: r * 0.45 * (0.7 + Math.random() * 0.5), c: sh.c.css }); if (splats.length > 260) splats.shift();
    props.concat(plats).forEach(p => { const pcx = p.x + (p.w || 0) / 2; if (Math.abs(pcx - x) < r + (p.w || 0) / 2 && y > p.y - (p.h || 0) - r && y < p.y + r + 30) p.k = Math.min(1, p.k + (sh.big ? 0.5 : 0.34)); });
  }
  function burst(x, y) { for (let i = 0; i < 46; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 900, c: COLS[i % COLS.length].css, life: 1.4 }); }
  function hurt() { me.hp--; hearts(); sfx(140, 0.25, 'sawtooth'); if (me.hp <= 0) { me.hp = maxHp(); hearts(); hero.x = 120; hero.y = GY; hero.vy = 0; if (!boss.thief) boss.paint = Math.max(0, boss.paint - boss.hp * 0.3); say(T('رجعت لأول المرحلة — كمّل!', 'Back to the start — go on!'), 1800); } }
  function bossBar() {
    const bb = $('bossBar'); if (Math.abs(boss.x - hero.x) > 1100) { bb.style.display = 'none'; return; } bb.style.display = 'block'; $('bossName').textContent = boss.name + (boss.thief ? '' : ' · ' + (boss.i + 1) + '/' + NB);
    $('bossB').innerHTML = boss.thief ? COLS.map(c => '<i><u style="width:' + (boss.bars[c.id] / boss.need * 100) + '%;background:' + c.css + '"></u></i>').join('') : '<i><u style="width:' + (boss.paint / boss.hp * 100) + '%;background:linear-gradient(90deg,#ef4444,#facc15,#22c55e,#3b82f6,#a855f7)"></u></i>';
  }
  function next() {
    const n = firstLeft();
    if (n >= 0) level(n); else if (!save.won) level('thief'); else { say('🏆 ' + T('خلّصت كل الزعما!', 'You beat every boss!'), 3000); setTimeout(quit, 2500); }
  }

  function step(dt) {
    // move + jump
    let ix = 0; if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1; if (joy.id != null) ix = joy.x;
    let jump = inp.jump() || jumpW; jumpW = false; if (joy.id != null && joy.y < -0.6 && !hero.joyUp) { jump = true; hero.joyUp = true; } if (joy.id == null || joy.y > -0.3) hero.joyUp = false;
    const sp = me.col === 'yellow' ? 430 : 300; hero.vx = ix * sp; if (Math.abs(ix) > 0.1 && !(mHeld && !isTouch)) hero.face = ix > 0 ? 1 : -1;
    if (jump && (hero.ground || (has('green') && hero.jumps < 2))) { hero.vy = -760; hero.ground = false; hero.jumps++; sfx(520, 0.1, 'sine'); }
    const py = hero.y; hero.vy += 1800 * dt; hero.x = Math.max(20, Math.min(LEN - 20, hero.x + hero.vx * dt)); hero.y += hero.vy * dt; hero.ground = false;
    if (hero.y >= GY) { hero.y = GY; hero.vy = 0; hero.ground = true; hero.jumps = 0; }
    else if (hero.vy > 0) for (const p of plats) if (hero.x > p.x - 10 && hero.x < p.x + p.w + 10 && py <= p.y && hero.y >= p.y) { hero.y = p.y; hero.vy = 0; hero.ground = true; hero.jumps = 0; }
    camX += (Math.max(0, Math.min(LEN - W / K, hero.x - W / K * 0.4)) - camX) * Math.min(1, dt * 6);
    // paint
    me.cd = (me.cd || 0) - dt; me.tank = Math.min(maxTank(), me.tank + dt * 9 * (1 + 0.3 * U('refill')));
    if ((inp.paint() || mHeld) && me.cd <= 0 && me.tank >= 3 && endT <= 0) { me.cd = me.col === 'purple' ? 0.07 : 0.16; me.tank -= 3; fire(); }
    $('tank').firstChild.style.width = (me.tank / maxTank() * 100) + '%';
    // shots
    for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; let gone = s.x < -50 || s.x > LEN + 50 || s.y > GY + 40;
      const by = boss.thief ? boss.y : boss.y - boss.r;
      if (!gone && endT <= 0 && Math.hypot(s.x - boss.x, s.y - by) < boss.r + 12) { gone = true;
        if (boss.thief) { if (boss.bars[s.c.id] < boss.need) boss.bars[s.c.id]++; if (COLS.every(c => boss.bars[c.id] >= boss.need)) { save.won = true; keep(); burst(boss.x, by); endT = 3; say('🏆 ' + T('رجّعت كل الألوان للعالم!', 'You brought every colour back!'), 5000); props.concat(plats).forEach(p => p.k = 1); } }
        else { boss.paint = Math.min(boss.hp, boss.paint + dmg(s.c.id)); if (s.c.id === 'pink' && ++boss.hits % 10 === 0 && me.hp < maxHp()) { me.hp++; hearts(); } if (boss.paint >= boss.hp) { burst(boss.x, by); reward(boss.i); endT = 2.6; } } }
      if (!gone) for (const p of plats) if (s.x > p.x && s.x < p.x + p.w && s.y > p.y && s.y < p.y + p.h + 10) { paintAt(s.x, p.y, s); gone = true; break; }
      if (!gone) for (const p of props) if (p.type !== 'flower' && s.x > p.x && s.x < p.x + p.w && s.y > p.y - p.h && s.y < p.y) { paintAt(s.x, s.y, s); gone = true; break; }
      if (!gone && s.y >= GY) { paintAt(s.x, GY, s); gone = true; }
      if (gone) shots.splice(i, 1); }
    // boss
    boss.t += dt;
    if (endT > 0) { endT -= dt; if (endT <= 0) { if (boss.thief) { setTimeout(quit, 600); alive = alive; } else next(); return; } }
    else if (hero.x > 2200) {
      if (!boss.thief) { boss.vy = (boss.vy || 0) + 1800 * dt; boss.y = Math.min(GY, boss.y + boss.vy * dt); if (boss.y >= GY && Math.random() < dt * 0.8) boss.vy = -650; boss.x += Math.sign(hero.x - boss.x) * 60 * dt; boss.x = Math.max(2500, Math.min(LEN - 80, boss.x)); }
      else { boss.x = 2950 + Math.sin(boss.t * 0.7) * 220; boss.y = GY - 170 + Math.sin(boss.t * 2) * 50; }
      boss.cd -= dt; if (boss.cd <= 0) { boss.cd = (boss.thief ? 0.7 : 1.5 + Math.random()) * (me.col === 'cyan' ? 1.8 : 1) * (boss.thief ? 1 : Math.max(0.55, 1 - boss.i / 120));
        const sx = boss.x, sy = boss.thief ? boss.y : boss.y - boss.r, t = 0.9, dx = hero.x - sx; goos.push({ x: sx, y: sy, vx: dx / t, vy: ((hero.y - 40) - sy - 0.5 * 900 * t * t) / t }); }
    }
    for (let i = goos.length - 1; i >= 0; i--) { const g = goos[i]; g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt; let gone = g.y > GY + 10;
      if (!gone && Math.hypot(g.x - hero.x, g.y - (hero.y - 40)) < 34) { gone = true; hurt(); }
      if (gone) { if (g.y > GY) splats.push({ x: g.x, y: GY, r: 30, c: '#27272a' }); goos.splice(i, 1); } }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.vy += 1200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) parts.splice(i, 1); }
    bossBar();
  }

  // ---- drawing ----
  function draw() {
    const all = props.concat(plats), wk = Math.min(1, all.reduce((a, p) => a + p.k, 0) / all.length * 1.3 + (save.won ? 1 : 0));
    $('world').textContent = '🌈 ' + Math.round(all.reduce((a, p) => a + p.k, 0) / all.length * 100) + '%';
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(0x38bdf8, wk)); g.addColorStop(1, mix(0xbae6fd, wk)); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.save(); cx.scale(K, K);
    // far hills (slow)
    cx.fillStyle = mix(0x4d7c0f, wk * 0.8); cx.beginPath(); cx.moveTo(0, GY); for (let x = 0; x <= W / K + 40; x += 40) cx.lineTo(x, GY - 120 - Math.sin((x + camX * 0.3) / 160) * 50); cx.lineTo(W / K, GY); cx.fill();
    cx.translate(-camX, 0);
    // props
    for (const p of props) { if (p.x + p.w < camX - 50 || p.x > camX + W / K + 50) continue;
      if (p.type === 'tree') { cx.fillStyle = mix(p.tc[1], p.k); cx.fillRect(p.x + p.w / 2 - 8, p.y - p.h * 0.45, 16, p.h * 0.45); cx.fillStyle = mix(p.tc[0], p.k); cx.beginPath(); cx.arc(p.x + p.w / 2, p.y - p.h * 0.62, p.w * 0.62, 0, 7); cx.arc(p.x + p.w / 2 - 22, p.y - p.h * 0.5, p.w * 0.42, 0, 7); cx.arc(p.x + p.w / 2 + 22, p.y - p.h * 0.5, p.w * 0.42, 0, 7); cx.fill(); }
      else if (p.type === 'house') { cx.fillStyle = mix(p.tc[0], p.k); cx.fillRect(p.x, p.y - p.h, p.w, p.h); cx.fillStyle = mix(p.tc[1], p.k); cx.beginPath(); cx.moveTo(p.x - 12, p.y - p.h); cx.lineTo(p.x + p.w / 2, p.y - p.h - 60); cx.lineTo(p.x + p.w + 12, p.y - p.h); cx.fill(); cx.fillStyle = mix(0x78350f, p.k); cx.fillRect(p.x + p.w / 2 - 14, p.y - 46, 28, 46); cx.fillStyle = mix(0x7dd3fc, p.k); cx.fillRect(p.x + 14, p.y - p.h + 20, 26, 22); cx.fillRect(p.x + p.w - 40, p.y - p.h + 20, 26, 22); }
      else { cx.strokeStyle = mix(p.tc[1], p.k); cx.lineWidth = 4; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x, p.y - p.h); cx.stroke(); cx.fillStyle = mix(p.tc[0], p.k); cx.beginPath(); cx.arc(p.x, p.y - p.h, 10, 0, 7); cx.fill(); } }
    // ground + platforms
    cx.fillStyle = mix(0x22c55e, wk); cx.fillRect(camX - 10, GY, W / K + 20, VH - GY); cx.fillStyle = mix(0x92400e, wk); cx.fillRect(camX - 10, GY + 24, W / K + 20, VH - GY);
    for (const p of plats) { cx.fillStyle = mix(0x92400e, p.k); cx.beginPath(); cx.roundRect(p.x, p.y, p.w, p.h, 8); cx.fill(); cx.fillStyle = mix(0x22c55e, p.k); cx.fillRect(p.x, p.y, p.w, 7); }
    for (const s of splats) { cx.fillStyle = s.c; cx.globalAlpha = 0.9; cx.beginPath(); cx.ellipse(s.x, s.y + 2, s.r, s.r * 0.28, 0, 0, 7); cx.fill(); } cx.globalAlpha = 1;
    // boss
    drawBoss();
    // hero
    const im = G.heroImgs && G.heroImgs() && G.heroImgs()[0];
    cx.save(); cx.translate(hero.x, hero.y); cx.scale(hero.face, 1);
    if (im) cx.drawImage(im, -55, -110, 110, 110);
    else if (window.DSChar && DSChar.draw(cx, 0, 0, 108, { walk: hero.ground && Math.abs(hero.vx) > 20 ? performance.now() / 70 : 0, air: !hero.ground })) { /* the hero picked in 🎭 */ }
    else { const t = performance.now() / 120, a = hero.ground ? Math.sin(t) * Math.min(1, Math.abs(hero.vx) / 200) * 10 : 0;
      cx.fillStyle = '#1e293b'; cx.fillRect(-12 + a, -40, 10, 40); cx.fillRect(2 - a, -40, 10, 40); cx.fillStyle = '#6366f1'; cx.fillRect(-16, -80, 32, 42); cx.fillStyle = '#f2c49b'; cx.beginPath(); cx.arc(0, -96, 17, 0, 7); cx.fill(); cx.fillStyle = '#111'; cx.fillRect(6, -100, 5, 5); }
    const C = COLS.find(c => c.id === me.col) || COLS[0]; cx.strokeStyle = '#92400e'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(12, -60); cx.lineTo(36, -84); cx.stroke(); cx.fillStyle = C.css; cx.beginPath(); cx.arc(38, -87, 8, 0, 7); cx.fill();
    cx.restore();
    for (const s of shots) { cx.fillStyle = s.c.css; cx.beginPath(); cx.arc(s.x, s.y, s.big ? 11 : 8, 0, 7); cx.fill(); }
    cx.fillStyle = '#27272a'; for (const g2 of goos) { cx.beginPath(); cx.arc(g2.x, g2.y, 16, 0, 7); cx.fill(); }
    for (const p of parts) { cx.fillStyle = p.c; cx.globalAlpha = Math.max(0, p.life); cx.beginPath(); cx.arc(p.x, p.y, 8, 0, 7); cx.fill(); } cx.globalAlpha = 1;
    cx.restore();
  }
  function drawBoss() {
    const b = boss, k = b.thief ? 0 : b.paint / b.hp, r = b.r, x = b.x, y = b.y, t = b.t, body = b.thief ? '#18181b' : mix(b.tc, k), eye = b.thief ? '#fff' : '#ff2d2d';
    cx.save(); cx.translate(x, y); cx.scale(Math.sign(hero.x - x) || 1, 1);
    const eyes = (ex, ey, er) => { [-1, 1].forEach(sd => { cx.fillStyle = '#111'; cx.beginPath(); cx.arc(ex + sd * er * 1.6, ey, er * 1.3, 0, 7); cx.fill(); cx.fillStyle = eye; cx.beginPath(); cx.arc(ex + sd * er * 1.6 + er * 0.3, ey, er * 0.7, 0, 7); cx.fill(); }); };
    cx.fillStyle = body;
    if (b.kind === 'robot') { cx.fillRect(-r * 0.7, -r * 1.7, r * 1.4, r * 1.2); cx.fillRect(-r * 0.5, -r * 2.4, r, r * 0.65); cx.fillRect(-r * 0.55, -r * 0.5, r * 0.35, r * 0.5); cx.fillRect(r * 0.2, -r * 0.5, r * 0.35, r * 0.5); cx.fillStyle = '#38bdf8'; cx.fillRect(-r * 0.3, -r * 1.3, r * 0.6, r * 0.3); eyes(0, -r * 2.05, r * 0.1); }
    else if (b.kind === 'ghost') { cx.beginPath(); cx.moveTo(-r, 0); cx.quadraticCurveTo(-r, -r * 2.4, 0, -r * 2.4); cx.quadraticCurveTo(r, -r * 2.4, r, 0); for (let i = 0; i <= 6; i++) cx.lineTo(r - i * r / 3, -Math.sin(t * 6 + i) * 12 - (i % 2) * 16); cx.fill(); eyes(r * 0.15, -r * 1.6, r * 0.13); }
    else if (b.kind === 'dragon') { cx.beginPath(); cx.ellipse(0, -r * 0.9, r * 1.2, r * 0.75, 0, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(r * 1.1, -r * 1.7, r * 0.5, r * 0.35, -0.3, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(-r * 0.2, -r * 1.4); cx.lineTo(-r * 1.2, -r * 2.6 - Math.sin(t * 5) * 20); cx.lineTo(r * 0.4, -r * 1.5); cx.fill(); cx.beginPath(); cx.moveTo(-r, -r * 0.8); cx.lineTo(-r * 2, -r * 0.4); cx.lineTo(-r, -r * 0.5); cx.fill(); cx.fillRect(-r * 0.7, -r * 0.4, r * 0.3, r * 0.4); cx.fillRect(r * 0.4, -r * 0.4, r * 0.3, r * 0.4); eyes(r * 1.2, -r * 1.8, r * 0.09); }
    else { cx.beginPath(); cx.ellipse(0, -r * 0.85, r, r * 0.8, 0, 0, 7); cx.fill(); cx.fillRect(-r * 0.7, -r * 0.3, r * 0.3, r * 0.3); cx.fillRect(r * 0.4, -r * 0.3, r * 0.3, r * 0.3); cx.fillStyle = '#e7e5e4'; [-1, 1].forEach(sd => { cx.beginPath(); cx.moveTo(sd * r * 0.4, -r * 1.5); cx.lineTo(sd * r * 0.7, -r * 2.1); cx.lineTo(sd * r * 0.65, -r * 1.4); cx.fill(); }); cx.fillStyle = '#f97316'; cx.fillRect(r * 0.1, -r * 0.75, r * 0.6, r * 0.12); eyes(r * 0.35, -r * 1.1, r * 0.12); }
    cx.restore();
  }
  let last = performance.now();
  function frame(now) { if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!document.hidden) step(dt); if (alive) draw(); requestAnimationFrame(frame); }
  chips(); next(); requestAnimationFrame(frame);
}
