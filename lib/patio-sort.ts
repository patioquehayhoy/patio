import { patioCardPrice } from './patio-card-info';
import type { Patio } from './patios';

export type PatioSortMode = 'recent' | 'rating' | 'az' | 'price' | 'distance';

/** Orders by the price the card shows: the middle of its menu without extremes, the menu price or what people spend (5 dic 2026). */
export function patioTypicalPrice(patio: Pick<Patio, 'price' | 'menu'> & Pick<Partial<Patio>, 'menuPrices'>): number | null {
  return patioCardPrice(patio).value;
}

/** Missing values last, preserving the original order for equal/unknown values. */
export function sortPatiosByMetric<T extends Patio>(patios: T[], metric: (patio: T) => number | null): T[] {
  return patios.map((patio, index) => ({ patio, index, value: metric(patio) }))
    .sort((a, b) => a.value === null ? (b.value === null ? a.index - b.index : 1)
      : b.value === null ? -1 : a.value - b.value || a.index - b.index)
    .map(({ patio }) => patio);
}
