import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View, useWindowDimensions, type ViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { NavBar } from '@/components/nav-bar';
import { ReviewPost } from '@/components/review-post';
import { demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { isDemoProfileId } from '@/lib/demo-community';
import { demoReviewLikes } from '@/lib/demo-review-social';
import { peekProfilePosts } from '@/lib/profile-posts';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { getReviewCommentCounts, isRealReviewId } from '@/lib/review-comments';
import { getLikedReviewIds, getReviewLikeCounts, toggleReviewLike } from '@/lib/review-likes';
import { demoReviewThreadCount } from '@/lib/review-thread';
import { shareReview } from '@/lib/share-review';
import { Layout, useTheme } from '@/lib/theme';

type Like = { count: number; mine: boolean };
const POST_GAP = 12;

// Las reseñas de una persona como publicaciones, abiertas en la que se tocó en su perfil
// (Parco, 3 dic 2026: «no debe irse a la ficha directo sino mantenerse en el perfil; ya como
// segunda acción, sí»). Cada una lleva arriba su lugar, que es la segunda acción.
export default function ProfilePostsScreen() {
  const params = useLocalSearchParams<{ id: string; desde?: string; foto?: string; nombre?: string; propio?: string }>();
  const id = String(params.id ?? '');
  const from = typeof params.desde === 'string' ? params.desde : '';
  const photoIndex = Number(params.foto ?? 0) || 0;
  const own = params.propio === '1';
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const held = peekProfilePosts(id);
  const [reviews, setReviews] = useState<AuthorReview[] | null>(held?.reviews ?? null);
  const author = String(params.nombre ?? held?.name ?? '');
  const [likes, setLikes] = useState<Record<string, Like>>({});
  const [comments, setComments] = useState<Record<string, number>>({});
  const list = useRef<FlatList<AuthorReview>>(null);
  const startIndex = Math.max(0, (reviews ?? []).findIndex((review) => review.reviewId === from));
  // Las fotos bajan solo de lo que está cerca; las de arriba esperan a que regreses a verlas.
  const [near, setNear] = useState<Set<string>>(() => new Set((held?.reviews ?? []).slice(Math.max(0, startIndex - 1), startIndex + 2).map((review) => review.reviewId)));
  const [placed, setPlaced] = useState(false);
  const placedRef = useRef(false);
  const reviewsRef = useRef(reviews);
  reviewsRef.current = reviews;

  // Sin lo que dejó el perfil (la app se reinició), se vuelven a pedir.
  useEffect(() => {
    if (reviews) return;
    let active = true;
    (isDemoProfileId(id) ? Promise.resolve(demoReviewsByAuthor(id)) : getReviewsByAuthor(id)).then((loaded) => {
      if (!active) return;
      const start = Math.max(0, loaded.findIndex((review) => review.reviewId === from));
      setNear(new Set(loaded.slice(Math.max(0, start - 1), start + 2).map((review) => review.reviewId)));
      setReviews(loaded);
    }).catch(() => { if (active) setReviews([]); });
    return () => { active = false; };
  }, [id, from, reviews]);

  // «Me gusta» y comentarios: las de ejemplo con los mismos números que su ficha; las
  // reales, del servidor (la respuesta del negocio cuenta como un comentario, como en la ficha).
  // Al volver de los comentarios se cuentan otra vez.
  useFocusEffect(useCallback(() => {
    if (!reviews?.length) return;
    let active = true;
    const baseLikes: Record<string, Like> = {};
    const baseComments: Record<string, number> = {};
    for (const review of reviews) {
      const reply = review.businessReply ? 1 : 0;
      if (isRealReviewId(review.reviewId)) {
        baseLikes[review.reviewId] = { count: 0, mine: false };
        baseComments[review.reviewId] = reply;
      } else {
        baseLikes[review.reviewId] = { count: demoReviewLikes({ userId: id, stars: review.stars, photos: review.photos }), mine: false };
        baseComments[review.reviewId] = demoReviewThreadCount({ reviewId: review.reviewId, authorId: id, stars: review.stars, placeId: review.placeId, placeName: review.placeName, businessReply: review.businessReply });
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
  }, [reviews, id]));

  // Se abre en la reseña que se tocó, sin verse el salto desde la primera.
  const place = () => {
    if (placedRef.current) return;
    placedRef.current = true;
    if (startIndex > 0) list.current?.scrollToIndex({ index: startIndex, animated: false });
    requestAnimationFrame(() => setPlaced(true));
  };
  useEffect(() => {
    if (!reviews?.length) return;
    const timer = setTimeout(() => setPlaced(true), 600);
    return () => clearTimeout(timer);
  }, [reviews]);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setNear((current) => {
      const all = reviewsRef.current ?? [];
      const next = new Set(current);
      for (const token of viewableItems) {
        // La que se ve y la que sigue.
        for (const index of [token.index ?? -1, (token.index ?? -1) + 1]) {
          const review = all[index];
          if (review) next.add(review.reviewId);
        }
      }
      return next.size === current.size ? current : next;
    });
  }).current;

  const toggleLike = (review: AuthorReview, like: boolean) => {
    const current = likes[review.reviewId] ?? { count: 0, mine: false };
    if (current.mine === like) return;
    setLikes((all) => ({ ...all, [review.reviewId]: { mine: like, count: Math.max(0, current.count + (like ? 1 : -1)) } }));
    if (isRealReviewId(review.reviewId)) void toggleReviewLike(review.reviewId);
  };

  const cardWidth = screenWidth - Layout.screen * 2;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Reseñas" onBack={() => (router.canGoBack() ? router.back() : router.replace({ pathname: '/foodie/[id]', params: { id } }))} />
      {!reviews ? (
        <ActivityIndicator style={s.feedback} color={theme.textSecondary} accessibilityLabel="Cargando reseñas" />
      ) : !reviews.length ? (
        <EmptyState icon="star-outline" title="Todavía no hay reseñas" />
      ) : (
        <FlatList
          ref={list}
          style={{ opacity: placed ? 1 : 0 }}
          data={reviews}
          keyExtractor={(review) => review.reviewId}
          // Todo hasta la que se tocó, para poder llegar a ella de una vez.
          initialNumToRender={startIndex + 2}
          windowSize={7}
          onContentSizeChange={place}
          onScrollToIndexFailed={({ index, averageItemLength }) => {
            list.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
            requestAnimationFrame(() => list.current?.scrollToIndex({ index, animated: false }));
          }}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 1 }}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: review }) => (
            <ReviewPost
              review={review}
              width={cardWidth}
              initialPhoto={review.reviewId === from ? photoIndex : 0}
              loadPhotos={near.has(review.reviewId)}
              like={likes[review.reviewId] ?? { count: 0, mine: false }}
              comments={comments[review.reviewId] ?? 0}
              onToggleLike={own ? undefined : (like) => toggleLike(review, like)}
              // Comentar se queda en el perfil: el panel de comentarios de esa reseña.
              onComment={() => router.push({ pathname: '/comentarios/[id]', params: { id: review.reviewId, autor: id, ...(own ? { propio: '1' } : {}) } })}
              onShare={() => { void shareReview({ author: author || 'Alguien', stars: review.stars, note: review.note, placeId: review.placeId, placeName: review.placeName }); }}
              onOpenPlace={() => router.push({ pathname: '/patio/[id]', params: { id: review.placeId } })}
              // El platillo de la foto: la ficha baja hasta él (si hoy no está, abre arriba).
              onOpenDish={(dish) => router.push({ pathname: '/patio/[id]', params: { id: review.placeId, platillo: dish } })}
            />
          )}
        />
      )}
    </View>
  );
}

function Separator() {
  return <View style={{ height: POST_GAP }} />;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  feedback: { marginTop: 48 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
});
