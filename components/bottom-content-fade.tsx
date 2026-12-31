import { LinearGradient } from 'expo-linear-gradient';
import { View, useWindowDimensions, type ViewStyle } from 'react-native';

import { LIGHT } from '@/components/back-light';
import { useTheme } from '@/lib/theme';

const SLICES = 16;

/**
 * Passive transition behind fixed controls; scroll content supplies clearance.
 *
 * `lit` (oscuro, sobre la luz de atrás; Parco, 30 dic 2026): el fondo al que se desvanece lleva la misma luz, así abajo
 * no queda una placa negra encima del naranja. React Native no enmascara, así que va en franjas delgadas: cada una es
 * el fondo con la luz copiada en su lugar de la pantalla, con la opacidad que le toca del desvanecido. Solo sirve
 * pegado a la orilla de abajo de la pantalla (la barra de pestañas).
 */
export function BottomContentFade({ height, bottom = 0, inset = 0, lit = false }: { height: number; bottom?: number; inset?: number; lit?: boolean }) {
  const { theme } = useTheme();
  const { height: screen } = useWindowDimensions();
  const box = { position: 'absolute' as const, left: -inset, right: -inset, bottom, height };
  if (!lit) {
    return <LinearGradient pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      colors={[`${theme.bg}00`, theme.bg, theme.bg]} locations={[0, 0.65, 1]}
      style={box} />;
  }
  const slice = height / SLICES;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={box}>
      {Array.from({ length: SLICES }, (_, i) => {
        // El mismo desvanecido de siempre: de nada al fondo en el 65 % de arriba y lleno abajo.
        const alpha = Math.min(1, ((i + 0.5) / SLICES) / 0.65);
        const top = i * slice;
        return (
          <View key={i} style={{ position: 'absolute', left: 0, right: 0, top, height: slice + 0.5, overflow: 'hidden', opacity: alpha, backgroundColor: theme.bg }}>
            <View style={[{ position: 'absolute', left: 0, right: 0, height: screen, top: -(screen - height + top) }, { experimental_backgroundImage: LIGHT } as ViewStyle]} />
          </View>
        );
      })}
    </View>
  );
}
