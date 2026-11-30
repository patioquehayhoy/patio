import type { ReactNode, Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * El campo adentro de una caja (`Group padded`): su etiqueta, a 6 lo que se escribe y 16
 * hasta el siguiente. Sin línea ni fondo propio: la caja es el campo. Se toca en 44 sin
 * abrir más aire. `children`: otra cosa en lugar del texto (algo que se elige).
 */
export function Field({ label, first = false, children, inputRef, ...input }: Omit<TextInputProps, 'children'> & {
  label: string;
  first?: boolean;
  children?: ReactNode;
  inputRef?: Ref<TextInput>;
}) {
  const { theme } = useTheme();
  return (
    <View style={!first && s.next}>
      <Text style={[s.label, { color: theme.textSecondary }]} allowFontScaling={true} maxFontSizeMultiplier={input.maxFontSizeMultiplier}>{noWidow(label)}</Text>
      {children ?? (
        <TextInput
          ref={inputRef}
          placeholderTextColor={theme.textMute}
          selectionColor={theme.accent}
          accessibilityLabel={label}
          {...input}
          style={[fieldTouch, s.input, { color: theme.text }, input.style]}
        />
      )}
    </View>
  );
}

/** Para lo que se toca en un campo: 44 de toque en el lugar de un renglón. */
export const fieldTouch = { paddingVertical: 12, marginVertical: -12 } as const;

const s = StyleSheet.create({
  next: { marginTop: 16 },
  label: { ...Type.label, marginBottom: 6 },
  input: { fontSize: 16, fontWeight: '400', paddingHorizontal: 0, minHeight: 45 },
});
