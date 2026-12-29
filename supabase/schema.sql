-- YaadSaathi database (prototype, no login)
-- Run: Supabase dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again after a change. Saved data stays.
--
-- How it is protected:
--  * Nobody can read or change the tables directly.
--  * The website can only call the five functions below.
--  * Each family has a long random secret code. Without it, nothing is returned.
--  * Only a hash of the code is stored, never the code itself.
-- Anyone who has a family's link can see and change that family's data,
-- so use fake details only until a real login is added.

create table if not exists public.families (
  id         uuid primary key default gen_random_uuid(),
  code_hash  text not null unique,
  data       jsonb not null,          -- name, language, routines, family, songs, contacts
  updated_at timestamptz not null default now()
);

create table if not exists public.completions (
  family_id  uuid not null references public.families(id) on delete cascade,
  routine_id text not null,
  day        date not null,           -- the date on the person's phone
  done_at    timestamptz not null default now(), -- when "I did this" was tapped
  primary key (family_id, routine_id, day)
);

alter table public.families    enable row level security;
alter table public.completions enable row level security;
revoke all on public.families, public.completions from anon, authenticated;

-- Internal helper: finds the family for a code, or stops with an error.
create or replace function public.ys_family_id(p_code text)
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from public.families
   where code_hash = encode(sha256(convert_to(coalesce(p_code, ''), 'UTF8')), 'hex');
  if v_id is null then raise exception 'family_not_found'; end if;
  return v_id;
end $$;

create or replace function public.ys_check_data(p_data jsonb)
returns void language plpgsql immutable set search_path = '' as $$
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'invalid_data';
  end if;
  if length(p_data::text) > 50000 then raise exception 'data_too_large'; end if;
end $$;

-- 1. Create a family. Returns the secret code once.
create or replace function public.create_family(p_data jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare v_code text := replace(gen_random_uuid()::text, '-', '');
begin
  perform public.ys_check_data(p_data);
  insert into public.families (code_hash, data)
  values (encode(sha256(convert_to(v_code, 'UTF8')), 'hex'), p_data);
  return v_code;
end $$;

-- 2. Read the family's data and what is done on one day.
create or replace function public.get_family(p_code text, p_day date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_id uuid := public.ys_family_id(p_code);
begin
  return (select jsonb_build_object(
    'data', f.data,
    'updated_at', f.updated_at,
    'done', coalesce((select jsonb_object_agg(c.routine_id, c.done_at)
                        from public.completions c
                       where c.family_id = v_id and c.day = p_day), '{}'::jsonb))
    from public.families f where f.id = v_id);
end $$;

-- 3. Save changes made on the caregiver page.
create or replace function public.save_family(p_code text, p_data jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public.ys_family_id(p_code);
begin
  perform public.ys_check_data(p_data);
  update public.families set data = p_data, updated_at = now() where id = v_id;
end $$;

-- 4. "I did this" (p_done = true) and "Undo" (p_done = false).
-- p_done_at is when it was tapped. This matters if it is sent later.
-- The next line removes the first version, which had no p_done_at.
drop function if exists public.set_done(text, text, date, boolean);
create or replace function public.set_done(
  p_code text, p_routine_id text, p_day date, p_done boolean, p_done_at timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public.ys_family_id(p_code);
begin
  if p_day is null or p_day not between current_date - 2 and current_date + 2 then
    raise exception 'invalid_day';
  end if;
  if not exists (select 1 from public.families f,
                 jsonb_array_elements(case when jsonb_typeof(f.data->'routines') = 'array'
                                           then f.data->'routines' else '[]'::jsonb end) r
                 where f.id = v_id and r->>'id' = p_routine_id) then
    raise exception 'routine_not_found';
  end if;
  if p_done then
    -- A time in the future (a wrong phone clock) becomes the time now.
    insert into public.completions (family_id, routine_id, day, done_at)
    values (v_id, p_routine_id, p_day, least(coalesce(p_done_at, now()), now()))
    on conflict (family_id, routine_id, day) do update set done_at = excluded.done_at;
  else
    delete from public.completions
     where family_id = v_id and routine_id = p_routine_id and day = p_day;
  end if;
  -- Keep only the last 7 days.
  delete from public.completions where family_id = v_id and day < current_date - 7;
end $$;

-- 5. Delete everything for this family.
create or replace function public.delete_family(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public.ys_family_id(p_code);
begin
  delete from public.families where id = v_id;
end $$;

-- Only these five functions can be called from the website.
revoke execute on function public.ys_family_id(text), public.ys_check_data(jsonb)
  from public, anon, authenticated;
revoke execute on function public.create_family(jsonb), public.get_family(text, date),
  public.save_family(text, jsonb), public.set_done(text, text, date, boolean, timestamptz),
  public.delete_family(text) from public, authenticated;
grant execute on function public.create_family(jsonb), public.get_family(text, date),
  public.save_family(text, jsonb), public.set_done(text, text, date, boolean, timestamptz),
  public.delete_family(text) to anon;
