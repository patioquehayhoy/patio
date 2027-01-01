import { PinIcon } from '@/components/pin-icon';
import { CheckTile, Row } from '@/components/group';
import { SwipeRow } from '@/components/swipe-row';
import { View } from 'react-native';
import type { Ref } from 'react';
import { IconButton } from '@/components/icon-button';
import { useTheme } from '@/lib/theme';

/**
 * Una lista en cualquier hoja: la fila de todos, con el círculo en la columna del recuadro. La de
 * alguien (`owner`, 25 dic 2026) es la misma fila con «De Caro M.» y, al deslizar, «Ver lista» y
 * «Quitar» (`onOpen`, `removeLabel`): filtra igual que una tuya.
 */
export function LibraryListRow({ title, count, checked, disabled, onPress, onMore, onOpen, onRemove, removeLabel = 'Eliminar', owner, onLongPress, moreRef, pinned, role = 'checkbox' }: {
  title: string; count: number; checked: boolean | 'mixed'; disabled?: boolean;
  onPress: () => void; onMore?: () => void; /** Deslizar: «Ver lista», para la de alguien. */ onOpen?: () => void;
  /** Deslizar: «Más» y «Eliminar» (o `removeLabel`). */ onRemove?: () => void; removeLabel?: string; owner?: string;
  onLongPress?: () => void; moreRef?: Ref<View>; pinned?: boolean; role?: 'checkbox' | 'radio';
}) {
  const { theme } = useTheme();
  const places = `${count.toLocaleString('es-MX')} ${count === 1 ? 'lugar' : 'lugares'}`;
  const countLabel = owner ? `De ${owner} · ${places}` : places;
  const row = (
    <Row
      lead={<CheckTile checked={checked} />}
      title={title}
      strong
      sub={countLabel}
      right={pinned ? <PinIcon size={14} color={theme.textSecondary} /> : undefined}
      accessory={onMore ? (
        <IconButton ref={moreRef} name="ellipsis-horizontal" label={`Acciones de ${title}`} disabled={!!disabled} onPress={onMore} />
      ) : undefined}
      lit={checked === true}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole={role}
      accessibilityLabel={`${title}, ${countLabel}${pinned ? ', fijada' : ''}`}
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityActions={onRemove ? [
        ...(onOpen ? [{ name: 'open', label: 'Ver lista' }] : [{ name: 'more', label: 'Más acciones' }]),
        { name: 'remove', label: `${removeLabel} lista` },
      ] : undefined}
      onAccessibilityAction={onRemove ? (event) => {
        const action = event.nativeEvent.actionName;
        if (action === 'open') onOpen?.();
        if (action === 'more') onMore?.();
        if (action === 'remove') onRemove();
      } : undefined}
    />
  );
  if (!onRemove) return row;
  return (
    <SwipeRow enabled={!disabled} background={[theme.surface]} actions={[
      ...(onOpen ? [{ label: 'Ver\nlista', color: theme.isDark ? theme.raised : theme.textMute, accessibilityLabel: `Ver la lista ${title}`, onPress: onOpen }] : []),
      ...(onMore ? [{ label: 'Más', color: theme.isDark ? theme.raised : theme.textMute, accessibilityLabel: `Acciones de ${title}`, onPress: onMore }] : []),
      { label: removeLabel, color: theme.danger, accessibilityLabel: `${removeLabel} la lista ${title}`, onPress: onRemove },
    ]}>
      {row}
    </SwipeRow>
  );
}
