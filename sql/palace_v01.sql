-- DINOSPEAR palaces V01 (V2.40.0, plan 4.2.2 / 4.2.4 / 4.2.5)
-- Each city's palace has a door rule its ruler picks: all (anyone), members (people of the city, the default),
-- guests (only the ruler, the city's officials and people the ruler invited) or ruler (the ruler alone).
-- The ruler, the city's officials and the app's admin can always go in. A city with no ruler has no palace (NO_RULER).
-- The grand palace (city id 0 in palace_enter) is only for the owner of DINOSPEAR (is_admin()).
alter table public.city add column if not exists palace_door text not null default 'members';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'city_palace_door_chk') then
    alter table public.city add constraint city_palace_door_chk check (palace_door in ('all', 'members', 'guests', 'ruler'));
  end if;
end $$;
create table if not exists public.palace_guest (
  city_id int not null references public.city(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (city_id, user_id)
);
alter table public.palace_guest enable row level security;

create or replace function public.palace_enter(p_city int) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c public.city; boss uuid; who text; r jsonb;
begin
  if u is null then raise exception 'LOGIN'; end if;
  if p_city = 0 then
    if not public.is_admin() then raise exception 'CLOSED'; end if;
    select jsonb_build_object('grand', true, 'who', 'owner',
      'cities', (select count(*) from public.city), 'ruled', (select count(*) from public.city where owner is not null),
      'players', (select count(*) from public.profiles), 'treasury', (select coalesce(sum(treasury), 0) from public.city),
      'coins', (select coalesce(sum(coins), 0) from public.town_wallet),
      'top', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select id, name, treasury, (select count(*) from public.city_member m where m.city_id = city.id) members
              from public.city order by treasury desc limit 5) t)) into r;
    return r;
  end if;
  select * into c from public.city where id = p_city;
  if not found then raise exception 'GONE'; end if;
  boss := public.city_boss(p_city);
  if boss is null then raise exception 'NO_RULER'; end if;
  who := case
    when boss = u then 'ruler'
    when public.is_admin() then 'admin'
    when public.city_is_official(p_city, u) then 'official'
    when exists (select 1 from public.palace_guest g where g.city_id = p_city and g.user_id = u) then 'guest'
    when exists (select 1 from public.city_member m where m.city_id = p_city and m.user_id = u) then 'member'
    else 'visitor' end;
  if not (who in ('ruler', 'admin', 'official')
          or c.palace_door = 'all'
          or (c.palace_door = 'members' and who in ('member', 'guest'))
          or (c.palace_door = 'guests' and who = 'guest')) then
    raise exception 'CLOSED:%', c.palace_door;
  end if;
  r := jsonb_build_object('grand', false, 'who', who, 'id', c.id, 'name', c.name, 'door', c.palace_door, 'look', c.look,
    'ruler', public.city_uname(boss), 'treasury', c.treasury, 'tax', c.tax, 'soldiers', c.soldiers, 'tanks', c.tanks,
    'coin_icon', c.coin_icon, 'members', (select count(*) from public.city_member m where m.city_id = c.id));
  if who = 'ruler' then
    r := r || jsonb_build_object('guests', (select coalesce(jsonb_agg(public.city_uname(g.user_id) order by g.at), '[]'::jsonb) from public.palace_guest g where g.city_id = c.id));
  end if;
  return r;
end $$;

create or replace function public.palace_door_set(p_city int, p_door text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if;
  if public.city_boss(p_city) is distinct from auth.uid() then raise exception 'NOT_RULER'; end if;
  if p_door not in ('all', 'members', 'guests', 'ruler') then raise exception 'BAD_DOOR'; end if;
  update public.city set palace_door = p_door where id = p_city;
end $$;

create or replace function public.palace_guest_set(p_city int, p_name text, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'LOGIN'; end if;
  if public.city_boss(p_city) is distinct from auth.uid() then raise exception 'NOT_RULER'; end if;
  select id into v from public.profiles where lower(username) = lower(trim(p_name)) limit 1;
  if v is null then raise exception 'NO_USER'; end if;
  if p_on then
    if (select count(*) from public.palace_guest where city_id = p_city) >= 50 then raise exception 'TOO_MANY'; end if;
    insert into public.palace_guest(city_id, user_id) values (p_city, v) on conflict do nothing;
  else
    delete from public.palace_guest where city_id = p_city and user_id = v;
  end if;
end $$;

revoke all on function public.palace_enter(int), public.palace_door_set(int, text), public.palace_guest_set(int, text, boolean) from public, anon;
grant execute on function public.palace_enter(int), public.palace_door_set(int, text), public.palace_guest_set(int, text, boolean) to authenticated;
