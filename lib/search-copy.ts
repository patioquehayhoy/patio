// Sin resultados, en el tono de barrio (Parco, 5 dic 2026): «Uy, por aquí no hay
// chilaquiles». Lo buscado se repite tal cual cuando es corto (hasta 3 palabras); una
// búsqueda larga («algo barato para desayunar cerca») no cabe en la frase.
// Sin dependencias nativas, para probarlo en Node.

// Lo buscado como se dice en la frase, o nada si es largo.
function said(query: string): string | null {
  const clean = (query ?? '').trim().replace(/\s+/g, ' ');
  if (!clean || clean.split(' ').length > 3 || clean.length > 28) return null;
  // «Chilaquiles» se lee como palabra («no hay chilaquiles»); «Fonda Lupita» es un nombre.
  return /^[A-ZÁÉÍÓÚÑ][^A-ZÁÉÍÓÚÑ]*$/.test(clean) ? clean.charAt(0).toLocaleLowerCase('es-MX') + clean.slice(1) : clean;
}

export function noResultsTitle(query: string): string {
  const words = said(query);
  return words ? `Uy, por aquí no hay ${words}` : 'Uy, por aquí no hay nada así';
}

/**
 * Con alguien en el buscador (24 dic 2026): lo que no hay en sus lugares. Sin texto, lo que
 * dejó fuera todo es un filtro o que sus lugares todavía no salen en Patio.
 */
export function noResultsInPerson(query: string, filtered: boolean): string {
  if (!(query ?? '').trim()) return filtered ? 'Uy, con estos filtros no queda ninguno de sus lugares' : 'Uy, sus lugares todavía no salen en Patio';
  const words = said(query);
  return words ? `Uy, en sus lugares no hay ${words}` : 'Uy, en sus lugares no hay nada así';
}

/** Debajo: cómo ver más. */
export function noResultsInPersonHint(query: string, filtered: boolean, name: string): string {
  return !(query ?? '').trim() && filtered ? 'Quita un filtro para ver todos sus lugares.' : `Quita a ${name} del buscador para buscar en todo el mapa.`;
}
