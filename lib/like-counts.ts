import { supabase } from '@/lib/supabase';

/**
 * Cuántos «me gusta» tiene cada cosa, contados en el servidor: con perfiles privados, las filas
 * que llegan ya no son todas (migración 20261228140000). `null` si el servidor todavía no tiene
 * la función: quien llama cuenta las filas, como antes.
 */
export async function serverLikeCounts(
  fn: 'review_like_counts' | 'review_comment_like_counts' | 'notice_comment_like_counts',
  ids: string[],
): Promise<Map<string, number> | null> {
  try {
    const { data, error } = await supabase.rpc(fn, { p_ids: ids });
    if (error || !Array.isArray(data)) return null;
    return new Map((data as { id: string; likes: number | string }[]).map((row) => [row.id, Number(row.likes) || 0]));
  } catch {
    return null;
  }
}
