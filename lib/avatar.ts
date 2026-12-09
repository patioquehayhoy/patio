import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

import { supabase } from './supabase';

// La foto del perfil, en un solo lugar: la usan «Editar perfil» y tocar tu foto en tu
// perfil (como Instagram, 5 dic 2026: «Nueva foto del perfil» y «Eliminar foto actual»
// se guardan al momento).

const avatarPath = (userId: string) => `${userId}/avatar.jpg`;

/** Sube la foto (600 de ancho, JPEG) y devuelve su dirección pública, con versión para que se vea la nueva. */
export async function uploadAvatar(userId: string, uri: string): Promise<string> {
  const image = await manipulateAsync(uri, [{ resize: { width: 600 } }], { compress: 0.8, format: SaveFormat.JPEG });
  const bytes = await new File(image.uri).arrayBuffer();
  const upload = await supabase.storage.from('avatars').upload(avatarPath(userId), bytes, { contentType: 'image/jpeg', upsert: true });
  if (upload.error) throw upload.error;
  return `${supabase.storage.from('avatars').getPublicUrl(avatarPath(userId)).data.publicUrl}?v=${Date.now()}`;
}

/**
 * Cambia la foto del perfil al instante: una foto nueva (`uri` local) o ninguna (`null`).
 * Devuelve la dirección que queda. Al quitarla también se borra el archivo.
 */
export async function changeProfileAvatar(uri: string | null): Promise<string | null> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error('Inicia sesión de nuevo para cambiar tu foto.');
  const userId = auth.user.id;
  const url = uri ? await uploadAvatar(userId, uri) : null;
  const { error } = await supabase.from('user_profiles').update({ avatar_url: url }).eq('user_id', userId);
  if (error) throw error;
  const { error: metadataError } = await supabase.auth.updateUser({ data: { avatar_url: url } });
  if (metadataError) throw metadataError;
  if (!url) await supabase.storage.from('avatars').remove([avatarPath(userId)]).catch(() => {});
  return url;
}
