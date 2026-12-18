import { supabase } from './supabase';

// Lo que dicen las reseñas (16 dic 2026; RPC `search_reviews`, migración 20261216100000):
// «atascado y barato» se vuelve «porciones grandes», «abundante», «buen precio» (la IA de
// search-intent) y aquí se cuenta cuántas reseñas de cada lugar lo dicen. Nunca decide si un
// lugar es bueno: solo junta lo que la gente ya escribió.
export type ReviewHit = { negocioId: string; matches: number; stars: number | null };

export async function searchReviews(terms: readonly string[]): Promise<Map<string, ReviewHit>> {
  const wanted = [...new Set(terms.map((term) => term.trim()).filter((term) => term && term.length <= 60))].slice(0, 8);
  if (!wanted.length) return new Map();
  try {
    const { data, error } = await supabase.rpc('search_reviews', { p_terms: wanted, p_limit: 60 });
    if (error || !Array.isArray(data)) return new Map();
    return new Map(data.flatMap((row: { negocio_id?: unknown; matches?: unknown; stars?: unknown }) => (
      typeof row.negocio_id === 'string'
        ? [[row.negocio_id, { negocioId: row.negocio_id, matches: Number(row.matches) || 0, stars: row.stars == null ? null : Number(row.stars) }] as const]
        : []
    )));
  } catch {
    return new Map();
  }
}

/** Sin red o sin IA: lo más común que se le pide a un lugar, con las palabras de las reseñas. */
export function localReviewTerms(normalized: string): string[] {
  const terms: string[] = [];
  if (/atascad|abundan|llenador|porcion|sirven bien/.test(normalized)) terms.push('porciones grandes', 'abundante', 'llenador');
  if (/barat|econom|buen precio|no tan caro/.test(normalized)) terms.push('barato', 'buen precio', 'económico');
  if (/rapid|de volada|prisa/.test(normalized)) terms.push('rápido', 'atienden rápido');
  if (/limpi/.test(normalized)) terms.push('limpio');
  if (/amable|atencion|trato/.test(normalized)) terms.push('amables', 'buena atención');
  return terms;
}
