import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Fragment, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { chartHours } from '@/lib/business-today';
import { axisLabelAt, busyChartLabel, busyHeadline, busyReadout, type Busyness } from '@/lib/busyness';
import type { FonderoColors } from '@/lib/fondero-palette';
import { chartScale, formatCount, hourChartLabel, hourHeadline, hourSpoken, hourTextSpoken, todayAt, usualDay, type HourChartInput, type HourText } from '@/lib/hour-chart';
import { Press, Radius, Type } from '@/lib/theme';
import { INK_STEPS, INK_USUAL, opaque, tint } from '@/lib/colors';
import { noWidowSegments } from '@/lib/typography';

// Las gráficas por hora (Parco, 22 dic 2026), una pieza con los mismos fundamentos:
// - «A qué hora te abren» en Hoy (`HourChart`): la gráfica, opción A de
//   docs/design/grafica-hoy-opciones-2026-12-22.png; el titular, opción B de
//   docs/design/grafica-hoy-titular-opciones-2026-12-22.png; con pocas personas, opción B de
//   docs/design/grafica-eje-pocas-personas-2026-12-22.png. Reglas en lib/hour-chart.ts.
// - «Qué tan lleno» en la ficha (`BusyChart`, docs/design/que-tan-lleno-homologar-2026-12-22.png).
//   Reglas en lib/busyness.ts.
// Arriba el titular, como las frases de «Lo de hoy»: frase normal con el dato en seminegrita y el
// detalle en gris; todos sus casos encimados, así nada se mueve. Barras del mismo ancho con esquinas
// de 4 arriba, sobre su línea de base, y las horas cada tres. Deslizar el dedo, o mantenerlo medio
// segundo y moverlo, cambia el titular a esa hora, como Bolsa (HIG, Charts: «drag a vertical
// indicator through the line graph, revealing the value at the selected time») y con el golpecito
// de selección (HIG, Playing haptics: «Selection haptics provide feedback while the values of a UI
// element are changing»). Nada se oscurece: la raya marca la hora. VoiceOver: un elemento ajustable
// que dice cada hora. Los colores dicen lo mismo en las dos: tinta, lo de hoy; el gris opaco de un
// día igual, lo de costumbre; el acento, ahora. Todo con cajas: sin SVG ni build nuevo. Sin acercar
// con dos dedos: son pocas horas y cada una ya se lee al deslizar.

// Hasta 44 sin mover nada: las flechas miden 32 × 36 y la palabra, su renglón.
const ARROW_SLOP = { top: 4, bottom: 4, left: 6, right: 6 };
const DAY_SLOP = { top: 13, bottom: 13 };

const PLOT = 112;        // Hoy
const BUSY_PLOT = 72;    // la ficha: el alto de siempre
const AXIS_SCALE = 1.5;  // los números de los ejes crecen con la letra, hasta aquí
const HOLD_MS = 500;     // mantener presionado: el medio segundo de iOS

/** Los colores de las gráficas: los del tema, que el negocio comparte (`FonderoColors`). */
type ChartColors = Pick<FonderoColors, 'surface' | 'border' | 'fill' | 'text' | 'textSecondary' | 'textMute' | 'accent'>;
type Styles = ReturnType<typeof makeStyles>;

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Un texto con sus dos últimas palabras juntas, sin soltar los espacios duros que ya trae (una hora nunca se parte). */
const glued = (text: string) => noWidowSegments([text])[0] as string;

/** VoiceOver: deslizar arriba o abajo pasa a la hora siguiente o a la anterior. */
function step(reach: number[], focus: number, action: string): number {
  const index = reach.indexOf(focus);
  if (index < 0) return focus;
  return reach[action === 'increment' ? Math.min(reach.length - 1, index + 1) : Math.max(0, index - 1)];
}

/**
 * El dedo, como Bolsa: la hora bajo el dedo, hasta la última que alcanza, con el golpecito de
 * selección. El gesto se crea una vez y llama a lo de este momento por un ref.
 */
function useHourScrub(shown: number[], reach: number[], slot: number, onScrub?: (active: boolean) => void) {
  const [selected, setSelected] = useState<number | null>(null);
  const live = useRef({ pick: (_x: number) => {}, begin: () => {}, end: () => {} });
  const current = useRef<number | null>(null);
  const active = useRef(false);
  live.current = {
    begin: () => { active.current = true; onScrub?.(true); },
    pick: (x: number) => {
      if (!slot || !reach.length) return;
      const hour = Math.min(shown[Math.max(0, Math.min(shown.length - 1, Math.floor(x / slot)))], reach[reach.length - 1]);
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
  return { selected, gesture };
}

/** El titular: sin tocar y cada hora que alcanza el dedo, encimados; se ve uno y mide lo que el más alto. */
function Headline({ texts, visible, s }: { texts: (HourText | null)[]; visible: number; s: Styles }) {
  const head = texts[visible];
  return (
    <View style={s.head} accessible={!!head} accessibilityLabel={head ? hourTextSpoken(head) : undefined}>
      {texts.map((text, index) => (
        <View key={index} style={[s.state, index > 0 && s.stacked, index !== visible && s.hidden]}>
          {!!text && (
            <>
              <Text style={s.title}>
                {noWidowSegments(text.title).map((part, at) => (typeof part === 'string' ? part : <Text key={at} style={[s.strong, part.accent && s.accent]}>{part.b}</Text>))}
              </Text>
              {!!text.detail && <Text style={s.detail}>{glued(text.detail)}</Text>}
            </>
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * La etiqueta que flota sobre la hora que toca el dedo, como Bolsa (Parco, 27 dic 2026, still
 * docs/design/hoy-final-divan-2026-12-27.png): el titular se queda quieto y el dato va aquí. Se
 * centra sobre la barra y, en las orillas, se recarga en ellas sin salirse.
 */
const TIP = 220;
const TIP_HEIGHT = 44;
type TipText = { hours: string; main: (string | { b: string })[]; note?: string };
function Tip({ x, width, barTop, text, s }: { x: number; width: number; barTop: number; text: TipText; s: Styles }) {
  const left = Math.max(0, Math.min(width - TIP, x - TIP / 2));
  const align = x - TIP / 2 < 0 ? 'flex-start' : x + TIP / 2 > width ? 'flex-end' : 'center';
  // Encima de su barra cuando cabe; si la barra llega arriba, arriba de todo.
  const top = Math.max(-TIP_HEIGHT / 2, barTop - TIP_HEIGHT - 6);
  return (
    <View pointerEvents="none" style={[s.tipWrap, { left, top, width: TIP, alignItems: align }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={s.tip}>
        <Text style={s.tipHours} numberOfLines={1} maxFontSizeMultiplier={1.3}>{text.hours}</Text>
        <Text style={s.tipMain} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {text.main.map((part, index) => (typeof part === 'string' ? part : <Text key={index} style={s.strong}>{part.b}</Text>))}
          {!!text.note && <Text style={s.tipNote}>{text.note}</Text>}
        </Text>
      </View>
    </View>
  );
}

/** Las horas, cada tres, centradas bajo su barra; crecen con la letra hasta 1.5. */
function HourAxis({ shown, slot, labelAt, s }: { shown: number[]; slot: number; labelAt: (index: number) => boolean; s: Styles }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[s.axis, { height: Math.ceil(14 * Math.min(fontScale, AXIS_SCALE)) }]}>
      {!!slot && shown.map((hour, index) => (labelAt(index) ? (
        <Text key={hour} style={[s.axisText, s.axisLabel, { left: (index + 0.5) * slot - 24 }]} numberOfLines={1} maxFontSizeMultiplier={AXIS_SCALE}>{`${hour}:00`}</Text>
      ) : null))}
    </View>
  );
}

type Props = {
  hours: number[];
  usual: number[] | null;
  now: Date;
  /** 0 = domingo. */
  weekday: number;
  c: ChartColors;
  /** Mientras el dedo está en la gráfica, la lista no se desplaza. */
  onScrub?: (active: boolean) => void;
  /** El titular de Hoy, que dice qué hacer (`hourNudge`); sin él, el de siempre. */
  headline?: HourText | null;
};

/**
 * «A qué hora te abren» (Hoy): las barras de hoy en tinta con la hora actual en acento, un día
 * igual como línea, y guías con números a la derecha (Apple, Charts: «display the label for each
 * vertical grid line on its trailing side»). Con menos de 10 personas, sin números ni guías.
 */
export function HourChart({ hours, usual, now, weekday, c, onScrub, headline }: Props) {
  const s = makeStyles(c);
  const { fontScale } = useWindowDimensions();
  const input: HourChartInput = { hours, usual, nowHour: now.getHours(), weekday };
  const normal = usualDay(usual);
  const shown = chartHours(hours, usual);
  const max = Math.max(0, ...shown.map((hour) => Math.max(todayAt(input, hour), normal?.[hour] ?? 0)));
  const { top, ticks, bare } = chartScale(max);

  const [width, setWidth] = useState(0);
  const [labelWidth, setLabelWidth] = useState(0);
  const [spoken, setSpoken] = useState<number | null>(null);

  // Sin números la gráfica usa todo el ancho; con números, les deja su columna a la derecha.
  const plotWidth = bare ? width : labelWidth ? Math.max(0, width - labelWidth - 8) : 0;
  const slot = plotWidth / shown.length;
  const thin = slot / 3;
  const y = (value: number) => PLOT - (value / top) * PLOT;
  const center = (index: number) => (index + 0.5) * slot;
  // Las horas que alcanza el dedo: todas con un día igual; sin él, hasta ahora (de lo que no ha
  // llegado no hay nada que decir).
  const reach = normal ? shown : shown.filter((hour) => hour <= input.nowHour);
  const { selected, gesture } = useHourScrub(shown, reach, slot, onScrub);

  // El titular se queda quieto; el dato de la hora que toca el dedo flota sobre su barra.
  const texts: (HourText | null)[] = [headline ?? hourHeadline(input)];
  const visible = 0;
  // Al presionar: de qué hora a qué hora, cuántos y, junto, un día normal a esa hora.
  const tipText = (hour: number): TipText => {
    const hours = `${hour}:00 a ${hour + 1}:00`;
    const usualValue = normal?.[hour] ?? 0;
    const usualNote = normal ? ` · normal ${formatCount(Math.max(usualValue > 0 ? 1 : 0, Math.round(usualValue)))}` : '';
    if (hour <= input.nowHour) {
      const value = todayAt(input, hour);
      return { hours: hour === input.nowHour ? `${hours} · ahora` : hours, main: [{ b: formatCount(value) }, value === 1 ? ' persona' : ' personas'], note: usualNote };
    }
    return { hours: `${hours} · todavía no`, main: ['suelen ', { b: formatCount(Math.max(1, Math.round(usualValue))) }] };
  };
  const usualColor = tint(c.text, INK_USUAL);
  const tone = (value: number) => {
    const share = value / Math.max(1, max);
    return tint(c.text, share < 0.3 ? INK_STEPS[1] : share < 0.7 ? INK_STEPS[2] : INK_STEPS[3]);
  };
  const focus = spoken !== null && reach.includes(spoken) ? spoken : reach.includes(input.nowHour) ? input.nowHour : reach[reach.length - 1] ?? shown[shown.length - 1];
  const past = shown.some((hour) => hour < input.nowHour && todayAt(input, hour) > 0);
  const currentBar = shown.includes(input.nowHour) && todayAt(input, input.nowHour) > 0;
  // Cada número de la derecha va centrado en su guía.
  const tickTop = (tick: number) => y(tick) - (14 * Math.min(fontScale, AXIS_SCALE)) / 2;
  const selectedIndex = selected === null ? -1 : shown.indexOf(selected);

  return (
    <View style={s.root}>
      <Headline texts={texts} visible={visible} s={s} />

      <GestureDetector gesture={gesture}>
        <View
          style={s.frame}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={hourChartLabel(input, shown, top)}
          accessibilityValue={{ text: hourSpoken(input, focus) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => setSpoken(step(reach, focus, event.nativeEvent.actionName))}>
          <View style={s.plot}>
            {/* La columna de números mide lo que mide su número más ancho, con cualquier letra. */}
            {!bare && (
              <View style={s.measure} onLayout={(event) => setLabelWidth(Math.ceil(event.nativeEvent.layout.width))}>
                {ticks.map((tick) => <Text key={tick} style={s.axisText} maxFontSizeMultiplier={AXIS_SCALE}>{formatCount(tick)}</Text>)}
              </View>
            )}
            {!!plotWidth && (
              <>
                {/* Sin números queda solo la del cero: la línea de base. */}
                {ticks.map((tick) => (
                  <View key={`grid-${tick}`} style={[s.grid, { width: plotWidth, top: Math.min(y(tick), PLOT - StyleSheet.hairlineWidth) }]} />
                ))}
                {!bare && ticks.map((tick) => (
                  <Text key={`tick-${tick}`} style={[s.axisText, s.tick, { top: tickTop(tick), left: plotWidth + 8 }]} numberOfLines={1} maxFontSizeMultiplier={AXIS_SCALE}>{formatCount(tick)}</Text>
                ))}
                {selectedIndex >= 0 && <View style={[s.indicator, { left: center(selectedIndex) - 0.5 }]} />}
                {/* Como Divan (Parco, 28 dic 2026, docs/design/refresh-hoy-divan-2026-12-28.png): tres
                    barritas por hora; un día igual tenue detrás, hoy encima en tonos de la tinta (más
                    oscuro, más gente) y sólo ahora en el acento, con su palabra encima. */}
                {shown.map((hour, index) => {
                  const value = hour <= input.nowHour ? todayAt(input, hour) : 0;
                  const usualValue = normal?.[hour] ?? 0;
                  return (
                    <Fragment key={hour}>
                      {[0, 1, 2].map((part) => {
                        const left = index * slot + part * thin + thin * 0.2;
                        return (
                          <Fragment key={part}>
                            {usualValue > 0 && <View style={[s.thinBar, { left, width: thin * 0.6, height: Math.max(3, PLOT - y(usualValue)), backgroundColor: usualColor }]} />}
                            {value > 0 && <View style={[s.thinBar, { left, width: thin * 0.6, height: Math.max(3, PLOT - y(value)), backgroundColor: hour === input.nowHour ? c.accent : tone(value) }]} />}
                          </Fragment>
                        );
                      })}
                    </Fragment>
                  );
                })}
                {currentBar && selectedIndex < 0 && (
                  <Text
                    style={[s.nowLabel, { left: center(shown.indexOf(input.nowHour)) - 30, top: y(todayAt(input, input.nowHour)) - 22 }]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.3}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants">
                    ahora
                  </Text>
                )}
                {selectedIndex >= 0 && <Tip x={center(selectedIndex)} width={plotWidth} barTop={y(Math.max(selected! <= input.nowHour ? todayAt(input, selected!) : 0, normal?.[selected!] ?? 0))} text={tipText(selected!)} s={s} />}
              </>
            )}
          </View>
          <HourAxis shown={shown} slot={slot} labelAt={(index) => shown[index] % 3 === 0 && index > 0 && index < shown.length - 1} s={s} />
        </View>
      </GestureDetector>

      {/* La leyenda nombra lo que se dibujó (Apple, Charts: nunca solo el color). VoiceOver ya lo oye en la gráfica. */}
      <View style={s.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {past && <View style={s.legendItem}><View style={[s.legendBar, { backgroundColor: tint(c.text, INK_STEPS[3]) }]} /><Text style={s.legendText}>Hoy</Text></View>}
        {currentBar && <View style={s.legendItem}><View style={[s.legendBar, { backgroundColor: c.accent }]} /><Text style={s.legendText}>Ahora</Text></View>}
        {!!normal && <View style={s.legendItem}><View style={[s.legendBar, { backgroundColor: usualColor }]} /><Text style={s.legendText}>{`Un ${WEEKDAYS[weekday]} normal`}</Text></View>}
      </View>
    </View>
  );
}

type BusyProps = {
  busyness: Busyness;
  c: ChartColors;
  /** Mientras el dedo está en la gráfica, la ficha no se desplaza. */
  onScrub?: (active: boolean) => void;
};

/**
 * «Qué tan lleno» (la ficha), relativo como en Google: sin números. Lo de costumbre en el gris de
 * un día igual de Hoy: el gris de las cajas (`fill`) quedaba a 1.15:1 de la tarjeta en claro y a
 * 1.33:1 en oscuro, casi no se veía; este pasa de 3:1 en los dos. Esta hora en acento y, en vivo,
 * lo de ahora encima en acento, del mismo ancho. Una hora abierta y vacía se ve como un filo de 3.
 */
export function BusyChart({ busyness: today, c, onScrub }: BusyProps) {
  const s = makeStyles(c);
  // El día que se ve: hoy, o el que eligen con ‹ › (Parco, 27 dic 2026, opción B de
  // docs/design/que-tan-lleno-divan-2026-12-27.png, el «Sleep tracking» de @divan_raj). Solo los días
  // con visitas suficientes; las flechas dan la vuelta a la semana.
  const [weekday, setWeekday] = useState(today.weekday);
  const days = today.week.length ? today.week : [today];
  const busyness = (today.week[weekday] ?? today);
  const choosable = today.week.map((day, index) => (day ? index : -1)).filter((index) => index >= 0);
  const move = (by: number) => {
    if (choosable.length < 2) return;
    const at = choosable.indexOf(busyness.weekday);
    const next = choosable[(at + by + choosable.length) % choosable.length];
    Haptics.selectionAsync().catch(() => {});
    setWeekday(next);
  };
  const shown = busyness.hours.map((item) => item.hour);
  // Después de cerrar, las horas hasta las 22 (seis como mucho) van en puntitos con «cerrado»: así
  // se ve dónde termina el día y no parece cortado (QA de Parco, 27 dic 2026).
  const last = shown[shown.length - 1] ?? 0;
  const tail = busyness.closes ? Array.from({ length: Math.max(0, Math.min(6, 22 - last)) }, (_, index) => last + 1 + index) : [];
  const all = [...shown, ...tail];
  const allHours = all.map((hour) => ({ hour }));
  const [width, setWidth] = useState(0);
  const [spoken, setSpoken] = useState<number | null>(null);
  const slot = all.length ? width / all.length : 0;
  const center = (index: number) => (index + 0.5) * slot;
  const height = (level: number) => Math.max(3, (Math.min(100, level) / 100) * BUSY_PLOT);
  // Es lo de costumbre: el dedo llega a todas las horas.
  const reach = shown;
  // El dedo también llega a las horas cerradas: dicen que está cerrado y cuándo abre.
  const { selected, gesture } = useHourScrub(all, all, slot, onScrub);
  // Los titulares de los otros días también van encimados (nunca se ven): al cambiar de día el
  // titular mide lo mismo y la gráfica no baila (QA de Parco, 27 dic 2026).
  // El titular se queda quieto; lo de la hora que toca el dedo flota sobre su barra.
  const others = today.week.filter((day): day is Busyness => !!day && day.weekday !== busyness.weekday).map((day) => busyHeadline(day));
  const texts: HourText[] = [busyHeadline(busyness), ...others];
  const visible = 0;
  const withHours = today.week.some((day) => !!day?.opens) || !!busyness.opens;
  const focus = spoken !== null && reach.includes(spoken) ? spoken : reach.includes(busyness.currentHour) ? busyness.currentHour : reach[0];
  const selectedIndex = selected === null ? -1 : all.indexOf(selected);
  // Tres barritas delgadas por hora, de la hora a la siguiente; el tono dice qué tan lleno: más
  // naranja, más lleno. Esta hora va en tinta y, en vivo, a la altura de ahora.
  const top = Math.max(1, ...busyness.hours.map((item) => item.level));
  const thin = slot / 3;
  const busyTip = (hour: number): TipText => {
    const level = busyness.hours.find((item) => item.hour === hour)?.level ?? 0;
    const hours = `${hour}:00 a ${hour + 1}:00`;
    if (tail.includes(hour)) {
      // Cuándo vuelve a abrir: el día siguiente con horario.
      const next = today.week[(busyness.weekday + 1) % 7];
      const when = busyness.isToday ? 'mañana' : `el ${DAY_NAMES[(busyness.weekday + 1) % 7].toLowerCase()}`;
      return { hours: `Desde las ${busyness.closes}`, main: [{ b: 'Cerrado' }], note: next?.opens ? ` · ${when} abre ${next.opens}` : '' };
    }
    if (busyness.isToday && hour === busyness.currentHour && busyness.live) {
      return { hours: `${hours} · en vivo`, main: busyness.live === 'more' ? ['Más lleno ', { b: 'que de costumbre' }] : busyness.live === 'less' ? ['Menos lleno ', { b: 'que de costumbre' }] : ['Como ', { b: 'de costumbre' }] };
    }
    return { hours, main: level >= top * 0.75 ? ['Suele estar ', { b: 'lleno' }] : level >= top * 0.45 ? ['Suele haber ', { b: 'gente' }] : ['Suele haber ', { b: 'lugar' }] };
  };

  return (
    <View style={s.root}>
      <View style={s.busyHead}>
        <View style={s.busyTitle}>
          <Headline texts={texts} visible={visible} s={s} />
        </View>
        {days.length > 1 && choosable.length > 1 && (
          <View style={[s.stepper, { backgroundColor: c.fill }]}>
            <TouchableOpacity style={s.stepArrow} activeOpacity={Press.filled} onPress={() => move(-1)} accessibilityRole="button" accessibilityLabel="Día anterior" hitSlop={ARROW_SLOP}>
              <Ionicons name="chevron-back" size={16} color={c.textSecondary} />
            </TouchableOpacity>
            {/* Hoy dice «Hoy», como el calendario de iOS; otro día, su nombre corto. Tocarlo regresa a hoy. */}
            <TouchableOpacity activeOpacity={Press.filled} onPress={() => setWeekday(today.weekday)} disabled={busyness.isToday} hitSlop={DAY_SLOP} accessibilityRole="button" accessibilityLabel={busyness.isToday ? 'Hoy' : `${DAY_NAMES[busyness.weekday]}. Toca para volver a hoy`}>
              <Text style={s.stepDay} maxFontSizeMultiplier={1.3}>{busyness.isToday ? 'Hoy' : DAY_SHORT[busyness.weekday]}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.stepArrow} activeOpacity={Press.filled} onPress={() => move(1)} accessibilityRole="button" accessibilityLabel="Día siguiente" hitSlop={ARROW_SLOP}>
              <Ionicons name="chevron-forward" size={16} color={c.textSecondary} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* El sol y la luna (Parco, 27 dic 2026: «el diseño padre»): a qué hora abre y cierra ese día.
          Si otro día no tiene horario, el renglón se queda con su alto y nada brinca. */}
      {withHours && (
        <View style={[s.ends, !busyness.opens && s.hidden]} accessible={!!busyness.opens} accessibilityLabel={busyness.opens ? `Abre a las ${busyness.opens}, cierra a las ${busyness.closes}` : undefined}>
          <View style={s.end}><Ionicons name="sunny-outline" size={14} color={c.textSecondary} /><Text style={s.endText}>{`${busyness.opens ?? ''} abre`}</Text></View>
          <View style={s.end}><Text style={s.endText}>{`cierra ${busyness.closes ?? ''}`}</Text><Ionicons name="moon-outline" size={14} color={c.textSecondary} /></View>
        </View>
      )}

      <GestureDetector gesture={gesture}>
        <View
          style={s.frame}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${busyness.isToday ? '' : `${DAY_NAMES[busyness.weekday]}. `}${busyChartLabel(busyness)}`}
          accessibilityValue={{ text: hourTextSpoken(busyReadout(busyness, focus)) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => setSpoken(step(reach, focus, event.nativeEvent.actionName))}>
          <View style={s.busyPlot}>
            {!!slot && (
              <>
                <View style={[s.grid, { width, top: BUSY_PLOT - StyleSheet.hairlineWidth }]} />
                {selectedIndex >= 0 && <View style={[s.indicator, { left: center(selectedIndex) - 0.5 }]} />}
                {busyness.hours.map((item, index) => {
                  const now = item.hour === busyness.currentHour;
                  const next = busyness.hours[index + 1]?.level ?? item.level;
                  return (
                    <Fragment key={item.hour}>
                      {[0, 1, 2].map((part) => {
                        const level = now && busyness.liveLevel !== null ? busyness.liveLevel : item.level + ((next - item.level) * part) / 3;
                        const share = level / top;
                        const color = now ? c.accent : tint(c.text, share < 0.2 ? INK_STEPS[0] : share < 0.45 ? INK_STEPS[1] : share < 0.75 ? INK_STEPS[2] : INK_STEPS[3]);
                        return <View key={part} style={[s.thinBar, { left: index * slot + part * thin + thin * 0.2, width: thin * 0.6, height: height(level), backgroundColor: color }]} />;
                      })}
                    </Fragment>
                  );
                })}
                {tail.map((hour, index) => [0, 1, 2].map((part) => (
                  <View key={`${hour}-${part}`} style={[s.closedDot, { left: (shown.length + index) * slot + part * thin + thin / 2 - 2 }]} />
                )))}
                {tail.length >= 3 && <Text style={[s.closedText, { left: shown.length * slot + 4 }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>cerrado</Text>}
                {selectedIndex >= 0 && <Tip x={center(selectedIndex)} width={width} barTop={BUSY_PLOT - height(busyness.hours.find((item) => item.hour === selected)?.level ?? 0)} text={busyTip(selected!)} s={s} />}
              </>
            )}
          </View>
          <HourAxis shown={all} slot={slot} labelAt={(index) => axisLabelAt(allHours, index)} s={s} />
        </View>
      </GestureDetector>

      {/* Qué dice cada tono (Apple, Charts: nunca solo el color). Siempre igual, así nada se mueve. */}
      <View style={s.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={s.legendItem}>
          <Text style={s.legendText}>Menos</Text>
          {INK_STEPS.map((alpha) => <View key={alpha} style={[s.legendBar, { backgroundColor: tint(c.text, alpha) }]} />)}
          <Text style={s.legendText}>Más lleno</Text>
        </View>
        <View style={[s.legendItem, !busyness.isToday && s.hidden]}><View style={[s.legendBar, { backgroundColor: c.accent }]} /><Text style={s.legendText}>Ahora</Text></View>
      </View>
    </View>
  );
}

const DAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const makeStyles = (c: ChartColors) => StyleSheet.create({
  root: { padding: 12 },
  // Encimados como en una celda: cada caso a todo lo ancho y, del segundo en adelante, corrido
  // hacia atrás lo mismo. La fila mide lo que el más alto.
  head: { flexDirection: 'row' },
  state: { width: '100%' },
  stacked: { marginLeft: '-100%' },
  hidden: { opacity: 0 },
  // En dos tonos, como Divan (28 dic 2026): lo de contexto en gris y el dato en tinta, sin negritas.
  title: { ...Type.row, fontWeight: '400', color: c.textSecondary },
  strong: { color: c.text },
  nowLabel: { ...Type.caption, position: 'absolute', width: 60, textAlign: 'center', fontWeight: '600', color: c.accent },
  accent: { color: c.accent },
  detail: { ...Type.note, marginTop: 2, color: c.textSecondary },
  frame: { marginTop: 16 },
  plot: { height: PLOT },
  busyPlot: { height: BUSY_PLOT },
  busyHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  busyTitle: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', height: 36, borderRadius: Radius.compact, borderCurve: 'continuous' },
  stepArrow: { width: 32, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepDay: { ...Type.body, minWidth: 36, textAlign: 'center', color: c.text },
  closedDot: { position: 'absolute', bottom: 0, width: 4, height: 4, borderRadius: 2, backgroundColor: c.fill },
  closedText: { ...Type.caption, position: 'absolute', bottom: 10, color: c.textMute },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  end: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  endText: { ...Type.note, color: c.text, fontVariant: ['tabular-nums'] },
  tipWrap: { position: 'absolute' },
  // En el gris del sistema, opaco: sin el blanco sobre negro (Parco, 27 dic 2026).
  tip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.tag, borderCurve: 'continuous', backgroundColor: opaque(c.fill, opaque(c.fill, c.surface)) },
  tipHours: { ...Type.caption, color: c.textSecondary, fontVariant: ['tabular-nums'] },
  tipMain: { ...Type.note, color: c.text, fontVariant: ['tabular-nums'] },
  tipNote: { ...Type.note, color: c.textSecondary },
  thinBar: { position: 'absolute', bottom: 0, borderTopLeftRadius: 2, borderTopRightRadius: 2, borderCurve: 'continuous' },
  measure: { position: 'absolute', opacity: 0, alignItems: 'flex-start' },
  grid: { position: 'absolute', left: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.border },
  tick: { position: 'absolute' },
  axisText: { fontSize: 11, lineHeight: 14, fontWeight: '400', color: c.textMute, fontVariant: ['tabular-nums'] },
  indicator: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: c.textMute },
  axis: { marginTop: 8 },
  axisLabel: { position: 'absolute', top: 0, width: 48, textAlign: 'center' },
  legend: { marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBar: { width: 10, height: 10, borderRadius: 2 },
  legendText: { ...Type.note, color: c.textSecondary },
});
