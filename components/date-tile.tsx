import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { tileSize, type MenuTile } from '@/lib/menu-tile';
import { useTheme } from '@/lib/theme';

/** El cuadrito de fecha de Menús, como una hoja de calendario. Lo de hoy va en naranja. */
export function DateTile({ tile, today = false }: { tile: MenuTile; today?: boolean }) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const size = tileSize(fontScale);
  return (
    <View style={[s.box, { width: size, height: size, borderRadius: size / 4, backgroundColor: theme.iconBg }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text style={[s.top, { color: today ? theme.accent : theme.textSecondary }]} maxFontSizeMultiplier={1.3}>{tile.top}</Text>
      <Text style={[s.day, { color: theme.text }]} maxFontSizeMultiplier={1.3}>{tile.day}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  box: { flexShrink: 0, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  top: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 0.4 },
  day: { fontSize: 17, lineHeight: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
