import { useState } from 'react';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import type { Friend } from '@/lib/friends-by-place';
import { sizedPhoto } from '@/lib/photo-size';
import { IconSize, Motion, Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** Cada cara tapa 4 de la anterior; el filo del color de la caja las separa. */
const OVERLAP = 4;
const RING = 1;
/** Con letra grande crecen, hasta donde caben tres junto a las estrellas. */
const MAX_SIZE = 24;

/**
 * Las personas que sigues y que siguen este lugar, junto a las estrellas (Parco, 13 dic
 * 2026): caras de 16, hasta tres. Con su filo miden 18, el alto del renglón: la fila no
 * crece. Tocarlas abre «Personas que sigues» (`openFriendsPanel`, 16 dic 2026).
 */
export function FriendFaces({ friends, max = 3, ringColor }: { friends: Friend[]; max?: number; /** El color de lo que está detrás (la caja o el lienzo). */ ringColor?: string }) {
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
        <View key={friend.id} style={[styles.ring, { width: ringSize, height: ringSize, borderRadius: ringSize / 2, backgroundColor: ringColor ?? theme.surface, marginLeft: index ? -(OVERLAP + RING * 2) : 0 }]}>
          <Image
            source={{ uri: sizedPhoto(friend.avatarUrl, size, true) }}
            cachePolicy="memory-disk"
            style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.fill }}
            transition={Motion.ms}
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
  line: { alignSelf: 'flex-start', maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { ...Type.note, flexShrink: 1 },
});

/**
 * El panel «Personas que sigues» (Parco, 16 dic 2026, still `docs/design/lista-amigos-2026-12-16.png`):
 * a pantalla completa, quiénes de los que sigues siguen ese lugar o esos lugares.
 */
export function openFriendsPanel(placeIds: readonly string[], about: string) {
  router.push({ pathname: '/amigos', params: { lugares: placeIds.join(','), de: about } });
}

/** Las caras y su renglón («Ana, Luis y 3 más siguen estos lugares»); tocarlo abre el panel. */
export function FriendsLine({ friends, text, placeIds, about, ringColor, style }: {
  friends: Friend[];
  text: string;
  placeIds: readonly string[];
  about: string;
  ringColor?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  if (!friends.length || !text) return null;
  return (
    <TouchableOpacity activeOpacity={Press.control} style={[styles.line, style]} hitSlop={LINE_SLOP}
      onPress={() => openFriendsPanel(placeIds, about)} accessibilityRole="button" accessibilityLabel={text} accessibilityHint="Ver quiénes son">
      <FriendFaces friends={friends} ringColor={ringColor ?? theme.bg} />
      <Text style={[styles.text, { color: theme.textSecondary }]} allowFontScaling>{noWidow(text)}</Text>
    </TouchableOpacity>
  );
}

// El renglón mide 18: el toque llega a 44 sin mover nada.
const LINE_SLOP = { top: 13, bottom: 13 };
