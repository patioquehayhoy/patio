import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/lib/theme';

/** La agarradera de toda hoja: 36 por 4, 8 arriba y 12 abajo. */
export function SheetGrabber({ style }: { style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  return <View style={[s.area, style]}><View style={[s.bar, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.10)' }]} /></View>;
}

const s = StyleSheet.create({
  area: { alignItems: 'center', paddingTop: 8, paddingBottom: 12 },
  bar: { width: 36, height: 4, borderRadius: 2 },
});
