import { BottomContentFade } from '@/components/bottom-content-fade';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, PanResponder, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useScrollEdges } from '@/lib/use-scroll-edges';
import { useHideTabBarWhile } from '@/lib/tab-bar-visibility';
import { isVerticalSheetDrag, SHEET_DISMISS_MS, SHEET_DRAG_ACTIVATION, SHEET_SCRIM, SHEET_SPRING, shouldDismissSheet } from '@/lib/sheet-motion';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';
import { Edge } from '@/components/edge';
import { SheetGrabber } from '@/components/sheet-grabber';
import { TextButton } from '@/components/text-button';
import { Motion, Radius, type Theme, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { noWidow } from '@/lib/typography';
import { libraryFooterMaxHeight, librarySheetHeight } from '@/lib/layout-metrics';
import { sheetSurfaceTint } from '@/lib/surface-styles';

function sheetStyles(t: Theme) {
  return StyleSheet.create({
    kav: { flex: 1 },
    backdrop: { flex: 1, backgroundColor: SHEET_SCRIM },
    sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden' },
    sheetTint: { ...StyleSheet.absoluteFillObject, backgroundColor: sheetSurfaceTint(t.isDark) },
    grabberTouch: { alignItems: 'center', flexShrink: 0 },
    panelHeader: { width: '100%', paddingHorizontal: 16, paddingBottom: 4 },
    toolbar: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 8, rowGap: 4 },
    titleSlot: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
    titleRow: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8, alignItems: 'center' },
    backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    panelTitle: { textAlign: 'center', flexShrink: 1, fontSize: 17, lineHeight: 22, fontWeight: '700', color: t.text },
    panelActions: { minWidth: 44, maxWidth: '100%', minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, flexShrink: 0 },
    headerIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    // Toda acción en texto de la cabecera, a 8 de su orilla: «Limpiar», «Nueva lista» y «Listo» caen en el mismo lugar.
    headerTextAction: { paddingHorizontal: 8, flexShrink: 0 },
  });
}

type LibrarySheetProps = {
  visible: boolean; onClose: () => boolean | void; /** Ya no se ve: momento de abrir otra pantalla. */ onClosed?: () => void; title: string; viewKey?: string; onClear?: () => void; onBack?: () => void;
  preferredHeight: number; hideTitle?: boolean; hideClose?: boolean;
  /** «+ Nueva lista» arriba a la derecha: en acento si es lo que se espera ahí; `neutral` si la pantalla ya tiene la suya (Destino: «Mover»). */
  onCreate?: () => void; createTone?: 'accent' | 'neutral'; leadingAction?: React.ReactNode; headerActions?: React.ReactNode; footer?: React.ReactNode; dismissDisabled?: boolean; editing?: boolean; preserveBrowsingHeight?: boolean; stabilizeEditor?: boolean; editor?: React.ReactNode;
  children: React.ReactNode; overlay?: React.ReactNode; onOverlayClose?: () => void; theme: ReturnType<typeof useTheme>['theme'];
};

export function LibrarySheet(props: LibrarySheetProps) {
  const { visible, onClose, onClosed, dismissDisabled, overlay, onOverlayClose, theme } = props;
  // Baja con lo último que enseñó. Quien la abre ya cambió su estado al
  // cerrarla (Filtros pasaba a Listas, con otro alto) y ese cambio se asomaba
  // uno o dos cuadros mientras bajaba: el «brinco» (QA de Parco, 22 dic 2026).
  const shown = useRef(props);
  if (visible) shown.current = props;
  const { title, viewKey: viewKeyProp, onClear, onBack, hideTitle, hideClose, onCreate, createTone = 'accent', leadingAction, headerActions, footer, editing, preserveBrowsingHeight, stabilizeEditor, editor, preferredHeight, children } = shown.current;
  // Cada vez que abre empieza arriba y se mide de nuevo; al cerrarse no se
  // remonta (antes volvía arriba mientras bajaba).
  const openings = useRef(0);
  const wasVisible = useRef(false);
  if (visible && !wasVisible.current) openings.current += 1;
  wasVisible.current = visible;
  const s = sheetStyles(theme);
  // El título puede cambiar dentro de la misma vista ("2 seleccionadas"); la
  // vista, no el título, decide cuándo se remonta el scroll y se re-mide.
  const viewKey = viewKeyProp ?? title;
  const scrollKey = `${openings.current}:${viewKey}`;
  const edges = useScrollEdges(scrollKey);
  useHideTabBarWhile(visible);
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight, fontScale } = useWindowDimensions();
  const { keyboardInset, keyboardVisible, viewportHeight } = useSheetKeyboard();
  const [leadingMeasures, setLeadingMeasures] = useState<Record<string, number>>({});
  const [trailingMeasures, setTrailingMeasures] = useState<Record<string, number>>({});
  const leadingWidth = leadingMeasures[viewKey] ?? 44;
  const trailingWidth = trailingMeasures[viewKey] ?? 44;
  const sideWidth = Math.max(44, leadingWidth, trailingWidth);
  const controlsMeasured = leadingMeasures[viewKey] !== undefined && trailingMeasures[viewKey] !== undefined;
  const titleKey = `${title}:${fontScale}`;
  const [titleMeasure, setTitleMeasure] = useState({ key: '', width: 0 });
  // Measure the actual themed text; a fixed 128 pt minimum split even short titles.
  const titleWidth = titleMeasure.key === titleKey ? titleMeasure.width : title.length * 9 * fontScale;
  const separateTitle = fontScale > 1.4 || screenWidth - 32 - sideWidth * 2 < titleWidth + 16;
  const [contentSizes, setContentSizes] = useState<Record<string, number>>({});
  const contentHeight = contentSizes[viewKey] ?? 0;
  const [headerHeight, setHeaderHeight] = useState(68);
  const [footerHeight, setFooterHeight] = useState(60);
  // La hoja sigue por debajo del teclado (mismo cuerpo, mismo vidrio): las
  // esquinas redondeadas del teclado ya no dejan ver el mapa como un filo.
  const bottomPadding = keyboardVisible ? 8 : insets.bottom || 8;
  const naturalHeight = contentHeight > 0
    ? headerHeight + contentHeight + (footer ? bottomPadding : 0)
    : preferredHeight + bottomPadding;
  const measuredHeight = librarySheetHeight({ available: screenHeight - insets.top - 16,
    preferred: preferredHeight, natural: naturalHeight, header: headerHeight,
    footer: footer ? footerHeight : 0, safeBottom: bottomPadding, fontScale });
  const browsingHeight = useRef(measuredHeight);
  if (!editing && !preserveBrowsingHeight && !stabilizeEditor) browsingHeight.current = measuredHeight;
  // Preserve physical height while the naming field mounts and the keyboard
  // opens; only move further when the field really needs more visible space.
  const sheetHeight = stabilizeEditor
    ? Math.max(measuredHeight, browsingHeight.current - keyboardInset)
    : editing ? browsingHeight.current : measuredHeight;
  const translateY = useRef(new Animated.Value(sheetHeight)).current;
  // Reducir movimiento: la hoja no se desliza solita, se desvanece en su lugar (HIG, Motion).
  const reduce = useReduceMotion();
  const fade = useRef(new Animated.Value(1)).current;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const dismissDisabledRef = useRef(!!dismissDisabled);
  dismissDisabledRef.current = !!dismissDisabled;
  const animatedClose = useRef(false);
  const [rendered, setRendered] = useState(visible);
  const visibleSheetHeight = Math.max(0, Math.min(sheetHeight, viewportHeight - insets.top - 16));
  const footerMaxHeight = libraryFooterMaxHeight(visibleSheetHeight, headerHeight, bottomPadding, fontScale);
  const visibleSheetHeightRef = useRef(visibleSheetHeight);
  visibleSheetHeightRef.current = visibleSheetHeight;
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const backdropOpacity = Animated.multiply(translateY.interpolate({ inputRange: [0, Math.max(1, visibleSheetHeight)], outputRange: [1, 0], extrapolate: 'clamp' }), fade);

  const slideOut = (to: number) => reduce
    ? Animated.timing(fade, { toValue: 0, duration: Motion.ms, useNativeDriver: true })
    : Animated.timing(translateY, { toValue: to, duration: SHEET_DISMISS_MS, useNativeDriver: true });
  // Regresar a su lugar tras un cierre cancelado.
  const settle = () => {
    if (reduce) { translateY.setValue(0); Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start(); }
    else Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
  };
  const dismiss = (withFeedback = false) => {
    if (animatedClose.current || dismissDisabledRef.current) return;
    animatedClose.current = true;
    if (withFeedback) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    slideOut(visibleSheetHeightRef.current).start(({ finished }) => {
      if (!finished) {
        animatedClose.current = false;
        if (visibleRef.current) settle();
        return;
      }
      const accepted = onCloseRef.current();
      if (accepted === false) {
        animatedClose.current = false;
        settle();
      }
    });
  };
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  useEffect(() => {
    if (visible) {
      animatedClose.current = false;
      setRendered(true);
      if (reduce) {
        translateY.setValue(0);
        fade.setValue(0);
        Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
      } else {
        fade.setValue(1);
        translateY.setValue(sheetHeight);
        Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
      }
    } else if (rendered) {
      if (animatedClose.current) {
        animatedClose.current = false;
        setRendered(false);
        onClosed?.();
        return;
      }
      slideOut(sheetHeight).start(({ finished }) => {
        if (finished) { setRendered(false); onClosed?.(); }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const restore = () => Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
  // Al soltar, lo mismo para la cabecera y para la lista: 64 o un jalón rápido.
  const release = (dy: number, vy: number) => {
    if (!dismissDisabledRef.current && shouldDismissSheet(dy, vy)) dismissRef.current(true);
    else restore();
  };
  const releaseRef = useRef(release);
  releaseRef.current = release;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) => !dismissDisabledRef.current && isVerticalSheetDrag(gesture.dx, gesture.dy),
      onPanResponderMove: (_event, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
      onPanResponderRelease: (_event, gesture) => releaseRef.current(gesture.dy, gesture.vy),
      onPanResponderTerminate: () => restore(),
    })
  ).current;

  // La lista hasta arriba también baja la hoja, como en iOS (QA de Parco, 31 dic 2026: solo se
  // podía agarrar de la cabecera). Va junto con el desplazamiento nativo; arriba la lista no
  // rebota, para que baje la hoja y no el contenido dentro de ella. Si el dedo empezó con la
  // lista a medias, solo se desplaza.
  const scroll = useRef({ key: scrollKey, y: 0 });
  const [scrolledKey, setScrolledKey] = useState('');
  const pull = useRef({ fromTop: false, distance: 0 });
  const contentPan = Gesture.Pan()
    .runOnJS(true)
    .enabled(!dismissDisabled)
    .activeOffsetY(SHEET_DRAG_ACTIVATION)
    .failOffsetY(-SHEET_DRAG_ACTIVATION)
    .failOffsetX([-SHEET_DRAG_ACTIVATION, SHEET_DRAG_ACTIVATION])
    .onStart(() => {
      pull.current = { fromTop: scroll.current.key !== scrollKey || scroll.current.y <= 0.5, distance: 0 };
    })
    .onUpdate((event) => {
      if (!pull.current.fromTop || dismissDisabledRef.current) return;
      pull.current.distance = Math.max(0, event.translationY);
      translateY.setValue(pull.current.distance);
    })
    .onEnd((event) => {
      const { distance } = pull.current;
      pull.current.distance = 0;
      // RNGH da la velocidad en puntos por segundo; la regla de la hoja, por milisegundo.
      if (distance > 0) releaseRef.current(distance, event.velocityY / 1000);
    })
    .onFinalize(() => {
      // Gesto cancelado a medias (una llamada, otro gesto): la hoja regresa.
      if (pull.current.distance > 0) { pull.current.distance = 0; restore(); }
    });
  const contentGesture = Gesture.Simultaneous(Gesture.Native(), contentPan);

  if (!rendered) return null;

  return (
    <Modal transparent visible animationType="none" onRequestClose={overlay && onOverlayClose ? onOverlayClose : onBack ?? (() => dismissRef.current())} statusBarTranslucent>
      {/* The absolute sheet follows the keyboard frame; adding padding to a
          KeyboardAvoidingView cannot reposition an absolute bottom child. */}
      <GestureHandlerRootView style={s.kav}>
        <Animated.View style={[s.backdrop, { opacity: backdropOpacity }]}>
          <TouchableOpacity activeOpacity={1} style={StyleSheet.absoluteFillObject} onPress={() => dismissRef.current()} accessibilityRole="button" accessibilityLabel="Cerrar" />
        </Animated.View>
        <Animated.View accessibilityViewIsModal accessibilityElementsHidden={!!overlay} importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'} onAccessibilityEscape={onBack ?? (() => dismissRef.current())} style={[s.sheet, { height: visibleSheetHeight + keyboardInset, bottom: 0, paddingBottom: (footer ? bottomPadding : 0) + keyboardInset, opacity: fade, transform: [{ translateY }] }]}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
          <View pointerEvents="none" style={s.sheetTint} />
          {/* Zona de arrastre ampliada (antes 22pt, muy angosta para agarrar
              con precisión — reportado como "no funciona el swipe" 2026-08-24):
              ahora cubre el grabber Y el header completo. */}
          <View {...pan.panHandlers} style={s.grabberTouch} onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
            <SheetGrabber />
            <View style={s.panelHeader}>
              {!hideTitle && <Text key={titleKey} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"
                style={[s.panelTitle, { position: 'absolute', opacity: 0, alignSelf: 'flex-start' }]}
                onLayout={(event) => setTitleMeasure({ key: titleKey, width: event.nativeEvent.layout.width })}>{noWidow(title)}</Text>}
              {/* Measure actions at their natural width. Constraining them to
                  the measured width would trap text controls at the 44 pt fallback. */}
              <View style={s.toolbar}>
                <View style={s.panelActions} onLayout={(event) => {
                  const width = event.nativeEvent.layout.width;
                  setLeadingMeasures((current) => current[viewKey] === width ? current : { ...current, [viewKey]: width });
                }}>
                  {leadingAction ?? (onBack
                    ? <TouchableOpacity activeOpacity={0.7} onPress={onBack} style={s.backButton} accessibilityRole="button" accessibilityLabel="Volver"><Ionicons name="chevron-back" size={20} color={theme.text} /></TouchableOpacity>
                    : !hideClose && <TouchableOpacity activeOpacity={0.7} style={s.headerIcon} accessibilityRole="button" accessibilityLabel="Cerrar" accessibilityState={{ disabled: !!dismissDisabled }} disabled={dismissDisabled} onPress={() => dismissRef.current()}><Ionicons name="close" size={20} color={theme.textSecondary} /></TouchableOpacity>)}
                </View>
                {!separateTitle && <View pointerEvents="none" accessibilityElementsHidden={!controlsMeasured} style={[s.titleSlot, { left: sideWidth, right: sideWidth }, !controlsMeasured && { opacity: 0 }]}>{!hideTitle && <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={s.panelTitle}>{noWidow(title)}</Text>}</View>}
                <View style={[s.panelActions, { marginLeft: 'auto', justifyContent: 'flex-end' }]} onLayout={(event) => {
                  const width = event.nativeEvent.layout.width;
                  setTrailingMeasures((current) => current[viewKey] === width ? current : { ...current, [viewKey]: width });
                }}>
                  {!!onClear && <TextButton label="Limpiar" numberOfLines={1} style={s.headerTextAction} accessibilityLabel={`Limpiar ${title.toLowerCase()}`} onPress={onClear} />}
                  {headerActions}
                  {/* Crear, a la vista y con su palabra (Parco, 25 dic 2026, opción C de docs/design/organizar-listas-2026-12-25.png):
                      un «+» gris junto a «Organizar» se leía como una sola cosa y se perdía. La misma pieza que «+ Agregar lugares». */}
                  {onCreate && <TextButton icon="add" label="Nueva lista" tone={createTone} numberOfLines={1} disabled={dismissDisabled} style={s.headerTextAction} accessibilityLabel="Nueva lista" onPress={onCreate} />}
                </View>
              </View>
              {separateTitle && !hideTitle && <View style={s.titleRow}><Text accessibilityRole="header" accessibilityLiveRegion="polite" style={s.panelTitle}>{noWidow(title)}</Text></View>}
            </View>
          </View>
          <View style={{ flex: 1, minHeight: 0 }}>
            <GestureDetector key={scrollKey} gesture={contentGesture}>
            <ScrollView key={scrollKey} style={{ flex: 1 }} bounces={scrolledKey === scrollKey} onLayout={edges.onLayout} scrollEventThrottle={16}
            onScroll={(event) => {
              edges.onScroll(event);
              const y = event.nativeEvent.contentOffset.y;
              scroll.current = { key: scrollKey, y };
              setScrolledKey(y > 0.5 ? scrollKey : '');
            }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'}
            onContentSizeChange={(width, height) => { edges.onContentSizeChange(width, height); setContentSizes((current) => current[viewKey] === height ? current : { ...current, [viewKey]: height }); }}
            contentContainerStyle={{ paddingBottom: footer ? Math.min(footerHeight, footerMaxHeight) + 16 : 16 + bottomPadding }}>
              {editor}
              {children}
            </ScrollView>
            </GestureDetector>
          </View>
          {footer && <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: bottomPadding + keyboardInset }}>
            <BottomContentFade height={Math.min(footerHeight, footerMaxHeight) + bottomPadding + 16} bottom={-bottomPadding} />
            <ScrollView style={{ flexGrow: 0, flexShrink: 0, height: Math.min(footerHeight, footerMaxHeight), maxHeight: footerMaxHeight }}
              keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'}
              onContentSizeChange={(_width, height) => setFooterHeight(height)}>{footer}</ScrollView>
          </View>}
          <Edge sheet />
        </Animated.View>
        {/* El menú de acciones por lista vive AQUÍ — dentro del mismo Modal
            (evita el bug real de dos <Modal> de RN anidados en iOS, ver
            auditoría 2026-08-24), pero FUERA del Animated.View del sheet: ese
            contenedor tiene alto fijo + overflow:hidden + esquinas
            redondeadas propias, así que un overlay puesto DENTRO se recortaba
            contra esos bordes en vez de cubrir la pantalla completa (bug real
            reportado por Alejandro — esquinas cortadas, card apretada contra
            el panel de abajo). Como hermano del sheet, cubre toda la pantalla
            igual que el ActionSheet real. */}
        {overlay}
      </GestureHandlerRootView>
    </Modal>
  );
}
