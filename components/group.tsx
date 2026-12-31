import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Children, createContext, isValidElement, useCallback, useContext, useLayoutEffect, useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type AccessibilityActionEvent, type AccessibilityActionInfo, type AccessibilityRole, type AccessibilityState, type AccessibilityValue, type LayoutChangeEvent, type StyleProp, type TextStyle, type TouchableOpacityProps, type ViewProps, type ViewStyle, type GestureResponderEvent } from 'react-native';

import { useBackLight } from '@/components/back-light';
import { Busy, BusySwap } from '@/components/busy';
import { iconCentering } from '@/lib/icon-optics';
import { tileSize } from '@/lib/menu-tile';
import { IconSize, Layout, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Un solo sistema (28 y 29 nov 2026, docs/HOMOLOGACION_2026-11-28.md y
// docs/BOTONES_Y_ESQUINAS_2026-11-29.md): la etiqueta, la caja, la fila y el recuadro
// de toda lista de Patio, en los dos roles. Viven en un contenedor con margen de 16
// (`Layout.screen`); el recuadro lleva 12 por los cuatro lados y el texto de toda fila
// empieza en 84. Ninguna pantalla arma su propia caja ni su propia fila.

/**
 * Etiqueta del grupo, en minúsculas y en la columna de lo que va adentro (28). `right`: una cuenta, en la
 * columna de la derecha de las filas, o un control, a la orilla de la caja.
 */
export function GroupLabel({ children, right, first = false, plain = false, style, accessibilityLabel }: { children: string; right?: ReactNode; first?: boolean; /** Sobre una lista sin caja: en la columna del recuadro (16). */ plain?: boolean; style?: StyleProp<ViewStyle>; accessibilityLabel?: string }) {
  const { theme } = useTheme();
  const control = right !== undefined && typeof right !== 'string';
  return (
    <View
      style={[s.labelRow, first && s.labelFirst, control && s.labelControl, plain && s.labelPlain, style]}
      {...(accessibilityLabel ? { accessible: true, accessibilityRole: 'header' as const, accessibilityLabel } : null)}>
      <Text style={[s.label, { color: theme.textSecondary }]} accessibilityRole={accessibilityLabel ? undefined : 'header'} allowFontScaling={true}>{noWidow(children)}</Text>
      {typeof right === 'string' ? <Text style={[s.labelCount, { color: theme.textSecondary }]}>{right}</Text> : right}
    </View>
  );
}

/** El contorno de lo que contiene: 1 punto con la línea de Apple, por dentro y sin mover nada. */
export function Contour({ first = true, last = true, radius = Radius.card, color }: {
  /** Para una caja que se arma fila por fila (listas largas): dónde empieza y dónde acaba. */
  first?: boolean;
  last?: boolean;
  radius?: number;
  color?: string;
}) {
  const { theme } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        s.contour,
        { borderColor: color ?? theme.line },
        first ? { borderTopWidth: 1, borderTopLeftRadius: radius, borderTopRightRadius: radius } : null,
        last ? { borderBottomWidth: 1, borderBottomLeftRadius: radius, borderBottomRightRadius: radius } : null,
      ]}
    />
  );
}

/**
 * La caja: superficie, radio 18 y contorno. `padded`, si adentro no van filas: 12 por los
 * cuatro lados. `outline`: otro color de contorno, o `null` si la caja va en color.
 * `plain`: la lista sin caja, como Instagram (seguidores, 6 dic 2026): las mismas filas, sin
 * fondo ni contorno, con el recuadro en 16 y el texto en 72; al tocar se iluminan igual.
 */
export function Group({ children, padded = false, outline, plain = false, style, ...view }: ViewProps & { padded?: boolean; outline?: string | null; plain?: boolean }) {
  const { theme } = useTheme();
  const rows = useRowSlots(children);
  // Sobre la luz de atrás (`BackLight`, solo en oscuro), la caja es vidrio para que la luz pase, con la luz de
  // Mirra en su orilla de abajo; una caja en color (`outline={null}`) se queda como está.
  const glass = useBackLight() && !plain && outline !== null;
  return (
    <View {...view} style={[s.group, plain ? s.plain : { backgroundColor: glass ? GLASS_SURFACE : theme.surface }, glass && s.glassLight, padded && s.padded, style]}>
      {glass && <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} pointerEvents="none" />}
      {rows}
      {outline !== null && !plain && <Contour color={outline} />}
    </View>
  );
}

/**
 * Las elegidas seguidas forman un solo bloque (Parco, 3 dic 2026): cada fila le dice a su
 * caja si está elegida y la caja le dice a cada una si la de arriba o la de abajo también
 * lo está. El gris sigue a 6 de la caja y corre de una a otra, con las esquinas redondas
 * solo donde empieza y donde acaba; antes, entre dos elegidas quedaba una raya.
 */
type RowSlot = { index: number; litAbove: boolean; litBelow: boolean; report: (index: number, lit: boolean) => void };
const RowSlotContext = createContext<RowSlot | null>(null);

// La superficie oscura (#1B1C20) a la mitad, para el vidrio sobre la luz de atrás.
const GLASS_SURFACE = 'rgba(27,28,32,0.5)';

function useRowSlots(children: ReactNode) {
  const items = Children.toArray(children);
  const [lit, setLit] = useState<readonly boolean[]>([]);
  const report = useCallback((index: number, on: boolean) => {
    setLit((current) => {
      if (!!current[index] === on) return current;
      const next = current.slice();
      next[index] = on;
      return next;
    });
  }, []);
  return items.map((child, index) => (
    <RowSlotContext.Provider
      key={isValidElement(child) && child.key !== null ? child.key : index}
      value={{ index, litAbove: index > 0 && !!lit[index - 1], litBelow: index < items.length - 1 && !!lit[index + 1], report }}>
      {child}
    </RowSlotContext.Provider>
  ));
}

/** Filas de una caja que se arma por partes (las letras de Patios): sus elegidas también se juntan. */
export function RowSlots({ children }: { children: ReactNode }) {
  return <>{useRowSlots(children)}</>;
}

/** Lo iluminado dentro de una caja: la fila que se toca y la elegida. A 6 de la caja y del recuadro. */
export function Lit({ on, style }: { on: boolean; style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  return on ? <View pointerEvents="none" style={[s.lit, { backgroundColor: theme.fill }, style]} /> : null;
}

/** Para iluminar al tocar lo que no es `Row` (un menú, un renglón de la ficha). */
export function usePressed(): [boolean, { onPressIn: () => void; onPressOut: () => void }] {
  const [pressed, setPressed] = useState(false);
  return [pressed, { onPressIn: () => setPressed(true), onPressOut: () => setPressed(false) }];
}

/** Una caja que se toca entera (una opción grande, un lugar en cuadrícula): se ilumina por dentro, como la fila. */
export function BoxButton({ children, padded = true, lit = false, style, boxRef, onPressIn, onPressOut, ...touch }: TouchableOpacityProps & { padded?: boolean; lit?: boolean; boxRef?: Ref<View> }) {
  const { theme } = useTheme();
  const [pressed, setPressed] = useState(false);
  return (
    <TouchableOpacity
      ref={boxRef}
      accessibilityRole="button"
      {...touch}
      activeOpacity={1}
      delayPressIn={PRESS_DELAY}
      onPressIn={(event) => { setPressed(true); onPressIn?.(event); }}
      onPressOut={(event) => { setPressed(false); onPressOut?.(event); }}
      style={[s.group, { backgroundColor: theme.surface }, padded && s.padded, style]}>
      <Lit on={pressed || lit} />
      {children}
      <Contour />
    </TouchableOpacity>
  );
}

/** El recuadro: 44, y crece con la letra como los de fecha y lugar. */
export function Tile({ children, background }: { children: ReactNode; background?: string }) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const size = tileSize(fontScale);
  return <View style={[s.tile, { width: size, height: size, borderRadius: size / 4, backgroundColor: background ?? theme.iconBg }]}>{children}</View>;
}

/**
 * Recuadro con un ícono: ajustes y acciones. El dibujo, en el centro (`lib/icon-optics`). `busy`:
 * mientras hace lo suyo (buscar tu ubicación), la rueda en el lugar del ícono y de su color.
 */
export function IconTile({ icon, color, background, busy = false }: { icon: keyof typeof Ionicons.glyphMap; color?: string; background?: string; busy?: boolean }) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const size = Math.round(tileSize(fontScale) / 2);
  const tint = color ?? theme.textSecondary;
  return <Tile background={background}>{busy ? <Busy color={tint} /> : <Ionicons name={icon} size={size} color={tint} style={iconCentering(icon, size)} />}</Tile>;
}

/** El círculo de elegir, en la columna del recuadro. */
export function CheckTile({ checked }: { checked: boolean | 'mixed' }) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const size = tileSize(fontScale);
  const icon = checked === 'mixed' ? 'remove-circle-outline' : checked ? 'checkmark-circle' : 'ellipse-outline';
  return (
    <View style={[s.tile, { width: size, height: size }]}>
      <Ionicons name={icon} size={IconSize.tile} color={checked ? theme.accent : theme.textMute} style={iconCentering(icon, IconSize.tile)} />
    </View>
  );
}

export type RowProps = {
  /** Recuadro de 44: foto, logo, fecha, inicial o ícono. */
  lead?: ReactNode;
  title?: string;
  /** Un dato corto a la derecha del título, en gris («Roma · 2.4 km»); si no cabe, baja entero a su renglón. */
  value?: string;
  sub?: string;
  /** Dato en su propio renglón (un correo, cuándo vence): nunca se junta con `sub` para luego partirse. */
  detail?: string;
  /** Negritas si es el nombre de algo (menú, lugar, persona); normal si es una opción. */
  strong?: boolean;
  color?: string;
  titleStyle?: StyleProp<TextStyle>;
  /** Cuerpo propio en lugar de título y segundo renglón. */
  children?: ReactNode;
  right?: ReactNode;
  /**
   * Mientras hace lo que tocaste: la rueda en el lugar de `right`, de su tamaño y en `busyColor`
   * (el gris de su ícono si no se dice), y VoiceOver dice «ocupado».
   */
  busy?: boolean;
  busyColor?: string;
  /** Control propio a la derecha («···»): se toca y lo lee VoiceOver aparte de la fila. */
  accessory?: ReactNode;
  chevron?: boolean;
  /** La opción elegida: se ilumina y su texto va en acento. */
  selected?: boolean;
  /** Seleccionada en una lista (con su círculo): solo se ilumina. */
  lit?: boolean;
  /** El recuadro arriba: lo que pueda pasar de dos renglones (lugares, menús, reseñas). */
  top?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Recibe el toque: con él, una foto de vistazo sale lejos del dedo (`DishPeek`). */
  onLongPress?: (event: GestureResponderEvent) => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  rowRef?: Ref<View>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  accessibilityValue?: AccessibilityValue;
  /** `false` mientras adentro hay un campo abierto: VoiceOver tiene que poder entrar a él. */
  accessible?: boolean;
  accessibilityActions?: readonly AccessibilityActionInfo[];
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
};

/** La fila: 12, recuadro de 44, 12 y el texto en 84; 12 arriba y 12 abajo. Sin líneas: se ilumina al tocarla. */
export function Row({ lead, title, value, sub, detail, strong = false, color, titleStyle, children, right, busy = false, busyColor, accessory, chevron = false, selected = false, lit = false, top = false, disabled, onPress, onLongPress, onPressIn, onPressOut, rowRef, ...a11y }: RowProps) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const size = tileSize(fontScale);
  const [pressed, setPressed] = useState(false);
  // Lo que mide el control de la derecha: el texto le deja su lugar y 12 de aire (el «···»
  // de 44 deja 36, como siempre; «Seguir» deja lo suyo). Nunca se enciman.
  const [accessoryWidth, setAccessoryWidth] = useState(44);
  // Elegida (o seleccionada en una lista): se queda iluminada y se junta con las de junto.
  const chosen = selected || lit;
  const slot = useContext(RowSlotContext);
  const slotIndex = slot?.index;
  const report = slot?.report;
  useLayoutEffect(() => {
    if (slotIndex === undefined || !report) return;
    report(slotIndex, chosen);
    return () => report(slotIndex, false);
  }, [slotIndex, report, chosen]);
  const titleText = <Text style={[s.title, !strong && s.regular, { color: color ?? (selected ? theme.accent : theme.text) }, titleStyle]} allowFontScaling={true}>{noWidow(title ?? '')}</Text>;
  const content = (
    <View style={s.row}>
      <Lit on={pressed || chosen} style={chosen && [slot?.litAbove && s.joinAbove, slot?.litBelow && s.joinBelow]} />
      {lead !== undefined && <View style={[s.lead, { width: size }, !top && s.leadCenter]}>{lead}</View>}
      <View style={[s.body, { minHeight: lead !== undefined ? size + Layout.row * 2 : Layout.plainRow }, top && s.bodyTop]}>
        <View style={[s.copy, top && lead !== undefined && { minHeight: size, justifyContent: 'center' }]}>
          {children ?? (
            <>
              {value ? (
                <View style={s.titleRow}>
                  {titleText}
                  <Text style={[s.value, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(value)}</Text>
                </View>
              ) : titleText}
              {!!sub && <Text style={[s.sub, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(sub)}</Text>}
              {!!detail && <Text style={[s.sub, s.detail, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(detail)}</Text>}
            </>
          )}
        </View>
        {busy ? (right ? <BusySwap busy color={busyColor ?? theme.textSecondary}>{right}</BusySwap> : <Busy color={busyColor ?? theme.textSecondary} />) : right}
        {!!accessory && <View style={{ width: Math.max(0, accessoryWidth - Layout.inset + 4) }} />}
        {chevron && <Ionicons name="chevron-forward" size={IconSize.inline} color={theme.textMute} style={[iconCentering('chevron-forward', IconSize.inline), s.chevron]} />}
      </View>
    </View>
  );
  // Lo elegido se dice «seleccionado», salvo que la fila ya sea una opción marcada.
  if (selected && a11y.accessibilityState?.checked === undefined) a11y.accessibilityState = { selected: true, ...a11y.accessibilityState };
  if (busy) a11y.accessibilityState = { ...a11y.accessibilityState, busy: true };
  if (!onPress && !onLongPress) return rowRef ? <View ref={rowRef} {...a11y} accessible={!!a11y.accessibilityLabel}>{content}</View> : a11y.accessibilityLabel ? <View accessible {...a11y}>{content}</View> : content;
  const row = (
    <TouchableOpacity
      ref={rowRef}
      activeOpacity={1}
      delayPressIn={PRESS_DELAY}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => { setPressed(true); onPressIn?.(); }}
      onPressOut={() => { setPressed(false); onPressOut?.(); }}
      {...a11y}
      accessibilityRole={a11y.accessibilityRole ?? 'button'}
      accessibilityLabel={a11y.accessibilityLabel ?? [title, value, sub, detail].filter(Boolean).join(', ')}
      accessibilityState={{ disabled: !!disabled, ...a11y.accessibilityState }}>
      {content}
    </TouchableOpacity>
  );
  return accessory ? (
    <View>
      {row}
      <View style={s.accessory} pointerEvents="box-none"
        onLayout={(event) => { const next = Math.ceil(event.nativeEvent.layout.width); if (next !== accessoryWidth) setAccessoryWidth(next); }}>
        {accessory}
      </View>
    </View>
  ) : row;
}

// Un respiro antes de iluminar: al desplazar la lista, las filas no parpadean (como en iOS).
const PRESS_DELAY = 70;

const s = StyleSheet.create({
  labelRow: { paddingHorizontal: Layout.inset, paddingTop: Layout.section, paddingBottom: Layout.labelGap, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  labelFirst: { paddingTop: 8 },
  // Con un control (Menús, «···»), etiqueta y control asientan a 8 de su caja, como
  // toda etiqueta (medido el 1 dic: centrada, la etiqueta quedaba a 21).
  labelControl: { alignItems: 'flex-end', paddingRight: 0 },
  labelPlain: { paddingHorizontal: 0 },
  label: { ...Type.label, flex: 1, minWidth: 0 },
  labelCount: { ...Type.label, flexShrink: 0, fontVariant: ['tabular-nums'] },
  group: { borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden' },
  // La luz de Mirra por dentro, abajo: inset -1 -1 .7 -1 blanco 35 % e inset 0 -4 25 -10 blanco 10 %.
  glassLight: { boxShadow: 'rgba(255,255,255,0.35) -1px -1px 0.7px -1px inset, rgba(255,255,255,0.10) 0px -4px 25px -10px inset' },
  // Sin caja: la fila sale 12 hacia la orilla, así su recuadro queda en el margen (16).
  plain: { marginHorizontal: -Layout.inset },
  padded: { padding: Layout.inset },
  contour: { ...StyleSheet.absoluteFillObject, borderCurve: 'continuous', borderLeftWidth: 1, borderRightWidth: 1 },
  lit: { position: 'absolute', top: Layout.lit, right: Layout.lit, bottom: Layout.lit, left: Layout.lit, borderRadius: Radius.row, borderCurve: 'continuous' },
  // Junto a otra elegida, el gris llega a la orilla de la fila y ahí no se redondea.
  joinAbove: { top: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
  joinBelow: { bottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  tile: { flexShrink: 0, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: Layout.gap, paddingLeft: Layout.inset },
  lead: { paddingTop: Layout.row, alignItems: 'center' },
  leadCenter: { paddingBottom: Layout.row, justifyContent: 'center' },
  body: { flex: 1, minWidth: 0, paddingVertical: Layout.row, paddingRight: Layout.inset, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bodyTop: { alignItems: 'flex-start' },
  copy: { flex: 1, minWidth: 0 },
  // A la mitad de la fila aunque el recuadro vaya arriba, como en iOS.
  chevron: { alignSelf: 'center' },
  accessory: { position: 'absolute', top: 0, bottom: 0, right: 0, justifyContent: 'center' },
  title: { ...Type.row },
  regular: { fontWeight: '400' },
  // Título y dato en un renglón; el que no quepa baja completo y queda en la columna del título.
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, rowGap: 2 },
  value: { ...Type.note, fontVariant: ['tabular-nums'] },
  sub: { ...Type.note, marginTop: 2 },
  detail: { marginTop: 0 },
});
