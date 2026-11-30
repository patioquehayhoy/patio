import { StyleSheet, View } from 'react-native';

import { floatingEdge } from '@/lib/surface-styles';
import { Radius, useTheme } from '@/lib/theme';

/**
 * El contorno de lo que flota, encima del vidrio y sin mover nada: hojas (`sheet`, sin
 * orilla de abajo), menús, barra de pestañas y avisos. Va al final, sobre el contenido.
 */
export function Edge({ radius = Radius.card, sheet = false }: { radius?: number; sheet?: boolean }) {
  const { theme } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderCurve: 'continuous' },
        floatingEdge(theme),
        sheet ? { borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderBottomWidth: 0 } : { borderRadius: radius },
      ]}
    />
  );
}
