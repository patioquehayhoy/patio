-- Hoy del negocio como tablero (Parco, 27 dic 2026; docs/design/hoy-tablero-2-2026-12-27.png):
-- las últimas 20 semanas día por día, para «Semana» (esta y la pasada) y «Tu constancia».
-- Cada día: cuántas personas abrieron tu ficha y si ese día hubo menú publicado.
-- Y cuántos menús llevas publicados en total.

create or replace function public.business_days(target uuid)
returns table (days jsonb, menus_total integer)
language plpgsql stable security definer set search_path = public
as $$
declare
  today date := (now() at time zone 'America/Mexico_City')::date;
begin
  if not public.puede(target, 'operar') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  return query
  with span as (
    select (today - g)::date as day from generate_series(0, 139) as g
  ), views as (
    select v.day, count(*)::integer as n from public.patio_views v
    where v.negocio_id = target and v.day > today - 140
    group by v.day
  ), published as (
    select distinct m.fecha as day from public.menus m
    where m.negocio_id = target and m.fecha > today - 140 and m.fecha <= today
      and (m.publish_at is null or m.publish_at <= now())
  )
  select
    (select jsonb_agg(jsonb_build_object('day', s.day, 'views', coalesce(v.n, 0), 'published', p.day is not null) order by s.day)
       from span s left join views v on v.day = s.day left join published p on p.day = s.day),
    (select count(*)::integer from public.menus m
       where m.negocio_id = target and m.fecha <= today and (m.publish_at is null or m.publish_at <= now()));
end;
$$;

revoke all on function public.business_days(uuid) from public, anon;
grant execute on function public.business_days(uuid) to authenticated;
