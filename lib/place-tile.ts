import { businessCategoryIcon, type CategoryIcon } from './business-category-icons';
import { placePhotoMini } from './place-photo-url';

// Qué va en el recuadro del lugar (28 nov 2026): el logo si lo subieron; si no,
// su foto; si no, el dibujo de su tipo. Nunca vacío. Reglas puras, con prueba.

export type PlaceTile =
  | { kind: 'logo' | 'photo'; uri: string }
  | { kind: 'icon'; icon: CategoryIcon };

/** De mejor a peor: si una imagen no abre, se muestra la siguiente. El último siempre es un dibujo. */
export function placeTileCandidates(patio: { categories: readonly string[]; logoUrl?: string | null; photoUrl?: string | null }): PlaceTile[] {
  const list: PlaceTile[] = [];
  if (patio.logoUrl) list.push({ kind: 'logo', uri: patio.logoUrl });
  if (patio.photoUrl) {
    const mini = placePhotoMini(patio.photoUrl);
    list.push({ kind: 'photo', uri: mini });
    // Las fotos subidas antes del 28 nov no tienen la chica.
    if (mini !== patio.photoUrl) list.push({ kind: 'photo', uri: patio.photoUrl });
  }
  list.push({ kind: 'icon', icon: placeIcon(patio.categories) });
  return list;
}

/** El dibujo del tipo; un tipo que Patio no conoce se queda con el pin (contrato 18 oct). */
export function placeIcon(categories: readonly string[]): CategoryIcon {
  for (const category of categories) {
    const icon = businessCategoryIcon(category);
    if (icon !== 'ellipsis-horizontal') return icon;
  }
  return 'location-outline';
}
