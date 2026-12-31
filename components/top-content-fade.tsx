import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';

import { Motion, useTheme } from '@/lib/theme';
import { useScrollEdges } from '@/lib/use-scroll-edges';

/**
 * Lo que sube se desvanece bajo la barra de arriba, en vez de cortarse en una orilla (Parco, 30 dic 2026:
 * «no como una placa»). Es el borde de desplazamiento suave de iOS 26 (HIG, «Scroll views»: scroll edge effect),
 * sin desenfoque: 24 del fondo a nada. Solo aparece cuando ya hay algo arriba (`visible`, de `useScrollEdges`),
 * así lo primero de la pantalla nunca se tapa. Va encima del `ScrollView`, en la misma vista que lo contiene.
 */
export function TopContentFade({ visible, height = 24 }: { visible: boolean; height?: number }) {
  const { theme } = useTheme();
  const shown = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(shown, { toValue: visible ? 1 : 0, duration: Motion.ms, useNativeDriver: true }).start();
  }, [visible, shown]);
  return (
    <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[s.fade, { height, opacity: shown }]}>
      <LinearGradient colors={[theme.bg, `${theme.bg}00`]} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const s = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, top: 0 },
  wrap: { flex: 1 },
});

/**
 * Un `ScrollView` que ya trae su orilla de arriba suave: la pantalla solo cambia la etiqueta. Recibe y pasa todo
 * lo del `ScrollView`; sus `onScroll`, `onLayout` y `onContentSizeChange` se siguen llamando.
 */
export function FadeScrollView({ onScroll, onLayout, onContentSizeChange, style, ...props }: ScrollViewProps) {
  const edges = useScrollEdges();
  return (
    <View style={[s.wrap, style]}>
      <ScrollView
        {...props}
        style={s.wrap}
        scrollEventThrottle={props.scrollEventThrottle ?? 16}
        onScroll={(event) => { edges.onScroll(event); onScroll?.(event); }}
        onLayout={(event) => { edges.onLayout(event); onLayout?.(event); }}
        onContentSizeChange={(width, height) => { edges.onContentSizeChange(width, height); onContentSizeChange?.(width, height); }}
      />
      <TopContentFade visible={edges.top} />
    </View>
  );
}
