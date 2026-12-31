import { PixelRatio } from 'react-native';

// Pedir la foto del tamaño en que se ve (31 dic 2026): un recuadro de 44 no baja una foto de 900.
// Solo Unsplash (las fotos de muestra) sabe cambiar de tamaño por la dirección; lo de Supabase
// queda igual (la foto chica del lugar ya es `…-mini.jpg`, lib/place-photo-url). Con prueba.

/** Pocos tamaños, para que la caché acierte entre pantallas. */
const BUCKETS = [128, 256, 512, 1080];

/**
 * @param points ancho en puntos al que se dibuja.
 * @param square para los recuadros: recorta cuadrado (si no, se conserva la proporción).
 */
export function sizedPhoto(url: string, points: number, square = false): string {
  if (!url.startsWith('https://images.unsplash.com/')) return url;
  const [base, query = ''] = url.split('?');
  const params = new Map(query.split('&').filter(Boolean).map((pair): [string, string] => {
    const [key, value = ''] = pair.split('=');
    return [key, value];
  }));
  const pixels = points * PixelRatio.get();
  const bucket = BUCKETS.find((size) => size >= pixels) ?? BUCKETS[BUCKETS.length - 1];
  const asked = Number(params.get('w')) || 0;
  const askedHeight = Number(params.get('h')) || 0;
  // Nunca más grande que lo que ya se pedía.
  const width = asked ? Math.min(asked, bucket) : bucket;
  if (square) params.set('h', String(width));
  else if (askedHeight && asked) params.set('h', String(Math.round(askedHeight * width / asked)));
  params.set('w', String(width));
  params.set('fit', 'crop');
  params.set('auto', 'format');
  params.set('q', '70');
  return `${base}?${[...params].map(([key, value]) => `${key}=${value}`).join('&')}`;
}
