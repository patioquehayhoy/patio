import { router } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, BackHandler, PanResponder, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Edge } from '@/components/edge';
import { EDGE_BACK, SHEET_SPRING, ZOOM_SPRING } from '@/lib/sheet-motion';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { Motion, Radius, useTheme } from '@/lib/theme';

// Lo que se abre desde una persona o una lista (su perfil, sus seguidores, una lista) entra
// desde la derecha y regresa con «‹» o deslizando desde la orilla izquierda, como Instagram y
// iOS (Parco, 3 dic 2026: «algo así de simple, que no sea tan invasivo»). Antes subía desde
// abajo como una hoja y traía «‹»: dos señales contrarias y sin deslizar para regresar.
// La ficha sí sube desde abajo, encima del mapa (como Apple Maps). Estas rutas son
// transparentes (app/_layout) para quedar encima de la ficha; el deslizamiento lo dibuja esta
// pieza con el resorte por defecto de Apple (`ZOOM_SPRING`: 0.5 s, sin rebote; Apple no
// publica el de su navegación). Con Reducir movimiento, aparece y se va en 200 ms.
// Mientras se mueve (entra, se va o sigue al dedo) lleva las esquinas del teléfono y el contorno de
// lo que flota, como el panel de Claude (Parco, 25 dic 2026, opción B de
// `docs/design/deslizar-de-lado-2026-12-25.png`): en oscuro, la sombra sola no se veía y no había
// división. Quieta, vuelve a ser recta y llena el teléfono. El contorno aparece al despegarse y se
// desvanece en el último décimo del camino, y el resorte se da por terminado a menos de un punto de
// su lugar: el de Apple tardaba 0.82 s en terminar y desde 0.66 ya se veía en su lugar, así que el
// contorno se quedaba en la orilla y luego se quitaba de golpe (QA de Parco, 25 dic 2026). Al soltar,
// sigue con la velocidad del dedo, como iOS.

const PushBack = createContext<(() => void) | null>(null);

/** Regresar con el deslizamiento (la «‹» de la pantalla). Fuera de `PushScreen`, null. */
export function usePushBack() {
  return useContext(PushBack);
}

/** A dónde va «‹» si se abrió directo (un enlace) y no hay a dónde regresar. */
const HOME = '/explorar';

/**
 * `fromLeft`: entra desde la izquierda, como la pantalla a la que regresas en iOS. Es la de
 * «‹» en el Mapa con alguien: regresa a su perfil (Parco, 25 dic 2026: entrar desde la derecha
 * se sentía raro). Ya en su lugar, se va como todas, hacia la derecha.
 */
export function PushScreen({ children, fromLeft = false }: { children: ReactNode; fromLeft?: boolean }) {
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  // Abierta desde otra pantalla, entra deslizando; desde un enlace, ya está ahí.
  const from = useRef(router.canGoBack()).current;
  // 0: afuera, a la derecha; 1: en su lugar.
  const progress = useRef(new Animated.Value(from ? 0 : 1)).current;
  const reduce = useRef(false);
  const fade = useRef(new Animated.Value(1)).current;
  const leaving = useRef(false);
  const [entering, setEntering] = useState(fromLeft);
  // Fuera de su lugar: esquinas y contorno. Entra moviéndose si se abrió desde otra pantalla.
  const [moving, setMoving] = useState(from);
  // Terminado a menos de un punto y casi quieta (20 pt/s): nada se queda esperando lo que no se ve.
  const rest = useMemo(() => ({ restDisplacementThreshold: 1 / width, restSpeedThreshold: 20 / width }), [width]);

  useEffect(() => {
    if (!from) return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((value) => {
      if (!active) return;
      reduce.current = value;
      if (value) {
        setEntering(false);
        setMoving(false);
        progress.setValue(1);
        fade.setValue(0);
        Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
      } else {
        Animated.spring(progress, { toValue: 1, ...ZOOM_SPRING, ...rest }).start(() => { setEntering(false); setMoving(false); });
      }
    });
    return () => { active = false; };
    // Entra una sola vez, al abrirse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, progress, fade]);

  /** Se va hacia la derecha; desde el dedo, con su velocidad (en unidades de `progress` por segundo). */
  const leave = useCallback((velocity = 0) => {
    if (leaving.current) return;
    leaving.current = true;
    const done = () => { if (router.canGoBack()) router.back(); else router.replace(HOME); };
    if (!from) { done(); return; }
    if (!reduce.current) setMoving(true);
    const animation = reduce.current
      ? Animated.timing(fade, { toValue: 0, duration: Motion.ms, useNativeDriver: true })
      : Animated.spring(progress, { toValue: 0, ...ZOOM_SPRING, ...rest, velocity });
    animation.start(done);
  }, [from, progress, fade, rest]);
  const back = useCallback(() => leave(), [leave]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => sub.remove();
  }, [back]);

  // Desde la orilla izquierda (iOS; en Android lo hace el gesto de atrás del sistema): la
  // pantalla sigue al dedo y, al soltar, regresa o se queda.
  const settle = useCallback((velocity = 0) => {
    Animated.spring(progress, { toValue: 1, ...SHEET_SPRING, ...rest, velocity }).start(({ finished }) => { if (finished) setMoving(false); });
  }, [progress, rest]);
  const edge = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_event, gesture) => Platform.OS === 'ios' && !leaving.current
      && gesture.x0 <= EDGE_BACK.edge && gesture.dx > 8 && gesture.dx > Math.abs(gesture.dy) * 1.5,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { progress.stopAnimation(); setMoving(true); },
    onPanResponderMove: (_event, gesture) => progress.setValue(1 - Math.min(1, Math.max(0, gesture.dx) / width)),
    onPanResponderRelease: (_event, gesture) => {
      // El dedo va en puntos por milisegundo; `progress` baja cuando la pantalla va a la derecha.
      const velocity = -(gesture.vx * 1000) / width;
      if (gesture.dx > width * EDGE_BACK.distance || gesture.vx > EDGE_BACK.velocity) leave(velocity);
      else settle(velocity);
    },
    onPanResponderTerminate: () => settle(),
  }), [leave, progress, settle, width]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [entering ? -width : width, 0], extrapolate: 'clamp' });
  const contour = progress.interpolate({ inputRange: [0, 0.9, 1], outputRange: [1, 1, 0], extrapolate: 'clamp' });
  return (
    <PushBack.Provider value={back}>
      <View style={s.root} pointerEvents="box-none">
        <Animated.View style={[s.page, floatingSurfaceShadow(theme.isDark), moving && s.corners, { backgroundColor: theme.bg, opacity: fade, transform: [{ translateX }] }]} {...edge.panHandlers}>
          {/* Moviéndose, lo de adentro se recorta en las esquinas; el contorno va encima y la sombra,
              afuera (la vista de afuera no recorta). Quieta, nada se recorta, como antes. */}
          <View style={[s.page, moving && s.corners, moving && s.clip]}>{children}</View>
          {moving && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: contour }]}><Edge radius={Radius.phone} /></Animated.View>}
        </Animated.View>
      </View>
    </PushBack.Provider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  page: { flex: 1 },
  corners: { borderRadius: Radius.phone, borderCurve: 'continuous' },
  clip: { overflow: 'hidden' },
});
