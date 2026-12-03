-- Comentar el aviso especial, como un post (Parco, 3 dic 2026: «ahí mismo debería estar
-- el de comentar»). Lo mismo que los comentarios de las reseñas (20261101131000): respuestas
-- de un solo nivel, «me gusta» por comentario, filtro de contenido, bloqueos y reportes. El
-- negocio (dueño o equipo) comenta con su nombre y puede quitar comentarios de su aviso.
-- Solo avisos especiales (promo). Se borran con su aviso.

create table if not exists public.notice_comments (
  id uuid primary key default gen_random_uuid(),
  notice_id uuid not null references public.special_notices(id) on delete cascade,
  parent_id uuid references public.notice_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 280),
  status text not null default 'published' check (status in ('published', 'hidden')),
  notified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notice_comments_notice_idx on public.notice_comments (notice_id, created_at);
create index if not exists notice_comments_user_idx on public.notice_comments (user_id);
create index if not exists notice_comments_parent_idx on public.notice_comments (parent_id);

create table if not exists public.notice_comment_likes (
  comment_id uuid not null references public.notice_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create index if not exists notice_comment_likes_user_idx on public.notice_comment_likes (user_id);

alter table public.notice_comments enable row level security;
alter table public.notice_comment_likes enable row level security;
revoke all on public.notice_comments, public.notice_comment_likes from public, anon, authenticated;
grant select on public.notice_comments, public.notice_comment_likes to anon, authenticated;
grant insert, delete on public.notice_comments, public.notice_comment_likes to authenticated;
grant update (notified_at) on public.notice_comments to service_role;

-- El servidor fija fecha, estado y nivel; responder a una respuesta cuelga del comentario
-- principal. El texto pasa por el filtro de contenido.
create or replace function public.prepare_notice_comment() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  parent_notice uuid;
  parent_parent uuid;
begin
  new.body := btrim(new.body);
  new.status := 'published';
  new.notified_at := null;
  new.created_at := now();
  if new.parent_id is not null then
    select notice_id, parent_id into parent_notice, parent_parent
    from public.notice_comments where id = new.parent_id;
    if parent_notice is null or parent_notice <> new.notice_id then
      raise exception 'INVALID_PARENT_COMMENT' using errcode = '22023';
    end if;
    if parent_parent is not null then new.parent_id := parent_parent; end if;
  end if;
  perform public.moderation_assert(new.body);
  return new;
end;
$$;
drop trigger if exists prepare_notice_comment on public.notice_comments;
create trigger prepare_notice_comment before insert on public.notice_comments
for each row execute function public.prepare_notice_comment();

drop policy if exists "notice comments readable" on public.notice_comments;
create policy "notice comments readable" on public.notice_comments for select
using (status = 'published' and exists (select 1 from public.special_notices s where s.id = notice_id));

drop policy if exists "blocked notice commenters hidden" on public.notice_comments;
create policy "blocked notice commenters hidden" on public.notice_comments as restrictive for select to authenticated
using (not public.is_blocked_by(auth.uid(), user_id));

-- Comenta quien tiene perfil completo, o el negocio en su propio aviso.
drop policy if exists "people with a profile comment notices" on public.notice_comments;
create policy "people with a profile comment notices" on public.notice_comments for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (select 1 from public.special_notices s where s.id = notice_id and s.kind = 'promo')
  and (
    exists (select 1 from public.user_profiles p where p.user_id = auth.uid() and p.setup_completed)
    or exists (select 1 from public.special_notices s where s.id = notice_id and public.puede(s.negocio_id, 'operar'))
  )
);

-- Borra quien lo escribió o el negocio del aviso (como en un post propio).
drop policy if exists "authors and the business delete notice comments" on public.notice_comments;
create policy "authors and the business delete notice comments" on public.notice_comments for delete to authenticated
using (
  user_id = auth.uid()
  or exists (select 1 from public.special_notices s where s.id = notice_id and public.puede(s.negocio_id, 'operar'))
);

drop policy if exists "notice comment likes readable" on public.notice_comment_likes;
create policy "notice comment likes readable" on public.notice_comment_likes for select
using (exists (select 1 from public.notice_comments c where c.id = comment_id));

drop policy if exists "own notice comment likes" on public.notice_comment_likes;
create policy "own notice comment likes" on public.notice_comment_likes for insert to authenticated
with check (user_id = auth.uid() and exists (select 1 from public.notice_comments c where c.id = comment_id));

drop policy if exists "remove own notice comment likes" on public.notice_comment_likes;
create policy "remove own notice comment likes" on public.notice_comment_likes for delete to authenticated
using (user_id = auth.uid());

-- Se reportan como el resto del contenido.
alter table public.content_reports drop constraint if exists content_reports_target_type_check;
alter table public.content_reports add constraint content_reports_target_type_check
  check (target_type in ('review', 'profile', 'patio', 'collection', 'comment', 'notice_comment'));

-- La ficha recibe también cuántos comentarios lleva el aviso.
drop function if exists public.patio_highlights(uuid);
create function public.patio_highlights(target uuid)
returns table (
  featured_dish text, notice_body text, notice_at timestamptz, notice_kind text, notice_image text,
  notice_id uuid, notice_likes integer, notice_liked boolean, notice_comments integer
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
        and (auth.uid() is null or not public.is_blocked_by(auth.uid(), c.user_id)))
  from (select 1) as one
  left join lateral (
    select id, body, created_at, kind, image_path from public.special_notices
    where negocio_id = target
      and ((kind = 'promo' and created_at > now() - interval '24 hours')
        or (kind = 'operation'
          and (created_at at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date)
        or (kind = 'fresh' and created_at > now() - interval '3 hours'))
    order by created_at desc limit 1
  ) s on true;
$$;
grant execute on function public.patio_highlights(uuid) to anon, authenticated;

insert into public.app_event_names (name, description) values
  ('notice_commented', 'Comentó un aviso especial (o respondió un comentario)')
on conflict (name) do update set description = excluded.description;
