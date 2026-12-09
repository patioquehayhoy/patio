-- Bloquear, como Instagram (Parco, 6 dic 2026): al bloquear a alguien, las dos personas
-- dejan de seguirse (y se va cualquier solicitud pendiente). Ya no podía volver a
-- seguirte («people follow for themselves» revisa is_blocked_by), pero el seguimiento de
-- antes se quedaba. Quitar a un seguidor no necesita nada nuevo: «either side ends a follow».

create or replace function public.end_follows_on_block()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.profile_follows
  where (follower_id = new.blocker_id and followed_id = new.blocked_user_id)
     or (follower_id = new.blocked_user_id and followed_id = new.blocker_id);
  return new;
end;
$$;
revoke all on function public.end_follows_on_block() from public;

drop trigger if exists end_follows_on_block on public.blocked_users;
create trigger end_follows_on_block after insert on public.blocked_users
for each row execute function public.end_follows_on_block();

-- Los bloqueos de antes: se deja de seguir igual que desde hoy.
delete from public.profile_follows f
using public.blocked_users b
where (f.follower_id = b.blocker_id and f.followed_id = b.blocked_user_id)
   or (f.follower_id = b.blocked_user_id and f.followed_id = b.blocker_id);
