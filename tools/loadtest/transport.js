// One small interface over two backends, so the same bots can hit the local
// test server or the real Supabase Realtime project.
//   const t = await connect({ mode, id, room, url, key });
//   t.send(event, payload); t.on(event, cb); t.onPresence(cb); t.close();
const WebSocket = require('ws');

async function connectLocal({ id, room, url }) {
  const handlers = new Map();
  let presenceCb = () => {};
  let ws;
  let closedByUs = false;
  let joinedAt = 0;
  const t = {
    connected: false,
    reconnects: 0,
    send(event, payload) {
      if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'bc', room, event, payload }));
    },
    on(event, cb) { handlers.set(event, cb); },
    onPresence(cb) { presenceCb = cb; },
    admin(cmd) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'admin', cmd })); },
    close() { closedByUs = true; if (ws) ws.close(); },
    joinedAt: () => joinedAt,
  };
  function open() {
    return new Promise((resolve) => {
      ws = new WebSocket(url);
      ws.on('open', () => ws.send(JSON.stringify({ t: 'join', room, id })));
      ws.on('message', (raw) => {
        const m = JSON.parse(raw);
        if (m.t === 'joined') { t.connected = true; joinedAt = Date.now(); resolve(); }
        else if (m.t === 'presence') presenceCb(m.ids);
        else if (m.t === 'bc') { const h = handlers.get(m.event); if (h) h(m.payload); }
      });
      ws.on('close', () => {
        t.connected = false;
        if (closedByUs) return;
        // Come back by ourselves, like a real player whose app reconnects.
        setTimeout(() => { t.reconnects++; open(); }, 300 + Math.random() * 700);
      });
      ws.on('error', () => {});
    });
  }
  await open();
  return t;
}

async function connectSupabase({ id, room, url, key }) {
  const { createClient } = require('@supabase/supabase-js');
  const sb = createClient(url, key, { realtime: { params: { eventsPerSecond: 50 } } });
  const handlers = new Map();
  let presenceCb = () => {};
  const ch = sb.channel(room, { config: { broadcast: { self: false, ack: false }, presence: { key: id } } });
  const t = {
    connected: false,
    reconnects: 0,
    send(event, payload) { ch.send({ type: 'broadcast', event, payload }); },
    on(event, cb) { handlers.set(event, cb); ch.on('broadcast', { event }, (m) => cb(m.payload)); },
    onPresence(cb) { presenceCb = cb; },
    admin() {},
    close() { sb.removeChannel(ch); },
  };
  ch.on('presence', { event: 'sync' }, () => presenceCb(Object.keys(ch.presenceState())));
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('join timeout')), 15000);
    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') { clearTimeout(timer); t.connected = true; await ch.track({ id }); resolve(); }
      else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { t.connected = false; if (status !== 'CLOSED') t.reconnects++; }
    });
  });
  return t;
}

module.exports.connect = (opts) => (opts.mode === 'supabase' ? connectSupabase(opts) : connectLocal(opts));
