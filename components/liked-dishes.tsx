import { StyleSheet, Text, View } from 'react-native';

import { INK_STEPS, tint } from '@/lib/colors';
import type { FonderoColors } from '@/lib/fondero-palette';
import { Type } from '@/lib/theme';
import { noWidowSegments } from '@/lib/typography';

// «Lo que más gustó hoy» en Hoy (Parco, 27 dic 2026, still docs/design/hoy-final-divan-2026-12-27.png,
// la barra de proporción de los tableros de @divan_raj): cuántos «me gusta» y, en una barra, qué parte
// se llevó cada platillo; debajo, cada uno con su cuenta y su porcentaje. Sustituye el renglón de «me
// gusta» de «Lo de hoy», que decía lo mismo. El que más gustó va en el acento y los demás en tinta
// (Parco, 28 dic 2026, docs/design/refresh-hoy-divan-2026-12-28.png: el color sólo en lo principal).

const toneOf = (c: FonderoColors, index: number) => (index === 0 ? c.accent : tint(c.text, INK_STEPS[3 - index]));

export function LikedDishes({ dishes, total, c }: { dishes: { name: string; likes: number }[]; total: number; c: FonderoColors }) {
  const s = makeStyles(c);
  const top = dishes.filter((dish) => dish.likes > 0).slice(0, 3);
  const sum = top.reduce((all, dish) => all + dish.likes, 0);
  if (!sum) return null;
  const count = Math.max(total, sum);
  const title = [{ b: count.toLocaleString('es-MX') }, ' me gusta en tus platillos'];
  // En dos tonos, como Divan: el número en tinta y lo demás en gris.
  return (
    <View
      style={s.padded}
      accessible
      accessibilityLabel={[`${count} me gusta en tus platillos`, ...top.map((dish) => `${dish.name}: ${dish.likes}, ${Math.round((dish.likes / sum) * 100)} por ciento`)].join('. ')}>
      <Text style={s.title}>
        {noWidowSegments(title).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.bold}>{part.b}</Text>))}
      </Text>
      <View style={s.bar}>
        {top.map((dish, index) => <View key={dish.name} style={{ flex: dish.likes, backgroundColor: toneOf(c, index) }} />)}
      </View>
      <View style={s.rows}>
        {top.map((dish, index) => (
          <View key={dish.name} style={s.row}>
            <View style={[s.key, { backgroundColor: toneOf(c, index) }]} />
            <Text style={s.name} numberOfLines={2}>{dish.name}</Text>
            <Text style={s.value}>
              {dish.likes.toLocaleString('es-MX')}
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
  bar: { flexDirection: 'row', gap: 2, height: 8, marginTop: 16, borderRadius: 4, overflow: 'hidden' },
  rows: { marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  key: { width: 8, height: 8, borderRadius: 2 },
  name: { ...Type.body, flex: 1, color: c.text },
  value: { ...Type.body, color: c.text, fontVariant: ['tabular-nums'] },
  share: { ...Type.body, color: c.textMute },
});
