import { LinearGradient } from 'expo-linear-gradient';
import { Animated, PixelRatio, View, useWindowDimensions, type ViewStyle } from 'react-native';

import { lightSlice, useGlow } from '@/components/back-light';
import { useTheme } from '@/lib/theme';

/** Franjas de 1 pt: el paso de opacidad entre una y otra (menos de 2 %) ya no se ve. */
const STEP = 1;
// Ken Perlin: sale y llega con pendiente y curvatura cero.
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * Passive transition behind fixed controls; scroll content supplies clearance.
 *
 * `lit` (oscuro, sobre la luz de atrás; Parco, 30 dic 2026): el fondo al que se desvanece lleva la misma luz, así abajo
 * no queda una placa negra encima del naranja. React Native no enmascara, así que va en franjas de 1 pt, cada una
 * con su pedazo de la luz y la opacidad que le toca, cortadas en píxeles enteros: sin encimarse ni dejar rendijas
 * (con 16 franjas se veían las rayas). Solo sirve pegado a la orilla de abajo de la pantalla (la barra de pestañas).
 */
export function BottomContentFade({ height, bottom = 0, inset = 0, lit = false, light }: { height: number; bottom?: number; inset?: number; lit?: boolean; light?: Animated.AnimatedInterpolation<number> }) {
  const { theme } = useTheme();
  const { width: screenWidth, height: screen } = useWindowDimensions();
  const glow = useGlow();
  const box = { position: 'absolute' as const, left: -inset, right: -inset, bottom, height };
  const plain = <LinearGradient pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    colors={[`${theme.bg}00`, theme.bg, theme.bg]} locations={[0, 0.65, 1]}
    style={box} />;
  if (!lit || !glow) return plain;
  // De nada a lleno en todo el alto y con curva (smootherstep): con una rampa recta que se quedaba llena en el último
  // 35 %, se sentían sus dos quiebres, arriba (a media fila) y abajo (a media barra). Así no hay dónde empieza ni dónde
  // acaba (QA de Parco, 30 dic 2026).
  const edges: number[] = [];
  for (let y = 0; y < height; y += STEP) edges.push(PixelRatio.roundToNearestPixel(y));
  edges.push(PixelRatio.roundToNearestPixel(height));
  const origin = screen - height;
  const piece = (top: number, size: number, opacity: number, key: string | number) => (
    <View key={key} style={[{ position: 'absolute', left: 0, right: 0, top, height: size, opacity, backgroundColor: theme.bg },
      { experimental_backgroundImage: lightSlice(screenWidth, screen, origin + top) } as ViewStyle]} />
  );
  const slices = <>{edges.slice(0, -1).map((top, i) => piece(top, edges[i + 1] - top, smoother(((top + edges[i + 1]) / 2) / height), i))}</>;
  // `light` (la ficha): la luz se prende y se apaga con lo que se desplazó; apagada, queda el desvanecido de siempre.
  if (light) {
    return (
      <>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: light.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>{plain}</Animated.View>
        <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[box, { opacity: light }]}>{slices}</Animated.View>
      </>
    );
  }
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={box}>{slices}</View>
  );
}
