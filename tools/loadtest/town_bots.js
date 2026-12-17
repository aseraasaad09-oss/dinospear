// Bot players for the real 3D town (DINOSPEAR CITY). They speak the town's own
// online messages (channel "town-arms-<server>", event "m"), so a real game
// client sees them as normal players walking, dancing and fighting.
//   node town_bots.js --bots=40 --server=1
// Used by town3d.js, which also opens the real game and records it.
const WebSocket = require('ws');

function startTownBots({ url = 'ws://localhost:8787', server = 1, hz = 8 } = {}) {
  const bots = [];
  let center = { x: 0, y: 0.25, z: 0 }; // follows the real player, so the bots show up on screen
  const watcher = new WebSocket(url);
  watcher.on('open', () => watcher.send(JSON.stringify({ t: 'join', room: 'town-arms-' + server, id: 'watcher' })));
  watcher.on('message', (raw) => {
    const m = JSON.parse(raw);
    if (m.t === 'bc' && m.event === 'm' && m.payload && !String(m.payload.i).startsWith('bt') && Array.isArray(m.payload.p)) {
      center = { x: m.payload.p[0], y: m.payload.p[1], z: m.payload.p[2] };
    }
  });
  const stats = { sent: 0 };

  function add(n) {
    for (let k = 0; k < n; k++) {
      const i = bots.length;
      const id = 'bt' + String(i).padStart(3, '0');
      const ws = new WebSocket(url);
      const b = { id, ws, a: Math.random() * Math.PI * 2, r: 3 + Math.random() * 12, sp: (0.25 + Math.random() * 0.5) * (Math.random() < 0.5 ? -1 : 1), t: 0 };
      ws.on('open', () => {
        ws.send(JSON.stringify({ t: 'join', room: 'town-lobby', id }));
        ws.send(JSON.stringify({ t: 'track', room: 'town-lobby', meta: { srv: server } }));
        ws.send(JSON.stringify({ t: 'join', room: 'town-arms-' + server, id }));
        b.timer = setInterval(() => {
          b.t += 1 / hz;
          b.a += b.sp / hz;
          const x = center.x + Math.cos(b.a) * b.r, z = center.z + Math.sin(b.a) * b.r;
          const yaw = Math.atan2(-Math.sin(b.a) * b.sp, Math.cos(b.a) * b.sp);
          const e = [];
          if (Math.random() < 0.01) e.push({ t: 'o', k: 'dance' });
          if (Math.random() < 0.03) e.push({ t: 'm' });
          const payload = { i: id, n: 'بوت ' + (i + 1), p: [+x.toFixed(2), +center.y.toFixed(2), +z.toFixed(2), +yaw.toFixed(2)], h: 100, a: 0, w: '', sk: '', ch: -1, g: 0, e };
          ws.send(JSON.stringify({ t: 'bc', room: 'town-arms-' + server, event: 'm', payload }));
          stats.sent++;
        }, 1000 / hz);
      });
      ws.on('error', () => {});
      bots.push(b);
    }
  }
  function stop() {
    for (const b of bots) { clearInterval(b.timer); try { b.ws.send(JSON.stringify({ t: 'bc', room: 'town-arms-' + server, event: 'm', payload: { i: b.id, bye: 1 } })); b.ws.close(); } catch (e) {} }
    watcher.close();
  }
  return { add, stop, count: () => bots.length, stats, center: () => center };
}
module.exports = { startTownBots };

if (require.main === module) {
  const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? 'true']; }));
  const t = startTownBots({ server: +args.server || 1 });
  t.add(+args.bots || 40);
  console.log(`${t.count()} town bots walking on server ${+args.server || 1}. Ctrl+C to stop.`);
  process.on('SIGINT', () => { t.stop(); process.exit(0); });
}
