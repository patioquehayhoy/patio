// Qué hay hoy, en el aviso de un menú publicado (Parco, 5 dic 2026: el tono de barrio,
// «Doña Mary · ¡Ya hay menú! Hoy toca pozole rojo…»). Título = el lugar; cuerpo = «¡Ya hay
// menú!» y, si se puede, dos platillos de la sección con más platillos (los guisados de
// una comida corrida), sin bebidas, extras ni postres y sin lo que ya se acabó. Un nombre
// largo no se corta: se brinca. Sin dependencias de Deno, para probarlo en Node
// (scripts/tests/menu-teaser.test.cjs).

const SIDE = /^(bebidas?|aguas?|refrescos?|jugos?|licuados?|cervezas?|extras?|adicionales?|complementos?|guarnicion(es)?|acompanamientos?|tortillas?|salsas?|postres?)\b/;
const NAME_FIT = 36;

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

type Section = { side: boolean; dishes: string[] };

function sectionsOf(raw: unknown): Section[] {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? (raw as { secciones?: unknown }).secciones : null;
  if (!Array.isArray(list)) return [];
  return list.flatMap((item): Section[] => {
    if (!item || typeof item !== 'object') return [];
    const section = item as { nombre?: unknown; platillos?: unknown };
    const dishes = (Array.isArray(section.platillos) ? section.platillos : []).flatMap((dish): string[] => {
      if (typeof dish === 'string') return [dish.split(' / ')[0]];
      if (!dish || typeof dish !== 'object' || (dish as { agotado?: unknown }).agotado === true) return [];
      const name = (dish as { nombre?: unknown }).nombre;
      return typeof name === 'string' ? [name] : [];
    }).map((name) => name.trim().replace(/\s+/g, ' ')).filter((name) => name && name.length <= NAME_FIT);
    return dishes.length ? [{ side: SIDE.test(plain(typeof section.nombre === 'string' ? section.nombre : '')), dishes }] : [];
  });
}

/** «ENCHILADAS VERDES» → «enchiladas verdes»; «Pozole rojo» → «pozole rojo». */
function inSentence(name: string): string {
  if (name === name.toLocaleUpperCase('es-MX')) return name.toLocaleLowerCase('es-MX');
  return name.charAt(0).toLocaleLowerCase('es-MX') + name.slice(1);
}

/** «Hoy toca pozole rojo y enchiladas verdes.» · «Hoy toca pozole rojo, tinga y más.» · null. */
export function menuTeaser(secciones: unknown): string | null {
  const all = sectionsOf(secciones);
  const main = all.filter((section) => !section.side);
  const pool = main.length ? main : all;
  if (!pool.length) return null;
  const chosen = pool.reduce((best, section) => (section.dishes.length > best.dishes.length ? section : best));
  const names = chosen.dishes.slice(0, 2).map(inSentence);
  const more = chosen.dishes.length > 2 || all.some((section) => section !== chosen);
  if (names.length === 1) return more ? `Hoy toca ${names[0]} y más.` : `Hoy toca ${names[0]}.`;
  return more ? `Hoy toca ${names[0]}, ${names[1]} y más.` : `Hoy toca ${names[0]} y ${names[1]}.`;
}

/** El cuerpo del aviso de un menú publicado. */
export function publicationBody(secciones: unknown): string {
  const teaser = menuTeaser(secciones);
  return teaser ? `¡Ya hay menú! ${teaser}` : '¡Ya hay menú!';
}
