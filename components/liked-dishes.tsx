import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { compactCount } from '@/lib/compact-count';
import { INK_STEPS, tint } from '@/lib/colors';
import type { MenuDishLikes } from '@/lib/menu-likes';
import type { FonderoColors } from '@/lib/fondero-palette';
import { Type } from '@/lib/theme';
import { noWidowSegments } from '@/lib/typography';

// «Lo que más gustó hoy» en Hoy (Parco, 27 dic 2026, still docs/design/hoy-final-divan-2026-12-27.png,
// la barra de proporción de los tableros de @divan_raj): cuántos «me gusta» y, en una barra, qué parte
// se llevó cada platillo; debajo, cada uno con su cuenta y su porcentaje. Sustituye el renglón de «me
// gusta» de «Lo de hoy», que decía lo mismo. El que más gustó va en el acento y los demás en tinta
// (Parco, 28 dic 2026, docs/design/refresh-hoy-divan-2026-12-28.png: el color sólo en lo principal).
// Desde el 28 dic, «Lo que más gusta de tu menú» (docs/design/lo-que-gusta-2026-12-28.png): todos los «me gusta» de lo
// que sirves hoy, con los nuevos de hoy aparte («↑ 2 hoy», la flecha del cambio).

const toneOf = (c: FonderoColors, index: number) => (index === 0 ? c.accent : tint(c.text, INK_STEPS[3 - index]));

export function LikedDishes({ dishes, c }: { dishes: MenuDishLikes[]; c: FonderoColors }) {
  const s = makeStyles(c);
  const top = dishes.filter((dish) => dish.likes > 0).slice(0, 3);
  const sum = top.reduce((all, dish) => all + dish.likes, 0);
  if (!sum) return null;
  const count = dishes.reduce((all, dish) => all + dish.likes, 0);
  const title = [{ b: compactCount(count) }, ' me gusta en lo que sirves hoy'];
  // En dos tonos, como Divan: el número en tinta y lo demás en gris.
  return (
    <View
      style={s.padded}
      accessible
      accessibilityLabel={[`${count} me gusta en lo que sirves hoy, de siempre`,
        ...top.map((dish) => `${dish.name}: ${dish.likes}, ${Math.round((dish.likes / sum) * 100)} por ciento${dish.today ? `, ${dish.today} hoy` : ''}`)].join('. ')}>
      <Text style={s.title}>
        {noWidowSegments(title).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.bold}>{part.b}</Text>))}
      </Text>
      <Text style={s.sub}>Todos sus me gusta, de siempre</Text>
      <View style={s.bar}>
        {top.map((dish, index) => <View key={dish.name} style={{ flex: dish.likes, backgroundColor: toneOf(c, index) }} />)}
      </View>
      <View style={s.rows}>
        {top.map((dish, index) => (
          <View key={dish.name} style={s.row}>
            <View style={[s.key, { backgroundColor: toneOf(c, index) }]} />
            <Text style={s.name} numberOfLines={2}>{dish.name}</Text>
            {dish.today > 0 && (
              <View style={s.fresh}>
                <Ionicons name="arrow-up" size={12} color={c.accent} />
                <Text style={s.freshText}>{`${compactCount(dish.today)}\u00A0hoy`}</Text>
              </View>
            )}
            <Text style={s.value}>
              {compactCount(dish.likes)}
              <Text style={s.share}>{`  ${Math.round((dish.likes / sum) * 100)}\u00A0%`}</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  padded: { padding: 12 },
  title: { ...Type.row, fontWeight: '400', color: c.textSecondary },
  bold: { color: c.text },
  sub: { ...Type.note, color: c.textMute, marginTop: 2 },
  fresh: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  freshText: { ...Type.note, color: c.textMute, fontVariant: ['tabular-nums'] },
  bar: { flexDirection: 'row', gap: 2, height: 8, marginTop: 16, borderRadius: 4, overflow: 'hidden' },
  rows: { marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  key: { width: 8, height: 8, borderRadius: 2 },
  name: { ...Type.body, flex: 1, color: c.text },
  value: { ...Type.body, color: c.text, fontVariant: ['tabular-nums'] },
  share: { ...Type.body, color: c.textMute },
});
