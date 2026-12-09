// Sin resultados, en el tono de barrio (Parco, 5 dic 2026): «Uy, por aquí no hay
// chilaquiles». Lo buscado se repite tal cual cuando es corto (hasta 3 palabras); una
// búsqueda larga («algo barato para desayunar cerca») no cabe en la frase.
// Sin dependencias nativas, para probarlo en Node.

export function noResultsTitle(query: string): string {
  const clean = (query ?? '').trim().replace(/\s+/g, ' ');
  if (!clean || clean.split(' ').length > 3 || clean.length > 28) return 'Uy, por aquí no hay nada así';
  // «Chilaquiles» se lee como palabra («no hay chilaquiles»); «Fonda Lupita» es un nombre.
  const said = /^[A-ZÁÉÍÓÚÑ][^A-ZÁÉÍÓÚÑ]*$/.test(clean) ? clean.charAt(0).toLocaleLowerCase('es-MX') + clean.slice(1) : clean;
  return `Uy, por aquí no hay ${said}`;
}
