-- «Lo de hoy» contado como la Actividad de Instagram (Parco, 8 dic 2026, opción C): además de
-- los números del día, quién te empezó a seguir (los dos más recientes, con su cara), qué
-- platillos gustaron (solo sus nombres: quién da «me gusta» es privado, solo totales) y la
-- última reseña de hoy (quién, sus estrellas y lo que escribió).
--
-- Con las mismas reglas de lo que abre cada renglón:
-- - quien te sigue, como patio_followers: con nombre y sin bloqueos en ningún sentido;
-- - la reseña, como Actividad: publicada y sin las de quien bloqueaste; la de quien bloqueó al
--   negocio sí se ve (20261207100000: el negocio siempre ve las reseñas de su negocio).
-- Solo el equipo del negocio la lee (puede … 'operar') y el día es el de la Ciudad de México,
-- como antes. Los campos de antes no cambian. Como cambia lo que devuelve, se quita y se
-- vuelve a crear con los mismos permisos (create or replace no puede cambiar sus columnas).

drop function if exists public.business_today(uuid);

create function public.business_today(target uuid)
returns table (
  views_today integer, views_usual numeric, views_week jsonb,
  followers_today integer, dish_likes_today integer, reviews_today integer, top_dishes jsonb,
  followers_total integer, new_followers jsonb, liked_dishes jsonb, liked_dish_count integer, latest_review jsonb
)
language plpgsql stable security definer set search_path = public
as $$
declare
  today date := (now() at time zone 'America/Mexico_City')::date;
  day_start timestamptz := today::timestamp at time zone 'America/Mexico_City';
  first_day date;
  viewer uuid := auth.uid();
begin
  if not public.puede(target, 'operar') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select min(v.day) into first_day from public.patio_views v where v.negocio_id = target;
  return query
  with days as (
    select (today - g)::date as day from generate_series(0, 6) as g
  ), counts as (
    select d.day, (select count(*)::integer from public.patio_views v where v.negocio_id = target and v.day = d.day) as views
    from days d
  ), usual as (
    select avg((select count(*) from public.patio_views v where v.negocio_id = target and v.day = today - 7 * w))::numeric as value
    from generate_series(1, 4) as w
    where first_day is not null and today - 7 * w >= first_day
  ), liked as (
    -- Los platillos con «me gusta» de hoy: su nombre y cuántos, nunca de quién.
    select max(d.dish_name_display) as display_name, count(*)::integer as likes
    from public.dish_likes d where d.negocio_id = target and d.created_at >= day_start
    group by d.dish_name
  )
  select
    (select c.views from counts c where c.day = today),
    (select round(u.value, 1) from usual u),
    (select jsonb_agg(jsonb_build_object('day', c.day, 'views', c.views) order by c.day) from counts c),
    (select count(*)::integer from public.saved_patios s where s.negocio_id = target and s.created_at >= day_start),
    (select count(*)::integer from public.dish_likes d where d.negocio_id = target and d.created_at >= day_start),
    (select count(*)::integer from public.reviews r where r.negocio_id = target and r.created_at >= day_start and r.status = 'published'),
    (select coalesce(jsonb_agg(jsonb_build_object('name', t.display_name, 'likes', t.likes) order by t.likes desc, t.display_name), '[]'::jsonb)
       from (select l.display_name, l.likes from liked l order by l.likes desc, l.display_name limit 5) t),
    -- «312 seguidores»: los mismos que cuenta business_stats.
    (select count(*)::integer from public.saved_patios s where s.negocio_id = target),
    -- Los dos más recientes de hoy, como encabezan la lista de seguidores que abre el renglón.
    (select coalesce(jsonb_agg(jsonb_build_object('id', f.user_id, 'name', f.name, 'avatar', f.avatar_url) order by f.created_at desc), '[]'::jsonb)
       from (
         select s.user_id, btrim(up.display_name) as name, up.avatar_url, s.created_at
         from public.saved_patios s
         join public.user_profiles up on up.user_id = s.user_id
         where s.negocio_id = target and s.created_at >= day_start
           and coalesce(btrim(up.display_name), '') <> ''
           and not exists (
             select 1 from public.blocked_users b
             where (b.blocker_id = viewer and b.blocked_user_id = s.user_id)
                or (b.blocker_id = s.user_id and b.blocked_user_id = viewer)
           )
         order by s.created_at desc
         limit 2
       ) f),
    -- Hasta tres nombres, del que más gustó al que menos, y cuántos platillos fueron.
    (select coalesce(jsonb_agg(t.display_name order by t.likes desc, t.display_name), '[]'::jsonb)
       from (select l.display_name, l.likes from liked l order by l.likes desc, l.display_name limit 3) t),
    (select count(*)::integer from liked),
    -- La última reseña de hoy; cuántas fueron lo dice reviews_today.
    (select jsonb_build_object(
         'id', r.id, 'author_id', r.user_id, 'name', btrim(up.display_name), 'avatar', up.avatar_url,
         'stars', r.stars, 'text', nullif(btrim(r.note), ''))
       from public.reviews r
       join public.user_profiles up on up.user_id = r.user_id
       where r.negocio_id = target and r.created_at >= day_start and r.status = 'published'
         and coalesce(btrim(up.display_name), '') <> ''
         and not exists (select 1 from public.blocked_users b where b.blocker_id = viewer and b.blocked_user_id = r.user_id)
       order by r.created_at desc
       limit 1);
end;
$$;
revoke all on function public.business_today(uuid) from public, anon;
grant execute on function public.business_today(uuid) to authenticated;
