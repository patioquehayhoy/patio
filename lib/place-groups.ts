import { alphabeticalSections } from './library-index';
import { patioCardOpenState } from './patio-card-info';
import type { Patio } from './patios';

// Patios en grupos (28 nov 2026, Parco y Jev 85 %): primero lo que está abierto,
// luego lo cerrado y al final lo que no publica horario, cada grupo de la A a la
// Z. «Cerrado» solo se dice con horario completo: sin horario va aparte.

export type PlaceGroupKey = 'open' | 'closed' | 'unknown';
export type PlaceGroup<T> = { key: PlaceGroupKey; label: string; items: T[] };

const LABELS: Record<PlaceGroupKey, string> = { open: 'Abiertos ahora', closed: 'Cerrados ahora', unknown: 'Sin horario' };

export function groupByOpen<T extends Pick<Patio, 'name' | 'weeklyHours'>>(patios: readonly T[], now: Date = new Date()): PlaceGroup<T>[] {
  const buckets: Record<PlaceGroupKey, T[]> = { open: [], closed: [], unknown: [] };
  for (const patio of patios) {
    const state = patioCardOpenState(patio, now);
    buckets[state === true ? 'open' : state === false ? 'closed' : 'unknown'].push(patio);
  }
  return (['open', 'closed', 'unknown'] as const)
    .filter((key) => buckets[key].length > 0)
    .map((key) => ({ key, label: LABELS[key], items: alphabeticalSections(buckets[key]).flatMap((section) => section.items) }));
}
