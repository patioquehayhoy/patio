import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { IconSize, Layout, Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * La barra de toda pantalla que no es raíz: 52 de alto, 14 a los lados, volver de
 * 44, título al centro (17/22) y, a la derecha, una acción o su hueco. Sin `onBack`, el lado
 * izquierdo es solo su hueco: lo que se cierra con «Listo» a la derecha (Agregar lugares).
 */
export function NavBar({ title, onBack, backLabel = 'Volver', icon = 'chevron-back', right, style }: {
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  icon?: 'chevron-back' | 'close';
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  // Con letra grande el título parte en dos renglones: un nombre de lugar o de persona no se corta.
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[s.nav, style]}>
      {onBack ? <TouchableOpacity style={s.side} activeOpacity={Press.control} onPress={onBack} accessibilityRole="button" accessibilityLabel={backLabel}>
        <Ionicons name={icon} size={IconSize.control} color={theme.text} />
      </TouchableOpacity> : <View style={s.side} />}
      {title ? <Text accessibilityRole="header" numberOfLines={fontScale > 1.2 ? 2 : 1} style={[s.title, { color: theme.text }]} allowFontScaling={true}>{noWidow(title)}</Text> : <View style={s.title} />}
      <View style={s.right}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  nav: { minHeight: Layout.nav, paddingHorizontal: Layout.navSide, flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...Type.headline, flex: 1, textAlign: 'center' },
  right: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
