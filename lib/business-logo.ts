import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import type * as ImagePicker from 'expo-image-picker';

import { pickPlacePhoto, type PlacePhotoSource } from './place-photo';
import { centerSquare } from './place-photo-url';
import { supabase } from './supabase';

// El logo del negocio (opcional, 28 nov 2026): solo sale en el recuadro de las
// listas. Se recorta cuadrado, se ve antes de guardar y se puede quitar. Sin
// logo se usa la foto del lugar y, si no hay, el dibujo de su tipo.

// Mínimo de Google para fotos de negocio (720 recomendado): más chico se ve borroso.
export const LOGO_MIN_PX = 250;
const LOGO_SIDE = 400;

export class LogoTooSmallError extends Error {}

/** Abre la cámara o Fotos con recorte cuadrado. Regresa null si la persona cancela. */
export async function pickBusinessLogo(source: PlacePhotoSource): Promise<ImagePicker.ImagePickerAsset | null> {
  const asset = await pickPlacePhoto(source, { allowsEditing: true, aspect: [1, 1] });
  if (asset && Math.min(asset.width ?? 0, asset.height ?? 0) < LOGO_MIN_PX) throw new LogoTooSmallError(String(LOGO_MIN_PX));
  return asset;
}

export type PreparedLogo = { uri: string; contentType: 'image/png' | 'image/jpeg' };

/**
 * El recuadro exacto que se verá: cuadrado, a 400 px. Un PNG se queda PNG
 * (puede traer fondo transparente); una foto de letrero va en JPEG, que pesa
 * unas seis veces menos en las listas.
 */
export async function prepareBusinessLogo(asset: Pick<ImagePicker.ImagePickerAsset, 'uri' | 'width' | 'height' | 'mimeType' | 'fileName'>): Promise<PreparedLogo> {
  const square = centerSquare(asset.width, asset.height);
  const needsCrop = square.width !== asset.width || square.height !== asset.height;
  const png = asset.mimeType === 'image/png' || /\.png$/i.test(asset.fileName ?? asset.uri);
  const image = await manipulateAsync(asset.uri, [
    ...(needsCrop ? [{ crop: square }] : []),
    { resize: { width: LOGO_SIDE, height: LOGO_SIDE } },
  ], png ? { format: SaveFormat.PNG } : { format: SaveFormat.JPEG, compress: 0.85 });
  return { uri: image.uri, contentType: png ? 'image/png' : 'image/jpeg' };
}

/** Sube el logo ya recortado y lo guarda en el negocio. Regresa la dirección pública. */
export async function uploadBusinessLogo(negocioId: string, logo: PreparedLogo): Promise<string> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('auth');
  const bytes = await new File(logo.uri).arrayBuffer();
  const bucket = supabase.storage.from('business-logos');
  // Sin extensión: cambiar de PNG a foto reemplaza el mismo archivo.
  const path = `${auth.user.id}/${negocioId}`;
  const upload = await bucket.upload(path, bytes, { contentType: logo.contentType, upsert: true });
  if (upload.error) throw upload.error;
  // `?v=` evita que el teléfono siga mostrando el logo anterior.
  const url = `${bucket.getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
  const { error } = await supabase.from('negocios').update({ logo_url: url }).eq('id', negocioId);
  if (error) throw error;
  return url;
}

/** Quita el logo: el recuadro vuelve a la foto o al dibujo. */
export async function removeBusinessLogo(negocioId: string): Promise<void> {
  const { error } = await supabase.from('negocios').update({ logo_url: null }).eq('id', negocioId);
  if (error) throw error;
}
