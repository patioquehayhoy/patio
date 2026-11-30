import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';

import { IconSize, Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Botón compacto: 36 de alto y 9 de esquina, área de 44 (28 y 29 nov 2026). «Seguir»
 * mide lo mismo en un perfil, en una lista y en la ficha. `accent` solo si es la acción
 * que destaca; `ink` entre varias del mismo peso; `neutral`, en gris, la secundaria.
 * Apagado, gris con el texto tenue, como el botón grande.
 */
export function CompactButton({ label, tone = 'accent', icon, busy = false, disabled = false, selected, onPress, accessibilityLabel, accessibilityHint, maxFontSizeMultiplier, style }: {
  label: string;
  tone?: 'accent' | 'ink' | 'neutral';
  icon?: keyof typeof Ionicons.glyphMap;
  busy?: boolean;
  disabled?: boolean;
  selected?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  maxFontSizeMultiplier?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const idle = disabled && !busy;
  const color = idle ? theme.textMute : tone === 'accent' ? '#FFFFFF' : tone === 'ink' ? theme.bg : theme.text;
  const background = idle || tone === 'neutral' ? theme.fill : tone === 'accent' ? theme.accent : theme.text;
  return (
    <TouchableOpacity
      style={[s.button, { backgroundColor: background }, style]}
      activeOpacity={tone === 'neutral' ? Press.control : Press.filled}
      hitSlop={4}
      disabled={disabled || busy}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || busy, busy, ...(selected === undefined ? null : { selected }) }}>
      {busy ? <ActivityIndicator size="small" color={color} /> : (
        <>
          {!!icon && <Ionicons name={icon} size={IconSize.inline} color={tone === 'neutral' && !idle ? theme.accent : color} />}
          <Text style={[s.text, { color }]} allowFontScaling={true} maxFontSizeMultiplier={maxFontSizeMultiplier}>{noWidow(label)}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  button: { minWidth: 112, minHeight: Layout.compact, paddingHorizontal: 16, borderRadius: Radius.compact, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  text: { ...Type.body, fontWeight: '700' },
});
