import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { Motion } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';

// Dos toques en una foto dan «me gusta» y salta el corazón, como en Instagram. Uno solo en
// toda la app: las fotos de los platillos, el aviso especial y las publicaciones de un perfil.
export const DOUBLE_TAP_MS = 280;

export function useLikeBurst() {
  const burst = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  const show = () => {
    burst.setValue(0);
    Animated.sequence([
      // Reducir movimiento: sin rebote; el corazón se desvanece dentro y fuera.
      reduce
        ? Animated.timing(burst, { toValue: 1, duration: Motion.ms, useNativeDriver: true })
        : Animated.spring(burst, { toValue: 1, stiffness: 320, damping: 14, mass: 0.6, useNativeDriver: true }),
      Animated.timing(burst, { toValue: 0, duration: Motion.ms, delay: 260, useNativeDriver: true }),
    ]).start();
  };
  return { burst, show };
}

/** Un toque no hace nada; el segundo dentro de 280 ms llama a `onDouble`. */
export function useDoubleTap(onDouble: () => void) {
  const last = useRef(0);
  return () => {
    const now = Date.now();
    if (now - last.current < DOUBLE_TAP_MS) { last.current = 0; onDouble(); return; }
    last.current = now;
  };
}

/** El corazón blanco grande, encima de la foto (su contenedor lo centra). */
export function LikeBurst({ burst }: { burst: Animated.Value }) {
  const reduce = useReduceMotion();
  return (
    <Animated.View
      pointerEvents="none"
      style={[s.burst, { opacity: burst, transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [reduce ? 1 : 0.6, 1] }) }] }]}>
      <Ionicons name="heart" size={72} color="#FFFFFF" />
    </Animated.View>
  );
}

const s = StyleSheet.create({
  burst: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
