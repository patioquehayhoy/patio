import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, Text, TouchableOpacity, type StyleProp, type View, type ViewStyle } from 'react-native';

import { useBackLight } from '@/components/back-light';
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
  const background = idle ? (dark ? 'rgba(255,255,255,0.14)' : theme.fill) : tone === 'accent' ? theme.accent : tone === 'ink' ? theme.text : tone === 'glass' ? 'transparent' : theme.fill;
  // Sobre la luz de atrás (solo en oscuro), el naranja lleva la luz de Mirra por dentro: nace abajo, afuera del
  // botón, y sube mientras el dedo está encima.
  const lit = useBackLight() && tone === 'accent' && !off;
  const [pressed, setPressed] = useState(false);
  return (
    <TouchableOpacity
      ref={buttonRef}
      style={[s.button, { backgroundColor: background }, lit && (pressed ? LIT_PRESSED : LIT), tone === 'glass' && disabled && !busy && s.off, style]}
      activeOpacity={tone === 'neutral' || tone === 'danger' ? Press.control : Press.filled}
      disabled={off}
      onPress={onPress}
      onPressIn={lit ? () => setPressed(true) : undefined}
      onPressOut={lit ? () => setPressed(false) : undefined}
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

// La luz de Mirra (mirra.co/evan): radial-gradient(120% 90% at 50% 118%, .62 · .34 · .10 · 0), con su orilla de luz.
const litLight = (peak: number) => ({
  experimental_backgroundImage: `radial-gradient(120% 90% at 50% 118%, rgba(255,190,120,${peak}) 0%, rgba(255,150,90,${(peak * 0.55).toFixed(2)}) 34%, rgba(255,150,90,${(peak * 0.16).toFixed(2)}) 62%, rgba(255,150,90,0) 82%)`,
  boxShadow: 'rgba(255,255,255,0.5) -1px -1px 1px -1px inset, rgba(255,255,255,0.4) 0px -4px 25px -10px inset',
}) as ViewStyle;
const LIT = litLight(0.62);
const LIT_PRESSED = litLight(0.85);

// La orilla del vidrio de la entrada y la bienvenida, siempre sobre foto oscura.
const GLASS_LINE = 'rgba(255,255,255,0.20)';

const s = StyleSheet.create({
  button: { minHeight: Layout.button, paddingVertical: 12, paddingHorizontal: 16, borderRadius: Radius.control, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  blur: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.10)' },
  off: { opacity: 0.45 },
  text: { ...Type.row, textAlign: 'center', flexShrink: 1 },
});
