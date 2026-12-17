-- DINOSPEAR souq + farm V01 (V2.38.0, plan 4.3.4 / 4.4 / 4.5)
-- V2.38.0 tuning from sql/souq_sim.js (plan 4.3.5): city sale ×0.995 per unit, souq buy ×1.005 per unit, planting ×1.01.
-- One coin: town_wallet.coins (the same 🪙 the town uses). Everything goes through these RPCs; the tables themselves
-- have RLS on and no policies, so nobody can write them from the browser.
--   🌱 farm   : 4 plots per player. Planting costs seeds, the crop grows on the SERVER clock (also while the app is closed),
--               harvest when ready → 3 of that crop in your store.
--   🏪 souq   : put crops from your store up for sale at your own price (they leave your store = held safely),
--               anyone buys in ONE step (coins and crop move together, row lock → two buyers at once = only one gets it),
--               5% of each sale goes to the seller's city treasury as tax, every sale is logged.
--   📈 prices : each crop has a price multiplier 0.5–2.0. Selling to the city pushes it down, planting pushes it up,
--               and it drifts back to 1 by itself (half-way in about 17 hours), so prices can never run away.

create table if not exists public.farm_crop (
  crop text primary key, ar text not null, en text not null, icon text not null,
  seed int not null check (seed > 0), grow_min int not null check (grow_min > 0), base int not null check (base > 0),
  mult numeric not null default 1, mult_at timestamptz not null default now()
);
insert into public.farm_crop(crop, ar, en, icon, seed, grow_min, base) values
  ('wheat', 'قمح', 'Wheat', '🌾', 5, 10, 4),
  ('tomato', 'طماطم', 'Tomato', '🍅', 8, 30, 7),
  ('cotton', 'قطن', 'Cotton', '☁️', 12, 60, 11),
  ('melon', 'بطيخ', 'Watermelon', '🍉', 15, 120, 16),
  ('mango', 'مانجا', 'Mango', '🥭', 25, 360, 30)
on conflict (crop) do nothing;

create table if not exists public.farm_plot (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot int not null check (slot between 0 and 3),
  crop text references public.farm_crop(crop), planted_at timestamptz,
  primary key (user_id, slot)
);
create table if not exists public.farm_store (
  user_id uuid not null references auth.users(id) on delete cascade,
  crop text not null references public.farm_crop(crop),
  qty int not null default 0 check (qty >= 0),
  primary key (user_id, crop)
);
create table if not exists public.souq_listing (
  id bigserial primary key,
  seller uuid not null references auth.users(id) on delete cascade,
  crop text not null references public.farm_crop(crop),
  qty int not null check (qty between 1 and 999),
  price int not null check (price between 1 and 100000),
  created_at timestamptz not null default now(),
  buyer uuid, sold_at timestamptz, cancelled boolean not null default false
);
create index if not exists souq_listing_open on public.souq_listing (created_at desc) where buyer is null and not cancelled;
create table if not exists public.souq_log (
  id bigserial primary key, listing bigint, seller uuid, buyer uuid, crop text, qty int, price int, tax int, at timestamptz not null default now()
);
alter table public.farm_crop enable row level security;
alter table public.farm_plot enable row level security;
alter table public.farm_store enable row level security;
alter table public.souq_listing enable row level security;
alter table public.souq_log enable row level security;

-- price now (lazy drift back to 1), returns whole coins per crop
create or replace function public.farm_price(p_crop text) returns int language plpgsql security definer set search_path to 'public' as $$
declare c public.farm_crop; m numeric;
begin
  select * into c from public.farm_crop where crop = p_crop for update;
  if not found then raise exception 'BAD_CROP'; end if;
  m := 1 + (c.mult - 1) * exp(-extract(epoch from (now() - c.mult_at)) / 86400.0);
  update public.farm_crop set mult = m, mult_at = now() where crop = p_crop;
  return greatest(1, round(c.base * m));
end $$;
create or replace function public.farm_nudge(p_crop text, p_f numeric) returns void language sql security definer set search_path to 'public' as $$
  update public.farm_crop set mult = least(2.0, greatest(0.5, mult * p_f)) where crop = p_crop;
$$;

create or replace function public.farm_state() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); r jsonb;
begin
  if u is null then raise exception 'LOGIN'; end if;
  insert into public.town_wallet(user_id) values (u) on conflict do nothing;
  insert into public.farm_plot(user_id, slot) select u, g from generate_series(0, 3) g on conflict do nothing;
  select jsonb_build_object(
    'now', now(),
    'coins', (select coins from public.town_wallet where user_id = u),
    'crops', (select jsonb_agg(jsonb_build_object('crop', crop, 'ar', ar, 'en', en, 'icon', icon, 'seed', seed, 'grow_min', grow_min, 'price', public.farm_price(crop)) order by seed) from public.farm_crop),
    'plots', (select jsonb_agg(jsonb_build_object('slot', slot, 'crop', crop, 'planted_at', planted_at) order by slot) from public.farm_plot where user_id = u),
    'store', coalesce((select jsonb_object_agg(crop, qty) from public.farm_store where user_id = u and qty > 0), '{}'::jsonb)
  ) into r;
  return r;
end $$;

create or replace function public.farm_plant(p_slot int, p_crop text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c public.farm_crop; pl public.farm_plot;
begin
  if u is null then raise exception 'LOGIN'; end if;
  select * into c from public.farm_crop where crop = p_crop; if not found then raise exception 'BAD_CROP'; end if;
  insert into public.farm_plot(user_id, slot) select u, g from generate_series(0, 3) g on conflict do nothing;
  select * into pl from public.farm_plot where user_id = u and slot = p_slot for update;
  if not found then raise exception 'BAD_SLOT'; end if;
  if pl.crop is not null then raise exception 'BUSY'; end if;
  insert into public.town_wallet(user_id) values (u) on conflict do nothing;
  update public.town_wallet set coins = coins - c.seed where user_id = u and coins >= c.seed;
  if not found then raise exception 'NO_COINS'; end if;
  update public.farm_plot set crop = p_crop, planted_at = now() where user_id = u and slot = p_slot;
  perform public.farm_nudge(p_crop, 1.01);
  return public.farm_state();
end $$;

create or replace function public.farm_harvest(p_slot int) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); pl public.farm_plot; c public.farm_crop;
begin
  if u is null then raise exception 'LOGIN'; end if;
  select * into pl from public.farm_plot where user_id = u and slot = p_slot for update;
  if not found or pl.crop is null then raise exception 'EMPTY'; end if;
  select * into c from public.farm_crop where crop = pl.crop;
  if now() < pl.planted_at + make_interval(mins => c.grow_min) then raise exception 'NOT_READY'; end if;
  insert into public.farm_store(user_id, crop, qty) values (u, pl.crop, 3) on conflict (user_id, crop) do update set qty = farm_store.qty + 3;
  update public.farm_plot set crop = null, planted_at = null where user_id = u and slot = p_slot;
  return public.farm_state();
end $$;

-- sell straight to the city at today's price (pushes the price down a little)
create or replace function public.farm_sell(p_crop text, p_qty int) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); pr int;
begin
  if u is null then raise exception 'LOGIN'; end if;
  if p_qty is null or p_qty < 1 or p_qty > 999 then raise exception 'BAD_QTY'; end if;
  update public.farm_store set qty = qty - p_qty where user_id = u and crop = p_crop and qty >= p_qty;
  if not found then raise exception 'NOT_ENOUGH'; end if;
  pr := public.farm_price(p_crop);
  insert into public.town_wallet(user_id) values (u) on conflict do nothing;
  update public.town_wallet set coins = coins + pr * p_qty where user_id = u;
  perform public.farm_nudge(p_crop, power(0.995, least(p_qty, 50)));
  return public.farm_state();
end $$;

create or replace function public.souq_put(p_crop text, p_qty int, p_price int) returns bigint language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); v_id bigint;
begin
  if u is null then raise exception 'LOGIN'; end if;
  if p_qty is null or p_qty < 1 or p_qty > 999 then raise exception 'BAD_QTY'; end if;
  if p_price is null or p_price < 1 or p_price > 100000 then raise exception 'BAD_PRICE'; end if;
  if (select count(*) from public.souq_listing where seller = u and buyer is null and not cancelled) >= 10 then raise exception 'TOO_MANY'; end if;
  update public.farm_store set qty = qty - p_qty where user_id = u and crop = p_crop and qty >= p_qty;
  if not found then raise exception 'NOT_ENOUGH'; end if;
  insert into public.souq_listing(seller, crop, qty, price) values (u, p_crop, p_qty, p_price) returning souq_listing.id into v_id;
  return v_id;
end $$;

create or replace function public.souq_cancel(p_id bigint) returns void language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); l public.souq_listing;
begin
  if u is null then raise exception 'LOGIN'; end if;
  select * into l from public.souq_listing where id = p_id for update;
  if not found or l.seller <> u then raise exception 'NOT_YOURS'; end if;
  if l.buyer is not null or l.cancelled then raise exception 'GONE'; end if;
  update public.souq_listing set cancelled = true where id = p_id;
  insert into public.farm_store(user_id, crop, qty) values (u, l.crop, l.qty) on conflict (user_id, crop) do update set qty = farm_store.qty + l.qty;
end $$;

-- the safe buy: one transaction, the listing row is locked, so a second buyer at the same moment gets SOLD
create or replace function public.souq_buy(p_id bigint) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); l public.souq_listing; v_tax int; v_city int;
begin
  if u is null then raise exception 'LOGIN'; end if;
  select * into l from public.souq_listing where id = p_id for update;
  if not found then raise exception 'GONE'; end if;
  if l.buyer is not null or l.cancelled then raise exception 'SOLD'; end if;
  if l.seller = u then raise exception 'OWN'; end if;
  insert into public.town_wallet(user_id) values (u) on conflict do nothing;
  insert into public.town_wallet(user_id) values (l.seller) on conflict do nothing;
  update public.town_wallet set coins = coins - l.price where user_id = u and coins >= l.price;
  if not found then raise exception 'NO_COINS'; end if;
  v_tax := floor(l.price * 0.05);
  select m.city_id into v_city from public.city_member m where m.user_id = l.seller limit 1;
  if v_city is null then v_tax := 0; else update public.city c set treasury = c.treasury + v_tax where c.id = v_city; end if;
  update public.town_wallet set coins = coins + l.price - v_tax where user_id = l.seller;
  insert into public.farm_store(user_id, crop, qty) values (u, l.crop, l.qty) on conflict (user_id, crop) do update set qty = farm_store.qty + l.qty;
  update public.souq_listing set buyer = u, sold_at = now() where id = p_id;
  insert into public.souq_log(listing, seller, buyer, crop, qty, price, tax) values (l.id, l.seller, u, l.crop, l.qty, l.price, v_tax);
  perform public.farm_nudge(l.crop, power(1.005, least(l.qty, 30)));
  return public.farm_state();
end $$;

create or replace function public.souq_open() returns jsonb language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(x order by x->>'at' desc), '[]'::jsonb) from (
    select jsonb_build_object('id', l.id, 'crop', l.crop, 'qty', l.qty, 'price', l.price, 'at', l.created_at,
      'mine', l.seller = auth.uid(), 'seller', coalesce((select p.username from public.profiles p where p.id = l.seller), '…')) x
    from public.souq_listing l where l.buyer is null and not l.cancelled order by l.created_at desc limit 60) s;
$$;

create or replace function public.souq_my_log() returns jsonb language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('crop', crop, 'qty', qty, 'price', price, 'tax', tax, 'at', at, 'sold', seller = auth.uid()) order by at desc), '[]'::jsonb)
  from (select * from public.souq_log where seller = auth.uid() or buyer = auth.uid() order by at desc limit 40) s;
$$;

revoke all on function public.farm_price(text), public.farm_nudge(text, numeric) from public, anon, authenticated;
grant execute on function public.farm_state(), public.farm_plant(int, text), public.farm_harvest(int), public.farm_sell(text, int),
  public.souq_put(text, int, int), public.souq_cancel(bigint), public.souq_buy(bigint), public.souq_open(), public.souq_my_log() to authenticated;
revoke execute on function public.farm_state(), public.farm_plant(int, text), public.farm_harvest(int), public.farm_sell(text, int),
  public.souq_put(text, int, int), public.souq_cancel(bigint), public.souq_buy(bigint), public.souq_open(), public.souq_my_log() from anon;
