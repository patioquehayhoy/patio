import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { CaptionText, CommentsCaption, CommentsScreen } from '@/components/comments-screen';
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
import { useTheme } from '@/lib/theme';

// Los comentarios de una reseña abierta desde el perfil de quien la escribió (Parco, 3 dic
// 2026: en el perfil, comentar se queda en el perfil). La misma pantalla que los del aviso
// (components/comments-screen); en la ficha, las reseñas siguen abriendo su conversación
// ahí mismo.
export default function ReviewCommentsScreen() {
  const params = useLocalSearchParams<{ id: string; autor: string; nombre?: string; propio?: string }>();
  const reviewId = String(params.id ?? '');
  const authorId = String(params.autor ?? '');
  const authorName = String(params.nombre ?? peekProfilePosts(authorId)?.name ?? '');
  // Quien escribió la reseña puede quitar lo que le comenten, como en la ficha.
  const reviewMine = params.propio === '1';
  const { theme } = useTheme();
  const real = isRealReviewId(reviewId);
  const held = peekProfilePosts(authorId)?.reviews.find((review) => review.reviewId === reviewId) ?? null;

  const threadOf = (review: AuthorReview): ThreadReview => ({
    reviewId: review.reviewId,
    authorId,
    stars: review.stars,
    placeId: review.placeId,
    placeName: review.placeName,
    businessReply: review.businessReply,
    businessRepliedAt: review.businessRepliedAt,
  });
  const captionOf = (review: AuthorReview) => (
    <CommentsCaption title={authorName || review.placeName}>
      <View style={s.stars} accessible accessibilityLabel={`${review.stars} de 5 estrellas`}>
        {Array.from({ length: 5 }, (_, star) => (
          <Ionicons key={star} name={star < review.stars ? 'star' : 'star-outline'} size={16} color={theme.accent} />
        ))}
      </View>
      <CaptionText
        body={review.note}
        meta={`${review.placeName} · ${new Date(review.timestamp).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}`}
      />
    </CommentsCaption>
  );
  const findReview = async (): Promise<AuthorReview | null> => {
    if (held) return held;
    const reviews = isDemoProfileId(authorId) ? demoReviewsByAuthor(authorId) : await getReviewsByAuthor(authorId);
    return reviews.find((review) => review.reviewId === reviewId) ?? null;
  };
  // La reseña se busca una vez; publicar, quitar y recargar usan la misma.
  const found = useRef<AuthorReview | null>(held);
  const review = async () => (found.current ??= await findReview());
  const own = (placeId: string) => !!placeId && getFonditaId() === placeId;

  return (
    <CommentsScreen<ThreadComment>
      initialCaption={held ? captionOf(held) : null}
      source={{
        load: async () => {
          const target = await review();
          if (!target) return null;
          return { caption: captionOf(target), comments: await getReviewThread(threadOf(target)) };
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
        emptyBody: reviewMine ? 'Aquí aparece lo que te escriban sobre tu reseña.' : 'Escribe el primero.',
        missing: { icon: 'star-outline', title: 'Esta reseña ya no está', body: 'Quien la escribió la quitó o ya no se puede ver.' },
      }}
    />
  );
}

const s = StyleSheet.create({
  // Las estrellas a 4 del nombre y el texto a 8 de ellas, como en la tarjeta de la reseña.
  stars: { flexDirection: 'row', gap: 4, marginTop: 4, marginBottom: 6 },
});
