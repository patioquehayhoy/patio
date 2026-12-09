-- «Eliminar foto actual» (5 dic 2026, como Instagram): cada quien borra el archivo de su
-- propia foto de perfil; antes solo podía subirla o cambiarla y la vieja seguía en línea.
drop policy if exists "users delete own avatar" on storage.objects;
create policy "users delete own avatar"
on storage.objects for delete
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
