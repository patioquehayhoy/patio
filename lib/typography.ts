/**
 * Mantiene juntas las últimas palabras de un texto corto para evitar viudas
 * editoriales en títulos, subtítulos y ayudas. No usar en contenido editable.
 */
export function noWidow(text: string, words = 2): string {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= words) return parts.join('\u00A0');
  return [...parts.slice(0, -words), parts.slice(-words).join('\u00A0')].join(' ');
}

// Las que van con la palabra que sigue: artículos, preposiciones y conjunciones cortas.
const LEANS_FORWARD = new Set(['a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'por', 'sin', 'su', 'sus', 'tu', 'u', 'un', 'una', 'y']);

/**
 * Títulos grandes (Parco, 28 dic 2026), como en los titulares del periódico: ningún renglón
 * termina en «y», «de», «la»… y la última palabra nunca va sola. «Chochilocos de Neza Iztapalapa
 * y Antojitos de la Güera» parte en «… Iztapalapa / y Antojitos de la Güera». Solo en lo que se
 * lee, nunca en un campo que se escribe.
 */
export function headline(text: string): string {
  const words = noWidow(text).split(' ');
  return words.reduce((out, word, index) => {
    if (index === 0) return word;
    const previous = out.slice(out.lastIndexOf(' ') + 1).split('\u00A0').pop() ?? '';
    return `${out}${LEANS_FORWARD.has(previous.toLocaleLowerCase('es-MX')) ? '\u00A0' : ' '}${word}`;
  }, '');
}

/**
 * Texto con palabras clave en negrita: `{ b }` es un tramo en negrita; con `accent`, en el
 * color de acento («En vivo:» de «Qué tan lleno»).
 */
export type RichSegment = string | { b: string; accent?: boolean };

/**
 * noWidow() para texto con tramos en negrita: une las dos últimas palabras
 * aunque caigan en tramos distintos («su **horario**.»).
 * En títulos grandes (marca, flyers) no basta: si las dos palabras juntas no
 * caben en un renglón, se baja el tamaño en pasos en lugar de unirlas.
 */
export function noWidowSegments(segments: RichSegment[]): RichSegment[] {
  const out = segments.map((segment) => (typeof segment === 'string' ? segment : { ...segment }));
  for (let i = out.length - 1; i >= 0; i--) {
    const segment = out[i];
    const text = typeof segment === 'string' ? segment : segment.b;
    const index = text.lastIndexOf(' ');
    if (index < 0) continue;
    const joined = `${text.slice(0, index)} ${text.slice(index + 1)}`;
    out[i] = typeof segment === 'string' ? joined : { ...segment, b: joined };
    break;
  }
  return out;
}
