import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Dimensions, FlatList, PanResponder, Platform, StyleSheet, View, useWindowDimensions, type ViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizedPhoto } from '@/lib/photo-size';
import { EmptyState } from '@/components/empty-state';
import { NavBar } from '@/components/nav-bar';
import { ReviewPost } from '@/components/review-post';
import { useZoomFlight, ZoomFlight, type Flight } from '@/components/zoom-flight';
import { Loading } from '@/components/loading';
import { PostShape } from '@/components/placeholder';
import { demoReviewsByAuthor } from '@/lib/controllers/usePatioDetailController';
import { isDemoProfileId } from '@/lib/demo-community';
import { peekProfilePosts } from '@/lib/profile-posts';
import { getReviewsByAuthor, type AuthorReview } from '@/lib/ratings';
import { shareReview } from '@/lib/share-review';
import { SHEET_SPRING, EDGE_BACK } from '@/lib/sheet-motion';
import { Layout, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { useReviewPosts } from '@/lib/use-review-posts';
import { measureView, takeZoom, zoomSource, type ZoomRect } from '@/lib/zoom-transition';

const POST_GAP = 16;
// Desde la orilla izquierda se regresa, como en iOS.

// Las reseñas de una persona como publicaciones, abiertas en la que se tocó en su perfil
// (Parco, 3 dic 2026: «no debe irse a la ficha directo sino mantenerse en el perfil; ya como
// segunda acción, sí»). Se abre con la transición zoom: la foto crece desde su cuadro de la
// cuadrícula y, al cerrar (flecha, atrás o desde la orilla), regresa al cuadro de la reseña y
// la foto donde te quedaste (lib/zoom-transition.ts). Se dibuja encima del perfil, que sigue
// abajo: por eso la ruta es transparente.
export default function ProfilePostsScreen() {
  const params = useLocalSearchParams<{ id: string; desde?: string; foto?: string; nombre?: string; propio?: string }>();
  const id = String(params.id ?? '');
  const from = typeof params.desde === 'string' ? params.desde : '';
  const photoIndex = Number(params.foto ?? 0) || 0;
  const own = params.propio === '1';
  const zoomName = `perfil:${id}`;
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const held = peekProfilePosts(id);
  const [reviews, setReviews] = useState<AuthorReview[] | null>(held?.reviews ?? null);
  const author = { name: String(params.nombre ?? held?.name ?? ''), avatarUrl: held?.avatarUrl };
  const { likes, comments, toggleLike } = useReviewPosts(reviews, id);
  const list = useRef<FlatList<AuthorReview>>(null);
  const startIndex = Math.max(0, (reviews ?? []).findIndex((review) => review.reviewId === from));
  // Las fotos bajan solo de lo que está cerca; las de arriba esperan a que regreses a verlas.
  const [near, setNear] = useState<Set<string>>(() => new Set((held?.reviews ?? []).slice(Math.max(0, startIndex - 1), startIndex + 2).map((review) => review.reviewId)));
  const [placed, setPlaced] = useState(false);
  const placedRef = useRef(false);
  const reviewsRef = useRef(reviews);
  reviewsRef.current = reviews;

  // ── El zoom: de dónde salió, dónde está cada foto y cuál se ve.
  const start = useRef(takeZoom(zoomName)).current;
  const zoom = useZoomFlight();
  const photoViews = useRef<Record<string, View | null>>({});
  const photoAt = useRef<Record<string, number>>({ [from]: photoIndex });
  const showing = useRef<string[]>([from]);
  const ready = useRef(false);
  const dragX = useRef(new Animated.Value(0)).current;
  // Reducir movimiento: si no se suelta para regresar, vuelve a su lugar sin resorte.
  const reduce = useReduceMotion();
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;

  // Sin lo que dejó el perfil (la app se reinició), se vuelven a pedir.
  useEffect(() => {
    if (reviews) return;
    let active = true;
    (isDemoProfileId(id) ? Promise.resolve(demoReviewsByAuthor(id)) : getReviewsByAuthor(id)).then((loaded) => {
      if (!active) return;
      const first = Math.max(0, loaded.findIndex((review) => review.reviewId === from));
      setNear(new Set(loaded.slice(Math.max(0, first - 1), first + 2).map((review) => review.reviewId)));
      setReviews(loaded);
    }).catch(() => { if (active) setReviews([]); });
    return () => { active = false; };
  }, [id, from, reviews]);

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

  // Abrir: ya en su lugar, la foto crece desde su cuadro. Sin cuadro, aparece.
  const startPhoto = held?.reviews.find((review) => review.reviewId === from)?.photos?.[photoIndex];
  const flies = !!start && !!startPhoto;
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || (flies && !placed)) return;
    opened.current = true;
    void (async () => {
      let next: Flight | null = null;
      if (flies) {
        const to = await measureView(photoViews.current[from]);
        if (to) next = { uri: sizedPhoto(startPhoto!.url, Dimensions.get('window').width), from: start!.rect, to };
      }
      await zoom.open(next);
      zoom.land();
      zoomSource(zoomName)?.hide(null);
      ready.current = true;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed, flies]);

  // Cerrar: regresa al cuadro de la reseña y la foto que se ven ahora.
  const closing = useRef(false);
  const dismiss = async (dragged = 0, dragStart: ZoomRect | null = null) => {
    if (closing.current || !ready.current) return;
    closing.current = true;
    const source = zoomSource(zoomName);
    let next: Flight | null = null;
    let key: string | null = null;
    for (const reviewId of showing.current) {
      const review = reviewsRef.current?.find((item) => item.reviewId === reviewId);
      const index = photoAt.current[reviewId] ?? 0;
      const photo = review?.photos?.[index];
      if (!source || !photo) continue;
      const shown = dragStart && reviewId === showing.current[0] ? dragStart : await measureView(photoViews.current[reviewId]);
      const to = shown && { ...shown, x: shown.x + dragged };
      // Solo si su foto está a la vista.
      if (!to || to.y + to.height < insets.top + Layout.nav || to.y > screenHeight) continue;
      key = `${reviewId}:${index}`;
      await source.reveal?.(key);
      const tile = await source.measure(key);
      if (tile) next = { uri: sizedPhoto(photo.url, Dimensions.get('window').width), from: tile, to };
      break;
    }
    if (next && key) source?.hide(key);
    await zoom.close(next);
    source?.hide(null);
    if (router.canGoBack()) router.back(); else router.replace({ pathname: '/foodie/[id]', params: { id } });
  };
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { void dismissRef.current(); return true; });
    return () => sub.remove();
  }, []);

  // Desde la orilla izquierda (iOS): la pantalla sigue al dedo y, al soltar, regresa a su cuadro.
  const dragStart = useRef<ZoomRect | null>(null);
  const snapBack = () => { if (reduceRef.current) dragX.setValue(0); else Animated.spring(dragX, { toValue: 0, ...SHEET_SPRING }).start(); };
  const edge = useRef(PanResponder.create({
    // Como push-screen: solo un arrastre claro desde la orilla en iOS; en Android lo hace el gesto de atrás.
    onMoveShouldSetPanResponderCapture: (_event, gesture) => Platform.OS === 'ios' && !closing.current
      && gesture.x0 <= EDGE_BACK.edge && gesture.dx > 8 && gesture.dx > Math.abs(gesture.dy) * 1.5,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      dragStart.current = null;
      void measureView(photoViews.current[showing.current[0]]).then((rect) => { dragStart.current = rect; });
    },
    onPanResponderMove: (_event, gesture) => dragX.setValue(Math.max(0, gesture.dx)),
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dx > screenWidth * EDGE_BACK.distance || gesture.vx > EDGE_BACK.velocity) void dismissRef.current(Math.max(0, gesture.dx), dragStart.current);
      else snapBack();
    },
    onPanResponderTerminate: () => snapBack(),
  })).current;

  const onNear = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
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
  // Las que ocupan buena parte de la pantalla: de una de ellas sale el regreso.
  const onShowing = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const ids = viewableItems.map((token) => (token.item as AuthorReview).reviewId);
    if (ids.length) showing.current = ids;
  }).current;
  const viewability = useRef([
    { viewabilityConfig: { itemVisiblePercentThreshold: 1 }, onViewableItemsChanged: onNear },
    { viewabilityConfig: { viewAreaCoveragePercentThreshold: 30 }, onViewableItemsChanged: onShowing },
  ]).current;

  // Lo que no vuela aparece con el zoom (al final, para que primero se vea la foto) y se
  // aparta con el dedo; el fondo deja ver el perfil al arrastrar.
  const contentOpacity = zoom.progress.interpolate(zoom.flight ? { inputRange: [0, 0.6, 1], outputRange: [0, 0, 1] } : { inputRange: [0, 1], outputRange: [0, 1] });
  const backdrop = Animated.multiply(zoom.progress, dragX.interpolate({ inputRange: [0, screenWidth], outputRange: [1, 0.3], extrapolate: 'clamp' }));

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg, opacity: backdrop }]} />
      <Animated.View style={[s.root, { paddingTop: insets.top, opacity: contentOpacity, transform: [{ translateX: dragX }] }]}>
        <NavBar title="Reseñas" onBack={() => { void dismiss(); }} />
        {!reviews ? (
          <Loading label="Cargando reseñas" shape={<PostShape count={2} />} />
        ) : !reviews.length ? (
          <View style={{ flex: 1, paddingBottom: insets.bottom }}><EmptyState icon="star-outline" title="Todavía no hay reseñas" /></View>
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
            viewabilityConfigCallbackPairs={viewability}
            ItemSeparatorComponent={Separator}
            contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item: review }) => (
              <ReviewPost
                review={review}
                author={author}
                width={screenWidth}
                initialPhoto={review.reviewId === from ? photoIndex : 0}
                loadPhotos={near.has(review.reviewId)}
                like={likes[review.reviewId] ?? { count: 0, mine: false }}
                comments={comments[review.reviewId] ?? 0}
                onToggleLike={own ? undefined : (like) => toggleLike(review, like)}
                photoRef={(view) => { photoViews.current[review.reviewId] = view; }}
                onPhotoChange={(index) => { photoAt.current[review.reviewId] = index; }}
                // Comentar se queda en el perfil: el panel de comentarios de esa reseña.
                onComment={() => router.push({ pathname: '/comentarios/[id]', params: { id: review.reviewId, autor: id, ...(own ? { propio: '1' } : {}) } })}
                onShare={() => { void shareReview({ author: author.name || 'Alguien', stars: review.stars, note: review.note, placeId: review.placeId, placeName: review.placeName }); }}
                onOpenPlace={() => router.push({ pathname: '/patio/[id]', params: { id: review.placeId } })}
                // El platillo de la foto: la ficha baja hasta él (si hoy no está, abre arriba).
                onOpenDish={(dish) => router.push({ pathname: '/patio/[id]', params: { id: review.placeId, platillo: dish } })}
              />
            )}
          />
        )}
      </Animated.View>
      {Platform.OS === 'ios' && <View style={s.edge} {...edge.panHandlers} />}
      <ZoomFlight flight={zoom.flight} progress={zoom.progress} />
    </View>
  );
}

function Separator() {
  return <View style={{ height: POST_GAP }} />;
}

const s = StyleSheet.create({
  root: { flex: 1 },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: EDGE_BACK.edge },
});
