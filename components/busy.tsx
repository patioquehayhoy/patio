import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

/**
 * La espera dentro de cada pieza (Parco, 22 dic 2026, «Cargar» en el sistema). Apple (HIG,
 * Feedback): «integrating status feedback into your interface… near the items it describes»; y
 * Progress indicators: el indicador de actividad del sistema, «in a consistent location». Por eso
 * la rueda va donde tocaste, del color de lo que reemplaza, y nunca sola en una pantalla que va a
 * llenarse (eso es la forma de `components/loading`).
 *
 * `Busy` es la única `ActivityIndicator` de Patio (lo cuida scripts/tests/interface-system.test.cjs).
 * Adentro de un botón o una fila no se lee aparte: quien la lleva dice «ocupado»
 * (`accessibilityState.busy`). Sola (la lectura del menú, la cámara), con `label`.
 */
export function Busy({ color, label }: { color: string; label?: string }) {
  return label
    ? <ActivityIndicator size="small" color={color} accessible accessibilityLabel={label} accessibilityState={{ busy: true }} />
    : <ActivityIndicator size="small" color={color} accessibilityElementsHidden importantForAccessibility="no" />;
}

/**
 * La rueda en el lugar de un texto o un ícono, del tamaño de lo que reemplaza: «Quitar»,
 * «Desbloquear», «···» o «Ver más» no cambian de ancho y nada se recorre.
 */
export function BusySwap({ busy, color, children }: { busy: boolean; color: string; children: ReactNode }) {
  if (!busy) return <>{children}</>;
  return (
    <View>
      <View style={s.hidden} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{children}</View>
      <View style={s.center} pointerEvents="none"><Busy color={color} /></View>
    </View>
  );
}

/**
 * Una foto que sube: la que elegiste, con un velo y la rueda en blanco. Igual en tu foto de
 * perfil, la de tu lugar y la de un platillo. `size`: el diámetro de una foto redonda que no
 * recorta (tu perfil); las demás ya recortan en su caja.
 */
export function PhotoBusy({ size }: { size?: number }) {
  return (
    <View pointerEvents="none" style={[s.veil, size !== undefined && { width: size, height: size, borderRadius: size / 2 }]}>
      <Busy color="#FFFFFF" />
    </View>
  );
}

/** El velo de una foto que sube: oscurece lo justo para que la rueda blanca se lea. */
export const PHOTO_VEIL = 'rgba(0,0,0,0.32)';

const s = StyleSheet.create({
  hidden: { opacity: 0 },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  veil: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: PHOTO_VEIL },
});
