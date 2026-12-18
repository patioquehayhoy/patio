-- Límites de nombres (Parco, 17 dic 2026; estudio DENUE en docs/research/NOMBRES_LARGO_2026-12-17.md):
-- negocio 30 (ya en 20261102140000), usuario 24 (ya en 20261203090000) y nombre y apellido 40 cada uno,
-- igual que el teléfono. El servidor permitía 50 y 70: ahora dice lo mismo que la app.
-- NOT VALID: no toca a quien ya tenga uno más largo; aplica a lo nuevo y a cada cambio.
alter table public.user_profiles drop constraint if exists user_profiles_first_name_check;
alter table public.user_profiles drop constraint if exists user_profiles_last_name_check;
alter table public.user_profiles add constraint user_profiles_first_name_check
  check (char_length(first_name) between 2 and 40) not valid;
alter table public.user_profiles add constraint user_profiles_last_name_check
  check (char_length(last_name) between 2 and 40) not valid;
