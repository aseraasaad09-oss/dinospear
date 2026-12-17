// Load test on the real SOMBIE game (3D): real game pages host the rooms, bot
// players join them over the same online messages the game uses, and the first
// host is recorded in 3D so you can watch what happens when the rooms fill up.
//
//   python3 -m http.server 8765        (repo root)
//   node relay.js                      (local test server)
//   node sombie_load.js --rooms=3 --hold=40
//
// Every room takes 8 players (the host + 7). Room 1 also gets 2 extra bots that
// should be told "the room is full".
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? 'true']; }));
const SITE = args.site || 'http://localhost:8765';
const RELAY = args.relay || 'ws://localhost:8787';
const ROOMS = +args.rooms || 3;
const HOLD = +args.hold || 40;
const OUT = path.join(__dirname, 'reports');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function bot(code, n) {
  const id = 'sb' + Math.random().toString(36).slice(2, 8);
  const room = 'sombie-room-' + code;
  const ws = new WebSocket(RELAY);
  const b = { id, n, code, inRoom: false, full: false, snaps: 0, snapBytes: 0, gaps: [], last: 0, spins: 0 };
  const send = (e, d) => ws.send(JSON.stringify({ t: 'bc', room, event: 'm', payload: { e, d, f: id } }));
  ws.on('open', () => {
    ws.send(JSON.stringify({ t: 'join', room, id }));
    ws.send(JSON.stringify({ t: 'track', room, meta: { id, name: 'بوت ' + n } }));
    let tries = 0;
    const hi = setInterval(() => { if (b.inRoom || b.full || ++tries > 6) return clearInterval(hi); send('hi', { name: 'بوت ' + n, own: [['hassan', 1]] }); }, 1200);
    send('hi', { name: 'بوت ' + n, own: [['hassan', 1]] });
    // Move like a player: change direction now and then, attack sometimes.
    let mx = 0, mz = 0;
    b.timer = setInterval(() => {
      if (!b.inRoom) return;
      if (Math.random() < 0.08) { const a = Math.random() * Math.PI * 2; mx = Math.cos(a); mz = Math.sin(a); }
      send('in', { mx: +mx.toFixed(2), mz: +mz.toFixed(2), atk: Math.random() < 0.3 ? 1 : 0, abl: Math.random() < 0.02 ? 1 : 0, dash: Math.random() < 0.02 ? 1 : 0 });
    }, 100);
  });
  ws.on('message', (raw) => {
    const m = JSON.parse(raw);
    if (m.t !== 'bc' || m.event !== 'm' || !m.payload) return;
    const { e, d } = m.payload;
    if (d && d.to && d.to !== id) return;
    if (e === 'room') b.inRoom = true;
    else if (e === 'full') b.full = true;
    else if (e === 'spin' && (!d.forId || d.forId === id)) b.spins++;
    else if (e === 'snap') {
      const now = Date.now();
      if (b.last) b.gaps.push(now - b.last);
      b.last = now; b.snaps++; b.snapBytes += raw.length;
    }
  });
  ws.on('error', () => {});
  b.stop = () => { clearInterval(b.timer); try { send('bye', {}); ws.close(); } catch (e) {} };
  return b;
}

async function openHost(browser, i) {
  const record = i === 0;
  const ctx = await browser.newContext({
    viewport: record ? { width: 1280, height: 720 } : { width: 640, height: 360 },
    ...(record ? { recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } } : {}),
  });
  await ctx.addInitScript({ path: path.join(__dirname, 'supabase_shim.js') });
  await ctx.addInitScript((mode) => {
    try { localStorage.setItem('ds_gfx_mode', mode); localStorage.setItem('aser_name', 'مضيف'); } catch (e) {}
    window.__fps = { frames: 0 }; const loop = () => { window.__fps.frames++; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }, record ? '3d' : '2d');
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.goto(SITE + '/games/sombie/', { waitUntil: 'load' });
  await sleep(2500);
  await page.click('[data-act="mode"]');
  await sleep(700);
  await page.click('[data-act="friends"]');
  await sleep(700);
  await page.click('[data-act="mkroom"]');
  await page.waitForSelector('.code', { timeout: 20000 });
  const code = (await page.textContent('.code')).trim();
  return { ctx, page, code, errors, record };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const hosts = [];
  for (let i = 0; i < ROOMS; i++) { hosts.push(await openHost(browser, i)); console.log(`  room ${i + 1}: code ${hosts[i].code}`); }
  const bots = [];
  let n = 0;
  // Fill the rooms a few players at a time, like people arriving after an ad.
  for (let wave = 0; wave < 7; wave++) {
    for (const h of hosts) bots.push(Object.assign(bot(h.code, ++n), { room: h.code }));
    await sleep(700);
  }
  await sleep(3000);
  const extra = [bot(hosts[0].code, ++n), bot(hosts[0].code, ++n)]; // room 1 is full now
  await sleep(4000);
  await hosts[0].page.screenshot({ path: path.join(OUT, 'sombie_room_full.jpg'), type: 'jpeg', quality: 80 });
  for (const h of hosts) await h.page.click('[data-act="hoststart"]').catch(() => {});
  await sleep(9000); // wheels spin, game starts
  const f0 = await hosts[0].page.evaluate(() => window.__fps.frames), t0 = Date.now();
  await sleep(HOLD * 1000);
  const fps = ((await hosts[0].page.evaluate(() => window.__fps.frames)) - f0) / ((Date.now() - t0) / 1000);
  await hosts[0].page.screenshot({ path: path.join(OUT, 'sombie_8_players_3d.jpg'), type: 'jpeg', quality: 80 });

  const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p / 100 * s.length))]; };
  const rooms = hosts.map((h, i) => {
    const bs = bots.filter((b) => b.room === h.code);
    const gaps = bs.flatMap((b) => b.gaps);
    const snaps = bs.reduce((s, b) => s + b.snaps, 0);
    return {
      room: i + 1, code: h.code, view: h.record ? '3D (recorded)' : '2D', players: 1 + bs.filter((b) => b.inRoom).length,
      botsInGame: bs.filter((b) => b.spins > 0).length,
      snapsPerSecPerBot: +(snaps / Math.max(1, bs.length) / (HOLD + 9)).toFixed(1),
      snapGapP95ms: pct(gaps, 95), snapKB: snaps ? +(bs.reduce((s, b) => s + b.snapBytes, 0) / snaps / 1024).toFixed(2) : 0,
      errors: [...new Set(h.errors)].slice(0, 5),
    };
  });
  const r = {
    date: new Date().toISOString(), totalPlayers: rooms.reduce((s, x) => s + x.players, 0), rooms,
    extraBotsToldFull: extra.filter((b) => b.full).length, extraBotsLetIn: extra.filter((b) => b.inRoom).length,
    hostFps3d: +fps.toFixed(1),
    note: 'Frame rate is from a software renderer on a test machine with no GPU; it is much lower than on a real phone.',
  };
  bots.concat(extra).forEach((b) => b.stop());
  const video = hosts[0].page.video();
  for (const h of hosts) await h.ctx.close();
  await browser.close();
  const stamp = r.date.replace(/[:.]/g, '-');
  try { fs.renameSync(await video.path(), path.join(OUT, `sombie_load_${stamp}.webm`)); r.video = `sombie_load_${stamp}.webm`; } catch (e) {}
  r.pass = rooms.every((x) => x.players === 8 && x.snapGapP95ms < 250) && r.extraBotsToldFull === 2 && r.extraBotsLetIn === 0;
  fs.writeFileSync(path.join(OUT, `sombie_load_${stamp}.json`), JSON.stringify(r, null, 2));
  fs.writeFileSync(path.join(OUT, `sombie_load_${stamp}.md`), [
    '# SOMBIE load test (real game pages + bot players)', '',
    `Total players: ${r.totalPlayers} in ${rooms.length} rooms. Extra players turned away from a full room: ${r.extraBotsToldFull} of 2.`, '',
    '| Room | View | Players | Bots playing | Updates/s per player | p95 gap between updates | Update size |', '|---|---|---|---|---|---|---|',
    ...rooms.map((x) => `| ${x.room} | ${x.view} | ${x.players}/8 | ${x.botsInGame} | ${x.snapsPerSecPerBot} | ${x.snapGapP95ms} ms | ${x.snapKB} KB |`),
    '', `Host frame rate in 3D with 8 players: ${r.hostFps3d} fps (${r.note})`, '', `Result: ${r.pass ? 'PASS' : 'FAIL'}`,
  ].join('\n'));
  console.log(JSON.stringify(r, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
