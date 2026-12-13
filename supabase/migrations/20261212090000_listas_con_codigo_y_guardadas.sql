-- 1) Cierra la fuga de las listas con enlace y 2) «Guardar lista» (Parco, 8 dic 2026;
-- docs/LISTAS_VIRALES_2026-12-06.md §3.2, §3.5, §6 y §10).
--
-- La fuga: la regla de lectura dejaba ver toda lista `unlisted` a cualquiera, así que con la
-- llave pública se podían pedir todas, sin tener el enlace. Desde hoy una lista con enlace
-- solo se abre con su código (shared_list): el código es el permiso y no se puede adivinar
-- ni listar. Las públicas siguen como estaban (perfil público o seguidor aceptado).
--
-- El código vive aparte, en una tabla que nadie lee desde la app: en `collections` se vería
-- junto con las listas públicas. «Hacer privada» lo borra y quita la lista a quien la
-- guardó; al compartirla otra vez nace otro y los enlaces viejos no reviven.

create table if not exists public.collection_links (
  collection_id uuid primary key references public.collections(id) on delete cascade,
  code text unique check (code ~ '^[0-9A-Za-z]{10}$'),
  -- La última cantidad que se le avisó al dueño (10, 50, 100…): nunca se repite, aunque
  -- alguien la quite y la vuelva a guardar, o la lista se haga privada y regrese.
  announced_saves integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.collection_links enable row level security;
revoke all on public.collection_links from public, anon, authenticated;
grant select, insert, update, delete on public.collection_links to service_role;

create or replace function public.new_list_code()
returns text language plpgsql volatile security definer set search_path = ''
as $$
declare
  alphabet constant text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  bytes bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  code text := '';
  i integer;
begin
  -- Los bytes 6 a 9 del uuid traen bits fijos: se usan solo los que son todos al azar.
  foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13] loop
    code := code || substr(alphabet, (get_byte(bytes, i) % 62) + 1, 1);
  end loop;
  return code;
end;
$$;
revoke all on function public.new_list_code() from public, anon, authenticated;

create or replace function public.keep_collection_link()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.visibility = 'private' then
    update public.collection_links set code = null where collection_id = new.id and code is not null;
    delete from public.saved_collections where collection_id = new.id;
  else
    insert into public.collection_links as l (collection_id, code) values (new.id, public.new_list_code())
    on conflict (collection_id) do update set code = excluded.code where l.code is null;
  end if;
  return new;
end;
$$;
revoke all on function public.keep_collection_link() from public, anon, authenticated;
drop trigger if exists keep_collection_link on public.collections;
create trigger keep_collection_link after insert or update of visibility on public.collections
for each row execute function public.keep_collection_link();

insert into public.collection_links (collection_id, code)
select c.id, public.new_list_code() from public.collections c where c.visibility <> 'private'
on conflict (collection_id) do nothing;

-- Sin `unlisted`: los lugares de la lista (collection_places) siguen esta misma regla.
drop policy if exists "collections readable by audience" on public.collections;
create policy "collections readable by audience" on public.collections for select
using (
  auth.uid() = owner_id
  or (visibility = 'public' and public.can_view_profile_content(owner_id))
);

-- Guardar pasa por save_list (revisa el código, los bloqueos y la cuenta). Cada quien lee y
-- quita lo suyo; nadie ve quién guardó una lista.
drop policy if exists "saved collections owned" on public.saved_collections;
create policy "saved collections read own" on public.saved_collections for select to authenticated
using (auth.uid() = user_id);
create policy "saved collections remove own" on public.saved_collections for delete to authenticated
using (auth.uid() = user_id);
revoke all on public.saved_collections from public, anon, authenticated;
grant select, delete on public.saved_collections to authenticated;
grant select, insert, update, delete on public.saved_collections to service_role;
create index if not exists saved_collections_by_list on public.saved_collections (collection_id);

-- Una cuenta de verdad: existe y no es anónima.
create or replace function public.signed_account()
returns uuid language sql stable security definer set search_path = ''
as $$
  select u.id from auth.users u where u.id = auth.uid() and not coalesce(u.is_anonymous, false);
$$;
revoke all on function public.signed_account() from public, anon, authenticated;

-- Con qué se llega a una lista: su código (el permiso es el enlace) o, si es pública y se
-- puede ver el perfil de su dueño, su id. Nunca entre personas bloqueadas, en ningún sentido.
create or replace function public.resolve_list(p_ref text)
returns uuid language plpgsql stable security definer set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
  list public.collections%rowtype;
begin
  if p_ref ~ '^[0-9A-Za-z]{10}$' then
    select c.* into list from public.collection_links l join public.collections c on c.id = l.collection_id
    where l.code = p_ref and c.visibility <> 'private';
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
revoke all on function public.resolve_list(text) from public, anon, authenticated;

-- La lista completa, de una vez. `null` si no existe, es privada o hay un bloqueo: no dice
-- cuál de las tres. `saves` (cuántas personas la guardaron) solo lo recibe su dueño.
create or replace function public.shared_list(p_ref text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id,
    'code', l.code,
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
revoke all on function public.shared_list(text) from public;
grant execute on function public.shared_list(text) to anon, authenticated;

-- El enlace que se comparte, armado aquí: con el dominio propio será https sin otro build.
create or replace function public.list_link(p_collection_id uuid)
returns text language sql stable security definer set search_path = ''
as $$
  select 'patio://coleccion-publica/' || l.code
  from public.collections c join public.collection_links l on l.collection_id = c.id
  where c.id = p_collection_id and c.owner_id = auth.uid() and l.code is not null;
$$;
revoke all on function public.list_link(uuid) from public, anon;
grant execute on function public.list_link(uuid) to authenticated;

-- Guardar la lista de alguien: viva y con su nombre; quien la armó la cambia y cambia para
-- todos. Quitarla siempre se puede, aunque ya no se vea.
create or replace function public.save_list(p_ref text, p_saved boolean)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  person uuid := public.signed_account();
  list_id uuid;
begin
  if person is null then raise exception 'Sign in to save a list' using errcode = '42501'; end if;
  if not coalesce(p_saved, false) then
    delete from public.saved_collections s
    where s.user_id = person and (
      s.collection_id::text = lower(p_ref)
      or s.collection_id = (select l.collection_id from public.collection_links l where l.code = p_ref)
    )
    returning s.collection_id into list_id;
    return list_id;
  end if;
  list_id := public.resolve_list(p_ref);
  if list_id is null then raise exception 'LIST_UNAVAILABLE' using errcode = '22023'; end if;
  if exists (select 1 from public.collections c where c.id = list_id and c.owner_id = person) then
    raise exception 'OWN_LIST' using errcode = '22023';
  end if;
  if (select count(*) from public.saved_collections s where s.user_id = person) >= 500 then
    raise exception 'LIST_LIMIT' using errcode = '22023';
  end if;
  insert into public.saved_collections (user_id, collection_id) values (person, list_id)
  on conflict (user_id, collection_id) do nothing;
  return list_id;
end;
$$;
revoke all on function public.save_list(text, boolean) from public, anon;
grant execute on function public.save_list(text, boolean) to authenticated;

-- Las que guardaste y todavía se pueden ver, de la más reciente a la más vieja.
create or replace function public.saved_lists()
returns table (id uuid, code text, title text, owner_id uuid, owner_name text, places integer, saved_at timestamptz)
language sql stable security definer set search_path = ''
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
    and not exists (
      select 1 from public.blocked_users b
      where (b.blocker_id = s.user_id and b.blocked_user_id = c.owner_id)
         or (b.blocker_id = c.owner_id and b.blocked_user_id = s.user_id)
    )
  order by s.created_at desc;
$$;
revoke all on function public.saved_lists() from public, anon;
grant execute on function public.saved_lists() to authenticated;

-- El aviso al dueño por cantidad (10, 50, 100, 500, 1,000…), sin nombres. Lo pide la
-- función que manda avisos: aparta la cantidad más alta que falte avisar, una sola vez.
create or replace function public.claim_list_milestone(p_collection_id uuid, p_saver uuid)
returns table (owner_id uuid, title text, milestone integer)
language plpgsql security definer set search_path = ''
as $$
declare
  total integer;
  reached integer;
begin
  if not exists (select 1 from public.saved_collections s where s.collection_id = p_collection_id and s.user_id = p_saver) then return; end if;
  select count(*)::integer into total from public.saved_collections s where s.collection_id = p_collection_id;
  select max(m) into reached from unnest(array[10, 50, 100, 500, 1000, 5000, 10000, 50000, 100000]) m where m <= total;
  if reached is null then return; end if;
  update public.collection_links l set announced_saves = reached
  where l.collection_id = p_collection_id and l.announced_saves < reached;
  if not found then return; end if;
  return query select c.owner_id, c.title, reached from public.collections c where c.id = p_collection_id;
end;
$$;
revoke all on function public.claim_list_milestone(uuid, uuid) from public, anon, authenticated;
grant execute on function public.claim_list_milestone(uuid, uuid) to service_role;

insert into public.app_event_names (name, description) values
  ('list_opened', 'Abrió la lista de alguien'),
  ('list_followed', 'Guardó la lista de alguien'),
  ('list_unfollowed', 'Quitó una lista guardada')
on conflict (name) do nothing;
