import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextButton } from '@/components/text-button';
import { IconSize, Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Un solo vacío (Parco y Jev, 28 dic 2026, `docs/design/refresh-vacios-2-2026-12-28.png`): al centro, un ícono
 * delgado en gris, un renglón de 21 que dice qué va a salir aquí y, si toca, la acción en texto naranja. Sin cuadro
 * ni botón grande: Jev, 85 % entiende más rápido al centro y 52 % sabe más rápido qué hacer con un solo renglón.
 * `body` queda para lo que de verdad hay que explicar (sin red, no disponible).
 *
 * Sin `minHeight` es la pantalla: llena lo que queda bajo el título y se centra ahí, como ContentUnavailableView
 * (la lista que lo contiene lleva `flexGrow: 1`). Con `minHeight` es un vacío dentro de otra cosa y mide eso.
 */
export function EmptyState({ icon, title, body, action, onAction, minHeight }: {
  icon: keyof typeof Ionicons.glyphMap | ReactNode;
  title: string;
  body?: string;
  action?: string;
  onAction?: () => void;
  minHeight?: number;
}) {
  const { theme } = useTheme();
  return (
    <View style={[s.root, minHeight === undefined ? s.fill : { minHeight }]}>
      {typeof icon === 'string'
        ? <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={IconSize.empty} color={theme.textMute} style={s.icon} />
        : <View style={s.icon}>{icon}</View>}
      <Text style={[s.title, { color: theme.text }]} accessibilityRole="header" allowFontScaling={true}>{noWidow(title)}</Text>
      {!!body && <Text style={[s.body, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(body)}</Text>}
      {!!action && !!onAction && <View style={s.action}><TextButton label={action} tone="accent" onPress={onAction} /></View>}
    </View>
  );
}

const s = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingVertical: Layout.section },
  // El piso evita que se aplaste donde no hay alto que repartir.
  fill: { flexGrow: 1, minHeight: 280 },
  icon: { marginBottom: 16 },
  title: { ...Type.metricUnit, textAlign: 'center' },
  body: { ...Type.body, marginTop: 8, textAlign: 'center' },
  action: { flexDirection: 'row', marginTop: 4 },
});
