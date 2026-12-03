import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat, type Action } from 'expo-image-manipulator';

import { centerSquare } from './place-photo-url';
import { supabase } from './supabase';

// Imagen del aviso especial (2 dic 2026; migración 20261203100000): cuadrada, de
// 1080 × 1080 px, como un post de Instagram. Si no viene cuadrada se recorta al centro;
// se sube a la carpeta de quien la sube (`notice-images/<cuenta>/<id>.jpg`) y el aviso
// la guarda con su ruta.
export const NOTICE_IMAGE_SIDE = 1080;

function randomId(): string {
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

/** Recorta, ajusta a 1080 y sube. Regresa la ruta que se manda con el aviso. */
export async function uploadNoticeImage(asset: { uri: string; width?: number; height?: number }): Promise<string> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Inicia sesión para subir la imagen.');
  const width = asset.width || NOTICE_IMAGE_SIDE;
  const height = asset.height || NOTICE_IMAGE_SIDE;
  const side = Math.min(NOTICE_IMAGE_SIDE, width, height);
  const actions: Action[] = [];
  if (width !== height) actions.push({ crop: centerSquare(width, height) });
  actions.push({ resize: { width: side, height: side } });
  const image = await manipulateAsync(asset.uri, actions, { compress: 0.82, format: SaveFormat.JPEG });
  const bytes = await new File(image.uri).arrayBuffer();
  const path = `${auth.user.id}/${randomId()}.jpg`;
  const { error } = await supabase.storage.from('notice-images').upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new Error('No pudimos subir la imagen. Revisa tu conexión e inténtalo de nuevo.');
  return path;
}
