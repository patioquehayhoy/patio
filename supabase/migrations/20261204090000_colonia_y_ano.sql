-- Colonia y año en que abrió (Parco, 4 dic 2026).
--
-- · colonia: la pone Patio sola al marcar el negocio en el mapa (la colonia del
--   punto, sin la calle). En la ficha de quien vende solo a domicilio es lo único
--   que se dice de dónde está: «Solo a domicilio · Nápoles».
-- · abrio_en: el año que el negocio dice que abrió; opcional, lo escribe en
--   «Editar mi negocio». Es su palabra, como la fecha de apertura de Google: no se
--   corrobora. Nunca se sustituye por la fecha de alta en Patio.

alter table public.negocios add column if not exists colonia text
  check (colonia is null or char_length(btrim(colonia)) between 1 and 80);
alter table public.negocios add column if not exists abrio_en smallint
  check (abrio_en is null or abrio_en between 1900 and 2100);

-- No puede abrir en el futuro: se revisa al guardar (un CHECK no puede usar la fecha).
create or replace function public.negocios_abrio_en_check() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.abrio_en is not null and new.abrio_en > extract(year from now())::int then
    raise exception 'El año en que abrió no puede ser futuro' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.negocios_abrio_en_check() from public, anon, authenticated;
drop trigger if exists negocios_abrio_en_check on public.negocios;
create trigger negocios_abrio_en_check before insert or update of abrio_en on public.negocios
for each row execute function public.negocios_abrio_en_check();

-- La lectura pública de `negocios` va por columnas (20261009130000).
grant select (colonia, abrio_en) on public.negocios to anon, authenticated;
