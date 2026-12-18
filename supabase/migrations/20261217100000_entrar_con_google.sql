-- «Continuar con Google» se prende: el cliente OAuth de Google Cloud (proyecto «Patio Maps»)
-- ya está en Supabase (Parco, 17 dic 2026). Apple quedó prendido desde el 16 dic.
update public.feature_flags
set enabled = true,
    note = 'Continuar con Google. Cliente OAuth web de Google Cloud («Patio Maps») en Supabase desde el 17 dic 2026.'
where key = 'entrar_google';
