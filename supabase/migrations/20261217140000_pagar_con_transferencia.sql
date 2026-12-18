-- Pagar con transferencia en la ficha (Parco y Jev, 17 dic 2026; docs/design/pagar-transferencia-en-ficha-2026-12-17.png).
-- El negocio pone, si quiere, la CLABE (18) o la tarjeta (16) y a nombre de quién; en su ficha, los
-- pagos se abren ahí mismo, como el horario, con «Copiar». Es un dato público que el negocio decide
-- publicar (aviso de privacidad). El banco no se guarda: sale de la CLABE.
alter table public.negocios add column if not exists transfer_cuenta text
  check (transfer_cuenta is null or transfer_cuenta ~ '^([0-9]{16}|[0-9]{18})$');
alter table public.negocios add column if not exists transfer_titular text
  check (transfer_titular is null or char_length(btrim(transfer_titular)) between 2 and 80);

-- La lectura pública de `negocios` va por columnas (20261009130000).
grant select (transfer_cuenta, transfer_titular) on public.negocios to anon, authenticated;
