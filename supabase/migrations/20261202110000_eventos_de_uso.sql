-- Registro de uso desde el primer día (Parco, 2 dic 2026): qué se busca, a qué hora y
-- en qué zona, qué se abre, qué se sigue, qué gusta y qué publica cada negocio. Sirve
-- para recomendar al negocio («23 personas buscaron mole los viernes cerca de ti»),
-- para el producto y, ya con volumen, para reportes agregados.
--
-- Privacidad (LFPDPPP 2025; como Google y Uber): la app manda un identificador de la
-- instalación (aleatorio, sin datos de la persona) y, si hay cuenta, el servidor anota
-- quién es con su sesión (nunca lo manda el teléfono). La zona va redondeada (geohash
-- de 5, unos 5 km). Nadie lee la tabla desde la app: solo el panel y reportes agregados.
-- Lo que se venda o comparta afuera será siempre agregado y sin personas.

create table if not exists public.app_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  install_id uuid not null,
  user_id uuid references auth.users(id) on delete set null,
  role text check (role in ('comensal', 'negocio')),
  name text not null check (name ~ '^[a-z_]{2,40}$'),
  negocio_id uuid,
  zone text check (zone is null or zone ~ '^[0-9b-hjkmnp-z]{5}$'),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) <= 2048),
  platform text check (platform in ('ios', 'android', 'web')),
  app_version text check (app_version is null or char_length(app_version) <= 20)
);
create index if not exists app_events_by_name_time on public.app_events (name, at);
create index if not exists app_events_by_place on public.app_events (negocio_id, at) where negocio_id is not null;
create index if not exists app_events_by_install on public.app_events (install_id, at);
alter table public.app_events enable row level security;
revoke all on public.app_events from public, anon, authenticated;
grant select, insert, delete on public.app_events to service_role;

-- Los nombres que se aceptan (lo demás se ignora sin error).
create table if not exists public.app_event_names (name text primary key, description text not null);
alter table public.app_event_names enable row level security;
revoke all on public.app_event_names from public, anon, authenticated;
grant select, insert, update, delete on public.app_event_names to service_role;
insert into public.app_event_names (name, description) values
  ('app_open', 'Abrió la app (rol)'),
  ('search', 'Buscó: texto, modo, resultados, si coincidió platillo o lugar'),
  ('open_place', 'Abrió la ficha de un lugar (de dónde)'),
  ('follow_place', 'Siguió un lugar'),
  ('unfollow_place', 'Dejó de seguir un lugar'),
  ('like_dish', 'Le dio me gusta a un platillo'),
  ('review_published', 'Publicó una reseña (estrellas, fotos)'),
  ('crowd_answer', 'Contestó «¿Hay lugar ahorita?»'),
  ('open_profile', 'Abrió el perfil de otra persona'),
  ('follow_person', 'Siguió a una persona'),
  ('list_saved', 'Guardó un lugar en una lista'),
  ('list_shared', 'Compartió una lista'),
  ('place_shared', 'Compartió un lugar'),
  ('menu_published', 'El negocio publicó su menú (platillos, de dónde, programado)'),
  ('menu_updated', 'El negocio actualizó el menú de hoy'),
  ('notice_sent', 'El negocio mandó un aviso (tipo)'),
  ('poster_shared', 'El negocio compartió la imagen del menú'),
  ('notification_open', 'Abrió un aviso (tipo)')
on conflict (name) do nothing;

-- Recibe hasta 50 eventos de una vez. Devuelve cuántos guardó. Un teléfono que estuvo
-- sin red manda después lo que juntó: se respeta su hora si es de la última semana (lo
-- más viejo se descarta; lo que dice venir del futuro queda en «ahora»).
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
revoke all on function public.track_events(uuid, jsonb) from public;
grant execute on function public.track_events(uuid, jsonb) to anon, authenticated, service_role;
