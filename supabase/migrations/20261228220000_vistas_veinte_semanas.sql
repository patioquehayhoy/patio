-- Las vistas se guardan 154 días (22 semanas): «Tu constancia» enseña 20 semanas y con 84 días las últimas
-- ocho salían sin nadie (28 dic 2026). Sigue siendo anónimo: un identificador del teléfono que cambia cada día.

create or replace function public.record_patio_view(p_negocio uuid, p_device_day text)
returns boolean language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  today date := (now() at time zone 'America/Mexico_City')::date;
  net text;
begin
  if p_device_day is null or p_device_day !~ '^[0-9a-f]{64}$' then return false; end if;
  if not exists (
    select 1 from public.negocios n
    where n.id = p_negocio and (auth.uid() is null or n.owner_id is distinct from auth.uid())
  ) then return false; end if;
  if exists (select 1 from public.patio_views where negocio_id = p_negocio and day = today and device_day = p_device_day) then return true; end if;
  -- Tope: 300 lugares por teléfono al día.
  if (select count(*) from public.patio_views where device_day = p_device_day and day = today) >= 300 then return false; end if;
  -- Primero lo propio: quien ya pasó su tope no gasta el del lugar.
  net := public.client_fingerprint();
  if public.rate_hit('vista-red-lugar', net || p_negocio::text, 'day') > 20 then return false; end if;
  if public.rate_hit('vista-red', net, 'day') > 600 then return false; end if;
  if public.rate_hit('vista-lugar-hora', p_negocio::text, 'hour') > 300 then return false; end if;
  if public.rate_hit('vista-lugar-dia', p_negocio::text, 'day') > 2000 then return false; end if;
  insert into public.patio_views (negocio_id, day, device_day) values (p_negocio, today, p_device_day)
  on conflict do nothing;
  delete from public.patio_views where negocio_id = p_negocio and day < today - 154;
  return true;
end;
$$;
