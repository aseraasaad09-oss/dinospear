// Local test server for the DINOSPEAR load test.
// It relays messages between clients in the same room (like Supabase Realtime
// broadcast + presence) and serves the spectator page.
//   node relay.js            -> ws://localhost:8787 , http://localhost:8787/
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8787;
const rooms = new Map(); // room -> Map(id -> socket)

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = url === '/' ? 'spectator.html' : url.replace(/^\/+/, '');
  const full = path.join(__dirname, file);
  if (!full.startsWith(__dirname) || !fs.existsSync(full)) { res.writeHead(404); return res.end('not found'); }
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' }[path.extname(full)] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  fs.createReadStream(full).pipe(res);
});

const wss = new WebSocketServer({ server });

function presence(room) {
  const members = rooms.get(room);
  if (!members) return;
  const ids = [...members.keys()];
  const metas = {};
  for (const [id, ws] of members) metas[id] = (ws.metas && ws.metas.get(room)) || {};
  const msg = JSON.stringify({ t: 'presence', room, ids, metas });
  for (const ws of members.values()) if (ws.readyState === 1) ws.send(msg);
}

wss.on('connection', (ws) => {
  ws.joined = new Map(); // room -> id
  ws.metas = new Map();  // room -> presence data (like Supabase track())
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join') {
      if (!rooms.has(m.room)) rooms.set(m.room, new Map());
      rooms.get(m.room).set(m.id, ws);
      ws.joined.set(m.room, m.id);
      ws.send(JSON.stringify({ t: 'joined', room: m.room }));
      presence(m.room);
    } else if (m.t === 'bc') {
      const members = rooms.get(m.room);
      if (!members) return;
      const me = ws.joined.get(m.room);
      const out = JSON.stringify({ t: 'bc', room: m.room, event: m.event, payload: m.payload });
      for (const [id, peer] of members) if (id !== me && peer.readyState === 1) peer.send(out);
    } else if (m.t === 'track') {
      ws.metas.set(m.room, m.meta || {});
      presence(m.room);
    } else if (m.t === 'leave') {
      const members = rooms.get(m.room), id = ws.joined.get(m.room);
      if (members && members.get(id) === ws) { members.delete(id); ws.joined.delete(m.room); presence(m.room); }
    } else if (m.t === 'admin' && m.cmd === 'drop') {
      // Simulate the server going down: close every connection.
      console.log('[relay] dropping all connections (server-down test)');
      for (const c of wss.clients) c.terminate();
    }
  });
  ws.on('close', () => {
    for (const [room, id] of ws.joined) {
      const members = rooms.get(room);
      if (members && members.get(id) === ws) { members.delete(id); presence(room); }
    }
  });
});

server.listen(PORT, () => console.log(`[relay] test server on ws://localhost:${PORT}  spectator: http://localhost:${PORT}/`));
