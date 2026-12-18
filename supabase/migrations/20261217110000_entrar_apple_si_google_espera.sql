-- Apple ya está prendido en Supabase (Parco, 17 dic 2026): se prende «Continuar con Apple».
-- Google espera: el cliente existe en Google Cloud, pero el proveedor aún no está guardado en
-- Supabase (auth/v1/settings dice google: false). Prenderlo antes daría un error al tocarlo.
update public.feature_flags set enabled = true,
  note = 'Continuar con Apple. Proveedor Apple en Supabase desde el 17 dic 2026 (Client ID com.parcomx.patio).'
where key = 'entrar_apple';
update public.feature_flags set enabled = false,
  note = 'Continuar con Google. Se prende cuando el proveedor Google esté guardado en Supabase.'
where key = 'entrar_google';
