import { getDemoPatioStats } from '@/lib/patio-stats';
import type { FollowListPerson } from '@/lib/profile-privacy';
import { supabase } from '@/lib/supabase';
import { getDemoBusinessSnapshot } from './business-demo';

// Números públicos del negocio. Seguir un lugar es la fila de saved_patios;
// quién lo sigue es público, como en Instagram (decisión de Parco,
// 2026-11-02). Los «me gusta» no se muestran como número público.
export type BusinessStats = { saves: number; dishLikes: number; reviews: number };

// Lo último que se supo de cada lugar: la ficha abre con sus seguidores ya puestos y no se
// reacomoda cuando llegan (Parco, 22 dic 2026).
const known = new Map<string, BusinessStats | null>();

/**
 * Los números de un lugar sin esperar: los de ejemplo, o los últimos que se pidieron.
 * `undefined` si todavía no se saben.
 */
export function peekBusinessStats(negocioId: string): BusinessStats | null | undefined {
  const snapshot = getDemoBusinessSnapshot(negocioId);
  if (snapshot) return snapshot.stats;
  if (!/^[0-9a-f-]{36}$/i.test(negocioId)) {
    // Lugares de ejemplo (solo desarrollo): números sintéticos estables por
    // lugar para revisar la ficha completa sin datos reales.
    const demo = getDemoPatioStats(negocioId);
    return demo ? { saves: demo.followers, dishLikes: demo.dishLikes.length, reviews: demo.ratingCount } : null;
  }
  return known.get(negocioId);
}

export async function getBusinessStats(negocioId: string): Promise<BusinessStats | null> {
  if (!/^[0-9a-f-]{36}$/i.test(negocioId) || getDemoBusinessSnapshot(negocioId)) return peekBusinessStats(negocioId) ?? null;
  const { data, error } = await supabase.rpc('business_stats', { target: negocioId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  const stats = { saves: Number(row?.saves ?? 0), dishLikes: Number(row?.dish_likes ?? 0), reviews: Number(row?.reviews ?? 0) };
  known.set(negocioId, stats);
  return stats;
}

/** «128 seguidores»; «0 seguidores» también, como Instagram. */
export function businessStatsLabel(stats: BusinessStats | null): string {
  if (!stats) return '';
  return `${stats.saves} ${stats.saves === 1 ? 'seguidor' : 'seguidores'}`;
}

// Tablero del dueño: totales y los últimos 7 días. Solo responde al dueño.
export type BusinessInsights = { saves: number; savesWeek: number; dishLikes: number; dishLikesWeek: number };

export async function getBusinessInsights(negocioId: string): Promise<BusinessInsights | null> {
  const demo = getDemoBusinessSnapshot(negocioId);
  if (demo) return demo.insights;
  if (!/^[0-9a-f-]{36}$/i.test(negocioId)) return null;
  const { data, error } = await supabase.rpc('business_insights', { target: negocioId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return {
    saves: Number(row?.saves ?? 0),
    savesWeek: Number(row?.saves_week ?? 0),
    dishLikes: Number(row?.dish_likes ?? 0),
    dishLikesWeek: Number(row?.dish_likes_week ?? 0),
  };
}

export type DishLikeCount = { dishName: string; displayName: string; likes: number };

/** «Me gusta» por platillo, del que más tiene al que menos (nombre canónico). */
export async function getDishLikeCounts(negocioId: string): Promise<DishLikeCount[]> {
  const demo = getDemoBusinessSnapshot(negocioId);
  if (demo) return demo.dishes;
  if (!/^[0-9a-f-]{36}$/i.test(negocioId)) return [];
  const { data, error } = await supabase.rpc('business_dish_like_counts', { target: negocioId });
  if (error) throw error;
  return ((data ?? []) as any[]).map((row) => ({ dishName: row.dish_name, displayName: row.display_name, likes: Number(row.likes ?? 0) }));
}

/** Quién sigue a un lugar, del más reciente al más antiguo (público, como Instagram). */
export async function getPatioFollowers(negocioId: string): Promise<FollowListPerson[]> {
  const demo = getDemoBusinessSnapshot(negocioId);
  if (demo) return demo.followers;
  if (!/^[0-9a-f-]{36}$/i.test(negocioId)) return [];
  const { data, error } = await supabase.rpc('patio_followers', { target: negocioId });
  if (error) throw error;
  return ((data ?? []) as any[]).map((row) => ({
    userId: row.user_id, name: row.display_name, handle: row.handle || undefined, avatarUrl: row.avatar_url || undefined,
  }));
}
