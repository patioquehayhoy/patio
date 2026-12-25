import { StyleSheet, View } from 'react-native';

import { floatingEdge } from '@/lib/surface-styles';
import { Radius, useTheme } from '@/lib/theme';

/**
 * El contorno de lo que flota, encima del vidrio y sin mover nada: hojas (`sheet`, sin
 * orilla de abajo), menús, barra de pestañas, avisos y círculos de vidrio. Va al final, sobre el
 * contenido, nunca en la vista que recorta el vidrio: ahí el vidrio queda a 1 de la orilla (la
 * vista acomoda a sus hijos adentro de su contorno) y se ve cortado (QA de Parco, 22 dic 2026).
 * `round`: círculo o cápsula, con la curva del círculo, como lo que recorta. `onPhoto`: el del
 * vidrio transparente sobre una foto, blanco y de 1 pt en claro y en oscuro (`CLEAR_GLASS`).
 */
export function Edge({ radius = Radius.card, sheet = false, round = false, onPhoto = false }: { radius?: number; sheet?: boolean; round?: boolean; onPhoto?: boolean }) {
  const { theme } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderCurve: round ? 'circular' : 'continuous' },
        floatingEdge(theme, onPhoto),
        sheet ? { borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderBottomWidth: 0 } : { borderRadius: radius },
      ]}
    />
  );
}
