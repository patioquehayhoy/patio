import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { forwardRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { BusySwap } from '@/components/busy';
import { Edge } from '@/components/edge';
import { iconCentering } from '@/lib/icon-optics';
import { CLEAR_GLASS, floatingSurfaceShadow, regularGlass } from '@/lib/surface-styles';
import { IconSize, Press, useTheme } from '@/lib/theme';

/**
 * El círculo de vidrio de toda la app: «‹», «×», compartir, la campana, el engrane, «···» y «Volver
 * arriba». Una sola pieza desde el 6 dic 2026 (Parco: «que el botón de compartir dentro de una
 * lista esté igual que en el de ficha») y, desde el 24 dic, también la de las pantallas del negocio
 * (Crear, el editor, la vista previa, la reseña), que era otro círculo de 40 con fondo sólido.
 * Mide 44, lo que pide Apple para tocar. Dos vidrios, como Apple (lib/surface-styles):
 * - el de siempre, sobre la interfaz: sigue al tema;
 * - `onPhoto`, sobre una foto (la ficha): transparente, con el ícono y el contorno en blanco,
 *   igual en claro y en oscuro; la foto lleva arriba el velo de 35 % (`PHOTO_SCRIM`).
 * El vidrio llena todo el círculo y el contorno va encima (`Edge`): con el contorno en el mismo
 * botón que recorta, el vidrio quedaba a 1 de la orilla y el círculo se veía cortado (QA de Parco,
 * 22 dic 2026). La sombra, la de lo que flota (la de oscuro sobre una foto), va en una vista
 * aparte: en la que recorta, iOS no la dibuja.
 */
export const GlassIcon = forwardRef<View, {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  color?: string;
  selected?: boolean;
  disabled?: boolean;
  /** La rueda en lugar del ícono mientras se hace lo que pediste (components/busy). */
  busy?: boolean;
  onPhoto?: boolean;
}>(function GlassIcon({ name, onPress, label, color, selected, disabled = false, busy = false, onPhoto = false }, ref) {
  const { theme } = useTheme();
  const glass = onPhoto ? CLEAR_GLASS : regularGlass(theme.isDark);
  const ink = onPhoto ? CLEAR_GLASS.ink : theme.text;
  const off = onPhoto ? CLEAR_GLASS.muted : theme.textMute;
  return (
    <View style={[styles.shadow, floatingSurfaceShadow(onPhoto || theme.isDark)]}>
      <TouchableOpacity
        ref={ref}
        style={styles.glass}
        onPress={onPress}
        disabled={disabled || busy}
        activeOpacity={Press.control}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled, busy, ...(selected === undefined ? null : { selected }) }}>
        <BlurView intensity={glass.intensity} tint={glass.tint} style={StyleSheet.absoluteFillObject} />
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: onPhoto ? CLEAR_GLASS.wash : theme.glass }]} />
        <BusySwap busy={busy} color={ink}>
          <Ionicons name={name} size={IconSize.control} color={disabled ? off : color ?? ink} style={iconCentering(name, IconSize.control)} />
        </BusySwap>
        <Edge radius={22} round onPhoto={onPhoto} />
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  shadow: { width: 44, height: 44, borderRadius: 22 },
  glass: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
