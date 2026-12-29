// La frase de los platillos, la misma en Hoy («Lo de hoy», «Tu menú») y en la fila de un lugar.

/** Dentro de la frase, «Sopa de fideo» va como «sopa de fideo»; lo que trae otras mayúsculas se queda. */
export const inSentence = (name: string) => (/^\p{Lu}[^\p{Lu}]*$/u.test(name) ? name.charAt(0).toLocaleLowerCase('es-MX') + name.slice(1) : name);

/** «Chiles en nogada, sopa de fideo y 2 más»: hasta tres por su nombre y, si hay más, cuántos. */
export function dishesLine(names: string[], total: number): string | undefined {
  const all = Math.max(total, names.length);
  if (!names.length) return undefined;
  const shown = all > names.length ? names.slice(0, Math.min(2, names.length)) : names.slice(0, 3);
  const parts = shown.map((name, index) => (index ? inSentence(name) : name));
  const rest = all - shown.length;
  if (rest > 0) return `${parts.join(', ')} y ${rest.toLocaleString('es-MX')} más`;
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`;
}
