-- ASER WORLD web — cloud save (V01, 16/12)
-- Your whole ASER WORLD progress (money, level, garden, ranch animals, resources, pickaxe …) is kept on your account,
-- so it is the same on the phone and the computer. The game still saves on the device too and works offline.
create table if not exists public.aw_saves (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data jsonb not null,
  at bigint not null,
  updated timestamptz not null default now()
);
alter table public.aw_saves enable row level security;
drop policy if exists "aw_saves own read" on public.aw_saves;
create policy "aw_saves own read" on public.aw_saves for select using (auth.uid() = user_id);

create or replace function public.aw_save_get() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('data', data, 'at', at) from public.aw_saves where user_id = auth.uid();
$$;

-- keeps the newest save only (p_at = the time the game saved, in ms)
create or replace function public.aw_save_put(p_data jsonb, p_at bigint) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cur bigint;
begin
  if uid is null then raise exception 'LOGIN'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 400000 then raise exception 'BAD_SAVE'; end if;
  insert into public.aw_saves(user_id, data, at) values (uid, p_data, p_at)
  on conflict (user_id) do update set data = excluded.data, at = excluded.at, updated = now() where public.aw_saves.at <= excluded.at;
  select at into cur from public.aw_saves where user_id = uid;
  return cur;
end $$;

revoke all on function public.aw_save_get() from anon, public;
revoke all on function public.aw_save_put(jsonb, bigint) from anon, public;
grant execute on function public.aw_save_get() to authenticated;
grant execute on function public.aw_save_put(jsonb, bigint) to authenticated;
