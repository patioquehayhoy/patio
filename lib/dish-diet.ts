// Vegetariano automático (Parco, 5 dic 2026: «no le preguntes nada al
// fondero, nosotros tenemos que analizar la info automáticamente»). Patio lee
// cada platillo al guardarse el menú o la carta (supabase/functions/dish-diet)
// y deja lo vegetariano en `vegetarianos` del renglón, como pares exactos
// [nombre, descripción]. La hojita que el negocio ponga a mano manda sobre esa
// lectura. Sin dependencias para probarlo en Node.

/** Un platillo en `vegetarianos`: su texto exacto, sin espacios en las orillas (igual que dietPair en la función). */
export const dietPairKey = (nombre: string, descripcion = '') => `${nombre.trim()}\u0000${descripcion.trim()}`;

/** Lo que Patio leyó como vegetariano en un menú o una carta (columna `vegetarianos`). */
export function autoVegetarian(value: unknown): Set<string> {
  const keys = new Set<string>();
  if (!Array.isArray(value)) return keys;
  for (const pair of value) {
    if (Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string' && pair[0].trim()) {
      keys.add(dietPairKey(pair[0], pair[1]));
    }
  }
  return keys;
}

/** ¿Lleva la hojita? Lo que marcó el negocio manda; si no marcó nada, lo que leyó Patio. */
export function isVegetarian(dish: { nombre: string; descripcion?: string; vegetariano?: boolean }, auto?: Set<string>): boolean {
  if (typeof dish.vegetariano === 'boolean') return dish.vegetariano;
  return auto?.has(dietPairKey(dish.nombre, dish.descripcion ?? '')) ?? false;
}

/** ¿Tiene algún platillo vegetariano hoy o en su carta? (filtro del mapa) */
export function hasVegetarian(place: { menu?: { items: { vegetarian?: boolean }[] }[]; carta?: { items: { vegetarian?: boolean }[] }[] }): boolean {
  return [...(place.menu ?? []), ...(place.carta ?? [])].some((section) => section.items.some((item) => item.vegetarian === true));
}
