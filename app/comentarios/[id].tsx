import { useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';

import { CommentsPanel } from '@/components/comments-panel';
import { reportContent } from '@/lib/content-safety';
import { demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { isDemoProfileId } from '@/lib/demo-community';
import { getFonditaId } from '@/lib/menu-store';
import { peekProfilePosts } from '@/lib/profile-posts';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { isRealReviewId } from '@/lib/review-comments';
import {
  getReviewThread, likeInReviewThread, postToReviewThread, removeFromReviewThread, type ThreadComment, type ThreadReview,
} from '@/lib/review-thread';

// Los comentarios de una reseña abierta desde el perfil de quien la escribió (Parco, 3 dic
// 2026: en el perfil, comentar se queda en el perfil): el panel de comentarios
// (components/comments-panel), el mismo del aviso, a pantalla completa. En la ficha, las
// reseñas siguen abriendo su conversación ahí mismo.
export default function ReviewCommentsScreen() {
  const params = useLocalSearchParams<{ id: string; autor: string; propio?: string }>();
  const reviewId = String(params.id ?? '');
  const authorId = String(params.autor ?? '');
  // Quien escribió la reseña puede quitar lo que le comenten, como en la ficha.
  const reviewMine = params.propio === '1';
  const real = isRealReviewId(reviewId);
  // La reseña se busca una vez; publicar, quitar y recargar usan la misma.
  const found = useRef<AuthorReview | null>(peekProfilePosts(authorId)?.reviews.find((review) => review.reviewId === reviewId) ?? null);
  const review = async () => {
    if (!found.current) {
      const reviews = isDemoProfileId(authorId) ? demoReviewsByAuthor(authorId) : await getReviewsByAuthor(authorId);
      found.current = reviews.find((item) => item.reviewId === reviewId) ?? null;
    }
    return found.current;
  };
  const threadOf = (target: AuthorReview): ThreadReview => ({
    reviewId: target.reviewId,
    authorId,
    stars: target.stars,
    placeId: target.placeId,
    placeName: target.placeName,
    businessReply: target.businessReply,
    businessRepliedAt: target.businessRepliedAt,
  });
  const own = (placeId: string) => !!placeId && getFonditaId() === placeId;

  return (
    <CommentsPanel<ThreadComment>
      source={{
        load: async () => {
          const target = await review();
          return target ? getReviewThread(threadOf(target)) : null;
        },
        post: async (body, parentId) => {
          const target = await review();
          if (!target) throw new Error('Esta reseña ya no está.');
          return postToReviewThread(threadOf(target), body, { parentId, asBusiness: own(target.placeId) });
        },
        remove: async (comment) => {
          const target = await review();
          if (target) await removeFromReviewThread(threadOf(target), comment);
        },
        like: likeInReviewThread,
        report: async (comment, reason) => { await reportContent('comment', comment.id, reason); },
        // La respuesta del negocio a una reseña real no es un comentario: no se le responde.
        canReply: (comment) => comment.real || !real,
        canDelete: (comment) => (comment.real || (!real && comment.mine)) && (comment.mine || reviewMine),
        canReport: (comment) => comment.real && !comment.mine,
        returnTo: `/comentarios/${reviewId}?autor=${authorId}`,
        emptyBody: reviewMine ? 'Aquí sale lo que te escriban sobre tu reseña.' : 'Todavía no hay comentarios.',
        missing: { icon: 'star-outline', title: 'Esta reseña ya no está', body: 'Quien la escribió la quitó o ya no se puede ver.' },
      }}
    />
  );
}
