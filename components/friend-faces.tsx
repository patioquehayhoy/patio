import { useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import type { Friend } from '@/lib/friends-by-place';
import { IconSize, useTheme } from '@/lib/theme';

/** Cada cara tapa 4 de la anterior; el filo del color de la caja las separa. */
const OVERLAP = 4;
const RING = 1;
/** Con letra grande crecen, hasta donde caben tres junto a las estrellas. */
const MAX_SIZE = 24;

/**
 * Las personas que sigues y que siguen este lugar, junto a las estrellas (Parco, 13 dic
 * 2026): caras de 16, hasta tres. Con su filo miden 18, el alto del renglón: la fila no
 * crece. Solo se ven; los nombres los dice VoiceOver en la etiqueta de la fila.
 */
export function FriendFaces({ friends, max = 3 }: { friends: Friend[]; max?: number }) {
  const { theme } = useTheme();
  const { fontScale } = useWindowDimensions();
  // Una foto que no abre se quita: nunca queda un círculo vacío.
  const [broken, setBroken] = useState<string[]>([]);
  const shown = friends.filter((friend) => !broken.includes(friend.avatarUrl)).slice(0, max);
  if (!shown.length) return null;
  const size = Math.min(MAX_SIZE, Math.round(IconSize.inline * Math.max(1, fontScale)));
  const ringSize = size + RING * 2;
  return (
    <View style={styles.faces} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {shown.map((friend, index) => (
        <View key={friend.id} style={[styles.ring, { width: ringSize, height: ringSize, borderRadius: ringSize / 2, backgroundColor: theme.surface, marginLeft: index ? -(OVERLAP + RING * 2) : 0 }]}>
          <Image
            source={{ uri: friend.avatarUrl }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            onError={() => setBroken((current) => [...current, friend.avatarUrl])}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // El filo no cuenta: la primera cara queda a 8 de las estrellas.
  faces: { flexDirection: 'row', alignItems: 'center', flexShrink: 0, marginHorizontal: -RING },
  ring: { alignItems: 'center', justifyContent: 'center' },
});
