import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { Group, GroupLabel, Row } from '@/components/group';
import { AvatarCircle } from '@/components/avatar-circle';
import { NavBar } from '@/components/nav-bar';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { DishLikeDetailSheet, type DishLikeAuthor } from '@/components/dish-like-detail-sheet';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { formatLikeAuthors, markActivitySeen } from '@/lib/activity-feed';
import { getDishLikeDetail, getDishLikeEvents, type DishLikeEvent } from '@/lib/dish-likes';
import { fonderoPalette } from '@/lib/fondero-palette';
import { dateLabel, defaultHistoryTitle, useMenuHistoryController } from '@/lib/controllers/useMenuHistoryController';
import { demoPatioReviews } from '@/lib/controllers/usePatioDetailController';
import { getFonditaId } from '@/lib/menu-store';
import { PERIOD_LABELS, periodFromDaysAgo } from '@/lib/menu-tile';
import { getPublicPatioReviews, replyToReview, type PublicPatioReview } from '@/lib/ratings';
import { writeErrorMessage } from '@/lib/content-safety';
import { getDemoPatioStats, type PatioStatsSnapshot } from '@/lib/patio-stats';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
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

// Actividad del negocio (1 dic 2026): la abre la campana de Mi Patio, como la del
// perfil del comensal. Solo lo que pasó (reseñas y me gusta), cada renglón con lo suyo;
// los números del día viven en Hoy. Sin pestañas encima ni vueltas a otra pantalla.
export default function ResenasScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const { menus } = useMenuHistoryController();
  const [reviews, setReviews] = useState<PublicPatioReview[]>([]);
  const [dishLikes, setDishLikes] = useState<DishLikeEvent[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [demo, setDemo] = useState<PatioStatsSnapshot | null>(null);
  const load = useCallback(() => {
    const fonditaId = getFonditaId();
    const demoSeed = fonditaId || DEMO_BUSINESS_ID;
    setDemo(getDemoPatioStats(demoSeed));
    markActivitySeen().catch(() => {});
    if (!fonditaId) {
      setReviews([]);
      setDishLikes([]);
      return Promise.resolve();
    }
    return Promise.all([
      getPublicPatioReviews(fonditaId).then(setReviews).catch(() => setReviews([])),
      getDishLikeEvents(fonditaId).then(setDishLikes).catch(() => setDishLikes([])),
    ]);
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);
  // Negocio de ejemplo: la respuesta se queda en el teléfono (no hay servidor).
  const [demoReplies, setDemoReplies] = useState<Record<string, string>>({});
  const sendReply = async (item: ActivityItem) => {
    if (!getFonditaId() && item.userId && reply.trim()) {
      setDemoReplies((current) => ({ ...current, [item.userId!]: reply.trim() }));
      setReply('');
      setReplyingTo(null);
      return;
    }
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
      <NavBar title="Actividad" onBack={() => (router.canGoBack() ? router.back() : router.replace('/mi-patio'))} />
      <ScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} contentContainerStyle={{ paddingHorizontal: Layout.screen, paddingTop: 4, paddingBottom: insets.bottom + Layout.end }} showsVerticalScrollIndicator={false}>
        {__DEV__ && !getFonditaId() && <Text style={[s.proSub, { color: c.textSecondary, marginBottom: 8 }]}>{noWidow('Datos de ejemplo · actividad del negocio sin registro')}</Text>}
        {groups.length ? (
          groups.map((group) => (
            <View key={group.key}>
              {showGroupLabels ? <GroupLabel first={group === groups[0]}>{group.label}</GroupLabel> : null}
              <Group>{group.items.map(renderItem)}</Group>
            </View>
          ))
        ) : (
          <EmptyState icon="heart-outline" title="Aún no hay nada que mostrar" body="Cuando alguien deje una reseña en tu perfil, aparecerá aquí." minHeight={280} />
        )}
      </ScrollView>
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
