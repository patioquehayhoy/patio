-- La zona de los eventos de uso pasa de unos 5 km a una colonia (geohash de 6: unos
-- 1.2 × 0.6 km en la CDMX). Parco, 3 dic 2026: 5 km en la ciudad es demasiado para
-- decirle a un negocio «buscaron mole cerca de ti». Sigue siendo la zona del mapa que la
-- persona mira, redondeada, nunca su ubicación exacta. El lugar de cada evento no sale
-- de la zona: va con su identificador exacto (negocio_id).
alter table public.app_events drop constraint if exists app_events_zone_check;
alter table public.app_events add constraint app_events_zone_check
  check (zone is null or zone ~ '^[0-9b-hjkmnp-z]{5,6}$');
