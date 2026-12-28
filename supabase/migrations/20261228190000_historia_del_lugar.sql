-- La historia del lugar (Parco y Jev, 28 dic 2026; docs/design/historia-del-lugar-2026-12-28.png,
-- docs/research/jev-historia-2026-12-28.json): una nota con fotos y, si el negocio quiere, sus años
-- como subtítulos. Se abre desde «Abrió en» de la ficha. Opcional; la escribe el equipo del negocio.
-- Bloques en orden: {"t":"anio","v":"1998"} · {"t":"texto","v":"…"} · {"t":"foto","url":"…"}.

alter table public.negocios add column if not exists historia jsonb;
alter table public.negocios add column if not exists tiene_historia boolean
  generated always as (historia is not null and jsonb_typeof(historia) = 'array' and jsonb_array_length(historia) > 0) stored;

create or replace function public.negocios_historia_valida()
returns trigger language plpgsql set search_path = '' as $$
declare
  block jsonb;
  total int := 0;
begin
  if new.historia is null then return new; end if;
  if tg_op = 'UPDATE' and new.historia is not distinct from old.historia then return new; end if;
  if jsonb_typeof(new.historia) <> 'array' or jsonb_array_length(new.historia) > 30 then
    raise exception 'HISTORIA_INVALIDA' using errcode = '22023';
  end if;
  if jsonb_array_length(new.historia) = 0 then new.historia := null; return new; end if;
  for block in select value from jsonb_array_elements(new.historia) loop
    case block->>'t'
      when 'anio' then
        if coalesce(block->>'v', '') !~ '^(19|20)[0-9]{2}$' then raise exception 'HISTORIA_INVALIDA' using errcode = '22023'; end if;
      when 'texto' then
        if jsonb_typeof(block->'v') <> 'string' or char_length(block->>'v') > 2000 then raise exception 'HISTORIA_INVALIDA' using errcode = '22023'; end if;
        total := total + char_length(block->>'v');
      when 'foto' then
        if jsonb_typeof(block->'url') <> 'string' or char_length(block->>'url') > 600 or new.owner_id is null or not exists (
          select 1 from (
            select new.owner_id as uid
            union all
            select e.user_id from public.equipo e where e.marca_id = new.marca_id
          ) people
          where public.own_storage_url(block->>'url', 'place-photos', people.uid)
        ) then raise exception 'La foto se sube desde Patio.' using errcode = '22023'; end if;
      else
        raise exception 'HISTORIA_INVALIDA' using errcode = '22023';
    end case;
  end loop;
  if total > 8000 then raise exception 'HISTORIA_LARGA' using errcode = '22023'; end if;
  return new;
end $$;
revoke all on function public.negocios_historia_valida() from public, anon, authenticated;

drop trigger if exists negocios_historia_valida on public.negocios;
create trigger negocios_historia_valida before insert or update of historia on public.negocios
  for each row execute function public.negocios_historia_valida();

grant select (historia, tiene_historia) on public.negocios to anon, authenticated;
