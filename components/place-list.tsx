import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, type AccessibilityActionEvent, type StyleProp, type TextStyle, type LayoutChangeEvent, type View } from 'react-native';

import { ActionSheet } from '@/components/action-sheet';
import { Row } from '@/components/group';
import { PatioCardInfo, PatioMetaLine } from '@/components/patio-card-info';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { SaveToListSheet } from '@/components/save-to-list-sheet';
import { SwipeRow } from '@/components/swipe-row';
import { syncSavedPatioNotificationSubscriptions } from '@/lib/community-notifications';
import { getFavoritePatioIds, peekFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import { getPatioCardInfo, patioCardAccessibilityLabel } from '@/lib/patio-card-info';
import type { Patio } from '@/lib/patios';
import { sharePatio } from '@/lib/share-patio';
import { Press, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Los mismos gestos en toda lista de lugares (28 nov 2026): tocar abre; mantener
// presionado abre el menú del lugar; deslizar muestra «Más» y lo que quita, donde
// hay algo que quitar. Con VoiceOver son acciones de la fila.

export type PlaceRemoval = {
  /** En el menú y en la confirmación: «Quitar de la lista». */
  label: string;
  /** En el botón de deslizar: «Quitar». */
  swipe: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** «Se quitará de …». */
  message: (patio: Patio) => string;
  onConfirm: (patio: Patio) => Promise<void> | void;
};

export type PlaceActions = ReturnType<typeof usePlaceActions>;

/** Algo más del menú de la fila (por ejemplo, la nota de un lugar en tu lista). */
export type PlaceExtraAction = { label: (patio: Patio) => string; icon: keyof typeof Ionicons.glyphMap; onPress: (patio: Patio) => void };

export function usePlaceActions(removal?: PlaceRemoval, extras: PlaceExtraAction[] = []) {
  const anchor = useRef<View | null>(null);
  const rows = useRef<Map<string, View | null>>(new Map());
  const [target, setTarget] = useState<Patio | null>(null);
  const [listFor, setListFor] = useState<Patio | null>(null);
  const [saving, setSaving] = useState(false);
  const [following, setFollowing] = useState<string[]>(() => peekFavoritePatioIds() ?? []);
  useFocusEffect(useCallback(() => {
    let active = true;
    getFavoritePatioIds().then((ids) => { if (active) setFollowing(ids); }).catch(() => {});
    return () => { active = false; };
  }, []));

  const open = (patio: Patio, haptic = false) => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    anchor.current = rows.current.get(patio.id) ?? null;
    setTarget(patio);
  };
  const toggleFollow = async (patio: Patio) => {
    try {
      const next = await toggleFavoritePatio(patio.id);
      setFollowing(next);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      syncSavedPatioNotificationSubscriptions(next).catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo otra vez.'));
    }
  };
  const confirmRemove = (patio: Patio) => {
    if (!removal) return;
    Alert.alert(noWidow(removal.label), noWidow(removal.message(patio)), [
      { text: 'Cancelar', style: 'cancel' },
      { text: removal.swipe, style: 'destructive', onPress: () => {
        void Promise.resolve(removal.onConfirm(patio))
          .then(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); })
          .catch(() => Alert.alert(noWidow('No pudimos quitar el lugar'), noWidow('Inténtalo otra vez.')));
      } },
    ]);
  };
  const follows = !!target && following.includes(target.id);
  // Dejar de seguir se confirma en toda lista, como en Patios (no tiene «Deshacer»).
  const follow = (patio: Patio) => {
    if (!following.includes(patio.id)) { void toggleFollow(patio); return; }
    Alert.alert('Dejar de seguir', noWidow(`Dejarás de seguir ${patio.name}.`), [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Dejar de seguir', style: 'destructive', onPress: () => { void toggleFollow(patio); } },
    ]);
  };

  const element = (
    <>
      <ActionSheet
        visible={!!target}
        anchorRef={anchor}
        title={target?.name}
        onDismiss={() => setTarget(null)}
        options={target ? [
          { label: follows ? 'Dejar de seguir' : 'Seguir', icon: follows ? 'person-remove-outline' : 'person-add-outline', destructive: follows, afterDismiss: follows, onPress: () => follow(target) },
          ...extras.map((extra) => ({ label: extra.label(target), icon: extra.icon, afterDismiss: true, onPress: () => extra.onPress(target) })),
          { label: 'Añadir a lista', icon: 'folder-outline', afterDismiss: true, onPress: () => { setListFor(target); setSaving(true); } },
          { label: 'Compartir', icon: 'arrow-redo-outline', afterDismiss: true, onPress: () => { void sharePatio(target); } },
          ...(removal ? [{ label: removal.label, icon: removal.icon, destructive: true, afterDismiss: true, onPress: () => confirmRemove(target) }] : []),
        ] : []}
      />
      <SaveToListSheet visible={saving} patioIds={listFor ? [listFor.id] : []} patioName={listFor?.name ?? ''} onDismiss={() => setSaving(false)} />
    </>
  );
  return { open, confirmRemove, removal, element, rowRef: (id: string) => (view: View | null) => { rows.current.set(id, view); } };
}

/** Una fila de lugar, igual en Mapa, Vistos y listas. */
export function PlaceRow({ patio, dish, peek, note, inList = false, actions, distanceLabel, accessibilityLabel, onPress, onPressIn, onPressOut, onLayout }: {
  patio: Patio;
  /** Lo que la persona escribió de este lugar en su lista: va debajo, entre comillas. */
  note?: string;
  /**
   * En una lista (la tuya o la de alguien más): el nombre, una línea gris con colonia,
   * estrellas y precio, y la nota de quien la armó. Sin columna de precio ni horario: lo que
   * importa es por qué está ahí (Parco, 3 dic 2026).
   */
  inList?: boolean;
  /** Al buscar un platillo, la fila empieza por él (`PatioCardInfo`). */
  dish?: { name: string; price?: string };
  /**
   * Con foto del platillo: mantenerlo presionado la muestra, como en la ficha
   * (`DishPeek`), y al soltar se cierra. «Más» sigue al deslizar y con VoiceOver.
   */
  peek?: { open: (pageY: number) => void; close: () => void };
  actions: PlaceActions;
  distanceLabel?: string | null;
  accessibilityLabel?: string;
  onPress: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { theme } = useTheme();
  const { removal } = actions;
  const row = (
    <Row
      top
      rowRef={removal ? undefined : actions.rowRef(patio.id)}
      lead={<PatioIdentityIcon patio={patio} />}
      accessibilityLabel={accessibilityLabel ?? [patioCardAccessibilityLabel(patio, { distanceLabel }), note ? `Nota: ${note}` : ''].filter(Boolean).join('. ')}
      accessibilityActions={[{ name: 'more', label: 'Más acciones' }, ...(removal ? [{ name: 'remove', label: removal.label }] : [])]}
      onAccessibilityAction={(event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === 'more') actions.open(patio);
        if (event.nativeEvent.actionName === 'remove') actions.confirmRemove(patio);
      }}
      onPress={onPress}
      onLongPress={peek ? (event) => peek.open(event.nativeEvent.pageY) : () => actions.open(patio, true)}
      onPressIn={onPressIn}
      onPressOut={() => { peek?.close(); onPressOut?.(); }}
      onLayout={removal ? undefined : onLayout}>
      {inList ? <>
        <PlaceName name={patio.name} verified={getPatioCardInfo(patio).verified} />
        <PatioMetaLine patio={patio} style={styles.meta} />
      </> : <PatioCardInfo patio={patio} distanceLabel={distanceLabel} dish={dish} />}
      {!!note && <PlaceNote note={note} />}
    </Row>
  );
  if (!removal) return row;
  return (
    <SwipeRow
      enabled
      background={[theme.surface]}
      rowRef={actions.rowRef(patio.id)}
      onLayout={onLayout}
      actions={[
        { label: 'Más', color: theme.textMute, accessibilityLabel: `Más acciones de ${patio.name}`, onPress: () => actions.open(patio) },
        { label: removal.swipe, color: theme.danger, accessibilityLabel: `${removal.label}: ${patio.name}`, onPress: () => actions.confirmRemove(patio) },
      ]}>
      {row}
    </SwipeRow>
  );
}

/** El nombre del lugar en la fila, con su sello pegado a la última palabra. */
export function PlaceName({ name, verified = false, style }: { name: string; verified?: boolean; style?: StyleProp<TextStyle> }) {
  const { theme } = useTheme();
  return (
    <Text style={[styles.name, { color: theme.text }, style]} allowFontScaling>
      {noWidow(name)}
      {verified && <>{'\u00A0'}<Ionicons name="checkmark-circle" size={14} color={theme.accent} accessibilityLabel="Negocio verificado" /></>}
    </Text>
  );
}

/** Lo que escribió quien armó la lista: un párrafo aparte, entre comillas, como la línea de una reseña. */
export function PlaceNote({ note }: { note: string }) {
  const { theme } = useTheme();
  return <Text style={[styles.note, { color: theme.text }]} allowFontScaling>{noWidow(`«${note}»`)}</Text>;
}

/**
 * Un lugar en la lista de alguien más, como en una nota (Parco, 3 dic 2026): su número,
 * el nombre, una línea gris con colonia, estrellas y precio, y lo que escribió de él quien
 * la armó. Sin caja ni flechas; mismos gestos que la fila: tocar abre y mantener abre «Más».
 */
export function ListPlace({ number, name, patio, note, actions, onPress }: {
  number: number;
  name: string;
  patio?: Patio | null;
  note?: string;
  actions: PlaceActions;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={Press.control}
      ref={patio ? actions.rowRef(patio.id) : undefined}
      style={styles.entry}
      onPress={onPress}
      onLongPress={patio ? () => actions.open(patio, true) : undefined}
      accessibilityRole="button"
      accessibilityLabel={[`${number}. ${patio ? patioCardAccessibilityLabel(patio) : `Abrir ${name}`}`, note ? `Nota: ${note}` : ''].filter(Boolean).join('. ')}
      accessibilityActions={patio ? [{ name: 'more', label: 'Más acciones' }] : undefined}
      onAccessibilityAction={patio ? (event: AccessibilityActionEvent) => { if (event.nativeEvent.actionName === 'more') actions.open(patio); } : undefined}>
      <Text style={[styles.number, { color: theme.textSecondary }]} allowFontScaling>{String(number)}</Text>
      <PlaceName name={name} verified={patio ? getPatioCardInfo(patio).verified : false} style={styles.entryName} />
      {!!patio && <PatioMetaLine patio={patio} style={styles.meta} />}
      {!!note && <Text style={[styles.paragraph, { color: theme.text }]} allowFontScaling>{noWidow(note)}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  entry: { marginTop: 24 },
  number: { ...Type.label },
  paragraph: { ...Type.body, marginTop: 6 },
  name: { ...Type.row },
  entryName: { marginTop: 2 },
  meta: { marginTop: 2 },
  note: { ...Type.body, marginTop: 6 },
});
