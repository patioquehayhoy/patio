import { router } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, BackHandler, PanResponder, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { EDGE_BACK, SHEET_SPRING, ZOOM_SPRING } from '@/lib/sheet-motion';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { Motion, useTheme } from '@/lib/theme';

// Lo que se abre desde una persona o una lista (su perfil, sus seguidores, una lista) entra
// desde la derecha y regresa con «‹» o deslizando desde la orilla izquierda, como Instagram y
// iOS (Parco, 3 dic 2026: «algo así de simple, que no sea tan invasivo»). Antes subía desde
// abajo como una hoja y traía «‹»: dos señales contrarias y sin deslizar para regresar.
// La ficha sí sube desde abajo, encima del mapa (como Apple Maps). Estas rutas son
// transparentes (app/_layout) para quedar encima de la ficha; el deslizamiento lo dibuja esta
// pieza con el resorte por defecto de Apple (`ZOOM_SPRING`: 0.5 s, sin rebote; Apple no
// publica el de su navegación). Con Reducir movimiento, aparece y se va en 200 ms.

const PushBack = createContext<(() => void) | null>(null);

/** Regresar con el deslizamiento (la «‹» de la pantalla). Fuera de `PushScreen`, null. */
export function usePushBack() {
  return useContext(PushBack);
}

/** A dónde va «‹» si se abrió directo (un enlace) y no hay a dónde regresar. */
const HOME = '/explorar';

export function PushScreen({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  // Abierta desde otra pantalla, entra deslizando; desde un enlace, ya está ahí.
  const from = useRef(router.canGoBack()).current;
  // 0: afuera, a la derecha; 1: en su lugar.
  const progress = useRef(new Animated.Value(from ? 0 : 1)).current;
  const reduce = useRef(false);
  const fade = useRef(new Animated.Value(1)).current;
  const leaving = useRef(false);

  useEffect(() => {
    if (!from) return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((value) => {
      if (!active) return;
      reduce.current = value;
      if (value) {
        progress.setValue(1);
        fade.setValue(0);
        Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
      } else {
        Animated.spring(progress, { toValue: 1, ...ZOOM_SPRING }).start();
      }
    });
    return () => { active = false; };
  }, [from, progress, fade]);

  const back = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    const done = () => { if (router.canGoBack()) router.back(); else router.replace(HOME); };
    if (!from) { done(); return; }
    const animation = reduce.current
      ? Animated.timing(fade, { toValue: 0, duration: Motion.ms, useNativeDriver: true })
      : Animated.spring(progress, { toValue: 0, ...ZOOM_SPRING });
    animation.start(done);
  }, [from, progress, fade]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => sub.remove();
  }, [back]);

  // Desde la orilla izquierda (iOS; en Android lo hace el gesto de atrás del sistema): la
  // pantalla sigue al dedo y, al soltar, regresa o se queda.
  const edge = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, gesture) => Platform.OS === 'ios' && !leaving.current
      && gesture.x0 <= EDGE_BACK.edge && gesture.dx > 8 && gesture.dx > Math.abs(gesture.dy) * 1.5,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => progress.stopAnimation(),
    onPanResponderMove: (_event, gesture) => progress.setValue(1 - Math.min(1, Math.max(0, gesture.dx) / width)),
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dx > width * EDGE_BACK.distance || gesture.vx > EDGE_BACK.velocity) back();
      else Animated.spring(progress, { toValue: 1, ...SHEET_SPRING }).start();
    },
    onPanResponderTerminate: () => Animated.spring(progress, { toValue: 1, ...SHEET_SPRING }).start(),
  }), [back, progress, width]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [width, 0], extrapolate: 'clamp' });
  return (
    <PushBack.Provider value={back}>
      <View style={s.root} pointerEvents="box-none">
        <Animated.View style={[s.page, floatingSurfaceShadow(theme.isDark), { backgroundColor: theme.bg, opacity: fade, transform: [{ translateX }] }]} {...edge.panHandlers}>
          {children}
        </Animated.View>
      </View>
    </PushBack.Provider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  page: { flex: 1 },
});
