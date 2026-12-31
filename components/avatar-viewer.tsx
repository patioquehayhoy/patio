import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { sizedPhoto } from '@/lib/photo-size';
import { Layout, Motion, useTheme } from '@/lib/theme';

/**
 * La foto del perfil en grande, como Instagram: un círculo al centro sobre el fondo
 * desenfocado; un toque en cualquier parte la cierra (5 dic 2026).
 */
export function AvatarViewer({ url, name, visible, onClose }: { url?: string | null; name: string; visible: boolean; onClose: () => void }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  // A 48 de cada orilla, hasta 320.
  const size = Math.min(320, width - Layout.screen * 6);
  if (!url) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.fill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar foto" accessibilityViewIsModal onAccessibilityEscape={onClose}>
        <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <Image source={{ uri: sizedPhoto(url, size, true) }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.fill }} contentFit="cover" cachePolicy="memory-disk" transition={Motion.ms}
          accessible accessibilityRole="image" accessibilityLabel={`Foto de perfil de ${name}`} />
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
