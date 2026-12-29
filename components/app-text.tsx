import { isLoaded } from 'expo-font';
import { StyleSheet, Text as RNText, TextInput as RNTextInput, type TextInputProps, type TextProps, type TextStyle } from 'react-native';

import { Fonts } from '@/lib/theme';

// Neue Montreal en toda la interfaz. Las fuentes de archivo no tienen pesos
// sintéticos: un fontWeight de 600 o más usa el archivo Semibold y el resto el
// Regular. Un estilo que ya trae fontFamily (Editorial New) se respeta.
//
// Sin los archivos (las fuentes de prueba no viajan en git ni en los builds desde el
// 29 oct 2026), la letra es la del sistema, San Francisco en iOS, CON sus pesos. Antes
// se forzaba «normal» igual y en el teléfono todo salía en regular: nombres, números,
// etiquetas y botones pesaban lo mismo que el texto (Parco, 3 dic 2026: «la jerarquía
// colapsó»). Editorial cae en regular; el resto, en los dos cortes de la fuente: seminegrita
// (600 o más) y regular.
const SYSTEM_WEIGHT: Record<string, TextStyle['fontWeight']> = {
  [Fonts.editorial]: '400',
  [Fonts.editorialItalic]: '400',
  [Fonts.textSemibold]: '600',
  [Fonts.text]: '400',
};

// Las fuentes se cargan antes de dibujar el primer texto (app/_layout espera a useFonts y,
// en desarrollo, a lib/dev-fonts); se pregunta una vez por familia.
const loaded = new Map<string, boolean>();
function hasFont(family: string) {
  let value = loaded.get(family);
  if (value === undefined) {
    try { value = isLoaded(family); } catch { value = false; }
    loaded.set(family, value);
  }
  return value;
}

export function withAppFont(style: TextProps['style']): TextProps['style'] {
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  if (flat.fontFamily) {
    const weight = SYSTEM_WEIGHT[flat.fontFamily];
    if (weight === undefined || hasFont(flat.fontFamily)) return style;
    const system: TextStyle = { ...flat, fontWeight: weight, ...(flat.fontFamily === Fonts.editorialItalic && { fontStyle: 'italic' }) };
    delete system.fontFamily;
    return system;
  }
  const weight = flat.fontWeight === 'bold' ? 700 : Number(flat.fontWeight ?? 400);
  // Sin los archivos, los mismos dos cortes en la letra del sistema: así la jerarquía es la
  // que se verá con la fuente (y un 700 no se ve más pesado que su seminegrita).
  if (!hasFont(Fonts.text)) return [style, { fontWeight: weight >= 600 ? '600' : '400' }];
  return [style, { fontFamily: weight >= 600 ? Fonts.textSemibold : Fonts.text, fontWeight: 'normal' }];
}

// Ninguna palabra sola en el último renglón, tampoco en lo que cambia (nombres, colonias,
// reseñas): en iOS el texto empuja una palabra al último renglón para acompañarla, como sus
// propias etiquetas (`push-out`, el `text-wrap: pretty` de la web); en Android, los títulos
// reparten sus renglones parejos (`balanced`). Lo fijo ya llega con noWidow(). Una pantalla
// que necesite otra cosa la pide en sus props.
export function Text(props: TextProps) {
  const title = props.accessibilityRole === 'header' || props.role === 'heading';
  return (
    <RNText
      lineBreakStrategyIOS="push-out"
      textBreakStrategy={title ? 'balanced' : undefined}
      {...props}
      style={withAppFont(props.style)}
    />
  );
}

export function TextInput(props: TextInputProps) {
  return <RNTextInput {...props} style={withAppFont(props.style) as TextInputProps['style']} />;
}
