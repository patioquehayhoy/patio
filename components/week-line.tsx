import { LinearGradient } from 'expo-linear-gradient';
import { Fragment, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import type { BusinessDay } from '@/lib/business-days';
import type { FonderoColors } from '@/lib/fondero-palette';
import { Type } from '@/lib/theme';
import { noWidowSegments } from '@/lib/typography';

// «Tu semana» como línea con su área (Parco, 27 dic 2026, still
// docs/design/hoy-final-divan-2026-12-27.png, el «Revenue» de @divan_raj): esta semana en acento
// con un área que se desvanece, la pasada punteada en gris y un punto en hoy. El día que cierras no
// corta la línea: pasa de largo y su eje dice «cierras». Sin SVG ni build nuevo, como la gráfica de la
// hora: la curva son tramos cortos girados, el área franjas de 2 pt con su degradado y la pasada,
// rayitas de 4 cada 8.

const PLOT = 112;
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const LETTER = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

type Point = [number, number];

/** La curva suave entre puntos (cada tramo sale y llega horizontal), en puntos cada pocos pt. */
function sample(points: Point[]): Point[] {
  if (points.length < 2) return points;
  const out: Point[] = [points[0]];
  for (let index = 1; index < points.length; index += 1) {
    const [x0, y0] = points[index - 1];
    const [x1, y1] = points[index];
    const cx = (x0 + x1) / 2;
    for (let step = 1; step <= 16; step += 1) {
      const t = step / 16;
      const u = 1 - t;
      out.push([u * u * u * x0 + 3 * u * u * t * cx + 3 * u * t * t * cx + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y1 + t * t * t * y1]);
    }
  }
  return out;
}

/** Un tramo de línea: una caja girada que se alarga medio grosor por lado (uniones redondas). */
function Segment({ from, to, color, size }: { from: Point; to: Point; color: string; size: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) + size;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  return <View style={{ position: 'absolute', height: size, borderRadius: size / 2, backgroundColor: color, left: (from[0] + to[0]) / 2 - length / 2, top: (from[1] + to[1]) / 2 - size / 2, width: length, transform: [{ rotate: `${angle}rad` }] }} />;
}

/** Rayitas de `on` cada `on + off` a lo largo de la curva. */
function dashes(line: Point[], on: number, off: number): [Point, Point][] {
  const out: [Point, Point][] = [];
  let at = 0;
  let drawing = true;
  let left = on;
  let start: Point = line[0];
  for (let index = 1; index < line.length; index += 1) {
    let from = line[index - 1];
    const to = line[index];
    let length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    while (length >= left) {
      const k = left / length;
      const cut: Point = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      if (drawing) out.push([start, cut]);
      drawing = !drawing;
      start = cut;
      from = cut;
      length -= left;
      left = drawing ? on : off;
    }
    left -= length;
    at += length;
  }
  if (drawing && at) out.push([start, line[line.length - 1]]);
  return out;
}

/** La altura de la curva en x (entre sus dos puntos más cercanos). */
function yAt(line: Point[], x: number): number {
  const index = line.findIndex((point) => point[0] >= x);
  if (index <= 0) return line[Math.max(0, index)][1];
  const [x0, y0] = line[index - 1];
  const [x1, y1] = line[index];
  return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

/** El acento con su transparencia. */
function tint(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return hex;
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(value.slice(at, at + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

export function WeekLine({ week, previous, c }: { week: BusinessDay[]; previous: BusinessDay[]; c: FonderoColors }) {
  const [width, setWidth] = useState(0);
  // La casilla de cada día crece con la letra (hasta su tope): «cierras» no se corta.
  const { fontScale } = useWindowDimensions();
  const axisWidth = 56 * Math.min(Math.max(fontScale, 1), 1.3);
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
  const line = sample(now);
  const past = sample(before);
  // El área: franjas de 2 pt desde la curva hasta abajo, del 22 % del acento a nada, como un
  // degradado que empieza en lo más alto de la curva.
  const highest = Math.min(PLOT, ...line.map((point) => point[1]));
  const strips: { left: number; width: number; top: number }[] = [];
  if (line.length > 1) {
    for (let left = Math.round(line[0][0]); left < Math.round(line[line.length - 1][0]); left += 2) {
      strips.push({ left, width: Math.min(2, Math.round(line[line.length - 1][0]) - left), top: yAt(line, left + 1) });
    }
  }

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
          <>
            {[0, PLOT / 2, PLOT - StyleSheet.hairlineWidth].map((top) => <View key={top} style={[s.grid, { top }]} />)}
            {dashes(past, 4, 4).map(([from, to], index) => <Segment key={`p${index}`} from={from} to={to} color={c.textMute} size={1.5} />)}
            {strips.map((strip) => (
              <LinearGradient
                key={strip.left}
                pointerEvents="none"
                colors={[tint(c.accent, 0.22 * (1 - (strip.top - highest) / Math.max(1, PLOT - highest))), tint(c.accent, 0)]}
                style={{ position: 'absolute', left: strip.left, width: strip.width, top: strip.top, bottom: 0 }}
              />
            ))}
            {line.slice(1).map((point, index) => <Fragment key={`n${index}`}><Segment from={line[index]} to={point} color={c.accent} size={2.5} /></Fragment>)}
            {!!end && <View style={[s.ring, { left: end[0] - 6.5, top: end[1] - 6.5 }]}><View style={s.dot} /></View>}
          </>
        )}
      </View>
      <View style={[s.axis, fontScale > 1 && { height: Math.ceil(16 * Math.min(fontScale, 1.3)) }]}>
        {week.map((day, index) => (
          <Text key={day.day} style={[s.axisText, { width: axisWidth, left: x(index) - axisWidth / 2, opacity: width ? 1 : 0 }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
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
  grid: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
  ring: { position: 'absolute', width: 13, height: 13, borderRadius: 6.5, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface },
  dot: { width: 9, height: 9, borderRadius: 4.5, backgroundColor: c.accent },
  axis: { height: 16, marginTop: 8 },
  axisText: { ...Type.caption, position: 'absolute', top: 0, textAlign: 'center', color: c.textMute },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  key: { width: 10, height: 10, borderRadius: 2 },
  legendText: { ...Type.note, color: c.textSecondary },
});
