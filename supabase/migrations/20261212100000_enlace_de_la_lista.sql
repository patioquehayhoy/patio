-- El enlace de una lista se arma en un solo lugar. Quien abre la lista de alguien también la
-- puede pasar: recibe el enlace ya hecho, y con el dominio propio (https) bastará con cambiar
-- list_url, sin otro build de la app.
create or replace function public.list_url(p_code text)
returns text language sql immutable set search_path = ''
as $$ select 'patio://coleccion-publica/' || p_code $$;
revoke all on function public.list_url(text) from public, anon, authenticated;

create or replace function public.list_link(p_collection_id uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select public.list_url(l.code)
  from public.collections c join public.collection_links l on l.collection_id = c.id
  where c.id = p_collection_id and c.owner_id = auth.uid() and l.code is not null;
$$;

create or replace function public.shared_list(p_ref text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id,
    'code', l.code,
    'link', public.list_url(l.code),
    'title', c.title,
    'description', c.description,
    'visibility', c.visibility,
    'owner_id', c.owner_id,
    'owner_name', nullif(btrim(p.display_name), ''),
    'owner_avatar', p.avatar_url,
    'places', coalesce((
      select jsonb_agg(jsonb_build_object('id', n.id, 'nombre', n.nombre, 'note', cp.note) order by cp.sort_order)
      from public.collection_places cp join public.negocios n on n.id = cp.negocio_id
      -- Los mismos lugares que cualquiera puede ver («published Patios readable»).
      where cp.collection_id = c.id and n.owner_id is not null
        and length(trim(n.nombre)) > 0 and n.nombre <> 'Mi Fondita'
    ), '[]'::jsonb),
    'saved', exists (select 1 from public.saved_collections s where s.collection_id = c.id and s.user_id = auth.uid()),
    'saves', case when c.owner_id = auth.uid()
      then (select count(*) from public.saved_collections s where s.collection_id = c.id) end
  )
  from public.collections c
  left join public.collection_links l on l.collection_id = c.id
  left join public.user_profiles p on p.user_id = c.owner_id
  where c.id = public.resolve_list(p_ref);
$$;
