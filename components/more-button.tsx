import { StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';

import { BusySwap } from '@/components/busy';
import { Layout, Press, Type, useTheme } from '@/lib/theme';

/**
 * «Ver más» y «Ver anteriores» al final de una lista (22 dic 2026): la palabra en acento y, mientras
 * llegan, la rueda en su lugar y del mismo color, como «Desbloquear». Antes la rueda salía gris y la
 * palabra en naranja. VoiceOver dice «ocupado».
 */
export function MoreButton({ label, busy, onPress, accessibilityLabel, style }: {
  label: string;
  busy: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[s.more, style]}
      onPress={onPress}
      disabled={busy}
      activeOpacity={Press.control}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: busy, busy }}>
      <BusySwap busy={busy} color={theme.accent}>
        <Text style={[s.text, { color: theme.accent }]} allowFontScaling={true}>{label}</Text>
      </BusySwap>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  more: { minHeight: Layout.touchTarget, alignItems: 'center', justifyContent: 'center' },
  text: { ...Type.body, fontWeight: '500' },
});
