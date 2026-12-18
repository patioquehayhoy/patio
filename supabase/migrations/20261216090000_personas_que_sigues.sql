-- «Personas que sigues» (Parco, 16 dic 2026): tocar las caras de un lugar o de una lista abre
-- quiénes son. La fila sigue enseñando tres; el panel necesita a todos (hasta 50 por lugar).
-- Mismas reglas que el 13 dic: solicitud aceptada, sin bloqueos y con respeto a la privacidad.
create or replace function public.friends_by_place()
returns table (negocio_id uuid, user_id uuid, display_name text, avatar_url text)
language sql stable security definer set search_path = public
as $$
  with people as (
    select f.followed_id as id, btrim(up.display_name) as name, btrim(up.avatar_url) as photo,
      exists (
        select 1 from public.profile_follows back
        where back.follower_id = f.followed_id and back.followed_id = auth.uid() and back.status = 'accepted'
      ) as mutual
    from public.profile_follows f
    join public.user_profiles up on up.user_id = f.followed_id
    where f.follower_id = auth.uid() and f.status = 'accepted'
      and coalesce(btrim(up.display_name), '') <> ''
      and coalesce(btrim(up.avatar_url), '') <> ''
      and public.can_view_profile_content(f.followed_id)
      and not exists (
        select 1 from public.blocked_users b
        where (b.blocker_id = auth.uid() and b.blocked_user_id = f.followed_id)
           or (b.blocker_id = f.followed_id and b.blocked_user_id = auth.uid())
      )
  ), ranked as (
    select sp.negocio_id, p.id, p.name, p.photo,
      row_number() over (partition by sp.negocio_id order by p.mutual desc, sp.created_at desc, p.id) as place_rank,
      max(sp.created_at) over (partition by sp.negocio_id) as latest
    from people p
    join public.saved_patios sp on sp.user_id = p.id
  )
  select r.negocio_id, r.id, r.name, r.photo
  from ranked r
  where r.place_rank <= 50
  order by r.latest desc, r.negocio_id, r.place_rank
  limit 5000;
$$;
revoke all on function public.friends_by_place() from public, anon;
grant execute on function public.friends_by_place() to authenticated;
