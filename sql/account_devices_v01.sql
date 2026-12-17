-- DINOSPEAR account on every device V01 (V2.41.0)
-- 1) player_sync: the saves of one account follow it to every device (assets/js/ds_sync.js calls sync_push / sync_pull).
--    Every save is one row (key, value, time). The newer time always wins. Only the owner can read or write it, through the functions.
-- 2) account_devices: the phones and computers signed in to the account. At most 5 at once.
--    A device that was not seen for 60 days frees its place by itself.
-- 3) account_play: only ONE device (one tab) plays at a time. The newest one that starts a game takes the account;
--    the other one is told «this account is being played on another device» at its next heartbeat (assets/js/ds_devices.js).
-- 4) Removing a device needs the account password (checked here, on the server). If the account has a real email
--    (linked in ⚙️ My account), it also needs the link that Supabase Auth sends to that email: the removal waits in
--    device_remove_req until the owner opens the link and the page calls device_remove_confirm with a fresh email sign-in.
--    A removed device: its sign-in (auth.sessions row) is deleted, so it cannot refresh, and every page shows «removed» and signs it out.
-- Run once in Supabase → SQL editor. Safe to run again.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- 1) saves
create table if not exists public.player_sync (
  user_id uuid not null references auth.users(id) on delete cascade,
  k text not null check (char_length(k) between 1 and 80),
  v text,
  t bigint not null,                                   -- when the device saved it (ms)
  at bigint not null default (extract(epoch from clock_timestamp()) * 1000)::bigint,   -- when the server got it (ms)
  primary key (user_id, k)
);
create index if not exists player_sync_at on public.player_sync (user_id, at);
alter table public.player_sync enable row level security;
revoke all on public.player_sync from anon, authenticated;

-- ---------------------------------------------------------------- 2) devices
create table if not exists public.account_devices (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null check (device_id ~ '^[A-Za-z0-9_-]{8,64}$'),
  name text not null default '',
  kind text not null default '',
  session_id uuid,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  removed_at timestamptz,
  primary key (user_id, device_id)
);
create index if not exists account_devices_sid on public.account_devices (session_id);
alter table public.account_devices enable row level security;
revoke all on public.account_devices from anon, authenticated;

create table if not exists public.account_play (
  user_id uuid primary key references auth.users(id) on delete cascade,
  device_id text not null,
  tab text not null,
  game text not null default '',
  since timestamptz not null default now(),
  beat timestamptz not null default now()
);
alter table public.account_play enable row level security;
revoke all on public.account_play from anon, authenticated;

create table if not exists public.device_remove_req (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.device_remove_req enable row level security;
revoke all on public.device_remove_req from anon, authenticated;

create table if not exists public.device_pass_tries (
  user_id uuid not null,
  at timestamptz not null default now()
);
create index if not exists device_pass_tries_u on public.device_pass_tries (user_id, at);
alter table public.device_pass_tries enable row level security;
revoke all on public.device_pass_tries from anon, authenticated;

-- ---------------------------------------------------------------- helpers
create or replace function public._dev_sid() returns uuid
language sql stable set search_path = public as $$
  select nullif(coalesce(auth.jwt() ->> 'session_id', ''), '')::uuid
$$;

-- false when this sign-in belongs to a device that was removed from the account
create or replace function public._dev_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (
    select 1 from public.account_devices d
    where d.user_id = auth.uid() and d.session_id = public._dev_sid() and d.removed_at is not null)
$$;

-- the active devices of the account (the place a device holds)
create or replace function public._dev_list(p_uid uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', d.device_id, 'name', d.name, 'kind', d.kind,
           'last_seen', d.last_seen, 'since', d.created_at,
           'playing', exists (select 1 from public.account_play p where p.user_id = d.user_id and p.device_id = d.device_id and p.beat > now() - interval '60 seconds'))
         order by d.last_seen desc), '[]'::jsonb)
  from public.account_devices d where d.user_id = p_uid and d.removed_at is null
$$;

create or replace function public._dev_remove(p_uid uuid, p_device text) returns void
language plpgsql security definer set search_path = public, auth as $$
declare s uuid;
begin
  update public.account_devices set removed_at = now() where user_id = p_uid and device_id = p_device and removed_at is null
    returning session_id into s;
  if s is not null then delete from auth.sessions where id = s and user_id = p_uid; end if;   -- it can't refresh its sign-in any more
  delete from public.account_play where user_id = p_uid and device_id = p_device;
end $$;

-- ---------------------------------------------------------------- 1) sync
create or replace function public.sync_push(p_data jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); kk text; e jsonb; n int := 0; tot bigint; nowms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if not public._dev_ok() then raise exception 'DEVICE_REMOVED'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then return 0; end if;
  select coalesce(sum(char_length(s.k) + char_length(coalesce(s.v, ''))), 0) into tot from public.player_sync s where s.user_id = uid;
  for kk, e in select j.key, j.value from jsonb_each(p_data) j loop
    continue when char_length(kk) not between 1 and 80 or jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 't') <> 'number';
    continue when (e ? 'v') and jsonb_typeof(e -> 'v') not in ('string', 'null');
    continue when char_length(coalesce(e ->> 'v', '')) > 200000;
    -- an account keeps at most ~4 MB of saves; past that only keys it already has can change
    continue when tot > 4000000 and not exists (select 1 from public.player_sync s where s.user_id = uid and s.k = kk);
    insert into public.player_sync as s (user_id, k, v, t, at)
      values (uid, kk, e ->> 'v', least((e ->> 't')::numeric, nowms + 86400000)::bigint, nowms)
      on conflict (user_id, k) do update set v = excluded.v, t = excluded.t, at = excluded.at where s.t < excluded.t;
    if found then n := n + 1; tot := tot + char_length(kk) + char_length(coalesce(e ->> 'v', '')); end if;
  end loop;
  return n;
end $$;

-- what changed since p_since (server ms); 0 = everything. Returns { data: { key: { v, t } }, at: server ms now }
create or replace function public.sync_pull(p_since bigint default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d jsonb;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if not public._dev_ok() then raise exception 'DEVICE_REMOVED'; end if;
  select coalesce(jsonb_object_agg(s.k, jsonb_build_object('v', s.v, 't', s.t)), '{}'::jsonb) into d
    from public.player_sync s where s.user_id = uid and s.at > coalesce(p_since, 0) - 10000;
  return jsonb_build_object('data', d, 'at', (extract(epoch from clock_timestamp()) * 1000)::bigint);
end $$;

-- ---------------------------------------------------------------- 2) devices
-- every page calls this (now and then): registers this device or tells it why it can't stay
create or replace function public.device_hello(p_device text, p_name text default '', p_kind text default '') returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); sid uuid := public._dev_sid(); r public.account_devices%rowtype; had boolean; n int; started timestamptz;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if p_device is null or p_device !~ '^[A-Za-z0-9_-]{8,64}$' then raise exception 'BAD_DEVICE'; end if;
  if not public._dev_ok() then return jsonb_build_object('ok', false, 'why', 'removed'); end if;
  -- a device nobody used for 60 days gives its place back
  update public.account_devices set removed_at = now() where user_id = uid and removed_at is null and last_seen < now() - interval '60 days';
  select * into r from public.account_devices where user_id = uid and device_id = p_device;
  had := found;
  if had and r.removed_at is not null then
    -- removed before: it may come back only with a NEW sign-in (password again) made after it was removed
    select s.created_at into started from auth.sessions s where s.id = sid and s.user_id = uid;
    if started is null or started <= r.removed_at then return jsonb_build_object('ok', false, 'why', 'removed'); end if;
  end if;
  if not had or r.removed_at is not null then
    select count(*) into n from public.account_devices where user_id = uid and removed_at is null;
    if n >= 5 then return jsonb_build_object('ok', false, 'why', 'limit', 'max', 5, 'devices', public._dev_list(uid)); end if;
  end if;
  insert into public.account_devices as d (user_id, device_id, name, kind, session_id)
    values (uid, p_device, left(coalesce(p_name, ''), 40), left(coalesce(p_kind, ''), 12), sid)
    on conflict (user_id, device_id) do update set
      name = case when excluded.name <> '' then excluded.name else d.name end,
      kind = case when excluded.kind <> '' then excluded.kind else d.kind end,
      session_id = coalesce(excluded.session_id, d.session_id),
      last_seen = now(),
      created_at = case when d.removed_at is not null then now() else d.created_at end,
      removed_at = null;
  select count(*) into n from public.account_devices where user_id = uid and removed_at is null;
  return jsonb_build_object('ok', true, 'count', n, 'max', 5);
end $$;

create or replace function public.device_list() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'LOGIN'; end if;
  return jsonb_build_object('devices', public._dev_list(uid), 'max', 5,
    'email_step', exists (select 1 from auth.users u where u.id = uid and u.email_confirmed_at is not null and u.email !~* '@players\.aserworld\.com$'));
end $$;

-- step 1 of removing a device: the account password. With a real email on the account, the removal then waits for the email link.
create or replace function public.device_remove(p_device text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, auth, extensions as $$
declare uid uuid := auth.uid(); pw text; em text; conf timestamptz; tries int; rid uuid;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if not public._dev_ok() then raise exception 'DEVICE_REMOVED'; end if;
  if not exists (select 1 from public.account_devices where user_id = uid and device_id = p_device and removed_at is null) then
    return jsonb_build_object('ok', false, 'why', 'gone');
  end if;
  delete from public.device_pass_tries where at < now() - interval '1 day';
  select count(*) into tries from public.device_pass_tries where user_id = uid and at > now() - interval '15 minutes';
  if tries >= 5 then return jsonb_build_object('ok', false, 'why', 'slow'); end if;
  select u.encrypted_password, u.email, u.email_confirmed_at into pw, em, conf from auth.users u where u.id = uid;
  if pw is null or coalesce(p_password, '') = '' or pw <> extensions.crypt(regexp_replace(p_password, '\s', '', 'g'), pw) then
    insert into public.device_pass_tries (user_id) values (uid);
    return jsonb_build_object('ok', false, 'why', 'password');
  end if;
  delete from public.device_pass_tries where user_id = uid;
  if conf is not null and em !~* '@players\.aserworld\.com$' then
    delete from public.device_remove_req where user_id = uid and (done_at is not null or created_at < now() - interval '1 day');
    insert into public.device_remove_req (user_id, device_id) values (uid, p_device) returning id into rid;
    return jsonb_build_object('ok', true, 'pending', true, 'req', rid,
      'email', regexp_replace(em, '^(.)[^@]*(@.*)$', '\1•••\2'));
  end if;
  perform public._dev_remove(uid, p_device);
  return jsonb_build_object('ok', true, 'removed', true);
end $$;

-- step 2 (accounts with a real email): the page that the email link opens calls this. The sign-in must come from that email link,
-- made after the removal was asked (Supabase puts it in the token: amr = otp / magiclink, with its time).
create or replace function public.device_remove_confirm(p_req uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); q public.device_remove_req%rowtype; okmail boolean;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  select * into q from public.device_remove_req where id = p_req and user_id = uid;
  if not found or q.done_at is not null then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  if q.created_at < now() - interval '30 minutes' then return jsonb_build_object('ok', false, 'why', 'late'); end if;
  select exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) a
    where a ->> 'method' in ('otp', 'magiclink')
      and (a ->> 'timestamp')::numeric >= extract(epoch from q.created_at) - 5) into okmail;
  if not okmail then return jsonb_build_object('ok', false, 'why', 'email'); end if;
  perform public._dev_remove(uid, q.device_id);
  update public.device_remove_req set done_at = now() where id = q.id;
  return jsonb_build_object('ok', true, 'removed', true, 'device', q.device_id);
end $$;

-- ---------------------------------------------------------------- 3) one player at a time
-- a game page calls this when it opens: this tab takes the account (the other device is told at its next heartbeat)
create or replace function public.play_claim(p_device text, p_tab text, p_game text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); o public.account_play%rowtype; other text := null;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if not public._dev_ok() then return jsonb_build_object('ok', false, 'why', 'removed'); end if;
  if p_tab is null or p_tab !~ '^[A-Za-z0-9_-]{4,40}$' then raise exception 'BAD_TAB'; end if;
  select * into o from public.account_play where user_id = uid;
  if found and (o.device_id <> p_device or o.tab <> p_tab) and o.beat > now() - interval '60 seconds' then
    select coalesce(nullif(d.name, ''), '?') into other from public.account_devices d where d.user_id = uid and d.device_id = o.device_id;
    other := coalesce(other, '?');
  end if;
  insert into public.account_play as a (user_id, device_id, tab, game, since, beat)
    values (uid, p_device, p_tab, left(coalesce(p_game, ''), 40), now(), now())
    on conflict (user_id) do update set device_id = excluded.device_id, tab = excluded.tab, game = excluded.game, since = now(), beat = now();
  return jsonb_build_object('ok', true, 'took_from', other);
end $$;

-- every ~20 s while the game is on screen
create or replace function public.play_beat(p_device text, p_tab text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); o public.account_play%rowtype; nm text;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if not public._dev_ok() then return jsonb_build_object('ok', false, 'why', 'removed'); end if;
  select * into o from public.account_play where user_id = uid;
  if found and o.device_id = p_device and o.tab = p_tab then
    update public.account_play set beat = now() where user_id = uid;
    return jsonb_build_object('ok', true);
  end if;
  if found and o.beat > now() - interval '60 seconds' then
    select d.name into nm from public.account_devices d where d.user_id = uid and d.device_id = o.device_id;
    return jsonb_build_object('ok', false, 'why', 'kicked', 'by', coalesce(nullif(nm, ''), '?'), 'same_device', o.device_id = p_device, 'game', o.game);
  end if;
  -- nobody plays now: this tab keeps playing quietly
  insert into public.account_play as a (user_id, device_id, tab, since, beat) values (uid, p_device, p_tab, now(), now())
    on conflict (user_id) do update set device_id = excluded.device_id, tab = excluded.tab, since = now(), beat = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.play_end(p_device text, p_tab text) returns void
language sql security definer set search_path = public as $$
  delete from public.account_play where user_id = auth.uid() and device_id = p_device and tab = p_tab
$$;

-- ---------------------------------------------------------------- who may call what
revoke all on function public._dev_sid() from public, anon, authenticated;
revoke all on function public._dev_ok() from public, anon, authenticated;
revoke all on function public._dev_list(uuid) from public, anon, authenticated;
revoke all on function public._dev_remove(uuid, text) from public, anon, authenticated;
revoke all on function public.sync_push(jsonb) from public, anon;
revoke all on function public.sync_pull(bigint) from public, anon;
revoke all on function public.device_hello(text, text, text) from public, anon;
revoke all on function public.device_list() from public, anon;
revoke all on function public.device_remove(text, text) from public, anon;
revoke all on function public.device_remove_confirm(uuid) from public, anon;
revoke all on function public.play_claim(text, text, text) from public, anon;
revoke all on function public.play_beat(text, text) from public, anon;
revoke all on function public.play_end(text, text) from public, anon;
grant execute on function public.sync_push(jsonb), public.sync_pull(bigint), public.device_hello(text, text, text), public.device_list(),
  public.device_remove(text, text), public.device_remove_confirm(uuid), public.play_claim(text, text, text), public.play_beat(text, text),
  public.play_end(text, text) to authenticated;
