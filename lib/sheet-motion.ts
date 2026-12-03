// Movimiento compartido por las hojas que se pueden descartar hacia abajo.
// Mantener estos valores en un solo lugar evita que cada panel se sienta
// como un componente distinto al seguir el dedo o volver a su posición.
export const SHEET_DISMISS_MS = 190;
/** Velo detrás de toda hoja (28 nov: antes 16, 25 y 26 %). */
export const SHEET_SCRIM = 'rgba(0,0,0,0.25)';
export const SHEET_DRAG_ACTIVATION = 8;
export const SHEET_DISMISS_DISTANCE = 64;
export const SHEET_DISMISS_VELOCITY = 0.85;
export const SHEET_SPRING = {
  stiffness: 320,
  damping: 30,
  mass: 0.75,
  useNativeDriver: true,
} as const;

export function isVerticalSheetDrag(dx: number, dy: number) {
  return dy > SHEET_DRAG_ACTIVATION && Math.abs(dy) > Math.abs(dx);
}

export function shouldDismissSheet(dy: number, vy: number) {
  return dy > SHEET_DISMISS_DISTANCE || vy > SHEET_DISMISS_VELOCITY;
}

/**
 * La transición zoom (components/zoom-flight). Apple no publica los números de su zoom; sí
 * documenta su resorte por defecto, `smooth` de SwiftUI: 0.5 s y sin rebote. Con la fórmula
 * de Apple (WWDC23, «Animate with springs»): rigidez (2π / 0.5)² y amortiguación 4π / 0.5,
 * con masa 1. Se da por terminado cuando le falta medio punto por ciento.
 */
export const ZOOM_SPRING = {
  stiffness: (2 * Math.PI / 0.5) ** 2,
  damping: (4 * Math.PI) / 0.5,
  mass: 1,
  restDisplacementThreshold: 0.005,
  restSpeedThreshold: 0.005,
  useNativeDriver: true,
} as const;

/**
 * Regresar deslizando desde la orilla izquierda (iOS), igual en lo que entra desde la derecha
 * (components/push-screen) y en lo que crece desde su cuadro (app/foodie/publicaciones): la
 * franja donde empieza el dedo y cuándo se suelta para regresar. Números de Patio: Apple no
 * los publica.
 */
export const EDGE_BACK = { edge: 16, distance: 0.3, velocity: 0.5 } as const;
