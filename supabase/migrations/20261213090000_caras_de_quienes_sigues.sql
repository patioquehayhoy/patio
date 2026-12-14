-- Las caras junto a las estrellas (Parco, 13 dic 2026): de cada lugar, hasta tres personas
-- que sigues y que también lo siguen. Mismas reglas que following_activity(): solicitud
-- aceptada, sin bloqueos en ningún sentido y con respeto a la privacidad de cada perfil.
-- Solo quien tiene foto (a 16 puntos una inicial no se lee). Primero con quien te sigues de
-- los dos lados; luego, quien siguió el lugar más recientemente.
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
  where r.place_rank <= 3
  order by r.latest desc, r.negocio_id, r.place_rank
  limit 900;
$$;
revoke all on function public.friends_by_place() from public, anon;
grant execute on function public.friends_by_place() to authenticated;
