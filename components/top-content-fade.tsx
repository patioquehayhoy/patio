import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { cloneElement, isValidElement, useEffect, useRef, type ReactElement, type Ref } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, View, type RefreshControlProps, type ScrollViewProps } from 'react-native';

import { Motion, useTheme } from '@/lib/theme';
import { useScrollEdges } from '@/lib/use-scroll-edges';

/**
 * Lo que sube se desvanece bajo la barra de arriba, en vez de cortarse en una orilla (Parco, 30 dic 2026:
 * «no como una placa»). Es el borde de desplazamiento suave de iOS 26 (HIG, «Scroll views»: scroll edge effect),
 * sin desenfoque: 24 del fondo a nada. Solo aparece cuando ya hay algo arriba (`visible`, de `useScrollEdges`),
 * así lo primero de la pantalla nunca se tapa. Va encima del `ScrollView`, en la misma vista que lo contiene.
 */
export function TopContentFade({ visible, height = FADE, solid = 0, color, scrollY, rest = 0, blur = false }: {
  visible: boolean; height?: number; solid?: number; color?: string;
  /** Lo desplazado (contentOffset.y) y su valor en reposo: con ellos el desvanecido crece con el dedo, sin prenderse. */
  scrollY?: Animated.Value; rest?: number;
  /** A prueba (Parco, 31 dic 2026, «Instagram blurea la parte de arriba»): una franja desenfocada bajo la hora, que
   * crece con el dedo. Pareja, porque React Native no desenfoca en degradado sin un módulo nativo; el desvanecido de
   * encima disimula dónde acaba. */
  blur?: boolean;
}) {
  const { theme } = useTheme();
  const bg = color ?? theme.bg;
  const shown = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (scrollY) return;
    Animated.timing(shown, { toValue: visible ? 1 : 0, duration: Motion.ms, useNativeDriver: true }).start();
  }, [visible, shown, scrollY]);
  // Con el dedo (QA de Parco, 31 dic 2026: «se ve que se prende»): de nada a lleno en los primeros 32 que subes,
  // como el borde de iOS 26, que sigue a lo desplazado y no tiene tiempo propio.
  const opacity = scrollY ? scrollY.interpolate({ inputRange: [rest, rest + RAMP], outputRange: [0, 1], extrapolate: 'clamp' }) : shown;
  const glass = theme.isDark ? 16 : 20;
  const intensity = blur && scrollY ? scrollY.interpolate({ inputRange: [rest, rest + RAMP], outputRange: [0, glass], extrapolate: 'clamp' }) : glass;
  return (
    <>
    {blur && (
      <AnimatedBlur pointerEvents="none" intensity={intensity} tint={theme.isDark ? 'dark' : 'light'}
        style={[s.fade, { height: Math.max(solid, 0) + BLUR_BELOW }]} />
    )}
    <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.fade, { height, opacity }]}>
      {/* Cubre la hora y lo que sigue, y se apaga con la misma curva que el de la barra de abajo. */}
      <LinearGradient colors={EASED.map((a) => `${bg}${Math.round(a * 255).toString(16).padStart(2, '0')}`) as [string, string, ...string[]]} locations={EASED_AT} style={StyleSheet.absoluteFill} />
    </Animated.View>
    </>
  );
}

// El mismo largo que el desvanecido de la barra de abajo (lo que se apaga de `BottomContentFade`: 65 % de 56 + 38 + 16),
// al revés (Parco, 30 dic 2026: «ese mismo fade de abajo solamente hay que ponerlo arriba»). Arriba la luz ya no llega,
// así que basta el fondo.
const FADE = 72;
const RAMP = 32;
// La franja desenfocada pasa 24 de la hora (o del título que flota): ahí el desvanecido ya va a la mitad.
const BLUR_BELOW = 24;
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

// La misma curva que abajo (smootherstep, de lleno a nada en todo el alto, sin parte lisa): con la rampa recta se
// sentía dónde acababa la hora y dónde acababa el desvanecido (Parco, 30 dic 2026). 17 pasos; entre ellos, recto.
const EASED_AT = Array.from({ length: 17 }, (_, i) => i / 16) as [number, number, ...number[]];
const EASED = EASED_AT.map((t) => 1 - t * t * t * (t * (t * 6 - 15) + 10));

const s = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, top: 0 },
  wrap: { flex: 1 },
});

/**
 * Un `ScrollView` que ya trae su orilla de arriba suave: la pantalla solo cambia la etiqueta. Recibe y pasa todo
 * lo del `ScrollView`; sus `onScroll`, `onLayout` y `onContentSizeChange` se siguen llamando.
 *
 * `top` (la barra de estado, en pantallas sin barra de arriba como Hoy y Menús): lo que se desliza sube hasta la
 * orilla del teléfono, por detrás de la hora, como la ficha, y el desvanecido empieza desde arriba (Parco, 30 dic
 * 2026: «que no se corte… que inicie desde arriba el fade»). La pantalla deja su `paddingTop` y aquí se descuenta.
 */
export function FadeScrollView({ ref, onScroll, onLayout, onContentSizeChange, style, top = 0, under = 0, color, blur = false, refreshControl, contentContainerStyle, ...props }: ScrollViewProps & { ref?: Ref<ScrollView>; top?: number; under?: number; color?: string; blur?: boolean }) {
  // `color`: el fondo al que se desvanece, si la pantalla no usa el del tema (la bienvenida y el manifiesto, siempre oscuros).
  // `under`: el alto de una barra de título que flota encima (Ajustes, a prueba): la lista también pasa por detrás de
  // ella y el desvanecido le corre por debajo, sin orilla.
  const edges = useScrollEdges();
  const inset = top + under;
  const ios = Platform.OS === 'ios';
  // Empieza donde descansa la lista (en iOS, −inset): con 0, antes del primer desplazamiento el desvanecido ya se veía
  // entero, sucio arriba sin haber bajado (QA de Parco, 31 dic 2026).
  const scrollY = useRef(new Animated.Value(inset && ios ? -inset : 0)).current;
  // iOS: con `flexGrow`, el contenido llena todo el alto y el inset se le sumaba: una pantalla corta se podía subir
  // hasta el hueco y lo centrado (un vacío) quedaba bajo. Se le quita ese alto abajo.
  const grow = inset && ios && Boolean(StyleSheet.flatten(contentContainerStyle)?.flexGrow);
  const refresh = inset && !ios && isValidElement(refreshControl)
    ? cloneElement(refreshControl as ReactElement<RefreshControlProps>, { progressViewOffset: inset })
    : refreshControl;
  return (
    <View style={[s.wrap, top ? { marginTop: -top } : null, style]}>
      <ScrollView
        {...props}
        ref={ref}
        style={s.wrap}
        refreshControl={refresh}
        // iOS: el aire va como inset, así la rueda de jalar sale abajo de la hora y no detrás del desvanecido.
        contentInset={inset && ios ? { top: inset } : undefined}
        contentOffset={inset && ios ? { x: 0, y: -inset } : undefined}
        scrollIndicatorInsets={inset ? { top: inset } : undefined}
        automaticallyAdjustContentInsets={false}
        contentContainerStyle={[contentContainerStyle, inset && !ios ? { paddingTop: (StyleSheet.flatten(contentContainerStyle)?.paddingTop as number ?? 0) + inset } : null, grow ? { marginBottom: inset } : null]}
        scrollEventThrottle={props.scrollEventThrottle ?? 16}
        onScroll={(event) => { scrollY.setValue(event.nativeEvent.contentOffset.y); edges.onScroll(event); onScroll?.(event); }}
        onLayout={(event) => { edges.onLayout(event); onLayout?.(event); }}
        onContentSizeChange={(width, height) => { edges.onContentSizeChange(width, height); onContentSizeChange?.(width, height); }}
      />
      <TopContentFade visible={edges.top} height={top + FADE} solid={top} color={color} scrollY={scrollY} rest={inset && ios ? -inset : 0} blur={blur} />
    </View>
  );
}
