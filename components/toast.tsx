import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BusySwap } from '@/components/busy';
import { Edge } from '@/components/edge';
import { floatingSurfaceShadow, sheetSurfaceTint } from '@/lib/surface-styles';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/** Lo que dura a la vista (Parco y Jev, 24 dic 2026: 62 % quiere que se vaya solo a los 4 s). */
export const TOAST_MS = 4000;

/**
 * El aviso que flota abajo cuando algo quedó en otro lado y no se ve a dónde: al seguir un lugar
 * (sus avisos, con «Cambiar»), al guardar la lista de alguien (Parco, 22 dic 2026: «no se sabe
 * qué hace… ¿se guarda en…?») y al copiar una cuenta. Un ícono, una frase, a lo mucho una acción
 * y la ✕. Se va solo a los 4 s (Parco, 24 dic 2026: «ok con que se vaya solo el aviso»), como el
 * Snackbar de Android, y antes si la persona lo cierra, toca la acción o se desplaza (la pantalla
 * llama a `onClose`). Mientras el dedo está encima no se va, y al soltarlo vuelve a contar desde
 * cero (lo mismo hace el Snackbar). Con VoiceOver o TalkBack se queda hasta que lo cierres: el
 * Snackbar deja sin tiempo el que lleva acción con el lector de pantalla, y aquí todos llevan la ✕.
 * En Android dura lo que pida «Tiempo para actuar» en Accesibilidad, si es más.
 */
export function Toast({ icon, text, action, onClose, bottom, persistent }: {
  icon: ComponentProps<typeof Ionicons>['name'];
  text: string;
  /** `busy`: la rueda en el lugar de la palabra mientras se cumple. */
  action?: { label: string; accessibilityLabel: string; onPress: () => void; busy?: boolean };
  onClose?: () => void;
  /** Excepción a los 4 s (Parco, 28 dic 2026): el del Mapa sin lugares no cuenta ni lleva ✕; se
   * queda hasta que los lugares cargan y lo quita quien lo puso. */
  persistent?: boolean;
  /** Distancia a la orilla de abajo (el área segura y lo que haya abajo). */
  bottom: number;
}) {
  const { theme } = useTheme();
  const s = styles(theme);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  const [held, setHeld] = useState(false);
  // null mientras se pregunta: no empieza a contar hasta saber si hay lector de pantalla.
  const [reader, setReader] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isScreenReaderEnabled().then((on) => { if (alive) setReader(on); }, () => { if (alive) setReader(false); });
    const listener = AccessibilityInfo.addEventListener('screenReaderChanged', (on: boolean) => setReader(on));
    return () => { alive = false; listener.remove(); };
  }, []);
  useEffect(() => {
    if (persistent) return;
    if (held || reader !== false) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number) => { if (alive) timer = setTimeout(() => close.current?.(), Math.max(ms, TOAST_MS)); };
    AccessibilityInfo.getRecommendedTimeoutMillis(TOAST_MS).then(wait, () => wait(TOAST_MS));
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, [held, reader, text, persistent]);
  // VoiceOver lo dice al salir (en Android lo dice la región viva).
  useEffect(() => { if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text); }, [text]);
  return (
    <View
      style={[s.toast, { bottom }, floatingSurfaceShadow(theme.isDark)]}
      accessibilityLiveRegion="polite"
      onTouchStart={() => setHeld(true)}
      onTouchEnd={() => setHeld(false)}
      onTouchCancel={() => setHeld(false)}>
      <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={[s.inner, persistent && s.innerPersistent, { backgroundColor: sheetSurfaceTint(theme.isDark) }]}>
        <Ionicons name={icon} size={20} color={theme.text} />
        <Text style={s.text} allowFontScaling={true}>{noWidow(text)}</Text>
        {action && (
          <TouchableOpacity style={s.action} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={action.accessibilityLabel} accessibilityState={{ busy: !!action.busy, disabled: !!action.busy }} disabled={action.busy} onPress={action.onPress}>
            <BusySwap busy={!!action.busy} color={theme.accent}>
              <Text style={s.actionText} allowFontScaling={true}>{action.label}</Text>
            </BusySwap>
          </TouchableOpacity>
        )}
        {!persistent && (
          <TouchableOpacity style={s.close} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose}>
            <Ionicons name="close" size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
        <Edge radius={28} />
      </BlurView>
    </View>
  );
}

const styles = (t: Theme) => StyleSheet.create({
  toast: { position: 'absolute', left: Layout.screen, right: Layout.screen, borderRadius: 28, borderCurve: 'continuous' },
  inner: { minHeight: 56, paddingLeft: 16, paddingRight: 4, borderRadius: 28, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 8 },
  innerPersistent: { paddingRight: 8 },
  text: { flex: 1, minWidth: 0, ...Type.body, fontWeight: '400', color: t.text },
  action: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  actionText: { ...Type.body, fontWeight: '700', color: t.accent },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
