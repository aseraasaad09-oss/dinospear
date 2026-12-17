// Loaded into the real game page before its own scripts (Playwright addInitScript).
// It keeps the real Supabase client for everything else, but sends Realtime channels
// (broadcast + presence) through the local test server, so the 3D game can be filled
// with bot players without touching the live Supabase project.
(() => {
  const RELAY = window.__RELAY_URL || 'ws://localhost:8787';
  let real;
  const ws = new WebSocket(RELAY);
  const ready = new Promise((r) => ws.addEventListener('open', r));
  const rooms = new Map(); // room -> channel
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data), c = rooms.get(m.room);
    if (!c) return;
    if (m.t === 'joined') c._status('SUBSCRIBED');
    else if (m.t === 'presence') { c._state = {}; for (const id of m.ids) c._state[id] = [m.metas[id] || {}]; c._fire('presence', 'sync', {}); }
    else if (m.t === 'bc') c._fire('broadcast', m.event, { type: 'broadcast', event: m.event, payload: m.payload });
  });
  const tx = (o) => ready.then(() => ws.send(JSON.stringify(o)));
  function channel(name, opts) {
    const key = (opts && opts.config && opts.config.presence && opts.config.presence.key) || Math.random().toString(36).slice(2, 10);
    const hs = [];
    let cb = null;
    const c = {
      topic: name, _state: {},
      _fire(type, ev, data) { for (const h of hs) if (h.type === type && (h.ev === ev || h.ev === '*')) try { h.fn(data); } catch (err) { console.error(err); } },
      _status(s) { if (cb) cb(s); },
      on(type, filter, fn) { hs.push({ type, ev: (filter && filter.event) || '*', fn }); return c; },
      subscribe(fn) { cb = fn; rooms.set(name, c); tx({ t: 'join', room: name, id: key }); return c; },
      send(x) { tx({ t: 'bc', room: name, event: x.event, payload: x.payload }); return Promise.resolve('ok'); },
      track(meta) { tx({ t: 'track', room: name, meta }); return Promise.resolve('ok'); },
      untrack() { tx({ t: 'track', room: name, meta: {} }); return Promise.resolve('ok'); },
      presenceState() { return c._state; },
      unsubscribe() { tx({ t: 'leave', room: name }); rooms.delete(name); return Promise.resolve('ok'); },
    };
    return c;
  }
  function wrap(lib) {
    return Object.assign({}, lib, {
      createClient(...a) {
        const cl = lib.createClient(...a);
        cl.channel = channel;
        cl.removeChannel = (c) => c && c.unsubscribe();
        cl.removeAllChannels = () => { for (const c of [...rooms.values()]) c.unsubscribe(); };
        return cl;
      },
    });
  }
  Object.defineProperty(window, 'supabase', { configurable: true, get: () => real, set: (v) => { real = v && v.createClient ? wrap(v) : v; } });
})();
