import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { bestWeekday, constancyGrid, CONSTANCY_WEEKS, levelOf, monthLabels, streakOf, type BusinessDays } from '@/lib/business-days';
import { INK_STEPS, tint } from '@/lib/colors';
import type { FonderoColors } from '@/lib/fondero-palette';
import type { HorarioSemanal } from '@/lib/horario';
import { Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// «Tu constancia» en Hoy (Parco, 27 dic 2026; docs/design/hoy-tablero-2-2026-12-27.png, idea de
// «Workout consistency» de @divan_raj): 20 semanas en columnas de lunes a domingo, un círculo por
// día, de menos a más gente en el acento; en gris, un día sin menú. Debajo, los días seguidos
// publicando (los que cierras no la rompen), los menús publicados y tu mejor día.

const GAP = 3;
// En tonos de la tinta y hoy en el acento (Parco, 28 dic 2026, docs/design/refresh-hoy-divan-2026-12-28.png):
// con todo en naranja, la constancia se volvía la mancha más fuerte de Hoy.
const ALPHA = [0, ...INK_STEPS];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
// Las siete letras, una por renglón (Parco, 28 dic 2026: no le gustaba que faltaran días).
const ROWS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((label, row) => ({ row, label }));

export function Constancy({ data, weekly, closedDays, c }: { data: BusinessDays; weekly: HorarioSemanal | null; closedDays: Set<string>; c: FonderoColors }) {
  const s = makeStyles(c);
  const [width, setWidth] = useState(0);
  // Un negocio que acaba de llegar empieza a la izquierda, junto a las letras: sin las semanas
  // vacías antes, su primer círculo quedaba solo en la orilla derecha (Parco, 28 dic 2026).
  // El tamaño sigue saliendo de las 20 semanas, así el círculo no cambia al ir llenándose.
  const full = constancyGrid(data.days);
  const first = full.findIndex((column) => column.some(Boolean));
  const today = data.days[data.days.length - 1]?.day;
  const grid = first > 0 ? full.slice(first) : full;
  const months = monthLabels(grid);
  if (first > 0 && grid.length && !months.some(({ week }) => week === 0)) {
    const day = grid[0].find(Boolean)!.day;
    months.unshift({ week: 0, label: new Date(`${day}T12:00:00Z`).toLocaleDateString('es-MX', { month: 'short', timeZone: 'UTC' }).replace('.', '') });
  }
  const top = Math.max(0, ...data.days.filter((day) => day.published).map((day) => day.views));
  const streak = streakOf(data.days, weekly, closedDays);
  const best = bestWeekday(data.days);
  const size = width ? Math.floor((width - GAP * (CONSTANCY_WEEKS - 1)) / CONSTANCY_WEEKS) : 0;
  const step = size + GAP;
  const published = data.days.filter((day) => day.published).length;
  const title = streak === 0 ? 'Publica hoy y empieza tu racha' : streak === 1 ? 'Llevas 1 día publicando' : `Llevas ${streak.toLocaleString('es-MX')} días seguidos publicando`;
  const facts = [
    { label: 'Días seguidos', value: streak.toLocaleString('es-MX') },
    { label: 'Menús publicados', value: data.menusTotal.toLocaleString('es-MX') },
    ...(best === null ? [] : [{ label: 'Tu mejor día', value: SHORT[best] }]),
  ];

  return (
    <View style={s.padded}>
      <Text style={s.title} accessibilityRole="header">{noWidow(title)}</Text>
      <Text style={s.sub}>{noWidow('Un círculo por día; los días que cierras no rompen la racha')}</Text>
      <View
        style={s.heat}
        accessible
        accessibilityLabel={`Las últimas 20 semanas: publicaste ${published.toLocaleString('es-MX')} de ${data.days.length.toLocaleString('es-MX')} días.${best === null ? '' : ` Tu mejor día es el ${WEEKDAYS[best]}.`}`}>
        <View style={[s.days, { height: step * 7 }]}>
          {ROWS.map(({ row, label }) => <Text key={row} style={[s.axis, { top: row * step + (size - 14) / 2 }]} maxFontSizeMultiplier={1.3}>{label}</Text>)}
        </View>
        <View style={s.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <View style={s.months}>
            {size > 0 && months.filter(({ week }, index) => index === 0 || week - months[index - 1].week >= 3).map(({ week, label }) => <Text key={week} style={[s.axis, { left: week * step }]} maxFontSizeMultiplier={1.3}>{label}</Text>)}
          </View>
          <View style={{ height: step * 7 - GAP }}>
            {size > 0 && grid.map((column, week) => column.map((day, row) => day && (
              <View
                key={day.day}
                style={[s.dot, {
                  left: week * step, top: row * step, width: size, height: size, borderRadius: size / 2,
                  backgroundColor: day.day === today ? c.accent : levelOf(day, top) ? tint(c.text, ALPHA[levelOf(day, top)]) : c.fill,
                }]} />
            )))}
          </View>
        </View>
      </View>
      <View style={s.scale}>
        <Text style={s.axisInline}>Menos</Text>
        {ALPHA.map((alpha, index) => <View key={index} style={[s.key, { backgroundColor: index ? tint(c.text, alpha) : c.fill }]} />)}
        <Text style={s.axisInline}>Más</Text>
        <Text style={[s.axisInline, s.empty]}>Hoy</Text>
        <View style={[s.key, { backgroundColor: c.accent }]} />
      </View>
      <View style={s.facts}>
        {facts.map((fact) => (
          <View key={fact.label}>
            <Text style={s.factLabel}>{fact.label}</Text>
            <Text style={s.factValue}>{fact.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  padded: { padding: 12 },
  title: { ...Type.row, fontWeight: '400', color: c.text },
  sub: { ...Type.note, marginTop: 2, color: c.textSecondary },
  heat: { flexDirection: 'row', gap: 6, marginTop: 32 },
  days: { width: 12 },
  grid: { flex: 1 },
  months: { position: 'absolute', top: -18, left: 0, right: 0, height: 14 },
  axis: { position: 'absolute', fontSize: 11, lineHeight: 14, color: c.textMute },
  axisInline: { fontSize: 12, lineHeight: 16, color: c.textMute },
  dot: { position: 'absolute' },
  scale: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12 },
  key: { width: 10, height: 10, borderRadius: 5 },
  empty: { marginLeft: 'auto' },
  facts: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 16 },
  factLabel: { ...Type.caption, color: c.textSecondary },
  factValue: { ...Type.headline, fontWeight: '400', marginTop: 2, color: c.text },
});
