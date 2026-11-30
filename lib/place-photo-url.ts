// Fotos del lugar (bucket `place-photos`): la grande va en la ficha y la chica
// (`…-mini.jpg`) en el recuadro de las listas. Se suben juntas. Puro, para probar.

/** La foto chica de una foto del lugar; otra dirección se deja igual. */
export function placePhotoMini(url: string): string {
  return url.replace(/(\/place-photos\/[^/?]+\/)([^/?]+)\.jpg(\?.*)?$/, (_all, folder: string, name: string, query: string | undefined) => (
    name.endsWith('-mini') ? _all : `${folder}${name}-mini.jpg${query ?? ''}`
  ));
}

/** El cuadrado más grande al centro de una imagen: lo que se ve en el recuadro. */
export function centerSquare(width: number, height: number): { originX: number; originY: number; width: number; height: number } {
  const side = Math.max(1, Math.floor(Math.min(width, height)));
  return { originX: Math.floor((width - side) / 2), originY: Math.floor((height - side) / 2), width: side, height: side };
}
