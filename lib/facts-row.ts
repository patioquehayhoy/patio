/**
 * El renglón de datos de la ficha: horario a la izquierda, pagos al centro y «Abrió en» a
 * la derecha (Parco, 4 dic 2026). Aquí se decide cuánto mide cada uno.
 *
 * Los anchos se calculan y se dan fijos. Con `flex` y `minWidth` el teléfono no reparte
 * como el navegador: Yoga (iOS y Android) le suma a una columna flexible su mínimo y
 * luego su parte del espacio, así que el horario se comía el renglón y los pagos y el año
 * bajaban de renglón (QA de Parco en el iPhone, 18 dic 2026; en web se veía bien).
 *
 * Reglas, en orden:
 * - Nada se parte: ni el horario, ni los pagos, ni el año.
 * - Los pagos van al centro y miden al menos un tercio, a 8 de lo de los lados.
 * - Los lados se reparten lo que queda por igual; si el horario o el año piden más, se lo
 *   dan primero los lados y luego lo que le sobra al centro.
 * - Si los tres no caben en un renglón (letra grande), cada uno va en su renglón, como
 *   Apple en los tamaños de accesibilidad.
 */

/** Anchos naturales (sin partir), medidos con una copia invisible de cada dato. */
export type FactsNatural = {
  /** Ancho del renglón. */
  row: number;
  /** Reloj, horario y flecha. */
  hours: number;
  /** Los pagos y su flecha, sin el aire de los lados; 0 si no hay. */
  payments: number;
  /** Calendario y «Abrió en»; 0 si no hay. */
  year: number;
};

export type FactsLayout =
  | { mode: 'row'; hours: number; payments: number; year: number }
  | { mode: 'stack' };

/** Aire del centro a cada lado: lo de los lados nunca toca los pagos. */
export const FACTS_CENTER_GAP = 8;

export function factsLayout({ row, hours, payments, year }: FactsNatural): FactsLayout {
  const center = payments > 0 ? payments + FACTS_CENTER_GAP * 2 : 0;
  if (hours + center + year > row) return { mode: 'stack' };

  let middle = Math.max(row / 3, center);
  let left = (row - middle) / 2;
  let right = left;
  // El horario nunca se parte: toma del lado del año lo que le falte.
  if (left < hours) { right -= hours - left; left = hours; }
  // El año tampoco: toma lo que le sobre al horario y luego lo que le sobre al centro.
  if (right < year) {
    const fromLeft = Math.min(left - hours, year - right);
    left -= fromLeft; right += fromLeft;
  }
  if (right < year) {
    const fromMiddle = Math.min(middle - center, year - right);
    middle -= fromMiddle; right += fromMiddle;
  }
  return { mode: 'row', hours: left, payments: middle, year: row - left - middle };
}
