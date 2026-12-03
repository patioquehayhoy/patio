import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/bottom-tab-bar';
import { Button } from '@/components/button';
import { DateTile } from '@/components/date-tile';
import { Group, GroupLabel, IconTile, Row, Tile } from '@/components/group';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { getBusinessToday, viewsComparison, type BusinessToday } from '@/lib/business-today';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { getPeakTime, getProStatus } from '@/lib/business-pro';
import { getCrowdNow, setCrowdStatus, STATUS_OPTIONS } from '@/lib/busyness';
import { Chip } from '@/components/choice';
import { menuPublicationState, useMenuHistoryController } from '@/lib/controllers/useMenuHistoryController';
import { fonderoPalette } from '@/lib/fondero-palette';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { localMenuDate } from '@/lib/menu-date';
import { getFonditaId } from '@/lib/menu-store';
import { menuMeta, menuTile } from '@/lib/menu-tile';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { useNow } from '@/lib/use-now';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const INITIALS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const dateOf = (day: string) => new Date(`${day}T12:00:00`);

// «Hoy», primera pestaña del negocio (1 dic 2026, docs/NAVEGACION_NEGOCIO_2026-12-01.md),
// como «Hoy» de Airbnb anfitrión: tu menú de hoy (o publicarlo) y cómo va el día, en una
// sola pantalla. Los números abren lo suyo (quién te sigue, tus reseñas), nunca otra
// pantalla general: sin vueltas. Sin título: la pestaña ya lo dice (14 ago).
export default function HoyScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const { onScroll } = useTabBarScroll();
  const now = useNow();
  const { menus, loading, reuse } = useMenuHistoryController();
  const [today, setToday] = useState<BusinessToday | null>(null);
  // Pro: cuándo hay más interés.
  const [peak, setPeak] = useState<{ day: string; hour: number } | null>(null);
  const businessId = getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null);
  // Cómo está tu lugar ahora (2 dic 2026): «Hay mesa» o «Está lleno», lo ve la gente
  // en tu ficha dos horas. Tocar el elegido lo quita. La señal más fiable de «Ahora»
  // para una fonda (Yelp y OpenTable usan la del lugar; docs/QUE_TAN_LLENO_2026-12-01.md).
  const [status, setStatus] = useState<1 | 3 | null>(null);
  const chooseStatus = (level: 1 | 3) => {
    if (!businessId) return;
    const next = status === level ? null : level;
    const previous = status;
    setStatus(next);
    setCrowdStatus(businessId, next).then((ok) => { if (!ok) setStatus(previous); }).catch(() => setStatus(previous));
  };

  const load = useCallback(async () => {
    if (!businessId) return;
    const actual = getFonditaId();
    await Promise.all([
      getBusinessToday(businessId).then(setToday),
      actual ? getProStatus(actual).then(async (pro) => setPeak(pro?.proUntil ? await getPeakTime(actual).catch(() => null) : null)).catch(() => setPeak(null)) : Promise.resolve(),
      actual ? getCrowdNow(actual).then((now) => setStatus(now?.source === 'negocio' && (now.level === 1 || now.level === 3) ? now.level : null)).catch(() => {}) : Promise.resolve(),
    ]);
  }, [businessId]);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  const pull = usePullRefresh(load);

  const day = localMenuDate();
  const weekday = dateOf(day).getDay();
  const views = today?.viewsToday ?? 0;
  const comparison = today ? viewsComparison(views, today.viewsUsual, weekday) : null;
  const week = today?.week.length ? today.week : [];
  const top = Math.max(1, ...week.map((entry) => entry.views));
  const dateLabel = dateOf(day).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const liveMenu = menus.find((menu) => menuPublicationState(menu) === 'live');
  const liveDishes = liveMenu ? liveMenu.secciones.secciones.reduce((sum, section) => sum + section.platillos.filter((dish) => dish.nombre.trim()).length, 0) : 0;
  const liveName = liveMenu?.nombre || 'Menú del día';
  // El número del día; «nuevos» y «nuevas» sobran: todo aquí es de hoy (Parco, 1 dic).
  const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value: number; onPress?: () => void }[] = [
    { icon: 'person-add-outline', label: 'Seguidores', value: today?.followersToday ?? 0, onPress: businessId ? () => router.push({ pathname: '/foodie/seguidores', params: { patio: businessId } }) : undefined },
    // Quién dio me gusta y a qué platillo está en Actividad, como las reseñas.
    { icon: 'heart-outline', label: 'Me gusta en platillos', value: today?.dishLikesToday ?? 0, onPress: () => router.push('/resenas') },
    { icon: 'star-outline', label: 'Reseñas', value: today?.reviewsToday ?? 0, onPress: () => router.push('/resenas') },
  ];

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[s.content, { paddingBottom: bottomTabClearance(insets.bottom) }]}
        showsVerticalScrollIndicator={false}>
        {__DEV__ && !getFonditaId() && <Text style={[s.demoLabel, { color: c.textSecondary }]}>{noWidow('Datos de ejemplo · puedes recorrer tu negocio sin registrarte')}</Text>}

        {/* Tu menú de hoy: tocarlo lo abre para cambiarlo, como en Menús. */}
        <GroupLabel first>{liveMenu ? 'Lo que ven hoy' : 'Tu menú de hoy'}</GroupLabel>
        {liveMenu ? (
          <Group>
            <Row
              top
              lead={<DateTile tile={menuTile(liveMenu.fecha, now)} today />}
              title={liveName}
              strong
              sub={menuMeta({ state: 'live', dishes: liveDishes, publishAt: liveMenu.publishAt, year: null, showLive: false })}
              chevron
              onPress={() => reuse(liveMenu)}
              accessibilityLabel={`Editar el menú que ven hoy: ${liveName}, ${liveDishes} ${liveDishes === 1 ? 'platillo' : 'platillos'}`}
            />
          </Group>
        ) : !loading && (
          // Encaje lenguaje/mercado (Hacking Growth; Jev, 24 negocios, 1 dic): el estado, el
          // beneficio en gris y el verbo de siempre en el botón. Con la línea del beneficio,
          // 57 % entiende qué pasa al tocar y 60 % se anima a publicar (sin ella, 13 % y 5 %).
          <Group padded>
            <Text style={[s.pending, { color: c.text }]}>{noWidow('Todavía no publicas el menú de hoy.')}</Text>
            <Text style={[s.pendingSub, { color: c.textSecondary }]}>{noWidow('Al publicarlo, lo ven quienes te siguen y quien busca comer cerca.')}</Text>
            <Button label="Publicar el menú" style={s.publish} onPress={() => router.push('/crear')} accessibilityLabel="Publicar el menú de hoy" />
          </Group>
        )}

        <GroupLabel>Ahora en tu lugar</GroupLabel>
        <Group padded>
          <View style={s.statusChips} accessibilityRole="radiogroup">
            {STATUS_OPTIONS.map((option) => (
              <Chip key={option.level} label={option.label} selected={status === option.level} onPress={() => chooseStatus(option.level)} />
            ))}
          </View>
          <Text style={[s.pendingSub, { color: c.textSecondary }]}>{noWidow(status ? 'Lo ven en tu ficha durante dos horas. Tócalo otra vez para quitarlo.' : 'Quien busca comer cerca lo ve en tu ficha durante dos horas.')}</Text>
        </Group>

        <GroupLabel>Vistas de tu menú</GroupLabel>
        <Group
          padded
          accessible
          accessibilityLabel={[`Vistas de tu menú hoy: ${views} ${views === 1 ? 'persona' : 'personas'}`, comparison].filter(Boolean).join('. ')}>
          <View style={s.cardHead}>
            <View style={s.bigRow}>
              <Text style={[s.big, { color: c.text }]}>{views.toLocaleString('es-MX')}</Text>
              <Text style={[s.bigUnit, { color: c.textSecondary }]}>{views === 1 ? 'persona' : 'personas'}</Text>
            </View>
            <Text style={[s.cardDate, { color: c.textMute }]}>{dateLabel}</Text>
          </View>
          {!!comparison && (
            <View style={s.compareRow}>
              <Text style={[s.compare, { color: views >= (today?.viewsUsual ?? 0) ? c.accent : c.textSecondary }]}>{noWidow(comparison)}</Text>
              <Text style={[s.usual, { color: c.textMute }]}>{`prom. ${Math.round(today?.viewsUsual ?? 0).toLocaleString('es-MX')}`}</Text>
            </View>
          )}
          {!!week.length && (
            <View style={s.bars}>
              {week.map((entry) => {
                const isToday = entry.day === day;
                return (
                  <View key={entry.day} style={s.barColumn}>
                    <View style={s.barTrack}>
                      <View style={[s.bar, { height: `${Math.max(4, (entry.views / top) * 100)}%` as `${number}%`, backgroundColor: isToday ? c.accent : c.border }]} />
                    </View>
                    <Text style={[s.barDay, { color: isToday ? c.text : c.textMute }]} allowFontScaling={false}>{INITIALS[dateOf(entry.day).getDay()]}</Text>
                  </View>
                );
              })}
            </View>
          )}
          {!today && <Text style={[s.empty, { color: c.textSecondary }]}>{noWidow('Cuando la gente vea tu menú, aquí verás cuántas personas fueron.')}</Text>}
        </Group>

        <GroupLabel>Hoy también</GroupLabel>
        <Group>
          {rows.map((row) => (
            <Row key={row.label} lead={<IconTile icon={row.icon} />} title={row.label} chevron={!!row.onPress} onPress={row.onPress} accessibilityLabel={`${row.label} hoy, ${row.value}`}
              right={<Text style={[s.rowValue, { color: c.text }]}>{row.value.toLocaleString('es-MX')}</Text>} />
          ))}
        </Group>

        {!!today?.topDishes.length && (
          <>
            <GroupLabel>Lo que más gustó</GroupLabel>
            <Group>
              {today.topDishes.map((dish, index) => (
                <Row key={dish.name} title={dish.name} strong accessibilityLabel={`${index + 1}. ${dish.name}, ${dish.likes} me gusta`}
                  lead={<Tile><Text style={[s.rankText, { color: c.textSecondary }]} maxFontSizeMultiplier={1.3}>{index + 1}</Text></Tile>}
                  right={<View style={s.likes}><Ionicons name="heart" size={14} color={c.accent} /><Text style={[s.rowValue, { color: c.textSecondary }]}>{dish.likes.toLocaleString('es-MX')}</Text></View>} />
              ))}
            </Group>
          </>
        )}

        {!!peak && (
          <>
            <GroupLabel>Cuándo hay más interés</GroupLabel>
            <Group padded>
              <Text style={[s.pending, { color: c.text }]}>{noWidow(`Los ${peak.day} de ${peak.hour} a ${peak.hour + 1} h`)}</Text>
            </Group>
          </>
        )}
      </ScrollView>
      <BottomTabBar variant="fondero" />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  demoLabel: { fontSize: 13, lineHeight: 18, marginBottom: 8 },
  pending: { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  pendingSub: { marginTop: 2, fontSize: 13, lineHeight: 18 },
  statusChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  publish: { marginTop: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  cardDate: { fontSize: 13, lineHeight: 18 },
  bigRow: { flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  big: { ...Type.number, fontVariant: ['tabular-nums'] },
  bigUnit: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  compareRow: { marginTop: 2, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  compare: { flexShrink: 1, fontSize: 15, lineHeight: 20, fontWeight: '600' },
  usual: { fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
  bars: { marginTop: 16, height: 92, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  barColumn: { flex: 1, height: '100%', alignItems: 'center', gap: 8 },
  barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 4, borderCurve: 'continuous' },
  barDay: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
  empty: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  rowValue: { ...Type.row, fontVariant: ['tabular-nums'], textAlign: 'right' },
  rankText: { ...Type.headline, fontVariant: ['tabular-nums'] },
  likes: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
