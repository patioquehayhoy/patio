-- Cuánto gastaste por persona (Parco, 5 dic 2026: el precio en dos tiempos). Al reseñar,
-- una pregunta opcional de un toque: Hasta $100 (1), $100–200 (2), $200–400 (3) o Más de
-- $400 (4). Con 5 reseñas que lo digan, el lugar muestra el rango que más se reporta
-- («$100–200 por persona», como Google Maps); antes, el precio sale de su menú
-- (lib/patio-card-info.ts, lib/spend.ts).

alter table public.reviews add column if not exists gasto_por_persona smallint;
alter table public.reviews drop constraint if exists reviews_gasto_por_persona_rango;
alter table public.reviews add constraint reviews_gasto_por_persona_rango
  check (gasto_por_persona is null or gasto_por_persona between 1 and 4);

-- Misma función con un dato más, opcional: las versiones de la app que no lo mandan siguen
-- publicando igual (el valor por defecto es null). Se quita la anterior para que no haya
-- dos con los mismos nombres de parámetros.
drop function if exists public.publish_review(uuid, integer, text[], text, jsonb);

create or replace function public.publish_review(
  target_negocio_id uuid,
  review_stars integer,
  review_reasons text[],
  review_note text,
  review_photos jsonb default '[]'::jsonb,
  review_spend integer default null
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_id uuid;
begin
  if jsonb_typeof(coalesce(review_photos, '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(review_photos, '[]'::jsonb)) > 5 then
    raise exception 'too many photos';
  end if;
  if review_spend is not null and (review_spend < 1 or review_spend > 4) then
    raise exception 'invalid spend';
  end if;

  insert into public.reviews (user_id, negocio_id, stars, reasons, note, gasto_por_persona)
  values (auth.uid(), target_negocio_id, review_stars::smallint, coalesce(review_reasons, '{}'), nullif(trim(coalesce(review_note, '')), ''), review_spend::smallint)
  returning id into new_id;

  insert into public.review_photos (review_id, user_id, negocio_id, sort_order, url, platillo, hash)
  select new_id, auth.uid(), target_negocio_id, (item.ord - 1)::smallint,
    item.value ->> 'url',
    nullif(left(trim(coalesce(item.value ->> 'dish', '')), 120), ''),
    nullif(item.value ->> 'hash', '')
  from jsonb_array_elements(coalesce(review_photos, '[]'::jsonb)) with ordinality as item(value, ord);

  return new_id;
end;
$$;

revoke all on function public.publish_review(uuid, integer, text[], text, jsonb, integer) from public, anon;
grant execute on function public.publish_review(uuid, integer, text[], text, jsonb, integer) to authenticated;

-- Cuántas reseñas dijeron cada rango, por lugar. Cuenta lo mismo que el resumen de
-- reseñas (publicadas, de personas con nombre público o las tuyas) y solo entrega lugares
-- con 5 reportes o más: con menos no se dice nada.
create or replace function public.place_spend(target_negocios uuid[])
returns table (negocio_id uuid, reports bigint, spend1 bigint, spend2 bigint, spend3 bigint, spend4 bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select
    r.negocio_id,
    count(*),
    count(*) filter (where r.gasto_por_persona = 1),
    count(*) filter (where r.gasto_por_persona = 2),
    count(*) filter (where r.gasto_por_persona = 3),
    count(*) filter (where r.gasto_por_persona = 4)
  from public.reviews r
  where r.negocio_id = any(target_negocios)
    and r.gasto_por_persona is not null
    and r.status = 'published'
    and (
      r.user_id = auth.uid()
      or exists (
        select 1 from public.user_profiles p
        where p.user_id = r.user_id and btrim(coalesce(p.display_name, '')) <> ''
      )
    )
  group by r.negocio_id
  having count(*) >= 5;
$$;

revoke all on function public.place_spend(uuid[]) from public;
grant execute on function public.place_spend(uuid[]) to anon, authenticated;
