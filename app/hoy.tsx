import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useOpenTab } from '@/lib/navigation';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/bottom-tab-bar';
import { Segmented } from '@/components/choice';
import { CompactButton } from '@/components/compact-button';
import { Constancy } from '@/components/constancy';
import { RollingNumber } from '@/components/rolling-number';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { HourChart } from '@/components/hour-chart';
import { LikedDishes } from '@/components/liked-dishes';
import { WeekLine } from '@/components/week-line';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { Loading } from '@/components/loading';
import { HoyShape } from '@/components/placeholder';
import { dishesLine, getBusinessToday, peakLabel, todayActivity, viewsComparison, type BusinessToday, type TodayActivity } from '@/lib/business-today';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { getBusinessDays, total, weekOf, type BusinessDays } from '@/lib/business-days';
import { getClosedDays } from '@/lib/closed-days';
import { editorSeed, menuPublicationState, openLatestMenu, useMenuHistoryController, type PublishedMenu } from '@/lib/controllers/useMenuHistoryController';
import { isDishPhotoUrl } from '@/lib/dish-photo-url';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { hasHourChart, headlineRepeatsPeak, usualDay, usualSoFar } from '@/lib/hour-chart';
import { launchReady } from '@/lib/launch';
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
  const openTab = useOpenTab();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const s = makeStyles(c);
  const { onScroll } = useTabBarScroll();
  const now = useNow();
  const { menus, loading, reuse } = useMenuHistoryController();
  const [today, setToday] = useState<BusinessToday | null>(null);
  const [closedToday, setClosedToday] = useState(false);
  const [closedDays, setClosedDays] = useState<Set<string>>(new Set());
  const [days, setDays] = useState<BusinessDays | null>(null);
  // Hoy o la semana, arriba a la derecha (Parco, 27 dic 2026): el mes y el año, cuando haya con qué.
  const [period, setPeriod] = useState<'hoy' | 'semana'>('hoy');
  // Hoy abre completo (22 dic 2026): el número, tu menú y lo que falta llegan juntos. Antes el
  // número salía en 0 y brincaba, y la tarjeta del menú llegaba después y bajaba lo demás.
  const [todayReady, setTodayReady] = useState(false);
  const businessId = getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null);
  const day = localMenuDate(now);

  const load = useCallback(async () => {
    await Promise.all([
      getClosedDays().then((closed) => { setClosedDays(closed); setClosedToday(closed.has(localMenuDate())); }).catch(() => {}),
      businessId ? getBusinessToday(businessId).then(setToday).catch(() => setToday(null)) : null,
      businessId ? getBusinessDays(businessId).then(setDays).catch(() => setDays(null)) : null,
    ]);
    setTodayReady(true);
  }, [businessId]);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  const pull = usePullRefresh(load);
  const ready = !loading && todayReady;
  // La primera pantalla del negocio: el arranque se queda hasta que Hoy está completo (lib/launch).
  useEffect(() => { if (ready) launchReady(); }, [ready]);

  const weekday = dateOf(day).getDay();
  const views = today?.viewsToday ?? 0;
  // Contra un día igual a esta misma hora (22 dic 2026): contra el día completo, cada mañana
  // decía «menos» aunque fueras arriba. Sin las horas, el día completo, como antes.
  const usualHours = today ? usualDay(today.viewsHoursUsual) : null;
  const usualNow = today?.viewsUsual == null ? null : usualHours ? usualSoFar(usualHours, now) : today.viewsUsual;
  const comparison = today ? viewsComparison(views, usualNow, weekday, !!usualHours) : null;
  const up = !!today && views >= (usualNow ?? 0);
  // La semana: los últimos siete días contra los siete de antes (lib/business-days).
  const thisWeek = days ? weekOf(days.days, 0) : [];
  const lastWeek = days ? weekOf(days.days, 7) : [];
  const weekViews = total(thisWeek);
  const lastWeekViews = total(lastWeek);
  const weekly = period === 'semana' && thisWeek.length === 7;
  const shownViews = weekly ? weekViews : views;
  const base = weekly ? (lastWeekViews || null) : usualNow;
  const shownUp = weekly ? weekViews >= lastWeekViews : up;
  const percent = base ? Math.round((Math.abs(shownViews - base) / base) * 100) : null;
  const against = weekly
    ? `contra ${lastWeekViews.toLocaleString('es-MX')} la semana pasada`
    : usualNow == null ? null : `contra ${Math.round(usualNow).toLocaleString('es-MX')} de un ${WEEKDAYS[weekday]} normal`;
  const statFigures = today ? [
    { label: 'Seguidores', value: today.followersTotal ?? today.followersToday, change: today.followersTotal != null && today.followersToday ? `+${today.followersToday.toLocaleString('es-MX')}` : '' },
    { label: 'Me gusta', value: today.dishLikesToday, change: '' },
    { label: 'Reseñas', value: today.reviewsToday, change: '' },
  ] : [];
  const [scrubbing, setScrubbing] = useState(false);
  const chartInput = today?.viewsHours ? { hours: today.viewsHours, usual: today.viewsHoursUsual, nowHour: now.getHours(), weekday } : null;
  const showChart = !!chartInput && hasHourChart(chartInput);
  // La fila de la hora con más interés no repite el titular de la gráfica.
  const peak = today?.peak && !(showChart && chartInput && headlineRepeatsPeak(chartInput, today.peak)) ? today.peak : null;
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
  // «Lo que más gustó» dice los «me gusta» con su proporción: su renglón de «Lo de hoy» sobra.
  const liked = !!today && today.topDishes.some((dish) => dish.likes > 0);
  const activity = today ? todayActivity(today).filter((row) => (row.key !== 'reviews' || !pendingReviews) && (row.key !== 'likes' || !liked)) : [];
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
        scrollEnabled={!scrubbing}
        contentContainerStyle={[s.content, { paddingBottom: bottomTabClearance(insets.bottom) }]}
        showsVerticalScrollIndicator={false}>

        {!ready ? <Loading label="Cargando lo de hoy" shape={<HoyShape />} /> : <>
        {/* Cuántas personas abrieron tu ficha: el número grande y, debajo, contra un día igual. */}
        <View
          style={s.head}
          accessible
          accessibilityRole="header"
          accessibilityLabel={[`${count(shownViews, 'persona abrió', 'personas abrieron')} tu ficha ${weekly ? 'esta semana' : 'hoy'}`, weekly ? (percent !== null ? `${percent} % ${shownUp ? 'más' : 'menos'} que la semana pasada` : null) : comparison].filter(Boolean).join('. ')}>
          <View style={s.headTop}>
            <Text style={s.kicker}>{capitalize(dateOf(day).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }))}</Text>
            {thisWeek.length === 7 && (
              <Segmented options={[{ key: 'hoy', label: 'Hoy' }, { key: 'semana', label: 'Semana' }] as const} value={period} onChange={setPeriod} minWidth={72} />
            )}
          </View>
          <View style={s.bigRow}>
            <RollingNumber value={shownViews} style={s.big} lineHeight={Type.metric.lineHeight} />
            <Text style={s.bigUnit}>{shownViews === 1 ? 'persona' : 'personas'}</Text>
          </View>
          <Text style={s.lead}>{noWidow(shownViews === 1 ? (weekly ? 'abrió tu ficha esta semana' : 'abrió tu ficha hoy') : weekly ? 'abrieron tu ficha esta semana' : 'abrieron tu ficha hoy')}</Text>
          {percent !== null && against ? (
            <View style={s.compareRow}>
              <View style={[s.pill, { backgroundColor: shownUp ? accentTint(c.accent) : c.fill }]}>
                <Ionicons name={shownUp ? 'arrow-up' : 'arrow-down'} size={12} color={shownUp ? c.accent : c.textSecondary} />
                <Text style={[s.pillText, { color: shownUp ? c.accent : c.textSecondary }]}>{`${percent}\u00a0%`}</Text>
              </View>
              <Text style={s.compare}>{noWidow(against)}</Text>
            </View>
          ) : !!today && !weekly && <Text style={s.note}>{noWidow('Cuando lleves una semana, aquí verás cómo vas contra un día normal.')}</Text>}
          {statFigures.length > 0 && (
            <View style={s.stats}>
              {statFigures.map((stat) => (
                <View key={stat.label} accessible accessibilityLabel={`${stat.label}: ${stat.value.toLocaleString('es-MX')}${stat.change ? `, ${stat.change} hoy` : ''}`}>
                  <Text style={s.statLabel}>{stat.label}</Text>
                  <Text style={s.statValue}>
                    {stat.value.toLocaleString('es-MX')}
                    {!!stat.change && <Text style={s.statChange}>{`\u00a0${stat.change}`}</Text>}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Tu menú: lo que ven hoy, en fotos; o lo de la última vez para partir de ahí. */}
        <Group style={s.menuCard}>
          {closedToday && !liveMenu ? (
            <Row title="Hoy cierras" strong sub="Avisaste «Hoy no abrimos» a quienes te siguen" chevron onPress={() => openTab('/historial')} />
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
              {/* Sin ningún menú del que partir: el primero o porque borraste todos (Parco, 25 dic
                  2026), así que no dice «primer». Crear ofrece foto, Fotos o escribirlo. */}
              <Text style={s.cardSub}>{noWidow('Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.')}</Text>
              <View style={s.actions}>
                <CompactButton label="Crear menú" onPress={() => router.push('/crear')} />
              </View>
            </View>
          )}
        </Group>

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

        {weekly && (
          <>
            <GroupLabel>Tu semana</GroupLabel>
            <Group><WeekLine week={thisWeek} previous={lastWeek} c={c} /></Group>
          </>
        )}

        {!weekly && !!today && (showChart || !!peak) && (
          <>
            <GroupLabel>A qué hora te abren</GroupLabel>
            <Group>
              {showChart && <HourChart hours={today.viewsHours!} usual={today.viewsHoursUsual} now={now} weekday={weekday} c={c} onScrub={setScrubbing} />}
              {!!peak && (
                <Row lead={<IconTile icon="time-outline" />} title="Cuándo hay más interés" strong sub={peakLabel(peak)} />
              )}
            </Group>
          </>
        )}

        {liked && (
          <>
            <GroupLabel>Lo que más gustó hoy</GroupLabel>
            <Group><LikedDishes dishes={today!.topDishes} total={today!.dishLikesToday} c={c} /></Group>
          </>
        )}

        {!!days && days.days.length > 0 && (
          <>
            <GroupLabel>Tu constancia</GroupLabel>
            <Group><Constancy data={days} weekly={getFonditaHorarioSemanal()} closedDays={closedDays} c={c} /></Group>
          </>
        )}
        </>}
      </ScrollView>
      <BottomTabBar variant="fondero" />
    </View>
  );
}

/** El acento al 12 %, el fondo de la pastilla que sube (como el cambio de un tablero). */
const accentTint = (hex: string) => `${hex}1F`;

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

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  head: { paddingHorizontal: 12, paddingTop: 4 },
  headTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 },
  kicker: { ...Type.label, color: c.textSecondary, flexShrink: 1 },
  // El número rueda en su propia caja: «personas» se alinea con su renglón de abajo, no por la línea base.
  bigRow: { marginTop: 2, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 8 },
  big: { ...Type.metric, color: c.text, fontVariant: ['tabular-nums'] },
  bigUnit: { ...Type.metricUnit, paddingBottom: 8, color: c.textMute },
  lead: { ...Type.row, fontWeight: '400', color: c.text },
  compareRow: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 24, paddingHorizontal: 8, borderRadius: Radius.tag, borderCurve: 'continuous' },
  pillText: { ...Type.label },
  stats: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 24 },
  statLabel: { ...Type.note, color: c.textSecondary },
  statValue: { ...Type.metricValue, marginTop: 2, color: c.text, fontVariant: ['tabular-nums'] },
  statChange: { ...Type.note, color: c.accent },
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
});
