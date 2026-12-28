-- Lectura del menú sin cobrar dos veces (auditoría sin red, 28 dic 2026: M4). read-menu guarda un
-- día lo que leyó, por el id que manda el teléfono; si la respuesta se pierde, al reintentar la
-- devuelve sin cobrar. Solo la función la toca. Aplicar antes de desplegar read-menu.
create table if not exists public.ai_read_results (
  user_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null,
  result jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);
alter table public.ai_read_results enable row level security;
revoke all on table public.ai_read_results from public, anon, authenticated;
grant select, insert, update, delete on table public.ai_read_results to service_role;
