import { LinearGradient } from 'expo-linear-gradient';
import { PixelRatio, View, useWindowDimensions, type ViewStyle } from 'react-native';

import { lightSlice } from '@/components/back-light';
import { useTheme } from '@/lib/theme';

/** Franjas de 1 pt: el paso de opacidad entre una y otra (menos de 2 %) ya no se ve. */
const STEP = 1;

/**
 * Passive transition behind fixed controls; scroll content supplies clearance.
 *
 * `lit` (oscuro, sobre la luz de atrás; Parco, 30 dic 2026): el fondo al que se desvanece lleva la misma luz, así abajo
 * no queda una placa negra encima del naranja. React Native no enmascara, así que va en franjas de 1 pt, cada una
 * con su pedazo de la luz y la opacidad que le toca, cortadas en píxeles enteros: sin encimarse ni dejar rendijas
 * (con 16 franjas se veían las rayas). Solo sirve pegado a la orilla de abajo de la pantalla (la barra de pestañas).
 */
export function BottomContentFade({ height, bottom = 0, inset = 0, lit = false }: { height: number; bottom?: number; inset?: number; lit?: boolean }) {
  const { theme } = useTheme();
  const { width: screenWidth, height: screen } = useWindowDimensions();
  const box = { position: 'absolute' as const, left: -inset, right: -inset, bottom, height };
  if (!lit) {
    return <LinearGradient pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      colors={[`${theme.bg}00`, theme.bg, theme.bg]} locations={[0, 0.65, 1]}
      style={box} />;
  }
  // El mismo desvanecido de siempre: de nada al fondo en el 65 % de arriba; el resto, lleno, en una sola pieza.
  const fadeEnd = PixelRatio.roundToNearestPixel(height * 0.65);
  const edges: number[] = [];
  for (let y = 0; y < fadeEnd; y += STEP) edges.push(PixelRatio.roundToNearestPixel(y));
  edges.push(fadeEnd);
  const origin = screen - height;
  const piece = (top: number, size: number, opacity: number, key: string | number) => (
    <View key={key} style={[{ position: 'absolute', left: 0, right: 0, top, height: size, opacity, backgroundColor: theme.bg },
      { experimental_backgroundImage: lightSlice(screenWidth, screen, origin + top) } as ViewStyle]} />
  );
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={box}>
      {edges.slice(0, -1).map((top, i) => piece(top, edges[i + 1] - top, ((top + edges[i + 1]) / 2) / fadeEnd, i))}
      {piece(fadeEnd, height - fadeEnd, 1, 'solid')}
    </View>
  );
}
