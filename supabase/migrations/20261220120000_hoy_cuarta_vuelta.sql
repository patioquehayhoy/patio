-- Hoy del negocio, cuarta vuelta (Parco, 20 dic 2026; docs/HOY_NEGOCIO_2026-12-20.md):
-- - personas con su usuario (handle) y, si no tiene, su nombre público;
-- - a qué hora te abren hoy (views_hours, 24 horas de la Ciudad de México) y en un día igual
--   (views_hours_usual: promedio por hora del mismo día en las últimas cuatro semanas con datos);
-- - cuándo hay más interés, gratis en el arranque (Jev: 56 % publicaría más): el día y la hora
--   con más vistas en 90 días (peak), solo con 20 vistas o más;
-- - reseñas por contestar (sin respuesta del negocio, 30 días) y la más reciente, para «Para hoy».
-- Los campos de antes no cambian de significado, salvo el nombre: ahora es el usuario.

drop function if exists public.business_today(uuid);

create function public.business_today(target uuid)
returns table (
  views_today integer, views_usual numeric, views_week jsonb,
  followers_today integer, dish_likes_today integer, reviews_today integer, top_dishes jsonb,
  followers_total integer, new_followers jsonb, liked_dishes jsonb, liked_dish_count integer, latest_review jsonb,
  views_hours jsonb, views_hours_usual jsonb, peak jsonb, unanswered_reviews integer, latest_unanswered jsonb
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
         select s.user_id, coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)) as name, up.avatar_url, s.created_at
         from public.saved_patios s
         join public.user_profiles up on up.user_id = s.user_id
         where s.negocio_id = target and s.created_at >= day_start
           and coalesce(coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)), '') <> ''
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
         'id', r.id, 'author_id', r.user_id, 'name', coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)), 'avatar', up.avatar_url,
         'stars', r.stars, 'text', nullif(btrim(r.note), ''))
       from public.reviews r
       join public.user_profiles up on up.user_id = r.user_id
       where r.negocio_id = target and r.created_at >= day_start and r.status = 'published'
         and coalesce(coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)), '') <> ''
         and not exists (select 1 from public.blocked_users b where b.blocker_id = viewer and b.blocked_user_id = r.user_id)
       order by r.created_at desc
       limit 1),
    -- Vistas de hoy por hora (0 a 23).
    (select jsonb_agg(coalesce(h.views, 0) order by g)
       from generate_series(0, 23) as g
       left join (
         select extract(hour from v.created_at at time zone 'America/Mexico_City')::integer as hour, count(*)::integer as views
         from public.patio_views v where v.negocio_id = target and v.day = today group by 1
       ) h on h.hour = g),
    -- Un día igual, hora por hora: el promedio de las semanas con datos (las mismas que views_usual).
    (select case when wk.n = 0 then null else (
       select jsonb_agg(round(coalesce(x.total, 0)::numeric / wk.n, 1) order by g)
       from generate_series(0, 23) as g
       left join (
         select extract(hour from v.created_at at time zone 'America/Mexico_City')::integer as hour, count(*) as total
         from public.patio_views v
         where v.negocio_id = target
           and v.day in (select today - 7 * w from generate_series(1, 4) as w where first_day is not null and today - 7 * w >= first_day)
         group by 1
       ) x on x.hour = g) end
       from (select count(*) as n from generate_series(1, 4) as w where first_day is not null and today - 7 * w >= first_day) wk),
    -- Cuándo hay más interés: el día y la hora con más vistas en 90 días.
    (select jsonb_build_object('weekday', p.dow, 'hour', p.hour)
       from (
         select extract(dow from v.created_at at time zone 'America/Mexico_City')::integer as dow,
                extract(hour from v.created_at at time zone 'America/Mexico_City')::integer as hour,
                count(*) as views
         from public.patio_views v where v.negocio_id = target and v.day > today - 90
         group by 1, 2
       ) p
       where (select count(*) from public.patio_views v where v.negocio_id = target and v.day > today - 90) >= 20
       order by p.views desc, p.hour
       limit 1),
    -- Reseñas sin respuesta del negocio en 30 días y la más reciente.
    (select count(*)::integer from public.reviews r
       where r.negocio_id = target and r.status = 'published' and r.business_reply is null
         and r.created_at > now() - interval '30 days'),
    (select jsonb_build_object(
         'id', r.id, 'author_id', r.user_id, 'name', coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)), 'avatar', up.avatar_url,
         'stars', r.stars, 'text', nullif(btrim(r.note), ''))
       from public.reviews r
       join public.user_profiles up on up.user_id = r.user_id
       where r.negocio_id = target and r.status = 'published' and r.business_reply is null
         and r.created_at > now() - interval '30 days'
         and coalesce(coalesce(nullif(btrim(up.handle), ''), btrim(up.display_name)), '') <> ''
         and not exists (select 1 from public.blocked_users b where b.blocker_id = viewer and b.blocked_user_id = r.user_id)
       order by r.created_at desc
       limit 1);
end;
$$;
revoke all on function public.business_today(uuid) from public, anon;
grant execute on function public.business_today(uuid) to authenticated;
