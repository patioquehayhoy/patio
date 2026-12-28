-- «Sí abro hoy» (Parco, 28 dic 2026): el negocio que avisó «Hoy no abrimos» y cambió de opinión
-- quita ese aviso de su ficha. Solo el de hoy y solo quien opera el negocio. A quienes ya les llegó la
-- notificación no se les puede borrar: lo que ven al abrir la ficha es el menú que publique.
create or replace function public.reopen_today(target uuid)
returns integer
language plpgsql security definer set search_path = public
as $$
declare
  removed integer;
begin
  if not public.puede(target, 'operar') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  delete from public.special_notices s
  where s.negocio_id = target
    and s.kind = 'operation'
    and s.body = 'Hoy no abrimos.'
    and (s.created_at at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date;
  get diagnostics removed = row_count;
  return removed;
end $$;

revoke all on function public.reopen_today(uuid) from public, anon;
grant execute on function public.reopen_today(uuid) to authenticated;
