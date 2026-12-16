-- V2.27.0 (16/12/2026): already applied on the live Supabase project.
-- The site lets players pick Arabic names (3-16 characters), but the server only accepted English letters,
-- so every Arabic name came back as "taken" and the account was never made. Same rules as ds_auth.js now.
create or replace function public.username_ok(u text)
returns boolean language sql immutable as $$
  select char_length(coalesce(u,'')) between 3 and 16
     and coalesce(u,'') !~ '[[:space:][:cntrl:]<>"''`\\]'
     and coalesce(u,'') ~ '[A-Za-z0-9؀-ۿ٠-٩]'
$$;
