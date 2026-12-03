-- «Qué tan lleno» sin ubicación en segundo plano (Parco, 1–2 dic 2026;
-- docs/QUE_TAN_LLENO_2026-12-01.md). «Tus visitas» (geocercas, ubicación
-- «Siempre») se quitó; la tarjeta y el mapita se quedan con tres señales:
--   1. Visitas cercanas: abrir Patio a menos de 100 m de un lugar abierto, en su
--      horario, cuenta una visita (una por teléfono, lugar y día), sin minutos.
--      El teléfono decide la cercanía con el permiso «Al usar la app»; al
--      servidor solo llega el lugar y el identificador del día (nunca dónde estás).
--   2. «¿Hay lugar ahorita?»: quien está cerca contesta de un toque.
--   3. El negocio dice «Hay mesa» o «Está lleno»; vale dos horas.
-- Privacidad (como Google y BestTime): escala relativa, horas con menos de 3
-- visitas no se muestran, 30 visitas en 8 semanas para la gráfica y nunca
-- conteos de personas.

alter table public.place_visits add column if not exists source text not null default 'geofence';
alter table public.place_visits drop constraint if exists place_visits_source_check;
alter table public.place_visits add constraint place_visits_source_check check (source in ('geofence', 'nearby'));
alter table public.place_visits alter column minutes drop not null;
alter table public.place_visits drop constraint if exists place_visits_minutes_check;
alter table public.place_visits add constraint place_visits_minutes_check
  check ((source = 'nearby' and minutes is null) or (source = 'geofence' and minutes is not null and minutes between 3 and 240));

update public.visit_settings set value = 30 where key = 'busy_min_visits' and value < 30;
update public.visit_settings set value = 4 where key = 'live_min_present' and value < 4;
insert into public.visit_settings (key, value) values
  ('busy_min_hour', 3),       -- visitas en una hora para que su barra se vea
  ('crowd_min_reports', 2),   -- respuestas recientes para decir «Ahora: …»
  ('crowd_window_minutes', 45),
  ('status_hours', 2)         -- lo que dice el negocio vale dos horas
on conflict (key) do nothing;

-- 1. Visita cercana. Devuelve false (sin error) si algo no cuadra.
create or replace function public.record_nearby(p_negocio uuid, p_device_day text)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (select 1 from public.negocios where id = p_negocio) then return false; end if;
  -- Topes: 12 visitas por teléfono al día y 60 por lugar por hora (los de antes).
  if (select count(*) from public.place_visits where device_day = p_device_day) >= 12 then return false; end if;
  if (select count(*) from public.place_visits where negocio_id = p_negocio and created_at > now() - interval '1 hour') >= 60 then return false; end if;
  insert into public.place_visits (negocio_id, started_at, minutes, device_day, source)
  values (p_negocio, now(), null, p_device_day, 'nearby')
  on conflict (negocio_id, device_day) do nothing;
  delete from public.place_visits where negocio_id = p_negocio and started_at < now() - interval '12 weeks';
  return true;
end;
$$;
revoke all on function public.record_nearby(uuid, text) from public;
grant execute on function public.record_nearby(uuid, text) to anon, authenticated, service_role;

-- 2. «¿Hay lugar ahorita?»: 1 hay lugar, 2 algo lleno, 3 lleno.
create table if not exists public.crowd_reports (
  id bigint generated always as identity primary key,
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  device_day text not null check (device_day ~ '^[0-9a-f]{64}$'),
  level smallint not null check (level between 1 and 3),
  reported_at timestamptz not null default now()
);
create index if not exists crowd_reports_recent on public.crowd_reports (negocio_id, reported_at);
create index if not exists crowd_reports_by_device on public.crowd_reports (device_day);
alter table public.crowd_reports enable row level security;
revoke all on public.crowd_reports from public, anon, authenticated;
grant select, insert, update, delete on public.crowd_reports to service_role;

create or replace function public.report_crowd(p_negocio uuid, p_device_day text, p_level smallint)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  recent bigint;
begin
  if p_level is null or p_level < 1 or p_level > 3 then return false; end if;
  if p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (select 1 from public.negocios where id = p_negocio) then return false; end if;
  if (select count(*) from public.crowd_reports where device_day = p_device_day) >= 20 then return false; end if;
  -- Una respuesta por teléfono y lugar cada media hora: la nueva cambia la anterior.
  select id into recent from public.crowd_reports
  where negocio_id = p_negocio and device_day = p_device_day and reported_at > now() - interval '30 minutes'
  order by reported_at desc limit 1;
  if recent is not null then
    update public.crowd_reports set level = p_level, reported_at = now() where id = recent;
  else
    insert into public.crowd_reports (negocio_id, device_day, level) values (p_negocio, p_device_day, p_level);
  end if;
  delete from public.crowd_reports where negocio_id = p_negocio and reported_at < now() - interval '1 day';
  return true;
end;
$$;
revoke all on function public.report_crowd(uuid, text, smallint) from public;
grant execute on function public.report_crowd(uuid, text, smallint) to anon, authenticated, service_role;

-- 3. Lo que dice el negocio: 1 «Hay mesa», 3 «Está lleno»; null lo quita.
create table if not exists public.crowd_status (
  negocio_id uuid primary key references public.negocios(id) on delete cascade,
  level smallint not null check (level in (1, 3)),
  set_at timestamptz not null default now(),
  set_by uuid references auth.users(id) on delete set null
);
alter table public.crowd_status enable row level security;
revoke all on public.crowd_status from public, anon, authenticated;
grant select, insert, update, delete on public.crowd_status to service_role;

create or replace function public.set_crowd_status(p_negocio uuid, p_level smallint)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not coalesce(public.puede(p_negocio, 'operar'), false) then return false; end if;
  if p_level is null then
    delete from public.crowd_status where negocio_id = p_negocio;
    return true;
  end if;
  if p_level not in (1, 3) then return false; end if;
  insert into public.crowd_status (negocio_id, level, set_at, set_by)
  values (p_negocio, p_level, now(), auth.uid())
  on conflict (negocio_id) do update set level = excluded.level, set_at = now(), set_by = auth.uid();
  return true;
end;
$$;
revoke all on function public.set_crowd_status(uuid, smallint) from public;
grant execute on function public.set_crowd_status(uuid, smallint) to authenticated, service_role;

-- «Ahora»: lo del negocio si es de las últimas dos horas; si no, lo que dicen
-- quienes están cerca (al menos 2 respuestas en 45 minutos), redondeado.
-- Nunca quién contestó ni cuántos hay dentro.
create or replace function public.place_crowd_now(target uuid)
returns table (level smallint, source text, reports integer, at timestamptz)
language plpgsql stable security definer set search_path = public
as $$
declare
  min_reports numeric := public.visit_setting('crowd_min_reports', 2);
  window_minutes numeric := public.visit_setting('crowd_window_minutes', 45);
  status_hours numeric := public.visit_setting('status_hours', 2);
begin
  return query
  select c.level, 'negocio'::text, null::integer, c.set_at
  from public.crowd_status c
  where c.negocio_id = target and c.set_at > now() - make_interval(hours => status_hours::integer);
  if found then return; end if;
  return query
  select round(avg(r.level))::smallint, 'personas'::text, count(*)::integer, max(r.reported_at)
  from public.crowd_reports r
  where r.negocio_id = target and r.reported_at > now() - make_interval(mins => window_minutes::integer)
  having count(*) >= min_reports;
end;
$$;
revoke all on function public.place_crowd_now(uuid) from public;
grant execute on function public.place_crowd_now(uuid) to anon, authenticated, service_role;

-- La gráfica cuenta también las visitas cercanas; una hora con menos de 3
-- visitas no se muestra (k-anonimato), y la estancia sin minutos se toma de 30.
create or replace function public.place_busyness(target uuid)
returns table (weekday integer, hour_of_day integer, level integer, present_now integer, usual_present numeric)
language plpgsql stable security definer set search_path = public
as $$
declare
  min_minutes numeric := public.visit_setting('busy_min_minutes', 5);
  min_visits numeric := public.visit_setting('busy_min_visits', 30);
  min_hour numeric := public.visit_setting('busy_min_hour', 3);
  min_present numeric := public.visit_setting('live_min_present', 4);
  cur_wd integer := extract(dow from now() at time zone 'America/Mexico_City')::integer;
  cur_hr integer := extract(hour from now() at time zone 'America/Mexico_City')::integer;
  total bigint;
  inside integer;
begin
  select count(*) into total from public.place_visits v
  where v.negocio_id = target and v.started_at > now() - interval '8 weeks'
    and (v.source = 'nearby' or v.minutes >= min_minutes);
  if total < min_visits then return; end if;
  select count(*)::integer into inside from public.place_presence p
  where p.negocio_id = target and p.left_at is null
    and p.arrived_at between now() - interval '3 hours' and now() - interval '3 minutes';
  return query
  with hist as (
    select extract(dow from v.started_at at time zone 'America/Mexico_City')::integer as wd,
           extract(hour from v.started_at at time zone 'America/Mexico_City')::integer as hr,
           count(*)::numeric as n,
           coalesce(avg(v.minutes), 30)::numeric as stay
    from public.place_visits v
    where v.negocio_id = target and v.started_at > now() - interval '8 weeks'
      and (v.source = 'nearby' or v.minutes >= min_minutes)
    group by 1, 2
    having count(*) >= min_hour
  ), peak as (
    select max(n) as top from hist
  )
  select h.wd, h.hr, round(100 * h.n / p.top)::integer,
         case when h.wd = cur_wd and h.hr = cur_hr and inside >= min_present then inside end,
         case when h.wd = cur_wd and h.hr = cur_hr then round((h.n / 8.0) * (h.stay / 60.0), 2) end
  from hist h cross join peak p
  order by 1, 2;
end;
$$;
revoke all on function public.place_busyness(uuid) from public;
grant execute on function public.place_busyness(uuid) to anon, authenticated, service_role;
