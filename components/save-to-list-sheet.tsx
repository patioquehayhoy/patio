import { BottomContentFade } from '@/components/bottom-content-fade';
import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { Edge } from '@/components/edge';
import { Group } from '@/components/group';
import { LibraryListRow } from '@/components/library-list-row';
import { useScrollEdges } from '@/lib/use-scroll-edges';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Animated, Dimensions, Keyboard, Modal, PanResponder, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { collectionTitle, createCollection, getCollections, movePatiosToCollection, setPatiosInCollection, type PatioCollection } from '@/lib/collections';
import { resolveLibraryMoveSelection } from '@/lib/library-selection';
import { isVerticalSheetDrag, SHEET_DISMISS_MS, SHEET_SCRIM, SHEET_SPRING, shouldDismissSheet } from '@/lib/sheet-motion';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';
import { SheetGrabber } from '@/components/sheet-grabber';
import { Layout, Motion, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { noWidow } from '@/lib/typography';
import { libraryFooterMaxHeight } from '@/lib/layout-metrics';
import { sheetSurfaceTint } from '@/lib/surface-styles';

type SaveToListSheetProps = {
  visible: boolean; patioIds: string[]; patioName: string; onDismiss: () => void;
  mode?: 'add' | 'move'; sourceCollectionIds?: string[]; onChanged?: () => void; onMoved?: () => void;
};

export function SaveToListSheet({ visible, patioIds, patioName, onDismiss, mode = 'add', sourceCollectionIds = [], onChanged, onMoved }: SaveToListSheetProps) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  // `screen` no se encoge con el teclado en Android; `window` fuerza un
  // rerender en rotación para que la lectura deje de ser un global stale.
  const screenHeight = Dimensions.get('screen').height || window.height;
  const { viewportHeight, keyboardInset, keyboardVisible } = useSheetKeyboard();
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  // Reducir movimiento: la hoja se desvanece en su lugar en vez de deslizarse (HIG, Motion).
  const reduce = useReduceMotion();
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  const fade = useRef(new Animated.Value(1)).current;
  const [collections, setCollections] = useState<PatioCollection[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const moved = useRef(false);
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [chosenSourceIds, setChosenSourceIds] = useState<string[]>([]);
  const [choosingSource, setChoosingSource] = useState(false);
  const edges = useScrollEdges(`${visible}:${mode}:${choosingSource ? 'source' : 'destination'}`);
  const sourceKey = sourceCollectionIds.join('\u0000');
  const [listContentHeight, setListContentHeight] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(60);
  const [footerHeight, setFooterHeight] = useState(58);
  const createdDraft = useRef<PatioCollection | null>(null);
  const opening = useRef(false);
  const closing = useRef(false);
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const sheetOffsetRef = useRef(screenHeight);
  const load = useCallback(() => getCollections(), []);
  useLayoutEffect(() => {
    if (!visible) return;
    setNewTitle(''); setCreating(false); setDestinationId(null); createdDraft.current = null;
    moved.current = false;
    setChosenSourceIds(sourceKey ? sourceKey.split('\u0000') : []);
    setChoosingSource(mode === 'move' && !sourceKey);
    setListContentHeight(0);
    opening.current = true;
    closing.current = false;
    translateY.stopAnimation();
    translateY.setValue(screenHeight);
    fade.setValue(reduceRef.current ? 0 : 1);
  }, [mode, screenHeight, sourceKey, translateY, fade, visible]);
  useEffect(() => {
    if (!visible) return;
    let active = true;
    load()
      .then((items) => { if (active) setCollections(items); })
      .catch(() => { if (active) Alert.alert(noWidow('No pudimos cargar las listas')); });
    return () => { active = false; };
  }, [load, visible]);
  const handleSheetLayout = (height: number) => {
    if (height <= 0) return;
    sheetOffsetRef.current = height;
    setSheetHeight((current) => current === height ? current : height);
    if (opening.current) {
      opening.current = false;
      if (reduce) {
        translateY.setValue(0);
        fade.setValue(0);
        Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start();
      } else {
        fade.setValue(1);
        translateY.setValue(height);
        Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
      }
    }
  };
  const settle = () => {
    if (reduce) { translateY.setValue(0); Animated.timing(fade, { toValue: 1, duration: Motion.ms, useNativeDriver: true }).start(); }
    else Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
  };
  const dismiss = () => {
    if (pending.current || closing.current) return;
    closing.current = true;
    opening.current = false;
    (reduce
      ? Animated.timing(fade, { toValue: 0, duration: Motion.ms, useNativeDriver: true })
      : Animated.timing(translateY, { toValue: Math.max(120, sheetOffsetRef.current), duration: SHEET_DISMISS_MS, useNativeDriver: true })).start(({ finished }) => {
      if (!finished) {
        closing.current = false;
        if (visibleRef.current && !opening.current) settle();
        return;
      }
      Keyboard.dismiss();
      onDismiss();
      if (moved.current) onMoved?.();
    });
  };
  const dismissRef = useRef(dismiss); dismissRef.current = dismiss;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => !pending.current && !closing.current && isVerticalSheetDrag(gesture.dx, gesture.dy),
    onPanResponderMove: (_event, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_event, gesture) => {
      if (!pending.current && shouldDismissSheet(gesture.dy, gesture.vy)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        dismissRef.current();
      }
      else Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
    },
    onPanResponderTerminate: () => Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start(),
  })).current;
  const run = async (operation: () => Promise<void>): Promise<boolean> => {
    if (pending.current || !patioIds.length) return false;
    pending.current = true; setBusy(true);
    try { await operation(); return true; }
    catch (error) { Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.')); return false; }
    finally { pending.current = false; setBusy(false); }
  };
  const choose = (collection: PatioCollection) => {
    if (choosingSource) {
      setChosenSourceIds((current) => current.includes(collection.id) ? current.filter((id) => id !== collection.id) : [...current, collection.id]);
      setDestinationId(null);
      Haptics.selectionAsync().catch(() => {});
      return;
    }
    if (mode === 'move') { setDestinationId(collection.id); return; }
    void run(async () => {
      const next = await setPatiosInCollection(collection.id, patioIds, !patioIds.every((id) => collection.patioIds.includes(id)));
      if (!next) throw new Error('La lista ya no existe.');
      setCollections((current) => current.map((item) => item.id === next.id ? next : item));
      onChanged?.(); Haptics.selectionAsync().catch(() => {});
    });
  };
  const handleCreate = () => {
    if (!newTitle.trim()) return;
    void run(async () => {
      const draft = createdDraft.current ?? await createCollection(newTitle.trim());
      createdDraft.current = draft;
      if (mode === 'add') {
        const next = await setPatiosInCollection(draft.id, patioIds, true);
        if (!next) throw new Error('La lista ya no existe.');
      } else setDestinationId(draft.id);
      setCollections(await load()); onChanged?.();
      setNewTitle(''); setCreating(false); createdDraft.current = null; Keyboard.dismiss();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    });
  };
  const move = () => {
    if (!destinationId || !chosenSourceIds.length || !moveSelection.canMove) return;
    void run(async () => {
      await movePatiosToCollection(patioIds, chosenSourceIds, destinationId);
      moved.current = true;
      onChanged?.();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }).then((succeeded) => { if (succeeded) dismissRef.current(); });
  };
  const moveSelection = resolveLibraryMoveSelection({ collections, activeCollectionIds: chosenSourceIds, selectedPatioIds: patioIds });
  const sourceNames = collections.filter((item) => chosenSourceIds.includes(item.id)).map((item) => item.title).join(', ');
  const byTitle = [...collections].sort((a, b) => a.title.localeCompare(b.title, 'es'));
  const choices = mode !== 'move' ? byTitle : choosingSource
    ? byTitle.filter((item) => moveSelection.candidateSourceCollectionIds.includes(item.id))
    : byTitle.filter((item) => !chosenSourceIds.includes(item.id));
  const canContinue = chosenSourceIds.length > 0 && moveSelection.canMove && !moveSelection.requiresSourceChoice;
  const canConfirm = canContinue && !!destinationId;
  const canReturnToSource = mode === 'move' && !sourceCollectionIds.length && !choosingSource;
  const bottomPadding = keyboardVisible ? 8 : Math.max(insets.bottom, 16);
  const availableHeight = Math.max(0, viewportHeight - insets.top - 12);
  const footerMaxHeight = libraryFooterMaxHeight(Math.max(0, availableHeight - 4), headerHeight, bottomPadding, window.fontScale);
  const visibleFooterHeight = mode === 'move' ? Math.min(footerHeight, footerMaxHeight) : 0;
  const maxListHeight = Math.max(0, Math.min(310 * window.fontScale,
    availableHeight - headerHeight - visibleFooterHeight - bottomPadding - 12));
  const backdropOpacity = Animated.multiply(translateY.interpolate({ inputRange: [0, Math.max(1, sheetHeight)], outputRange: [1, 0], extrapolate: 'clamp' }), fade);
  return <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={dismiss}>
    <View style={[s.overlay, { paddingBottom: keyboardInset }]}>
      <Animated.View style={[StyleSheet.absoluteFillObject, s.backdrop, { opacity: backdropOpacity }]}>
        <TouchableWithoutFeedback onPress={dismiss} accessibilityRole="button" accessibilityLabel="Cerrar"><View style={StyleSheet.absoluteFillObject} /></TouchableWithoutFeedback>
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        onAccessibilityEscape={dismiss}
        onLayout={(event) => handleSheetLayout(event.nativeEvent.layout.height)}
        style={[s.sheet, { maxHeight: availableHeight, paddingBottom: bottomPadding, opacity: fade, transform: [{ translateY }] }]}>
        <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} pointerEvents="none" />
        <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, s.sheetTint]} />
        <View {...pan.panHandlers} onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
          <SheetGrabber />
          <View style={s.header}>
            {choosingSource ? <View style={s.headerIcon} /> : <TouchableOpacity activeOpacity={0.7} accessibilityLabel={creating ? 'Cancelar nueva lista' : canReturnToSource ? 'Volver a origen' : 'Nueva lista'} accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => {
              if (creating) { setCreating(false); Keyboard.dismiss(); }
              else if (canReturnToSource) { setChoosingSource(true); setDestinationId(null); }
              else setCreating(true);
            }} style={s.headerIcon}>
              <Ionicons name={creating || canReturnToSource ? 'chevron-back' : 'add'} size={20} color={theme.text} />
            </TouchableOpacity>}
            <Text accessibilityRole="header" style={s.context}>{noWidow(creating ? 'Nueva lista' : mode === 'move' ? choosingSource ? 'Origen' : 'Destino' : patioIds.length > 1 ? `${patioIds.length} lugares` : patioName || 'Agregar a una lista')}</Text>
            {canReturnToSource && !creating && <TouchableOpacity activeOpacity={0.7} disabled={busy} accessibilityRole="button" accessibilityLabel="Nueva lista" onPress={() => setCreating(true)} style={s.headerIcon}><Ionicons name="add" size={20} color={theme.text} /></TouchableOpacity>}
            <TextButton label={mode === 'move' ? 'Cancelar' : 'Listo'} tone={mode === 'move' || creating ? 'neutral' : 'accent'} onPress={dismiss} disabled={busy} style={s.closeButton} />
          </View>
        </View>
        <View style={{ flexShrink: 1, minHeight: 0 }}>
        <Group style={s.listBox}>
        <ScrollView key={`${visible}:${mode}:${choosingSource ? 'source' : 'destination'}`} onLayout={edges.onLayout} onScroll={edges.onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: mode === 'move' ? 32 : 0 }} style={[s.list, { height: Math.min(listContentHeight || Math.max(1, choices.length) * 52, maxListHeight), maxHeight: maxListHeight }]}
          onContentSizeChange={(width, height) => { edges.onContentSizeChange(width, height); setListContentHeight(height); }} showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'} keyboardShouldPersistTaps="handled">
        {creating && <View style={s.inputRow}>
          <TextInput autoFocus keyboardAppearance={theme.isDark ? 'dark' : 'light'} value={newTitle} editable={!busy} onChangeText={setNewTitle} maxLength={60} accessibilityLabel="Nombre de la lista" onSubmitEditing={handleCreate} placeholder="Nombre de la lista" placeholderTextColor={theme.textMute} returnKeyType="done" autoCapitalize="words" style={s.input} />
          <TextButton label={busy ? 'Creando…' : 'Crear'} tone="accent" size={15} disabled={!newTitle.trim()} busy={busy} onPress={handleCreate} accessibilityLabel="Crear lista" />
        </View>}
        {mode === 'move' && (
          <Text style={s.moveHint}>
            {noWidow(choosingSource ? `${patioIds.length} ${patioIds.length === 1 ? 'lugar seleccionado' : 'lugares seleccionados'}` : `Origen: ${sourceNames}`)}
          </Text>
        )}
          {choices.map((collection) => {
            const selected = choosingSource ? chosenSourceIds.includes(collection.id) : mode === 'move' ? collection.id === destinationId : patioIds.length > 0 && patioIds.every((id) => collection.patioIds.includes(id));
            const partial = mode === 'add' && !selected && patioIds.some((id) => collection.patioIds.includes(id));
            return <LibraryListRow key={collection.id} title={collectionTitle(collection)} count={collection.patioIds.length} checked={partial ? 'mixed' : selected} disabled={busy}
              role={mode === 'move' && !choosingSource ? 'radio' : 'checkbox'} onPress={() => choose(collection)} />;
          })}
          {!choices.length && <View style={s.empty}><Text style={s.rowMeta}>{noWidow(mode === 'move' && !choosingSource ? 'Sin listas de destino' : 'Sin listas')}</Text></View>}
        </ScrollView>
        </Group>
        {mode === 'move' && <BottomContentFade height={24} />}
        </View>
        {mode === 'move' && <ScrollView style={{ flexGrow: 0, flexShrink: 0, height: visibleFooterHeight, maxHeight: footerMaxHeight }}
          onContentSizeChange={(_width, height) => setFooterHeight(height)} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator indicatorStyle={theme.isDark ? 'white' : 'black'}>
          <Button label={choosingSource ? 'Continuar' : `Mover ${patioIds.length} ${patioIds.length === 1 ? 'lugar' : 'lugares'}`} busy={busy} disabled={!(choosingSource ? canContinue : canConfirm)} onPress={choosingSource ? () => setChoosingSource(false) : move} accessibilityLabel={choosingSource ? 'Continuar al destino' : 'Mover lugares'} style={s.confirmButton} />
        </ScrollView>}
        <Edge sheet />
      </Animated.View>
    </View>
  </Modal>;
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    overlay: { flex: 1, justifyContent: 'flex-end' },
    backdrop: { backgroundColor: SHEET_SCRIM },
    sheet: { maxHeight: '68%', paddingHorizontal: Layout.screen, overflow: 'hidden', backgroundColor: 'transparent', borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous' },
    sheetTint: { backgroundColor: sheetSurfaceTint(t.isDark) },
    header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    context: { ...Type.headline, flex: 1, minWidth: 0, textAlign: 'center', color: t.text },
    closeButton: { paddingHorizontal: 4 },
    listBox: { flexShrink: 1, marginTop: 8 },
    list: { flexGrow: 0, flexShrink: 1, maxHeight: 310 },
    inputRow: { minHeight: 52, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', gap: Layout.gap },
    rowMeta: { ...Type.note, marginTop: 2, color: t.textSecondary, fontVariant: ['tabular-nums'] },
    input: { flex: 1, minWidth: 0, height: 44, paddingVertical: 0, fontSize: 16, fontWeight: '400', color: t.text },
    confirmButton: { marginTop: 8 },
    moveHint: { paddingHorizontal: Layout.inset, paddingTop: 12, fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    empty: { minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  });
}
