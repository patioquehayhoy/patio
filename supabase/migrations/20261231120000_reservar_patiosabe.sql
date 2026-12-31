-- patiosabe es el @ de Patio en todas las redes (26 dic 2026). La app ya lo apartaba
-- (`/^(patio|quehayhoy)/` en lib/profile-handle.ts) pero el servidor solo apartaba «patio»
-- con sufijos (mx, app, oficial…): una llamada directa podía quedarse con «patiosabe».
-- Se agregan «sabe» y «saaaabe» (el cierre del manifiesto) a los sufijos y «saaaabe» suelto.

create or replace function public.handle_reserved(p_handle text)
returns boolean language sql immutable set search_path = ''
as $$
  select lower(coalesce(p_handle, '')) in (
      'admin', 'administrador', 'ajustes', 'anonimo', 'anonima', 'ayuda', 'comensal', 'equipo',
      'explorar', 'fondero', 'foodie', 'hoy', 'mapa', 'menus', 'moderacion', 'moderador', 'negocio',
      'null', 'oficial', 'perfil', 'root', 'saaaaaaabes', 'saaaabe', 'seguridad', 'sistema', 'soporte',
      'staff', 'undefined', 'usuario')
    or lower(coalesce(p_handle, '')) ~ '^(patio|quehayhoy|que\.hay\.hoy)([._]?(mx|app|oficial|soporte|ayuda|equipo|team|sabe|saaaabe))?$';
$$;

-- Si alguien ya lo tenía, se libera (elige otro al editar), como en 20261203090000: así la
-- regla del perfil no le impide guardar su nombre o su foto.
update public.user_profiles set handle = null
where handle is not null and public.handle_reserved(handle);
