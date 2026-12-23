import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useEffect, type ComponentProps } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Edge } from '@/components/edge';
import { floatingSurfaceShadow, sheetSurfaceTint } from '@/lib/surface-styles';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * El aviso que flota abajo cuando algo quedó en otro lado y no se ve a dónde: al seguir un lugar
 * (sus avisos, con «Cambiar») y al guardar la lista de alguien (Parco, 22 dic 2026: «no se sabe
 * qué hace… ¿se guarda en…?»). Un ícono, una frase, a lo mucho una acción y la ✕. Se va cuando la
 * persona hace algo: lo cierra, toca la acción o se desplaza (la pantalla llama a `onClose`);
 * nunca por tiempo, para que no se pierda sin verse (CLAUDE.md, «Vidrio»).
 */
export function Toast({ icon, text, action, onClose, bottom }: {
  icon: ComponentProps<typeof Ionicons>['name'];
  text: string;
  action?: { label: string; accessibilityLabel: string; onPress: () => void };
  onClose: () => void;
  /** Distancia a la orilla de abajo (el área segura y lo que haya abajo). */
  bottom: number;
}) {
  const { theme } = useTheme();
  const s = styles(theme);
  // VoiceOver lo dice al salir (en Android lo dice la región viva).
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text); }, [text]);
  return (
    <View style={[s.toast, { bottom }, floatingSurfaceShadow(theme.isDark)]} accessibilityLiveRegion="polite">
      <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={[s.inner, { backgroundColor: sheetSurfaceTint(theme.isDark) }]}>
        <Ionicons name={icon} size={20} color={theme.text} />
        <Text style={s.text} allowFontScaling={true}>{noWidow(text)}</Text>
        {action && (
          <TouchableOpacity style={s.action} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={action.accessibilityLabel} onPress={action.onPress}>
            <Text style={s.actionText} allowFontScaling={true}>{action.label}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={s.close} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose}>
          <Ionicons name="close" size={16} color={theme.textSecondary} />
        </TouchableOpacity>
        <Edge radius={28} />
      </BlurView>
    </View>
  );
}

const styles = (t: Theme) => StyleSheet.create({
  toast: { position: 'absolute', left: Layout.screen, right: Layout.screen, borderRadius: 28, borderCurve: 'continuous' },
  inner: { minHeight: 56, paddingLeft: 16, paddingRight: 4, borderRadius: 28, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1, minWidth: 0, ...Type.body, fontWeight: '400', color: t.text },
  action: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  actionText: { ...Type.body, fontWeight: '700', color: t.accent },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
