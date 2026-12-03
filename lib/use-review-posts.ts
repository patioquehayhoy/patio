import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { demoReviewLikes } from '@/lib/demo-review-social';
import type { AuthorReview } from '@/lib/ratings';
import { getReviewCommentCounts, isRealReviewId } from '@/lib/review-comments';
import { getLikedReviewIds, getReviewLikeCounts, toggleReviewLike } from '@/lib/review-likes';
import { demoReviewThreadCount } from '@/lib/review-thread';

export type PostLike = { count: number; mine: boolean };

/**
 * «Me gusta» y comentarios de las reseñas de una persona, como publicaciones: en su perfil
 * (pestaña Reseñas) y en la vista que se abre desde una foto. Las de ejemplo, con los mismos
 * números que su ficha; las reales, del servidor (la respuesta del negocio cuenta como un
 * comentario, como en la ficha). Al volver de los comentarios se cuentan otra vez.
 */
export function useReviewPosts(reviews: AuthorReview[] | null, authorId: string) {
  const [likes, setLikes] = useState<Record<string, PostLike>>({});
  const [comments, setComments] = useState<Record<string, number>>({});

  useFocusEffect(useCallback(() => {
    if (!reviews?.length) return;
    let active = true;
    const baseLikes: Record<string, PostLike> = {};
    const baseComments: Record<string, number> = {};
    for (const review of reviews) {
      const reply = review.businessReply ? 1 : 0;
      if (isRealReviewId(review.reviewId)) {
        baseLikes[review.reviewId] = { count: 0, mine: false };
        baseComments[review.reviewId] = reply;
      } else {
        baseLikes[review.reviewId] = { count: demoReviewLikes({ userId: authorId, stars: review.stars, photos: review.photos }), mine: false };
        baseComments[review.reviewId] = demoReviewThreadCount({ reviewId: review.reviewId, authorId, stars: review.stars, placeId: review.placeId, placeName: review.placeName, businessReply: review.businessReply });
      }
    }
    setLikes(baseLikes);
    setComments(baseComments);
    const real = reviews.filter((review) => isRealReviewId(review.reviewId));
    if (!real.length) return;
    const ids = real.map((review) => review.reviewId);
    Promise.all([getReviewLikeCounts(ids), getLikedReviewIds(ids), getReviewCommentCounts(ids)]).then(([counts, liked, commentCounts]) => {
      if (!active) return;
      setLikes((current) => {
        const next = { ...current };
        for (const reviewId of ids) next[reviewId] = { count: counts[reviewId] ?? 0, mine: liked.has(reviewId) };
        return next;
      });
      setComments((current) => {
        const next = { ...current };
        for (const review of real) next[review.reviewId] = (commentCounts[review.reviewId] ?? 0) + (review.businessReply ? 1 : 0);
        return next;
      });
    }).catch(() => {});
    return () => { active = false; };
  }, [reviews, authorId]));

  const toggleLike = (review: AuthorReview, like: boolean) => {
    const current = likes[review.reviewId] ?? { count: 0, mine: false };
    if (current.mine === like) return;
    setLikes((all) => ({ ...all, [review.reviewId]: { mine: like, count: Math.max(0, current.count + (like ? 1 : -1)) } }));
    if (isRealReviewId(review.reviewId)) void toggleReviewLike(review.reviewId);
  };

  return { likes, comments, toggleLike };
}
