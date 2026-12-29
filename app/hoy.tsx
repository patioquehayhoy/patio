import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/bottom-tab-bar';
import { Segmented } from '@/components/choice';
import { TextButton } from '@/components/text-button';
import { Constancy } from '@/components/constancy';
import { RollingNumber } from '@/components/rolling-number';
import { Group, GroupLabel, Row } from '@/components/group';
import { HourChart } from '@/components/hour-chart';
import { PendingRow } from '@/components/pending-row';
import { getDishLikeCounts } from '@/lib/business-stats';
import { menuDishLikes } from '@/lib/menu-likes';
import { LikedDishes } from '@/components/liked-dishes';
import { WeekLine } from '@/components/week-line';
import { LikeAvatarStack } from '@/components/like-avatar-stack';
import { Loading } from '@/components/loading';
import { LoadError, RetryLine } from '@/components/load-error';
import { HoyShape } from '@/components/placeholder';
import { dishesLine, getBusinessToday, peakLabel, todayActivity, viewsComparison, type BusinessToday, type TodayActivity } from '@/lib/business-today';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { getBusinessDays, total, weekOf, type BusinessDays } from '@/lib/business-days';
import { getClosedDays, getClosedToday } from '@/lib/closed-days';
import { reopenToday } from '@/lib/operation-notice';
import { editorSeed, menuPublicationState, openLatestMenu, useMenuHistoryController, type PublishedMenu } from '@/lib/controllers/useMenuHistoryController';
import { fonderoPalette, type FonderoColors } from '@/lib/fondero-palette';
import { hasHourChart, headlineRepeatsPeak, hourNudge, usualDay, usualSoFar, type HoyMoment } from '@/lib/hour-chart';
import { launchReady } from '@/lib/launch';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { isCartaHeading } from '@/lib/menu-carta';
import { localMenuDate, MENU_TIME_ZONE } from '@/lib/menu-date';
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
/** Los platillos en una frase, la misma de «Lo de hoy»: «Mole con pollo, enchiladas verdes y 3 más». */
const dishLine = (menu: PublishedMenu) => {
  const names = dishesOf(menu).map((dish) => dish.nombre.trim());
  return dishesLine(names.slice(0, 3), names.length) ?? count(0, 'platillo', 'platillos');
};
/**
 * La hora del negocio (Ciudad de México) aunque el teléfono esté en otra zona: una fecha cuyo
 * día y hora «locales» son los de allá.
 */
const businessClock = (at: Date) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: MENU_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((item) => item.type === type)?.value);
  return new Date(part('year'), part('month') - 1, part('day'), part('hour') % 24, part('minute'));
};
const wallDay = (at: Date) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
const hourOf = (iso: string) => { const at = businessClock(new Date(iso)); return `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`; };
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
  const phoneNow = useNow();
  const now = businessClock(phoneNow);
  const { menus, loading, reuse, unread, refresh } = useMenuHistoryController();
  // Con su día: lo de ayer nunca se enseña como de hoy.
  const [todayRead, setToday] = useState<{ day: string; data: BusinessToday | null } | null>(null);
  // Lo que no se pudo leer: se conserva lo que había y se dice, nunca se vuelve cero.
  const [failed, setFailed] = useState({ today: false, days: false, closed: false });
  const [closedToday, setClosedToday] = useState(false);
  const [closedDays, setClosedDays] = useState<Set<string>>(new Set());
  const [days, setDays] = useState<BusinessDays | null>(null);
  // Hoy o la semana, arriba a la derecha (Parco, 27 dic 2026): el mes y el año, cuando haya con qué.
  const [period, setPeriod] = useState<'hoy' | 'semana'>('hoy');
  // Todos los «me gusta» de cada platillo, para «Lo que más gusta de tu menú».
  const [likeTotals, setLikeTotals] = useState<{ name: string; likes: number }[]>([]);
  // Hoy abre completo (22 dic 2026): el número, tu menú y lo que falta llegan juntos. Antes el
  // número salía en 0 y brincaba, y la tarjeta del menú llegaba después y bajaba lo demás.
  const [todayReady, setTodayReady] = useState(false);
  const businessId = getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null);
  // «Sí abro hoy»: quita el aviso de la ficha y abre el menú para publicarlo; si falla, lo dice y no se mueve.
  const [reopening, setReopening] = useState(false);
  const reopen = async () => {
    if (reopening) return;
    setReopening(true);
    try {
      await reopenToday(getFonditaId() || null);
      setClosedToday(false);
      if (lastMenu) openLatestMenu(); else router.push('/crear');
    } catch (error) {
      Alert.alert(noWidow('No se quitó el aviso'), noWidow(error instanceof Error ? error.message : 'Inténtalo de nuevo.'));
    } finally {
      setReopening(false);
    }
  };
  const day = localMenuDate(phoneNow);
  const today = todayRead?.day === day ? todayRead.data : null;

  const load = useCallback(async () => {
    const fail = (key: 'today' | 'days' | 'closed', value: boolean) => setFailed((current) => (current[key] === value ? current : { ...current, [key]: value }));
    const local = () => getClosedDays().then((closed) => { setClosedDays(closed); setClosedToday(closed.has(localMenuDate())); }).catch(() => {});
    await Promise.all([
      // Primero lo del teléfono y luego lo del servidor, que manda.
      local().then(() => (getFonditaId()
        ? getClosedToday(getFonditaId()!).then(() => { fail('closed', false); return local(); }).catch(() => fail('closed', true))
        : undefined)),
      businessId ? getBusinessToday(businessId).then((data) => { setToday({ day, data }); fail('today', false); }).catch(() => fail('today', true)) : null,
      businessId ? getDishLikeCounts(businessId).then((rows) => setLikeTotals(rows.map((row) => ({ name: row.displayName || row.dishName, likes: row.likes })))).catch(() => {}) : null,
      businessId ? getBusinessDays(businessId).then((data) => { setDays(data); fail('days', false); }).catch(() => fail('days', true)) : null,
    ]);
    setTodayReady(true);
    // Al cambiar de día con Hoy abierto se vuelve a leer: lo de ayer ya no cuenta.
  }, [businessId, day]);
  const loadAll = useCallback(() => Promise.all([load(), refresh()]), [load, refresh]);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  const pull = usePullRefresh(loadAll);
  const retry = () => { loadAll().catch(() => {}); };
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
  const statFigures = today && !weekly ? [
    { label: 'Seguidores · total', value: today.followersTotal ?? today.followersToday, change: today.followersTotal != null && today.followersToday ? today.followersToday.toLocaleString('es-MX') : '' },
    { label: 'Me gusta · hoy', value: today.dishLikesToday, change: '' },
    { label: 'Reseñas · hoy', value: today.reviewsToday, change: '' },
  ] : [];
  const [scrubbing, setScrubbing] = useState(false);
  const chartInput = today?.viewsHours ? { hours: today.viewsHours, usual: today.viewsHoursUsual, nowHour: now.getHours(), weekday } : null;
  const showChart = !!chartInput && hasHourChart(chartInput);
  // La fila de la hora con más interés no repite el titular de la gráfica.
  const peak = today?.peak && !(showChart && chartInput && headlineRepeatsPeak(chartInput, today.peak)) ? today.peak : null;
  const liveMenu = menus.find((menu) => menuPublicationState(menu) === 'live');
  const lastMenu = menus.find((menu) => menu.published && menu.fecha < day);
  const slot = nextPublishSlot(getFonditaHorarioSemanal(), now);
  const tomorrow = wallDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12));
  const slotDay = wallDay(slot.at);
  const tomorrowReady = menus.some((menu) => menu.fecha === slotDay && menuPublicationState(menu) === 'scheduled');
  const firstWeek = !!today && today.viewsUsual === null;

  // Lo que falta: una reseña por contestar (o cuántas), compartir tu menú la primera semana y
  // dejar listo lo de mañana (solo si mañana abres y no hay nada programado).
  const pendingReviews = today?.unansweredReviews ?? 0;
  const review = today?.latestUnanswered ?? null;
  const showShare = firstWeek && !!liveMenu;
  const showTomorrow = !!liveMenu && !closedToday && slotDay === tomorrow && !tomorrowReady;
  const todos = (pendingReviews ? 1 : 0) + (showShare ? 1 : 0) + (showTomorrow ? 1 : 0);
  // Con el menú publicado, «Tu menú» no lleva acento: lo lleva el primer pendiente.
  const todoAccent = !!liveMenu;
  // Cómo va tu día, para el titular de «Cuándo te buscan»: publicado (y cuántos se acabaron),
  // programado, con carta fija (no cambia a diario), sin publicar o cerrado.
  const soldOut = liveMenu ? dishesOf(liveMenu).filter((dish) => dish.agotado).length : 0;
  const scheduledToday = menus.find((menu) => menu.fecha === day && menuPublicationState(menu) === 'scheduled');
  const hasCarta = menus.some((menu) => menu.published && menu.secciones.secciones.some((section) => section.carta || isCartaHeading(section.nombre)));
  // Quien publica menú del día no es «carta fija» aunque tenga carta: su último menú trae platillos del día.
  const changesDaily = !!lastMenu && dishesOf(lastMenu).length > 0;
  const moment: HoyMoment = closedToday && !liveMenu ? { menu: 'closed' }
    : liveMenu ? { menu: 'live', soldOut }
      : scheduledToday ? { menu: 'scheduled', scheduledHour: scheduledToday.publishAt ? new Date(scheduledToday.publishAt).getHours() : null }
        : hasCarta && !changesDaily ? { menu: 'carta' } : { menu: 'none' };
  // Sin poder leer el menú o el aviso de cierre no se sabe si ya publicaste: ni se invita ni se avisa.
  const menuUnknown = !liveMenu && !scheduledToday && !closedToday && (unread || failed.closed);
  const noNumbers = failed.today && !today;
  const stale = (failed.today && !!today) || (failed.days && !!days) || ((unread || failed.closed) && !menuUnknown);
  // Lo que pasó; la reseña va en «Para hoy» mientras falte contestarla.
  // «Lo que más gustó» dice los «me gusta» con su proporción: su renglón de «Lo de hoy» sobra.
  const menuLikes = liveMenu ? menuDishLikes(dishesOf(liveMenu), likeTotals, today?.topDishes ?? []) : [];
  const liked = menuLikes.length > 0;
  const activity = today ? todayActivity(today).filter((row) => (row.key !== 'reviews' || !pendingReviews) && (row.key !== 'likes' || !menuLikes.some((dish) => dish.today > 0))) : [];
  const openActivity = (row: TodayActivity) => {
    if (row.key !== 'followers') { router.push('/resenas'); return; }
    if (businessId) router.push({ pathname: '/foodie/seguidores', params: { patio: businessId } });
  };
  const shareMenu = (menu: PublishedMenu) => { setMenuData(editorSeed(menu)); router.push('/preview'); };
  // Sin menú publicado, la tarea que hace visible al negocio va antes de las métricas.
  const publishFirst = !weekly && !liveMenu && !scheduledToday && !closedToday && !menuUnknown;

  const todayHeader = (
    <View style={s.todayHeader}>
      <View style={s.headTop}>
        <Text style={s.kicker}>{capitalize(dateOf(day).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }))}</Text>
        {thisWeek.length === 7 && (
          <Segmented options={[{ key: 'hoy', label: 'Hoy' }, { key: 'semana', label: 'Semana' }] as const} value={period} onChange={setPeriod} minWidth={72} />
        )}
      </View>
    </View>
  );
  const overview = (<>
        {publishFirst && <GroupLabel>Tus números</GroupLabel>}
        {/* Cuántas personas abrieron tu ficha: el número grande y, debajo, contra un día igual. */}
        {noNumbers ? <LoadError title="No pudimos cargar tus números" onRetry={retry} minHeight={220} /> : (
        <View style={s.head}>

          {/* Solo el número y su comparación son un elemento: el cambio de periodo y las cifras se
              alcanzan aparte. */}
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={[`${count(shownViews, 'persona abrió', 'personas abrieron')} tu ficha ${weekly ? 'esta semana' : 'hoy'}`, weekly ? (percent !== null ? `${percent} % ${shownUp ? 'más' : 'menos'} que la semana pasada` : null) : comparison].filter(Boolean).join('. ')}>
          <View style={s.bigRow}>
            <RollingNumber value={shownViews} style={[s.big, publishFirst && s.bigCompact]} lineHeight={publishFirst ? Type.number.lineHeight : Type.metric.lineHeight} />
            <Text style={[s.bigUnit, publishFirst && s.bigUnitCompact]}>{shownViews === 1 ? 'persona' : 'personas'}</Text>
          </View>
          <Text style={s.lead}>{noWidow(shownViews === 1 ? (weekly ? 'abrió tu ficha esta semana' : 'abrió tu ficha hoy') : weekly ? 'abrieron tu ficha esta semana' : 'abrieron tu ficha hoy')}</Text>
          {percent !== null && against ? (
            <View style={s.compareRow}>
              {/* En el gris, como Divan (28 dic 2026): el acento sólo en la flecha que sube. */}
              <View style={[s.pill, { backgroundColor: c.fill }]}>
                <Ionicons name={shownUp ? 'arrow-up' : 'arrow-down'} size={12} color={shownUp ? c.accent : c.textSecondary} />
                <Text style={[s.pillText, { color: c.text }]}>{`${percent}\u00a0%`}</Text>
              </View>
              <Text style={s.compare}>{noWidow(against)}</Text>
            </View>
          ) : null}
          </View>
          {!(percent !== null && against) && !!today && !weekly && <Text style={s.note}>{noWidow('Cuando lleves una semana, aquí verás cómo vas contra un día normal.')}</Text>}
          {statFigures.length > 0 && (
            <View style={s.stats}>
              {statFigures.map((stat) => (
                <View key={stat.label} accessible accessibilityLabel={`${stat.label}: ${stat.value.toLocaleString('es-MX')}${stat.change ? `, ${stat.change} más hoy` : ''}`}>
                  <Text style={s.statLabel}>{stat.label}</Text>
                  {/* Lo que creció hoy, como el «↑ 74 %» de arriba: la flecha en acento y el número en gris (Parco, 28 dic 2026). */}
                  <View style={s.statRow}>
                    <Text style={s.statValue}>{stat.value.toLocaleString('es-MX')}</Text>
                    {!!stat.change && (
                      <View style={s.statChange}>
                        <Ionicons name="arrow-up" size={12} color={c.accent} />
                        <Text style={s.statChangeText}>{stat.change}</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
        )}

  </>);
  const menuSection = (<>
        {/* Tu menú como un vacío de Divan (Parco, 28 dic 2026, opción B de docs/design/refresh-tu-menu-2026-12-28.png,
            sin el botón grande): el titular en dos tonos dice en qué va el día y lo que haces va en texto. Sin la foto
            de la última vez, que parecía el menú de hoy. */}
        <GroupLabel>Tu menú</GroupLabel>
        <Group padded>
          {closedToday && !liveMenu ? (
            <>
              <MenuHeadline s={s} lead="Hoy cierras." rest="Mañana te vuelven a buscar." />
              <Text style={s.cardSub}>{noWidow('Avisaste «Hoy no abrimos» a quienes te siguen.')}</Text>
              <View style={s.menuActions}>
                <TextButton label="Sí abro hoy" tone="accent" size={15} busy={reopening} onPress={reopen}
                  accessibilityHint="Quita «Hoy no abrimos» de tu ficha y abre tu menú para publicarlo" />
              </View>
            </>
          ) : liveMenu ? (
            <>
              <MenuHeadline s={s} lead="Ya lo ven." rest={[named(liveMenu), priceOf(liveMenu)].filter(Boolean).join(' · ')} />
              <Text style={s.cardSub}>{noWidow([dishLine(liveMenu), soldOut ? count(soldOut, 'se acabó', 'se acabaron') : ''].filter(Boolean).join(' · '))}</Text>
              <View style={s.menuActions}>
                <TextButton label="Se acabó algo" size={15} onPress={() => reuse(liveMenu)}
                  accessibilityHint="Abre tu menú: desliza un platillo para marcar que se acabó" />
                <TextButton label="Compartir" size={15} onPress={() => shareMenu(liveMenu)} />
              </View>
            </>
          ) : scheduledToday ? (
            <>
              <MenuHeadline s={s} lead="Sale solo" rest={scheduledToday.publishAt ? `a las ${hourOf(scheduledToday.publishAt)}.` : 'hoy.'} />
              <Text style={s.cardSub}>{noWidow(dishLine(scheduledToday))}</Text>
              <View style={s.menuActions}>
                <TextButton label="Cambiar" tone="accent" size={15} onPress={() => reuse(scheduledToday)}
                  accessibilityHint="Abre el menú que sale hoy para cambiarlo" />
              </View>
            </>
          ) : menuUnknown ? (
            <RetryLine text="No pudimos ver tu menú de hoy" onRetry={retry} />
          ) : lastMenu ? (
            <>
              <MenuHeadline s={s} lead="Hoy todavía" rest="no publicas." />
              <Text style={s.lastLabel}>{`La última vez · ${WEEKDAYS[dateOf(lastMenu.fecha).getDay()]} ${dateOf(lastMenu.fecha).getDate()}`}</Text>
              <Text style={s.lastDishes}>{noWidow(dishLine(lastMenu))}</Text>
              <View style={s.menuActions}>
                <TextButton label="Usar el último menú" onPress={() => openLatestMenu()} tone="accent" size={15}
                  accessibilityHint="Abre tu último menú para cambiar lo que no hay y publicar" />
                <TextButton label="Hoy no abro" size={15} onPress={() => router.push({ pathname: '/avisar', params: { tipo: 'closed', auto: '1' } })}
                  accessibilityHint="Avisa «Hoy no abrimos» a quienes te siguen" />
              </View>
            </>
          ) : (
            <>
              {/* Sin ningún menú del que partir (el de estreno o porque borraste todos): nunca «primer». */}
              <MenuHeadline s={s} lead="Aquí sale" rest="tu menú de hoy." />
              <Text style={s.cardSub}>{noWidow('Toma una foto de tu menú o escríbelo, y quienes están cerca te encuentran.')}</Text>
              <View style={s.menuActions}>
                <TextButton label="Crear menú" onPress={() => router.push('/crear')} tone="accent" size={15} />
                <TextButton label="Hoy no abro" size={15} onPress={() => router.push({ pathname: '/avisar', params: { tipo: 'closed', auto: '1' } })}
                  accessibilityHint="Avisa «Hoy no abrimos» a quienes te siguen" />
              </View>
            </>
          )}
        </Group>

  </>);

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
        {stale && <RetryLine text="No pudimos actualizar" onRetry={retry} style={s.retry} />}
        {todayHeader}
        {publishFirst ? <>{menuSection}{overview}</> : <>{overview}{menuSection}</>}

        {/* Lo pendiente y lo que pasó, juntos y en frases (opción B): primero lo que te falta, con su
            circulito y su acción en texto; luego lo que pasó, con las caras de quién. */}
        {(!!today || todos > 0) && <>
        <GroupLabel>Lo de hoy</GroupLabel>
        <Group>
          {todos > 0 && (
            <View style={s.todoHead}>
              <Text style={[s.sentence, s.twoTone]}>
                {noWidowSegments([todos === 1 ? 'Te falta ' : 'Te faltan ', { b: count(todos, 'cosa', 'cosas') }]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.ink}>{part.b}</Text>))}
              </Text>
            </View>
          )}
          {/* Un solo acento en la pantalla: con el menú publicado, «Tu menú» no lleva ninguno y lo lleva el
              primer pendiente; en los demás casos ya lo lleva la acción de «Tu menú». */}
          {/* Lo que te falta, con el ícono de lo que es y sin casilla (Parco, 28 dic 2026, opción A de
              docs/design/hoy-pendientes-2026-12-28.png). La acción del primero va en acento. */}
          {!!pendingReviews && (
            <PendingRow
              icon="chatbubble-outline"
              first={todoAccent}
              onPress={() => router.push('/resenas?contestar=1')}
              action="Contestar"
              accessibilityLabel={pendingReviews > 1 ? `Contesta ${pendingReviews} reseñas` : `Contesta a ${review?.name ?? 'una reseña'}`}
              title={pendingReviews > 1 || !review
                ? `Contesta ${count(pendingReviews, 'reseña', 'reseñas')}`
                : <Text style={s.sentence}>{noWidowSegments(['Contesta a ', { b: review.name }]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.name}>{part.b}</Text>))}</Text>}
              detail={review ? (pendingReviews > 1
                ? `La última, de ${review.name}${review.text ? `: «${review.text.replace(/\s+/g, ' ')}»` : ''}`
                : `${count(review.stars, 'estrella', 'estrellas')}${review.text ? ` · «${review.text.replace(/\s+/g, ' ')}»` : ''}`) : undefined}
              detailLines={3}
            />
          )}
          {showShare && (
            <PendingRow icon="arrow-redo-outline" first={todoAccent && !pendingReviews} onPress={() => shareMenu(liveMenu!)} action="Compartir"
              title="Comparte tu menú" detail="Mándalo por WhatsApp o Instagram" accessibilityLabel="Comparte tu menú. Mándalo por WhatsApp o Instagram" />
          )}
          {showTomorrow && (
            <PendingRow icon="calendar-outline" first={todoAccent && !pendingReviews && !showShare} onPress={() => openLatestMenu('manana')} action="Programar"
              title="Deja listo lo de mañana" detail={`Sale solo ${slot.label.charAt(0).toLocaleLowerCase('es-MX')}${slot.label.slice(1)}`}
              accessibilityLabel={`Deja listo lo de mañana. Sale solo ${slot.label}`}
              accessibilityHint="Abre una copia del menú de hoy para cambiarla y programarla" />
          )}
          {todos > 0 && activity.length > 0 && <View style={s.between} />}
          {activity.map((row) => (
            <Row
              key={row.key}
              top
              onPress={() => openActivity(row)}
              accessibilityLabel={row.label}
              lead={row.people.length
                ? <LikeAvatarStack authors={row.people} backgroundColor={c.iconBg} textColor={c.textSecondary} ringColor={c.surface} />
                : <Ionicons name={row.key === 'likes' ? 'heart-outline' : row.key === 'followers' ? 'person-add-outline' : 'star-outline'} size={22} color={c.textMute} />}>
              <Text style={[s.sentence, s.twoTone]}>
                {noWidowSegments(row.sentence).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.ink}>{part.b}</Text>))}
              </Text>
              {!!row.detail && <Text style={s.detail} numberOfLines={row.quote ? 3 : undefined}>{noWidow(row.detail)}</Text>}
            </Row>
          ))}
          {!todos && !activity.length && !!today && (
            <View style={s.padded}>
              <Text style={s.detail}>{noWidow('Todo tranquilo por ahora. Aquí sale quién te empieza a seguir, qué platillos gustan y lo que te escriben.')}</Text>
            </View>
          )}
        </Group>
        </>}

        {weekly && (
          <>
            <GroupLabel>Tu semana</GroupLabel>
            <Group><WeekLine week={thisWeek} previous={lastWeek} weekly={getFonditaHorarioSemanal()} c={c} /></Group>
          </>
        )}

        {!weekly && !!today && (showChart || !!peak) && (
          <>
            {/* «Cuándo te buscan» (antes «A qué hora te abren», que se prestaba a albur; Parco, 27 dic 2026). */}
            <GroupLabel>Cuándo te buscan</GroupLabel>
            <Group>
              {showChart && <HourChart hours={today.viewsHours!} usual={today.viewsHoursUsual} now={now} weekday={weekday} c={c} onScrub={setScrubbing} headline={menuUnknown ? null : hourNudge(chartInput!, moment)} />}
              {/* La mejor hora de la semana en una frase a dos tonos, sin ícono ni recuadro: el reloj en su
                  recuadro parecía un botón que no hacía nada (Parco, 28 dic 2026). */}
              {!!peak && (
                <View style={[s.padded, showChart && s.peakAfterChart]}>
                  <Text style={[s.sentence, s.twoTone]}>
                    {noWidowSegments(['Tu mejor hora de la semana: ', { b: peakLabel(peak).replace(/^Los /, 'los ') }]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.ink}>{part.b}</Text>))}
                  </Text>
                </View>
              )}
            </Group>
          </>
        )}

        {liked && (
          <>
            <GroupLabel>Lo que más gusta de tu menú</GroupLabel>
            <Group><LikedDishes dishes={menuLikes} c={c} /></Group>
          </>
        )}

        {!!days && days.days.length > 0 && (
          <>
            <GroupLabel>Tu constancia</GroupLabel>
            <Group><Constancy data={days} weekly={getFonditaHorarioSemanal()} closedDays={closedDays} c={c} /></Group>
          </>
        )}
        {failed.days && !days && <RetryLine text="No pudimos cargar tu semana" onRetry={retry} style={s.retry} />}
        </>}
      </ScrollView>
      <BottomTabBar variant="fondero" />
    </View>
  );
}

/** El acento al 12 %, el fondo de la pastilla que sube (como el cambio de un tablero). */

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('es-MX') + text.slice(1);

/** El titular de «Tu menú» en dos tonos, como los vacíos de Divan: lo que pasa en tinta y el resto en gris. */
function MenuHeadline({ s, lead, rest }: { s: ReturnType<typeof makeStyles>; lead: string; rest: string }) {
  return (
    <Text style={s.menuHeadline} accessibilityRole="header">
      {lead} <Text style={s.menuHeadlineRest}>{noWidow(rest)}</Text>
    </Text>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  head: { paddingHorizontal: 12, paddingTop: 4 },
  todayHeader: { paddingHorizontal: 12, paddingTop: 4 },
  retry: { paddingHorizontal: 12 },
  headTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 },
  kicker: { ...Type.label, color: c.textSecondary, flexShrink: 1 },
  // El número rueda en su propia caja: «personas» se alinea con su renglón de abajo, no por la línea base.
  bigRow: { marginTop: 2, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 8 },
  big: { ...Type.metric, color: c.text, fontVariant: ['tabular-nums'] },
  bigCompact: { ...Type.number },
  bigUnit: { ...Type.metricUnit, paddingBottom: 8, color: c.textMute },
  bigUnitCompact: { paddingBottom: 2 },
  lead: { ...Type.row, fontWeight: '400', color: c.text },
  compareRow: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 24, paddingHorizontal: 8, borderRadius: Radius.tag, borderCurve: 'continuous' },
  pillText: { ...Type.label },
  stats: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 24 },
  statLabel: { ...Type.note, color: c.textSecondary },
  statValue: { ...Type.metricValue, marginTop: 2, color: c.text, fontVariant: ['tabular-nums'] },
  statRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  statChange: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 4 },
  statChangeText: { ...Type.note, color: c.textMute },
  compare: { fontSize: 15, lineHeight: 20, color: c.textSecondary, flexShrink: 1 },
  note: { ...Type.note, marginTop: 2, color: c.textSecondary },
  todoHead: { paddingHorizontal: 12, paddingTop: 12 },
  between: { height: 12 },
  // El toque de 44 sin abrir aire: el texto queda a 8 de lo de arriba y la fila cierra con sus 12.
  peakAfterChart: { paddingTop: 0 },
  padded: { padding: 12 },
  menuHeadline: { ...Type.metricUnit, color: c.text },
  menuHeadlineRest: { color: c.textMute },
  lastLabel: { ...Type.note, marginTop: 12, color: c.textMute },
  lastDishes: { ...Type.body, marginTop: 2, color: c.text },
  menuActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, marginTop: 4, marginBottom: -12 },
  cardSub: { ...Type.note, marginTop: 2, color: c.textSecondary },
  actions: { marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sentence: { ...Type.row, fontWeight: '400', color: c.text },
  name: { fontWeight: '700' },
  // Dos tonos, como Divan (Parco, 28 dic 2026, docs/design/refresh-hoy-divan-2026-12-28.png): lo de
  // contexto en gris y quién o cuánto en tinta, sin negritas.
  twoTone: { color: c.textSecondary },
  ink: { color: c.text },
  detail: { ...Type.note, marginTop: 2, color: c.textSecondary },
});
