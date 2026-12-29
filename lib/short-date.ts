// Una sola forma de fechar reseñas, respuestas, comentarios y sus fotos: «15 nov 2026».
export function shortDate(at: number | string | Date): string {
  return new Date(at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
}
