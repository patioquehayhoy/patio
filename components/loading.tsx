import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Shine } from '@/components/placeholder';
import { Layout, Motion } from '@/lib/theme';

/**
 * Cargar una pantalla (Parco, 22 dic 2026; «Cargar» en el sistema). Abre completa: si lo que
 * falta llega en menos de medio segundo (`Motion.wait`), no se ve nada en medio y luego todo de
 * una vez. Si tarda más, aparece en 200 ms la forma de lo que viene (`shape`, de
 * `components/placeholder`) con su luz, y lo que llega la reemplaza de una vez. Ninguna pantalla
 * se queda con una rueda sola: la rueda va en lo que tocaste (`components/busy`).
 *
 * Apple (HIG, Loading): «Show something as soon as possible… placeholder text, graphics, or
 * animations as content loads»; Progress indicators: «Avoid vague terms like loading»: aquí no
 * se escribe nada y VoiceOver dice qué se carga (`label`) y que está ocupado.
 *
 * `since`: desde cuándo espera, si la misma espera pasa por dos lugares (la ficha, mientras
 * llega y mientras se acomoda): así la forma no se apaga y se vuelve a prender. `top`: lo que
 * mide lo de arriba cuando la pantalla todavía no lo dibuja.
 */
export function Loading({ label, shape, since, top = 0, style }: { label: string; shape: ReactNode; since?: number; top?: number; style?: StyleProp<ViewStyle> }) {
  const start = useRef(since ?? Date.now()).current;
  const late = Date.now() - start >= Motion.wait;
  const [shown, setShown] = useState(late);
  const opacity = useRef(new Animated.Value(late ? 1 : 0)).current;
  useEffect(() => {
    if (shown) return;
    const timer = setTimeout(() => {
      setShown(true);
      Animated.timing(opacity, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
    }, Math.max(0, start + Motion.wait - Date.now()));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={[s.wait, { marginTop: top }, style]} pointerEvents="none" accessible accessibilityLabel={label} accessibilityState={{ busy: true }}>
      {shown && (
        <Animated.View style={{ opacity }}>
          <Shine>{shape}</Shine>
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  // Aunque todavía no se vea nada, VoiceOver la encuentra.
  wait: { minHeight: Layout.tile },
});
