import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { goBack } from '@/lib/navigation';
import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeScrollView } from '@/components/top-content-fade';
import { BackLight } from '@/components/back-light';
import { CompactButton } from '@/components/compact-button';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { LoadError, RetryLine } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { ListShape } from '@/components/placeholder';
import { PeopleSuggestions } from '@/components/people-suggestions';
import { AvatarCircle } from '@/components/avatar-circle';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { PERIOD_LABELS, periodFromDaysAgo } from '@/lib/menu-tile';
import { formatLikeAuthors, markReviewLikesSeen } from '@/lib/activity-feed';
import { getDemoReviewLikeEvents, getMyReviewLikeEvents, type MyReviewLikeEvent } from '@/lib/review-likes';
import { commentTimeLabel, getMyCommentEvents, type MyCommentEvent } from '@/lib/review-comments';
import { acceptFollowRequest, declineFollowRequest, getFollowRequests, type FollowRequest } from '@/lib/profile-privacy';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { answerDemoFollowRequest, demoCommentEvents, demoFollowRequests, demoReviewLikeEvents, isDemoProfileId } from '@/lib/demo-community';

// Espejo de app/resenas.tsx (Actividad, Fondero) del lado Foodie: la misma
// reciprocidad, aplicada a quien escribe una reseña en vez de a quien
// publica un menú — grounded en The Cold Start Problem (compromiso mutuo en
// ambos lados de la red, no solo en el lado que publica).
type ActivityEvent =
  | ({ type: 'like' } & MyReviewLikeEvent)
  | ({ type: 'comment'; daysAgo: number } & MyCommentEvent);

export default function NotificacionesScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { onScroll } = useTabBarScroll();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [requests, setRequests] = useState<FollowRequest[]>([]);
  const [answering, setAnswering] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  // Likes, comentarios y respuestas en una sola línea de tiempo; las
  // solicitudes para seguirte van primero porque esperan una respuesta.
  const load = useCallback(() => {
    markReviewLikesSeen().catch(() => {});
    const now = Date.now();
    return Promise.all([
      getMyReviewLikeEvents(),
      getMyCommentEvents(),
      getFollowRequests(),
    ]).then(([likes, realComments, realPending]) => {
      // En desarrollo, sin cuenta: comentarios, respuestas y solicitudes de ejemplo
      // (lib/demo-community), para ver la actividad completa.
      const demo = __DEV__ && !likes.length && !realComments.length && !realPending.length;
      const comments = demo ? demoCommentEvents(now) : realComments;
      const pending = demo ? demoFollowRequests(now) : realPending;
      const likeEvents = (demo ? demoReviewLikeEvents() : likes.length || realComments.length ? likes : getDemoReviewLikeEvents('foodie-demo'))
        .map((event): ActivityEvent => ({ type: 'like', ...event }));
      const commentEvents = comments.map((event): ActivityEvent => ({
        type: 'comment', ...event, daysAgo: Math.max(0, Math.floor((now - new Date(event.createdAt).getTime()) / 86400000)),
      }));
      setEvents([...commentEvents, ...likeEvents].sort((a, b) => a.daysAgo - b.daysAgo));
      setRequests(pending);
      setFailed(false);
      setLoaded(true);
      // Sin red se queda lo que ya se veía: no saber no es «no hay nada».
    }).catch(() => { setFailed(true); setLoaded(true); });
  }, []);
  const retry = () => { setLoaded(false); void load(); };

  const answer = async (request: FollowRequest, accept: boolean) => {
    if (answering) return;
    // Solicitud de ejemplo: se contesta solo en el teléfono.
    if (isDemoProfileId(request.followerId)) {
      answerDemoFollowRequest(request, accept);
      setRequests((current) => current.filter((item) => item.followerId !== request.followerId));
      return;
    }
    setAnswering(request.followerId);
    try {
      if (accept) await acceptFollowRequest(request.followerId);
      else await declineFollowRequest(request.followerId);
      setRequests((current) => current.filter((item) => item.followerId !== request.followerId));
    } catch {
      Alert.alert(noWidow('No se guardó tu respuesta'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setAnswering(null);
    }
  };
  // Abre la ficha justo en la reseña (la tuya, con sus comentarios a la vista).
  const openReview = (fonditaId: string | undefined, reviewId: string | undefined) => {
    if (!fonditaId) return;
    router.push({ pathname: '/patio/[id]', params: { id: fonditaId, ...(reviewId ? { resena: reviewId } : {}) } });
  };
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);

  // Mismo agrupado por periodo que Menús y Actividad, con la misma regla
  // (lib/menu-tile.ts). Sin etiqueta si todo cae en un periodo.
  const groups = (['week', 'month', 'older'] as const)
    .map((key) => ({ key, label: PERIOD_LABELS[key], items: events.filter((event) => periodFromDaysAgo(event.daysAgo) === key) }))
    .filter((group) => group.items.length > 0);
  const showGroupLabels = groups.length > 1;

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav}
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: bottomTabClearance(insets.bottom) }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}>
        {failed && (groups.length > 0 || requests.length > 0) && <RetryLine text="No pudimos actualizar" onRetry={() => { void load(); }} />}
        {!!requests.length && (
          <View>
            <GroupLabel first>Solicitudes para seguirte</GroupLabel>
            <Group>
              {requests.map((request) => (
                <Row
                  key={request.followerId}
                  lead={<TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={`Ver perfil de ${request.name}`} onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: request.followerId } })}>
                    <AvatarCircle name={request.name} avatarUrl={request.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />
                  </TouchableOpacity>}>
                  <Text style={[s.rowText, { color: theme.text }]}><Text style={s.rowAuthor}>{request.name}</Text> quiere seguirte</Text>
                  <View style={s.requestActions}>
                    <CompactButton tone="ink" label="Confirmar" disabled={!!answering} busy={answering === request.followerId} onPress={() => { void answer(request, true); }} accessibilityLabel={`Confirmar a ${request.name}`} />
                    <CompactButton tone="neutral" label="Eliminar" disabled={!!answering} onPress={() => { void answer(request, false); }} accessibilityLabel={`Eliminar la solicitud de ${request.name}`} />
                  </View>
                </Row>
              ))}
            </Group>
          </View>
        )}
        {groups.length ? (
          groups.map((group, groupIndex) => (
            <View key={group.key}>
              {showGroupLabels ? <GroupLabel first={groupIndex === 0 && !requests.length}>{group.label}</GroupLabel> : <View style={s.unlabeled} />}
              <Group>
                {group.items.map((event, index) => event.type === 'comment' ? (
                  // Como la actividad de Instagram: quién y dónde en negritas, el comentario
                  // en gris (dos renglones) y la hora; tocarlo abre la ficha en esa reseña.
                  <Row
                    key={event.id}
                    top
                    onPress={() => openReview(event.fonditaId, event.reviewId)}
                    accessibilityLabel={`${event.author} ${event.kind === 'reply' ? 'te respondió' : 'comentó tu reseña'} en ${event.fonditaName}: ${event.body}. Ver la reseña`}
                    lead={<AvatarCircle name={event.author} avatarUrl={event.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                    right={<Ionicons name="chatbubble" size={16} color={theme.accent} />}>
                    <Text style={[s.rowText, { color: theme.text }]}>
                      <Text style={s.rowAuthor}>{event.author}</Text>{event.kind === 'reply' ? ' te respondió en ' : ' comentó tu reseña de '}<Text style={s.rowAuthor}>{event.fonditaName}</Text>
                    </Text>
                    <Text style={[s.rowQuote, { color: theme.textSecondary }]} numberOfLines={2}>{`«${event.body}»`}</Text>
                    <Text style={[s.rowTime, { color: theme.textMute }]}>{commentTimeLabel(event.createdAt)}</Text>
                  </Row>
                ) : (
                  <Row
                    key={`${event.reviewId}-${index}`}
                    top
                    onPress={() => openReview(event.fonditaId, event.reviewId)}
                    accessibilityLabel={`A ${formatLikeAuthors(event.authors.map((author) => author.name))} ${event.authors.length === 1 ? 'le gustó' : 'les gustó'} tu reseña de ${event.fonditaName}. Ver la reseña`}
                    lead={<AvatarCircle name={event.authors[0]?.name ?? '?'} avatarUrl={event.authors[0]?.avatarUrl} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                    right={<Ionicons name="heart" size={16} color={theme.accent} />}>
                    <Text style={[s.rowText, { color: theme.text }]}>
                      A <Text style={s.rowAuthor}>{formatLikeAuthors(event.authors.map((author) => author.name))}</Text> {event.authors.length === 1 ? 'le gustó' : 'les gustó'} tu reseña de <Text style={s.rowAuthor}>{event.fonditaName}</Text>
                    </Text>
                    <Text style={[s.rowTime, { color: theme.textMute }]}>{event.daysAgo === 0 ? 'Hoy' : `Hace ${event.daysAgo} ${event.daysAgo === 1 ? 'día' : 'días'}`}</Text>
                  </Row>
                ))}
              </Group>
            </View>
          ))
        ) : !loaded ? (
          <Loading label="Cargando tu actividad" shape={<ListShape rows={4} />} />
        ) : failed ? (
          !requests.length && <LoadError title="No pudimos cargar tu actividad" onRetry={retry} />
        ) : (
          <EmptyState icon="heart-outline" title="Aquí te enteras cuando les gusta o comentan tu reseña." />
        )}
        {/* Como la Actividad de Instagram: al final, «Sugerencias para ti». */}
        <PeopleSuggestions plain={false} />
      </FadeScrollView>
      <NavBar floating title="Actividad" onBack={() => goBack('/cuenta')} />
      <BottomTabBar variant="foodie" lit={theme.isDark} />
      </BackLight>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },

    rowText: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
    rowAuthor: { fontWeight: '700' },
    rowQuote: { marginTop: 2, fontSize: 13, lineHeight: 18 },
    rowTime: { ...Type.caption, marginTop: 2 },
    unlabeled: { height: 8 },
    requestActions: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  });
}
