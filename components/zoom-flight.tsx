import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';

import { SHEET_SPRING } from '@/lib/sheet-motion';
import { Motion } from '@/lib/theme';
import type { ZoomRect } from '@/lib/zoom-transition';

/** Una foto que vuela entre su cuadro (`from`) y su lugar en la pantalla abierta (`to`). */
export type Flight = { uri: string; from: ZoomRect; to: ZoomRect };

/** Reducir movimiento (Ajustes › Accesibilidad): el zoom se cambia por un desvanecido, como pide Apple. */
export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduce(value); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { active = false; sub.remove(); };
  }, []);
  return reduce;
}

/**
 * La transición zoom de una pantalla que se abre desde un cuadro (lib/zoom-transition.ts).
 * `progress`: 0 es el cuadro; 1, la pantalla abierta. La foto vuela con el resorte de toda la
 * app (lib/sheet-motion: Apple no publica los tiempos del zoom); lo demás (el fondo y el resto
 * de la pantalla) aparece con `progress`. Sin foto o con Reducir movimiento, solo se desvanece
 * en 200 ms.
 */
export function useZoomFlight() {
  const progress = useRef(new Animated.Value(0)).current;
  const [flight, setFlight] = useState<Flight | null>(null);
  const reduceMotion = useReduceMotion();
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  const run = (toValue: 0 | 1, next: Flight | null) => new Promise<void>((done) => {
    const fly = !!next && !reduceRef.current;
    setFlight(fly ? next : null);
    const animation = fly
      ? Animated.spring(progress, { toValue, ...SHEET_SPRING })
      : Animated.timing(progress, { toValue, duration: Motion.ms, useNativeDriver: true });
    // Una pintada para que la foto ya esté en su cuadro antes de moverse.
    requestAnimationFrame(() => animation.start(() => done()));
  });

  return {
    progress,
    flight,
    /** Abre: del cuadro a la pantalla. */
    open: (next: Flight | null) => run(1, next),
    /** Cierra: de la pantalla a su cuadro. */
    close: (next: Flight | null) => run(0, next),
    /** Ya llegó: la foto de la pantalla toma su lugar. */
    land: () => setFlight(null),
  };
}

/**
 * La foto en vuelo, encima de todo. El marco cambia de tamaño con la escala (sin repintar) y
 * la foto de adentro se compensa para no deformarse: siempre llena el marco, como en su cuadro.
 */
export function ZoomFlight({ flight, progress }: { flight: Flight | null; progress: Animated.Value }) {
  if (!flight) return null;
  const { from, to, uri } = flight;
  const sx = from.width / to.width;
  const sy = from.height / to.height;
  const scaleX = progress.interpolate({ inputRange: [0, 1], outputRange: [sx, 1] });
  const scaleY = progress.interpolate({ inputRange: [0, 1], outputRange: [sy, 1] });
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [from.x + from.width / 2 - (to.x + to.width / 2), 0] });
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [from.y + from.height / 2 - (to.y + to.height / 2), 0] });
  // Manda el lado que más crece; el otro se estira adentro lo mismo (y el marco lo recorta).
  const inner = sy >= sx
    ? { transform: [{ scaleX: Animated.divide(scaleY, scaleX) }] }
    : { transform: [{ scaleY: Animated.divide(scaleX, scaleY) }] };
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[s.frame, { left: to.x, top: to.y, width: to.width, height: to.height, transform: [{ translateX }, { translateY }, { scaleX }, { scaleY }] }]}>
        <Animated.View style={[StyleSheet.absoluteFill, inner]}>
          <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" accessibilityIgnoresInvertColors />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  frame: { position: 'absolute', overflow: 'hidden' },
});
