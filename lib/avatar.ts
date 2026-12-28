import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

import { saveAuthMeta } from './place-outbox';
import { ownStoragePath } from './storage-path';
import { supabase } from './supabase';

// La foto del perfil, en un solo lugar: la usan «Editar perfil» y tocar tu foto en tu
// perfil (como Instagram, 5 dic 2026: «Nueva foto del perfil» y «Eliminar foto actual»
// se guardan al momento).

// Cada foto con su nombre: si algo falla después de subirla, la anterior sigue ahí.
const avatarPath = (userId: string) => `${userId}/avatar-${Date.now()}.jpg`;

/** Borra una foto de perfil que ya nadie usa. */
export async function removeAvatarFile(url: string | null | undefined, userId: string): Promise<void> {
  const path = ownStoragePath(url, 'avatars', userId);
  if (path) await supabase.storage.from('avatars').remove([path]).catch(() => {});
}

/** Sube la foto (600 de ancho, JPEG) y devuelve su dirección pública, con versión para que se vea la nueva. */
export async function uploadAvatar(userId: string, uri: string): Promise<string> {
  const image = await manipulateAsync(uri, [{ resize: { width: 600 } }], { compress: 0.8, format: SaveFormat.JPEG });
  const bytes = await new File(image.uri).arrayBuffer();
  const path = avatarPath(userId);
  const upload = await supabase.storage.from('avatars').upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (upload.error) throw upload.error;
  return `${supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
}

/**
 * Cambia la foto del perfil al instante: una foto nueva (`uri` local) o ninguna (`null`).
 * Devuelve la dirección que queda. Al quitarla también se borra el archivo.
 */
export async function changeProfileAvatar(uri: string | null): Promise<string | null> {
  const { data: auth, error: authError } = await supabase.auth.getSession();
  const user = auth.session?.user;
  if (!user) throw authError ?? new Error('Inicia sesión de nuevo para cambiar tu foto.');
  const before = await supabase.from('user_profiles').select('avatar_url').eq('user_id', user.id).maybeSingle();
  const url = uri ? await uploadAvatar(user.id, uri) : null;
  const { error } = await supabase.from('user_profiles').update({ avatar_url: url }).eq('user_id', user.id);
  if (error) throw error;
  // La foto ya cambió: los datos de la cuenta salen después si ahora no llegan.
  await saveAuthMeta({ avatar_url: url }).catch(() => {});
  await removeAvatarFile(before.data?.avatar_url ?? user.user_metadata?.avatar_url, user.id);
  return url;
}
