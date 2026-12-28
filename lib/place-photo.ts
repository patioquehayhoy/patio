import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { centerSquare } from './place-photo-url';
import { ownStoragePath } from './storage-path';
import { supabase } from './supabase';

export type PlacePhotoSource = 'camera' | 'library';

// La foto del lugar (alta y «Editar mi negocio»): la ve la gente arriba de la
// ficha. Se guarda tal cual la tomó la persona, a 1600 px por el lado largo;
// cada pantalla la acomoda a su marco.
const LONG_SIDE = 1600;
// La chica, para el recuadro de 44 de las listas (tres píxeles por punto y un poco más).
const MINI_SIDE = 264;

export class PlacePhotoPermissionError extends Error {}

/** Abre la cámara o Fotos. Regresa null si la persona cancela. */
export async function pickPlacePhoto(source: PlacePhotoSource, extra: ImagePicker.ImagePickerOptions = {}): Promise<ImagePicker.ImagePickerAsset | null> {
  const permission = source === 'camera'
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PlacePhotoPermissionError(source);
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false, ...extra };
  const result = source === 'camera'
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);
  return result.canceled ? null : result.assets?.[0] ?? null;
}

/**
 * Varias fotos a la vez (reseña): de Fotos se eligen hasta `limit` de una
 * sola vez, en el orden en que se tocaron; la cámara da una. [] si cancela.
 */
export async function pickPhotos(source: PlacePhotoSource, limit: number): Promise<ImagePicker.ImagePickerAsset[]> {
  if (limit <= 0) return [];
  if (source === 'camera') {
    const one = await pickPlacePhoto('camera');
    return one ? [one] : [];
  }
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PlacePhotoPermissionError(source);
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 1,
    exif: false,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    orderedSelection: true,
  });
  return result.canceled ? [] : (result.assets ?? []).slice(0, limit);
}

/** Sube la foto a la carpeta del dueño y la guarda en su negocio. Regresa la URL pública. */
export async function uploadPlacePhoto(negocioId: string, asset: Pick<ImagePicker.ImagePickerAsset, 'uri' | 'width' | 'height'>): Promise<string> {
  const { data: auth, error: authError } = await supabase.auth.getSession();
  const user = auth.session?.user;
  if (!user) throw authError ?? new Error('auth');
  const before = await supabase.from('negocios').select('foto_url').eq('id', negocioId).maybeSingle();
  const landscape = (asset.width ?? 0) >= (asset.height ?? 0);
  const resize = landscape ? { width: Math.min(LONG_SIDE, asset.width || LONG_SIDE) } : { height: Math.min(LONG_SIDE, asset.height || LONG_SIDE) };
  const image = await manipulateAsync(asset.uri, [{ resize }], { compress: 0.8, format: SaveFormat.JPEG });
  const bytes = await new File(image.uri).arrayBuffer();
  // Cada foto con su nombre: si falla guardar, la anterior sigue ahí.
  const name = `${user.id}/${negocioId}-${Date.now()}`;
  const path = `${name}.jpg`;
  const bucket = supabase.storage.from('place-photos');
  const upload = await bucket.upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (upload.error) throw upload.error;
  // La chica va aparte: si falla, el recuadro usa la grande.
  try {
    const square = centerSquare(image.width, image.height);
    const mini = await manipulateAsync(image.uri, [{ crop: square }, { resize: { width: MINI_SIDE, height: MINI_SIDE } }], { compress: 0.8, format: SaveFormat.JPEG });
    await bucket.upload(`${name}-mini.jpg`, await new File(mini.uri).arrayBuffer(), { contentType: 'image/jpeg', upsert: true });
  } catch { /* se usa la grande */ }
  // `?v=` evita que el teléfono siga mostrando la foto anterior.
  const url = `${bucket.getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
  const { error } = await supabase.from('negocios').update({ foto_url: url }).eq('id', negocioId);
  if (error) throw error;
  const old = ownStoragePath((before.data as { foto_url?: string | null } | null)?.foto_url, 'place-photos', user.id);
  if (old) await bucket.remove([old, old.replace(/\.jpg$/, '-mini.jpg')]).catch(() => {});
  return url;
}

/** Quita la foto: la ficha vuelve a su foto de siempre. */
export async function removePlacePhoto(negocioId: string): Promise<void> {
  const { error } = await supabase.from('negocios').update({ foto_url: null }).eq('id', negocioId);
  if (error) throw error;
}
