-- Reseñas y respuestas sin repetir (auditoría sin red, 28 dic 2026: A17, M11 y B8). El teléfono
-- manda el id de la reseña: reintentar tras perder la respuesta regresa la que ya quedó, y otra
-- distinta el mismo día sigue chocando con `reviews_one_per_visit_day_idx` (23505).
drop function if exists public.publish_review(uuid, integer, text[], text, jsonb, integer);

create or replace function public.publish_review(
  target_negocio_id uuid,
  review_stars integer,
  review_reasons text[],
  review_note text,
  review_photos jsonb default '[]'::jsonb,
  review_spend integer default null,
  attempt_id uuid default null
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_id uuid;
begin
  -- El mismo intento otra vez (se perdió la respuesta): ya está publicada.
  if attempt_id is not null then
    select r.id into new_id from public.reviews r where r.id = attempt_id and r.user_id = auth.uid();
    if found then return new_id; end if;
  end if;

  if jsonb_typeof(coalesce(review_photos, '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(review_photos, '[]'::jsonb)) > 5 then
    raise exception 'too many photos';
  end if;
  if review_spend is not null and (review_spend < 1 or review_spend > 4) then
    raise exception 'invalid spend';
  end if;

  insert into public.reviews (id, user_id, negocio_id, stars, reasons, note, gasto_por_persona)
  values (coalesce(attempt_id, gen_random_uuid()), auth.uid(), target_negocio_id, review_stars::smallint, coalesce(review_reasons, '{}'), nullif(trim(coalesce(review_note, '')), ''), review_spend::smallint)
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

revoke all on function public.publish_review(uuid, integer, text[], text, jsonb, integer, uuid) from public, anon;
grant execute on function public.publish_review(uuid, integer, text[], text, jsonb, integer, uuid) to authenticated;

create or replace function public.reply_to_review(target_review_id uuid, reply_text text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.reviews r
    where r.id = target_review_id and public.puede(r.negocio_id, 'operar')
  ) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if reply_text is null or char_length(trim(reply_text)) not between 1 and 600 then
    raise exception 'invalid reply' using errcode = '22023';
  end if;
  update public.reviews set business_reply = trim(reply_text), business_replied_at = now()
  where id = target_review_id and status = 'published'
    -- Mandar la misma respuesta otra vez no cambia nada, ni su fecha.
    and business_reply is distinct from trim(reply_text);
end;
$$;

