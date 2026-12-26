/* DINOSPEAR HORROR · published levels V01 — kept in the same table as the stories of Story Forge (text_games), marked spec.kind = 'backrooms'. */
export const on = true;   // false in copies that have no published levels (Sahra)
const load = (s) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = new URL(s, import.meta.url).href; e.onload = ok; e.onerror = no; document.head.append(e); });
let sb = null; async function db() { if (sb) return sb; if (!window.ASER_KEY) await load('../../key.js'); if (!window.supabase) await load('../../assets/vendor/supabase-2.45.4.js'); if (!window.ASER_KEY) throw new Error('nokey'); return (sb = window.supabase.createClient('https://djpgranztcqxyfehynux.supabase.co', window.ASER_KEY, { auth: { persistSession: true, autoRefreshToken: true } })); }
const COLS = 'id,title,author,plays,spec';
export async function list(q) { const c = await db(); let r = c.from('text_games').select(COLS).eq('published', true).eq('hidden', false).eq('spec->>kind', 'backrooms').is('spec->>world', null).order('plays', { ascending: false }).limit(30); if (q) r = r.ilike('title', '%' + q.replace(/[%_]/g, '') + '%'); const x = await r; if (x.error) throw x.error; return x.data; }
export async function one(id) { const c = await db(), x = await c.from('text_games').select(COLS).eq('id', id).eq('spec->>kind', 'backrooms').single(); if (x.error) throw x.error; return x.data; }
export async function played(id) { try { const c = await db(); await c.rpc('text_game_play', { p_id: id }); } catch (e) { /* offline */ } }
/* the areas other players own in a world that repeats: one for each player, first come first placed. No table change: a row with spec.world = the world's id */
const me = async (c) => { const s = await c.auth.getSession(); return (s.data && s.data.session && s.data.session.user) || null; };
export async function parts(world) {
  const c = await db(), u = await me(c), x = await c.from('text_games').select('owner,author,spec').eq('published', true).eq('hidden', false).eq('spec->>kind', 'backrooms').eq('spec->>world', world).order('created_at', { ascending: true }).limit(100); if (x.error) throw x.error;
  const seen = new Set(); return x.data.filter((r) => r.spec.pack && r.spec.pack.L && !seen.has(r.owner) && seen.add(r.owner)).slice(0, 48).map((r) => ({ by: r.author, V: r.spec.pack.L[0], ...(u && u.id === r.owner ? { me: 1 } : {}) }));
}
export async function mine(world) { const c = await db(), u = await me(c); if (!u) return null; const x = await c.from('text_games').select('id,spec').eq('owner', u.id).eq('spec->>world', world).order('created_at', { ascending: true }).limit(1); return (x.data && x.data[0]) || null; }
/* → { id } or { err: 'login' | 'words' | text } */
export async function publish(P, about, id, world) {
  const c = await db(), s = await c.auth.getSession(), u = s.data && s.data.session && s.data.session.user; if (!u) return { err: 'login' };
  if (world && !id) { const o = await mine(world); if (o) id = o.id; }
  const words = [P.n, ...P.L.map((V) => V.n), ...P.L.flatMap((V) => V.o.filter((o) => o[0] === 'note').map((o) => o[4]))].filter(Boolean).join(' · '), row = { title: P.n, story: (about + ' — ' + words).slice(0, 6000), author: String((u.user_metadata && u.user_metadata.username) || P.by || '').slice(0, 24), spec: { kind: 'backrooms', pack: P, ...(world ? { world } : {}) }, published: true };
  const x = id ? await c.from('text_games').update(row).eq('id', id).select('id').single() : await c.from('text_games').insert(row).select('id').single(); if (x.error) return { err: /BAD_WORDS/.test(x.error.message) ? 'words' : x.error.message }; return { id: x.data.id };
}
