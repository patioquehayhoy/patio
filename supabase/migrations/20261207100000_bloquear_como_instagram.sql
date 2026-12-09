-- Bloquear como Instagram, también del otro lado (Parco, 7 dic 2026: «quedó chingón»).
-- Hasta hoy solo quien bloquea dejaba de ver a la otra persona. Ahora quien fue bloqueado
-- tampoco ve a quien lo bloqueó: el contenido de su perfil, sus reseñas (con sus fotos), sus
-- listas (con sus lugares) y sus comentarios. No se le avisa. Su nombre y su foto se siguen
-- encontrando, como en Instagram, pero sin nada adentro. Seguirla ya no se podía (1 nov) y los
-- dos seguimientos se quitan al bloquear (20261206120000).
-- Excepción: el negocio siempre ve las reseñas de su negocio y los comentarios en ellas y en sus
-- avisos, aunque quien los escribió lo haya bloqueado: tiene que poder responder o reportar.

create or replace function public.can_view_profile_content(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
      target = auth.uid()
      or exists (select 1 from public.user_profiles p where p.user_id = target and p.visibility = 'public')
      or exists (
        select 1 from public.profile_follows f
        where f.follower_id = auth.uid() and f.followed_id = target and f.status = 'accepted'
      )
    )
    and not (auth.uid() is not null and target <> auth.uid() and public.is_blocked_by(target, auth.uid()));
$$;
grant execute on function public.can_view_profile_content(uuid) to anon, authenticated;

-- Sus reseñas (y, porque las fotos siguen a su reseña, sus fotos).
drop policy if exists "reviews of who blocked you hidden" on public.reviews;
create policy "reviews of who blocked you hidden" on public.reviews as restrictive for select to authenticated
using (not public.is_blocked_by(user_id, auth.uid()) or negocio_id in (select public.mis_negocios()));

-- Sus listas, públicas o con enlace (y, con ellas, sus lugares).
drop policy if exists "lists of who blocked you hidden" on public.collections;
create policy "lists of who blocked you hidden" on public.collections as restrictive for select to authenticated
using (not public.is_blocked_by(owner_id, auth.uid()));

-- Sus comentarios en reseñas y en avisos.
drop policy if exists "comments of who blocked you hidden" on public.review_comments;
create policy "comments of who blocked you hidden" on public.review_comments as restrictive for select to authenticated
using (
  not public.is_blocked_by(user_id, auth.uid())
  or exists (select 1 from public.reviews r where r.id = review_id and r.negocio_id in (select public.mis_negocios()))
);

drop policy if exists "notice comments of who blocked you hidden" on public.notice_comments;
create policy "notice comments of who blocked you hidden" on public.notice_comments as restrictive for select to authenticated
using (
  not public.is_blocked_by(user_id, auth.uid())
  or exists (select 1 from public.special_notices s where s.id = notice_id and s.negocio_id in (select public.mis_negocios()))
);
