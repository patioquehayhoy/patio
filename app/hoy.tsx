import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/bottom-tab-bar';
import { CompactButton } from '@/components/compact-button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { chartHours, dishesLine, getBusinessToday, peakLabel, todayActivity, viewsComparison, type BusinessToday, type TodayActivity } from '@/lib/business-today';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { getClosedDays } from '@/lib/closed-days';
import { editorSeed, menuPublicationState, openLatestMenu, useMenuHistoryController, type PublishedMenu } from '@/lib/controllers/useMenuHistoryController';
import { isDishPhotoUrl } from '@/lib/dish-photo-url';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { isCartaHeading } from '@/lib/menu-carta';
import { localMenuDate } from '@/lib/menu-date';
import { getFonditaHorarioSemanal, getFonditaId, setMenuData } from '@/lib/menu-store';
import { nextPublishSlot } from '@/lib/publish-timing';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { useNow } from '@/lib/use-now';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { Layout, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow, noWidowSegments } from '@/lib/typography';

// «Hoy», primera pestaña del negocio, desde cero (Parco, 20 dic 2026; still aprobado
// docs/design/hoy-negocio-2026-12-20/7-cotejo-con-la-app.png; decisión y Jev en
// docs/HOY_NEGOCIO_2026-12-20.md). De arriba abajo: cuántas personas abrieron tu ficha (el número
// grande, como Salud o Tiempo en pantalla), tu menú en fotos con lo que haces hoy, lo que falta
// («Para hoy»), lo que pasó y a qué hora te abren. Cada renglón abre lo suyo.

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const dateOf = (day: string) => new Date(`${day}T12:00:00`);
const named = (menu: PublishedMenu) => menu.nombre || 'Menú del día';
const sectionsOfToday = (menu: PublishedMenu) => {
  const out = [];
  for (const section of menu.secciones.secciones) {
    if (section.carta || isCartaHeading(section.nombre)) break;
    out.push(section);
  }
  return out;
};
const dishesOf = (menu: PublishedMenu) => sectionsOfToday(menu).flatMap((section) => section.platillos.filter((dish) => dish.nombre.trim()));
const priceOf = (menu: PublishedMenu) => {
  const price = menu.secciones.precios?.[0]?.precio || sectionsOfToday(menu).find((section) => section.precio)?.precio || '';
  const amount = price.replace(/[^0-9.]/g, '');
  return amount ? `$${amount}` : '';
};
const count = (n: number, one: string, many: string) => `${n.toLocaleString('es-MX')} ${n === 1 ? one : many}`;

export default function HoyScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = makeStyles(c);
  const { onScroll } = useTabBarScroll();
  const now = useNow();
  const { menus, loading, reuse } = useMenuHistoryController();
  const [today, setToday] = useState<BusinessToday | null>(null);
  const [closedToday, setClosedToday] = useState(false);
  const businessId = getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null);
  const day = localMenuDate(now);

  const load = useCallback(async () => {
    getClosedDays().then((days) => setClosedToday(days.has(localMenuDate()))).catch(() => {});
    if (businessId) await getBusinessToday(businessId).then(setToday).catch(() => setToday(null));
  }, [businessId]);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  const pull = usePullRefresh(load);

  const weekday = dateOf(day).getDay();
  const views = today?.viewsToday ?? 0;
  const comparison = today ? viewsComparison(views, today.viewsUsual, weekday) : null;
  const up = !!today && views >= (today.viewsUsual ?? 0);
  const liveMenu = menus.find((menu) => menuPublicationState(menu) === 'live');
  const lastMenu = menus.find((menu) => menu.published && menu.fecha < day);
  const slot = nextPublishSlot(getFonditaHorarioSemanal(), now);
  const tomorrow = localMenuDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12));
  const tomorrowReady = menus.some((menu) => menu.fecha === slot.fecha && menuPublicationState(menu) === 'scheduled');
  const firstWeek = !!today && today.viewsUsual === null;

  // Lo que falta: una reseña por contestar (o cuántas), compartir tu menú la primera semana y
  // dejar listo lo de mañana (solo si mañana abres y no hay nada programado).
  const pendingReviews = today?.unansweredReviews ?? 0;
  const review = today?.latestUnanswered ?? null;
  const showShare = firstWeek && !!liveMenu;
  const showTomorrow = !!liveMenu && !closedToday && slot.fecha === tomorrow && !tomorrowReady;
  // Lo que pasó; la reseña va en «Para hoy» mientras falte contestarla.
  const activity = today ? todayActivity(today).filter((row) => row.key !== 'reviews' || !pendingReviews) : [];
  const openActivity = (row: TodayActivity) => {
    if (row.key !== 'followers') { router.push('/resenas'); return; }
    if (businessId) router.push({ pathname: '/foodie/seguidores', params: { patio: businessId } });
  };
  const shareMenu = (menu: PublishedMenu) => { setMenuData(editorSeed(menu)); router.push('/preview'); };

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[s.content, { paddingBottom: bottomTabClearance(insets.bottom) }]}
        showsVerticalScrollIndicator={false}>

        {/* Cuántas personas abrieron tu ficha: el número grande y, debajo, contra un día igual. */}
        <View
          style={s.head}
          accessible
          accessibilityRole="header"
          accessibilityLabel={[`${count(views, 'persona abrió', 'personas abrieron')} tu ficha hoy`, comparison].filter(Boolean).join('. ')}>
          <Text style={s.kicker}>{capitalize(dateOf(day).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }))}</Text>
          <View style={s.bigRow}>
            <Text style={s.big}>{views.toLocaleString('es-MX')}</Text>
            <Text style={s.bigUnit}>{views === 1 ? 'persona' : 'personas'}</Text>
          </View>
          <Text style={s.lead}>{noWidow(views === 1 ? 'abrió tu ficha hoy' : 'abrieron tu ficha hoy')}</Text>
          {comparison ? (
            <View style={s.compareRow}>
              <Ionicons name={up ? 'arrow-up' : 'arrow-down'} size={14} color={up ? c.accent : c.textSecondary} />
              <Text style={s.compare}>{noWidow(comparison)}</Text>
            </View>
          ) : !!today && <Text style={s.note}>{noWidow('Cuando lleves una semana, aquí verás cómo vas contra un día normal.')}</Text>}
        </View>

        {/* Tu menú: lo que ven hoy, en fotos; o lo de la última vez para partir de ahí. */}
        {!loading && (
          <Group style={s.menuCard}>
            {closedToday && !liveMenu ? (
              <Row title="Hoy cierras" strong sub="Avisaste «Hoy no abrimos» a quienes te siguen" chevron onPress={() => router.push('/historial')} />
            ) : liveMenu ? (
              <>
                <Row
                  title={[named(liveMenu), priceOf(liveMenu)].filter(Boolean).join(' · ')}
                  strong
                  sub={`Lo ven hoy · ${count(dishesOf(liveMenu).length, 'platillo', 'platillos')}`}
                  chevron
                  onPress={() => reuse(liveMenu)}
                  accessibilityLabel={`Editar el menú que ven hoy: ${named(liveMenu)}, ${count(dishesOf(liveMenu).length, 'platillo', 'platillos')}`}
                />
                <View style={s.menuBody}>
                  <DishStrip menu={liveMenu} c={c} />
                  <View style={s.actions}>
                    <CompactButton label="Se acabó algo" tone="neutral" onPress={() => reuse(liveMenu)}
                      accessibilityHint="Abre tu menú: desliza un platillo para marcar que se acabó" />
                  </View>
                </View>
              </>
            ) : lastMenu ? (
              <>
                <Row
                  title="Todavía no publicas lo de hoy"
                  strong
                  sub={`La última vez: ${named(lastMenu)} · ${WEEKDAYS[dateOf(lastMenu.fecha).getDay()]} ${dateOf(lastMenu.fecha).getDate()} · ${count(dishesOf(lastMenu).length, 'platillo', 'platillos')}`}
                />
                <View style={s.menuBody}>
                  <DishStrip menu={lastMenu} c={c} />
                  <View style={s.actions}>
                    <CompactButton label="Partir del último" onPress={() => openLatestMenu()}
                      accessibilityHint="Abre tu último menú para cambiar lo que no hay y publicar" />
                    <CompactButton label="Hoy no abro" tone="neutral" onPress={() => router.push({ pathname: '/avisar', params: { tipo: 'closed', auto: '1' } })}
                      accessibilityHint="Avisa «Hoy no abrimos» a quienes te siguen" />
                  </View>
                </View>
              </>
            ) : (
              <View style={s.padded}>
                <Text style={s.cardTitle}>{noWidow('Todavía no publicas lo de hoy')}</Text>
                <Text style={s.cardSub}>{noWidow('Publica tu primer menú y quienes están cerca te encuentran.')}</Text>
                <View style={s.actions}>
                  <CompactButton label="Publicar mi primer menú" onPress={() => router.push('/crear')} />
                </View>
              </View>
            )}
          </Group>
        )}

        {(!!pendingReviews || showShare || showTomorrow) && (
          <>
            <GroupLabel>Para hoy</GroupLabel>
            <Group>
              {showShare && (
                <Row lead={<IconTile icon="arrow-redo-outline" />} title="Comparte tu menú" sub="Mándalo por WhatsApp o Instagram" chevron
                  onPress={() => shareMenu(liveMenu!)} />
              )}
              {!!pendingReviews && (
                <Row
                  top
                  chevron
                  onPress={() => router.push('/resenas')}
                  lead={review ? <LikeAvatarStack authors={[{ name: review.name, ...(review.avatarUrl ? { avatarUrl: review.avatarUrl } : {}) }]} backgroundColor={c.iconBg} textColor={c.textSecondary} ringColor={c.surface} /> : <IconTile icon="star-outline" />}
                  accessibilityLabel={pendingReviews > 1 ? `Contesta ${pendingReviews} reseñas` : `Contesta a ${review?.name ?? 'una reseña'}`}>
                  <Text style={s.sentence}>
                    {pendingReviews > 1 || !review
                      ? noWidow(`Contesta ${count(pendingReviews, 'reseña', 'reseñas')}`)
                      : noWidowSegments(['Contesta a ', { b: review.name }]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.name}>{part.b}</Text>))}
                  </Text>
                  {!!review && (
                    <Text style={s.detail} numberOfLines={3}>
                      {noWidow(pendingReviews > 1
                        ? `La última, de ${review.name}${review.text ? `: «${review.text.replace(/\s+/g, ' ')}»` : ''}`
                        : `${count(review.stars, 'estrella', 'estrellas')}${review.text ? ` · «${review.text.replace(/\s+/g, ' ')}»` : ''}`)}
                    </Text>
                  )}
                </Row>
              )}
              {showTomorrow && (
                <Row lead={<IconTile icon="calendar-outline" />} title="Deja listo lo de mañana" sub={`Sale solo ${slot.label.charAt(0).toLocaleLowerCase('es-MX')}${slot.label.slice(1)}`} chevron
                  onPress={() => openLatestMenu('manana')}
                  accessibilityHint="Abre una copia del menú de hoy para cambiarla y programarla" />
              )}
            </Group>
          </>
        )}

        {!!today && !activity.length && (
          <>
            <GroupLabel>Lo de hoy</GroupLabel>
            <Group padded>
              <Text style={s.detail}>{noWidow('Todo tranquilo por ahora. Aquí sale quién te empieza a seguir, qué platillos gustan y lo que te escriben.')}</Text>
            </Group>
          </>
        )}
        {!!activity.length && (
          <>
            <GroupLabel>Lo de hoy</GroupLabel>
            <Group>
              {activity.map((row) => (
                <Row
                  key={row.key}
                  top
                  chevron
                  onPress={() => openActivity(row)}
                  accessibilityLabel={row.label}
                  lead={row.people.length
                    ? <LikeAvatarStack authors={row.people} backgroundColor={c.iconBg} textColor={c.textSecondary} ringColor={c.surface} />
                    : <IconTile icon={row.key === 'likes' ? 'heart' : row.key === 'followers' ? 'person-add-outline' : 'star-outline'} color={row.key === 'likes' ? c.accent : undefined} />}>
                  <Text style={s.sentence}>
                    {noWidowSegments(row.sentence).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.name}>{part.b}</Text>))}
                  </Text>
                  {!!row.detail && <Text style={s.detail} numberOfLines={row.quote ? 3 : undefined}>{noWidow(row.detail)}</Text>}
                </Row>
              ))}
            </Group>
          </>
        )}

        {!!today?.viewsHours && (
          <>
            <GroupLabel>A qué hora te abren</GroupLabel>
            <Group>
              <HourChart hours={today.viewsHours} usual={today.viewsHoursUsual} nowHour={now.getHours()} weekday={WEEKDAYS[weekday]} c={c} />
              {!!today.peak && (
                <Row lead={<IconTile icon="time-outline" />} title="Cuándo hay más interés" strong sub={peakLabel(today.peak)} />
              )}
            </Group>
          </>
        )}
      </ScrollView>
      <BottomTabBar variant="fondero" />
    </View>
  );
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('es-MX') + text.slice(1);

/** Hasta tres fotos de platillos y «+N»; sin fotos, los nombres de corrido. */
function DishStrip({ menu, c }: { menu: PublishedMenu; c: FonderoColors }) {
  const s = makeStyles(c);
  const dishes = dishesOf(menu);
  const withPhoto = dishes.filter((dish) => dish.foto && isDishPhotoUrl(dish.foto));
  const photos = withPhoto.slice(0, withPhoto.length > 4 || dishes.length > 4 ? 3 : 4);
  if (!photos.length) {
    return <Text style={s.dishNames} numberOfLines={2}>{noWidow(dishesLine(dishes.map((dish) => dish.nombre.trim()), dishes.length) ?? '')}</Text>;
  }
  const rest = dishes.length - photos.length;
  return (
    <View style={s.strip} accessible accessibilityLabel={dishesLine(dishes.map((dish) => dish.nombre.trim()), dishes.length)}>
      {photos.map((dish) => (
        <Image key={dish.id} source={{ uri: dish.foto }} style={s.photo} contentFit="cover" cachePolicy="memory-disk" />
      ))}
      {rest > 0 && (
        <View style={[s.photo, s.more]}><Text style={s.moreText} maxFontSizeMultiplier={1.3}>{`+${rest}`}</Text></View>
      )}
      {/* Siempre cuatro lugares: las fotos no crecen si hay pocas. */}
      {Array.from({ length: 4 - photos.length - (rest > 0 ? 1 : 0) }, (_, index) => <View key={`gap-${index}`} style={s.photoGap} />)}
    </View>
  );
}

/**
 * Personas por hora hoy (barras) contra un día igual (una raya por hora), como las gráficas de
 * Salud y Tiempo en pantalla (HIG, Charts: una sola medida, la hora actual en acento, el resto
 * en tinta; las horas por llegar, vacías). Eje cada 3 horas, sin la primera ni la última.
 */
function HourChart({ hours, usual, nowHour, weekday, c }: { hours: number[]; usual: number[] | null; nowHour: number; weekday: string; c: FonderoColors }) {
  const s = makeStyles(c);
  const [width, setWidth] = useState(0);
  const shown = chartHours(hours, usual);
  const top = Math.max(1, ...shown.map((hour) => Math.max(hours[hour] ?? 0, usual?.[hour] ?? 0))) * 1.1;
  const peakHour = shown.reduce((best, hour) => ((hours[hour] ?? 0) > (hours[best] ?? 0) ? hour : best), shown[0]);
  const label = `Personas por hora hoy. La hora con más: ${peakHour}:00, ${count(hours[peakHour] ?? 0, 'persona', 'personas')}.${usual ? ` Un ${weekday} normal, a esa hora: ${Math.round(usual[peakHour] ?? 0)}.` : ''}`;
  return (
    <View style={s.chart} accessible accessibilityLabel={label} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
      <View style={s.plot}>
        {[0.5, 1].map((f) => <View key={f} style={[s.grid, { bottom: `${f * 90}%` as `${number}%` }]} />)}
        <View style={[s.grid, { bottom: 0 }]} />
        {shown.map((hour) => {
          const future = hour > nowHour;
          const value = future ? 0 : hours[hour] ?? 0;
          const normal = usual?.[hour] ?? 0;
          return (
            <View key={hour} style={s.column}>
              {!!value && <View style={[s.bar, { height: `${(value / top) * 100}%` as `${number}%`, backgroundColor: hour === nowHour ? c.accent : c.text }]} />}
              {!!usual && normal > 0 && <View style={[s.usual, { bottom: `${(normal / top) * 100}%` as `${number}%` }]} />}
            </View>
          );
        })}
      </View>
      <View style={s.axis}>
        {!!width && shown.map((hour, index) => (hour % 3 === 0 && index > 0 && index < shown.length - 1 ? (
          <Text key={hour} style={[s.axisText, { left: ((index + 0.5) / shown.length) * (width - 24) - 24 }]} numberOfLines={1} allowFontScaling={false}>{`${hour}:00`}</Text>
        ) : null))}
      </View>
      <View style={s.legend}>
        <View style={s.legendItem}><View style={s.legendBar} /><Text style={s.legendText}>Hoy</Text></View>
        {!!usual && <View style={s.legendItem}><View style={s.legendUsual} /><Text style={s.legendText}>{`Un ${weekday} normal`}</Text></View>}
      </View>
    </View>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  head: { paddingHorizontal: 12, paddingTop: 4 },
  kicker: { ...Type.label, color: c.textSecondary },
  bigRow: { marginTop: 2, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  big: { ...Type.number, color: c.text, fontVariant: ['tabular-nums'] },
  bigUnit: { ...Type.headline, fontWeight: '600', color: c.textSecondary },
  lead: { ...Type.row, fontWeight: '400', color: c.text },
  compareRow: { marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 4 },
  compare: { fontSize: 15, lineHeight: 20, color: c.textSecondary, flexShrink: 1 },
  note: { ...Type.note, marginTop: 2, color: c.textSecondary },
  menuCard: { marginTop: 24 },
  menuBody: { paddingHorizontal: 12, paddingBottom: 12 },
  padded: { padding: 12 },
  cardTitle: { ...Type.row, color: c.text },
  cardSub: { ...Type.note, marginTop: 2, color: c.textSecondary },
  actions: { marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  strip: { flexDirection: 'row', gap: 4 },
  photo: { flex: 1, aspectRatio: 1, borderRadius: Radius.row, borderCurve: 'continuous' },
  photoGap: { flex: 1 },
  more: { backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' },
  moreText: { ...Type.row, color: c.textSecondary },
  dishNames: { ...Type.row, fontWeight: '400', color: c.text },
  sentence: { ...Type.row, fontWeight: '400', color: c.text },
  name: { fontWeight: '700' },
  detail: { ...Type.note, marginTop: 2, color: c.textSecondary },
  chart: { padding: 12 },
  plot: { height: 96, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  grid: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 3, borderCurve: 'continuous' },
  usual: { position: 'absolute', left: 0, right: 0, height: 2, borderRadius: 1, backgroundColor: c.textSecondary },
  axis: { marginTop: 6, height: 14 },
  axisText: { position: 'absolute', width: 48, fontSize: 11, lineHeight: 14, color: c.textMute, textAlign: 'center' },
  legend: { marginTop: 8, flexDirection: 'row', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBar: { width: 10, height: 10, borderRadius: 2, backgroundColor: c.text },
  legendUsual: { width: 14, height: 2, borderRadius: 1, backgroundColor: c.textSecondary },
  legendText: { ...Type.note, color: c.textSecondary },
});
