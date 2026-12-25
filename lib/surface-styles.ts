import { StyleSheet, type ViewStyle } from 'react-native';

import type { Theme } from './theme';

/** A stable material behind content; map colors must not compete with text. */
export function sheetSurfaceTint(isDark: boolean): string {
  return isDark ? 'rgba(20,21,24,0.72)' : 'rgba(255,255,255,0.70)';
}

/**
 * El vidrio, dos como Apple (HIG, Materials: «regular» y «clear»; Parco, 24 dic 2026: «homologado o
 * lo que funcione mejor»):
 * - `regularGlass`, sobre la interfaz (lienzo, mapa, listas): sigue al tema, 20 en claro y 16 en
 *   oscuro (CLAUDE.md, «Glass»).
 * - `CLEAR_GLASS`, sobre una foto (la ficha): casi transparente y lo de adentro en blanco, igual en
 *   claro y en oscuro (still C de `docs/design/vidrio-claro-2026-12-24.png`). Apple: «Use this
 *   variant for components that float above media backgrounds — such as photos and videos».
 */
export function regularGlass(isDark: boolean) {
  return { intensity: isDark ? 16 : 20, tint: isDark ? 'dark' : 'light' } as const;
}
export const CLEAR_GLASS = {
  intensity: 10, tint: 'light', wash: 'rgba(255,255,255,0.10)',
  ink: '#FFFFFF', muted: 'rgba(255,255,255,0.72)', edge: 'rgba(255,255,255,0.38)',
} as const;
/**
 * Detrás del vidrio transparente, arriba de la foto: Apple pide un velo oscuro de 35 % si la foto
 * es clara («If the underlying content is bright, consider adding a dark dimming layer of 35%
 * opacity»). Una foto puede ser clara en cualquier lado (un plato blanco): va siempre.
 */
export const PHOTO_SCRIM = easedScrim(0.35, 0);

/**
 * Un velo negro que se desvanece sin que se vea dónde empieza ni dónde acaba: con dos colores
 * (lineal) el ojo ve una orilla donde la pendiente cambia, una pleca sobre la foto (QA de Parco,
 * 25 dic 2026). Con la curva suave (smoothstep) en 9 paradas, la sombra entra y sale en cero.
 * `start` deja limpio el principio: el velo empieza a oscurecer ahí.
 */
export function easedScrim(from: number, to: number, start = 0): { colors: [string, string, ...string[]]; locations: [number, number, ...number[]] } {
  const steps = 8;
  const colors: string[] = [];
  const locations: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const eased = t * t * (3 - 2 * t);
    colors.push(`rgba(0,0,0,${(from + (to - from) * eased).toFixed(3)})`);
    locations.push(Number((start + (1 - start) * t).toFixed(4)));
  }
  if (start > 0) { colors.unshift(colors[0]); locations.unshift(0); }
  return { colors: colors as [string, string, ...string[]], locations: locations as [number, number, ...number[]] };
}

/** Only detached controls cast a shadow; content and docked sheets stay flat. */
export function floatingSurfaceShadow(isDark: boolean): ViewStyle {
  return {
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.14 : 0.08, shadowRadius: 12, elevation: 4,
  };
}

/**
 * El contorno de lo que flota (hoja, menú, barra de abajo, avisos, vidrio), como Apple:
 * en oscuro, 1 punto de luz al 20 % por dentro; en claro, un filo negro al 20 %. Sobre una foto
 * (`onPhoto`), el del vidrio transparente: 1 punto blanco, en claro y en oscuro (`CLEAR_GLASS`).
 */
export function floatingEdge(theme: Pick<Theme, 'isDark' | 'edge'>, onPhoto = false): ViewStyle {
  if (onPhoto) return { borderWidth: 1, borderColor: CLEAR_GLASS.edge };
  return { borderWidth: theme.isDark ? 1 : StyleSheet.hairlineWidth, borderColor: theme.edge };
}
