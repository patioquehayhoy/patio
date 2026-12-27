import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import type { BusinessDay } from '@/lib/business-days';
import type { FonderoColors } from '@/lib/fondero-palette';
import { opaque } from '@/lib/colors';
import { Type } from '@/lib/theme';
import { noWidowSegments } from '@/lib/typography';

// «Tu semana» en Hoy (Parco, 27 dic 2026): siete días contra la semana pasada, con las mismas
// reglas de color que «A qué hora te abren» (components/hour-chart.tsx): tinta, esta semana; el
// gris opaco detrás, la pasada; el acento, hoy. El día que no abriste dice «cierras» en su eje.
// Barras y no línea: la línea con su área pide react-native-svg, que necesita un build nuevo.

const PLOT = 112;
const BAR_MAX = 22;
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const LETTER = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

export function WeekBars({ week, previous, c }: { week: BusinessDay[]; previous: BusinessDay[]; c: FonderoColors }) {
  const s = makeStyles(c);
  const top = Math.max(1, ...week.map((day) => day.views), ...previous.map((day) => day.views));
  const best = week.reduce<BusinessDay | null>((max, day) => (day.views > (max?.views ?? 0) ? day : max), null);
  const closed = week.filter((day, index) => !day.views && !day.published && index < week.length - 1);
  const usual = opaque(c.textMute, c.surface);
  const headline = best ? ['Tu mejor día fue el ', { b: WEEKDAYS[weekdayOf(best.day)] }] as const : null;
  const sub = best ? `${best.views.toLocaleString('es-MX')} ${best.views === 1 ? 'persona' : 'personas'}${closed.length === 1 ? `; el ${WEEKDAYS[weekdayOf(closed[0].day)]} no abriste` : ''}` : '';
  return (
    <View
      style={s.padded}
      accessible
      accessibilityLabel={[
        best ? `Tu mejor día fue el ${WEEKDAYS[weekdayOf(best.day)]}, ${sub}` : 'Todavía nadie abrió tu ficha esta semana',
        ...week.map((day, index) => `${WEEKDAYS[weekdayOf(day.day)]}: ${day.views.toLocaleString('es-MX')} esta semana, ${(previous[index]?.views ?? 0).toLocaleString('es-MX')} la pasada`),
      ].join('. ')}>
      {headline && (
        <Text style={s.title}>
          {noWidowSegments([...headline]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.bold}>{part.b}</Text>))}
        </Text>
      )}
      {!!sub && <Text style={s.sub}>{sub}</Text>}
      <View style={s.plot}>
        <View style={s.grid} />
        {week.map((day, index) => {
          const before = previous[index]?.views ?? 0;
          const today = index === week.length - 1;
          return (
            <View key={day.day} style={s.slot}>
              <LinearGradient pointerEvents="none" colors={['transparent', c.text.toUpperCase().startsWith('#F') ? 'rgba(255,255,255,0.05)' : 'rgba(17,18,20,0.05)']} style={[s.ghost, { height: PLOT }]} />
              <View style={[s.bar, { height: Math.max(4, (before / top) * PLOT), backgroundColor: usual }]} />
              {day.views > 0 && <View style={[s.bar, s.inner, { height: Math.max(4, (day.views / top) * PLOT), backgroundColor: today ? c.accent : c.text }]} />}
            </View>
          );
        })}
      </View>
      <View style={s.axis}>
        {week.map((day, index) => (
          <Text key={day.day} style={s.axisText} maxFontSizeMultiplier={1.3}>
            {!day.views && !day.published && index < week.length - 1 ? 'cierras' : LETTER[weekdayOf(day.day)]}
          </Text>
        ))}
      </View>
      <View style={s.legend}>
        {[['Esta semana', c.text], ['Hoy', c.accent], ['La semana pasada', usual]].map(([label, color]) => (
          <View key={label} style={s.legendItem}>
            <View style={[s.key, { backgroundColor: color }]} />
            <Text style={s.legendText}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  padded: { padding: 12 },
  title: { ...Type.row, fontWeight: '400', color: c.text },
  bold: { fontWeight: '700' },
  sub: { ...Type.note, marginTop: 2, color: c.textSecondary },
  plot: { height: PLOT, marginTop: 16, flexDirection: 'row', alignItems: 'flex-end' },
  grid: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
  slot: { flex: 1, height: PLOT, alignItems: 'center', justifyContent: 'flex-end' },
  ghost: { position: 'absolute', bottom: 0, width: BAR_MAX, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  bar: { width: BAR_MAX, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  inner: { position: 'absolute', bottom: 0, width: BAR_MAX * 0.56 },
  axis: { flexDirection: 'row', marginTop: 6 },
  axisText: { flex: 1, textAlign: 'center', fontSize: 12, lineHeight: 16, color: c.textMute },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  key: { width: 8, height: 8, borderRadius: 2 },
  legendText: { ...Type.note, color: c.textSecondary },
});
