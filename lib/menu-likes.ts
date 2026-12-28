import { dishKey, dishKeysOf } from '@/lib/dish-identity';

export type MenuDishLikes = { name: string; likes: number; today: number };

/**
 * Lo que más gusta de lo que sirves hoy (Parco, 28 dic 2026, docs/design/lo-que-gusta-2026-12-28.png): un «me gusta» es
 * uno por persona y platillo, para siempre, así que contar solo los de hoy casi nunca decía nada. Cada platillo del menú
 * de hoy suma todos los suyos, con todos sus nombres (como su corazón en la ficha), y aparte los nuevos de hoy.
 */
export function menuDishLikes(
  dishes: { nombre: string; antes?: string[] }[],
  totals: { name: string; likes: number }[],
  today: { name: string; likes: number }[],
): MenuDishLikes[] {
  const byKey = (rows: { name: string; likes: number }[]) => {
    const map = new Map<string, number>();
    rows.forEach((row) => map.set(dishKey(row.name), (map.get(dishKey(row.name)) ?? 0) + row.likes));
    return map;
  };
  const all = byKey(totals);
  const fresh = byKey(today);
  const seen = new Set<string>();
  const out: MenuDishLikes[] = [];
  for (const dish of dishes) {
    const name = dish.nombre.trim();
    if (!name || seen.has(dishKey(name))) continue;
    seen.add(dishKey(name));
    const keys = dishKeysOf({ name, aliases: dish.antes });
    const sum = (map: Map<string, number>) => keys.reduce((total, key) => total + (map.get(key) ?? 0), 0);
    const likes = sum(all);
    if (likes > 0) out.push({ name, likes, today: Math.min(sum(fresh), likes) });
  }
  return out.sort((a, b) => b.likes - a.likes || a.name.localeCompare(b.name, 'es'));
}
