import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { ANDROID_ICONS, TintIcon } from '@/components/tint-icon';
import { useTheme } from '@/lib/theme';

/**
 * El sello de negocio verificado, uno solo en toda la app (6 dic 2026): el título de la ficha,
 * las filas de lugares, su tarjeta y los comentarios. Va DENTRO del texto del nombre, después
 * de un espacio que no se parte, así queda pegado a la última palabra, como en Instagram o X:
 * nunca a la orilla de la fila ni solo en un renglón (Parco: «súper alejada»). Se apoya en la
 * línea del texto y mide lo alto de sus mayúsculas (72 % de la letra), como en la ficha.
 * Quien lo usa dice «negocio verificado» en la etiqueta del nombre, para VoiceOver.
 */
export function VerifiedMark({ fontSize, color }: { fontSize: number; color?: string }) {
  const { theme } = useTheme();
  const size = Math.max(10, Math.round(fontSize * 0.72));
  const tint = color ?? theme.accent;
  return (
    <>
      {'\u00A0'}
      <View style={{ paddingLeft: 2 }} accessible={false} importantForAccessibility="no-hide-descendants">
        <SymbolView name="checkmark.seal.fill" size={size} weight="medium" tintColor={tint} fallback={<TintIcon source={ANDROID_ICONS.verified} size={size} color={tint} />} />
      </View>
    </>
  );
}
