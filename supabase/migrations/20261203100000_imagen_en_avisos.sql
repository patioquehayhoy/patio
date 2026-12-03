-- Aviso especial con la imagen de la marca (Parco, 2 dic 2026: «marcas como Tacos
-- Orinoco… que puedan subir una foto de avisos y darles las medidas»). Opcional: cuadrada,
-- 1080 × 1080 (un post de Instagram). Vive en el bucket público `notice-images`, en la
-- carpeta de quien la sube; la función send-special-notice revisa que exista y que sea
-- de esa carpeta antes de guardarla con el aviso.

alter table public.special_notices add column if not exists image_path text
  check (image_path is null or image_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('notice-images', 'notice-images', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "notice images public" on storage.objects;
create policy "notice images public" on storage.objects for select
using (bucket_id = 'notice-images');

drop policy if exists "notice images upload own folder" on storage.objects;
create policy "notice images upload own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'notice-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "notice images delete own folder" on storage.objects;
create policy "notice images delete own folder" on storage.objects for delete to authenticated
using (bucket_id = 'notice-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- La ficha recibe también la imagen del aviso (si la tiene). Y «Recién salido» (kind
-- fresh, 21 nov) por fin se ve: se guardaba, pero esta función no lo devolvía. Dura 3
-- horas: lo recién salido deja de serlo.
drop function if exists public.patio_highlights(uuid);
create function public.patio_highlights(target uuid)
returns table (featured_dish text, notice_body text, notice_at timestamptz, notice_kind text, notice_image text)
language sql stable security definer set search_path = public
as $$
  select
    (select n.featured_dish from public.negocios n where n.id = target and public.has_pro(n.owner_id)),
    s.body, s.created_at, s.kind, s.image_path
  from (select 1) as one
  left join lateral (
    select body, created_at, kind, image_path from public.special_notices
    where negocio_id = target
      and ((kind = 'promo' and created_at > now() - interval '24 hours')
        or (kind = 'operation'
          and (created_at at time zone 'America/Mexico_City')::date = (now() at time zone 'America/Mexico_City')::date)
        or (kind = 'fresh' and created_at > now() - interval '3 hours'))
    order by created_at desc limit 1
  ) s on true;
$$;
grant execute on function public.patio_highlights(uuid) to anon, authenticated;
