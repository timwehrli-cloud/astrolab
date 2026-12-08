-- =====================================================================
--  Astrolab · Datenbank für Supabase
--  Kann jederzeit komplett im SQL Editor ausgeführt werden (idempotent).
--
--  classes   Klassen einer Lehrperson (mit Klassencode)
--  students  Kinder: nur Vorname + Emoji-Passwort (3 Emojis)
--  sessions  Anmeldungen der Kinder auf einem Gerät
--  progress  Sterne pro Kind, Bereich und Aufgabe (z. B. entdeckte Planeten)
--  extras    Astronaut:in, Ausrüstung, Raumstation (pro Kind)
--
--  Lehrpersonen melden sich mit E-Mail an und sehen nur ihre Klassen.
--  Kinder haben kein Konto: nur über die kid_*-Funktionen mit Klassencode + Emoji-PIN.
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null default auth.uid() references auth.users on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  code        text not null unique check (code ~ '^[A-Z0-9-]{6,24}$'),
  settings    jsonb not null default '{}'::jsonb check (pg_column_size(settings) < 100000),
  created_at  timestamptz not null default now()
);

create table if not exists public.students (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.classes on delete cascade,
  first_name    text not null check (char_length(first_name) between 1 and 30),
  pin           text not null check (pin ~ '^[0-8]-[0-8]-[0-8]$'),
  fails         int  not null default 0,
  locked_until  timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists students_class_idx on public.students (class_id);

create table if not exists public.sessions (
  token       uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students on delete cascade,
  created_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);
create index if not exists sessions_student_idx on public.sessions (student_id);

create table if not exists public.progress (
  student_id   uuid not null references public.students on delete cascade,
  module_id    text not null check (char_length(module_id) between 1 and 60),
  activity_id  text not null check (char_length(activity_id) between 1 and 60),
  stars        int  not null default 0 check (stars between 0 and 10000),
  data         jsonb not null default '{}'::jsonb check (pg_column_size(data) < 50000),
  updated_at   timestamptz not null default now(),
  primary key (student_id, module_id, activity_id)
);

create table if not exists public.extras (
  student_id  uuid primary key references public.students on delete cascade,
  data        jsonb not null default '{}'::jsonb check (pg_column_size(data) < 20000),
  updated_at  timestamptz not null default now()
);

-- ---------- Zugriffsregeln ----------
alter table public.classes  enable row level security;
alter table public.students enable row level security;
alter table public.sessions enable row level security;
alter table public.progress enable row level security;
alter table public.extras   enable row level security;

create or replace function public._can_teach(p_class uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.classes c where c.id = p_class and c.teacher_id = auth.uid());
$$;

drop policy if exists "LP: eigene Klassen" on public.classes;
create policy "LP: eigene Klassen" on public.classes for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
drop policy if exists "LP: Kinder" on public.students;
create policy "LP: Kinder" on public.students for all to authenticated
  using (public._can_teach(class_id)) with check (public._can_teach(class_id));
drop policy if exists "LP: Fortschritt" on public.progress;
create policy "LP: Fortschritt" on public.progress for all to authenticated
  using (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)))
  with check (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)));
drop policy if exists "LP: Extras" on public.extras;
create policy "LP: Extras" on public.extras for all to authenticated
  using (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)))
  with check (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)));
-- sessions: absichtlich keine Regel → nur über Funktionen erreichbar.

-- ---------- Sitzung → Kind ----------
create or replace function public._kid_from_token(p_token uuid)
returns public.students language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  select st.* into s from public.sessions se join public.students st on st.id = se.student_id
   where se.token = p_token and se.last_seen > now() - interval '180 days';
  if s.id is null then raise exception 'SITZUNG_UNGUELTIG'; end if;
  update public.sessions set last_seen = now() where token = p_token;
  return s;
end $$;

-- ---------- Kinder-Funktionen ----------
create or replace function public.kid_class(p_code text)
returns json language sql security definer set search_path = public stable as $$
  select json_build_object('id', c.id, 'name', c.name, 'code', c.code,
    'students', coalesce((select json_agg(json_build_object('id', s.id, 'first_name', s.first_name,
                    'avatar', coalesce((select e.data->'avatar' from public.extras e where e.student_id = s.id), 'null'::jsonb))
                    order by s.first_name) from public.students s where s.class_id = c.id), '[]'::json))
  from public.classes c where c.code = upper(trim(p_code));
$$;

create or replace function public.kid_login(p_code text, p_student uuid, p_pin text)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students; t uuid;
begin
  select st.* into s from public.students st join public.classes c on c.id = st.class_id
   where st.id = p_student and c.code = upper(trim(p_code));
  if s.id is null then raise exception 'NICHT_GEFUNDEN'; end if;
  if s.locked_until is not null and s.locked_until > now() then return json_build_object('error', 'GESPERRT'); end if;
  if s.pin <> p_pin then
    update public.students
       set locked_until = case when fails + 1 >= 5 then now() + interval '2 minutes' else null end,
           fails = case when fails + 1 >= 5 then 0 else fails + 1 end
     where id = s.id;
    return json_build_object('error', 'PIN_FALSCH');
  end if;
  update public.students set fails = 0, locked_until = null where id = s.id;
  delete from public.sessions where student_id = s.id and last_seen < now() - interval '180 days';
  insert into public.sessions (student_id) values (s.id) returning token into t;
  return json_build_object('token', t);
end $$;

create or replace function public.kid_me(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  return json_build_object(
    'student', json_build_object('id', s.id, 'first_name', s.first_name, 'class_id', s.class_id),
    'class_name', (select name from public.classes where id = s.class_id),
    'class_settings', (select settings from public.classes where id = s.class_id),
    'extras', coalesce((select data from public.extras where student_id = s.id), '{}'::jsonb),
    'progress', coalesce((select json_agg(json_build_object('module_id', p.module_id, 'activity_id', p.activity_id,
                  'stars', p.stars, 'data', p.data, 'updated_at', p.updated_at))
                  from public.progress p where p.student_id = s.id), '[]'::json));
end $$;

-- Sterne vergeben: es zählt immer das beste Resultat
create or replace function public.kid_award(p_token uuid, p_module text, p_activity text, p_stars int, p_data jsonb default '{}'::jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare s public.students; st int;
begin
  s := public._kid_from_token(p_token);
  insert into public.progress as p (student_id, module_id, activity_id, stars, data)
  values (s.id, p_module, p_activity, greatest(0, least(100, p_stars)), coalesce(p_data, '{}'::jsonb))
  on conflict (student_id, module_id, activity_id) do update
    set stars = greatest(p.stars, excluded.stars), data = p.data || excluded.data, updated_at = now()
  returning p.stars into st;
  return st;
end $$;

create or replace function public.kid_extras_set(p_token uuid, p_data jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  insert into public.extras (student_id, data) values (s.id, coalesce(p_data, '{}'::jsonb))
  on conflict (student_id) do update set data = excluded.data, updated_at = now();
end $$;

create or replace function public.kid_logout(p_token uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.sessions where token = p_token;
$$;

-- ---------- Rechte ----------
grant select, insert, update, delete on public.classes, public.students, public.progress, public.extras to authenticated;
revoke all on public.classes, public.students, public.sessions, public.progress, public.extras from anon;
revoke all on public.sessions from authenticated;
revoke all on function public._kid_from_token(uuid) from public, anon, authenticated;
revoke all on function public._can_teach(uuid) from public, anon;
grant execute on function public.kid_class(text)                           to anon, authenticated;
grant execute on function public.kid_login(text, uuid, text)               to anon, authenticated;
grant execute on function public.kid_me(uuid)                              to anon, authenticated;
grant execute on function public.kid_award(uuid, text, text, int, jsonb)   to anon, authenticated;
grant execute on function public.kid_extras_set(uuid, jsonb)               to anon, authenticated;
grant execute on function public.kid_logout(uuid)                          to anon, authenticated;

-- ---------- Klassen-Mission: alle Entdeckungen der Klasse zusammen ----------
create or replace function public.kid_class_mission(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  return json_build_object(
    'count', (select count(*) from public.progress p join public.students st on st.id = p.student_id
               where st.class_id = s.class_id and p.module_id = 'entdeckt'),
    'goal', coalesce(nullif((select settings->>'goal' from public.classes where id = s.class_id), '')::int, 300),
    'kids', (select count(*) from public.students where class_id = s.class_id),
    'mine', (select count(*) from public.progress where student_id = s.id and module_id = 'entdeckt'));
end $$;
grant execute on function public.kid_class_mission(uuid) to anon, authenticated;
