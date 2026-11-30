import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { AvatarCircle } from '@/components/avatar-circle';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { DishLikeDetailSheet, type DishLikeAuthor } from '@/components/dish-like-detail-sheet';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { formatLikeAuthors, markActivitySeen } from '@/lib/activity-feed';
import { getDishLikeDetail, getDishLikeEvents, type DishLikeEvent } from '@/lib/dish-likes';
import { fonderoPalette } from '@/lib/fondero-palette';
import { dateLabel, defaultHistoryTitle, useMenuHistoryController } from '@/lib/controllers/useMenuHistoryController';
import { getFonditaId } from '@/lib/menu-store';
import { PERIOD_LABELS, periodFromDaysAgo } from '@/lib/menu-tile';
import { getPublicPatioReviews, replyToReview, type PublicPatioReview } from '@/lib/ratings';
import { writeErrorMessage } from '@/lib/content-safety';
import { getBusinessInsights, getDishLikeCounts, type BusinessInsights, type DishLikeCount } from '@/lib/business-stats';
import { getPeakTime, getProStatus } from '@/lib/business-pro';
import { getDemoPatioStats, type PatioStatsSnapshot } from '@/lib/patio-stats';
import { DEMO_BUSINESS_ID, getDemoBusinessSnapshot } from '@/lib/business-demo';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { Layout, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Una reseña trae texto y calificación propios — a diferencia de un "like"
// de Instagram, que no tiene contenido y por eso SÍ se puede fusionar en una
// fila ("Juan, María y 2 más..."). Fusionar reseñas reales perdería su texto
// y el botón Responder por evento; un like a un platillo (lib/dish-likes.ts)
// SÍ se fusiona, mismo criterio que usa Instagram (agrupa likes, nunca
// comentarios). Las dos conviven en una sola línea de tiempo, igual que en
// la pestaña de actividad real de Instagram.
type ActivityItem = {
  key: string;
  kind: 'review' | 'like';
  author: string;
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
};

export default function ResenasScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const { onScroll } = useTabBarScroll();
  const { menus } = useMenuHistoryController();
  const [reviews, setReviews] = useState<PublicPatioReview[]>([]);
  const [dishLikes, setDishLikes] = useState<DishLikeEvent[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [demo, setDemo] = useState<PatioStatsSnapshot | null>(null);
  // Tablero arriba de la actividad: seguidores (tocar abre quién te sigue), «me
  // gusta» en platillos y lo que más gusta. Solo el dueño lo ve.
  const [insights, setInsights] = useState<BusinessInsights | null>(null);
  const [topDishes, setTopDishes] = useState<DishLikeCount[]>([]);
  // Pro: cuándo hay más interés (los avisos especiales se crean en «Crear»).
  const [peak, setPeak] = useState<{ day: string; hour: number } | null>(null);
  const load = useCallback(() => {
    const fonditaId = getFonditaId();
    const demoSeed = fonditaId || DEMO_BUSINESS_ID;
    setDemo(getDemoPatioStats(demoSeed));
    markActivitySeen().catch(() => {});
    if (!fonditaId) {
      const snapshot = getDemoBusinessSnapshot(DEMO_BUSINESS_ID);
      setReviews([]);
      setDishLikes([]);
      setInsights(snapshot?.insights ?? null);
      setTopDishes(snapshot?.dishes ?? []);
      setPeak(null);
      return Promise.resolve();
    }
    return Promise.all([
      getPublicPatioReviews(fonditaId).then(setReviews).catch(() => setReviews([])),
      getDishLikeEvents(fonditaId).then(setDishLikes).catch(() => setDishLikes([])),
      getBusinessInsights(fonditaId).then(setInsights).catch(() => setInsights(null)),
      getDishLikeCounts(fonditaId).then((counts) => setTopDishes(counts.slice(0, 3))).catch(() => setTopDishes([])),
      getProStatus(fonditaId).then(async (status) => {
        setPeak(status?.proUntil ? await getPeakTime(fonditaId).catch(() => null) : null);
      }).catch(() => { setPeak(null); }),
    ]);
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);
  const sendReply = async (item: ActivityItem) => {
    if (!item.reviewId || !reply.trim()) return;
    try {
      await replyToReview(item.reviewId, reply);
      setReply('');
      setReplyingTo(null);
      load();
    } catch (error) {
      Alert.alert(noWidow('No se pudo responder'), noWidow(writeErrorMessage(error, 'Intenta nuevamente cuando tengas conexión.')));
    }
  };

  // Nombre del MENÚ (no de la fecha en crudo) donde vivía el platillo ese
  // día — buscado fresco cada vez, nunca guardado: si renombras el menú
  // después, el detalle ya muestra el nombre nuevo solo, sin copia vieja.
  const menuLabelForFecha = (fecha: string) => {
    const menu = menus.find((m) => m.fecha === fecha);
    return menu ? (menu.nombre || defaultHistoryTitle(menu)) : dateLabel(fecha);
  };

  const [detailDish, setDetailDish] = useState<{ name: string; authors: DishLikeAuthor[] } | null>(null);
  const openDishLikeDetail = async (dishName: string) => {
    const fonditaId = getFonditaId();
    if (fonditaId) {
      const detail = await getDishLikeDetail(fonditaId, dishName).catch(() => null);
      if (detail) {
        setDetailDish({
          name: detail.dishName,
          authors: detail.authors.map((author) => ({ name: author.name, avatarUrl: author.avatarUrl, label: menuLabelForFecha(author.fecha) })),
        });
        return;
      }
    }
    // Demo/sin cuenta: junta todos los eventos de ejemplo de ese platillo
    // (puede haber más de uno) en vez de solo el grupo del día que se tocó.
    // No hay menú real que cruzar aquí — es texto relativo, no una fecha real.
    const authors = (demo?.dishLikes ?? [])
      .filter((event) => event.dishName === dishName)
      .flatMap((event) => event.authors.map((name) => ({
        name,
        label: event.daysAgo === 0 ? 'Hoy' : `Hace ${event.daysAgo} ${event.daysAgo === 1 ? 'día' : 'días'}`,
      })));
    setDetailDish({ name: dishName, authors });
  };

  const hasReal = reviews.length > 0 || dishLikes.length > 0;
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
        ...dishLikes.map((event, index): ActivityItem => ({
          key: `like-${event.dishName}-${index}`,
          kind: 'like',
          author: formatLikeAuthors(event.authors.map((a) => a.name)),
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
        ...demo.reviews.map((review, index): ActivityItem => ({
          key: `review-${review.author}-${index}`,
          kind: 'review',
          author: review.author,
          stars: review.stars,
          note: review.note,
          tags: review.tags,
          daysAgo: review.daysAgo,
          canReply: false,
        })),
        ...demo.dishLikes.map((event, index): ActivityItem => ({
          key: `like-${event.dishName}-${index}`,
          kind: 'like',
          author: formatLikeAuthors(event.authors),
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
  const groups = (['week', 'month', 'older'] as const)
    .map((key) => ({ key, label: PERIOD_LABELS[key], items: items.filter((item) => periodFromDaysAgo(item.daysAgo) === key) }))
    .filter((group) => group.items.length > 0);
  const showGroupLabels = groups.length > 1;

  const renderItem = (item: ActivityItem) => (
    <Row
      key={item.key}
      top
      onPress={item.kind === 'like' ? () => { if (item.dishName) openDishLikeDetail(item.dishName); } : undefined}
      lead={item.kind === 'like' ? (
        <LikeAvatarStack authors={item.likeAuthors ?? []} backgroundColor={c.iconBg} textColor={c.textSecondary} ringColor={c.surface} accent={c.accent} />
      ) : (
        <AvatarCircle name={item.author} avatarUrl={item.avatarUrl} backgroundColor={c.iconBg} textColor={c.textSecondary} />
      )}>
        <View style={s.rowHead}>
          <Text style={[s.rowText, { color: c.text }]}>
            <Text style={s.rowAuthor}>{item.author}</Text>{item.kind === 'like'
              ? <> {item.likeCount === 1 ? 'le dio' : 'le dieron'} like a tu <Text style={s.rowAuthor}>{item.dishName}</Text></>
              : ' calificó tu menú'}
          </Text>
          <Text style={[s.rowTime, { color: c.textMute }]}>{item.daysAgo === 0 ? 'Hoy' : `${item.daysAgo}d`}</Text>
        </View>
        {item.kind !== 'like' && (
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
        {item.canReply && (
          !!item.businessReply ? (
            <View style={[s.replyBox, { borderLeftColor: c.accent }]}>
              <Text style={[s.replyLabel, { color: c.accent }]}>{noWidow('Tu respuesta')}</Text>
              <Text style={[s.reviewNote, { color: c.textSecondary }]}>{item.businessReply}</Text>
            </View>
          ) : replyingTo === item.userId ? (
            <View style={[s.replyComposer, { backgroundColor: c.fill }]}>
              <TextInput autoFocus multiline maxLength={600} value={reply} onChangeText={setReply} placeholder="Responde con claridad y respeto…" placeholderTextColor={c.textMute} style={[s.replyInput, { color: c.text }]} />
              <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Publicar respuesta" accessibilityState={{ disabled: !reply.trim() }} style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => sendReply(item)} disabled={!reply.trim()}><Text style={[s.replyAction, { color: reply.trim() ? c.accent : c.textMute }]}>{noWidow('Publicar respuesta')}</Text></TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Responder reseña" style={s.replyButton} onPress={() => { setReplyingTo(item.userId ?? null); setReply(''); }}>
              <Ionicons name="return-down-forward-outline" size={16} color={c.accent} />
              <Text style={[s.replyAction, { color: c.accent }]}>Responder</Text>
            </TouchableOpacity>
          )
        )}
    </Row>
  );

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: bottomTabClearance(insets.bottom) }} showsVerticalScrollIndicator={false}>
        {__DEV__ && !getFonditaId() && <Text style={[s.proSub, { color: c.textSecondary, marginBottom: 16 }]}>{noWidow('Datos de ejemplo · actividad del negocio sin registro')}</Text>}
        {insights && (
          <Group padded>
            <View style={s.insightRow}>
              {([
                [insights.saves, insights.saves === 1 ? 'seguidor' : 'seguidores', insights.savesWeek],
                [insights.dishLikes, 'me gusta en platillos', insights.dishLikesWeek],
              ] as const).map(([value, label, week]) => (
                <TouchableOpacity key={label} style={s.insight} activeOpacity={0.7}
                  disabled={label === 'me gusta en platillos' || (!getFonditaId() && !__DEV__)}
                  onPress={() => router.push({ pathname: '/foodie/seguidores', params: { patio: getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null) } })}
                  accessibilityRole={label === 'me gusta en platillos' ? undefined : 'button'}
                  accessibilityLabel={`${value} ${label}${week ? `, ${week} esta semana` : ''}`}>
                  <Text style={[s.insightValue, { color: c.text }]}>{value}</Text>
                  <Text style={[s.insightLabel, { color: c.textSecondary }]}>{noWidow(label)}</Text>
                  {!!week && <Text style={[s.insightWeek, { color: c.accent }]}>{noWidow(`+${week} esta semana`)}</Text>}
                </TouchableOpacity>
              ))}
            </View>
            {!!topDishes.length && (
              <View style={s.topDishes}>
                <Text style={[s.groupLabel, { color: c.textSecondary }]}>{noWidow('Lo que más gusta')}</Text>
                {topDishes.map((dish) => (
                  <View key={dish.dishName} style={s.topDish} accessible accessibilityLabel={`${dish.displayName}, ${dish.likes} me gusta`}>
                    <Text style={[s.topDishName, { color: c.text }]}>{noWidow(dish.displayName)}</Text>
                    <Ionicons name="heart" size={14} color={c.accent} />
                    <Text style={[s.topDishCount, { color: c.textSecondary }]}>{dish.likes}</Text>
                  </View>
                ))}
              </View>
            )}
            {!!peak && (
              <View style={s.topDishes}>
                <Text style={[s.groupLabel, { color: c.textSecondary }]}>{noWidow('Cuándo hay más interés')}</Text>
                <Text style={[s.topDishName, { color: c.text }]}>{noWidow(`Los ${peak.day} de ${peak.hour} a ${peak.hour + 1} h`)}</Text>
              </View>
            )}
          </Group>
        )}
        {/* «Hoy» (v4 §3): cuántos vieron tu menú y qué les gustó. Crear avisos
            vive en «Crear» (el «＋» de abajo): aquí solo está lo que pasó. */}
        <Group style={s.today}>
          <Row lead={<IconTile icon="stats-chart-outline" />} title="Hoy" sub="Cuántas personas vieron tu menú y qué les gustó" chevron onPress={() => router.push('/hoy')} />
        </Group>
        {groups.length ? (
          groups.map((group) => (
            <View key={group.key}>
              {showGroupLabels ? <GroupLabel>{group.label}</GroupLabel> : <View style={s.today} />}
              <Group>{group.items.map(renderItem)}</Group>
            </View>
          ))
        ) : (
          <EmptyState icon="heart-outline" title="Aún no hay nada que mostrar" body="Cuando alguien deje una reseña en tu perfil, aparecerá aquí." minHeight={280} />
        )}
      </ScrollView>
      <BottomTabBar variant="fondero" />
      <DishLikeDetailSheet
        visible={!!detailDish}
        onClose={() => setDetailDish(null)}
        dishName={detailDish?.name ?? ''}
        authors={detailDish?.authors ?? []}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  today: { marginTop: 16 },
  groupLabel: { ...Type.label },
  insightRow: { flexDirection: 'row', gap: 16 },
  insight: { flex: 1, minWidth: 0 },
  insightValue: { ...Type.section, fontVariant: ['tabular-nums'] },
  insightLabel: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  insightWeek: { marginTop: 4, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  topDishes: { marginTop: 24, gap: 8 },
  topDish: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topDishName: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  topDishCount: { fontSize: 13, lineHeight: 18, fontWeight: '500', fontVariant: ['tabular-nums'] },
  proSub: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  rowHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  rowText: { flex: 1, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  rowAuthor: { fontWeight: '700' },
  rowTime: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  starsRow: { flexDirection: 'row', gap: 4, marginTop: 6 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radius.tag, borderCurve: 'continuous' },
  tagText: { fontSize: 11, lineHeight: 14, fontWeight: '500' },
  reviewNote: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400' },
  replyButton: { minHeight: 44, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  replyAction: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  replyBox: { marginTop: 12, paddingLeft: 12, borderLeftWidth: 2 },
  replyLabel: { ...Type.label },
  replyComposer: { marginTop: 12, paddingHorizontal: 12, paddingTop: 12, borderRadius: Radius.control, borderCurve: 'continuous' },
  replyInput: { minHeight: 70, fontSize: 15, lineHeight: 20, textAlignVertical: 'top' },

});
