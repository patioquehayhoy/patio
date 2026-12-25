import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';

import { useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';

type Props = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  /** Color del track encendido. Default: accent del tema. */
  activeColor?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function ToggleSwitch({ value, onValueChange, activeColor, disabled = false, accessibilityLabel }: Props) {
  const { theme } = useTheme();
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    // Reducir movimiento: el círculo va directo a su lugar.
    if (reduce) { anim.setValue(value ? 1 : 0); return; }
    Animated.spring(anim, { toValue: value ? 1 : 0, useNativeDriver: false, speed: 20, bounciness: 0 }).start();
  }, [anim, value, reduce]);
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [2, 20] });
  const trackBg = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.isDark ? 'rgba(255,255,255,0.22)' : '#cbced4', activeColor ?? theme.accent],
  });
  return (
    <TouchableOpacity
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={{ top: 9, bottom: 9, left: 4, right: 4 }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onValueChange(!value);
      }}
      activeOpacity={0.7}>
      <Animated.View style={[s.track, disabled && s.disabled, { backgroundColor: trackBg }]}>
        <Animated.View style={[s.thumb, { transform: [{ translateX }] }]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  track: { width: 44, height: 26, borderRadius: 13, borderCurve: 'continuous', justifyContent: 'center', paddingHorizontal: 1 },
  thumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 2 },
  disabled: { opacity: 0.5 },
});
