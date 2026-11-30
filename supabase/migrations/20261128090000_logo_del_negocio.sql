-- Logo del negocio (opcional, 2026-11-28). La columna y el bucket existen desde
-- agosto; ahora la app los usa. Solo sale en el recuadro de las listas: nunca en
-- la portada de la ficha. La dirección tiene que ser de una carpeta de alguien
-- del equipo, como la foto del lugar.

grant select (logo_url) on public.negocios to anon, authenticated;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'negocios_logo_url_largo') then
    alter table public.negocios add constraint negocios_logo_url_largo
      check (logo_url is null or char_length(logo_url) <= 600);
  end if;
end $$;

create or replace function public.negocios_logo_is_own()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.logo_url is null then return new; end if;
  if tg_op = 'UPDATE' and new.logo_url is not distinct from old.logo_url then return new; end if;
  if new.owner_id is null or not exists (
    select 1 from (
      select new.owner_id as uid
      union all
      select e.user_id from public.equipo e where e.marca_id = new.marca_id
    ) people
    where position('/storage/v1/object/public/business-logos/' || people.uid::text || '/' in new.logo_url) > 0
  ) then
    raise exception 'El logo se sube desde Patio.' using errcode = '22023';
  end if;
  return new;
end $$;
revoke all on function public.negocios_logo_is_own() from public, anon, authenticated;

drop trigger if exists negocios_logo_is_own on public.negocios;
create trigger negocios_logo_is_own before insert or update of logo_url on public.negocios
for each row execute function public.negocios_logo_is_own();

-- Cuadrado de 400 px ya recortado: 2 MB sobran. Lectura pública; cada quien
-- escribe solo en su carpeta (las políticas de agosto no revisaban el destino al cambiar).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('business-logos', 'business-logos', true, 2097152, array['image/png', 'image/jpeg'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "business logos public" on storage.objects;
create policy "business logos public" on storage.objects for select
using (bucket_id = 'business-logos');

drop policy if exists "business owners upload logo" on storage.objects;
create policy "business owners upload logo" on storage.objects for insert to authenticated
with check (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "business owners update logo" on storage.objects;
create policy "business owners update logo" on storage.objects for update to authenticated
using (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "business owners delete logo" on storage.objects;
create policy "business owners delete logo" on storage.objects for delete to authenticated
using (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);
