-- Listas como las de quien recomienda (Parco, 2 dic 2026): «Top 10 cafeterías en la
-- Roma», y en cada lugar algo que la persona escribió. `collection_places.note` ya
-- existía (300 letras, con su revisión de contenido); ahora se publica desde la app.
-- p_notes es opcional: las versiones anteriores de la app siguen publicando igual.

drop function if exists public.publish_collection(uuid, text, text, text, uuid[]);
create function public.publish_collection(
  p_collection_id uuid,
  p_title text,
  p_description text,
  p_visibility text,
  p_negocio_ids uuid[],
  p_notes jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path to ''
as $$
declare
  caller_id uuid := auth.uid();
  saved_id uuid;
begin
  -- A still-signed JWT for a deleted account or an anonymous Auth user does
  -- not authorize publication. No caller-supplied owner is ever accepted.
  if caller_id is null or not exists (
    select 1 from auth.users u
    where u.id = caller_id and not coalesce(u.is_anonymous, false)
  ) then
    raise exception 'Sign in to publish a collection' using errcode = '42501';
  end if;

  if p_collection_id is null
    or p_title is null or char_length(trim(p_title)) not between 1 and 60
    or char_length(coalesce(p_description, '')) > 240
    or p_visibility is null or p_visibility not in ('private', 'unlisted', 'public')
    or array_position(p_negocio_ids, null) is not null
    or (p_notes is not null and jsonb_typeof(p_notes) <> 'object')
    or exists (select 1 from jsonb_each_text(coalesce(p_notes, '{}'::jsonb)) n where char_length(n.value) > 300)
  then
    raise exception 'Invalid collection' using errcode = '22023';
  end if;

  -- The row lock acquired by this upsert serializes concurrent replacements.
  -- An ID that belongs to somebody else returns no row and fails closed.
  insert into public.collections (id, owner_id, title, description, visibility)
  values (p_collection_id, caller_id, trim(p_title), coalesce(p_description, ''), p_visibility)
  on conflict (id) do update
  set title = excluded.title,
      description = excluded.description,
      visibility = excluded.visibility,
      updated_at = now()
  where collections.owner_id = caller_id
  returning id into saved_id;

  if saved_id is null then
    raise exception 'This collection belongs to another account' using errcode = '42501';
  end if;

  delete from public.collection_places where collection_id = saved_id;
  -- La nota de cada lugar pasa por la misma revisión de contenido (trigger de
  -- collection_places) que el título y la descripción.
  insert into public.collection_places (collection_id, negocio_id, sort_order, note)
  select saved_id, place.id, (min(place.position) - 1)::integer,
         nullif(trim(coalesce(p_notes, '{}'::jsonb) ->> place.id::text), '')
  from unnest(coalesce(p_negocio_ids, '{}'::uuid[])) with ordinality as place(id, position)
  group by place.id;
  -- Invalid/deleted business IDs raise a FK error. PostgreSQL rolls back
  -- metadata AND removed places; the previously published collection stays intact.
  return saved_id;
end;
$$;

revoke all on function public.publish_collection(uuid, text, text, text, uuid[], jsonb) from public, anon, authenticated;
grant execute on function public.publish_collection(uuid, text, text, text, uuid[], jsonb) to authenticated;
