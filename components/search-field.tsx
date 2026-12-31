import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRef, type Ref, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { AvatarCircle } from '@/components/avatar-circle';
import { Contour } from '@/components/group';
import { Layout, Press, Radius, Type, useTheme } from '@/lib/theme';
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
  /**
   * Lo que filtra la búsqueda, dentro del campo y antes del texto: la persona cuyos lugares ves
   * (Apple, Search fields: «A token is a visual representation of a search term… and acts as a
   * filter for any additional terms in the search»). Con él no hay texto de ejemplo, la ✕ lo
   * borra junto con el texto y borrar con el campo vacío lo quita, como en iOS.
   */
  token?: { label: string; avatarUrl?: string; onRemove: () => void };
  /**
   * Un segundo token, solo texto, después de la persona: el giro de su aro («Fonditas»), como
   * Mail junta varios (Parco, 25 dic 2026). Borrar con el campo vacío quita este primero.
   */
  filterToken?: { label: string; onRemove: () => void };
  /** Lo que dice VoiceOver de la ‹: «Cerrar búsqueda» o, con alguien, «Regresar a su perfil». */
  cancelLabel?: string;
};

/** La ficha de una persona en el buscador: 32 de alto, su foto de 24 a 4 de la orilla. */
export const TOKEN = { height: 32, avatar: 24 };

/** Lo de adentro del buscador queda a 3 de su orilla (1 del contorno y 2 de aire), por los cuatro lados. */
export const INSET = 3;

/**
 * La letra sube 1 sin mover la caja. La línea queda centrada por sus mayúsculas, pero en Neue
 * Montreal (y en San Francisco) el cuerpo de las minúsculas queda 1.6 abajo del centro a 16, y
 * junto a la lupa el texto se veía caído (QA de Parco, 31 dic 2026).
 */
const OPTICAL = -1;

// Both discovery surfaces share geometry, focus, clear and text behavior. El contorno va encima
// (`Contour`), nunca en la vista que recorta: ahí el vidrio y lo de adentro quedaban a 1 más de la
// orilla, y el botón de la derecha a 4 de un lado y a 3 de arriba. Sin botón propio a la derecha:
// el de «IA» se quitó hasta que haya un agente que converse (Parco, 23 dic 2026).
export function SearchField({ inputRef, style, onClear, onCancel, onOpen, token, filterToken, cancelLabel = 'Cerrar búsqueda', ...input }: Props) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  // Tocar la ficha pone el cursor en el campo, como tocar cualquier parte de él.
  const local = useRef<TextInput | null>(null);
  const setInput = (node: TextInput | null) => {
    local.current = node;
    if (typeof inputRef === 'function') inputRef(node);
    else if (inputRef) (inputRef as RefObject<TextInput | null>).current = node;
  };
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
    {onCancel ? <TouchableOpacity activeOpacity={Press.control} style={s.control} onPress={onCancel} accessibilityRole="button" accessibilityLabel={cancelLabel}>
      <Ionicons name="chevron-back" size={20} color={theme.text} />
    </TouchableOpacity> : magnifier}
    {token && <Pressable onPress={() => local.current?.focus()} style={[s.token, { backgroundColor: theme.fill }]}
      accessible accessibilityRole="text" accessibilityLabel={`Lugares de ${token.label}`}
      accessibilityActions={[{ name: 'remove', label: `Quitar a ${token.label}` }]}
      onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'remove') token.onRemove(); }}>
      <AvatarCircle name={token.label} avatarUrl={token.avatarUrl} size={TOKEN.avatar} backgroundColor={theme.surface} textColor={theme.text} />
      {/* Un nombre largo baja de 15 hasta 11 antes de partirse; nunca baja de renglón. */}
      <Text style={[s.tokenText, { color: theme.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={Math.min(1, 11 / (15 * fontScale))} allowFontScaling={true}>{token.label}</Text>
    </Pressable>}
    {/* El giro nunca se corta: el nombre de la persona es el que cede. */}
    {filterToken && <Pressable onPress={() => local.current?.focus()} style={[s.token, s.textToken, token && s.nextToken, { backgroundColor: theme.fill }]}
      accessible accessibilityRole="text" accessibilityLabel={filterToken.label}
      accessibilityActions={[{ name: 'remove', label: `Quitar ${filterToken.label}` }]}
      onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'remove') filterToken.onRemove(); }}>
      <Text style={[s.tokenText, { color: theme.text }]} numberOfLines={1} allowFontScaling={true}>{filterToken.label}</Text>
    </Pressable>}
    <TextInput
      ref={setInput}
      autoCorrect={false}
      autoCapitalize="none"
      returnKeyType="search"
      placeholderTextColor={theme.textSecondary}
      selectionColor={theme.accent}
      {...input}
      placeholder={token || filterToken ? undefined : input.placeholder}
      onKeyPress={(event) => {
        if (event.nativeEvent.key === 'Backspace' && !input.value) (filterToken ?? token)?.onRemove();
        input.onKeyPress?.(event);
      }}
      style={[s.input, (token || filterToken) && s.inputAfterToken, { height, color: theme.text }]}
    />
    {(!!input.value?.length || !!token || !!filterToken) && <TouchableOpacity activeOpacity={Press.control} style={s.control} onPress={() => { if (onClear) onClear(); else input.onChangeText?.(''); }} accessibilityRole="button" accessibilityLabel="Borrar búsqueda">
      <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
    </TouchableOpacity>}
    <Contour radius={Radius.control} />
  </View>;
}

const s = StyleSheet.create({
  field: { height: Layout.field, borderRadius: Radius.control, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingHorizontal: INSET },
  control: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, height: Layout.field, paddingVertical: 0, fontSize: 16, fontWeight: '400', top: OPTICAL },
  // La ficha cede antes que el campo: siempre queda dónde escribir.
  inputAfterToken: { minWidth: 48, marginLeft: 8 },
  token: { flexShrink: 1, minWidth: 0, minHeight: TOKEN.height, paddingVertical: 4, paddingLeft: 4, paddingRight: 8, gap: 6, borderRadius: Radius.section, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center' },
  tokenText: { ...Type.body, fontWeight: '600', flexShrink: 1 },
  textToken: { flexShrink: 0, paddingLeft: 8 },
  nextToken: { marginLeft: 4 },
  // El texto de reposo cae donde el que se escribe: misma letra, a 47 de la orilla y centrado.
  placeholder: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 21, fontWeight: '400', top: OPTICAL },
});
