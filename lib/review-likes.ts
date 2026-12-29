import { withStorageLock } from './storage-queue';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from '@/lib/supabase';
import { serverLikeCounts } from './like-counts';
import { queueOutbox } from './sync-outbox';

const KEY = '@patio_review_likes';

// Mismo patrón que lib/dish-likes.ts: al momento en el teléfono (funciona
// sin cuenta) y al servidor por lib/sync-outbox.ts, para que el like cuente
// en lo que ve quien escribió la reseña aunque al tocarlo no hubiera red.
async function getLocalLiked(): Promise<Set<string>> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

async function setLocalLiked(liked: Set<string>): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(Array.from(liked)));
}

export async function getLikedReviewIds(reviewIds: string[]): Promise<Set<string>> {
  const liked = await getLocalLiked();
  return new Set(reviewIds.filter((id) => liked.has(id)));
}

export async function toggleReviewLike(reviewId: string): Promise<boolean> {
  return withStorageLock(KEY, async () => {
  const liked = await getLocalLiked();
  const wasLiked = liked.has(reviewId);
  if (wasLiked) liked.delete(reviewId); else liked.add(reviewId);
  await setLocalLiked(liked);

  await queueOutbox('reviewLike', { [reviewId]: !wasLiked }).catch(() => {});
  return !wasLiked;
  });
}

export async function getReviewLikeCounts(reviewIds: string[]): Promise<Record<string, number>> {
  if (!reviewIds.length) return {};
  const server = await serverLikeCounts('review_like_counts', reviewIds);
  if (server) return Object.fromEntries(server);
  const { data, error } = await supabase.from('review_likes').select('review_id').in('review_id', reviewIds);
  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const row of data as { review_id: string }[]) counts[row.review_id] = (counts[row.review_id] ?? 0) + 1;
  return counts;
}

export type MyReviewLikeEvent = {
  reviewId: string;
  fonditaId: string;
  fonditaName: string;
  authors: { name: string; avatarUrl?: string }[];
  daysAgo: number;
};

// Probar esta pantalla de verdad requiere una segunda identidad (alguien
// más liking tu reseña) — no hay forma honesta de simularlo con una sola
// cuenta. Mientras no haya esa segunda cuenta a mano, esto deja ver cómo se
// siente la interacción — mismo criterio que getDemoPatioStats en
// lib/patio-stats.ts (Fondero): determinista, nunca fuera de __DEV__.
const DEMO_FONDITAS = ['El Buen Sabor', 'Fonda Lupita', 'Antojitos Mary'];
const DEMO_LIKE_AUTHORS = ['Ana', 'Luis', 'Vale', 'Diego', 'Marisol'];

function seedHash(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash;
}

export function getDemoReviewLikeEvents(seed: string): MyReviewLikeEvent[] {
  if (!__DEV__) return [];
  const count = 1 + (seedHash(seed) % 3);
  return Array.from({ length: count }, (_, i) => {
    const h = seedHash(`${seed}-review-like-${i}`);
    const authorCount = 1 + (h % 3);
    const authors = [...new Set(Array.from({ length: authorCount }, (_, j) =>
      DEMO_LIKE_AUTHORS[seedHash(`${seed}-review-like-${i}-${j}`) % DEMO_LIKE_AUTHORS.length]
    ))];
    return {
      reviewId: `demo-${i}`,
      fonditaId: '',
      fonditaName: DEMO_FONDITAS[h % DEMO_FONDITAS.length],
      authors: authors.map((name) => ({ name })),
      daysAgo: h % 10,
    };
  });
}

// Para la pantalla de notificaciones del Foodie: reseñas propias que
// recibieron like de alguien más. Se fusiona por reseña+día (el like no
// trae contenido propio, mismo criterio que dish_likes en Actividad).
export async function getMyReviewLikeEvents(): Promise<MyReviewLikeEvent[]> {
  const { data: session, error: sessionError } = await supabase.auth.getSession();
  // Sin señal no es «sin sesión».
  if (sessionError && !session.session) throw sessionError;
  const me = session.session?.user.id;
  if (!me) return [];

  const { data: myReviews, error: reviewsError } = await supabase
    .from('reviews')
    .select('id,negocio_id,negocios(nombre)')
    .eq('user_id', me);
  if (reviewsError) throw reviewsError;
  if (!myReviews?.length) return [];
  const reviewIds = myReviews.map((row: any) => row.id);
  const fonditaByReview = new Map(myReviews.map((row: any) => [row.id, { id: row.negocio_id, name: row.negocios?.nombre ?? 'un Patio' }]));

  const { data: likes, error: likesError } = await supabase
    .from('review_likes')
    .select('review_id,user_id,created_at')
    .in('review_id', reviewIds)
    .neq('user_id', me)
    .order('created_at', { ascending: false });
  if (likesError) throw likesError;
  if (!likes?.length) return [];

  const likerIds = [...new Set(likes.map((row: any) => row.user_id))];
  const { data: profiles, error: profilesError } = await supabase.from('user_profiles').select('user_id,display_name,avatar_url').in('user_id', likerIds);
  if (profilesError) throw profilesError;
  const profilesById = new Map((profiles ?? []).map((profile: any) => [profile.user_id, profile]));

  const groups = new Map<string, { reviewId: string; latest: number; authors: { name: string; avatarUrl?: string }[] }>();
  for (const like of likes as any[]) {
    const profile: any = profilesById.get(like.user_id);
    const name = profile?.display_name?.trim();
    if (!name) continue;
    const ts = new Date(like.created_at).getTime();
    const groupKey = `${like.review_id}::${new Date(like.created_at).toDateString()}`;
    const existing = groups.get(groupKey);
    if (existing) {
      existing.authors.push({ name, avatarUrl: profile?.avatar_url || undefined });
      existing.latest = Math.max(existing.latest, ts);
    } else {
      groups.set(groupKey, { reviewId: like.review_id, latest: ts, authors: [{ name, avatarUrl: profile?.avatar_url || undefined }] });
    }
  }
  const now = Date.now();
  return Array.from(groups.values()).map((group) => {
    const fondita = fonditaByReview.get(group.reviewId);
    return {
      reviewId: group.reviewId,
      fonditaId: fondita?.id ?? '',
      fonditaName: fondita?.name ?? 'un Patio',
      authors: group.authors,
      daysAgo: Math.max(0, Math.floor((now - group.latest) / 86400000)),
    };
  });
}
