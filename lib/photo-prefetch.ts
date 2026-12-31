import { Image } from 'expo-image';
import { Dimensions } from 'react-native';

import { sizedPhoto } from './photo-size';
import { placeTileCandidates } from './place-tile';
import { Layout } from './theme';

// Las fotos se bajan antes de verse (31 dic 2026), a la misma medida con la que se dibujan para
// que acierten en la caché. Cada dirección, una sola vez; si falla, la pantalla la pide como siempre.

/** Tope de recuadros que se adelantan al llegar la lista de lugares. */
const TILE_LIMIT = 40;
const asked = new Set<string>();

function prefetch(urls: string[]) {
  const fresh = urls.filter((url) => url.startsWith('https://') && !asked.has(url));
  if (!fresh.length) return;
  fresh.forEach((url) => asked.add(url));
  void Image.prefetch(fresh, { cachePolicy: 'memory-disk' })
    // Sin red: que la próxima vez se vuelva a intentar.
    .then((done) => { if (!done) fresh.forEach((url) => asked.delete(url)); })
    .catch(() => fresh.forEach((url) => asked.delete(url)));
}

/** El recuadro de los primeros lugares de la lista. */
export function warmPlaceTiles(places: readonly Parameters<typeof placeTileCandidates>[0][]) {
  prefetch(places.slice(0, TILE_LIMIT).flatMap((place) => {
    const first = placeTileCandidates(place)[0];
    return first.kind === 'icon' ? [] : [sizedPhoto(first.uri, Layout.tile, true)];
  }));
}

/** La foto grande de la ficha, en cuanto se toca la fila. */
export function warmPlaceHero(photoUrl: string | undefined) {
  if (photoUrl) prefetch([sizedPhoto(photoUrl, Dimensions.get('window').width)]);
}
