-- Bloquear también corta las respuestas (auditoría de seguridad del 28 dic 2026, M5): quien fue bloqueado no puede
-- responderle a quien lo bloqueó, ni en una reseña de otra persona ni en un aviso. Se revisa antes de que
-- prepare_*_comment junte la respuesta con su raíz, así cuenta el comentario al que de verdad contestaba
-- (los disparadores corren en orden alfabético: «a_block_…» va primero). El aviso al teléfono se filtra en
-- send-community-notification.
create or replace function public.reject_reply_to_blocker()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  parent_author uuid;
  root_author uuid;
begin
  if new.parent_id is null then return new; end if;
  if tg_table_name = 'review_comments' then
    select c.user_id, r.user_id into parent_author, root_author
    from public.review_comments c left join public.review_comments r on r.id = c.parent_id
    where c.id = new.parent_id;
  else
    select c.user_id, r.user_id into parent_author, root_author
    from public.notice_comments c left join public.notice_comments r on r.id = c.parent_id
    where c.id = new.parent_id;
  end if;
  if (parent_author is not null and public.is_blocked_by(parent_author, new.user_id))
     or (root_author is not null and public.is_blocked_by(root_author, new.user_id)) then
    raise exception 'BLOCKED' using errcode = '42501';
  end if;
  return new;
end $$;

revoke all on function public.reject_reply_to_blocker() from public, anon, authenticated;

drop trigger if exists a_block_review_reply on public.review_comments;
create trigger a_block_review_reply before insert on public.review_comments
  for each row execute function public.reject_reply_to_blocker();
drop trigger if exists a_block_notice_reply on public.notice_comments;
create trigger a_block_notice_reply before insert on public.notice_comments
  for each row execute function public.reject_reply_to_blocker();
