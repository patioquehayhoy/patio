import { Image } from 'expo-image';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { tileSize } from '@/lib/menu-tile';

// Compartido entre Actividad (Fondero) y Notificaciones (Foodie): avatar
// circular con foto real si existe, iniciales si no — mismo patrón que ya
// usa Instagram para cualquier fila de actividad. Recibe colores sueltos en
// vez de un objeto de paleta completo para no acoplarse a FonderoColors ni
// a Theme — ambos lados tienen su propio tipo de paleta.
export function AvatarCircle({ name, avatarUrl, backgroundColor, textColor, size: fixedSize }: {
  name: string;
  avatarUrl?: string;
  backgroundColor: string;
  textColor: string;
  /** Sin medida ocupa el recuadro de su fila: 44, y crece con la letra. */
  size?: number;
}) {
  const { fontScale } = useWindowDimensions();
  const size = fixedSize ?? tileSize(fontScale);
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (avatarUrl) return <Image source={{ uri: avatarUrl }} style={shape} contentFit="cover" cachePolicy="memory-disk" recyclingKey={avatarUrl} />;
  return (
    <View style={[shape, styles.fallback, { backgroundColor }]}>
      <Text style={[styles.initial, { color: textColor, fontSize: Math.max(11, size * 0.375) }]} allowFontScaling={false}>{(name[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontWeight: '700' },
});
