-- Seguridad del servidor (Parco, 28 dic 2026; docs/design/auditoria-2026-12-28/seguridad.md:
-- A1, M1, M2, M4, M6 y B1). Nada de esto cambia lo que se ve en la app.

-- ════════════════════════════════════════════════════════════════════════════
-- A1 · Quien vende solo a domicilio: su calle no sale del servidor.
-- ════════════════════════════════════════════════════════════════════════════
-- `negocios.direccion` la puede leer cualquiera. En vez de quitar el permiso de la columna
-- (las apps instaladas dejarían de leer el negocio entero), la calle de quien está en
-- «domicilio» se muda a una tabla que nadie lee desde fuera y la columna queda vacía. Al
-- volver a «local» o «sobre ruedas», regresa sola. La posición que se queda en `negocios`
-- ya es la redondeada a ~500 m (disparador `negocios_domicilio_zone`).
create table if not exists public.negocio_direcciones_privadas (
  negocio_id uuid primary key references public.negocios(id) on delete cascade deferrable initially deferred,
  direccion text not null,
  updated_at timestamptz not null default now()
);
alter table public.negocio_direcciones_privadas enable row level security;
revoke all on public.negocio_direcciones_privadas from public, anon, authenticated;
grant select, insert, update, delete on public.negocio_direcciones_privadas to service_role;

create or replace function public.negocios_domicilio_privado() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  kept text;
begin
  if new.modalidad = 'domicilio' then
    -- `null`: no se tocó. Vacía: la borró.
    if new.direccion is not null then
      select p.direccion into kept from public.negocio_direcciones_privadas p where p.negocio_id = new.id;
      if btrim(new.direccion) = '' then
        delete from public.negocio_direcciones_privadas where negocio_id = new.id;
      else
        insert into public.negocio_direcciones_privadas (negocio_id, direccion) values (new.id, new.direccion)
        on conflict (negocio_id) do update set direccion = excluded.direccion, updated_at = now();
      end if;
      -- El registro de actividad no ve el cambio (la columna sigue vacía): se anota aquí.
      if tg_op = 'UPDATE' and old.direccion is null and auth.uid() is not null and nullif(btrim(new.direccion), '') is distinct from kept then
        perform public.registrar(new.id, auth.uid(), 'edito_negocio', '{"campos": ["direccion"]}'::jsonb);
      end if;
      new.direccion := null;
    end if;
  elsif tg_op = 'UPDATE' and old.modalidad = 'domicilio' then
    if new.direccion is null then
      select p.direccion into new.direccion from public.negocio_direcciones_privadas p where p.negocio_id = new.id;
    end if;
    delete from public.negocio_direcciones_privadas where negocio_id = new.id;
  end if;
  return new;
end $$;
revoke all on function public.negocios_domicilio_privado() from public, anon, authenticated;

-- «zz_»: corre después de la moderación y del tope de texto, que revisan lo que escribió.
drop trigger if exists zz_negocios_domicilio_privado on public.negocios;
create trigger zz_negocios_domicilio_privado before insert or update on public.negocios
for each row execute function public.negocios_domicilio_privado();

-- Los que ya estaban a domicilio.
update public.negocios set direccion = direccion where modalidad = 'domicilio' and direccion is not null;

-- Sus otros lugares (quedaron de cuando tenía local) dejan de ser públicos. El equipo los
-- sigue leyendo por su propia política («team reads their puntos»).
drop policy if exists "puntos of published places readable" on public.negocio_puntos;
create policy "puntos of published places readable" on public.negocio_puntos for select to anon, authenticated
using (exists (
  select 1 from public.negocios n
  where n.id = negocio_id and n.modalidad <> 'domicilio'
    and n.owner_id is not null and length(trim(n.nombre)) > 0 and n.nombre <> 'Mi Fondita'
));

-- ════════════════════════════════════════════════════════════════════════════
-- M4 · La CLABE o tarjeta se entrega de un negocio a la vez.
-- ════════════════════════════════════════════════════════════════════════════
-- Lo único público es si hay cuenta que mostrar (para la flecha de «Transferencia»).
alter table public.negocios add column if not exists transfer_disponible boolean
  generated always as (coalesce(pagos_transferencia, false) and transfer_cuenta is not null) stored;
grant select (transfer_disponible) on public.negocios to anon, authenticated;
-- Se escribe como antes (permiso de actualizar); leerla en la tabla, ya no.
revoke select (transfer_cuenta, transfer_titular) on public.negocios from public, anon, authenticated;

-- El registro de actividad no cuenta la columna calculada como algo que alguien editó.
create or replace function public.registrar_negocio()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  campos text[];
begin
  if auth.uid() is null then return new; end if;
  select coalesce(array_agg(k.key order by k.key), '{}') into campos
  from jsonb_each(to_jsonb(new)) k
  where k.key not in ('nombre_updated_at', 'transfer_disponible') and k.value is distinct from (to_jsonb(old) -> k.key);
  if cardinality(campos) > 0 then
    perform public.registrar(new.id, auth.uid(), 'edito_negocio', jsonb_build_object('campos', to_jsonb(campos)));
  end if;
  return new;
end $$;

-- ════════════════════════════════════════════════════════════════════════════
-- Topes por hora y por día (M1 y M4)
-- ════════════════════════════════════════════════════════════════════════════
-- El «aparato» lo inventa quien llama; la dirección de red, no. Se guarda solo su huella
-- (con una sal secreta y el día, así no se puede seguir a nadie de un día a otro) y los
-- contadores se borran a los dos días.
create table if not exists public.server_salt (
  one boolean primary key default true check (one),
  value text not null default (gen_random_uuid()::text || gen_random_uuid()::text)
);
alter table public.server_salt enable row level security;
revoke all on public.server_salt from public, anon, authenticated;
insert into public.server_salt (one) values (true) on conflict do nothing;

create table if not exists public.rate_counters (
  scope text not null,
  key text not null,
  slot timestamptz not null,
  n integer not null,
  primary key (scope, key, slot)
);
create index if not exists rate_counters_slot on public.rate_counters (slot);
alter table public.rate_counters enable row level security;
revoke all on public.rate_counters from public, anon, authenticated;
grant select, delete on public.rate_counters to service_role;

-- La huella de quien llama, o null si no viene de la red (tareas del servidor). La cabecera
-- `cf-connecting-ip` la pone Cloudflare, delante de Supabase; en IPv6 cuenta el bloque /64.
create or replace function public.client_fingerprint()
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  headers json;
  ip text;
begin
  begin
    headers := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    return null;
  end;
  ip := nullif(btrim(coalesce(headers ->> 'cf-connecting-ip', split_part(headers ->> 'x-forwarded-for', ',', 1))), '');
  if ip is null then return null; end if;
  if position(':' in ip) > 0 then
    begin
      ip := network(set_masklen(ip::inet, 64))::text;
    exception when others then
      null;
    end;
  end if;
  return encode(sha256(convert_to(
    (select s.value from public.server_salt s) || '|' || (now() at time zone 'America/Mexico_City')::date::text || '|' || ip, 'UTF8')), 'hex');
end $$;
revoke all on function public.client_fingerprint() from public, anon, authenticated;

-- Suma al contador de la hora o del día (hora de CDMX) y devuelve cuánto va. Sin `p_key`
-- (no hay de quién contar) devuelve 0.
create or replace function public.rate_hit(p_scope text, p_key text, p_unit text, p_amount integer default 1)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  total integer;
begin
  if p_key is null then return 0; end if;
  insert into public.rate_counters as c (scope, key, slot, n)
  values (p_scope, p_key, date_trunc(p_unit, now() at time zone 'America/Mexico_City') at time zone 'America/Mexico_City', p_amount)
  on conflict (scope, key, slot) do update set n = c.n + excluded.n
  returning c.n into total;
  if random() < 0.01 then
    delete from public.rate_counters where slot < now() - interval '2 days';
  end if;
  return total;
end $$;
revoke all on function public.rate_hit(text, text, text, integer) from public, anon, authenticated;

-- ── La cuenta, al abrir «Transferencia» ─────────────────────────────────────
-- Solo si el negocio está publicado y tiene prendida la transferencia. Cada quien puede ver
-- 30 negocios distintos al día (100 por red, que en el celular la comparten muchos); volver
-- a abrir el mismo no gasta. Si se pasa, falla y no queda anotado.
create or replace function public.patio_transfer_account(target uuid)
returns table (cuenta text, titular text)
language plpgsql security definer set search_path = '' as $$
declare
  caller text := auth.uid()::text;
  net text := public.client_fingerprint();
begin
  if not exists (
    select 1 from public.negocios n
    where n.id = target and n.transfer_disponible
      and n.owner_id is not null and length(trim(n.nombre)) > 0 and n.nombre <> 'Mi Fondita'
  ) then return; end if;
  if caller is not null and public.rate_hit('cuenta-quien-lugar', caller || target::text, 'day') = 1
    and public.rate_hit('cuenta-quien', caller, 'day') > 30 then
    raise exception 'TOO_MANY' using errcode = 'P0001';
  end if;
  if net is not null and public.rate_hit('cuenta-red-lugar', net || target::text, 'day') = 1
    and public.rate_hit('cuenta-red', net, 'day') > 100 then
    raise exception 'TOO_MANY' using errcode = 'P0001';
  end if;
  return query select n.transfer_cuenta, n.transfer_titular from public.negocios n where n.id = target;
end $$;
revoke all on function public.patio_transfer_account(uuid) from public;
grant execute on function public.patio_transfer_account(uuid) to anon, authenticated, service_role;

-- Lo que el negocio y su equipo ven para editarlo: la cuenta (aunque la transferencia esté
-- apagada) y la calle que se guarda aparte.
create or replace function public.negocio_datos_privados(target uuid)
returns table (direccion text, transfer_cuenta text, transfer_titular text)
language sql stable security definer set search_path = '' as $$
  select coalesce(n.direccion, p.direccion), n.transfer_cuenta, n.transfer_titular
  from public.negocios n
  left join public.negocio_direcciones_privadas p on p.negocio_id = n.id
  where n.id = target and (n.owner_id = auth.uid() or n.id in (select public.mis_negocios()));
$$;
revoke all on function public.negocio_datos_privados(uuid) from public, anon;
grant execute on function public.negocio_datos_privados(uuid) to authenticated, service_role;

-- ════════════════════════════════════════════════════════════════════════════
-- M1 · Visitas, vistas y eventos sin inflar
-- ════════════════════════════════════════════════════════════════════════════
-- Ya no las llama la app («Qué tan lleno» sale solo de visitas, 4 dic): se cierran.
revoke execute on function public.report_crowd(uuid, text, smallint) from public, anon, authenticated;
revoke execute on function public.record_nearby(uuid, text) from public, anon, authenticated;
revoke execute on function public.place_crowd_now(uuid) from public, anon, authenticated;
revoke execute on function public.set_crowd_status(uuid, smallint) from public, anon, authenticated;

-- Vistas: un aparato cuenta una vez por lugar y día (ya era la llave). Nuevo, contra los
-- aparatos inventados: por red, 20 por lugar y 600 en total al día; por lugar, 300 por hora
-- y 2,000 al día (lo que pase de ahí es un pico que no se cuenta).
create or replace function public.record_patio_view(p_negocio uuid, p_device_day text)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  today date := (now() at time zone 'America/Mexico_City')::date;
  net text;
begin
  if p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (
    select 1 from public.negocios n
    where n.id = p_negocio and (auth.uid() is null or n.owner_id is distinct from auth.uid())
  ) then return false; end if;
  if exists (select 1 from public.patio_views where negocio_id = p_negocio and day = today and device_day = p_device_day) then return true; end if;
  -- Tope: 300 lugares por teléfono al día.
  if (select count(*) from public.patio_views where device_day = p_device_day and day = today) >= 300 then return false; end if;
  -- Primero lo propio: quien ya pasó su tope no gasta el del lugar.
  net := public.client_fingerprint();
  if public.rate_hit('vista-red-lugar', net || p_negocio::text, 'day') > 20 then return false; end if;
  if public.rate_hit('vista-red', net, 'day') > 600 then return false; end if;
  if public.rate_hit('vista-lugar-hora', p_negocio::text, 'hour') > 300 then return false; end if;
  if public.rate_hit('vista-lugar-dia', p_negocio::text, 'day') > 2000 then return false; end if;
  insert into public.patio_views (negocio_id, day, device_day) values (p_negocio, today, p_device_day)
  on conflict do nothing;
  delete from public.patio_views where negocio_id = p_negocio and day < today - 84;
  return true;
end;
$$;

-- Visitas: a los topes de antes (12 por teléfono al día, 60 por lugar por hora) se suman,
-- por red, 6 por lugar y 60 en total al día, y 300 por lugar al día. Con 6, una sola red no
-- junta en un día las 10 que prenden la gráfica.
create or replace function public.record_visit(p_negocio uuid, p_started_at timestamptz, p_minutes integer, p_device_day text)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  net text;
begin
  if p_minutes is null or p_minutes < 3 or p_minutes > 240 then return false; end if;
  if p_started_at is null or p_started_at > now() + interval '5 minutes' or p_started_at < now() - interval '24 hours' then return false; end if;
  if p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (select 1 from public.negocios where id = p_negocio) then return false; end if;
  if exists (select 1 from public.place_visits where negocio_id = p_negocio and device_day = p_device_day) then return true; end if;
  if (select count(*) from public.place_visits where device_day = p_device_day) >= 12 then return false; end if;
  if (select count(*) from public.place_visits where negocio_id = p_negocio and created_at > now() - interval '1 hour') >= 60 then return false; end if;
  net := public.client_fingerprint();
  if public.rate_hit('visita-red-lugar', net || p_negocio::text, 'day') > 6 then return false; end if;
  if public.rate_hit('visita-red', net, 'day') > 60 then return false; end if;
  if public.rate_hit('visita-lugar', p_negocio::text, 'day') > 300 then return false; end if;
  insert into public.place_visits (negocio_id, started_at, minutes, device_day)
  values (p_negocio, p_started_at, p_minutes, p_device_day)
  on conflict (negocio_id, device_day) do nothing;
  delete from public.place_visits where negocio_id = p_negocio and started_at < now() - interval '12 weeks';
  return true;
end;
$$;

-- «Dentro ahora»: por red, 8 entradas por lugar y 100 al día; por lugar, 60 por hora. Salir
-- no tiene tope (solo cierra lo del mismo aparato).
create or replace function public.mark_presence(p_negocio uuid, p_device_day text, p_inside boolean)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  net text;
begin
  if p_inside is null or p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (select 1 from public.negocios where id = p_negocio) then return false; end if;
  if p_inside then
    if (select count(*) from public.place_presence where device_day = p_device_day) >= 30 then return false; end if;
    net := public.client_fingerprint();
    if public.rate_hit('dentro-red-lugar', net || p_negocio::text, 'day') > 8 then return false; end if;
    if public.rate_hit('dentro-red', net, 'day') > 100 then return false; end if;
    if public.rate_hit('dentro-lugar', p_negocio::text, 'hour') > 60 then return false; end if;
    insert into public.place_presence (negocio_id, device_day, arrived_at, left_at)
    values (p_negocio, p_device_day, now(), null)
    on conflict (negocio_id, device_day) do update set arrived_at = now(), left_at = null;
  else
    update public.place_presence set left_at = now()
    where negocio_id = p_negocio and device_day = p_device_day and left_at is null;
  end if;
  delete from public.place_presence where negocio_id = p_negocio and arrived_at < now() - interval '2 days';
  return true;
end;
$$;

-- Eventos de uso: al tope por instalación (2,000 al día) se suma 20,000 por red al día.
-- Igual que antes en todo lo demás.
create or replace function public.track_events(p_install uuid, p_events jsonb)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  saved integer := 0;
  ev jsonb;
  happened timestamptz;
  caller uuid := auth.uid();
  person uuid;
begin
  if p_install is null or p_events is null or jsonb_typeof(p_events) <> 'array' then return 0; end if;
  if jsonb_array_length(p_events) > 50 then return 0; end if;
  -- Tope por instalación: 2,000 eventos al día.
  if (select count(*) from public.app_events e where e.install_id = p_install and e.at > now() - interval '1 day') > 2000 then return 0; end if;
  if public.rate_hit('evento-red', public.client_fingerprint(), 'day', jsonb_array_length(p_events)) > 20000 then return 0; end if;
  -- Quién es lo dice la sesión, nunca el teléfono; las sesiones anónimas no cuentan.
  select u.id into person from auth.users u where u.id = caller and not coalesce(u.is_anonymous, false);
  for ev in select value from jsonb_array_elements(p_events) loop
    begin
      if not exists (select 1 from public.app_event_names n where n.name = ev ->> 'name') then continue; end if;
      happened := coalesce((ev ->> 'at')::timestamptz, now());
      if happened < now() - interval '7 days' then continue; end if;
      if happened > now() then happened := now(); end if;
      insert into public.app_events (at, install_id, user_id, role, name, negocio_id, zone, props, platform, app_version)
      values (
        happened,
        p_install,
        person,
        nullif(ev ->> 'role', ''),
        ev ->> 'name',
        case when (ev ->> 'negocio_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (ev ->> 'negocio_id')::uuid end,
        nullif(ev ->> 'zone', ''),
        case when jsonb_typeof(ev -> 'props') = 'object' then ev -> 'props' else '{}'::jsonb end,
        nullif(ev ->> 'platform', ''),
        nullif(ev ->> 'app_version', '')
      );
      saved := saved + 1;
    exception when others then
      -- Un evento mal formado no tumba a los demás.
      null;
    end;
  end loop;
  return saved;
end;
$$;

-- ════════════════════════════════════════════════════════════════════════════
-- M2 · Las imágenes solo del Storage de Patio y de la carpeta de quien las sube
-- ════════════════════════════════════════════════════════════════════════════
-- Antes bastaba con que la dirección «contuviera» la ruta: servía cualquier servidor.
-- El proyecto es el de lib/supabase.ts (EXPO_PUBLIC_SUPABASE_URL).
create or replace function public.own_storage_url(url text, bucket text, owner uuid)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(
    starts_with(url, 'https://gjfjsjlrgycrgmcbjrus.supabase.co/storage/v1/object/public/' || bucket || '/' || owner::text || '/')
    and url !~ '(\.\.|%2[eEfF]|\\|\s|#)', false);
$$;
grant execute on function public.own_storage_url(text, text, uuid) to anon, authenticated, service_role;

-- `not valid`: lo nuevo y lo que se edite se revisa; las filas que ya están no se vuelven a
-- revisar, así la migración no falla por una fila vieja.
alter table public.reviews drop constraint if exists reviews_foto_url_own;
alter table public.reviews add constraint reviews_foto_url_own check (
  foto_url is null or (char_length(foto_url) <= 600 and public.own_storage_url(foto_url, 'review-photos', user_id))) not valid;
alter table public.review_photos drop constraint if exists review_photos_url_own;
alter table public.review_photos add constraint review_photos_url_own check (
  public.own_storage_url(url, 'review-photos', user_id)) not valid;

-- Foto del lugar y logo: sus disparadores revisan solo cuando cambian.
create or replace function public.negocios_photo_is_own()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.foto_url is null then return new; end if;
  if tg_op = 'UPDATE' and new.foto_url is not distinct from old.foto_url then return new; end if;
  if new.owner_id is null or not exists (
    select 1 from (
      select new.owner_id as uid
      union all
      select e.user_id from public.equipo e where e.marca_id = new.marca_id
    ) people
    where public.own_storage_url(new.foto_url, 'place-photos', people.uid)
  ) then
    raise exception 'La foto del lugar se sube desde Patio.' using errcode = '22023';
  end if;
  return new;
end $$;

create or replace function public.negocios_logo_is_own()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.logo_url is null then return new; end if;
  if tg_op = 'UPDATE' and new.logo_url is not distinct from old.logo_url then return new; end if;
  if new.owner_id is null or not exists (
    select 1 from (
      select new.owner_id as uid
      union all
      select e.user_id from public.equipo e where e.marca_id = new.marca_id
    ) people
    where public.own_storage_url(new.logo_url, 'business-logos', people.uid)
  ) then
    raise exception 'El logo se sube desde Patio.' using errcode = '22023';
  end if;
  return new;
end $$;

-- La foto del perfil: la que subió, o la de su cuenta de Google tal como la entregó Google
-- (`auth.identities`, que la persona no puede escribir; sus metadatos sí).
create or replace function public.user_profiles_avatar_is_own()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Sin sesión solo escribe el servidor (soporte, datos de arranque).
  if auth.uid() is null or coalesce(btrim(new.avatar_url), '') = '' then return new; end if;
  if tg_op = 'UPDATE' and new.avatar_url is not distinct from old.avatar_url then return new; end if;
  if public.own_storage_url(new.avatar_url, 'avatars', new.user_id) then return new; end if;
  if exists (
    select 1 from auth.identities i
    where i.user_id = new.user_id and i.provider <> 'email'
      and new.avatar_url in (i.identity_data ->> 'avatar_url', i.identity_data ->> 'picture')
  ) then return new; end if;
  raise exception 'La foto del perfil se sube desde Patio.' using errcode = '22023';
end $$;
revoke all on function public.user_profiles_avatar_is_own() from public, anon, authenticated;
drop trigger if exists user_profiles_avatar_is_own on public.user_profiles;
create trigger user_profiles_avatar_is_own before insert or update of avatar_url on public.user_profiles
for each row execute function public.user_profiles_avatar_is_own();

-- ════════════════════════════════════════════════════════════════════════════
-- M6 · El bucket de fotos de perfil solo recibe imágenes de hasta 5 MB
-- ════════════════════════════════════════════════════════════════════════════
update storage.buckets
set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
where id = 'avatars';

-- ════════════════════════════════════════════════════════════════════════════
-- B1 · Nadie pregunta quién bloqueó a quién entre otras dos personas
-- ════════════════════════════════════════════════════════════════════════════
-- Todos los que la usan (políticas, can_view_profile_content, claim_referral,
-- patio_highlights, review_summary, place_spend, reject_reply_to_blocker) preguntan por un
-- par donde está quien llama; el servidor (sin sesión) puede preguntar por cualquiera.
create or replace function public.is_blocked_by(blocker uuid, target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (auth.uid() is null or auth.uid() in (blocker, target))
    and exists (
      select 1 from public.blocked_users b
      where b.blocker_id = blocker and b.blocked_user_id = target
    );
$$;
