-- DINOSPEAR planet V01: countries on the Earth-sized planet, ranks that rise with play, the admin code and the admin's helpers.
-- Run the whole file once in Supabase → SQL Editor. Running it again is safe. It only ADDS tables and functions.
-- Needs what is already there: city, city_member, city_event, town_wallet, profiles, bans, is_admin, is_banned, city_uname, _dev_ok.
-- The LAST line makes the owner's admin code and shows it once in the result. The code itself is never saved, only its SHA-256.
-- Files that use it: planet/*.js, assets/js/ds_rank.js, app/admin.html, app/ranks.html.
begin;

-- ===================================================== tables =====================================================
create table if not exists planet_country (
  city_id int primary key references city(id) on delete cascade,
  lat double precision not null check (lat between -89.5 and 89.5), lon double precision not null check (lon between -180 and 180),
  radius_km numeric(6,1) not null check (radius_km between 1 and 400),
  colors jsonb not null, flag int not null default 0 check (flag between 0 and 11), resource text not null default 'salt',
  rules jsonb not null default '{}', coin_img text check (coin_img is null or (length(coin_img) <= 60000 and coin_img ~ '^data:image/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$')),
  coin_v int not null default 0, created_at timestamptz not null default now());
create table if not exists play_rank (user_id uuid primary key references auth.users(id) on delete cascade, secs bigint not null default 0, last_at timestamptz not null default now(), day date not null default current_date, day_secs int not null default 0, paid int not null default 0);
create index if not exists play_rank_top on play_rank (secs desc);
create table if not exists admin_code (id bigserial primary key, hash bytea not null unique, kind text not null check (kind in ('owner','helper')), perms text[] not null default '{}', made_by uuid references auth.users(id) on delete cascade, uses int not null default 1, expires timestamptz not null, at timestamptz not null default now());
create table if not exists admin_helper (user_id uuid primary key references auth.users(id) on delete cascade, perms text[] not null, by_user uuid references auth.users(id) on delete set null, at timestamptz not null default now());
create table if not exists admin_try (user_id uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now());
create index if not exists admin_try_user on admin_try (user_id, at);
create table if not exists admin_log (id bigserial primary key, who uuid references auth.users(id) on delete set null, what text not null, target text, info text, at timestamptz not null default now());
create table if not exists planet_say (id bigserial primary key, msg text not null, by_name text, at timestamptz not null default now());
do $$ declare t text; begin
  foreach t in array array['planet_country','play_rank','admin_code','admin_helper','admin_try','admin_log','planet_say'] loop
    execute format('alter table %I enable row level security', t);            -- no policies: everything goes through the functions below
    execute format('revoke all on table %I from anon, authenticated', t);
  end loop;
end $$;

-- ===================================================== 1. ranks =====================================================
-- 30 ranks by minutes really played, on any device of the account together. Same list as assets/js/ds_rank.js.
create or replace function rank_at(p_secs bigint) returns int language sql immutable as $f$
  select count(*)::int - 1 from unnest(array[0,10,25,45,75,120,180,260,360,480,630,810,1020,1260,1560,1920,2340,2820,3360,3960,4680,5520,6480,7560,8760,10200,12000,14400,18000,24000]) m where m * 60 <= greatest(p_secs, 0) $f$;
-- one call a minute from the page. The time comes from the server's own clock, so ten devices on one account count once, and a fast clock counts nothing.
create or replace function rank_beat() returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); r play_rank; add int; was int; now_r int; gift int := 0;
begin
  if uid is null then raise exception 'LOGIN'; end if; if not _dev_ok() then raise exception 'REMOVED'; end if;
  insert into play_rank (user_id) values (uid) on conflict do nothing;
  select * into r from play_rank where user_id = uid for update;
  if r.day <> current_date then r.day := current_date; r.day_secs := 0; end if;
  add := floor(extract(epoch from now() - r.last_at))::int; if add > 150 then add := 0; end if;       -- a gap = the player was away
  add := greatest(0, least(add, 36000 - r.day_secs));                                               -- 10 hours a day is the most that counts
  was := r.paid; now_r := rank_at(r.secs + add);
  if now_r > was then
    select sum(20 * g)::int into gift from generate_series(was + 1, now_r) g;
    insert into town_wallet (user_id) values (uid) on conflict do nothing; update town_wallet set coins = coins + gift where user_id = uid;
  end if;
  update play_rank set secs = secs + add, last_at = now(), day = r.day, day_secs = r.day_secs + add, paid = greatest(paid, now_r) where user_id = uid;
  return jsonb_build_object('secs', r.secs + add, 'rank', now_r, 'up', now_r > was, 'gift', gift);
end $f$;
create or replace function rank_me() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object('secs', coalesce((select secs from play_rank where user_id = auth.uid()), 0), 'rank', rank_at(coalesce((select secs from play_rank where user_id = auth.uid()), 0))) $f$;
create or replace function rank_top() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('name', city_uname(t.user_id), 'secs', t.secs, 'rank', rank_at(t.secs), 'me', t.user_id is not distinct from auth.uid()) order by t.secs desc), '[]') from (select * from play_rank where secs > 0 order by secs desc limit 50) t $f$;

-- ===================================================== 2. admin code and helpers =====================================================
create or replace function admin_hash(p text) returns bytea language sql immutable as $f$ select sha256(convert_to(regexp_replace(upper(coalesce(p, '')), '[^A-Z0-9]', '', 'g'), 'UTF8')) $f$;
create or replace function admin_new_code(p_kind text, p_perms text[], p_by uuid, p_uses int, p_days int) returns text language plpgsql security definer set search_path to 'public' as $f$
declare raw text := upper(translate(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')); c text;
begin
  c := case p_kind when 'owner' then 'DINO' else 'HELP' end || '-' || substr(raw, 1, 4) || '-' || substr(raw, 5, 4) || '-' || substr(raw, 21, 4) || '-' || substr(raw, 25, 4) || '-' || substr(raw, 33, 4);
  insert into admin_code (hash, kind, perms, made_by, uses, expires) values (admin_hash(c), p_kind, p_perms, p_by, p_uses, now() + make_interval(days => p_days));
  return c;
end $f$;
-- what a helper may be allowed to do
create or replace function admin_perms_ok(p text[]) returns boolean language sql immutable as $f$ select coalesce(array_length(p, 1), 0) between 1 and 4 and p <@ array['say','mute','coins','country'] $f$;
create or replace function admin_can(p_perm text) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select auth.uid() is not null and (is_admin() or (not is_banned(auth.uid()) and exists (select 1 from admin_helper where user_id = auth.uid() and p_perm = any (perms)))) $f$;
create or replace function admin_me() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object('admin', is_admin(), 'perms', case when is_admin() then array['say','mute','coins','country'] else coalesce((select perms from admin_helper where user_id = auth.uid()), '{}') end) $f$;
-- answers {ok, why} and never raises after a wrong code, so that the wrong try stays counted (5 an hour)
create or replace function admin_redeem(p_code text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); c admin_code;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if is_banned(uid) then return jsonb_build_object('ok', false, 'why', 'BANNED'); end if;
  perform pg_advisory_xact_lock(hashtext('admcode' || uid::text)); delete from admin_try where at < now() - interval '1 day';
  if (select count(*) from admin_try where user_id = uid and at > now() - interval '1 hour') >= 5 then return jsonb_build_object('ok', false, 'why', 'SLOW'); end if;
  select * into c from admin_code where hash = admin_hash(p_code) and uses > 0 and expires > now() for update;
  if not found then insert into admin_try (user_id) values (uid); return jsonb_build_object('ok', false, 'why', 'WRONG'); end if;
  if c.kind = 'helper' and is_admin() then return jsonb_build_object('ok', false, 'why', 'ALREADY'); end if;       -- the owner testing a helper's code doesn't use it up
  update admin_code set uses = uses - 1 where id = c.id;
  if c.kind = 'owner' then update profiles set is_admin = true where id = uid; delete from admin_helper where user_id = uid;
  else insert into admin_helper (user_id, perms, by_user) values (uid, c.perms, c.made_by) on conflict (user_id) do update set perms = excluded.perms, by_user = excluded.by_user, at = now(); end if;
  insert into admin_log (who, what, target) values (uid, 'code_' || c.kind, city_uname(uid));
  return jsonb_build_object('ok', true, 'kind', c.kind, 'perms', c.perms);
end $f$;
create or replace function helper_code(p_perms text[]) returns text language plpgsql security definer set search_path to 'public' as $f$
begin
  if not is_admin() then raise exception 'ADMIN_ONLY'; end if; if not admin_perms_ok(p_perms) then raise exception 'BAD'; end if;
  if (select count(*) from admin_code where kind = 'helper' and uses > 0 and expires > now()) >= 20 then raise exception 'MAX'; end if;
  insert into admin_log (who, what, info) values (auth.uid(), 'helper_code', array_to_string(p_perms, ',')); return admin_new_code('helper', p_perms, auth.uid(), 1, 7);
end $f$;
create or replace function helper_set(p_user text, p_perms text[]) returns void language plpgsql security definer set search_path to 'public' as $f$
declare u uuid;
begin
  if not is_admin() then raise exception 'ADMIN_ONLY'; end if;
  select id into u from profiles where lower(username) = lower(btrim(p_user)) and not is_admin; if u is null then raise exception 'NO_USER'; end if;
  if coalesce(array_length(p_perms, 1), 0) = 0 then delete from admin_helper where user_id = u;
  elsif not admin_perms_ok(p_perms) then raise exception 'BAD';
  else insert into admin_helper (user_id, perms, by_user) values (u, p_perms, auth.uid()) on conflict (user_id) do update set perms = excluded.perms, by_user = excluded.by_user, at = now(); end if;
  insert into admin_log (who, what, target, info) values (auth.uid(), 'helper_set', p_user, array_to_string(p_perms, ','));
end $f$;
create or replace function helper_codes_off() returns int language plpgsql security definer set search_path to 'public' as $f$
declare n int; begin if not is_admin() then raise exception 'ADMIN_ONLY'; end if; update admin_code set uses = 0 where uses > 0; get diagnostics n = row_count; return n; end $f$;
create or replace function helper_list() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not is_admin() then raise exception 'ADMIN_ONLY'; end if;
  return jsonb_build_object('helpers', coalesce((select jsonb_agg(jsonb_build_object('name', city_uname(user_id), 'perms', perms, 'at', at) order by at) from admin_helper), '[]'),
    'codes', (select count(*) from admin_code where kind = 'helper' and uses > 0 and expires > now()),
    'log', coalesce((select jsonb_agg(jsonb_build_object('who', city_uname(l.who), 'what', l.what, 'target', l.target, 'info', l.info, 'at', l.at) order by l.id desc) from (select * from admin_log order by id desc limit 60) l), '[]'));
end $f$;
-- the work itself (country_del is for the owner only): say (a message to everyone on the planet) · mute (up to 72 hours) · unmute · coins (up to 500 to one player, 2000 a day for one helper) · coin_clear and country_del
create or replace function helper_do(p_cmd text, p_target text default '', p_arg text default '') returns text language plpgsql security definer set search_path to 'public' as $f$
declare u uuid; n int; c int; adm boolean := is_admin();
begin
  if not admin_can(case p_cmd when 'unmute' then 'mute' when 'coin_clear' then 'country' when 'country_del' then 'country' else p_cmd end) then raise exception 'ADMIN_ONLY'; end if;
  if p_cmd = 'country_del' and not adm then raise exception 'ADMIN_ONLY'; end if;
  if p_cmd in ('mute','unmute','coins') then
    select id into u from profiles where lower(username) = lower(btrim(p_target)); if u is null then raise exception 'NO_USER'; end if;
    if p_cmd = 'mute' and ((select is_admin from profiles where id = u) or (not adm and exists (select 1 from admin_helper where user_id = u))) then raise exception 'CANT'; end if;
  elsif p_cmd in ('coin_clear','country_del') then select p.city_id into c from planet_country p join city x on x.id = p.city_id where x.name = btrim(p_target); if c is null then raise exception 'NO_CITY'; end if; end if;
  if p_cmd in ('mute','coins') then if p_arg !~ '^[0-9]{1,6}$' then raise exception 'BAD'; end if; n := p_arg::int; end if;
  if p_cmd = 'say' then if length(btrim(coalesce(p_arg, ''))) = 0 then raise exception 'BAD'; end if; insert into planet_say (msg, by_name) values (left(btrim(p_arg), 200), city_uname(auth.uid()));
  elsif p_cmd = 'mute' then
    n := greatest(1, least(n, case when adm then 8760 else 72 end));
    insert into bans (user_id, until, reason, by_admin) values (u, now() + make_interval(hours => n), 'ADMIN', auth.uid()) on conflict (user_id) do update set until = case when adm then excluded.until else greatest(bans.until, excluded.until) end, reason = excluded.reason, by_admin = excluded.by_admin;
  elsif p_cmd = 'unmute' then
    if not adm and exists (select 1 from bans b join profiles p on p.id = b.by_admin where b.user_id = u and p.is_admin) then raise exception 'CANT'; end if;      -- a helper can't undo the owner
    delete from bans where user_id = u;
  elsif p_cmd = 'coins' then
    if n < 1 then raise exception 'BAD'; end if;
    if not adm then
      if u = auth.uid() or n > 500 then raise exception 'CANT'; end if; perform pg_advisory_xact_lock(hashtext('hcoins' || auth.uid()::text));
      if (select coalesce(sum(info::int), 0) from admin_log where who = auth.uid() and what = 'coins' and at > now() - interval '1 day') + n > 2000 then raise exception 'LIMIT'; end if;
    end if;
    perform set_config('ds.admin_gift', '1', true); insert into town_wallet (user_id) values (u) on conflict do nothing; update town_wallet set coins = least(2000000000, coins::bigint + n)::int where user_id = u; perform set_config('ds.admin_gift', '', true);
  elsif p_cmd = 'coin_clear' then update planet_country set coin_img = null, coin_v = coin_v + 1 where city_id = c;
  elsif p_cmd = 'country_del' then delete from planet_country where city_id = c;        -- off the planet; the city itself, its people and money stay
  else raise exception 'BAD'; end if;
  insert into admin_log (who, what, target, info) values (auth.uid(), p_cmd, left(p_target, 60), left(p_arg, 200)); return 'OK';
end $f$;

-- ===================================================== 3. countries on the planet =====================================================
create or replace function planet_km(a1 double precision, o1 double precision, a2 double precision, o2 double precision) returns double precision language sql immutable as $f$
  select 12742 * asin(least(1, sqrt(power(sin(radians(a2 - a1) / 2), 2) + cos(radians(a1)) * cos(radians(a2)) * power(sin(radians(o2 - o1) / 2), 2)))) $f$;
create or replace function planet_max_km(p_rank int) returns int language sql immutable as $f$ select 20 + 10 * greatest(0, p_rank) $f$;           -- a higher rank rules a bigger country: 20 … 310 km
create or replace function planet_price(p_km numeric) returns int language sql immutable as $f$ select (500 + ceil(p_km) * 10)::int $f$;
create or replace function planet_rules(p jsonb) returns jsonb language sql immutable as $f$
  select jsonb_build_object('pvp', coalesce(p ->> 'pvp', '') = 'true', 'guns', coalesce(p ->> 'guns', 'true') = 'true', 'visit', coalesce(p ->> 'visit', 'true') = 'true', 'night', case when p ->> 'night' in ('auto','day','night') then p ->> 'night' else 'auto' end, 'weather', case when p ->> 'weather' in ('clear','rain','snow','fog') then p ->> 'weather' else 'clear' end) $f$;
create or replace function planet_colors(p jsonb) returns jsonb language plpgsql immutable as $f$
declare k text; o jsonb := '{}';
begin foreach k in array array['a','b','c','wall','roof'] loop if coalesce(p ->> k, '') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'BAD_COLOR'; end if; o := o || jsonb_build_object(k, lower(p ->> k)); end loop; return o; end $f$;
create or replace function planet_set(p_city int, p jsonb) returns void language plpgsql security definer set search_path to 'public' as $f$
declare nm text := btrim(coalesce(p ->> 'coin', '')); ic text := btrim(coalesce(p ->> 'icon', '')); im text := p ->> 'img';
begin
  if nm = '' or length(nm) > 14 or nm ~ '[<>]' or ic = '' or length(ic) > 4 or ic ~ '[<>&"'']' then raise exception 'BAD_COIN'; end if;
  if im is not null and (length(im) > 60000 or im !~ '^data:image/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$') then raise exception 'BAD_IMG'; end if;
  if coalesce(p ->> 'resource', '') not in ('salt','gold','wheat','fish','wood','oil') or coalesce(p ->> 'flag', '') !~ '^([0-9]|1[01])$' then raise exception 'BAD'; end if;
  update city set coin_name = nm, coin_icon = ic where id = p_city;
  update planet_country set colors = planet_colors(p -> 'colors'), flag = (p ->> 'flag')::int, resource = p ->> 'resource', rules = planet_rules(coalesce(p -> 'rules', '{}')),
    coin_v = coin_v + (coin_img is distinct from im)::int, coin_img = im where city_id = p_city;
end $f$;
-- found a country: {name, lat, lon, km, world, colors, flag, resource, rules, coin, icon, img}. Someone who already rules a city puts that city on the planet instead.
create or replace function planet_found(p jsonb) returns int language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); id0 int; la float8; lo float8; km numeric; w text := p ->> 'world'; pr int; nm text := btrim(coalesce(p ->> 'name', ''));
begin
  if uid is null then raise exception 'LOGIN'; end if; if is_banned(uid) then raise exception 'BANNED'; end if;
  begin la := (p ->> 'lat')::float8; lo := (p ->> 'lon')::float8; km := round((p ->> 'km')::numeric, 1); exception when others then raise exception 'BAD_PLACE'; end;
  if la is null or lo is null or km is null or not (la between -85 and 85) or not (lo between -180 and 180) or not (km between 1 and 400) then raise exception 'BAD_PLACE'; end if;
  if w is null or w not in ('land','sea','desert','mountain','snow','forest') then raise exception 'BAD'; end if;
  if km > planet_max_km((rank_me() ->> 'rank')::int) and not is_admin() then raise exception 'RANK_AREA'; end if;
  perform pg_advisory_xact_lock(hashtext('planet_found'));
  select id into id0 from city where owner = uid order by is_main, id limit 1;
  if exists (select 1 from planet_country where city_id = id0) then raise exception 'HAVE_CITY'; end if;
  if exists (select 1 from planet_country q where planet_km(la, lo, q.lat, q.lon) < km + q.radius_km) then raise exception 'TAKEN'; end if;
  pr := planet_price(km); insert into town_wallet (user_id) values (uid) on conflict do nothing;
  update town_wallet set coins = coins - pr where user_id = uid and coins >= pr; if not found then raise exception 'NO_COINS'; end if;
  if id0 is null then
    if char_length(nm) not between 2 and 24 or nm ~ '[<>]' then raise exception 'BAD_NAME'; end if;
    begin insert into city (name, terrain, theme, founded_by, owner) values (nm, w, w, uid, uid) returning id into id0; exception when unique_violation then raise exception 'NAME_TAKEN'; end;
    insert into city_member (user_id, city_id) values (uid, id0) on conflict (user_id) do update set city_id = excluded.city_id, joined_at = now();
  end if;
  insert into planet_country (city_id, lat, lon, radius_km, colors) values (id0, la, lo, km, planet_colors(p -> 'colors'));
  perform planet_set(id0, p); insert into city_event (city_id, kind, info) values (id0, 'planet', jsonb_build_object('who', city_uname(uid), 'km', km)); return id0;
end $f$;
create or replace function planet_edit(p_city int, p jsonb) returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null or ((select owner from city where id = p_city) is distinct from auth.uid() and not is_admin()) or is_banned(auth.uid()) then raise exception 'NOT_OWNER'; end if;
  if not exists (select 1 from planet_country where city_id = p_city) then raise exception 'NO_CITY'; end if; perform planet_set(p_city, p);
end $f$;
create or replace function planet_list() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'ruler', city_uname(c.owner), 'mine', auth.uid() is not null and c.owner is not distinct from auth.uid(), 'world', c.terrain, 'lat', p.lat, 'lon', p.lon, 'km', p.radius_km, 'colors', p.colors, 'flag', p.flag, 'resource', p.resource, 'rules', p.rules,
    'coin', c.coin_name, 'icon', c.coin_icon, 'coin_v', case when p.coin_img is null then 0 else greatest(1, p.coin_v) end, 'people', (select count(*) from city_member m where m.city_id = c.id)) order by c.id), '[]') from planet_country p join city c on c.id = p.city_id $f$;
create or replace function planet_coin(p_city int) returns text language sql stable security definer set search_path to 'public' as $f$ select coin_img from planet_country where city_id = p_city $f$;
create or replace function planet_news() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object('banned', auth.uid() is not null and is_banned(auth.uid()), 'say', (select jsonb_build_object('id', id, 'msg', msg, 'by', by_name) from planet_say where at > now() - interval '10 minutes' order by id desc limit 1)) $f$;

-- ===================================================== who may call what =====================================================
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in
    ('rank_at','rank_beat','rank_me','rank_top','admin_hash','admin_new_code','admin_perms_ok','admin_can','admin_me','admin_redeem','helper_code','helper_set','helper_codes_off','helper_list','helper_do','planet_km','planet_max_km','planet_price','planet_rules','planet_colors','planet_set','planet_found','planet_edit','planet_list','planet_coin','planet_news') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('rank_beat','rank_me','admin_me','admin_redeem','helper_code','helper_set','helper_codes_off','helper_list','helper_do','planet_found','planet_edit') then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n in ('rank_top','planet_list','planet_coin','planet_news') then execute format('grant execute on function %s to anon, authenticated', f.s); end if;
  end loop;
end $$;
commit;

-- the owner's code. A new run makes a new code and stops the old one. Up to 3 of your own accounts can use it, for 30 days.
update admin_code set uses = 0 where kind = 'owner';
select admin_new_code('owner', '{}', null, 3, 30) as "كود الأدمن";   -- انسخه دلوقتي، مش هيظهر تاني
