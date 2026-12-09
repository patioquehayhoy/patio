import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { iconCentering } from '@/lib/icon-optics';
import { floatingEdge } from '@/lib/surface-styles';
import { useTheme } from '@/lib/theme';

// Objetivo táctil ≥44×44pt (Apple HIG) sin agrandar el círculo visual: el
// hitSlop crece hacia afuera lo que falte según `size` para completar los
// 44pt, en vez de inflar el glass en sí.
function hitSlopFor(size: number) {
  const extra = Math.max(0, Math.ceil((44 - size) / 2));
  return { top: extra, bottom: extra, left: extra, right: extra };
}

export function GlassIconButton({
  icon,
  onPress,
  accessibilityLabel,
  size = 40,
  iconSize = 20,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={hitSlopFor(size)}
      activeOpacity={0.7}
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: theme.surface }}>
      <BlurView
        intensity={theme.isDark ? 16 : 20}
        tint={theme.isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.ring,
          floatingEdge(theme),
          { borderRadius: size / 2 },
        ]}>
        <Ionicons name={icon} size={iconSize} color={theme.text} style={iconCentering(icon, iconSize)} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
