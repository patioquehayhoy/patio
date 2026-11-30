import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, PanResponder, ScrollView, StyleSheet, Text, TouchableWithoutFeedback, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Edge } from '@/components/edge';
import { SheetGrabber } from '@/components/sheet-grabber';
import { Group, Row } from '@/components/group';
import { AvatarCircle } from '@/components/avatar-circle';
import { fonderoPalette } from '@/lib/fondero-palette';
import { isVerticalSheetDrag, SHEET_DISMISS_MS, SHEET_SCRIM, SHEET_SPRING, shouldDismissSheet } from '@/lib/sheet-motion';
import { Layout, Radius, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

export type DishLikeAuthor = { name: string; avatarUrl?: string; label: string };

// El total de un platillo se acumula entre publicaciones a propósito
// (canonicalDishName en lib/menu-store.ts) — no es "la milanesa del
// martes", es "la milanesa" completa. Tocar una notificación de like abre
// este detalle para que ese acumulado sea visible, no solo el número
// suelto de la fila (pedido explícito de Alejandro 2026-08-29).
export function DishLikeDetailSheet({ visible, onClose, dishName, authors }: {
  visible: boolean;
  onClose: () => void;
  dishName: string;
  authors: DishLikeAuthor[];
}) {
  const { theme } = useTheme();
  const c = fonderoPalette(theme.isDark);
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const [rendered, setRendered] = useState(visible);

  useEffect(() => {
    if (visible) {
      translateY.setValue(screenHeight);
      setRendered(true);
      Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
    } else if (rendered) {
      Animated.timing(translateY, { toValue: screenHeight, duration: SHEET_DISMISS_MS, useNativeDriver: true }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, screenHeight]);

  // El "grabber" existía solo como dibujo — no respondía al arrastre, una
  // afordancia que prometía un gesto y no lo cumplía. Mismo PanResponder
  // ya probado en save-to-list-sheet.tsx: suelta pasado el umbral (70pt o
  // velocidad>0.9) cierra desde donde iba el dedo, si no regresa con
  // resorte (pedido Alejandro 2026-08-30, fundamentos de gesto Apple).
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => isVerticalSheetDrag(gesture.dx, gesture.dy),
    onPanResponderMove: (_event, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_event, gesture) => {
      if (shouldDismissSheet(gesture.dy, gesture.vy)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onClose();
        return;
      }
      Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
    },
    onPanResponderTerminate: () => {
      Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
    },
  })).current;

  const backdropOpacity = translateY.interpolate({ inputRange: [0, screenHeight], outputRange: [1, 0], extrapolate: 'clamp' });

  if (!rendered) return null;

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={onClose} accessibilityLabel="Cerrar">
          <Animated.View style={[s.backdrop, { opacity: backdropOpacity }]} />
        </TouchableWithoutFeedback>
        <Animated.View style={[s.sheet, { maxHeight: screenHeight * 0.7, paddingBottom: insets.bottom || 20, transform: [{ translateY }] }]}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
          <View pointerEvents="none" style={[s.tint, { backgroundColor: theme.isDark ? 'rgba(20,21,24,0.72)' : 'rgba(255,255,255,0.70)' }]} />
          <View {...pan.panHandlers}><SheetGrabber /></View>
          <View style={s.header}>
            <Text style={[s.title, { color: c.text }]}>{noWidow(dishName)}</Text>
            <Text style={[s.subtitle, { color: c.textSecondary }]}>{authors.length === 1 ? '1 like en total' : `${authors.length} likes en total`}</Text>
          </View>
          {/* La lista crece con los likes; el panel tiene tope de 70 % y la
              lista hace scroll dentro en vez de cortarse. */}
          <ScrollView style={s.list} showsVerticalScrollIndicator={false}>
            <Group style={s.group}>
              {authors.map((author, index) => (
                <Row key={`${author.name}-${index}`} lead={<AvatarCircle name={author.name} avatarUrl={author.avatarUrl} backgroundColor={c.iconBg} textColor={c.textSecondary} />} title={author.name} strong sub={author.label} />
              ))}
            </Group>
          </ScrollView>
          <Edge sheet />
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: SHEET_SCRIM },
  sheet: { borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden' },
  tint: StyleSheet.absoluteFillObject,
  header: { paddingHorizontal: Layout.label, paddingBottom: 12 },
  title: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  subtitle: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  list: { flexShrink: 1 },
  group: { marginHorizontal: Layout.screen },
});
