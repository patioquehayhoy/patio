import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { forwardRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Edge } from '@/components/edge';
import { iconCentering } from '@/lib/icon-optics';
import { IconSize, Press, useTheme } from '@/lib/theme';

/**
 * El círculo de vidrio de la ficha: «‹», compartir, la campana y el engrane de arriba.
 * Una sola pieza desde el 6 dic 2026 (Parco: «que el botón de compartir dentro de una
 * lista esté igual que en el de ficha»): la ficha y las listas comparten este botón.
 * El vidrio llena todo el círculo y el contorno va encima (`Edge`): con el contorno en el mismo
 * botón que recorta, el vidrio quedaba a 1 de la orilla y el círculo se veía cortado arriba, abajo
 * y a los lados (QA de Parco, 22 dic 2026).
 */
export const GlassIcon = forwardRef<View, {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  color?: string;
  selected?: boolean;
  disabled?: boolean;
}>(function GlassIcon({ name, onPress, label, color, selected, disabled = false }, ref) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      ref={ref}
      style={styles.glass}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={Press.control}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, ...(selected === undefined ? null : { selected }) }}>
      <BlurView intensity={theme.isDark ? 24 : 40} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.glass }]} />
      <Ionicons name={name} size={IconSize.control} color={disabled ? theme.textMute : color ?? theme.text} style={iconCentering(name, IconSize.control)} />
      <Edge radius={22} round />
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  glass: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 4 },
});
