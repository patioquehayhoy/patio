import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { SHEET_SPRING } from '@/lib/sheet-motion';
import { useReduceMotion } from '@/lib/use-reduce-motion';

// Un número que rueda cifra por cifra al cambiar, como `contentTransition(.numericText())` de iOS
// y los tableros de @divan_raj (Parco, 27 dic 2026; docs/design/hoy-tablero-2026-12-27/animacion.html).
// Cada cifra es una tira del 0 al 9 que se corre hasta la suya con el resorte de las hojas; las
// cifras se alinean a la derecha, así 86 → 451 rueda las unidades y las decenas y la nueva entra
// desde el 0. Con Reducir movimiento, cambia en su lugar. VoiceOver oye el número entero.

const DIGITS = '0123456789';

function Digit({ value, lineHeight, style, still }: { value: number; lineHeight: number; style: StyleProp<TextStyle>; still: boolean }) {
  const shift = useRef(new Animated.Value(-value * lineHeight)).current;
  useEffect(() => {
    const to = -value * lineHeight;
    if (still) { shift.setValue(to); return; }
    Animated.spring(shift, { ...SHEET_SPRING, toValue: to }).start();
  }, [value, lineHeight, still, shift]);
  return (
    <View style={{ height: lineHeight, overflow: 'hidden' }}>
      <Animated.View style={{ transform: [{ translateY: shift }] }}>
        {[...DIGITS].map((digit) => <Text key={digit} style={[style, { fontSize: StyleSheet.flatten(style)?.fontSize, lineHeight, height: lineHeight }]} maxFontSizeMultiplier={1}>{digit}</Text>)}
      </Animated.View>
    </View>
  );
}

export function RollingNumber({ value, style, lineHeight }: { value: number; style: StyleProp<TextStyle>; lineHeight: number }) {
  const still = useReduceMotion();
  const text = value.toLocaleString('es-MX');
  const chars = [...text];
  // Llave desde la derecha: la cifra de las unidades es siempre la misma vista y rueda.
  return (
    <View style={s.row} accessible accessibilityLabel={text}>
      {chars.map((char, index) => {
        const key = chars.length - index;
        return /[0-9]/.test(char)
          ? <Digit key={`d${key}`} value={Number(char)} lineHeight={lineHeight} style={style} still={still} />
          : <Text key={`s${key}`} style={[style, { fontSize: StyleSheet.flatten(style)?.fontSize, lineHeight }]} maxFontSizeMultiplier={1}>{char}</Text>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row' },
});
