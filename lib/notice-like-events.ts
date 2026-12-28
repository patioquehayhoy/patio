import { DEMO_BUSINESS_ID, getDemoBusinessSnapshot } from '@/lib/business-demo';
import { getDemoBusinessPromo, noticeImageUrl } from '@/lib/business-pro';
import { supabase } from '@/lib/supabase';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Quién le dio «me gusta» a tu promoción (Parco, 22 dic 2026; RPC notice_like_events, migración
// 20261222120000). Como los platillos en Actividad: un «me gusta» no trae contenido, así que se
// juntan en un renglón por promoción, con la persona más reciente primero.
export type NoticeLikeEvent = {
  noticeId: string;
  body: string;
  image: string | null;
  /** Si hoy se ve en tu ficha: dura 24 horas y un aviso más nuevo la tapa. */
  onFicha: boolean;
  /** Cuántos lleva, también los de quien no tiene nombre público. */
  count: number;
  authors: { name: string; avatarUrl?: string }[];
  daysAgo: number;
};

type Row = {
  notice_id: string; notice_body: string; notice_image: string | null; on_ficha: boolean; total: number;
  liked_at: string; display_name: string | null; avatar_url: string | null;
};

function group(rows: Row[], now = Date.now()): NoticeLikeEvent[] {
  const byNotice = new Map<string, NoticeLikeEvent & { latest: number }>();
  for (const row of rows) {
    const at = new Date(row.liked_at).getTime();
    let event = byNotice.get(row.notice_id);
    if (!event) {
      event = {
        noticeId: row.notice_id, body: row.notice_body, image: noticeImageUrl(row.notice_image), onFicha: !!row.on_ficha,
        count: Number(row.total ?? 0), authors: [], daysAgo: 0, latest: at,
      };
      byNotice.set(row.notice_id, event);
    }
    event.latest = Math.max(event.latest, at);
    const name = row.display_name?.trim();
    if (name) event.authors.push({ name, avatarUrl: row.avatar_url || undefined });
  }
  return [...byNotice.values()]
    .filter((event) => event.authors.length > 0)
    .map(({ latest, ...event }) => ({
      ...event,
      count: Math.max(event.count, event.authors.length),
      daysAgo: Math.max(0, Math.floor((now - latest) / 86400000)),
    }));
}

export async function getNoticeLikeEvents(negocioId: string): Promise<NoticeLikeEvent[]> {
  if (!UUID.test(negocioId)) return [];
  const { data, error } = await supabase.rpc('notice_like_events', { target: negocioId });
  if (error) throw error;
  if (!Array.isArray(data)) return [];
  return group(data as Row[]);
}

/** Cuándo fue el último «me gusta» a una promoción tuya (0 si nunca): el punto de la campana. */
export async function latestNoticeLikeAt(negocioId: string): Promise<number> {
  if (!UUID.test(negocioId)) return 0;
  const { data, error } = await supabase.rpc('notice_like_events', { target: negocioId, max_rows: 1 });
  const row = !error && Array.isArray(data) ? (data[0] as Row | undefined) : undefined;
  return row ? new Date(row.liked_at).getTime() || 0 : 0;
}

export type NoticeLikeDetail = Omit<NoticeLikeEvent, 'daysAgo'>;

/** Todos los de una promoción, para el panel «Me gusta». Sin «me gusta», su texto y su imagen. */
export async function getNoticeLikeDetail(negocioId: string, noticeId: string): Promise<NoticeLikeDetail | null> {
  if (!UUID.test(negocioId) || !UUID.test(noticeId)) return null;
  const { data, error } = await supabase.rpc('notice_like_events', { target: negocioId, max_rows: 1000, only_notice: noticeId });
  if (error) throw error;
  const [event] = group(Array.isArray(data) ? (data as Row[]) : []);
  if (event) return event;
  const { data: notice, error: noticeError } = await supabase.from('special_notices').select('body,image_path').eq('id', noticeId).maybeSingle();
  if (noticeError) throw noticeError;
  return notice ? { noticeId, body: notice.body, image: noticeImageUrl(notice.image_path), onFicha: false, count: 0, authors: [] } : null;
}

// El negocio de ejemplo (desarrollo, sin cuenta): su promoción de hoy con sus 186 «me gusta», de
// sus vecinos (los mismos de sus seguidores).
export function demoNoticeLikeEvents(): NoticeLikeEvent[] {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return [];
  const { notice, onFicha } = getDemoBusinessPromo();
  const count = notice.likes ?? 0;
  if (!notice.id || !count) return [];
  const neighbors = (getDemoBusinessSnapshot(DEMO_BUSINESS_ID)?.followers ?? []).map((person) => person.name).reverse();
  const authors = [...new Set(['Ximena R.', 'Paola H.', 'Brenda S.', ...neighbors])].slice(0, count).map((name) => ({ name }));
  return [{ noticeId: notice.id, body: notice.body, image: notice.image ?? null, onFicha, count, authors, daysAgo: 0 }];
}
