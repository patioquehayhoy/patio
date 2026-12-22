import * as Haptics from 'expo-haptics';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { chartHours } from '@/lib/business-today';
import type { FonderoColors } from '@/lib/fondero-palette';
import { formatCount, hourChartLabel, hourHeadline, hourReadout, hourSpoken, niceTicks, opaque, todayAt, usualDay, type HourChartInput } from '@/lib/hour-chart';
import { Type } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// «A qué hora te abren» (Parco, 22 dic 2026, opción A de
// docs/design/grafica-hoy-opciones-2026-12-22.png; reglas en lib/hour-chart.ts). Arriba el
// titular; las barras de hoy con la hora actual en acento; un día igual como línea; guías con
// números a la derecha (Apple, Charts: «display the label for each vertical grid line on its
// trailing side») y las horas cada tres. Todo con cajas: sin SVG ni build nuevo.
// Deslizar el dedo, o mantenerlo medio segundo y moverlo, cambia el titular a esa hora, como
// Bolsa (HIG, Charts) y con el golpecito de selección (HIG, Playing haptics: «Selection haptics
// provide feedback while the values of a UI element are changing»). Sin acercar con dos dedos:
// son diez horas y cada una ya se lee al deslizar.

const PLOT = 112;
const BAR_MAX = 24;      // una barra nunca llena su lugar: el aire entre barras también se lee
const DIM = 0.35;        // lo que no eliges mientras deslizas
const AXIS_SCALE = 1.5;  // los números de los ejes crecen con la letra, hasta aquí
const HOLD_MS = 500;     // mantener presionado: el medio segundo de iOS

type Props = {
  hours: number[];
  usual: number[] | null;
  now: Date;
  /** 0 = domingo. */
  weekday: number;
  c: FonderoColors;
  /** Mientras el dedo está en la gráfica, la lista no se desplaza. */
  onScrub?: (active: boolean) => void;
};

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Un tramo de línea: una caja girada que se alarga medio grosor por lado (uniones redondas). */
function Segment({ from, to, style, thickness }: { from: [number, number]; to: [number, number]; style: StyleProp<ViewStyle>; thickness: number }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) + thickness;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  return <View style={[style, { left: (from[0] + to[0]) / 2 - length / 2, top: (from[1] + to[1]) / 2 - thickness / 2, width: length, transform: [{ rotate: `${angle}rad` }] }]} />;
}

export function HourChart({ hours, usual, now, weekday, c, onScrub }: Props) {
  const s = makeStyles(c);
  const { fontScale } = useWindowDimensions();
  const input: HourChartInput = { hours, usual, nowHour: now.getHours(), weekday };
  const normal = usualDay(usual);
  const shown = chartHours(hours, usual);
  const max = Math.max(0, ...shown.map((hour) => Math.max(todayAt(input, hour), normal?.[hour] ?? 0)));
  const { top, ticks } = niceTicks(max);
  const lineColor = opaque(c.textMute, c.surface);

  const [width, setWidth] = useState(0);
  const [labelWidth, setLabelWidth] = useState(0);
  const [headHeight, setHeadHeight] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [spoken, setSpoken] = useState<number | null>(null);

  const plotWidth = labelWidth ? Math.max(0, width - labelWidth - 8) : 0;
  const slot = plotWidth / shown.length;
  const bar = Math.min(BAR_MAX, Math.round(slot * 0.58));
  const y = (value: number) => PLOT - (value / top) * PLOT;
  const center = (index: number) => (index + 0.5) * slot;

  // El dedo: el gesto se crea una vez y llama a lo de este momento por un ref.
  const live = useRef({ pick: (_x: number) => {}, begin: () => {}, end: () => {} });
  const current = useRef<number | null>(null);
  const active = useRef(false);
  live.current = {
    begin: () => { active.current = true; onScrub?.(true); },
    pick: (x: number) => {
      if (!slot) return;
      const hour = shown[Math.max(0, Math.min(shown.length - 1, Math.floor(x / slot)))];
      if (current.current === hour) return;
      current.current = hour;
      setSelected(hour);
      Haptics.selectionAsync().catch(() => {});
    },
    end: () => {
      if (!active.current) return;
      active.current = false;
      current.current = null;
      setSelected(null);
      onScrub?.(false);
    },
  };
  const gesture = useMemo(() => {
    const follow = (pan: ReturnType<typeof Gesture.Pan>) => pan
      .runOnJS(true)
      .onStart((event) => { live.current.begin(); live.current.pick(event.x); })
      .onUpdate((event) => live.current.pick(event.x))
      .onFinalize(() => live.current.end());
    // De lado se desliza al momento (como deslizar una fila); quieto, medio segundo y luego a
    // cualquier lado. Hacia arriba o abajo, la lista se desplaza.
    return Gesture.Race(
      follow(Gesture.Pan().activeOffsetX([-14, 14]).failOffsetY([-10, 10])),
      follow(Gesture.Pan().activateAfterLongPress(HOLD_MS)),
    );
  }, []);

  const head = selected !== null ? hourReadout(input, selected) : hourHeadline(input);
  const focus = spoken ?? (shown.includes(input.nowHour) ? input.nowHour : shown[shown.length - 1]);
  const past = shown.some((hour) => hour < input.nowHour && todayAt(input, hour) > 0);
  const currentBar = shown.includes(input.nowHour) && todayAt(input, input.nowHour) > 0;
  const axisHeight = Math.ceil(14 * Math.min(fontScale, AXIS_SCALE));
  // Cada número de la derecha va centrado en su guía.
  const tickTop = (tick: number) => y(tick) - (14 * Math.min(fontScale, AXIS_SCALE)) / 2;
  const selectedIndex = selected === null ? -1 : shown.indexOf(selected);
  const points = normal ? shown.map((hour, index): [number, number] => [center(index), y(normal[hour] ?? 0)]) : [];

  return (
    <View style={s.root}>
      {!!head && (
        <View
          style={selected !== null && headHeight ? { minHeight: headHeight } : null}
          onLayout={(event) => { if (selected === null) setHeadHeight(event.nativeEvent.layout.height); }}>
          <Text style={s.title}>{noWidow(head.title)}</Text>
          {!!head.detail && <Text style={s.detail}>{noWidow(head.detail)}</Text>}
        </View>
      )}

      <GestureDetector gesture={gesture}>
        <View
          style={s.frame}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={hourChartLabel(input, shown, top)}
          accessibilityValue={{ text: hourSpoken(input, focus) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            const index = shown.indexOf(focus);
            const next = event.nativeEvent.actionName === 'increment' ? Math.min(shown.length - 1, index + 1) : Math.max(0, index - 1);
            setSpoken(shown[next]);
          }}>
          <View style={s.plot}>
            {/* La columna de números mide lo que mide su número más ancho, con cualquier letra. */}
            <View style={s.measure} onLayout={(event) => setLabelWidth(Math.ceil(event.nativeEvent.layout.width))}>
              {ticks.map((tick) => <Text key={tick} style={s.axisText} maxFontSizeMultiplier={AXIS_SCALE}>{formatCount(tick)}</Text>)}
            </View>
            {!!plotWidth && (
              <>
                {ticks.map((tick) => (
                  <View key={`grid-${tick}`} style={[s.grid, { width: plotWidth, top: Math.min(y(tick), PLOT - StyleSheet.hairlineWidth) }]} />
                ))}
                {ticks.map((tick) => (
                  <Text key={`tick-${tick}`} style={[s.axisText, s.tick, { top: tickTop(tick), left: plotWidth + 8 }]} numberOfLines={1} maxFontSizeMultiplier={AXIS_SCALE}>{formatCount(tick)}</Text>
                ))}
                {selectedIndex >= 0 && <View style={[s.indicator, { left: center(selectedIndex) - 0.5 }]} />}
                {shown.map((hour, index) => {
                  const value = todayAt(input, hour);
                  if (!value) return null;
                  return (
                    <View
                      key={hour}
                      style={[s.bar, {
                        left: center(index) - bar / 2,
                        width: bar,
                        height: Math.max(2, PLOT - y(value)),
                        backgroundColor: hour === input.nowHour ? c.accent : c.text,
                        opacity: selected !== null && selected !== hour ? DIM : 1,
                      }]} />
                  );
                })}
                {/* Un día igual: primero su orilla en el color de la caja (la separa de las barras), luego la línea. */}
                {points.slice(1).map((point, index) => <Segment key={`halo-${index}`} from={points[index]} to={point} style={[s.halo, { backgroundColor: c.surface }]} thickness={5} />)}
                {points.slice(1).map((point, index) => <Segment key={`line-${index}`} from={points[index]} to={point} style={[s.line, { backgroundColor: lineColor }]} thickness={2} />)}
                {selectedIndex >= 0 && normal && (
                  <>
                    <View style={[s.ring, { left: center(selectedIndex) - 6, top: y(normal[shown[selectedIndex]] ?? 0) - 6 }]} />
                    <View style={[s.dot, { left: center(selectedIndex) - 4, top: y(normal[shown[selectedIndex]] ?? 0) - 4, backgroundColor: lineColor }]} />
                  </>
                )}
              </>
            )}
          </View>
          <View style={[s.axis, { height: axisHeight }]}>
            {!!plotWidth && shown.map((hour, index) => (hour % 3 === 0 ? (
              <Text key={hour} style={[s.axisText, s.axisLabel, { left: center(index) - 24 }]} numberOfLines={1} maxFontSizeMultiplier={AXIS_SCALE}>{`${hour}:00`}</Text>
            ) : null))}
          </View>
        </View>
      </GestureDetector>

      {/* La leyenda nombra lo que se dibujó (Apple, Charts: nunca solo el color). VoiceOver ya lo oye en la gráfica. */}
      <View style={s.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {past && <View style={s.legendItem}><View style={[s.legendBar, { backgroundColor: c.text }]} /><Text style={s.legendText}>Hoy</Text></View>}
        {currentBar && <View style={s.legendItem}><View style={[s.legendBar, { backgroundColor: c.accent }]} /><Text style={s.legendText}>Ahora</Text></View>}
        {!!normal && <View style={s.legendItem}><View style={[s.legendLine, { backgroundColor: lineColor }]} /><Text style={s.legendText}>{`Un ${WEEKDAYS[weekday]} normal`}</Text></View>}
      </View>
    </View>
  );
}

const makeStyles = (c: FonderoColors) => StyleSheet.create({
  root: { padding: 12 },
  title: { ...Type.row, color: c.text },
  detail: { ...Type.note, marginTop: 2, color: c.textSecondary },
  frame: { marginTop: 16 },
  plot: { height: PLOT },
  measure: { position: 'absolute', opacity: 0, alignItems: 'flex-start' },
  grid: { position: 'absolute', left: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
  tick: { position: 'absolute' },
  axisText: { fontSize: 11, lineHeight: 14, fontWeight: '400', color: c.textMute, fontVariant: ['tabular-nums'] },
  indicator: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: c.textMute },
  bar: { position: 'absolute', bottom: 0, borderTopLeftRadius: 4, borderTopRightRadius: 4, borderCurve: 'continuous' },
  halo: { position: 'absolute', height: 5, borderRadius: 2.5 },
  line: { position: 'absolute', height: 2, borderRadius: 1 },
  ring: { position: 'absolute', width: 12, height: 12, borderRadius: 6, backgroundColor: c.surface },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  axis: { marginTop: 8 },
  axisLabel: { position: 'absolute', top: 0, width: 48, textAlign: 'center' },
  legend: { marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBar: { width: 10, height: 10, borderRadius: 2 },
  legendLine: { width: 14, height: 2, borderRadius: 1 },
  legendText: { ...Type.note, color: c.textSecondary },
});
