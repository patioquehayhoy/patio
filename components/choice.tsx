import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { iconCentering } from '@/lib/icon-optics';
import { IconSize, Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Elegir entre pocas opciones, igual en toda la app (28 y 29 nov 2026): opciones que
// caben juntas, los siete días y dos o tres pestañas. Todo mide 44 con su cuarta parte
// de esquina; lo que no está elegido lleva contorno. El peso no cambia, así que nada se
// mueve al elegir.

/** Opción de 44. `checkbox` si se pueden elegir varias; `button` si solo se toca (una sugerencia). */
export function Chip({ label, selected = false, onPress, disabled = false, role = 'radio', icon, accessibilityLabel, style }: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  role?: 'radio' | 'checkbox' | 'button';
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const color = selected ? theme.accent : theme.text;
  return (
    <TouchableOpacity
      style={[s.chip, { borderColor: selected ? 'transparent' : theme.line, backgroundColor: selected ? theme.accentSoft : theme.surface }, style]}
      activeOpacity={Press.control}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={role === 'button' ? { disabled } : { checked: selected, disabled }}
      accessibilityLabel={accessibilityLabel ?? label}>
      {!!icon && <Ionicons name={icon} size={IconSize.inline} color={color} style={iconCentering(icon, IconSize.inline)} />}
      <Text style={[s.chipText, { color }]} allowFontScaling={true}>{noWidow(label)}</Text>
    </TouchableOpacity>
  );
}

const DAYS = [
  { id: 1, short: 'LU', label: 'Lunes' },
  { id: 2, short: 'MA', label: 'Martes' },
  { id: 3, short: 'MI', label: 'Miércoles' },
  { id: 4, short: 'JU', label: 'Jueves' },
  { id: 5, short: 'VI', label: 'Viernes' },
  { id: 6, short: 'SÁ', label: 'Sábado' },
  { id: 0, short: 'DO', label: 'Domingo' },
];

/** Los siete días, de lunes a domingo (0 es domingo). `words`: cómo se dicen en VoiceOver. */
export function DayDots({ days, onToggle, words }: { days: readonly number[]; onToggle: (day: number) => void; words?: { on: string; off: string } }) {
  const { theme } = useTheme();
  return (
    <View style={s.days}>
      {DAYS.map((day) => {
        const on = days.includes(day.id);
        return (
          <TouchableOpacity
            key={day.id}
            style={[s.day, { backgroundColor: on ? theme.accent : theme.surface, borderColor: on ? theme.accent : theme.line }]}
            activeOpacity={Press.filled}
            onPress={() => onToggle(day.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityShowsLargeContentViewer
            accessibilityLargeContentTitle={day.label}
            accessibilityLabel={words ? `${day.label}: ${on ? words.on : words.off}` : day.label}>
            <Text style={[s.dayText, { color: on ? '#FFFFFF' : theme.textSecondary }]} maxFontSizeMultiplier={1.2}>{day.short}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/** Dos o tres opciones sobre un riel gris; lo elegido, encima. Cambiar de sección (`tab`) o elegir una (`radio`). */
export function Segmented<K extends string>({ options, value, onChange, role = 'tab', minWidth, style }: {
  options: readonly { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
  role?: 'tab' | 'radio';
  /** En una barra, donde no ocupa todo el ancho. */
  minWidth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <View style={[s.segmented, { backgroundColor: theme.fill }, style]} accessibilityRole={role === 'tab' ? 'tablist' : 'radiogroup'}>
      {options.map((option) => {
        const on = option.key === value;
        return (
          <TouchableOpacity
            key={option.key}
            style={[s.segment, minWidth ? { minWidth } : s.segmentFill, on && [s.segmentOn, { backgroundColor: theme.raised }]]}
            activeOpacity={Press.filled}
            onPress={() => onChange(option.key)}
            hitSlop={SEGMENT_SLOP}
            accessibilityRole={role}
            accessibilityState={role === 'tab' ? { selected: on } : { checked: on }}
            accessibilityShowsLargeContentViewer
            accessibilityLargeContentTitle={option.label}
            accessibilityLabel={option.label}>
            <Text style={[s.segmentText, { color: on ? theme.text : theme.textSecondary }]} maxFontSizeMultiplier={1.3}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/**
 * Las pestañas de un perfil, como Instagram (Parco, 3 dic 2026): un ícono por sección y una
 * rayita bajo la elegida, a todo lo ancho. El ícono elegido se llena y va en tinta; los otros,
 * en gris. Sin ícono, la pestaña dice su nombre con su número («128 seguidores», 6 dic 2026),
 * en el mismo peso elegida o no.
 */
/** Un ícono de Ionicons o la cuadrícula de 3 (`'cuadricula'`), que Ionicons no trae. */
export type TabIcon = keyof typeof Ionicons.glyphMap | 'cuadricula';

export function IconTabs<K extends string>({ options, value, onChange, style, onLayout }: {
  options: readonly { key: K; label: string; icon?: TabIcon; iconOn?: TabIcon }[];
  value: K;
  onChange: (key: K) => void;
  style?: StyleProp<ViewStyle>;
  /** Dónde quedaron: para bajar a ellas (tocar «reseñas» en un perfil, como Instagram). */
  onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { theme } = useTheme();
  return (
    <View style={[s.iconTabs, style]} onLayout={onLayout} accessibilityRole="tablist">
      {options.map((option) => {
        const on = option.key === value;
        return (
          <TouchableOpacity
            key={option.key}
            style={s.iconTab}
            activeOpacity={Press.control}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityShowsLargeContentViewer
            accessibilityLargeContentTitle={option.label}
            accessibilityLabel={option.label}>
            {(() => {
              const icon = on ? option.iconOn ?? option.icon : option.icon;
              const color = on ? theme.text : theme.textSecondary;
              if (!icon) return <Text style={[s.tabText, { color }]} allowFontScaling={true} maxFontSizeMultiplier={1.3}>{option.label}</Text>;
              return icon === 'cuadricula' ? <GridGlyph color={color} /> : <Ionicons name={icon} size={IconSize.tile} color={color} style={iconCentering(icon, IconSize.tile)} />;
            })()}
            {on && <View style={[s.iconTabMark, { backgroundColor: theme.text }]} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/**
 * La cuadrícula de 3 de Instagram (Fotos), del tamaño de los íconos de las pestañas (22) y
 * con el trazo de los de contorno de Ionicons (32 de 512, 1.375). Ionicons solo trae la de
 * 2 × 2 y la de nueve puntos, que parece un teclado de teléfono.
 */
function GridGlyph({ color }: { color: string }) {
  return (
    <View style={s.gridIcon} accessible={false}>
      <View style={[s.gridFrame, { borderColor: color }]}>
        <View style={[s.gridLineV, { left: GRID_CELL, backgroundColor: color }]} />
        <View style={[s.gridLineV, { left: GRID_CELL * 2 + GRID_STROKE, backgroundColor: color }]} />
        <View style={[s.gridLineH, { top: GRID_CELL, backgroundColor: color }]} />
        <View style={[s.gridLineH, { top: GRID_CELL * 2 + GRID_STROKE, backgroundColor: color }]} />
      </View>
    </View>
  );
}

// Del riel a lo elegido: 2 por los cuatro lados, como en iOS.
const RAIL = 2;
// El control segmentado de iOS: 32 de alto y se toca en 44 (Parco, 28 dic 2026: el de 44 junto al título se veía grande).
const SEGMENTED = 32;
const SEGMENT_SLOP = { top: (44 - SEGMENTED) / 2, bottom: (44 - SEGMENTED) / 2, left: 0, right: 0 };
// El trazo de los íconos de contorno de Ionicons a 22: 32 de 512.
const GRID_STROKE = (IconSize.tile * 32) / 512;
const GRID_FRAME = 18;
// Nueve cuadros iguales: cada línea va después de uno y de dos cuadros (sin contar el marco).
const GRID_CELL = (GRID_FRAME - GRID_STROKE * 4) / 3;

const s = StyleSheet.create({
  chip: { minHeight: 44, maxWidth: '100%', paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.option, borderCurve: 'continuous', borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  chipText: { ...Type.body, fontWeight: '600', flexShrink: 1 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { width: 44, height: 44, borderRadius: Radius.option, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dayText: { ...Type.caption, fontWeight: '700' },
  segmented: { flexDirection: 'row', padding: RAIL, borderRadius: Radius.section, borderCurve: 'continuous' },
  segment: { minHeight: SEGMENTED - RAIL * 2, paddingHorizontal: 8, borderRadius: Radius.section - RAIL, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  segmentOn: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  segmentFill: { flex: 1 },
  segmentText: { ...Type.note, fontWeight: '700', textAlign: 'center' },
  iconTabs: { flexDirection: 'row' },
  iconTab: { flex: 1, minHeight: Layout.touchTarget, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  tabText: { ...Type.body, fontWeight: '700', textAlign: 'center' },
  // La rayita de la pestaña elegida: 2 de alto, con 32 de aire a cada lado.
  iconTabMark: { position: 'absolute', left: 32, right: 32, bottom: 0, height: 2, borderRadius: 1 },
  gridIcon: { width: IconSize.tile, height: IconSize.tile, alignItems: 'center', justifyContent: 'center' },
  gridFrame: { width: GRID_FRAME, height: GRID_FRAME, borderWidth: GRID_STROKE, borderRadius: 3 },
  gridLineV: { position: 'absolute', top: 0, bottom: 0, width: GRID_STROKE },
  gridLineH: { position: 'absolute', left: 0, right: 0, height: GRID_STROKE },
});
