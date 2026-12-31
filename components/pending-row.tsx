import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';

import { IconTile, Row } from '@/components/group';
import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * Lo que te falta hoy (Parco, 28 dic 2026, opción A de docs/design/hoy-pendientes-2026-12-28.png): el
 * ícono de lo que es (reseña, compartir, mañana), la frase y su detalle. Sin casilla: un circulito vacío
 * parecía una casilla que nunca se palomeaba; lo pendiente se va solo al hacerlo. Desde el 31 dic 2026 la fila se
 * toca entera y lleva la flecha de las filas (Parco: «Contestar» en texto quedaba flotando y no se leía como algo
 * que se toca); `action` queda para VoiceOver y `first` ya no pinta nada. El ícono va en su recuadro de 44,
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
    <Row top chevron onPress={onPress} lead={<IconTile icon={icon} />}
      accessibilityLabel={`${accessibilityLabel}. ${action}`} accessibilityHint={accessibilityHint}>
      {typeof title === 'string'
        ? <Text style={[s.sentence, { color: theme.text }]}>{noWidow(title)}</Text>
        : title}
      {!!detail && <Text style={[s.detail, { color: theme.textSecondary }]} numberOfLines={detailLines}>{noWidow(detail)}</Text>}
    </Row>
  );
}

const s = StyleSheet.create({
  sentence: { ...Type.row, fontWeight: '400' },
  detail: { ...Type.note, marginTop: 2 },
});
