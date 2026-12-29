import { alphabeticalSections } from './library-index';
import { patioTodayLine, type PatioTodayKind } from './patio-card-info';
import type { Patio } from './patios';

// Patios en grupos por lo que hay hoy (still docs/design/que-hay-hoy-2026-12-28.png): primero quien
// ya publicó su menú, luego la carta, quien no ha publicado y al final quien hoy no abre. Cada grupo
// de la A a la Z.

export type PlaceGroupKey = PatioTodayKind;
export type PlaceGroup<T> = { key: PlaceGroupKey; label: string; items: T[] };

const ORDER: readonly PlaceGroupKey[] = ['menu', 'carta', 'none', 'closed'];
const LABELS: Record<PlaceGroupKey, string> = { menu: 'Con menú hoy', carta: 'Con carta', none: 'Todavía sin publicar', closed: 'Hoy no abren' };

type Today = Pick<Patio, 'menu' | 'weeklyHours' | 'hasTodayMenu'>;

export function groupByToday<T extends Today & Pick<Patio, 'name'>>(patios: readonly T[], now: Date = new Date()): PlaceGroup<T>[] {
  const buckets: Record<PlaceGroupKey, T[]> = { menu: [], carta: [], none: [], closed: [] };
  for (const patio of patios) buckets[patioTodayLine(patio, now).kind].push(patio);
  return ORDER
    .filter((key) => buckets[key].length > 0)
    .map((key) => ({ key, label: LABELS[key], items: alphabeticalSections(buckets[key]).flatMap((section) => section.items) }));
}

/** El mismo orden sin grupos, para los resultados del Mapa: dentro de cada uno se conserva el que traían. */
export function sortByToday<T>(items: readonly T[], patioOf: (item: T) => Today, now: Date = new Date()): T[] {
  return items.map((item) => ({ item, rank: ORDER.indexOf(patioTodayLine(patioOf(item), now).kind) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}
