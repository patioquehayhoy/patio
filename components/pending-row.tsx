import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconTile, Row } from '@/components/group';
import { TextButton } from '@/components/text-button';
import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Lo que te falta hoy (Parco, 28 dic 2026, opción A de docs/design/hoy-pendientes-2026-12-28.png): el
 * ícono de lo que es (reseña, compartir, mañana), la frase, su detalle y la acción en texto. Sin casilla:
 * un circulito vacío parecía una casilla que nunca se palomeaba; lo pendiente se va solo al hacerlo.
 * La acción del primero va en acento (la que se espera en la pantalla) y las demás en gris: quien arma
 * la lista dice cuál es la primera con `first`, nunca cada pantalla con su color. El ícono va en su recuadro de 44,
 * como toda fila (Parco, 28 dic 2026, docs/design/pendientes-y-vacios-2026-12-28.png: suelto «quedaba volando»).
 */
export function PendingRow({ icon, title, detail, action, first = false, onPress, accessibilityLabel, accessibilityHint, detailLines }: {
  icon: keyof typeof Ionicons.glyphMap;
  title: ReactNode;
  detail?: string;
  action: string;
  first?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  detailLines?: number;
}) {
  const { theme } = useTheme();
  return (
    <Row top onPress={onPress} lead={<IconTile icon={icon} />}
      accessibilityLabel={`${accessibilityLabel}. ${action}`} accessibilityHint={accessibilityHint}>
      {typeof title === 'string'
        ? <Text style={[s.sentence, { color: theme.text }]}>{noWidow(title)}</Text>
        : title}
      {!!detail && <Text style={[s.detail, { color: theme.textSecondary }]} numberOfLines={detailLines}>{noWidow(detail)}</Text>}
      <View style={s.action}>
        <TextButton label={action} tone={first ? 'accent' : 'neutral'} size={15} onPress={onPress} />
      </View>
    </Row>
  );
}

const s = StyleSheet.create({
  sentence: { ...Type.row, fontWeight: '400' },
  detail: { ...Type.note, marginTop: 2 },
  action: { flexDirection: 'row', marginTop: -4, marginBottom: -12 },
});
