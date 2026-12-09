-- Auditoría de datos (5 dic 2026): que lo que pasa en el teléfono sí llegue.

-- 1) El aviso de un menú publicado al momento ya no depende de que la app
--    alcance a pedirlo (sin red justo al publicar, la app cerrada): la tarea de
--    cada 5 minutos (invoke_scheduled_publications) recoge el menú de hoy sin
--    anuncio pasados 2 minutos y lo anuncia por el mismo camino. Nunca se
--    repite: publication_events es único por lugar, día y tipo, y un menú
--    publicado ya cerrado también deja su evento (sin aviso).
create or replace function public.due_scheduled_publications()
returns table (negocio_id uuid, nombre text, horario_semanal jsonb, fecha date)
language sql
stable
security definer
set search_path = public
as $$
  with today as (select (now() at time zone 'America/Mexico_City')::date as d)
  select m.negocio_id, n.nombre, to_jsonb(n.horario_semanal), m.fecha
  from public.menus m
  join public.negocios n on n.id = m.negocio_id
  cross join today t
  where m.fecha = t.d
    and (
      (m.publish_at is not null and m.publish_at <= now())
      or (m.publish_at is null and m.created_at <= now() - interval '2 minutes')
    )
    and n.owner_id is not null and length(btrim(coalesce(n.nombre, ''))) > 0 and n.nombre <> 'Mi Fondita'
    and not exists (
      select 1 from public.publication_events e
      where e.negocio_id = m.negocio_id and e.menu_date = m.fecha and e.kind = 'menu_published'
    );
$$;

revoke all on function public.due_scheduled_publications() from public, anon, authenticated;
grant execute on function public.due_scheduled_publications() to service_role;

-- 2) El teléfono se registra para los avisos de la cuenta que entró. El token
--    es único: si era de otra cuenta (se borró la app sin cerrar sesión), pasa
--    a esta y los avisos de la anterior dejan de llegar a este teléfono. Con
--    la regla de la tabla (cada quien sus filas) esa actualización fallaba y el
--    teléfono se quedaba sin avisos de la cuenta nueva.
create or replace function public.register_push_device(p_token text, p_platform text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  device uuid;
begin
  if caller is null or exists (select 1 from auth.users u where u.id = caller and coalesce(u.is_anonymous, false)) then
    raise exception 'sign in required' using errcode = '42501';
  end if;
  if p_token is null or p_token !~ '^Expo(nent)?PushToken\[[^]]{8,200}\]$' then
    raise exception 'invalid push token' using errcode = '22023';
  end if;
  if p_platform is null or p_platform not in ('ios', 'android') then
    raise exception 'invalid platform' using errcode = '22023';
  end if;
  insert into public.push_devices (user_id, expo_push_token, platform, active, last_seen_at)
  values (caller, p_token, p_platform, true, now())
  on conflict (expo_push_token) do update
    set user_id = excluded.user_id, platform = excluded.platform, active = true, last_seen_at = now()
  returning id into device;
  return device;
end;
$$;

revoke all on function public.register_push_device(text, text) from public, anon;
grant execute on function public.register_push_device(text, text) to authenticated;

-- 3) Higiene que pidió el revisor de Supabase: rutas de búsqueda fijas y dos
--    índices repetidos (cada uno tiene un gemelo idéntico que se queda).
alter function public.update_updated_at() set search_path = '';
alter function public.pin_profile_follow() set search_path = '';
alter function public.moderation_normalize(text) set search_path = '';
drop index if exists public.cartas_one_per_patio_idx;
drop index if exists public.reviews_negocio_published_created_idx;
