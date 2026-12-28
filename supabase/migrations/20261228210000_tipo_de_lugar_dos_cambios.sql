-- Tipo de lugar: el negocio lo cambia en «Editar negocio», como el nombre: hasta dos cambios
-- cada 14 días (Parco, 28 dic 2026). Antes solo soporte lo cambiaba (como Uber Eats y Rappi) y
-- el servidor ignoraba el cambio sin avisar. Lo que elige el alta no cuenta.

create table if not exists public.negocio_type_history (
  id bigint generated always as identity primary key,
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  previous_tipos text[],
  new_tipos text[],
  changed_at timestamptz not null default now()
);
create index if not exists negocio_type_history_recent_idx on public.negocio_type_history (negocio_id, changed_at desc);
alter table public.negocio_type_history enable row level security;

drop policy if exists "owners read their type history" on public.negocio_type_history;
create policy "owners read their type history" on public.negocio_type_history for select to authenticated
using (exists (select 1 from public.negocios n where n.id = negocio_id and n.owner_id = auth.uid()));

drop policy if exists "owners record their type changes" on public.negocio_type_history;
create policy "owners record their type changes" on public.negocio_type_history for insert to authenticated
with check (exists (select 1 from public.negocios n where n.id = negocio_id and n.owner_id = auth.uid()));

create or replace function public.protect_business_identity() returns trigger
language plpgsql
set search_path = public
as $$
declare
  recent integer;
begin
  if current_user <> 'authenticated' then return new; end if;

  if coalesce(array_length(old.categorias, 1), 0) > 0
     and (new.categorias is distinct from old.categorias or new.tipo_negocio is distinct from old.tipo_negocio) then
    if coalesce(array_length(new.categorias, 1), 0) not between 1 and 3 then
      raise exception 'TYPE_INVALID' using errcode = 'P0001', hint = 'Elige de uno a tres tipos.';
    end if;
    select count(*) into recent from public.negocio_type_history h
    where h.negocio_id = old.id and h.changed_at > now() - interval '14 days';
    if recent >= 2 then
      raise exception 'TYPE_CHANGE_LIMIT'
        using errcode = 'P0001', hint = 'Puedes cambiar el tipo de lugar dos veces cada 14 días.';
    end if;
    insert into public.negocio_type_history (negocio_id, previous_tipos, new_tipos)
    values (old.id, old.categorias, new.categorias);
  end if;

  if new.nombre is distinct from old.nombre and coalesce(btrim(old.nombre), '') not in ('', 'Mi Fondita') then
    select count(*) into recent from public.negocio_name_history h
    where h.negocio_id = old.id and h.changed_at > now() - interval '14 days';
    if recent >= 2 then
      raise exception 'NAME_CHANGE_LIMIT'
        using errcode = 'P0001', hint = 'Puedes cambiar el nombre dos veces cada 14 días.';
    end if;
    insert into public.negocio_name_history (negocio_id, previous_name, new_name)
    values (old.id, old.nombre, new.nombre);
    new.nombre_updated_at := now();
  end if;
  return new;
end;
$$;
