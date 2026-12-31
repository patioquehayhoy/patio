import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { sizedPhoto } from '@/lib/photo-size';
import { useOpenTab } from '@/lib/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { Segmented } from '@/components/choice';
import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row, Tile } from '@/components/group';
import { AvatarCircle } from '@/components/avatar-circle';
import { CommentComposer } from '@/components/comment-thread';
import { NavBar } from '@/components/nav-bar';
import { LoadError, RetryLine } from '@/components/load-error';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { formatLikeAuthors, markActivitySeen } from '@/lib/activity-feed';
import { getDishLikeEvents, type DishLikeEvent } from '@/lib/dish-likes';
import { demoNoticeLikeEvents, getNoticeLikeEvents, type NoticeLikeEvent } from '@/lib/notice-like-events';
import { fonderoPalette } from '@/lib/fondero-palette';
import { menuPublicationState, useMenuHistoryController } from '@/lib/controllers/useMenuHistoryController';
import { demoPatioReviews } from '@/lib/controllers/usePatioDetailController';
import { hasDish, likedDishPhoto } from '@/lib/liked-dish';
import { getCartaData, getFonditaId, getFonditaName } from '@/lib/menu-store';
import { PERIOD_LABELS, periodFromDaysAgo, tileSize } from '@/lib/menu-tile';
import { getPublicPatioReviews, replyToReview, type PublicPatioReview } from '@/lib/ratings';
import { writeErrorMessage } from '@/lib/content-safety';
import { getDemoPatioStats, type PatioStatsSnapshot } from '@/lib/patio-stats';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { Layout, Radius, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Una reseña trae texto y calificación propios — a diferencia de un "like"
// de Instagram, que no tiene contenido y por eso SÍ se puede fusionar en una
// fila ("Juan, María y 2 más..."). Fusionar reseñas reales perdería su texto
// y el botón Responder por evento; un like a un platillo (lib/dish-likes.ts)
// SÍ se fusiona, mismo criterio que usa Instagram (agrupa likes, nunca
// comentarios). Las dos conviven en una sola línea de tiempo, igual que en
// la pestaña de actividad real de Instagram. Los «me gusta» de tu promoción (`promo`, 22 dic 2026)
// se juntan igual, uno por promoción.
type ActivityItem = {
  key: string;
  kind: 'review' | 'like' | 'promo';
  author: string;
  /** Lo mismo para VoiceOver, con el número completo. */
  spokenAuthor?: string;
  avatarUrl?: string;
  stars: number;
  note?: string;
  tags: string[];
  daysAgo: number;
  reviewId?: string;
  userId?: string;
  businessReply?: string;
  canReply: boolean;
  dishName?: string;
  likeCount?: number;
  likeAuthors?: { name: string; avatarUrl?: string }[];
  noticeId?: string;
  image?: string | null;
  onFicha?: boolean;
};

// Actividad del negocio (1 dic 2026): la abre la campana de Mi Patio, como la del
// perfil del comensal. Solo lo que pasó (reseñas y me gusta), cada renglón con lo suyo;
// los números del día viven en Hoy. Sin pestañas encima ni vueltas a otra pantalla.
const OPENED_KEY = 'patio.activity.opened';

export default function ResenasScreen() {
  const openTab = useOpenTab();
  // «Contestar» desde Hoy (Parco, 28 dic 2026): abre en «Sin contestar» con la primera lista para
  // escribir. Contestar la saca; verla no (verla no es contestarla).
  const { contestar } = useLocalSearchParams<{ contestar?: string }>();
  const [view, setView] = useState<'todo' | 'pendientes'>(contestar ? 'pendientes' : 'todo');
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const c = fonderoPalette(theme.isDark);
  const { menus, loading: menusLoading } = useMenuHistoryController();
  const [reviews, setReviews] = useState<PublicPatioReview[]>([]);
  const [dishLikes, setDishLikes] = useState<DishLikeEvent[]>([]);
  const [promoLikes, setPromoLikes] = useState<NoticeLikeEvent[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [demo, setDemo] = useState<PatioStatsSnapshot | null>(null);
  // Actividad abre completa (22 dic 2026): reseñas, «me gusta» de platillos y de la promoción
  // llegan juntos. Antes salía «Todavía nada por aquí» y luego cada cosa por su lado.
  const [loaded, setLoaded] = useState(false);
  // Sin red no es «todavía no hay nada»: se queda lo que había y se dice.
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    const fonditaId = getFonditaId();
    const demoSeed = fonditaId || DEMO_BUSINESS_ID;
    setDemo(getDemoPatioStats(demoSeed));
    markActivitySeen().catch(() => {});
    if (!fonditaId) {
      setReviews([]);
      setDishLikes([]);
      setPromoLikes(demoNoticeLikeEvents());
      setLoaded(true);
      return Promise.resolve();
    }
    return Promise.all([
      getPublicPatioReviews(fonditaId),
      getDishLikeEvents(fonditaId),
      getNoticeLikeEvents(fonditaId),
    ]).then(([nextReviews, nextDishLikes, nextPromoLikes]) => {
      setReviews(nextReviews);
      setDishLikes(nextDishLikes);
      setPromoLikes(nextPromoLikes);
      setFailed(false);
    }).catch(() => setFailed(true)).finally(() => setLoaded(true));
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);
  // Lo nuevo va iluminado, como la actividad de Instagram (Parco, 21 dic 2026): las reseñas sin
  // contestar y los «me gusta» de hoy. Al tocarlo se apaga y se queda apagado.
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  // Lo que ya abriste se sabe antes de enseñar la lista: nada se ilumina y luego se apaga.
  const [openedRead, setOpenedRead] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(OPENED_KEY).then((raw) => { if (raw) setOpened(new Set(JSON.parse(raw) as string[])); }).catch(() => {}).finally(() => setOpenedRead(true));
  }, []);
  const ready = loaded && openedRead && !menusLoading;
  const open = (key: string) => {
    if (opened.has(key)) return;
    const next = new Set(opened).add(key);
    setOpened(next);
    AsyncStorage.setItem(OPENED_KEY, JSON.stringify([...next].slice(-500))).catch(() => {});
  };
  const placeName = getFonditaName().trim() || (getFonditaId() ? 'Tu negocio' : 'Fonda Doña Rosa');
  // Negocio de ejemplo: la respuesta se queda en el teléfono (no hay servidor).
  const [demoReplies, setDemoReplies] = useState<Record<string, string>>({});
  const [sendingReply, setSendingReply] = useState(false);
  const sendReply = async (item: ActivityItem) => {
    if (!getFonditaId() && item.userId && reply.trim()) {
      setDemoReplies((current) => ({ ...current, [item.userId!]: reply.trim() }));
      setReply('');
      setReplyingTo(null);
      return;
    }
    if (!item.reviewId || !reply.trim() || sendingReply) return;
    setSendingReply(true);
    try {
      await replyToReview(item.reviewId, reply);
      setReply('');
      setReplyingTo(null);
      load();
    } catch (error) {
      Alert.alert(noWidow('No pudimos responder'), noWidow(writeErrorMessage(error, 'Inténtalo otra vez cuando tengas conexión.')));
    } finally {
      setSendingReply(false);
    }
  };

  // El platillo de cada «me gusta» (Parco y Jev, 22 dic 2026), como Instagram: su foto a la derecha
  // (87 % de los negocios entiende así más rápido cuál es) y tocarlo lleva a tu ficha en ese platillo,
  // iluminado, si hoy está (56 %); si hoy no está o lo quitaste, al panel de quién le dio «me gusta» y
  // en qué menú. El aviso se queda aunque lo quites: el platillo vuelve otro día.
  const carta = getCartaData();
  const live = menus.find((menu) => menuPublicationState(menu) === 'live');
  const photoSources = useMemo(() => [...menus.map((menu) => menu.secciones), carta], [menus, carta]);
  const onToday = (name: string) => hasDish(live?.secciones, name) || hasDish(carta, name);
  const openLikedDish = (name: string) => {
    if (onToday(name)) openTab('/mi-patio', { platillo: name });
    else router.push({ pathname: '/me-gusta', params: { platillo: name } });
  };
  // Tu promoción, igual (still aprobado del 22 dic 2026): mientras dura (24 horas) y ningún aviso
  // más nuevo la tapa, tu ficha en ella; después, el panel «Me gusta» con quién.
  const openLikedPromo = (item: ActivityItem) => {
    if (!item.noticeId) return;
    if (item.onFicha) openTab('/mi-patio', { aviso: item.noticeId });
    else router.push({ pathname: '/me-gusta', params: { aviso: item.noticeId } });
  };
  // Igual con cuenta y en el negocio de ejemplo. La llave cambia con cada «me gusta» nuevo: el
  // renglón se vuelve a iluminar, como Instagram.
  const promoItems = promoLikes.map((event): ActivityItem => ({
    key: `promo-${event.noticeId}-${event.count}`,
    kind: 'promo',
    author: formatLikeAuthors(event.authors.map((a) => a.name), event.count),
    spokenAuthor: formatLikeAuthors(event.authors.map((a) => a.name), event.count, true),
    avatarUrl: event.authors[0]?.avatarUrl,
    stars: 0,
    tags: [],
    daysAgo: event.daysAgo,
    canReply: false,
    likeCount: event.count,
    likeAuthors: event.authors,
    noticeId: event.noticeId,
    image: event.image,
    onFicha: event.onFicha,
  }));

  const hasReal = !!getFonditaId() && (reviews.length > 0 || dishLikes.length > 0 || promoItems.length > 0);
  const items: ActivityItem[] = hasReal
    ? [
        ...reviews.map((review, index): ActivityItem => ({
          key: `review-${review.author}-${index}`,
          kind: 'review',
          author: review.author,
          avatarUrl: review.avatarUrl,
          stars: review.stars,
          note: review.note,
          tags: review.reasons ?? [],
          daysAgo: Math.max(0, Math.floor((Date.now() - review.timestamp) / 86400000)),
          reviewId: review.reviewId,
          userId: review.userId,
          businessReply: review.businessReply,
          canReply: true,
        })),
        ...promoItems,
        ...dishLikes.map((event, index): ActivityItem => ({
          key: `like-${event.dishName}-${index}`,
          kind: 'like',
          author: formatLikeAuthors(event.authors.map((a) => a.name), event.count),
          spokenAuthor: formatLikeAuthors(event.authors.map((a) => a.name), event.count, true),
          avatarUrl: event.authors[0]?.avatarUrl,
          stars: 0,
          tags: [],
          daysAgo: event.daysAgo,
          canReply: false,
          dishName: event.dishName,
          likeCount: event.count,
          likeAuthors: event.authors,
        })),
      ].sort((a, b) => a.daysAgo - b.daysAgo)
    : demo
    ? [
        // Las mismas reseñas que se ven en la ficha del negocio de ejemplo (1 dic).
        ...demoPatioReviews(DEMO_BUSINESS_ID).map((review, index): ActivityItem => ({
          key: `review-${review.userId}-${index}`,
          kind: 'review',
          author: review.author,
          stars: review.stars,
          note: review.note,
          tags: review.reasons ?? [],
          daysAgo: Math.max(0, Math.floor((Date.now() - review.timestamp) / 86400000)),
          userId: review.userId,
          businessReply: review.businessReply ?? demoReplies[review.userId],
          canReply: true,
        })),
        ...promoItems,
        ...demo.dishLikes.map((event, index): ActivityItem => ({
          key: `like-${event.dishName}-${index}`,
          kind: 'like',
          author: formatLikeAuthors(event.authors),
          spokenAuthor: formatLikeAuthors(event.authors, event.authors.length, true),
          stars: 0,
          tags: [],
          daysAgo: event.daysAgo,
          canReply: false,
          dishName: event.dishName,
          likeCount: event.authors.length,
          likeAuthors: event.authors.map((name) => ({ name })),
        })),
      ].sort((a, b) => a.daysAgo - b.daysAgo)
    : [];

  // Mismo agrupado por periodo que Menús y con su misma regla (lib/menu-tile.ts):
  // «Este mes» es el mes del calendario. Sin etiqueta si todo cae en un periodo.
  const unanswered = items.filter((item) => item.kind === 'review' && item.canReply && !item.businessReply);
  const pendingView = view === 'pendientes' && unanswered.length > 0;
  const shown = pendingView ? unanswered : items;
  const groups = (['week', 'month', 'older'] as const)
    .map((key) => ({ key, label: PERIOD_LABELS[key], items: shown.filter((item) => periodFromDaysAgo(item.daysAgo) === key) }))
    .filter((group) => group.items.length > 0);
  const showGroupLabels = groups.length > 1;

  const firstPending = unanswered[0]?.userId;
  const [autoOpened, setAutoOpened] = useState(false);
  useEffect(() => {
    if (!contestar || autoOpened || !ready || !firstPending) return;
    setAutoOpened(true);
    setReplyingTo(firstPending);
    setReply('');
  }, [contestar, autoOpened, ready, firstPending]);

  const renderItem = (item: ActivityItem) => {
    const answered = !!item.businessReply;
    const isLike = item.kind !== 'review';
    const fresh = !opened.has(item.key) && (isLike ? item.daysAgo === 0 : item.canReply && !answered);
    const onPress = item.kind === 'promo'
      ? () => { open(item.key); openLikedPromo(item); }
      : item.kind === 'like'
      ? () => { open(item.key); if (item.dishName) openLikedDish(item.dishName); }
      : () => { open(item.key); if (item.canReply && !answered && replyingTo !== item.userId) { setReplyingTo(item.userId ?? null); setReply(''); } };
    const time = item.daysAgo === 0 ? 'Hoy' : `${item.daysAgo}d`;
    const spokenTime = item.daysAgo === 0 ? 'hoy' : item.daysAgo === 1 ? 'hace 1 día' : `hace ${item.daysAgo} días`;
    const liked = isLike ? `${item.likeCount === 1 ? 'le dio' : 'le dieron'} me gusta a` : '';
    const photo = item.kind === 'promo' ? item.image ?? undefined : item.kind === 'like' && item.dishName ? likedDishPhoto(item.dishName, photoSources) : undefined;
    // La reseña entera en una parada: quién, cuántas estrellas, qué dijo y cuándo.
    const spokenReview = [`${item.author} calificó tu menú`, `${item.stars} de 5 estrellas`, item.note, item.tags.join(', '),
      answered ? `${placeName} respondió: ${item.businessReply}` : '', spokenTime].filter(Boolean).join('. ');
    const replying = item.canReply && !answered && replyingTo === item.userId;
    return (
    <View key={item.key}>
    <Row
      top
      lit={fresh}
      onPress={onPress}
      accessibilityLabel={isLike ? `${item.spokenAuthor ?? item.author} ${liked} ${item.kind === 'promo' ? 'tu promoción' : item.dishName}, ${spokenTime}` : spokenReview}
      accessibilityHint={item.kind === 'promo'
        ? (item.onFicha ? 'Abre tu ficha en la promoción' : 'Abre quién le dio me gusta')
        : item.kind === 'like'
        ? (item.dishName && onToday(item.dishName) ? 'Abre tu ficha en ese platillo' : 'Abre quién le dio me gusta')
        : item.canReply && !answered ? 'Toca para responder' : undefined}
      right={photo ? <Tile><Image source={{ uri: sizedPhoto(photo, Layout.tile, true) }} recyclingKey={item.key} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" transition={0} accessible={false} /></Tile> : undefined}
      lead={isLike ? (
        <LikeAvatarStack authors={item.likeAuthors ?? []} backgroundColor={c.iconBg} textColor={c.textSecondary} ringColor={c.surface} accent={c.accent} />
      ) : (
        <AvatarCircle name={item.author} avatarUrl={item.avatarUrl} backgroundColor={c.iconBg} textColor={c.textSecondary} />
      )}>
        {/* Como Instagram, cuándo va al final del texto, en gris y pegado a la última palabra. */}
        <Text style={[s.rowText, { color: c.text }]}>
          <Text style={s.rowAuthor}>{item.author}</Text>{item.kind === 'promo'
            ? ` ${liked} tu promoción`
            : item.kind === 'like'
            ? <> {liked} <Text style={s.rowAuthor}>{item.dishName}</Text></>
            : ' calificó tu menú'}{'\u00A0'}<Text style={{ color: c.textMute }}>{time}</Text>
        </Text>
        {!isLike && (
          <View style={s.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Ionicons key={n} name={n <= item.stars ? 'star' : 'star-outline'} size={12} color={n <= item.stars ? c.accent : c.textMute} />
            ))}
          </View>
        )}
        {!!item.note && <Text style={[s.reviewNote, { color: c.text }]}>{item.note}</Text>}
        {!!item.tags.length && (
          <View style={s.tagsRow}>
            {item.tags.map((tag) => (
              <View key={tag} style={[s.tag, { backgroundColor: c.iconBg }]}>
                <Text style={[s.tagText, { color: c.textSecondary }]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
        {item.canReply && answered && (
          <Text style={[s.reply, { color: c.textSecondary }]}><Text style={[s.rowAuthor, { color: c.text }]}>{placeName}</Text> {item.businessReply}</Text>
        )}
    </Row>
      {replying && (
        // El mismo campo de los comentarios, con su botón de enviar (Parco, 21 dic 2026: un botón y
        // no «Publicar respuesta» escrito). Fuera de la fila, que es un solo botón: adentro,
        // VoiceOver no llegaba al campo ni a enviar. Se queda en la columna del texto.
        <View style={[s.replyRow, { paddingLeft: Layout.inset + tileSize(fontScale) + Layout.gap }]}>
          <CommentComposer value={reply} onChangeText={setReply} placeholder={`Responder a ${item.author}`} sending={sendingReply}
            onSend={() => { void sendReply(item); }} sendLabel="Publicar respuesta" autoFocus maxLength={600} style={s.replyComposer} />
        </View>
      )}
    </View>
    );
  };

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingTop: 4, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        {!ready ? (
          <Loading label="Cargando tu actividad" shape={<ListShape rows={[3, 3]} lead="round" right="value" />} />
        ) : groups.length ? (
          <>
            {failed && <RetryLine text="No pudimos actualizar" onRetry={() => { void load(); }} />}
            {unanswered.length > 0 && (
              <Segmented style={s.filter} value={pendingView ? 'pendientes' : 'todo'} onChange={setView}
                options={[{ key: 'todo', label: 'Todo' }, { key: 'pendientes', label: `Sin contestar · ${unanswered.length}` }] as const} />
            )}
            {groups.map((group) => (
              <View key={group.key}>
                {showGroupLabels ? <GroupLabel first={group === groups[0] && !unanswered.length} style={group === groups[0] && unanswered.length ? s.afterFilter : undefined}>{group.label}</GroupLabel> : null}
                <Group>{group.items.map(renderItem)}</Group>
              </View>
            ))}
          </>
        ) : failed ? (
          <LoadError title="No pudimos cargar tu actividad" onRetry={() => { setLoaded(false); void load(); }} />
        ) : (
          <EmptyState icon="heart-outline" title="Aquí llegan tus reseñas y me gusta." action="Ver tu ficha" onAction={() => openTab('/mi-patio')} />
        )}
      </FadeScrollView>
      <NavBar floating title="Actividad" onBack={() => (router.canGoBack() ? router.back() : router.replace('/mi-patio'))} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  rowText: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  rowAuthor: { fontWeight: '700' },
  starsRow: { flexDirection: 'row', gap: 4, marginTop: 6 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radius.tag, borderCurve: 'continuous' },
  tagText: { fontSize: 11, lineHeight: 14, fontWeight: '500' },
  reviewNote: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  // La respuesta, como en la ficha: el nombre del negocio y lo que contestó.
  reply: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  // A 8 del texto de la reseña y con 20 abajo, como cuando iba adentro de la fila.
  replyRow: { paddingRight: Layout.inset, paddingBottom: Layout.inset },
  replyComposer: { marginTop: -4 },
  // El mismo aire arriba y abajo del filtro (QA de Parco, 31 dic 2026): 16 de la barra y 16 a su etiqueta.
  filter: { marginTop: 12 },
  afterFilter: { paddingTop: 16 },

});
