-- «Menú de hoy» viene prendido (Parco, 19 dic 2026): seguir un lugar es pedir
-- saber qué hay hoy ahí, como la campana de YouTube al suscribirse. Cada lugar
-- nace en «Personalizadas» (va en el resumen del día) y la persona lo cambia
-- en «Elegir lugares» o lo apaga en Notificaciones. El permiso del teléfono se
-- sigue pidiendo aparte.
alter table public.notification_preferences
  alter column patio_publications set default true;

-- Patio no ha salido a las tiendas: ningún «apagado» guardado viene de una
-- decisión de alguien de fuera; era el valor por defecto anterior.
update public.notification_preferences
set patio_publications = true,
    updated_at = now()
where patio_publications = false;
