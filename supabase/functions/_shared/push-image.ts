// La miniatura de un aviso (29 dic 2026): el de «menú de hoy» lleva la foto de un guisado y el
// de una promoción, su imagen. Va en `richContent.image` del Expo Push Service
// (https://docs.expo.dev/push-notifications/sending-notifications/): Android la enseña tal cual;
// iOS solo con una Notification Service Extension en la app. Sin ella, o en un teléfono que no
// la soporta, el aviso llega igual, con su texto. Solo se mandan fotos públicas de Patio, nunca
// una dirección de afuera. Sin dependencias de Deno, para probarlo en Node
// (scripts/tests/push-image.test.cjs).
import { menuPhotos } from './menu-teaser.ts';

const URL_MAX = 600;

/** `https://<proyecto>.supabase.co/storage/v1/object/public/<bucket>/` */
function publicPrefix(supabaseUrl: string, bucket: string): string | null {
  const base = (supabaseUrl || '').trim().replace(/\/+$/, '');
  return base.startsWith('https://') ? `${base}/storage/v1/object/public/${bucket}/` : null;
}

/** Una foto pública de ese bucket de Patio; cualquier otra cosa, null. */
export function storagePhoto(url: unknown, supabaseUrl: string, bucket: string): string | null {
  const prefix = publicPrefix(supabaseUrl, bucket);
  if (!prefix || typeof url !== 'string' || url.length > URL_MAX || !url.startsWith(prefix)) return null;
  const rest = url.slice(prefix.length);
  return rest && !rest.includes('..') && !/\s/.test(rest) ? url : null;
}

/**
 * La miniatura del aviso de un menú publicado: la primera foto de platillo del menú en el orden
 * de `menuPhotos` (la sección que el aviso nombra, luego las demás de comida, al final bebidas y
 * postres; sin lo agotado); si ningún platillo tiene foto, la foto del lugar; si tampoco, null.
 */
export function menuPushImage(secciones: unknown, placePhoto: unknown, supabaseUrl: string): string | null {
  for (const photo of menuPhotos(secciones)) {
    const valid = storagePhoto(photo, supabaseUrl, 'dish-photos');
    if (valid) return valid;
  }
  return storagePhoto(placePhoto, supabaseUrl, 'place-photos');
}

/** La imagen de una promoción (`notice-images/<cuenta>/<id>.jpg`, ya revisada al guardarla). */
export function noticePushImage(imagePath: unknown, supabaseUrl: string): string | null {
  if (typeof imagePath !== 'string' || !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/i.test(imagePath)) return null;
  const prefix = publicPrefix(supabaseUrl, 'notice-images');
  return prefix ? `${prefix}${imagePath}` : null;
}

/**
 * Lo que se agrega al mensaje de Expo. `mutableContent` deja que la extensión de iOS baje la
 * imagen; sin extensión, iOS lo ignora y enseña el texto. Sin imagen, nada.
 */
export function pushImageFields(image: string | null): { richContent?: { image: string }; mutableContent?: boolean } {
  return image ? { richContent: { image }, mutableContent: true } : {};
}
