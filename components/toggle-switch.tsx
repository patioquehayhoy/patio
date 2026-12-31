import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { useTheme } from '@/lib/theme';

type Props = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  /** Color del track encendido. Default: accent del tema. */
  activeColor?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/**
 * El interruptor del sistema (Parco, 30 dic 2026: «como lo hace Apple en esos apagados o prendidos»): en iOS es el
 * `UISwitch` de Apple, con su tamaño, su vidrio, su arrastre y lo que hace con Reducir movimiento; en Android, el de
 * Android. Solo se le pone el acento de Patio encendido. Antes era uno dibujado a mano (44 × 26).
 */
export function ToggleSwitch({ value, onValueChange, activeColor, disabled = false, accessibilityLabel }: Props) {
  const { theme } = useTheme();
  // En claro, el riel apagado de iOS 26 casi no se ve sobre una caja blanca (QA de Parco, 31 dic 2026: «como que
  // desaparecen»). Debajo va el gris del sistema, del tamaño que mide el interruptor: el suyo es translúcido y los
  // dos juntos quedan como el de Ajustes del iPhone. React Native solo deja pintarlo con una esquina fija de 16.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const under = Platform.OS === 'ios' && !theme.isDark && !value && size;
  return (
    <View>
      {under ? <View pointerEvents="none" style={[s.under, { width: size.width, height: size.height, borderRadius: size.height / 2, backgroundColor: theme.fill }]} /> : null}
      <Switch
        value={value}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel}
        trackColor={{ true: activeColor ?? theme.accent }}
        onLayout={(event) => { const { width, height } = event.nativeEvent.layout; setSize({ width, height }); }}
        onValueChange={(next) => {
          Haptics.selectionAsync().catch(() => {});
          onValueChange(next);
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  under: { position: 'absolute', top: 0, left: 0 },
});
