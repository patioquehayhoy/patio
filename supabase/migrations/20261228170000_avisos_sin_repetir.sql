-- Avisos y promociones sin repetir (auditoría sin red, 28 dic 2026: A9 y A10). El teléfono manda
-- un id por intento; si la respuesta se pierde y se reintenta, send-operation-notice y
-- send-special-notice reconocen el que ya quedó. Aplicar antes de desplegar esas dos funciones.
alter table public.special_notices add column if not exists request_id uuid;
create unique index if not exists special_notices_request_idx
  on public.special_notices (negocio_id, request_id) where request_id is not null;
