// Una cuenta corta, igual en toda la app (22 dic 2026): las reseñas de un lugar en su tarjeta y los
// «me gusta» de un platillo debajo de su corazón. 7 · 412 · 1.3k · 12.5k · 125.3k · 1.2M.
export function compactCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(count);
}
