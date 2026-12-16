-- DINOSPEAR CITY — weapons shop + PvP for coins (V01, 16/12)
-- Run once in Supabase → SQL Editor. Until it runs, the town shop uses demo coins on each device.
-- Prices live here, not in the browser. Coins come from public.town_wallet.

create table if not exists public.town_arms_inv (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  item text not null check (length(item) <= 40),
  at timestamptz not null default now(),
  primary key (user_id, item)
);
alter table public.town_arms_inv enable row level security;
drop policy if exists "town_arms_inv own read" on public.town_arms_inv;
create policy "town_arms_inv own read" on public.town_arms_inv for select using (auth.uid() = user_id);

-- item codes: w:<weapon> · u:<weapon>:<level 2..5> · s:<skin> · c:<charm 0..7> · m:<muzzle 0..51>
create or replace function public.town_arms_price(p_item text) returns int
language plpgsql immutable set search_path to 'public' as $$
declare a text[] := string_to_array(p_item, ':'); base int; lv int; n int;
begin
  if a[1] = 'w' then
    return case a[2] when 'fist' then 0 when 'bat' then 0 when 'pistol' then 0 when 'knife' then 40 when 'katana' then 150
      when 'deagle' then 120 when 'revolver' then 140 when 'dual' then 100 when 'uzi' then 160 when 'mp5' then 180 when 'akm' then 260
      when 'm4' then 240 when 'shotgun' then 220 when 'sniper' then 350 when 'minigun' then 500 when 'rpg' then 450 when 'gl' then 380
      when 'grenade' then 120 when 'molotov' then 100 when 'dynamite' then 200 when 'mine' then 150 when 'flame' then 300 when 'nuke' then 5000
      else null end;
  elsif a[1] = 'u' then
    base := public.town_arms_price('w:' || coalesce(a[2], ''));
    if base is null or a[3] !~ '^[2-5]$' then return null; end if;
    lv := a[3]::int;
    return greatest(25, round(coalesce(nullif(base, 0), 60) * 0.4 * lv)::int);
  elsif a[1] = 's' then
    return case a[2] when 'gold' then 250 when 'camo' then 120 when 'red' then 80 when 'ice' then 150 when 'neon' then 200
      when 'night' then 100 when 'pink' then 80 when 'dino' then 300 else null end;
  elsif a[1] = 'c' then
    if a[2] ~ '^[0-7]$' then return 60; end if; return null;
  elsif a[1] = 'm' then
    if a[2] !~ '^[0-9]{1,2}$' then return null; end if;
    n := a[2]::int; if n > 51 then return null; end if;
    return 40 + 35 * (n % 4 + 1) + 3 * (n / 4);
  end if;
  return null;
end $$;

create or replace function public.town_arms_inv() returns setof text
language sql stable security definer set search_path to 'public' as $$
  select item from public.town_arms_inv where user_id = auth.uid();
$$;

create or replace function public.town_arms_buy(p_item text) returns int
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); pr int; a text[] := string_to_array(p_item, ':'); lv int; left_coins int;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  pr := public.town_arms_price(p_item);
  if pr is null then raise exception 'BAD_ITEM'; end if;
  if pr = 0 then raise exception 'FREE'; end if;
  if exists (select 1 from public.town_arms_inv where user_id = uid and item = p_item) then raise exception 'HAVE'; end if;
  if a[1] = 'u' then
    lv := a[3]::int;
    if public.town_arms_price('w:' || a[2]) > 0 and not exists (select 1 from public.town_arms_inv where user_id = uid and item = 'w:' || a[2]) then raise exception 'NEED_WEAPON'; end if;
    if lv > 2 and not exists (select 1 from public.town_arms_inv where user_id = uid and item = 'u:' || a[2] || ':' || (lv - 1)) then raise exception 'NEED_LEVEL'; end if;
  end if;
  insert into public.town_wallet(user_id) values (uid) on conflict do nothing;
  update public.town_wallet set coins = coins - pr where user_id = uid and coins >= pr returning coins into left_coins;
  if left_coins is null then raise exception 'NO_MONEY'; end if;
  insert into public.town_arms_inv(user_id, item) values (uid, p_item);
  return left_coins;
end $$;

-- PvP for coins: both players put the stake in; whoever goes down first calls town_duel_lose and the other gets both stakes.
create table if not exists public.town_duels (
  id text primary key check (length(id) <= 40),
  a uuid not null references auth.users(id) on delete cascade,
  b uuid references auth.users(id) on delete cascade,
  stake int not null check (stake between 1 and 1000),
  state text not null default 'open',   -- open · on · done · void
  winner uuid,
  created timestamptz not null default now()
);
alter table public.town_duels enable row level security;
drop policy if exists "town_duels players read" on public.town_duels;
create policy "town_duels players read" on public.town_duels for select using (auth.uid() = a or auth.uid() = b);

create or replace function public.town_duel_join(p_duel text, p_stake int) returns text
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); d public.town_duels; rc int; left_coins int;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if p_stake is null or p_stake < 1 or p_stake > 1000 or p_duel is null or length(p_duel) > 40 then raise exception 'BAD_DUEL'; end if;
  insert into public.town_wallet(user_id) values (uid) on conflict do nothing;
  update public.town_wallet set coins = coins - p_stake where user_id = uid and coins >= p_stake returning coins into left_coins;
  if left_coins is null then raise exception 'NO_MONEY'; end if;
  insert into public.town_duels(id, a, stake) values (p_duel, uid, p_stake) on conflict (id) do nothing;
  get diagnostics rc = row_count;
  if rc = 1 then return 'a'; end if;
  select * into d from public.town_duels where id = p_duel for update;
  if d.a = uid or d.b is not null or d.state <> 'open' or d.stake <> p_stake or d.created < now() - interval '3 minutes' then raise exception 'BAD_DUEL'; end if;
  update public.town_duels set b = uid, state = 'on' where id = p_duel;
  return 'b';
end $$;

create or replace function public.town_duel_lose(p_duel text) returns uuid
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); d public.town_duels; w uuid;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  select * into d from public.town_duels where id = p_duel for update;
  if not found or d.state <> 'on' or (uid <> d.a and uid <> d.b) then raise exception 'BAD_DUEL'; end if;
  w := case when uid = d.a then d.b else d.a end;
  insert into public.town_wallet(user_id) values (w) on conflict do nothing;
  update public.town_wallet set coins = coins + d.stake * 2 where user_id = w;
  update public.town_duels set state = 'done', winner = w where id = p_duel;
  return w;
end $$;

create or replace function public.town_duel_cancel(p_duel text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); d public.town_duels;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  select * into d from public.town_duels where id = p_duel for update;
  if not found or (uid <> d.a and uid is distinct from d.b) then raise exception 'BAD_DUEL'; end if;
  if d.state = 'open' and uid = d.a then
    update public.town_wallet set coins = coins + d.stake where user_id = d.a;
  elsif d.state = 'on' and d.created < now() - interval '15 minutes' then
    update public.town_wallet set coins = coins + d.stake where user_id in (d.a, d.b);
  elsif d.state in ('done', 'void') then raise exception 'OVER';
  else raise exception 'NOT_YET'; end if;
  update public.town_duels set state = 'void' where id = p_duel;
  return 'void';
end $$;

revoke all on function public.town_arms_inv() from anon, public;
revoke all on function public.town_arms_buy(text) from anon, public;
revoke all on function public.town_duel_join(text,int) from anon, public;
revoke all on function public.town_duel_lose(text) from anon, public;
revoke all on function public.town_duel_cancel(text) from anon, public;
grant execute on function public.town_arms_inv() to authenticated;
grant execute on function public.town_arms_buy(text) to authenticated;
grant execute on function public.town_duel_join(text,int) to authenticated;
grant execute on function public.town_duel_lose(text) to authenticated;
grant execute on function public.town_duel_cancel(text) to authenticated;
