// Las letras del índice de iOS en español (UILocalizedIndexedCollation, es-MX): sin Ñ; lo
// que empieza con Ñ va en la N (Parco, 18 dic 2026: igual que iOS).
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#';
const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

export function libraryInitial(name: string): string {
  const first = [...name.trim().normalize('NFC').toLocaleUpperCase('es')][0] ?? '';
  const plain = first.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return /^[A-Z]$/.test(plain) ? plain : '#';
}

export function alphabeticalSections<T extends { name: string }>(items: readonly T[]): { letter: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const letter = libraryInitial(item.name);
    const group = groups.get(letter) ?? [];
    group.push(item);
    groups.set(letter, group);
  }
  return [...groups].sort(([a], [b]) => ALPHABET.indexOf(a) - ALPHABET.indexOf(b))
    .map(([letter, group]) => ({ letter, items: group.sort((a, b) => collator.compare(a.name, b.name)) }));
}

export function indexAtPosition(y: number, height: number, count: number): number {
  if (height <= 0 || count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor(y / height * count)));
}

/** Lo que la lista le deja a las letras: 16, el ancho del índice de iPhone en el kit oficial de iOS 27. */
export const ALPHABET_RAIL = 16;

/** Las letras van todas, haya o no lugares con ellas, como el índice de iOS (Parco, 18 dic 2026). */
export const INDEX_LETTERS: readonly string[] = [...ALPHABET];

/** La sección a la que lleva una letra: la suya, si no la siguiente que sí hay y, al final, la última. */
export function sectionForLetter(letter: string, existing: readonly string[]): string | undefined {
  const at = ALPHABET.indexOf(letter);
  return existing.find((one) => ALPHABET.indexOf(one) >= at) ?? existing[existing.length - 1];
}

/** La barra de letras sale con 20 lugares o más: Patios y «Elegir lugares». */
export function showsAlphabetIndex(count: number): boolean {
  return count >= 20;
}

/** La letra en la que va la lista: la última que ya empezó (con 8 de holgura); hasta abajo, la última. */
export function letterAtScroll(starts: Readonly<Record<string, number>>, letters: readonly string[], y: number, atEnd: boolean): string | undefined {
  if (atEnd) return letters[letters.length - 1];
  return [...letters].reverse().find((letter) => (starts[letter] ?? Infinity) <= y + 8);
}
