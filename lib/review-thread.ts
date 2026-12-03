import { DEMO_ME } from '@/lib/demo-community';
import { demoReviewThread } from '@/lib/demo-review-social';
import { loadMyPublicName } from '@/lib/my-public-name';
import { deleteReviewComment, getReviewComments, isRealReviewId, postReviewComment, setCommentLike } from '@/lib/review-comments';

// La conversación de una reseña abierta fuera de su ficha (desde el perfil de quien la
// escribió): la misma que en la ficha, con la respuesta del negocio primero. Las reseñas de
// ejemplo (desarrollo) traen la conversación de su ficha y lo que escribes se queda aquí.

export type ThreadReview = {
  reviewId: string;
  /** Quién escribió la reseña. */
  authorId: string;
  stars: number;
  placeId: string;
  placeName: string;
  businessReply?: string;
  businessRepliedAt?: string;
};

export type ThreadComment = {
  id: string;
  parentId?: string;
  userId?: string;
  author: string;
  body: string;
  createdAt?: string;
  timeLabel?: string;
  likes: number;
  liked: boolean;
  mine: boolean;
  byPatio: boolean;
  /** Guardado en el servidor (ni de ejemplo ni la respuesta del negocio). */
  real: boolean;
};

const demo = new Map<string, ThreadComment[]>();
function demoThread(review: ThreadReview): ThreadComment[] {
  if (!demo.has(review.reviewId)) {
    demo.set(review.reviewId, demoReviewThread({ userId: review.authorId, stars: review.stars }, review.reviewId, review.placeName).map((reply) => ({
      id: reply.id,
      parentId: reply.parentId,
      author: reply.author,
      body: reply.body,
      timeLabel: reply.timeLabel,
      likes: reply.likes,
      liked: false,
      mine: false,
      byPatio: !!reply.patio,
      real: false,
    })));
  }
  return demo.get(review.reviewId)!;
}

// La respuesta del negocio a la reseña: va primero y cuenta como un comentario.
function officialReply(review: ThreadReview): ThreadComment[] {
  if (!review.businessReply) return [];
  return [{
    id: `${review.reviewId}-official`,
    author: review.placeName,
    body: review.businessReply,
    createdAt: review.businessRepliedAt,
    likes: 0,
    liked: false,
    mine: false,
    byPatio: true,
    real: false,
  }];
}

/** Cuántos comentarios lleva una reseña de ejemplo, con lo que escribiste aquí. */
export function demoReviewThreadCount(review: ThreadReview): number {
  return officialReply(review).length + demoThread(review).length;
}

export async function getReviewThread(review: ThreadReview): Promise<ThreadComment[]> {
  if (!isRealReviewId(review.reviewId)) return [...officialReply(review), ...demoThread(review)];
  const [me, comments] = await Promise.all([
    loadMyPublicName().catch(() => null),
    getReviewComments([review.reviewId], { id: review.placeId, name: review.placeName }),
  ]);
  return [...officialReply(review), ...comments.map((comment): ThreadComment => ({
    id: comment.id,
    parentId: comment.parentId,
    userId: comment.userId,
    author: comment.mine && comment.author === 'Tú' ? me?.name ?? comment.author : comment.author,
    body: comment.body,
    createdAt: comment.createdAt,
    likes: comment.likes,
    liked: comment.liked,
    mine: comment.mine,
    byPatio: comment.byPatio,
    real: true,
  }))];
}

/** Publica y avisa (de mejor esfuerzo) a quien escribió la reseña o el comentario. */
export async function postToReviewThread(review: ThreadReview, body: string, options: { parentId?: string; asBusiness?: boolean } = {}): Promise<ThreadComment> {
  const text = body.trim();
  const me = await loadMyPublicName().catch(() => null);
  if (!isRealReviewId(review.reviewId)) {
    const thread = demoThread(review);
    const parent = thread.find((comment) => comment.id === options.parentId);
    const comment: ThreadComment = {
      id: `${review.reviewId}-mine-${Date.now()}`,
      parentId: parent ? (parent.parentId ?? parent.id) : undefined,
      author: options.asBusiness ? review.placeName : me?.name ?? DEMO_ME.name,
      body: text,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      mine: true,
      byPatio: !!options.asBusiness,
      real: false,
    };
    thread.push(comment);
    return comment;
  }
  const saved = await postReviewComment(review.reviewId, text, options.parentId);
  return {
    id: saved.id,
    parentId: saved.parentId,
    userId: me?.id,
    author: options.asBusiness ? review.placeName : me?.name ?? '',
    body: text,
    createdAt: saved.createdAt,
    likes: 0,
    liked: false,
    mine: true,
    byPatio: !!options.asBusiness,
    real: true,
  };
}

export async function removeFromReviewThread(review: ThreadReview, comment: ThreadComment): Promise<void> {
  if (!comment.real) {
    const thread = demo.get(review.reviewId);
    if (thread) demo.set(review.reviewId, thread.filter((item) => item.id !== comment.id && item.parentId !== comment.id));
    return;
  }
  await deleteReviewComment(comment.id);
}

/** Lo de ejemplo y la respuesta del negocio solo cambian en esta pantalla. */
export async function likeInReviewThread(comment: ThreadComment, liked: boolean): Promise<void> {
  if (comment.real) await setCommentLike(comment.id, liked);
}
