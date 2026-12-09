import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { Press } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Acción en texto, sin fondo, para las pantallas de marca sobre foto (la entrada y la
 * bienvenida): «Omitir», «Quizás más tarde», «¿Tienes un negocio?». Área de 44.
 */
export function TextButton({ label, onPress, disabled = false, accessibilityLabel }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <TouchableOpacity
      style={[s.button, disabled && s.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={Press.control}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}>
      <Text style={s.label} allowFontScaling={true}>{noWidow(label)}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  button: { height: 44, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, lineHeight: 21, fontWeight: '400', color: 'rgba(255,255,255,0.78)' },
  disabled: { opacity: 0.4 },
});
