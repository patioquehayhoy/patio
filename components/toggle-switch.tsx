import * as Haptics from 'expo-haptics';
import { Switch } from 'react-native';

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
  return (
    <Switch
      value={value}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      trackColor={{ true: activeColor ?? theme.accent }}
      onValueChange={(next) => {
        Haptics.selectionAsync().catch(() => {});
        onValueChange(next);
      }}
    />
  );
}
