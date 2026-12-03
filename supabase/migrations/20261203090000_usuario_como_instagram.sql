-- @usuario como en Instagram (Parco, 2 dic 2026): cada persona tiene uno y es único, de
-- 3 a 24 letras minúsculas, números, punto o guion bajo, sin punto al principio, al final
-- ni dos seguidos. Los nombres de Patio quedan reservados. Si alguien ya usa el tuyo de
-- Instagram o el de tu marca, se reclama por Ayuda («Alguien ya usa mi nombre de usuario»).
-- «Sobre ti» es solo texto, sin enlaces (TikTok los abre hasta los 1,000 seguidores e
-- Instagram en un campo aparte: es por donde entra el spam).

create or replace function public.handle_reserved(p_handle text)
returns boolean language sql immutable set search_path = ''
as $$
  select lower(coalesce(p_handle, '')) in (
      'admin', 'administrador', 'ajustes', 'anonimo', 'anonima', 'ayuda', 'comensal', 'equipo',
      'explorar', 'fondero', 'foodie', 'hoy', 'mapa', 'menus', 'moderacion', 'moderador', 'negocio',
      'null', 'oficial', 'perfil', 'root', 'saaaaaaabes', 'seguridad', 'sistema', 'soporte', 'staff',
      'undefined', 'usuario')
    or lower(coalesce(p_handle, '')) ~ '^(patio|quehayhoy|que\.hay\.hoy)([._]?(mx|app|oficial|soporte|ayuda|equipo|team))?$';
$$;

-- Lo guardado antes de esta regla: a minúsculas; si dos chocan, se queda el más antiguo;
-- lo que no cumple el formato o está reservado se libera (la persona elige otro al editar).
update public.user_profiles p set handle = null
where p.handle is not null and exists (
  select 1 from public.user_profiles q
  where lower(q.handle) = lower(p.handle) and q.user_id <> p.user_id
    and (q.created_at, q.user_id) < (p.created_at, p.user_id)
);
update public.user_profiles set handle = lower(handle) where handle is not null and handle <> lower(handle);
update public.user_profiles set handle = null
where handle is not null and (
  handle !~ '^[a-z0-9._]{3,24}$' or handle ~ '(^\.|\.$|\.\.)' or public.handle_reserved(handle)
);

alter table public.user_profiles drop constraint if exists user_profiles_handle_format;
alter table public.user_profiles add constraint user_profiles_handle_format check (
  handle is null or (handle ~ '^[a-z0-9._]{3,24}$' and handle !~ '(^\.|\.$|\.\.)' and not public.handle_reserved(handle))
);

-- Sin enlaces en «Sobre ti». Se revisa solo cuando el texto cambia: lo que ya existía no
-- impide guardar otra cosa del perfil (nombre, foto, privado o público).
create or replace function public.user_profiles_bio_without_links()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.bio is not null
    and (tg_op = 'INSERT' or new.bio is distinct from old.bio)
    and new.bio ~* '(https?://|www\.|\.(com|mx|net|org|link|ly|ee|app|io|gg|site|store|shop)(/|\s|$))'
  then
    raise exception 'BIO_LINK' using errcode = '22023';
  end if;
  return new;
end;
$$;
drop trigger if exists user_profiles_bio_without_links on public.user_profiles;
create trigger user_profiles_bio_without_links before insert or update of bio on public.user_profiles
  for each row execute function public.user_profiles_bio_without_links();

-- ¿Está libre? Lo pregunta la app mientras se escribe. Responde por todas las cuentas,
-- también las privadas (como Instagram): available, taken, reserved o invalid.
create or replace function public.handle_available(p_handle text)
returns text language plpgsql stable security definer set search_path = ''
as $$
declare
  h text := lower(btrim(coalesce(p_handle, '')));
begin
  if h !~ '^[a-z0-9._]{3,24}$' or h ~ '(^\.|\.$|\.\.)' then return 'invalid'; end if;
  if public.handle_reserved(h) then return 'reserved'; end if;
  if exists (select 1 from public.user_profiles p where p.handle = h and p.user_id is distinct from auth.uid()) then
    return 'taken';
  end if;
  return 'available';
end;
$$;
revoke all on function public.handle_available(text) from public, anon;
grant execute on function public.handle_available(text) to authenticated;
