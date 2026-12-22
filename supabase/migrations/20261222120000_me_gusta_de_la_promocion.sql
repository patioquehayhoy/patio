-- Quién le dio «me gusta» a tu promoción, en Actividad (Parco, 22 dic 2026; still
-- docs/design/actividad-promocion-sintetizado-2026-12-22.png). Cambia lo del 3 dic
-- (20261203120000: «el negocio ve cuántos, nunca quiénes»): como en Instagram, quien publica ve
-- quién le dio «me gusta», con su nombre público. Los «me gusta» sin cuenta siguen en el teléfono
-- de quien los dio. La tabla sigue cerrada (cada quien lee solo los suyos): el negocio lee por
-- aquí, y solo los de sus promociones.
--
-- Una fila por «me gusta» de los últimos 90 días, el más reciente primero. `total` es cuántos lleva
-- la promoción y `on_ficha`, si es la que hoy se ve en la ficha: la regla de patio_highlights
-- (20261208090000), la promoción dura 24 horas y un aviso más nuevo la tapa.

create or replace function public.notice_like_events(target uuid, max_rows integer default 500, only_notice uuid default null)
returns table (
  notice_id uuid, notice_body text, notice_image text, notice_at timestamptz, on_ficha boolean, total integer,
  liked_at timestamptz, user_id uuid, display_name text, avatar_url text
)
language plpgsql stable security definer set search_path = public
as $$
#variable_conflict use_column
declare
  shown uuid;
begin
  if not public.puede(target, 'operar') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select s.id into shown from public.special_notices s
  where s.negocio_id = target
    and ((s.kind = 'promo' and s.created_at > now() - interval '24 hours')
      or (s.kind = 'operation'
        and (s.created_at at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date)
      or (s.kind = 'fresh' and s.created_at > now() - interval '3 hours'))
  order by s.created_at desc limit 1;
  return query
  select p.id, p.body, p.image_path, p.created_at, coalesce(p.id = shown, false),
    (select count(*)::integer from public.notice_likes c where c.notice_id = p.id),
    l.created_at, l.user_id, u.display_name, u.avatar_url
  from public.special_notices p
  join public.notice_likes l on l.notice_id = p.id
  left join public.user_profiles u on u.user_id = l.user_id
  where p.negocio_id = target and p.kind = 'promo'
    and p.created_at > now() - interval '90 days'
    and (only_notice is null or p.id = only_notice)
  order by l.created_at desc
  limit greatest(1, least(coalesce(max_rows, 500), 1000));
end;
$$;
revoke all on function public.notice_like_events(uuid, integer, uuid) from public, anon;
grant execute on function public.notice_like_events(uuid, integer, uuid) to authenticated;
