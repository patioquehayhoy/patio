import { dishKey } from './dish-identity';
import { isDishPhotoUrl } from './dish-photo-url';
import type { MenuData, Platillo } from './menu-store';

// El platillo de un «me gusta» en Actividad (Parco y Jev, 22 dic 2026). Los «me gusta» se guardan
// por el nombre del platillo, así que se busca por su identidad (lib/dish-identity.ts) en los menús
// del negocio: su foto va a la derecha del renglón, como Instagram (87 % de los negocios entiende así
// más rápido de qué platillo se trata), y tocarlo lleva a la ficha en ese platillo si hoy está.

const dishesOf = (data?: MenuData | null): Platillo[] => (data?.secciones ?? []).flatMap((section) => section.platillos ?? []);
const keysOf = (dish: Platillo) => [dish.nombre, ...(dish.antes ?? [])].map(dishKey);

/** El platillo está en ese menú, con ese nombre o con uno de sus otros nombres. */
export function hasDish(data: MenuData | null | undefined, name: string): boolean {
  const key = dishKey(name);
  return dishesOf(data).some((dish) => keysOf(dish).includes(key));
}

/** Su foto: la del menú más reciente que la tenga (los menús van del más nuevo al más viejo). */
export function likedDishPhoto(name: string, sources: readonly (MenuData | null | undefined)[]): string | undefined {
  const key = dishKey(name);
  for (const data of sources) {
    const found = dishesOf(data).find((dish) => isDishPhotoUrl(dish.foto) && keysOf(dish).includes(key));
    if (found) return found.foto;
  }
  return undefined;
}
