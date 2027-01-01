// Paleta cerrada de Patio — homologada con Figma Make v02 (2026-06-15).
// Naranja = marca (#F2612F / #FF6A3D). Sin amarillo, sin segundo acento.
export const Colors = {
  // ── Claro ──
  bg:            '#F8F8F5',  // Lienzo Foodie
  surface:       '#FFFFFF',  // Cards, menús
  surface2:      '#F6F4EE',  // Capa elevada (segmented, modales)
  text:          '#111214',  // Ink — texto principal (Figma v02)
  textSecondary: '#4A4A47',  // Ink-soft — subtítulos (Figma v02)
  textMute:      '#6F6F6A',  // Ink-mute — captions/metadata; 4.75:1 sobre el lienzo y 5:1 sobre blanco (28 dic 2026; antes #8A8A85, 3.5:1)
  accent:        '#F2612F',  // Acento de marca
  accentSoft:    '#FBE7DD',  // Fondos tibios, chip "elige uno"
  danger:        '#FF3B30',  // Lo que borra (rojo de iOS, systemRed)
  dangerSoft:    'rgba(255,59,48,0.14)',  // Detrás de lo que sobra al escribir
  border:        'rgba(17,18,20,0.08)',  // Línea translúcida fina (Figma v02)
  line:          'rgba(0,0,0,0.12)',        // Contorno de lo que contiene (separador de Apple)
  edge:          'rgba(0,0,0,0.20)',        // Contorno de lo que flota (menú de Apple)
  fill:          'rgba(118,118,128,0.12)',  // El único gris («3 Tertiary» de Apple)
  glass:         'rgba(255,255,255,0.62)', // Capas glass sobre claro
  button:        '#111214',
  // Semáforo del horario (24 dic 2026): verde abierto, ámbar cierra en 30 min o menos (siempre con
  // «Cierra 19:00» escrito) y cerrado en el gris discreto. Sin rojo: en Patio el rojo es lo que
  // borra (Apple: un color no significa dos cosas). El verde de antes, #1F9D55, tenía la misma
  // claridad que el gris: con daltonismo eran el mismo punto (ΔE 5.7; con este, 10.5).
  open:          '#15803D',  // 5.0:1 sobre blanco
  closing:       '#B88600',  // 3.3:1 sobre blanco

  // ── Oscuro ──
  bgDark:            '#0A0B0D',  // Fondo oscuro (Figma v02)
  surfaceDark:       '#1B1C20',
  surface2Dark:      '#24262C',
  textDark:          '#F3F3F0',  // la tinta en oscuro, en la letra y en lo relleno: nunca blanco puro (Parco, 31 dic 2026)
  textSecondaryDark: 'rgba(243,243,240,0.7)',
  textMuteDark:      'rgba(243,243,240,0.5)',  // 4.9:1 sobre el fondo y 4.7:1 sobre la tarjeta
  accentDark:        '#FF6A3D',
  accentSoftDark:    'rgba(255,106,61,0.18)',
  dangerDark:        '#FF453A',  // systemRed en oscuro
  dangerSoftDark:    'rgba(255,69,58,0.24)',
  borderDark:        'rgba(255,255,255,0.10)',
  lineDark:          'rgba(255,255,255,0.12)',
  edgeDark:          'rgba(255,255,255,0.20)',
  fillDark:          'rgba(118,118,128,0.24)',
  raisedDark:        '#636366',
  glassDark:         'rgba(20,20,22,0.55)',
  buttonDark:        '#F3F3F0',
  openDark:          '#30D158',  // el verde de iOS en oscuro, 8.4:1 sobre la tarjeta
  closingDark:       '#FFD60A',  // el amarillo de iOS en oscuro, 12:1
};

/**
 * Un color sin transparencia: `color` encima de `under`. Para lo que se encima consigo mismo:
 * los tramos de la línea de un día igual (con un gris translúcido cada unión salía más clara)
 * y las fotitos de una lista (se veía una a través de la otra; QA de Parco, 22 dic 2026).
 */
export function opaque(color: string, under: string): string {
  const parse = (value: string): [number, number, number, number] => {
    const hex = value.match(/^#([0-9a-f]{6})$/i);
    if (hex) return [0, 2, 4].map((at) => parseInt(hex[1].slice(at, at + 2), 16)).concat(1) as [number, number, number, number];
    const rgba = value.match(/^rgba?\(([^)]+)\)$/i);
    if (!rgba) return [0, 0, 0, 1];
    const [r, g, b, a = '1'] = rgba[1].split(',').map((part) => part.trim());
    return [Number(r), Number(g), Number(b), Number(a)];
  };
  const [r, g, b, a] = parse(color);
  const [br, bg, bb] = parse(under);
  const mix = (top: number, bottom: number) => Math.round(top * a + bottom * (1 - a)).toString(16).padStart(2, '0');
  return `#${mix(r, br)}${mix(g, bg)}${mix(b, bb)}`;
}

/**
 * Un color de seis cifras con transparencia. Las gráficas (Parco, 28 dic 2026, lo de @divan_raj): la
 * interfaz va en tonos de la tinta y el acento sólo en lo de ahora. Antes cada pieza tenía su copia.
 */
export function tint(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return hex;
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(value.slice(at, at + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Los tonos de la tinta para lo que cuenta cuánto: de menos a más. Nunca la tinta pura. */
export const INK_STEPS = [0.14, 0.26, 0.4, 0.58] as const;
/** Un día normal detrás de hoy: un paso más tenue que el primero. */
export const INK_USUAL = 0.1;
