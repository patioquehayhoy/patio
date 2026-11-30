import { StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** Nada cargó: el vacío de todos, con qué pasó y «Reintentar». */
export function LoadError({ title, onRetry, minHeight }: { title: string; onRetry: () => void; minHeight?: number }) {
  return <EmptyState icon="cloud-offline-outline" title={title} body="Revisa tu conexión e inténtalo otra vez." action="Reintentar" onAction={onRetry} minHeight={minHeight} />;
}

/** Hay contenido, pero algo falló: un renglón que dice qué pasó y se toca para reintentar. */
export function RetryLine({ text, onRetry, style }: { text: string; onRetry: () => void; style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={[s.line, style]} activeOpacity={Press.control} onPress={onRetry} accessibilityRole="button" accessibilityLabel={`${text}. Reintentar`}>
      <Text style={[s.text, { color: theme.accent }]} allowFontScaling={true}>{noWidow(`${text}. Reintentar.`)}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  line: { minHeight: 44, justifyContent: 'center' },
  text: { ...Type.body },
});
