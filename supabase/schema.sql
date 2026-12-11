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
               where st.class_id = s.class_id and p.module_id in ('entdeckt', 'mission', 'posten')),
    'goal', coalesce(nullif((select settings->>'goal' from public.classes where id = s.class_id), '')::int, 300),
    'kids', (select count(*) from public.students where class_id = s.class_id),
    'mine', (select count(*) from public.progress where student_id = s.id and module_id = 'entdeckt'));
end $$;
grant execute on function public.kid_class_mission(uuid) to anon, authenticated;
-- ---------- Mondbasis: Gruppen, Anwesenheit, Posten-Reservationen ----------
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  emoji text not null default '🚀' check (char_length(emoji) <= 8),
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  student_id uuid primary key references public.students on delete cascade,
  group_id uuid not null references public.groups on delete cascade
);
create table if not exists public.presence (
  student_id uuid primary key references public.students on delete cascade,
  place text not null default 'basis' check (char_length(place) <= 20),
  at timestamptz not null default now()
);
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes on delete cascade,
  posten text not null check (char_length(posten) between 1 and 40),
  members uuid[] not null,
  group_id uuid,
  status text not null default 'wartet' check (status in ('wartet', 'aktiv', 'fertig')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reservations_class_idx on public.reservations (class_id);
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.presence enable row level security;
alter table public.reservations enable row level security;
drop policy if exists "LP: Gruppen" on public.groups;
create policy "LP: Gruppen" on public.groups for all to authenticated using (public._can_teach(class_id)) with check (public._can_teach(class_id));
drop policy if exists "LP: Gruppenmitglieder" on public.group_members;
create policy "LP: Gruppenmitglieder" on public.group_members for all to authenticated
  using (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)))
  with check (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)));
drop policy if exists "LP: Anwesenheit" on public.presence;
create policy "LP: Anwesenheit" on public.presence for select to authenticated
  using (exists (select 1 from public.students s where s.id = student_id and public._can_teach(s.class_id)));
drop policy if exists "LP: Reservationen" on public.reservations;
create policy "LP: Reservationen" on public.reservations for all to authenticated using (public._can_teach(class_id)) with check (public._can_teach(class_id));
grant select, insert, update, delete on public.groups, public.group_members, public.reservations to authenticated;
grant select on public.presence to authenticated;
revoke all on public.groups, public.group_members, public.presence, public.reservations from anon;

-- Posten aus den Klassen-Einstellungen holen
create or replace function public._posten(p_class uuid, p_id text)
returns jsonb language sql security definer set search_path = public stable as $$
  select x from public.classes c, jsonb_array_elements(coalesce(c.settings->'posten', '[]'::jsonb)) x
   where c.id = p_class and x->>'id' = p_id limit 1;
$$;
-- Sterne für eine Posten-Mission an alle Mitglieder
create or replace function public._posten_award(r public.reservations)
returns void language plpgsql security definer set search_path = public as $$
declare p jsonb; st int; m uuid;
begin
  p := public._posten(r.class_id, r.posten);
  st := greatest(0, least(100, coalesce((p->>'stars')::int, 5)));
  foreach m in array r.members loop
    insert into public.progress as pr (student_id, module_id, activity_id, stars, data)
    values (m, 'posten', r.posten, st, jsonb_build_object('name', coalesce(p->>'title', r.posten)))
    on conflict (student_id, module_id, activity_id) do update set stars = greatest(pr.stars, excluded.stars), updated_at = now();
  end loop;
end $$;

-- Alles zur Mondbasis auf einmal
create or replace function public.kid_base(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students; c public.classes;
begin
  s := public._kid_from_token(p_token);
  select * into c from public.classes where id = s.class_id;
  delete from public.presence where at < now() - interval '1 day';
  return json_build_object(
    'kids', (select count(*) from public.students where class_id = c.id),
    'm1', (select count(distinct p.student_id) from public.progress p join public.students st on st.id = p.student_id
            where st.class_id = c.id and p.module_id = 'mission' and p.activity_id = 'erde1'),
    'm1_missing', coalesce((select json_agg(st.first_name order by st.first_name) from public.students st
            where st.class_id = c.id and not exists (select 1 from public.progress p where p.student_id = st.id and p.module_id = 'mission' and p.activity_id = 'erde1')), '[]'::json),
    'force', coalesce((c.settings->>'baseForce')::boolean, false),
    'gmax', coalesce(nullif(c.settings->>'groupMax', '')::int, 4),
    'posten', coalesce(c.settings->'posten', '[]'::jsonb),
    'present', coalesce((select json_agg(json_build_object('id', st.id, 'first_name', st.first_name,
                  'avatar', (select e.data->'avatar' from public.extras e where e.student_id = st.id)))
                from public.presence pr join public.students st on st.id = pr.student_id
               where st.class_id = c.id and pr.at > now() - interval '45 seconds'), '[]'::json),
    'groups', coalesce((select json_agg(json_build_object('id', g.id, 'name', g.name, 'emoji', g.emoji,
                  'members', coalesce((select json_agg(json_build_object('id', st.id, 'first_name', st.first_name,
                     'avatar', (select e.data->'avatar' from public.extras e where e.student_id = st.id)) order by st.first_name)
                     from public.group_members gm join public.students st on st.id = gm.student_id where gm.group_id = g.id), '[]'::json)) order by g.created_at)
                from public.groups g where g.class_id = c.id), '[]'::json),
    'mygroup', (select group_id from public.group_members where student_id = s.id),
    'res', coalesce((select json_agg(json_build_object('id', r.id, 'posten', r.posten, 'status', r.status, 'group_id', r.group_id,
                  'mine', s.id = any(r.members),
                  'names', (select json_agg(st.first_name) from public.students st where st.id = any(r.members))) order by r.created_at)
                from public.reservations r where r.class_id = c.id and (r.status <> 'fertig' or r.updated_at > now() - interval '12 hours')), '[]'::json));
end $$;

create or replace function public.kid_ping(p_token uuid, p_place text)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  insert into public.presence (student_id, place, at) values (s.id, left(coalesce(p_place, 'basis'), 20), now())
  on conflict (student_id) do update set place = excluded.place, at = now();
end $$;

create or replace function public.kid_group_leave(p_token uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students; g uuid;
begin
  s := public._kid_from_token(p_token);
  delete from public.group_members where student_id = s.id returning group_id into g;
  if g is not null and not exists (select 1 from public.group_members where group_id = g) then delete from public.groups where id = g; end if;
end $$;

create or replace function public.kid_group_create(p_token uuid, p_name text, p_emoji text)
returns uuid language plpgsql security definer set search_path = public as $$
declare s public.students; g uuid;
begin
  s := public._kid_from_token(p_token);
  perform public.kid_group_leave(p_token);
  if (select count(*) from public.groups where class_id = s.class_id) >= 40 then raise exception 'ZU_VIELE_GRUPPEN'; end if;
  insert into public.groups (class_id, name, emoji) values (s.class_id, left(trim(p_name), 30), left(coalesce(p_emoji, '🚀'), 8)) returning id into g;
  insert into public.group_members (student_id, group_id) values (s.id, g);
  return g;
end $$;

create or replace function public.kid_group_join(p_token uuid, p_group uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students; mx int;
begin
  s := public._kid_from_token(p_token);
  if not exists (select 1 from public.groups where id = p_group and class_id = s.class_id) then raise exception 'GRUPPE_FEHLT'; end if;
  if exists (select 1 from public.group_members where student_id = s.id and group_id = p_group) then return; end if;
  select coalesce(nullif(settings->>'groupMax', '')::int, 4) into mx from public.classes where id = s.class_id;
  if (select count(*) from public.group_members where group_id = p_group) >= mx then raise exception 'GRUPPE_VOLL'; end if;
  perform public.kid_group_leave(p_token);
  insert into public.group_members (student_id, group_id) values (s.id, p_group);
end $$;

create or replace function public.kid_reserve(p_token uuid, p_posten text)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students; p jsonb; g uuid; mem uuid[]; used int; rid uuid; st text;
begin
  s := public._kid_from_token(p_token);
  p := public._posten(s.class_id, p_posten);
  if p is null then raise exception 'POSTEN_FEHLT'; end if;
  select group_id into g from public.group_members where student_id = s.id;
  if g is not null then select array_agg(student_id) into mem from public.group_members where group_id = g; else mem := array[s.id]; end if;
  if exists (select 1 from public.reservations where class_id = s.class_id and posten = p_posten and status <> 'fertig' and members && mem) then raise exception 'SCHON_RESERVIERT'; end if;
  select count(*) into used from public.reservations where class_id = s.class_id and posten = p_posten and status <> 'fertig';
  if coalesce((p->>'slots')::int, 0) > 0 and used >= (p->>'slots')::int then raise exception 'POSTEN_VOLL'; end if;
  st := case when coalesce((p->>'approval')::boolean, false) then 'wartet' else 'aktiv' end;
  insert into public.reservations (class_id, posten, members, group_id, status) values (s.class_id, p_posten, mem, g, st) returning id into rid;
  return json_build_object('id', rid, 'status', st);
end $$;

create or replace function public.kid_res_cancel(p_token uuid, p_res uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  delete from public.reservations where id = p_res and class_id = s.class_id and s.id = any(members) and status <> 'fertig';
end $$;

-- Lehrperson tippt ihren Freigabe-Code auf dem Gerät des Kindes: starten oder abschliessen
create or replace function public.kid_res_code(p_token uuid, p_res uuid, p_code text, p_action text)
returns text language plpgsql security definer set search_path = public as $$
declare s public.students; r public.reservations; code text;
begin
  s := public._kid_from_token(p_token);
  select settings->>'code' into code from public.classes where id = s.class_id;
  if s.locked_until is not null and s.locked_until > now() then return 'GESPERRT'; end if;
  if code is null or code = '' or code <> p_code then
    update public.students set locked_until = case when fails + 1 >= 5 then now() + interval '2 minutes' else null end,
                               fails = case when fails + 1 >= 5 then 0 else fails + 1 end where id = s.id;
    return 'CODE_FALSCH';
  end if;
  update public.students set fails = 0 where id = s.id;
  select * into r from public.reservations where id = p_res and class_id = s.class_id;
  if r.id is null then raise exception 'POSTEN_FEHLT'; end if;
  if p_action = 'fertig' then
    update public.reservations set status = 'fertig', updated_at = now() where id = r.id returning * into r;
    perform public._posten_award(r);
  else
    update public.reservations set status = 'aktiv', updated_at = now() where id = r.id;
  end if;
  return case when p_action = 'fertig' then 'fertig' else 'aktiv' end;
end $$;

-- Lehrperson im eigenen Bereich: Status setzen (bei «fertig» gibt es Sterne)
create or replace function public.lp_res_set(p_res uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare r public.reservations;
begin
  select * into r from public.reservations where id = p_res;
  if r.id is null or not public._can_teach(r.class_id) then raise exception 'NICHT_ERLAUBT'; end if;
  if p_status not in ('wartet', 'aktiv', 'fertig') then raise exception 'UNGUELTIG'; end if;
  update public.reservations set status = p_status, updated_at = now() where id = r.id returning * into r;
  if p_status = 'fertig' then perform public._posten_award(r); end if;
end $$;

-- Klassen-Mondsteine: Entdeckungen + Missionen + Posten
create or replace function public.kid_class_mission(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  return json_build_object(
    'count', (select count(*) from public.progress p join public.students st on st.id = p.student_id
               where st.class_id = s.class_id and p.module_id in ('entdeckt', 'mission', 'posten')),
    'goal', coalesce(nullif((select settings->>'goal' from public.classes where id = s.class_id), '')::int, 300),
    'kids', (select count(*) from public.students where class_id = s.class_id),
    'mine', (select count(*) from public.progress where student_id = s.id and module_id in ('entdeckt', 'mission', 'posten')));
end $$;

revoke all on function public._posten(uuid, text) from public, anon, authenticated;
revoke all on function public._posten_award(public.reservations) from public, anon, authenticated;
grant execute on function public.kid_base(uuid) to anon, authenticated;
grant execute on function public.kid_ping(uuid, text) to anon, authenticated;
grant execute on function public.kid_group_leave(uuid) to anon, authenticated;
grant execute on function public.kid_group_create(uuid, text, text) to anon, authenticated;
grant execute on function public.kid_group_join(uuid, uuid) to anon, authenticated;
grant execute on function public.kid_reserve(uuid, text) to anon, authenticated;
grant execute on function public.kid_res_cancel(uuid, uuid) to anon, authenticated;
grant execute on function public.kid_res_code(uuid, uuid, text, text) to anon, authenticated;
grant execute on function public.lp_res_set(uuid, text) to authenticated;
revoke all on function public.lp_res_set(uuid, text) from anon;

-- Account komplett zurücksetzen (Kind selbst oder Lehrperson)
create or replace function public._kid_wipe(p_student uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  select group_id into g from public.group_members where student_id = p_student;
  delete from public.progress where student_id = p_student;
  delete from public.extras where student_id = p_student;
  delete from public.group_members where student_id = p_student;
  delete from public.presence where student_id = p_student;
  delete from public.reservations where status <> 'fertig' and members = array[p_student];
  update public.reservations set members = array_remove(members, p_student) where status <> 'fertig' and p_student = any(members);
  if g is not null and not exists (select 1 from public.group_members m where m.group_id = g) then delete from public.groups where id = g; end if;
end $$;
revoke all on function public._kid_wipe(uuid) from public, anon, authenticated;

create or replace function public.kid_reset(p_token uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  perform public._kid_wipe(s.id);
end $$;
grant execute on function public.kid_reset(uuid) to anon, authenticated;

create or replace function public.lp_kid_reset(p_student uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  select class_id into c from public.students where id = p_student;
  if c is null or not public._can_teach(c) then raise exception 'NICHT_GEFUNDEN'; end if;
  perform public._kid_wipe(p_student);
end $$;
revoke all on function public.lp_kid_reset(uuid) from anon;
grant execute on function public.lp_kid_reset(uuid) to authenticated;

-- Mondbasis: 3 Materialien (Mondgestein = Posten, Sternenkristalle = Hauptmissionen, Metallteile = Nebenmissionen) + Geschenke der Lehrperson
create or replace function public.kid_class_mission(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  return (with pr as (select p.* from public.progress p join public.students st on st.id = p.student_id where st.class_id = s.class_id)
    select json_build_object(
      'count', (select count(*) from pr where module_id in ('entdeckt', 'mission', 'posten')),
      'goal', coalesce(nullif((select settings->>'goal' from public.classes where id = s.class_id), '')::int, 300),
      'kids', (select count(*) from public.students where class_id = s.class_id),
      'mine', (select count(*) from public.progress where student_id = s.id and module_id in ('entdeckt', 'mission', 'posten')),
      'mats', json_build_object(
        'gestein', (select count(*) from pr where module_id = 'posten') + (select coalesce(sum((data->'mats'->>'gestein')::int), 0) from pr where module_id = 'lp'),
        'kristall', (select count(*) from pr where module_id = 'entdeckt' or (module_id = 'mission' and activity_id = 'erde1')) + (select coalesce(sum((data->'mats'->>'kristall')::int), 0) from pr where module_id = 'lp'),
        'metall', (select count(*) from pr where module_id = 'mission' and activity_id <> 'erde1') + (select coalesce(sum((data->'mats'->>'metall')::int), 0) from pr where module_id = 'lp'))));
end $$;
grant execute on function public.kid_class_mission(uuid) to anon, authenticated;

create or replace function public.lp_kid_gift(p_student uuid, p_stars int, p_mats json)
returns void language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  select class_id into c from public.students where id = p_student;
  if c is null or not public._can_teach(c) then raise exception 'NICHT_GEFUNDEN'; end if;
  insert into public.progress (student_id, module_id, activity_id, stars, data)
  values (p_student, 'lp', 'geschenk-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS'), greatest(0, least(10000, coalesce(p_stars, 0))),
    json_build_object('mats', json_build_object('gestein', greatest(0, least(100000, coalesce((p_mats->>'gestein')::int, 0))), 'kristall', greatest(0, least(100000, coalesce((p_mats->>'kristall')::int, 0))), 'metall', greatest(0, least(100000, coalesce((p_mats->>'metall')::int, 0))))));
end $$;
revoke all on function public.lp_kid_gift(uuid, int, json) from anon;
grant execute on function public.lp_kid_gift(uuid, int, json) to authenticated;
