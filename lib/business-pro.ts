import { canonicalDishName } from '@/lib/menu-store';
import { isNewBusinessDemo } from './dev-new-business';
import { demoNoticeCommentCount } from '@/lib/notice-comments';
import { getLikedNotices } from '@/lib/notice-likes';
import { supabase } from '@/lib/supabase';

// Herramientas de Pro (migración 20261102120000_business_pro.sql): avisos
// especiales, platillo destacado y cuándo hay más interés. El servidor decide
// quién tiene Pro; la app solo lo lee.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAYS = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

export type ProStatus = { proUntil: Date | null; noticesLeft: number };

/** Solo responde al dueño; null si no se pudo leer. */
export async function getProStatus(negocioId: string): Promise<ProStatus | null> {
  if (!UUID.test(negocioId)) return null;
  const { data, error } = await supabase.rpc('business_pro_status', { target: negocioId });
  if (error) return null;
  const row = Array.isArray(data) ? data[0] : data;
  return { proUntil: row?.pro_until ? new Date(row.pro_until) : null, noticesLeft: Number(row?.notices_left ?? 0) };
}

/**
 * La promoción en dos partes (7 dic 2026): `text`, el renglón (40) que llega en la notificación;
 * `details`, opcionales (140), solo para la ficha. Lo que pasa, el servidor lo rechaza (422).
 */
export async function sendSpecialNotice(negocioId: string, text: string, imagePath: string | null = null, details: string | null = null): Promise<void> {
  const { error } = await supabase.functions.invoke('send-special-notice', {
    body: { fonditaId: negocioId, text, ...(details ? { details } : {}), ...(imagePath ? { imagePath } : {}) },
  });
  if (!error) return;
  const context = 'context' in error ? (error as { context?: unknown }).context : null;
  if (context instanceof Response && [400, 402, 422, 429].includes(context.status)) {
    const body = await context.clone().json().catch(() => null);
    if (typeof body?.error === 'string' && body.error.trim()) throw new Error(body.error.slice(0, 200));
  }
  throw new Error('No pudimos enviar el aviso. Inténtalo otra vez.');
}

/** El día y la hora con más seguidores nuevos y «me gusta» de los últimos 90 días. */
export async function getPeakTime(negocioId: string): Promise<{ day: string; hour: number } | null> {
  if (!UUID.test(negocioId)) return null;
  const { data, error } = await supabase.rpc('business_peak_times', { target: negocioId });
  if (error || !Array.isArray(data) || !data.length) return null;
  const byDay = new Map<number, number>();
  const byHour = new Map<number, number>();
  for (const row of data as { weekday: number; hour_of_day: number; signals: number }[]) {
    byDay.set(row.weekday, (byDay.get(row.weekday) ?? 0) + Number(row.signals));
    byHour.set(row.hour_of_day, (byHour.get(row.hour_of_day) ?? 0) + Number(row.signals));
  }
  const top = (map: Map<number, number>) => [...map.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
  return { day: DAYS[top(byDay)], hour: top(byHour) };
}

export async function setFeaturedDish(negocioId: string, dishName: string | null): Promise<void> {
  const { error } = await supabase.from('negocios')
    .update({ featured_dish: dishName ? canonicalDishName(dishName) : null }).eq('id', negocioId);
  if (error) throw new Error('No pudimos guardar el platillo destacado.');
}

export type PatioNotice = {
  /** El renglón (40): lo único que llega en la notificación y en el resumen. */
  body: string;
  createdAt: Date;
  kind?: 'promo' | 'operation' | 'fresh';
  image?: string | null;
  /** Detalles de la promoción (opcionales, hasta 140, 7 dic 2026): solo en la ficha. */
  details?: string | null;
  /** Para darle «me gusta» (solo avisos especiales). */
  id?: string;
  likes?: number;
  liked?: boolean;
  comments?: number;
};
export type PatioHighlights = { featuredDish: string | null; notice: PatioNotice | null };

/** La imagen del aviso (bucket público `notice-images`); en desarrollo puede ser la foto local. */
export function noticeImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^(https?|file|blob|data):/.test(path)) return path;
  return supabase.storage.from('notice-images').getPublicUrl(path).data.publicUrl;
}

// Mi Patio de ejemplo (desarrollo, sin cuenta): el último aviso «enviado» se ve en la
// ficha, para probar de punta a punta qué pasa al avisar.
let demoOwnNotice: PatioNotice | null = null;
export function setDemoOwnNotice(notice: PatioNotice) { demoOwnNotice = { id: `demo-own-${notice.createdAt.getTime()}`, likes: 0, ...notice }; }
// Mientras no mandes otra, ya trae una promoción de hace dos horas con sus «me gusta» y su
// conversación (Parco, 21 dic 2026: «como si ya tuviera muchas visitas, likes y comentarios»).
export const DEMO_BUSINESS_PROMO_ID = 'demo-own-promo';
const demoBusinessPromo = (): PatioNotice => ({
  id: DEMO_BUSINESS_PROMO_ID,
  kind: 'promo',
  body: 'Agua de jamaica gratis con tu comida',
  details: 'De 1 a 4 de la tarde, con cualquier comida corrida. Una por persona.',
  image: 'https://images.unsplash.com/photo-1534352956036-cd81e27dd615?w=1080&q=75',
  createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  likes: 186,
});
/** La promoción de ejemplo para Actividad y si sigue en la ficha (la tapa un aviso que mandes). */
export function getDemoBusinessPromo(): { notice: PatioNotice; onFicha: boolean } {
  return { notice: demoBusinessPromo(), onFicha: !demoOwnNotice };
}

// Lo que este teléfono ya likeó cuenta aunque no haya cuenta (como los platillos).
async function withMyLike(notice: PatioNotice | null): Promise<PatioNotice | null> {
  if (!notice?.id || notice.kind !== 'promo') return notice;
  const local = (await getLikedNotices()).has(notice.id);
  if (!local || notice.liked) return notice;
  return { ...notice, liked: true, likes: (notice.likes ?? 0) + 1 };
}

/** Lo que Pro agrega a la ficha pública: platillo destacado y aviso de las últimas 24 horas. */
export async function getPatioHighlights(negocioId: string): Promise<PatioHighlights> {
  // Lugares «Dev» en desarrollo: aviso especial y platillo recomendado.
  if (typeof __DEV__ !== 'undefined' && __DEV__ && negocioId.startsWith('demo-dev-')) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { demoHighlights } = require('./demo') as typeof import('./demo');
    const demo = demoHighlights(negocioId);
    return {
      featuredDish: demo?.featuredDishName ? canonicalDishName(demo.featuredDishName) : null,
      notice: await withMyLike(demo?.notice
        ? { body: demo.notice, details: demo.noticeDetails, createdAt: new Date(), kind: 'promo', image: demo.noticeImage, id: `demo-notice-${negocioId}`, likes: demo.noticeLikes ?? 0, comments: demoNoticeCommentCount(`demo-notice-${negocioId}`) }
        : null),
    };
  }
  if (typeof __DEV__ !== 'undefined' && __DEV__ && negocioId === 'demo-mi-patio') {
    if (isNewBusinessDemo()) return { featuredDish: null, notice: null };
    const notice = demoOwnNotice ?? demoBusinessPromo();
    return { featuredDish: null, notice: { ...notice, comments: demoNoticeCommentCount(notice.id ?? '') } };
  }
  if (!UUID.test(negocioId)) return { featuredDish: null, notice: null };
  const { data, error } = await supabase.rpc('patio_highlights', { target: negocioId });
  const row = !error && Array.isArray(data) ? data[0] : null;
  return {
    featuredDish: row?.featured_dish ?? null,
    notice: await withMyLike(row?.notice_body
      ? {
        body: row.notice_body,
        createdAt: new Date(row.notice_at),
        kind: row.notice_kind === 'operation' ? 'operation' : row.notice_kind === 'fresh' ? 'fresh' : 'promo',
        image: noticeImageUrl(row.notice_image),
        // Los avisos de antes (y el servidor sin la migración 20261208090000) no traen detalles.
        details: row.notice_details ?? null,
        id: row.notice_id ?? undefined,
        likes: Number(row.notice_likes ?? 0),
        liked: !!row.notice_liked,
        comments: Number(row.notice_comments ?? 0),
      }
      : null),
  };
}

export type MyPlan = { source: 'store' | 'founder'; expiresAt: Date };

/** Pro vigente de la cuenta (la base solo entrega la fila propia); falla si no se pudo leer. */
export async function getMyPlan(): Promise<MyPlan | null> {
  const { data, error } = await supabase.from('business_plans').select('source,expires_at').maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const expiresAt = new Date(data.expires_at);
  return expiresAt > new Date() ? { source: data.source, expiresAt } : null;
}
