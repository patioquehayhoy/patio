-- Seguridad (30 dic 2026). docs/SEGURIDAD_15_PUNTOS_2026-12-30.md, puntos 1 y 2.

-- ── Un negocio creado desde la app nace con marca propia ────────────────────
-- Antes se aceptaba el `marca_id` que mandara la app: quien había estado en un
-- equipo podía guardarlo y volver como propietario después de que lo quitaran.
-- La app nunca manda `marca_id` ni `grupo_id` al crear (lib/db.ts y
-- lib/controllers/useFonderoProfileController.ts: solo owner_id y nombre), así
-- que con sesión se ignoran, también para un co-propietario: el negocio quedaría
-- con su `owner_id` y lo conservaría al salir del equipo.
-- Sin sesión (servidor, service_role, migraciones) todo sigue igual.
-- `owner_id` ya lo cuidan la política «owners create their Patio» y el trigger
-- `protect_patio_owner`.
create or replace function public.negocios_nace_con_marca()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    new.marca_id := null;
    new.grupo_id := null;
  end if;
  if new.marca_id is null and new.owner_id is not null then
    insert into public.marcas (propietario_principal) values (new.owner_id) returning id into new.marca_id;
  end if;
  return new;
end $$;

-- ── ¿Ya se usó el hueco? Solo cuenta, no cambia nada ────────────────────────
-- Negocios cuyo dueño no es el propietario principal de su marca. Si su dueño
-- sigue en el equipo de esa marca, puede ser una sucursal legítima (creada desde
-- el servidor o a mano); si ya no está en el equipo, hay que revisarlo.
do $$
declare
  total bigint;
  fuera bigint;
begin
  select count(*),
         count(*) filter (where not exists (
           select 1 from public.equipo e where e.marca_id = n.marca_id and e.user_id = n.owner_id))
    into total, fuera
  from public.negocios n
  join public.marcas m on m.id = n.marca_id
  where n.owner_id <> m.propietario_principal;
  raise notice 'negocios con dueño distinto al propietario principal: % (dueño fuera del equipo: %)', total, fuera;
end $$;

-- ── Tablas viejas del menú ──────────────────────────────────────────────────
-- La app ya no las usa y no tenían RLS. Se cierran sin borrarlas: RLS sin
-- políticas y sin permisos para la app.
do $$
declare
  tabla text;
begin
  foreach tabla in array array['menu_sections', 'menu_items'] loop
    if to_regclass('public.' || tabla) is not null then
      execute format('alter table public.%I enable row level security', tabla);
      execute format('revoke all on public.%I from public, anon, authenticated', tabla);
    end if;
  end loop;
end $$;
