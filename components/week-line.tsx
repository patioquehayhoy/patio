import { useState } from 'react';
import { NativeModules, StyleSheet, Text, TurboModuleRegistry, View } from 'react-native';

import type { BusinessDay } from '@/lib/business-days';
import type { FonderoColors } from '@/lib/fondero-palette';
import { Type } from '@/lib/theme';
import { noWidowSegments } from '@/lib/typography';
import { WeekBars } from '@/components/week-bars';

// «Tu semana» como línea con su área (Parco, 27 dic 2026, still
// docs/design/hoy-final-divan-2026-12-27.png, el «Revenue» de @divan_raj): esta semana en acento
// con un área que se desvanece, la pasada punteada en gris y un punto en hoy. El día que cierras no
// corta la línea: pasa de largo y su eje dice «cierras». Pide react-native-svg: en una app de
// desarrollo sin ese módulo (build anterior) se dibujan las barras de siempre (`WeekBars`).

const PLOT = 112;
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const LETTER = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

const hasSvg = (() => {
  try {
    return !!(TurboModuleRegistry.get('RNSVGSvgViewModule') ?? NativeModules.RNSVGSvgViewModule);
  } catch {
    return false;
  }
})();

type Point = [number, number];

/** Curva suave entre puntos: cada tramo sale y llega horizontal. */
function curve(points: Point[]): string {
  if (!points.length) return '';
  let out = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const cx = (x0 + x1) / 2;
    out += ` C${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return out;
}

export function WeekLine({ week, previous, c }: { week: BusinessDay[]; previous: BusinessDay[]; c: FonderoColors }) {
  const [width, setWidth] = useState(0);
  if (!hasSvg) return <WeekBars week={week} previous={previous} c={c} />;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Svg = require('react-native-svg') as typeof import('react-native-svg');
  const s = makeStyles(c);
  const last = week.length - 1;
  const isClosed = (day: BusinessDay, index: number) => !day.views && !day.published && index < last;
  const top = Math.max(1, ...week.map((day) => day.views), ...previous.map((day) => day.views)) * 1.1;
  const best = week.reduce<BusinessDay | null>((max, day) => (day.views > (max?.views ?? 0) ? day : max), null);
  const closed = week.filter(isClosed);
  const sub = best ? `${best.views.toLocaleString('es-MX')} ${best.views === 1 ? 'persona' : 'personas'}${closed.length === 1 ? `; el ${WEEKDAYS[weekdayOf(closed[0].day)]} cierras` : ''}` : '';
  const x = (index: number) => (last ? (index * width) / last : 0);
  const y = (value: number) => PLOT - (value / top) * PLOT;
  const now: Point[] = week.flatMap((day, index) => (isClosed(day, index) ? [] : [[x(index), y(day.views)] as Point]));
  const before: Point[] = previous.flatMap((day, index) => (!day.views && !day.published ? [] : [[x(index), y(day.views)] as Point]));
  const end = now[now.length - 1];
  const area = now.length > 1 ? `${curve(now)} L${now[now.length - 1][0].toFixed(1)},${PLOT} L${now[0][0].toFixed(1)},${PLOT} Z` : '';

  return (
    <View
      style={s.padded}
      accessible
      accessibilityLabel={[
        best ? `Tu mejor día fue el ${WEEKDAYS[weekdayOf(best.day)]}, ${sub}` : 'Todavía nadie abrió tu ficha esta semana',
        ...week.map((day, index) => `${WEEKDAYS[weekdayOf(day.day)]}: ${isClosed(day, index) ? 'cierras' : `${day.views.toLocaleString('es-MX')} esta semana`}, ${(previous[index]?.views ?? 0).toLocaleString('es-MX')} la pasada`),
      ].join('. ')}>
      {best && (
        <Text style={s.title}>
          {noWidowSegments(['Tu mejor día fue el ', { b: WEEKDAYS[weekdayOf(best.day)] }]).map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.bold}>{part.b}</Text>))}
        </Text>
      )}
      {!!sub && <Text style={s.sub}>{sub}</Text>}
      <View style={s.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {!!width && (
          <Svg.default width={width} height={PLOT} style={s.svg}>
            <Svg.Defs>
              <Svg.LinearGradient id="weekArea" x1="0" y1="0" x2="0" y2="1">
                <Svg.Stop offset="0" stopColor={c.accent} stopOpacity={0.22} />
                <Svg.Stop offset="1" stopColor={c.accent} stopOpacity={0} />
              </Svg.LinearGradient>
            </Svg.Defs>
            {[0.5, PLOT / 2, PLOT - 0.5].map((line) => <Svg.Line key={line} x1={0} x2={width} y1={line} y2={line} stroke={c.border} strokeWidth={StyleSheet.hairlineWidth} />)}
            {before.length > 1 && <Svg.Path d={curve(before)} fill="none" stroke={c.textMute} strokeWidth={1.5} strokeDasharray="4 4" />}
            {!!area && <Svg.Path d={area} fill="url(#weekArea)" />}
            {now.length > 1 && <Svg.Path d={curve(now)} fill="none" stroke={c.accent} strokeWidth={2.5} strokeLinecap="round" />}
            {!!end && <Svg.Circle cx={end[0]} cy={end[1]} r={4.5} fill={c.accent} stroke={c.surface} strokeWidth={2} />}
          </Svg.default>
        )}
      </View>
      <View style={s.axis}>
        {week.map((day, index) => (
          <Text key={day.day} style={[s.axisText, { left: x(index) - 28, opacity: width ? 1 : 0 }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            {isClosed(day, index) ? 'cierras' : LETTER[weekdayOf(day.day)]}
          </Text>
        ))}
      </View>
      <View style={s.legend}>
        {[['Esta semana', c.accent], ['La semana pasada', c.textMute]].map(([label, color]) => (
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
  plot: { height: PLOT, marginTop: 16 },
  svg: { overflow: 'visible' },
  axis: { height: 16, marginTop: 8 },
  axisText: { ...Type.caption, position: 'absolute', top: 0, width: 56, textAlign: 'center', color: c.textMute },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  key: { width: 10, height: 10, borderRadius: 2 },
  legendText: { ...Type.note, color: c.textSecondary },
});
