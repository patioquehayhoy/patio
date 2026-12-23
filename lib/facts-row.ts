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
 * - La palabra de los pagos va en el centro exacto de la ficha y su flecha cuelga a la derecha
 *   (Parco, 23 dic 2026, `docs/design/pagos-al-centro-2026-12-22.png`): antes se centraba junto
 *   con su flecha y «Transferencia ⌄» quedaba 8 a la izquierda. A 8 de lo de los lados.
 * - Si el horario o el año no le dejan su centro exacto, se corre lo mínimo (medio punto en un SE
 *   con lo más largo); sin pagos, el centro guarda su tercio.
 * - Si los tres no caben en un renglón (letra grande), cada uno va en su renglón, como
 *   Apple en los tamaños de accesibilidad.
 */

/** Anchos naturales (sin partir), medidos con una copia invisible de cada dato. */
export type FactsNatural = {
  /** Ancho del renglón. */
  row: number;
  /** Reloj, horario y flecha. */
  hours: number;
  /** La palabra de los pagos, sin su flecha ni el aire de los lados; 0 si no hay. */
  payments: number;
  /** Lo que cuelga a la derecha de la palabra: la flecha y su aire (`FACTS_CHEVRON`), o 0. */
  chevron?: number;
  /** Calendario y «Abrió en»; 0 si no hay. */
  year: number;
};

export type FactsLayout =
  | { mode: 'row'; hours: number; payments: number; year: number }
  | { mode: 'stack' };

/** Aire del centro a cada lado: lo de los lados nunca toca los pagos. */
export const FACTS_CENTER_GAP = 8;

/** La flecha de los pagos (12) y su aire (4), colgando a la derecha de la palabra. */
export const FACTS_CHEVRON = 16;

export function factsLayout({ row, hours, payments, chevron = 0, year }: FactsNatural): FactsLayout {
  if (payments > 0) {
    // La columna de los pagos: 8, la palabra, la flecha y 8. Su lugar ideal deja la palabra en el
    // centro exacto; el horario la empuja a la derecha y el año a la izquierda, lo mínimo.
    const middle = payments + chevron + FACTS_CENTER_GAP * 2;
    const most = row - middle - year;
    if (hours > most) return { mode: 'stack' };
    const left = Math.min(Math.max(row / 2 - payments / 2 - FACTS_CENTER_GAP, hours), most);
    return { mode: 'row', hours: left, payments: middle, year: row - left - middle };
  }

  // Sin pagos, el centro vacío guarda su tercio y el horario no se mueve.
  if (hours + year > row) return { mode: 'stack' };
  let middle = row / 3;
  let left = middle;
  let right = middle;
  // El horario nunca se parte: toma del lado del año lo que le falte.
  if (left < hours) { right -= hours - left; left = hours; }
  // El año tampoco: toma lo que le sobre al horario y luego el centro.
  if (right < year) {
    const fromLeft = Math.min(left - hours, year - right);
    left -= fromLeft; right += fromLeft;
  }
  if (right < year) { middle -= year - right; right = year; }
  return { mode: 'row', hours: left, payments: middle, year: row - left - middle };
}
