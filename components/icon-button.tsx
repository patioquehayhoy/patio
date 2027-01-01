import { Ionicons } from '@expo/vector-icons';
import { forwardRef, type ComponentProps } from 'react';
import { StyleSheet, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';

import { BusySwap } from '@/components/busy';
import { iconCentering } from '@/lib/icon-optics';
import { IconSize, Press, useTheme } from '@/lib/theme';

/**
 * Un ícono que se toca dentro del contenido («···» de una fila, de una etiqueta o de una
 * publicación): el símbolo solo, sin cuadro, sin círculo y sin contorno, en el gris de las
 * acciones que no son la esperada, y se toca en 44. Apple (HIG, Toolbars): «Prefer
 * system-provided symbols without borders»; y el vidrio es para lo que flota (Materials: «Don’t
 * use Liquid Glass in the content layer»). Lo que flota sobre el contenido (la barra de arriba, la
 * foto de la ficha) es `GlassIcon`. Parco, 31 dic 2026: «no podemos variar cuáles son círculos
 * cuáles son cuadrados».
 */
export const IconButton = forwardRef<View, {
  name: ComponentProps<typeof Ionicons>['name'];
  label: string;
  hint?: string;
  onPress: () => void;
  disabled?: boolean;
  /** Mientras hace lo suyo, la rueda en su lugar y VoiceOver dice «ocupado». */
  busy?: boolean;
  expanded?: boolean;
  /** Solo dónde va (márgenes); el tamaño y el color son de la pieza. */
  style?: StyleProp<ViewStyle>;
}>(function IconButton({ name, label, hint, onPress, disabled = false, busy = false, expanded, style }, ref) {
  const { theme } = useTheme();
  const off = disabled || busy;
  return (
    <TouchableOpacity ref={ref} style={[s.button, style]} activeOpacity={Press.control} disabled={off} onPress={onPress}
      accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint}
      accessibilityState={{ disabled: off, busy, ...(expanded === undefined ? {} : { expanded }) }}>
      <BusySwap busy={busy} color={theme.textSecondary}>
        <Ionicons name={name} size={IconSize.control} color={theme.textSecondary} style={iconCentering(name, IconSize.control)} />
      </BusySwap>
    </TouchableOpacity>
  );
});

const s = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
