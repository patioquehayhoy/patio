-- Proveedor Google guardado en Supabase (Parco, 17 dic 2026; auth/v1/settings dice google: true).
-- Cliente OAuth web 780119694135-jf6m…, proyecto «Patio Maps». Se prende «Continuar con Google».
update public.feature_flags set enabled = true,
  note = 'Continuar con Google. Cliente OAuth web («Patio Maps») en Supabase desde el 17 dic 2026; respaldo en credentials/google (fuera de git).'
where key = 'entrar_google';
