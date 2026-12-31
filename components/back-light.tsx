import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View, useWindowDimensions, type ViewStyle } from 'react-native';

import { useGlow } from '@/lib/glow';
import { Motion, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';

// La luz de atrás (Parco, 30 dic 2026; «si no nos gusta nos regresamos»). Copiada de Mirra
// (mirra.co/evan, estilo computado): el punto más fuerte de la luz queda fuera de la pantalla,
// abajo, así nunca se ve el pico ni una orilla, y se apaga en cuatro pasos. Solo en oscuro; en claro
// no hay nada. Las cajas de adentro se vuelven vidrio para que la luz pase (`useBackLight` en
// `Group`) y el botón naranja lleva la misma luz por dentro (`Button`). Entra una vez al abrir, desde
// abajo, en un segundo; con «Reducir movimiento», un desvanecido de 200 ms sin moverse (Apple, HIG, Motion). Por ahora, en Hoy, Menús, Planes, Ajustes del negocio y al final de la ficha.

const LitContext = createContext(false);

/** ¿Esta pieza está encima de la luz de atrás? Solo es verdad en oscuro. */
export function useBackLight() {
  return useContext(LitContext);
}

// Mirra: radial-gradient(120% 90% at 50% 118%, .62 0%, .34 34%, .10 62%, 0 82%), con el naranja de Patio. Una sola
// luz, la de abajo: la segunda, arriba a la izquierda, se apagaba justo bajo la barra y la partía en dos (QA de Parco,
// 30 dic 2026). Se apaga en doce pasos con curva (easing gradients) para que no haga orilla ni escalones.
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const LIGHT_STOPS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return `rgba(255,106,61,${(0.5 * (1 - ease(t))).toFixed(3)}) ${(t * 86).toFixed(1)}%`;
}).join(', ');
export { useGlow };
export const LIGHT = `radial-gradient(140% 75% at 50% 115%, ${LIGHT_STOPS})`;

/**
 * La misma luz para un pedazo de la pantalla: `width` × `height` es la pantalla y `top`, dónde empieza el pedazo. Así
 * una vista chica dibuja justo la parte de la luz que le toca (el desvanecido de abajo).
 */
export function lightSlice(width: number, height: number, top: number) {
  return `radial-gradient(${(width * 1.4).toFixed(1)}px ${(height * 0.75).toFixed(1)}px at ${(width / 2).toFixed(1)}px ${(height * 1.15 - top).toFixed(1)}px, ${LIGHT_STOPS})`;
}

/**
 * `follow`: para lo que se desliza adentro de una tarjeta del fondo (la ficha tapa su foto con ella). La luz va adentro
 * de la tarjeta, detrás de lo suyo, y se corre con lo que se desplazó (`follow` = desplazamiento − dónde empieza la
 * tarjeta): así queda quieta en la pantalla, del alto de la pantalla, y nunca se corta donde acaba la tarjeta.
 */
/** `reveal` (0 a 1): cuánto se ve la luz, por ejemplo según lo que se desplazó (la ficha la prende al pasar el menú). */
export function BackLight({ children, follow, reveal }: { children: ReactNode; follow?: Animated.AnimatedInterpolation<number> | Animated.AnimatedSubtraction<number>; reveal?: Animated.AnimatedInterpolation<number> }) {
  const { height: screenHeight } = useWindowDimensions();
  const { theme } = useTheme();
  const glow = useGlow();
  const reduce = useReduceMotion();
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!theme.isDark || !glow) return;
    Animated.timing(rise, { toValue: 1, duration: reduce ? Motion.ms : Motion.ms * 5, useNativeDriver: true }).start();
  }, [theme.isDark, glow, reduce, rise]);
  const shift = useMemo(
    () => Animated.add(follow ?? 0, reduce ? 0 : rise.interpolate({ inputRange: [0, 1], outputRange: [48, 0] })),
    [follow, reduce, rise],
  );

  const shown = useMemo(() => (reveal ? Animated.multiply(rise, reveal) : rise), [reveal, rise]);

  // Apagada, el mismo envoltorio: así lo que flota arriba (`NavBar floating`) queda en el mismo lugar con y sin luz. Sin él,
  // con «Brillo» apagado la «‹» de Ajustes subía hasta la hora (QA de Parco, 31 dic 2026).
  if (!theme.isDark || !glow) return follow ? <>{children}</> : <View style={s.fill}>{children}</View>;
  return (
    <LitContext.Provider value={true}>
      <Animated.View
        pointerEvents="none"
        style={[follow ? [s.end, { height: screenHeight }] : s.light, {
          opacity: shown,
          transform: [{ translateY: shift }],
        }, { experimental_backgroundImage: LIGHT } as ViewStyle]}
      />
      {follow ? children : <View style={s.fill}>{children}</View>}
    </LitContext.Provider>
  );
}

const s = StyleSheet.create({
  light: { ...StyleSheet.absoluteFillObject },
  end: { position: 'absolute', left: 0, right: 0, top: 0 },
  fill: { flex: 1 },
});
