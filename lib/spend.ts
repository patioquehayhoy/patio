// Cuánto se gasta por persona (Parco, 5 dic 2026: el precio en dos tiempos). Desde el primer
// día, el precio sale del menú («Menú $85» o «$24–38»); cuando 5 reseñas dicen cuánto
// gastaron, el lugar dice «$100–200 por persona», el rango que más se reporta, como Google
// Maps. Al reseñar, la pregunta es opcional y de un toque: «¿Cuánto gastaste por persona?».
// En la base, `reviews.gasto_por_persona` del 1 al 4 y `place_spend` (migración
// 20261205100000), que solo entrega lugares con 5 reportes o más.
// Sin dependencias nativas, para probarlo en Node.

export type SpendBucket = 1 | 2 | 3 | 4;

export const SPEND_MIN_REPORTS = 5;

export const SPEND_OPTIONS: readonly { value: SpendBucket; label: string; spoken: string }[] = [
  { value: 1, label: 'Hasta $100', spoken: 'Hasta 100 pesos' },
  { value: 2, label: '$100–200', spoken: 'De 100 a 200 pesos' },
  { value: 3, label: '$200–400', spoken: 'De 200 a 400 pesos' },
  { value: 4, label: 'Más de $400', spoken: 'Más de 400 pesos' },
];

/** Para ordenar por precio junto a los precios del menú: un número dentro de cada rango. */
const SPEND_VALUE: Record<SpendBucket, number> = { 1: 80, 2: 150, 3: 300, 4: 500 };

export type PlaceSpend = { bucket: SpendBucket; reports: number };

export function isSpendBucket(value: unknown): value is SpendBucket {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

/**
 * De cuántas reseñas dijeron cada rango, el que más se reporta (si empatan, el más barato:
 * nunca asustar de más). null con menos de 5 reportes.
 */
export function placeSpend(counts: readonly number[]): PlaceSpend | null {
  const clean = [0, 1, 2, 3].map((index) => Math.max(0, Math.floor(Number(counts[index]) || 0)));
  const reports = clean.reduce((sum, count) => sum + count, 0);
  if (reports < SPEND_MIN_REPORTS) return null;
  const top = clean.indexOf(Math.max(...clean));
  return { bucket: (top + 1) as SpendBucket, reports };
}

const NBSP = ' ';

/** «$100–200 por persona» · «Hasta $100 por persona» · «Más de $400 por persona». */
export function spendLabel(bucket: SpendBucket): string {
  return `${SPEND_OPTIONS[bucket - 1].label.replace(/ /g, NBSP)} por${NBSP}persona`;
}

/** En la columna angosta del precio: solo el rango. */
export function spendShortLabel(bucket: SpendBucket): string {
  return SPEND_OPTIONS[bucket - 1].label.replace(/ /g, NBSP);
}

export function spendSpoken(spend: PlaceSpend): string {
  return `${SPEND_OPTIONS[spend.bucket - 1].spoken} por persona, según ${spend.reports} reseñas`;
}

export function spendValue(bucket: SpendBucket): number {
  return SPEND_VALUE[bucket];
}
