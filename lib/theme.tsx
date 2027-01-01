import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { Colors } from './colors';

// ─── Palettes ─────────────────────────────────────────────────────────────────
export type Theme = {
  bg: string;
  iconBg: string;         // controles neutros, compartidos entre roles
  surface: string;        // capa sobre bg (bottom bar, cards)
  surface2: string;       // capa elevada (segmented control, modales)
  text: string;
  orange: string;
  sep: string;
  gray: string;           // texto secundario / placeholders
  bone: string;           // always #EFEFEF — thumbs y elementos que no invierten
  accent: string;         // acento principal (botones, CTAs)
  accentLight: string;    // acento con baja opacidad (fondos sutiles)
  textSecondary: string;  // texto secundario
  border: string;         // bordes y separadores
  // ── Como Apple (29 nov 2026, docs/BOTONES_Y_ESQUINAS_2026-11-29.md) ──
  line: string;           // contorno de lo que contiene: caja, campo suelto, opción sin elegir (12 %)
  edge: string;           // contorno de lo que flota: hoja, menú, barra, avisos (20 %)
  fill: string;           // el único gris: segundo botón, riel, fila tocada o elegida
  raised: string;         // lo elegido sobre el riel
  ink: string;            // lo que se rellena de tinta: botón en tinta, lo elegido del riel, la cuenta de Filtros; en oscuro #F3F3F0, nunca blanco puro
  // ── Tokens v02 (Figma Make) ──
  textMute: string;       // ink-mute — captions/metadata
  accentSoft: string;     // fondos tibios, chip "elige uno"
  danger: string;         // lo que borra (eliminar, quitar), Foodie y Fondero
  dangerSoft: string;     // detrás de lo que sobra al escribir (un aviso de más de 40)
  glass: string;          // capas glass (sheets, search bars)
  // ── Semáforo del horario (24 dic 2026; lib/colors.ts) ──
  open: string;           // abierto
  closing: string;        // cierra en 30 min o menos, siempre con «Cierra 19:00» escrito
  closed: string;         // cerrado: el gris discreto, nunca rojo (el rojo borra)
  isDark: boolean;
};

export const lightTheme: Theme = {
  bg:            Colors.bg,
  iconBg:        'rgba(17,18,20,0.04)',
  surface:       Colors.surface,
  surface2:      Colors.surface2,
  text:          Colors.text,
  orange:        Colors.accent,
  sep:           Colors.border,
  gray:          Colors.textSecondary,
  bone:          Colors.bg,
  accent:        Colors.accent,
  accentLight:   Colors.accentSoft,
  textSecondary: Colors.textSecondary,
  border:        Colors.border,
  line:          Colors.line,
  edge:          Colors.edge,
  fill:          Colors.fill,
  raised:        Colors.surface,
  ink:           Colors.button,
  textMute:      Colors.textMute,
  accentSoft:    Colors.accentSoft,
  danger:        Colors.danger,
  dangerSoft:    Colors.dangerSoft,
  glass:         Colors.glass,
  open:          Colors.open,
  closing:       Colors.closing,
  closed:        Colors.textMute,
  isDark:        false,
};

export const darkTheme: Theme = {
  bg:            Colors.bgDark,
  iconBg:        'rgba(255,255,255,0.06)',
  surface:       Colors.surfaceDark,
  surface2:      Colors.surface2Dark,
  text:          Colors.textDark,
  orange:        Colors.accentDark,
  sep:           Colors.borderDark,
  gray:          Colors.textSecondaryDark,
  bone:          Colors.bgDark,
  accent:        Colors.accentDark,
  accentLight:   Colors.accentSoftDark,
  textSecondary: Colors.textSecondaryDark,
  border:        Colors.borderDark,
  line:          Colors.lineDark,
  edge:          Colors.edgeDark,
  fill:          Colors.fillDark,
  raised:        Colors.raisedDark,
  ink:           Colors.buttonDark,
  textMute:      Colors.textMuteDark,
  accentSoft:    Colors.accentSoftDark,
  danger:        Colors.dangerDark,
  dangerSoft:    Colors.dangerSoftDark,
  glass:         Colors.glassDark,
  open:          Colors.openDark,
  closing:       Colors.closingDark,
  closed:        Colors.textMuteDark,
  isDark:        true,
};

export const DARK_MODE_KEY = '@lafondita_dark_mode';

// Dos letras (Parco, 28 dic 2026: «la combinada», con los números en Neue Montreal;
// docs/design/combinada-numeros-2026-12-28.png). Editorial New, en regular, para lo que
// se cuenta: el nombre de un lugar, una lista, su historia y la voz de la marca. Neue
// Montreal para todo lo que se usa, los títulos de pantalla y todo número. Monument salió.
// Hoy cargan las pruebas de uso personal (assets/fonts/prueba, fuera de git).
export const Fonts = {
  editorial: 'EditorialNew-Regular',
  editorialItalic: 'EditorialNew-Italic',
  text: 'NeueMontreal-Regular',
  textSemibold: 'NeueMontreal-Semibold',
} as const;

// ─── Escala tipográfica ─────────────────────────────────────────────────────────
// Un solo lugar para tamaño, interlineado y espaciado por rol: las pantallas usan el rol.
// Apple: letras más juntas en grande, más abiertas en chico; interlineado más
// apretado en grande.
export const Type = {
  // Editorial New, desde 21 y nunca más chica (en chico se adelgaza y se pierde; la prueba de
  // Codex del 27 dic). Sin fontWeight ni letterSpacing: trae su kerning. Interlineado de 1.23
  // o más: sus mayúsculas con acento suben 1.05 del tamaño y «¿», «g» o «y» bajan 0.29; con
  // menos se enciman los renglones (Parco, 28 dic 2026).
  celebration:  { fontFamily: Fonts.editorial, fontSize: 44, lineHeight: 54 },
  story:        { fontFamily: Fonts.editorial, fontSize: 32, lineHeight: 40 },
  storyTitle:   { fontFamily: Fonts.editorial, fontSize: 26, lineHeight: 33 },
  storySection: { fontFamily: Fonts.editorial, fontSize: 21, lineHeight: 27 },
  // Neue Montreal: títulos de pantalla y de sección en seminegrita (la A del 28 dic); los
  // números grandes en regular, como el de Hoy.
  screen:      { fontSize: 32, lineHeight: 39, fontWeight: '700' },
  number:      { fontSize: 32, lineHeight: 39, fontWeight: '400' },
  // El número de Hoy, en Neue Montreal regular y grande, como un tablero (Parco, 27 dic 2026;
  // docs/design/hoy-tablero-2-2026-12-27.png): el peso lo lleva el tamaño, no la negrita.
  metric:      { fontSize: 56, lineHeight: 64, fontWeight: '400' },
  metricUnit:  { fontSize: 21, lineHeight: 26, fontWeight: '400' },
  metricValue: { fontSize: 26, lineHeight: 32, fontWeight: '400' },
  title:       { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  section:     { fontSize: 21, lineHeight: 26, fontWeight: '700' },
  // Neue Montreal: el peso lo resuelve components/app-text (600+ → Semibold).
  // Un interlineado por tamaño (28 nov 2026, docs/HOMOLOGACION_2026-11-28.md).
  headline:    { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  row:         { fontSize: 16, lineHeight: 21, fontWeight: '700' },
  body:        { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  note:        { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  caption:     { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  label:       { fontSize: 13, lineHeight: 18, fontWeight: '700' },
} as const;

// ─── Esquinas (29 nov 2026) ─────────────────────────────────────────────────────
// Lo que se toca: su alto entre cuatro, como los controles de Apple. Lo que contiene:
// hoja 26, caja 18 y lo iluminado 12 (la de afuera menos el hueco). Siempre con
// `borderCurve: 'continuous'`. Redondos quedan las personas, el círculo de elegir, el
// interruptor, los puntos, el mapa, el vidrio y lo que flota.
export const Radius = {
  tag: 6,        // etiqueta de 24
  section: 8,    // sección de 32
  compact: 9,    // botón compacto de 36
  filter: 10,    // filtro de 40
  option: 11,    // elegir, días, opciones y recuadro de 44
  control: 12.5, // botón grande y campo de 50
  row: 12,       // fila tocada o elegida, a 6 de su caja; y toda foto
  card: 18,
  sheet: 26,
  phone: 44,
} as const;

// Espaciado base-4 con pasos editoriales
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,   // gutter de pantalla
  xxl: 32,  // sección
  hero: 56, // hero
} as const;

// Un solo sistema: toda lista, tarjeta y formulario usa esto. El recuadro lleva 12 por
// los cuatro lados (29 nov 2026), así que el texto de toda fila empieza en 84: margen
// 16, adentro 12, recuadro 44 y aire 12. Lo vigila scripts/tests/interface-system.test.cjs.
export const Layout = {
  screen: 16,      // margen de pantalla y de toda caja
  inset: 12,       // aire adentro de la caja
  label: 28,       // donde empieza la etiqueta del grupo
  tile: 44,        // recuadro de la fila
  gap: 12,         // recuadro → texto
  text: 84,        // donde empieza el texto de toda fila
  row: 12,         // aire arriba y abajo de la fila
  lit: 6,          // de lo iluminado a su caja, y al recuadro
  plainRow: 52,    // alto mínimo de una fila sin recuadro (con recuadro: 68)
  section: 24,     // entre grupos
  labelGap: 8,     // etiqueta → su caja
  end: 32,         // fin de pantalla, además del área segura
  floor: 120,      // fin de pantalla donde algo flota encima
  brand: 28,       // margen de la entrada y la bienvenida
  nav: 52,         // alto de la barra de arriba
  navSide: 14,     // sus lados (el botón de volver mide 44)
  button: 50,      // botón principal y su compañero
  field: 50,       // campo de texto
  compact: 36,     // botón compacto (con área de 44)
  postButton: 32,  // «Seguir» en la cabeza de un post de Hoy (Parco y Jev, 17 dic 2026; excepción)
  touchTarget: 44,
} as const;

// Seis tamaños de ícono.
export const IconSize = { tile: 22, control: 20, inline: 16, small: 14, tiny: 12, empty: 32 } as const;

// Al tocar: la fila se ilumina (`components/group`, `Lit`); los controles bajan a 0.7 y
// los botones con fondo a 0.85.
export const Press = { control: 0.7, filled: 0.85 } as const;

// Movimiento: 200 ms y el resorte de las hojas (lib/sheet-motion.ts). Lo que sigue al
// dedo (deslizar, arrastrar) va con los tiempos de iOS (components/swipe-row.tsx).
// `wait`: lo que una pantalla espera sin dibujar nada en medio antes de enseñar la forma de lo
// que viene (components/loading; 22 dic 2026). Número de Patio: Apple no da uno y, según
// Nielsen Norman, abajo de un segundo no hace falta ninguna señal.
export const Motion = { ms: 200, wait: 500 } as const;

// ─── Context ──────────────────────────────────────────────────────────────────
type ThemeCtx = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeCtx>({
  theme: lightTheme,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(DARK_MODE_KEY).then((val) => {
      if (val === 'true') setIsDark(true);
      setReady(true);
    });
  }, []);

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem(DARK_MODE_KEY, next ? 'true' : 'false');
  };

  // No renderizar hasta saber el tema guardado — evita flash de color en el primer frame
  if (!ready) return null;

  return (
    <ThemeContext.Provider value={{ theme: isDark ? darkTheme : lightTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  return useContext(ThemeContext);
}
