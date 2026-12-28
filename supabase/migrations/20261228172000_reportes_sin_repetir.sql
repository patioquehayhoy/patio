-- Un reporte abierto por persona, contenido y motivo (auditoría sin red, 28 dic 2026: B5). El
-- detalle entra en la llave: dos fotos de una misma reseña se reportan por separado. Los
-- repetidos que ya haya no se borran: se quedan como descartados.
with repeated as (
  select id, row_number() over (
    partition by reporter_id, target_type, target_id, reason, coalesce(details, '')
    order by created_at, id
  ) as position
  from public.content_reports
  where status = 'open'
)
update public.content_reports r set status = 'dismissed'
from repeated
where r.id = repeated.id and repeated.position > 1;

create unique index if not exists content_reports_one_open_idx
  on public.content_reports (reporter_id, target_type, target_id, reason, md5(coalesce(details, '')))
  where status = 'open';
