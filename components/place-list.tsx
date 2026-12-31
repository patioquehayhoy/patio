import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Alert, StyleSheet, Text, type AccessibilityActionEvent, type StyleProp, type TextStyle, type LayoutChangeEvent, type View } from 'react-native';

import { ActionSheet } from '@/components/action-sheet';
import { Row } from '@/components/group';
import { PatioCardInfo, PatioMetaLine } from '@/components/patio-card-info';
import { PatioIdentityIcon } from '@/components/patio-identity-icon';
import { warmPlaceHero } from '@/lib/photo-prefetch';
import { SaveToListSheet } from '@/components/save-to-list-sheet';
import { SwipeRow } from '@/components/swipe-row';
import { VerifiedMark } from '@/components/verified-mark';
import { getFavoritePatioIds, peekFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import { openFriendsPanel } from '@/components/friend-faces';
import { friendsSpoken, refreshFriendsByPlace, useFriendsAt } from '@/lib/friends-by-place';
import { formatDistance } from '@/lib/geo';
import { getPatioCardInfo, patioCardAccessibilityLabel } from '@/lib/patio-card-info';
import type { Patio } from '@/lib/patios';
import { placeWhere, type PlaceWhere } from '@/lib/place-map';
import { publicCurrency } from '@/lib/prices';
import { sharePatio } from '@/lib/share-patio';
import { Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { refreshKnownLocation, useHere } from '@/lib/use-known-location';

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
    void refreshFriendsByPlace();
    void refreshKnownLocation();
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
      Haptics.selectionAsync().catch(() => {});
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
    Alert.alert(noWidow('Dejar de seguir'), noWidow(`Dejarás de seguir ${patio.name}.`), [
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
          { label: 'Agregar a una lista', icon: 'bookmark-outline', afterDismiss: true, onPress: () => { setListFor(target); setSaving(true); } },
          { label: 'Compartir', icon: 'arrow-redo-outline', afterDismiss: true, onPress: () => { void sharePatio(target); } },
          ...(removal ? [{ label: removal.label, icon: removal.icon, destructive: true, afterDismiss: true, onPress: () => confirmRemove(target) }] : []),
        ] : []}
      />
      <SaveToListSheet visible={saving} patioIds={listFor ? [listFor.id] : []} patioName={listFor?.name ?? ''} onDismiss={() => setSaving(false)} />
    </>
  );
  return { open, confirmRemove, removal, element, rowRef: (id: string) => (view: View | null) => { rows.current.set(id, view); } };
}

/**
 * Una fila de lugar, igual en Mapa, Vistos y listas. Con varias sucursales, la colonia y la
 * distancia son de la que te queda más cerca, la misma que enseña su ficha (Parco, 13 dic 2026).
 */
export function PlaceRow({ patio, where, dish, peek, note, noteSlot, writing = false, inList = false, actions, distance = false, onPress, onPressIn, onPressOut, onLayout }: {
  patio: Patio;
  /** Cuál de sus sucursales, si la pantalla ya lo sabe (al buscar en el Mapa). */
  where?: PlaceWhere;
  /** Lo que la persona escribió de este lugar en su lista: va debajo, entre comillas. */
  note?: string;
  /**
   * En tu lista, en el lugar de la nota: donde se escribe ahí mismo («Agregar nota» o lo que
   * escribiste), como en Notion (25 dic 2026). VoiceOver la lee aparte.
   */
  noteSlot?: ReactNode;
  /** Se está escribiendo en `noteSlot`: la fila deja de ser un solo elemento para que VoiceOver llegue al campo. */
  writing?: boolean;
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
  /** Con la distancia junto a la colonia, donde se escoge a dónde ir (el Mapa). */
  distance?: boolean;
  onPress: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { theme } = useTheme();
  const { removal } = actions;
  const friends = useFriendsAt(patio.id);
  const here = useHere();
  const { area, km } = where ?? placeWhere(patio, here);
  const distanceLabel = distance && km !== null ? formatDistance(km) : null;
  const dishPrice = publicCurrency(dish?.price);
  const row = (
    <Row
      top
      rowRef={removal ? undefined : actions.rowRef(patio.id)}
      lead={<PatioIdentityIcon patio={patio} />}
      accessible={!writing}
      accessibilityLabel={dish
        ? [dish.name, dishPrice, `en ${patio.name}`, area, distanceLabel].filter(Boolean).join(', ')
        : [patioCardAccessibilityLabel(patio, { area, distanceLabel, friendsLabel: inList ? '' : friendsSpoken(friends), includeToday: !inList }), note ? `Nota: ${note}` : ''].filter(Boolean).join('. ')}
      accessibilityActions={[{ name: 'more', label: 'Más acciones' }, ...(!inList && !dish && friends.length ? [{ name: 'friends', label: 'Ver quiénes lo siguen' }] : []), ...(removal ? [{ name: 'remove', label: removal.label }] : [])]}
      onAccessibilityAction={(event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === 'more') actions.open(patio);
        if (event.nativeEvent.actionName === 'friends') openFriendsPanel([patio.id], patio.name);
        if (event.nativeEvent.actionName === 'remove') actions.confirmRemove(patio);
      }}
      onPress={onPress}
      onLongPress={peek ? (event) => peek.open(event.nativeEvent.pageY) : () => actions.open(patio, true)}
      onPressIn={() => { warmPlaceHero(patio.photoUrl); onPressIn?.(); }}
      onPressOut={() => { peek?.close(); onPressOut?.(); }}
      onLayout={removal ? undefined : onLayout}>
      {inList ? <>
        <PlaceName name={patio.name} verified={getPatioCardInfo(patio).verified} />
        <PatioMetaLine patio={patio} area={area} style={styles.meta} />
      </> : <PatioCardInfo patio={patio} area={area} distanceLabel={distanceLabel} dish={dish} />}
      {noteSlot ?? (!!note && <PlaceNote note={note} />)}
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
    <Text style={[styles.name, { color: theme.text }, style]} allowFontScaling accessibilityLabel={verified ? `${name}, negocio verificado` : undefined}>
      {noWidow(name)}
      {verified && <VerifiedMark fontSize={StyleSheet.flatten([styles.name, style]).fontSize ?? Type.row.fontSize} />}
    </Text>
  );
}

/** Lo que escribió quien armó la lista: un párrafo aparte, entre comillas, como la línea de una reseña. */
export function PlaceNote({ note }: { note: string }) {
  const { theme } = useTheme();
  return <Text style={[styles.note, { color: theme.text }]} allowFontScaling>{noWidow(`«${note}»`)}</Text>;
}

const styles = StyleSheet.create({
  name: { ...Type.row },
  meta: { marginTop: 2 },
  note: { ...Type.body, marginTop: 6 },
});
