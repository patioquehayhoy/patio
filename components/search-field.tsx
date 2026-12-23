import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { Ref } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Contour } from '@/components/group';
import { Layout, Press, Radius, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

type Props = Omit<TextInputProps, 'style' | 'ref'> & {
  inputRef?: Ref<TextInput>;
  style?: StyleProp<ViewStyle>;
  onClear?: () => void;
  onCancel?: () => void;
  /**
   * El buscador en reposo (Mapa): se toca y abre la búsqueda. Es el mismo dibujo que el de
   * escribir, con la lupa y el texto en el mismo lugar: al tocarlo nada se recorre (QA de Parco,
   * 22 dic 2026: el de reposo tenía otra orilla, otra sombra y el texto 3 más a la izquierda).
   */
  onOpen?: () => void;
};

/** Lo de adentro del buscador queda a 3 de su orilla (1 del contorno y 2 de aire), por los cuatro lados. */
export const INSET = 3;

// Both discovery surfaces share geometry, focus, clear and text behavior. El contorno va encima
// (`Contour`), nunca en la vista que recorta: ahí el vidrio y lo de adentro quedaban a 1 más de la
// orilla, y el botón de la derecha a 4 de un lado y a 3 de arriba. Sin botón propio a la derecha:
// el de «IA» se quitó hasta que haya un agente que converse (Parco, 23 dic 2026).
export function SearchField({ inputRef, style, onClear, onCancel, onOpen, ...input }: Props) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const height = Math.max(Layout.field, Math.ceil(20 * fontScale + 20));
  const field = [s.field, { height, backgroundColor: theme.glass }, style];
  const glass = <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} pointerEvents="none" />;
  const magnifier = <View style={s.control} pointerEvents="none"><Ionicons name="search-outline" size={20} color={theme.textSecondary} /></View>;
  if (onOpen) {
    return <TouchableOpacity activeOpacity={Press.control} onPress={onOpen} accessibilityRole="button" accessibilityLabel={input.accessibilityLabel ?? input.placeholder} style={field}>
      {glass}
      {magnifier}
      <Text style={[s.placeholder, { color: theme.textSecondary }]} numberOfLines={1} allowFontScaling={true}>{noWidow(input.placeholder ?? '')}</Text>
      <Contour radius={Radius.control} />
    </TouchableOpacity>;
  }
  return <View style={field}>
    {glass}
    {onCancel ? <TouchableOpacity activeOpacity={Press.control} style={s.control} onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cerrar búsqueda">
      <Ionicons name="chevron-back" size={20} color={theme.text} />
    </TouchableOpacity> : magnifier}
    <TextInput
      ref={inputRef}
      autoCorrect={false}
      autoCapitalize="none"
      returnKeyType="search"
      placeholderTextColor={theme.textSecondary}
      selectionColor={theme.accent}
      {...input}
      style={[s.input, { height, color: theme.text }]}
    />
    {!!input.value?.length && <TouchableOpacity activeOpacity={Press.control} style={s.control} onPress={() => { if (onClear) onClear(); else input.onChangeText?.(''); }} accessibilityRole="button" accessibilityLabel="Borrar búsqueda">
      <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
    </TouchableOpacity>}
    <Contour radius={Radius.control} />
  </View>;
}

const s = StyleSheet.create({
  field: { height: Layout.field, borderRadius: Radius.control, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingHorizontal: INSET },
  control: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, height: Layout.field, paddingVertical: 0, fontSize: 16, fontWeight: '400' },
  // El texto de reposo cae donde el que se escribe: misma letra, a 47 de la orilla y centrado.
  placeholder: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 21, fontWeight: '400' },
});
