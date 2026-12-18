/**
 * Cerrar fichas encadenadas (Parco, 16 dic 2026, opción dos; Jev: 51 % vuelve así más rápido
 * al mapa y 47 % se anima a abrir más «Parecidos cerca»). «‹» regresa de una en una; jalar la
 * ficha hacia abajo cierra todas las que se abrieron seguidas, como Apple Maps, y deja el mapa,
 * la búsqueda o lo que estaba debajo de la primera.
 */
export const FICHA_ROUTE = 'patio/[id]';

/** Cuántas fichas seguidas hay arriba de la pila (la de hasta arriba incluida). */
export function fichasOnTop(routes: readonly { name: string }[] | undefined): number {
  if (!routes?.length) return 0;
  let count = 0;
  for (let index = routes.length - 1; index >= 0 && routes[index].name === FICHA_ROUTE; index -= 1) count += 1;
  return count;
}
