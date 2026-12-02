import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { ReactNode, Ref } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View, useWindowDimensions, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Layout, Radius, useTheme } from '@/lib/theme';

type Props = Omit<TextInputProps, 'style' | 'ref'> & {
  inputRef?: Ref<TextInput>;
  style?: StyleProp<ViewStyle>;
  onClear?: () => void;
  onCancel?: () => void;
  trailingAction?: ReactNode;
};

/** Lo de adentro del buscador queda a 3 de su orilla (1 del contorno y 2 de aire). */
export const INSET = 3;

// Both discovery surfaces share geometry, focus, clear and text behavior.
export function SearchField({ inputRef, style, onClear, onCancel, trailingAction, ...input }: Props) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  const height = Math.max(Layout.field, Math.ceil(20 * fontScale + 20));
  return <View style={[s.field, { height, backgroundColor: theme.glass, borderColor: theme.line }, style]}>
    <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} pointerEvents="none" />
    {onCancel ? <TouchableOpacity activeOpacity={0.7} style={s.control} onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cerrar búsqueda">
      <Ionicons name="chevron-back" size={20} color={theme.text} />
    </TouchableOpacity> : <View style={s.control} pointerEvents="none"><Ionicons name="search-outline" size={20} color={theme.textSecondary} /></View>}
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
    {!!input.value?.length && <TouchableOpacity activeOpacity={0.7} style={s.control} onPress={() => { if (onClear) onClear(); else input.onChangeText?.(''); }} accessibilityRole="button" accessibilityLabel="Borrar búsqueda">
      <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
    </TouchableOpacity>}
    {trailingAction}
  </View>;
}

const s = StyleSheet.create({
  field: { height: Layout.field, borderRadius: Radius.control, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: INSET },
  control: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, height: Layout.field, paddingVertical: 0, fontSize: 16, fontWeight: '400' },
});
