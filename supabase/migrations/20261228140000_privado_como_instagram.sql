-- Perfil privado como Instagram, cumplido en el servidor (Parco, 28 dic 2026; auditoría de
-- seguridad del mismo día, A2 y A3). Hasta hoy «privado» solo escondía las listas y a quién
-- sigues: las reseñas, sus fotos, los lugares que sigues y tus «me gusta» se podían leer sin
-- cuenta. Desde aquí, lo de un perfil privado solo lo ven él mismo y quien tiene su solicitud
-- aceptada. Excepciones, las de Instagram y las de Patio:
--   * el negocio siempre ve las reseñas de su negocio (para responder o reportar),
--   * quien recibe un «me gusta» ve quién se lo dio,
--   * la calificación, el total, las barras y los números cuentan a todos, sin decir quiénes.
-- Los bloqueos (políticas restrictivas de antes) no cambian.

-- ── Una sola regla para lo que alguien hizo en un lugar ─────────────────────
-- puede() no la puede llamar quien no tiene sesión; por eso va dentro de una función
-- security definer, que así sirve en políticas para anon y authenticated.
create or replace function public.can_view_in_place(author uuid, place uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.can_view_profile_content(author)
    or (auth.uid() is not null and public.puede(place, 'operar'));
$$;
grant execute on function public.can_view_in_place(uuid, uuid) to anon, authenticated;

-- ── Reseñas (sus fotos y sus comentarios las siguen por sus políticas) ──────
drop policy if exists "private authors reviews hidden" on public.reviews;
create policy "private authors reviews hidden" on public.reviews as restrictive for select to anon, authenticated
using (public.can_view_in_place(user_id, negocio_id));

-- ── Calificación de la ficha: cuenta todas, también las privadas ────────────
-- Eran security invoker: con la política de arriba el promedio habría cambiado según quién
-- mira. Ahora son definer y repiten a mano los filtros que antes ponía RLS (bloqueos de los
-- dos lados, con la excepción del negocio), así que el número es el mismo de antes.
create or replace function public.review_summary(target_negocio uuid)
returns table (total bigint, average numeric, stars5 bigint, stars4 bigint, stars3 bigint, stars2 bigint, stars1 bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(*),
    coalesce(round(avg(r.stars)::numeric, 2), 0),
    count(*) filter (where r.stars = 5),
    count(*) filter (where r.stars = 4),
    count(*) filter (where r.stars = 3),
    count(*) filter (where r.stars = 2),
    count(*) filter (where r.stars = 1)
  from public.reviews r
  where r.negocio_id = target_negocio
    and r.status = 'published'
    and not exists (select 1 from public.blocked_users b where b.blocker_id = auth.uid() and b.blocked_user_id = r.user_id)
    and (auth.uid() is null or not public.is_blocked_by(r.user_id, auth.uid())
      or r.negocio_id in (select public.mis_negocios()))
    and (
      r.user_id = auth.uid()
      or exists (
        select 1 from public.user_profiles p
        where p.user_id = r.user_id and btrim(coalesce(p.display_name, '')) <> ''
      )
    );
$$;
grant execute on function public.review_summary(uuid) to anon, authenticated;

-- «Cuánto se gasta», igual: solo cubetas y a partir de 5 respuestas.
create or replace function public.place_spend(target_negocios uuid[])
returns table (negocio_id uuid, reports bigint, spend1 bigint, spend2 bigint, spend3 bigint, spend4 bigint)
language sql
stable
security definer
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
    and not exists (select 1 from public.blocked_users b where b.blocker_id = auth.uid() and b.blocked_user_id = r.user_id)
    and (auth.uid() is null or not public.is_blocked_by(r.user_id, auth.uid())
      or r.negocio_id in (select public.mis_negocios()))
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
grant execute on function public.place_spend(uuid[]) to anon, authenticated;

-- La búsqueda en reseñas devuelve pedazos del texto y es definer (se salta RLS): solo busca
-- en lo que quien pregunta puede leer.
create or replace function public.search_reviews(p_terms text[], p_limit integer default 40)
returns table (negocio_id uuid, matches integer, stars numeric, snippet text)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  wanted tsquery;
  part tsquery;
  term text;
begin
  foreach term in array coalesce(p_terms[1:8], '{}'::text[]) loop
    term := btrim(coalesce(term, ''));
    continue when term = '' or char_length(term) > 60;
    part := plainto_tsquery('spanish', translate(lower(term), 'áéíóúüàèìòù', 'aeiouuaeiou'));
    continue when numnode(part) = 0;
    wanted := case when wanted is null then part else wanted || part end;
  end loop;
  if wanted is null then return; end if;
  return query
    with hits as (
      select r.negocio_id as place, r.stars as given, r.note as body,
        ts_rank(to_tsvector('spanish', public.review_search_text(r.note, r.reasons)), wanted) as rank
      from public.reviews r
      where r.status = 'published'
        and to_tsvector('spanish', public.review_search_text(r.note, r.reasons)) @@ wanted
        and public.can_view_in_place(r.user_id, r.negocio_id)
        and (auth.uid() is null or not exists (
          select 1 from public.blocked_users b
          where (b.blocker_id = auth.uid() and b.blocked_user_id = r.user_id)
             or (b.blocker_id = r.user_id and b.blocked_user_id = auth.uid())))
    )
    select h.place, count(*)::integer, round(avg(h.given)::numeric, 1),
      (array_agg(left(btrim(h.body), 140) order by h.rank desc) filter (where coalesce(btrim(h.body), '') <> ''))[1]
    from hits h
    group by h.place
    order by count(*) desc, avg(h.given) desc
    limit least(greatest(coalesce(p_limit, 40), 1), 100);
end $$;

-- ── A quién sigue: personas ─────────────────────────────────────────────────
-- Faltaba mirar a quien sigue: la fila «privado sigue a público» la leía cualquiera. Cada quien
-- sigue viendo todas las suyas (sus seguidores y sus seguidos).
drop policy if exists "follows visible to their audience" on public.profile_follows;
create policy "follows visible to their audience" on public.profile_follows for select
using (
  auth.uid() = follower_id or auth.uid() = followed_id
  or (status = 'accepted' and public.can_view_profile_content(followed_id) and public.can_view_profile_content(follower_id))
);

-- ── A quién sigue: lugares ──────────────────────────────────────────────────
-- En la lista de quién sigue un lugar salen todos, también los privados, como en Instagram:
-- se ve su nombre, no lo que publican.
create or replace function public.patio_followers(target uuid)
returns table (user_id uuid, display_name text, handle text, avatar_url text)
language sql stable security definer set search_path = public
as $$
  select sp.user_id, btrim(up.display_name), up.handle, up.avatar_url
  from public.saved_patios sp
  join public.user_profiles up on up.user_id = sp.user_id
  where sp.negocio_id = target
    and coalesce(btrim(up.display_name), '') <> ''
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = auth.uid() and b.blocked_user_id = sp.user_id)
         or (b.blocker_id = sp.user_id and b.blocked_user_id = auth.uid())
    )
  order by sp.created_at desc
  limit 500;
$$;
grant execute on function public.patio_followers(uuid) to anon, authenticated;

-- ── «Me gusta» ──────────────────────────────────────────────────────────────
-- Las filas dicen quién: se ven las propias, las de perfiles que puedes ver y las que te
-- dieron a ti (o a tu negocio). Los números salen de las funciones de abajo y de las de antes.
drop policy if exists "dish likes readable" on public.dish_likes;
create policy "dish likes readable" on public.dish_likes for select
using (auth.uid() = user_id or public.can_view_in_place(user_id, negocio_id));

drop policy if exists "review likes readable" on public.review_likes;
create policy "review likes readable" on public.review_likes for select
using (
  auth.uid() = user_id
  or exists (
    select 1 from public.reviews r
    where r.id = review_likes.review_id
      and (r.user_id = auth.uid() or public.can_view_profile_content(review_likes.user_id))
  )
);

drop policy if exists "comment likes readable" on public.review_comment_likes;
create policy "comment likes readable" on public.review_comment_likes for select
using (
  exists (
    select 1 from public.review_comments c
    where c.id = review_comment_likes.comment_id
      and (review_comment_likes.user_id = auth.uid() or c.user_id = auth.uid()
        or public.can_view_profile_content(review_comment_likes.user_id))
  )
);

drop policy if exists "notice comment likes readable" on public.notice_comment_likes;
create policy "notice comment likes readable" on public.notice_comment_likes for select
using (
  exists (
    select 1 from public.notice_comments c
    where c.id = notice_comment_likes.comment_id
      and (notice_comment_likes.user_id = auth.uid() or c.user_id = auth.uid()
        or public.can_view_profile_content(notice_comment_likes.user_id))
  )
);

-- El número de «me gusta» de cada reseña y comentario que puedes ver: cuenta a todos.
create or replace function public.review_like_counts(p_ids uuid[])
returns table (id uuid, likes bigint)
language sql stable security definer set search_path = public
as $$
  select l.review_id, count(*)
  from public.review_likes l
  join public.reviews r on r.id = l.review_id
  where l.review_id = any(p_ids[1:1000])
    and r.status = 'published'
    and public.can_view_in_place(r.user_id, r.negocio_id)
  group by l.review_id;
$$;
grant execute on function public.review_like_counts(uuid[]) to anon, authenticated;

create or replace function public.review_comment_like_counts(p_ids uuid[])
returns table (id uuid, likes bigint)
language sql stable security definer set search_path = public
as $$
  select l.comment_id, count(*)
  from public.review_comment_likes l
  join public.review_comments c on c.id = l.comment_id
  join public.reviews r on r.id = c.review_id
  where l.comment_id = any(p_ids[1:1000])
    and c.status = 'published'
    and public.can_view_in_place(r.user_id, r.negocio_id)
  group by l.comment_id;
$$;
grant execute on function public.review_comment_like_counts(uuid[]) to anon, authenticated;

create or replace function public.notice_comment_like_counts(p_ids uuid[])
returns table (id uuid, likes bigint)
language sql stable security definer set search_path = public
as $$
  select l.comment_id, count(*)
  from public.notice_comment_likes l
  join public.notice_comments c on c.id = l.comment_id
  where l.comment_id = any(p_ids[1:1000]) and c.status = 'published'
  group by l.comment_id;
$$;
grant execute on function public.notice_comment_like_counts(uuid[]) to anon, authenticated;

-- ── Listas ──────────────────────────────────────────────────────────────────
-- Privada: solo su dueño. Con enlace: solo con su código. En el perfil: quien puede ver el
-- perfil; si es privado, el código tampoco abre a quien no lo sigue.
create or replace function public.resolve_list(p_ref text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
  list public.collections%rowtype;
begin
  if p_ref ~ '^[0-9A-Za-z]{10}$' then
    select c.* into list from public.collection_links l join public.collections c on c.id = l.collection_id
    where l.code = p_ref and c.visibility <> 'private'
      and (c.visibility <> 'public' or public.can_view_profile_content(c.owner_id));
  elsif p_ref ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select c.* into list from public.collections c
    where c.id = p_ref::uuid
      and (c.owner_id = viewer or (c.visibility = 'public' and public.can_view_profile_content(c.owner_id)));
  end if;
  if list.id is null then return null; end if;
  if viewer is not null and viewer <> list.owner_id and exists (
    select 1 from public.blocked_users b
    where (b.blocker_id = viewer and b.blocked_user_id = list.owner_id)
       or (b.blocker_id = list.owner_id and b.blocked_user_id = viewer)
  ) then return null; end if;
  return list.id;
end;
$$;

-- «Guardadas» sigue la misma regla: una lista del perfil de alguien que se volvió privado y no
-- sigues deja de salir (vuelve si te acepta).
create or replace function public.saved_lists()
returns table (id uuid, code text, title text, owner_id uuid, owner_name text, places integer, saved_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, l.code, c.title, c.owner_id, nullif(btrim(p.display_name), ''),
    (select count(*)::integer from public.collection_places cp join public.negocios n on n.id = cp.negocio_id
      where cp.collection_id = c.id and n.owner_id is not null and length(trim(n.nombre)) > 0 and n.nombre <> 'Mi Fondita'),
    s.created_at
  from public.saved_collections s
  join public.collections c on c.id = s.collection_id
  join public.collection_links l on l.collection_id = c.id and l.code is not null
  left join public.user_profiles p on p.user_id = c.owner_id
  where s.user_id = auth.uid() and c.visibility <> 'private'
    and (c.visibility <> 'public' or public.can_view_profile_content(c.owner_id))
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = s.user_id and b.blocked_user_id = c.owner_id)
         or (b.blocker_id = c.owner_id and b.blocked_user_id = s.user_id)
    )
  order by s.created_at desc;
$$;
