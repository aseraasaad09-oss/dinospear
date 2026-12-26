// PLANET online V01: players in the same country, or in the same 20 km of open planet, see each other. Supabase Realtime broadcast with the public key.
// It is quiet on purpose: nothing is sent while you are alone, and a player who stands still sends once in 3 seconds.
//   positions are whole-planet metres [x, y, z], so everybody's own drawing frame does not matter
import * as G from './gen.js';
export const net = { on: {}, room: '', people: 0, ok: false, off: false, id: Math.random().toString(36).slice(2, 10) }; let sb = null, ch = null, last = 0, lastKey = '', joining = 0;
export function start(client) { sb = client; }
export function roomOf(d, country) { if (country) return 'c' + country.id; const [la, lo] = G.toLL(d), y = Math.floor(la / .18), w = .18 / Math.max(.05, Math.cos((y + .5) * .18 * Math.PI / 180)); return 'g' + y + '_' + Math.floor(lo / w); }
export function join(room, me) {
  if (!sb || net.off || room === net.room || Date.now() - joining < 2500) return; joining = Date.now(); leave(); net.room = room;
  const c = ch = sb.channel('planet:' + room, { config: { broadcast: { self: false }, presence: { key: net.id } } }); for (const e of ['p', 's', 'h', 'k']) c.on('broadcast', { event: e }, m => { if (c === ch && m.payload && net.on[e]) try { net.on[e](m.payload); } catch (x) {} });
  c.on('presence', { event: 'sync' }, () => { if (c !== ch) return; const s = c.presenceState(); net.people = Object.keys(s).length; net.on.people && net.on.people(Object.keys(s)); lastKey = ''; });
  c.subscribe(st => { if (c !== ch) return; net.ok = st === 'SUBSCRIBED'; if (net.ok) c.track({ n: me.n }); net.on.state && net.on.state(); });
}
export function leave() { if (ch) { try { sb.removeChannel(ch); } catch (e) {} } ch = null; net.ok = false; net.room = ''; net.people = 0; net.on.people && net.on.people([]); }
export const send = (event, payload) => { if (ch && net.ok && net.people > 1) ch.send({ type: 'broadcast', event, payload }); };
export function tick(now, state) { if (!net.ok || net.people < 2) return; const s = state(), key = s.k + s.p.map(v => v.toFixed(1)).join(); if (now - last < (key === lastKey ? 3000 : 180)) return; last = now; lastKey = key; send('p', s); }
