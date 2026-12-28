import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View, type View as RNView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Edge } from '@/components/edge';
import { Lit, usePressed } from '@/components/group';
import { iconCentering } from '@/lib/icon-optics';
import { SHEET_SPRING } from '@/lib/sheet-motion';
import { Motion, Radius, Type, useTheme, type Theme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { noWidow } from '@/lib/typography';
import { floatingSurfaceShadow } from '@/lib/surface-styles';

// Traduce el PATRÓN del menú contextual real de iOS (UIMenu — Archivos,
// Fotos, Notas: aparece anclado junto al botón que tocaste, no desde abajo,
// sin fila de "Cancelar" porque tocar fuera ya cierra) al lenguaje visual de
// Patio (vidrio, tipografía de marca, geometría redondeada) — NUNCA al
// chrome literal de iOS. Auditado 2026-08-24: usar el UIMenu real (nativo,
// gris de sistema) rompería la identidad de marca justo como ya rompía
// Alert.alert — la app tiene diseño propio en todo lo que es navegación/menú
// suyo; lo nativo queda solo para cámara, share sheet, selector de fotos y
// pickers estándar, donde el usuario YA espera ver el sistema.
export type ActionSheetOption = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  sectionLabel?: string;
  selected?: boolean;
  accessibilityHint?: string;
  description?: string;
  afterDismiss?: boolean;
  destructive?: boolean;
  onPress: () => void;
};

type ActionSheetProps = {
  visible: boolean;
  anchorRef: React.RefObject<RNView | null>;
  title?: string;
  options: ActionSheetOption[];
  onDismiss: () => void;
};

/** Un renglón de menú: texto a la izquierda, ícono a la derecha; se ilumina al tocarlo, a 6 del menú. */
export function MenuRow({ label, icon, description, destructive = false, mark, selected, accessibilityHint, onPress }: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description?: string;
  destructive?: boolean;
  /** El menú elige algo: deja la columna de la palomita. */
  mark?: boolean;
  selected?: boolean;
  accessibilityHint?: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const [pressed, press] = usePressed();
  const color = destructive ? theme.danger : selected ? theme.accent : theme.text;
  return (
    <TouchableOpacity
      activeOpacity={1}
      {...press}
      onPress={onPress}
      style={rowStyles.row}
      accessibilityRole="button"
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected === undefined ? undefined : { selected }}>
      <Lit on={pressed || !!selected} style={rowStyles.lit} />
      {mark && <View style={rowStyles.mark}>{selected && <Ionicons name="checkmark" size={20} color={color} style={iconCentering('checkmark', 20)} />}</View>}
      <View style={rowStyles.body}>
        <Text style={[rowStyles.text, { color }]}>{noWidow(label)}</Text>
        {!!description && <Text style={[rowStyles.description, { color: theme.textSecondary }]}>{noWidow(description)}</Text>}
      </View>
      <Ionicons name={icon} size={20} color={color} style={iconCentering(icon, 20)} />
    </TouchableOpacity>
  );
}

const rowStyles = StyleSheet.create({
  row: { minHeight: 46, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  // Filas chicas: lo iluminado llena el renglón y deja 6 a los lados.
  lit: { top: 1, bottom: 1 },
  mark: { width: 20, alignItems: 'center' },
  body: { flex: 1, paddingVertical: 8 },
  text: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
  description: { marginTop: 2, fontSize: 13, lineHeight: 18 },
});

/** 240, y crece con la letra como los menús de iOS: ninguna palabra se parte. */
export const menuWidthFor = (fontScale: number) => Math.round(240 * Math.min(Math.max(fontScale, 1), 1.45));
const GAP = 8;

export function ActionSheet({ visible, anchorRef, title, options, onDismiss }: ActionSheetProps) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const { width: screenWidth, height: screenHeight, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const menuWidth = Math.min(menuWidthFor(fontScale), screenWidth - insets.left - insets.right - GAP * 2);
  // Como los menús de iOS: la palomita (si el menú elige algo) a la izquierda,
  // el texto y el ícono a la derecha; lo que borra va en rojo, texto e ícono.
  const marks = options.some((option) => option.selected !== undefined);
  const estimatedHeight = options.length * 46 + options.filter((option) => option.description).length * 40 + options.filter((option) => option.sectionLabel).length * 32 + (title ? 34 : 0) + 12;
  // Reducir movimiento: el menú no crece, solo se desvanece (HIG, Motion).
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [layout, setLayout] = useState<{ top?: number; bottom?: number; left: number; maxHeight: number } | null>(null);
  const deferredAction = useRef<(() => void) | null>(null);
  const finishDismiss = useCallback(() => {
    const action = deferredAction.current;
    deferredAction.current = null;
    action?.();
  }, []);

  // UIKit reports the actual end of dismissal. Android's Modal has no
  // onDismiss event; with animationType=none, wait for the hidden render.
  useEffect(() => {
    if (visible || Platform.OS === 'ios') return;
    const frame = requestAnimationFrame(finishDismiss);
    return () => cancelAnimationFrame(frame);
  }, [visible, finishDismiss]);

  useEffect(() => {
    if (!visible || !anchorRef.current) return;
    let cancelled = false;
    anchorRef.current.measureInWindow((x, y, width, height) => {
      if (cancelled) return;
      const topEdge = insets.top + GAP;
      const bottomEdge = screenHeight - insets.bottom - GAP;
      const below = Math.min(bottomEdge - 44, Math.max(topEdge, y + height + GAP));
      const above = Math.max(topEdge + 44, Math.min(bottomEdge, y - GAP));
      const spaceBelow = bottomEdge - below;
      const spaceAbove = above - topEdge;
      const left = Math.min(Math.max(insets.left + GAP, x + width - menuWidth), screenWidth - insets.right - menuWidth - GAP);
      if (spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove) {
        setLayout({ top: below, left, maxHeight: spaceBelow });
      } else {
        setLayout({ bottom: screenHeight - above, left, maxHeight: spaceAbove });
      }
    });
    scale.setValue(reduce ? 1 : 0.9);
    opacity.setValue(0);
    Animated.parallel([
      ...(reduce ? [] : [Animated.spring(scale, { toValue: 1, ...SHEET_SPRING })]),
      Animated.timing(opacity, { toValue: 1, duration: Motion.ms, useNativeDriver: true }),
    ]).start();
    return () => { cancelled = true; };
  }, [visible, anchorRef, scale, opacity, screenWidth, screenHeight, insets.top, insets.bottom, insets.left, insets.right, menuWidth, estimatedHeight, reduce]);

  const runOption = useCallback((option: ActionSheetOption) => {
    if (option.afterDismiss) deferredAction.current = option.onPress;
    onDismiss();
    if (!option.afterDismiss) option.onPress();
  }, [onDismiss]);

  // Keep the native modal mounted while hidden so iOS can send onDismiss.
  if (!layout) return null;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onDismiss} onDismiss={finishDismiss}>
      {/* VoiceOver se queda en el menú y puede salir de él: con el gesto de escape (la «Z» con
          dos dedos) o tocando «Cerrar menú», que es el fondo. */}
      <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={onDismiss}>
      <TouchableWithoutFeedback onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Cerrar menú">
        <View style={StyleSheet.absoluteFillObject} />
      </TouchableWithoutFeedback>
      <Animated.View
        style={[
          s.menu,
          { width: menuWidth, ...layout },
          { opacity, transform: [{ scale }] },
        ]}>
        <BlurView intensity={theme.isDark ? 26 : 30} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
        <View pointerEvents="none" style={s.tint} />
        <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        {!!title && (
          <View style={s.titleRow}><Text style={s.titleText} accessibilityRole="header">{noWidow(title)}</Text></View>
        )}
        {options.map((option, index) => (
          <View key={option.label}>
            {!!option.sectionLabel && (
              <View style={[s.sectionLabelRow, index > 0 && s.divider]}>
                <Text style={s.sectionLabelText} accessibilityRole="header">{noWidow(option.sectionLabel)}</Text>
              </View>
            )}
            <MenuRow label={option.label} icon={option.icon} description={option.description} destructive={option.destructive} mark={marks} selected={option.selected} accessibilityHint={option.accessibilityHint} onPress={() => runOption(option)} />
          </View>
        ))}
        </ScrollView>
        <Edge />
      </Animated.View>
      </View>
    </Modal>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    menu: { position: 'absolute', borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden', ...floatingSurfaceShadow(t.isDark) },
    // 6 arriba y abajo, como a los lados de lo iluminado.
    content: { paddingVertical: 5 },
    tint: { ...StyleSheet.absoluteFillObject, backgroundColor: t.isDark ? 'rgba(28,29,32,0.78)' : 'rgba(255,255,255,0.78)' },
    titleRow: { minHeight: 34, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
    titleText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: t.textSecondary, textAlign: 'center' },
    sectionLabelRow: { minHeight: 32, paddingHorizontal: 16, justifyContent: 'flex-end', paddingBottom: 4 },
    sectionLabelText: { ...Type.label, color: t.textSecondary },
    // Entre grupos del menú sí va una línea (como iOS); entre renglones, no.
    divider: { marginTop: 5, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line },
  });
}
