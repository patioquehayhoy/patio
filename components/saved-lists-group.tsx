import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { LibraryListRow } from '@/components/library-list-row';
import { getSavedLists, savedListFilterId, subscribeSavedLists, type SavedList } from '@/lib/saved-lists';

/** Las que guardaste, al día: se piden al enfocar y cambian con cada guardar, quitar o lugar nuevo. */
export function useSavedLists(): SavedList[] | null {
  const [lists, setLists] = useState<SavedList[] | null>(null);
  const load = useCallback(() => {
    let active = true;
    getSavedLists().then((next) => { if (active) setLists(next); }).catch(() => {});
    return () => { active = false; };
  }, []);
  useFocusEffect(load);
  useEffect(() => {
    let stop = () => {};
    const unsubscribe = subscribeSavedLists(() => { stop(); stop = load(); });
    return () => { stop(); unsubscribe(); };
  }, [load]);
  return lists;
}

/**
 * «Guardadas»: las listas de otras personas, con el nombre de quien las armó (12 dic 2026).
 * En Patios, tocar una la abre. En Listas del Mapa (`checkedIds` y `onToggle`, 25 dic 2026; Parco:
 * «que sea un filtro o que se vean en el mapa como las demás») es la misma fila que una tuya:
 * tocarla filtra el Mapa con sus lugares y, al deslizar, «Ver lista» y «Quitar». Desde su ficha
 * cada lugar se sigue y se guarda en una lista tuya; luego la de alguien se quita.
 * `empty`: qué va si no hay ninguna.
 */
export function SavedListsGroup({ onOpen, onToggle, onRemove, checkedIds, disabled, empty = null, style }: {
  onOpen: (list: SavedList) => void;
  onToggle?: (list: SavedList) => void;
  onRemove?: (list: SavedList) => void;
  checkedIds?: readonly string[];
  disabled?: boolean;
  empty?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const lists = useSavedLists();
  if (!lists) return null;
  if (!lists.length) return <>{empty}</>;
  return (
    <View>
      <GroupLabel style={style}>Guardadas</GroupLabel>
      <Group style={style}>
        {lists.map((list) => {
          if (onToggle) {
            return <LibraryListRow key={list.id} title={list.title} count={list.count} owner={list.ownerName || undefined}
              checked={!!checkedIds?.includes(savedListFilterId(list.id))} disabled={disabled}
              onPress={() => onToggle(list)} onOpen={() => onOpen(list)} onRemove={onRemove ? () => onRemove(list) : undefined} removeLabel="Quitar" />;
          }
          const places = `${list.count.toLocaleString('es-MX')} ${list.count === 1 ? 'lugar' : 'lugares'}`;
          return (
            <Row key={list.id} top strong chevron title={list.title} lead={<IconTile icon="bookmark-outline" />}
              sub={list.ownerName ? `De ${list.ownerName} · ${places}` : places}
              onPress={() => onOpen(list)}
              accessibilityLabel={`${list.title}, ${list.ownerName ? `de ${list.ownerName}, ` : ''}${places}`} />
          );
        })}
      </Group>
    </View>
  );
}
