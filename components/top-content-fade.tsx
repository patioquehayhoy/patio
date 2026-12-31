import { LinearGradient } from 'expo-linear-gradient';
import { cloneElement, isValidElement, useEffect, useMemo, useRef, type ReactElement } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, View, type RefreshControlProps, type ScrollViewProps } from 'react-native';

import { Motion, useTheme } from '@/lib/theme';
import { useScrollEdges } from '@/lib/use-scroll-edges';

/**
 * Lo que sube se desvanece bajo la barra de arriba, en vez de cortarse en una orilla (Parco, 30 dic 2026:
 * «no como una placa»). Es el borde de desplazamiento suave de iOS 26 (HIG, «Scroll views»: scroll edge effect),
 * sin desenfoque: del fondo a nada en 32 (40 bajo la hora), con curva. Solo aparece cuando ya hay algo arriba (`visible`, de `useScrollEdges`),
 * así lo primero de la pantalla nunca se tapa. Va encima del `ScrollView`, en la misma vista que lo contiene.
 */
export function TopContentFade({ visible, height = 24, solid = 0 }: { visible: boolean; height?: number; solid?: number }) {
  const { theme } = useTheme();
  const shown = useRef(new Animated.Value(0)).current;
  const stops = useMemo(() => fadeStops(theme.bg, height, solid), [theme.bg, height, solid]);
  useEffect(() => {
    Animated.timing(shown, { toValue: visible ? 1 : 0, duration: Motion.ms, useNativeDriver: true }).start();
  }, [visible, shown]);
  return (
    <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.fade, { height, opacity: shown }]}>
      {/* Con `solid` (la barra de estado), el fondo cubre la hora y de ahí se apaga en pasos con curva: sin orilla. */}
      <LinearGradient colors={stops.colors} locations={stops.locations} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

// Del fondo a nada en diez pasos con curva (easing gradient): con dos colores se ve la franja donde empieza y acaba.
// Lo de `solid` (la hora) va lleno; de ahí se apaga.
const ease = (t: number) => 1 - (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function fadeStops(bg: string, height: number, solid: number) {
  const colors: string[] = [];
  const locations: number[] = [];
  if (solid) { colors.push(bg); locations.push(0); }
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    colors.push(`${bg}${Math.round(ease(t) * 255).toString(16).padStart(2, '0')}`);
    locations.push((solid + (height - solid) * t) / height);
  }
  return { colors: colors as [string, string, ...string[]], locations: locations as [number, number, ...number[]] };
}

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
export function FadeScrollView({ onScroll, onLayout, onContentSizeChange, style, top = 0, refreshControl, contentContainerStyle, ...props }: ScrollViewProps & { top?: number }) {
  const edges = useScrollEdges();
  const ios = Platform.OS === 'ios';
  const refresh = top && !ios && isValidElement(refreshControl)
    ? cloneElement(refreshControl as ReactElement<RefreshControlProps>, { progressViewOffset: top })
    : refreshControl;
  return (
    <View style={[s.wrap, top ? { marginTop: -top } : null, style]}>
      <ScrollView
        {...props}
        style={s.wrap}
        refreshControl={refresh}
        // iOS: el aire va como inset, así la rueda de jalar sale abajo de la hora y no detrás del desvanecido.
        contentInset={top && ios ? { top } : undefined}
        contentOffset={top && ios ? { x: 0, y: -top } : undefined}
        scrollIndicatorInsets={top ? { top } : undefined}
        automaticallyAdjustContentInsets={false}
        contentContainerStyle={[contentContainerStyle, top && !ios ? { paddingTop: (StyleSheet.flatten(contentContainerStyle)?.paddingTop as number ?? 0) + top } : null]}
        scrollEventThrottle={props.scrollEventThrottle ?? 16}
        onScroll={(event) => { edges.onScroll(event); onScroll?.(event); }}
        onLayout={(event) => { edges.onLayout(event); onLayout?.(event); }}
        onContentSizeChange={(width, height) => { edges.onContentSizeChange(width, height); onContentSizeChange?.(width, height); }}
      />
      <TopContentFade visible={edges.top} height={top ? top + 40 : 32} solid={top} />
    </View>
  );
}
