import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBackLight } from '@/components/back-light';
import { Layout, useTheme } from '@/lib/theme';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';

/**
 * La barra fija de abajo con la acción de la pantalla: Enviar un aviso o una promoción, Usar
 * código, Guardar un lugar o una foto, Publicar reseña (Parco, 21 dic 2026: «no me gusta cómo se
 * corta»). La lista se desplaza hasta su orilla, que lleva el filo de toda barra fija (CLAUDE.md,
 * «Líneas y separadores»): lo que no cabe se corta en esa orilla y no en el aire.
 * Adentro, 12 arriba del botón y 16 abajo, sobre el teclado o el área segura.
 * Va en su lugar, abajo de la lista y nunca encima (la lista termina a 24, `Layout.section`): lo
 * último se ve completo con cualquier tamaño de letra, y con el teclado abierto la sube el
 * `KeyboardAvoidingView` de la pantalla.
 */
export function ActionBar({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  // Sobre la luz de atrás la barra no pinta fondo, o taparía lo más fuerte de la luz.
  const lit = useBackLight();
  const insets = useSafeAreaInsets();
  const { keyboardVisible } = useSheetKeyboard();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: lit ? undefined : theme.bg, borderTopColor: theme.border, paddingBottom: keyboardVisible ? Layout.screen : insets.bottom + Layout.screen },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingTop: 12, paddingHorizontal: Layout.screen, borderTopWidth: StyleSheet.hairlineWidth },
});
