import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions, type ViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/bottom-tab-bar';
import { EmptyState } from '@/components/empty-state';
import { ReviewPost } from '@/components/review-post';
import { TodayPostView } from '@/components/today-post';
import { Loading } from '@/components/loading';
import { PostShape } from '@/components/placeholder';
import { getFavoritePatioIds } from '@/lib/favorites';
import { useFriendsByPlace } from '@/lib/friends-by-place';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { getPatioById, type Patio } from '@/lib/patios';
import { shareReview } from '@/lib/share-review';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { useTheme } from '@/lib/theme';
import { loadDemoToday, type TodayPost } from '@/lib/today-feed';
import { useReviewPosts } from '@/lib/use-review-posts';

const POST_GAP = 16;

/**
 * Pestaña «Hoy» del comensal, como Instagram (Parco, 17 dic 2026: «me gustaría ver cómo se vería
 * en la app»). Solo en desarrollo y con los datos de ejemplo: lo de hoy de lo que sigues, en
 * imágenes, y al final «Estás al día». Patio sigue abriendo en el Mapa. Modelo y orden en
 * `lib/today-feed.ts`.
 */
export default function LoDeHoyScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { onScroll } = useTabBarScroll();
  const friends = useFriendsByPlace();
  const friendsRef = useRef(friends);
  friendsRef.current = friends;
  const [posts, setPosts] = useState<TodayPost[] | null>(null);
  const [near, setNear] = useState<Set<string>>(new Set());

  useFocusEffect(useCallback(() => {
    let active = true;
    getFavoritePatioIds()
      .catch(() => [] as string[])
      .then((ids) => loadDemoToday(ids, (placeId) => friendsRef.current[placeId]?.length ?? 0))
      .then((loaded) => {
        if (!active) return;
        setPosts(loaded);
        setNear((current) => current.size ? current : new Set(loaded.slice(0, 2).map((post) => post.key)));
      })
      .catch(() => { if (active) setPosts([]); });
    return () => { active = false; };
  }, []));

  const reviews = useMemo(() => (posts ?? []).flatMap((post) => post.kind === 'review' ? [post.review] : []), [posts]);
  const { likes, comments, toggleLike } = useReviewPosts(posts ? reviews : null, '');
  const places = useMemo(() => {
    const map = new Map<string, Patio>();
    for (const post of posts ?? []) {
      const ids = post.kind === 'list' ? post.list.placeIds : [];
      for (const id of ids) { const patio = getPatioById(id); if (patio) map.set(id, patio); }
    }
    return map;
  }, [posts]);

  // Las fotos bajan de lo que se ve y de lo que sigue.
  const postsRef = useRef(posts);
  postsRef.current = posts;
  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setNear((current) => {
      const all = postsRef.current ?? [];
      const next = new Set(current);
      for (const token of viewableItems) for (const index of [token.index ?? -1, (token.index ?? -1) + 1]) if (all[index]) next.add(all[index].key);
      return next.size === current.size ? current : next;
    });
  }).current;

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false, presentation: 'card' }} />
      {!posts ? (
        <Loading label="Cargando lo de hoy" shape={<PostShape count={2} />} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(post) => post.key}
          onScroll={onScroll}
          scrollEventThrottle={16}
          windowSize={7}
          viewabilityConfig={{ itemVisiblePercentThreshold: 1 }}
          onViewableItemsChanged={onViewable}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={{ paddingBottom: bottomTabClearance(insets.bottom) }}
          showsVerticalScrollIndicator={false}
          // Se acaba: lo de hoy ya se vio (las palabras de Instagram).
          ListFooterComponent={<EmptyState icon="checkmark-circle-outline" title="Estás al día" body="Ya viste todo lo de hoy." minHeight={0} />}
          renderItem={({ item: post }) => post.kind === 'review' ? (
            <ReviewPost
              review={post.review}
              author={post.author}
              width={width}
              loadPhotos={near.has(post.key)}
              showDate={false}
              like={likes[post.review.reviewId] ?? { count: 0, mine: false }}
              comments={comments[post.review.reviewId] ?? 0}
              onToggleLike={(like) => toggleLike(post.review, like)}
              onComment={() => router.push({ pathname: '/comentarios/[id]', params: { id: post.review.reviewId, autor: post.authorId } })}
              onShare={() => { void shareReview({ author: post.author.name, stars: post.review.stars, note: post.review.note, placeId: post.review.placeId, placeName: post.review.placeName }); }}
              onOpenPlace={() => router.push({ pathname: '/patio/[id]', params: { id: post.review.placeId } })}
              onOpenDish={(dish) => router.push({ pathname: '/patio/[id]', params: { id: post.review.placeId, platillo: dish } })}
            />
          ) : (
            <TodayPostView post={post} width={width} loadPhotos={near.has(post.key)} places={places} />
          )}
        />
      )}
      <BottomTabBar variant="foodie" />
    </View>
  );
}

function Separator() {
  return <View style={{ height: POST_GAP }} />;
}

const s = StyleSheet.create({
  root: { flex: 1 },
});
