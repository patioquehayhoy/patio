import { PinIcon } from '@/components/pin-icon';
import { CheckTile, Row } from '@/components/group';
import { SwipeRow } from '@/components/swipe-row';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import type { Ref } from 'react';
import { IconSize, Press, useTheme } from '@/lib/theme';

/** Una lista en cualquier hoja: la fila de todos, con el círculo en la columna del recuadro. */
export function LibraryListRow({ title, count, checked, disabled, onPress, onMore, onRemove, onLongPress, moreRef, pinned, role = 'checkbox' }: {
  title: string; count: number; checked: boolean | 'mixed'; disabled?: boolean;
  onPress: () => void; onMore?: () => void; /** Deslizar: «Más» y «Eliminar». */ onRemove?: () => void; onLongPress?: () => void; moreRef?: Ref<View>; pinned?: boolean; role?: 'checkbox' | 'radio';
}) {
  const { theme } = useTheme();
  const countLabel = `${count} ${count === 1 ? 'lugar' : 'lugares'}`;
  const row = (
    <Row
      lead={<CheckTile checked={checked} />}
      title={title}
      strong
      sub={countLabel}
      right={pinned ? <PinIcon size={14} color={theme.textSecondary} /> : undefined}
      accessory={onMore ? (
        <TouchableOpacity ref={moreRef} style={s.more} activeOpacity={Press.control} disabled={disabled} accessibilityRole="button" accessibilityLabel={`Acciones de ${title}`} accessibilityState={{ disabled: !!disabled }} onPress={onMore}>
          <Ionicons name="ellipsis-horizontal" size={IconSize.control} color={theme.textSecondary} />
        </TouchableOpacity>
      ) : undefined}
      lit={checked === true}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole={role}
      accessibilityLabel={`${title}, ${countLabel}${pinned ? ', fijada' : ''}`}
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityActions={onRemove ? [{ name: 'more', label: 'Más acciones' }, { name: 'remove', label: 'Eliminar lista' }] : undefined}
      onAccessibilityAction={onRemove ? (event) => { if (event.nativeEvent.actionName === 'more') onMore?.(); if (event.nativeEvent.actionName === 'remove') onRemove(); } : undefined}
    />
  );
  if (!onRemove) return row;
  return (
    <SwipeRow enabled={!disabled} background={[theme.surface]} actions={[
      ...(onMore ? [{ label: 'Más', color: theme.textMute, accessibilityLabel: `Acciones de ${title}`, onPress: onMore }] : []),
      { label: 'Eliminar', color: theme.danger, accessibilityLabel: `Eliminar la lista ${title}`, onPress: onRemove },
    ]}>
      {row}
    </SwipeRow>
  );
}

const s = StyleSheet.create({
  more: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
