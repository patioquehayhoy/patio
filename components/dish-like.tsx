import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { compactCount } from '@/lib/compact-count';
import { iconCentering } from '@/lib/icon-optics';
import { IconSize, Press, Type, useTheme } from '@/lib/theme';

// El «me gusta» de un platillo en el menú (Parco y Jev, 22 dic 2026, opción C de
// docs/design/likes-menu-c-casos-2026-12-22.png): el corazón en el renglón del nombre y, debajo, en
// el de la descripción, cuántos, como TikTok. El precio queda solo en su renglón (con «$95 118 ♥»
// el número se leía como otro precio). Jev: 79 % lo prefiere a no ver el número; 63 % lo quiere
// siempre debajo, aunque un platillo sin descripción crezca un renglón (ese aire molesta 1.7 de 4).
// Todas las columnas de un menú miden lo mismo (`DishLikeMeasure`): los corazones quedan en una
// línea y los precios en otra, con 7 o con 1.2M.

/** El ancho de la columna sin números largos: el corazón de siempre. */
export const DISH_LIKE_MIN_WIDTH = 21;

type DishLikeProps = {
  name: string;
  count: number;
  width: number;
  /** El negocio en su ficha: cuántos, con el corazón lleno en gris que no se toca (como en su aviso). */
  own?: boolean;
  liked?: boolean;
  onPress?: () => void;
};

export function DishLike({ name, count, width, own = false, liked = false, onPress }: DishLikeProps) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  // El corazón, centrado en el renglón del nombre (16/21), también con letra grande.
  const line = { height: Math.round(21 * fontScale) };
  const spoken = `${count.toLocaleString('es-MX')} me gusta`;
  if (own) {
    return (
      <View style={[s.column, { width }]} accessible={count > 0} accessibilityLabel={count > 0 ? `${name}: ${spoken}` : undefined}>
        {count > 0 && (
          <>
            <View style={[s.heart, line]}><Ionicons name="heart" size={IconSize.inline} color={theme.textMute} style={iconCentering('heart', IconSize.inline)} /></View>
            <Text style={[s.count, { color: theme.textSecondary }]} allowFontScaling={true}>{compactCount(count)}</Text>
          </>
        )}
      </View>
    );
  }
  const icon = liked ? 'heart' : 'heart-outline';
  return (
    <TouchableOpacity
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      onPress={onPress}
      activeOpacity={Press.control}
      accessibilityRole="button"
      accessibilityLabel={`${liked ? 'Quitar me gusta a' : 'Me gusta'} ${name}`}
      accessibilityValue={count > 0 ? { text: spoken } : undefined}
      accessibilityState={{ selected: liked }}
      style={[s.column, { width }]}>
      <View style={[s.heart, line]}><Ionicons name={icon} size={IconSize.inline} color={liked ? theme.accent : theme.textMute} style={iconCentering(icon, IconSize.inline)} /></View>
      {count > 0 && <Text style={[s.count, { color: liked ? theme.accent : theme.textSecondary }]} allowFontScaling={true}>{compactCount(count)}</Text>}
    </TouchableOpacity>
  );
}

/** Mide, sin que se vea, la cuenta más ancha del menú: de ahí sale el ancho de todas las columnas. */
export function DishLikeMeasure({ counts, onWidth }: { counts: readonly number[]; onWidth: (width: number) => void }) {
  const labels = [...new Set(counts.filter((count) => count > 0).map(compactCount))];
  const widths = useRef<Record<string, number>>({});
  const key = labels.join('|');
  const report = () => {
    const widest = labels.reduce((max, label) => Math.max(max, widths.current[label] ?? 0), 0);
    onWidth(Math.max(DISH_LIKE_MIN_WIDTH, Math.ceil(widest)));
  };
  // Cambió una cuenta o se fue una: con lo ya medido basta (sin números, la columna es la del corazón).
  useEffect(() => { if (labels.every((label) => widths.current[label] !== undefined)) report(); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={s.measure} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      {labels.map((label) => (
        <Text key={label} style={s.count} allowFontScaling={true}
          onLayout={(event) => { widths.current[label] = event.nativeEvent.layout.width; report(); }}>{label}</Text>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  column: { flexShrink: 0, alignItems: 'center' },
  heart: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  // En el renglón de la descripción: a 2 del nombre, como ella.
  count: { ...Type.caption, marginTop: 2, textAlign: 'center', fontVariant: ['tabular-nums'] },
  measure: { position: 'absolute', top: 0, left: 0, opacity: 0, alignItems: 'flex-start' },
});
