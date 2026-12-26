-- DINOSPEAR countries V01 (V2.44): the state treasury panel, currencies with a moving exchange rate, elections, treaties and trade.
-- Run the whole file once in Supabase → SQL Editor. Running it again is safe. It only ADDS tables and functions:
-- no existing function is replaced, and the one trigger on city_war only stops a war between two cities that signed peace.
-- Needs what is already there: city, city_member, city_event, city_war, town_wallet, city_boss, city_my, city_wallet, city_uname,
-- city_rate, city_tick, is_admin.
-- Files that use it: town/state.js, town/exchange.js, assets/js/ds_fx.js, assets/js/ds_nations.js, app/cityhall.js.
-- 1 SPEAR = 50 points and the 400 a day are in assets/js/ds_wallet.js and are NOT touched here.
begin;

-- ===================================================== tables =====================================================
alter table city add column if not exists elections boolean;                 -- null = the default: on in the 10 main cities, off in cities that players founded
create table if not exists gov_project (city_id int not null references city(id) on delete cascade, slot int not null check (slot between 0 and 11), kind text not null, at timestamptz not null default now(), primary key (city_id, slot));
create table if not exists gov_law_on (city_id int not null references city(id) on delete cascade, k text not null, v int not null, at timestamptz not null default now(), primary key (city_id, k));
create table if not exists gov_budget_set (city_id int primary key references city(id) on delete cascade, army int not null default 0, police int not null default 0, health int not null default 0, school int not null default 0, day_at timestamptz not null default now());
create table if not exists gov_show (id bigserial primary key, city_id int not null references city(id) on delete cascade, kind text not null, msg text not null default '', by_name text, at timestamptz not null default now());
create table if not exists gov_log (id bigserial primary key, city_id int not null references city(id) on delete cascade, kind text not null, n int not null, at timestamptz not null default now());
create table if not exists fx_hist (city_id int not null references city(id) on delete cascade, h bigint not null, rate numeric(12,2) not null check (rate > 0), primary key (city_id, h));
create table if not exists fx_money (user_id uuid not null references auth.users(id) on delete cascade, city_id int not null references city(id) on delete cascade, amount numeric(16,2) not null default 0 check (amount >= 0), basis numeric(16,4) not null default 0 check (basis >= 0), primary key (user_id, city_id));
create table if not exists fx_log (id bigserial primary key, user_id uuid not null references auth.users(id) on delete cascade, kind text not null, city_id int not null, amount numeric(16,2) not null, spear int not null default 0, rate numeric(12,2) not null, at timestamptz not null default now());
create table if not exists city_election (id bigserial primary key, city_id int not null references city(id) on delete cascade, starts_at timestamptz not null default now(), vote_at timestamptz not null, ends_at timestamptz not null, status text not null default 'on' check (status in ('on','done','cancelled')), winner uuid references auth.users(id) on delete set null, votes int not null default 0);
create unique index if not exists city_election_one on city_election (city_id) where status = 'on';
create table if not exists city_candidate (id bigserial primary key, election_id bigint not null references city_election(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, slogan text not null default '' check (char_length(slogan) <= 80 and slogan !~ '[<>]'), at timestamptz not null default now(), unique (election_id, user_id));
create table if not exists city_ballot (election_id bigint not null references city_election(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, candidate_id bigint not null references city_candidate(id) on delete cascade, primary key (election_id, user_id));
create index if not exists city_ballot_cand on city_ballot (candidate_id);
create table if not exists city_treaty (id bigserial primary key, a int not null references city(id) on delete cascade, b int not null references city(id) on delete cascade, kind text not null check (kind in ('peace','trade','ally')), status text not null default 'asked' check (status in ('asked','on','refused','ended')), asked_at timestamptz not null default now(), ends_at timestamptz, check (a <> b));
create unique index if not exists city_treaty_one on city_treaty (least(a, b), greatest(a, b), kind) where status in ('asked','on');
create table if not exists city_trade (id bigserial primary key, a int not null references city(id) on delete cascade, b int not null references city(id) on delete cascade, food int not null check (food between 50 and 20000), coins int not null check (coins between 1 and 100000), status text not null default 'open' check (status in ('open','done','back')), at timestamptz not null default now(), check (a <> b));
create index if not exists gov_show_city on gov_show (city_id, id);
create index if not exists gov_log_city on gov_log (city_id, at);
create index if not exists fx_log_user on fx_log (user_id, at);
create index if not exists city_trade_open on city_trade (a, b) where status = 'open';
do $$ declare t text; begin
  foreach t in array array['gov_project','gov_law_on','gov_budget_set','gov_show','gov_log','fx_hist','fx_money','fx_log','city_election','city_candidate','city_ballot','city_treaty','city_trade'] loop
    execute format('alter table %I enable row level security', t);            -- no policies: everything goes through the functions below
    execute format('revoke all on table %I from anon, authenticated', t);
  end loop;
end $$;

-- every country gets its own coin (only where the ruler never chose one)
update city c set coin_name = v.n, coin_icon = v.i from (values (1,'نيلي','💧'),(2,'رملة','🏜️'),(3,'صدفة','🐚'),(4,'صخرة','🪨'),(5,'نور','✨'),(6,'ورقة','🍃'),(7,'ريحة','🌀'),(8,'جمرة','🔥'),(9,'تلجة','❄️'),(10,'نجمة','⭐'),(11,'آسر','👑'),(12,'ليجا','🏛️')) v(id, n, i)
  where c.id = v.id and c.coin_name = 'دينار';

-- ===================================================== 1. the state (town/state.js) =====================================================
create or replace function gov_can(p_city int) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select auth.uid() is not null and (city_boss(p_city) is not distinct from auth.uid() or is_admin()) $f$;
create or replace function gov_city(p_city int) returns int language sql stable security definer set search_path to 'public' as $f$
  select id from city where id = coalesce(p_city, city_my(), 1) $f$;
create or replace function gov_price(p_kind text) returns int language sql immutable as $f$
  select case p_kind when 'park' then 2000 when 'school' then 6000 when 'police' then 6000 when 'hospital' then 9000 when 'stadium' then 15000 when 'monument' then 25000 end $f$;
create or replace function gov_say(p_city int, p_kind text, p_msg text) returns void language sql security definer set search_path to 'public' as $f$
  insert into gov_show (city_id, kind, msg, by_name) values (p_city, p_kind, left(coalesce(p_msg, ''), 120), city_uname(auth.uid())) $f$;
-- the daily budget: army → soldiers, health → food in the store, schools → a grant for every citizen, police → paid out (safety is shown in the town)
create or replace function gov_tick(p_city int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare b gov_budget_set; c city; dd int; n int; ar int; po int; he int; sc int; tot int;
begin
  select * into b from gov_budget_set where city_id = p_city for update; if not found then return; end if;
  dd := floor(extract(epoch from now() - b.day_at) / 86400)::int; if dd < 1 then return; end if;
  update gov_budget_set set day_at = day_at + make_interval(days => dd) where city_id = p_city;
  select * into c from city where id = p_city for update;
  ar := c.treasury * b.army / 100; po := c.treasury * b.police / 100; he := c.treasury * b.health / 100; sc := c.treasury * b.school / 100;   -- one day, even when nobody came for a week
  select count(*) into n from city_member where city_id = p_city;
  if n = 0 then sc := 0; else sc := sc / n * n; end if;
  tot := ar + po + he + sc; if tot < 1 then return; end if;
  update city set treasury = treasury - tot, soldiers = greatest(soldiers, least(n * 10, soldiers + ar / 20)), food = least(50000, food + he * 2) where id = p_city;
  if sc > 0 then update town_wallet w set coins = w.coins + sc / n from city_member m where m.city_id = p_city and m.user_id = w.user_id; end if;
  insert into gov_log (city_id, kind, n) values (p_city, 'budget', tot);
end $f$;
create or replace function gov_feed(p_city int default null, p_since bigint default 0) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare c city; id0 int := gov_city(p_city); b gov_budget_set;
begin
  if id0 is null then raise exception 'NO_CITY'; end if;
  perform gov_tick(id0); perform elect_tick(id0);
  select * into c from city where id = id0; select * into b from gov_budget_set where city_id = id0;
  return jsonb_build_object('city', c.id, 'name', c.name, 'treasury', c.treasury, 'tax', c.tax, 'ruler', city_uname(city_boss(id0)), 'can', gov_can(id0),
    'can_tax', c.owner is not distinct from auth.uid() and auth.uid() is not null and city_my() = id0,
    'members', (select count(*) from city_member where city_id = id0),
    'projects', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'slot', slot) order by slot) from gov_project where city_id = id0), '[]'),
    'laws', coalesce((select jsonb_object_agg(k, v) from gov_law_on where city_id = id0), '{}'),
    'budget', jsonb_build_object('army', coalesce(b.army, 0), 'police', coalesce(b.police, 0), 'health', coalesce(b.health, 0), 'school', coalesce(b.school, 0)),
    'shows', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'kind', s.kind, 'msg', s.msg, 'by', s.by_name) order by s.id) from (select * from gov_show where city_id = id0 and id > coalesce(p_since, 0) and at > now() - interval '2 minutes' order by id desc limit 5) s), '[]'),
    'last_show', coalesce((select max(id) from gov_show where city_id = id0), 0),
    'report', (select jsonb_build_object('paid_out', coalesce(sum(n) filter (where kind = 'grant'), 0), 'projects_cost', coalesce(sum(n) filter (where kind = 'build'), 0), 'budget_spent', coalesce(sum(n) filter (where kind = 'budget'), 0)) from gov_log where city_id = id0 and at > now() - interval '7 days'));
end $f$;
create or replace function gov_build(p_city int, p_kind text, p_slot int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city); pr int := gov_price(p_kind);
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if; if pr is null or p_slot is null or p_slot not between 0 and 11 then raise exception 'BAD'; end if;
  update city set treasury = treasury - pr where id = c and treasury >= pr; if not found then raise exception 'NO_COINS'; end if;
  insert into gov_project (city_id, slot, kind) values (c, p_slot, p_kind) on conflict do nothing; if not found then raise exception 'TAKEN'; end if;
  insert into gov_log (city_id, kind, n) values (c, 'build', pr); perform gov_say(c, 'fireworks', 'build:' || p_kind);
end $f$;
create or replace function gov_demolish(p_city int, p_slot int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city); k text;
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if;
  delete from gov_project where city_id = c and slot = p_slot returning kind into k; if k is null then raise exception 'BAD'; end if;
  update city set treasury = treasury + gov_price(k) / 4 where id = c;
end $f$;
create or replace function gov_law(p_city int, p_k text, p_v int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city); was int;
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if;
  if p_k is null or p_k not in ('no_guns','speed','curfew','free_food','tax_holiday') or p_v is null or p_v < 0 or (p_k = 'speed' and p_v <> 0 and p_v not between 20 and 120) or (p_k <> 'speed' and p_v > 1) then raise exception 'BAD'; end if;
  select v into was from gov_law_on where city_id = c and k = p_k; if coalesce(was, 0) = p_v then return; end if;
  if p_v = 0 then delete from gov_law_on where city_id = c and k = p_k; else insert into gov_law_on (city_id, k, v) values (c, p_k, p_v) on conflict (city_id, k) do update set v = excluded.v, at = now(); end if;
  perform gov_say(c, 'news', 'law:' || p_k || ':' || p_v);
end $f$;
create or replace function gov_budget(p_city int, p_army int, p_police int, p_health int, p_school int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city);
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if;
  if least(p_army, p_police, p_health, p_school) < 0 or greatest(p_army, p_police, p_health, p_school) > 20 or p_army + p_police + p_health + p_school is null then raise exception 'BAD'; end if;
  perform gov_tick(c);
  insert into gov_budget_set (city_id, army, police, health, school) values (c, p_army, p_police, p_health, p_school) on conflict (city_id) do update set army = excluded.army, police = excluded.police, health = excluded.health, school = excluded.school;
end $f$;
create or replace function gov_grant_all(p_city int, p_each int) returns int language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city); m int; tot bigint;
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if; if p_each is null or p_each < 1 or p_each > 100000 then raise exception 'BAD'; end if;
  if exists (select 1 from gov_log where city_id = c and kind = 'grant' and at > now() - interval '1 minute') then raise exception 'SLOW'; end if;
  select count(*) into m from city_member where city_id = c; if m = 0 then raise exception 'EMPTY'; end if; tot := m::bigint * p_each;
  update city set treasury = treasury - tot where id = c and treasury >= tot; if not found then raise exception 'NO_COINS'; end if;
  insert into town_wallet (user_id) select user_id from city_member where city_id = c on conflict (user_id) do nothing;
  update town_wallet w set coins = w.coins + p_each from city_member x where x.city_id = c and x.user_id = w.user_id;
  insert into gov_log (city_id, kind, n) values (c, 'grant', tot); perform gov_say(c, 'coins', 'grant:' || p_each); return m;
end $f$;
create or replace function gov_announce(p_city int, p_kind text, p_msg text default '') returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city);
begin
  if not gov_can(c) then raise exception 'NOT_OWNER'; end if; if p_kind is null or p_kind not in ('fireworks','coins','parade','news') then raise exception 'BAD'; end if;
  if (select count(*) from gov_show where city_id = c and at > now() - interval '1 minute') >= 4 then raise exception 'SLOW'; end if;
  perform gov_say(c, p_kind, p_msg);
end $f$;

-- ===================================================== 2. currencies =====================================================
-- how many of a country's coins one SPEAR buys. It moves every hour (two slow waves and a fast one, different for every country) around the
-- country's own price: a stronger economy (city_rate) means a stronger coin. The number is fixed for the whole hour and kept for the chart.
create or replace function fx_calc(p_city int, p_h bigint) returns numeric language sql stable security definer set search_path to 'public' as $f$
  select round((10 * city_rate(p_city) * (1 + .10 * sin(p_h * 2 * pi() / 31 + p_city * 1.7) + .06 * sin(p_h * 2 * pi() / 7.3 + p_city * 2.9) + .03 * sin(p_h * 2 * pi() / 2.7 + p_city)))::numeric, 2) $f$;
create or replace function fx_hour() returns bigint language sql stable as $f$ select floor(extract(epoch from now()) / 3600)::bigint $f$;
create or replace function fx_rate(p_city int) returns numeric language plpgsql security definer set search_path to 'public' as $f$
declare r numeric; h0 bigint := fx_hour();
begin
  select rate into r from fx_hist where city_id = p_city and h = h0; if found then return r; end if;
  if not exists (select 1 from city where id = p_city) then raise exception 'NO_CITY'; end if;
  insert into fx_hist (city_id, h, rate) values (p_city, h0, fx_calc(p_city, h0)) on conflict do nothing;
  select rate into r from fx_hist where city_id = p_city and h = h0; return r;
end $f$;
create or replace function treaty_has(p_a int, p_b int, p_kind text) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select exists (select 1 from city_treaty where status = 'on' and ends_at > now() and kind in (p_kind, 'ally') and least(a, b) = least(p_a, p_b) and greatest(a, b) = greatest(p_a, p_b)) $f$;
-- the office takes 2%. Your own country's coin, and the coins of countries it has a trade treaty with, are free.
create or replace function fx_fee(p_city int) returns numeric language sql stable security definer set search_path to 'public' as $f$
  select case when city_my() = p_city or treaty_has(city_my(), p_city, 'trade') then 0 else .02 end $f$;
create or replace function fx_feed() returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare h0 bigint := fx_hour();
begin
  insert into fx_hist (city_id, h, rate) select c.id, g, fx_calc(c.id, g) from city c, generate_series(h0 - 23, h0) g where not exists (select 1 from fx_hist x where x.city_id = c.id and x.h = g) on conflict do nothing;
  delete from fx_hist where h < h0 - 24 * 7;
  return jsonb_build_object('next', (h0 + 1) * 3600, 'my', city_my(), 'cities', (select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'coin', c.coin_name, 'icon', c.coin_icon, 'fee', fx_fee(c.id),
      'rate', (select rate from fx_hist where city_id = c.id and h = h0), 'hist', (select jsonb_agg(rate order by h) from fx_hist where city_id = c.id and h > h0 - 24),
      'have', coalesce((select amount from fx_money where user_id = auth.uid() and city_id = c.id), 0), 'basis', coalesce((select basis from fx_money where user_id = auth.uid() and city_id = c.id), 0)) order by c.id) from city c));
end $f$;
-- SPEAR itself lives on the player's device (ds_wallet.js), so the page takes the SPEAR off after this answers. The server's own limit is 2000 SPEAR a day.
create or replace function fx_buy(p_city int, p_spear int) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r numeric; got numeric;
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if; if p_spear is null or p_spear < 1 or p_spear > 1000 then raise exception 'BAD'; end if;
  perform pg_advisory_xact_lock(hashtext('fx' || auth.uid()::text));
  if (select coalesce(sum(spear), 0) from fx_log where user_id = auth.uid() and kind = 'buy' and at > now() - interval '1 day') + p_spear > 2000 then raise exception 'FX_DAY'; end if;
  r := fx_rate(p_city); got := trunc(p_spear * r * (1 - fx_fee(p_city)), 2);
  insert into fx_money (user_id, city_id, amount, basis) values (auth.uid(), p_city, got, p_spear) on conflict (user_id, city_id) do update set amount = fx_money.amount + excluded.amount, basis = fx_money.basis + excluded.basis;
  insert into fx_log (user_id, kind, city_id, amount, spear, rate) values (auth.uid(), 'buy', p_city, got, p_spear, r);
  return jsonb_build_object('got', got, 'rate', r);
end $f$;
-- 'back' = the SPEAR you had paid for these coins, 'profit' = what you made on top (the page counts only the profit in the 400 a day)
create or replace function fx_sell(p_city int, p_amount numeric) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare m fx_money; r numeric; s int; b numeric; back int; a numeric := trunc(p_amount, 2);
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if; if a is null or a <= 0 then raise exception 'BAD'; end if;
  select * into m from fx_money where user_id = auth.uid() and city_id = p_city for update; if not found or m.amount < a then raise exception 'FX_LESS'; end if;
  r := fx_rate(p_city); s := floor(a / r * (1 - fx_fee(p_city)) + .005); if s < 1 then raise exception 'FX_SMALL'; end if;
  b := m.basis * a / m.amount; back := least(s, round(b)::int);
  update fx_money set amount = amount - a, basis = greatest(0, basis - b) where user_id = auth.uid() and city_id = p_city;
  insert into fx_log (user_id, kind, city_id, amount, spear, rate) values (auth.uid(), 'sell', p_city, a, s, r);
  return jsonb_build_object('spear', s, 'back', back, 'profit', s - back, 'rate', r);
end $f$;
create or replace function fx_swap(p_from int, p_to int, p_amount numeric) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare m fx_money; got numeric; b numeric; a numeric := trunc(p_amount, 2);
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if; if a is null or a <= 0 or p_from = p_to then raise exception 'BAD'; end if;
  perform pg_advisory_xact_lock(hashtext('fx' || auth.uid()::text));
  select * into m from fx_money where user_id = auth.uid() and city_id = p_from for update; if not found or m.amount < a then raise exception 'FX_LESS'; end if;
  got := trunc(a / fx_rate(p_from) * fx_rate(p_to) * (1 - greatest(fx_fee(p_from), fx_fee(p_to))), 2); if got <= 0 then raise exception 'FX_SMALL'; end if;
  b := m.basis * a / m.amount;
  update fx_money set amount = amount - a, basis = greatest(0, basis - b) where user_id = auth.uid() and city_id = p_from;
  insert into fx_money (user_id, city_id, amount, basis) values (auth.uid(), p_to, got, b) on conflict (user_id, city_id) do update set amount = fx_money.amount + excluded.amount, basis = fx_money.basis + excluded.basis;
  insert into fx_log (user_id, kind, city_id, amount, rate) values (auth.uid(), 'out', p_from, a, fx_rate(p_from)), (auth.uid(), 'in', p_to, got, fx_rate(p_to));
  return jsonb_build_object('got', got);
end $f$;

-- ===================================================== 3. elections =====================================================
-- every 14 days: 2 days to stand, 2 days to vote, then 10 days of rule. The winner becomes the city's owner, so taxes, laws, war and
-- everything the ruler already does work for them as they are. A city that a player founded has no elections unless its ruler turns them on.
create or replace function elect_open(p_city int) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select coalesce(elections, is_main) from city where id = p_city $f$;
create or replace function elect_tick(p_city int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare e city_election; w record; prev timestamptz;
begin
  if not coalesce(elect_open(p_city), false) then return; end if;
  perform pg_advisory_xact_lock(hashtext('elect' || p_city));
  select * into e from city_election where city_id = p_city and status = 'on' for update;
  if found then
    if e.ends_at > now() then return; end if;
    select c.user_id, count(b.user_id) n into w from city_candidate c join city_ballot b on b.candidate_id = c.id join city_member m on m.user_id = c.user_id and m.city_id = p_city
      where c.election_id = e.id group by c.id, c.user_id, c.at order by count(b.user_id) desc, c.at limit 1;
    update city_election set status = 'done', winner = w.user_id, votes = coalesce(w.n, 0) where id = e.id;
    if w.user_id is not null then
      update city set owner = w.user_id where id = p_city;
      insert into city_event (city_id, kind, info) values (p_city, 'elected', jsonb_build_object('who', city_uname(w.user_id), 'votes', w.n));
      insert into gov_show (city_id, kind, msg, by_name) values (p_city, 'fireworks', 'elected:' || city_uname(w.user_id), null);
    end if;
  end if;
  select max(ends_at) into prev from city_election where city_id = p_city and status <> 'on';
  if prev is null or prev + interval '10 days' <= now() then
    insert into city_election (city_id, vote_at, ends_at) values (p_city, now() + interval '2 days', now() + interval '4 days') on conflict do nothing;
  end if;
end $f$;
create or replace function elect_feed(p_city int default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare c int := gov_city(p_city); e city_election; l city_election; mine boolean;
begin
  if c is null then raise exception 'NO_CITY'; end if; perform elect_tick(c); mine := city_my() is not distinct from c and auth.uid() is not null;
  select * into e from city_election where city_id = c and status = 'on';
  select * into l from city_election where city_id = c and status = 'done' order by id desc limit 1;
  return jsonb_build_object('city', c, 'open', elect_open(c), 'founded', not (select is_main from city where id = c), 'boss', gov_can(c), 'mine', mine, 'ruler', city_uname(city_boss(c)), 'id', e.id,
    'phase', case when e.id is null then 'rest' when now() < e.vote_at then 'stand' else 'vote' end, 'vote_at', e.vote_at, 'ends_at', e.ends_at, 'next_at', case when e.id is null then l.ends_at + interval '10 days' end,
    'my_vote', (select candidate_id from city_ballot where election_id = e.id and user_id = auth.uid()), 'last', case when l.id is not null then jsonb_build_object('who', city_uname(l.winner), 'votes', l.votes, 'at', l.ends_at) end,
    'candidates', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'name', city_uname(x.user_id), 'slogan', x.slogan, 'me', x.user_id is not distinct from auth.uid(), 'votes', (select count(*) from city_ballot b where b.candidate_id = x.id)) order by x.at) from city_candidate x where x.election_id = e.id), '[]'));
end $f$;
create or replace function elect_run(p_slogan text default '') returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := city_my(); e city_election;
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if; if c is null then raise exception 'NO_CITY'; end if; perform elect_tick(c);
  select * into e from city_election where city_id = c and status = 'on'; if not found or now() >= e.vote_at then raise exception 'ELECT_CLOSED'; end if;
  if exists (select 1 from city where owner = auth.uid() and id <> c) then raise exception 'HAVE_CITY'; end if;
  if coalesce(p_slogan, '') ~ '[<>]' then raise exception 'BAD'; end if;
  insert into city_candidate (election_id, user_id, slogan) values (e.id, auth.uid(), left(trim(coalesce(p_slogan, '')), 80)) on conflict (election_id, user_id) do update set slogan = excluded.slogan;
end $f$;
create or replace function elect_quit() returns void language plpgsql security definer set search_path to 'public' as $f$
begin delete from city_candidate x using city_election e where e.id = x.election_id and e.city_id = city_my() and e.status = 'on' and now() < e.vote_at and x.user_id = auth.uid(); if not found then raise exception 'ELECT_CLOSED'; end if; end $f$;
create or replace function elect_vote(p_candidate bigint) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := city_my(); e city_election;
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if; if c is null then raise exception 'NO_CITY'; end if;
  select e0.* into e from city_election e0 join city_candidate x on x.election_id = e0.id where x.id = p_candidate; if not found or e.city_id <> c then raise exception 'NOT_YOUR_CITY'; end if;
  if e.status <> 'on' or now() < e.vote_at or now() >= e.ends_at then raise exception 'ELECT_CLOSED'; end if;
  if (select joined_at from city_member where user_id = auth.uid()) > e.vote_at then raise exception 'ELECT_NEW'; end if;            -- nobody moves in just to vote
  insert into city_ballot (election_id, user_id, candidate_id) values (e.id, auth.uid(), p_candidate) on conflict (election_id, user_id) do update set candidate_id = excluded.candidate_id;
end $f$;
create or replace function elect_set(p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := city_my();
begin
  if c is null or (select owner from city where id = c) is distinct from auth.uid() or auth.uid() is null then raise exception 'NOT_OWNER'; end if;
  if (select is_main from city where id = c) then raise exception 'ELECT_MAIN'; end if;
  update city set elections = coalesce(p_on, false) where id = c;
  if not coalesce(p_on, false) then update city_election set status = 'cancelled', ends_at = least(ends_at, now()) where city_id = c and status = 'on'; delete from city_election where city_id = c and status = 'cancelled'; else perform elect_tick(c); end if;
end $f$;

-- ===================================================== 4. treaties and trade =====================================================
create or replace function treaty_boss() returns int language plpgsql stable security definer set search_path to 'public' as $f$
declare c int := city_my(); begin if auth.uid() is null then raise exception 'LOGIN'; end if; if c is null or city_boss(c) is distinct from auth.uid() then raise exception 'NOT_OWNER'; end if; return c; end $f$;
create or replace function treaty_tick() returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  update city_treaty set status = 'ended' where status = 'on' and ends_at <= now();
  update city_treaty set status = 'refused' where status = 'asked' and asked_at < now() - interval '3 days';
  with x as (update city_trade set status = 'back' where status = 'open' and at < now() - interval '2 days' returning a, food) update city c set food = c.food + s.f from (select a, sum(food)::int f from x group by a) s where c.id = s.a;
end $f$;
create or replace function treaty_ask(p_city int, p_kind text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := treaty_boss();
begin
  perform treaty_tick(); if p_kind is null or p_kind not in ('peace','trade','ally') then raise exception 'BAD'; end if;
  if p_city = c or city_boss(p_city) is not distinct from auth.uid() then raise exception 'SAME_SIDE'; end if;
  if not exists (select 1 from city where id = p_city) then raise exception 'NO_CITY'; end if; if city_boss(p_city) is null then raise exception 'NO_RULER'; end if;
  insert into city_treaty (a, b, kind) values (c, p_city, p_kind) on conflict do nothing; if not found then raise exception 'ALREADY'; end if;
end $f$;
create or replace function treaty_answer(p_id bigint, p_yes boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := treaty_boss(); t city_treaty;
begin
  perform treaty_tick(); select * into t from city_treaty where id = p_id and status = 'asked' for update; if not found or t.b <> c then raise exception 'BAD'; end if;
  if not coalesce(p_yes, false) then update city_treaty set status = 'refused' where id = p_id; return; end if;
  update city_treaty set status = 'on', ends_at = now() + case t.kind when 'ally' then interval '30 days' else interval '14 days' end where id = p_id;
  if t.kind in ('peace', 'ally') then      -- peace also stops a war between the two that is asked for or not finished
    update city_war set status = 'cancelled', why = 'PEACE' where status in ('asked', 'on') and least(a, b) = least(t.a, t.b) and greatest(a, b) = greatest(t.a, t.b) and (ends_at is null or ends_at > now());
  end if;
  insert into city_event (city_id, kind, info) values (t.a, 'treaty', jsonb_build_object('kind', t.kind, 'with', (select name from city where id = t.b)));
end $f$;
create or replace function treaty_end(p_id bigint) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := treaty_boss(); t city_treaty;
begin
  select * into t from city_treaty where id = p_id and status in ('asked', 'on') for update; if not found or c not in (t.a, t.b) then raise exception 'BAD'; end if;
  update city_treaty set status = 'ended' where id = p_id;
  if t.status = 'on' then insert into city_event (city_id, kind, info) values (c, 'treaty_end', jsonb_build_object('kind', t.kind, 'with', (select name from city where id = case when c = t.a then t.b else t.a end))); end if;
end $f$;
create or replace function trade_offer(p_city int, p_food int, p_coins int) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := treaty_boss();
begin
  perform treaty_tick(); if p_food is null or p_food not between 50 and 20000 or p_coins is null or p_coins not between 1 and 100000 then raise exception 'BAD'; end if;
  if not treaty_has(c, p_city, 'trade') then raise exception 'NEED_TRADE'; end if;
  if (select count(*) from city_trade where a = c and status = 'open') >= 5 then raise exception 'MAX'; end if;
  update city set food = food - p_food where id = c and food >= p_food; if not found then raise exception 'CITY_NO_FOOD'; end if;      -- the goods wait at the border
  insert into city_trade (a, b, food, coins) values (c, p_city, p_food, p_coins);
end $f$;
create or replace function trade_answer(p_id bigint, p_yes boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare c int := treaty_boss(); t city_trade;
begin
  perform treaty_tick(); select * into t from city_trade where id = p_id and status = 'open' for update; if not found or c not in (t.a, t.b) or (coalesce(p_yes, false) and c <> t.b) then raise exception 'BAD'; end if;
  if coalesce(p_yes, false) then
    perform 1 from city where id in (t.a, t.b) order by id for update;
    update city set treasury = treasury - t.coins, food = least(50000, food + t.food) where id = t.b and treasury >= t.coins; if not found then raise exception 'NO_COINS'; end if;
    update city set treasury = treasury + t.coins where id = t.a; update city_trade set status = 'done' where id = p_id;
    insert into city_event (city_id, kind, info) values (t.a, 'trade', jsonb_build_object('food', t.food, 'coins', t.coins, 'with', (select name from city where id = t.b)));
  else update city set food = food + t.food where id = t.a; update city_trade set status = 'back' where id = p_id; end if;
end $f$;
create or replace function world_feed() returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare c int := city_my();
begin
  perform treaty_tick();
  return jsonb_build_object('my', c, 'can', c is not null and auth.uid() is not null and city_boss(c) is not distinct from auth.uid(), 'food', (select food from city where id = c), 'treasury', (select treasury from city where id = c),
    'cities', (select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'ruler', city_uname(city_boss(x.id)), 'terrain', x.terrain, 'war', exists (select 1 from city_war w where c in (w.a, w.b) and x.id in (w.a, w.b) and x.id <> c and w.status in ('asked', 'on') and (w.ends_at is null or w.ends_at > now()))) order by x.id) from city x),
    'treaties', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'a', t.a, 'b', t.b, 'kind', t.kind, 'status', t.status, 'ends_at', t.ends_at) order by t.id) from city_treaty t where t.status = 'on' or (t.status = 'asked' and c in (t.a, t.b))), '[]'),
    'trades', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'a', t.a, 'b', t.b, 'food', t.food, 'coins', t.coins) order by t.id) from city_trade t where t.status = 'open' and c in (t.a, t.b)), '[]'));
end $f$;
-- signed peace is real: war_ask (unchanged) cannot open a war against that country until the treaty ends
create or replace function treaty_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin if treaty_has(new.a, new.b, 'peace') then raise exception 'PEACE'; end if; return new; end $f$;
drop trigger if exists city_war_treaty on city_war;
create trigger city_war_treaty before insert on city_war for each row execute function treaty_guard();

-- ===================================================== who may call what =====================================================
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text sig, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('gov_can','gov_city','gov_price','gov_say','gov_tick','gov_feed','gov_build','gov_demolish','gov_law','gov_budget','gov_grant_all','gov_announce','fx_calc','fx_hour','fx_rate','fx_fee','fx_feed','fx_buy','fx_sell','fx_swap','treaty_has','treaty_boss','treaty_tick','treaty_ask','treaty_answer','treaty_end','treaty_guard','trade_offer','trade_answer','world_feed','elect_open','elect_tick','elect_feed','elect_run','elect_quit','elect_vote','elect_set') loop
    execute 'revoke all on function ' || f.sig || ' from public, anon, authenticated';
    if f.proname in ('gov_feed','fx_feed','world_feed','elect_feed') then execute 'grant execute on function ' || f.sig || ' to anon, authenticated';
    elsif f.proname in ('gov_build','gov_demolish','gov_law','gov_budget','gov_grant_all','gov_announce','fx_buy','fx_sell','fx_swap','treaty_ask','treaty_answer','treaty_end','trade_offer','trade_answer','elect_run','elect_quit','elect_vote','elect_set') then execute 'grant execute on function ' || f.sig || ' to authenticated'; end if;
  end loop;
end $$;
commit;
notify pgrst, 'reload schema';
