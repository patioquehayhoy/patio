import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePullRefresh } from '@/lib/use-pull-refresh';
import { Group, GroupLabel, IconTile, Row, Tile } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { getBusinessToday, viewsComparison, type BusinessToday } from '@/lib/business-today';
import { DEMO_BUSINESS_ID } from '@/lib/business-demo';
import { fonderoPalette } from '@/lib/fondero-palette';
import { localMenuDate } from '@/lib/menu-date';
import { getFonditaId } from '@/lib/menu-store';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const INITIALS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const dateOf = (day: string) => new Date(`${day}T12:00:00`);

// «Hoy» (v4 §3), lo primero que ve el negocio al tocar el resumen de las
// 18:00: como Tiempo en pantalla y Salud, el número que decide con su
// comparación y su gráfica en una sola tarjeta; debajo, listas agrupadas
// con la etiqueta a la izquierda y el valor en una sola columna a la derecha.
export default function HoyScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const [today, setToday] = useState<BusinessToday | null>(null);

  const load = useCallback(async () => {
    const id = getFonditaId() || (__DEV__ ? DEMO_BUSINESS_ID : null);
    if (id) setToday(await getBusinessToday(id));
  }, []);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  const pull = usePullRefresh(load);

  const day = localMenuDate();
  const weekday = dateOf(day).getDay();
  const views = today?.viewsToday ?? 0;
  const comparison = today ? viewsComparison(views, today.viewsUsual, weekday) : null;
  const week = today?.week.length ? today.week : [];
  const top = Math.max(1, ...week.map((entry) => entry.views));
  const dateLabel = dateOf(day).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; onPress?: () => void }[] = [
    { icon: 'person-add-outline', label: 'Seguidores nuevos', value: (today?.followersToday ?? 0).toLocaleString('es-MX') },
    { icon: 'heart-outline', label: 'Me gusta en platillos', value: (today?.dishLikesToday ?? 0).toLocaleString('es-MX') },
    { icon: 'star-outline', label: 'Reseñas nuevas', value: (today?.reviewsToday ?? 0).toLocaleString('es-MX'), onPress: () => router.push('/resenas') },
  ];

  return (
    <View style={[s.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar onBack={() => router.back()} />
      <ScrollView refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} showsVerticalScrollIndicator={false}>
        <Text style={[s.title, { color: c.text }]} accessibilityRole="header">Hoy</Text>
        {__DEV__ && !getFonditaId() && <Text style={[s.demoLabel, { color: c.textSecondary }]}>{noWidow('Datos de ejemplo · puedes recorrer tu negocio sin registrarte')}</Text>}

        <Group
          padded
          accessible
          accessibilityLabel={[`Vistas de tu menú hoy: ${views} ${views === 1 ? 'persona' : 'personas'}`, comparison].filter(Boolean).join('. ')}>
          <View style={s.cardHead}>
            <Text style={[s.cardLabel, { color: c.textSecondary }]}>{noWidow('Vistas de tu menú')}</Text>
            <Text style={[s.cardDate, { color: c.textMute }]}>{dateLabel}</Text>
          </View>
          <View style={s.bigRow}>
            <Text style={[s.big, { color: c.text }]}>{views.toLocaleString('es-MX')}</Text>
            <Text style={[s.bigUnit, { color: c.textSecondary }]}>{views === 1 ? 'persona' : 'personas'}</Text>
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
            <Row key={row.label} lead={<IconTile icon={row.icon} />} title={row.label} chevron={!!row.onPress} onPress={row.onPress} accessibilityLabel={`${row.label}, ${row.value}`}
              right={<Text style={[s.rowValue, { color: c.text }]}>{row.value}</Text>} />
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
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: Layout.screen, paddingTop: 4 },
  title: { ...Type.screen, marginBottom: 16 },
  demoLabel: { fontSize: 13, lineHeight: 18, marginBottom: 16 },
  cardHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  cardLabel: { flexShrink: 1, fontSize: 13, lineHeight: 18, fontWeight: '600' },
  cardDate: { fontSize: 13, lineHeight: 18 },
  bigRow: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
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
