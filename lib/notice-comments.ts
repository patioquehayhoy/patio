import { serverLikeCounts } from '@/lib/like-counts';
import { track } from '@/lib/analytics';
import { DEMO_ME } from '@/lib/demo-community';
import { loadMyPublicName } from '@/lib/my-public-name';
import { attemptId, settleAttempt } from '@/lib/request-id';
import { CommentSignInRequiredError } from '@/lib/review-comments';
import { supabase } from '@/lib/supabase';

// Comentarios del aviso especial (migración 20261203130000). Iguales a los de las reseñas
// (lib/review-comments.ts): respuestas de un nivel, «me gusta» por comentario y el negocio
// comenta con su nombre. Lo tuyo lleva tu nombre público, nunca «Tú».
export type NoticeComment = {
  id: string;
  parentId?: string;
  userId: string;
  author: string;
  avatarUrl?: string;
  body: string;
  createdAt: string;
  likes: number;
  liked: boolean;
  mine: boolean;
  byPatio: boolean;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isRealNotice = (id?: string): id is string => !!id && UUID.test(id);

// ── Desarrollo: los avisos de ejemplo traen conversación y lo que escribes se queda aquí.
const demo = new Map<string, NoticeComment[]>();
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
function demoSeed(noticeId: string, placeName: string): NoticeComment[] {
  const say = (id: string, userId: string, author: string, body: string, minutes: number, likes: number, parentId?: string): NoticeComment => (
    { id, ...(parentId ? { parentId } : {}), userId, author, body, createdAt: ago(minutes), likes, liked: false, mine: false, byPatio: userId === 'demo-patio' });
  // La promoción del negocio de ejemplo (lib/business-pro.ts): preguntas, el negocio que contesta
  // y un nombre larguísimo.
  if (noticeId === 'demo-own-promo') return [
    say('dp-1', 'demo-review-mariana', 'Mariana L.', '¿Aplica también para llevar?', 112, 6),
    say('dp-2', 'demo-patio', placeName, 'Sí, también para llevar.', 104, 4, 'dp-1'),
    say('dp-3', 'demo-jorge', 'Jorge Alberto Hernández de la Garza', 'Fuimos hoy y el mole estaba buenísimo; la jamaica, bien fría. ¿Mañana sigue la promoción o solo es hoy?', 75, 9),
    say('dp-4', 'demo-patio', placeName, 'Solo hoy, Jorge. Gracias por venir.', 70, 3, 'dp-3'),
    say('dp-5', 'demo-review-diego', 'Diego M.', '¿Hay de horchata también?', 52, 2),
    say('dp-6', 'demo-patio', placeName, 'Hoy solo jamaica.', 49, 1, 'dp-5'),
    say('dp-7', 'demo-established-3', 'Pilar N.', 'Las enchiladas verdes, de lo mejor de la colonia.', 33, 11),
    say('dp-8', 'demo-review-sofia', 'Sofía R.', 'Vamos a las dos.', 18, 1),
    say('dp-9', 'demo-carlos', 'Carlos N.', 'Ya llegamos, hay buena fila.', 4, 0),
  ];
  return noticeId === 'demo-notice-demo-dev-1' ? [
    { id: 'dn-1', userId: 'demo-mariana', author: 'Mariana L.', body: '¿Aplica también para llevar?', createdAt: ago(95), likes: 3, liked: false, mine: false, byPatio: false },
    { id: 'dn-2', parentId: 'dn-1', userId: 'demo-patio', author: placeName, body: 'Sí, también para llevar. Te esperamos.', createdAt: ago(80), likes: 1, liked: false, mine: false, byPatio: true },
    { id: 'dn-3', userId: 'demo-jorge', author: 'Jorge Alberto Hernández de la Garza', body: 'Fuimos el martes y el pastor estaba buenísimo: tortillas hechas a mano y la salsa de la casa pica rico. ¿Mañana también hay 2×1 o solo hoy?', createdAt: ago(40), likes: 12, liked: false, mine: false, byPatio: false },
    { id: 'dn-4', userId: 'demo-sofia', author: 'Sofía R.', body: 'Vamos hoy.', createdAt: ago(6), likes: 0, liked: false, mine: false, byPatio: false },
  ] : [];
}
function demoThread(noticeId: string, placeName: string): NoticeComment[] {
  if (!demo.has(noticeId)) demo.set(noticeId, demoSeed(noticeId, placeName));
  return demo.get(noticeId)!;
}
export function demoNoticeCommentCount(noticeId: string): number {
  return demo.get(noticeId)?.length ?? demoSeed(noticeId, '').length;
}

/** El aviso que se comenta (al llegar desde una notificación solo se sabe su id). */
export async function getNoticeForComments(noticeId: string, placeId: string): Promise<{ body: string; createdAt: string; placeName: string } | null> {
  if (!isRealNotice(noticeId)) return null;
  const [{ data: notice }, { data: place }] = await Promise.all([
    supabase.from('special_notices').select('body,created_at').eq('id', noticeId).maybeSingle(),
    supabase.from('negocios').select('nombre').eq('id', placeId).maybeSingle(),
  ]);
  if (!notice) return null;
  return { body: notice.body, createdAt: notice.created_at, placeName: place?.nombre?.trim() || 'Patio' };
}

/** Comentarios publicados del aviso, del más viejo al más nuevo. */
export async function getNoticeComments(noticeId: string, patio: { id: string; name: string }): Promise<NoticeComment[]> {
  if (!isRealNotice(noticeId)) return typeof __DEV__ !== 'undefined' && __DEV__ ? [...demoThread(noticeId, patio.name)] : [];
  const [me, { data: owner }, { data: rows, error }] = await Promise.all([
    loadMyPublicName().catch(() => null),
    supabase.from('negocios').select('owner_id').eq('id', patio.id).maybeSingle(),
    supabase.from('notice_comments')
      .select('id,parent_id,user_id,body,created_at')
      .eq('notice_id', noticeId)
      .order('created_at', { ascending: true }),
  ]);
  if (error) throw error;
  if (!rows?.length) return [];
  const commentIds = rows.map((row: any) => row.id);
  const authorIds = [...new Set(rows.map((row: any) => row.user_id))];
  const [{ data: profiles }, { data: likes }, serverLikes] = await Promise.all([
    supabase.from('user_profiles').select('user_id,display_name,avatar_url').in('user_id', authorIds),
    supabase.from('notice_comment_likes').select('comment_id,user_id').in('comment_id', commentIds),
    serverLikeCounts('notice_comment_like_counts', commentIds),
  ]);
  const profilesById = new Map((profiles ?? []).map((profile: any) => [profile.user_id, profile]));
  const likeCount = new Map<string, number>();
  const likedByMe = new Set<string>();
  for (const like of (likes ?? []) as any[]) {
    likeCount.set(like.comment_id, (likeCount.get(like.comment_id) ?? 0) + 1);
    if (like.user_id === me?.id) likedByMe.add(like.comment_id);
  }
  return rows.flatMap((row: any) => {
    const byPatio = !!owner?.owner_id && row.user_id === owner.owner_id;
    const profile: any = profilesById.get(row.user_id);
    const mine = row.user_id === me?.id;
    const author = byPatio ? patio.name : profile?.display_name?.trim() || (mine ? me?.name : undefined);
    if (!author) return [];
    return [{
      id: row.id,
      parentId: row.parent_id ?? undefined,
      userId: row.user_id,
      author,
      avatarUrl: byPatio ? undefined : profile?.avatar_url || undefined,
      body: row.body,
      createdAt: row.created_at,
      likes: (serverLikes ?? likeCount).get(row.id) ?? 0,
      liked: likedByMe.has(row.id),
      mine,
      byPatio,
    }];
  });
}

/** Publica y avisa (de mejor esfuerzo) al negocio o a quien escribió el comentario. */
export async function postNoticeComment(
  notice: { id: string; placeId: string; placeName: string },
  body: string,
  options: { parentId?: string; asBusiness?: boolean } = {},
): Promise<NoticeComment> {
  const text = body.trim();
  if (!isRealNotice(notice.id)) {
    const me = await loadMyPublicName().catch(() => null);
    const thread = demoThread(notice.id, notice.placeName);
    const parent = thread.find((comment) => comment.id === options.parentId);
    const comment: NoticeComment = {
      id: `dn-mine-${Date.now()}`,
      parentId: parent ? (parent.parentId ?? parent.id) : undefined,
      userId: me?.id ?? 'demo-me',
      author: options.asBusiness ? notice.placeName : me?.name ?? DEMO_ME.name,
      body: text,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      mine: true,
      byPatio: !!options.asBusiness,
    };
    thread.push(comment);
    return comment;
  }
  const { data: session } = await supabase.auth.getSession();
  const user = session.session?.user;
  if (!user || user.is_anonymous) throw new CommentSignInRequiredError();
  const key = JSON.stringify(['notice-comment', user.id, notice.id, options.parentId ?? null, text]);
  const id = attemptId(key);
  let { data, error } = await supabase.from('notice_comments')
    .insert({ id, notice_id: notice.id, user_id: user.id, body: text, parent_id: options.parentId ?? null })
    .select('id,created_at,parent_id')
    .single();
  // Ya estaba (un reintento) o se perdió la respuesta: si la fila está, salió.
  if (error) ({ data } = await supabase.from('notice_comments').select('id,created_at,parent_id').eq('id', id).maybeSingle());
  if (!data) throw error;
  settleAttempt(key);
  track('notice_commented', { negocio_id: notice.placeId, reply: !!options.parentId });
  void supabase.functions.invoke('send-community-notification', { body: { kind: 'notice_comment', commentId: data.id } }).catch(() => {});
  const me = await loadMyPublicName().catch(() => null);
  return {
    id: data.id,
    parentId: data.parent_id ?? undefined,
    userId: user.id,
    author: options.asBusiness ? notice.placeName : me?.name ?? '',
    body: text,
    createdAt: data.created_at,
    likes: 0,
    liked: false,
    mine: true,
    byPatio: !!options.asBusiness,
  };
}

export async function deleteNoticeComment(noticeId: string, commentId: string): Promise<void> {
  if (!isRealNotice(noticeId)) {
    const thread = demo.get(noticeId);
    if (thread) demo.set(noticeId, thread.filter((comment) => comment.id !== commentId && comment.parentId !== commentId));
    return;
  }
  const { error } = await supabase.from('notice_comments').delete().eq('id', commentId);
  if (error) throw error;
}

export async function setNoticeCommentLike(noticeId: string, commentId: string, liked: boolean): Promise<void> {
  if (!isRealNotice(noticeId)) return;
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) throw new CommentSignInRequiredError();
  const { error } = liked
    ? await supabase.from('notice_comment_likes').upsert({ comment_id: commentId, user_id: userId }, { onConflict: 'comment_id,user_id', ignoreDuplicates: true })
    : await supabase.from('notice_comment_likes').delete().eq('comment_id', commentId).eq('user_id', userId);
  if (error) throw error;
}
