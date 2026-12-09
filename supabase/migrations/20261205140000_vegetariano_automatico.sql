-- Vegetariano automático (Parco, 5 dic 2026: «no le preguntes nada al
-- fondero, nosotros tenemos que analizar la info automáticamente»).
--
-- Al guardarse un menú o una carta, la base le pide a la función `dish-diet`
-- que lea sus platillos. Lo vegetariano queda en `vegetarianos` del mismo
-- renglón como pares exactos [nombre, descripción]; la app lo junta con la
-- hojita que el negocio ponga a mano, que manda. Nunca detiene una
-- publicación: si la llamada falla, el menú sale igual, sin hojitas nuevas.
-- La función se despliega antes que esta migración.

alter table public.menus add column if not exists vegetarianos jsonb not null default '[]'::jsonb;
alter table public.cartas add column if not exists vegetarianos jsonb not null default '[]'::jsonb;

-- Lo ya leído de cada negocio: el mismo platillo no se vuelve a leer.
-- `clave` es SHA-256 del texto normalizado (`platillo`); solo la usa la función.
create table if not exists public.dish_diet (
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  clave text not null,
  platillo text not null,
  vegetariano boolean not null,
  creado timestamptz not null default now(),
  primary key (negocio_id, clave)
);
create index if not exists dish_diet_creado on public.dish_diet (negocio_id, creado);
alter table public.dish_diet enable row level security;
revoke all on public.dish_diet from public, anon, authenticated;

create or replace function public.invoke_dish_diet(tabla text, row_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  base_url text;
  secret text;
begin
  if tabla not in ('menus', 'cartas') or row_id is null then return; end if;
  select decrypted_secret into base_url from vault.decrypted_secrets where name = 'patio_project_url';
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'patio_cron_secret';
  if base_url is null or secret is null then
    raise notice 'Faltan patio_project_url y patio_cron_secret en Vault: no se leyeron los platillos';
    return;
  end if;
  perform net.http_post(
    url := rtrim(base_url, '/') || '/functions/v1/dish-diet',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || secret),
    body := jsonb_build_object('tabla', tabla, 'id', row_id),
    timeout_milliseconds := 120000
  );
exception when others then
  raise warning 'dish-diet: no se pidió la lectura (%)', sqlerrm;
end $$;
revoke all on function public.invoke_dish_diet(text, uuid) from public, anon, authenticated;

create or replace function public.queue_dish_diet()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform public.invoke_dish_diet(tg_table_name, new.id);
  return null;
end $$;
revoke all on function public.queue_dish_diet() from public, anon, authenticated;

-- Solo cuando cambian los platillos: escribir `vegetarianos` no la vuelve a llamar.
drop trigger if exists menus_dish_diet_insert on public.menus;
create trigger menus_dish_diet_insert after insert on public.menus
  for each row execute function public.queue_dish_diet();
drop trigger if exists menus_dish_diet_update on public.menus;
create trigger menus_dish_diet_update after update of secciones on public.menus
  for each row when (old.secciones is distinct from new.secciones) execute function public.queue_dish_diet();
drop trigger if exists cartas_dish_diet_insert on public.cartas;
create trigger cartas_dish_diet_insert after insert on public.cartas
  for each row execute function public.queue_dish_diet();
drop trigger if exists cartas_dish_diet_update on public.cartas;
create trigger cartas_dish_diet_update after update of secciones on public.cartas
  for each row when (old.secciones is distinct from new.secciones) execute function public.queue_dish_diet();

-- Lo que ya está publicado: las cartas y los menús de ayer en adelante.
select public.invoke_dish_diet('cartas', id) from public.cartas;
select public.invoke_dish_diet('menus', id) from public.menus
  where fecha >= (now() at time zone 'America/Mexico_City')::date - 1;
