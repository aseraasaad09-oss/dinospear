// DINOSPEAR load test: N bot players in one room, all doing things at once.
//
//   node bots.js                                  -> 24 bots, 60 s, local test server
//   node bots.js --scenario=ramp                  -> 24, then 50, then 100 bots
//   node bots.js --scenario=badnet                -> half the bots on a slow, lossy network
//   node bots.js --scenario=serverdown            -> the test server drops everyone mid-test
//   node bots.js --scenario=market                -> every 5 s all bots try to buy the same item at once
//   node bots.js --mode=supabase                  -> real Supabase Realtime (needs SB_URL and SB_KEY)
//
// Options: --bots=24 --seconds=60 --hz=5 --room=loadtest-<time>
// Results: printed at the end and saved in reports/ (JSON + a short Markdown summary).
const fs = require('fs');
const path = require('path');
const { connect } = require('./transport');

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? 'true']; }));
const MODE = args.mode || 'local';
const SCENARIO = args.scenario || 'normal';
const HZ = +args.hz || 5;
const SECONDS = +args.seconds || (SCENARIO === 'ramp' ? 60 : 60);
const BOTS = +args.bots || 24;
const ROOM = args.room || `loadtest-${Date.now().toString(36)}`;
const URL = MODE === 'supabase' ? process.env.SB_URL : (args.url || 'ws://localhost:8787');
const KEY = process.env.SB_KEY;
if (MODE === 'supabase' && (!URL || !KEY)) { console.error('Set SB_URL and SB_KEY for --mode=supabase'); process.exit(1); }

const ACTIONS = ['farm', 'harvest', 'buy', 'sell', 'chat', 'enter_room', 'fight'];
const stats = { sent: 0, expected: 0, received: 0, lat: [], joinMs: [], reconnects: 0, errors: 0, peak: 0, phases: [] };
const bots = [];
let joinedCount = 0;

function pct(a, p) { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p / 100 * s.length))]; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startBot(i) {
  const id = `bot${String(i).padStart(3, '0')}`;
  const slow = SCENARIO === 'badnet' && i % 2 === 1; // every second bot has bad internet
  const bot = { id, x: Math.random() * 100, y: Math.random() * 100, dx: 0, dy: 0, slow, t: null, timer: null };
  const t0 = Date.now();
  try {
    bot.t = await connect({ mode: MODE, id, room: ROOM, url: URL, key: KEY });
  } catch (e) { stats.errors++; console.log(`[${id}] could not join: ${e.message}`); return; }
  stats.joinMs.push(Date.now() - t0);
  joinedCount++;
  const onMsg = (p) => {
    if (!p || !p.sent) return;
    stats.received++;
    stats.lat.push(Date.now() - p.sent);
  };
  bot.t.on('pos', onMsg);
  bot.t.on('ev', onMsg);
  // Market race: when an item goes up, every bot tries to buy it in the same moment.
  bot.t.on('item', (it) => { bot.t.send('buy_try', { id, item: it.item }); });
  bot.t.on('sold', (s) => { bot.seen = bot.seen || {}; bot.seen[s.item] = s.to; });
  const out = (event, payload) => {
    if (!bot.t.connected) return;
    // The clock starts when the player acts, so bad-internet delay shows up in the numbers.
    payload.sent = Date.now();
    stats.sent++;
    stats.expected += Math.max(0, liveBots() - 1);
    if (slow && Math.random() < 0.05) return; // 5% of messages lost on bad internet
    const deliver = () => bot.t.send(event, payload);
    if (slow) setTimeout(deliver, 150 + Math.random() * 250); else deliver();
  };
  bot.timer = setInterval(() => {
    if (Math.random() < 0.1) { const a = Math.random() * Math.PI * 2; bot.dx = Math.cos(a); bot.dy = Math.sin(a); }
    bot.x = Math.max(0, Math.min(100, bot.x + bot.dx)); bot.y = Math.max(0, Math.min(100, bot.y + bot.dy));
    out('pos', { id, x: +bot.x.toFixed(1), y: +bot.y.toFixed(1), slow });
    if (Math.random() < 0.04) out('ev', { id, action: ACTIONS[Math.floor(Math.random() * ACTIONS.length)] });
  }, 1000 / HZ);
  bots.push(bot);
}

function liveBots() { return bots.filter((b) => b.t && b.t.connected).length; }

async function addBots(from, to) {
  // Everyone joins in the same moment ("crowd"), like a rush after an ad goes out.
  await Promise.all(Array.from({ length: to - from }, (_, k) => startBot(from + k)));
}

async function main() {
  console.log(`DINOSPEAR load test | mode=${MODE} scenario=${SCENARIO} bots=${BOTS} hz=${HZ} room=${ROOM}`);
  // The harness itself is one more client: it sends live numbers to the spectator screen.
  const harness = await connect({ mode: MODE, id: 'harness', room: ROOM, url: URL, key: KEY });
  const started = Date.now();
  let lastLatIdx = 0;
  const tick = setInterval(() => {
    const live = liveBots();
    stats.peak = Math.max(stats.peak, live);
    const recent = stats.lat.slice(lastLatIdx); lastLatIdx = stats.lat.length;
    stats.reconnects = bots.reduce((s, b) => s + (b.t ? b.t.reconnects : 0), 0);
    harness.send('stats', {
      t: Math.round((Date.now() - started) / 1000), live, total: bots.length, sent: stats.sent,
      received: stats.received, loss: stats.expected ? +(100 * (1 - stats.received / stats.expected)).toFixed(1) : 0,
      p50: pct(recent, 50), p95: pct(recent, 95), reconnects: stats.reconnects, scenario: SCENARIO, mode: MODE,
    });
  }, 1000);

  if (SCENARIO === 'ramp') {
    for (const [n, secs] of [[24, SECONDS / 3], [50, SECONDS / 3], [100, SECONDS / 3]]) {
      const before = stats.lat.length;
      await addBots(bots.length, n);
      await sleep(secs * 1000);
      const sl = stats.lat.slice(before);
      stats.phases.push({ bots: n, p50: pct(sl, 50), p95: pct(sl, 95) });
      console.log(`  ${n} bots -> p50 ${pct(sl, 50)} ms, p95 ${pct(sl, 95)} ms`);
    }
  } else if (SCENARIO === 'market') {
    await addBots(0, BOTS);
    // The harness plays the shop server: the first buy it gets wins, everyone else is told no.
    const sales = new Map(); stats.market = { items: 0, sold: 0, doubleSales: 0, tries: 0, disagree: 0 };
    harness.on('buy_try', (b) => {
      stats.market.tries++;
      const s = sales.get(b.item);
      if (!s) { sales.set(b.item, { to: b.id, n: 1 }); stats.market.sold++; harness.send('sold', { item: b.item, to: b.id }); harness.send('ev', { id: b.id, action: 'buy', sent: Date.now() }); }
      else s.n++;
    });
    const end = Date.now() + SECONDS * 1000;
    while (Date.now() < end) {
      const item = `item${++stats.market.items}`;
      harness.send('item', { item });
      await sleep(5000);
    }
    await sleep(500);
    for (const [item, s] of sales) {
      const views = new Set(bots.map((b) => (b.seen || {})[item]).filter(Boolean));
      if (views.size > 1) stats.market.doubleSales++;
      if (bots.some((b) => (b.seen || {})[item] !== s.to)) stats.market.disagree++;
    }
    console.log(`  market: ${stats.market.items} items, ${stats.market.sold} sold, ${stats.market.tries} buy tries, ${stats.market.doubleSales} double sales, ${stats.market.disagree} items where a bot saw a different buyer`);
  } else {
    await addBots(0, BOTS);
    if (SCENARIO === 'serverdown') {
      await sleep(SECONDS * 400);
      console.log('  dropping the server now...');
      const downAt = Date.now();
      harness.admin('drop');
      await sleep(1500);
      while (liveBots() < bots.length && Date.now() - downAt < 20000) await sleep(200);
      stats.recoverMs = Date.now() - downAt;
      console.log(`  ${liveBots()}/${bots.length} bots back after ${stats.recoverMs} ms`);
      await sleep(SECONDS * 600 - stats.recoverMs);
    } else {
      await sleep(SECONDS * 1000);
    }
  }

  clearInterval(tick);
  bots.forEach((b) => { clearInterval(b.timer); b.t.close(); });
  harness.close();
  await sleep(300);

  const r = {
    date: new Date().toISOString(), mode: MODE, scenario: SCENARIO, room: ROOM, bots: bots.length, hz: HZ, seconds: SECONDS,
    joined: joinedCount, joinErrors: stats.errors, joinP95ms: pct(stats.joinMs, 95),
    sent: stats.sent, received: stats.received, expected: stats.expected,
    lossPct: Math.max(0, stats.expected ? +(100 * (1 - stats.received / stats.expected)).toFixed(2) : 0),
    latencyP50ms: pct(stats.lat, 50), latencyP95ms: pct(stats.lat, 95), latencyMaxms: pct(stats.lat, 100),
    reconnects: stats.reconnects, recoverMs: stats.recoverMs ?? null, phases: stats.phases, market: stats.market ?? null,
  };
  // On bad internet the network itself adds 150-400 ms, so that run is judged on staying connected.
  r.pass = (!r.market || (r.market.doubleSales === 0 && r.market.disagree === 0)) && r.joinErrors === 0 && r.latencyP95ms < (SCENARIO === 'badnet' ? 500 : 150) && r.lossPct < (SCENARIO === 'badnet' ? 6 : 1);
  console.log(JSON.stringify(r, null, 2));
  const dir = path.join(__dirname, 'reports');
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, `${MODE}_${SCENARIO}_${r.date.replace(/[:.]/g, '-')}`);
  fs.writeFileSync(base + '.json', JSON.stringify(r, null, 2));
  fs.writeFileSync(base + '.md', [
    `# Load test: ${SCENARIO} (${MODE})`, '',
    `- Bots: ${r.bots} (joined ${r.joined}, failed ${r.joinErrors}), ${HZ} messages/s each, ${SECONDS} s`,
    `- Latency: p50 ${r.latencyP50ms} ms, p95 ${r.latencyP95ms} ms, max ${r.latencyMaxms} ms`,
    `- Messages: sent ${r.sent}, delivered ${r.received} of ${r.expected} (${r.lossPct}% lost)`,
    `- Reconnects: ${r.reconnects}${r.recoverMs != null ? `, everyone back after ${r.recoverMs} ms` : ''}`,
    ...(r.market ? [`- Market: ${r.market.items} items, ${r.market.tries} buy tries, ${r.market.sold} sold, ${r.market.doubleSales} sold twice, ${r.market.disagree} where bots disagreed on the buyer`] : []),
    ...(r.phases.length ? ['', '| Bots | p50 ms | p95 ms |', '|---|---|---|', ...r.phases.map((p) => `| ${p.bots} | ${p.p50} | ${p.p95} |`)] : []),
    '', `Result: ${r.pass ? 'PASS' : 'FAIL'} (target: no join errors, ${SCENARIO === 'badnet' ? 'p95 under 500 ms, under 6% lost' : 'p95 under 150 ms, under 1% lost'})`,
  ].join('\n'));
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
