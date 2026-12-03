-- «Me gusta» en el aviso especial, como un post de Instagram (Parco, 3 dic 2026: «que
-- se sienta ya como lo que existe en Instagram o redes»). Corazón o dos toques en la
-- imagen. Sin comentarios ni «volver a publicar» (Patio no tiene feed, 2 nov).
-- Solo los avisos especiales (promo): «Hoy no abrimos» o «Recién salido» no se likean.
-- Quién dio me gusta no se publica: el negocio ve cuántos, nunca quiénes.

create table if not exists public.notice_likes (
  notice_id uuid not null references public.special_notices(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (notice_id, user_id)
);
alter table public.notice_likes enable row level security;
revoke all on public.notice_likes from public, anon, authenticated;
grant select, insert, delete on public.notice_likes to authenticated;

drop policy if exists "notice likes own" on public.notice_likes;
create policy "notice likes own" on public.notice_likes for select to authenticated
using (user_id = auth.uid());

drop policy if exists "notice likes give" on public.notice_likes;
create policy "notice likes give" on public.notice_likes for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (select 1 from public.special_notices s where s.id = notice_id and s.kind = 'promo')
);

drop policy if exists "notice likes take back" on public.notice_likes;
create policy "notice likes take back" on public.notice_likes for delete to authenticated
using (user_id = auth.uid());

-- La ficha recibe también el aviso (para darle me gusta), cuántos lleva y si ya es tuyo.
drop function if exists public.patio_highlights(uuid);
create function public.patio_highlights(target uuid)
returns table (
  featured_dish text, notice_body text, notice_at timestamptz, notice_kind text, notice_image text,
  notice_id uuid, notice_likes integer, notice_liked boolean
)
language sql stable security definer set search_path = public
as $$
  select
    (select n.featured_dish from public.negocios n where n.id = target and public.has_pro(n.owner_id)),
    s.body, s.created_at, s.kind, s.image_path,
    s.id,
    (select count(*)::integer from public.notice_likes l where l.notice_id = s.id),
    exists (select 1 from public.notice_likes l where l.notice_id = s.id and l.user_id = auth.uid())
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
  ('notice_liked', 'Le dio me gusta a un aviso especial (corazón o dos toques)'),
  ('notice_shared', 'Compartió un aviso especial (con su imagen, si tiene)')
on conflict (name) do update set description = excluded.description;
