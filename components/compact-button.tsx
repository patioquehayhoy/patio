import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';

import { Busy } from '@/components/busy';
import { Edge } from '@/components/edge';
import { iconCentering } from '@/lib/icon-optics';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { IconSize, Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Botón compacto: 36 de alto y 9 de esquina, área de 44 (28 y 29 nov 2026). «Seguir» de
 * personas va por `FollowButton` (components/follow-button.tsx). `accent` solo si es la
 * acción que destaca (excepción: «Seguir», naranja en cada fila de una lista, como
 * Instagram; Parco, 6 dic 2026); `ink` entre varias del mismo peso; `neutral`, en gris, la secundaria;
 * `glass`, la secundaria que flota sobre el mapa, del mismo vidrio que el buscador.
 * Apagado, gris con el texto tenue, como el botón grande.
 */
export function CompactButton({ label, tone = 'accent', icon, busy = false, disabled = false, selected, onPress, accessibilityLabel, accessibilityHint, maxFontSizeMultiplier, post = false, style }: {
  label: string;
  /** De 32, en la cabeza de un post de «Hoy» (Parco y Jev, 17 dic 2026): pesa menos junto a la foto. */
  post?: boolean;
  tone?: 'accent' | 'ink' | 'neutral' | 'glass';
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
  const glass = tone === 'glass';
  const quiet = tone === 'neutral' || glass;
  const color = idle ? theme.textMute : tone === 'accent' ? '#FFFFFF' : tone === 'ink' ? theme.bg : theme.text;
  const background = glass ? (theme.isDark ? 'rgba(20,21,24,0.55)' : 'rgba(255,255,255,0.78)') : idle || tone === 'neutral' ? theme.fill : tone === 'accent' ? theme.accent : theme.text;
  return (
    <TouchableOpacity
      style={[s.button, post && s.post, { backgroundColor: background }, glass && [s.glass, floatingSurfaceShadow(theme.isDark)], style]}
      activeOpacity={quiet ? Press.control : Press.filled}
      hitSlop={post ? 6 : 4}
      disabled={disabled || busy}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || busy, busy, ...(selected === undefined ? null : { selected }) }}>
      {glass && <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />}
      {busy ? <Busy color={color} /> : (
        <>
          {!!icon && <Ionicons name={icon} size={IconSize.inline} color={quiet && !idle ? theme.accent : color} style={iconCentering(icon, IconSize.inline)} />}
          <Text style={[s.text, { color }]} allowFontScaling={true} maxFontSizeMultiplier={maxFontSizeMultiplier}>{noWidow(label)}</Text>
        </>
      )}
      {/* El contorno, encima del vidrio: en el mismo botón, el vidrio quedaba a 1 de la orilla. */}
      {glass && <Edge radius={post ? Radius.section : Radius.compact} />}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  button: { minWidth: 112, minHeight: Layout.compact, paddingHorizontal: 16, borderRadius: Radius.compact, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  post: { minWidth: 0, minHeight: Layout.postButton, paddingHorizontal: 12, borderRadius: Radius.section, borderCurve: 'continuous' },
  glass: { overflow: 'hidden' },
  text: { ...Type.body, fontWeight: '700' },
});
