import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, TouchableOpacity, type AccessibilityRole, type AccessibilityState, type Insets, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Colors } from '@/lib/colors';
import { iconCentering } from '@/lib/icon-optics';
import { IconSize, Press, Type, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Una acción en texto, sin fondo, la misma en toda la app (Parco, 25 dic 2026, contraste de
 * pesos; `docs/design/botones-de-texto-pesos-2026-12-25.png`). El peso dice cuál importa:
 * - `accent`: la que se espera ahí, en seminegrita y naranja. Una por barra o aviso.
 * - `neutral`: las demás, en normal y gris («Cancelar», «Limpiar», «Ahora no»).
 * - `danger`: lo que borra, en normal y rojo.
 * El tamaño, el de su lugar: 16 sola o en la barra de arriba; 15 en una fila, un aviso o la letra
 * chica. `onDark`: sobre la foto de la entrada, la bienvenida y el alta, igual en claro y en
 * oscuro. Área de 44. Antes cada pantalla dibujaba la suya: para lo mismo había 3 tamaños, 2
 * pesos y 5 colores.
 */
export type TextButtonTone = 'accent' | 'neutral' | 'danger';
export type TextButtonSize = 16 | 15;

/** La letra de una acción en texto, para la que vive dentro de otra pieza (una rueda, un renglón). */
export function textButtonText(theme: Theme, tone: TextButtonTone = 'neutral', size: TextButtonSize = 16, onDark = false): TextStyle {
  const color = tone === 'accent' ? (onDark ? theme.accent : theme.isDark ? theme.accent : theme.accentReadable)
    : tone === 'danger' ? (onDark ? Colors.dangerDark : theme.danger)
    : onDark ? Colors.textSecondaryDark : theme.textSecondary;
  const metrics = size === 16 ? { fontSize: Type.row.fontSize, lineHeight: Type.row.lineHeight } : { fontSize: Type.body.fontSize, lineHeight: Type.body.lineHeight };
  return { ...metrics, fontWeight: tone === 'accent' ? '700' : '400', color };
}

export function TextButton({ label, onPress, icon, tone = 'neutral', size = 16, onDark = false, disabled = false, busy = false, accessibilityLabel, accessibilityHint, accessibilityRole = 'button', accessibilityState, numberOfLines, maxFontSizeMultiplier, hitSlop, style }: {
  label: string;
  onPress: () => void;
  /**
   * Un símbolo antes de la palabra, de 20 y de su color («+ Agregar lugares»; 25 dic 2026). Sin
   * recuadro: lo que lo hace botón es su color y su peso.
   */
  icon?: ComponentProps<typeof Ionicons>['name'];
  tone?: TextButtonTone;
  size?: TextButtonSize;
  onDark?: boolean;
  disabled?: boolean;
  /** Mientras hace lo suyo: no se toca y VoiceOver dice «ocupado». */
  busy?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  numberOfLines?: number;
  maxFontSizeMultiplier?: number;
  hitSlop?: Insets;
  /** Solo dónde va (márgenes, relleno, alineación); la letra es de la pieza. */
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const off = disabled || busy;
  const ink = textButtonText(theme, tone, size, onDark).color as string;
  return (
    <TouchableOpacity
      style={[s.button, icon && s.withIcon, style, off && s.off]}
      onPress={onPress}
      disabled={off}
      hitSlop={hitSlop}
      activeOpacity={Press.control}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: off, busy, ...accessibilityState }}>
      {icon && <Ionicons name={icon} size={IconSize.control} color={ink} style={iconCentering(icon, IconSize.control)} />}
      <Text style={[textButtonText(theme, tone, size, onDark), icon && s.labelAfterIcon]} numberOfLines={numberOfLines} maxFontSizeMultiplier={maxFontSizeMultiplier} allowFontScaling={true}>{noWidow(label)}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  button: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  // El símbolo a 6 de la palabra; la palabra cede si no cabe.
  withIcon: { flexDirection: 'row', gap: 6 },
  labelAfterIcon: { flexShrink: 1 },
  off: { opacity: 0.4 },
});
