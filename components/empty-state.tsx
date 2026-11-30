import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { IconSize, Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** Un solo vacío: ícono de 32 en caja de 68, título de marca, texto para leer y, si toca, una acción. */
export function EmptyState({ icon, title, body, action, onAction, minHeight = 420 }: {
  icon: keyof typeof Ionicons.glyphMap | ReactNode;
  title: string;
  body?: string;
  action?: string;
  onAction?: () => void;
  minHeight?: number;
}) {
  const { theme } = useTheme();
  return (
    <View style={[s.root, { minHeight }]}>
      <View style={[s.icon, { backgroundColor: theme.surface }]}>
        {typeof icon === 'string' ? <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={IconSize.empty} color={theme.textSecondary} /> : icon}
      </View>
      <Text style={[s.title, { color: theme.text }]} allowFontScaling={true}>{noWidow(title)}</Text>
      {!!body && <Text style={[s.body, { color: theme.textSecondary }]} allowFontScaling={true}>{noWidow(body)}</Text>}
      {!!action && !!onAction && <Button label={action} onPress={onAction} style={s.cta} />}
    </View>
  );
}

const s = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingVertical: Layout.section },
  icon: { width: 68, height: 68, borderRadius: 17, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { ...Type.section, textAlign: 'center' },
  body: { ...Type.body, marginTop: 8, textAlign: 'center' },
  cta: { marginTop: 24, paddingHorizontal: 24 },
});
