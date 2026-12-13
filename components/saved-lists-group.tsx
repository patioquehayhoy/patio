import { useCallback, useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { getSavedLists, type SavedList } from '@/lib/saved-lists';

/**
 * «Guardadas»: las listas de otras personas, con el nombre de quien las armó (12 dic 2026).
 * Tocar una la abre; se quita ahí mismo, con «Guardada». `empty`: qué va si no hay ninguna.
 */
export function SavedListsGroup({ onOpen, empty = null, style }: { onOpen: (list: SavedList) => void; empty?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [lists, setLists] = useState<SavedList[] | null>(null);
  useFocusEffect(useCallback(() => {
    let active = true;
    getSavedLists().then((next) => { if (active) setLists(next); }).catch(() => {});
    return () => { active = false; };
  }, []));
  if (!lists) return null;
  if (!lists.length) return <>{empty}</>;
  return (
    <View>
      <GroupLabel style={style}>Guardadas</GroupLabel>
      <Group style={style}>
        {lists.map((list) => {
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
