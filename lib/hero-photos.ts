import { Image } from 'expo-image';
import { Image as RNImage } from 'react-native';

// Fotos botánicas (flores, chiles…) de la ficha de un lugar sin foto propia. Se elige una de
// forma determinística por id para que cada lugar conserve siempre la misma.
export const HERO_PHOTOS: number[] = [
  require('../assets/hero/botanica-1.jpg'),
  require('../assets/hero/botanica-2.jpg'),
  require('../assets/hero/botanica-3.jpg'),
  require('../assets/hero/botanica-4.jpg'),
  require('../assets/hero/botanica-5.jpg'),
  require('../assets/hero/botanica-6.jpg'),
  require('../assets/hero/botanica-7.jpg'),
  require('../assets/hero/botanica-8.jpg'),
];

export function heroPhotoFor(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return HERO_PHOTOS[h % HERO_PHOTOS.length];
}

/**
 * Las ocho, a la caché antes de abrir una ficha. En desarrollo llegan por red desde Metro (en la
 * app publicada van dentro y no hay nada que bajar). No detiene el arranque.
 */
export function warmHeroPhotos() {
  // En la web (las capturas de diseño) `Image` no trae `resolveAssetSource`.
  if (typeof RNImage.resolveAssetSource !== 'function') return;
  const urls = HERO_PHOTOS.map((photo) => RNImage.resolveAssetSource(photo)?.uri).filter((uri): uri is string => !!uri && uri.startsWith('http'));
  if (urls.length) void Image.prefetch(urls, { cachePolicy: 'memory-disk' }).catch(() => {});
}
