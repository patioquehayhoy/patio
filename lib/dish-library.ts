import { dishKey } from './dish-identity';
import { isCartaHeading } from './menu-carta';
import type { MenuData, Platillo, Seccion } from './menu-store';

// «Lo de hoy» como recetario (Parco, 20 dic 2026; Jev: 54 % lo hace más rápido a diario, 84 % en
// carta fija; Square y Uber Eats arman el menú con artículos de su biblioteca):
// docs/HOY_NEGOCIO_2026-12-20.md. Los platillos salen de los menús que el negocio ya publicó, sin
// capturar nada nuevo. Se junta por la identidad del platillo (`dishKey`) y por el nombre de la
// sección; lo de la última vez llega palomeado y nunca se publica sin pasar por aquí.

export type LibraryMenu = { fecha: string; published?: boolean; secciones: MenuData };

export type LibraryDish = {
  key: string;
  /** El platillo como se escribió la última vez (nombre, descripción, precio y foto). */
  dish: Platillo;
  /** En cuántos menús salió. */
  times: number;
  /** El último día que salió. */
  lastDay: string;
};

export type LibrarySection = { key: string; nombre: string; precio: string; dishes: LibraryDish[] };

export type DishLibrary = {
  sections: LibrarySection[];
  /** Lo de la última vez (o lo de hoy si ya se publicó): llega palomeado. */
  checked: string[];
  /** El menú del que se parte: sus precios y su «Incluye…» se conservan al publicar. */
  base: { fecha: string; data: MenuData } | null;
};

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const sectionKey = (nombre: string) => plain(nombre) || '·';
const hasName = (dish: Platillo) => !!dish.nombre.trim();

/** Solo lo de hoy de un menú: sin la carta, que se guarda aparte y se ve siempre. */
function todaySections(data: MenuData): Seccion[] {
  const out: Seccion[] = [];
  for (const section of data.secciones) {
    if (section.carta || isCartaHeading(section.nombre)) break;
    out.push(section);
  }
  return out;
}

/**
 * Tus platillos, por sección: primero las secciones del menú del que partes, en su orden; luego
 * las que solo salen en menús de antes. Dentro de cada una, lo palomeado en su orden y después lo
 * demás, de lo que más haces a lo que menos.
 */
export function buildDishLibrary(menus: LibraryMenu[], today: string): DishLibrary {
  const past = menus.filter((menu) => menu.fecha <= today).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const base = past.find((menu) => menu.published) ?? past[0] ?? null;
  const sections = new Map<string, LibrarySection>();
  const seen = new Map<string, LibraryDish>();
  const checked: string[] = [];
  const add = (menu: LibraryMenu, isBase: boolean) => {
    const counted = new Set<string>();
    for (const section of todaySections(menu.secciones)) {
      const sKey = sectionKey(section.nombre);
      let target = sections.get(sKey);
      if (!target) {
        target = { key: sKey, nombre: section.nombre, precio: section.precio, dishes: [] };
        sections.set(sKey, target);
      }
      for (const dish of section.platillos.filter(hasName)) {
        const key = dishKey(dish.nombre) || plain(dish.nombre);
        if (counted.has(key)) continue;
        counted.add(key);
        const known = seen.get(key);
        if (known) { known.times += 1; continue; }
        const { agotado: _out, ...clean } = dish;
        const entry: LibraryDish = { key, dish: clean, times: 1, lastDay: menu.fecha };
        seen.set(key, entry);
        target.dishes.push(entry);
        if (isBase) checked.push(key);
      }
    }
  };
  if (base) add(base, true);
  for (const menu of past) if (menu !== base) add(menu, false);
  const on = new Set(checked);
  const order = (list: LibraryDish[]) => [
    ...list.filter((entry) => on.has(entry.key)),
    ...list.filter((entry) => !on.has(entry.key)).sort((a, b) => b.times - a.times || b.lastDay.localeCompare(a.lastDay)),
  ];
  return {
    sections: [...sections.values()].filter((section) => section.dishes.length).map((section) => ({ ...section, dishes: order(section.dishes) })),
    checked,
    base: base ? { fecha: base.fecha, data: base.secciones } : null,
  };
}

/** El menú que se publica: las secciones con algo palomeado, cada platillo como se escribió la última vez. */
export function menuFromLibrary(library: DishLibrary, checked: Set<string>, makeId: () => string): MenuData {
  const secciones: Seccion[] = library.sections
    .map((section) => ({
      id: makeId(),
      nombre: section.nombre,
      precio: section.precio,
      platillos: section.dishes.filter((entry) => checked.has(entry.key)).map((entry) => ({ ...entry.dish, id: makeId() })),
    }))
    .filter((section) => section.platillos.length);
  const base = library.base?.data;
  return {
    ...(base?.precios?.length ? { precios: base.precios } : {}),
    ...(base?.incluye ? { incluye: base.incluye } : {}),
    secciones,
  };
}

const DAYS_AGO = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00`) - Date.parse(`${from}T12:00:00`)) / 86_400_000);

/** «La hiciste 31 veces» o, si hace mucho que no sale, «La última vez, hace 9 días». */
export function dishHistoryLine(entry: LibraryDish, today: string): string {
  const ago = DAYS_AGO(entry.lastDay, today);
  if (entry.times > 1 && ago <= 7) return `Salió ${entry.times} veces`;
  if (ago <= 0) return 'Hoy';
  if (ago === 1) return 'La última vez, ayer';
  if (ago < 14) return `La última vez, hace ${ago} días`;
  return `La última vez, hace ${Math.round(ago / 7)} semanas`;
}
