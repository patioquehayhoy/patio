-- La promoción en dos partes (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md). «Tu aviso»,
-- un renglón de hasta 40 letras, sigue en `body` y es lo único que va en la notificación y en el
-- resumen (follower_digest_candidates lee solo `body`). Los detalles, opcionales y de hasta 140,
-- se ven con la imagen en la ficha durante las 24 horas de la promoción. Los 40 los revisan
-- send-special-notice y send-operation-notice, que rechazan lo que pasa (422) y nunca recortan;
-- la base deja los avisos de antes como están. Sin detalles (null), todo se ve como siempre.

alter table public.special_notices add column if not exists details text;
alter table public.special_notices drop constraint if exists special_notices_details_check;
alter table public.special_notices add constraint special_notices_details_check
  check (details is null or (kind = 'promo' and char_length(btrim(details)) between 1 and 140));

-- La misma revisión de lenguaje que el aviso: los detalles tampoco publican insultos.
create or replace function public.special_notices_moderation()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  perform public.moderation_assert(new.body, new.details);
  return new;
end;
$$;

-- La ficha recibe también los detalles (lo demás, igual que en 20261203130000).
drop function if exists public.patio_highlights(uuid);
create function public.patio_highlights(target uuid)
returns table (
  featured_dish text, notice_body text, notice_at timestamptz, notice_kind text, notice_image text,
  notice_id uuid, notice_likes integer, notice_liked boolean, notice_comments integer, notice_details text
)
language sql stable security definer set search_path = public
as $$
  select
    (select n.featured_dish from public.negocios n where n.id = target and public.has_pro(n.owner_id)),
    s.body, s.created_at, s.kind, s.image_path,
    s.id,
    (select count(*)::integer from public.notice_likes l where l.notice_id = s.id),
    exists (select 1 from public.notice_likes l where l.notice_id = s.id and l.user_id = auth.uid()),
    (select count(*)::integer from public.notice_comments c
      where c.notice_id = s.id and c.status = 'published'
        and (auth.uid() is null or not public.is_blocked_by(auth.uid(), c.user_id))),
    s.details
  from (select 1) as one
  left join lateral (
    select id, body, created_at, kind, image_path, details from public.special_notices
    where negocio_id = target
      and ((kind = 'promo' and created_at > now() - interval '24 hours')
        or (kind = 'operation'
          and (created_at at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date)
        or (kind = 'fresh' and created_at > now() - interval '3 hours'))
    order by created_at desc limit 1
  ) s on true;
$$;
grant execute on function public.patio_highlights(uuid) to anon, authenticated;
