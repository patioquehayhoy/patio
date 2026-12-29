// Qué hay hoy, en el aviso de un menú publicado (Parco, 5 dic 2026: el tono de barrio,
// «Doña Mary · ¡Ya hay menú! Hoy toca pozole rojo…»). Título = el lugar; cuerpo = «¡Ya hay
// menú!» y, si se puede, dos platillos de la sección con más platillos (los guisados de
// una comida corrida), sin bebidas, extras ni postres y sin lo que ya se acabó. Un nombre
// largo no se corta: se brinca. Sin dependencias de Deno, para probarlo en Node
// (scripts/tests/menu-teaser.test.cjs).

const SIDE = /^(bebidas?|aguas?|refrescos?|jugos?|licuados?|cervezas?|extras?|adicionales?|complementos?|guarnicion(es)?|acompanamientos?|tortillas?|salsas?|postres?)\b/;
const NAME_FIT = 36;

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

// `photos`: las fotos de sus platillos que siguen a la venta, en el orden del menú (la miniatura
// del aviso, _shared/push-image.ts). No dependen del largo del nombre.
type Section = { side: boolean; dishes: string[]; photos: string[] };

function sectionsOf(raw: unknown): Section[] {
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? (raw as { secciones?: unknown }).secciones : null;
  if (!Array.isArray(list)) return [];
  return list.flatMap((item): Section[] => {
    if (!item || typeof item !== 'object') return [];
    const section = item as { nombre?: unknown; platillos?: unknown };
    const platillos = Array.isArray(section.platillos) ? section.platillos : [];
    const onSale = platillos.filter((dish) => typeof dish === 'string' || (!!dish && typeof dish === 'object' && (dish as { agotado?: unknown }).agotado !== true));
    const dishes = onSale.flatMap((dish): string[] => {
      if (typeof dish === 'string') return [dish.split(' / ')[0]];
      const name = (dish as { nombre?: unknown }).nombre;
      return typeof name === 'string' ? [name] : [];
    }).map((name) => name.trim().replace(/\s+/g, ' ')).filter((name) => name && name.length <= NAME_FIT);
    const photos = onSale.flatMap((dish): string[] => {
      const photo = typeof dish === 'object' ? (dish as { foto?: unknown }).foto : null;
      return typeof photo === 'string' && photo ? [photo] : [];
    });
    return dishes.length || photos.length
      ? [{ side: SIDE.test(plain(typeof section.nombre === 'string' ? section.nombre : '')), dishes, photos }]
      : [];
  });
}

/** La sección que el aviso nombra: la que tiene más platillos, sin bebidas ni postres si hay otra. */
function teaserSection(all: Section[]): Section | null {
  const named = all.filter((section) => section.dishes.length);
  const main = named.filter((section) => !section.side);
  const pool = main.length ? main : named;
  if (!pool.length) return null;
  return pool.reduce((best, section) => (section.dishes.length > best.dishes.length ? section : best));
}

/** «ENCHILADAS VERDES» → «enchiladas verdes»; «Pozole rojo» → «pozole rojo». */
function inSentence(name: string): string {
  if (name === name.toLocaleUpperCase('es-MX')) return name.toLocaleLowerCase('es-MX');
  return name.charAt(0).toLocaleLowerCase('es-MX') + name.slice(1);
}

/** «Hoy toca pozole rojo y enchiladas verdes.» · «Hoy toca pozole rojo, tinga y más.» · null. */
export function menuTeaser(secciones: unknown): string | null {
  const all = sectionsOf(secciones).filter((section) => section.dishes.length);
  const chosen = teaserSection(all);
  if (!chosen) return null;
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

/**
 * Las fotos de platillos del menú, de la que más conviene a la que menos (sin validar la
 * dirección: eso lo hace _shared/push-image.ts). Primero la sección que el aviso nombra («Hoy
 * toca pozole rojo…»), en su orden, para que la foto vaya con el texto; luego las demás
 * secciones de comida en el orden del menú y al final bebidas, extras y postres. Lo que ya se
 * acabó no cuenta.
 */
export function menuPhotos(secciones: unknown): string[] {
  const all = sectionsOf(secciones);
  const chosen = teaserSection(all);
  const ordered = [
    ...(chosen ? [chosen] : []),
    ...all.filter((section) => section !== chosen && !section.side),
    ...all.filter((section) => section !== chosen && section.side),
  ];
  return ordered.flatMap((section) => section.photos);
}
