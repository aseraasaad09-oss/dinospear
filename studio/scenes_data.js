// SCENES DATA V01 — one story: {id, name, scenes: [{text, place, time, weather, mood, cam, secs, actors: [{model, color, name, x, z, y, r, path, steps: [{act, to, at, say, secs, ride, p}]}]}]}
// clean() is the only door: whatever comes from a link, from storage or from another device passes through it before it is drawn.
import { CAT, MOD, JOINTS } from './scenes_engine.js?v=V01';
export const MAX = { scenes: 40, actors: 16, steps: 8, path: 6 * 60 * 2, bytes: 190000 };
const KEY = 'ds_scenes', str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n) : '', num = (v, a, b, d) => { v = +v; return isFinite(v) ? Math.round(Math.min(b, Math.max(a, v)) * 100) / 100 : d; };
const JN = new Set([...JOINTS.human, ...JOINTS.beast]), pick = (k, v, d) => CAT[k].some(x => x.id === v) ? v : d;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function cleanScene(q) {
  q = q && typeof q === 'object' ? q : {}; const s = { text: str(q.text, 1200), place: pick('places', q.place, 'park'), time: pick('times', q.time, 'day'), weather: pick('weather', q.weather, 'clear'), mood: pick('moods', q.mood, 'calm'), cam: pick('cams', q.cam, 'auto'), secs: num(q.secs, 2, 60, 6), actors: [] };
  if (q.hand) s.hand = 1;
  for (const a of (Array.isArray(q.actors) ? q.actors : []).slice(0, MAX.actors)) { if (!a || !Object.hasOwn(MOD, a.model)) continue; const o = { model: a.model, x: num(a.x, -30, 30, 0), z: num(a.z, -40, 12, 0), r: num(a.r, -360, 360, 0), steps: [] }; if (a.y) o.y = num(a.y, 0, 12, 0); if (CAT.colors.some(c => c.id === a.color)) o.color = a.color; if (a.name) o.name = str(a.name, 24);
    if (Array.isArray(a.path) && a.path.length > 3) { o.path = a.path.slice(0, MAX.path).map(v => num(v, -40, 40, 0)); if (o.path.length % 2) o.path.pop(); }
    for (const t of (Array.isArray(a.steps) ? a.steps : []).slice(0, MAX.steps)) { if (!t) continue; const w = { act: t.act === 'pose' ? 'pose' : pick('acts', t.act, 'idle'), to: Object.hasOwn(MOD, t.to || '') ? t.to : '', say: str(t.say, 160) }; if (Array.isArray(t.at)) w.at = [num(t.at[0], -30, 30, 0), num(t.at[1], -40, 12, 0)]; if (t.secs) w.secs = num(t.secs, .5, 30, 2); if (Object.hasOwn(MOD, t.ride || '')) w.ride = t.ride;
      if (t.p && typeof t.p === 'object') { w.p = {}; for (const k in t.p) if (JN.has(k) && Array.isArray(t.p[k])) w.p[k] = [0, 1, 2].map(i => num(t.p[k][i], -3.2, 3.2, 0)); } o.steps.push(w); }
    s.actors.push(o); } return s; }
export function clean(q) { q = q && typeof q === 'object' ? q : {}; return { id: /^[a-z0-9]{4,20}$/.test(q.id) ? q.id : uid(), name: str(q.name, 60), at: num(q.at, 0, 9e15, 0), scenes: (Array.isArray(q.scenes) ? q.scenes : []).slice(0, MAX.scenes).map(cleanScene) }; }

export function all() { try { const j = JSON.parse(localStorage.getItem(KEY) || '{}'); return (Array.isArray(j.list) ? j.list : []).slice(0, 60).map(clean); } catch (e) { return []; } }
export function save(p) { // false: no room left (the key has to stay small enough for the account's sync)
  const l = all().filter(x => x.id !== p.id); if (p.scenes.length) l.unshift(clean({ ...p, at: Date.now() })); const s = JSON.stringify({ v: 1, list: l }); if (new Blob([s]).size > MAX.bytes) return false; try { localStorage.setItem(KEY, s); return true; } catch (e) { return false; } }
export function remove(id) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, list: all().filter(x => x.id !== id) })); } catch (e) {} }

// the link carries the whole story after the #, so nothing is stored on a server
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function pack(p) { const q = clean(p); delete q.at; const d = new TextEncoder().encode(JSON.stringify(q)); try { return 'z' + b64(new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())); } catch (e) { return 'j' + b64(d); } }
export async function unpack(s) { // stops at 1 MB, so a tiny link cannot blow up into a huge one
  if (!s || s.length > 400000) return null; try { const u = un64(s.slice(1)); let d = u; if (s[0] === 'z') { const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), L = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > 1e6) { r.cancel(); return null; } L.push(value); } d = new Uint8Array(await new Blob(L).arrayBuffer()); } else if (s[0] !== 'j') return null; const p = clean(JSON.parse(new TextDecoder().decode(d))); return p.scenes.length ? p : null; } catch (e) { return null; } }
export const fromHash = () => { const m = location.hash.match(/[#&]p=([\w-]+)/); return m ? unpack(m[1]) : Promise.resolve(null); };
