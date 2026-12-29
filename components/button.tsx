import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { ReactNode, Ref } from 'react';
import { StyleSheet, Text, TouchableOpacity, type StyleProp, type View, type ViewStyle } from 'react-native';

import { Busy } from '@/components/busy';
import { Contour } from '@/components/group';

import { IconSize, Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

export type ButtonTone = 'accent' | 'ink' | 'neutral' | 'danger' | 'glass';

/**
 * El botón grande (29 nov 2026): 50 de alto y su cuarta parte de esquina, como los
 * controles de Apple. `accent`, la única acción que destaca; `ink`, la primera entre
 * varias del mismo peso; `neutral`, la segunda, en gris y sin línea; `danger`, lo que
 * borra o saca, en el mismo gris; `glass`, solo en la entrada y la bienvenida. Apagado
 * es gris con el texto tenue, nunca el color a medias.
 */
export function Button({ label, tone = 'accent', icon, busy = false, busyColor, disabled = false, onPress, accessibilityLabel, accessibilityHint, maxFontSizeMultiplier, buttonRef, dark = false, children, style }: {
  label: string;
  tone?: ButtonTone;
  icon?: keyof typeof Ionicons.glyphMap;
  busy?: boolean;
  /** La rueda, del color de lo que reemplaza si el botón trae contenido propio (Google). */
  busyColor?: string;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  maxFontSizeMultiplier?: number;
  buttonRef?: Ref<View>;
  /** Sobre una foto oscura (los accesos): apagado se aclara en vez de oscurecerse. */
  dark?: boolean;
  /** Contenido propio en lugar del texto. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const off = disabled || busy;
  const idle = disabled && !busy && tone !== 'glass';
  const color = idle ? (dark ? 'rgba(255,255,255,0.55)' : theme.textMute) : tone === 'accent' || tone === 'glass' ? '#FFFFFF' : tone === 'ink' ? theme.bg : tone === 'danger' ? theme.danger : theme.text;
  const background = idle ? (dark ? 'rgba(255,255,255,0.14)' : theme.fill) : tone === 'accent' ? theme.accentReadable : tone === 'ink' ? theme.text : tone === 'glass' ? 'transparent' : theme.fill;
  return (
    <TouchableOpacity
      ref={buttonRef}
      style={[s.button, { backgroundColor: background }, tone === 'glass' && disabled && !busy && s.off, style]}
      activeOpacity={tone === 'neutral' || tone === 'danger' ? Press.control : Press.filled}
      disabled={off}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: off, busy }}>
      {tone === 'glass' && <BlurView intensity={20} tint="dark" style={s.blur} pointerEvents="none" />}
      {busy ? <Busy color={busyColor ?? color} /> : children ?? (
        <>
          {!!icon && <Ionicons name={icon} size={IconSize.control} color={color} />}
          <Text style={[s.text, { color }]} allowFontScaling={true} maxFontSizeMultiplier={maxFontSizeMultiplier}>{noWidow(label)}</Text>
        </>
      )}
      {/* El contorno del vidrio, encima: en el mismo botón que recorta, el vidrio quedaba a 1 de la orilla. */}
      {tone === 'glass' && <Contour radius={Radius.control} color={GLASS_LINE} />}
    </TouchableOpacity>
  );
}

// La orilla del vidrio de la entrada y la bienvenida, siempre sobre foto oscura.
const GLASS_LINE = 'rgba(255,255,255,0.20)';

const s = StyleSheet.create({
  button: { minHeight: Layout.button, paddingVertical: 12, paddingHorizontal: 16, borderRadius: Radius.control, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  blur: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.10)' },
  off: { opacity: 0.45 },
  text: { ...Type.row, textAlign: 'center', flexShrink: 1 },
});
